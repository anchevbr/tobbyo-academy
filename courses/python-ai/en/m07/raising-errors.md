---
title: Raising your own errors
status: published
description: Signal problems with raise, choose the right exception type, write helpful messages, define your own exception classes and know when to raise instead of returning None.
objectives:
  - "Raise built-in exceptions with clear messages"
  - "Decide between raising an exception and returning a special value"
  - "Define and catch a custom exception type"
---
Your functions can fail too. When a function is asked to do something impossible (withdraw more money than an account holds, book seat 99 on a 40-seat bus), it should not quietly return a wrong answer. It should **raise** an exception, exactly as Python's own functions do.

## raise

```python run error
def set_volume(level):
    if not 0 <= level <= 10:
        raise ValueError(f"volume must be between 0 and 10, not {level}")
    print(f"Volume set to {level}")

set_volume(7)
set_volume(15)
```

`raise` stops the function immediately, like `return`, but instead of handing back a value it sends an exception up to the caller, who can catch it or let it stop the program.

## Choosing the type

Use the built-in type that matches the problem, so callers can catch it in the usual way:

| Problem | Raise |
|---|---|
| the argument has the right type but an unacceptable value | `ValueError` |
| the argument has the wrong type | `TypeError` |
| a key or position does not exist | `KeyError`, `IndexError` |
| the object is in the wrong state for this operation | `RuntimeError` (or your own type) |

The message matters as much as the type. Say what was expected and what was received: `"volume must be between 0 and 10, not 15"` is useful at two in the morning; `"invalid input"` is not.

## Raise, or return None?

Returning `None` for "no result" is fine when "nothing found" is a normal answer, as with `dict.get`. But if `None` means "something went wrong", a caller who forgets to check it carries on with a bad value, and the program fails later, somewhere unrelated, with a confusing message:

```python run error
def parse_price(text):
    if not text.replace(".", "", 1).isdigit():
        return None          # silent failure
    return float(text)

prices = [parse_price(t) for t in ["2.20", "abc", "1.80"]]
print(sum(prices))           # fails here, far from the real problem
```

Raising at the source puts the error message right where the problem is. A useful rule: **if the caller must not ignore it, raise.**

## Your own exception types

For errors specific to your program, define your own type. It is a **class** (you will learn classes properly in Module 10); for now, this one-line pattern is all you need:

```python run
class InsufficientFunds(Exception):
    """Raised when a withdrawal is larger than the balance."""

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFunds(f"cannot withdraw €{amount}: balance is €{balance}")
    return balance - amount

try:
    withdraw(50, 80)
except InsufficientFunds as err:
    print("Declined:", err)
```

A custom type lets callers catch exactly *your* problem without accidentally catching unrelated errors.

## Re-raising

Sometimes you want to note an error and still let it continue upwards. A bare `raise` inside `except` re-raises the same exception:

```python run error
def load_config(text):
    try:
        return int(text)
    except ValueError:
        print("Config problem, passing it on")
        raise

load_config("ten")
```

```exercise
title: Validate a percentage
prompt: |
  Write `apply_discount(price, percent)` that returns the price reduced by `percent` per cent, rounded to 2 decimals. It must **raise**:

  - `TypeError` if `percent` is not an `int` or `float` (hint: `isinstance(percent, (int, float))`),
  - `ValueError` if `percent` is below 0 or above 100, with a message that includes the bad value.

  `apply_discount(80, 25)` → `60.0`
starter: |
  def apply_discount(price, percent):
      return round(price * (1 - percent / 100), 2)
solution: |
  def apply_discount(price, percent):
      if not isinstance(percent, (int, float)):
          raise TypeError(f"percent must be a number, not {percent!r}")
      if percent < 0 or percent > 100:
          raise ValueError(f"percent must be between 0 and 100, not {percent}")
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
  check(raises(ValueError, 80, -5) not in (None,) and not raises(ValueError, 80, -5).startswith("wrong type"), "A negative percent should raise ValueError.")
  t = raises(TypeError, 80, "25")
  check(t is not None and not t.startswith("wrong type"), "apply_discount(80, '25') should raise TypeError.")
hints:
  - "Check the type first: `if not isinstance(percent, (int, float)): raise TypeError(...)`."
  - "Then the range: `if percent < 0 or percent > 100: raise ValueError(f\"... {percent}\")`."
```

```exercise
title: A booking error of your own
prompt: |
  Define an exception class `SeatTaken(Exception)`. Then write `book(seats, number)`, where `seats` is a set of the seat numbers already taken:

  - if `number` is in `seats`, raise `SeatTaken` with the message `seat N is already taken`;
  - otherwise add it to the set and return the number.

  Finally, try to book seats 4 and then 4 again, catching `SeatTaken` and printing `Sorry: seat 4 is already taken`.
starter: |
  taken = {1, 2, 3}
solution: |
  class SeatTaken(Exception):
      """Raised when a seat is already booked."""

  def book(seats, number):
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
  check(defined("SeatTaken") and isinstance(SeatTaken, type) and issubclass(SeatTaken, Exception), "Define a class SeatTaken that inherits from Exception.")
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
  - "`class SeatTaken(Exception):` followed by an indented docstring (or `pass`)."
  - "Wrap the second booking in `try:` and catch `except SeatTaken as err:`."
```

```quiz
- q: "What happens to the rest of a function after `raise`?"
  options:
    - "It continues normally"
    - "It stops, and the exception goes to the caller"
    - "It restarts"
  answer: 1
  explain: "raise ends the function immediately, like return, but sends an exception instead of a value."
- q: "A function receives `-3` where only positive numbers make sense. Which exception fits best?"
  options:
    - "`TypeError`"
    - "`ValueError`"
    - "`KeyError`"
  answer: 1
  explain: "The type (a number) is right; the value is not."
- q: "Why define your own exception class?"
  options:
    - "Built-in exceptions are slow"
    - "So callers can catch exactly your problem without catching unrelated errors"
    - "Because raise only works with custom classes"
  answer: 1
  explain: "A specific type makes handling precise and self-documenting."
```

## Key ideas

- `raise SomeError("message")` reports a problem to the caller and stops the function.
- Pick the matching type (`ValueError`, `TypeError`…) and write a message with the bad value.
- If a caller must not ignore a failure, raise rather than returning `None`.
- `class MyError(Exception):` defines your own type; a bare `raise` re-raises inside `except`.
