---
title: "Checkpoint: data pipeline"
status: published
description: "Module 11 checkpoint: build a lazy data pipeline from generator stages, instrument it with a decorator, model records with a frozen data class and type hints, and report the results."
objectives:
  - "Compose a pipeline of generator stages that processes data lazily"
  - "Write a decorator that instruments generator functions"
  - "Combine data classes, type hints and idiomatic Python in one tidy program"
---
Data engineers build **pipelines**: chains of small stages that each do one job (read, clean, filter, aggregate) and pass records to the next. Built from generators, a pipeline handles a file of any size in very little memory, and each stage can be tested on its own.

You will analyse a week of punctuality data for two train lines. The pipeline looks like this:

```text
journeys.csv → read_rows → parse → weekdays → summarise → report.json
```

and a decorator, `@stage`, counts how many records come out of each stage, the first thing anyone asks when a pipeline's output looks wrong.

## The pipeline

````exercise
title: Punctuality pipeline
checkpoint: true
prompt: |
  Complete the starter:

  - `Trip`: a **frozen** data class with fields `date: str`, `line: str`, `minutes_late: int`, `passengers: int`.
  - `stage`: a decorator for generator functions. The wrapper must itself be a generator: it sets `STAGE_COUNTS[name] = 0` when it starts, yields every item the stage produces, and adds 1 to the count for each one. Use `functools.wraps`.
  - `read_rows(path)`: yields each row of the CSV file as a dictionary (`csv.DictReader`).
  - `parse(rows)`: yields a `Trip` for each row, skipping rows whose `minutes_late` or `passengers` is not a whole number.
  - `weekdays(trips)`: yields only the trips from Monday to Friday.
  - `summarise(trips)`: returns a dictionary keyed by line, in alphabetical order, each value `{"trips": n, "on_time": percent, "avg_late": minutes, "passengers": total}`, where a trip is on time if it is at most 5 minutes late, and both averages are rounded to 1 decimal.

  Decorate the three generator stages with `@stage`, give every function type hints, then run the pipeline, write `report.json` and print the stage counts in pipeline order, then one line per train line:

  ```text
  read_rows 12 → parse 10 → weekdays 8
  IC52: 5 trips, 80.0% on time, 6.2 min late on average, 1069 passengers
  R14: 3 trips, 33.3% on time, 7.7 min late on average, 285 passengers
  ```
files:
  journeys.csv: |
    date,line,minutes_late,passengers
    2026-11-23,IC52,3,210
    2026-11-23,R14,12,95
    2026-11-24,IC52,0,188
    2026-11-24,R14,4,102
    2026-11-25,IC52,25,240
    2026-11-25,R14,,99
    2026-11-26,IC52,2,201
    2026-11-26,R14,7,88
    2026-11-27,IC52,1,230
    2026-11-27,R14,three,90
    2026-11-28,IC52,0,150
    2026-11-29,R14,9,60
starter: |
  import csv
  import json
  from dataclasses import dataclass
  from datetime import date
  from functools import wraps
  from typing import Iterable, Iterator

  STAGE_COUNTS: dict[str, int] = {}
solution: |
  import csv
  import json
  from dataclasses import dataclass
  from datetime import date
  from functools import wraps
  from typing import Iterable, Iterator

  STAGE_COUNTS: dict[str, int] = {}


  @dataclass(frozen=True)
  class Trip:
      date: str
      line: str
      minutes_late: int
      passengers: int


  def stage(func):
      """Count the items a generator stage yields, in STAGE_COUNTS[stage name]."""
      @wraps(func)
      def wrapper(*args, **kwargs):
          STAGE_COUNTS[func.__name__] = 0
          for item in func(*args, **kwargs):
              STAGE_COUNTS[func.__name__] += 1
              yield item
      return wrapper


  @stage
  def read_rows(path: str) -> Iterator[dict[str, str]]:
      with open(path, encoding="utf-8", newline="") as f:
          yield from csv.DictReader(f)


  @stage
  def parse(rows: Iterable[dict[str, str]]) -> Iterator[Trip]:
      for row in rows:
          late, people = row["minutes_late"].strip(), row["passengers"].strip()
          if not (late.isdigit() and people.isdigit()):
              continue
          yield Trip(row["date"], row["line"], int(late), int(people))


  @stage
  def weekdays(trips: Iterable[Trip]) -> Iterator[Trip]:
      return (t for t in trips if date.fromisoformat(t.date).weekday() < 5)


  def summarise(trips: Iterable[Trip]) -> dict[str, dict[str, float]]:
      by_line: dict[str, list[Trip]] = {}
      for t in trips:
          by_line.setdefault(t.line, []).append(t)
      report = {}
      for line in sorted(by_line):
          ts = by_line[line]
          report[line] = {
              "trips": len(ts),
              "on_time": round(100 * sum(t.minutes_late <= 5 for t in ts) / len(ts), 1),
              "avg_late": round(sum(t.minutes_late for t in ts) / len(ts), 1),
              "passengers": sum(t.passengers for t in ts),
          }
      return report


  report = summarise(weekdays(parse(read_rows("journeys.csv"))))
  with open("report.json", "w", encoding="utf-8") as f:
      json.dump(report, f, indent=2)

  print(" → ".join(f"{name} {STAGE_COUNTS[name]}" for name in ("read_rows", "parse", "weekdays")))
  for line, s in report.items():
      print(f"{line}: {s['trips']} trips, {s['on_time']}% on time, {s['avg_late']} min late on average, {s['passengers']} passengers")
tests: |
  import inspect, json, dataclasses
  check(output_lines == ["read_rows 12 → parse 10 → weekdays 8", "IC52: 5 trips, 80.0% on time, 6.2 min late on average, 1069 passengers", "R14: 3 trips, 33.3% on time, 7.7 min late on average, 285 passengers"], "The program should print the stage counts and the two summaries exactly as shown.")
  with open("report.json", encoding="utf-8") as f:
      saved = json.load(f)
  check(saved == {"IC52": {"trips": 5, "on_time": 80.0, "avg_late": 6.2, "passengers": 1069}, "R14": {"trips": 3, "on_time": 33.3, "avg_late": 7.7, "passengers": 285}}, "report.json should hold the summary for both lines.")
  check(dataclasses.is_dataclass(Trip) and Trip.__dataclass_params__.frozen, "Trip should be a frozen data class.")
  for g in (read_rows, parse, weekdays):
      check(inspect.isgeneratorfunction(g), "{} should be a generator (decorated with @stage).".format(g.__name__))
      check(g.__name__ in ("read_rows", "parse", "weekdays"), "Use functools.wraps in stage so the names are kept.")
  rows = ({"date": "2026-11-30", "line": "X", "minutes_late": str(i), "passengers": "1"} for i in range(3))
  out = list(weekdays(parse(rows)))
  check(len(out) == 3 and STAGE_COUNTS.get("parse") == 3 and STAGE_COUNTS.get("weekdays") == 3, "The stages should work lazily on any iterable, and stage should count each run from 0.")
  check(summarise([]) == {}, "summarise([]) should be {}.")
  for f in (read_rows, parse, weekdays, summarise):
      check(getattr(inspect.unwrap(f), "__annotations__", {}).get("return") is not None, "Give {} type hints, including the return type.".format(f.__name__))
hints:
  - "stage: inside `wrapper(*args, **kwargs)`, reset the count, then `for item in func(*args, **kwargs):` add 1 and `yield item`."
  - "read_rows can `yield from csv.DictReader(f)` inside a with block."
  - "parse: `row[\"minutes_late\"].strip().isdigit()` tells you whether the value is a whole number."
  - "weekdays: `date.fromisoformat(t.date).weekday() < 5` is Monday to Friday."
  - "summarise: group the trips by line in a dictionary, then compute the four values for each line, in sorted order."
  - "The stages start lazily, last one first, so STAGE_COUNTS fills in reverse order: print the counts by name, in pipeline order."
````

```quiz
- q: "Why build the pipeline from generators rather than lists?"
  options:
    - "Generators are always faster"
    - "Records flow through one at a time, so a file of any size uses little memory"
    - "Lists cannot hold data classes"
  answer: 1
  explain: "Lazy stages never hold the whole dataset at once."
- q: "Why must the `stage` wrapper itself contain `yield`?"
  options:
    - "Decorators must always yield"
    - "So the wrapper is also a generator, counting items as they flow instead of consuming them all at once"
    - "Because of functools.wraps"
  answer: 1
  explain: "A wrapper that collected everything into a list would break the laziness of the pipeline."
```

## Part 2 is nearly done

You can now write code the way experienced Python developers do: generators, comprehensions, decorators, type hints and clean style. One module remains in Part 2: the algorithms that sit underneath everything, and how to reason about their speed.
