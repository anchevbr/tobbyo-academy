---
title: CSV data
status: published
description: Read and write CSV files with the csv module, use headers with DictReader and DictWriter, convert values, and see why splitting on commas is not enough.
objectives:
  - "Read CSV files with csv.reader and csv.DictReader"
  - "Convert text fields into numbers and handle bad rows"
  - "Write CSV files with csv.writer and csv.DictWriter"
---
**CSV** (comma-separated values) is the plain-text format of spreadsheets. Every spreadsheet program can export it, almost every system can import it, and a great deal of the world's data moves around in it. A CSV file looks like this:

```text
date,item,quantity,price
2026-11-02,espresso,3,2.20
2026-11-02,croissant,2,1.80
```

The first line is usually a **header** naming the columns; each following line is a **row**.

## Why not just split on commas?

```python run
line = '2026-11-02,"Cake, lemon",1,3.50'
print(line.split(","))
```

The item name contains a comma, so CSV puts it in quotes, and a plain `split` breaks it in the wrong place. Real CSV also has quotes inside quotes, line breaks inside fields and different separators. The `csv` module handles all of it.

## Reading rows

```python run
import csv

with open("sales.csv", "w", encoding="utf-8", newline="") as f:
    f.write('date,item,quantity,price\n2026-11-02,espresso,3,2.20\n2026-11-02,"Cake, lemon",1,3.50\n')

with open("sales.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)          # the first row
    print(header)
    for row in reader:
        print(row)
```

Open CSV files with `newline=""`, as the `csv` documentation asks, so that line endings inside quoted fields are handled correctly.

## Rows as dictionaries

`csv.DictReader` uses the header to turn each row into a dictionary, so you refer to columns by name instead of by position. This keeps working if someone adds or reorders columns:

```python run
import csv

with open("sales.csv", "w", encoding="utf-8", newline="") as f:
    f.write("date,item,quantity,price\n2026-11-02,espresso,3,2.20\n2026-11-02,croissant,2,1.80\n2026-11-03,espresso,5,2.20\n")

revenue = {}
with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        amount = int(row["quantity"]) * float(row["price"])
        revenue[row["item"]] = revenue.get(row["item"], 0) + amount
print({k: round(v, 2) for k, v in revenue.items()})
```

Every value comes out as a **string**. Converting is your job, and it is also where bad data shows up.

## Bad rows

Real files contain mistakes: a blank quantity, "three" instead of 3, a missing column. Decide deliberately what to do with them; skipping and reporting is usually better than crashing or silently guessing:

```python run
import csv

with open("sales.csv", "w", encoding="utf-8", newline="") as f:
    f.write("item,quantity\nespresso,3\ncroissant,\ncake,two\njuice,4\n")

total, problems = 0, []
with open("sales.csv", encoding="utf-8", newline="") as f:
    for line_no, row in enumerate(csv.DictReader(f), start=2):
        try:
            total += int(row["quantity"])
        except ValueError:
            problems.append(f"line {line_no}: bad quantity {row['quantity']!r}")
print("Total items:", total)
print("\n".join(problems))
```

`enumerate(..., start=2)` numbers rows as they appear in the file: line 1 is the header.

## Writing CSV

```python run
import csv

rows = [{"item": "espresso", "sold": 8}, {"item": "Cake, lemon", "sold": 1}]
with open("summary.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["item", "sold"])
    writer.writeheader()
    writer.writerows(rows)

print(open("summary.csv", encoding="utf-8").read())
```

The writer added quotes around the field that contains a comma, so the file reads back correctly. `csv.writer` (without "Dict") writes lists instead, and `delimiter=";"` handles the semicolon-separated files common in countries that use a decimal comma.

````exercise
title: Best-selling item
prompt: |
  `orders.csv` lists orders with the columns `order_id,item,quantity`. Using `csv.DictReader`, total the quantity per item and print the items from most to fewest sold, one per line, as `item: quantity`. Items with equal totals keep the order in which they first appear.

  ```text
  espresso: 9
  croissant: 5
  Cake, lemon: 3
  juice: 3
  ```
files:
  orders.csv: |
    order_id,item,quantity
    101,espresso,2
    102,croissant,3
    103,"Cake, lemon",1
    104,espresso,4
    105,juice,3
    106,croissant,2
    107,"Cake, lemon",2
    108,espresso,3
starter: |
  import csv
solution: |
  import csv

  totals = {}
  with open("orders.csv", encoding="utf-8", newline="") as f:
      for row in csv.DictReader(f):
          totals[row["item"]] = totals.get(row["item"], 0) + int(row["quantity"])
  for item, qty in sorted(totals.items(), key=lambda pair: pair[1], reverse=True):
      print(f"{item}: {qty}")
tests: |
  check(output_lines == ["espresso: 9", "croissant: 5", "Cake, lemon: 3", "juice: 3"], "The output should be espresso: 9 / croissant: 5 / Cake, lemon: 3 / juice: 3")
  check("DictReader" in source, "Read the file with csv.DictReader.")
hints:
  - "Accumulate totals in a dictionary keyed by `row[\"item\"]`, converting the quantity with int()."
  - "Sort the items by their totals with `key=lambda pair: pair[1], reverse=True`; sorting is stable, so ties keep their order."
````

````exercise
title: Clean and export
prompt: |
  `members.csv` has the columns `name,email,joined`. Some rows are bad: an email without `@`, or a missing name. Write `clean.csv` with the columns `name,email` containing only the good rows, with names stripped and emails stripped and lowercased. Then print `Kept N of M rows.`

  For the provided file: `Kept 3 of 5 rows.`
files:
  members.csv: |
    name,email,joined
    Ada Lovelace,ADA@example.com ,2026-01-04
    Alan Turing,alan.example.com,2026-02-11
     Grace Hopper ,grace@example.org,2026-03-01
    ,nobody@example.com,2026-03-02
    Katherine Johnson,katherine@example.net,2026-04-20
starter: |
  import csv
solution: |
  import csv

  kept, total = [], 0
  with open("members.csv", encoding="utf-8", newline="") as f:
      for row in csv.DictReader(f):
          total += 1
          name = row["name"].strip()
          email = row["email"].strip().lower()
          if name and "@" in email:
              kept.append({"name": name, "email": email})

  with open("clean.csv", "w", encoding="utf-8", newline="") as f:
      writer = csv.DictWriter(f, fieldnames=["name", "email"])
      writer.writeheader()
      writer.writerows(kept)

  print(f"Kept {len(kept)} of {total} rows.")
tests: |
  import csv
  check(output.strip() == "Kept 3 of 5 rows.", "The program should print: Kept 3 of 5 rows.")
  with open("clean.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))
  check(rows and list(rows[0].keys()) == ["name", "email"], "clean.csv should have exactly the columns name,email.")
  check(rows == [{"name": "Ada Lovelace", "email": "ada@example.com"}, {"name": "Grace Hopper", "email": "grace@example.org"}, {"name": "Katherine Johnson", "email": "katherine@example.net"}], "clean.csv should contain Ada, Grace and Katherine, with names stripped and emails stripped and lowercased.")
hints:
  - "Read with DictReader, clean each value, and keep a row only if the name is not empty and the email contains @."
  - "Write with `csv.DictWriter(f, fieldnames=[\"name\", \"email\"])`, then `writeheader()` and `writerows(kept)`."
````

```quiz
- q: "Why use the csv module instead of `line.split(\",\")`?"
  options:
    - "It is faster to type"
    - "It handles quoted fields that contain commas, quotes and line breaks"
    - "split does not work on strings"
  answer: 1
  explain: "Real CSV has quoting rules that a plain split gets wrong."
- q: "What type are the values in a row from `csv.DictReader`?"
  options:
    - "Whatever type they look like"
    - "Always strings"
    - "Numbers"
  answer: 1
  explain: "CSV is text; converting to int or float is up to you."
- q: "What does `DictWriter.writeheader()` write?"
  options:
    - "The first data row"
    - "A line with the column names"
    - "Nothing until the file is closed"
  answer: 1
  explain: "It writes the fieldnames as the header row."
```

## Key ideas

- Use the `csv` module; open files with `newline=""` and `encoding="utf-8"`.
- `DictReader` gives each row as a dictionary keyed by the header.
- All values are strings: convert them, and handle bad rows deliberately.
- `DictWriter` writes a header and rows, quoting fields as needed.
