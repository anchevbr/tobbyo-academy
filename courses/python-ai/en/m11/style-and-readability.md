---
title: Style and readability
status: published
description: Write code others can read, following PEP 8 conventions, good naming, small functions, useful comments and docstrings, and the idioms experienced Python developers expect.
objectives:
  - "Apply the main PEP 8 conventions"
  - "Replace common beginner patterns with idiomatic Python"
  - "Write comments and docstrings that explain why, not what"
---
Code is read far more often than it is written: by colleagues, by reviewers, and by you in six months, when you have forgotten everything. Python has a strong shared style, and following it makes your code instantly familiar to millions of developers.

## PEP 8 in one screen

**PEP 8** is Python's official style guide. The essentials:

| Topic | Convention |
|---|---|
| indentation | 4 spaces, never tabs |
| line length | keep lines short; 79–100 characters is common |
| names | `snake_case` for variables and functions, `CapWords` for classes, `UPPER_CASE` for constants |
| spaces | around `=` and operators (`x = a + b`), after commas; not inside brackets |
| keyword arguments | no spaces around `=`: `f(x, end="")` |
| blank lines | two between top-level functions and classes, one between methods |
| imports | at the top, one per line: standard library, then third-party, then your own |

You do not need to memorise it. Tools do it for you: a **formatter** (such as black or ruff format) rewrites spacing and layout automatically, and a **linter** (such as ruff or flake8) points out style problems and likely bugs. Professional projects run both on every change.

## Idioms

Some patterns come up so often that Python has a preferred way to write them. Each pair below does the same thing:

```python run
items = ["tea", "cake", "juice"]

# looping with an index
for i in range(len(items)):
    print(i, items[i])
for i, item in enumerate(items):          # idiomatic
    print(i, item)

# testing for emptiness
if len(items) > 0:
    print("not empty")
if items:                                 # idiomatic
    print("not empty")

# swapping
a, b = 1, 2
tmp = a; a = b; b = tmp
a, b = b, a                               # idiomatic

# membership
colour = "red"
if colour == "red" or colour == "green" or colour == "blue":
    print("primary")
if colour in {"red", "green", "blue"}:    # idiomatic
    print("primary")
```

More idioms you already know: `with` for files, `"".join(parts)` instead of `+=` in a loop, comprehensions for simple transformations, `dict.get` with a default, `sum`/`any`/`all` instead of hand-written loops.

## Names do most of the work

```python run
# hard to read
def calc(l, r):
    t = 0
    for x in l:
        t += x[1] * x[2]
    return t * (1 + r)

# easy to read
def order_total(lines, vat_rate):
    net = sum(price * quantity for _, price, quantity in lines)
    return net * (1 + vat_rate)

order = [("espresso", 2.0, 3), ("cake", 3.5, 1)]
print(calc(order, 0.24), order_total(order, 0.24))
```

Good names describe purpose (`order_total`, not `calc`), avoid single letters except for tiny loops and maths, and make boolean values read like questions (`is_open`, `has_paid`).

## Comments: why, not what

A comment that repeats the code adds nothing, and goes out of date. Explain what the code cannot say by itself: the reason, the constraint, the surprise.

```python
i += 1                          # add one to i          (useless)
retries += 1                    # the payment API often fails once at midnight; one retry is enough
```

Every public function deserves a docstring: one line saying what it does, then, if needed, its arguments, return value and errors.

## Small functions, early returns

Long functions with deep nesting are hard to follow. Return early for special cases, and give each step its own well-named function:

```python run
def shipping_cost(weight_kg, country, express=False):
    """Return the shipping cost in euros, or raise ValueError for unsupported countries."""
    if weight_kg <= 0:
        raise ValueError("weight must be positive")
    if country not in RATES:
        raise ValueError(f"we do not ship to {country}")
    cost = RATES[country] * weight_kg
    return round(cost * 1.5 if express else cost, 2)

RATES = {"GR": 2.5, "CY": 4.0}
print(shipping_cost(2, "GR"), shipping_cost(2, "CY", express=True))
```

The special cases are handled at the top, and the main path reads straight down without nesting.

## The Zen of Python

Python has a short poem of design principles, built into the language:

```python run
import this
```

"Readability counts", "Simple is better than complex", "Explicit is better than implicit": these lines explain many of the choices you have seen in this course.

````exercise
title: Tidy up
prompt: |
  The function below works, but breaks most of the conventions in this lesson. Rewrite it as `count_vowels(text)`, with:

  - a docstring,
  - a clear parameter name and `snake_case` names,
  - no `range(len(...))` and no manual counter loop: use `sum` with a generator expression over the characters,
  - the same behaviour: counts the vowels a, e, i, o, u in any letter case.

  Keep the old name working too, by adding the line `CountV = count_vowels` at the end.
starter: |
  def CountV(T):
      C=0
      for I in range(len(T)):
          if T[I].lower()=="a" or T[I].lower()=="e" or T[I].lower()=="i" or T[I].lower()=="o" or T[I].lower()=="u":
              C=C+1
      return C
solution: |
  VOWELS = set("aeiou")


  def count_vowels(text):
      """Return how many vowels (a, e, i, o, u, in any case) the text contains."""
      return sum(1 for ch in text.lower() if ch in VOWELS)


  CountV = count_vowels
tests: |
  check(defined("count_vowels") and count_vowels.__doc__, "Define count_vowels with a docstring.")
  for text, n in [("Built to be built on", 7), ("", 0), ("AEIOU xyz", 5), ("rhythm", 0)]:
      check(count_vowels(text) == n, "count_vowels({!r}) should be {}.".format(text, n))
  check(CountV("Academy") == 3, "Keep the old name working: CountV = count_vowels.")
  body = source.split("def count_vowels")[1] if "def count_vowels" in source else ""
  check("range(len(" not in body and "sum(" in body, "Use sum() with a generator expression instead of range(len(...)) and a counter.")
hints:
  - "`sum(1 for ch in text.lower() if ch in \"aeiou\")` counts the vowels."
  - "Put a one-line docstring right under the def line."
````

```quiz
- q: "Which name follows PEP 8 for a constant?"
  options:
    - "`maxRetries`"
    - "`MAX_RETRIES`"
    - "`MaxRetries`"
  answer: 1
  explain: "UPPER_CASE for constants, snake_case for variables and functions, CapWords for classes."
- q: "Which comment is most useful?"
  options:
    - "`# loop over the orders`"
    - "`# orders before 2024 used a different VAT rate, so they are recalculated`"
    - "`# increment i`"
  answer: 1
  explain: "Good comments explain why, which the code cannot say by itself."
- q: "What does a formatter such as black or ruff do?"
  options:
    - "Finds logic bugs"
    - "Rewrites code layout to a consistent style automatically"
    - "Speeds up the program"
  answer: 1
  explain: "Formatters handle layout; linters point out problems; tests check behaviour."
```

## Key ideas

- Follow PEP 8: 4-space indents, `snake_case`, `CapWords`, `UPPER_CASE`; let formatters and linters enforce it.
- Prefer idioms: `enumerate`, truthiness, `in`, tuple swap, `join`, comprehensions.
- Names carry meaning; comments explain why; every public function gets a docstring.
- Small functions and early returns keep logic flat.
