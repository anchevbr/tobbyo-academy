---
title: Whole numbers and decimals
status: published
description: Tell int and float apart with type(), round numbers for display, convert between them, understand why 0.1 + 0.2 is not exactly 0.3, and count money in cents.
objectives:
  - "Tell integers and floats apart, and find a value's type with type()"
  - "Know which operations give an int and which give a float"
  - "Round with round(), cut off decimals with int(), and use abs(), min() and max()"
  - "Understand why decimal sums are sometimes very slightly wrong, and what to do about it"
---
In Module 1 you met two kinds of numbers: **whole numbers** like `7` and **decimal numbers** like `4.5`. Most of the time you do not have to think about the difference. But sometimes it really matters: when you count people, share money, or check whether two numbers are equal. This lesson looks at both kinds more closely.

## Two kinds of numbers

Think about the things you count and the things you measure.

- You **count** whole things: 3 children, 12 eggs, 0 messages, 52 weeks. You never have 2.7 children. These are **whole numbers**, called **integers** in maths and `int` in Python.
- You **measure** amounts that can be in between: 1.75 metres tall, 36.6 degrees, 4.5 litres, €3.99. These are **decimal numbers**, called **floats** in Python (short for "floating-point numbers").

Python stores the two kinds differently, and some operations give one kind or the other.

## type(): what kind of value is this?

The function `type()` tells you what kind of value you have. Programmers say "what **type** it is":

```python run
print(type(42))
print(type(4.2))
print(type("42"))
```

The output looks a bit technical: `<class 'int'>`, `<class 'float'>`, `<class 'str'>`. The important part is the word in the quotes:

- `int`: a whole number,
- `float`: a decimal number,
- `str`: a string (text).

If you only want that word, add `.__name__` after `type(...)`. (The two underscores on each side are part of the name. You will learn what the dot means in a later lesson.)

```python run
price = 3.99
print(type(price).__name__)
```

Notice that `42` and `"42"` have different types. The first is a number you can calculate with. The second is a string, a picture of the digits 4 and 2.

## Which operations give which type?

Here are the rules. Run the examples and check them:

```python run
print(7 + 3)        # int + int gives an int: 10
print(7 + 3.0)      # as soon as a float is involved, the answer is a float: 10.0
print(7 * 2)        # int: 14
print(10 / 2)       # / always gives a float: 5.0
print(10 // 3)      # // with ints gives an int: 3
print(10 % 3)       # % with ints gives an int: 1
print(2 ** 10)      # int: 1024
```

1. Adding, subtracting, multiplying, `//`, `%` and `**` with two whole numbers give a **whole number**.
2. Division with `/` **always** gives a **float**, even if the answer is whole: `10 / 2` is `5.0`.
3. If **any** of the numbers is a float, the answer is a float.

Whole numbers in Python can be as big as you like. Try `print(2 ** 200)`: Python shows every digit of a number with 61 digits!

## Rounding: round()

Floats often have many digits after the decimal point. For example, three friends share a bill of €10:

```python run
share = 10 / 3
print(share)
```

Python shows `3.3333333333333335`. Nobody pays €3.3333333333333335. To show a tidy number, use **round()**. It takes the number and how many digits you want after the decimal point:

```python run
share = 10 / 3
print(round(share, 2))    # two digits after the point: 3.33
print(round(share, 1))    # one digit: 3.3
print(round(share))       # no digits: the nearest whole number, 3
```

When you leave out the second number, `round()` gives the nearest **whole number** as an `int`.

A detail that surprises people: when a number is **exactly** halfway, Python rounds to the nearest **even** number:

```python run
print(round(2.5))   # 2, not 3
print(round(3.5))   # 4
print(round(4.5))   # 4
```

This is called "rounding half to even", or "banker's rounding". When you round thousands of numbers, always rounding halves up would push the total up a little. Rounding to even goes up half the time and down half the time, so the total stays fair. You will rarely notice it, but now you will not be surprised when you do.

## Cutting off decimals: int()

`int()` turns a value into a whole number. With a float, it **cuts off** everything after the decimal point. It does not round!

```python run
print(int(7.9))     # 7, not 8
print(int(7.1))     # 7
print(round(7.9))   # 8
```

Think of `int()` as cutting the end off a long sandwich: whatever was after the decimal point is thrown away, however big it was.

The opposite is `float()`, which turns a whole number into a decimal:

```python run
print(float(3))     # 3.0
```

## Three more handy functions: abs(), min() and max()

**abs()** gives the **absolute value**: the size of a number without its minus sign. It is the distance from zero. It is useful for differences, when you do not care which one is bigger:

```python run
morning = 4
afternoon = 11
print(abs(morning - afternoon))   # the temperature changed by 7 degrees
print(abs(-12))                    # 12
print(abs(12))                     # 12
```

**min()** gives the smallest of several numbers, and **max()** gives the biggest:

```python run
print(min(8, 3, 11))    # 3
print(max(8, 3, 11))    # 11
```

For example, the fastest lap of a race is the `min` of the lap times, and the highest score is the `max` of the scores.

## Floats are not perfectly exact

You saw this strange result in Module 1:

```python run
print(0.1 + 0.2)
```

The answer is `0.30000000000000004`, not `0.3`. Why?

Computers store numbers in **binary**, with only the digits 0 and 1. Some fractions cannot be written exactly in binary, just as one third cannot be written exactly in our decimal system: 0.333333... goes on forever, and if you stop somewhere you get a number that is very, very slightly too small. The number 0.1 has the same problem in binary. Python stores the closest number it can, which is extremely close to 0.1, but not exactly 0.1.

Usually the tiny difference stays hidden. But it shows up when you check whether two floats are **exactly** equal. To ask Python "are these two values equal?", you write two equals signs, `==`. Python answers `True` or `False`:

```python run
print(2 + 2 == 4)
print(0.1 + 0.2 == 0.3)
```

`2 + 2 == 4` is `True`. But `0.1 + 0.2 == 0.3` is `False`, because the two numbers differ in the seventeenth digit! You will learn all about `==`, `True` and `False` in the next module. For now, remember: **do not trust `==` with floats.**

This is not a bug in Python. Almost every programming language and every calculator chip works this way. There are two simple habits that solve the problem in everyday programs:

1. **Round when you show** a float: `round(value, 2)`.
2. **Count money in cents**, as whole numbers. Whole numbers are always exact.

## Money in cents

Here is the problem with money as floats. Three items cost €0.10, €0.20 and €0.30:

```python run
print(0.10 + 0.20 + 0.30)
```

The answer is `0.6000000000000001`. Banks and shops cannot have mistakes like this, even tiny ones, because after millions of payments they would add up.

The solution is to count in **cents**: €0.10 is 10 cents, €0.20 is 20 cents. Cents are whole numbers, and whole numbers are always exact:

```python run
total_cents = 10 + 20 + 30
print(total_cents)          # exactly 60
print(total_cents / 100)    # 0.6 euros, only when we show it
```

Do all the adding and subtracting in cents, and divide by 100 only at the very end, to show the result in euros.

## Writing very big and very small numbers

You already know that underscores make big numbers readable: `1_000_000`. Scientists also write very big and very small numbers with powers of ten. The speed of light is about 300,000,000 metres per second, or 3 × 10⁸. Python writes this as `3e8`, where `e8` means "times 10 to the power of 8":

```python run
light_speed = 3e8
print(light_speed)          # 300000000.0
print(type(light_speed).__name__)
very_small = 2.5e-3          # 2.5 × 10 to the power of -3 = 0.0025
print(very_small)
```

Numbers written with `e` are always floats.

## Common mistakes

**Expecting `int()` to round.** `int(9.99)` is `9`. Use `round(9.99)` to get `10`.

**Comparing floats with `==`.** `0.1 + 0.2 == 0.3` is `False`. Round both sides first, or work in whole numbers.

**Forgetting that `/` gives a float.** `people = 12 / 2` is `6.0`, not `6`. If you need a whole number of people, use `12 // 2`.

**Rounding too early.** If you round in the middle of a calculation, small errors grow. Keep the full value in your variables, and round only when you show the answer.

## Your turn

```exercise
title: Average speed
prompt: |
  A cyclist rode `distance_km = 42.2` kilometres in `time_h = 1.75` hours.

  Store the average speed in a variable `speed` (the distance divided by the time). Then print it **rounded to 1 decimal place**. The output should be `24.1`.

  Keep the full, unrounded value in `speed`, and round only inside `print`.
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
  check(abs(speed - 42.2 / 1.75) < 1e-9, "speed should be distance_km divided by time_h, not rounded. Round only when you print it.")
  check(output.strip() == "24.1", "Print the speed rounded to one decimal place: 24.1")
hints:
  - "Speed is distance divided by time: distance_km / time_h"
  - "round(speed, 1) rounds to one digit after the decimal point."
  - "print(round(speed, 1))"
```

```exercise
title: Exact money with cents
prompt: |
  Three items cost €0.10, €0.20 and €0.30. Adding them as floats gives a slightly wrong answer, so work in **cents** instead:

  1. Store the three prices as whole numbers of cents in `a`, `b` and `c`.
  2. Add them into `total_cents`.
  3. Print the total in euros by dividing by 100. The output should be `0.6`.
starter: |
  print(0.10 + 0.20 + 0.30)
solution: |
  a = 10
  b = 20
  c = 30
  total_cents = a + b + c
  print(total_cents / 100)
tests: |
  check(defined("a") and defined("b") and defined("c") and (a, b, c) == (10, 20, 30), "Store the prices in cents: a = 10, b = 20, c = 30.")
  check(defined("total_cents") and total_cents == 60 and isinstance(total_cents, int), "total_cents should be the whole number 60.")
  check(output.strip() == "0.6", "Print the total in euros: 0.6")
hints:
  - "€0.10 is 10 cents, €0.20 is 20 cents and €0.30 is 30 cents."
  - "total_cents = a + b + c"
  - "Divide by 100 only when you print: print(total_cents / 100)"
```

````exercise
title: The temperature swing
prompt: |
  In Cairo it was `12` degrees at night and `29` degrees in the afternoon. In Toronto it was `-6` in the morning and `4` at noon.

  Store the four temperatures in variables `cairo_night`, `cairo_day`, `toronto_morning` and `toronto_noon`. Then use `abs()` to print how much the temperature changed in each city:

  ```text
  Cairo: 17
  Toronto: 10
  ```
starter: |
  cairo_night = 12
  cairo_day = 29
solution: |
  cairo_night = 12
  cairo_day = 29
  toronto_morning = -6
  toronto_noon = 4
  print("Cairo:", abs(cairo_day - cairo_night))
  print("Toronto:", abs(toronto_noon - toronto_morning))
tests: |
  check(defined("toronto_morning") and toronto_morning == -6 and defined("toronto_noon") and toronto_noon == 4, "Create toronto_morning = -6 and toronto_noon = 4.")
  check(output_lines == ["Cairo: 17", "Toronto: 10"], "Print the two lines shown.")
  check(source.count("abs(") >= 2, "Use abs() for both differences.")
hints:
  - "The change is the difference between the two temperatures, without a minus sign: abs(one - other)."
  - "For Toronto: 4 - (-6) is 10. abs() makes sure it is positive whichever way round you subtract."
  - "print(\"Toronto:\", abs(toronto_noon - toronto_morning))"
````

````exercise
title: Race results
prompt: |
  Omar ran four laps of a track. His lap times, in seconds, are `71.4`, `68.9`, `70.2` and `69.5`.

  Print his fastest lap, his slowest lap, and his average lap time rounded to 2 decimal places:

  ```text
  Fastest: 68.9
  Slowest: 71.4
  Average: 70.0
  ```

  Use `min()`, `max()` and `round()`.
starter: |
  print("Fastest:", 68.9)
solution: |
  print("Fastest:", min(71.4, 68.9, 70.2, 69.5))
  print("Slowest:", max(71.4, 68.9, 70.2, 69.5))
  print("Average:", round((71.4 + 68.9 + 70.2 + 69.5) / 4, 2))
tests: |
  check(output_lines == ["Fastest: 68.9", "Slowest: 71.4", "Average: 70.0"], "Print the three lines shown.")
  check("min(" in source and "max(" in source and "round(" in source, "Use min(), max() and round().")
hints:
  - "min(71.4, 68.9, 70.2, 69.5) gives the smallest time."
  - "The average is the four times added together, divided by 4. Remember the brackets!"
  - "print(\"Average:\", round((71.4 + 68.9 + 70.2 + 69.5) / 4, 2))"
````

```quiz
- q: "What is the type of `8 / 4`?"
  options:
    - "`int`"
    - "`float`"
    - "It depends on the numbers"
  answer: 1
  explain: "The / operator always gives a float. 8 / 4 is 2.0."
- q: "What does `int(9.99)` give?"
  options:
    - "`10`"
    - "`9`"
    - "`9.99`"
  answer: 1
  explain: "int() cuts off the decimals; it does not round. Use round() to round."
- q: "What does `print(type(6 / 3).__name__)` show?"
  options:
    - "`int`"
    - "`float`"
    - "`2`"
  answer: 1
  explain: "6 / 3 is 2.0, a float, because / always gives a float. type(...).__name__ shows just the name of the type."
- q: "What does `print(0.1 + 0.2 == 0.3)` show?"
  options:
    - "`True`"
    - "`False`"
    - "An error"
  answer: 1
  explain: "0.1 and 0.2 cannot be stored exactly in binary, so their sum is 0.30000000000000004, which is not exactly 0.3."
- q: "What does `round(3.14159, 2)` give?"
  options:
    - "`3.14`"
    - "`3.1`"
    - "`3`"
  answer: 0
  explain: "The second number says how many digits to keep after the decimal point: two digits gives 3.14."
- q: "Why do shops and banks often count money in cents?"
  options:
    - "Because euros are too big for Python"
    - "Because whole numbers are always exact, while decimal sums can be very slightly off"
    - "Because round() does not work with money"
  answer: 1
  explain: "Whole numbers never have the tiny binary errors that floats can have. Divide by 100 only to show the result."
```

## Key ideas

- **int**: whole numbers, for counting. **float**: decimal numbers, for measuring. `type(x)` tells you which.
- `/` always gives a float. Any sum with a float in it gives a float.
- `round(x, 2)` rounds to two decimal places; `round(x)` rounds to a whole number (halves go to the even number).
- `int(x)` cuts off decimals without rounding; `float(x)` makes a decimal.
- `abs()` gives the size without the sign; `min()` and `max()` give the smallest and the biggest.
- Floats are very slightly inexact. Do not compare them with `==`. Round when you show them, and count money in cents.

## New words

- **Type**: the kind of a value, such as `int`, `float` or `str`.
- **Integer** (`int`): a whole number.
- **Float** (`float`): a decimal number.
- **Rounding**: replacing a number with a nearby one that has fewer digits, like 3.33 for 3.3333.
- **Absolute value**: the size of a number without its sign; `abs(-12)` is 12.
- **Scientific notation**: writing a number as a value times a power of ten, like `3e8` for 300,000,000.
