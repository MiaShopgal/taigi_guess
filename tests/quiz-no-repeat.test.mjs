import assert from "node:assert/strict";
import test from "node:test";
import { dictionarySource, questions, questionForRound } from "../question-bank.mjs";

const normalize = (value) => value.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
const contentKey = (question) =>
  [question.headword, question.word, question.definition, question.exampleHan, question.exampleLatin]
    .map(normalize)
    .join("|");

test("the dictionary-backed bank is expanded, unique, and source-linked", () => {
  assert.ok(questions.length >= 300, "the bank should match the reference's maximum run size");
  assert.equal(dictionarySource.name, "教育部《臺灣台語常用詞辭典》");
  assert.equal(dictionarySource.license, "CC BY-ND 3.0 TW");

  const words = questions.map((question) => normalize(question.word));
  const headwords = questions.map((question) => normalize(question.headword));
  const sourceIds = questions.map((question) => question.sourceId);
  const keys = questions.map(contentKey);
  const entriesById = new Map(questions.map((question) => [question.sourceId, question]));

  assert.equal(new Set(words).size, words.length, "the same word must not be listed twice");
  assert.equal(new Set(headwords).size, headwords.length, "the same headword must not be listed twice");
  assert.equal(new Set(sourceIds).size, sourceIds.length, "the same dictionary entry must not be listed twice");
  assert.equal(new Set(keys).size, keys.length);

  for (const question of questions) {
    assert.equal(
      question.sourceUrl,
      `https://sutian.moe.edu.tw/zh-hant/su/${question.sourceId}/`,
    );
    assert.ok(question.exampleHan && question.exampleLatin);
    assert.equal(question.answers.length, 4);
    assert.equal(question.answers[question.correct].sourceId, question.sourceId);
    assert.equal(question.answers[question.correct].text, question.definition);
    assert.equal(
      new Set(question.answers.map((answer) => normalize(answer.text))).size,
      question.answers.length,
      `${question.headword} must have four distinct meanings`,
    );

    for (const answer of question.answers) {
      const sourceEntry = entriesById.get(answer.sourceId);
      assert.ok(sourceEntry, `choice for ${question.headword} must reference a bundled entry`);
      assert.equal(answer.sourceUrl, sourceEntry.sourceUrl);
      assert.equal(answer.headword, sourceEntry.headword);
      assert.equal(answer.text, sourceEntry.definition);
    }
  }
});

test("a quiz never repeats a question within the same run", () => {
  const firstQuestion = questionForRound(0);
  const afterBank = questionForRound(questions.length);

  assert.equal(afterBank, undefined, `round ${questions.length + 1} reuses ${firstQuestion.word}`);
});
