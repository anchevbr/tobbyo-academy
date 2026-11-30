---
title: NumPy arrays
status: published
packages: [numpy]
description: Create NumPy arrays, understand shape, dimensions and dtype, build arrays with arange, linspace, zeros and reshape, and see why arrays are so much faster than lists for numbers.
objectives:
  - "Create one- and two-dimensional arrays and inspect their shape and dtype"
  - "Build arrays with arange, linspace, zeros, ones and reshape"
  - "Explain why NumPy is fast: one type, contiguous memory, vectorised operations"
---
Welcome to Part 3. Almost every data science and machine learning tool in Python, from pandas to scikit-learn to PyTorch, is built on one idea: store numbers in compact **arrays** and operate on whole arrays at once. **NumPy** is the library that introduced that idea to Python, and it is the foundation for everything in this part.

This lesson loads NumPy into your browser the first time Python starts. It is a few megabytes, so the first start takes a little longer; after that it is cached.

## Your first array

```python run
import numpy as np

temps = np.array([18.5, 21.0, 19.2, 23.8, 22.1])
print(temps)
print(type(temps), temps.dtype, temps.shape, temps.ndim, temps.size)
print(temps * 9 / 5 + 32)            # arithmetic on every element at once
```

`import numpy as np` is a universal convention. An array looks like a list, but:

- every element has the **same type** (`dtype`), here 64-bit floats;
- arithmetic applies to **every element** without a loop. With a list, `temps * 2` would repeat the list instead.

## Shape and dimensions

Arrays can have any number of dimensions. A table of numbers is a two-dimensional array: rows and columns.

```python run
import numpy as np

sales = np.array([
    [12, 7, 3],      # Monday:   espresso, croissant, juice
    [15, 9, 4],      # Tuesday
    [11, 6, 6],      # Wednesday
])
print(sales.shape)    # (rows, columns)
print(sales[1])       # Tuesday's row
print(sales[1, 0])    # Tuesday, espresso
print(sales[:, 0])    # the espresso column: every row, column 0
```

`sales[row, column]` indexes both dimensions at once; `:` means "all". You will see shapes such as `(60000, 784)` in Part 3: 60,000 images of 784 pixels each.

## Creating arrays

```python run
import numpy as np

print(np.zeros(4))
print(np.ones((2, 3)))
print(np.arange(0, 1, 0.25))         # like range, but floats allowed
print(np.linspace(0, 1, 5))          # 5 evenly spaced values, both ends included
grid = np.arange(12).reshape(3, 4)   # 0..11 arranged as 3 rows of 4
print(grid)
print(grid.T)                        # transpose: rows become columns
```

`reshape` changes the shape without changing the data; the number of elements must match (3 × 4 = 12). Use `-1` to let NumPy work out one dimension: `np.arange(12).reshape(2, -1)` has shape `(2, 6)`.

## Types

```python run
import numpy as np

print(np.array([1, 2, 3]).dtype)           # integers
print(np.array([1, 2, 3.5]).dtype)         # one float makes them all floats
print(np.array([1, 2, 3], dtype=float))
print(np.array([0.7, 1.9]).astype(int))    # astype converts (truncating)
```

## Why it is fast

A Python list holds pointers to separate number objects scattered in memory, and a loop handles each one with the full flexibility (and overhead) of Python. An array holds raw numbers side by side in one block of memory, and its operations run as compiled loops. The difference is large:

```python run
import numpy as np
import time

n = 1_000_000
values = list(range(n))
arr = np.arange(n)

t = time.perf_counter(); squares = [v * v for v in values]; t_list = time.perf_counter() - t
t = time.perf_counter(); squares_np = arr * arr; t_np = time.perf_counter() - t
print(f"list: {t_list * 1000:.0f} ms   numpy: {t_np * 1000:.1f} ms")
```

Writing code as operations on whole arrays instead of Python loops is called **vectorisation**. It is the main skill of this module.

````exercise
title: Build some arrays
prompt: |
  Create these arrays with NumPy functions (not by typing out every value):

  - `evens`: the even numbers from 0 to 20 inclusive;
  - `steps`: 11 evenly spaced values from 0 to 1 inclusive;
  - `board`: a 4 × 4 array of zeros with dtype `int`;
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
  check(isinstance(evens, np.ndarray) and evens.tolist() == list(range(0, 21, 2)), "evens should be the array [0, 2, ..., 20].")
  check(isinstance(steps, np.ndarray) and steps.shape == (11,) and np.allclose(steps, [i / 10 for i in range(11)]), "steps should be 11 values from 0 to 1: 0.0, 0.1, ..., 1.0.")
  check(isinstance(board, np.ndarray) and board.shape == (4, 4) and board.dtype.kind == "i" and not board.any(), "board should be a 4 × 4 array of integer zeros.")
  check(isinstance(table, np.ndarray) and table.shape == (3, 4) and table[0].tolist() == [1, 2, 3, 4] and table[2, 3] == 12, "table should be 1 to 12 in 3 rows of 4.")
  check(output.strip() == "(3, 4)", "Print table.shape.")
hints:
  - "`np.arange(0, 21, 2)`: the stop value is not included."
  - "`np.linspace(0, 1, 11)` includes both ends."
  - "`np.zeros((4, 4), dtype=int)` and `np.arange(1, 13).reshape(3, 4)`."
````

````exercise
title: A week of readings
prompt: |
  `readings` holds 21 temperatures: 3 readings a day (morning, noon, evening) for 7 days, in order. Reshape it into a `(7, 3)` array called `week`, then:

  - `noon`: the noon column (all days);
  - `day4`: the fourth day's three readings;
  - `fahrenheit`: the whole `week` converted with `F = C × 9 / 5 + 32`.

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
  check(week.shape == (7, 3), "week should have shape (7, 3).")
  check(np.array_equal(noon, readings[1::3]), "noon should be the middle column: week[:, 1].")
  check(np.array_equal(day4, [14.5, 22.5, 16.0]), "day4 should be the fourth row: [14.5, 22.5, 16.0].")
  check(fahrenheit.shape == (7, 3) and np.isclose(fahrenheit[0, 0], 53.6), "fahrenheit should convert the whole array: 12 °C is 53.6 °F.")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "`week = readings.reshape(7, 3)`: one row per day."
  - "Columns: `week[:, 1]`; rows: `week[3]` (the fourth day has index 3)."
````

```quiz
- q: "What is the shape of `np.zeros((3, 5))`?"
  options:
    - "`(5, 3)`"
    - "`(3, 5)`: 3 rows, 5 columns"
    - "`15`"
  answer: 1
  explain: "Shapes are listed as (rows, columns)."
- q: "What does `np.array([1, 2, 3]) * 2` give?"
  options:
    - "`[1, 2, 3, 1, 2, 3]`"
    - "`array([2, 4, 6])`"
    - "An error"
  answer: 1
  explain: "Arithmetic on arrays applies to every element. A list would be repeated instead."
- q: "Why are NumPy operations so much faster than Python loops over lists?"
  options:
    - "NumPy uses a faster version of Python"
    - "Arrays store raw numbers of one type together, and operations run as compiled loops"
    - "NumPy skips some of the numbers"
  answer: 1
  explain: "One type, contiguous memory and compiled loops: that is vectorisation."
```

## Key ideas

- A NumPy array holds numbers of one `dtype` in a block of memory, with a `shape`.
- Index two-dimensional arrays with `a[row, col]`; `:` selects everything along a dimension.
- Create arrays with `array`, `zeros`, `ones`, `arange`, `linspace`; change shape with `reshape` and `.T`.
- Operations apply to whole arrays at once: vectorised code is far faster than loops.
