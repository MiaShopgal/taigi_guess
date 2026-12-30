import assert from "node:assert/strict";
import test from "node:test";
import { dictionarySource, questions as sutianQuestions } from "../question-bank.mjs";
import { official700Questions, official700Source } from "../question-bank-700.mjs";
import {
  createQuestionOrder,
  EXAM_DURATION_SECONDS,
  nextQuestionIndex,
  resultDetailsFor,
} from "../exam-session.mjs";

const normalize = (value) => value.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();

test("both editions retain the five-minute round duration", () => {
  assert.equal(EXAM_DURATION_SECONDS, 300);
});

function assertNoRepeatAndNoWrap(questions) {
  const ordered = createQuestionOrder(questions, () => 0);
  const sourceIds = ordered.map((question) => question.sourceId);

  assert.equal(ordered.length, questions.length);
  assert.equal(new Set(sourceIds).size, questions.length);
  assert.deepEqual([...sourceIds].sort(), questions.map((question) => question.sourceId).sort());
  assert.equal(nextQuestionIndex(questions.length - 1, questions.length), null);
}

test("the Sutian edition covers every definition-bearing entry in the bundled snapshot", () => {
  assert.equal(sutianQuestions.length, 17_922);
  assert.equal(dictionarySource.name, "教育部《臺灣台語常用詞辭典》");
  assert.equal(dictionarySource.license, "CC BY-ND 3.0 TW");
  assert.equal(dictionarySource.snapshotCommit, "69fe36a36d08cc0e92152440abe59098c00ac0e6");
  assert.deepEqual(dictionarySource.counts, {
    headwordRows: 29_592,
    senseRows: 23_298,
    exampleRows: 17_907,
    questionEntries: 17_922,
    primaryEntries: 15_558,
    appendixEntries: 2_363,
    singleCharacterEntries: 1,
    entriesWithExamples: 10_795,
    entriesWithWordAudio: 16_746,
    entriesWithExampleAudio: 10_795,
  });
  assert.equal(
    new Set(sutianQuestions.map((question) => question.sourceId)).size,
    sutianQuestions.length,
  );
  assert.equal(
    new Set(
      sutianQuestions.map((question) =>
        [question.headword, question.word, question.definition].map(normalize).join("|"),
      ),
    ).size,
    sutianQuestions.length,
    "distinct primary entries must not create duplicate questions",
  );

  for (const question of sutianQuestions) {
    assert.ok(question.headword);
    assert.ok(question.word);
    assert.ok(question.definition);
    assert.equal(Boolean(question.exampleHan), Boolean(question.exampleLatin));
    assert.equal(
      question.sourceUrl,
      `https://sutian.moe.edu.tw/zh-hant/su/${question.sourceId}/`,
    );
    assert.equal(question.answers[question.correct].sourceId, question.sourceId);
    assert.equal(question.answers[question.correct].headword, question.headword);
    assert.equal(question.answers[question.correct].sourceUrl, question.sourceUrl);
    assert.equal(question.answers[question.correct].text, question.definition);
    assert.equal(
      new Set(question.answers.map((answer) => normalize(answer.text))).size,
      4,
    );
    const result = resultDetailsFor({ ...question, sourceLabel: dictionarySource.name });
    assert.equal(result.headword, question.headword);
    assert.equal(result.word, question.word);
    assert.equal(result.sourceUrl, question.sourceUrl);
  }

  assert.equal(sutianQuestions.filter((question) => question.exampleHan).length, 10_795);
  assertNoRepeatAndNoWrap(sutianQuestions);
});

test("the MOE 700 edition maps all 700 numbered rows to four distinct choices", () => {
  assert.equal(official700Questions.length, 700);
  assert.equal(official700Source.license, "CC BY-NC-ND 2.5 Taiwan");
  assert.deepEqual(
    official700Questions.map((question) => question.sourceNumber),
    Array.from({ length: 700 }, (_, index) => index + 1),
  );
  assert.equal(
    new Set(official700Questions.map((question) => question.sourceId)).size,
    700,
  );

  for (const question of official700Questions) {
    assert.equal(question.editionId, official700Source.id);
    assert.ok(question.headword);
    assert.ok(question.word);
    assert.equal(
      question.sourceId,
      `moe-700-${String(question.sourceNumber).padStart(3, "0")}`,
    );
    assert.equal(
      question.sourceUrl,
      `${official700Source.url}#page=${question.sourcePage}`,
    );
    assert.equal(question.answers[question.correct].sourceId, question.sourceId);
    assert.equal(question.answers[question.correct].headword, question.headword);
    assert.equal(question.answers[question.correct].sourceUrl, question.sourceUrl);
    assert.equal(question.answers[question.correct].text, question.definition);
    assert.equal(
      new Set(question.answers.map((answer) => normalize(answer.text))).size,
      4,
      `${question.sourceLabel} must have four distinct meanings`,
    );
    const result = resultDetailsFor(question);
    assert.equal(result.headword, question.headword);
    assert.equal(result.word, question.word);
    assert.equal(result.sourceLabel, question.sourceLabel);
    assert.equal(result.sourceUrl, question.sourceUrl);
  }

  assert.equal(official700Questions[148].headword, "怹");
  assert.equal(official700Questions[505].headword, "癩哥");
  assert.ok(official700Questions.every((question) => !/\p{Co}/u.test(question.headword)));
  assertNoRepeatAndNoWrap(official700Questions);
});

test("identical Hanji and Tai-lo forms remain separate when the MOE list gives distinct meanings", () => {
  const grouped = new Map();
  for (const question of official700Questions) {
    const key = `${normalize(question.headword)}|${normalize(question.word)}`;
    const group = grouped.get(key) ?? [];
    group.push(question);
    grouped.set(key, group);
  }

  const homographs = [...grouped.values()].filter((group) => group.length > 1);
  assert.ok(homographs.length > 0);
  for (const group of homographs) {
    assert.equal(new Set(group.map((question) => question.sourceId)).size, group.length);
    assert.equal(new Set(group.map((question) => normalize(question.definition))).size, group.length);
  }
});
