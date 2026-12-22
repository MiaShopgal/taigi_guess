# Taiwan Taigi dictionary source

Research checked on 2026-12-21 against the dictionary's own pages and the
Creative Commons legal text.

## Primary sources

- [MOE dictionary copyright statement](https://sutian.moe.edu.tw/zh-hant/piantsip/pankhuan-singbing/)
- [MOE related resources and downloads](https://sutian.moe.edu.tw/zh-hant/siongkuantsuguan/#hid2)
- [MOE dictionary introduction](https://sutian.moe.edu.tw/zh-hant/introduction/)
- [MOE entry example: 闊莽莽](https://sutian.moe.edu.tw/zh-hant/su/12438/)
- [CC BY-ND 3.0 Taiwan deed](https://creativecommons.org/licenses/by-nd/3.0/tw/)
- [CC BY-ND 3.0 Taiwan legal code](https://creativecommons.org/licenses/by-nd/3.0/tw/legalcode.zh-hant)
- [Reference exam](https://taiwanguessr.com/word/exam)

## Findings

The MOE copyright statement says the dictionary website's text and audio are
released under **CC BY-ND 3.0 Taiwan** and may be used without a separate
permission if the license terms are followed. The related-resources page offers
the dictionary text as `kautian.ods`, plus separate WAV/MP3 archives for entry
and example recordings. Those pages document downloads and individual entry
permalinks, but do not document a public query API.

The CC deed permits sharing with attribution and a link to the license, but
does not permit distributing adaptations. Its legal code distinguishes
compilations from adaptations. The quiz therefore keeps dictionary wording
verbatim, identifies the MOE dictionary and license in the interface, and links
each selected entry. The interface also clarifies that this is not an official
MOE service. The quiz's selection and arrangement are an editorial compilation;
this note is not a legal opinion.

The downloadable ODS separates headwords/pronunciations, senses/definitions,
and example sentences into sheets. A local inspection of the official download
found 29,592 headword rows, 23,298 sense rows, and 17,907 example rows; 7,198
main entries had one definition and at least one example for that sense. The
download was 4,475,362 bytes at inspection time. The MOE introduction describes
the dictionary as containing approximately 14,000 commonly used words and
expressions, with pronunciation, Mandarin translations, and examples.

The reference exam is a **five-minute** quiz, not a fixed-count test. It asks
for a word's meaning, offers four Mandarin choices, and reveals an example
after a wrong answer. Its observed screens do not specify a target number of
questions.

## Use in this project

The exam uses a small, curated subset of official ODS records rather than
bundling the complete dictionary. Each quiz term, pronunciation, definition,
and example is retained verbatim and linked to its MOE entry. The audio archives
are not bundled; speech playback remains browser-generated. The static subset
works offline after the page is loaded and does not depend on a live dictionary
API.
