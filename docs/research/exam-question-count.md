# Five-minute exam question count

Checked against the reference page and its first-party assets on 2026-12-22.

## Primary sources

- [Reference exam](https://taiwanguessr.com/word/exam)
- [Current exam component bundle](https://taiwanguessr.com/_next/static/chunks/0zo4bzbkiehx4.js)
- [Current exam run-state bundle](https://taiwanguessr.com/_next/static/chunks/142znpz5be94a.js)
- [Exam shard manifest](https://taiwanguessr.com/word-exam.json)
- [First exam shard](https://taiwanguessr.com/word-exam-0.json)

## Finding

The reference is a **five-minute timed round**, not a universally fixed
question-count test. The rendered instructions say “限時 5 分鐘” and “看你臆會
著幾 ê 臺灣台語詞.” In the current first-party run-state bundle,
`EXAM_MS` is `300000` (five minutes) and `newRun` sets a deadline 300,000 ms
after the run starts. The `isOver` check ends a run when it has an `endedAt`
value or its deadline has passed.

The count is nevertheless bounded: the same bundle sets `RUN_MAX` to **300**.
The component initially loads a randomly selected question shard. When 40 or
fewer questions remain, it can load another shard; the `extendRun` function
filters keys already in the run and adds only enough to reach the 300-key cap.
The `advance` function ends the run if the question keys are exhausted before
the deadline. Thus the number answered varies with answer pace, up to 300; the
round can finish early if the 300-question cap is reached.

The manifest reported 12 shards, and the first shard contained 275 entries
when checked. This is data-pool capacity, not a promise that every run presents
275 questions: the client shuffles a shard's keys and can extend the run with
fresh keys from another shard.

## Prototype behavior

The prototype uses a local bank of 300 unique dictionary-backed questions. It
ends when the five-minute timer expires or the bank is exhausted, whichever
happens first. It does not wrap around or repeat questions. Unlike the
reference's multiple remotely loaded shards, the prototype is a single offline
bank; a run that consumes all 300 entries before five minutes ends at that
point.
