---
title: Reading error messages
status: published
description: Read Python's error messages calmly - what the last line says, where the error happened, how you got there - and learn what each common kind of error means.
objectives:
  - "Explain that error messages are clues, not failures"
  - "Read a traceback: the last line for what happened, the lines above for where and how"
  - "Know what the common error types mean: NameError, TypeError, ValueError, IndexError, KeyError, AttributeError and ZeroDivisionError"
  - "Tell a syntax error (Python cannot read the code) from an error while running"
  - "Fix errors one at a time, and follow the chain to the real cause"
---
When the car's dashboard lights up with a little symbol, it is not saying "you are a bad driver". It is telling you something useful: "the oil is low" or "a tyre needs air". The light is there to **help**, and once you know what each symbol means, you know what to do.

Python's error messages are the same. Every programmer, including the most experienced ones, sees errors many times a day. They are not a sign that you are bad at programming. They are Python telling you, as exactly as it can, **what** went wrong and **where**. In this module, you will learn to read them calmly, to handle them in your programs, to hunt down bugs step by step, and to test your code so that bugs are caught early.

You have already met many errors in this course. In this lesson, we put everything together.

## Two kinds of errors

Errors come in two kinds, and they happen at different times.

**Syntax errors** happen **before** the program starts. Python first reads the whole program, like a teacher reading an essay, and if it finds a sentence that is not correctly written, it stops at once. Not a single line runs, not even a `print` at the top:

```python run error
print("Starting")
if total > 100
    print("Big order")
```

`Starting` is never printed. Python shows the line, with a `^` pointing at where it noticed the problem, and `SyntaxError: expected ':'`. Often the real mistake is just **before** the `^`: here, the missing colon at the end of the `if` line. An `IndentationError` is a special kind of syntax error, about spaces at the start of lines.

**Runtime errors** (also called **exceptions**) happen **while** the program is running. The code is written correctly, but something goes wrong when it does what it says: a division by zero, a list position that does not exist, a word where a number was expected. The lines before the error **do** run:

```python run error
print("Starting")
prices = [2.50, 4.00]
print(prices[2])
```

`Starting` is printed, and then the program stops at the third line with an `IndexError`.

## Reading a traceback

When an exception stops a program, Python prints a **traceback**: a report of where the program was when it stopped. Here is a small shop program with a problem:

```python run error
prices = {"espresso": 2.20, "tea": 1.80}

def price_of(item):
    return prices[item]

def order_total(items):
    total = 0
    for item in items:
        total += price_of(item)
    return total

print(order_total(["espresso", "cake"]))
```

Read the traceback in three steps:

1. **The last line says WHAT went wrong**: the type of error, `KeyError`, and a message, `'cake'`. The message usually contains the exact value involved: the key `'cake'` is not in the dictionary.
2. **The lines just above it say WHERE**: the line that failed was `return prices[item]`, on line 4, inside `price_of`.
3. **The lines further up say HOW the program got there**: the main program, on line 12, called `order_total`; `order_total`, on line 9, called `price_of`.

The traceback lists the calls from the outside in, like the call stack from Module 6, with the failing line at the bottom, just above the error message.

Notice something important: `price_of` did exactly what it was told. It is not "wrong". The real question is: **why did `"cake"` reach it?** The bug is in the data, or in the code that should have checked the item first. The last line tells you **what** broke; to find **why**, you often have to follow the chain upwards.

(On your own computer, each step also shows the file name, like `File "shop.py", line 4, in price_of`. Here everything is in one editor, so you see just the line numbers.)

## The usual suspects

Here are the errors you will meet most often, with a simple picture for each:

| Error | Everyday picture | Typical cause | Example |
|---|---|---|---|
| `NameError` | calling a friend by a name nobody has | a typo, or using a variable before creating it | `pritn("hi")` |
| `TypeError` | trying to add apples and a song | an operation that does not fit the types | `"3" + 4` |
| `ValueError` | asking a vending machine for "lots" of coins | the right type, but a value that makes no sense | `int("three")` |
| `IndexError` | asking for the 10th seat in a row of 8 | a list position that does not exist | `[1, 2][5]` |
| `KeyError` | looking up a word that is not in the dictionary | a dictionary key that does not exist | `{"a": 1}["b"]` |
| `AttributeError` | asking a cat to fly | a method the value does not have | `(5).upper()` |
| `ZeroDivisionError` | sharing sweets among zero friends | dividing by zero | `10 / 0` |

`TypeError` also appears when a function gets the wrong number of arguments, like `len()` with nothing in the brackets. And `AttributeError` often means a value is a different type from what you thought, for example `None` instead of a string: `None.upper()` gives `AttributeError: 'NoneType' object has no attribute 'upper'`. That is a strong clue that some function returned `None`, probably because it is missing a `return`.

## One error at a time

Python stops at the **first** error. So when a program has three bugs, you meet them one at a time: fix the first, run again, and the next one appears.

```python run error
readings = ["19.5", "21", "22.5"]
total = 0
for r in readings:
    total = total + r
print(total)
```

Here, the `TypeError` says `unsupported operand type(s) for +: 'int' and 'str'`: the program tried to add a string to a number. Fixing it with `float(r)` would make this line work, and then the program would carry on to whatever comes next.

Do not be discouraged when fixing one error shows another one. That is progress: the program got further than before. Read each new message fresh, rather than assuming it is the same problem.

## A method for every error

When you see an error, follow these steps:

1. **Read the last line.** Which type of error, and which value is mentioned?
2. **Find the failing line**: the lowest line of code in the traceback.
3. **Ask two questions**: what did I **expect** each value on that line to be? What was it **really**? (If you are not sure, `print` the values just before that line.)
4. If the failing line looks fine, go **up** the chain to find where the bad value came from.
5. Fix **one** thing, run again, and read the new result.

## Common mistakes

**Panicking at a long traceback.** Start from the last line. Most of the time, the last two or three lines tell you everything.

**Looking only at the line with the `^` for a syntax error.** The real mistake is often just before it, or on the line above: a missing colon, bracket or quote.

**Assuming the failing line is the bug.** It is where the problem **showed up**. The cause can be earlier, where a bad value was made.

**Changing many things at once.** Fix one thing, run again. Otherwise you do not know which change helped, or which one broke something new.

## Your turn

````exercise
title: Three errors, three fixes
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

````exercise
title: Fix the syntax
prompt: |
  This program has **three** syntax mistakes, so not a single line runs. Fix them one at a time, using the `^` and the message as clues, until the program prints:

  ```text
  Ticket for Leo
  Price: €12.50
  ```
starter: |
  name = "Leo"
  price = 12.5
  if price > 0
      print(f"Ticket for {name}")
      print(f"Price: €{price:.2f}"
  else:
  print("Free ticket")
solution: |
  name = "Leo"
  price = 12.5
  if price > 0:
      print(f"Ticket for {name}")
      print(f"Price: €{price:.2f}")
  else:
      print("Free ticket")
tests: |
  check(output_lines == ["Ticket for Leo", "Price: €12.50"], "The program should print: Ticket for Leo / Price: €12.50")
hints:
  - "The if line needs a colon at the end."
  - "Count the brackets in the second print: one is not closed."
  - "The line under else: must be indented."
````

````exercise
title: Follow the chain
prompt: |
  `report` calls `summary`, which calls `ratio`. The traceback ends inside `ratio`, but the bug is not there: `ratio` correctly refuses to divide by zero. Find where the bad value comes from, and fix the **real** cause, so that the program prints:

  ```text
  Ana: 75% correct
  Ben: 0% correct
  ```

  A student who answered nothing has answered 0% correctly; do not remove Ben.
starter: |
  def ratio(part, whole):
      return part / whole

  def summary(name, right, wrong):
      answered = right + wrong
      return f"{name}: {ratio(right, answered):.0%} correct"

  def report(results):
      for name, right, wrong in results:
          print(summary(name, right, wrong))

  report([("Ana", 9, 3), ("Ben", 0, 0)])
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

  report([("Ana", 9, 3), ("Ben", 0, 0)])
tests: |
  check(output_lines == ["Ana: 75% correct", "Ben: 0% correct"], "The output should be: Ana: 75% correct / Ben: 0% correct")
  check(ratio(1, 4) == 0.25, "Leave ratio as it is: it is correct.")
  check(summary("Zara", 0, 0) == "Zara: 0% correct", "summary should handle a student with no answers.")
  check(summary("Zara", 1, 1) == "Zara: 50% correct", "summary should still work normally.")
hints:
  - "The traceback ends in ratio, called from summary. What is answered for Ben?"
  - "Handle the case answered == 0 in summary, before calling ratio."
````

```exercise
title: Name the error
prompt: |
  Each line in the starter would raise a different error. **Without running them**, write the name of each error as a string in the list `errors`, in the same order. For example, `"NameError"`. The checks will run each line to see if you were right.
starter: |
  # 1: int("ten")
  # 2: [1, 2, 3][3]
  # 3: {"tea": 1.80}["coffee"]
  # 4: "4" + 4
  # 5: 7 / 0
  # 6: "hello".fly()
  errors = []
solution: |
  # 1: int("ten")
  # 2: [1, 2, 3][3]
  # 3: {"tea": 1.80}["coffee"]
  # 4: "4" + 4
  # 5: 7 / 0
  # 6: "hello".fly()
  errors = ["ValueError", "IndexError", "KeyError", "TypeError", "ZeroDivisionError", "AttributeError"]
tests: |
  lines = ['int("ten")', '[1, 2, 3][3]', '{"tea": 1.80}["coffee"]', '"4" + 4', '7 / 0', '"hello".fly()']
  check(defined("errors") and isinstance(errors, list) and len(errors) == 6, "errors should be a list of six strings.")
  for i, code in enumerate(lines):
      try:
          eval(code)
          real = "no error"
      except Exception as e:
          real = type(e).__name__
      check(errors[i] == real, "Line {} ({}) raises {}, but your list says {!r}.".format(i + 1, code, real, errors[i]))
hints:
  - "A string that cannot become a number: ValueError. A position past the end of a list: IndexError."
  - "A missing dictionary key: KeyError. A string plus a number: TypeError."
  - "Dividing by zero: ZeroDivisionError. A method the value does not have: AttributeError."
```

```quiz
- q: "A traceback lists several function calls. Where is the line that actually raised the error?"
  options:
    - "In the first call listed"
    - "In the last call listed, just above the error message"
    - "In the line of the program's first import"
    - "Tracebacks do not show it"
  answer: 1
  explain: "The calls are listed from the outside in. The failing line is at the bottom, just above the error type and message."
- q: "Which error does `print(prices[\"coffee\"])` raise when `prices = {\"tea\": 2.5}`?"
  options:
    - "IndexError"
    - "KeyError"
    - "NameError"
    - "None: it prints None"
  answer: 1
  explain: "Looking up a key that is not in a dictionary raises a KeyError."
- q: "A program starts with `print(\"Hi\")`, and line 5 has a missing colon. What happens?"
  options:
    - "Hi is printed, then a SyntaxError"
    - "A SyntaxError, and nothing is printed"
    - "Python skips line 5"
  answer: 1
  explain: "Syntax errors are found before the program starts, so no line runs."
- q: "You see `AttributeError: 'NoneType' object has no attribute 'upper'`. What is a likely cause?"
  options:
    - "A string is too long"
    - "A function returned None, probably because it has no return"
    - "upper() is not a real method"
  answer: 1
  explain: "The value was None instead of a string. Functions without return give back None."
- q: "You fixed one error, and now a different error appears further down. What does that mean?"
  options:
    - "Your fix was wrong"
    - "Progress: the program got further, and now shows the next problem"
    - "Python is broken"
  answer: 1
  explain: "Python stops at the first error. Fixing it lets the program reach the next one."
```

## Key ideas

- Error messages are clues, not failures. Every programmer sees them all the time.
- A **syntax error** is found before the program runs: no line runs at all. A **runtime error** (exception) happens while it runs.
- Read a traceback in three steps: the **last line** says what; the line just above says where; the lines further up show how the program got there.
- Know the usual suspects: `NameError`, `TypeError`, `ValueError`, `IndexError`, `KeyError`, `AttributeError`, `ZeroDivisionError`.
- The failing line is where a problem showed up; the cause may be further up the chain.
- Fix one error at a time, and run again.

## New words

- **Syntax error**: a mistake in how the code is written, found before the program runs.
- **Runtime error (exception)**: an error that happens while the program is running.
- **Traceback**: the report Python prints when an exception stops a program, showing the chain of calls and the failing line.
- **AttributeError**: the error when a value does not have the method or attribute you asked for.
