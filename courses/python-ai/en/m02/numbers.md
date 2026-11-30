---
title: Whole numbers and decimals
status: published
description: Understand Python's int and float types, why 0.1 + 0.2 is not exactly 0.3, and how to round and convert numbers.
objectives:
  - "Tell integers and floats apart, and know which operations produce each"
  - "Round numbers for display with round()"
  - "Understand why decimal arithmetic is sometimes slightly inexact"
---
Python has two everyday kinds of number. **Integers** (`int`) are whole numbers of any size. **Floats** (`float`) have a decimal point. Most of the time you will not notice the difference, but sometimes it matters a lot.

## int and float

```python run
print(type(42))
print(type(4.2))
print(7 + 3, 7 + 3.0)   # an int and a float give a float
print(10 / 2, 10 // 2)  # / always gives a float, // keeps ints whole
print(2 ** 100)         # integers can be as big as you like
```

`type()` tells you what kind of value something is. Mixing an `int` and a `float` gives a `float`.

## Big numbers, readable

Underscores inside a number are ignored by Python, and make big numbers easier to read. Scientific notation works too:

```python run
population = 10_400_000
light_speed = 3e8        # 3 × 10**8 metres per second
print(population, light_speed)
```

## Floats are approximations

Computers store floats in binary, and most decimal fractions, such as 0.1, cannot be written exactly in binary, just as 1/3 cannot be written exactly in decimal. Usually the error is invisible; occasionally it shows:

```python run
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(round(0.1 + 0.2, 2))
```

This is not a Python bug; every mainstream language behaves the same way. Two practical rules:

- **Round when you display** a float: `round(value, 2)`.
- **Count money in cents** (integers) when exactness matters, then divide by 100 only to display it.

## Rounding and converting

```python run
price = 7.4567
print(round(price, 2))   # two decimal places
print(round(price))      # nearest whole number, as an int
print(int(price))        # int() chops off the decimals, it does not round
print(float(3))          # 3.0
print(abs(-12))          # distance from zero: 12
```

A surprise worth knowing: `round(2.5)` is `2` and `round(3.5)` is `4`. Python rounds exact halves to the nearest *even* number, which avoids a bias when you round many values.

```exercise
title: Average speed
prompt: |
  A cyclist rode `distance_km = 42.2` kilometres in `time_h = 1.75` hours.
  Store the average speed in a variable `speed` (distance divided by time), then print it **rounded to 1 decimal place**. The output should be `24.1`.
starter: |
  distance_km = 42.2
  time_h = 1.75
solution: |
  distance_km = 42.2
  time_h = 1.75
  speed = distance_km / time_h
  print(round(speed, 1))
tests: |
  check(defined("speed"), "Store the result in a variable called speed.")
  check(abs(speed - 42.2 / 1.75) < 1e-9, "speed should be distance_km divided by time_h (keep the full value in the variable).")
  check(output.strip() == "24.1", "Print the speed rounded to one decimal place: 24.1")
hints:
  - "Keep the unrounded value in `speed`, and round only inside `print`."
  - "`round(speed, 1)`"
```

```exercise
title: Exact money with cents
prompt: |
  Three items cost 0.10, 0.20 and 0.30 euros. Adding the floats gives a slightly wrong answer, so work in **cents**:
  store the prices as whole numbers of cents in `a`, `b` and `c`, add them into `total_cents`, and print the total in euros (divide by 100). The output should be `0.6`.
starter: |
  print(0.10 + 0.20 + 0.30)
solution: |
  a = 10
  b = 20
  c = 30
  total_cents = a + b + c
  print(total_cents / 100)
tests: |
  check(defined("total_cents") and total_cents == 60 and isinstance(total_cents, int), "total_cents should be the integer 60.")
  check(output.strip() == "0.6", "Print the total in euros: 0.6")
hints:
  - "0.10 euros is 10 cents."
  - "Divide by 100 only when you print."
```

```quiz
- q: "What is the type of `8 / 4`?"
  options:
    - "`int`"
    - "`float`"
    - "It depends on the numbers"
  answer: 1
  explain: "The / operator always gives a float, here 2.0."
- q: "What does `int(9.99)` give?"
  options:
    - "`10`"
    - "`9`"
    - "`9.99`"
  answer: 1
  explain: "int() drops the fractional part; it does not round. Use round() to round."
- q: "Why might `0.1 + 0.2 == 0.3` be False?"
  options:
    - "Because of a bug in Python"
    - "Because 0.1 and 0.2 cannot be stored exactly in binary"
    - "Because == does not work with floats"
  answer: 1
  explain: "Most decimal fractions are approximations in binary. Round for display, and use integers (such as cents) when you need exact results."
```

## Key ideas

- `int` for whole numbers, `float` for decimals; mixing them gives a float.
- Floats are approximate: round when displaying, use whole cents for money.
- `round(x, n)` rounds; `int(x)` truncates; `abs(x)` gives the size without the sign.
