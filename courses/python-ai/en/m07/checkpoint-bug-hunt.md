---
title: "Checkpoint: bug hunt"
status: published
description: "Module 7 checkpoint: a library loans program has six bugs and a set of tests. Use tracebacks, tests and debugging to find and fix every one."
objectives:
  - "Use error messages and failing tests together to find bugs"
  - "Fix bugs one at a time, without breaking anything else"
  - "Leave the code with every test passing"
---
This is what a lot of a professional programmer's week really looks like: code that **someone else** wrote, a set of tests, and a list of failures. Your job is not to write a program from scratch, but to make an existing one work. It is detective work, and you now have all the tools for it.

The little book exchange next to Corner Café lends books to its members. Its loans program has **six bugs**.

## How the loans work

Each loan is stored as a line of text, like `Ana;Dune;12;14`, with four parts separated by semicolons:

| Part | Example | Meaning |
|---|---|---|
| member | `Ana` | who borrowed the book |
| title | `Dune` | which book |
| start day | `12` | the day of the year it was borrowed: here, day 12 |
| loan length | `14` | how many days the member may keep it |

A book is **due** on its start day plus its length: borrowed on day 12 for 14 days, it is due on day 26. It is **overdue** only **after** that day: on day 26 itself, it is not overdue yet; on day 27, it is.

Late books cost €0.50 for every day late, but never more than €10 per book. Let us check that rule three ways. **In words**: half a euro a day, with a maximum. **In numbers**: 4 days late is 4 × 0.50 = €2.00; 30 days late would be €15.00, which is more than the maximum, so it is €10.00. **In Python**: `min(days_late * 0.5, 10.0)`, because `min` picks the smaller of the two.

## The method

You learned it in this module. Use it here:

1. **Run the program.** The first bug makes it crash before any test runs. Read the traceback: the last line says what, the lines above say where.
2. Once it runs, the little test runner at the bottom prints the **failing tests**. Pick one. Read what it expects.
3. **Look at the real values.** Use print debugging, or work out a small case by hand, and compare it with what the test expects.
4. **Fix the cause**, run again, and check that the number of passing tests went up, not down.
5. **Do not change the tests.** They describe what the program must do. If a correct test fails, the code is wrong.

## Warm-up: two small bugs

Practise the method on a short program first.

```exercise
title: Due today is not late
prompt: |
  This short program has **two** bugs, and three tests. Run it, read which tests fail, and fix the two functions, so that it prints `3 passed, 0 failed`. Do not change the tests.
starter: |
  def due_day(start, length):
      """The day a book is due back: start day + loan length."""
      return start - length

  def is_overdue(start, length, today):
      """True if today is after the due day. A book due today is not overdue yet."""
      return today >= due_day(start, length)

  # ---- tests: do not change anything below this line ----

  def test_due_day():
      assert due_day(10, 14) == 24

  def test_not_overdue_on_due_day():
      assert is_overdue(10, 14, 24) is False

  def test_overdue_next_day():
      assert is_overdue(10, 14, 25) is True

  passed = 0
  failed = 0
  for test in [test_due_day, test_not_overdue_on_due_day, test_overdue_next_day]:
      try:
          test()
          passed += 1
      except AssertionError:
          print("FAIL", test.__name__)
          failed += 1
  print(f"{passed} passed, {failed} failed")
solution: |
  def due_day(start, length):
      """The day a book is due back: start day + loan length."""
      return start + length

  def is_overdue(start, length, today):
      """True if today is after the due day. A book due today is not overdue yet."""
      return today > due_day(start, length)

  # ---- tests: do not change anything below this line ----

  def test_due_day():
      assert due_day(10, 14) == 24

  def test_not_overdue_on_due_day():
      assert is_overdue(10, 14, 24) is False

  def test_overdue_next_day():
      assert is_overdue(10, 14, 25) is True

  passed = 0
  failed = 0
  for test in [test_due_day, test_not_overdue_on_due_day, test_overdue_next_day]:
      try:
          test()
          passed += 1
      except AssertionError:
          print("FAIL", test.__name__)
          failed += 1
  print(f"{passed} passed, {failed} failed")
tests: |
  check(output.strip().endswith("3 passed, 0 failed"), "The program should print: 3 passed, 0 failed")
  check(due_day(1, 7) == 8 and due_day(100, 21) == 121, "due_day should add the loan length to the start day.")
  check(is_overdue(1, 7, 8) is False and is_overdue(1, 7, 9) is True and is_overdue(1, 7, 3) is False, "is_overdue: due today is not overdue; the day after is.")
  check("assert is_overdue(10, 14, 24) is False" in source, "Do not change the tests.")
hints:
  - "test_due_day fails: is a due day before or after the start day?"
  - "Due today is not overdue yet, so the comparison must be strict: > instead of >=."
```

## The loans program

````exercise
title: Fix the loans program
checkpoint: true
prompt: |
  Fix all six bugs, so that the program prints `7 passed, 0 failed`. The checks also test the functions with cases that are not in the visible tests, so fix the real causes, rather than writing special code just for the test values.
starter: |
  def parse_loan(line):
      """Turn 'Ana;Dune;12;14' into ('Ana', 'Dune', 12, 14): member, title, start day, loan length."""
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
      """How many books each member has, e.g. {'Ana': 2, 'Ben': 1}."""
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

  LOANS = [parse_loan(x) for x in ["Ana;Dune;1;14", "Ben;Emma;5;7", "Ana;Neuromancer;10;21"]]

  def test_parse_loan():
      assert parse_loan("Ana; Dune ;12;14") == ("Ana", "Dune", 12, 14)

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
      assert books_per_member(LOANS) == {"Ana": 2, "Ben": 1}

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
      """Turn 'Ana;Dune;12;14' into ('Ana', 'Dune', 12, 14): member, title, start day, loan length."""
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
      """How many books each member has, e.g. {'Ana': 2, 'Ben': 1}."""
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

  LOANS = [parse_loan(x) for x in ["Ana;Dune;1;14", "Ben;Emma;5;7", "Ana;Neuromancer;10;21"]]

  def test_parse_loan():
      assert parse_loan("Ana; Dune ;12;14") == ("Ana", "Dune", 12, 14)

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
      assert books_per_member(LOANS) == {"Ana": 2, "Ben": 1}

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
  for line in ['assert overdue(LOANS, 15) == ["Emma"]', 'assert total_fees(LOANS, 20) == 6.5', 'assert late_fee(30) == 10.0', 'assert books_per_member(LOANS) == {"Ana": 2, "Ben": 1}']:
      check(line in source, "Do not change the tests: this line is missing: " + line)
  check(parse_loan("  Lucy ; Emma ; 3 ; 7 ") == ("Lucy", "Emma", 3, 7), "parse_loan should strip spaces and convert both numbers.")
  check(late_fee(19) == 9.5 and late_fee(20) == 10.0 and late_fee(1) == 0.5, "late_fee: €0.50 a day up to a maximum of €10.")
  loans = [("Ana", "Dune", 1, 14), ("Ben", "Emma", 5, 7), ("Ana", "Neuromancer", 10, 21)]
  check(overdue(loans, 31) == ["Dune", "Emma"], "On day 31, Neuromancer is due that day and is not overdue yet.")
  check(overdue(loans, 12) == [], "On day 12 nothing is overdue: Emma is due that day.")
  check(books_per_member([]) == {} and books_per_member(loans[:1]) == {"Ana": 1}, "books_per_member should count from zero.")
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
- q: "The first bug crashes the program before any test runs. Where do you start?"
  options:
    - "With the last test"
    - "With the traceback: its last line says what went wrong, and the lines above say where"
    - "By deleting the tests"
  answer: 1
  explain: "A crash stops everything. Read the traceback, fix that first, then the tests can run."
- q: "A test fails, and you are sure the test is correct. What do you change?"
  options:
    - "The test"
    - "The code"
    - "Nothing"
  answer: 1
  explain: "The tests describe what the program must do. If a correct test fails, the code is wrong."
- q: "What is `min(30 * 0.5, 10.0)`?"
  options:
    - "15.0"
    - "10.0"
    - "30.0"
  answer: 1
  explain: "30 × 0.5 = 15.0, and min picks the smaller value: the €10 maximum."
- q: "Is `today - start + days` the same as `today - (start + days)`?"
  options:
    - "Yes"
    - "No: the first one adds days, the second one subtracts them"
  answer: 1
  explain: "Without brackets, Python works from left to right: (today - start) + days. The brackets make all of start + days be subtracted."
```

## Module complete

You can now read error messages calmly, handle and raise exceptions, find bugs with a method instead of guesses, and test your code so that it stays right. These are the skills that turn programs that **usually** work into programs people can **depend on**.

Next, your programs learn to remember things after they stop: Module 8 is about **files**, and the formats that most real data comes in.
