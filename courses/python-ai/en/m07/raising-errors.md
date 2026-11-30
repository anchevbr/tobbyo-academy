---
title: Raising your own errors
status: published
description: Make your functions refuse bad input with raise, choose the right error type, write clear error messages, and create a simple error type of your own.
objectives:
  - "Raise an exception with raise, and explain what happens next"
  - "Choose between ValueError and TypeError for bad arguments"
  - "Write error messages that say what was wrong and what was expected"
  - "Catch your own errors in the calling code"
  - "Create a simple custom exception type"
---
Imagine a cash machine. You ask it for €1,000,000. It does not give you a pile of paper with "1,000,000" written on it, and it does not quietly give you €0 either. It **refuses** clearly: "Amount not available." Refusing clearly, at the moment the problem appears, is much safer than carrying on with something wrong.

In the last lesson, Python raised exceptions, and you caught them. Now it is your turn to **raise** them. When your own function gets a value that makes no sense, like a negative age or a discount of 150%, the safest thing it can do is refuse loudly, with a clear message. That stops bad data from quietly spreading through the program and causing a confusing bug much later.

## raise

The keyword **`raise`** creates an exception and sends it out of the function:

```python run error
def check_age(age):
    """Return age if it is valid; refuse negative ages."""
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

print(check_age(12))
print(check_age(-1))
```

`check_age(12)` returns 12 normally. `check_age(-1)` reaches `raise`, and three things happen:

1. Python makes a `ValueError` with the message `"age cannot be negative"`.
2. The function **stops at once**, like with `return`, but instead of giving back a value, it sends out the exception.
3. The exception travels back to the caller. If nobody catches it, the program stops with a traceback, exactly like the errors Python raises itself.

So `raise` is like `return` for failures: `return` hands back a result, `raise` hands back a problem.

## Catching your own errors

The code that **calls** the function decides what to do with the problem, with the `try` and `except` you learned in the last lesson:

```python run
def check_age(age):
    """Return age if it is valid; refuse negative ages."""
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    check_age(-1)
except ValueError as e:
    print(e)
```

`as e` gives us the exception, and printing it shows the message we wrote: `age cannot be negative`.

This splits the work in a nice way. The function's job is to **notice** the problem and say what it is. The caller's job is to **decide** what to do: ask the user again, skip this value, or stop. The function does not need to know whether it is used in a game, a shop or a school program.

## Which error type?

You can raise any of Python's error types, but two are by far the most useful for checking arguments:

- **`ValueError`**: the argument has the right **type**, but its **value** makes no sense. A negative age, a percentage of 150, an empty name, a month number of 13.
- **`TypeError`**: the argument is the wrong **type** altogether. A string where a number was expected, a number where a list was expected.

Use the same ones that Python uses, so that other programmers know at once what kind of problem it is. To check a type, use `isinstance(value, type)`, which you met in Module 6 with folders. You can give it a tuple of types, for "any of these":

```python run
def apply_discount(price, percent):
    """Return price reduced by percent per cent, rounded to cents."""
    if not isinstance(percent, (int, float)):
        raise TypeError(f"percent must be a number, not {percent!r}")
    if percent < 0 or percent > 100:
        raise ValueError(f"percent must be from 0 to 100, not {percent}")
    return round(price * (1 - percent / 100), 2)

print(apply_discount(80, 25))

for bad in [150, "25"]:
    try:
        apply_discount(80, bad)
    except (ValueError, TypeError) as e:
        print(f"{type(e).__name__}: {e}")
```

`{percent!r}` in an f-string shows the value the way you would type it in code, with quotes around strings. So the message shows `'25'`, which makes it obvious that it was a string.

## Good error messages

A good error message helps whoever reads it fix the problem quickly. It should say:

1. **What** was wrong,
2. **What was expected**, and
3. **What value was actually given.**

Compare these messages for the same problem:

| Message | Helpful? |
|---|---|
| `error` | No: what error? |
| `invalid input` | A little: which input, and why? |
| `percent must be from 0 to 100, not 150` | Yes: what, the rule, and the actual value |

Putting the actual value in the message is the most useful thing of all. When a program fails in the middle of a lot of data, `not 150` tells you immediately which value caused the trouble.

## Fail early

Why raise an error at all? Would it not be "friendlier" for `apply_discount` to just return the price unchanged when the percentage is silly?

Imagine it did. A shop assistant types 150 instead of 15. The function quietly returns the full price. The customer is charged too much, nobody notices for weeks, and when someone finally does, it is very hard to find out where it went wrong. If the function raises an error instead, the mistake is noticed **at once**, at the exact place where it happened, with a message that says what is wrong.

This idea is called **failing early** (or "failing fast"): check inputs at the start of a function, and refuse bad ones straight away. It is one of the habits that make programs dependable.

## Your own error type

Python's built-in errors cover most situations. But sometimes it is clearer to have an error with **its own name**, for a problem that belongs to your program, like a cinema seat that is already booked. You can make one with two lines:

```python run
class SeatTaken(Exception):
    """Raised when someone tries to book a seat that is already taken."""

def book(taken, number):
    """Add seat number to the set taken, or raise SeatTaken."""
    if number in taken:
        raise SeatTaken(f"seat {number} is already taken")
    taken.add(number)
    return number

taken = {1, 2, 3}
print(book(taken, 4))
try:
    book(taken, 2)
except SeatTaken as e:
    print(f"Sorry: {e}")
```

`class SeatTaken(Exception):` creates a new kind of exception called `SeatTaken`, based on Python's general `Exception`. You will learn all about `class` in Module 10; for now, treat these two lines as a recipe. The callers can then write `except SeatTaken:`, which reads very clearly and catches **only** this problem, not every `ValueError` from anywhere else.

## Common mistakes

**Returning a special value instead of raising.** Returning `-1` or `None` for "something went wrong" is easy to forget to check, and the problem slips through. Raising an error cannot be ignored by accident.

**Messages that say nothing.** `raise ValueError("bad")` does not help. Say what was wrong, what was expected, and the actual value.

**The wrong error type.** A wrong value is a `ValueError`; a wrong type is a `TypeError`. Using the same types as Python makes your errors easier to understand.

**Writing `raise ValueError` without brackets or a message.** It works, but gives no message. Always add one.

**Catching your own error inside the same function.** Usually the function should raise, and the **caller** should decide what to do.

## Your turn

```exercise
title: Check the age
prompt: |
  Write `check_age(age)`. It returns the age if it is from 0 to 130. Otherwise it raises a `ValueError` whose message includes the bad age, like `age must be from 0 to 130, not -1`.

  Then call it inside a `try` with `-1`, catch the `ValueError`, and print its message.
starter: |
  def check_age(age):
      return age
solution: |
  def check_age(age):
      """Return age if it is from 0 to 130; otherwise raise ValueError."""
      if age < 0 or age > 130:
          raise ValueError(f"age must be from 0 to 130, not {age}")
      return age

  try:
      check_age(-1)
  except ValueError as e:
      print(e)
tests: |
  check(check_age(0) == 0 and check_age(130) == 130 and check_age(42) == 42, "Ages from 0 to 130 should be returned unchanged.")
  for bad in [-1, 131, 500]:
      try:
          check_age(bad)
          msg = None
      except ValueError as e:
          msg = str(e)
      check(msg is not None, "check_age({}) should raise a ValueError.".format(bad))
      check(str(bad) in msg, "The message should include the bad age, {}.".format(bad))
  check(output.strip() != "" and "-1" in output, "Catch the error and print its message, which includes -1.")
hints:
  - "if age < 0 or age > 130: raise ValueError(f\"age must be from 0 to 130, not {age}\")"
  - "try: check_age(-1) / except ValueError as e: print(e)"
```

```exercise
title: Validate a percentage
prompt: |
  Write `apply_discount(price, percent)`, which returns the price reduced by `percent` per cent, rounded to 2 decimals. It must **raise**:

  - `TypeError` if `percent` is not an `int` or `float` (tip: `isinstance(percent, (int, float))`);
  - `ValueError` if `percent` is below 0 or above 100, with a message that includes the bad value.

  `apply_discount(80, 25)` → `60.0`
starter: |
  def apply_discount(price, percent):
      return round(price * (1 - percent / 100), 2)
solution: |
  def apply_discount(price, percent):
      """Return price reduced by percent per cent; refuse bad percentages."""
      if not isinstance(percent, (int, float)):
          raise TypeError(f"percent must be a number, not {percent!r}")
      if percent < 0 or percent > 100:
          raise ValueError(f"percent must be from 0 to 100, not {percent}")
      return round(price * (1 - percent / 100), 2)
tests: |
  check(apply_discount(80, 25) == 60.0, "apply_discount(80, 25) should be 60.0.")
  check(apply_discount(19.99, 0) == 19.99 and apply_discount(50, 100) == 0.0, "0% and 100% are valid.")
  def raises(kind, *args):
      try:
          apply_discount(*args)
      except kind as err:
          return str(err)
      except Exception as err:
          return "wrong type: " + type(err).__name__
      return None
  msg = raises(ValueError, 80, 120)
  check(msg is not None and not msg.startswith("wrong type"), "apply_discount(80, 120) should raise ValueError.")
  check("120" in msg, "The ValueError message should include the bad value, 120.")
  neg = raises(ValueError, 80, -5)
  check(neg is not None and not neg.startswith("wrong type"), "A negative percent should raise ValueError.")
  t = raises(TypeError, 80, "25")
  check(t is not None and not t.startswith("wrong type"), "apply_discount(80, '25') should raise TypeError.")
hints:
  - "Check the type first: if not isinstance(percent, (int, float)): raise TypeError(...)"
  - "Then the range: if percent < 0 or percent > 100: raise ValueError(f\"... {percent}\")"
```

```exercise
title: Ask until the month is real
prompt: |
  The function `month_name(number)` is ready: it raises a `ValueError` for a number that is not from 1 to 12. Write the main program: ask `Month (1-12): ` until the answer gives a real month, then print it, like `That is March.`

  Two different things can go wrong, and **both** raise `ValueError`: `int()` on text like `may`, and `month_name` on a number like `13`. For either one, print the error's message and ask again.
stdin: ["may", "13", "3"]
starter: |
  def month_name(number):
      """Return the English name of month number 1 to 12."""
      names = ["January", "February", "March", "April", "May", "June", "July",
               "August", "September", "October", "November", "December"]
      if not 1 <= number <= 12:
          raise ValueError(f"there is no month {number}")
      return names[number - 1]
solution: |
  def month_name(number):
      """Return the English name of month number 1 to 12."""
      names = ["January", "February", "March", "April", "May", "June", "July",
               "August", "September", "October", "November", "December"]
      if not 1 <= number <= 12:
          raise ValueError(f"there is no month {number}")
      return names[number - 1]

  while True:
      try:
          name = month_name(int(input("Month (1-12): ")))
          break
      except ValueError as e:
          print(e)

  print(f"That is {name}.")
tests: |
  lines = [l.strip() for l in output_lines if not l.startswith("Month (1-12):")]
  check(len(lines) == 3 and lines[-1] == "That is March.", "For may, 13, 3: two error messages, then That is March.")
  check(lines[1] == "there is no month 13", "For 13, print the message from month_name: there is no month 13")
  check("invalid literal" in lines[0], "For may, print the message that int() gives.")
  again = [l.strip() for l in run_again(["12"]).strip().splitlines()]
  check(again[-1] == "That is December.", "12 is December.")
hints:
  - "Use while True: with a try block around name = month_name(int(input(...)))."
  - "break after a successful line; except ValueError as e: print(e)."
```

```exercise
title: A booking error of your own
prompt: |
  Define an exception class `SeatTaken(Exception)`. Then write `book(seats, number)`, where `seats` is a set of the seat numbers already taken:

  - if `number` is in `seats`, raise `SeatTaken` with the message `seat N is already taken`;
  - otherwise add it to the set and return the number.

  Finally, book seat 4, then try to book seat 4 again, catching `SeatTaken` and printing `Sorry: seat 4 is already taken`.
starter: |
  taken = {1, 2, 3}
solution: |
  class SeatTaken(Exception):
      """Raised when a seat is already booked."""

  def book(seats, number):
      """Add number to seats and return it, or raise SeatTaken."""
      if number in seats:
          raise SeatTaken(f"seat {number} is already taken")
      seats.add(number)
      return number

  taken = {1, 2, 3}
  book(taken, 4)
  try:
      book(taken, 4)
  except SeatTaken as err:
      print(f"Sorry: {err}")
tests: |
  check(defined("SeatTaken") and isinstance(SeatTaken, type) and issubclass(SeatTaken, Exception), "Define a class SeatTaken that is based on Exception.")
  s = {7}
  check(book(s, 8) == 8 and s == {7, 8}, "book should add a free seat to the set and return its number.")
  try:
      book(s, 7)
      raised = None
  except SeatTaken as err:
      raised = str(err)
  check(raised == "seat 7 is already taken", "Booking a taken seat should raise SeatTaken('seat 7 is already taken').")
  check(output.strip() == "Sorry: seat 4 is already taken", "The program should print: Sorry: seat 4 is already taken")
hints:
  - "class SeatTaken(Exception): followed by an indented docstring."
  - "Wrap the second booking in try: and catch it with except SeatTaken as err:."
```

```quiz
- q: "What does this print? `check_age` raises `ValueError(\"age cannot be negative\")` for a negative age; the program calls `check_age(-1)` inside `try`, with `except ValueError as e: print(e)`."
  options:
    - "`-1`"
    - "`ValueError`"
    - "`age cannot be negative`"
    - "Nothing"
  answer: 2
  explain: "The caught exception's message is printed."
- q: "What happens to the rest of a function after `raise`?"
  options:
    - "It continues normally"
    - "It stops, and the exception goes to the caller"
    - "It restarts"
  answer: 1
  explain: "raise ends the function at once, like return, but sends out an exception instead of a value."
- q: "A function receives the number -3 where only positive numbers make sense. Which error fits best?"
  options:
    - "TypeError"
    - "ValueError"
    - "KeyError"
  answer: 1
  explain: "The type (a number) is right, but the value is not: ValueError."
- q: "Which error message is the most helpful?"
  options:
    - "`error`"
    - "`bad month`"
    - "`month must be from 1 to 12, not 13`"
  answer: 2
  explain: "It says what was wrong, what was expected, and the actual value."
- q: "Why is raising an error better than quietly returning the price unchanged for a 150% discount?"
  options:
    - "It is faster"
    - "The mistake is noticed at once, where it happened, instead of causing hidden wrong results later"
    - "Python requires it"
  answer: 1
  explain: "Failing early makes problems visible straight away, with a clear message."
```

## Key ideas

- **`raise`** sends an exception out of a function: it stops the function, like `return`, but hands back a problem.
- The function notices the problem; the **caller** decides what to do, with `try` and `except`.
- Use **`ValueError`** for a bad value of the right type, and **`TypeError`** for the wrong type.
- A good message says what was wrong, what was expected, and the actual value.
- **Fail early**: check arguments at the start of a function, and refuse bad ones straight away.
- `class MyError(Exception):` makes your own error type, which callers can catch by name.

## New words

- **raise**: the keyword that sends out an exception.
- **isinstance**: a function that checks whether a value is of a given type: `isinstance(5, int)` is `True`.
- **Fail early (fail fast)**: refusing bad input as soon as it appears, instead of carrying on with it.
- **Custom exception**: an error type you create yourself, with `class Name(Exception):`.
