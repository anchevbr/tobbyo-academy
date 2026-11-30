---
title: Testing your code
status: published
description: Write unit tests as small functions, cover normal cases and edge cases, run them with a tiny test runner, meet unittest, and try test-driven development.
objectives:
  - "Write focused unit tests that cover normal and edge cases"
  - "Run a set of test functions and read the results"
  - "Use tests to drive the design of a new function"
---
In Module 6 you wrote a few `assert` lines under a function. Real projects have hundreds or thousands of functions, and they change every day. **Automated tests** are what let a team change code with confidence: run them, and within seconds you know whether anything broke.

## A test is a function

By convention, each test is a small function whose name starts with `test_`, that checks one behaviour:

```python run
def slugify(title):
    """Turn a title into a URL part: 'Hello World!' -> 'hello-world'."""
    words = "".join(c if c.isalnum() or c == " " else " " for c in title.lower()).split()
    return "-".join(words)

def test_simple_title():
    assert slugify("Hello World") == "hello-world"

def test_punctuation_is_removed():
    assert slugify("Hello, World!") == "hello-world"

def test_extra_spaces_collapse():
    assert slugify("  Python   for   all ") == "python-for-all"

def test_empty_title():
    assert slugify("") == ""

for test in [test_simple_title, test_punctuation_is_removed, test_extra_spaces_collapse, test_empty_title]:
    test()
    print("passed:", test.__name__)
```

A good test name reads like a specification: you can learn what `slugify` promises just from the list of test names.

## What to test

- **The normal case**: the everyday input.
- **Edge cases**: empty input, one item, zero, negative numbers, the exact boundary of a rule (49.99, 50, 50.01).
- **Errors**: inputs that should raise an exception actually raise it.
- **Regressions**: every time you fix a bug, add a test that would have caught it, so it never comes back.

Testing that an exception is raised looks like this:

```python run
def parse_quantity(text):
    n = int(text)
    if n < 1:
        raise ValueError("quantity must be at least 1")
    return n

def test_zero_is_rejected():
    try:
        parse_quantity("0")
    except ValueError:
        return            # expected: the test passes
    raise AssertionError("parse_quantity('0') should raise ValueError")

test_zero_is_rejected()
print("ok")
```

## A tiny test runner

Calling each test by hand gets tedious. A **test runner** finds every function whose name starts with `test_`, runs it, and reports the results. Here is one in a few lines; professional tools such as **pytest** do exactly this, with far better reports:

```python run
def add(a, b):
    return a + b

def test_add_small():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-2, -3) == -5

def test_add_floats():
    assert add(0.1, 0.2) == 0.3      # this one fails: floats!

def run_tests(namespace):
    passed = failed = 0
    for name, func in list(namespace.items()):
        if name.startswith("test_") and callable(func):
            try:
                func()
                passed += 1
            except AssertionError as err:
                failed += 1
                print(f"FAIL {name}: {err}")
    print(f"{passed} passed, {failed} failed")

run_tests(globals())
```

`globals()` is a dictionary of every name defined at the top level of the program, so the runner can find the tests by name. The failing test is a real lesson from Module 2: compare floats with a tolerance, `abs(a - b) < 1e-9`.

pytest is not available in the browser, but tests written in this style (plain functions and `assert`) are exactly what pytest runs on your own computer. Python also ships with a test framework called `unittest`, which uses classes; you will recognise it after Module 10.

## Test-driven development

You can write the tests **first**, watch them fail, then write just enough code to make them pass. This is **test-driven development** (TDD). It forces you to decide what a function should do before deciding how, and it guarantees every behaviour has a test.

```exercise
title: Tests that catch bugs
prompt: |
  `is_valid_postcode(text)` checks Greek postcodes: exactly five digits, optionally written with a space after the third digit (`10558` and `105 58` are valid; `1055`, `1055a`, `10 558` are not).

  The function is written for you. Write **at least five** test functions named `test_...` that use `assert` to check it, including edge cases, and call them. The checks will run your tests against three broken versions of the function: good tests catch all three.
starter: |
  def is_valid_postcode(text):
      if len(text) == 6 and text[3] == " ":
          text = text[:3] + text[4:]
      return len(text) == 5 and text.isdigit()

  # write your test functions here, then call them
solution: |
  def is_valid_postcode(text):
      if len(text) == 6 and text[3] == " ":
          text = text[:3] + text[4:]
      return len(text) == 5 and text.isdigit()

  def test_five_digits():
      assert is_valid_postcode("10558")

  def test_space_after_third_digit():
      assert is_valid_postcode("105 58")

  def test_too_short():
      assert not is_valid_postcode("1055")

  def test_letters_rejected():
      assert not is_valid_postcode("1055a")

  def test_space_in_wrong_place():
      assert not is_valid_postcode("10 558")

  def test_empty():
      assert not is_valid_postcode("")

  for t in [test_five_digits, test_space_after_third_digit, test_too_short, test_letters_rejected, test_space_in_wrong_place, test_empty]:
      t()
  print("all tests passed")
tests: |
  tests = {n: f for n, f in globals().items() if n.startswith("test_") and callable(f)}
  check(len(tests) >= 5, "Write at least five test functions whose names start with test_.")
  for name, f in tests.items():
      try:
          f()
      except AssertionError:
          check(False, "{} fails against the correct function: check what it expects.".format(name))
  def catches(broken):
      for f in tests.values():
          g = dict(f.__globals__)
          g["is_valid_postcode"] = broken
          clone = type(f)(f.__code__, g)
          try:
              clone()
          except AssertionError:
              return True
          except Exception:
              return True
      return False
  check(catches(lambda t: len(t.replace(" ", "")) == 5 and t.replace(" ", "").isdigit()), "Your tests did not catch a version that accepts a space anywhere. Test '10 558'.")
  check(catches(lambda t: len(t) == 5), "Your tests did not catch a version that accepts letters. Test something like '1055a'.")
  check(catches(lambda t: t.isdigit()), "Your tests did not catch a version that accepts any number of digits. Test '1055' or '105588'.")
hints:
  - "Each test is a function with one `assert`, for example `def test_too_short(): assert not is_valid_postcode(\"1055\")`."
  - "Think about what a careless version might get wrong: letters, wrong lengths, a space in the wrong place."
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
      return "".join(word[0].upper() + "." for word in full_name.split())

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
  - "`full_name.split()` splits on any amount of whitespace and ignores spaces at the ends."
  - "Take the first letter of each word, upper-case it and add a dot; join the pieces with \"\"."
```

```quiz
- q: "Which of these is the most valuable extra test for a function that gives free delivery on orders of 50 euros or more?"
  options:
    - "An order of 500 euros"
    - "An order of exactly 50 euros"
    - "An order of 30 euros, written a second time"
  answer: 1
  explain: "Boundaries are where off-by-one mistakes hide: test exactly 50 (and just below it)."
- q: "In test-driven development, what do you write first?"
  options:
    - "The function"
    - "The tests"
    - "The documentation"
  answer: 1
  explain: "Write a failing test that describes the behaviour, then the code that makes it pass."
- q: "You fix a bug. What should you add?"
  options:
    - "A comment saying it was fixed"
    - "A test that would have caught the bug"
    - "Nothing"
  answer: 1
  explain: "A regression test makes sure the same bug never returns unnoticed."
```

## Key ideas

- A unit test is a small `test_` function that checks one behaviour with `assert`.
- Test normal cases, edges, errors, and every bug you fix.
- A test runner finds and runs the tests; pytest does this on your own computer.
- Writing tests first (TDD) makes you define the behaviour before the code.
