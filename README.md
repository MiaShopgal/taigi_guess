# taigi_guess

A lightweight recreation of the **台語高手攏知影** exam page from Taiwan Guessr.

Open `index.html` in a browser to try the five-minute vocabulary quiz. It uses a
curated offline bank of 300 unique entries from the Ministry of Education's
Taiwan Taigi dictionary, with source links on each question and in the results.
Questions are shuffled without replacement; the quiz ends when its five-minute
timer expires or the 300-question bank is exhausted, whichever comes first.
The dictionary text is attributed under CC BY-ND 3.0 TW; see
[`docs/research/taigi-dictionary-source.md`](docs/research/taigi-dictionary-source.md)
for the source and license findings, and
[`docs/research/exam-question-count.md`](docs/research/exam-question-count.md)
for the reference's timer and question cap.

The page does not connect to a live dictionary API, account system, or recorded
audio. Speech playback uses the browser's built-in speech synthesis when
available.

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
