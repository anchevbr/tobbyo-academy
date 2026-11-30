---
title: Combining conditions
status: published
description: Combine conditions with and, or and not, understand their order of precedence, and see how Python stops evaluating early.
objectives:
  - "Combine conditions with and, or and not"
  - "Use brackets to make complex conditions clear"
  - "Understand short-circuit evaluation"
---
Real rules often have several parts. "You can rent a car if you are at least 21 **and** have a licence." "The museum is free on Sundays **or** for students." Python has three words for this: `and`, `or` and `not`.

## The three operators

```python run
age = 24
has_licence = True
print(age >= 21 and has_licence)   # True only if both are True
is_sunday = False
is_student = True
print(is_sunday or is_student)     # True if at least one is True
print(not is_sunday)               # flips True and False
```

| `a` | `b` | `a and b` | `a or b` |
|---|---|---|---|
| True | True | True | True |
| True | False | False | True |
| False | True | False | True |
| False | False | False | False |

`or` in Python means "one or the other **or both**", unlike everyday English, where "tea or coffee?" usually means you can pick only one.

## Precedence and brackets

`not` is applied first, then `and`, then `or`, just as `*` comes before `+` in arithmetic. When a condition mixes `and` and `or`, add brackets so nobody has to remember the rule:

```python run
is_member = False
basket = 80
coupon = True
# free shipping for members, or for baskets over 50 when you have a coupon
free = is_member or (basket > 50 and coupon)
print(free)
```

## Stopping early

Python evaluates `and` and `or` from left to right and stops as soon as the answer is known. If the left side of an `and` is `False`, the right side is never looked at. This is called **short-circuit evaluation**, and it lets you guard a risky check:

```python run
count = 0
total = 0
if count > 0 and total / count > 10:
    print("High average")
else:
    print("No data, or a low average")
```

Without the short-circuit, `total / count` would divide by zero. Because `count > 0` is `False`, Python never reaches the division.

```exercise
title: Leap years
prompt: |
  A year is a leap year if it is divisible by 4, **except** years divisible by 100, which are leap years only if they are also divisible by 400. So 2024 is a leap year, 1900 is not, and 2000 is.

  Read a year and create a variable `is_leap` with **one** boolean expression, then print `Leap year` or `Not a leap year`.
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
  - "\"Divisible by 4\" is `year % 4 == 0`."
  - "The exception in brackets: not divisible by 100, or divisible by 400."
  - "`year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`"
```

```exercise
title: Opening hours
prompt: |
  Café Kiln is open from 8 to 20 (8 included, 20 not) on weekdays, and from 9 to 15 at weekends. Given `day` (such as `"Sat"`) and `hour` (0–23), set `is_open` and print `Open` or `Closed`.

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
  - "First store whether it is the weekend: `weekend = day == \"Sat\" or day == \"Sun\"`."
  - "Then two bracketed cases joined by `or`: one for the weekend, one for weekdays."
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
- q: "In `x != 0 and 10 / x > 1`, what happens when `x` is 0?"
  options:
    - "A ZeroDivisionError"
    - "The result is False, and the division never runs"
    - "The result is True"
  answer: 1
  explain: "and stops at the first False, so the division is skipped. That is short-circuit evaluation."
```

## Key ideas

- `and`: both must be true. `or`: at least one. `not`: flips the value.
- Precedence is `not`, then `and`, then `or`; use brackets to make mixed conditions clear.
- Python stops evaluating as soon as the answer is known, which can guard risky checks.
