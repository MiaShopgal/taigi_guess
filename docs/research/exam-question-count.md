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

On 2026-12-30, fetching the current manifest and all 12 first-party shards
yielded 3,305 unique question keys and 3,300 distinct Hanji headwords. This
current pool is broader than the MOE recommended 700-word table; see
[`taigi-700-words.md`](taigi-700-words.md) for the source comparison.

## Prototype behavior

The prototype now offers two independent offline editions:

- **Sutian** uses all 17,922 ODS entries with definitions and usable Hanji and
  Tâi-lô from the pinned dictionary snapshot. This is the complete
  definition-bearing question pool in that snapshot, not the reference site's
  separate 3,305-key pool.
- **台語七百字** uses all 700 numbered records from the MOE recommended-word
  PDF. Seven pairs of records share the same Hanji and Tâi-lô but have different
  meanings in the source; they remain distinct source entries, not repeated
  record IDs.

Both editions keep a five-minute timer, shuffle their own source IDs without
replacement, and end when time expires or the selected bank is exhausted.
The Sutian bank exhausts after 17,922 questions if the full bank is completed
before time expires. Every result keeps its edition/source identity and links
to the corresponding Sutian entry or official PDF page. The 700-word list is a
separate MOE source, not the source of the reference exam's broader dictionary pool; see
[`taigi-700-words.md`](taigi-700-words.md).
