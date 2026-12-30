import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { dictionarySource, questions as sutianQuestions } from "../question-bank.mjs";
import { official700Questions } from "../question-bank-700.mjs";

const appSource = await readFile(new URL("../app.js", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("word playback uses source audio instead of browser speech synthesis", () => {
  assert.equal(
    /SpeechSynthesisUtterance|speechSynthesis\.speak/.test(appSource),
    false,
    "word playback must not synthesize the romanization",
  );
});

test("Sutian audio follows the mirror's source-ID bucket mapping", () => {
  assert.equal(sutianQuestions.filter((question) => question.wordAudioUrl).length, 16_746);
  assert.equal(dictionarySource.counts.entriesWithWordAudio, 16_746);
  assert.equal(dictionarySource.counts.entriesWithExampleAudio, 10_795);

  const recordedEntry = sutianQuestions.find((question) => question.sourceId === "27190");
  assert.equal(
    recordedEntry.wordAudioUrl,
    "https://taigikeyboard.tw/kautian-mirror/audio/27/27190.mp3",
  );

  const entryWithoutRecording = sutianQuestions.find((question) => question.sourceId === "14633");
  assert.equal(entryWithoutRecording.wordAudioUrl, null);
});

test("the 700 edition only reuses exact, unambiguous Sutian recordings", () => {
  assert.equal(official700Questions.filter((question) => question.wordAudioUrl).length, 353);

  const exactMatch = official700Questions.find((question) => question.sourceNumber === 2);
  assert.equal(
    exactMatch.wordAudioUrl,
    "https://taigikeyboard.tw/kautian-mirror/audio/4/4541.mp3",
  );

  const noMatch = official700Questions.find((question) => question.sourceNumber === 1);
  const ambiguousMatch = official700Questions.find((question) => question.sourceNumber === 25);
  assert.equal(noMatch.wordAudioUrl, null);
  assert.equal(ambiguousMatch.wordAudioUrl, null);
});

test("example audio links appear only when a native recording is reliably matched", () => {
  assert.match(html, /id="example-audio-link"/);
  assert.equal(/<button[^>]*id="example-audio(?:["\s>])/.test(html), false);
  assert.equal(sutianQuestions.filter((question) => question.exampleAudioPageUrl).length, 10_795);
  assert.equal(official700Questions.filter((question) => question.exampleAudioPageUrl).length, 8);

  const mappedExample = official700Questions.find((question) => question.sourceNumber === 75);
  assert.equal(
    mappedExample.exampleAudioPageUrl,
    "https://sutian.moe.edu.tw/zh-hant/su/5986/",
  );
  const unmatchedExample = official700Questions.find((question) => question.sourceNumber === 1);
  assert.equal(unmatchedExample.exampleAudioPageUrl, null);
  assert.doesNotMatch(appSource, /listenToExample/);
});
