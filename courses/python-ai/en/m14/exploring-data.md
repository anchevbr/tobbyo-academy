---
title: Exploring and summarising
status: published
packages: [numpy]
description: Explore a clean dataset by asking questions, group and aggregate with np.unique and np.bincount, build pivot tables, compare groups fairly, and look at patterns over time.
objectives:
  - "Turn vague curiosity into specific questions the data can answer"
  - "Group and aggregate columns with np.unique and np.bincount"
  - "Build a pivot table and compare groups fairly using rates, not just totals"
---
With clean data, the real work begins: finding out what it says. Good exploration starts with **questions**. "What's in the data?" is too vague to answer; "Which product category brings in the most revenue?", "When is the café busiest?" and "Do weekend customers spend more per order?" are questions a table can answer.

## Group and aggregate

"Revenue per category" means: split the rows into groups by category, then add up each group. With NumPy, `np.unique` finds the groups and numbers each row by its group, and `np.bincount` adds up values per group number:

```python run
import numpy as np

category = np.array(["coffee", "bakery", "coffee", "tea", "bakery", "coffee"])
revenue = np.array([4.40, 1.80, 3.10, 2.00, 5.20, 6.60])

groups, group_of_row = np.unique(category, return_inverse=True)
print(groups)
print(group_of_row)                                   # which group each row belongs to
totals = np.bincount(group_of_row, weights=revenue)   # sum of revenue per group
counts = np.bincount(group_of_row)                    # number of rows per group
for g, t, c in zip(groups, totals, counts):
    print(f"{g:<8}{t:7.2f} from {c} orders, {t / c:.2f} per order")
```

This "split, apply, combine" pattern is the most common operation in data analysis; in pandas it is called `groupby`.

## Pivot tables

A **pivot table** groups by two things at once, such as day and category, and arranges the results as a grid:

```python run
import numpy as np

day = np.array(["Mon", "Mon", "Tue", "Tue", "Tue", "Wed", "Wed"])
category = np.array(["coffee", "bakery", "coffee", "coffee", "tea", "bakery", "coffee"])
revenue = np.array([4.4, 1.8, 3.1, 6.6, 2.0, 5.2, 2.2])

days, d = np.unique(day, return_inverse=True)
cats, c = np.unique(category, return_inverse=True)
grid = np.zeros((len(days), len(cats)))
np.add.at(grid, (d, c), revenue)        # add each revenue into its (day, category) cell

print("     " + "".join(f"{x:>8}" for x in cats))
for name, row in zip(days, grid):
    print(f"{name:<5}" + "".join(f"{v:8.2f}" for v in row))
print("total" + "".join(f"{v:8.2f}" for v in grid.sum(axis=0)))
```

`np.add.at` adds values into positions, correctly handling repeated positions (an ordinary `grid[d, c] += revenue` would not).

## Compare fairly: rates, not just totals

Totals depend on how many there are. If weekends have more orders, weekend revenue will be higher even if each customer spends less. To compare groups of different sizes, use **rates**: per order, per customer, per hour.

```python run
import numpy as np

weekend = np.array([False, False, True, True, True, False, True, True])
order_value = np.array([4.4, 6.2, 3.1, 3.6, 2.8, 5.5, 3.3, 4.0])

for label, mask in [("weekday", ~weekend), ("weekend", weekend)]:
    v = order_value[mask]
    print(f"{label}: {mask.sum()} orders, total {v.sum():.2f}, average {v.mean():.2f}, median {np.median(v):.2f}")
```

The weekend makes more money in total, from more orders, but each order is smaller. Both statements are true; which matters depends on the question. Always say how many observations a number is based on: an average of 3 orders deserves much less confidence than an average of 300.

## Patterns over time

Times and dates can be turned into numbers and grouped like any other column:

```python run
import numpy as np

times = np.array(["08:15", "08:40", "09:05", "12:30", "12:45", "13:10", "08:55", "17:20"])
hours = np.array([int(t[:2]) for t in times])
counts = np.bincount(hours, minlength=24)
for h in range(8, 18):
    print(f"{h:02}:00 {'█' * counts[h]}")
```

````exercise
title: What sells, and when
prompt: |
  `sales.csv` is already clean. Load it into NumPy columns and answer, without loops over the rows:

  - `by_category`: a dictionary from category to total revenue (quantity × unit price), rounded to 2 decimals;
  - `best_category`: the category with the highest revenue;
  - `busiest_hour`: the hour (an int) with the most **orders** (rows);
  - `weekend_avg` and `weekday_avg`: the average revenue per order on weekend and weekday dates (2 decimals). Weekend means Saturday or Sunday.

  Print `best_category` and `busiest_hour`.
files:
  sales.csv: |
    date,time,item,category,quantity,unit_price
    2026-11-20,08:10,espresso,coffee,2,2.20
    2026-11-20,08:35,croissant,bakery,1,1.80
    2026-11-20,12:20,tea,tea,1,2.00
    2026-11-20,08:50,cappuccino,coffee,1,3.10
    2026-11-21,09:15,lemon cake,bakery,2,4.10
    2026-11-21,09:40,espresso,coffee,1,2.20
    2026-11-21,13:05,orange juice,drinks,2,3.50
    2026-11-22,10:30,cinnamon roll,bakery,3,2.60
    2026-11-22,08:20,espresso,coffee,1,2.20
    2026-11-23,08:45,flat white,coffee,1,3.20
    2026-11-23,12:10,croissant,bakery,2,1.80
    2026-11-23,08:05,tea,tea,2,2.00
starter: |
  import csv
  import numpy as np
  from datetime import date
solution: |
  import csv
  import numpy as np
  from datetime import date

  with open("sales.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))

  category = np.array([r["category"] for r in rows])
  revenue = np.array([int(r["quantity"]) * float(r["unit_price"]) for r in rows])
  hour = np.array([int(r["time"][:2]) for r in rows])
  weekend = np.array([date.fromisoformat(r["date"]).weekday() >= 5 for r in rows])

  groups, idx = np.unique(category, return_inverse=True)
  totals = np.bincount(idx, weights=revenue)
  by_category = {str(g): round(float(t), 2) for g, t in zip(groups, totals)}
  best_category = str(groups[totals.argmax()])
  busiest_hour = int(np.bincount(hour).argmax())
  weekend_avg = round(float(revenue[weekend].mean()), 2)
  weekday_avg = round(float(revenue[~weekend].mean()), 2)
  print(best_category, busiest_hour)
tests: |
  check(by_category == {"bakery": 21.4, "coffee": 15.1, "drinks": 7.0, "tea": 6.0}, "by_category should be {'bakery': 21.4, 'coffee': 15.1, 'drinks': 7.0, 'tea': 6.0}, got " + str(by_category))
  check(best_category == "bakery", "bakery has the highest revenue.")
  check(busiest_hour == 8, "Most orders were placed in the 8 o'clock hour.")
  check(weekend_avg == 5.48 and weekday_avg == 3.16, "weekend_avg should be 5.48 and weekday_avg 3.16 (got {} and {}).".format(weekend_avg, weekday_avg))
  check(output.split() == ["bakery", "8"], "Print best_category and busiest_hour.")
hints:
  - "Build NumPy columns for category, revenue, hour and a weekend mask (weekday() is 5 or 6 at the weekend)."
  - "`np.unique(category, return_inverse=True)` then `np.bincount(idx, weights=revenue)` gives revenue per category."
  - "`np.bincount(hour).argmax()` is the hour with the most rows."
````

```quiz
- q: "Weekend revenue is twice weekday revenue. What can you conclude about weekend customers?"
  options:
    - "They spend twice as much each"
    - "Nothing yet: compare revenue per order (and the number of orders) before drawing conclusions"
    - "They prefer coffee"
  answer: 1
  explain: "Totals mix 'how many' with 'how much each'; use rates for fair comparisons."
- q: "What does `np.bincount([0, 2, 2, 1], weights=[5, 1, 1, 3])` return?"
  options:
    - "`[5, 3, 2]`"
    - "`[1, 1, 2]`"
    - "`[5, 1, 1, 3]`"
  answer: 0
  explain: "It sums the weights per index: index 0 → 5, index 1 → 3, index 2 → 1 + 1."
```

## Key ideas

- Start from specific questions, not "what's in the data?".
- Group and aggregate: `np.unique(..., return_inverse=True)` + `np.bincount(..., weights=...)`.
- Pivot tables group by two columns at once (`np.add.at` into a grid).
- Compare groups with rates and averages, and always report how many observations they rest on.
