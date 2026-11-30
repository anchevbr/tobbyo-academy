---
title: Tuples and unpacking
status: published
description: Group a few values that belong together in a tuple, take them apart with unpacking, swap two variables in one line, and work out the distance between two points with Pythagoras.
objectives:
  - "Create a tuple and read its items, and explain why a tuple cannot be changed"
  - "Unpack a tuple into separate variables, including in a for loop"
  - "Swap two variables in one line"
  - "Use divmod to get a quotient and a remainder together"
  - "Calculate the distance between two points with Pythagoras' rule"
---
Some values only make sense **together**. A date is a day, a month and a year: 25, 12, 2026. A place on a map is two numbers: how far east and how far north. A playing card is a rank and a suit: queen of hearts. A colour on a screen is three numbers: how much red, green and blue.

These groups are small, they always have the same shape, and they should not change by accident: the 25th of December stays the 25th of December. For groups like these, Python has the **tuple**.

## Making a tuple

A tuple is written with **round brackets** and commas:

```python run
birthday = (25, 12, 2026)
point = (3, 4)
card = ("queen", "hearts")
print(birthday)
print(point[0])
print(card[1])
print(len(birthday))
```

Reading a tuple works exactly like a list: indexes from 0, negative indexes, slices, `len()`, `in` and `for` loops.

Think of a tuple as a **sealed envelope** with a few things inside. You can look at what is inside, but you cannot swap anything for something else. Any change means making a new envelope.

## Tuples cannot change

The big difference from lists: a tuple is **immutable**, like a string. Once it is made, its items cannot be replaced, and you cannot add or remove items:

```python run error
point = (1, 2, 3)
point[0] = 5
```

`TypeError: 'tuple' object does not support item assignment`. There is also no `append` or `remove` for tuples.

Why would you want something that cannot change? Because it is **safe**. If a value describes a fixed fact, like a date or the corners of a map, nobody can change it by mistake somewhere else in a long program. And because tuples never change, Python can use them in places where changeable values are not allowed, as you will see with dictionaries in the next lesson.

So the choice between a list and a tuple is about **meaning**:

- a **list** is a row of similar things that may grow and shrink: the songs in a playlist, the scores of a class;
- a **tuple** is a small group of values with fixed roles: the parts of a date, the x and y of a point.

### One item: do not forget the comma

What makes a tuple is really the **comma**, not the brackets. That matters for a tuple with only one item:

```python run
not_a_tuple = (5)
a_tuple = (5,)
print(type(not_a_tuple).__name__)
print(type(a_tuple).__name__)
```

`(5)` is just the number 5 in brackets, as in maths. `(5,)`, with a comma, is a tuple with one item. You will rarely need it, but now you will recognise it.

## Unpacking: taking a tuple apart

You can take the items out of a tuple and put each one into its own variable, in **one line**:

```python run
birthday = (25, 12, 2026)
day, month, year = birthday
print(day)
print(month)
print(year)
```

This is called **unpacking**. The first variable gets the first item, the second gets the second, and so on. It is like opening the envelope and putting each thing in its own drawer.

The number of variables must match the number of items exactly:

```python run error
day, month = (25, 12, 2026)
```

`ValueError: too many values to unpack`. There are three items but only two variables to put them in.

Unpacking works with lists too, and you have already used it without knowing its name: `name, score = pair` in the report card exercise.

### Packing without brackets

When you write values with commas, Python makes a tuple even without brackets. This is called **packing**:

```python run
size = 1920, 1080
print(size)
print(type(size).__name__)
```

## Swapping two variables

Packing and unpacking together give you a beautiful trick. In Module 2, you swapped two drinks with a third, temporary variable. With tuples, it is one line:

```python run
x = 1
y = 2
x, y = y, x
print(x, y)
```

How does it work? Python always works out the **right side first**. `y, x` packs the current values into a tuple: `(2, 1)`. **Then** it unpacks that tuple into `x` and `y`. Because the tuple was made before anything changed, nothing is lost.

## Unpacking in a for loop

When a list holds tuples, a `for` loop can unpack each one as it goes. Here is a list of (name, score) pairs:

```python run
results = [("Mia", 72), ("Leo", 45), ("Priya", 90)]
for name, score in results:
    print(f"{name} scored {score}")
```

Each round, one tuple comes out of the list and is unpacked into `name` and `score`. This is exactly what happened with `enumerate` and `zip` in the last lesson: both give you **tuples**, and `for i, x in ...` unpacks them.

```python run
for pair in zip(["a", "b"], [1, 2]):
    print(pair)
```

## Two answers at once: divmod

Remember sharing sweets in Module 1? 17 sweets shared between 5 friends: each gets `17 // 5` = 3, and `17 % 5` = 2 are left over. The function **`divmod()`** gives you both answers at once, as a tuple:

```python run
print(divmod(17, 5))
each, left = divmod(17, 5)
print(f"Each friend gets {each}, and {left} are left over.")
```

It is perfect for turning seconds into minutes and seconds. 232 seconds is how many minutes?

```python run
minutes, seconds = divmod(232, 60)
print(f"{minutes}:{seconds:02}")
```

232 ÷ 60 is 3, remainder 52: 3 minutes and 52 seconds. The format `{seconds:02}` means "at least 2 characters wide, filled with zeros in front", so 5 seconds shows as `05`, like on a clock.

## The distance between two points

A tuple is the natural way to store a point on a map or a grid: `(x, y)`, where x is how far to the right and y is how far up. How far apart are two points, in a straight line? Let us work it out three ways.

**In words.** You are at a street corner. Your friend's house is 3 blocks east and 4 blocks north. Walking along the streets, that is 3 + 4 = 7 blocks. But a bird flying straight there goes **diagonally**, which is shorter. How much shorter?

**In numbers.** The streets east and north make a right angle, so the bird's path is the long side of a right-angled triangle. More than 2,500 years ago, the Greek mathematician Pythagoras (or his students) found the rule for this: square the two short sides, add them, and take the square root.

- 3² = 9, and 4² = 16.
- 9 + 16 = 25.
- The square root of 25 is **5**, because 5 × 5 = 25.

So the bird flies 5 blocks, instead of walking 7.

**In Python.** For two points `(x1, y1)` and `(x2, y2)`, the two short sides are `x2 - x1` across and `y2 - y1` up. Squaring is `** 2`, and the square root is `** 0.5` (a power of one half):

```python run
home = (0, 0)
friend = (3, 4)
x1, y1 = home
x2, y2 = friend

distance = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
print(distance)
```

The answer is 5.0. This distance has a name: the **Euclidean distance**. Remember it: in Part 3 of this course, machine learning programs use exactly this calculation to decide how similar two things are.

## Common mistakes

**Trying to change a tuple.** `point[0] = 5` is a `TypeError`. Make a new tuple instead: `point = (5, point[1])`.

**The wrong number of variables when unpacking.** `a, b = (1, 2, 3)` is a `ValueError`. Count the items.

**A one-item tuple without a comma.** `(5)` is just 5. Write `(5,)`.

**Using a tuple for a list's job.** If the collection needs to grow, shrink or change, use a list.

## Your turn

```exercise
title: Date parts
prompt: |
  The starter has a date as a tuple of (day, month, year). Unpack it into three variables called `day`, `month` and `year`, then print the date in two styles:

  `25/12/2026` and `2026-12-25`

  In the second style, the month and day always have two digits: use `:02`.
starter: |
  date = (25, 12, 2026)
solution: |
  date = (25, 12, 2026)
  day, month, year = date
  print(f"{day}/{month}/{year}")
  print(f"{year}-{month:02}-{day:02}")
tests: |
  import io, contextlib
  check(output_lines == ["25/12/2026", "2026-12-25"], "The output should be: 25/12/2026 and 2026-12-25")
  check(defined("day") and defined("month") and defined("year"), "Unpack the date into day, month and year.")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      exec(source.replace("date = (25, 12, 2026)", "date = (5, 3, 2027)"), {})
  got = [l.strip() for l in buf.getvalue().strip().splitlines()]
  check(got == ["5/3/2027", "2027-03-05"], "For the date (5, 3, 2027) the output should be 5/3/2027 and 2027-03-05. Your program printed:\n" + "\n".join(got))
hints:
  - "day, month, year = date"
  - "In the second line, {month:02} and {day:02} add a zero in front of one-digit numbers."
```

```exercise
title: Distance between two points
prompt: |
  Points are stored as `(x, y)` tuples. Unpack both points and calculate the straight-line distance between them with Pythagoras' rule:

  distance = √((x₂ − x₁)² + (y₂ − y₁)²)

  A power of 0.5 is the square root. Store it in `distance` and print it rounded to 2 decimals. For the starter's points the output is `5.0`.
starter: |
  a = (1, 2)
  b = (4, 6)
solution: |
  a = (1, 2)
  b = (4, 6)
  x1, y1 = a
  x2, y2 = b
  distance = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
  print(round(distance, 2))
tests: |
  import io, contextlib
  check(defined("distance") and abs(distance - 5.0) < 1e-9, "distance should be 5.0 for (1, 2) and (4, 6).")
  check(output.strip() == "5.0", "Print the distance rounded to 2 decimals.")
  check("x1, y1 = a" in source or "x1,y1=a" in source.replace(" ", ""), "Unpack each point, for example x1, y1 = a.")
  ns = {}
  with contextlib.redirect_stdout(io.StringIO()):
      exec(source.replace("b = (4, 6)", "b = (0, 0)"), ns)
  check(abs(ns.get("distance", 0) - 5 ** 0.5) < 1e-9, "For (1, 2) and (0, 0), the distance should be about 2.24. A difference can be negative, but its square is always positive.")
hints:
  - "x1, y1 = a unpacks the first point, and x2, y2 = b the second."
  - "** 2 squares a number, and ** 0.5 takes the square root."
```

````exercise
title: Race results
prompt: |
  Two lists hold runners and their times in seconds, in the same order. Use `zip` to go through them together, and print each runner with the time in minutes and seconds (use `divmod`), like this:

  ```text
  Nina 3:52
  Max 4:05
  Ken 3:47
  ```

  The seconds always have two digits: use the format `{s:02}`.
starter: |
  runners = ["Nina", "Max", "Ken"]
  times = [232, 245, 227]
solution: |
  runners = ["Nina", "Max", "Ken"]
  times = [232, 245, 227]
  for name, t in zip(runners, times):
      m, s = divmod(t, 60)
      print(f"{name} {m}:{s:02}")
tests: |
  check(output_lines == ["Nina 3:52", "Max 4:05", "Ken 3:47"], "The output should be: Nina 3:52 / Max 4:05 / Ken 3:47")
  check("zip(" in source and "divmod(" in source, "Use zip() and divmod().")
hints:
  - "for name, t in zip(runners, times):"
  - "m, s = divmod(t, 60) then f\"{name} {m}:{s:02}\"."
````

```exercise
title: Smaller first
prompt: |
  Ask for two whole numbers, `First: ` and `Second: `. If the first is bigger than the second, **swap them in one line** with tuple unpacking. Then print them, smaller first, like `3 8`.
stdin: ["8", "3"]
starter: |
  a = int(input("First: "))
  b = int(input("Second: "))
solution: |
  a = int(input("First: "))
  b = int(input("Second: "))
  if a > b:
      a, b = b, a
  print(a, b)
tests: |
  def last(x, y):
      return run_again([str(x), str(y)]).strip().splitlines()[-1].strip()
  for x, y in [(8, 3), (3, 8), (5, 5), (-1, -7)]:
      want = "{} {}".format(min(x, y), max(x, y))
      check(last(x, y) == want, "For {} and {} the program should print: {}\nIt printed: {}".format(x, y, want, last(x, y)))
  check("a, b = b, a" in source or "a,b=b,a" in source.replace(" ", ""), "Swap with one line: a, b = b, a")
hints:
  - "if a > b: then swap."
  - "a, b = b, a works because the right side is packed into a tuple first."
```

```quiz
- q: "What does this print? `x, y = 1, 2`, then `x, y = y, x`, then `print(x, y)`"
  options:
    - "`1 2`"
    - "`2 1`"
    - "`2 2`"
    - "An error"
  answer: 1
  explain: "The right side, (2, 1), is made first, then unpacked into x and y. The values are swapped."
- q: "Which error does this raise? `point = (1, 2, 3)` then `point[0] = 5`"
  options:
    - "IndexError"
    - "TypeError"
    - "ValueError"
  answer: 1
  explain: "Tuples are immutable, so assigning to an item is a TypeError."
- q: "What does `divmod(23, 5)` give?"
  options:
    - "`(4, 3)`"
    - "`(4.6, 0)`"
    - "`(3, 4)`"
  answer: 0
  explain: "23 = 5 × 4 + 3: the quotient is 4 and the remainder is 3."
- q: "Which of these is a tuple with one item?"
  options:
    - "`(5)`"
    - "`(5,)`"
    - "`[5]`"
  answer: 1
  explain: "The comma makes the tuple. (5) is just the number 5, and [5] is a list."
- q: "A point is 6 blocks east and 8 blocks north of you. How far is it in a straight line?"
  options:
    - "14"
    - "10"
    - "48"
  answer: 1
  explain: "6² + 8² = 36 + 64 = 100, and the square root of 100 is 10."
```

## Key ideas

- A **tuple** groups a few values with fixed roles: `(25, 12, 2026)`, `(x, y)`.
- Tuples are read like lists, but they are **immutable**: no changing, adding or removing items.
- Use a list for a collection that changes; use a tuple for a small, fixed group.
- **Unpacking** puts each item in its own variable: `day, month, year = date`. The counts must match.
- `x, y = y, x` swaps two variables, because the right side is packed first.
- `enumerate`, `zip` and `divmod` give tuples, which you can unpack.
- The distance between two points is `((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5`.

## New words

- **Tuple**: an immutable, ordered group of values, written in round brackets.
- **Unpacking**: putting the items of a tuple (or list) into separate variables in one line.
- **Packing**: Python making a tuple from values separated by commas.
- **divmod**: a function that gives the quotient and the remainder of a division as a tuple.
- **Square root**: the number that, multiplied by itself, gives the original number; the square root of 25 is 5.
- **Pythagoras' rule**: in a right-angled triangle, the square of the long side equals the sum of the squares of the two short sides.
