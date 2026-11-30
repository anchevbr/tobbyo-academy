---
title: Parameters and return values
status: published
description: Pass values into functions, send results back with return, understand the difference between returning and printing, and return several values at once.
objectives:
  - "Write functions that take parameters and return a result"
  - "Explain the difference between return and print"
  - "Return early, and return several values as a tuple"
---
The most useful functions work like a machine on a factory line: values go in, a result comes out. The values go in through **parameters**; the result comes out with **`return`**.

## return

```python run
def area(width, height):
    return width * height

kitchen = area(4, 3.5)
hall = area(2, 6)
print(kitchen + hall)
print(area(10, 10) / 2)
```

`return` ends the function immediately and hands a value back to the place where it was called. The call `area(4, 3.5)` then **is** that value, so it can be stored, printed or used in a calculation.

## return is not print

This is the single most important idea in this lesson. Compare:

```python run
def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)    # shows 5, but x gets nothing
y = add_return(2, 3)   # shows nothing, y is 5
print("x is", x)
print("y is", y)
```

`print` shows a value to a human. `return` gives a value to the program. A function without a `return` gives back `None`. Functions that **return** are far more useful, because the caller decides what to do with the result: print it, save it, or feed it to another function.

## Several parameters, in order

Arguments are matched to parameters by position:

```python run
def describe(name, age, city):
    return f"{name}, {age}, from {city}"

print(describe("Eleni", 29, "Patras"))
print(describe("Patras", 29, "Eleni"))   # wrong order, wrong meaning
```

Too few or too many arguments is an error:

```python run error
def describe(name, age, city):
    return f"{name}, {age}, from {city}"

describe("Eleni", 29)
```

## Returning early

`return` can appear more than once. The first one reached ends the function. This often makes the logic simpler than a long if/elif chain:

```python run
def grade(score):
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 50:
        return "C"
    return "F"

for s in [95, 80, 51, 12]:
    print(s, grade(s))
```

## Returning several values

To return more than one value, return a tuple, and unpack it at the call:

```python run
def min_max(values):
    return min(values), max(values)

low, high = min_max([7, 3, 9, 4])
print(low, high)
```

````exercise
title: Temperature converter
prompt: |
  Write a function `to_fahrenheit(celsius)` that **returns** the temperature in Fahrenheit, using `F = C × 9 / 5 + 32`. It must not print anything.

  Then use it to print a small table for 0, 25 and 100 degrees:

  ```text
  0°C = 32.0°F
  25°C = 77.0°F
  100°C = 212.0°F
  ```
starter: |
  def to_fahrenheit(celsius):
      pass
solution: |
  def to_fahrenheit(celsius):
      return celsius * 9 / 5 + 32

  for c in [0, 25, 100]:
      print(f"{c}°C = {to_fahrenheit(c)}°F")
tests: |
  check(defined("to_fahrenheit"), "Define to_fahrenheit.")
  check(to_fahrenheit(0) == 32 and to_fahrenheit(100) == 212, "to_fahrenheit(0) should return 32 and to_fahrenheit(100) should return 212.")
  check(abs(to_fahrenheit(-40) - (-40)) < 1e-9 and abs(to_fahrenheit(37) - 98.6) < 1e-9, "Check your formula: -40°C is -40°F, and 37°C is 98.6°F.")
  import io, contextlib
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      to_fahrenheit(10)
  check(buf.getvalue() == "", "to_fahrenheit should return the value, not print it.")
  check(output_lines == ["0°C = 32.0°F", "25°C = 77.0°F", "100°C = 212.0°F"], "Print the three lines of the table.")
hints:
  - "`return celsius * 9 / 5 + 32`"
  - "Call it inside an f-string: `{to_fahrenheit(c)}`."
````

```exercise
title: Validate a username
prompt: |
  Write `check_username(name)`. It **returns** a message string:

  - `"Too short"` if the name has fewer than 3 characters,
  - `"Too long"` if it has more than 15,
  - `"Letters and digits only"` if it contains anything else (`str.isalnum()` helps),
  - `"OK"` otherwise.

  Use early returns. The checks call your function directly, so you do not need to print anything.
starter: |
  def check_username(name):
      pass
solution: |
  def check_username(name):
      if len(name) < 3:
          return "Too short"
      if len(name) > 15:
          return "Too long"
      if not name.isalnum():
          return "Letters and digits only"
      return "OK"
tests: |
  check(defined("check_username"), "Define check_username.")
  cases = [("ab", "Too short"), ("abc", "OK"), ("a" * 15, "OK"), ("a" * 16, "Too long"), ("ada_l", "Letters and digits only"), ("Ada2026", "OK"), ("my name", "Letters and digits only"), ("", "Too short")]
  for name, want in cases:
      got = check_username(name)
      check(got == want, "check_username({!r}) should return {!r}, but it returns {!r}.".format(name, want, got))
hints:
  - "Each rule is an `if` with its own `return`."
  - "`name.isalnum()` is True when every character is a letter or a digit."
```

```quiz
- q: "What does a function return if it has no `return` statement?"
  options:
    - "`0`"
    - "`None`"
    - "An empty string"
  answer: 1
  explain: "Without return, a function gives back None."
- q: "What is printed?\n\n```python\ndef f(x):\n    return x * 2\n    print(\"done\")\n\nprint(f(4))\n```"
  options:
    - "`8`"
    - "`done` and `8`"
    - "`8` and `done`"
  answer: 0
  explain: "return ends the function immediately, so the print after it never runs."
- q: "Why is returning a result usually better than printing it inside the function?"
  options:
    - "It is faster"
    - "The caller can decide what to do with it: print it, store it or use it in more calculations"
    - "print does not work inside functions"
  answer: 1
  explain: "A returned value can be reused; a printed one only reaches the screen."
```

## Key ideas

- Parameters bring values in; `return` sends a result out and ends the function.
- `print` shows a value; `return` gives it to the program. No `return` means `None`.
- Arguments match parameters by position.
- Early returns keep decision logic flat; return a tuple for several values.
