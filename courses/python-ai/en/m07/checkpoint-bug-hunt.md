---
title: "Checkpoint: bug hunt"
status: published
description: "Module 7 checkpoint: a library loans program has six bugs and a test suite. Use tracebacks, tests and debugging to find and fix every one."
objectives:
  - "Use tracebacks and failing tests together to locate bugs"
  - "Fix bugs one at a time without breaking anything else"
  - "Leave the code with every test passing"
---
This is what much of a professional developer's week looks like: code someone else wrote, a test suite, and a list of failures. The library at Café Kiln's neighbour, a small book exchange, tracks loans with the program below. It has **six bugs**.

Loans are stored as text lines like `Ada;Dune;12;14`: the member, the title, the day the book was borrowed (day 12 of the year) and the loan length in days. A book is **due** on its start day plus its length, and is **overdue** only after that day.

Work methodically:

1. Run the program. The first bug crashes it before any test runs: read the traceback.
2. Once it runs, the test runner lists the failing tests. Pick one, read what it expects, find the cause, fix it, run again.
3. Do not change the tests. They describe what the program must do.

## The program

````exercise
title: Fix the loans program
checkpoint: true
prompt: |
  Fix all six bugs, so that the program prints `7 passed, 0 failed`. The checks also test the functions with cases that are not in the visible tests, so fix the real causes rather than special-casing the test values.
starter: |
  def parse_loan(line):
      """Turn 'Ada;Dune;12;14' into ('Ada', 'Dune', 12, 14): member, title, start day, loan length."""
      name, title, start, days = line.split(",")
      return name.strip(), title.strip(), start, days


  def late_fee(days_late):
      """€0.50 per day late, at most €10. Nothing if the book is not late."""
      if days_late <= 0:
          return 0.0
      return max(days_late * 0.5, 10.0)


  def overdue(loans, today):
      """Titles not returned by their due day (start + length). A book due today is not overdue yet."""
      return [title for name, title, start, days in loans if start + days <= today]


  def books_per_member(loans):
      """How many books each member has, e.g. {'Ada': 2, 'Alan': 1}."""
      counts = {}
      for name, title, start, days in loans:
          counts[name] = counts.get(name, 1) + 1
      return counts


  def total_fees(loans, today):
      """The total of all late fees on the given day, rounded to cents."""
      total = 0
      for name, title, start, days in loans:
          days_late = today - start + days
          total += late_fee(days_late)
      return round(total, 2)


  # ---- tests: do not change anything below this line ----

  LOANS = [parse_loan(x) for x in ["Ada;Dune;1;14", "Alan;Emma;5;7", "Ada;Neuromancer;10;21"]]

  def test_parse_loan():
      assert parse_loan("Ada; Dune ;12;14") == ("Ada", "Dune", 12, 14)

  def test_late_fee_on_time():
      assert late_fee(0) == 0.0 and late_fee(-3) == 0.0

  def test_late_fee_per_day():
      assert late_fee(4) == 2.0

  def test_late_fee_capped():
      assert late_fee(30) == 10.0

  def test_overdue():
      # due days: Dune 15, Emma 12, Neuromancer 31
      assert overdue(LOANS, 15) == ["Emma"]

  def test_books_per_member():
      assert books_per_member(LOANS) == {"Ada": 2, "Alan": 1}

  def test_total_fees():
      # on day 20: Dune is 5 days late (2.50) and Emma 8 days late (4.00)
      assert total_fees(LOANS, 20) == 6.5

  def run_tests():
      passed, failed = 0, []
      for name, func in list(globals().items()):
          if name.startswith("test_") and callable(func):
              try:
                  func()
                  passed += 1
              except Exception as err:
                  failed.append(f"{name} ({type(err).__name__})")
      for f in failed:
          print("FAIL", f)
      print(f"{passed} passed, {len(failed)} failed")

  run_tests()
solution: |
  def parse_loan(line):
      """Turn 'Ada;Dune;12;14' into ('Ada', 'Dune', 12, 14): member, title, start day, loan length."""
      name, title, start, days = line.split(";")
      return name.strip(), title.strip(), int(start), int(days)


  def late_fee(days_late):
      """€0.50 per day late, at most €10. Nothing if the book is not late."""
      if days_late <= 0:
          return 0.0
      return min(days_late * 0.5, 10.0)


  def overdue(loans, today):
      """Titles not returned by their due day (start + length). A book due today is not overdue yet."""
      return [title for name, title, start, days in loans if start + days < today]


  def books_per_member(loans):
      """How many books each member has, e.g. {'Ada': 2, 'Alan': 1}."""
      counts = {}
      for name, title, start, days in loans:
          counts[name] = counts.get(name, 0) + 1
      return counts


  def total_fees(loans, today):
      """The total of all late fees on the given day, rounded to cents."""
      total = 0
      for name, title, start, days in loans:
          days_late = today - (start + days)
          total += late_fee(days_late)
      return round(total, 2)


  # ---- tests: do not change anything below this line ----

  LOANS = [parse_loan(x) for x in ["Ada;Dune;1;14", "Alan;Emma;5;7", "Ada;Neuromancer;10;21"]]

  def test_parse_loan():
      assert parse_loan("Ada; Dune ;12;14") == ("Ada", "Dune", 12, 14)

  def test_late_fee_on_time():
      assert late_fee(0) == 0.0 and late_fee(-3) == 0.0

  def test_late_fee_per_day():
      assert late_fee(4) == 2.0

  def test_late_fee_capped():
      assert late_fee(30) == 10.0

  def test_overdue():
      # due days: Dune 15, Emma 12, Neuromancer 31
      assert overdue(LOANS, 15) == ["Emma"]

  def test_books_per_member():
      assert books_per_member(LOANS) == {"Ada": 2, "Alan": 1}

  def test_total_fees():
      # on day 20: Dune is 5 days late (2.50) and Emma 8 days late (4.00)
      assert total_fees(LOANS, 20) == 6.5

  def run_tests():
      passed, failed = 0, []
      for name, func in list(globals().items()):
          if name.startswith("test_") and callable(func):
              try:
                  func()
                  passed += 1
              except Exception as err:
                  failed.append(f"{name} ({type(err).__name__})")
      for f in failed:
          print("FAIL", f)
      print(f"{passed} passed, {len(failed)} failed")

  run_tests()
tests: |
  check(output.strip().endswith("7 passed, 0 failed"), "The program should end by printing: 7 passed, 0 failed")
  for line in ['assert overdue(LOANS, 15) == ["Emma"]', 'assert total_fees(LOANS, 20) == 6.5', 'assert late_fee(30) == 10.0', 'assert books_per_member(LOANS) == {"Ada": 2, "Alan": 1}']:
      check(line in source, "Do not change the tests: this line is missing: " + line)
  check(parse_loan("  Grace ; Emma ; 3 ; 7 ") == ("Grace", "Emma", 3, 7), "parse_loan should strip spaces and convert both numbers.")
  check(late_fee(19) == 9.5 and late_fee(20) == 10.0 and late_fee(1) == 0.5, "late_fee: €0.50 a day up to a maximum of €10.")
  loans = [("Ada", "Dune", 1, 14), ("Alan", "Emma", 5, 7), ("Ada", "Neuromancer", 10, 21)]
  check(overdue(loans, 31) == ["Dune", "Emma"], "On day 31, Neuromancer is due that day and is not overdue yet.")
  check(overdue(loans, 12) == [], "On day 12 nothing is overdue: Emma is due that day.")
  check(books_per_member([]) == {} and books_per_member(loans[:1]) == {"Ada": 1}, "books_per_member should count from zero.")
  check(total_fees(loans, 12) == 0.0, "On day 12 there are no fees.")
  check(total_fees(loans, 100) == 30.0, "On day 100 every book has reached the €10 cap: 30.0 in total.")
hints:
  - "Bug 1 is a crash: the lines are separated by semicolons."
  - "parse_loan returns the day numbers as text. Convert both with int()."
  - "late_fee should never charge more than €10. Which of min and max gives the smaller value?"
  - "overdue: due today is not overdue yet, so the comparison must be strict."
  - "books_per_member: what should the count start from?"
  - "total_fees: today - start + days is not the same as today - (start + days)."
````

```quiz
- q: "The program crashes before any test runs. Where do you look first?"
  options:
    - "At the test that is listed first"
    - "At the traceback: the last line and the failing line"
    - "At the end of the file"
  answer: 1
  explain: "A crash at start-up comes with a traceback that points to the failing line."
- q: "A test fails after your fix, but it passed before. What should you do?"
  options:
    - "Change the test so it passes"
    - "Treat it as a regression: your fix broke something; look at what you changed"
    - "Ignore it"
  answer: 1
  explain: "Tests describe the required behaviour. A newly failing test means the last change has a side effect."
```

## Module complete

You can now read tracebacks, handle and raise exceptions, debug without guessing, and protect your work with tests. These habits pay off in every module that follows, and in every program you will ever maintain.
