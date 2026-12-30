import { sutianRecords } from "./question-bank-sutian-data.mjs";

const sourceUrlFor = (sourceId) => `https://sutian.moe.edu.tw/zh-hant/su/${sourceId}/`;
const normalize = (value) => value.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();

export const dictionarySource = Object.freeze({
  name: "教育部《臺灣台語常用詞辭典》",
  url: "https://sutian.moe.edu.tw/zh-hant/siongkuantsuguan/#hid2",
  license: "CC BY-ND 3.0 TW",
  licenseUrl: "https://creativecommons.org/licenses/by-nd/3.0/tw/",
  mirrorUrl: "https://github.com/taigikeyboard/kautian-mirror",
  snapshotCommit: "69fe36a36d08cc0e92152440abe59098c00ac0e6",
  counts: Object.freeze({
    headwordRows: 29592,
    senseRows: 23298,
    exampleRows: 17907,
    questionEntries: 17922,
    primaryEntries: 15558,
    appendixEntries: 2363,
    singleCharacterEntries: 1,
    entriesWithExamples: 10795,
    entriesWithWordAudio: 16746,
    entriesWithExampleAudio: 10795,
  }),
});

const entries = sutianRecords.map(
  ([
    sourceId,
    headword,
    word,
    definition,
    exampleHan,
    exampleLatin,
    wordAudioFile,
    exampleAudioFile,
  ]) => ({
    sourceId,
    sourceUrl: sourceUrlFor(sourceId),
    headword,
    word,
    definition,
    exampleHan,
    exampleLatin,
    wordAudioUrl: wordAudioFile
      ? `https://taigikeyboard.tw/kautian-mirror/audio/${Math.floor(Number(sourceId) / 1000)}/${sourceId}.mp3`
      : null,
    exampleAudioPageUrl: exampleAudioFile ? sourceUrlFor(sourceId) : null,
  }),
);

const entriesByReading = new Map();
for (const entry of entries) {
  const key = `${normalize(entry.headword)}|${normalize(entry.word)}`;
  const matches = entriesByReading.get(key) ?? [];
  matches.push(entry);
  entriesByReading.set(key, matches);
}

function exactEntryFor(headword, word) {
  const matches = entriesByReading.get(`${normalize(headword)}|${normalize(word)}`);
  return matches?.length === 1 ? matches[0] : null;
}

export function wordAudioUrlFor(headword, word) {
  return exactEntryFor(headword, word)?.wordAudioUrl ?? null;
}

export function exactExampleAudioPageUrlFor(headword, word, exampleHan) {
  const entry = exactEntryFor(headword, word);
  if (!entry?.exampleAudioPageUrl || normalize(entry.exampleHan) !== normalize(exampleHan)) {
    return null;
  }
  return entry.exampleAudioPageUrl;
}

function answersFor(targetIndex) {
  const target = entries[targetIndex];
  const usedMeanings = new Set([normalize(target.definition)]);
  const distractors = [];
  const searchStart = (targetIndex * 7919) % entries.length;

  for (let offset = 1; offset < entries.length && distractors.length < 3; offset += 1) {
    const candidate = entries[(searchStart + offset) % entries.length];
    const meaning = normalize(candidate.definition);
    if (candidate.sourceId === target.sourceId || !meaning || usedMeanings.has(meaning)) continue;
    usedMeanings.add(meaning);
    distractors.push(candidate);
  }

  if (distractors.length !== 3) {
    throw new Error(`Not enough distinct Sutian meanings for source entry ${target.sourceId}`);
  }

  const correct = targetIndex % 4;
  let distractorIndex = 0;
  const answers = Array.from({ length: 4 }, (_, index) => {
    const entry = index === correct ? target : distractors[distractorIndex++];
    return {
      text: entry.definition,
      sourceId: entry.sourceId,
      sourceUrl: entry.sourceUrl,
      headword: entry.headword,
    };
  });
  return { answers, correct };
}

export const questions = entries.map((entry, index) => ({
  ...entry,
  ...answersFor(index),
}));

export function questionForRound(round) {
  return questions[round];
}
