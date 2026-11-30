---
title: Python as a calculator
status: published
description: Use Python's arithmetic operators, including whole-number division, remainders and powers, and control the order of operations.
objectives:
  - "Use +, -, *, /, //, % and **"
  - "Predict the order in which Python calculates, and use brackets to change it"
  - "Solve small everyday problems with arithmetic"
---
Before computers were general-purpose machines, they were calculators. Python is still an excellent one, and the arithmetic you learn here is used in almost every program you will write.

## The basic operators

```python run
print(7 + 3)    # addition
print(7 - 3)    # subtraction
print(7 * 3)    # multiplication
print(7 / 2)    # division
print(2 ** 10)  # power: 2 to the 10th
```

Notice that `7 / 2` gives `3.5`. Division with `/` always gives a decimal number (Python calls it a *float*), even when the result is whole: try `print(8 / 2)`.

## Whole-number division and remainders

Two operators answer the question "how many whole times, and what is left over?":

- `//` divides and drops the fractional part (*floor division*).
- `%` gives the **remainder** (often read as *modulo*).

```python run
print(17 // 5)  # 5 goes into 17 three whole times
print(17 % 5)   # with 2 left over
print(60 * 60 * 24)          # seconds in a day
print(100000 // 3600, "hours and", 100000 % 3600 // 60, "minutes")
```

`%` is more useful than it looks. A number is even exactly when `number % 2` is `0`, and clocks, calendars and seating plans are all remainder problems.

## Order of operations

Python follows the same rules as maths: powers first, then multiplication and division, then addition and subtraction. Brackets come before everything.

```python run
print(2 + 3 * 4)     # 14, not 20
print((2 + 3) * 4)   # 20
print(-2 ** 2)       # -4: the power happens before the minus
print((-2) ** 2)     # 4
```

When in doubt, add brackets. They cost nothing, and they make your intention clear to the next reader.

```exercise
title: Minutes in a week
prompt: |
  Print the number of minutes in one week, **calculated by Python** (do not work it out yourself and type the answer).
starter: |
  # 7 days, 24 hours a day, 60 minutes an hour
  print()
solution: |
  print(7 * 24 * 60)
tests: |
  check(output.strip() == "10080", "The program should print the number of minutes in a week.")
  check("10080" not in source, "Let Python do the calculation instead of typing the result.")
hints:
  - "Multiply days by hours per day by minutes per hour."
```

```exercise
title: Pizza for the team
prompt: |
  The team ordered 9 pizzas with 8 slices each. There are 14 people.
  Write a program that prints two lines, both calculated with Python:

  1. how many **whole slices** each person gets,
  2. how many slices are **left over**.

  The expected output is:

  `5`
  `2`
starter: |
  # 9 pizzas, 8 slices each, 14 people
solution: |
  print(9 * 8 // 14)
  print(9 * 8 % 14)
tests: |
  check(output_lines == ["5", "2"], "Print the slices per person, then the leftover slices, each on its own line.")
  check("//" in source and "%" in source, "Use // for the whole slices and % for the remainder.")
hints:
  - "First work out the total number of slices: 9 * 8."
  - "Whole slices per person: total // 14. Left over: total % 14."
```

```quiz
- q: "What does `print(10 / 5)` show?"
  options:
    - "`2`"
    - "`2.0`"
    - "`0`"
  answer: 1
  explain: "The / operator always gives a float, even when the result is a whole number."
- q: "What is `23 % 7`?"
  options:
    - "`3`"
    - "`2`"
    - "`3.28...`"
  answer: 1
  explain: "7 goes into 23 three times (21), leaving a remainder of 2."
- q: "What does `print(1 + 2 * 3 ** 2)` show?"
  options:
    - "`81`"
    - "`19`"
    - "`49`"
  answer: 1
  explain: "Power first (3 ** 2 = 9), then multiplication (2 * 9 = 18), then addition (1 + 18 = 19)."
```

## Key ideas

- `+ - * /` work as in maths; `/` always gives a float.
- `//` gives whole-number division and `%` the remainder.
- `**` raises to a power.
- Python follows the usual order of operations; brackets make your intention explicit.
