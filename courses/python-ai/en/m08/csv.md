---
title: CSV data
status: published
description: Read and write CSV files, the plain-text tables that spreadsheets, shops and science all use, with csv.reader, DictReader and DictWriter, including quoted fields and other separators.
objectives:
  - "Explain what a CSV file is, with its header row and data rows"
  - "Explain why splitting at commas is not enough, and use the csv module"
  - "Read rows as lists with csv.reader, and as dictionaries with csv.DictReader"
  - "Convert the text fields to numbers before calculating"
  - "Write CSV files with csv.writer and csv.DictWriter"
---
Think of a table in a spreadsheet: a row of headings at the top, like "name", "class" and "score", and then one row per student underneath. Spreadsheets are everywhere: teachers use them for marks, shops for sales, scientists for measurements, sports clubs for results.

When people share this kind of table between programs, they very often save it as a **CSV** file. CSV stands for **comma-separated values**: it is just a text file where each line is one row of the table, and the values are separated by commas.

```text
name,class,score
Mia,5A,72
Leo,5B,45
Priya,5A,90
```

The first line is the **header**: the names of the columns. Every line after it is one **row** of data. A spreadsheet program can open this file and show it as a table, and almost every data tool in the world can read and write it. CSV is probably the most common data format there is.

## Why not just split at the commas?

In the last lesson, you split lines at a separator yourself. For simple files, `line.split(",")` would work. But CSV has a few rules that make simple splitting go wrong. What if a value **contains** a comma, like a cake called "Cake, lemon", or an address? Then the value is put in quotation marks:

```text
item,price
"Cake, lemon",3.20
espresso,2.20
```

Watch what happens if we split it ourselves:

```python run
line = '"Cake, lemon",3.20'
print(line.split(","))
```

Three pieces instead of two, with quotation marks left in! The quotes mean "the comma inside is part of the value", but `.split()` does not know that. There are more rules too, such as what to do with a quotation mark inside a quoted value.

Python's **csv** module knows all of these rules. Whenever a file is real CSV, use it.

## Reading rows as lists: csv.reader

```python run
import csv

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    f.write('name,class,score\nMia,5A,72\nLeo,5B,45\n"Lee, Ana",5A,90\n')

with open("scores.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)
```

`csv.reader(f)` reads the file and gives you each row as a **list of strings**. The quoted value `"Lee, Ana"` comes out correctly as one field, without the quotes.

Notice the `newline=""` in `open()`. CSV files have their own rules about line endings, so the csv module wants to handle them itself. The Python documentation says to always open CSV files with `newline=""`, for reading and for writing. Just add it every time.

The header is the first row. Usually you do not want to treat it as data, so `next(reader)` takes it out first:

```python run
import csv

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    f.write("name,class,score\nMia,5A,72\nLeo,5B,45\nPriya,5A,90\n")

with open("scores.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)
    print(f"Columns: {header}")
    for row in reader:
        print(f"{row[0]} scored {row[2]}")
```

`next(reader)` gives the next row, here the first one. The `for` loop then continues from the second row.

## Reading rows as dictionaries: csv.DictReader

`row[2]` works, but it is hard to read: which column was 2 again? **`csv.DictReader`** is usually much nicer. It uses the header row as the keys, and gives each row as a **dictionary**:

```python run
import csv

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    f.write("name,class,score\nMia,5A,72\nLeo,5B,45\nPriya,5A,90\n")

with open("scores.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row)
        print(f"{row['name']} is in class {row['class']}")
```

Now `row["score"]` says exactly what it is, and if someone adds a new column to the file one day, your code still works. You do not need `next()` to skip the header: `DictReader` uses it automatically.

## Every value is a string

This is the most important thing to remember about CSV: **every value comes out as a string**, even the numbers. A CSV file is text, and the csv module does not guess the types:

```python run
import csv

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    f.write("name,score\nAna,7\nBen,9\n")

with open("scores.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

print(rows[1]["score"] + "0")
print(int(rows[1]["score"]) + 0)
```

`rows[1]["score"]` is the string `"9"`, so `+ "0"` glues the strings together: `90`. To calculate, convert with `int()` or `float()`, exactly as with `input()` in Module 2.

Here is a complete calculation: the average score and the best student.

```python run
import csv

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    f.write("name,class,score\nMia,5A,72\nLeo,5B,45\nPriya,5A,90\nOmar,5B,81\n")

with open("scores.csv", encoding="utf-8", newline="") as f:
    students = list(csv.DictReader(f))

for s in students:
    s["score"] = int(s["score"])

average = sum(s["score"] for s in students) / len(students)
best = max(students, key=lambda s: s["score"])
print(f"Average: {average:.1f}")
print(f"Best: {best['name']} with {best['score']}")
```

`list(csv.DictReader(f))` reads all the rows into a list of dictionaries: the **list of records** from Module 5. Then all the patterns you know work on it.

## Writing CSV files

To write a CSV file, open it with `"w"` and `newline=""`, and use **`csv.writer`**. Its `writerow` method writes one row from a list, and `writerows` writes many at once:

```python run
import csv

rows = [["Paris", 18.0], ["Cairo", 31.0], ["Lima, Peru", 19.5]]

with open("temps.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["city", "temperature"])
    writer.writerows(rows)

with open("temps.csv", encoding="utf-8") as f:
    print(f.read())
```

The writer adds the commas and the line endings, converts the numbers to text, and puts quotes around values that need them, like `"Lima, Peru"`. You never have to think about it.

If your data is a list of **dictionaries**, use **`csv.DictWriter`**, and tell it the column names with `fieldnames`:

```python run
import csv

students = [{"name": "Mia", "score": 72}, {"name": "Priya", "score": 90}]

with open("passed.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "score"])
    writer.writeheader()
    for s in students:
        writer.writerow(s)

with open("passed.csv", encoding="utf-8") as f:
    print(f.read())
```

`writeheader()` writes the header row from the fieldnames; then each `writerow` writes one dictionary, in that column order.

## Not always commas

In many countries, people write decimal numbers with a **comma**: two and a half is "2,5". If commas are used inside numbers, they cannot also separate the values! So spreadsheets in those countries often save "CSV" files with **semicolons** between the values:

```text
item;price
espresso;2,20
tea;1,80
```

The csv module handles any separator. Tell it with `delimiter`:

```python run
import csv

with open("prices.csv", "w", encoding="utf-8", newline="") as f:
    f.write("item;price\nespresso;2,20\ntea;1,80\n")

with open("prices.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f, delimiter=";"):
        price = float(row["price"].replace(",", "."))
        print(row["item"], price)
```

The prices also use a decimal comma, which `float()` does not understand, so we replace it with a point first. Always look at a file before reading it, to see which separator and which decimal mark it uses.

## Common mistakes

**Splitting CSV lines yourself.** Quoted values with commas inside will break. Use the csv module.

**Forgetting `newline=""`.** Without it, some computers get extra blank lines between rows when writing. Always add it for CSV.

**Calculating with strings.** Every CSV value is a string. Convert numbers with `int()` or `float()` first.

**Treating the header as data.** With `csv.reader`, skip it with `next(reader)`; `DictReader` does it for you.

**The wrong separator.** If every row comes out as one big field, the file probably uses `;` or a tab. Use `delimiter=";"` (or `"\t"` for tabs).

## Your turn

````exercise
title: Class average
prompt: |
  `scores.csv` has the columns `name,class,score`. Read it with `csv.DictReader`, and print the average score with one decimal, and the name of the best student:

  ```text
  Average: 72.0
  Best: Priya
  ```
files:
  scores.csv: |
    name,class,score
    Mia,5A,72
    Leo,5B,45
    Priya,5A,90
    Omar,5B,81
starter: |
  import csv
solution: |
  import csv

  with open("scores.csv", encoding="utf-8", newline="") as f:
      students = list(csv.DictReader(f))

  scores = [int(s["score"]) for s in students]
  best = max(students, key=lambda s: int(s["score"]))
  print(f"Average: {sum(scores) / len(scores):.1f}")
  print(f"Best: {best['name']}")
tests: |
  check(output_lines == ["Average: 72.0", "Best: Priya"], "The output should be: Average: 72.0 / Best: Priya")
  check("DictReader" in source, "Read the file with csv.DictReader.")
hints:
  - "list(csv.DictReader(f)) gives a list of dictionaries, one per student."
  - "Each score is a string: convert it with int()."
  - "max(students, key=lambda s: int(s[\"score\"])) is the best student."
````

````exercise
title: Best-selling item
prompt: |
  `orders.csv` lists orders with the columns `order_id,item,quantity`. Using `csv.DictReader`, add up the quantity of each item, and print the items from most to fewest sold, one per line, as `item: quantity`. Items with equal totals keep the order in which they first appear.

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
  for item in sorted(totals, key=totals.get, reverse=True):
      print(f"{item}: {totals[item]}")
tests: |
  check(output_lines == ["espresso: 9", "croissant: 5", "Cake, lemon: 3", "juice: 3"], "The output should be espresso: 9 / croissant: 5 / Cake, lemon: 3 / juice: 3")
  check("DictReader" in source, "Read the file with csv.DictReader.")
hints:
  - "Add up the totals in a dictionary with row[\"item\"] as the key, converting the quantity with int()."
  - "Sort the items by their totals: sorted(totals, key=totals.get, reverse=True). Sorting keeps ties in their order."
````

````exercise
title: Clean and export
prompt: |
  `members.csv` has the columns `name,email,joined`. Some rows are bad: an email without `@`, or a missing name. Write `clean.csv` with the columns `name,email`, containing only the good rows, with the names stripped and the emails stripped and in small letters. Then print `Kept N of M rows.`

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

  kept = []
  total = 0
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
      rows = list(csv.reader(f))
  check(rows[0] == ["name", "email"], "clean.csv should start with the header name,email.")
  check(rows[1:] == [["Ada Lovelace", "ada@example.com"], ["Grace Hopper", "grace@example.org"], ["Katherine Johnson", "katherine@example.net"]], "clean.csv should hold the three good rows, cleaned.")
hints:
  - "Read with csv.DictReader; count every row, and keep only those with a name and an @ in the email."
  - "Write with csv.DictWriter(f, fieldnames=[\"name\", \"email\"]): writeheader(), then writerows(kept)."
  - "Remember newline=\"\" when you open CSV files."
````

````exercise
title: Semicolons and decimal commas
prompt: |
  This price list comes from a spreadsheet that uses **semicolons** between values and **commas** as the decimal mark. Read it with `csv.DictReader` and the right `delimiter`, and print the total of all the prices with two decimals, written the usual way with a point:

  `Total: €7.50`
files:
  prices.csv: |
    item;price
    espresso;2,20
    tea;1,80
    juice;3,50
starter: |
  import csv
solution: |
  import csv

  total = 0
  with open("prices.csv", encoding="utf-8", newline="") as f:
      for row in csv.DictReader(f, delimiter=";"):
          total += float(row["price"].replace(",", "."))
  print(f"Total: €{total:.2f}")
tests: |
  check(output.strip() == "Total: €7.50", "The program should print: Total: €7.50")
  check("delimiter" in source, "Tell DictReader about the separator with delimiter=\";\".")
hints:
  - "csv.DictReader(f, delimiter=\";\") reads semicolon-separated files."
  - "float() needs a point: row[\"price\"].replace(\",\", \".\")"
````

```quiz
- q: "What does CSV stand for?"
  options:
    - "Computer Saved Values"
    - "Comma-Separated Values"
    - "Coded Spreadsheet Version"
  answer: 1
  explain: "A CSV file is a text table, with commas (or another separator) between the values."
- q: "A file contains `name,score`, `Ana,7`, `Bo,9`. What does `print(rows[1][\"score\"] + \"0\")` show, where `rows = list(csv.DictReader(f))`?"
  options:
    - "`90`"
    - "`9`"
    - "`70`"
    - "A TypeError"
  answer: 0
  explain: "rows[1] is Bo's row, and its score is the string \"9\". \"9\" + \"0\" is \"90\"."
- q: "Why is `line.split(\",\")` not safe for CSV files?"
  options:
    - "It is too slow"
    - "Values in quotes can contain commas, and split cuts them apart"
    - "split does not work on files"
  answer: 1
  explain: "\"Cake, lemon\" is one value, but split would cut it in two. The csv module knows the quoting rules."
- q: "What does `csv.DictReader` use as the keys of each row?"
  options:
    - "Numbers 0, 1, 2..."
    - "The names in the header row"
    - "The first value of each row"
  answer: 1
  explain: "The header row gives the column names, so row[\"score\"] finds the score column."
- q: "Which `open()` argument should you always add for CSV files?"
  options:
    - "`mode=\"csv\"`"
    - "`newline=\"\"`"
    - "`sep=\",\"`"
  answer: 1
  explain: "The csv module handles line endings itself, so open CSV files with newline=\"\"."
```

## Key ideas

- A **CSV** file is a text table: a **header** row with the column names, then one row per line, with commas between the values.
- Use the **csv** module, not `split`: it handles quoted values that contain commas.
- Open CSV files with `encoding="utf-8", newline=""`.
- `csv.reader` gives each row as a list; `csv.DictReader` gives each row as a dictionary keyed by the header.
- Every value is a **string**: convert numbers before calculating.
- `csv.writer` (`writerow`, `writerows`) and `csv.DictWriter` (`writeheader`, `writerow`) write CSV files.
- Other separators work with `delimiter=";"`; decimal commas must be replaced before `float()`.

## New words

- **CSV (comma-separated values)**: a text format for tables, one row per line, values separated by commas.
- **Header row**: the first row of a CSV file, with the names of the columns.
- **Column**: all the values of one kind in a table, such as every score.
- **Quoting**: putting a value in quotation marks so that commas inside it are part of the value.
- **csv module**: Python's tools for reading and writing CSV files correctly.
- **Delimiter**: another word for the separator between values.
