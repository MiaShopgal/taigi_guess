export const EXAM_DURATION_SECONDS = 300;

export function createQuestionOrder(questions, random = Math.random) {
  const order = [...questions];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }
  return order;
}

export function nextQuestionIndex(questionIndex, questionCount) {
  const nextIndex = questionIndex + 1;
  return nextIndex < questionCount ? nextIndex : null;
}

export function tickExamClock(secondsLeft) {
  const nextSecondsLeft = Math.max(0, secondsLeft - 1);
  return { secondsLeft: nextSecondsLeft, expired: nextSecondsLeft === 0 };
}

export function resultDetailsFor(question) {
  return {
    headword: question.headword,
    word: question.word,
    answer: question.answers[question.correct].text,
    sourceLabel: question.sourceLabel,
    sourceUrl: question.sourceUrl,
  };
}
