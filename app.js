import { dictionarySource, questions } from "./question-bank.mjs";
import { official700Questions, official700Source } from "./question-bank-700.mjs";
import {
  createQuestionOrder,
  EXAM_DURATION_SECONDS,
  nextQuestionIndex,
  resultDetailsFor,
  tickExamClock,
} from "./exam-session.mjs";

const sutianQuestions = questions.map((question) => ({
  ...question,
  editionId: "sutian",
  sourceName: dictionarySource.name,
  sourceLabel: dictionarySource.name,
  sourceLinkLabel: "查看 Sutian 辭典詞目",
}));
const moe700Questions = official700Questions.map((question) => ({
  ...question,
  sourceLinkLabel: `查看700字詞表第 ${question.sourceNumber} 筆`,
}));
const editions = {
  sutian: {
    id: "sutian",
    label: "Sutian 辭典版",
    sourceName: dictionarySource.name,
    questions: sutianQuestions,
  },
  "moe-700": {
    id: "moe-700",
    label: "台語七百字版",
    sourceName: official700Source.name,
    questions: moe700Questions,
  },
};

const state = {
  questionIndex: 0,
  selectedEditionId: "sutian",
  questionOrder: createQuestionOrder(sutianQuestions),
  score: 0,
  secondsLeft: EXAM_DURATION_SECONDS,
  wrongGuesses: 0,
  heardWord: false,
  running: false,
  finished: false,
  attemptRecorded: false,
  answerHistory: [],
  timerId: null,
  toastId: null,
};

const elements = {
  timer: document.querySelector("#timer"),
  score: document.querySelector("#score"),
  scorePill: document.querySelector(".score-pill"),
  word: document.querySelector("#word"),
  wordAudio: document.querySelector("#word-audio"),
  entrySource: document.querySelector("#entry-source"),
  audioNote: document.querySelector("#audio-note"),
  choices: document.querySelector("#choices"),
  exampleCover: document.querySelector("#example-cover"),
  exampleContent: document.querySelector("#example-content"),
  exampleHan: document.querySelector("#example-han"),
  exampleLatin: document.querySelector("#example-latin"),
  exampleAudio: document.querySelector("#example-audio"),
  answerFeedback: document.querySelector("#answer-feedback"),
  instructions: document.querySelector("#instructions-dialog"),
  finishConfirm: document.querySelector("#finish-confirm-dialog"),
  resultsView: document.querySelector("#results-view"),
  gameStage: document.querySelector(".game-stage"),
  editionStamp: document.querySelector("#edition-stamp"),
  sutianCredit: document.querySelector("#sutian-credit"),
  official700Credit: document.querySelector("#official700-credit"),
  sutianSourceNote: document.querySelector("#sutian-source-note"),
  official700SourceNote: document.querySelector("#official700-source-note"),
  sourceNote: document.querySelector(".source-note"),
  answerHistory: document.querySelector("#answer-history"),
  finalScore: document.querySelector("#final-score"),
  resultsKicker: document.querySelector(".results-kicker"),
  toast: document.querySelector("#toast"),
};

function currentQuestion() {
  return state.questionOrder[state.questionIndex];
}

function currentEdition() {
  return editions[state.selectedEditionId];
}

function updateEditionChrome() {
  const edition = currentEdition();
  const isSutian = edition.id === "sutian";
  elements.editionStamp.textContent = `題庫：${edition.label}`;
  elements.sutianCredit.hidden = !isSutian;
  elements.official700Credit.hidden = isSutian;
  elements.sutianSourceNote.hidden = !isSutian;
  elements.official700SourceNote.hidden = isSutian;
  document.querySelector("#sutian-question-count").textContent = String(sutianQuestions.length);
  document.querySelectorAll('input[name="edition"]').forEach((radio) => {
    radio.checked = radio.value === edition.id;
    radio.disabled = state.running;
  });
}

function selectEdition(editionId) {
  if (state.running) return;
  const edition = editions[editionId];
  if (!edition) throw new RangeError(`Unknown exam edition: ${editionId}`);
  state.selectedEditionId = edition.id;
  state.questionIndex = 0;
  state.questionOrder = createQuestionOrder(edition.questions);
  state.wrongGuesses = 0;
  state.heardWord = false;
  state.attemptRecorded = false;
  updateEditionChrome();
  renderQuestion();
}

function advanceQuestion() {
  const nextIndex = nextQuestionIndex(state.questionIndex, state.questionOrder.length);
  if (nextIndex === null) {
    finishExam("bank");
    return;
  }
  state.questionIndex = nextIndex;
  renderQuestion();
}

function renderQuestion() {
  const question = currentQuestion();
  state.wrongGuesses = 0;
  state.heardWord = false;
  state.attemptRecorded = false;
  elements.word.textContent = question.word;
  elements.entrySource.href = question.sourceUrl;
  elements.entrySource.textContent = question.sourceLinkLabel;
  elements.entrySource.setAttribute("aria-label", `${question.sourceLabel}；${question.headword}`);
  elements.choices.replaceChildren();
  elements.exampleCover.hidden = false;
  elements.exampleContent.hidden = true;
  elements.exampleAudio.hidden = true;
  elements.exampleLatin.hidden = true;
  elements.answerFeedback.textContent = "";
  elements.audioNote.textContent = "";

  question.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    const label = document.createElement("span");
    const text = document.createElement("span");
    button.className = "choice";
    button.type = "button";
    button.dataset.answer = String(index);
    label.className = "choice-label";
    label.textContent = `(${String.fromCharCode(65 + index)})`;
    text.textContent = answer.text;
    button.append(label, text);
    button.addEventListener("click", () => submitAnswer(index, button));
    elements.choices.append(button);
  });
}

function updateScore(points) {
  state.score += points;
  elements.score.textContent = String(state.score);
}

function recordAnswer(question, points) {
  state.answerHistory.push({ question, points });
  state.attemptRecorded = true;
}

function revealExample() {
  const question = currentQuestion();
  elements.exampleCover.hidden = true;
  elements.exampleContent.hidden = false;
  elements.exampleHan.textContent = question.exampleHan || "這條目無提供用例。";
  elements.exampleLatin.textContent = question.exampleLatin;
  elements.exampleLatin.hidden = !question.exampleLatin;
  elements.exampleAudio.hidden = !question.exampleLatin;
}

function submitAnswer(selectedIndex, selectedButton) {
  if (!state.running) return;
  const question = currentQuestion();
  if (selectedIndex === question.correct) {
    const points = state.wrongGuesses === 0 ? (state.heardWord ? 80 : 100) : state.wrongGuesses === 1 ? 60 : 30;
    selectedButton.classList.add("is-correct");
    [...elements.choices.children].forEach((choice) => {
      choice.disabled = true;
    });
    updateScore(points);
    recordAnswer(question, points);
    elements.answerFeedback.textContent = `答著矣！+${points} 分`;
    window.setTimeout(() => {
      if (!state.running) return;
      advanceQuestion();
    }, 650);
    return;
  }

  state.wrongGuesses += 1;
  selectedButton.disabled = true;
  selectedButton.classList.add("is-wrong");
  revealExample();
  if (state.wrongGuesses < 3) {
    elements.answerFeedback.textContent = "臆毋著，閣試一擺。";
    return;
  }

  [...elements.choices.children].forEach((choice, index) => {
    choice.disabled = true;
    if (index === question.correct) choice.classList.add("is-correct");
  });
  recordAnswer(question, 0);
  elements.answerFeedback.textContent = `正確答案是 (${String.fromCharCode(65 + question.correct)})。`;
  window.setTimeout(() => {
    if (!state.running) return;
    advanceQuestion();
  }, 1250);
}

function playSpeech(text, language) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    showToast("這個瀏覽器無法播放語音。");
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  window.speechSynthesis.speak(utterance);
  return true;
}

function listenToWord() {
  const question = currentQuestion();
  if (playSpeech(question.word, "zh-TW")) {
    state.heardWord = true;
    elements.audioNote.textContent = "已聽發音";
  }
}

function listenToExample() {
  playSpeech(`${currentQuestion().exampleHan} ${currentQuestion().exampleLatin}`, "zh-TW");
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = String(seconds % 60).padStart(2, "0");
  return `⏱️ ${minutes}:${remaining}`;
}

function updateTimer() {
  const tick = tickExamClock(state.secondsLeft);
  state.secondsLeft = tick.secondsLeft;
  elements.timer.textContent = formatTime(state.secondsLeft);
  if (tick.expired) finishExam("time");
}

function startExam() {
  elements.instructions.close();
  if (state.running) return;
  state.running = true;
  updateEditionChrome();
  document.querySelector("#start-button").textContent = "提前交卷";
  state.timerId = window.setInterval(updateTimer, 1000);
}

function finishExam(reason = "manual") {
  if (!state.running) return;
  state.running = false;
  state.finished = true;
  window.clearInterval(state.timerId);
  window.speechSynthesis?.cancel();
  elements.instructions.close();
  elements.finishConfirm.close();
  updateEditionChrome();
  if (!state.attemptRecorded) recordAnswer(currentQuestion(), null);
  elements.finalScore.textContent = String(state.score);
  const finishLabels = { time: "時間到", bank: "題庫用罄", manual: "提前交卷" };
  elements.resultsKicker.textContent = `${currentEdition().label}・${finishLabels[reason]}・檢定成績`;
  document.querySelector("#start-button").textContent = "閣耍一擺";
  elements.answerHistory.replaceChildren();
  state.answerHistory.forEach(({ question, points }) => {
    const item = document.createElement("li");
    const info = document.createElement("div");
    const source = document.createElement("small");
    const hanji = document.createElement("strong");
    const word = document.createElement("a");
    const definition = document.createElement("p");
    const score = document.createElement("span");
    const details = resultDetailsFor(question);

    item.className = "answer-row";
    info.className = "answer-info";
    source.className = "answer-source";
    source.textContent = details.sourceLabel;
    hanji.className = "answer-hanji";
    hanji.textContent = details.headword;
    word.href = details.sourceUrl;
    word.target = "_blank";
    word.rel = "noopener noreferrer";
    word.textContent = details.word;
    definition.textContent = details.answer;
    score.className = "answer-points";
    score.textContent = points === null ? "（交卷，這題還沒答，不計分）—" : `${points}`;
    info.append(source, hanji, word, definition);
    item.append(info, score);
    elements.answerHistory.append(item);
  });
  elements.gameStage.hidden = true;
  elements.resultsView.hidden = false;
  elements.sourceNote.hidden = true;
  elements.scorePill.hidden = true;
}

function restartExam() {
  elements.resultsView.hidden = true;
  elements.gameStage.hidden = false;
  elements.sourceNote.hidden = false;
  state.questionIndex = 0;
  state.score = 0;
  state.secondsLeft = EXAM_DURATION_SECONDS;
  state.wrongGuesses = 0;
  state.heardWord = false;
  state.finished = false;
  state.attemptRecorded = false;
  state.answerHistory = [];
  state.running = false;
  state.questionOrder = createQuestionOrder(currentEdition().questions);
  elements.score.textContent = "0";
  elements.timer.textContent = formatTime(state.secondsLeft);
  elements.scorePill.hidden = false;
  document.querySelector("#start-button").textContent = "開始檢定";
  updateEditionChrome();
  renderQuestion();
  elements.instructions.showModal();
}

async function shareResult() {
  const data = {
    title: "台語高手攏知影",
    text: `我佇「台語高手攏知影」${currentEdition().label}得著 ${state.score} 分！`,
    url: window.location.href,
  };
  if (navigator.share) {
    try {
      await navigator.share(data);
    } catch (error) {
      if (error.name !== "AbortError") showToast("分享無成功，請閣試一擺。");
    }
    return;
  }
  if (!navigator.clipboard) {
    showToast("這個瀏覽器無支援分享。");
    return;
  }
  try {
    await navigator.clipboard.writeText(`${data.text} ${data.url}`);
    showToast("成績連結已經複製。");
  } catch {
    showToast("無法複製成績連結。");
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(state.toastId);
  state.toastId = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2400);
}

document.querySelector("#start-button").addEventListener("click", () => {
  if (state.running) {
    elements.instructions.close();
    elements.finishConfirm.showModal();
  } else if (state.finished) {
    restartExam();
  } else {
    startExam();
  }
});
document.querySelector("#restart-button").addEventListener("click", restartExam);
document.querySelector("#share-button").addEventListener("click", shareResult);
document.querySelector("#keep-playing-button").addEventListener("click", () => elements.finishConfirm.close());
document.querySelector("#confirm-finish-button").addEventListener("click", () => finishExam("manual"));
document.querySelector("#help-button").addEventListener("click", () => elements.instructions.showModal());
document.querySelectorAll('input[name="edition"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.checked) selectEdition(radio.value);
  });
});
document.querySelector("#word-audio").addEventListener("click", listenToWord);
document.querySelector("#example-audio").addEventListener("click", listenToExample);
document.querySelector("#login-button").addEventListener("click", () => {
  showToast("登入功能會連接原站帳號；此示範頁未接後端。");
});
document.querySelector("#instructions-dialog").addEventListener("click", (event) => {
  if (event.target === elements.instructions) elements.instructions.close();
});
document.querySelector("#finish-confirm-dialog").addEventListener("click", (event) => {
  if (event.target === elements.finishConfirm) elements.finishConfirm.close();
});

updateEditionChrome();
renderQuestion();
elements.instructions.showModal();
