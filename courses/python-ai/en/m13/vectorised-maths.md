---
title: Vectorised maths
status: published
packages: [numpy]
description: Do arithmetic on whole arrays, apply universal functions, aggregate along rows or columns, use broadcasting to combine arrays of different shapes, and multiply matrices.
objectives:
  - "Apply element-wise arithmetic and universal functions to arrays"
  - "Aggregate along an axis with sum, mean, min and max"
  - "Use broadcasting and matrix multiplication with @"
---
The point of arrays is to stop writing loops over numbers. This lesson covers the operations that replace them, including the two that sit at the heart of machine learning: broadcasting and matrix multiplication.

## Element-wise operations

Arithmetic between arrays of the same shape works element by element:

```python run
import numpy as np

price = np.array([2.20, 1.80, 3.50])
quantity = np.array([3, 2, 1])
print(price * quantity)               # each price times its quantity
print((price * quantity).sum())
print(price > 2)                      # comparisons too: an array of True/False
```

**Universal functions** ("ufuncs") apply maths to every element:

```python run
import numpy as np

x = np.array([1.0, 4.0, 9.0, 16.0])
print(np.sqrt(x))
print(np.round(np.log(x), 3))
print(np.exp(np.array([0.0, 1.0])))
print(np.maximum(x, 5))               # element-wise maximum with 5
```

## Aggregating along an axis

Aggregations (`sum`, `mean`, `min`, `max`, `argmax`, …) can work on the whole array, or along one **axis**: `axis=0` goes down the rows (one result per column), `axis=1` goes across the columns (one result per row):

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
print(sales.sum())            # everything
print(sales.sum(axis=0))      # per column: each product's total
print(sales.sum(axis=1))      # per row: each day's total
print(sales.mean(axis=0).round(2))
print(sales.argmax(axis=1))   # position of each row's largest value
```

A helpful way to remember: the axis you name is the one that **disappears**. A `(3, 3)` array summed over `axis=0` becomes shape `(3,)`.

## Broadcasting

Arrays of different shapes can be combined when NumPy can **stretch** the smaller one to match. The simplest case is a single number, applied to every element. More usefully, a row can be applied to every row of a table:

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
prices = np.array([2.20, 1.80, 3.50])     # shape (3,): one price per column
revenue = sales * prices                   # each row times the prices
print(revenue)
print(revenue.sum(axis=1).round(2))        # revenue per day
```

The rule: compare the shapes from the right. Two dimensions are compatible if they are equal or one of them is 1 (or missing). `(3, 3)` and `(3,)` are compatible: the row is repeated for every row. To apply a **column** to every column, give it shape `(3, 1)`:

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
daily_totals = sales.sum(axis=1, keepdims=True)     # shape (3, 1)
print(daily_totals)
print((sales / daily_totals).round(2))              # each day's share per product
```

## Matrix multiplication

The `@` operator multiplies matrices: each result element is the **dot product** of a row of the first matrix and a column of the second. It is the single most important operation in machine learning; a neural network layer is essentially one `@`.

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
prices = np.array([2.20, 1.80, 3.50])
print(sales @ prices)                 # revenue per day, in one operation

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
print(a @ b, np.dot(a, b))            # dot product: 1×4 + 2×5 + 3×6

m = np.array([[1, 2], [3, 4]])
print(m @ m)                          # matrix times matrix
```

For `A @ B`, the number of **columns** of A must equal the number of **rows** of B: a `(3, 3)` matrix times a `(3,)` vector gives a `(3,)` vector.

````exercise
title: Normalise the scores
prompt: |
  `scores` holds the marks of 5 students (rows) in 3 exams (columns). Without loops, compute:

  - `exam_means`: the mean of each exam (column);
  - `exam_stds`: the standard deviation of each exam (`.std(axis=0)`);
  - `z`: every score standardised as (score − exam mean) / exam standard deviation, using broadcasting;
  - `best`: for each student, the index (0, 1 or 2) of the exam where their **standardised** score is highest.

  Print `best`.
starter: |
  import numpy as np

  scores = np.array([[72, 85, 60],
                     [88, 79, 71],
                     [65, 92, 58],
                     [90, 70, 85],
                     [55, 60, 66]])
solution: |
  import numpy as np

  scores = np.array([[72, 85, 60],
                     [88, 79, 71],
                     [65, 92, 58],
                     [90, 70, 85],
                     [55, 60, 66]])
  exam_means = scores.mean(axis=0)
  exam_stds = scores.std(axis=0)
  z = (scores - exam_means) / exam_stds
  best = z.argmax(axis=1)
  print(best)
tests: |
  import numpy as np
  m = scores.mean(axis=0); s = scores.std(axis=0); zz = (scores - m) / s
  check(np.allclose(exam_means, m), "exam_means should be the mean of each column.")
  check(np.allclose(exam_stds, s), "exam_stds should be the standard deviation of each column.")
  check(np.shape(z) == (5, 3) and np.allclose(z, zz), "z should have shape (5, 3): (scores - means) / stds.")
  check(np.allclose(z.mean(axis=0), 0), "Each column of z should have mean 0.")
  check(np.array_equal(best, zz.argmax(axis=1)), "best should be the column of each row's largest z value.")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "`scores.mean(axis=0)` gives one value per column."
  - "`(scores - exam_means) / exam_stds` broadcasts the (3,) arrays over every row."
  - "`z.argmax(axis=1)` gives each row's best column."
````

````exercise
title: Order totals with @
prompt: |
  Each row of `orders` is a customer's order: the quantity of each menu item. `prices` holds each item's price. Using matrix multiplication (`@`), compute `totals`, the bill for each customer, then apply a 10% discount to bills of 20 euros or more using `np.where(condition, if_true, if_false)`. Print the final bills rounded to 2 decimals.

  `[ 9.3  16.6  26.73 20.43]`
starter: |
  import numpy as np

  prices = np.array([2.20, 1.80, 3.50, 4.10])   # espresso, croissant, juice, cake
  orders = np.array([[1, 2, 1, 0],
                     [3, 1, 0, 2],
                     [5, 0, 3, 2],
                     [2, 4, 2, 1]])
solution: |
  import numpy as np

  prices = np.array([2.20, 1.80, 3.50, 4.10])   # espresso, croissant, juice, cake
  orders = np.array([[1, 2, 1, 0],
                     [3, 1, 0, 2],
                     [5, 0, 3, 2],
                     [2, 4, 2, 1]])
  totals = orders @ prices
  final = np.where(totals >= 20, totals * 0.9, totals)
  print(final.round(2))
tests: |
  import numpy as np
  check(np.allclose(totals, [9.3, 16.6, 29.7, 22.7]), "totals should be orders @ prices: [9.3, 16.6, 29.7, 22.7].")
  check("@" in source or "dot(" in source, "Use matrix multiplication with @.")
  check(output.strip() == str(np.where(totals >= 20, totals * 0.9, totals).round(2)), "Print the discounted bills rounded to 2 decimals.")
hints:
  - "`orders @ prices`: a (4, 4) matrix times a (4,) vector gives one total per row."
  - "`np.where(totals >= 20, totals * 0.9, totals)` chooses element by element."
````

```quiz
- q: "For an array of shape (4, 3), what is the shape of `a.sum(axis=0)`?"
  options:
    - "`(4,)`"
    - "`(3,)`"
    - "`(4, 3)`"
  answer: 1
  explain: "axis=0 is collapsed: one sum per column."
- q: "Can arrays of shapes (5, 3) and (3,) be added?"
  options:
    - "Yes: the (3,) row is broadcast to every row"
    - "No: the shapes differ"
  answer: 0
  explain: "Compared from the right, 3 matches 3, and the missing dimension is stretched."
- q: "What is `np.array([1, 2]) @ np.array([3, 4])`?"
  options:
    - "`array([3, 8])`"
    - "`11`"
    - "An error"
  answer: 1
  explain: "The dot product: 1×3 + 2×4 = 11."
```

## Key ideas

- Arithmetic, comparisons and ufuncs (`np.sqrt`, `np.exp`, …) work element-wise.
- Aggregations take an `axis`: the named axis disappears.
- Broadcasting stretches compatible shapes (compare from the right: equal or 1).
- `@` multiplies matrices; it is the core operation of machine learning.
