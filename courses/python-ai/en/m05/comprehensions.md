---
title: Comprehensions
status: published
description: Build a new list, dictionary or set in one readable line with a comprehension, filter with if, choose values with a conditional expression, and know when a normal loop is clearer.
objectives:
  - "Rewrite a loop that builds a list as a list comprehension, and back again"
  - "Filter items with if at the end of a comprehension"
  - "Tell the filtering if apart from a conditional expression in a comprehension"
  - "Build dictionaries and sets with comprehensions"
  - "Decide when a normal loop is clearer than a comprehension"
---
How would you describe a list in one sentence? "The squares of the numbers from 1 to 5." "Every price, with tax added." "The names of the students who passed." These sentences describe a whole new list, all at once, without saying "start with an empty list, then for each one, append...".

In maths, you may have seen a short way to write such descriptions, like { x² : x from 1 to 5 }, which reads "x squared, for every x from 1 to 5". Python has almost the same thing, called a **comprehension**. It builds a new list (or dictionary, or set) in one line, and it reads very much like that sentence.

## From a loop to a comprehension

You know this pattern well from the lesson on lists and loops: empty list, loop, append.

```python run
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)
```

Here is the same thing as a **list comprehension**:

```python run
squares = [n * n for n in range(1, 6)]
print(squares)
```

Read it as a sentence: "**`n * n`**, **for** each `n` **in** the range 1 to 5". The square brackets say that the result is a list.

Let us line the two versions up, so you can see where each part went:

```text
squares = []
for n in range(1, 6):          ->  for n in range(1, 6)
    squares.append(n * n)      ->  n * n

squares = [n * n  for n in range(1, 6)]
           -----  -------------------
           what   where it comes from
```

The comprehension puts **what to make** first, then the loop. Everything else (the empty list, the `append`) is done for you.

Here are a few more, each one a transformation:

```python run
prices = [2.50, 12.00, 0.99]
words = ["apple", "banana", "kiwi"]

print([round(p * 1.10, 2) for p in prices])
print([w.upper() for w in words])
print([len(w) for w in words])
print([c * 9 / 5 + 32 for c in [0, 20, 37, 100]])
```

## Filtering with if

To keep only some items, add `if` and a condition at the **end**:

```python run
scores = [72, 45, 90, 38, 65, 81]
passed = [s for s in scores if s >= 50]
print(passed)
```

"Each `s`, for each `s` in scores, **if** `s` is at least 50." Items that do not pass the condition are simply left out.

You can transform and filter at the same time. Let us work through this one exactly as Python does:

```python run
print([n * 2 for n in range(5) if n % 2 == 0])
```

1. `range(5)` gives 0, 1, 2, 3, 4.
2. The filter keeps only the even numbers: `n % 2 == 0` is true for 0, 2 and 4.
3. Each of those is transformed: 0 × 2 = 0, 2 × 2 = 4, 4 × 2 = 8.

The result is `[0, 4, 8]`. Notice that the filter is checked **before** the transformation, even though it is written after it.

Comprehensions work on any collection, including strings. This keeps only the digits of a phone number:

```python run
phone = "+44 (20) 7946-0018"
digits = [ch for ch in phone if ch.isdigit()]
print(digits)
print("".join(digits))
```

## if/else in a comprehension

What if you do not want to **leave items out**, but to choose between **two values** for each item? Then you need the conditional expression from Module 3, `a if condition else b`, and it goes at the **front**, in the "what to make" part:

```python run
numbers = [3, 8, 5, 12]
labels = ["even" if n % 2 == 0 else "odd" for n in numbers]
print(labels)
```

Every number gets a label, so the new list has the same length as the old one. Compare the two kinds of `if`:

| Where | Example | What it does | Length of the result |
|---|---|---|---|
| at the **end** | `[n for n in nums if n > 0]` | filters: leaves items out | can be shorter |
| at the **front**, with `else` | `["+" if n > 0 else "-" for n in nums]` | chooses a value for every item | always the same |

An `if` at the end can never have an `else`, and an `if` at the front always needs one.

## Dictionary comprehensions

With curly brackets and a `key: value` at the front, a comprehension builds a **dictionary**:

```python run
names = ["Mia", "Leo", "Priya"]
lengths = {name: len(name) for name in names}
print(lengths)
```

You can loop over the items of another dictionary, and filter them too. Here are the prices in whole cents, for items that cost at least €2:

```python run
menu = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50, "water": 1.00}
cents = {item: round(price * 100) for item, price in menu.items() if price >= 2}
print(cents)
```

## Set comprehensions

With curly brackets and a single value at the front, a comprehension builds a **set**. Which first letters appear in a list of words?

```python run
words = ["apple", "avocado", "banana", "cherry", "blueberry"]
firsts = {w[0] for w in words}
print(sorted(firsts))
```

## Straight into sum, max and min

If you only need a total, a biggest value or a smallest value, you do not even need to build the list. Write the comprehension **without** square brackets, directly inside the function:

```python run
print(sum(n * n for n in range(1, 11)))
words = ["apple", "banana", "kiwi"]
print(max(len(w) for w in words))
```

The first line adds up the squares of 1 to 10: 1 + 4 + 9 + ... + 100 = 385. This form, without brackets, is called a **generator expression**. It hands the values to `sum` one at a time instead of building a whole list first.

## When not to use a comprehension

Comprehensions are great for **short, simple** transformations and filters. But they are not always the best choice:

- **When the logic is long.** If you need several conditions, or several steps for each item, a normal loop with clear lines is easier to read.
- **When you are doing something rather than building something.** A comprehension is for making a new collection. To print each item, use a normal `for` loop. `[print(x) for x in items]` works, but it builds a useless list of `None` values.
- **When you need `break`.** Comprehensions always go through every item.

A good test: can you read it out loud as one clear sentence? If yes, a comprehension is probably right. If you have to stop and think, use a loop.

## Common mistakes

**`if` with `else` at the end.** `[n for n in nums if n > 0 else 0]` is a `SyntaxError`. To choose a value for every item, put `a if condition else b` at the front.

**Forgetting the brackets.** `n * n for n in range(5)` on its own line is not a list. Use `[...]` for a list, `{...}` for a set or dictionary.

**Using a comprehension to print.** Use a normal loop for actions; use comprehensions to build collections.

**Making it too clever.** If it does not fit comfortably on one line, a loop is clearer.

## Your turn

```exercise
title: Squares
prompt: |
  Ask for a number with `input("Up to: ")`. Use **one list comprehension** to build `squares`, the squares of the numbers from 1 to that number, and print the list. For 5:

  `[1, 4, 9, 16, 25]`
stdin: ["5"]
starter: |
  n = int(input("Up to: "))
solution: |
  n = int(input("Up to: "))
  squares = [k * k for k in range(1, n + 1)]
  print(squares)
tests: |
  def last(k):
      return run_again([str(k)]).strip().splitlines()[-1].strip()
  for k in [5, 1, 10]:
      want = str([i * i for i in range(1, k + 1)])
      check(last(k) == want, "For {} the program should print: {}\nIt printed: {}".format(k, want, last(k)))
  check(" for " in source and "[" in source and "append" not in source, "Build the list with a comprehension, not with append.")
hints:
  - "The shape is [expression for k in range(...)]."
  - "range(1, n + 1) includes n itself. The expression is k * k."
```

```exercise
title: Clean the sign-ups
prompt: |
  A sign-up form produced the messy list in the starter. Use **one list comprehension** to build `emails`: every entry stripped of the spaces around it and in small letters, keeping only the entries that contain an `@`. Print it.

  The output should be `['ana@example.com', 'ken@example.org', 'lucy@example.net']`.
starter: |
  raw = ["  Ana@Example.com", "not an email", "KEN@example.org ", "", " lucy@EXAMPLE.net"]
solution: |
  raw = ["  Ana@Example.com", "not an email", "KEN@example.org ", "", " lucy@EXAMPLE.net"]
  emails = [r.strip().lower() for r in raw if "@" in r]
  print(emails)
tests: |
  check(defined("emails") and emails == ["ana@example.com", "ken@example.org", "lucy@example.net"], "emails should be ['ana@example.com', 'ken@example.org', 'lucy@example.net'].")
  check(" for " in source and "[" in source and "append" not in source, "Build the list with a comprehension, not with append.")
hints:
  - "The shape is [expression for r in raw if condition]."
  - "The expression is r.strip().lower(); the condition is \"@\" in r."
```

```exercise
title: Price list in cents
prompt: |
  Use a **dictionary comprehension** to build `cents`, which maps every item in `menu` to its price in whole cents (multiply by 100 and round), but only for items that cost **at least €2**. Print it.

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
  - "Loop over menu.items() to get each item and its price."
  - "{item: round(price * 100) for item, price in menu.items() if price >= 2}"
```

```exercise
title: Pass or try again
prompt: |
  Use **one list comprehension** with a conditional expression to build `results`: for every score, `"pass"` if it is 50 or more, otherwise `"try again"`. Print it.

  For the starter's scores: `['pass', 'try again', 'pass', 'try again', 'pass']`
starter: |
  scores = [72, 45, 90, 38, 50]
solution: |
  scores = [72, 45, 90, 38, 50]
  results = ["pass" if s >= 50 else "try again" for s in scores]
  print(results)
tests: |
  check(defined("results") and results == ["pass", "try again", "pass", "try again", "pass"], "results should be ['pass', 'try again', 'pass', 'try again', 'pass'].")
  check(" for " in source and " else " in source and "append" not in source, "Build the list with one comprehension that uses if ... else at the front.")
hints:
  - "Every score gets a word, so the if ... else goes at the front."
  - "[\"pass\" if s >= 50 else \"try again\" for s in scores]"
```

```quiz
- q: "What does `print([n * 2 for n in range(5) if n % 2 == 0])` show?"
  options:
    - "`[0, 4, 8]`"
    - "`[2, 6]`"
    - "`[0, 2, 4]`"
    - "`[0, 2, 4, 6, 8]`"
  answer: 0
  explain: "The filter keeps 0, 2 and 4; each is doubled: 0, 4, 8."
- q: "Which comprehension gives the same as: `out = []`, then `for w in words: out.append(w.upper())`?"
  options:
    - "`[w.upper() for w in words]`"
    - "`[for w in words: w.upper()]`"
    - "`[w for w.upper() in words]`"
  answer: 0
  explain: "What to make comes first, then the for part."
- q: "Which of these is a SyntaxError?"
  options:
    - "`[x if x > 0 else 0 for x in nums]`"
    - "`[x for x in nums if x > 0]`"
    - "`[x for x in nums if x > 0 else 0]`"
  answer: 2
  explain: "A filtering if at the end cannot have an else. To choose a value for every item, put the if ... else at the front."
- q: "What does `{w: len(w) for w in [\"hi\", \"hello\"]}` build?"
  options:
    - "A list"
    - "A set"
    - "A dictionary"
  answer: 2
  explain: "Curly brackets with key: value at the front make a dictionary: {'hi': 2, 'hello': 5}."
- q: "What is `sum(n for n in range(1, 5))`?"
  options:
    - "10"
    - "15"
    - "4"
  answer: 0
  explain: "1 + 2 + 3 + 4 = 10."
```

## Key ideas

- A **list comprehension**, `[expression for item in collection]`, builds a new list in one line.
- Add `if condition` at the end to **filter**: items that fail are left out.
- Put `a if condition else b` at the front to **choose** a value for every item.
- `{key: value for ...}` builds a dictionary; `{value for ...}` builds a set.
- Inside `sum()`, `max()` or `min()`, you can leave out the brackets.
- Use comprehensions for short, clear transformations and filters. Use a loop for long logic or for actions like printing.

## New words

- **Comprehension**: a short way to build a list, dictionary or set from another collection, in one line.
- **List comprehension**: a comprehension in square brackets, which builds a list.
- **Dictionary / set comprehension**: a comprehension in curly brackets, which builds a dictionary or a set.
- **Generator expression**: a comprehension without brackets, used directly inside a function like `sum()`.
