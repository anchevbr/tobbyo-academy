---
title: Truthiness and common pitfalls
status: published
description: Learn which values count as true or false in a condition, use None for "no value yet", and avoid the classic mistakes with or, input, floats and capitals.
objectives:
  - "Know which values are falsy in Python, and that everything else is truthy"
  - "Use truthiness to check for empty text, and give a default value"
  - "Use None for \"no value yet\" and test it with is None"
  - "Recognise and fix the classic condition bugs: or with a value, unconverted input and comparing decimals"
  - "Test a decision on every path and every edge"
---
So far, every condition has been a question with a `True` or `False` answer, like `age >= 18`. But Python is more relaxed than that. **Any** value can be used as a condition, and Python decides whether it counts as true or false.

Think of a box. If you ask "is there anything in this box?", an empty box means **no**, and a box with something in it means **yes**. Python asks a very similar question about values. This idea is called **truthiness**.

Truthiness makes some code shorter. It is also behind some of the most common bugs in Python, so this lesson covers both: how to use it, and the classic mistakes to avoid.

## Truthy and falsy

The function `bool()` shows how Python judges a value in a condition:

```python run
print(bool(7))
print(bool(0))
print(bool("hello"))
print(bool(""))
```

A value that counts as `False` is called **falsy**. A value that counts as `True` is called **truthy**. The list of falsy values is short, so it is easy to learn:

- `False` itself;
- zero: `0` and `0.0`;
- the **empty string** `""`, with nothing at all between the quotes;
- the special value `None` (more about it below);
- empty collections, like an empty list. You will meet these in Module 5.

**Everything else is truthy.** Every number that is not zero, including negative numbers. Every string that has at least one character in it, even if that character is a space, or a `0`, or the word `False`:

```python run
print(bool(-5))
print(bool(" "))
print(bool("0"))
print(bool("False"))
```

All four are `True`. Look at `" "`: it contains one space, so it is not empty. And `"0"` and `"False"` are strings with characters in them; Python does not read the words inside. Remember the box: Python only asks whether there is something in it, not what it is.

## Using truthiness: is there any text?

The most common use is to check whether the user typed anything at all:

```python run input
name = input("Your name (you can leave it empty): ").strip()

if name:
    print(f"Hello, {name}!")
else:
    print("Hello, stranger!")
--- input ---

```

`if name:` reads as "if there is a name". When the user types nothing and presses Enter, `input()` gives the empty string `""`, which is falsy. Type a name in the Program input box and run it again.

Why the `.strip()`? Without it, a user who types only spaces would give `"   "`, which is **not** empty, so it is truthy. `.strip()` removes the spaces, and what is left is `""`.

### A default value

A very useful pattern is to give a **default value**: a value to use when the user gives none.

```python run input
city = input("Which city? ").strip()

if not city:
    city = "London"

print(f"Showing the weather for {city}.")
--- input ---

```

`if not city:` means "if there is no city". Then we choose one for the user. Otherwise, we keep what they typed.

You could also write `if city == "":`, and it would work the same. The short form `if not city:` is what most Python programmers use.

### Be careful with numbers

Truthiness works for numbers too: `if count:` means "if count is not zero". But for numbers, an exact comparison is usually clearer. Look:

```python run
balance = -20

if balance:
    print("You have money.")
```

`-20` is not zero, so it is truthy, and the program says you have money when you are actually €20 in debt! What we really meant was `if balance > 0:`. For numbers, say exactly what you mean with a comparison.

## None: no value yet

Sometimes a variable needs to exist before we know its value. Imagine a game before anyone has played it: what is the best score? Not 0, because 0 could be a real score. The honest answer is "there is no best score yet".

Python has a special value for exactly this: **`None`**. It means "no value", "nothing here yet".

```python run
best_score = None
print(best_score)
print(type(best_score).__name__)
```

`None` has its own type, `NoneType`, with just this one value. Like `True` and `False`, it starts with a capital letter and has no quotes.

To check whether a variable holds `None`, use the word **`is`**:

```python run
best_score = None

if best_score is None:
    print("Nobody has played yet.")
else:
    print(f"The best score is {best_score}.")
```

Change `None` to `0` and run it again: now it says the best score is 0, which is correct. If we had written `if not best_score:` instead, a real score of 0 would be treated like "no score", because 0 is falsy. `is None` is more precise: it is only true for `None` itself.

`is` checks whether something is **exactly** that thing. There is only one `None` in the whole of Python, so `x is None` is the clear, standard way to ask. Use `is` for `None`, and `==` for everything else.

## Pitfall 1: or with a value

This is the most famous bug in Python decisions. The program should only say "Welcome" when the answer is `yes` or `y`:

```python run
answer = "no"

if answer == "yes" or "y":
    print("Welcome!")
```

It says `Welcome!` even though the answer is `no`. Why?

In English, "if the answer is yes or y" sounds fine. But Python reads each side of `or` as a separate condition:

```text
(answer == "yes")   or   ("y")
```

1. Is `answer == "yes"`? No: `False`.
2. Then Python looks at the right side, which is just the string `"y"`. That is not a comparison at all, only a value. And a non-empty string is truthy!
3. `False or "y"` counts as true, so the block runs. For **every** answer.

The fix: write a full comparison on **both** sides of `or`:

```python run
answer = "no"

if answer == "yes" or answer == "y":
    print("Welcome!")
else:
    print("Maybe next time.")
```

(In Module 5 you will learn a shorter way to compare one value with many.)

## Pitfall 2: comparing input without converting

You know that `input()` always gives a string. With `<` or `>`, forgetting to convert gives a `TypeError`, so at least you notice. But with `==`, there is **no error**: the answer is just quietly `False`.

```python run input
age = input("Age: ")

if age == 18:
    print("Happy 18th birthday!")
else:
    print("Have a great day!")
--- input ---
18
```

The user typed 18, but the program does not say happy birthday. `age` is the string `"18"`, and the string `"18"` is never equal to the number `18`. Bugs without error messages are the hardest to find, so always convert numbers: `age = int(input("Age: "))`.

## Pitfall 3: comparing decimals with ==

In Module 2 you saw that decimal numbers are not always stored exactly:

```python run
price = 1.10 + 2.20
print(price)
print(price == 3.30)
```

The sum is `3.3000000000000003`, a tiny bit too much, so `==` says `False`. In a shop till, a customer who pays exactly €3.30 would be told they paid the wrong amount!

The fix is to **round** before you compare. For money, 2 decimals are enough:

```python run
price = 1.10 + 2.20
print(round(price, 2) == 3.30)
```

Rounding removes the tiny error. Never compare decimal numbers with `==` without rounding them first.

## Pitfall 4: capitals and spaces

`"Yes" == "yes"` is `False`, and `"yes " == "yes"` is `False`. Users type all sorts of things, so tidy text before comparing:

```python run
answer = " Yes "
print(answer == "yes")
print(answer.strip().lower() == "yes")
```

## Testing your decisions

A decision can look right and still be wrong for some values. Professional programmers **test** their code: they run it with carefully chosen inputs and check every answer. Each set of inputs is called a **test case**. Good test cases include:

1. **Every path.** If there are three possible messages, choose inputs that reach each one.
2. **Every edge.** If the rule is "at least 18", test 17, 18 and 19.
3. **Strange input.** Capitals, extra spaces, empty answers, 0, negative numbers.

That is exactly what the checks in these exercises do. In the next lesson, the checkpoint, the checks run your program more than ten times, with different inputs.

## Common mistakes

**`x == "a" or "b"`.** The right side is just a value, and a non-empty string is truthy. Write `x == "a" or x == "b"`.

**Thinking `"0"` or `" "` is falsy.** Only the empty string `""` is falsy. Any string with a character in it is truthy.

**`if not score:` for a number that can be 0.** A score of 0 is a real score but is falsy. Use `if score is None:` when you mean "no value yet".

**`== 18` on a string from `input()`.** It is quietly `False`. Convert first.

**`==` with decimals.** Round first: `round(a, 2) == round(b, 2)`.

## Your turn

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
  - "answer == \"y\" or \"yes\" is always true, because the string \"yes\" on its own is truthy."
  - "Compare the answer on both sides of or, and use .lower() so capitals do not matter."
```

```exercise
title: A default name
prompt: |
  Ask for a player name with `input("Player name: ")`. Remove any spaces around it. If nothing is left, use `Player 1` instead. Then print `Ready, <name>!`

  Use truthiness (`if not name:`) rather than comparing with `""`.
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
  check(run_again(["  Zara "]).strip().endswith("Ready, Zara!"), "For '  Zara ' it should print: Ready, Zara!")
  check(run_again([""]).strip().endswith("Ready, Player 1!"), "For an empty answer it should print: Ready, Player 1!")
  check("== \"\"" not in source and "== ''" not in source, "Use truthiness (if not name:) instead of comparing with an empty string.")
hints:
  - ".strip() removes the spaces; an empty string is falsy."
  - "if not name: then, indented, name = \"Player 1\""
```

```exercise
title: The birthday bug
prompt: |
  This program should say `Happy 18th birthday!` when the user types 18, and `Have a great day!` for any other age. It never says happy birthday, and there is no error message. Find the bug and fix it.
stdin: ["18"]
starter: |
  age = input("Age: ")
  if age == 18:
      print("Happy 18th birthday!")
  else:
      print("Have a great day!")
solution: |
  age = int(input("Age: "))
  if age == 18:
      print("Happy 18th birthday!")
  else:
      print("Have a great day!")
tests: |
  def last(a):
      return run_again([a]).strip().splitlines()[-1].strip()
  for a, want in [("18", "Happy 18th birthday!"), ("17", "Have a great day!"), (" 18 ", "Happy 18th birthday!"), ("40", "Have a great day!")]:
      check(last(a) == want, "For the answer {!r} the program should print: {}\nIt printed: {}".format(a, want, last(a)))
hints:
  - "What type does input() give? What type is 18?"
  - "Convert the answer to a whole number: age = int(input(\"Age: \"))"
```

```exercise
title: Exact money
prompt: |
  A juice costs €1.10 and a sandwich €2.20, so `price = 1.10 + 2.20` (already in the starter). Ask how much the customer paid (`Paid: `, a decimal number) and work out `change = paid - price`. Then print:

  - `Exact money, thank you!` if the change, **rounded to 2 decimals**, is 0;
  - `Your change: €1.70` (the right amount) if they paid too much;
  - `You need €0.30 more.` (the right amount) if they paid too little.
stdin: ["3.30"]
starter: |
  price = 1.10 + 2.20
  paid = float(input("Paid: "))
  change = paid - price
  if change == 0:
      print("Exact money, thank you!")
solution: |
  price = 1.10 + 2.20
  paid = float(input("Paid: "))
  change = round(paid - price, 2)
  if change == 0:
      print("Exact money, thank you!")
  elif change > 0:
      print(f"Your change: €{change:.2f}")
  else:
      print(f"You need €{-change:.2f} more.")
tests: |
  def last(p):
      return run_again([p]).strip().splitlines()[-1].strip()
  for p, want in [("3.30", "Exact money, thank you!"), ("5", "Your change: €1.70"), ("3", "You need €0.30 more."), ("10", "Your change: €6.70"), ("3.3", "Exact money, thank you!"), ("0.30", "You need €3.00 more.")]:
      check(last(p) == want, "When the customer pays {}, the program should print: {}\nIt printed: {}".format(p, want, last(p)))
hints:
  - "1.10 + 2.20 is 3.3000000000000003, so paying 3.30 leaves a tiny negative change. Round it: change = round(paid - price, 2)."
  - "Use if, elif and else for the three cases: exactly 0, more than 0, less than 0."
  - "When the change is negative, the amount still needed is -change."
```

```quiz
- q: "Which of these values is falsy?"
  options:
    - "`\" \"`"
    - "`0.0`"
    - "`\"False\"`"
  answer: 1
  explain: "Zero is falsy. \" \" contains a space and \"False\" contains five letters, so both are non-empty strings, which are truthy."
- q: "What does `print(bool(\"\"), bool(\"0\"), bool(-1))` show?"
  options:
    - "`False False False`"
    - "`False True True`"
    - "`True True False`"
  answer: 1
  explain: "Only the empty string is falsy. \"0\" has a character in it, and -1 is a number that is not zero."
- q: "Why does `if colour == \"red\" or \"blue\":` always run its block?"
  options:
    - "Because \"blue\" on its own is truthy"
    - "Because or means and"
    - "Because colour is always red"
  answer: 0
  explain: "Python reads it as (colour == \"red\") or (\"blue\"). A non-empty string is truthy, so the condition is always true."
- q: "Which is the right way to test whether `result` holds `None`?"
  options:
    - "`if result = None:`"
    - "`if result is None:`"
    - "`if result == \"None\":`"
  answer: 1
  explain: "is None is the standard test. The first line is a SyntaxError, and the third compares with a string of four letters."
- q: "The user types 7. What does `n = input()` then `print(n == 7)` show?"
  options:
    - "`True`"
    - "`False`"
    - "A TypeError"
  answer: 1
  explain: "n is the string \"7\". A string is never equal to a number, and == gives no error, just False."
- q: "Why is `0.1 + 0.2 == 0.3` False?"
  options:
    - "Python cannot add decimals"
    - "Decimals are stored with a tiny error, so the sum is not exactly 0.3"
    - "== does not work with numbers"
  answer: 1
  explain: "The sum is 0.30000000000000004. Round before comparing: round(0.1 + 0.2, 2) == 0.3 is True."
```

## Key ideas

- Any value can be a condition. **Falsy** values are `False`, `0`, `0.0`, `""`, `None` and empty collections. Everything else is **truthy**.
- `if text:` means "if there is any text". `if not text:` is perfect for giving a **default value**.
- For numbers, a clear comparison like `if balance > 0:` is usually better than truthiness.
- **`None`** means "no value yet". Test it with `is None`.
- `x == "a" or "b"` is always true. Write `x == "a" or x == "b"`.
- Convert input before comparing it with a number: `==` gives no error, just a quiet `False`.
- Round decimals before comparing them with `==`.
- Test every path, every edge and some strange input.

## New words

- **Truthiness**: the way Python decides whether any value counts as true or false in a condition.
- **Truthy / falsy**: a value that counts as `True` / `False` in a condition.
- **Empty string**: the string `""`, with no characters at all.
- **Default value**: a value used when no other value is given.
- **None**: Python's special value for "no value"; its type is `NoneType`.
- **is**: checks whether two things are exactly the same object; used to test for `None`.
- **Test case**: one set of inputs, together with the output the program should give for them.
