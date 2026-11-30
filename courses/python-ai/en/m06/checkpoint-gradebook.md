---
title: "Checkpoint: grade book"
status: published
description: "Part 1 final checkpoint: build a grade book from small, tested functions that parse records, compute averages, assign letters and produce a ranked report."
objectives:
  - "Design a program as a set of small functions with clear contracts"
  - "Combine strings, numbers, collections, loops and decisions"
  - "Meet a detailed specification exactly"
---
This is the last checkpoint of Part 1, and it uses almost everything you have learned. A teacher keeps marks as lines of text. Your program turns them into a ranked report with letter grades.

The checks test each function **separately**, the way professional code is tested, and then the whole program. Build and check one function at a time: press **Check** after each one, and the message will tell you which function still needs work.

## The grade book

````exercise
title: Grade book
checkpoint: true
xp: 80
prompt: |
  Write these four functions, then the main program.

  **`parse_line(line)`** takes a record such as `"Eleni: 88, 92, 79"` and returns a tuple of the name and a list of whole-number scores: `("Eleni", [88, 92, 79])`. Ignore spaces around the name and the scores.

  **`average(scores)`** returns the mean of the list, or `0.0` for an empty list.

  **`letter(avg)`** returns `"A"` for 90 and above, `"B"` for 75 and above, `"C"` for 50 and above, and `"F"` below 50.

  **`report(lines)`** takes a list of records and **returns** a list of report lines (it does not print):

  - one line per student, best average first; students with equal averages in alphabetical order;
  - each line: the name left-aligned in 10, the average right-aligned in 6 with 1 decimal, two spaces, then the letter (from the exact average, not the rounded one);
  - a final line `Class average: 72.8`, the mean of the students' averages, to 1 decimal.

  **The main program** reads records with `input("Record: ")` until an empty line, then prints the report lines. For the sample input:

  ```text
  Yuki        95.0  A
  Eleni       86.3  B
  Marco       64.3  C
  Sam         45.7  F
  Class average: 72.8
  ```
stdin: ["Eleni: 88, 92, 79", "Marco: 65, 70, 58", "Yuki: 95, 91, 99", "Sam: 45, 52, 40", ""]
starter: |
  def parse_line(line):
      """Return (name, scores) from a record such as 'Eleni: 88, 92, 79'."""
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
      """Return (name, scores) from a record such as 'Eleni: 88, 92, 79'."""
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

  check(parse_line("Eleni: 88, 92, 79") == ("Eleni", [88, 92, 79]), "parse_line('Eleni: 88, 92, 79') should return ('Eleni', [88, 92, 79]).")
  check(parse_line("  Sam :40,52 ,45") == ("Sam", [40, 52, 45]), "parse_line should ignore spaces: '  Sam :40,52 ,45' gives ('Sam', [40, 52, 45]).")
  check(parse_line("Ana: 100") == ("Ana", [100]), "A record with one score: 'Ana: 100' gives ('Ana', [100]).")

  check(average([88, 92, 79]) == (88 + 92 + 79) / 3, "average([88, 92, 79]) should be the exact mean.")
  check(average([]) == 0.0, "average([]) should return 0.0.")

  for avg, want in [(95, "A"), (90, "A"), (89.99, "B"), (75, "B"), (74.9, "C"), (50, "C"), (49.99, "F"), (0, "F")]:
      check(letter(avg) == want, "letter({}) should be {!r}, but it is {!r}.".format(avg, want, letter(avg)))

  import io, contextlib
  sample = ["Eleni: 88, 92, 79", "Marco: 65, 70, 58", "Yuki: 95, 91, 99", "Sam: 45, 52, 40"]
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      rows = report(sample)
  check(isinstance(rows, list), "report should return a list of strings.")
  check(buf.getvalue() == "", "report should return its lines, not print them.")
  want = ["Yuki        95.0  A", "Eleni       86.3  B", "Marco       64.3  C", "Sam         45.7  F", "Class average: 72.8"]
  for i, line in enumerate(want):
      check(i < len(rows) and rows[i].rstrip() == line, "report line {} should be {!r}, but it is {!r}.".format(i + 1, line, rows[i] if i < len(rows) else None))
  check(len(rows) == len(want), "report should return one line per student plus the class average.")

  ties = report(["Zoe: 80", "Adam: 80", "Mia: 89, 90"])
  check([r.split()[0] for r in ties[:3]] == ["Mia", "Adam", "Zoe"], "Equal averages should be sorted by name: Adam before Zoe.")
  edge = report(["Ana: 90, 89"])
  check(edge[0].rstrip() == "Ana         89.5  B", "The letter comes from the exact average: 89.5 is a B.")

  printed = [l.rstrip() for l in run_again(sample + [""]).strip().splitlines() if not l.startswith("Record:")]
  check(printed == want, "The main program should read the records until an empty line, then print the report.\nIt printed:\n" + "\n".join(printed))
hints:
  - "Work one function at a time, and press Check after each: the first failing check names the function."
  - "parse_line: `name, rest = line.split(\":\")`, then convert each part of `rest.split(\",\")` with `int()`."
  - "report: build a list of (name, average) pairs, then sort with `key=lambda s: (-s[1], s[0])`."
  - "Each report line is `f\"{name:<10}{avg:>6.1f}  {letter(avg)}\"`."
  - "Main program: a `while True` loop that breaks on an empty line, then a loop that prints each line of `report(records)`."
````

```quiz
- q: "Why does the checkpoint ask `report` to return lines instead of printing them?"
  options:
    - "Printing is not allowed in functions"
    - "Returned lines can be tested, saved to a file or sent elsewhere; printing only reaches the screen"
    - "It is faster"
  answer: 1
  explain: "Keeping report pure makes it testable and reusable; the main program decides to print."
- q: "Sorting with `key=lambda s: (-s[1], s[0])` orders students by…"
  options:
    - "Name, then average"
    - "Highest average first, then name alphabetically"
    - "Lowest average first"
  answer: 1
  explain: "Tuples compare item by item: the negated average puts high averages first; the name breaks ties."
```

## Part 1 complete

You have finished **Python foundations**. You can store and shape data, make decisions, repeat work, organise data in collections and structure programs with functions. That is the core of programming in any language.

Part 2, **Python for real work**, builds on this: errors, debugging and testing; files and data formats; the standard library; object-oriented programming; Pythonic style; and algorithms and their speed. Part 3, **Data and AI**, is where you build machine learning from scratch.
