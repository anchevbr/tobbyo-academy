---
title: Writing good functions
status: published
description: Write functions that do one job, have clear names and docstrings, keep input and printing at the edges, describe their types with hints, and are checked with simple assert tests.
objectives:
  - "Split code into small functions that each do one job"
  - "Plan a program from the top down, as a set of named functions"
  - "Keep calculations pure, with input and printing at the edges of the program"
  - "Add type hints that say what a function takes and returns"
  - "Test functions with assert, including the edge cases"
---
Imagine a kitchen tool that is a knife, a spoon, a whisk and a bottle opener all at once. It sounds clever, but it is awkward to hold, hard to clean, and when one part breaks, the whole tool is useless. A kitchen drawer with a separate knife, spoon and whisk is much easier to use.

Any function that gives the right answer **works**. But a **good** function is also easy to understand, easy to reuse, and easy to test. In this lesson, you will learn the habits that make the difference. They are what professional programmers do every day, and they will make the rest of this course, and every program you write, much easier.

## One job, one name

A function should do **one** thing, and its name should say what that thing is. A quick test: if you need the word "and" to describe what a function does, it is probably two functions.

Here is a function that does three jobs at once:

```python run
def process(line):
    parts = line.split(",")
    total = 0
    for p in parts:
        total += float(p)
    print(f"Average: {total / len(parts):.1f}")

process("4, 8, 9")
```

It reads numbers from text, **and** calculates an average, **and** prints it. What if you want the average of numbers from somewhere else? Or the average without printing it? You cannot: the jobs are stuck together. Split them:

```python run
def parse_numbers(line):
    """Turn text like '4, 8, 9' into a list of numbers: [4.0, 8.0, 9.0]."""
    return [float(p) for p in line.split(",")]

def mean(values):
    """Return the average of a non-empty list of numbers."""
    return sum(values) / len(values)

numbers = parse_numbers("4, 8, 9")
print(f"Average: {mean(numbers):.1f}")
```

Now `mean` works for numbers from anywhere: from text, from a file, from a sensor. Each function can be read, checked and fixed on its own.

### Good names

Name functions with **verbs**, or as **questions** when they return `True` or `False`:

| Good | Why | Vague |
|---|---|---|
| `parse_numbers` | says exactly what it does | `process` |
| `send_invoice` | a clear action | `do_stuff` |
| `is_valid_email` | a yes-or-no question | `check` |
| `average_score` | names what it returns | `calc` |

### Good docstrings

A good docstring says what the function **returns** (or does), and what it **expects**. One clear sentence is often enough. Someone who reads only the `def` line and the docstring should be able to use the function correctly without reading the rest.

## Plan from the top down

How do you split a big problem into functions? Start from the **top**: describe the whole job as a few big steps, give each step a name, and only then work out how each step works. This is called **top-down design**.

Say you want a program that checks how strong a password is. At the top level:

1. A password is strong if it is long enough, has a digit, and has a capital letter.

So you need three helper functions, and one that uses them. Write their names and docstrings first, with `pass` as the body. These empty functions are called **stubs**:

```python run
def is_long_enough(password):
    """Return True if password has at least 10 characters."""
    pass

def has_digit(password):
    """Return True if password contains at least one digit."""
    pass

def has_capital(password):
    """Return True if password contains at least one capital letter."""
    pass

def is_strong(password):
    """Return True if password is long enough, with a digit and a capital."""
    return is_long_enough(password) and has_digit(password) and has_capital(password)

print("The plan runs. Now fill in the stubs one by one.")
```

`is_strong` already reads like the rule. Now each stub is a small, separate problem you can solve and test on its own. You will do exactly that in an exercise below.

## Pure functions, and the edges of the program

In the lesson on scope, you met **pure functions**: functions that depend only on their arguments, and do not change anything outside themselves. No `input`, no `print`, no global variables, no changing the lists they are given. The same input always gives the same output.

Pure functions are the easiest code to trust. But a program needs to ask questions and show answers, so where do `input` and `print` go? A good pattern is to keep them at the **edges** of the program:

```text
   input  --->  [ pure functions do all the work ]  --->  print
```

The main program asks for input, hands it to pure functions that calculate, and prints what they return. The calculating functions never talk to the user. That way, you can test every calculation without typing anything, and reuse it in a different program that gets its data from somewhere else.

## Type hints

You can add **type hints** to a function, saying which type each parameter should be, and which type the function returns:

```python run
def mean(values: list[float]) -> float:
    """Return the average of a non-empty list of numbers."""
    return sum(values) / len(values)

def is_adult(age: int) -> bool:
    """Return True if age is 18 or more."""
    return age >= 18

print(mean([2.5, 3.5]))
print(is_adult(16))
```

`values: list[float]` means "values should be a list of floats", and `-> float` means "this function returns a float". Python does **not** check them while running: they are notes for people, and for code editors, which can warn you if you call a function with the wrong type. In bigger programs, they make functions much easier to use correctly.

## Testing with assert

How do you know a function really works? You **test** it: you call it with chosen inputs and check that the answers are right. The simplest tool for this is the keyword **`assert`**. `assert` followed by a condition does nothing when the condition is `True`, and stops the program with an **AssertionError** when it is `False`:

```python run
def mean(values):
    """Return the average of a non-empty list of numbers."""
    return sum(values) / len(values)

assert mean([2, 4]) == 3
assert mean([5]) == 5
assert mean([-1, 1]) == 0
print("All tests passed.")
```

Each `assert` is a small promise: "for this input, the answer must be this". If the function ever breaks that promise, for example after someone changes it, the test fails and tells you exactly where.

### Test the edges

In Module 3 you learned that most mistakes hide at the **edges** of a rule. Good tests always include them:

- the exact boundary of a rule (18 for "18 or more");
- the smallest case (one item, zero, an empty string, an empty list);
- unusual values (negative numbers, capitals, spaces).

Here, the tests catch a bug at the edge:

```python run error
def is_adult(age):
    """Return True if age is 18 or more."""
    return age > 18

assert is_adult(30)
assert not is_adult(10)
assert is_adult(18), "an 18-year-old is an adult"
```

The first two tests pass. The third fails, with the message we gave after the comma. `>` should have been `>=`.

The checks you have been passing in every exercise of this course work in exactly this way: they call your functions with chosen inputs, including the edges, and check the answers.

## Common mistakes

**A function that does several jobs.** It is hard to reuse and hard to test. Split it, one job per function.

**Vague names.** `process` or `data2` say nothing. Use verbs and questions that say what the function does.

**Printing inside calculating functions.** It makes the result hard to reuse and to test. Return the result, and print it at the edge of the program.

**Testing only the easy cases.** Tests that only use "normal" values miss the bugs at the edges.

**Thinking type hints are checked.** Python does not stop you from passing the wrong type. Hints are documentation, and tools use them.

## Your turn

```exercise
title: Split the job
prompt: |
  Rewrite the starter's single function as three small, pure functions, with exactly these names and behaviour:

  - `parse_scores(line)` turns `"Ana: 81, 93, 77"` into `("Ana", [81, 93, 77])`;
  - `mean(scores)` returns the average of a list of numbers;
  - `summary(name, scores)` returns (not prints) the text `Ana: 83.7`, with the average to 1 decimal.

  Then print `summary(*parse_scores("Ana: 81, 93, 77"))`. (The `*` unpacks the returned tuple into the two arguments.)
starter: |
  def do_everything(line):
      name, rest = line.split(":")
      scores = [int(x) for x in rest.split(",")]
      print(f"{name}: {sum(scores) / len(scores):.1f}")

  do_everything("Ana: 81, 93, 77")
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

  print(summary(*parse_scores("Ana: 81, 93, 77")))
tests: |
  for fname in ("parse_scores", "mean", "summary"):
      check(defined(fname), "Define a function called {}.".format(fname))
  check(parse_scores("Ana: 81, 93, 77") == ("Ana", [81, 93, 77]), "parse_scores('Ana: 81, 93, 77') should return ('Ana', [81, 93, 77]).")
  check(parse_scores("  Ken :100,90 ") == ("Ken", [100, 90]), "parse_scores should ignore extra spaces: '  Ken :100,90 ' gives ('Ken', [100, 90]).")
  check(mean([1, 2, 3, 4]) == 2.5, "mean([1, 2, 3, 4]) should be 2.5.")
  import io, contextlib
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      text = summary("Lucy", [70, 75])
  check(text == "Lucy: 72.5" and buf.getvalue() == "", "summary('Lucy', [70, 75]) should return 'Lucy: 72.5' without printing.")
  check(output.strip() == "Ana: 83.7", "The program should print Ana: 83.7")
hints:
  - "name, rest = line.split(\":\"), then strip the name and convert each part of rest.split(\",\") with int(). (int ignores spaces around the digits.)"
  - "summary can call mean: return f\"{name}: {mean(scores):.1f}\""
```

```exercise
title: Fill in the stubs
prompt: |
  The plan for a password checker is ready: four functions, with names and docstrings. `is_strong` is already written. Fill in the three **stubs** so that `is_strong` works:

  - `is_long_enough(password)`: at least 10 characters;
  - `has_digit(password)`: at least one digit;
  - `has_capital(password)`: at least one capital letter.

  Each one returns `True` or `False`.
starter: |
  def is_long_enough(password):
      """Return True if password has at least 10 characters."""
      pass

  def has_digit(password):
      """Return True if password contains at least one digit."""
      pass

  def has_capital(password):
      """Return True if password contains at least one capital letter."""
      pass

  def is_strong(password):
      """Return True if password is long enough, with a digit and a capital."""
      return is_long_enough(password) and has_digit(password) and has_capital(password)
solution: |
  def is_long_enough(password):
      """Return True if password has at least 10 characters."""
      return len(password) >= 10

  def has_digit(password):
      """Return True if password contains at least one digit."""
      for ch in password:
          if ch.isdigit():
              return True
      return False

  def has_capital(password):
      """Return True if password contains at least one capital letter."""
      for ch in password:
          if ch.isupper():
              return True
      return False

  def is_strong(password):
      """Return True if password is long enough, with a digit and a capital."""
      return is_long_enough(password) and has_digit(password) and has_capital(password)
tests: |
  for p, want in [("abcdefghij", True), ("abcdefghi", False), ("", False)]:
      check(is_long_enough(p) is want, "is_long_enough({!r}) should be {}.".format(p, want))
  for p, want in [("abc1", True), ("abc", False), ("", False), ("9", True)]:
      check(has_digit(p) is want, "has_digit({!r}) should be {}.".format(p, want))
  for p, want in [("aBc", True), ("abc", False), ("", False), ("123", False)]:
      check(has_capital(p) is want, "has_capital({!r}) should be {}.".format(p, want))
  for p, want in [("Sun2026garden", True), ("sun2026garden", False), ("SunnyGarden", False), ("Sun26", False)]:
      check(is_strong(p) is want, "is_strong({!r}) should be {}.".format(p, want))
hints:
  - "is_long_enough: return len(password) >= 10"
  - "has_digit: loop over the characters and return True as soon as ch.isdigit(); after the loop, return False."
  - "has_capital works the same way, with ch.isupper()."
```

```exercise
title: Tests that catch bugs
prompt: |
  Write `clamp(value, low, high)`, which returns `value` limited to the range from `low` to `high`: below the range it returns `low`, above the range it returns `high`, and otherwise the value itself. (A volume control works like this: it never goes below 0 or above the maximum.)

  Then write **at least four** `assert` lines that test it, including the edges (exactly `low`, exactly `high`). The checks will run your asserts against two broken versions of `clamp`. Good tests must catch both.
starter: |
  def clamp(value, low, high):
      pass

  # your asserts here
solution: |
  def clamp(value, low, high):
      """Return value limited to the range low..high."""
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
  check(catches(lambda v, lo, hi: v), "Your asserts did not catch a clamp that never limits the value. Test a value below and a value above the range.")
  check(catches(lambda v, lo, hi: max(lo, min(v, hi - 1))), "Your asserts did not catch a clamp that is wrong exactly at the upper edge. Test clamp(high, low, high).")
hints:
  - "Two early returns handle the values outside the range; otherwise return the value."
  - "Test one value inside, one below, one above, and both edges."
```

```quiz
- q: "Which of these describes a well-designed function?"
  options:
    - "It does several jobs, so the program needs fewer functions"
    - "It does one job, has a name that says what, and returns its result"
    - "It reads and changes global variables instead of taking parameters"
    - "It prints its result so the caller cannot misuse it"
  answer: 1
  explain: "One job, a clear name and a returned result make a function easy to read, reuse and test."
- q: "What does `assert x > 0` do when `x` is 5?"
  options:
    - "Prints True"
    - "Nothing"
    - "Raises an AssertionError"
  answer: 1
  explain: "assert is silent when the condition is True, and raises an error when it is False."
- q: "Does Python stop you from calling `def f(n: int)` with a string?"
  options:
    - "Yes, type hints are checked when the program runs"
    - "No, type hints are notes for people and tools; Python does not check them while running"
  answer: 1
  explain: "Type hints document the function. Editors and checking tools use them; Python itself does not enforce them."
- q: "A rule says \"10 or more\". Which test checks the edge?"
  options:
    - "A test with 50"
    - "A test with exactly 10 (and one with 9)"
    - "A test with 0"
  answer: 1
  explain: "The edge is where the answer changes, so test 10 and the value just below it."
- q: "Where should `input()` and `print()` go in a well-organised program?"
  options:
    - "Inside every calculating function"
    - "At the edges: the main program asks and prints, and pure functions do the calculating"
    - "Nowhere"
  answer: 1
  explain: "Keeping input and output at the edges keeps the calculations pure and easy to test."
```

## Key ideas

- One function, one job, with a verb-like name (or a question for `True`/`False`) and a docstring.
- **Top-down design**: describe the big steps first, as named **stubs**, then fill each one in.
- Keep calculations in **pure** functions, and `input` and `print` at the **edges** of the program.
- **Type hints** (`def mean(values: list[float]) -> float:`) document what a function takes and returns.
- **`assert`** turns a promise into a test. Always test the edges.

## New words

- **Top-down design**: planning a program by naming its big steps first, and working out the details later.
- **Stub**: a function with a name and docstring but no real body yet, usually just `pass`.
- **Type hint**: a note in a function's definition saying which types it takes and returns.
- **assert**: a keyword that checks a condition and raises an AssertionError if it is False.
- **Test**: code that calls a function with chosen inputs and checks the answers.
