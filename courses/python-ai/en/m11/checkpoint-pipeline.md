---
title: "Checkpoint: data pipeline"
status: published
description: "Module 11 checkpoint: build a lazy data pipeline from generator stages, count what flows through it with a decorator, and use a frozen data class, type hints and tidy style."
objectives:
  - "Build a pipeline of generator stages that handles data one record at a time"
  - "Write a decorator whose wrapper is itself a generator"
  - "Combine data classes, type hints, comprehensions and clean style in one program"
---
Think of a car wash. A car goes in at one end and comes out clean at the other. On the way, it passes several stations: first the soap, then the brushes, then the rinse, then the dryer. Each station does **one** job and passes the car to the next. And the car wash does not wait for a hundred cars to be soaped before brushing any of them: each car moves along the line on its own, so only a few cars are inside at any moment.

Programmers who work with data build the same thing, called a **pipeline**: a chain of small **stages** that each do one job (read, clean, filter, add up) and pass each record on to the next stage. If every stage is a generator, records flow through one at a time, so the pipeline can handle a file of any size using very little memory. And because each stage is small, each one can be tested on its own.

In this checkpoint you will build one, using almost everything from this module.

## The task

A train company has a week of punctuality data for two train lines, `IC52` and `R14`, in a file called `journeys.csv`. Each row is one trip: its date, its line, how many minutes late it arrived, and how many passengers it carried. The company wants a weekday report: for each line, how many trips there were, what percentage arrived on time, how late they were on average, and how many passengers they carried.

The pipeline looks like this:

```text
journeys.csv → read_rows → parse → weekdays → summarise → report.json
```

| Stage | Job | Uses |
|---|---|---|
| `read_rows` | read the CSV file, one row (a dictionary) at a time | generators, `csv` (Module 8) |
| `parse` | turn each row into a `Trip`, skipping broken rows | data classes (Module 10), `isdigit` |
| `weekdays` | keep only the trips from Monday to Friday | `datetime` (Module 9), filtering |
| `summarise` | add up the numbers for each line | dictionaries, `sum`, generator expressions |

There is one more piece. When a pipeline's answer looks wrong, the first question is always: "how many records came out of each stage?" So you will write a decorator, `@stage`, that counts the records each stage produces, in a dictionary called `STAGE_COUNTS`.

## Look at the data first

Before writing any code, read the data like a detective. Here is `journeys.csv`:

```text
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
```

There are **12** rows of data. Two of them are broken: on 25 November, the R14 has an empty `minutes_late`, and on 27 November someone typed `three` instead of a number. `parse` must skip those, leaving **10**. The 23rd of November 2026 is a Monday, so the 28th is a Saturday and the 29th is a Sunday. `weekdays` must drop those two trips, leaving **8**.

Then the numbers for the IC52 on weekdays: it ran 5 trips, late by 3, 0, 25, 2 and 1 minutes. A trip counts as **on time** if it is at most 5 minutes late, so 4 out of 5 were on time:

- in words: four out of five trips were on time;
- in numbers: 4 ÷ 5 × 100 = 80.0%;
- in Python: `round(100 * 4 / 5, 1)`.

Its average lateness is (3 + 0 + 25 + 2 + 1) ÷ 5 = 31 ÷ 5 = 6.2 minutes. Notice how the one very late trip (25 minutes) pulls the average up, even though most trips were nearly on time. Work out the R14's numbers yourself before you code; you will find them in the expected output below.

Knowing the right answers before you write the program is one of the best habits in programming. When your program prints something different, you know at once that there is a bug, and roughly where.

## Warm-up 1: one row into a Trip

Start with the smallest piece: turning one row into a `Trip`.

```exercise
title: Parse one row
prompt: |
  Write a **frozen** data class `Trip` with the fields `date: str`, `line: str`, `minutes_late: int` and `passengers: int`.

  Then write `parse_row(row: dict[str, str]) -> Trip | None`. It returns a `Trip` built from the row, with the two numbers turned into ints, or `None` if `minutes_late` or `passengers` is not a whole number (after removing spaces).
starter: |
  from dataclasses import dataclass
solution: |
  from dataclasses import dataclass


  @dataclass(frozen=True)
  class Trip:
      date: str
      line: str
      minutes_late: int
      passengers: int


  def parse_row(row: dict[str, str]) -> Trip | None:
      late = row["minutes_late"].strip()
      people = row["passengers"].strip()
      if not (late.isdigit() and people.isdigit()):
          return None
      return Trip(row["date"], row["line"], int(late), int(people))
tests: |
  import dataclasses
  check(defined("Trip") and dataclasses.is_dataclass(Trip) and Trip.__dataclass_params__.frozen, "Trip should be a frozen data class.")
  good = parse_row({"date": "2026-11-23", "line": "IC52", "minutes_late": "3", "passengers": " 210 "})
  check(good == Trip("2026-11-23", "IC52", 3, 210), "parse_row should turn a good row into Trip('2026-11-23', 'IC52', 3, 210).")
  check(parse_row({"date": "x", "line": "R14", "minutes_late": "", "passengers": "99"}) is None, "An empty minutes_late should give None.")
  check(parse_row({"date": "x", "line": "R14", "minutes_late": "three", "passengers": "90"}) is None, "minutes_late 'three' should give None.")
  check(parse_row({"date": "x", "line": "R14", "minutes_late": "4", "passengers": "many"}) is None, "A passengers value that is not a number should give None.")
hints:
  - "@dataclass(frozen=True) above class Trip:, then the four fields with their type hints."
  - "Strip both values, then check them with .isdigit(). If either is not digits, return None."
```

## Warm-up 2: a wrapper that yields

The `@stage` decorator is a new kind of decorator. Its wrapper cannot simply call the stage and return the result, because a generator function returns a generator **without running any of its code yet**. To count the records as they flow past, the wrapper must itself be a generator: it loops over the stage's records, does its job on each one, and **yields** it on to the next stage.

Practise the idea on a different job first.

```exercise
title: Number the items
prompt: |
  Write a decorator `numbered` for generator functions. Its wrapper is itself a generator: it goes through every item the original generator yields, and yields `(number, item)` pairs instead, numbering from 1. Use `functools.wraps`.

  For example, with `numbered` on top of a generator that yields `"tea"`, `"cake"` and `"bun"`, `list(menu())` is `[(1, 'tea'), (2, 'cake'), (3, 'bun')]`.
starter: |
  from functools import wraps

  def numbered(func):
      pass
solution: |
  from functools import wraps

  def numbered(func):
      @wraps(func)
      def wrapper(*args, **kwargs):
          number = 0
          for item in func(*args, **kwargs):
              number += 1
              yield (number, item)
      return wrapper
tests: |
  import inspect
  @numbered
  def menu():
      yield "tea"
      yield "cake"
      yield "bun"
  check(list(menu()) == [(1, "tea"), (2, "cake"), (3, "bun")], "list(menu()) should be [(1, 'tea'), (2, 'cake'), (3, 'bun')].")
  check(list(menu()) == [(1, "tea"), (2, "cake"), (3, "bun")], "Each new run should start numbering from 1 again.")
  @numbered
  def evens(limit):
      for n in range(0, limit, 2):
          yield n
  check(list(evens(limit=7)) == [(1, 0), (2, 2), (3, 4), (4, 6)], "numbered should pass arguments on, including keyword arguments.")
  check(inspect.isgeneratorfunction(menu), "The wrapper should be a generator: use yield inside it.")
  check(menu.__name__ == "menu", "Use functools.wraps.")
hints:
  - "Inside wrapper(*args, **kwargs): start number at 0, then for item in func(*args, **kwargs):"
  - "In the loop, add 1 to number, then yield (number, item)."
  - "Keep the counter inside the wrapper, so every run starts from 1."
```

## The pipeline

Now put it all together. Complete each stage, then run the whole pipeline.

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

## Check your work

When your program prints the right lines, look back at it with this module's lessons in mind:

- Does every stage do **one** job, with a name that says what it does?
- Are the stages generators, so the records flow through one at a time?
- Does every function have type hints for its parameters and its result?
- Are there magic numbers? The 5 in "at most 5 minutes late" is a rule of the business: a constant such as `ON_TIME_LIMIT = 5` would explain it.
- Could a stranger read `summarise` without your help?

One more thing to notice: the stages are lazy, so they start in **reverse** order. Calling `summarise(weekdays(parse(read_rows(...))))` builds the chain, but nothing reads the file until `summarise` asks `weekdays` for its first trip, which asks `parse`, which asks `read_rows`. That is why the counts must be printed by name, in pipeline order, instead of in the order they were added to `STAGE_COUNTS`.

```quiz
- q: "Why build the pipeline from generators instead of lists?"
  options:
    - "Generators are always faster"
    - "Records flow through one at a time, so a file of any size uses little memory"
    - "Lists cannot hold data classes"
  answer: 1
  explain: "Lazy stages never hold the whole dataset at once, like a car wash that never stores a hundred cars."
- q: "Why must the `stage` wrapper itself contain `yield`?"
  options:
    - "Decorators must always yield"
    - "So the wrapper is also a generator, counting the records as they flow instead of collecting them all at once"
    - "Because of functools.wraps"
  answer: 1
  explain: "A wrapper that collected everything into a list would break the laziness of the pipeline."
- q: "In this data, which rows does `parse` skip?"
  options:
    - "The Saturday and Sunday trips"
    - "The two rows whose minutes_late is empty or not a number"
    - "Every R14 trip"
  answer: 1
  explain: "parse skips broken rows; weekdays is the stage that drops the weekend."
- q: "The IC52 was late by 3, 0, 25, 2 and 1 minutes. What is its average lateness?"
  options:
    - "2.0 minutes"
    - "6.2 minutes"
    - "31 minutes"
  answer: 1
  explain: "(3 + 0 + 25 + 2 + 1) ÷ 5 = 31 ÷ 5 = 6.2. The one very late trip pulls the average up."
- q: "Why is `Trip` a frozen data class?"
  options:
    - "Frozen data classes are faster to print"
    - "A trip record should not be changed by mistake once it has been read"
    - "Generators can only yield frozen objects"
  answer: 1
  explain: "Frozen objects cannot be changed, so no stage can accidentally edit a record that another stage will use."
```

## Part 2 is nearly done

You can now write Python the way experienced programmers do: generators that handle data lazily, comprehensions for building collections, `map`, `filter` and key functions, decorators that wrap functions, type hints that label your code, and a clean, readable style. One module remains in Part 2: the **algorithms** underneath everything, the step-by-step methods for searching, sorting and finding routes, and how to tell whether a program will stay fast when its data grows.
