---
title: Style and readability
status: published
description: Write code that other people can read, using Python's style guide, clear names, named constants, Pythonic patterns, useful comments, early returns and small functions.
objectives:
  - "Follow the main rules of PEP 8, Python's style guide"
  - "Choose clear names, and replace magic numbers with named constants"
  - "Replace common beginner patterns with Pythonic ones"
  - "Keep functions flat with early returns, and write comments that explain why"
---
Imagine a birthday card written in very messy handwriting. Every word is there. If you squint for a long time, you can work it out. But it is hard work, you might misread something, and you will probably give up halfway.

Code is the same. Python does not care how your code looks: messy code and tidy code can do exactly the same thing. But **people** care, because people have to read it. Programmers say that code is **read** many more times than it is **written**: by your teammates, by whoever fixes a bug next year, and by **you**, in a few months, when you have forgotten everything about it. Your future self is a stranger who will thank you for tidy code.

In this lesson you will learn how experienced Python programmers make their code easy to read.

## PEP 8: Python's style guide

Python has an official style guide called **PEP 8**. Millions of programmers follow it, so code that follows it looks familiar to all of them, like a book printed in a normal font. Here are the most important rules:

| Topic | The rule | Example |
|---|---|---|
| indentation | 4 spaces per level, never tabs | `····return x` |
| variables and functions | small letters, words joined by `_` (**snake_case**) | `total_price`, `count_vowels` |
| classes | each word starts with a capital (**CapWords**) | `BankAccount`, `TrainLine` |
| constants | all capitals, words joined by `_` | `VAT_RATE`, `MAX_PLAYERS` |
| spaces | around `=` and maths signs, after commas | `x = a + b`, `f(1, 2)` |
| keyword arguments | **no** spaces around `=` | `print(x, end="")` |
| blank lines | two between functions and classes, one between methods | |
| line length | keep lines short, around 79 to 100 characters | |
| imports | at the top of the file, one per line | `import math` |

The name style tells a reader what something **is** before they read anything else. `total_price` is a variable or a function, `TotalPrice` is a class, and `TOTAL_PRICE` is a constant that never changes.

You do not need to learn every rule by heart, because tools do it for you. A **formatter**, such as **black** or **ruff format**, rewrites your spacing and layout automatically. A **linter**, such as **ruff** or **flake8**, points out style problems and likely bugs, like a spell checker for code. Professional teams run both every time they change their code.

## Names do most of the work

Good names are the single biggest thing that makes code readable. Compare these two functions. They do exactly the same thing:

```python run
def calc(l, r):
    t = 0
    for x in l:
        t += x[1] * x[2]
    return t * (1 + r)

def order_total(lines, vat_rate):
    net = sum(price * quantity for item, price, quantity in lines)
    return net * (1 + vat_rate)

order = [("hot chocolate", 2.0, 3), ("cake", 3.5, 1)]
print(calc(order, 0.20))
print(order_total(order, 0.20))
```

To understand `calc`, you have to read every line and guess what `l`, `r`, `t` and `x[2]` mean. `order_total` explains itself before you even read its body. Some tips for names:

- **Say what it is for**, not what type it is: `order_total`, not `calc` or `number`.
- **Lists and other collections get plural names**: `scores`, `players`. Then `for score in scores:` reads like English.
- **True/False values read like a question**: `is_open`, `has_paid`, `can_vote`. Then `if is_open:` reads naturally.
- **Functions are actions**, so they often start with a verb: `count_vowels`, `load_scores`, `send_message`.
- **Single letters only for tiny jobs**: `i` in a short loop, or `x` and `y` in maths. Never `l` (small L) or `O` (capital o), which look like `1` and `0`.

## Magic numbers

A **magic number** is a number in the middle of the code with no explanation:

```python run
def price_with_tax(price):
    return round(price * 1.20, 2)

def can_ride(height):
    return height >= 120
```

What is `1.20`? Why `120`? A reader has to guess. And if the tax rate changes, you must hunt for every `1.20` in the whole program, and hope you do not miss one, or change a `1.20` that meant something else.

The fix is to give the number a **name**: a **constant**, written in capitals at the top of the file:

```python run
VAT_RATE = 0.20
MIN_HEIGHT_CM = 120

def price_with_tax(price):
    return round(price * (1 + VAT_RATE), 2)

def can_ride(height_cm):
    return height_cm >= MIN_HEIGHT_CM

print(price_with_tax(10), can_ride(115))
```

Now the code explains itself, and a change happens in exactly one place. (Python does not stop you from changing a constant: the capital letters are a promise between programmers that nobody will.) Small, obvious numbers like `0`, `1` or `2` in `n % 2` are fine as they are.

## Pythonic patterns

Some jobs come up so often that Python has a preferred way to write them. Code written the preferred way is called **Pythonic**. In each pair below, both versions work, but the second one is the one experienced programmers expect:

```python run
items = ["tea", "cake", "juice"]

# looping with a position
for i in range(len(items)):
    print(i, items[i])
for i, item in enumerate(items):
    print(i, item)

# is the list empty?
if len(items) > 0:
    print("not empty")
if items:
    print("not empty")

# is it one of several values?
colour = "red"
if colour == "red" or colour == "green" or colour == "blue":
    print("a light colour")
if colour in {"red", "green", "blue"}:
    print("a light colour")

# swapping two values
a, b = 1, 2
a, b = b, a
print(a, b)
```

Two lists that belong together, like names and their scores, are best walked through with `zip`, and `enumerate` can number the pairs. Each item is then a pair inside a pair, which you can unpack with brackets:

```python run
names = ["Mia", "Leo", "Ava"]
scores = [72, 90, 85]
for place, (name, score) in enumerate(zip(names, scores), start=1):
    print(f"{place}. {name}: {score}")
```

You already know many more Pythonic patterns from this course: `with` for files, `"".join(parts)` for building text, comprehensions for simple lists, `dict.get(key, default)`, and `sum`, `min`, `max`, `any` and `all` instead of writing those loops by hand.

## Comments: explain why, not what

A comment that repeats the code adds nothing, and it can become wrong when the code changes:

```text
i = i + 1              # add one to i
```

The code already says that. A good comment explains what the code **cannot** say by itself: the **reason**, a rule from the outside world, or a surprise:

```text
retries = retries + 1  # the payment website often fails once at midnight, so we try again
```

If you need a comment to explain **what** a piece of code does, first try to make the code clearer, with better names or a small function with a good name. Then use comments for the **why**.

Every function that other people will use should have a **docstring** (Module 6): a sentence right under the `def` line saying what it does, what it needs and what it gives back.

## Early returns keep code flat

Look at this function. It works, but the important line is buried four levels deep:

```python run
def delivery_cost(weight_kg, country):
    if weight_kg > 0:
        if country in {"France", "Spain"}:
            if weight_kg <= 20:
                return weight_kg * 3.0
            else:
                return None
        else:
            return None
    else:
        return None

print(delivery_cost(2, "France"))
```

To understand it, you have to keep all the `if`s in your head at once, and match each `else` with its `if`. Instead, deal with the special cases **first**, and leave as soon as you can. This is called an **early return**, and the checks at the top are sometimes called **guard clauses**, because they guard the door:

```python run
def delivery_cost(weight_kg, country):
    if weight_kg <= 0:
        return None
    if country not in {"France", "Spain"}:
        return None
    if weight_kg > 20:
        return None
    return weight_kg * 3.0

print(delivery_cost(2, "France"))
```

Same behaviour, but now it reads straight down, like a checklist: "Not a real weight? Stop. We don't deliver there? Stop. Too heavy? Stop. Otherwise, here is the price."

## Small functions, one job each

A function that does one thing is easy to name, easy to test and easy to reuse. If a function is getting long, or you find yourself writing a comment like `# now work out the discount` in the middle of it, that part probably wants to be its own function, called `discount`. Then the big function reads like a short story made of well-named steps.

## The Zen of Python

Python has a short list of design ideas built right into the language. Run this to see it:

```python run
import this
```

It is called **the Zen of Python**. Lines like "Readability counts" and "Simple is better than complex" explain many of the choices you have seen in this course. When you are not sure which of two ways to write something, ask yourself which one a stranger would understand faster.

## Common mistakes

**Names that only you understand.** `d`, `tmp2`, `data_new_final`. Name things by what they mean.

**Magic numbers.** Give important numbers a name in capitals, once, at the top.

**Comments that repeat the code.** Explain why, not what.

**Deep nesting.** Handle special cases first with early returns, so the main path is not buried.

**Being too clever.** A one-line trick that nobody can read is worse than three clear lines.

## Your turn

```exercise
title: Tidy up
prompt: |
  The function below works, but it breaks most of the rules in this lesson. Rewrite it as `count_vowels(text)`, with:

  - a docstring,
  - a clear parameter name, and `snake_case` names,
  - no `range(len(...))` and no counter loop: use `sum` with a generator expression over the characters,
  - the same behaviour: it counts the vowels a, e, i, o and u, in small or capital letters.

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
```

```exercise
title: Name the magic numbers
prompt: |
  `ticket_price` is full of magic numbers. Give each one a name, as a constant at the top of the file, and use the constants in the function:

  - `CHILD_AGE = 12` (under this age is a child),
  - `SENIOR_AGE = 65` (this age and over is a senior),
  - `CHILD_PRICE = 4.0`, `SENIOR_PRICE = 5.0` and `FULL_PRICE = 8.0`.

  The function must not contain any numbers any more, and it must behave exactly as before.
starter: |
  def ticket_price(age):
      if age < 12:
          return 4.0
      if age >= 65:
          return 5.0
      return 8.0
solution: |
  CHILD_AGE = 12
  SENIOR_AGE = 65
  CHILD_PRICE = 4.0
  SENIOR_PRICE = 5.0
  FULL_PRICE = 8.0


  def ticket_price(age):
      if age < CHILD_AGE:
          return CHILD_PRICE
      if age >= SENIOR_AGE:
          return SENIOR_PRICE
      return FULL_PRICE
tests: |
  wanted = {"CHILD_AGE": 12, "SENIOR_AGE": 65, "CHILD_PRICE": 4.0, "SENIOR_PRICE": 5.0, "FULL_PRICE": 8.0}
  for name, value in wanted.items():
      check(defined(name) and eval(name) == value, "Define the constant {} = {}.".format(name, value))
  for age, price in [(5, 4.0), (11, 4.0), (12, 8.0), (40, 8.0), (64, 8.0), (65, 5.0), (90, 5.0)]:
      check(ticket_price(age) == price, "ticket_price({}) should be {}.".format(age, price))
  body = source.split("def ticket_price")[1] if "def ticket_price" in source else ""
  check(not any(ch.isdigit() for ch in body), "The function should use the constants, with no numbers left inside it.")
  space = ticket_price.__globals__
  old = space["FULL_PRICE"]
  space["FULL_PRICE"] = 9.0
  uses_constant = ticket_price(30) == 9.0
  space["FULL_PRICE"] = old
  check(uses_constant, "ticket_price should use FULL_PRICE, so changing the constant changes the price.")
hints:
  - "Write the five constants at the top, one per line, in capital letters."
  - "Replace each number in the function with its constant: if age < CHILD_AGE: return CHILD_PRICE"
```

```exercise
title: Flatten the nesting
prompt: |
  `shipping_cost` works, but its main line is buried deep inside `if`s. Rewrite it with **early returns** (guard clauses), so that no line inside the function is indented more than two levels (8 spaces). It must behave exactly as before:

  - a weight of 0 or less raises `ValueError("weight must be positive")`,
  - a country not in `RATES` raises `ValueError` with the message `we do not ship to <country>`,
  - otherwise the cost is the rate times the weight, times 1.5 for express, rounded to 2 decimals.
starter: |
  RATES = {"France": 4.0, "Spain": 3.5, "Ireland": 2.5}


  def shipping_cost(weight_kg, country, express=False):
      if weight_kg > 0:
          if country in RATES:
              cost = RATES[country] * weight_kg
              if express:
                  return round(cost * 1.5, 2)
              else:
                  return round(cost, 2)
          else:
              raise ValueError(f"we do not ship to {country}")
      else:
          raise ValueError("weight must be positive")
solution: |
  RATES = {"France": 4.0, "Spain": 3.5, "Ireland": 2.5}


  def shipping_cost(weight_kg, country, express=False):
      """Return the shipping cost in euros."""
      if weight_kg <= 0:
          raise ValueError("weight must be positive")
      if country not in RATES:
          raise ValueError(f"we do not ship to {country}")
      cost = RATES[country] * weight_kg
      if express:
          cost = cost * 1.5
      return round(cost, 2)
tests: |
  check(shipping_cost(2, "France") == 8.0 and shipping_cost(2, "Spain", express=True) == 10.5 and shipping_cost(1.5, "Ireland") == 3.75, "The costs should be the same as before.")
  def message(*args):
      try:
          shipping_cost(*args)
      except ValueError as err:
          return str(err)
      return None
  check(message(0, "France") == "weight must be positive" and message(-1, "Spain") == "weight must be positive", "A weight of 0 or less should raise ValueError('weight must be positive').")
  check(message(2, "Mars") == "we do not ship to Mars", "An unknown country should raise ValueError('we do not ship to Mars').")
  body = source.split("def shipping_cost")[1] if "def shipping_cost" in source else ""
  deepest = max((len(line) - len(line.lstrip()) for line in body.splitlines()[1:] if line.strip()), default=0)
  check(deepest <= 8, "Use early returns: no line in the function should be indented more than 8 spaces (yours goes to {}).".format(deepest))
hints:
  - "Start with the bad cases: if weight_kg <= 0: raise ... Then: if country not in RATES: raise ..."
  - "After the checks, work out cost, multiply it by 1.5 if express, and return round(cost, 2)."
```

```exercise
title: Make it Pythonic
prompt: |
  This program prints a numbered list of players and their scores. It works, but it uses a `while` loop with positions, and adds strings together. Rewrite it with **no** `while` and no `range(len(...))`: walk through both lists at once with `zip`, number them with `enumerate(..., start=1)`, and build each line with an f-string. The output must stay the same:

  `1. Mia: 72`, `2. Leo: 90`, `3. Ava: 85`
starter: |
  names = ["Mia", "Leo", "Ava"]
  scores = [72, 90, 85]
  i = 0
  while i < len(names):
      print(str(i + 1) + ". " + names[i] + ": " + str(scores[i]))
      i = i + 1
solution: |
  names = ["Mia", "Leo", "Ava"]
  scores = [72, 90, 85]
  for place, (name, score) in enumerate(zip(names, scores), start=1):
      print(f"{place}. {name}: {score}")
tests: |
  check(output_lines == ["1. Mia: 72", "2. Leo: 90", "3. Ava: 85"], "The output should stay: 1. Mia: 72, 2. Leo: 90, 3. Ava: 85")
  check("while" not in source and "range(len(" not in source, "Do not use while or range(len(...)).")
  check("zip(" in source and "enumerate(" in source, "Use zip to pair the lists, and enumerate to number them.")
  check('f"' in source or "f'" in source, "Build each line with an f-string.")
hints:
  - "zip(names, scores) gives the pairs ('Mia', 72), ('Leo', 90), ..."
  - "for place, (name, score) in enumerate(zip(names, scores), start=1):"
  - "print(f\"{place}. {name}: {score}\")"
```

```quiz
- q: "Which name follows PEP 8 for a constant?"
  options:
    - "`maxPlayers`"
    - "`MAX_PLAYERS`"
    - "`MaxPlayers`"
  answer: 1
  explain: "UPPER_CASE for constants, snake_case for variables and functions, CapWords for classes."
- q: "Which name would PEP 8 expect for a class?"
  options:
    - "`train_line`"
    - "`TrainLine`"
    - "`TRAIN_LINE`"
  answer: 1
  explain: "Classes use CapWords: each word starts with a capital letter."
- q: "Which comment is the most useful?"
  options:
    - "`# loop over the orders`"
    - "`# orders from before March used the old tax rate, so we work them out again`"
    - "`# add one to i`"
  answer: 1
  explain: "Good comments explain why. The code already says what it does."
- q: "What is a magic number?"
  options:
    - "A random number from the random module"
    - "A number in the code with no name to explain what it means"
    - "A very large number"
  answer: 1
  explain: "Give it a name, such as VAT_RATE = 0.20, so the code explains itself and can be changed in one place."
- q: "What is the Pythonic way to check that the list `items` is not empty?"
  options:
    - "`if len(items) > 0:`"
    - "`if items:`"
    - "`if items != []:`"
  answer: 1
  explain: "An empty list is falsy and a non-empty list is truthy, so `if items:` says it directly."
- q: "What does a formatter, such as black, do?"
  options:
    - "Finds the logic bugs in your program"
    - "Rewrites the layout of your code to a consistent style, automatically"
    - "Makes your program run faster"
  answer: 1
  explain: "Formatters fix layout, linters point out problems, and tests check behaviour."
```

## Key ideas

- Code is read much more often than it is written, so write it for the reader.
- Follow PEP 8: 4-space indents, `snake_case` for variables and functions, `CapWords` for classes, `UPPER_CASE` for constants. Let formatters and linters help.
- Good names explain purpose. Collections get plural names, True/False values read like questions.
- Replace magic numbers with named constants.
- Prefer Pythonic patterns: `enumerate`, `zip`, `if items:`, `in`, `a, b = b, a`, `join`, comprehensions, `sum`/`any`/`all`.
- Comments explain **why**. Docstrings explain what a function does.
- Early returns keep functions flat; small functions each do one job.

## New words

- **PEP 8**: Python's official style guide.
- **snake_case**: small letters with words joined by underscores, used for variables and functions.
- **Magic number**: an unexplained number in the code.
- **Constant**: a named value that should not change, written in capitals.
- **Pythonic**: written in the way experienced Python programmers expect.
- **Early return** (or **guard clause**): a check at the top of a function that leaves early for a special case.
- **Formatter / linter**: tools that tidy code layout automatically / point out style problems and likely bugs.
