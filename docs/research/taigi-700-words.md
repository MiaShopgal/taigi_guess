# MOE recommended 700 Taigi word list

Checked on 2026-12-30 against the Ministry of Education's own learning-resource
pages, the linked PDF, its printed license notice, and Taiwan Guessr's current
first-party exam data.

## Primary sources

- [MOE Taiwan Taigi language certification self-study resources](https://ttg.moe.edu.tw/tmt/view.php?page=resource)
- [MOE Language Achievements portal resource: 臺灣台語推薦用字700字詞](https://mhi.moe.edu.tw/resource/TSMhiResource-000933/)
- [Official PDF: 臺灣台語推薦用字700字表](https://language.moe.gov.tw/uploads/files/17576672831025.pdf)
- [CC BY-NC-ND 2.5 Taiwan deed](https://creativecommons.org/licenses/by-nc-nd/2.5/tw/)
- [CC BY-NC-ND 2.5 Taiwan legal code](https://creativecommons.org/licenses/by-nc-nd/2.5/tw/legalcode.zh-hant)
- [Reference exam](https://taiwanguessr.com/word/exam)
- [Reference exam shard manifest](https://taiwanguessr.com/word-exam.json)
- [Reference exam run-state bundle](https://taiwanguessr.com/_next/static/chunks/142znpz5be94a.js)
- Reference shards: `https://taiwanguessr.com/word-exam-0.json` through
  `https://taiwanguessr.com/word-exam-11.json`

## What the official 700 list is

The MOE resource page calls it **「臺灣台語推薦用字700字詞」**. It says the
Ministry first announced the recommended 700 Southern Min characters/words in
ROC year 98, revised them multiple times, and selected words frequently used
in Taiwan Taigi conversation. The certification site's self-study resources
link the PDF as “臺灣台語推薦用字700字詞.”

The PDF is titled **「臺灣台語推薦用字700字表」**. Its cover lists revisions
through ROC year 113, August. The 32-page PDF has numbered rows 001–700 and columns for recommended written
form, pronunciation, alternate pronunciation, Mandarin correspondence, example
usage, and variant written forms. A coordinate-based extraction bounded each
row by its printed number and separated the columns; it yielded all 700
sequential row IDs with no missing Hanji, primary Tâi-lô, or Mandarin
correspondence. Eleven rows have no example in the source and are shown without
an invented example.

Two recommended Hanji glyphs are stored in the PDF as private-use font
characters rather than standard Unicode: rows 149 and 506. The quiz displays
the alternative forms explicitly listed in those PDF rows (怹 and 癩哥) so
they render consistently. Seven pairs of numbered rows have identical
normalized Hanji and Tâi-lô but different Mandarin correspondences; each
remains a distinct source entry with its own number and PDF link. The app
shuffles unique source IDs and does not wrap.

The PDF's printed footer identifies the work as **CC BY-NC-ND 2.5 Taiwan**.
The linked deed allows noncommercial sharing with attribution and a license
link, and prohibits distributing adaptations. Whether turning the material
into an interactive quiz constitutes a compilation or an adaptation is a
legal question; this research note does not determine that.

The project user confirmed separate permission to adapt and redistribute this
list for the quiz. The PDF license alone is not being treated as permission to
make the interactive adaptation.

## Is it the source of the reference exam pool?

No evidence supports treating the reference exam's pool as this 700-entry list.
The live reference's own manifest reports 12 shards. Fetching all 12 current
first-party JSON shards yielded **3,305 unique keys** (275–276 entries per
shard), with 3,300 distinct Hanji headwords. Its run-state bundle separately
sets `RUN_MAX` to 300 and extends a run with fresh shard entries up to that cap.
Thus, 300 is a per-run maximum, not the size or identity of the source list.

A conservative normalized-Hanji comparison found only **120 of the 3,305**
reference entries among the official 700 rows, including their listed variant
Hanji forms. Reference entries such as 見真, 摘抄, and 指模 are not headwords
or listed variants in the 700 table. The reference itself credits the MOE
Taiwan Taigi common-word dictionary, consistent with the broader dictionary
shards.

The Sutian edition now uses all **17,922 definition-bearing entries** from its
separate MOE dictionary ODS snapshot, not an arbitrary 300-entry sample. It
remains a distinct source and edition from the PDF's 700 numbered rows. The 700
edition is built directly from the PDF rather than from a Sutian subset.
