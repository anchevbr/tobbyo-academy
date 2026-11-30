---
title: Cleaning data
status: published
description: Find and fix the problems real datasets contain, inconsistent text, wrong number formats, missing values, duplicates and impossible values, and keep a log of every change.
objectives:
  - "Recognise the common kinds of dirty data"
  - "Decide, for each problem, whether to fix, fill, drop or flag"
  - "Clean data reproducibly, with a log of what was changed"
---
Data scientists often say that most of their time goes into cleaning. Real datasets are typed by people, exported by old systems and merged from several sources. Before any analysis can be trusted, the data must be made consistent, and every change must be deliberate and recorded.

## A gallery of problems

```python run
import csv, io

messy = """order_id,item,quantity,unit_price,payment
101,Espresso,2,2.20,card
102, espresso ,1,"2,20",Card
103,ESPRESSO,,2.20,cash
104,croissant,-1,1.80,card
102, espresso ,1,"2,20",Card
105,croissant,3,1.80,CASH
"""
for row in csv.DictReader(io.StringIO(messy)):
    print(row)
```

Every common problem is here:

| Problem | Example | Usual fix |
|---|---|---|
| inconsistent text | `Espresso`, ` espresso `, `ESPRESSO` | strip spaces, lowercase |
| number formats | `"2,20"` (a decimal comma) | replace `,` with `.` before converting |
| missing values | an empty quantity | drop the row, fill a sensible value, or leave as missing, depending on the question |
| impossible values | quantity `-1` | drop or flag; never silently "correct" |
| duplicates | order 102 twice | keep the first occurrence |
| inconsistent categories | `card`, `Card` | normalise to one spelling |

## Fix, fill, drop or flag

There is no universal right answer, only answers that suit the question.

- **Fix** what is unambiguous: spaces, capitals, decimal commas, date formats.
- **Fill** a missing value only when it can be derived reliably, such as a category from the item name. Filling quantities with an average would invent sales that never happened.
- **Drop** rows that cannot be used for the question, and count them.
- **Flag** suspicious values you are not sure about, and look at them before deciding.

Most importantly, never edit the original file. Write a cleaning program that reads the raw data and produces clean data, so the process can be repeated, checked and corrected.

## A cleaning function

```python run
import csv, io

messy = """order_id,item,quantity,unit_price,payment
101,Espresso,2,2.20,card
102, espresso ,1,"2,20",Card
103,ESPRESSO,,2.20,cash
104,croissant,-1,1.80,card
102, espresso ,1,"2,20",Card
105,croissant,3,1.80,CASH
"""

def clean(rows):
    """Return (clean_rows, log): normalised rows, and counts of what was dropped."""
    cleaned, seen = [], set()
    log = {"duplicate": 0, "bad quantity": 0}
    for row in rows:
        if row["order_id"] in seen:
            log["duplicate"] += 1
            continue
        seen.add(row["order_id"])
        qty = row["quantity"].strip()
        if not qty.isdigit() or int(qty) == 0:     # empty, negative or zero
            log["bad quantity"] += 1
            continue
        cleaned.append({
            "order_id": row["order_id"],
            "item": row["item"].strip().lower(),
            "quantity": int(qty),
            "unit_price": float(row["unit_price"].replace(",", ".")),
            "payment": row["payment"].strip().lower(),
        })
    return cleaned, log

rows, log = clean(csv.DictReader(io.StringIO(messy)))
for r in rows:
    print(r)
print(log)
```

The log matters as much as the data. A report that says "3 of 6 orders were removed: 1 duplicate and 2 with invalid quantities" lets readers judge the result; one that silently drops half the data misleads them.

## Checking the result

After cleaning, check that the data now meets your assumptions. A few `assert` lines turn those assumptions into guarantees:

```python run
rows = [{"item": "espresso", "quantity": 2, "unit_price": 2.2, "payment": "card"},
        {"item": "croissant", "quantity": 3, "unit_price": 1.8, "payment": "cash"}]
assert all(r["quantity"] > 0 for r in rows)
assert all(r["payment"] in {"card", "cash"} for r in rows)
assert all(r["item"] == r["item"].strip().lower() for r in rows)
print("all checks passed")
print(sorted({r["item"] for r in rows}))      # look at the distinct values
```

Listing the distinct values of every text column is the quickest way to spot remaining inconsistencies.

````exercise
title: Clean the orders
prompt: |
  Write `clean(rows)` for the orders in `orders.csv`. It returns `(cleaned, log)`:

  - drop a row whose `order_id` has already been seen (log key `"duplicate"`);
  - drop a row whose quantity is not a whole number of at least 1 (log key `"bad quantity"`);
  - drop a row whose date is neither `YYYY-MM-DD` nor `DD/MM/YYYY` (log key `"bad date"`), and convert `DD/MM/YYYY` dates to `YYYY-MM-DD`;
  - in kept rows: `item` and `payment` stripped and lowercased, `quantity` an `int`, `unit_price` a `float` (decimal commas allowed), and the date in ISO form.

  The checks are applied in that order (a duplicate is logged as a duplicate even if it also has a bad quantity). Then print the number of clean rows and the log.
files:
  orders.csv: |
    order_id,date,item,quantity,unit_price,payment
    201,2026-11-23,Espresso,2,2.20,card
    202,23/11/2026, croissant ,1,"1,80",Card
    203,2026-11-23,ESPRESSO,,2.20,cash
    204,2026-11-24,Tea,-2,2.00,card
    205,24-11-2026,tea,1,2.00,card
    202,23/11/2026, croissant ,1,"1,80",Card
    206,2026-11-24,Lemon Cake,1,"4,10",CASH
    207,2026-11-25,espresso,3,2.20,card
starter: |
  import csv
  from datetime import datetime


  def clean(rows):
      pass
solution: |
  import csv
  from datetime import datetime


  def iso_date(text):
      """Return the date as YYYY-MM-DD, or None if it is in neither accepted format."""
      for fmt in ("%Y-%m-%d", "%d/%m/%Y"):
          try:
              return datetime.strptime(text.strip(), fmt).date().isoformat()
          except ValueError:
              pass
      return None


  def clean(rows):
      cleaned, seen = [], set()
      log = {"duplicate": 0, "bad quantity": 0, "bad date": 0}
      for row in rows:
          if row["order_id"] in seen:
              log["duplicate"] += 1
              continue
          seen.add(row["order_id"])
          qty = row["quantity"].strip()
          if not qty.isdigit() or int(qty) < 1:
              log["bad quantity"] += 1
              continue
          date = iso_date(row["date"])
          if date is None:
              log["bad date"] += 1
              continue
          cleaned.append({
              "order_id": row["order_id"],
              "date": date,
              "item": row["item"].strip().lower(),
              "quantity": int(qty),
              "unit_price": float(row["unit_price"].replace(",", ".")),
              "payment": row["payment"].strip().lower(),
          })
      return cleaned, log


  with open("orders.csv", encoding="utf-8", newline="") as f:
      rows, log = clean(csv.DictReader(f))
  print(len(rows), log)
tests: |
  import csv
  with open("orders.csv", encoding="utf-8", newline="") as f:
      rows, log = clean(csv.DictReader(f))
  check(log == {"duplicate": 1, "bad quantity": 2, "bad date": 1}, "The log should be {'duplicate': 1, 'bad quantity': 2, 'bad date': 1}, got " + str(log))
  check([r["order_id"] for r in rows] == ["201", "202", "206", "207"], "The kept orders should be 201, 202, 206 and 207.")
  r202 = rows[1]
  check(r202["date"] == "2026-11-23" and r202["item"] == "croissant" and r202["payment"] == "card", "Order 202 should have date 2026-11-23, item 'croissant' and payment 'card'.")
  check(rows[2]["unit_price"] == 4.10 and isinstance(rows[2]["unit_price"], float) and rows[2]["item"] == "lemon cake", "Order 206: unit_price 4.1 (from '4,10') and item 'lemon cake'.")
  check(all(isinstance(r["quantity"], int) for r in rows), "quantity should be an int in every clean row.")
  check(output.strip().startswith("4 "), "Print the number of clean rows (4) and the log.")
hints:
  - "Write a helper that tries `datetime.strptime` with each accepted format and returns None if neither works."
  - "`qty.isdigit()` is False for an empty string and for negative numbers."
  - "Check duplicates first, then quantity, then the date, logging each drop."
````

```quiz
- q: "A quantity is missing in a sales record. What is usually the honest choice?"
  options:
    - "Fill it with the average quantity"
    - "Drop the row (or keep it out of quantity totals) and report how many were dropped"
    - "Set it to 1"
  answer: 1
  explain: "Inventing values creates sales that never happened. Exclude and report instead."
- q: "Why clean data with a program instead of editing the file by hand?"
  options:
    - "Programs are faster at typing"
    - "The process can be repeated, checked and corrected, and the raw data stays untouched"
    - "Files cannot be edited"
  answer: 1
  explain: "Reproducible cleaning is part of trustworthy analysis."
```

## Key ideas

- Real data has inconsistent text, odd number formats, gaps, duplicates and impossible values.
- For each problem decide to fix, fill, drop or flag, and log every change.
- Clean with a program from the raw file, never by editing the original.
- Check assumptions after cleaning, and list distinct values to spot leftovers.
