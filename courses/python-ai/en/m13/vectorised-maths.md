---
title: Vectorised maths
status: published
packages: [numpy]
description: Do maths on whole arrays with no loops. Combine arrays number by number, add up rows or columns with axis, stretch small arrays with broadcasting, and multiply with the dot product and the @ operator.
objectives:
  - "Combine arrays of the same shape number by number, and use NumPy maths functions"
  - "Add up, average and find the biggest along a chosen axis"
  - "Predict when broadcasting works, and use it to combine a table with a row or a column"
  - "Work out a dot product by hand, and use @ for matrix multiplication"
---
Imagine a teacher with thirty pupils, each holding a card with a number on it. The teacher wants every pupil to add 5 to their number. One way is to walk to each desk in turn and say "add 5". A much quicker way is to stand at the front and say, once: "**Everyone**, add 5 to your number!" All thirty pupils do it at the same moment.

A Python loop is the teacher walking from desk to desk. NumPy is the teacher speaking to the whole class at once. In the last lesson you saw that `prices * 2` doubles every price. In this lesson you will learn the whole toolkit of whole-array maths, including two operations that sit at the very heart of machine learning: **broadcasting** and **matrix multiplication**.

## Number by number

When two arrays have the **same shape**, maths between them works **number by number**: the first with the first, the second with the second, and so on. This is called an **element-wise** operation (an **element** is one item of an array).

Think of a shopping receipt. Each line has a price and a quantity:

```python run
import numpy as np

price = np.array([1.20, 3.50, 0.80])     # bread, cheese, apples
quantity = np.array([2, 1, 3])

lines = price * quantity
print(lines)
print(lines.sum())
```

`price * quantity` multiplies 1.20 × 2, 3.50 × 1 and 0.80 × 3, all at once, giving each line's cost. `.sum()` adds them up for the total. Every maths sign works this way: `+`, `-`, `*`, `/`, `//`, `%` and `**`.

Comparisons work number by number too, and give an array of `True` and `False`:

```python run
import numpy as np

price = np.array([1.20, 3.50, 0.80])
print(price > 1)
print(price == 0.80)
```

These True/False arrays are very powerful. You will use them to pick out data in the next lesson.

## NumPy's maths functions

The `math` module from Module 9 works on one number at a time. NumPy has its own versions that work on **every** number in an array. They are called **universal functions**:

```python run
import numpy as np

x = np.array([1.0, 4.0, 9.0, 16.0])
print(np.sqrt(x))                  # square root of each
print(np.round(x / 3, 2))          # round each to 2 decimals
print(np.abs(np.array([-3, 2, -1])))
print(np.maximum(x, 5))            # each number, but at least 5
print(np.minimum(x, 5))            # each number, but at most 5
```

`np.maximum(x, 5)` compares every number with 5 and keeps the bigger one. It is a quick way to put a floor under values, for example to make sure no score goes below zero.

## Adding up along an axis

Functions like `sum`, `mean`, `min`, `max` and `argmax` (the **position** of the biggest) squash many numbers into one. On a table, you can choose **which direction** to squash, with the `axis` argument.

Here are a café's sales for three days:

```python run
import numpy as np

#                hot choc  croissant  juice
sales = np.array([[12,       7,         3],    # Monday
                  [15,       9,         4],    # Tuesday
                  [11,       6,         6]])   # Wednesday

print(sales.sum())           # everything: one number
print(sales.sum(axis=0))     # down each column: total per product
print(sales.sum(axis=1))     # across each row: total per day
print(sales.argmax(axis=1))  # each day's best seller (its column)
```

Picture the table made of soft clay:

- `axis=0` squashes it **downwards**: each column is pressed into one number. The rows disappear, and you get one answer per **column** (per product): `[38 22 13]`.
- `axis=1` squashes it **sideways**: each row is pressed into one number. The columns disappear, and you get one answer per **row** (per day): `[22 28 23]`.

A good way to remember it: **the axis you name is the one that disappears**. A table of shape (3, 3) summed with `axis=0` has shape (3,).

`argmax(axis=1)` gives `[0 0 0]`: hot chocolate (column 0) was the best seller every day.

## Broadcasting: stretching a small array

What if the arrays have **different** shapes? Often NumPy can still combine them, by **stretching** the smaller one to fit. This is called **broadcasting**.

You have already used the simplest case: an array and a single number. In `price * 2`, the 2 is stretched into `[2, 2, 2]` to match the prices.

More useful: combining a table with a **row**. Each column of `sales` is one product, so a row of three prices, one per product, can be applied to every day at once:

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
prices = np.array([2.50, 1.80, 3.00])    # one price per product (column)

money = sales * prices                    # the row is used for every row
print(money)
print(money.sum(axis=1))                  # takings per day
```

NumPy acts as if the price row were copied down three times, to make a (3, 3) table, then multiplies number by number. (It does not really make the copies, which is why it stays fast.)

And a **column**? To apply one number per **row**, the small array must be a column: shape (3, 1). Here, we divide each day's sales by that day's total, to see what share of the day each product was:

```python run
import numpy as np

sales = np.array([[12, 7, 3],
                  [15, 9, 4],
                  [11, 6, 6]])
day_totals = sales.sum(axis=1, keepdims=True)
print(day_totals)
print(day_totals.shape)
print(np.round(sales / day_totals * 100, 1))
```

`keepdims=True` keeps the squashed axis with a size of 1, so the result is a column of shape (3, 1) instead of a row of shape (3,). Each row of the table is then divided by its own total: on Monday, hot chocolate was 12 ÷ 22 = 54.5% of sales.

### The broadcasting rule

How does NumPy decide whether two shapes fit? It lines them up **from the right**, and compares each pair of sizes. Two sizes fit if they are **equal**, or if one of them is **1** (or missing). A size of 1 is stretched to match the other:

| Shape A | Shape B | Fits? | Result |
|---|---|---|---|
| (3, 3) | (3,) | yes: 3 and 3 | (3, 3), the row repeated down |
| (3, 3) | (3, 1) | yes: 3 and 1, 3 and 3 | (3, 3), the column repeated across |
| (3, 1) | (2,) | yes: 1 and 2, 3 and missing | (3, 2) |
| (3, 3) | (2,) | **no**: 3 and 2 | an error |

The third line is surprising, so let us see it. A column of three numbers plus a row of two numbers makes a whole table:

```python run
import numpy as np

column = np.array([[1], [2], [3]])     # shape (3, 1)
row = np.array([10, 20])               # shape (2,)
print(column + row)
```

The column is stretched across, the row is stretched down, and every pair is added: 1 + 10, 1 + 20, 2 + 10, 2 + 20, 3 + 10, 3 + 20. This trick makes a times table in one line:

```python run
import numpy as np

n = np.arange(1, 6)
print(n.reshape(5, 1) * n)
```

When shapes do not fit, NumPy tells you:

```python run error
import numpy as np

table = np.ones((3, 3))
print(table + np.array([1, 2]))
```

## The dot product

Go back to the shopping receipt. To get the total, we multiplied each price by its quantity, then added everything up. That two-step move, **multiply pairs, then add**, is so common that it has its own name: the **dot product**.

- in words: multiply the first numbers together, the second numbers together, and so on, then add up all the results;
- in numbers: quantities [2, 1, 3] and prices [1.20, 3.50, 0.80] give 2 × 1.20 + 1 × 3.50 + 3 × 0.80 = 2.40 + 3.50 + 2.40 = 8.30;
- in Python, with the `@` operator:

```python run
import numpy as np

quantity = np.array([2, 1, 3])
price = np.array([1.20, 3.50, 0.80])
print(quantity @ price)
print((quantity * price).sum())
```

Both lines give 8.3 (up to tiny float rounding). `@` is just faster and shorter.

## Matrix multiplication

Now imagine **several** customers, each with their own order. Put the orders in a table, one row per customer and one column per item. Then `orders @ prices` works out every customer's bill in one go: each row of the table is dotted with the prices.

```python run
import numpy as np

prices = np.array([1.20, 3.50, 0.80])        # bread, cheese, apples
orders = np.array([[2, 1, 3],                # Mia
                   [0, 2, 1],                # Leo
                   [1, 0, 6]])               # Ava
print(orders @ prices)
```

Mia: 2 × 1.20 + 1 × 3.50 + 3 × 0.80 = 8.30. Leo: 0 + 7.00 + 0.80 = 7.80. Ava: 1.20 + 0 + 4.80 = 6.00.

This is **matrix multiplication** (a **matrix** is a two-dimensional array of numbers). For a table times a table, each number in the result is the dot product of one **row** of the first with one **column** of the second. The rule for shapes: the number of **columns** of the first must equal the number of **rows** of the second. A (3, 3) table times 3 prices gives 3 bills.

Why does this matter so much? Because a layer of a **neural network**, which you will build in Module 16, is mostly one big `@`: inputs times weights. Fast matrix multiplication is the reason AI can run at all.

Be careful not to mix up `*` and `@`. `*` multiplies number by number and keeps the shape. `@` multiplies **and adds up**:

```python run
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
print(a * b)      # [4 10 18]
print(a @ b)      # 4 + 10 + 18 = 32
```

## Choosing with np.where

One more tool. `np.where(condition, if_true, if_false)` builds a new array by choosing, number by number, from two options. It is the whole-array version of `if` and `else`:

```python run
import numpy as np

bills = np.array([8.30, 25.00, 6.00, 31.50])
discounted = np.where(bills >= 20, bills * 0.9, bills)
print(discounted)
```

Wherever a bill is 20 or more, it takes 90% of the bill (a 10% discount); everywhere else, it keeps the bill as it is.

## Common mistakes

**Mixing up `axis=0` and `axis=1`.** The axis you name disappears. `axis=0` gives one answer per column; `axis=1` one answer per row.

**Shapes that do not fit.** Line the shapes up from the right: each pair must be equal, or one of them 1. Use `reshape` or `keepdims=True` to make a column.

**Using `*` when you mean `@`.** `*` keeps every product separate; `@` adds them up.

**Using a loop out of habit.** If you are looping over the numbers of an array, look for the NumPy way: it is shorter and much faster.

## Your turn

```exercise
title: The shopping receipt
prompt: |
  `prices` and `quantities` describe a shopping basket. Without loops, compute:

  - `lines`: the cost of each line of the receipt;
  - `total`: the total cost, rounded to 2 decimals (a float);
  - `priciest`: the **name** of the item with the most expensive line, using `argmax`.

  Print `total` and `priciest`: `10.7 cheese`
starter: |
  import numpy as np

  items = np.array(["bread", "cheese", "apples", "milk"])
  prices = np.array([1.20, 3.50, 0.80, 2.40])
  quantities = np.array([2, 1, 3, 1])
solution: |
  import numpy as np

  items = np.array(["bread", "cheese", "apples", "milk"])
  prices = np.array([1.20, 3.50, 0.80, 2.40])
  quantities = np.array([2, 1, 3, 1])
  lines = prices * quantities
  total = round(float(lines.sum()), 2)
  priciest = items[lines.argmax()]
  print(total, priciest)
tests: |
  import numpy as np
  check(defined("lines") and np.allclose(lines, [2.4, 3.5, 2.4, 2.4]), "lines should be prices * quantities: [2.4, 3.5, 2.4, 2.4].")
  check(defined("total") and total == 10.7, "total should be 10.7.")
  check(defined("priciest") and priciest == "cheese", "The most expensive line is the cheese.")
  check(output.strip() == "10.7 cheese", "Print total and priciest: 10.7 cheese")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "lines = prices * quantities works number by number."
  - "round(float(lines.sum()), 2) gives the total as an ordinary float."
  - "lines.argmax() is the position of the biggest line; use it as an index into items."
```

```exercise
title: Times table by broadcasting
prompt: |
  Make `table`, a 10 × 10 times table, where `table[r, c]` is (r + 1) × (c + 1), **with no loops**: multiply a column of the numbers 1 to 10 (shape `(10, 1)`) by a row of the numbers 1 to 10 (shape `(10,)`).

  Then print `table[6, 7]` (7 × 8) and the shape of `table`.
starter: |
  import numpy as np
solution: |
  import numpy as np

  numbers = np.arange(1, 11)
  table = numbers.reshape(10, 1) * numbers
  print(table[6, 7])
  print(table.shape)
tests: |
  import numpy as np
  check(defined("table") and isinstance(table, np.ndarray) and table.shape == (10, 10), "table should have shape (10, 10).")
  check(table[0, 0] == 1 and table[9, 9] == 100 and table[2, 4] == 15 and table[6, 7] == 56, "table[r, c] should be (r + 1) × (c + 1).")
  check(output_lines == ["56", "(10, 10)"], "Print table[6, 7], then table.shape.")
  check("for " not in source, "Use broadcasting, not loops.")
hints:
  - "numbers = np.arange(1, 11) gives 1 to 10."
  - "numbers.reshape(10, 1) is a column. A column times a row makes a whole table."
```

```exercise
title: Each day's share
prompt: |
  `sales` holds a café's sales: one row per day, one column per product. Without loops, compute:

  - `per_product`: the total of each product over all days;
  - `per_day`: the total of each day, as a **column** of shape `(4, 1)` (use `keepdims=True`);
  - `share`: each sale as a percentage of its day's total, rounded to 1 decimal, using broadcasting;
  - `best_day`: the position (0 to 3) of the day with the biggest total.

  Print `share`.
starter: |
  import numpy as np

  sales = np.array([[12, 7, 3],
                    [15, 9, 4],
                    [11, 6, 6],
                    [20, 10, 10]])
solution: |
  import numpy as np

  sales = np.array([[12, 7, 3],
                    [15, 9, 4],
                    [11, 6, 6],
                    [20, 10, 10]])
  per_product = sales.sum(axis=0)
  per_day = sales.sum(axis=1, keepdims=True)
  share = np.round(sales / per_day * 100, 1)
  best_day = int(per_day.argmax())
  print(share)
tests: |
  import numpy as np
  check(defined("per_product") and np.array_equal(per_product, [58, 32, 23]), "per_product should be the column totals: [58, 32, 23].")
  check(defined("per_day") and np.shape(per_day) == (4, 1) and per_day.ravel().tolist() == [22, 28, 23, 40], "per_day should be a (4, 1) column: [[22], [28], [23], [40]].")
  check(defined("share") and np.shape(share) == (4, 3) and np.allclose(share, np.round(sales / sales.sum(axis=1, keepdims=True) * 100, 1)), "share should be each sale divided by its day's total, times 100, rounded to 1 decimal.")
  check(np.allclose(share[3], [50.0, 25.0, 25.0]), "On the last day, the shares are 50%, 25% and 25%.")
  check(defined("best_day") and best_day == 3, "The best day is the last one, position 3.")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "axis=0 gives one answer per column; axis=1 one answer per row."
  - "sales.sum(axis=1, keepdims=True) keeps a column shape, so sales / per_day divides each row by its own total."
  - "per_day.argmax() gives the position of the biggest day."
```

```exercise
title: Order totals with @
prompt: |
  Each row of `orders` is one customer's order: how many of each menu item they bought. `prices` holds each item's price. Using matrix multiplication (`@`), compute `totals`, the bill for each customer. Then give a 10% discount on bills of 20 euros or more with `np.where`, and print the final bills rounded to 2 decimals:

  `[ 9.3  16.6  26.73 20.43]`
starter: |
  import numpy as np

  prices = np.array([2.20, 1.80, 3.50, 4.10])   # hot chocolate, croissant, juice, cake
  orders = np.array([[1, 2, 1, 0],
                     [3, 1, 0, 2],
                     [5, 0, 3, 2],
                     [2, 4, 2, 1]])
solution: |
  import numpy as np

  prices = np.array([2.20, 1.80, 3.50, 4.10])   # hot chocolate, croissant, juice, cake
  orders = np.array([[1, 2, 1, 0],
                     [3, 1, 0, 2],
                     [5, 0, 3, 2],
                     [2, 4, 2, 1]])
  totals = orders @ prices
  final = np.where(totals >= 20, totals * 0.9, totals)
  print(final.round(2))
tests: |
  import numpy as np
  check(defined("totals") and np.allclose(totals, [9.3, 16.6, 29.7, 22.7]), "totals should be orders @ prices: [9.3, 16.6, 29.7, 22.7].")
  check("@" in source, "Use matrix multiplication with @.")
  check(output.strip() == "[ 9.3  16.6  26.73 20.43]", "Print the discounted bills rounded to 2 decimals.")
hints:
  - "orders @ prices: each row of orders is dotted with the prices, giving one bill per customer."
  - "np.where(totals >= 20, totals * 0.9, totals) chooses number by number."
  - "final.round(2) rounds every bill."
```

```quiz
- q: "What does `print(np.array([2, 4, 6]) * 3 - 1)` show?"
  options:
    - "`[ 5 11 17]`"
    - "`[2, 4, 6, 2, 4, 6, 2, 4, 6]` minus 1"
    - "`[6 12 18 -1]`"
  answer: 0
  explain: "Each number is tripled, then 1 is taken away: 5, 11, 17."
- q: "`a = np.array([[1, 5], [2, 6]])`. What is `a.sum(axis=0)`?"
  options:
    - "`[6 8]`"
    - "`[ 3 11]`"
    - "`14`"
  answer: 1
  explain: "axis=0 squashes downwards: one sum per column, 1 + 2 and 5 + 6."
- q: "For an array of shape (4, 3), what is the shape of `a.mean(axis=1)`?"
  options:
    - "`(4,)`"
    - "`(3,)`"
    - "`(4, 3)`"
  answer: 0
  explain: "The axis you name disappears: axis 1 (the columns) goes, leaving one answer per row."
- q: "What is the shape of `np.array([[1], [2], [3]]) + np.array([100, 200])`?"
  options:
    - "`(3,)`"
    - "`(3, 2)`"
    - "An error"
  answer: 1
  explain: "A (3, 1) column and a (2,) row broadcast to a (3, 2) table: every pair is added."
- q: "Can arrays of shapes (3, 3) and (2,) be added?"
  options:
    - "Yes, the 2 is stretched"
    - "No: lined up from the right, 3 and 2 are different and neither is 1"
    - "Only with @"
  answer: 1
  explain: "Sizes must be equal, or one of them must be 1."
- q: "What is `np.array([1, 2, 3]) @ np.array([4, 5, 6])`?"
  options:
    - "`[4 10 18]`"
    - "`32`"
    - "`15`"
  answer: 1
  explain: "The dot product: 1 × 4 + 2 × 5 + 3 × 6 = 4 + 10 + 18 = 32."
```

## Key ideas

- Maths between arrays of the same shape works **element by element**. Comparisons give arrays of True and False.
- NumPy's **universal functions** (`np.sqrt`, `np.round`, `np.abs`, `np.maximum`, ...) work on every number.
- `sum`, `mean`, `max`, `argmax` and friends take an `axis`: **the axis you name disappears**. `axis=0` gives one answer per column, `axis=1` one per row.
- **Broadcasting** stretches a smaller array to fit. Line the shapes up from the right: each pair must be equal or contain a 1. Use `keepdims=True` or `reshape` to make a column.
- The **dot product** multiplies pairs and adds them up; `@` does it. `table @ vector` gives one dot product per row. Neural networks are built on it.
- `np.where(condition, a, b)` chooses number by number.

## New words

- **Element**: one item of an array.
- **Element-wise**: working on each pair of matching items separately.
- **Universal function**: a NumPy function that works on every element of an array.
- **Axis**: one direction of an array; `axis=0` runs down the rows, `axis=1` across the columns.
- **Broadcasting**: NumPy stretching a smaller array to match a bigger one.
- **Dot product**: multiplying matching pairs of numbers and adding up the results.
- **Matrix**: a two-dimensional array of numbers.
- **Matrix multiplication**: combining two matrices so that each result is the dot product of a row and a column; written `@`.
