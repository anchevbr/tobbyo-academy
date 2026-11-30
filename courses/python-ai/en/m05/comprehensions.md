---
title: Comprehensions
status: published
description: Build lists, dictionaries and sets in one readable line with comprehensions, filter with if, and know when a plain loop is clearer.
objectives:
  - "Write list comprehensions with and without a filter"
  - "Write dictionary and set comprehensions"
  - "Choose between a comprehension and a loop"
---
You have written this pattern many times: start with an empty list, loop, and append. It is so common that Python has a shorter way to write it, the **comprehension**.

## From loop to comprehension

```python run
numbers = [1, 2, 3, 4, 5]
squares = []
for n in numbers:
    squares.append(n * n)
print(squares)

squares = [n * n for n in numbers]   # the same, in one line
print(squares)
```

Read it as: "a list of `n * n`, for each `n` in `numbers`." The expression at the front says what each item becomes; the `for` part says where the items come from.

## Filtering

Add an `if` at the end to keep only some items:

```python run
temps = [18, 24, 31, 27, 33, 22]
hot = [t for t in temps if t > 25]
print(hot)
words = ["kiln", "oven", "furnace", "pot"]
print([w.upper() for w in words if len(w) > 3])
```

The `if` at the end filters. To choose between two values for every item, use a conditional expression at the **front** instead:

```python run
temps = [18, 24, 31, 27, 33, 22]
labels = ["hot" if t > 25 else "mild" for t in temps]
print(labels)
```

## Dictionary and set comprehensions

The same idea works with curly braces:

```python run
words = ["kiln", "oven", "furnace", "pot"]
lengths = {w: len(w) for w in words}          # dictionary: key: value
print(lengths)
initials = {w[0] for w in words}               # set
print(sorted(initials))
prices = {"tea": 2.0, "cake": 3.5}
with_vat = {item: round(p * 1.24, 2) for item, p in prices.items()}
print(with_vat)
```

## Generator expressions

Inside a function call such as `sum`, `max`, `any` or `all`, you can leave out the brackets. This is a **generator expression**: it produces the items one at a time without building a list first.

```python run
scores = [78, 91, 55, 85]
print(sum(s * 2 for s in scores))
print(any(s < 60 for s in scores))
```

## When not to use one

Comprehensions are for **building a collection** from another one. If the logic needs several steps, nested conditions, or `print` calls, a normal loop is clearer. Code is read far more often than it is written: prefer the version a colleague will understand at a glance.

```exercise
title: Clean the sign-ups
prompt: |
  A sign-up form produced the messy list in the starter. Use **one list comprehension** to build `emails`: every entry stripped of surrounding spaces and lowercased, keeping only entries that contain an `@`. Print it.

  The output should be `['ada@example.com', 'grace@example.org', 'alan@example.net']`.
starter: |
  raw = ["  Ada@Example.com", "not an email", "GRACE@example.org ", "", " alan@EXAMPLE.net"]
solution: |
  raw = ["  Ada@Example.com", "not an email", "GRACE@example.org ", "", " alan@EXAMPLE.net"]
  emails = [r.strip().lower() for r in raw if "@" in r]
  print(emails)
tests: |
  check(defined("emails") and emails == ["ada@example.com", "grace@example.org", "alan@example.net"], "emails should be ['ada@example.com', 'grace@example.org', 'alan@example.net'].")
  check(" for " in source and "[" in source and "append" not in source, "Build the list with a comprehension, not with append.")
hints:
  - "The shape is `[expression for r in raw if condition]`."
  - "The expression is `r.strip().lower()`; the condition is `\"@\" in r`."
```

```exercise
title: Price list in cents
prompt: |
  Use a **dictionary comprehension** to build `cents`, mapping every item in `menu` to its price in whole cents (multiply by 100 and round), but only for items that cost **at least 2 euros**. Print it.

  The output should be `{'espresso': 220, 'juice': 350}`.
starter: |
  menu = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50, "water": 1.00}
solution: |
  menu = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50, "water": 1.00}
  cents = {item: round(price * 100) for item, price in menu.items() if price >= 2}
  print(cents)
tests: |
  check(defined("cents") and cents == {"espresso": 220, "juice": 350}, "cents should be {'espresso': 220, 'juice': 350}.")
  check(all(isinstance(v, int) for v in cents.values()), "The prices in cents should be whole numbers: use round().")
  check(any(l.strip().startswith("cents") and " for " in l for l in source.splitlines()), "Build cents in one line with a dictionary comprehension.")
hints:
  - "Loop over `menu.items()` to get each item and price."
  - "`{item: round(price * 100) for item, price in menu.items() if price >= 2}`"
```

```quiz
- q: "What is `[x * 10 for x in range(3)]`?"
  options:
    - "`[10, 20, 30]`"
    - "`[0, 10, 20]`"
    - "`[0, 1, 2]`"
  answer: 1
  explain: "range(3) gives 0, 1, 2, and each is multiplied by 10."
- q: "Where does a filtering `if` go in a list comprehension?"
  options:
    - "At the start, before the expression"
    - "At the end, after the for"
  answer: 1
  explain: "[x for x in items if condition]. An if/else at the front chooses a value for every item instead of filtering."
- q: "Which of these builds a set?"
  options:
    - "`[w for w in words]`"
    - "`{w for w in words}`"
    - "`{w: 1 for w in words}`"
  answer: 1
  explain: "Curly braces with a single expression make a set; with key: value they make a dictionary."
```

## Key ideas

- `[expr for x in items]` builds a list; add `if condition` at the end to filter.
- `{k: v for ...}` builds a dictionary; `{expr for ...}` builds a set.
- Without brackets, inside `sum`, `any` and friends, it is a generator expression.
- Use a plain loop when the logic is more than a simple transformation.
