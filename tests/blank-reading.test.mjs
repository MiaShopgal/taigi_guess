import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { resultDetailsFor } from "../exam-session.mjs";
import { questions } from "../question-bank.mjs";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("Sutian source 21911 keeps its Tâi-lô visible when no audio exists", () => {
  assert.equal(questions.filter((item) => !item.word || !item.word.trim()).length, 0);

  const question = questions.find((item) => item.sourceId === "21911");
  assert.ok(question);
  assert.equal(question.headword, "柯");
  assert.equal(question.word, "Kua");
  assert.equal(question.wordAudioUrl, null);
  assert.equal(resultDetailsFor(question).word, "Kua");

  const audioButton = html.match(
    /<button\b[^>]*id="word-audio"[^>]*>[\s\S]*?<\/button>/,
  )?.[0];
  assert.ok(audioButton);
  assert.equal(
    audioButton.includes('id="word"'),
    false,
    "hiding the audio control must not hide the Tâi-lô text",
  );
  assert.match(html, /class="word-reading"/);
});
