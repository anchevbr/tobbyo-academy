---
title: Indexing, slicing and masks
status: published
packages: [numpy]
description: Pick parts of arrays with indexes and slices, learn when a slice shares data with the original, filter data with True/False masks, handle missing values with NaN, and sort a table by one column.
objectives:
  - "Slice one- and two-dimensional arrays, including blocks and steps"
  - "Explain the difference between a view and a copy"
  - "Filter and change data with boolean masks, combined with &, | and ~"
  - "Mark missing data with NaN, and use nan-aware functions, np.where, np.clip and argsort"
---
Have you ever used a **stencil**? It is a sheet of card with holes cut out. Lay it over a page, and only the parts under the holes show through. Everything else is hidden.

Data scientists use stencils all the time, except theirs are made of `True` and `False`. Lay a True/False array over a data array, and only the values under the `True`s come through: the hot days, the customers who spent more than 50 euros, the readings that are not broken. These True/False stencils are called **masks**, and they let you filter, count and clean data without writing a single loop.

First, though, the simpler tools: picking out single values and slices.

## Indexes and slices

Indexes and slices on a one-dimensional array work just like on a list (Module 5), including negative positions that count from the end:

```python run
import numpy as np

a = np.array([10, 20, 30, 40, 50, 60])
print(a[0], a[-1])     # the first and the last
print(a[1:4])          # positions 1, 2 and 3
print(a[::2])          # every second one
print(a[::-1])         # reversed
```

On a two-dimensional array, give a slice for the rows **and** a slice for the columns, separated by a comma:

```python run
import numpy as np

grid = np.arange(1, 21).reshape(4, 5)
print(grid)
print(grid[1:3])          # rows 1 and 2 (all columns)
print(grid[:, -1])        # the last column
print(grid[1:3, 2:4])     # a 2 × 2 block: rows 1-2, columns 2-3
print(grid[::2, ::2])     # every second row and every second column
```

Read `grid[1:3, 2:4]` as "rows 1 up to (not including) 3, columns 2 up to (not including) 4". It cuts a rectangle out of the table, like cropping a photo. You will crop real pictures in the next lesson.

## Changing values

You can change one value, or a whole slice at once. A single number is broadcast to every position in the slice:

```python run
import numpy as np

board = np.zeros((3, 4), dtype=int)
board[0, 0] = 5          # one value
board[1] = 7             # the whole of row 1
board[:, -1] = 9         # the whole last column
print(board)
```

## Views and copies

Here is a surprise that catches out almost everyone:

```python run
import numpy as np

a = np.array([10, 20, 30, 40])
b = a[1:3]
b[0] = 99
print(a)
```

We changed `b`, but `a` changed too! With lists, a slice is a new list. With NumPy arrays, a slice is a **view**: a window onto the **same** numbers in memory. Look through the window and change something, and you have changed the original. NumPy does this on purpose: slicing a huge array is instant, because no numbers are copied.

When you want a separate array that you can change safely, ask for a **copy**, like a photocopy:

```python run
import numpy as np

a = np.array([10, 20, 30, 40])
safe = a[1:3].copy()
safe[0] = 99
print(a)
print(safe)
```

Rule of thumb: if you are going to change a slice, and the original must stay as it was, use `.copy()`.

## Masks: True/False stencils

In the last lesson, comparisons gave arrays of True and False. Now put such an array **inside the square brackets**, and only the values where it says `True` come through:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9, 16.4])
hot = temps > 30
print(hot)
print(temps[hot])
```

`hot` is the stencil: `[False True False True False False]`. `temps[hot]` keeps the values under the `True`s: 31.2 and 35.8. You can write it in one go: `temps[temps > 30]`.

Masks are great for counting, because `True` counts as 1 and `False` as 0:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9, 16.4])
hot = temps > 30
print(hot.sum())      # how many hot days
print(hot.mean())     # what fraction of days were hot
print(temps[temps > 20].mean())   # the average of the warm days only
```

- in words: the number of hot days is the number of `True`s, and the fraction is that number divided by all the days;
- in numbers: 2 hot days out of 6, so 2 ÷ 6 ≈ 0.333, or about a third;
- in Python: `hot.sum()` and `hot.mean()`.

### Combining masks

To combine conditions, use `&` for "and", `|` for "or", and `~` for "not". Put **brackets** around each comparison:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9, 16.4])
print(temps[(temps > 20) & (temps < 30)])   # between 20 and 30
print(temps[(temps < 17) | (temps > 35)])   # very cold or very hot
print(temps[~(temps > 30)])                 # not hot
```

Why not `and` and `or`? Because those are for **one** True/False value. An array holds many, and Python would not know whether you mean "all of them" or "any of them", so it raises an error. `&`, `|` and `~` work number by number. The brackets matter because `&` and `|` are done **before** `>` and `<`: without them, `temps > 20 & temps < 30` would be read the wrong way.

### Changing values through a mask

A mask on the left of `=` changes only the chosen values. This is how data is cleaned. Here, readings below 0 are impossible for this sensor, so they are replaced with 0:

```python run
import numpy as np

readings = np.array([12.1, -3.0, 13.4, -0.5, 12.8])
readings[readings < 0] = 0
print(readings)
```

## Missing values: NaN

Real data has holes: a sensor that failed, a form left empty. If you fill the holes with 0, you are lying: 0 is a real temperature, and it would drag every average down. NumPy has a special value for "missing": **NaN**, which stands for "**N**ot **a** **N**umber". You write it `np.nan`.

```python run
import numpy as np

x = np.array([10.0, np.nan, 14.0, 12.0])
print(x.mean())
print(np.nanmean(x), np.nanmax(x))
print(np.isnan(x))
print(np.isnan(x).sum())
print(x[~np.isnan(x)])
```

NaN spreads through maths: anything plus "unknown" is still unknown, so `x.mean()` is `nan`. The **nan-aware** functions, `np.nanmean`, `np.nansum`, `np.nanmax` and friends, simply skip the missing values: (10 + 14 + 12) ÷ 3 = 12.

To find NaNs, use `np.isnan`. Never `== np.nan`: NaN is not even equal to itself, because one unknown value is not necessarily the same as another!

```python run
import numpy as np

print(np.nan == np.nan)
print(np.isnan(np.nan))
```

NaN only exists for floats. An array of whole numbers cannot hold it, so convert with `.astype(float)` first if you need missing values.

## np.where and np.clip

You met `np.where(condition, a, b)` in the last lesson: it chooses number by number. With **only** a condition, it gives the **positions** where the condition is True:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9])
print(np.where(temps > 30, "hot", "fine"))
print(np.where(temps > 30))
print(np.clip(temps, 20, 30))
```

`np.clip(temps, 20, 30)` squeezes every value into the range 20 to 30: anything smaller becomes 20, anything bigger becomes 30. It is `np.maximum` and `np.minimum` in one.

## Picking by a list of positions

You can also index with a **list of positions**. NumPy gives back those items, in that order:

```python run
import numpy as np

names = np.array(["Mia", "Leo", "Ava", "Sam"])
print(names[[2, 0, 3]])
```

This is the key to sorting a whole table by one column. `np.argsort` gives the **positions** that would put an array in order. Use those positions on any other array, and it is sorted the same way:

```python run
import numpy as np

names = np.array(["Mia", "Leo", "Ava", "Sam"])
scores = np.array([88, 71, 95, 64])

order = np.argsort(scores)        # positions from lowest to highest score
print(order)
print(names[order], scores[order])

best_first = order[::-1]          # reversed: highest first
print(names[best_first])
```

`np.argsort(scores)` is `[3 1 0 2]`: the lowest score (64) is at position 3, the next (71) at position 1, and so on. `names[order]` lines the names up in the same order, so each name stays with its score.

## Common mistakes

**Changing a slice and being surprised the original changed.** Slices are views. Use `.copy()` when the original must stay the same.

**Using `and`, `or`, `not` with arrays.** Use `&`, `|` and `~`, with brackets around each comparison.

**Filling missing data with 0.** Zero is a real value and spoils averages. Use `np.nan` and the nan-aware functions.

**Testing for NaN with `==`.** It is always False. Use `np.isnan`.

**Sorting two related arrays separately.** They lose track of each other. Use `argsort` on one, and apply the positions to both.

## Your turn

```exercise
title: Slices of a grid
prompt: |
  `grid` holds the numbers 1 to 30 in 5 rows of 6. Using slices (no loops), make:

  - `middle`: the 3 middle rows (rows 1 to 3), all columns;
  - `corner`: the 2 × 2 block in the bottom-right corner;
  - `evens`: every second column, starting with column 0, for all rows;
  - `flipped`: the grid with its rows in reverse order (the last row first).

  Print `corner`.
starter: |
  import numpy as np

  grid = np.arange(1, 31).reshape(5, 6)
solution: |
  import numpy as np

  grid = np.arange(1, 31).reshape(5, 6)
  middle = grid[1:4]
  corner = grid[-2:, -2:]
  evens = grid[:, ::2]
  flipped = grid[::-1]
  print(corner)
tests: |
  import numpy as np
  check(defined("middle") and np.array_equal(middle, np.arange(7, 25).reshape(3, 6)), "middle should be rows 1, 2 and 3: grid[1:4].")
  check(defined("corner") and np.array_equal(corner, [[23, 24], [29, 30]]), "corner should be [[23 24] [29 30]].")
  check(defined("evens") and evens.shape == (5, 3) and evens[0].tolist() == [1, 3, 5], "evens should be columns 0, 2 and 4: grid[:, ::2].")
  check(defined("flipped") and flipped[0].tolist() == list(range(25, 31)) and flipped[-1].tolist() == list(range(1, 7)), "flipped should start with the last row: grid[::-1].")
  check(output_lines == ["[[23 24]", " [29 30]]"], "Print corner.")
  check("for " not in source, "Use slices, not loops.")
hints:
  - "Rows 1 to 3: grid[1:4] (the end is not included)."
  - "The last two rows and the last two columns: grid[-2:, -2:]."
  - "A step of 2 for the columns: grid[:, ::2]. A step of -1 for the rows: grid[::-1]."
```

```exercise
title: Hot days
prompt: |
  `temps` holds the highest temperature of every day in June. Using masks (no loops), compute:

  - `hot_days`: how many days were above 30 °C (an int);
  - `hot_share`: the fraction of days above 30 °C, rounded to 2 decimals;
  - `mild_mean`: the average temperature of the days from 20 to 25 °C, **including** both 20 and 25, rounded to 1 decimal;
  - `first_hot`: the day of the month (1 to 30) of the first day above 30 °C, using `np.where`.

  Print the four values on one line: `4 0.13 23.0 9`
starter: |
  import numpy as np

  temps = np.array([22, 24, 19, 25, 27, 28, 26, 29, 31, 33, 28, 24, 21, 20, 23,
                    26, 29, 30, 32, 27, 25, 22, 24, 28, 29, 34, 27, 26, 23, 18])
solution: |
  import numpy as np

  temps = np.array([22, 24, 19, 25, 27, 28, 26, 29, 31, 33, 28, 24, 21, 20, 23,
                    26, 29, 30, 32, 27, 25, 22, 24, 28, 29, 34, 27, 26, 23, 18])
  hot = temps > 30
  hot_days = int(hot.sum())
  hot_share = round(float(hot.mean()), 2)
  mild = (temps >= 20) & (temps <= 25)
  mild_mean = round(float(temps[mild].mean()), 1)
  first_hot = int(np.where(hot)[0][0]) + 1
  print(hot_days, hot_share, mild_mean, first_hot)
tests: |
  import numpy as np
  check(defined("hot_days") and hot_days == 4, "4 days were above 30 °C (30 itself does not count).")
  check(defined("hot_share") and hot_share == 0.13, "hot_share should be 4 / 30, rounded: 0.13.")
  check(defined("mild_mean") and mild_mean == 23.0, "mild_mean should be 23.0: the average of the days from 20 to 25, both included.")
  check(defined("first_hot") and first_hot == 9, "The first day above 30 °C is the 9th of June.")
  check(output.strip() == "4 0.13 23.0 9", "Print: 4 0.13 23.0 9")
  check("for " not in source, "Use masks, not loops.")
hints:
  - "hot = temps > 30. Then hot.sum() counts the True values, and hot.mean() gives the fraction."
  - "Between 20 and 25, both included: (temps >= 20) & (temps <= 25), with brackets."
  - "np.where(hot)[0] gives the positions of the hot days; the first one is [0]. Add 1, because days start at 1."
```

```exercise
title: Clean the readings
prompt: |
  `raw` holds air-quality readings. The sensor writes `-1` when it fails, and sometimes produces impossible spikes above `500`. Without loops:

  - `clean`: a **copy** of `raw` with every invalid value (−1, or above 500) replaced by `np.nan`;
  - `valid_count`: how many values are valid (an int);
  - `mean`: the mean of the valid values (`np.nanmean`);
  - `filled`: `clean` with each missing value replaced by `mean`, using `np.where` and `np.isnan`.

  Print `filled` rounded to 1 decimal. `raw` must not change.
starter: |
  import numpy as np

  raw = np.array([42.0, 38.5, -1.0, 51.2, 980.0, 47.3, -1.0, 44.8])
solution: |
  import numpy as np

  raw = np.array([42.0, 38.5, -1.0, 51.2, 980.0, 47.3, -1.0, 44.8])
  clean = raw.copy()
  clean[(clean == -1) | (clean > 500)] = np.nan
  valid_count = int((~np.isnan(clean)).sum())
  mean = np.nanmean(clean)
  filled = np.where(np.isnan(clean), mean, clean)
  print(filled.round(1))
tests: |
  import numpy as np
  check(np.array_equal(raw, [42.0, 38.5, -1.0, 51.2, 980.0, 47.3, -1.0, 44.8]), "raw must not change: work on raw.copy().")
  check(defined("clean") and np.isnan(clean).sum() == 3 and np.isnan(clean[[2, 4, 6]]).all(), "clean should have NaN at the three invalid positions.")
  check(defined("valid_count") and valid_count == 5, "There are 5 valid readings.")
  check(defined("mean") and np.isclose(mean, 44.76), "The mean of the valid readings is 44.76.")
  check(defined("filled") and np.allclose(filled, [42.0, 38.5, 44.76, 51.2, 44.76, 47.3, 44.76, 44.8]), "filled should replace each NaN with the mean.")
  check("for " not in source, "Use masks, not loops.")
hints:
  - "clean[(clean == -1) | (clean > 500)] = np.nan, with brackets around each comparison."
  - "Count the valid values with (~np.isnan(clean)).sum()."
  - "np.where(np.isnan(clean), mean, clean) fills the gaps."
```

```exercise
title: Top three cafés
prompt: |
  `prices` and `ratings` describe 8 cafés. Without loops, find the cafés with a rating of at least 4.0 **and** a price under 3.00. From those, find the three with the best rating, highest first, and print their names as a list:

  `['Maple', 'Corner', 'Atlas']`
starter: |
  import numpy as np

  names = np.array(["Maple", "Harbour", "Atlas", "Lumen", "Corner", "Orbit", "Mill", "Delta"])
  prices = np.array([2.40, 3.20, 2.10, 2.90, 2.60, 3.80, 2.20, 2.95])
  ratings = np.array([4.8, 4.9, 4.2, 3.7, 4.5, 4.6, 3.9, 4.1])
solution: |
  import numpy as np

  names = np.array(["Maple", "Harbour", "Atlas", "Lumen", "Corner", "Orbit", "Mill", "Delta"])
  prices = np.array([2.40, 3.20, 2.10, 2.90, 2.60, 3.80, 2.20, 2.95])
  ratings = np.array([4.8, 4.9, 4.2, 3.7, 4.5, 4.6, 3.9, 4.1])
  good = (ratings >= 4.0) & (prices < 3.00)
  good_names = names[good]
  good_ratings = ratings[good]
  order = np.argsort(good_ratings)[::-1]
  top = good_names[order[:3]]
  print(top.tolist())
tests: |
  check(output.strip() == "['Maple', 'Corner', 'Atlas']", "Print ['Maple', 'Corner', 'Atlas'].")
  check("for " not in source, "Use masks and argsort, not loops.")
  check("argsort" in source, "Use argsort to order the cafés by rating.")
hints:
  - "good = (ratings >= 4.0) & (prices < 3.00) is the mask."
  - "Apply the mask to both names and ratings, so they stay matched."
  - "np.argsort(good_ratings)[::-1] gives the positions from best to worst; take the first three, and use them on the names. .tolist() makes a normal list."
```

```quiz
- q: "What does this print?\n\n`a = np.array([5, 6, 7, 8])`, then `b = a[2:]`, then `b[0] = 0`, then `print(a)`"
  options:
    - "`[5 6 7 8]`"
    - "`[5 6 0 8]`"
    - "`[0 8]`"
  answer: 1
  explain: "A slice is a view onto the same numbers, so changing b changes a. Use .copy() to avoid this."
- q: "What does `a[a > 0]` give?"
  options:
    - "An array of True and False"
    - "The values of a that are greater than 0"
    - "The positions of the positive values"
  answer: 1
  explain: "A True/False array inside the brackets keeps the values where it is True."
- q: "`a = np.array([6, 1, 8, 2])`. What does `print(a[a > 2].mean())` show?"
  options:
    - "`7.0`"
    - "`4.25`"
    - "`0.5`"
  answer: 0
  explain: "The values above 2 are 6 and 8. Their mean is 14 ÷ 2 = 7.0."
- q: "Why is `(x > 1) and (x < 5)` an error when x is an array?"
  options:
    - "`and` works on one True/False value only; use `&` with arrays"
    - "Arrays cannot be compared"
    - "It is not an error"
  answer: 0
  explain: "Number-by-number logic uses &, | and ~, with brackets around each comparison."
- q: "What is `np.nanmean(np.array([2.0, np.nan, 4.0]))`?"
  options:
    - "`nan`"
    - "`3.0`"
    - "`2.0`"
  answer: 1
  explain: "nanmean skips the missing value: (2 + 4) ÷ 2 = 3.0. The ordinary mean would be nan."
- q: "What does `np.argsort(np.array([30, 10, 20]))` give?"
  options:
    - "`[10 20 30]`"
    - "`[1 2 0]`"
    - "`[2 0 1]`"
  answer: 1
  explain: "The positions in sorted order: the 10 is at position 1, the 20 at 2, the 30 at 0."
```

## Key ideas

- Slices work in every dimension: `grid[rows, columns]`, such as `grid[1:3, 2:4]` or `grid[:, ::2]`.
- A slice is a **view** that shares the original's numbers. Use `.copy()` to get an independent array.
- A **mask** is a True/False array. `data[mask]` keeps the values where it is True; `data[mask] = value` changes only them.
- Combine masks with `&`, `|` and `~`, with brackets around each comparison. `mask.sum()` counts, `mask.mean()` gives the fraction.
- **NaN** (`np.nan`) marks missing values. Find it with `np.isnan`; skip it with `np.nanmean`, `np.nansum` and friends.
- `np.where(condition)` gives positions; `np.clip` squeezes values into a range; `argsort` gives the positions that sort an array, so you can sort several arrays the same way.

## New words

- **Slice**: a part of an array cut out with `start:stop:step`.
- **View**: an array that looks at the same numbers as another, without copying them.
- **Copy**: an independent array with its own numbers.
- **Mask**: an array of True and False used to pick or change values.
- **NaN**: "not a number", NumPy's marker for a missing value.
- **argsort**: the positions that would put an array in order.
