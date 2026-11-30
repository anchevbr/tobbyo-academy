---
title: Handling exceptions
status: published
description: Catch exceptions with try and except, handle different errors differently, use else and finally, and keep asking until the user's input is valid.
objectives:
  - "Catch specific exceptions with try and except"
  - "Use else and finally correctly"
  - "Validate input by trying it, instead of checking everything in advance"
---
Some errors are bugs: they mean the code is wrong, and the fix is to change the code. Others are part of normal life: a user types "twelve" where you asked for a number, a file is missing, a network is down. Your program cannot prevent those, but it can **handle** them instead of crashing.

## try and except

```python run input
text = input("How many tickets? ")
try:
    tickets = int(text)
    print(f"Booking {tickets} tickets.")
except ValueError:
    print(f"Sorry, {text!r} is not a whole number.")
print("Thank you for using Tobbyo Rail.")
--- input ---
twelve
```

Python runs the `try` block. If a `ValueError` happens anywhere in it, Python jumps straight to the matching `except` block, and then carries on after the whole statement. If nothing goes wrong, the `except` block is skipped. Change the input to `3` and run it again.

`{text!r}` shows the value with quotes, which makes empty or space-only input visible.

## Catch what you expect, and only that

Always name the exception you expect. A bare `except:` (or `except Exception:`) also catches the bugs you did not expect, such as a misspelt variable, and hides them:

```python run
def parse_age(text):
    try:
        return int(txt)        # oops: a typo, so this is a NameError
    except:                    # catches everything, including the typo
        return None

print(parse_age("36"))         # None: the bug is invisible
```

With `except ValueError:` the `NameError` would have crashed loudly at once, which is exactly what you want from a bug.

## Several kinds of error

One `try` can have several `except` blocks, and `as` gives you the exception object itself:

```python run
def safe_ratio(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    except TypeError as err:
        print(f"Cannot divide {a!r} by {b!r}: {err}")
        return None

print(safe_ratio(6, 3))
print(safe_ratio(6, 0))
print(safe_ratio("6", 3))
```

## else and finally

- `else` runs only if the `try` block finished **without** an exception. Put code there that should run only on success, so that the `try` block stays as small as possible.
- `finally` runs **always**, error or not, even if the block returns. It is for clean-up, such as closing something you opened.

```python run
def read_number(text):
    try:
        value = float(text)
    except ValueError:
        print(f"  {text!r}: not a number")
    else:
        print(f"  {text!r}: read {value}")
    finally:
        print(f"  finished with {text!r}")

read_number("3.5")
read_number("abc")
```

## Asking until the answer is valid

In Module 2 you converted input with `int()` and hoped for the best. Now you can insist:

```python run input
while True:
    text = input("Age: ")
    try:
        age = int(text)
    except ValueError:
        print("Please type your age as a whole number, such as 36.")
        continue
    if age < 0 or age > 130:
        print("That does not look like a real age.")
        continue
    break
print(f"Thank you. Age recorded: {age}")
--- input ---
thirty
-4
36
```

This style is called **EAFP**, "easier to ask forgiveness than permission": try the operation and handle the failure, rather than checking every possible problem in advance. It is common in Python because it is usually simpler and more reliable.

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
  - "Put the conversion in a try block and return the default in `except ValueError:`."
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
  - "Use `while True:` with `try: seat = int(input(...))` and `except ValueError:`."
  - "After a successful conversion, check the range; `break` only when it is valid."
```

```quiz
- q: "When does the `else` block of a try statement run?"
  options:
    - "When an exception was caught"
    - "When the try block finished without an exception"
    - "Always"
  answer: 1
  explain: "else is for code that should run only after the try block succeeded; finally is the one that always runs."
- q: "Why is a bare `except:` usually a bad idea?"
  options:
    - "It is slower"
    - "It also catches bugs you did not expect, such as typos, and hides them"
    - "It is not valid Python"
  answer: 1
  explain: "Catch the specific exceptions you expect, so real bugs still fail loudly."
- q: "What does EAFP mean in Python style?"
  options:
    - "Check everything before acting"
    - "Try the operation, and handle the exception if it fails"
    - "Never use exceptions"
  answer: 1
  explain: "\"Easier to ask forgiveness than permission\": attempt, then handle the failure."
```

## Key ideas

- `try` / `except SomeError:` handles an expected failure instead of crashing.
- Name the exceptions you expect; never silence everything.
- `else` runs on success, `finally` runs always.
- Converting inside `try` is the clean way to validate input.
