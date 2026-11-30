---
title: Truthiness and common pitfalls
status: published
description: Learn which values count as true or false in a condition, and avoid the classic mistakes with or, ==, floats and None.
objectives:
  - "Know which values are falsy in Python"
  - "Use truthiness to test for empty text"
  - "Recognise and fix four classic condition bugs"
---
A condition does not have to be a `bool`. Python can treat any value as true or false. This is called **truthiness**, and it makes some code shorter. It also causes some of the most common bugs, so this lesson covers both.

## Falsy and truthy

These values count as **false** in a condition. Everything else counts as true.

- `False` and `None`
- zero: `0`, `0.0`
- empty things: `""` (empty string), and the empty collections you will meet in Module 5

```python run
for value in [0, 7, "", "hello", 0.0, None, " "]:
    print(repr(value), "is", bool(value))
```

(You will learn `for` loops properly in the next module. Here it simply repeats the `print` for each value.) Note the last one: a string containing a space is not empty, so it is true.

`bool(x)` shows how Python would judge a value. `repr(x)` shows a value the way you would type it, with quotes, which makes empty strings visible.

## Using truthiness

The typical use is to check that the user actually typed something:

```python run input
name = input("Your name (optional): ").strip()
if name:
    print(f"Hello, {name}!")
else:
    print("Hello, stranger!")
--- input ---

```

`if name:` reads as "if there is a name". Try typing a name in the Program input box.

## Pitfall 1: `or` with a value

This looks right, but it is always true:

```python run
answer = "no"
if answer == "yes" or "y":
    print("You said yes")   # runs even for "no"!
```

Python reads it as `(answer == "yes") or ("y")`. The string `"y"` is not empty, so it is truthy, so the whole condition is true. Write each comparison out in full, or test membership:

```python run
answer = "no"
if answer == "yes" or answer == "y":
    print("You said yes")
if answer in ("yes", "y"):
    print("You said yes")
print("checked")
```

## Pitfall 2: `=` in a condition

Using `=` where you meant `==` is caught straight away:

```python run error
code = "1234"
if code = "1234":
    print("ok")
```

## Pitfall 3: comparing floats with ==

Remember that floats are approximations:

```python run
total = 0.1 + 0.2
print(total == 0.3)
print(abs(total - 0.3) < 1e-9)   # "close enough" is the right test
```

## Pitfall 4: None needs `is`

`None` means "no value yet". Test for it with `is None` or `is not None`, which is the convention because there is only ever one `None`:

```python run
result = None
if result is None:
    print("Nothing calculated yet.")
```

```exercise
title: Fix the yes/no question
prompt: |
  This program should print `Booking confirmed.` only when the user answers `y` or `yes` (in any capitals, such as `Yes` or `Y`), and `Booking cancelled.` for anything else. It confirms every answer. Fix it.
stdin: ["no"]
starter: |
  answer = input("Confirm booking? ")
  if answer == "y" or "yes":
      print("Booking confirmed.")
  else:
      print("Booking cancelled.")
solution: |
  answer = input("Confirm booking? ").strip().lower()
  if answer == "y" or answer == "yes":
      print("Booking confirmed.")
  else:
      print("Booking cancelled.")
tests: |
  def last(a):
      return run_again([a]).strip().splitlines()[-1].strip()
  for a, want in [("no", "cancelled"), ("y", "confirmed"), ("yes", "confirmed"), ("Yes", "confirmed"), ("Y", "confirmed"), ("maybe", "cancelled"), ("", "cancelled")]:
      check(last(a) == "Booking {}.".format(want), "For the answer {!r} the program should print: Booking {}.".format(a, want))
hints:
  - "`answer == \"y\" or \"yes\"` is always true, because the string \"yes\" is truthy."
  - "Compare the answer on both sides of `or`, and use `.lower()` so capitals do not matter."
```

```exercise
title: A default name
prompt: |
  Ask for a player name with `input("Player name: ")`. Remove any spaces around it. If nothing is left, use `"Player 1"` instead. Then print `Ready, <name>!`

  Use truthiness (`if name:` or `if not name:`) rather than comparing with `""`.
stdin: ["   "]
starter: |
  name = input("Player name: ")
  print(f"Ready, {name}!")
solution: |
  name = input("Player name: ").strip()
  if not name:
      name = "Player 1"
  print(f"Ready, {name}!")
tests: |
  check(output_lines[-1] == "Ready, Player 1!", "When only spaces are typed, the program should print: Ready, Player 1!")
  check(run_again(["  Zoe "]).strip().endswith("Ready, Zoe!"), "For '  Zoe ' it should print: Ready, Zoe!")
  check(run_again([""]).strip().endswith("Ready, Player 1!"), "For an empty answer it should print: Ready, Player 1!")
  check("== \"\"" not in source and "== ''" not in source, "Use truthiness (if not name:) instead of comparing with an empty string.")
hints:
  - "`.strip()` removes the spaces; an empty string is falsy."
  - "`if not name:` then `name = \"Player 1\"`."
```

```quiz
- q: "Which of these values is falsy?"
  options:
    - "`\" \"`"
    - "`0.0`"
    - "`\"False\"`"
  answer: 1
  explain: "Zero is falsy. \" \" contains a space and \"False\" contains five letters, so both non-empty strings are truthy."
- q: "Why does `if colour == \"red\" or \"blue\":` always run its block?"
  options:
    - "Because \"blue\" on its own is truthy"
    - "Because or means and"
    - "Because colour is always red"
  answer: 0
  explain: "It is read as (colour == \"red\") or \"blue\", and a non-empty string is truthy."
- q: "What is the recommended way to check that `x` holds no value?"
  options:
    - "`if x == None:`"
    - "`if x is None:`"
    - "`if not x:`"
  answer: 1
  explain: "`is None` is the convention. `not x` would also be true for 0 or an empty string, which may be valid values."
```

## Key ideas

- Falsy: `False`, `None`, `0`, `0.0`, `""` and empty collections. Everything else is truthy.
- `if text:` checks for non-empty text.
- Write comparisons out in full on both sides of `or`, or use `in`.
- Compare floats with a tolerance, and test for `None` with `is`.
