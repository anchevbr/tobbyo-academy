---
title: Tabular data
status: published
packages: [numpy]
description: Represent tables as rows or as columns, load a CSV into NumPy columns, select, filter and sort rows with masks and argsort, and add computed columns.
objectives:
  - "Choose between row-based and column-based representations of a table"
  - "Load a CSV into named NumPy columns"
  - "Filter, sort and add columns to a table without loops"
---
Most real data is a **table**: rows are records (an order, a patient visit, a sensor reading) and columns are attributes (date, amount, category). This module takes a table through the full journey: loading, cleaning, exploring and presenting. You will build the operations from the tools you know, so that you understand exactly what data libraries do for you.

## Rows or columns?

There are two natural ways to hold a table in Python:

```python run
# row-based: a list of dictionaries, one per record
rows = [
    {"item": "espresso", "price": 2.20, "qty": 3},
    {"item": "croissant", "price": 1.80, "qty": 2},
    {"item": "juice", "price": 3.50, "qty": 1},
]
print(rows[1])                       # one whole record

# column-based: a dictionary of columns
cols = {
    "item": ["espresso", "croissant", "juice"],
    "price": [2.20, 1.80, 3.50],
    "qty": [3, 2, 1],
}
print(cols["price"])                 # one whole column
```

Rows are convenient for reading and writing records one at a time. **Columns** are better for analysis, because most questions are about columns ("total quantity", "average price"), and a column of numbers can be a NumPy array, ready for vectorised maths. Data analysis libraries store tables by column for exactly this reason.

## Loading a CSV into columns

```python run
import csv
import numpy as np

with open("sales.csv", "w", encoding="utf-8") as f:
    f.write("date,item,price,qty\n2026-11-23,espresso,2.20,3\n2026-11-23,croissant,1.80,2\n"
            "2026-11-24,juice,3.50,1\n2026-11-24,espresso,2.20,5\n2026-11-25,cake,4.10,2\n")

with open("sales.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

table = {
    "date": np.array([r["date"] for r in rows]),
    "item": np.array([r["item"] for r in rows]),
    "price": np.array([float(r["price"]) for r in rows]),
    "qty": np.array([int(r["qty"]) for r in rows]),
}
for name, column in table.items():
    print(f"{name:<6}{column.dtype}  {column}")
```

Each column now has one type: text columns hold strings, numeric columns hold numbers you can calculate with.

## Selecting, filtering, sorting

Because every column has the same length and order, one mask or one ordering applies to all of them:

```python run
import numpy as np

table = {
    "item": np.array(["espresso", "croissant", "juice", "espresso", "cake"]),
    "price": np.array([2.20, 1.80, 3.50, 2.20, 4.10]),
    "qty": np.array([3, 2, 1, 5, 2]),
}
table["revenue"] = table["price"] * table["qty"]          # a computed column

mask = table["item"] == "espresso"
print(table["revenue"][mask].sum())                       # espresso revenue

order = np.argsort(table["revenue"])[::-1]                # largest revenue first
for i in order[:3]:
    print(table["item"][i], round(table["revenue"][i], 2))

def select(table, mask_or_order):
    """Apply a mask or an ordering to every column."""
    return {name: col[mask_or_order] for name, col in table.items()}

print(select(table, table["qty"] >= 2)["item"])
```

That small `select` function is the heart of filtering and sorting in any table library.

## On your own computer: pandas

In professional work, tables are usually handled with **pandas**, whose `DataFrame` is exactly this idea, a set of named NumPy columns, with hundreds of ready-made operations:

```python
import pandas as pd

df = pd.read_csv("sales.csv")
df["revenue"] = df["price"] * df["qty"]
print(df[df["item"] == "espresso"]["revenue"].sum())
print(df.sort_values("revenue", ascending=False).head(3))
```

pandas is a large download, so this course does the same operations with NumPy, which also shows you what pandas is doing underneath. Everything in this module translates directly.

````exercise
title: Load and filter
prompt: |
  Read `bookings.csv` into a column table `table`: a dictionary mapping each column name to a NumPy array, with `nights` as integers and `rate` as floats. Add a column `"total"` (nights × rate). Then, without loops over the rows:

  - `long_stays`: the guest names with 3 or more nights;
  - `top_guest`: the name of the guest with the largest total.

  Print `top_guest`.
files:
  bookings.csv: |
    guest,room,nights,rate
    Eleni,double,3,95.0
    Marco,single,1,70.0
    Yuki,suite,2,180.0
    Sam,double,5,90.0
    Ana,single,4,65.0
starter: |
  import csv
  import numpy as np
solution: |
  import csv
  import numpy as np

  with open("bookings.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))

  table = {
      "guest": np.array([r["guest"] for r in rows]),
      "room": np.array([r["room"] for r in rows]),
      "nights": np.array([int(r["nights"]) for r in rows]),
      "rate": np.array([float(r["rate"]) for r in rows]),
  }
  table["total"] = table["nights"] * table["rate"]
  long_stays = table["guest"][table["nights"] >= 3]
  top_guest = str(table["guest"][table["total"].argmax()])
  print(top_guest)
tests: |
  import numpy as np
  check(set(table) >= {"guest", "room", "nights", "rate", "total"}, "table should have the four columns plus total.")
  check(table["nights"].dtype.kind == "i" and table["rate"].dtype.kind == "f", "nights should be integers and rate floats.")
  check(np.allclose(table["total"], [285.0, 70.0, 360.0, 450.0, 260.0]), "total should be nights × rate.")
  check(list(long_stays) == ["Eleni", "Sam", "Ana"], "long_stays should be Eleni, Sam and Ana.")
  check(top_guest == "Sam" and output.strip() == "Sam", "Sam's stay has the largest total: print Sam.")
hints:
  - "Read the rows with csv.DictReader, then build one NumPy array per column, converting numbers."
  - "`table[\"guest\"][table[\"nights\"] >= 3]` filters one column by a mask built from another."
  - "`table[\"total\"].argmax()` is the position of the largest total."
````

```quiz
- q: "Why do analysis tools store tables by column?"
  options:
    - "Columns use less disk space"
    - "Most questions are about columns, and a numeric column can be one array for vectorised maths"
    - "Rows cannot hold numbers"
  answer: 1
  explain: "Column storage makes 'sum this column' or 'filter on that column' fast and simple."
- q: "In a column table, how do you keep only the rows where `qty > 2`?"
  options:
    - "Apply the same mask `qty > 2` to every column"
    - "Delete from each list in a loop"
    - "Sort the table"
  answer: 0
  explain: "All columns share the same row order, so one mask filters them all."
```

## Key ideas

- Tables can be rows (list of dicts) or columns (dict of arrays); columns suit analysis.
- Convert each column to the right type when loading.
- One mask or one `argsort` ordering applies to every column of the table.
- pandas DataFrames are this idea, industrial-strength.
