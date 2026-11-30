---
title: Writing good functions
status: published
description: Write functions that do one job, have clear names and docstrings, avoid hidden side effects, use type hints, and are checked with simple assert tests.
objectives:
  - "Split code into small functions that each do one job"
  - "Add docstrings and type hints that make a function easy to use"
  - "Test functions with assert statements, including the edge cases"
---
Any function that gives the right answer *works*. A **good** function is also easy to understand, easy to reuse and easy to test. These habits separate code that survives from code that has to be rewritten.

## One job, one name

A function should do one thing, and its name should say what. If you need "and" to describe it, it is probably two functions.

```python run
# one function doing three jobs: hard to reuse, hard to test
def process(line):
    parts = line.split(",")
    total = 0
    for p in parts:
        total += float(p)
    print(f"Average: {total / len(parts):.1f}")

process("4, 8, 9")
```

```python run
def parse_numbers(line):
    """Turn '4, 8, 9' into [4.0, 8.0, 9.0]."""
    return [float(p) for p in line.split(",")]

def mean(values):
    """Return the arithmetic mean of a non-empty list of numbers."""
    return sum(values) / len(values)

numbers = parse_numbers("4, 8, 9")
print(f"Average: {mean(numbers):.1f}")
```

Now `mean` works for numbers from anywhere (a file, a sensor, a web form), and each piece can be checked on its own.

Name functions with verbs or questions: `parse_numbers`, `send_invoice`, `is_valid`, `has_access`. Avoid vague names like `process`, `do_stuff` or `handle`.

## Pure functions

A **pure** function depends only on its arguments and changes nothing outside itself: no printing, no globals, no modifying the lists it is given. The same input always gives the same output. Pure functions are the easiest code there is to test and to trust. Keep the printing and the input at the edges of your program, and the calculations pure.

## Type hints

You can annotate what types a function expects and returns. Python does not enforce them, but they document the function and let editors catch mistakes:

```python run
def mean(values: list[float]) -> float:
    """Return the arithmetic mean of a non-empty list of numbers."""
    return sum(values) / len(values)

print(mean([2.5, 3.5]))
print(mean.__annotations__)
```

## Testing with assert

`assert condition` does nothing when the condition is true, and stops the program with an `AssertionError` when it is false. A few asserts after a function are the simplest tests there are:

```python run
def mean(values):
    return sum(values) / len(values)

assert mean([2, 4]) == 3
assert mean([5]) == 5
assert mean([-1, 1]) == 0
print("All tests passed.")
```

Good tests include the **edge cases**: one item, zero, negative numbers, empty text, the exact boundary of a rule. When a test fails, it tells you precisely which promise the function broke:

```python run error
def is_adult(age):
    return age > 18     # bug: 18 should count

assert is_adult(30)
assert not is_adult(10)
assert is_adult(18), "18 is an adult"
```

The checks you have been passing in this course work in exactly this way.

```exercise
title: Split the job
prompt: |
  Rewrite the starter's single function as three small, pure functions, with exactly these names and behaviour:

  - `parse_scores(line)` turns `"Ada: 81, 93, 77"` into `("Ada", [81, 93, 77])`;
  - `mean(scores)` returns the average of a list of numbers;
  - `summary(name, scores)` returns (not prints) the text `Ada: 83.7`, with the mean to 1 decimal.

  Then print `summary(*parse_scores("Ada: 81, 93, 77"))`. (`*` unpacks the returned tuple into the two arguments.)
starter: |
  def do_everything(line):
      name, rest = line.split(":")
      scores = [int(x) for x in rest.split(",")]
      print(f"{name}: {sum(scores) / len(scores):.1f}")

  do_everything("Ada: 81, 93, 77")
solution: |
  def parse_scores(line):
      """Split 'Name: s1, s2, ...' into the name and a list of whole-number scores."""
      name, rest = line.split(":")
      return name.strip(), [int(x) for x in rest.split(",")]

  def mean(scores):
      """Return the average of a non-empty list of numbers."""
      return sum(scores) / len(scores)

  def summary(name, scores):
      """Return 'Name: average' with the average to one decimal."""
      return f"{name}: {mean(scores):.1f}"

  print(summary(*parse_scores("Ada: 81, 93, 77")))
tests: |
  for fname in ("parse_scores", "mean", "summary"):
      check(defined(fname), "Define a function called {}.".format(fname))
  check(parse_scores("Ada: 81, 93, 77") == ("Ada", [81, 93, 77]), "parse_scores('Ada: 81, 93, 77') should return ('Ada', [81, 93, 77]).")
  check(parse_scores("  Grace :100,90 ") == ("Grace", [100, 90]), "parse_scores should ignore extra spaces: '  Grace :100,90 ' gives ('Grace', [100, 90]).")
  check(mean([1, 2, 3, 4]) == 2.5, "mean([1, 2, 3, 4]) should be 2.5.")
  import io, contextlib
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      text = summary("Alan", [70, 75])
  check(text == "Alan: 72.5" and buf.getvalue() == "", "summary('Alan', [70, 75]) should return 'Alan: 72.5' without printing.")
  check(output.strip() == "Ada: 83.7", "The program should print Ada: 83.7")
hints:
  - "`name, rest = line.split(\":\")`, then strip the name and convert each part of `rest.split(\",\")` with `int()` (int ignores surrounding spaces)."
  - "summary can call mean: `return f\"{name}: {mean(scores):.1f}\"`."
```

```exercise
title: Tests that catch bugs
prompt: |
  Write `clamp(value, low, high)`, which returns `value` limited to the range from `low` to `high`: below the range it returns `low`, above it returns `high`, otherwise the value itself.

  Then write **at least four** `assert` lines that test it, including the edges (exactly `low`, exactly `high`). The checks will run your asserts against two broken versions of `clamp`. Good tests must catch both.
starter: |
  def clamp(value, low, high):
      pass

  # your asserts here
solution: |
  def clamp(value, low, high):
      """Limit value to the range low..high."""
      if value < low:
          return low
      if value > high:
          return high
      return value

  assert clamp(5, 0, 10) == 5
  assert clamp(-3, 0, 10) == 0
  assert clamp(42, 0, 10) == 10
  assert clamp(0, 0, 10) == 0
  assert clamp(10, 0, 10) == 10
tests: |
  check(defined("clamp"), "Define clamp.")
  for args, want in [((5, 0, 10), 5), ((-3, 0, 10), 0), ((42, 0, 10), 10), ((0, 0, 10), 0), ((10, 0, 10), 10), ((7, 7, 7), 7)]:
      check(clamp(*args) == want, "clamp{} should be {}, but it is {}.".format(args, want, clamp(*args)))
  asserts = [l.strip() for l in source.splitlines() if l.strip().startswith("assert ")]
  check(len(asserts) >= 4, "Write at least four assert lines.")
  def catches(broken):
      try:
          exec("\n".join(asserts), {"clamp": broken})
      except AssertionError:
          return True
      return False
  check(catches(lambda v, lo, hi: v), "Your asserts did not catch a clamp that never limits the value. Test a value below and above the range.")
  check(catches(lambda v, lo, hi: max(lo, min(v, hi - 1))), "Your asserts did not catch a clamp that is wrong exactly at the upper edge. Test clamp(high, low, high).")
hints:
  - "Two early returns handle the outside cases; otherwise return the value."
  - "Test one value inside, one below, one above, and both edges."
```

```quiz
- q: "Which of these is a pure function?"
  options:
    - "One that prints a report"
    - "One that returns the total of the list it is given, without changing it"
    - "One that appends to a global list"
  answer: 1
  explain: "A pure function depends only on its arguments and has no side effects."
- q: "What does `assert x > 0` do when x is 5?"
  options:
    - "Prints True"
    - "Nothing"
    - "Raises an AssertionError"
  answer: 1
  explain: "assert is silent when the condition holds, and raises an error when it does not."
- q: "Does Python stop you calling `def f(n: int)` with a string?"
  options:
    - "Yes, type hints are enforced"
    - "No, type hints are documentation that tools can check, but Python does not enforce them"
  answer: 1
  explain: "Annotations are not checked at run time; editors and tools such as type checkers use them."
```

## Key ideas

- One function, one job, with a verb-like name and a docstring.
- Prefer pure functions; keep input and printing at the edges.
- Type hints document what a function expects and returns.
- `assert` turns expectations into tests; always test the edges.
