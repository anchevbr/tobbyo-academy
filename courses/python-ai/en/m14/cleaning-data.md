---
title: Cleaning data
status: published
description: Find and fix the problems real data always has, such as stray spaces, capitals, decimal commas, missing and impossible values, duplicates and mixed dates. Decide to fix, fill, drop or flag, and keep a log.
objectives:
  - "Recognise the common problems in real data"
  - "Decide whether to fix, fill, drop or flag each problem, and explain why"
  - "Write small cleaning functions, and a cleaning program that keeps a log"
  - "Check cleaned data with assertions and distinct values"
---
A school asks every pupil to type their favourite fruit into an online form. Here are some of the answers:

```text
Apple, apple,  apple, APPLE, aple, Banana, banana , , Mango
```

A person reading this list sees three fruits: apples, bananas and a mango, plus one person who left it blank. A computer sees **eight different words** and a blank, because `"Apple"`, `"apple"`, `" apple"` (with a space) and `"APPLE"` are different strings. Count the votes as they are, and apples get split into pieces, so banana might win when it should not.

Real data is **always** a bit like this. People type differently, machines export numbers in different formats, forms get submitted twice, sensors fail. Data scientists say they spend most of their time **cleaning** data: turning the mess into something trustworthy. It is not glamorous, but every conclusion depends on it. Garbage in, garbage out!

## A gallery of problems

Here is a small, messy export from a café's till. Look closely before reading the table below it:

```python run
import csv
import io

messy = """order_id,item,quantity,unit_price,payment
101,Hot chocolate,2,2.20,card
102, hot chocolate ,1,"2,20",Card
103,HOT CHOCOLATE,,2.20,cash
104,croissant,-1,1.80,card
102, hot chocolate ,1,"2,20",Card
105,croissant,3,1.80,CASH
"""
for row in csv.DictReader(io.StringIO(messy)):
    print(row)
```

(`io.StringIO` lets `csv` read from a string as if it were a file, so the example works without a real file.) Almost every common problem is in those six rows:

| Problem | Example | The usual fix |
|---|---|---|
| inconsistent text | `Hot chocolate`, ` hot chocolate `, `HOT CHOCOLATE` | remove spaces at the ends, use small letters |
| number formats | `"2,20"`, with a decimal **comma** (common in many countries) | replace `,` with `.` before converting |
| missing values | an empty quantity in order 103 | drop it, fill it, or leave it missing: depends on the question |
| impossible values | a quantity of `-1` | drop or flag it; never quietly "correct" it |
| duplicates | order 102 appears twice | keep the first copy only |
| inconsistent categories | `card`, `Card`, `CASH` | turn them into one spelling each |

Other problems you will meet: dates written in different formats (`2026-11-23` and `23/11/2026`), spelling mistakes (`aple`), numbers stored with units (`"12 kg"`), and values in the wrong column.

## Fix, fill, drop or flag?

For each problem, you have four choices. There is no single right answer: the best choice depends on the **question** you want the data to answer.

- **Fix** what is clear and certain: spaces, capitals, decimal commas, date formats. `" Card"` obviously means `card`.
- **Fill** a missing value only when you can work it out **reliably**. If a row says the item is "croissant" but the category is empty, and every other croissant is "bakery", you can safely fill in "bakery". But filling a missing **quantity** with the average quantity would invent sales that never happened.
- **Drop** rows that cannot be used for your question, and **count** how many you dropped and why.
- **Flag** values you are not sure about: keep them, but mark them, and look at them before deciding. A pet aged 93 is probably a typing mistake; a delivery of 500 cakes might be a real party order.

When values are missing, the best **first** step is always the same: find out **how many** are missing and, if you can, **why**. Ten missing ages out of ten thousand is a small problem. Half of them missing is a big one, and if the missing ones are all from the same group (for example, everyone who filled in the form on a phone), dropping them could quietly change your results.

### Never edit the original

Most important of all: **never change the original data file by hand**. Write a **cleaning program** that reads the raw file and produces clean data. Then the whole process can be repeated next week with new data, checked by someone else, and corrected if you made a mistake. The raw file stays as it was, like the original copy of a document.

## Small cleaning functions

Each kind of problem gets a small function, which you can test on its own (Module 7):

```python run
def clean_text(text):
    """Remove spaces at the ends and use small letters."""
    return text.strip().lower()

def clean_number(text):
    """Turn '2,20' or ' 2.20 ' into 2.2. Return None if the text is empty."""
    text = text.strip().replace(",", ".")
    if text == "":
        return None
    return float(text)

print(clean_text("  HOT Chocolate "))
print(clean_number("2,20"), clean_number(" 3.5 "), clean_number(""))
```

Dates can come in several formats. Try each format you accept, and give up if none of them works (`datetime.strptime` from Module 9 raises `ValueError` when the text does not match):

```python run
from datetime import datetime

def clean_date(text):
    """Return the date as YYYY-MM-DD, or None if it is in no accepted format."""
    for pattern in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(text.strip(), pattern).date().isoformat()
        except ValueError:
            pass
    return None

print(clean_date("2026-11-23"))
print(clean_date("23/11/2026"))
print(clean_date("23-11-2026"))
```

## A cleaning program with a log

Now put the pieces together. The cleaning function goes through the rows once, drops the ones it cannot use, tidies the rest, and keeps a **log** of everything it dropped:

```python run
import csv
import io

messy = """order_id,item,quantity,unit_price,payment
101,Hot chocolate,2,2.20,card
102, hot chocolate ,1,"2,20",Card
103,HOT CHOCOLATE,,2.20,cash
104,croissant,-1,1.80,card
102, hot chocolate ,1,"2,20",Card
105,croissant,3,1.80,CASH
"""

def clean(rows):
    """Return (clean_rows, log): tidied rows, and counts of what was dropped."""
    cleaned = []
    seen = set()
    log = {"duplicate": 0, "bad quantity": 0}
    for row in rows:
        if row["order_id"] in seen:
            log["duplicate"] += 1
            continue
        seen.add(row["order_id"])
        quantity = row["quantity"].strip()
        if not quantity.isdigit() or int(quantity) == 0:   # empty, negative or zero
            log["bad quantity"] += 1
            continue
        cleaned.append({
            "order_id": row["order_id"],
            "item": row["item"].strip().lower(),
            "quantity": int(quantity),
            "unit_price": float(row["unit_price"].replace(",", ".")),
            "payment": row["payment"].strip().lower(),
        })
    return cleaned, log

rows, log = clean(csv.DictReader(io.StringIO(messy)))
for row in rows:
    print(row)
print(log)
```

Step by step:

1. **Duplicates first**, with the seen set from Module 12: the second order 102 is dropped.
2. **Quantity**: `"".isdigit()` and `"-1".isdigit()` are both `False` (the minus sign is not a digit), so orders 103 and 104 are dropped.
3. **Everything else is tidied**: text stripped and lowercased, the decimal comma turned into a point, numbers converted.

The **log** matters as much as the clean data. A report that says "3 of the 6 orders were removed: 1 duplicate and 2 with a missing or impossible quantity" lets readers judge how far to trust the results. A report that silently throws away half the data misleads them, even if every number in it is calculated correctly.

## Checking the result

After cleaning, check that the data really meets your expectations. A few `assert` lines turn those expectations into guarantees: if one fails, you know straight away, instead of getting a wrong answer later.

```python run
rows = [
    {"item": "hot chocolate", "quantity": 2, "unit_price": 2.2, "payment": "card"},
    {"item": "croissant", "quantity": 3, "unit_price": 1.8, "payment": "cash"},
]
assert all(r["quantity"] > 0 for r in rows), "every quantity should be positive"
assert all(r["payment"] in {"card", "cash"} for r in rows), "unknown payment method"
assert all(r["item"] == r["item"].strip().lower() for r in rows), "untidy item name"
print("all checks passed")
print(sorted({r["item"] for r in rows}))
```

The last line lists the **different values** of a text column, like the first look in the last lesson. It is the quickest way to spot anything your cleaning missed, such as `"croissant"` and `"croisant"`.

## Common mistakes

**Inventing data.** Filling a missing quantity or price with an average creates things that never happened. Only fill what you can work out reliably.

**Dropping rows silently.** Always count what you drop, and why, and report it.

**Editing the raw file by hand.** Nobody can repeat or check what you did. Write a cleaning program instead.

**Cleaning in the wrong order.** Decide the order of your checks on purpose. For example, check for duplicates first, so a duplicate is counted as a duplicate.

**Forgetting that `isdigit` rejects minus signs and decimal points.** `"-1".isdigit()` and `"2.5".isdigit()` are both `False`. That is useful for whole positive quantities, but not for prices.

## Your turn

```exercise
title: Count the fruit votes
prompt: |
  `votes` holds the answers to "What is your favourite fruit?". Write `tidy(answer)`, which removes spaces at both ends and turns the answer into small letters. Then count the tidied votes with a `Counter` (from `collections`), **leaving out** empty answers, and call the result `counts`.

  Print `counts.most_common(2)`: `[('apple', 4), ('banana', 2)]`
starter: |
  from collections import Counter

  votes = ["Apple", "apple", " apple", "APPLE", "Banana", "banana ", "", "Mango", "  "]

  def tidy(answer):
      return answer
solution: |
  from collections import Counter

  votes = ["Apple", "apple", " apple", "APPLE", "Banana", "banana ", "", "Mango", "  "]

  def tidy(answer):
      return answer.strip().lower()

  counts = Counter(tidy(v) for v in votes if tidy(v) != "")
  print(counts.most_common(2))
tests: |
  check(tidy("  BaNaNa ") == "banana", "tidy('  BaNaNa ') should be 'banana'.")
  check(tidy("") == "" and tidy("   ") == "", "An empty or blank answer should become ''.")
  check(defined("counts") and dict(counts) == {"apple": 4, "banana": 2, "mango": 1}, "counts should be {'apple': 4, 'banana': 2, 'mango': 1}: no empty answers.")
  check(output.strip() == "[('apple', 4), ('banana', 2)]", "Print counts.most_common(2).")
hints:
  - "tidy: answer.strip().lower()"
  - "Count only the tidied answers that are not empty: Counter(tidy(v) for v in votes if tidy(v) != \"\")"
```

```exercise
title: Read messy numbers
prompt: |
  Write `to_number(text)`. It turns a price typed in many different ways into a float:

  - spaces at both ends are ignored: `" 3.50 "` gives `3.5`;
  - a decimal comma works like a point: `"2,20"` gives `2.2`;
  - a euro sign at the start or the end is ignored: `"€4.10"` and `"4,10 €"` give `4.1`;
  - an empty or blank text gives `None`.

  Any other text that is still not a number should raise a `ValueError` (which `float` does for you).
starter: |
  def to_number(text):
      return float(text)
solution: |
  def to_number(text):
      text = text.strip().strip("€").strip().replace(",", ".")
      if text == "":
          return None
      return float(text)
tests: |
  cases = [(" 3.50 ", 3.5), ("2,20", 2.2), ("€4.10", 4.1), ("4,10 €", 4.1), ("12", 12.0), ("", None), ("   ", None)]
  for text, want in cases:
      got = to_number(text)
      check(got == want, "to_number({!r}) should be {!r}, but it gave {!r}.".format(text, want, got))
  try:
      to_number("ten")
      raised = False
  except ValueError:
      raised = True
  check(raised, "to_number('ten') should raise ValueError.")
hints:
  - "Strip the spaces, then strip the euro sign with .strip(\"€\"), then strip the spaces again."
  - "Replace the comma with a point, then check for an empty text before calling float."
```

````exercise
title: Clean the orders
prompt: |
  Write `clean(rows)` for the orders in `orders.csv`. It returns `(cleaned, log)`, applying these checks **in this order**:

  1. drop a row whose `order_id` was already seen (log key `"duplicate"`);
  2. drop a row whose quantity is not a whole number of at least 1 (log key `"bad quantity"`);
  3. drop a row whose date is neither `YYYY-MM-DD` nor `DD/MM/YYYY` (log key `"bad date"`), and turn `DD/MM/YYYY` dates into `YYYY-MM-DD`.

  In the kept rows: `item` and `payment` stripped and in small letters, `quantity` an `int`, `unit_price` a `float` (decimal commas allowed), and the date in `YYYY-MM-DD` form. Then print the number of clean rows and the log:

  ```text
  4 {'duplicate': 1, 'bad quantity': 2, 'bad date': 1}
  ```
files:
  orders.csv: |
    order_id,date,item,quantity,unit_price,payment
    201,2026-11-23,Hot chocolate,2,2.20,card
    202,23/11/2026, croissant ,1,"1,80",Card
    203,2026-11-23,HOT CHOCOLATE,,2.20,cash
    204,2026-11-24,Tea,-2,2.00,card
    205,24-11-2026,tea,1,2.00,card
    202,23/11/2026, croissant ,1,"1,80",Card
    206,2026-11-24,Lemon Cake,1,"4,10",CASH
    207,2026-11-25,hot chocolate,3,2.20,card
starter: |
  import csv
  from datetime import datetime


  def clean(rows):
      pass
solution: |
  import csv
  from datetime import datetime


  def clean_date(text):
      """Return the date as YYYY-MM-DD, or None if it is in no accepted format."""
      for pattern in ("%Y-%m-%d", "%d/%m/%Y"):
          try:
              return datetime.strptime(text.strip(), pattern).date().isoformat()
          except ValueError:
              pass
      return None


  def clean(rows):
      cleaned = []
      seen = set()
      log = {"duplicate": 0, "bad quantity": 0, "bad date": 0}
      for row in rows:
          if row["order_id"] in seen:
              log["duplicate"] += 1
              continue
          seen.add(row["order_id"])
          quantity = row["quantity"].strip()
          if not quantity.isdigit() or int(quantity) < 1:
              log["bad quantity"] += 1
              continue
          date = clean_date(row["date"])
          if date is None:
              log["bad date"] += 1
              continue
          cleaned.append({
              "order_id": row["order_id"],
              "date": date,
              "item": row["item"].strip().lower(),
              "quantity": int(quantity),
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
  check(log == {"duplicate": 1, "bad quantity": 2, "bad date": 1}, "The log should be {'duplicate': 1, 'bad quantity': 2, 'bad date': 1}, but it is " + str(log))
  check([r["order_id"] for r in rows] == ["201", "202", "206", "207"], "The kept orders should be 201, 202, 206 and 207.")
  r202 = rows[1]
  check(r202["date"] == "2026-11-23" and r202["item"] == "croissant" and r202["payment"] == "card", "Order 202 should have the date 2026-11-23, the item 'croissant' and the payment 'card'.")
  check(rows[2]["unit_price"] == 4.10 and isinstance(rows[2]["unit_price"], float) and rows[2]["item"] == "lemon cake", "Order 206: unit_price 4.1 (from '4,10') and item 'lemon cake'.")
  check(all(isinstance(r["quantity"], int) for r in rows), "quantity should be an int in every clean row.")
  check(output.strip() == "4 {'duplicate': 1, 'bad quantity': 2, 'bad date': 1}", "Print the number of clean rows and the log.")
hints:
  - "Write a helper that tries datetime.strptime with each accepted format and returns None if neither works."
  - "quantity.isdigit() is False for an empty text and for negative numbers."
  - "Check duplicates first, then the quantity, then the date, adding 1 to the right log entry each time you drop a row."
````

```exercise
title: Check the clean data
prompt: |
  Write `problems(rows)`, which looks at cleaned order rows and returns a **list of messages**, one for each problem it finds, in row order (an empty list means the data is fine). For each row, check, in this order:

  - the quantity is an int of at least 1, otherwise `"row N: bad quantity"`;
  - the payment is `"card"` or `"cash"`, otherwise `"row N: bad payment"`;
  - the item has no spaces at its ends and no capital letters, otherwise `"row N: untidy item"`.

  `N` is the row's position, counting from 0. A row can have more than one problem.
starter: |
  def problems(rows):
      return []
solution: |
  def problems(rows):
      found = []
      for n, row in enumerate(rows):
          if not isinstance(row["quantity"], int) or row["quantity"] < 1:
              found.append(f"row {n}: bad quantity")
          if row["payment"] not in ("card", "cash"):
              found.append(f"row {n}: bad payment")
          if row["item"] != row["item"].strip().lower():
              found.append(f"row {n}: untidy item")
      return found
tests: |
  good = [{"item": "tea", "quantity": 1, "payment": "card"}, {"item": "lemon cake", "quantity": 2, "payment": "cash"}]
  check(problems(good) == [], "Clean rows should give an empty list.")
  bad = [
      {"item": "tea", "quantity": 0, "payment": "card"},
      {"item": " Tea", "quantity": 2, "payment": "coins"},
      {"item": "cake", "quantity": "3", "payment": "cash"},
  ]
  check(problems(bad) == ["row 0: bad quantity", "row 1: bad payment", "row 1: untidy item", "row 2: bad quantity"], "problems should find: row 0 bad quantity, row 1 bad payment and untidy item, row 2 bad quantity (a string is not an int).")
  check(problems([]) == [], "No rows: no problems.")
hints:
  - "for n, row in enumerate(rows): gives each row with its position."
  - "isinstance(row[\"quantity\"], int) checks the type; then check that it is at least 1."
  - "An item is tidy if row[\"item\"] == row[\"item\"].strip().lower()."
```

```quiz
- q: "Some rows of a survey have no age recorded. What is the best first step?"
  options:
    - "Fill every missing age with 0"
    - "Find out how many ages are missing, and if possible why, before deciding what to do"
    - "Delete the whole age column"
  answer: 1
  explain: "How many are missing, and why, decides whether dropping, filling or flagging is safe."
- q: "A sales record has a missing quantity. What is usually the honest choice?"
  options:
    - "Fill it with the average quantity"
    - "Leave the row out of quantity totals, and report how many rows were left out"
    - "Set it to 1"
  answer: 1
  explain: "Inventing values creates sales that never happened. Leave them out, and say so."
- q: "Why clean data with a program instead of editing the file by hand?"
  options:
    - "Programs type faster"
    - "The process can be repeated, checked and corrected, and the raw data stays untouched"
    - "Files cannot be edited"
  answer: 1
  explain: "A cleaning program is a record of exactly what was done, which anyone can rerun."
- q: "What does `\" Card \".strip().lower()` give?"
  options:
    - "`'Card'`"
    - "`'card'`"
    - "`' card '`"
  answer: 1
  explain: "strip removes the spaces at both ends, and lower makes every letter small."
- q: "Why does a good cleaning program keep a log?"
  options:
    - "To make the program slower"
    - "So the report can say how many rows were dropped and why, and readers can judge the results"
    - "Because csv needs it"
  answer: 1
  explain: "Silently dropping data misleads readers, even when every number is calculated correctly."
- q: "Which of these is safe to **fill in** automatically?"
  options:
    - "A missing price, with the average price"
    - "A missing category for a croissant, when every other croissant is in 'bakery'"
    - "A missing quantity, with 1"
  answer: 1
  explain: "Fill only what can be worked out reliably. The other two would invent data."
```

## Key ideas

- Real data is always messy: untidy text, number formats, missing and impossible values, duplicates, mixed date formats. **Cleaning** comes before any analysis.
- For each problem, choose to **fix** (certain), **fill** (only if reliable), **drop** (and count it) or **flag** (and look).
- For missing values, first find out **how many** and **why**.
- Never edit the raw file. Write a **cleaning program**, built from small tested functions, that keeps a **log** of what it changed and dropped.
- Check the cleaned data with `assert` and by listing the distinct values of text columns.

## New words

- **Data cleaning**: finding and fixing the problems in raw data before analysing it.
- **Raw data**: data exactly as it was collected, before any cleaning.
- **Missing value**: a value that should be there but is not.
- **Duplicate**: a record that appears more than once.
- **Log**: a record of what a program did, such as how many rows it dropped and why.
