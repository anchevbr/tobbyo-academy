---
title: True, False and comparisons
status: published
description: Meet the bool type, compare numbers and text with ==, !=, < and >, and chain comparisons into readable range checks.
objectives:
  - "Use the six comparison operators"
  - "Store the result of a comparison in a variable"
  - "Know how Python compares strings"
---
Every decision a program makes comes down to a question with a yes-or-no answer. Is the password long enough? Is the train late? Is the basket empty? In Python, the answer is one of two values: `True` or `False`. Their type is `bool`, short for Boolean, after the mathematician George Boole.

## Comparisons

A comparison asks a question about two values and answers with a `bool`:

```python run
print(5 > 3)
print(5 < 3)
print(7 == 7)    # equal to (two equals signs)
print(7 != 7)    # not equal to
print(4 >= 4)    # greater than or equal to
print(4 <= 3)    # less than or equal to
```

`=` and `==` look alike but do completely different things. `=` **assigns** (puts a name on a value); `==` **asks** whether two values are equal. Mixing them up is one of the most common beginner bugs.

## Saving the answer

A comparison is an expression like any other, so you can store its result:

```python run
age = 17
is_adult = age >= 18
print(is_adult)
print(type(is_adult))
```

Names that start with `is_`, `has_` or `can_` make it obvious that a variable holds `True` or `False`.

## Ranges, the readable way

Python lets you chain comparisons, so a range check reads just like maths:

```python run
temperature = 23
print(18 <= temperature <= 26)   # comfortable?
hour = 25
print(0 <= hour < 24)            # a valid hour?
```

## Comparing text

Strings compare character by character, using each character's code. For plain lowercase words that is alphabetical order, but every capital letter comes before every lowercase letter:

```python run
print("apple" < "banana")
print("apple" == "Apple")
print("Zebra" < "apple")              # capitals come first
print("apple" == "Apple".lower())     # compare case-insensitively
```

Comparing numbers with text gives no sensible answer, so Python refuses:

```python run error
print(3 < "4")
```

```exercise
title: Boarding check
prompt: |
  A flight closes boarding 20 minutes before departure. Given `minutes_to_departure = 25`, create a variable `can_board` that is `True` when there are **more than** 20 minutes left, and print it.

  Then change the starting value to 20 and run it again: `can_board` should become `False`.
starter: |
  minutes_to_departure = 25
solution: |
  minutes_to_departure = 25
  can_board = minutes_to_departure > 20
  print(can_board)
tests: |
  check(defined("can_board"), "Create a variable called can_board.")
  check(can_board is True, "With 25 minutes left, can_board should be True.")
  check(output.strip() == "True", "Print can_board.")
  trial = {}
  exec(source.replace("minutes_to_departure = 25", "minutes_to_departure = 20"), trial)
  check(trial.get("can_board") is False, "With exactly 20 minutes left, can_board should be False: boarding needs more than 20.")
hints:
  - "`can_board = minutes_to_departure > 20` stores the answer of the comparison."
```

```exercise
title: New password rules
prompt: |
  A sign-up form has `password` and `confirm` (the password typed a second time). Create two variables and print them on separate lines:

  - `long_enough`: `True` if the password has at least 12 characters;
  - `matches`: `True` if the two entries are exactly the same.
starter: |
  password = "correct-horse-battery"
  confirm = "correct-horse-batery"
solution: |
  password = "correct-horse-battery"
  confirm = "correct-horse-batery"
  long_enough = len(password) >= 12
  matches = password == confirm
  print(long_enough)
  print(matches)
tests: |
  check(defined("long_enough") and long_enough is True, "long_enough should be True: the password has 21 characters.")
  check(defined("matches") and matches is False, "matches should be False: look closely at the two strings.")
  check(output_lines == ["True", "False"], "Print long_enough, then matches.")
  check("len(" in source, "Use len() to count the characters.")
hints:
  - "At least 12 means `>= 12`."
  - "`==` compares two strings exactly, character by character."
```

```quiz
- q: "What is the value of `3 != 4`?"
  options:
    - "`True`"
    - "`False`"
    - "`-1`"
  answer: 0
  explain: "!= means 'not equal to', and 3 is indeed not equal to 4."
- q: "Which line *asks* whether `x` equals 10?"
  options:
    - "`x = 10`"
    - "`x == 10`"
    - "`x := 10`"
  answer: 1
  explain: "== compares; = assigns."
- q: "What does `\"Python\" == \"python\"` give?"
  options:
    - "`True`"
    - "`False`"
  answer: 1
  explain: "String comparison is case-sensitive. Compare lowercase versions if case should not matter."
- q: "Which expression checks that `n` is between 1 and 10, inclusive?"
  options:
    - "`1 < n < 10`"
    - "`1 <= n <= 10`"
    - "`n <= 1 <= 10`"
  answer: 1
  explain: "Inclusive means 1 and 10 themselves count, so use <= on both sides."
```

## Key ideas

- A comparison produces a `bool`: `True` or `False`.
- `==` asks, `=` assigns. `!=` means "not equal".
- Chain comparisons for ranges: `low <= x <= high`.
- String comparison is case-sensitive and capitals sort first.
