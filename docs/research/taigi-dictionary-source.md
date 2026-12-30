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
- [Sutian mirror repository](https://github.com/taigikeyboard/kautian-mirror)
- [Sutian mirror README](https://github.com/taigikeyboard/kautian-mirror/blob/main/README.md)
- [Sutian mirror Apache-2.0 license](https://github.com/taigikeyboard/kautian-mirror/blob/main/LICENSE)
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

The user-provided `taigikeyboard/kautian-mirror` repository identifies its
software as Apache-2.0, but its README separately says that dictionary content
originates from the MOE and is redistributed under CC BY-ND 3.0 TW. Those
software terms do not relicense dictionary entries. The repository's
`extension/kautian.csv` is a pronunciation/search index; `extension/kautian.ods`
contains the headwords, senses, and examples used by this quiz.

The bundled question data was generated from
[`extension/kautian.ods` at mirror commit `69fe36a36d08cc0e92152440abe59098c00ac0e6`](https://github.com/taigikeyboard/kautian-mirror/blob/69fe36a36d08cc0e92152440abe59098c00ac0e6/extension/kautian.ods).
That snapshot has 29,592 headword rows, 23,298 sense rows, and 17,907 example
rows. Of the headword rows, 17,922 have a linked definition and usable Hanji
and Tâi-lô: 15,558 primary entries, 2,363 appendix entries, and one
single-character entry. The remaining 11,670 rows have no definition and
cannot serve as a meaning question. Each question uses the first sense with a
linked example when available, otherwise the first sense; 10,795 questions
have an example. The entries retain their source IDs and link to the
corresponding official Sutian page. The generator is
[`scripts/build-sutian-question-bank.py`](../../scripts/build-sutian-question-bank.py).

The user explicitly authorized adapting and redistributing the Sutian content
for this project. This permission is specific to this project and does not
change the dictionary's general CC BY-ND license. The app preserves the source
headword, reading, definition, and selected example text, with attribution and
links to the MOE dictionary.

The reference exam is a **five-minute** quiz, not a fixed-count test. It asks
for a word's meaning, offers four Mandarin choices, and reveals an example
after a wrong answer. Its observed screens do not specify a target number of
questions.

## Use in this project

The Sutian edition includes every definition-bearing ODS entry as one unique
question target. Four distinct answer meanings are assembled from other
source-backed entries. The 700-word edition remains separate. The static
question data works offline after the page is loaded and does not depend on a
live dictionary API. Verified headword recordings use the mirror's native
audio paths when source metadata exists. Sutian example links open the
official entry page; the 700 edition links only when its word and example
match a recorded Sutian entry. Audio requires an internet connection. See
[`taigi-audio-source.md`](taigi-audio-source.md) for the mapping evidence.
