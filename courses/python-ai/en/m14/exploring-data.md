---
title: Exploring and summarising
status: published
packages: [numpy]
description: Answer questions about a table by splitting it into groups and summarising each group, build two-way pivot tables, compare groups fairly with rates instead of totals, and find patterns over time.
objectives:
  - "Group rows and summarise each group with counts, totals and averages"
  - "Group with NumPy, using np.unique and np.bincount"
  - "Build a pivot table that groups by two things at once"
  - "Compare groups fairly with rates and medians, and always say how many values a number rests on"
---
Tip a big bag of sweets onto the table. Someone asks: "Which colour is there most of?" You would not count the sweets in one long line. You would **sort them into piles** by colour, **count** each pile, and then **compare** the piles.

That three-step move has a name in data science: **split, apply, combine**.

1. **Split** the rows into groups (the piles).
2. **Apply** a summary to each group: count it, add it up, average it.
3. **Combine** the results into a small table of answers.

Almost every question about a dataset works like this: "revenue **per category**", "average mark **per class**", "visitors **per day**", "goals **per player**". In this lesson you will learn to do it by hand with a dictionary, then with NumPy, then in two directions at once, and finally how to compare groups **fairly**.

## Grouping with a dictionary

Here are the points that pupils won for their houses this week. Which house did best?

```python run
houses = ["red", "blue", "red", "green", "blue", "red", "green", "blue"]
points = [12, 7, 9, 15, 10, 6, 11, 8]

groups = {}
for house, p in zip(houses, points):
    groups.setdefault(house, []).append(p)     # split
print(groups)

for house, values in groups.items():           # apply and combine
    print(house, "total", sum(values), "pupils", len(values), "average", round(sum(values) / len(values), 1))
```

`groups.setdefault(house, [])` gives back the list for that house, creating an empty one first if the house is new (you used it to build graphs in Module 12). After the loop, each house has its own pile of points. Then summarising each pile is easy.

Look at the answers. **Red** has the biggest total (27). But **green** has the best average (13.0), from only 2 pupils. Which house "did best"? It depends on the question! We will come back to this.

For simple counting, `Counter` from Module 9 does the split and the count in one step:

```python run
from collections import Counter

houses = ["red", "blue", "red", "green", "blue", "red", "green", "blue"]
print(Counter(houses))
```

## Grouping with NumPy

For big tables, NumPy is much faster. Two functions do the work:

- `np.unique(column, return_inverse=True)` finds the **groups** (the different values, sorted) and also says which group **each row** belongs to, as a number.
- `np.bincount(group_numbers, weights=values)` **adds up** the values for each group number. Without `weights`, it just counts the rows in each group.

```python run
import numpy as np

category = np.array(["drinks", "bakery", "drinks", "tea", "bakery", "drinks"])
revenue = np.array([4.40, 1.80, 3.10, 2.00, 5.20, 6.60])

groups, group_of_row = np.unique(category, return_inverse=True)
print(groups)
print(group_of_row)

totals = np.bincount(group_of_row, weights=revenue)
counts = np.bincount(group_of_row)
for name, total, count in zip(groups, totals, counts):
    print(f"{name:<7} {total:6.2f} from {count} orders, {total / count:.2f} per order")
```

Let us follow it. The groups, sorted, are `bakery` (number 0), `drinks` (1) and `tea` (2). `group_of_row` is `[1 0 1 2 0 1]`: the first row is drinks (1), the second bakery (0), and so on. Then `np.bincount` walks along, adding each row's revenue into its group's box:

| Group | Rows | Total |
|---|---|---|
| 0 bakery | 1.80 + 5.20 | 7.00 |
| 1 drinks | 4.40 + 3.10 + 6.60 | 14.10 |
| 2 tea | 2.00 | 2.00 |

This is exactly what data libraries call **groupby**. In pandas it is one line, `df.groupby("category")["revenue"].sum()`, and now you know what happens inside it.

## Pivot tables: two groups at once

Sometimes you want to group by **two** things: revenue per **day** and per **category**. A **pivot table** puts the answers in a grid, one row per day and one column per category:

```python run
import numpy as np

day = np.array(["Mon", "Mon", "Tue", "Tue", "Tue", "Wed", "Wed"])
category = np.array(["drinks", "bakery", "drinks", "drinks", "tea", "bakery", "drinks"])
revenue = np.array([4.4, 1.8, 3.1, 6.6, 2.0, 5.2, 2.2])

days, d = np.unique(day, return_inverse=True)
cats, c = np.unique(category, return_inverse=True)
grid = np.zeros((len(days), len(cats)))
np.add.at(grid, (d, c), revenue)

print("     " + "".join(f"{name:>8}" for name in cats))
for name, row in zip(days, grid):
    print(f"{name:<5}" + "".join(f"{value:8.2f}" for value in row))
print("total" + "".join(f"{value:8.2f}" for value in grid.sum(axis=0)))
```

`np.add.at(grid, (d, c), revenue)` takes each row's day number and category number as a (row, column) position in the grid, and **adds** that row's revenue there. On Tuesday, two drinks rows (3.10 and 6.60) land in the same cell, which correctly becomes 9.70. (An ordinary `grid[d, c] += revenue` would not add repeated positions correctly: it would keep only one of them. That is why `np.add.at` exists.)

The bottom line adds up each column with `axis=0`, from Module 13, giving each category's total over all days. Pivot tables are one of the most used tools in every office spreadsheet.

## Comparing fairly: rates, not totals

Back to the house points. Red had the biggest **total**, green the best **average**. Both are true, and they answer different questions:

- "Which house earned the most points altogether?" is about **totals**: red.
- "In which house did pupils earn the most, each?" is about **rates**: green.

Totals depend on **how many** there are. A house with more pupils will usually have a bigger total, even if each pupil does less. To compare groups of different sizes fairly, use a **rate**: per pupil, per order, per day, per 1,000 people.

```python run
import numpy as np

weekend = np.array([False, False, True, True, True, False, True, True])
order_value = np.array([4.4, 6.2, 3.1, 3.6, 2.8, 5.5, 3.3, 4.0])

for label, mask in [("weekday", ~weekend), ("weekend", weekend)]:
    values = order_value[mask]
    print(f"{label}: {mask.sum()} orders, total {values.sum():.2f}, "
          f"average {values.mean():.2f}, median {np.median(values):.2f}")
```

The weekend made **more money in total** (from more orders), but each weekend order was **smaller**. Both statements are true. Which one matters depends on the question: the café owner planning staff cares about the total; the owner planning prices cares about the average per order.

Two more rules for fair comparisons:

- **Watch out for outliers.** Remember the rich friend in Module 13: one huge value drags the mean. When a few values are much bigger than the rest, as with salaries or house prices, report the **median** as well.
- **Always say how many.** An average of 3 orders deserves much less trust than an average of 300. "Green's average is 13.0 points (from 2 pupils)" is honest; "Green's average is 13.0 points" hides something.

## Patterns over time

Times and dates are just more columns to group by. To see when a café is busy, take the hour from each time and count the orders per hour:

```python run
import numpy as np

times = np.array(["08:15", "08:40", "09:05", "12:30", "12:45", "13:10", "08:55", "17:20", "12:05"])
hours = np.array([int(t[:2]) for t in times])
counts = np.bincount(hours, minlength=24)
for h in range(8, 18):
    print(f"{h:02}:00 {'#' * counts[h]} {counts[h]}")
```

`t[:2]` takes the first two characters, the hour. `np.bincount(hours, minlength=24)` counts how many orders fall in each hour of the day, from 0 to 23. Two busy times stand out: breakfast and lunch.

The same works for days of the week, with `date.fromisoformat(text).weekday()` from Module 9: 0 is Monday and 6 is Sunday.

## Common mistakes

**Comparing totals of groups with different sizes.** Use a rate (per order, per person) as well.

**Using only the mean when there are outliers.** Report the median too.

**Hiding the group sizes.** Always say how many values each number rests on.

**Using `grid[d, c] += values` for a pivot table.** Repeated positions are added only once. Use `np.add.at`.

**Forgetting that `np.unique` sorts the groups.** The group numbers follow alphabetical order, not the order in the data.

## Your turn

```exercise
title: House points
prompt: |
  Group the `points` by `houses` with a dictionary, then build:

  - `totals`: a dictionary from each house to its total points;
  - `averages`: a dictionary from each house to its average points per pupil, rounded to 1 decimal;
  - `best_total`: the house with the biggest total;
  - `best_average`: the house with the best average.

  Print `best_total` and `best_average`: `red green`
starter: |
  houses = ["red", "blue", "red", "green", "blue", "red", "green", "blue"]
  points = [12, 7, 9, 15, 10, 6, 11, 8]
solution: |
  houses = ["red", "blue", "red", "green", "blue", "red", "green", "blue"]
  points = [12, 7, 9, 15, 10, 6, 11, 8]

  groups = {}
  for house, p in zip(houses, points):
      groups.setdefault(house, []).append(p)

  totals = {house: sum(values) for house, values in groups.items()}
  averages = {house: round(sum(values) / len(values), 1) for house, values in groups.items()}
  best_total = max(totals, key=totals.get)
  best_average = max(averages, key=averages.get)
  print(best_total, best_average)
tests: |
  check(defined("totals") and totals == {"red": 27, "blue": 25, "green": 26}, "totals should be {'red': 27, 'blue': 25, 'green': 26}.")
  check(defined("averages") and averages == {"red": 9.0, "blue": 8.3, "green": 13.0}, "averages should be {'red': 9.0, 'blue': 8.3, 'green': 13.0}.")
  check(defined("best_total") and best_total == "red" and defined("best_average") and best_average == "green", "Red has the biggest total, green the best average.")
  check(output.strip() == "red green", "Print best_total and best_average: red green")
hints:
  - "groups.setdefault(house, []).append(p) builds one list of points per house."
  - "A dictionary comprehension over groups.items() gives the totals and the averages."
  - "max(totals, key=totals.get) gives the key with the biggest value (Module 11)."
```

```exercise
title: Revenue by category with NumPy
prompt: |
  Using `np.unique(..., return_inverse=True)` and `np.bincount` (no loops over the rows), compute:

  - `groups`: the different categories, sorted;
  - `totals`: the total revenue of each category, in the same order;
  - `counts`: the number of orders in each category;
  - `per_order`: the average revenue per order in each category, rounded to 2 decimals.

  Print `groups` and `per_order`.
starter: |
  import numpy as np

  category = np.array(["drinks", "bakery", "drinks", "tea", "bakery", "drinks", "tea", "bakery"])
  revenue = np.array([4.40, 1.80, 3.10, 2.00, 5.20, 6.60, 2.40, 3.00])
solution: |
  import numpy as np

  category = np.array(["drinks", "bakery", "drinks", "tea", "bakery", "drinks", "tea", "bakery"])
  revenue = np.array([4.40, 1.80, 3.10, 2.00, 5.20, 6.60, 2.40, 3.00])
  groups, group_of_row = np.unique(category, return_inverse=True)
  totals = np.bincount(group_of_row, weights=revenue)
  counts = np.bincount(group_of_row)
  per_order = np.round(totals / counts, 2)
  print(groups)
  print(per_order)
tests: |
  import numpy as np
  check(defined("groups") and list(groups) == ["bakery", "drinks", "tea"], "groups should be ['bakery', 'drinks', 'tea'].")
  check(defined("totals") and np.allclose(totals, [10.0, 14.1, 4.4]), "totals should be [10.0, 14.1, 4.4].")
  check(defined("counts") and list(np.asarray(counts)) == [3, 3, 2], "counts should be [3, 3, 2].")
  check(defined("per_order") and np.allclose(per_order, [3.33, 4.7, 2.2]), "per_order should be [3.33, 4.7, 2.2].")
  check("for " not in source, "Use np.unique and np.bincount, not loops.")
hints:
  - "groups, group_of_row = np.unique(category, return_inverse=True)"
  - "np.bincount(group_of_row, weights=revenue) adds up the revenue per group; without weights it counts."
  - "per_order = np.round(totals / counts, 2)"
```

````exercise
title: A pivot table of payments
prompt: |
  Each order has a `day` and a `payment` method. Build `grid`, a pivot table that **counts** the orders, with one row per day (`days`, sorted) and one column per payment method (`methods`, sorted), using `np.unique` and `np.add.at`. Make `grid` an int array.

  Print `grid`:

  ```text
  [[3 1]
   [2 1]]
  ```
starter: |
  import numpy as np

  day = np.array(["Sat", "Sat", "Sun", "Sat", "Sun", "Sun", "Sat"])
  payment = np.array(["card", "cash", "card", "card", "card", "cash", "card"])
solution: |
  import numpy as np

  day = np.array(["Sat", "Sat", "Sun", "Sat", "Sun", "Sun", "Sat"])
  payment = np.array(["card", "cash", "card", "card", "card", "cash", "card"])
  days, d = np.unique(day, return_inverse=True)
  methods, m = np.unique(payment, return_inverse=True)
  grid = np.zeros((len(days), len(methods)), dtype=int)
  np.add.at(grid, (d, m), 1)
  print(grid)
tests: |
  import numpy as np
  check(defined("days") and list(days) == ["Sat", "Sun"] and defined("methods") and list(methods) == ["card", "cash"], "days should be ['Sat', 'Sun'] and methods ['card', 'cash'].")
  check(defined("grid") and np.array_equal(grid, [[3, 1], [2, 1]]), "grid should be [[3 1] [2 1]]: on Saturday 3 card and 1 cash, on Sunday 2 card and 1 cash.")
  check(np.asarray(grid).dtype.kind == "i", "grid should hold ints: use dtype=int.")
  check("add.at" in source, "Use np.add.at to fill the grid.")
hints:
  - "days, d = np.unique(day, return_inverse=True), and the same for payment."
  - "Start with grid = np.zeros((len(days), len(methods)), dtype=int)."
  - "np.add.at(grid, (d, m), 1) adds 1 at each order's (day, method) cell."
````

```exercise
title: What sells, and when
prompt: |
  `sales.csv` is already clean. Load it into NumPy columns, then answer without loops over the rows (a list comprehension to build each column is fine):

  - `by_category`: a dictionary from category to total revenue (quantity × unit price), rounded to 2 decimals;
  - `best_category`: the category with the highest revenue;
  - `busiest_hour`: the hour (an int) with the most **orders** (rows);
  - `weekend_avg` and `weekday_avg`: the average revenue per order on weekend dates and on weekday dates, rounded to 2 decimals. The weekend is Saturday and Sunday.

  Print `best_category` and `busiest_hour`.
files:
  sales.csv: |
    date,time,item,category,quantity,unit_price
    2026-11-20,08:10,hot chocolate,drinks,2,2.20
    2026-11-20,08:35,croissant,bakery,1,1.80
    2026-11-20,12:20,tea,tea,1,2.00
    2026-11-20,08:50,milkshake,drinks,1,3.10
    2026-11-21,09:15,lemon cake,bakery,2,4.10
    2026-11-21,09:40,hot chocolate,drinks,1,2.20
    2026-11-21,13:05,orange juice,juice,2,3.50
    2026-11-22,10:30,cinnamon roll,bakery,3,2.60
    2026-11-22,08:20,hot chocolate,drinks,1,2.20
    2026-11-23,08:45,smoothie,drinks,1,3.20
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

  groups, group_of_row = np.unique(category, return_inverse=True)
  totals = np.bincount(group_of_row, weights=revenue)
  by_category = {str(g): round(float(t), 2) for g, t in zip(groups, totals)}
  best_category = str(groups[totals.argmax()])
  busiest_hour = int(np.bincount(hour).argmax())
  weekend_avg = round(float(revenue[weekend].mean()), 2)
  weekday_avg = round(float(revenue[~weekend].mean()), 2)
  print(best_category, busiest_hour)
tests: |
  check(defined("by_category") and by_category == {"bakery": 21.4, "drinks": 15.1, "juice": 7.0, "tea": 6.0}, "by_category should be {'bakery': 21.4, 'drinks': 15.1, 'juice': 7.0, 'tea': 6.0}, but it is " + str(by_category))
  check(defined("best_category") and best_category == "bakery", "bakery has the highest revenue.")
  check(defined("busiest_hour") and busiest_hour == 8, "Most orders were placed in the 8 o'clock hour.")
  check(defined("weekend_avg") and defined("weekday_avg") and weekend_avg == 5.48 and weekday_avg == 3.16, "weekend_avg should be 5.48 and weekday_avg 3.16 (they are {} and {}).".format(weekend_avg, weekday_avg))
  check(output.split() == ["bakery", "8"], "Print best_category and busiest_hour.")
hints:
  - "Build NumPy columns for category, revenue, hour, and a weekend mask (weekday() is 5 or 6 at the weekend)."
  - "np.unique(category, return_inverse=True), then np.bincount(..., weights=revenue), gives the revenue per category."
  - "np.bincount(hour).argmax() is the hour with the most rows."
```

```quiz
- q: "What are the three steps of 'split, apply, combine'?"
  options:
    - "Split the rows into groups, summarise each group, put the results together"
    - "Split the file, delete the duplicates, combine the columns"
    - "Split each value into digits, add them, combine them"
  answer: 0
  explain: "That is the pattern behind every 'per group' question, called groupby in data libraries."
- q: "What does `np.bincount([0, 2, 2, 1], weights=[5, 1, 1, 3])` give?"
  options:
    - "`[5. 3. 2.]`"
    - "`[1 1 2]`"
    - "`[5 1 1 3]`"
  answer: 0
  explain: "It adds the weights per number: 0 → 5, 1 → 3, 2 → 1 + 1 = 2."
- q: "Weekend revenue is twice weekday revenue. What can you conclude about weekend customers?"
  options:
    - "Each one spends twice as much"
    - "Nothing yet: compare the revenue per order, and the number of orders"
    - "They prefer cake"
  answer: 1
  explain: "Totals mix 'how many' with 'how much each'. Use rates for fair comparisons."
- q: "Six salaries are 28,000, 31,000, 33,000, 36,000, 40,000 and 1,500,000 euros. Which number best describes a typical salary?"
  options:
    - "The mean, 278,000"
    - "The median, 34,500"
    - "The biggest, 1,500,000"
  answer: 1
  explain: "One huge salary drags the mean far up. The median describes a typical person much better."
- q: "Why should a report say how many values an average is based on?"
  options:
    - "Because an average of a few values is much less reliable than an average of many"
    - "Because it makes the report longer"
    - "Because averages are always wrong"
  answer: 0
  explain: "Readers need the group size to know how much to trust the number."
```

## Key ideas

- Most questions about data are **split, apply, combine**: group the rows, summarise each group, collect the answers.
- Group with a dictionary and `setdefault` (or `Counter` for counting), or with NumPy: `np.unique(..., return_inverse=True)` plus `np.bincount(..., weights=...)`.
- A **pivot table** groups by two things at once; fill it with `np.add.at`.
- Totals depend on group sizes. Compare groups fairly with **rates**, use the **median** when there are outliers, and always say **how many** values a number rests on.
- Times and dates are columns too: group by hour or by weekday to find patterns over time.

## New words

- **Split, apply, combine**: grouping rows, summarising each group, and collecting the results.
- **Groupby**: the name data libraries give to split, apply, combine.
- **Aggregate**: to summarise many values with one, such as a sum, a count or a mean.
- **Pivot table**: a grid of summaries, grouped by one thing in the rows and another in the columns.
- **Rate**: an amount per something, such as points per pupil or revenue per order.
