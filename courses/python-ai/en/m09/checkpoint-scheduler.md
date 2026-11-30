---
title: "Checkpoint: meeting scheduler"
status: published
description: "Module 9 checkpoint: read everyone's busy times from JSON, merge the overlapping ones with datetime, and find the free times when a meeting fits."
objectives:
  - "Store times as datetimes and lengths of time as timedeltas"
  - "Merge overlapping intervals, a classic algorithm"
  - "Combine json, datetime and sorting into a small, useful tool"
---
Three friends, Nina, Max and Ken, want to meet for a project, but they are all busy at different times. When is everybody free? Every calendar app in the world solves this problem, and in this checkpoint, you will solve it too.

This checkpoint uses Module 9 (`datetime` and `timedelta`, imports) together with JSON from Module 8, sorting and tuples from Module 5, and functions from Module 6.

## The idea

Put **everybody's** busy times together in one list. It does not matter who is busy: if anyone is busy, the meeting cannot happen then. Then **merge** the busy times that overlap into bigger blocks. The **gaps** between the blocks are the times when everyone is free.

An **interval** is a stretch of time with a start and an end, like 09:00 to 10:00. Two intervals **overlap** when they share some time, like 09:00 to 10:00 and 09:30 to 10:30. They **touch** when one ends exactly when the next begins, like 11:30 to 12:00 and 12:00 to 12:45: there is no free time between them, so for a meeting, they count as one block too.

```text
busy:    09:00-10:00   09:30-10:30   11:30-12:00   12:00-12:45
merged:  09:00-------------10:30     11:30--------------12:45
free:                 10:30-11:30
```

## Merging, step by step

Merging is a famous little **algorithm** (a step-by-step method). Here it is in plain words:

1. **Sort** the intervals by their start time.
2. Go through them one by one, keeping a list of merged blocks.
3. If the next interval starts **before or exactly when** the last block ends, it overlaps or touches that block: **extend** the block, so it ends at whichever end is later.
4. Otherwise, there is a gap: the next interval **starts a new block**.

Let us follow it with the four busy times above, already sorted:

| Interval | Last block so far | Starts before the block ends? | Merged blocks after |
|---|---|---|---|
| 09:00-10:00 | none | (first one) | 09:00-10:00 |
| 09:30-10:30 | 09:00-10:00 | yes, 09:30 ≤ 10:00 | 09:00-10:30 |
| 11:30-12:00 | 09:00-10:30 | no, 11:30 > 10:30 | 09:00-10:30, 11:30-12:00 |
| 12:00-12:45 | 11:30-12:00 | yes, 12:00 ≤ 12:00 | 09:00-10:30, 11:30-12:45 |

Why sort first? Because then, any interval that overlaps a block comes **right after** it, so one pass from left to right finds every overlap.

## Finding the gaps

Once the busy blocks are merged, the free times are the gaps between them, inside the working day. Walk through the blocks with a **cursor**: a time that marks "free from here". It starts at the beginning of the working day.

- If the next block starts **after** the cursor, the time from the cursor to the block's start is free.
- Then move the cursor to the end of the block (if that is later).
- After the last block, the time from the cursor to the end of the working day is free too.

Keep only the gaps that are long enough for the meeting. Remember from the dates lesson: the length of a gap is `end - start`, a timedelta, and `.total_seconds() / 60` turns it into minutes.

## Warm-up: merge some intervals

To practise the algorithm before adding dates and times, here it is with plain numbers, as hours of the day.

```exercise
title: Merge number intervals
prompt: |
  Write `merge(intervals)`. It takes a list of `(start, end)` pairs of numbers, in any order, and returns a new list, sorted by start, in which overlapping **or touching** intervals are combined.

  - `merge([(9, 10), (13, 14), (9.5, 10.5)])` → `[(9, 10.5), (13, 14)]`
  - `merge([(11, 12), (12, 13)])` → `[(11, 13)]`
starter: |
  def merge(intervals):
      pass
solution: |
  def merge(intervals):
      """Combine overlapping or touching (start, end) intervals into a sorted list."""
      merged = []
      for start, end in sorted(intervals):
          if merged and start <= merged[-1][1]:
              merged[-1] = (merged[-1][0], max(merged[-1][1], end))
          else:
              merged.append((start, end))
      return merged
tests: |
  check(merge([(9, 10), (13, 14), (9.5, 10.5)]) == [(9, 10.5), (13, 14)], "merge([(9, 10), (13, 14), (9.5, 10.5)]) should be [(9, 10.5), (13, 14)].")
  check(merge([(11, 12), (12, 13)]) == [(11, 13)], "Touching intervals should be combined: [(11, 13)].")
  check(merge([(9, 17), (10, 11)]) == [(9, 17)], "An interval inside another should disappear into it.")
  check(merge([]) == [], "merge([]) should be [].")
  check(merge([(5, 6), (1, 2), (3, 4)]) == [(1, 2), (3, 4), (5, 6)], "Intervals that do not overlap stay separate, sorted.")
hints:
  - "for start, end in sorted(intervals): goes through them by start time."
  - "If merged is not empty and start <= merged[-1][1], replace the last block with (its start, max(its end, end))."
  - "Otherwise append (start, end) as a new block."
```

## The scheduler

````exercise
title: Find a meeting slot
checkpoint: true
prompt: |
  `calendar.json` holds a date, the working day and each person's busy periods. Write three functions:

  - `merge(intervals)`: takes a list of `(start, end)` pairs of `datetime`s, in any order, and returns a new list sorted by start, in which overlapping **or touching** intervals are combined;
  - `free_slots(busy, day_start, day_end, minutes)`: returns the `(start, end)` pairs, within the working day, when nobody is busy and the gap lasts at least `minutes`. Busy periods may start before or end after the working day;
  - then the main program: read the file, find slots of at least **45** minutes, and print the first three like this:

  ```text
  Free for 45 minutes or more on Thursday 3 December 2026:
  10:30-11:30 (60 min)
  14:00-14:45 (45 min)
  15:30-16:30 (60 min)
  ```
files:
  calendar.json: |
    {
      "date": "2026-12-03",
      "workday": ["09:00", "18:00"],
      "busy": {
        "Nina": [["09:00", "10:00"], ["13:00", "14:00"], ["16:30", "17:00"]],
        "Max": [["09:30", "10:30"], ["12:00", "12:45"]],
        "Ken": [["11:30", "12:00"], ["14:45", "15:30"]]
      }
    }
starter: |
  import json
  from datetime import datetime, timedelta


  def merge(intervals):
      pass


  def free_slots(busy, day_start, day_end, minutes):
      pass
solution: |
  import json
  from datetime import datetime, timedelta


  def merge(intervals):
      """Combine overlapping or touching (start, end) intervals into a sorted list."""
      merged = []
      for start, end in sorted(intervals):
          if merged and start <= merged[-1][1]:
              merged[-1] = (merged[-1][0], max(merged[-1][1], end))
          else:
              merged.append((start, end))
      return merged


  def free_slots(busy, day_start, day_end, minutes):
      """Gaps of at least `minutes` within the day, when no interval in `busy` is active."""
      slots, cursor = [], day_start
      for start, end in merge(busy):
          if start > cursor:
              slots.append((cursor, min(start, day_end)))
          cursor = max(cursor, end)
          if cursor >= day_end:
              break
      if cursor < day_end:
          slots.append((cursor, day_end))
      need = timedelta(minutes=minutes)
      return [(s, e) for s, e in slots if e - s >= need]


  with open("calendar.json", encoding="utf-8") as f:
      cal = json.load(f)

  def at(hhmm):
      return datetime.fromisoformat(f"{cal['date']}T{hhmm}")

  busy = [(at(s), at(e)) for periods in cal["busy"].values() for s, e in periods]
  day = datetime.fromisoformat(cal["date"])
  print(f"Free for 45 minutes or more on {day:%A} {day.day} {day:%B} {day.year}:")
  for s, e in free_slots(busy, at(cal["workday"][0]), at(cal["workday"][1]), 45)[:3]:
      print(f"{s:%H:%M}-{e:%H:%M} ({int((e - s).total_seconds() // 60)} min)")
tests: |
  from datetime import datetime as _dt
  def t(hhmm):
      return _dt.fromisoformat("2026-12-03T" + hhmm)
  def pairs(*xs):
      return [(t(a), t(b)) for a, b in xs]
  check(output_lines == ["Free for 45 minutes or more on Thursday 3 December 2026:", "10:30-11:30 (60 min)", "14:00-14:45 (45 min)", "15:30-16:30 (60 min)"], "The program should print the heading and the first three slots, exactly as shown.")
  m = merge(pairs(("11:30", "12:00"), ("09:00", "10:00"), ("12:00", "12:45"), ("09:30", "10:30")))
  check(m == pairs(("09:00", "10:30"), ("11:30", "12:45")), "merge should sort, combine overlapping intervals and combine touching ones (12:00 ends, 12:00 starts).")
  check(merge(pairs(("09:00", "12:00"), ("10:00", "11:00"))) == pairs(("09:00", "12:00")), "An interval inside another should disappear into it.")
  check(merge([]) == [], "merge([]) should be [].")
  free = free_slots(pairs(("08:00", "09:30"), ("12:00", "13:00"), ("17:00", "19:00")), t("09:00"), t("18:00"), 30)
  check(free == pairs(("09:30", "12:00"), ("13:00", "17:00")), "Busy periods may start before or end after the working day; free_slots should clip to the day.")
  check(free_slots([], t("09:00"), t("10:00"), 60) == pairs(("09:00", "10:00")), "With nobody busy, the whole day is free.")
  check(free_slots(pairs(("09:00", "10:00")), t("09:00"), t("10:00"), 15) == [], "With the whole day busy, there are no slots.")
hints:
  - "merge: for start, end in sorted(intervals): then either extend the last merged interval (when start <= merged[-1][1]) or append a new one."
  - "free_slots: keep a cursor, starting at day_start. Each merged busy interval that starts after the cursor leaves a gap; then move the cursor to the interval's end (if that is later)."
  - "After the loop, the time from the cursor to day_end may be free too."
  - "Format a slot with f\"{s:%H:%M}-{e:%H:%M}\", and the minutes with int((e - s).total_seconds() // 60)."
````

```quiz
- q: "Why sort the intervals before merging?"
  options:
    - "Sorting is required by datetime"
    - "So that any interval that overlaps the current block comes right after it"
    - "To remove duplicates"
  answer: 1
  explain: "After sorting by start time, one pass with a current block finds every overlap."
- q: "Should 10:00-11:00 and 11:00-12:00 be merged for a meeting planner?"
  options:
    - "Yes: there is no free time between them"
    - "No: they do not overlap"
  answer: 0
  explain: "Touching intervals leave no gap, so treating them as one busy block is right here."
- q: "Why put everybody's busy times into one list?"
  options:
    - "Because if anyone is busy, the meeting cannot happen then"
    - "To make the list longer"
    - "Because names do not matter in Python"
  answer: 0
  explain: "A time is only free for the meeting if nobody at all is busy then."
- q: "How do you get the length of a gap in minutes?"
  options:
    - "`end - start`"
    - "`(end - start).total_seconds() / 60`"
    - "`end.minute - start.minute`"
  answer: 1
  explain: "end - start is a timedelta; total_seconds() / 60 turns it into minutes. Subtracting only the minute parts would ignore the hours."
```

## Module complete

You have toured the most useful parts of the standard library: modules and imports, maths and chance, statistics, dates and times, smarter collections, and tools for counting possibilities. Remember: before writing something yourself, check whether Python already has it. It usually does.

Next, you will learn to design your **own** types, with their own data and their own methods: **classes** and **objects**.
