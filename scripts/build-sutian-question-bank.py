#!/usr/bin/env python3
"""Extract definition-bearing Sutian quiz records from the MOE ODS snapshot."""

import argparse
import json
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree


TABLE_NS = "urn:oasis:names:tc:opendocument:xmlns:table:1.0"
TEXT_NS = "urn:oasis:names:tc:opendocument:xmlns:text:1.0"
OFFICE_NS = "urn:oasis:names:tc:opendocument:xmlns:office:1.0"
NS = {"table": TABLE_NS}


def element_text(element):
    parts = [element.text or ""]
    for child in element:
        if child.tag == f"{{{TEXT_NS}}}s":
            count = int(child.attrib.get(f"{{{TEXT_NS}}}c", "1"))
            parts.append(" " * count)
        elif child.tag == f"{{{TEXT_NS}}}tab":
            parts.append("\t")
        elif child.tag == f"{{{TEXT_NS}}}line-break":
            parts.append("\n")
        else:
            parts.append(element_text(child))
        parts.append(child.tail or "")
    return "".join(parts)


def cell_value(cell):
    value = element_text(cell).strip()
    if value:
        return value
    return cell.attrib.get(f"{{{OFFICE_NS}}}value", "")


def sheet_rows(root, name):
    sheet = next(
        (
            table
            for table in root.findall(".//table:table", NS)
            if table.attrib.get(f"{{{TABLE_NS}}}name") == name
        ),
        None,
    )
    if sheet is None:
        raise ValueError(f"ODS is missing the {name!r} sheet")

    rows = []
    for row in sheet.findall("table:table-row", NS):
        values = []
        for cell in row:
            if not cell.tag.endswith(("table-cell", "covered-table-cell")):
                continue
            repeated = int(cell.attrib.get(f"{{{TABLE_NS}}}number-columns-repeated", "1"))
            values.extend([cell_value(cell)] * repeated)
        if any(value for value in values):
            repeated = int(row.attrib.get(f"{{{TABLE_NS}}}number-rows-repeated", "1"))
            rows.extend([values] * repeated)
    if not rows:
        raise ValueError(f"ODS sheet {name!r} is empty")
    return rows


def extract_records(source_path):
    with zipfile.ZipFile(source_path) as source:
        root = ElementTree.fromstring(source.read("content.xml"))

    words = sheet_rows(root, "詞目")
    senses = sheet_rows(root, "義項")
    examples = sheet_rows(root, "例句")

    senses_by_entry = defaultdict(list)
    for row in senses[1:]:
        if len(row) >= 4 and row[0] and row[1] and row[3]:
            senses_by_entry[row[0]].append((row[1], row[3]))

    examples_by_sense = defaultdict(list)
    for row in examples[1:]:
        if len(row) >= 5 and row[0] and row[1] and row[3] and row[4]:
            audio_file = row[6] if len(row) > 6 else ""
            examples_by_sense[(row[0], row[1])].append((row[3], row[4], audio_file))

    records = []
    entry_types = Counter()
    source_ids = set()
    for row in words[1:]:
        if len(row) < 4:
            continue
        source_id, headword, word = row[0], row[2], row[3]
        senses_for_entry = senses_by_entry.get(source_id, [])
        if not senses_for_entry:
            continue
        if not source_id or not headword or not word or not senses_for_entry:
            raise ValueError(f"Entry {source_id!r} lacks a headword, reading, or definition")
        if source_id in source_ids:
            raise ValueError(f"Duplicate entry ID: {source_id}")
        source_ids.add(source_id)
        entry_types[row[1]] += 1

        selected_sense = next(
            (
                sense
                for sense in senses_for_entry
                if examples_by_sense.get((source_id, sense[0]))
            ),
            senses_for_entry[0],
        )
        example = examples_by_sense.get((source_id, selected_sense[0]), [("", "", "")])[0]
        word_audio_file = row[5] if len(row) > 5 else ""
        records.append(
            [
                source_id,
                headword,
                word,
                selected_sense[1],
                example[0],
                example[1],
                word_audio_file,
                example[2],
            ]
        )

    if not records:
        raise ValueError("No definition-bearing Sutian entries were found")
    return records, {
        "headword_rows": len(words) - 1,
        "sense_rows": len(senses) - 1,
        "example_rows": len(examples) - 1,
        "question_entries": len(records),
        "primary_entries": entry_types["主詞目"],
        "appendix_entries": entry_types["附錄"],
        "single_character_entries": entry_types["單字不成詞者"],
        "entries_with_examples": sum(bool(record[4] and record[5]) for record in records),
        "entries_with_word_audio": sum(bool(record[6]) for record in records),
        "entries_with_example_audio": sum(bool(record[7]) for record in records),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("ods", type=Path, help="path to the mirror's kautian.ods")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "question-bank-sutian-data.mjs",
    )
    args = parser.parse_args()

    records, counts = extract_records(args.ods)
    args.output.write_text(
        "// Generated by scripts/build-sutian-question-bank.py; do not edit by hand.\n"
        "export const sutianRecords = [\n"
        + "".join(
            f"  {json.dumps(record, ensure_ascii=False, separators=(',', ':'))},\n"
            for record in records
        )
        + "];\n",
        encoding="utf-8",
    )
    print(
        " ".join(
            f"{name}={value}"
            for name, value in counts.items()
        )
        + f" output_bytes={args.output.stat().st_size}"
    )


if __name__ == "__main__":
    main()
