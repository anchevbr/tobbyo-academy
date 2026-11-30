---
title: Combining conditions
status: published
description: Join conditions with and, or and not, read truth tables, know which comes first, and use short-circuiting to keep a program safe.
objectives:
  - "Combine two conditions with and, or and not"
  - "Fill in a truth table for and, or and not"
  - "Know the order: not first, then and, then or, and use brackets to make it clear"
  - "Check that a value is inside or outside a range"
  - "Use short-circuiting to avoid an error"
---
Real rules often have more than one part:

- "You can go to the park if you have finished your homework **and** it is not raining."
- "The museum is free for students **or** people over 65."
- "Do **not** open the door if you do not know who it is."

Each of these rules joins small yes-or-no questions into one bigger question. Python has three words for this: **`and`**, **`or`** and **`not`**. They are called **logical operators**.

## and: both must be true

A ride at a funfair has two rules: you must be at least 120 cm tall **and** at least 8 years old. Both rules must be met. Being tall is not enough on its own, and being old enough is not enough on its own.

```python run
height = 130
age = 7

can_ride = height >= 120 and age >= 8
print(can_ride)
```

Step by step:

1. `height >= 120`: is 130 at least 120? `True`.
2. `age >= 8`: is 7 at least 8? `False`.
3. `True and False`: both are not true, so the answer is `False`.

There are only four possible combinations, so we can list all of them in a **truth table**:

| Tall enough? | Old enough? | `tall and old` |
|---|---|---|
| `True` | `True` | `True` |
| `True` | `False` | `False` |
| `False` | `True` | `False` |
| `False` | `False` | `False` |

`and` gives `True` in only **one** case: when both sides are `True`.

## or: at least one must be true

A museum is free for students **or** for people aged 65 and over. Here, one reason is enough:

```python run
is_student = False
age = 70

free_entry = is_student or age >= 65
print(free_entry)
```

The person is not a student, but they are 70, so entry is free.

| Student? | 65 or over? | `student or senior` |
|---|---|---|
| `True` | `True` | `True` |
| `True` | `False` | `True` |
| `False` | `True` | `True` |
| `False` | `False` | `False` |

`or` gives `False` in only **one** case: when both sides are `False`.

Careful: in everyday English, "or" sometimes means "one or the other, but not both" ("Would you like tea or coffee?"). In Python, `or` always includes "both". A student who is also 70 still gets in for free.

## not: turn it around

`not` turns `True` into `False`, and `False` into `True`. It works on one value only:

| `x` | `not x` |
|---|---|
| `True` | `False` |
| `False` | `True` |

It is useful when your variable says the opposite of the question you want to ask:

```python run
is_raining = False
homework_done = True

if homework_done and not is_raining:
    print("Off to the park!")
else:
    print("Stay at home for now.")
```

Read the condition out loud: "if homework done and not raining". Python reads it the same way: `not is_raining` is `not False`, which is `True`. Then `True and True` is `True`.

## Which comes first?

In maths, multiplication comes before addition: 2 + 3 × 4 is 14, not 20. The logical operators have an order too:

1. **`not`** first,
2. then **`and`**,
3. then **`or`** last.

(And comparisons like `<` and `==` come before all three of them, and arithmetic comes even before the comparisons.)

Let us work through a tricky one completely, the way Python does:

```python run
print(3 < 5 and 5 < 4 or not False)
```

1. First the comparisons: `3 < 5` is `True`, and `5 < 4` is `False`. Now we have `True and False or not False`.
2. Then `not`: `not False` is `True`. Now we have `True and False or True`.
3. Then `and`: `True and False` is `False`. Now we have `False or True`.
4. Last, `or`: `False or True` is `True`.

So it prints `True`. But nobody should have to work this hard to read a line of code! Just like in maths, you can use **brackets** to make the order clear, and Python does the part in brackets first:

```python run
print((3 < 5 and 5 < 4) or (not False))
```

Same answer, much easier to read. When you mix `and` and `or`, always add brackets.

Brackets can also **change** the answer. A theme park gives a discount to children under 12, or to anyone on a weekend, but only if they buy online:

```python run
age = 30
weekend = True
online = False

print(age < 12 or weekend and online)
print((age < 12 or weekend) and online)
```

The first line does `and` first: `weekend and online` is `False`, then `age < 12 or False` is `False`. The second line does the brackets first: `(False or True)` is `True`, then `True and online` is `False`. Here both are `False`, but try `age = 8`: now the first line gives `True` and the second gives `False`. Same words, different brackets, different meaning. Decide what the rule means, then put the brackets in to say exactly that.

## Inside or outside a range

In the first lesson of this module you checked a range with a chained comparison. `and` can do the same:

```python run
age = 10
print(6 <= age <= 17)
print(age >= 6 and age <= 17)
```

Both lines ask the same question: is the age from 6 to 17? Use whichever reads better to you.

What about the **opposite**: is a value **outside** a range? A room is too cold below 18 degrees, or too hot above 24. Outside the comfortable range means "too low **or** too high":

```python run
temperature = 27
print(temperature < 18 or temperature > 24)
print(not 18 <= temperature <= 24)
```

Both lines say `True` for 27. Notice that "outside" needs `or`: a temperature cannot be both below 18 and above 24 at the same time, so `and` would never be `True`.

## Leap years: maths with and and or

Some years have 366 days, with an extra day, the 29th of February. They are called **leap years**. The rule for leap years is a great example of combined conditions. Let us look at it three ways.

**In words.** A year is a leap year if it can be divided by 4 without a remainder. **But** years that can be divided by 100 are not leap years, **unless** they can also be divided by 400.

**In numbers.**

- 2024 ÷ 4 = 506, remainder 0. Divided by 100? 2024 = 100 × 20 + 24, remainder 24, so no. **Leap year.**
- 2023 ÷ 4 = 505, remainder 3. **Not a leap year.**
- 1900 ÷ 4 = 475, remainder 0. But 1900 ÷ 100 = 19, remainder 0, and 1900 ÷ 400 = 4, remainder 300. **Not a leap year.**
- 2000 ÷ 4 = 500, remainder 0, and 2000 ÷ 100 = 20, remainder 0. But 2000 ÷ 400 = 5, remainder 0. **Leap year.**

**In Python.** "Can be divided by 4" means "the remainder is 0": `year % 4 == 0`. The whole rule is:

```python run
year = 1900
is_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
print(is_leap)
```

Read it as: "divisible by 4, **and** (not divisible by 100, **or** divisible by 400)". The brackets keep the exception together. Try 2024, 2023 and 2000.

## Short-circuiting: Python stops early

Python is a little lazy, in a clever way. With `and`, if the left side is `False`, the whole answer must be `False`, whatever the right side says. So Python **does not even look** at the right side. With `or`, if the left side is `True`, the answer must be `True`, so Python skips the right side.

This is called **short-circuiting**, and it can keep your program safe. Dividing by zero is an error, as you saw in Module 1. Look at this:

```python run
total = 0
count = 0

if count > 0 and total / count > 50:
    print("High average")
else:
    print("No data yet, or a low average")
```

`count > 0` is `False`, so Python stops right there and never tries `total / count`. No error! If you swap the two sides, Python tries the division first and crashes:

```python run error
total = 0
count = 0

if total / count > 50 and count > 0:
    print("High average")
```

So when one check makes another one safe, put the safety check **first**.

## Common mistakes

**Leaving out the variable on the right.** `age >= 6 and <= 17` is not allowed: each side of `and` must be a full question. Write `age >= 6 and age <= 17`, or `6 <= age <= 17`.

**Comparing one variable with several values the short way.** `colour == "red" or "blue"` does not mean what it seems to mean. Write `colour == "red" or colour == "blue"`. The next lessons explain exactly why the short way goes wrong.

**Using `and` when you mean `or`.** "Free for students or seniors" needs `or`. A check like `age < 18 and age > 65` can never be true: nobody is both.

**Mixing `and` and `or` without brackets.** Python does `and` first, which may not be what you meant. Add brackets.

**Using symbols from other languages.** Some languages write `&&`, `||` and `!`. In Python, use the words `and`, `or` and `not`.

## Your turn

```exercise
title: The ride rules
prompt: |
  A ride needs riders to be at least 120 cm tall **and** at least 8 years old. Ask for the height (`Height: `) and the age (`Age: `), both whole numbers. Print `Enjoy the ride!` if both rules are met, otherwise `Sorry, not this time.`
stdin: ["130", "7"]
starter: |
  height = int(input("Height: "))
  age = int(input("Age: "))
solution: |
  height = int(input("Height: "))
  age = int(input("Age: "))
  if height >= 120 and age >= 8:
      print("Enjoy the ride!")
  else:
      print("Sorry, not this time.")
tests: |
  def last(h, a):
      return run_again([str(h), str(a)]).strip().splitlines()[-1].strip()
  yes, no = "Enjoy the ride!", "Sorry, not this time."
  for h, a, want in [(130, 7, no), (130, 8, yes), (120, 8, yes), (119, 12, no), (100, 5, no), (150, 30, yes)]:
      check(last(h, a) == want, "For a height of {} and an age of {}, the program should print: {}\nIt printed: {}".format(h, a, want, last(h, a)))
hints:
  - "Both rules must be true, so join them with and."
  - "if height >= 120 and age >= 8:"
```

```exercise
title: Weekend or school day
prompt: |
  Ask for the day of the week with `input("Day: ")`, such as `Saturday`. Print `Weekend!` for Saturday or Sunday, and `School day.` for any other day. Capitals and spaces should not matter, so tidy the answer first.
stdin: ["Saturday"]
starter: |
  day = input("Day: ")
solution: |
  day = input("Day: ").strip().lower()
  if day == "saturday" or day == "sunday":
      print("Weekend!")
  else:
      print("School day.")
tests: |
  def last(d):
      return run_again([d]).strip().splitlines()[-1].strip()
  for d, want in [("Saturday", "Weekend!"), ("sunday", "Weekend!"), (" SUNDAY ", "Weekend!"), ("Monday", "School day."), ("friday", "School day."), ("Wednesday", "School day.")]:
      check(last(d) == want, "For {!r} the program should print: {}\nIt printed: {}".format(d, want, last(d)))
hints:
  - "Tidy the answer: input(\"Day: \").strip().lower()"
  - "Either day counts, so use or, and repeat the variable on both sides."
  - "if day == \"saturday\" or day == \"sunday\":"
```

```exercise
title: Leap years
prompt: |
  A year is a leap year if it is divisible by 4, **except** years divisible by 100, which are leap years only if they are also divisible by 400. So 2024 is a leap year, 1900 is not, and 2000 is.

  Ask for a year with `input("Year: ")`. Create a variable `is_leap` with **one** combined condition, then print `Leap year` or `Not a leap year`.
stdin: ["2024"]
starter: |
  year = int(input("Year: "))
solution: |
  year = int(input("Year: "))
  is_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
  if is_leap:
      print("Leap year")
  else:
      print("Not a leap year")
tests: |
  check(defined("is_leap"), "Create a variable called is_leap.")
  for y, leap in [(2024, True), (2023, False), (1900, False), (2000, True), (2100, False), (1996, True)]:
      last = run_again([str(y)]).strip().splitlines()[-1].strip()
      check(last == ("Leap year" if leap else "Not a leap year"), "{} should be {}, but your program says: {}".format(y, "a leap year" if leap else "not a leap year", last))
hints:
  - "\"Divisible by 4\" is year % 4 == 0."
  - "The exception goes in brackets: not divisible by 100, or divisible by 400."
  - "is_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)"
```

```exercise
title: Opening hours
prompt: |
  Corner Café is open from 8 to 20 (8 included, 20 not) on weekdays, and from 9 to 15 (9 included, 15 not) at weekends. Given `day` (such as `"Sat"`) and `hour` (0 to 23), set `is_open` and print `Open` or `Closed`.

  The weekend days are `"Sat"` and `"Sun"`.
starter: |
  day = "Sat"
  hour = 16
solution: |
  day = "Sat"
  hour = 16
  weekend = day == "Sat" or day == "Sun"
  is_open = (weekend and 9 <= hour < 15) or (not weekend and 8 <= hour < 20)
  if is_open:
      print("Open")
  else:
      print("Closed")
tests: |
  check(defined("is_open") and is_open is False, "On Saturday at 16 the café is closed.")
  def at(d, h):
      ns = {}
      exec(source.replace('day = "Sat"', 'day = "{}"'.format(d)).replace("hour = 16", "hour = {}".format(h)), ns)
      return ns.get("is_open")
  for d, h, want in [("Mon", 8, True), ("Mon", 20, False), ("Wed", 19, True), ("Sun", 9, True), ("Sun", 8, False), ("Sat", 14, True), ("Sat", 15, False), ("Fri", 7, False)]:
      check(at(d, h) is want, "On {} at {} the café should be {}.".format(d, h, "open" if want else "closed"))
hints:
  - "First store whether it is the weekend: weekend = day == \"Sat\" or day == \"Sun\"."
  - "Then two cases in brackets, joined by or: one for the weekend, one for weekdays."
  - "is_open = (weekend and 9 <= hour < 15) or (not weekend and 8 <= hour < 20)"
```

```quiz
- q: "What is `True and not False`?"
  options:
    - "`True`"
    - "`False`"
  answer: 0
  explain: "not False is True, and True and True is True."
- q: "What is `False or False or True`?"
  options:
    - "`True`"
    - "`False`"
  answer: 0
  explain: "or is True when at least one part is True."
- q: "What does `print(3 < 5 and 5 < 4 or not False)` show?"
  options:
    - "`True`"
    - "`False`"
    - "An error"
  answer: 0
  explain: "Comparisons first: True and False or not False. Then not: True and False or True. Then and: False or True. Then or: True."
- q: "Which condition is True when a temperature `t` is **outside** the range 18 to 24?"
  options:
    - "`t < 18 and t > 24`"
    - "`t < 18 or t > 24`"
    - "`18 <= t <= 24`"
  answer: 1
  explain: "Outside means too low or too high. A number cannot be below 18 and above 24 at the same time, so and would never be True."
- q: "In `x != 0 and 10 / x > 1`, what happens when `x` is 0?"
  options:
    - "A ZeroDivisionError"
    - "The result is False, and the division never runs"
    - "The result is True"
  answer: 1
  explain: "and stops at the first False, so the division is skipped. That is short-circuiting."
- q: "Which line correctly checks whether `age` is from 6 to 17?"
  options:
    - "`age >= 6 and <= 17`"
    - "`age >= 6 and age <= 17`"
    - "`age >= 6 or age <= 17`"
  answer: 1
  explain: "Each side of and must be a full comparison. The or version is True for every age."
```

## Key ideas

- **`and`** is `True` only when both sides are `True`.
- **`or`** is `True` when at least one side is `True` (both counts too).
- **`not`** turns `True` into `False` and `False` into `True`.
- Python does `not` first, then `and`, then `or`. Use brackets to make the order clear, and to say exactly what you mean.
- Inside a range: `low <= x <= high`. Outside a range: `x < low or x > high`.
- **Short-circuiting**: Python stops as soon as it knows the answer. Put a safety check first: `count > 0 and total / count > 50`.

## New words

- **Logical operator**: `and`, `or` or `not`; a word that combines or flips `True` and `False`.
- **Truth table**: a table that lists every combination of `True` and `False`, and the answer for each.
- **Leap year**: a year with 366 days, which has a 29th of February.
- **Short-circuiting**: Python stops working out `and` or `or` as soon as the answer is certain, and skips the rest.
