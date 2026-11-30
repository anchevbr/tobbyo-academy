---
title: Tabular data
status: published
packages: [numpy]
description: Store a table as rows or as columns, load a CSV file into NumPy columns, take a first look at a dataset, and filter, sort and add columns to a table without loops.
objectives:
  - "Describe a table as records (rows) and fields (columns), and store it as rows or as columns"
  - "Load a CSV file into a dictionary of NumPy columns, converting the numbers"
  - "Take a first look at a dataset: its size, its columns, its first rows and its distinct values"
  - "Filter, sort and add columns to a whole table with masks and argsort"
---
Picture your class register. Each **line** is one pupil: their name, their age, their house colour, how they get to school. Each **column** is one fact, filled in for every pupil. Everyone has the same columns; only the values differ.

That is a **table**, and it is the most common shape of data in the world. Shop sales, train timetables, football results, hospital visits, weather records and exam marks are all tables. In this module you will take a table on the whole journey a data scientist takes: **load** it, **clean** it, **explore** it, **show** it and draw **honest conclusions** from it.

Data scientists use special words for the two directions of a table:

- A **row** is one **record**: one pupil, one sale, one journey.
- A **column** is one **field** (also called a **variable** or **attribute**): the name, the price, the date.

## Two ways to hold a table

You can store the same table in Python in two ways. Think of a pile of **index cards**, one card per pupil with all their facts on it. Or think of a **spreadsheet's columns**, each holding one fact for everyone.

```python run
# By rows: a list of dictionaries, one per record (the index cards)
rows = [
    {"item": "hot chocolate", "price": 2.20, "qty": 3},
    {"item": "croissant", "price": 1.80, "qty": 2},
    {"item": "juice", "price": 3.50, "qty": 1},
]
print(rows[1])            # one whole record

# By columns: a dictionary of lists, one per field (the spreadsheet columns)
columns = {
    "item": ["hot chocolate", "croissant", "juice"],
    "price": [2.20, 1.80, 3.50],
    "qty": [3, 2, 1],
}
print(columns["price"])   # one whole column
```

Both hold exactly the same information. Which is better?

- **Rows** are handy when you deal with one record at a time: reading a line from a file, adding a new order, printing a receipt.
- **Columns** are better for **analysis**, because most questions are about columns: "what is the total quantity?", "what is the average price?". And a column of numbers can be a NumPy array, ready for all the vectorised maths of Module 13.

That is why data analysis tools store tables by column. In this module, we will usually read rows from a file, then turn them into columns.

## Loading a CSV file into columns

You know CSV files from Module 8. `csv.DictReader` gives each row as a dictionary of **strings**. To analyse the table, turn each column into a NumPy array, converting numbers as you go:

```python run
import csv
import numpy as np

with open("sales.csv", "w", encoding="utf-8") as f:
    f.write("date,item,price,qty\n"
            "2026-11-23,hot chocolate,2.20,3\n"
            "2026-11-23,croissant,1.80,2\n"
            "2026-11-24,juice,3.50,1\n"
            "2026-11-24,hot chocolate,2.20,5\n"
            "2026-11-25,cake,4.10,2\n")

with open("sales.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

table = {
    "date": np.array([r["date"] for r in rows]),
    "item": np.array([r["item"] for r in rows]),
    "price": np.array([float(r["price"]) for r in rows]),
    "qty": np.array([int(r["qty"]) for r in rows]),
}
for name, column in table.items():
    print(f"{name:<6} {column.dtype}  {column}")
```

(The first few lines just create the file, so the example works on its own.) Notice the conversions: `float(...)` for prices and `int(...)` for quantities. Without them, every value would stay a string, and `"10" < "9"` is `True` for strings, because they are compared letter by letter! Each column now has one type, as NumPy arrays always do.

## A first look at a dataset

Before asking any question, look at the data. Professionals always start with the same few checks:

```python run
import numpy as np

table = {
    "date": np.array(["2026-11-23", "2026-11-23", "2026-11-24", "2026-11-24", "2026-11-25"]),
    "item": np.array(["hot chocolate", "croissant", "juice", "hot chocolate", "cake"]),
    "price": np.array([2.20, 1.80, 3.50, 2.20, 4.10]),
    "qty": np.array([3, 2, 1, 5, 2]),
}

n_rows = len(table["item"])
print(n_rows, "rows,", len(table), "columns:", list(table))

print("first rows:")
for i in range(3):
    print("  ", [str(table[name][i]) for name in table])

print("items:", np.unique(table["item"]))
print("qty from", table["qty"].min(), "to", table["qty"].max())
```

1. **How big is it?** How many rows and columns.
2. **What are the columns called?**
3. **What do the first rows look like?** Does anything look strange?
4. **What are the different values** in each text column (`np.unique`)? This is the quickest way to spot typing mistakes like `"Croissant"` and `"croissant "`.
5. **What is the smallest and biggest** value of each number column? A quantity of −1 or a price of 9,999 jumps out at once.

These five checks take a minute and save hours. The next lesson is all about fixing what they find.

## Filtering and sorting a whole table

In a column table, every column has the **same length and the same order**: position 3 of every column is row 3. So **one mask** filters every column at once, and **one ordering** sorts every column at once:

```python run
import numpy as np

table = {
    "item": np.array(["hot chocolate", "croissant", "juice", "hot chocolate", "cake"]),
    "price": np.array([2.20, 1.80, 3.50, 2.20, 4.10]),
    "qty": np.array([3, 2, 1, 5, 2]),
}

# A computed column: one new value for every row
table["revenue"] = table["price"] * table["qty"]

# Filter: the hot chocolate rows only
mask = table["item"] == "hot chocolate"
print(table["revenue"][mask])
print(round(table["revenue"][mask].sum(), 2))

# Sort: biggest revenue first
order = np.argsort(table["revenue"])[::-1]
print(table["item"][order])
print(table["revenue"][order])
```

To filter or sort the **whole** table, apply the same mask or ordering to every column. A tiny function does that:

```python run
import numpy as np

def select(table, rows):
    """Keep the chosen rows (a mask or a list of positions) in every column."""
    return {name: column[rows] for name, column in table.items()}

table = {
    "item": np.array(["hot chocolate", "croissant", "juice", "hot chocolate", "cake"]),
    "qty": np.array([3, 2, 1, 5, 2]),
}
big = select(table, table["qty"] >= 2)
print(big)
by_qty = select(table, np.argsort(table["qty"]))
print(by_qty["item"])
```

This little `select` function is the heart of filtering and sorting in every table library ever written.

## On your own computer: pandas

Professional data scientists usually use a library called **pandas**. Its `DataFrame` is exactly the idea you just built: a set of named NumPy columns that share one row order, plus hundreds of ready-made operations:

```text
import pandas as pd

df = pd.read_csv("sales.csv")
df["revenue"] = df["price"] * df["qty"]
print(df[df["item"] == "hot chocolate"]["revenue"].sum())
print(df.sort_values("revenue", ascending=False).head(3))
```

pandas is a big download, so this course builds the same operations from NumPy. That has a bonus: you will know what pandas is doing underneath, and everything in this module translates directly when you start using it.

## Common mistakes

**Forgetting to convert numbers.** Values from a CSV file are strings. `"10" < "9"` is `True`, and `"2" + "3"` is `"23"`. Convert with `int` or `float`.

**Filtering one column and not the others.** The columns get out of step, and rows get mixed up. Apply the same mask to every column, for example with `select`.

**Sorting one column on its own.** `np.sort(table["price"])` sorts the prices but leaves the items where they were. Use `argsort` and apply the order to every column.

**Skipping the first look.** Check the size, the first rows, the distinct values and the smallest and biggest numbers before you analyse anything.

## Your turn

```exercise
title: Rows into columns
prompt: |
  `rows` is a table stored by rows: a list of dictionaries. Write `to_columns(rows)`, which returns the same table stored by columns: a dictionary from each field name to a **NumPy array** of that field's values, in the same row order. Use the keys of the first row as the field names. (You may assume there is at least one row.)

  Then print the `"score"` column: `[72 91 85]`
starter: |
  import numpy as np

  rows = [
      {"name": "Mia", "house": "red", "score": 72},
      {"name": "Leo", "house": "blue", "score": 91},
      {"name": "Ava", "house": "red", "score": 85},
  ]

  def to_columns(rows):
      pass
solution: |
  import numpy as np

  rows = [
      {"name": "Mia", "house": "red", "score": 72},
      {"name": "Leo", "house": "blue", "score": 91},
      {"name": "Ava", "house": "red", "score": 85},
  ]

  def to_columns(rows):
      return {field: np.array([row[field] for row in rows]) for field in rows[0]}

  table = to_columns(rows)
  print(table["score"])
tests: |
  import numpy as np
  t = to_columns(rows)
  check(isinstance(t, dict) and list(t) == ["name", "house", "score"], "to_columns should return a dictionary with the keys name, house and score, in that order.")
  check(all(isinstance(c, np.ndarray) for c in t.values()), "Every column should be a NumPy array.")
  check(t["name"].tolist() == ["Mia", "Leo", "Ava"] and t["score"].tolist() == [72, 91, 85], "The columns should keep the row order.")
  t2 = to_columns([{"x": 1.5, "y": 2.5}])
  check(t2["x"].tolist() == [1.5] and t2["y"].tolist() == [2.5], "to_columns should work for any field names.")
  check(output.strip() == "[72 91 85]", "Print the score column.")
hints:
  - "The field names are the keys of rows[0]."
  - "For one field: np.array([row[field] for row in rows])."
  - "Put it in a dictionary comprehension: {field: ... for field in rows[0]}"
```

```exercise
title: Load and filter
prompt: |
  Read `bookings.csv` into a column table called `table`: a dictionary from each column name to a NumPy array, with `nights` as ints and `rate` as floats. Add a column `"total"` (nights × rate). Then, with masks and no loops over the rows:

  - `long_stays`: the guest names with 3 or more nights;
  - `top_guest`: the name of the guest with the biggest total.

  Print `top_guest`.
files:
  bookings.csv: |
    guest,room,nights,rate
    Priya,double,3,95.0
    Omar,single,1,70.0
    Lily,suite,2,180.0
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
  check(defined("table") and set(table) >= {"guest", "room", "nights", "rate", "total"}, "table should have the four columns plus total.")
  check(table["nights"].dtype.kind == "i" and table["rate"].dtype.kind == "f", "nights should be ints and rate floats.")
  check(np.allclose(table["total"], [285.0, 70.0, 360.0, 450.0, 260.0]), "total should be nights × rate.")
  check(defined("long_stays") and list(long_stays) == ["Priya", "Sam", "Ana"], "long_stays should be Priya, Sam and Ana.")
  check(defined("top_guest") and top_guest == "Sam" and output.strip() == "Sam", "Sam's stay has the biggest total: print Sam.")
hints:
  - "Read the rows with csv.DictReader, then build one NumPy array per column, converting the numbers."
  - "table[\"guest\"][table[\"nights\"] >= 3] filters one column with a mask made from another."
  - "table[\"total\"].argmax() is the position of the biggest total."
```

```exercise
title: Sort the whole table
prompt: |
  Write `select(table, rows)`, which keeps the chosen rows (a mask or an array of positions) in **every** column, as in the lesson. Then use it with `np.argsort` to make `ranked`: the whole `results` table sorted by `time`, fastest (smallest) first.

  Print the names in `ranked`, then the fastest name and time: `['Zara' 'Ben' 'Nina' 'Max']` and `Zara 12.4`
starter: |
  import numpy as np

  results = {
      "name": np.array(["Max", "Zara", "Ben", "Nina"]),
      "time": np.array([14.1, 12.4, 12.9, 13.6]),
      "age": np.array([11, 12, 11, 12]),
  }

  def select(table, rows):
      pass
solution: |
  import numpy as np

  results = {
      "name": np.array(["Max", "Zara", "Ben", "Nina"]),
      "time": np.array([14.1, 12.4, 12.9, 13.6]),
      "age": np.array([11, 12, 11, 12]),
  }

  def select(table, rows):
      return {name: column[rows] for name, column in table.items()}

  ranked = select(results, np.argsort(results["time"]))
  print(ranked["name"])
  print(ranked["name"][0], ranked["time"][0])
tests: |
  import numpy as np
  check(defined("ranked") and ranked["name"].tolist() == ["Zara", "Ben", "Nina", "Max"], "ranked names should be Zara, Ben, Nina, Max.")
  check(ranked["time"].tolist() == [12.4, 12.9, 13.6, 14.1] and ranked["age"].tolist() == [12, 11, 12, 11], "Every column should be sorted in the same order, so each runner keeps their own time and age.")
  check(results["name"].tolist() == ["Max", "Zara", "Ben", "Nina"], "select should return a new table and leave results as it was.")
  young = select(results, results["age"] == 11)
  check(young["name"].tolist() == ["Max", "Ben"], "select should work with a mask too.")
  check(output_lines == ["['Zara' 'Ben' 'Nina' 'Max']", "Zara 12.4"], "Print the ranked names, then the fastest name and time.")
hints:
  - "select: {name: column[rows] for name, column in table.items()}"
  - "np.argsort(results[\"time\"]) gives the positions from the fastest to the slowest."
```

```exercise
title: First look at a dataset
prompt: |
  Before analysing `pets.csv`, take a first look. Load it into columns (`age` as ints), then compute:

  - `n_rows`: the number of records;
  - `kinds`: the different values of the `kind` column, in alphabetical order, as a NumPy array (`np.unique`);
  - `age_range`: a tuple `(youngest, oldest)` of ints.

  Print the three. Something in the data should look wrong to you: one pet's age is impossible. Then set `suspicious` to the **name** of that pet.
files:
  pets.csv: |
    name,kind,age
    Biscuit,dog,4
    Pepper,cat,7
    Nibbles,rabbit,2
    Shadow,cat,93
    Bubbles,fish,1
    Rocky,dog,11
starter: |
  import csv
  import numpy as np
solution: |
  import csv
  import numpy as np

  with open("pets.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))

  table = {
      "name": np.array([r["name"] for r in rows]),
      "kind": np.array([r["kind"] for r in rows]),
      "age": np.array([int(r["age"]) for r in rows]),
  }
  n_rows = len(table["name"])
  kinds = np.unique(table["kind"])
  age_range = (int(table["age"].min()), int(table["age"].max()))
  print(n_rows)
  print(kinds)
  print(age_range)
  suspicious = str(table["name"][table["age"].argmax()])
tests: |
  import numpy as np
  check(defined("n_rows") and n_rows == 6, "There are 6 records.")
  check(defined("kinds") and list(kinds) == ["cat", "dog", "fish", "rabbit"], "kinds should be the different kinds, in alphabetical order.")
  check(defined("age_range") and tuple(age_range) == (1, 93), "age_range should be (1, 93).")
  check(defined("suspicious") and suspicious == "Shadow", "A 93-year-old cat is impossible: suspicious should be 'Shadow'.")
  check(output_lines[0] == "6" and output_lines[2] == "(1, 93)", "Print n_rows, kinds and age_range.")
hints:
  - "Load the rows with csv.DictReader, and make one NumPy array per column, with int ages."
  - "np.unique(table[\"kind\"]) gives the different kinds, sorted."
  - "The pet with the impossible age has the biggest age: table[\"name\"][table[\"age\"].argmax()]."
```

```quiz
- q: "In a table of sales, what is one row?"
  options:
    - "One field, such as the price of every sale"
    - "One record: everything about a single sale"
    - "The column names"
  answer: 1
  explain: "Rows are records; columns are fields."
- q: "Why do analysis tools store tables by column?"
  options:
    - "Columns use less disk space"
    - "Most questions are about columns, and a column of numbers can be one array for vectorised maths"
    - "Rows cannot hold numbers"
  answer: 1
  explain: "Column storage makes 'add up this column' or 'filter on that column' fast and simple."
- q: "In a column table, how do you keep only the rows where `qty > 2`?"
  options:
    - "Apply the same mask, `qty > 2`, to every column"
    - "Delete items from each list in a loop"
    - "Sort the table"
  answer: 0
  explain: "All columns share the same row order, so one mask filters them all."
- q: "Prices were loaded from a CSV file without converting them. Why is `max(prices)` giving the wrong answer?"
  options:
    - "max does not work on lists"
    - "The prices are strings, which compare letter by letter: '9.50' > '10.00'"
    - "CSV files cannot hold prices"
  answer: 1
  explain: "Values from a CSV file are text until you convert them with float or int."
- q: "What is the quickest way to spot spelling differences such as 'Cat' and 'cat ' in a column?"
  options:
    - "Compute its mean"
    - "List its different values with np.unique"
    - "Sort the other columns"
  answer: 1
  explain: "The distinct values show every variation at once."
```

## Key ideas

- A **table** has **rows** (records) and **columns** (fields). Every row has the same fields.
- Store tables by **rows** (a list of dictionaries) to handle one record at a time, and by **columns** (a dictionary of NumPy arrays) to analyse.
- Values from a CSV file are strings: convert numbers with `int` and `float`.
- Always take a **first look**: size, column names, first rows, distinct values, smallest and biggest numbers.
- One mask or one `argsort` ordering, applied to **every** column, filters or sorts the whole table. That is what pandas does underneath.

## New words

- **Table**: data arranged in rows and columns.
- **Record**: one row of a table, about one thing.
- **Field**: one column of a table, one kind of fact. Also called a variable or an attribute.
- **Dataset**: a collection of data, often one or more tables, used for analysis.
- **pandas**: the most popular Python library for working with tables.
- **DataFrame**: pandas' name for a table made of named columns.
