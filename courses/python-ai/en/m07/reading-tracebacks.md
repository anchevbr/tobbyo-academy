---
title: Reading tracebacks
status: published
description: Read a traceback from the bottom up, follow an error through several function calls, and recognise the exception types you will meet most often.
objectives:
  - "Read a traceback from the bottom up and find the line that failed"
  - "Follow an error back through the chain of function calls"
  - "Recognise the most common exception types and what usually causes them"
---
Welcome to Part 2. You can now write real programs, which means you will also write real bugs. Professionals are not people who never see errors; they are people who can read an error message and know where to look within seconds. This module gives you that skill.

## The anatomy of a traceback

When Python cannot continue, it stops and prints a **traceback**: a report of where it was and what went wrong. Run this:

```python run error
prices = {"espresso": 2.20, "croissant": 1.80}

def price_of(item):
    return prices[item]

def order_total(items):
    total = 0
    for item in items:
        total += price_of(item)
    return total

print(order_total(["espresso", "cake"]))
```

Read a traceback **from the bottom up**:

1. **The last line** says *what* went wrong: the exception type (`KeyError`) and a message (`'cake'`).
2. **The lines above it** say *where*: the most recent call is at the bottom. Here the failing line is `return prices[item]`, inside `price_of`.
3. **Further up** is the chain of calls that led there: the main program called `order_total`, which called `price_of`.

The bug is not always on the bottom line. `price_of` did exactly what it was told; the real question is why `"cake"` reached it. Following the chain upwards is how you find out.

On your own computer, each step also shows the file name, such as `File "shop.py", line 4, in price_of`. Here everything is in one editor, so the course shows only the line numbers, and marks the failing line in the editor's margin.

## The usual suspects

| Exception | What it usually means |
|---|---|
| `NameError` | a name is misspelt, or used before it is assigned |
| `TypeError` | an operation got the wrong type: `"3" + 4`, or a function got the wrong number of arguments |
| `ValueError` | the type is right but the value is not: `int("three")` |
| `IndexError` | a list position that does not exist |
| `KeyError` | a dictionary key that does not exist |
| `AttributeError` | a method or attribute the value does not have: `5.upper()` |
| `ZeroDivisionError` | dividing by zero |
| `SyntaxError`, `IndentationError` | Python could not even read the code |

The message after the type usually contains the exact value involved. `KeyError: 'cake'` tells you the missing key; `IndexError: list index out of range` tells you the list was shorter than you thought.

## Syntax errors are different

A `SyntaxError` happens before the program starts: Python reads the whole file first, and stops if it cannot understand it. That is why no line runs, not even the first `print`:

```python run error
print("Starting")
if total > 100
    print("Big order")
```

The `^` points to where Python noticed the problem. The real mistake is often just before that point: here, the missing colon at the end of the `if` line.

## A method for every error

1. Read the **last line**: which exception, and which value?
2. Find the **failing line** (the lowest one in the traceback).
3. Ask: *what did I expect* each value on that line to be, and *what was it really*?
4. If the failing line looks innocent, move **up** the chain to see where the bad value came from.

````exercise
title: Three tracebacks, three fixes
prompt: |
  This program has three bugs, and each one raises a different exception. Run it, read the traceback, fix that bug, and run again. Repeat until it prints:

  ```text
  Average of 3 readings: 21.0
  Last reading: 22.5
  ```
starter: |
  readings = ["19.5", "21", "22.5"]

  total = 0
  for r in readings:
      total = total + r

  count = len(reading)
  print(f"Average of {count} readings: {total / count:.1f}")
  print(f"Last reading: {readings[3]}")
solution: |
  readings = ["19.5", "21", "22.5"]

  total = 0
  for r in readings:
      total = total + float(r)

  count = len(readings)
  print(f"Average of {count} readings: {total / count:.1f}")
  print(f"Last reading: {readings[-1]}")
tests: |
  check(output_lines == ["Average of 3 readings: 21.0", "Last reading: 22.5"], "The program should print: Average of 3 readings: 21.0 / Last reading: 22.5")
  check(readings == ["19.5", "21", "22.5"], "Keep the readings list as it is; convert each reading when you add it.")
hints:
  - "The first error is a TypeError: you cannot add a string to a number. Convert each reading with float()."
  - "The second is a NameError: look closely at the spelling of the list's name."
  - "The third is an IndexError: a list of 3 items has positions 0, 1 and 2. The last item is also readings[-1]."
````

Notice how fixing one error revealed the next. That is normal: Python stops at the first problem, so you meet bugs one at a time. Read each new traceback fresh rather than assuming it is the same problem.

````exercise
title: Follow the chain
prompt: |
  `report` calls `summary`, which calls `ratio`. The traceback ends inside `ratio`, but the bug is not there: `ratio` correctly refuses to divide by zero. Find where the bad value comes from and fix the **real** cause, so the program prints:

  ```text
  Ada: 75% correct
  Alan: 0% correct
  ```

  A student who answered nothing has answered 0% correctly; do not remove Alan.
starter: |
  def ratio(part, whole):
      return part / whole

  def summary(name, right, wrong):
      answered = right + wrong
      return f"{name}: {ratio(right, answered):.0%} correct"

  def report(results):
      for name, right, wrong in results:
          print(summary(name, right, wrong))

  report([("Ada", 9, 3), ("Alan", 0, 0)])
solution: |
  def ratio(part, whole):
      return part / whole

  def summary(name, right, wrong):
      answered = right + wrong
      if answered == 0:
          return f"{name}: 0% correct"
      return f"{name}: {ratio(right, answered):.0%} correct"

  def report(results):
      for name, right, wrong in results:
          print(summary(name, right, wrong))

  report([("Ada", 9, 3), ("Alan", 0, 0)])
tests: |
  check(output_lines == ["Ada: 75% correct", "Alan: 0% correct"], "The output should be: Ada: 75% correct / Alan: 0% correct")
  check(ratio(1, 4) == 0.25, "Leave ratio as it is: it is correct.")
  check(summary("Zoe", 0, 0) == "Zoe: 0% correct", "summary should handle a student with no answers.")
  check(summary("Zoe", 1, 1) == "Zoe: 50% correct", "summary should still work normally.")
hints:
  - "The traceback ends in ratio, called from summary. What is `answered` for Alan?"
  - "Handle the case `answered == 0` in summary, before calling ratio."
````

```quiz
- q: "In a traceback, where is the line that actually failed?"
  options:
    - "At the top"
    - "At the bottom, just above the exception type"
    - "It is not shown"
  answer: 1
  explain: "The most recent call is last, so the failing line is at the bottom; the calls that led to it are above."
- q: "Which exception does `{\"a\": 1}[\"b\"]` raise?"
  options:
    - "`IndexError`"
    - "`KeyError`"
    - "`NameError`"
  answer: 1
  explain: "A missing dictionary key raises KeyError; a missing list position raises IndexError."
- q: "Why does a program with a SyntaxError not print anything, even from its first line?"
  options:
    - "Because print is disabled"
    - "Because Python reads the whole file before running it, and stops if it cannot understand it"
    - "Because syntax errors are always on the first line"
  answer: 1
  explain: "Syntax is checked before any line runs."
```

## Key ideas

- Read tracebacks from the bottom: the exception and message, then the failing line, then the calls above it.
- The failing line is not always where the bug is: follow bad values up the chain.
- Learn the common exception types; the message usually names the exact value involved.
- A `SyntaxError` stops the program before it starts; look just before the `^`.
