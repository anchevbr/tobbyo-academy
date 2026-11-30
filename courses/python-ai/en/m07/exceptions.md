---
title: Handling exceptions
status: published
description: Catch errors with try and except so a program can recover instead of crashing, use else and finally, keep asking until input is valid, and catch only the errors you expect.
objectives:
  - "Catch an exception with try and except, and keep the program running"
  - "Catch a specific error type, and get its message with as"
  - "Use else and finally, and know when each one runs"
  - "Keep asking until the input is valid, and skip bad values in a loop"
  - "Explain why catching every error with a bare except is dangerous"
---
A trapeze artist in a circus does dangerous jumps high in the air. Below, there is a **safety net**. Most of the time, the net is not needed. But if something goes wrong, the net catches the artist, and the show goes on, instead of ending badly.

So far, when an error happened in your programs, the program stopped. Python **raised an exception**, and nothing caught it. That is fine while you are writing code, because the traceback helps you find bugs. But in a finished program, some errors are **expected**: a user types `ten` instead of `10`, a file is missing, a price is not on the menu. A good program does not crash in these cases. It catches the problem, and does something sensible: asks again, uses a default, or explains what went wrong.

Python's safety net is called **try** and **except**.

## try and except

Put the risky code in a `try` block, and what to do if it fails in an `except` block:

```python run input
text = input("How old are you? ")

try:
    age = int(text)
    print(f"Next year you will be {age + 1}.")
except ValueError:
    print("That is not a whole number.")

print("Thank you!")
--- input ---
ten
```

Step by step, with the answer `ten`:

1. Python starts the `try` block. `int("ten")` raises a `ValueError`.
2. The rest of the `try` block is **skipped**: the "next year" line never runs.
3. Python looks for an `except` that matches the error. `except ValueError:` matches, so its block runs: `That is not a whole number.`
4. The error has been **handled**, so the program carries on normally after the whole `try` statement: `Thank you!`

Change the answer to `12`. Now the `try` block runs completely, there is no error, and the `except` block is skipped.

Remember the difference from Module 3, where you checked the input with `.isdigit()` **before** converting it. That is "look before you leap". With `try`, you just **try** the conversion and handle the failure if it happens. Python programmers often prefer this style, because it covers every kind of bad input, including ones you did not think of, like `-5` or `3.5` (`int("-5")` works fine, which `.isdigit()` would have rejected).

## Catch the error you expect

`except ValueError:` only catches a `ValueError`. Any other error is not caught, and still stops the program. That is exactly what you want:

```python run error
try:
    number = int("42")
    print(numbr * 2)
except ValueError:
    print("Not a number.")
```

The typo `numbr` raises a `NameError`, which is not caught, so you see it and can fix it. If the `except` caught **every** error, the typo would be hidden behind the message "Not a number.", and you would search for the wrong problem.

So, always name the error type you expect. Python lets you write `except:` alone, with no type, which catches **everything**. This is called a **bare except**, and it is almost always a bad idea: it hides bugs, typos and even the user pressing Ctrl + C to stop the program.

### Several kinds of error

A `try` can have several `except` blocks, one for each kind of error you expect. Python uses the first one that matches:

```python run
def share(total, people):
    """Return each person's share, or a message if that is impossible."""
    try:
        return f"Each pays €{float(total) / int(people):.2f}"
    except ValueError:
        return "Please type numbers."
    except ZeroDivisionError:
        return "Nobody to share with!"

print(share("30", "4"))
print(share("thirty", "4"))
print(share("30", "0"))
```

If two errors should be handled the same way, put them in brackets: `except (ValueError, ZeroDivisionError):`.

### The error's message

Write `as` and a name after the error type, and you get the exception itself. Printing it shows its message:

```python run
try:
    int("ten")
except ValueError as e:
    print(f"Problem: {e}")
```

## else and finally

A `try` statement can have two more parts:

- **`else`** runs only if the `try` block finished **without** an error. It is a good place for code that should run only after success.
- **`finally`** runs **always**: after success, after a handled error, and even when the error is not caught. It is for clean-up work that must happen no matter what, like closing a file or saying goodbye.

```python run
def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero.")
    else:
        print(f"Result: {result}")
    finally:
        print("Division finished.")

divide(10, 2)
divide(10, 0)
```

Follow both calls:

| Part | `divide(10, 2)` | `divide(10, 0)` |
|---|---|---|
| `try` | works: result is 5.0 | `10 / 0` raises ZeroDivisionError |
| `except ZeroDivisionError` | skipped | runs: Cannot divide by zero. |
| `else` | runs: Result: 5.0 | skipped |
| `finally` | runs | runs |

Here is a short one to test yourself. What does it print?

```python run
try:
    x = 1 / 0
except ZeroDivisionError:
    x = 0
finally:
    print("done", end=" ")
print(x)
```

The division fails, the `except` sets `x` to 0, `finally` prints `done` with a space, and then the last line prints 0: `done 0`.

## Keep asking until the input is valid

In Module 4, you wrote loops that keep asking. With `try`, they can handle **any** bad input:

```python run input
while True:
    try:
        seats = int(input("How many seats? "))
        break
    except ValueError:
        print("Please type a whole number.")

print(f"Booking {seats} seats.")
--- input ---
two
2.5
2
```

`while True` keeps going. If `int()` works, `break` leaves the loop. If it fails, the `except` explains, and the loop asks again. You can add more checks after the conversion, such as a range:

```python run input
while True:
    try:
        rating = int(input("Rating (1-5): "))
    except ValueError:
        print("Not a number.")
        continue
    if 1 <= rating <= 5:
        break
    print("Please choose from 1 to 5.")

print(f"You rated us {rating}/5.")
--- input ---
great
9
4
```

`continue` jumps back to the top of the loop after the "Not a number" message, so the range check only runs on real numbers.

## Skipping bad values

When data comes from outside, like a file or a sensor, some values may be broken. Often the right thing is to skip them, and carry on with the rest:

```python run
values = ["4", "x", "6", "", "10"]
total = 0
skipped = 0

for v in values:
    try:
        total += int(v)
    except ValueError:
        skipped += 1

print(f"Total: {total}, skipped: {skipped}")
```

`"x"` and `""` cannot be converted, so they are counted as skipped, and the loop goes on: 4 + 6 + 10 = 20. (If you do not even want to count them, the `except` block can contain just `pass`.)

## Common mistakes

**A bare `except:`.** It catches everything, including bugs and typos. Always name the error you expect.

**Too much code in the `try` block.** Put only the risky line or lines inside. Otherwise, you may catch an error from a line you did not mean to protect.

**Hiding the problem.** An `except` block that does nothing (`pass`) when something important failed can make a program silently give wrong answers. Only ignore errors when skipping really is the right thing to do.

**Using a variable that the `try` did not set.** If `age = int(text)` fails, `age` is never created. Make sure the code after the `try` does not use it, or give it a value in the `except`.

**Catching errors instead of fixing bugs.** `try` is for **expected** problems, like bad input. If your own code has a mistake, fix the code.

## Your turn

```exercise
title: A safe converter
prompt: |
  Write `to_number(text, default=0.0)`. It returns the text converted to a `float`, ignoring spaces around it, or `default` if it cannot be converted. Catch only `ValueError`.

  - `to_number("3.5")` → `3.5`
  - `to_number(" 42 ")` → `42.0`
  - `to_number("n/a")` → `0.0`
  - `to_number("", default=None)` → `None`
starter: |
  def to_number(text, default=0.0):
      return float(text)
solution: |
  def to_number(text, default=0.0):
      """Return text as a float, or default if it is not a number."""
      try:
          return float(text)
      except ValueError:
          return default
tests: |
  check(to_number("3.5") == 3.5, "to_number('3.5') should be 3.5.")
  check(to_number(" 42 ") == 42.0, "to_number(' 42 ') should be 42.0.")
  check(to_number("n/a") == 0.0, "to_number('n/a') should return the default, 0.0.")
  check(to_number("", default=None) is None, "to_number('', default=None) should return None.")
  check("except ValueError" in source, "Catch ValueError specifically.")
  check("except:" not in source and "except Exception" not in source, "Do not catch every exception: name ValueError.")
hints:
  - "Put the conversion in a try block, and return the default in except ValueError:."
  - "float() already ignores spaces around the number."
```

```exercise
title: Seat number, please
prompt: |
  Ask `Seat (1-40): ` until the answer is a whole number from 1 to 40. For text that is not a whole number, print `Not a number.`; for a number outside the range, print `No such seat.` Then print `Seat N booked.`
stdin: ["window", "0", "52", "17"]
starter: |
  seat = int(input("Seat (1-40): "))
  print(f"Seat {seat} booked.")
solution: |
  while True:
      try:
          seat = int(input("Seat (1-40): "))
      except ValueError:
          print("Not a number.")
          continue
      if 1 <= seat <= 40:
          break
      print("No such seat.")
  print(f"Seat {seat} booked.")
tests: |
  replies = [l for l in output_lines if not l.startswith("Seat (1-40):")]
  check(replies == ["Not a number.", "No such seat.", "No such seat.", "Seat 17 booked."], "For window, 0, 52, 17 the replies should be: Not a number. / No such seat. / No such seat. / Seat 17 booked.")
  again = [l.rstrip() for l in run_again(["40"]).strip().splitlines()]
  check(again[-1] == "Seat 40 booked.", "Seat 40 is valid.")
  again = [l.rstrip() for l in run_again(["1.5", "1"]).strip().splitlines() if not l.startswith("Seat (")]
  check(again == ["Not a number.", "Seat 1 booked."], "1.5 is not a whole number; 1 is valid.")
hints:
  - "Use while True: with try: seat = int(input(...)) and except ValueError:."
  - "After a successful conversion, check the range, and break only when it is valid."
```

```exercise
title: Total of the good values
prompt: |
  Write `safe_total(values)`, which returns the total of the values in a list of strings that can be converted to whole numbers, and skips the others. Also return how many were skipped, as a second value.

  - `safe_total(["4", "x", "6"])` → `(10, 1)`
  - `safe_total([])` → `(0, 0)`
starter: |
  def safe_total(values):
      pass
solution: |
  def safe_total(values):
      """Return the total of the whole numbers in values, and how many were skipped."""
      total = 0
      skipped = 0
      for v in values:
          try:
              total += int(v)
          except ValueError:
              skipped += 1
      return total, skipped
tests: |
  check(safe_total(["4", "x", "6"]) == (10, 1), "safe_total(['4', 'x', '6']) should return (10, 1).")
  check(safe_total([]) == (0, 0), "safe_total([]) should return (0, 0).")
  check(safe_total(["1", "2", "3"]) == (6, 0), "With no bad values, nothing is skipped.")
  check(safe_total(["", "abc", "2.5", " 7 "]) == (7, 3), "'', 'abc' and '2.5' are not whole numbers; ' 7 ' is 7.")
  check("except ValueError" in source, "Catch ValueError specifically.")
hints:
  - "Loop over the values, with try: total += int(v) inside."
  - "except ValueError: skipped += 1"
  - "return total, skipped"
```

```exercise
title: Share the bill safely
prompt: |
  Write `share(total, people)`. Both arguments are strings, as typed by a user. It returns:

  - `"Each pays €7.50"` (with two decimals) when both are valid;
  - `"Please type numbers."` when either cannot be converted (the total with `float`, the people with `int`);
  - `"Nobody to share with!"` when people is `"0"`.

  Use one `try` with two `except` blocks.
starter: |
  def share(total, people):
      return f"Each pays €{float(total) / int(people):.2f}"
solution: |
  def share(total, people):
      """Return each person's share of the bill, or a message if that is impossible."""
      try:
          return f"Each pays €{float(total) / int(people):.2f}"
      except ValueError:
          return "Please type numbers."
      except ZeroDivisionError:
          return "Nobody to share with!"
tests: |
  for args, want in [(("30", "4"), "Each pays €7.50"), (("thirty", "4"), "Please type numbers."), (("30", "four"), "Please type numbers."), (("30", "0"), "Nobody to share with!"), (("10", "3"), "Each pays €3.33")]:
      check(share(*args) == want, "share{} should return {!r}, but it returned {!r}.".format(args, want, share(*args)))
  check("except ValueError" in source and "except ZeroDivisionError" in source, "Use one except for ValueError and one for ZeroDivisionError.")
hints:
  - "Keep the starter's line inside a try block."
  - "Add except ValueError: and except ZeroDivisionError:, each returning its message."
```

```quiz
- q: "What does this print? `try: x = 1 / 0` / `except ZeroDivisionError: x = 0` / `finally: print(\"done\", end=\" \")`, then `print(x)`"
  options:
    - "`done 0`"
    - "`0`"
    - "`done`"
    - "An error"
  answer: 0
  explain: "The except sets x to 0, finally prints done and a space, then the last line prints 0."
- q: "What does this print? `values = [\"4\", \"x\", \"6\"]`, `total = 0`, then for each v: `try: total += int(v)` / `except ValueError: pass`, then `print(total)`"
  options:
    - "`10`"
    - "`46`"
    - "`0`"
    - "A ValueError"
  answer: 0
  explain: "\"x\" raises a ValueError, which is caught and skipped; 4 + 6 = 10."
- q: "When does the `else` block of a try statement run?"
  options:
    - "When an exception was caught"
    - "When the try block finished without an exception"
    - "Always"
  answer: 1
  explain: "else runs only after the try block succeeded; finally is the one that always runs."
- q: "Why is a bare `except:` (catching every exception) usually a bad idea?"
  options:
    - "It makes the program slower"
    - "It hides every error, including bugs and typos you need to see"
    - "It only catches syntax errors"
    - "Python does not allow it"
  answer: 1
  explain: "Catch the specific errors you expect, so that real bugs still stop the program and show up."
- q: "In `try: a(); b(); c()`, `b()` raises a caught error. Does `c()` run?"
  options:
    - "Yes"
    - "No, the rest of the try block is skipped"
  answer: 1
  explain: "As soon as an error happens, Python jumps to the matching except."
```

## Key ideas

- **`try`**/**`except`** catches an exception, so the program can recover instead of stopping.
- When an error happens in the `try` block, the rest of it is skipped and the matching `except` runs; then the program carries on.
- Name the error you expect: `except ValueError:`. Use `as e` to get its message. Never use a bare `except:`.
- **`else`** runs only if there was no error; **`finally`** runs always.
- `while True` with `try` keeps asking until the input is valid. In a loop, `try` can skip bad values.
- Use `try` for expected problems, like bad input. Fix bugs in your own code instead of hiding them.

## New words

- **Exception**: an error that happens while a program runs, and that can be caught.
- **Raise**: to signal an exception. Python raises one when something goes wrong.
- **Catch (handle)**: to deal with an exception in an `except` block, so the program does not stop.
- **try / except**: the statement that runs risky code and catches the errors you name.
- **finally**: a block that always runs at the end of a `try` statement.
- **Bare except**: an `except:` with no error type, which catches every error, and hides bugs too.
