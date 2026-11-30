---
title: Testing your code
status: published
description: Check your functions automatically with test functions - choose test cases at the edges, test that errors are raised, write the tests first, and keep a test for every bug you fix.
objectives:
  - "Explain why programmers write tests, and what a test case is"
  - "Choose test cases: normal values, edges, and bad input"
  - "Write test functions with assert, and run them with a small test runner"
  - "Test that a function raises an error when it should"
  - "Write the tests first, and add a test for every bug you fix"
---
Before a new car is sold, the company crashes some of them into walls on purpose, to check that the seat belts and airbags work. A chef tastes the soup before it goes out to the customers. A pilot goes through a checklist before every flight, even after flying for thirty years.

They all **test**: they check, on purpose and in a planned way, that things work **before** it matters. Programmers do the same. A **test** is a small piece of code that runs your code with chosen inputs and checks the answers automatically. You met `assert` in Module 6. In this lesson, you will learn to test properly, the way professional programmers do every day.

## Why test?

You can test by hand: run the program, type some inputs, look at the output. That is fine once. But programs change. Every time you fix a bug or add a feature, something that worked yesterday might break today, and checking everything by hand again, every time, is slow and easy to forget.

Automatic tests give you three things:

1. **They catch bugs early**, often before anyone else sees them.
2. **They let you change code without fear.** After every change, run the tests: if they all pass, you did not break anything. A bug that comes back after it was fixed is called a **regression**, and tests are the best protection against it.
3. **They explain the code.** A test like `assert free_delivery(50) is True` tells a reader exactly what the function should do at €50.

## Test cases

A **test case** is one input together with the output you expect for it. The skill of testing is choosing **good** test cases. Take this rule: "orders of €50 or more get free delivery".

```python run
def free_delivery(total):
    """Return True if an order of total euros gets free delivery."""
    return total >= 50
```

Which test cases should we choose? Think in three groups:

| Group | Test cases | Why |
|---|---|---|
| **Normal values** | 20 → False, 80 → True | the usual cases work |
| **Edges** | 50 → True, 49.99 → False | the exact boundary, where mistakes hide |
| **Unusual values** | 0 → False, a huge order → True | the extremes still make sense |

The **edges** are the most important. You have seen it since Module 3: `>=` and `>` give the same answers everywhere, **except exactly at the edge**. A test with 80 cannot tell them apart; a test with 50 can.

## Test functions

Real projects put their tests in **test functions**: functions whose names start with `test_`, each checking one thing with `assert`:

```python run
def free_delivery(total):
    """Return True if an order of total euros gets free delivery."""
    return total >= 50

def test_small_order_pays():
    assert free_delivery(20) is False

def test_big_order_is_free():
    assert free_delivery(80) is True

def test_exactly_fifty_is_free():
    assert free_delivery(50) is True, "€50 should already be free"

def test_just_below_fifty_pays():
    assert free_delivery(49.99) is False

test_small_order_pays()
test_big_order_is_free()
test_exactly_fifty_is_free()
test_just_below_fifty_pays()
print("All tests passed.")
```

Each test has a **name that says what it checks**. When one fails, the name alone tells you what is broken: "test_exactly_fifty_is_free failed" is much more useful than "a test failed".

The text after the comma in an `assert` is the message shown if it fails. Change `>=` to `>` in the function and run it: the third test stops the program with `AssertionError: €50 should already be free`.

## A tiny test runner

Calling each test by hand, and stopping at the first failure, is not ideal. We would rather run **all** the tests and get a report. A **test runner** does exactly that:

```python run
def free_delivery(total):
    """Return True if an order of total euros gets free delivery."""
    return total > 50          # a bug at the edge!

def test_small_order_pays():
    assert free_delivery(20) is False

def test_exactly_fifty_is_free():
    assert free_delivery(50) is True

def test_big_order_is_free():
    assert free_delivery(80) is True

def run_tests(tests):
    """Run every test function, and report how many passed and failed."""
    passed = 0
    failed = 0
    for test in tests:
        try:
            test()
            passed += 1
        except AssertionError:
            print(f"FAIL {test.__name__}")
            failed += 1
    print(f"{passed} passed, {failed} failed")

run_tests([test_small_order_pays, test_exactly_fifty_is_free, test_big_order_is_free])
```

This brings together many things you know: a list of functions (functions are values!), a loop, and `try`/`except` to catch each test's `AssertionError` so that the next test still runs. `test.__name__` is the name of the function, as a string.

Professional programmers use a ready-made test runner called **pytest**. It finds every function whose name starts with `test_`, runs them all, and prints a detailed report. It works on your own computer, not on this page, but the tests you write look exactly like the ones in this lesson.

## Many cases at once

When a function has many test cases, writing a test function for each one gets long. Put the cases in a **table** (a list of pairs), and check them in a loop:

```python run
def grade(score):
    """Return A for 90+, B for 75+, C for 50+, otherwise F."""
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 50:
        return "C"
    return "F"

def test_grade():
    cases = [(100, "A"), (90, "A"), (89, "B"), (75, "B"), (74, "C"), (50, "C"), (49, "F"), (0, "F")]
    for score, expected in cases:
        actual = grade(score)
        assert actual == expected, f"grade({score}) should be {expected}, not {actual}"

test_grade()
print("All grade tests passed.")
```

Notice that the table tests **both sides of every edge**: 90 and 89, 75 and 74, 50 and 49. And the message says exactly which case failed, with the expected and actual values. That is exactly how the checks in this course are written.

## Testing that errors are raised

In the last lesson, you made functions **refuse** bad input by raising errors. That is behaviour too, and it should be tested: a test should **fail** if the error is **not** raised.

```python run
def check_age(age):
    """Return age if it is from 0 to 130; otherwise raise ValueError."""
    if age < 0 or age > 130:
        raise ValueError(f"age must be from 0 to 130, not {age}")
    return age

def test_negative_age_is_refused():
    try:
        check_age(-1)
    except ValueError:
        return                       # good: the error was raised
    assert False, "check_age(-1) should raise ValueError"

test_negative_age_is_refused()
print("Passed.")
```

If `check_age(-1)` raises a `ValueError`, the `except` catches it and the test returns: it passed. If no error is raised, the code reaches `assert False`, which always fails, with a message explaining what should have happened.

## Testing with decimals

Remember that decimal numbers are stored with tiny errors: `0.1 + 0.2 == 0.3` is `False`. So do not test decimal results with `==`. Round them, or check that the difference is tiny:

```python run
total = 0.1 + 0.2
assert round(total, 2) == 0.3
assert abs(total - 0.3) < 1e-9
print("Both tests pass.")
```

`1e-9` means 0.000000001: "close enough to count as equal".

## Write the tests first

Here is a surprising idea that many professional teams use: write the tests **before** the code. It is called **test-driven development** (TDD), and it goes in three steps:

1. **Red**: write a test for something the code cannot do yet. Run it: it fails.
2. **Green**: write the simplest code that makes the test pass.
3. **Tidy up**: improve the code, and run the tests again to check you did not break anything.

Writing the test first makes you decide exactly **what** the function should do, including the edges, before you think about **how**. And when the tests pass, you know you are done.

## A test for every bug

When you find and fix a bug, always add a test that would have caught it. Then that bug can never come back without someone noticing. Over time, your tests become a record of every mistake the program ever had, guarding against all of them at once.

## Common mistakes

**Testing only easy, normal values.** Most bugs hide at the edges. Test both sides of every boundary.

**Tests that cannot fail.** A test like `assert grade(95)` passes for any non-empty answer, even `"F"`. Always compare with the exact expected value.

**Changing the test to make it pass.** If a correct test fails, fix the code, not the test.

**Comparing decimals with `==`.** Round first, or use a tiny tolerance.

**No message in the assert.** A message with the expected and actual values saves a lot of time when a test fails.

## Your turn

```exercise
title: Tests that catch bugs
prompt: |
  The function `grade(score)` in the starter is correct. Write **at least five** `assert` lines that test it, including both sides of the edges. The checks will run your asserts against three broken versions of `grade`. Good tests must catch all three.
starter: |
  def grade(score):
      """Return A for 90+, B for 75+, C for 50+, otherwise F."""
      if score >= 90:
          return "A"
      if score >= 75:
          return "B"
      if score >= 50:
          return "C"
      return "F"

  # your asserts here
solution: |
  def grade(score):
      """Return A for 90+, B for 75+, C for 50+, otherwise F."""
      if score >= 90:
          return "A"
      if score >= 75:
          return "B"
      if score >= 50:
          return "C"
      return "F"

  assert grade(95) == "A"
  assert grade(90) == "A"
  assert grade(89) == "B"
  assert grade(75) == "B"
  assert grade(74) == "C"
  assert grade(50) == "C"
  assert grade(49) == "F"
tests: |
  asserts = [l.strip() for l in source.splitlines() if l.strip().startswith("assert ")]
  check(len(asserts) >= 5, "Write at least five assert lines.")
  def catches(broken):
      try:
          exec("\n".join(asserts), {"grade": broken})
      except AssertionError:
          return True
      return False
  def wrong_a(s):
      return "A" if s > 90 else "B" if s >= 75 else "C" if s >= 50 else "F"
  def wrong_c(s):
      return "A" if s >= 90 else "B" if s >= 75 else "C" if s > 50 else "F"
  def wrong_order(s):
      return "A" if s >= 90 else "C" if s >= 50 else "B" if s >= 75 else "F"
  check(catches(wrong_a), "Your asserts did not catch a grade that gives B for exactly 90. Test the edge: grade(90).")
  check(catches(wrong_c), "Your asserts did not catch a grade that gives F for exactly 50. Test grade(50).")
  check(catches(wrong_order), "Your asserts did not catch a grade that never gives B. Test a score from 75 to 89.")
hints:
  - "For each edge (90, 75, 50), test the edge itself and the score just below it."
  - "Compare with the exact letter: assert grade(90) == \"A\""
```

```exercise
title: "Test first: make the tests pass"
prompt: |
  The tests below were written first. Write the function `initials(full_name)` so that **all** of them pass. Do not change the tests.
starter: |
  def initials(full_name):
      pass

  def test_two_names():
      assert initials("Ada Lovelace") == "A.L."

  def test_lowercase_input():
      assert initials("grace hopper") == "G.H."

  def test_three_names():
      assert initials("Tim Berners Lee") == "T.B.L."

  def test_extra_spaces():
      assert initials("  alan   turing ") == "A.T."

  def test_hyphenated_name_counts_once():
      assert initials("Jean-Paul Sartre") == "J.S."

  def test_empty():
      assert initials("") == ""

  for t in [test_two_names, test_lowercase_input, test_three_names, test_extra_spaces, test_hyphenated_name_counts_once, test_empty]:
      t()
  print("all tests passed")
solution: |
  def initials(full_name):
      """Return the initials of a name, like 'A.L.' for 'Ada Lovelace'."""
      return "".join([word[0].upper() + "." for word in full_name.split()])

  def test_two_names():
      assert initials("Ada Lovelace") == "A.L."

  def test_lowercase_input():
      assert initials("grace hopper") == "G.H."

  def test_three_names():
      assert initials("Tim Berners Lee") == "T.B.L."

  def test_extra_spaces():
      assert initials("  alan   turing ") == "A.T."

  def test_hyphenated_name_counts_once():
      assert initials("Jean-Paul Sartre") == "J.S."

  def test_empty():
      assert initials("") == ""

  for t in [test_two_names, test_lowercase_input, test_three_names, test_extra_spaces, test_hyphenated_name_counts_once, test_empty]:
      t()
  print("all tests passed")
tests: |
  check(output.strip().endswith("all tests passed"), "All the tests should pass, and the program should print: all tests passed")
  check(initials("Linus Torvalds") == "L.T." and initials("x") == "X.", "initials should work for other names too.")
  for name in ["test_two_names", "test_lowercase_input", "test_three_names", "test_extra_spaces", "test_hyphenated_name_counts_once", "test_empty"]:
      check(defined(name), "Keep the test {} as it is.".format(name))
  check('assert initials("Jean-Paul Sartre") == "J.S."' in source, "Do not change the tests.")
hints:
  - "full_name.split() splits on any amount of space, and ignores spaces at the ends."
  - "Take the first letter of each word, make it a capital and add a dot; join the pieces with \"\"."
```

```exercise
title: A test runner
prompt: |
  Write `run_tests(tests)`. It takes a list of test functions and runs each one:

  - if the test raises an `AssertionError`, print `FAIL <name of the test>`;
  - at the end, print the report, like `2 passed, 1 failed`.

  Use `test.__name__` for the name. Then run it with the three tests in the starter (one of them fails on purpose).
starter: |
  def test_addition():
      assert 2 + 2 == 4

  def test_upper():
      assert "abc".upper() == "ABC"

  def test_wrong_on_purpose():
      assert len("hello") == 4

  def run_tests(tests):
      pass
solution: |
  def test_addition():
      assert 2 + 2 == 4

  def test_upper():
      assert "abc".upper() == "ABC"

  def test_wrong_on_purpose():
      assert len("hello") == 4

  def run_tests(tests):
      """Run each test function and report how many passed and failed."""
      passed = 0
      failed = 0
      for test in tests:
          try:
              test()
              passed += 1
          except AssertionError:
              print(f"FAIL {test.__name__}")
              failed += 1
      print(f"{passed} passed, {failed} failed")

  run_tests([test_addition, test_upper, test_wrong_on_purpose])
tests: |
  import io, contextlib
  check(output_lines == ["FAIL test_wrong_on_purpose", "2 passed, 1 failed"], "The output should be: FAIL test_wrong_on_purpose / 2 passed, 1 failed")
  def ok():
      assert True
  def bad():
      assert False
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      run_tests([bad, ok, bad])
  got = buf.getvalue().strip().splitlines()
  check(got == ["FAIL bad", "FAIL bad", "1 passed, 2 failed"], "For the tests bad, ok, bad, run_tests should print: FAIL bad / FAIL bad / 1 passed, 2 failed")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      run_tests([])
  check(buf.getvalue().strip() == "0 passed, 0 failed", "With no tests, it should print: 0 passed, 0 failed")
hints:
  - "Count passed and failed, starting at 0."
  - "For each test: try: test() and add 1 to passed; except AssertionError: print the FAIL line and add 1 to failed."
  - "Print the report after the loop."
```

```exercise
title: Test that it refuses
prompt: |
  `check_percent(p)` returns `p` if it is from 0 to 100, and raises `ValueError` otherwise. Write a test function `test_refuses_150()` that **passes** when `check_percent(150)` raises `ValueError`, and **fails** with an `AssertionError` when it does not. Then call your test.

  The checks will also run your test against a broken `check_percent` that forgets to refuse.
starter: |
  def check_percent(p):
      """Return p if it is from 0 to 100; otherwise raise ValueError."""
      if p < 0 or p > 100:
          raise ValueError(f"percent must be from 0 to 100, not {p}")
      return p

  def test_refuses_150():
      pass
solution: |
  def check_percent(p):
      """Return p if it is from 0 to 100; otherwise raise ValueError."""
      if p < 0 or p > 100:
          raise ValueError(f"percent must be from 0 to 100, not {p}")
      return p

  def test_refuses_150():
      try:
          check_percent(150)
      except ValueError:
          return
      assert False, "check_percent(150) should raise ValueError"

  test_refuses_150()
tests: |
  check(defined("test_refuses_150"), "Define test_refuses_150.")
  test_refuses_150()
  space = test_refuses_150.__globals__
  saved = space["check_percent"]
  space["check_percent"] = lambda p: p
  try:
      test_refuses_150()
      caught = False
  except AssertionError:
      caught = True
  finally:
      space["check_percent"] = saved
  check(caught, "Your test should fail (with an AssertionError) when check_percent does not raise an error.")
hints:
  - "Call check_percent(150) inside try:, and return from the test in except ValueError:."
  - "After the try statement, assert False, with a message: the error was not raised."
```

```quiz
- q: "Which of these is the most valuable extra test for a function that gives free delivery on orders of €50 or more?"
  options:
    - "An order of €500"
    - "An order of exactly €50"
    - "An order of €30, written a second time"
  answer: 1
  explain: "Edges are where mistakes hide: test exactly 50 (and just below it)."
- q: "Which error does `assert sorted([3, 1, 2]) == [1, 2, 3, 4], \"sort is wrong\"` raise?"
  options:
    - "ValueError"
    - "AssertionError"
    - "TypeError"
    - "None: the assert passes"
  answer: 1
  explain: "The two lists are not equal, so the assert fails with an AssertionError."
- q: "In test-driven development, what do you write first?"
  options:
    - "The function"
    - "The tests"
    - "The documentation"
  answer: 1
  explain: "Write a failing test that describes what the code should do, then the code that makes it pass."
- q: "You fix a bug. What should you add?"
  options:
    - "Nothing"
    - "A test that would have caught the bug"
    - "A comment saying it is fixed"
  answer: 1
  explain: "A test for every bug makes sure the bug can never come back unnoticed."
- q: "Why does `assert grade(95)` make a poor test?"
  options:
    - "It is too slow"
    - "It passes for any non-empty answer, even a wrong letter"
    - "95 is not a valid score"
  answer: 1
  explain: "A test must compare with the exact expected value: assert grade(95) == \"A\"."
```

## Key ideas

- A **test** runs code with chosen inputs and checks the answers automatically.
- Tests catch bugs early, protect against **regressions**, and explain what the code should do.
- A **test case** is an input with its expected output. Choose normal values, **edges** (both sides of every boundary) and unusual values.
- **Test functions** have names starting with `test_`, and each checks one thing. A **test runner** runs them all and reports.
- Test that errors are raised when they should be. Compare decimals with rounding.
- **Test-driven development**: write the test first (red), make it pass (green), then tidy up.
- Add a test for every bug you fix.

## New words

- **Test case**: one input together with the output the code should give for it.
- **Test function**: a function, with a name starting with `test_`, that checks one behaviour with `assert`.
- **Test runner**: a program that runs many tests and reports which passed and which failed.
- **Regression**: a bug that comes back after it was fixed.
- **pytest**: a popular tool that finds and runs test functions in real Python projects.
- **Test-driven development (TDD)**: writing the tests before the code.
