import { official700Rows } from "./question-bank-700-data.mjs";
import {
  exactExampleAudioPageUrlFor,
  wordAudioUrlFor,
} from "./question-bank.mjs";

export const official700Source = {
  id: "moe-700",
  name: "教育部《臺灣台語推薦用字700字詞》",
  url: "https://language.moe.gov.tw/uploads/files/17576672831025.pdf",
  license: "CC BY-NC-ND 2.5 Taiwan",
};

function normalizeMeaning(value) {
  return value.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
}

function makeChoices(questionIndex, questionRow) {
  const choices = [
    {
      sourceId: questionRow.sourceId,
      sourceUrl: questionRow.sourceUrl,
      headword: questionRow.hanji,
      text: questionRow.mandarin,
    },
  ];
  const usedMeanings = new Set([normalizeMeaning(questionRow.mandarin)]);

  for (let offset = 1; choices.length < 4 && offset < official700Rows.length; offset += 1) {
    const candidate = official700Rows[(questionIndex + offset) % official700Rows.length];
    const meaningKey = normalizeMeaning(candidate.mandarin);
    if (usedMeanings.has(meaningKey)) continue;
    usedMeanings.add(meaningKey);
    choices.push({
      sourceId: candidate.sourceId,
      sourceUrl: candidate.sourceUrl,
      headword: candidate.hanji,
      text: candidate.mandarin,
    });
  }

  if (choices.length !== 4) {
    throw new Error(`Not enough distinct MOE 700 meanings for source row ${questionRow.number}`);
  }

  let seed = questionRow.number;
  for (let index = choices.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [choices[index], choices[swapIndex]] = [choices[swapIndex], choices[index]];
  }

  return choices;
}

export const official700Questions = official700Rows.map((row, index) => {
  const answers = makeChoices(index, row);
  const correct = answers.findIndex((answer) => answer.sourceId === row.sourceId);

  return {
    editionId: official700Source.id,
    sourceId: row.sourceId,
    sourceNumber: row.number,
    sourceName: official700Source.name,
    sourceLabel: `教育部700字詞第 ${row.number} 筆`,
    sourceUrl: row.sourceUrl,
    sourcePage: row.page,
    headword: row.hanji,
    word: row.tailo,
    wordAudioUrl: wordAudioUrlFor(row.hanji, row.tailo),
    definition: row.mandarin,
    answers,
    correct,
    exampleHan: row.example,
    exampleLatin: "",
    exampleAudioPageUrl: exactExampleAudioPageUrlFor(row.hanji, row.tailo, row.example),
  };
});
