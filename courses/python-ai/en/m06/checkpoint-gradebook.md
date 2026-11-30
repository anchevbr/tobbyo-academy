---
title: "Checkpoint: grade book"
status: published
description: "Part 1 final checkpoint: plan a grade book from the top down, then build it from small, tested functions that read records, work out averages, give letter grades and produce a ranked report."
objectives:
  - "Plan a program from the top down, as a set of small functions"
  - "Give each function one job, a clear name and a returned result"
  - "Combine strings, numbers, collections, loops and decisions"
  - "Meet a detailed specification exactly"
---
This is the last checkpoint of Part 1, and it uses almost everything you have learned so far. A teacher keeps her students' marks as lines of text, one line per student:

```text
Nina: 88, 92, 79
Max: 65, 70, 58
Ken: 95, 91, 99
Sam: 45, 52, 40
```

Your program turns them into a **ranked report** with each student's average and a letter grade, best first, and the average of the whole class:

```text
Ken         95.0  A
Nina        86.3  B
Max         64.3  C
Sam         45.7  F
Class average: 72.8
```

## Plan from the top down

Remember top-down design from the last lesson: describe the big job as a few steps, give each step a name, and only then work out the details. Here are the steps, from a single line of text to the whole report:

1. **Read one record**: turn `"Nina: 88, 92, 79"` into the name and a list of numbers: `("Nina", [88, 92, 79])`. Call it `parse_line(line)`.
2. **Average**: turn a list of scores into their average. Call it `average(scores)`.
3. **Letter**: turn an average into a letter grade. Call it `letter(avg)`.
4. **Report**: use the three functions above on every record, sort the students, and build the lines of the report. Call it `report(lines)`.
5. **The main program**: read the records from the user, and print the report.

Here is how the data flows through the functions:

```text
"Nina: 88, 92, 79"
      |
  parse_line  -->  ("Nina", [88, 92, 79])
                          |
                      average  -->  86.33...
                                       |
                                    letter  -->  "B"
                                       |
  report  -->  "Nina        86.3  B"
```

Notice that steps 1 to 4 are all **pure** functions: they take values and return values, and never print or ask anything. Only the main program, at the edge, uses `input` and `print`. That means each function can be tested on its own, which is exactly what the checks will do.

## Some details to think about

**Reading a record.** `line.split(":")` cuts `"Nina: 88, 92, 79"` into `["Nina", " 88, 92, 79"]`. Then the second part can be split at the commas. `int()` ignores spaces around the digits, so `int(" 92")` is 92. But the name needs `.strip()`, in case there are spaces around it.

**The average of nothing.** What is the average of an empty list? Dividing by `len([])` would be 0 ÷ 0, a `ZeroDivisionError`. The specification says to return `0.0` instead.

**Sorting the students.** The report is sorted by average, **best first**, and students with the **same** average in alphabetical order. You learned this trick in the lesson on functions as values: a key function that returns a tuple, `(-average, name)`. The minus sign puts high averages first, and the name breaks ties.

**The letter comes from the exact average.** A student with an average of 89.5 gets a B, because 89.5 is less than 90, even though `f"{89.5:.1f}"` shows 89.5 and rounding to whole numbers would give 90. Work out the letter from the real average, not from the rounded text.

**The class average** is the average of the students' averages: (95.0 + 86.33 + 64.33 + 45.67) ÷ 4 = 72.8.

## Build it one function at a time

The warm-ups below build the first three functions, one at a time. In the final exercise, you put everything together. The checks test each function **separately**, the way professional code is tested, and then the whole program. Press **Check** often: the message always names the function that still needs work.

## Your turn

```exercise
title: Read one record
prompt: |
  Write `parse_line(line)`. It takes a record such as `"Nina: 88, 92, 79"` and returns a tuple of the name and a list of whole-number scores: `("Nina", [88, 92, 79])`. Ignore spaces around the name and the scores.
starter: |
  def parse_line(line):
      """Return (name, scores) from a record such as 'Nina: 88, 92, 79'."""
      pass
solution: |
  def parse_line(line):
      """Return (name, scores) from a record such as 'Nina: 88, 92, 79'."""
      name, rest = line.split(":")
      scores = [int(part) for part in rest.split(",")]
      return name.strip(), scores
tests: |
  check(parse_line("Nina: 88, 92, 79") == ("Nina", [88, 92, 79]), "parse_line('Nina: 88, 92, 79') should return ('Nina', [88, 92, 79]).")
  check(parse_line("  Sam :40,52 ,45") == ("Sam", [40, 52, 45]), "parse_line should ignore spaces: '  Sam :40,52 ,45' gives ('Sam', [40, 52, 45]).")
  check(parse_line("Ana: 100") == ("Ana", [100]), "A record with one score: 'Ana: 100' gives ('Ana', [100]).")
hints:
  - "name, rest = line.split(\":\") cuts the record in two."
  - "rest.split(\",\") gives the scores as text; convert each one with int()."
  - "Return name.strip() and the list of scores."
```

```exercise
title: Averages and letters
prompt: |
  Write two functions:

  - `average(scores)` returns the average of a list of numbers, or `0.0` for an empty list;
  - `letter(avg)` returns `"A"` for 90 and above, `"B"` for 75 and above, `"C"` for 50 and above, and `"F"` below 50.
starter: |
  def average(scores):
      """Return the average of scores, or 0.0 for an empty list."""
      pass


  def letter(avg):
      """Return the letter grade for an average."""
      pass
solution: |
  def average(scores):
      """Return the average of scores, or 0.0 for an empty list."""
      if not scores:
          return 0.0
      return sum(scores) / len(scores)


  def letter(avg):
      """Return the letter grade for an average."""
      if avg >= 90:
          return "A"
      if avg >= 75:
          return "B"
      if avg >= 50:
          return "C"
      return "F"
tests: |
  check(average([88, 92, 79]) == (88 + 92 + 79) / 3, "average([88, 92, 79]) should be the exact average.")
  check(average([]) == 0.0, "average([]) should return 0.0.")
  for avg, want in [(95, "A"), (90, "A"), (89.99, "B"), (75, "B"), (74.9, "C"), (50, "C"), (49.99, "F"), (0, "F")]:
      check(letter(avg) == want, "letter({}) should be {!r}, but it is {!r}.".format(avg, want, letter(avg)))
hints:
  - "average: if not scores: return 0.0; otherwise sum(scores) / len(scores)."
  - "letter: check from the top band down, with a return in each if."
```

````exercise
title: Grade book
checkpoint: true
xp: 80
prompt: |
  Write these four functions, then the main program.

  **`parse_line(line)`** takes a record such as `"Nina: 88, 92, 79"` and returns a tuple of the name and a list of whole-number scores: `("Nina", [88, 92, 79])`. Ignore spaces around the name and the scores.

  **`average(scores)`** returns the mean of the list, or `0.0` for an empty list.

  **`letter(avg)`** returns `"A"` for 90 and above, `"B"` for 75 and above, `"C"` for 50 and above, and `"F"` below 50.

  **`report(lines)`** takes a list of records and **returns** a list of report lines (it does not print):

  - one line per student, best average first; students with equal averages in alphabetical order;
  - each line: the name left-aligned in 10, the average right-aligned in 6 with 1 decimal, two spaces, then the letter (from the exact average, not the rounded one);
  - a final line `Class average: 72.8`, the mean of the students' averages, to 1 decimal.

  **The main program** reads records with `input("Record: ")` until an empty line, then prints the report lines. For the sample input:

  ```text
  Ken         95.0  A
  Nina        86.3  B
  Max         64.3  C
  Sam         45.7  F
  Class average: 72.8
  ```
stdin: ["Nina: 88, 92, 79", "Max: 65, 70, 58", "Ken: 95, 91, 99", "Sam: 45, 52, 40", ""]
starter: |
  def parse_line(line):
      """Return (name, scores) from a record such as 'Nina: 88, 92, 79'."""
      pass


  def average(scores):
      """Return the mean of scores, or 0.0 for an empty list."""
      pass


  def letter(avg):
      """Return the letter grade for an average."""
      pass


  def report(lines):
      """Return the report as a list of strings."""
      pass


  # main program: read records until an empty line, then print the report
solution: |
  def parse_line(line):
      """Return (name, scores) from a record such as 'Nina: 88, 92, 79'."""
      name, rest = line.split(":")
      scores = [int(part) for part in rest.split(",") if part.strip()]
      return name.strip(), scores


  def average(scores):
      """Return the mean of scores, or 0.0 for an empty list."""
      if not scores:
          return 0.0
      return sum(scores) / len(scores)


  def letter(avg):
      """Return the letter grade for an average."""
      if avg >= 90:
          return "A"
      if avg >= 75:
          return "B"
      if avg >= 50:
          return "C"
      return "F"


  def report(lines):
      """Return the report as a list of strings."""
      students = []
      for line in lines:
          name, scores = parse_line(line)
          students.append((name, average(scores)))
      students.sort(key=lambda s: (-s[1], s[0]))
      out = [f"{name:<10}{avg:>6.1f}  {letter(avg)}" for name, avg in students]
      class_avg = average([avg for _, avg in students])
      out.append(f"Class average: {class_avg:.1f}")
      return out


  records = []
  while True:
      line = input("Record: ")
      if line == "":
          break
      records.append(line)

  for row in report(records):
      print(row)
tests: |
  for fname in ("parse_line", "average", "letter", "report"):
      check(defined(fname) and callable(globals()[fname]), "Define a function called {}.".format(fname))

  check(parse_line("Nina: 88, 92, 79") == ("Nina", [88, 92, 79]), "parse_line('Nina: 88, 92, 79') should return ('Nina', [88, 92, 79]).")
  check(parse_line("  Sam :40,52 ,45") == ("Sam", [40, 52, 45]), "parse_line should ignore spaces: '  Sam :40,52 ,45' gives ('Sam', [40, 52, 45]).")
  check(parse_line("Ana: 100") == ("Ana", [100]), "A record with one score: 'Ana: 100' gives ('Ana', [100]).")

  check(average([88, 92, 79]) == (88 + 92 + 79) / 3, "average([88, 92, 79]) should be the exact mean.")
  check(average([]) == 0.0, "average([]) should return 0.0.")

  for avg, want in [(95, "A"), (90, "A"), (89.99, "B"), (75, "B"), (74.9, "C"), (50, "C"), (49.99, "F"), (0, "F")]:
      check(letter(avg) == want, "letter({}) should be {!r}, but it is {!r}.".format(avg, want, letter(avg)))

  import io, contextlib
  sample = ["Nina: 88, 92, 79", "Max: 65, 70, 58", "Ken: 95, 91, 99", "Sam: 45, 52, 40"]
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      rows = report(sample)
  check(isinstance(rows, list), "report should return a list of strings.")
  check(buf.getvalue() == "", "report should return its lines, not print them.")
  want = ["Ken         95.0  A", "Nina        86.3  B", "Max         64.3  C", "Sam         45.7  F", "Class average: 72.8"]
  for i, line in enumerate(want):
      check(i < len(rows) and rows[i].rstrip() == line, "report line {} should be {!r}, but it is {!r}.".format(i + 1, line, rows[i] if i < len(rows) else None))
  check(len(rows) == len(want), "report should return one line per student plus the class average.")

  ties = report(["Zara: 80", "Ben: 80", "Mia: 89, 90"])
  check([r.split()[0] for r in ties[:3]] == ["Mia", "Ben", "Zara"], "Equal averages should be sorted by name: Ben before Zara.")
  edge = report(["Ana: 90, 89"])
  check(edge[0].rstrip() == "Ana         89.5  B", "The letter comes from the exact average: 89.5 is a B.")

  printed = [l.rstrip() for l in run_again(sample + [""]).strip().splitlines() if not l.startswith("Record:")]
  check(printed == want, "The main program should read the records until an empty line, then print the report.\nIt printed:\n" + "\n".join(printed))
hints:
  - "Work one function at a time, and press Check after each: the first failing check names the function."
  - "parse_line: name, rest = line.split(\":\"), then convert each part of rest.split(\",\") with int()."
  - "report: build a list of (name, average) pairs, then sort with key=lambda s: (-s[1], s[0])."
  - "The main program: collect the records in a list with a while True loop that breaks on an empty line, then print each line of report(records)."
  - "Each report line is `f\"{name:<10}{avg:>6.1f}  {letter(avg)}\"`."
  - "Main program: a `while True` loop that breaks on an empty line, then a loop that prints each line of `report(records)`."
````

```quiz
- q: "Why are `parse_line`, `average`, `letter` and `report` written as pure functions?"
  options:
    - "So each one can be tested on its own, with no typing and no printing"
    - "Because pure functions run faster"
    - "Because Python requires it"
  answer: 0
  explain: "A pure function only depends on its arguments and returns its result, so a check can call it directly."
- q: "Which key sorts students by average, best first, with ties in alphabetical order?"
  options:
    - "`key=lambda s: (s[1], s[0])`"
    - "`key=lambda s: (-s[1], s[0])`"
    - "`key=lambda s: s[0]`"
  answer: 1
  explain: "The minus sign puts the highest averages first; the name breaks ties alphabetically."
- q: "A student's scores are 90 and 89. Which letter do they get?"
  options:
    - "A, because 89.5 rounds to 90"
    - "B, because the exact average, 89.5, is below 90"
  answer: 1
  explain: "The letter comes from the exact average, not from a rounded one."
- q: "What should `average([])` return in this program, and why?"
  options:
    - "An error, because there are no scores"
    - "0.0, as the specification says, instead of dividing 0 by 0"
    - "None"
  answer: 1
  explain: "Checking for an empty list first avoids a ZeroDivisionError and gives the agreed answer."
```

## Part 1 complete

Congratulations! You have finished Part 1, **Python foundations**. Think about everything you can do now: store and calculate with values, shape text, ask the user questions, make decisions, repeat work, organise data in lists, tuples, dictionaries and sets, and build programs from small, well-named, tested functions.

That is already enough to write real, useful programs. Part 2 turns these skills into **dependable** programs: handling errors and testing properly, reading and writing files, using Python's large library of ready-made tools, designing your own types with classes, and the classic algorithms every programmer should know.
