---
title: NumPy arrays
status: published
packages: [numpy]
description: Meet NumPy, the library underneath almost all data science in Python. Create arrays, understand shape, dimensions and dtype, build arrays with arange, linspace, zeros and reshape, and see why arrays are so fast.
objectives:
  - "Explain what a NumPy array is, and how it differs from a list"
  - "Create one- and two-dimensional arrays, and read their shape, ndim, size and dtype"
  - "Build arrays with zeros, ones, arange, linspace and reshape"
  - "Explain why array maths is so much faster than a Python loop"
---
Welcome to **Part 3: Data and AI**! Everything you learned in Parts 1 and 2 is about to become very useful. In this part you will analyse data, teach computers to make predictions, and build a small neural network yourself.

Almost all of that work uses one library: **NumPy** (said "num-pie", short for **Num**erical **Py**thon). Data science tools, machine learning libraries and AI frameworks are all built on top of it. Its big idea is simple: store lots of numbers in a compact **array**, and do maths on the **whole array at once**.

The first time a lesson in this part runs Python, your browser downloads NumPy. It is a few megabytes, so the first start takes a little longer; after that it is ready straight away.

## Why lists are not enough

Lists are wonderful, but they were not designed for maths. Watch what happens when you try to double every number in a list:

```python run
prices = [2.20, 1.80, 3.50]
print(prices * 2)
```

`* 2` on a list **repeats** the list! To double each price, you need a loop or a comprehension: `[p * 2 for p in prices]`. That is fine for three prices. But data science works with thousands or millions of numbers, and writing loops for every calculation would be slow to write and slow to run.

## Your first array

```python run
import numpy as np

prices = np.array([2.20, 1.80, 3.50])
print(prices)
print(prices * 2)
print(prices + 1)
```

`import numpy as np` is a tradition followed by almost every Python programmer in the world: NumPy is always called `np`. `np.array(...)` turns a list into an array.

Now `* 2` doubles **every** number, and `+ 1` adds 1 to every number, with no loop at all. Doing maths on a whole array at once is called **vectorised** maths, and it is the heart of this module.

Think of an **egg box**. Every cup holds exactly one egg, all the eggs are the same kind, and the cups sit neatly side by side in rows. A list is more like a shopping bag: it can hold anything, of any type, in any order. An array is the egg box: every item is the **same type** of number, packed tightly side by side. That tidiness is what lets NumPy be so fast.

## What is inside an array?

Every array can tell you four things about itself:

```python run
import numpy as np

temps = np.array([18.5, 21.0, 19.2, 23.8, 22.1])
print(temps.shape)    # the size along each direction
print(temps.ndim)     # how many directions (dimensions)
print(temps.size)     # how many numbers in total
print(temps.dtype)    # the type of every number
```

- `shape` is `(5,)`: one direction, with 5 numbers. (The comma is there because a shape is always a tuple, even with one number in it.)
- `ndim` is `1`: a simple row of numbers is **one-dimensional**.
- `size` is `5`: five numbers in total.
- `dtype` (data type) is `float64`: every number is a float. The 64 means each one uses 64 bits (8 bytes) of memory.

### One type for everyone

Because every number in an array has the same type, NumPy chooses one type that fits them all:

```python run
import numpy as np

print(np.array([1, 2, 3]).dtype)
print(np.array([1, 2, 3.5]).dtype)
print(np.array([1, 2, 3], dtype=float))
print(np.array([0.7, 1.9, 2.5]).astype(int))
```

Whole numbers give an `int64` array. Add a single float, and **all** of them become floats. You can choose the type yourself with `dtype=`, or convert an array with `.astype(...)`. Careful: `.astype(int)` **cuts off** the decimals, it does not round. 1.9 becomes 1.

## Two dimensions: tables

Lots of data comes as a **table**: rows and columns, like a spreadsheet. A table of numbers is a **two-dimensional** array. You make one from a list of lists, one inner list per row:

```python run
import numpy as np

sales = np.array([
    [12, 7, 3],      # Monday:    hot chocolate, croissant, juice
    [15, 9, 4],      # Tuesday
    [11, 6, 6],      # Wednesday
])
print(sales)
print(sales.shape)
print(sales.ndim, sales.size)
```

The shape `(3, 3)` means **(rows, columns)**: 3 rows and 3 columns. Always rows first.

To get one number, give its row **and** its column, separated by a comma, inside one pair of square brackets. Counting starts at 0, as always:

```python run
import numpy as np

sales = np.array([[12, 7, 3], [15, 9, 4], [11, 6, 6]])
print(sales[1, 0])    # row 1 (Tuesday), column 0 (hot chocolate)
print(sales[1])       # the whole of row 1
print(sales[:, 0])    # every row, column 0: the hot chocolate column
```

The colon `:` on its own means "all of them". So `sales[:, 0]` reads "all rows, column 0": every day's hot chocolate sales. You will use this all the time.

### More dimensions

Arrays can have three, four or more dimensions. A three-dimensional array is like a notebook: it has **pages**, and each page is a table. Its shape is (pages, rows, columns):

```python run
import numpy as np

notebook = np.zeros((2, 3, 4))
print(notebook.shape, notebook.ndim, notebook.size)
```

Two pages, each with 3 rows and 4 columns: 2 × 3 × 4 = 24 numbers. You will meet shapes like these later: a colour photo is (height, width, 3), because each pixel has a red, a green and a blue number, and a set of 60,000 small pictures of 28 × 28 pixels is (60000, 28, 28).

## Making arrays without typing every number

NumPy has functions to build arrays quickly:

```python run
import numpy as np

print(np.zeros(4))                # four zeros
print(np.ones((2, 3)))            # 2 rows, 3 columns of ones
print(np.full((2, 2), 7))         # every number is 7
print(np.arange(0, 10, 2))        # like range: start, stop, step
print(np.arange(0, 1, 0.25))      # unlike range, steps can be floats
print(np.linspace(0, 1, 5))       # 5 evenly spaced numbers, both ends included
```

Notice the difference between the last two:

- `np.arange(start, stop, step)` works like `range`: it stops **before** `stop`, and you choose the **step**.
- `np.linspace(start, stop, count)` includes **both** ends, and you choose **how many** numbers. NumPy works out the step for you: from 0 to 1 in 5 numbers, the step is 0.25.

Notice too that `np.zeros` and `np.ones` take the shape as a **tuple** for more than one dimension: `np.ones((2, 3))`, with two pairs of brackets.

## Changing the shape: reshape

`reshape` arranges the same numbers into a different shape, like re-stacking 12 eggs from one long row into 3 rows of 4:

```python run
import numpy as np

numbers = np.arange(12)
print(numbers)
grid = numbers.reshape(3, 4)
print(grid)
print(grid.reshape(4, 3))
print(grid.T)
```

`reshape(3, 4)` fills the new shape row by row: 0 to 3 in the first row, 4 to 7 in the second, and so on. The total must stay the same: 3 × 4 = 12. `.T` **transposes** the array, turning its rows into columns (you did this with `zip(*rows)` in Module 11).

You can write `-1` for one of the sizes, and NumPy works it out: `np.arange(12).reshape(2, -1)` has shape `(2, 6)`, because 12 ÷ 2 = 6.

If the sizes do not fit, NumPy says so:

```python run error
import numpy as np

np.arange(12).reshape(5, 3)
```

12 numbers cannot fill 5 × 3 = 15 places.

## Why arrays are so fast

A Python list does not really hold numbers. It holds **arrows** pointing to number objects, which can be anywhere in the computer's memory. A loop over a list follows each arrow, checks what kind of object it found, and only then does the maths. That checking happens again for every single number.

An array holds the raw numbers themselves, side by side in one block of memory, all of the same type. NumPy already knows what every number is, so it can run one tight loop, written in the fast language C, over the whole block. Here is the difference on a million numbers:

```python run
import numpy as np
import time

n = 1_000_000
values = list(range(n))
array = np.arange(n)

start = time.perf_counter()
squares = [v * v for v in values]
list_time = time.perf_counter() - start

start = time.perf_counter()
squares_np = array * array
numpy_time = time.perf_counter() - start

print(f"list: {list_time * 1000:.0f} ms, NumPy: {numpy_time * 1000:.1f} ms")
```

Your exact times will differ, but NumPy is usually tens of times faster, and the code is shorter too. This is why data scientists say: **if you are writing a loop over numbers, there is probably a NumPy way to do it without one.**

## Common mistakes

**Forgetting the list inside `np.array`.** `np.array(1, 2, 3)` is an error. Pass one list: `np.array([1, 2, 3])`.

**Forgetting the tuple for a shape.** `np.zeros(2, 3)` is an error. Write `np.zeros((2, 3))`.

**Mixing up rows and columns.** A shape is (rows, columns), and `a[r, c]` is row first, column second.

**Expecting `arange` to include the stop.** `np.arange(0, 10, 2)` stops at 8. Use `linspace` when you need both ends.

**Thinking `astype(int)` rounds.** It cuts off the decimals: 2.9 becomes 2. Round first with `np.round` if you need rounding.

**A shape that does not fit.** `reshape` must keep the same total number of items.

## Your turn

```exercise
title: Build some arrays
prompt: |
  Create these arrays with NumPy functions (not by typing out every value):

  - `evens`: the even numbers from 0 to 20, including 20;
  - `steps`: 11 evenly spaced numbers from 0 to 1, including both ends;
  - `board`: a 4 × 4 array of zeros, with `dtype=int`;
  - `table`: the numbers 1 to 12 arranged in 3 rows of 4.

  Then print the shape of `table`.
starter: |
  import numpy as np
solution: |
  import numpy as np

  evens = np.arange(0, 21, 2)
  steps = np.linspace(0, 1, 11)
  board = np.zeros((4, 4), dtype=int)
  table = np.arange(1, 13).reshape(3, 4)
  print(table.shape)
tests: |
  import numpy as np
  check(defined("evens") and isinstance(evens, np.ndarray) and evens.tolist() == list(range(0, 21, 2)), "evens should be the array [0, 2, ..., 20].")
  check(defined("steps") and isinstance(steps, np.ndarray) and steps.shape == (11,) and np.allclose(steps, [i / 10 for i in range(11)]), "steps should be 11 numbers from 0 to 1: 0.0, 0.1, ..., 1.0.")
  check(defined("board") and isinstance(board, np.ndarray) and board.shape == (4, 4) and board.dtype.kind == "i" and not board.any(), "board should be a 4 × 4 array of whole-number zeros.")
  check(defined("table") and isinstance(table, np.ndarray) and table.shape == (3, 4) and table[0].tolist() == [1, 2, 3, 4] and table[2, 3] == 12, "table should be 1 to 12 in 3 rows of 4.")
  check(output.strip() == "(3, 4)", "Print table.shape.")
hints:
  - "np.arange(0, 21, 2): the stop value is not included, so use 21."
  - "np.linspace(0, 1, 11) includes both ends."
  - "np.zeros((4, 4), dtype=int) and np.arange(1, 13).reshape(3, 4)."
```

```exercise
title: Cinema seats
prompt: |
  A small cinema has 5 rows of 6 seats, numbered 1 to 30, row by row. Build `seats` with `np.arange` and `reshape`, then find:

  - `front_row`: the whole first row;
  - `aisle`: the first seat of every row (the first column);
  - `seat`: the seat number in row 3, column 4, counting from 1 like people do (so row index 2, column index 3);
  - `total`: how many seats there are, using an array attribute.

  Print `aisle`.
starter: |
  import numpy as np
solution: |
  import numpy as np

  seats = np.arange(1, 31).reshape(5, 6)
  front_row = seats[0]
  aisle = seats[:, 0]
  seat = seats[2, 3]
  total = seats.size
  print(aisle)
tests: |
  import numpy as np
  check(defined("seats") and seats.shape == (5, 6) and seats[0, 0] == 1 and seats[4, 5] == 30, "seats should be 1 to 30 in 5 rows of 6.")
  check(defined("front_row") and np.array_equal(front_row, [1, 2, 3, 4, 5, 6]), "front_row should be [1 2 3 4 5 6].")
  check(defined("aisle") and np.array_equal(aisle, [1, 7, 13, 19, 25]), "aisle should be the first column: [1 7 13 19 25].")
  check(defined("seat") and seat == 16, "Row 3, column 4 is seats[2, 3], which is 16.")
  check(defined("total") and total == 30 and ".size" in source, "total should be seats.size, which is 30.")
  check(output.strip() == "[ 1  7 13 19 25]", "Print aisle.")
hints:
  - "seats = np.arange(1, 31).reshape(5, 6)"
  - "A whole row: seats[0]. A whole column: seats[:, 0]."
  - "People count from 1, Python from 0: row 3, column 4 is seats[2, 3]."
```

```exercise
title: A week of readings
prompt: |
  `readings` holds 21 temperatures: 3 a day (morning, noon and evening) for 7 days, in order. Reshape it into a `(7, 3)` array called `week`, one row per day, then make:

  - `noon`: the noon column, for all days;
  - `day4`: the fourth day's three readings;
  - `fahrenheit`: the whole `week` converted with F = C × 9 ÷ 5 + 32, with no loop.

  Print `noon`.
starter: |
  import numpy as np

  readings = np.array([12.0, 18.5, 14.0, 11.5, 19.0, 13.5, 13.0, 21.0, 15.0, 14.5,
                       22.5, 16.0, 12.5, 17.0, 13.0, 10.0, 15.5, 11.0, 11.0, 16.5, 12.0])
solution: |
  import numpy as np

  readings = np.array([12.0, 18.5, 14.0, 11.5, 19.0, 13.5, 13.0, 21.0, 15.0, 14.5,
                       22.5, 16.0, 12.5, 17.0, 13.0, 10.0, 15.5, 11.0, 11.0, 16.5, 12.0])
  week = readings.reshape(7, 3)
  noon = week[:, 1]
  day4 = week[3]
  fahrenheit = week * 9 / 5 + 32
  print(noon)
tests: |
  import numpy as np
  check(defined("week") and week.shape == (7, 3), "week should have shape (7, 3).")
  check(defined("noon") and np.array_equal(noon, readings[1::3]), "noon should be the middle column: week[:, 1].")
  check(defined("day4") and np.array_equal(day4, [14.5, 22.5, 16.0]), "day4 should be the fourth row: [14.5, 22.5, 16.0].")
  check(defined("fahrenheit") and fahrenheit.shape == (7, 3) and np.isclose(fahrenheit[0, 0], 53.6), "fahrenheit should convert the whole array: 12 °C is 53.6 °F.")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "week = readings.reshape(7, 3): one row per day."
  - "A column: week[:, 1]. A row: week[3] (the fourth day has index 3)."
  - "fahrenheit = week * 9 / 5 + 32 works on every number at once."
```

```exercise
title: Prices in cents
prompt: |
  Shops often store prices in whole **cents** to avoid rounding problems with floats. `prices` holds euro prices. Make:

  - `cents`: the prices in cents, as an **int** array. Multiply by 100, then **round** with `np.round` before converting with `.astype(int)`, so that 2.35 becomes 235 and not 234;
  - `back`: `cents` converted back to euros (floats).

  Print `cents` and its `dtype`.
starter: |
  import numpy as np

  prices = np.array([2.35, 1.10, 0.29, 4.05])
solution: |
  import numpy as np

  prices = np.array([2.35, 1.10, 0.29, 4.05])
  cents = np.round(prices * 100).astype(int)
  back = cents / 100
  print(cents)
  print(cents.dtype)
tests: |
  import numpy as np
  check(defined("cents") and cents.dtype.kind == "i", "cents should be an int array: use .astype(int).")
  check(cents.tolist() == [235, 110, 29, 405], "cents should be [235, 110, 29, 405]. Did you round before converting?")
  check(defined("back") and np.allclose(back, prices), "back should be the prices in euros again.")
  check(output_lines[0] == "[235 110  29 405]" and output_lines[1].startswith("int"), "Print cents, then its dtype.")
hints:
  - "prices * 100 gives floats such as 234.99999999999997: that is why you must round."
  - "cents = np.round(prices * 100).astype(int)"
  - "back = cents / 100"
```

```quiz
- q: "What does `np.array([1, 2, 3]) * 2` give?"
  options:
    - "`[1, 2, 3, 1, 2, 3]`"
    - "`[2 4 6]`"
    - "An error"
  answer: 1
  explain: "Maths on an array works on every number. A list would be repeated instead."
- q: "What is the shape of `np.zeros((3, 5))`?"
  options:
    - "`(5, 3)`"
    - "`(3, 5)`: 3 rows, 5 columns"
    - "`15`"
  answer: 1
  explain: "Shapes are (rows, columns). The size, the total count, is 15."
- q: "`a = np.arange(8).reshape(2, 4)`. What is `a[1, 2]`?"
  options:
    - "`6`"
    - "`2`"
    - "`5`"
  answer: 0
  explain: "The rows are [0 1 2 3] and [4 5 6 7]. Row 1, column 2 is 6."
- q: "What is the dtype of `np.array([1, 2, 3.5])`?"
  options:
    - "int64, because most of the numbers are whole"
    - "float64, because one float makes them all floats"
    - "Both: each number keeps its own type"
  answer: 1
  explain: "An array has one type for every item, so NumPy picks one that fits them all."
- q: "Which gives exactly 5 numbers from 0 to 1, including 1?"
  options:
    - "`np.arange(0, 1, 5)`"
    - "`np.linspace(0, 1, 5)`"
    - "`np.zeros(5)`"
  answer: 1
  explain: "linspace includes both ends, and its third number is how many values you want."
- q: "Why is `prices * 1.2` on a NumPy array of a million prices much faster than a Python loop?"
  options:
    - "NumPy uses a faster version of Python"
    - "The array stores raw numbers of one type side by side, and the maths runs as one compiled loop"
    - "NumPy skips some of the numbers"
  answer: 1
  explain: "One type, tightly packed memory and a loop written in C: that is vectorisation."
```

## Key ideas

- **NumPy** (`import numpy as np`) stores numbers in **arrays**: one type (`dtype`) for every number, packed side by side.
- Maths on an array works on **every** number at once, with no loop: **vectorised** maths.
- `shape` gives the size along each direction, `(rows, columns)` for a table; `ndim` the number of directions; `size` the total count.
- Get items with `a[row, column]`; `:` means "all", so `a[:, 0]` is the first column.
- Build arrays with `zeros`, `ones`, `full`, `arange` (stop not included) and `linspace` (both ends, a count); change the shape with `reshape` and `.T`.
- Arrays are fast because the computer can run one compiled loop over tightly packed numbers.

## New words

- **NumPy**: Python's library for fast maths on arrays of numbers.
- **Array**: a grid of numbers of one type, with a shape.
- **dtype**: the data type shared by every number in an array, such as `int64` or `float64`.
- **Shape**: the size of an array along each direction, such as `(3, 4)`.
- **Dimension**: one direction of an array. A row of numbers has one, a table has two.
- **Vectorised**: working on a whole array at once instead of looping over its items.
- **Reshape**: arranging the same numbers into a different shape.
