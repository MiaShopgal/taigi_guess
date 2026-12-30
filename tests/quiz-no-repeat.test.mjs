import assert from "node:assert/strict";
import test from "node:test";
import { dictionarySource, questions, questionForRound } from "../question-bank.mjs";

const normalize = (value) => value.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
const contentKey = (question) =>
  [question.headword, question.word, question.definition, question.exampleHan, question.exampleLatin]
    .map(normalize)
    .join("|");

test("the full Sutian bank is unique and source-linked", () => {
  assert.equal(questions.length, dictionarySource.counts.questionEntries);
  assert.equal(dictionarySource.name, "教育部《臺灣台語常用詞辭典》");
  assert.equal(dictionarySource.license, "CC BY-ND 3.0 TW");

  const sourceIds = questions.map((question) => question.sourceId);
  const keys = questions.map(contentKey);
  const entriesById = new Map(questions.map((question) => [question.sourceId, question]));

  assert.equal(new Set(sourceIds).size, sourceIds.length, "the same dictionary entry must not be listed twice");
  assert.equal(new Set(keys).size, keys.length, "the same question content must not be listed twice");

  for (const question of questions) {
    assert.equal(
      question.sourceUrl,
      `https://sutian.moe.edu.tw/zh-hant/su/${question.sourceId}/`,
    );
    assert.equal(Boolean(question.exampleHan), Boolean(question.exampleLatin));
    assert.ok(question.headword, `${question.word} must include MOE Hanji for result history`);
    assert.ok(question.definition);
    assert.equal(question.answers.length, 4);
    assert.equal(question.answers[question.correct].sourceId, question.sourceId);
    assert.equal(question.answers[question.correct].headword, question.headword);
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

  assert.equal(questions.length, 17_922);
  assert.equal(firstQuestion, questions[0]);
  assert.equal(afterBank, undefined, `round ${questions.length + 1} reuses ${firstQuestion.word}`);
});
