---
title: "Checkpoint: meeting scheduler"
status: published
description: "Module 9 checkpoint: read everyone's busy times from JSON, merge overlapping intervals with datetime, and find the free slots where a meeting fits."
objectives:
  - "Model times as datetimes and durations as timedeltas"
  - "Merge overlapping intervals, a classic algorithm"
  - "Combine json, datetime and sorting into a small, useful tool"
---
Finding a time when everyone is free is a problem every calendar app solves. Under the surface it is a neat algorithm: put everybody's busy periods together, **merge** the ones that overlap, and the gaps between them are the times when everyone is free.

Merging works like this. Sort the intervals by start time. Walk through them, keeping a "current" block. If the next interval starts before (or exactly when) the current block ends, they overlap or touch: extend the block. Otherwise the block is finished, and the next interval starts a new one.

```text
busy:    09:00–10:00   09:30–10:30   11:30–12:00   12:00–12:45
merged:  09:00────────────────10:30   11:30───────────────12:45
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
        "Eleni": [["09:00", "10:00"], ["13:00", "14:00"], ["16:30", "17:00"]],
        "Marco": [["09:30", "10:30"], ["12:00", "12:45"]],
        "Yuki": [["11:30", "12:00"], ["14:45", "15:30"]]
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
  - "merge: `for start, end in sorted(intervals):` then either extend the last merged interval (`start <= merged[-1][1]`) or append a new one."
  - "free_slots: keep a cursor, starting at day_start. Each merged busy interval that starts after the cursor leaves a gap; then move the cursor to the interval's end (if that is later)."
  - "After the loop, the time from the cursor to day_end may be free too."
  - "Format a slot with `f\"{s:%H:%M}-{e:%H:%M}\"`, and minutes with `int((e - s).total_seconds() // 60)`."
````

```quiz
- q: "Why sort the intervals before merging?"
  options:
    - "Sorting is required by datetime"
    - "So that any interval that overlaps the current block comes right after it"
    - "To remove duplicates"
  answer: 1
  explain: "After sorting by start time, one pass with a 'current block' finds every overlap."
- q: "Should 10:00–11:00 and 11:00–12:00 be merged for scheduling?"
  options:
    - "Yes: there is no free time between them"
    - "No: they do not overlap"
  answer: 0
  explain: "Touching intervals leave no gap, so treating them as one busy block is correct here."
```

## Module complete

You have toured the most useful parts of the standard library: modules, maths, randomness, dates, specialised collections and iteration tools. Next, you will learn to design your own types with **classes**.
