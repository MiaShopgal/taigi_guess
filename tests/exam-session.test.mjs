import assert from "node:assert/strict";
import test from "node:test";
import { questions } from "../question-bank.mjs";
import {
  createQuestionOrder,
  nextQuestionIndex,
  tickExamClock,
} from "../exam-session.mjs";

test("a run shuffles every question once without replacement", () => {
  const ordered = createQuestionOrder(questions, () => 0);

  assert.equal(ordered.length, questions.length);
  assert.equal(new Set(ordered.map((question) => question.sourceId)).size, questions.length);
  assert.deepEqual(
    ordered.map((question) => question.sourceId).sort(),
    questions.map((question) => question.sourceId).sort(),
  );
});

test("the final question ends the bank instead of wrapping to its first entry", () => {
  assert.equal(nextQuestionIndex(0, questions.length), 1);
  assert.equal(nextQuestionIndex(questions.length - 1, questions.length), null);
});

test("the exam clock expires at zero and never becomes negative", () => {
  assert.deepEqual(tickExamClock(2), { secondsLeft: 1, expired: false });
  assert.deepEqual(tickExamClock(1), { secondsLeft: 0, expired: true });
  assert.deepEqual(tickExamClock(0), { secondsLeft: 0, expired: true });
});
