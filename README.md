# taigi_guess

A lightweight recreation of the **台語高手攏知影** exam page from Taiwan Guessr.

Open `index.html` in a browser to try the five-minute vocabulary quiz. Before
each round, choose between two offline editions: **Sutian**, with all 17,922
dictionary entries that have a definition in the bundled MOE snapshot, or
**台語七百字**, with all 700 numbered rows from the Ministry of Education's
recommended-word PDF. Sutian includes 15,558 primary entries, 2,363 appendix
entries, and one separately classified character; 10,795 entries have an
example. Both editions shuffle without replacement and end when the timer
expires or their bank is exhausted. Each results row shows Hanji, Tâi-lô, its
source identity, and a source link.

The Sutian dictionary text is attributed under CC BY-ND 3.0 TW; see
[`docs/research/taigi-dictionary-source.md`](docs/research/taigi-dictionary-source.md)
for source and license details, including the user authorization for this
project's complete definition-bearing question bank. The separate 700-word
list's PDF is marked
CC BY-NC-ND 2.5 Taiwan; this quiz adaptation was separately authorized, and
the app links to the official PDF. See
[`docs/research/taigi-700-words.md`](docs/research/taigi-700-words.md) for
extraction notes, source comparisons, and license details, and
[`docs/research/exam-question-count.md`](docs/research/exam-question-count.md)
for the reference's timer, pool size, and question cap.

Question, answer, and example text are bundled locally. Verified headword
recordings are streamed from the Sutian mirror when available; the Sutian
edition links to the official entry page for its native example recordings.
The 700-word edition links to an official Sutian example page only when both
the word and sentence match uniquely. Audio requires an internet connection,
and no browser speech synthesis is used.

The Sutian question data was generated from the mirror's pinned
[`kautian.ods`](https://github.com/taigikeyboard/kautian-mirror/blob/69fe36a36d08cc0e92152440abe59098c00ac0e6/extension/kautian.ods)
snapshot. Rebuild it with
`python3 scripts/build-sutian-question-bank.py /path/to/kautian.ods`.
See [`docs/research/taigi-audio-source.md`](docs/research/taigi-audio-source.md)
for the verified native audio mappings and unavailable-audio behavior.

## Run locally

Open `index.html` directly or serve the repository root with any static HTTP
server. Run the data and session tests with:

```sh
node --test tests/*.test.mjs
```

## Deploy to GitHub Pages

The `Deploy GitHub Pages` workflow tests the quiz, packages only the static
site files, and deploys on pushes to `main` or a manual `workflow_dispatch`.
It does not require a build tool or runtime server.

For the first deployment, set **Settings → Pages → Build and deployment →
Source** to **GitHub Actions**. The project page URL is
`https://miashopgal.github.io/taigi_guess/` once the deployment succeeds. The
workflow output also provides the published URL.
