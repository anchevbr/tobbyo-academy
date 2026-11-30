---
title: Indexing, slicing and masks
status: published
packages: [numpy]
description: Slice one- and two-dimensional arrays, understand views versus copies, select and change values with boolean masks, use np.where, and handle missing values with NaN.
objectives:
  - "Slice rows, columns and blocks of arrays"
  - "Select and modify values with boolean masks and np.where"
  - "Handle missing values with NaN and the nan-aware functions"
---
Real data needs filtering: readings above a threshold, customers in one region, values that are missing or impossible. In NumPy you do this with **masks**, without a single loop.

## Slicing

Slices work as with lists, in every dimension:

```python run
import numpy as np

grid = np.arange(1, 21).reshape(4, 5)
print(grid)
print(grid[1:3])           # rows 1 and 2
print(grid[:, -1])         # the last column
print(grid[1:3, 2:4])      # a 2 × 2 block
print(grid[::2, ::2])      # every other row and column
```

## Views, not copies

A slice of an array is a **view**: it shares memory with the original. Changing it changes the original. This makes slicing fast, and occasionally surprising:

```python run
import numpy as np

a = np.arange(6)
part = a[2:4]
part[:] = 99
print(a)               # the original changed
safe = a[2:4].copy()   # an independent copy
safe[:] = 0
print(a)
```

## Boolean masks

A comparison gives an array of `True`/`False` values: a **mask**. Indexing with a mask keeps the elements where it is `True`:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9, 16.4])
hot = temps > 30
print(hot)
print(temps[hot])                  # only the hot days
print(temps[(temps > 20) & (temps < 30)])   # combine with & (and), | (or), ~ (not)
print(hot.sum(), hot.mean())       # count, and fraction, of True values
```

Use `&`, `|` and `~` (not `and`, `or`, `not`) with arrays, and put brackets around each comparison.

Masks also work for **assignment**, which is how data is cleaned:

```python run
import numpy as np

readings = np.array([12.1, -999.0, 13.4, 250.0, 12.8])
readings[(readings < -50) | (readings > 60)] = np.nan   # impossible values become "missing"
print(readings)
```

## np.where

`np.where(condition, a, b)` builds a new array choosing from `a` where the condition holds and `b` elsewhere. With only a condition, it returns the **positions** where it holds:

```python run
import numpy as np

temps = np.array([18.5, 31.2, 22.0, 35.8, 29.9])
print(np.where(temps > 30, "hot", "fine"))
print(np.where(temps > 30))                 # indexes of the hot days
print(np.clip(temps, 20, 30))               # limit values to a range
```

## Missing values: NaN

`np.nan` ("not a number") is NumPy's marker for missing data. It spreads through arithmetic, so ordinary functions return `nan`, and there are **nan-aware** versions that ignore it:

```python run
import numpy as np

x = np.array([10.0, np.nan, 14.0, 12.0])
print(x.mean(), np.nanmean(x), np.nanmax(x))
print(np.isnan(x), np.isnan(x).sum())
print(x[~np.isnan(x)])                       # drop the missing values
print(np.nan == np.nan)                      # always False: test with np.isnan
```

## Fancy indexing

Indexing with a list (or array) of positions picks those elements, in that order:

```python run
import numpy as np

names = np.array(["Ada", "Alan", "Grace", "Linus"])
scores = np.array([88, 71, 95, 64])
order = np.argsort(scores)[::-1]          # positions from highest to lowest score
print(names[order], scores[order])
```

`argsort` returns the positions that would sort the array, and applying it to a second array sorts that one in the same order: this is how you sort a whole table by one column.

````exercise
title: Clean the readings
prompt: |
  `raw` holds air-quality readings; the sensor writes `-1` when it fails and occasionally produces impossible spikes above `500`. Without loops:

  - `clean`: a **copy** of `raw` with every invalid value (−1 or above 500) replaced by `np.nan`;
  - `valid_count`: how many values are valid;
  - `mean`: the mean of the valid values (`np.nanmean`);
  - `filled`: `clean` with each missing value replaced by `mean`, using `np.where` and `np.isnan`.

  Print `filled` rounded to 1 decimal. `raw` must not be changed.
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
  check(np.isnan(clean).sum() == 3 and np.isnan(clean[[2, 4, 6]]).all(), "clean should have NaN at the three invalid positions.")
  check(valid_count == 5, "There are 5 valid readings.")
  check(np.isclose(mean, 44.76), "The mean of the valid readings is 44.76.")
  check(np.allclose(filled, [42.0, 38.5, 44.76, 51.2, 44.76, 47.3, 44.76, 44.8]), "filled should replace each NaN with the mean.")
  check("for " not in source, "Use masks, not loops.")
hints:
  - "`clean[(clean == -1) | (clean > 500)] = np.nan`, with brackets around each comparison."
  - "Count the valid values with `(~np.isnan(clean)).sum()`."
  - "`np.where(np.isnan(clean), mean, clean)` fills the gaps."
````

````exercise
title: Top three by masks and argsort
prompt: |
  `prices` and `ratings` describe 8 cafés. Without loops, find the cafés with a rating of at least 4.0 **and** a price under 3.00, and from those, the three with the best rating (highest first). Print their names as a list.

  `['Kiln', 'Corner', 'Atlas']`
starter: |
  import numpy as np

  names = np.array(["Kiln", "Harbour", "Atlas", "Lumen", "Corner", "Orbit", "Mill", "Delta"])
  prices = np.array([2.40, 3.20, 2.10, 2.90, 2.60, 3.80, 2.20, 2.95])
  ratings = np.array([4.8, 4.9, 4.2, 3.7, 4.5, 4.6, 3.9, 4.1])
solution: |
  import numpy as np

  names = np.array(["Kiln", "Harbour", "Atlas", "Lumen", "Corner", "Orbit", "Mill", "Delta"])
  prices = np.array([2.40, 3.20, 2.10, 2.90, 2.60, 3.80, 2.20, 2.95])
  ratings = np.array([4.8, 4.9, 4.2, 3.7, 4.5, 4.6, 3.9, 4.1])
  good = (ratings >= 4.0) & (prices < 3.00)
  chosen_names, chosen_ratings = names[good], ratings[good]
  top = chosen_names[np.argsort(chosen_ratings)[::-1][:3]]
  print(top.tolist())
tests: |
  check(output.strip() == "['Kiln', 'Corner', 'Atlas']", "Print ['Kiln', 'Corner', 'Atlas'].")
  check("for " not in source, "Use masks and argsort, not loops.")
  check("argsort" in source, "Use argsort to order the cafés by rating.")
hints:
  - "`good = (ratings >= 4.0) & (prices < 3.00)` is the mask."
  - "Apply the mask to both names and ratings, then sort with `np.argsort(...)[::-1]` and take the first three."
  - "`.tolist()` turns the result into a normal list for printing."
````

```quiz
- q: "What does `a[a > 0]` return?"
  options:
    - "An array of True/False"
    - "The elements of a that are greater than 0"
    - "The positions of the positive elements"
  answer: 1
  explain: "Indexing with a boolean mask keeps the elements where it is True."
- q: "Why is `(x > 1) and (x < 5)` an error for arrays?"
  options:
    - "and only works on single True/False values; use & with arrays"
    - "Arrays cannot be compared"
    - "It is not an error"
  answer: 0
  explain: "Element-wise logic uses &, | and ~, with brackets around each comparison."
- q: "What is `np.array([1.0, np.nan]).mean()`?"
  options:
    - "`1.0`"
    - "`nan`"
    - "`0.5`"
  answer: 1
  explain: "NaN spreads through arithmetic. np.nanmean ignores it and gives 1.0."
```

## Key ideas

- Slices work in every dimension and are views: `.copy()` when you need independence.
- Comparisons make masks; `a[mask]` selects, `a[mask] = value` changes; combine with `&`, `|`, `~`.
- `np.where(cond, a, b)` chooses element-wise; `np.clip` limits a range.
- `np.nan` marks missing data; use `np.isnan` and `nanmean`, `nanmax`, ….
- `argsort` gives a sorting order you can apply to other arrays.
