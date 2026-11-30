---
title: "Checkpoint: receipt printer"
status: published
description: "Module 2 checkpoint: plan and build a café till that asks for an order and prints a neatly aligned receipt with the tax included."
objectives:
  - "Plan a program in plain words before writing any code"
  - "Combine input, conversion, arithmetic and f-strings in one program"
  - "Work out the tax that is already inside a price"
  - "Produce output that matches a specification exactly, character by character"
---
Corner Café needs a till: the machine that prints a receipt when you pay. The staff will type the customer's name and how many of each item they ordered, and your program prints a receipt where every column lines up perfectly.

You already know everything you need. This checkpoint puts all of Module 2 together: **variables**, **numbers**, **strings**, **f-strings** and **input**. Take it one small step at a time. Nobody writes a whole program in one go, not even professionals.

## Matching a specification

A **specification** (or "spec") is an exact description of what a program must do. Here, the spec is a picture of the receipt, plus a few rules.

Matching a spec **exactly** is a real professional skill. Receipts, invoices and reports are often read by other programs, not just by people, and one extra space can break them. So in this lesson, "almost right" is not enough: every space counts.

This is the receipt for Ada, who ordered 2 espressos, 1 croissant and no juice:

```text
==============================
         CORNER CAFÉ
==============================
Customer: Ada
Espresso      x2          4.40
Croissant     x1          1.80
Orange juice  x0          0.00
------------------------------
Total                     6.20
of which VAT 20%          1.03
==============================
```

Look at it closely before you write any code. Every line is 30 characters wide (or shorter, where the end is just spaces). The numbers on the right all end in the same column, so the decimal points line up under each other, just like on a real receipt.

## What is VAT?

In many countries, part of what you pay in a shop goes to the government as a **tax**. This money pays for things everyone shares, like roads, schools and hospitals. In Europe this tax is called **VAT**, short for "value added tax".

At Corner Café, the prices on the menu **already include** VAT at 20%. So the receipt shows how much of the total is tax. How do you find it? Let us think it through three ways.

**In words.** The café first decides the price without tax. Then it adds 20% of that on top. So the menu price is the price without tax, plus one fifth more.

**In numbers.** Say the price without tax is €10.00. 20% of €10.00 is €2.00. So the menu price is €10.00 + €2.00 = €12.00. Out of every €12, €2 is tax. That is 2 out of 12, or 20 parts out of 120. So the tax is **20/120** of the menu price, which is the same as one sixth. (Careful: it is **not** 20% of €12, which would be €2.40!)

**In Python:**

```python run
total = 12.00
vat = total * 20 / 120
print(f"{vat:.2f}")
```

So for Ada's total of €6.20, the VAT is 6.20 × 20 ÷ 120 = 1.0333..., which shows as **1.03**.

## Plan before you code

Professional programmers usually plan a program in plain words first. A plan in words is called **pseudocode**. It does not need to be Python; it just needs to be clear. Here is a plan for the till:

1. Store the three prices.
2. Ask for the customer's name.
3. Ask for the three quantities and convert them to whole numbers.
4. Work out the total for each item, then the grand total, then the VAT.
5. Print the receipt, one line at a time, from top to bottom.

Notice the order: **calculate everything first, then print**. That keeps the printing part simple, because all the numbers are ready in variables.

## Constants: values that never change

The prices of the three items will not change while the program runs. A variable whose value should never change is called a **constant**. Python has no special way to lock a variable, so programmers use a **convention** (a habit everyone agrees on): constant names are written in CAPITALS.

```python run
ESPRESSO = 2.20
CROISSANT = 1.80
JUICE = 3.50
print(f"Two espressos cost €{2 * ESPRESSO:.2f}")
```

When you see `ESPRESSO` in a program, the capitals tell you: "this is a fixed price, do not change it".

## The columns of an item line

Each item line has three **columns**, like the columns of a table. Let us measure them on the Espresso line:

| Column | Content | Width | Alignment | Format |
|---|---|---|---|---|
| 1 | `Espresso` | 14 | left | `{item:<14}` |
| 2 | `x2` | 6 | left | `{qty:<6}` |
| 3 | `4.40` | 10 | right, 2 decimals | `{line_total:>10.2f}` |

14 + 6 + 10 = **30** characters. The table at the top of this lesson matches exactly.

The quantity column shows `x2`, not just `2`. That is a **string**: the letter x joined to the number. You can build it with `"x" + str(quantity)`, or with an f-string, `f"x{quantity}"`.

## Build it in small steps

Here is the best way to build a long program: write a small piece, run it, check it, then add the next piece. If something goes wrong, you know it is in the piece you just added.

The exercises below follow exactly that path: one item line, then the header, then the totals, and finally the whole till.

## Common mistakes

**Counting widths wrong.** If the right edge of your receipt is wobbly, check the widths: 14, 6 and 10 for item lines, 20 and 10 for the totals. Each line must add up to 30.

**Forgetting to convert the quantities.** `input()` gives text. `"2" * 2.20` crashes. Convert with `int(input(...))`.

**Printing before calculating.** If you print the total line before you have worked out the total, Python stops with a `NameError`. Calculate first, then print.

**Prompts that do not match.** The spec says the prompts are `Name: `, `Espressos: `, `Croissants: ` and `Juices: `, each with a space after the colon. A missing space or a different word counts as a difference.

**Tax as 20% of the total.** The prices already include VAT, so the tax is `total * 20 / 120`, not `total * 0.20`.

## Your turn

````exercise
title: A single receipt line
prompt: |
  Print one line of the receipt for `item = "Espresso"`, `quantity = 2` and `price = 2.20`. The line is 30 characters wide and has three columns:

  - the item name, left-aligned, width 14;
  - the quantity as `x2`, left-aligned, width 6;
  - the line total (quantity × price), right-aligned, width 10, two decimals.

  ```text
  Espresso      x2          4.40
  ```
starter: |
  item = "Espresso"
  quantity = 2
  price = 2.20
solution: |
  item = "Espresso"
  quantity = 2
  price = 2.20
  qty = "x" + str(quantity)
  print(f"{item:<14}{qty:<6}{quantity * price:>10.2f}")
tests: |
  check(output_lines == ["Espresso      x2          4.40"], "The line should be exactly: 'Espresso      x2          4.40' (30 characters).")
hints:
  - "Build the quantity text first: qty = \"x\" + str(quantity) (or f\"x{quantity}\")."
  - "Then three fields in one f-string: {item:<14}, {qty:<6} and {quantity * price:>10.2f}."
````

````exercise
title: The header
prompt: |
  Print the top of the receipt: a line of 30 `=` signs, the café name centred in a width of 30, and another line of 30 `=` signs.

  ```text
  ==============================
           CORNER CAFÉ
  ==============================
  ```

  Use `"=" * 30` for the lines, so you do not have to count 30 signs by hand.
starter: |
  cafe = "CORNER CAFÉ"
solution: |
  cafe = "CORNER CAFÉ"
  print("=" * 30)
  print(f"{cafe:^30}")
  print("=" * 30)
tests: |
  lines = [l.rstrip() for l in output_lines]
  check(len(lines) == 3, "Print exactly three lines.")
  check(lines[0] == "=" * 30 and lines[2] == "=" * 30, "The first and last lines should be 30 = signs: \"=\" * 30.")
  check(lines[1] == "         CORNER CAFÉ", "The middle line should be the café name centred in 30: f\"{cafe:^30}\".")
hints:
  - "A string times a number repeats it: \"=\" * 30."
  - "Centre with ^ in an f-string: f\"{cafe:^30}\"."
````

````exercise
title: The totals block
prompt: |
  Ask for the total of an order, then print the total and the VAT that is already inside it, at 20%. The labels are left-aligned in a width of 20, the amounts right-aligned in a width of 10 with two decimals. For a total of 12:

  ```text
  Total: 12
  Total                    12.00
  of which VAT 20%          2.00
  ```

  (The first line is the prompt `Total: ` with what was typed.) The checks also try another total.
stdin: ["12"]
starter: |
  total = input("Total: ")
solution: |
  total = float(input("Total: "))
  vat = total * 20 / 120
  print(f"{'Total':<20}{total:>10.2f}")
  print(f"{'of which VAT 20%':<20}{vat:>10.2f}")
tests: |
  lines = [l.rstrip() for l in output_lines]
  check(lines[-2:] == ["Total                    12.00", "of which VAT 20%          2.00"], "For a total of 12 the last two lines should be:\nTotal                    12.00\nof which VAT 20%          2.00")
  again = [l.rstrip() for l in run_again(["6.20"]).strip().splitlines()]
  check(again[-2:] == ["Total                     6.20", "of which VAT 20%          1.03"], "For a total of 6.20 the VAT should be 1.03. Remember: the tax is total * 20 / 120, not 20% of the total.")
hints:
  - "A total can have decimals, so convert it with float()."
  - "The VAT inside the price is total * 20 / 120."
  - "A text label can go inside an f-string with single quotes: f\"{'Total':<20}{total:>10.2f}\"."
````

````exercise
title: Corner Café till
checkpoint: true
prompt: |
  Now put it all together. The till asks four questions, using exactly these prompts:

  `Name: `, `Espressos: `, `Croissants: `, `Juices: `

  The prices are already in the starter. Then it prints the receipt. For the order Ada, 2, 1, 0 it looks like this:

  ```text
  ==============================
           CORNER CAFÉ
  ==============================
  Customer: Ada
  Espresso      x2          4.40
  Croissant     x1          1.80
  Orange juice  x0          0.00
  ------------------------------
  Total                     6.20
  of which VAT 20%          1.03
  ==============================
  ```

  The rules:

  - the `=` and `-` lines are 30 characters; the café name is centred in 30;
  - item lines use the same three columns as the first exercise (14, 6, 10);
  - the `Total` and `VAT` labels are left-aligned in 20, the amounts right-aligned in 10 with two decimals;
  - prices include VAT at 20%, so the VAT part of the total is `total * 20 / 120`.

  The checks also try a different order, so the program must use what is typed in. If a line is wrong, the message tells you the first line that differs.
stdin: ["Ada", "2", "1", "0"]
starter: |
  ESPRESSO = 2.20
  CROISSANT = 1.80
  JUICE = 3.50

  name = input("Name: ")
  # 1. ask for the three quantities
  # 2. work out the line totals, the total and the VAT
  # 3. print the receipt, one line at a time
solution: |
  ESPRESSO = 2.20
  CROISSANT = 1.80
  JUICE = 3.50

  name = input("Name: ")
  espressos = int(input("Espressos: "))
  croissants = int(input("Croissants: "))
  juices = int(input("Juices: "))

  e_total = espressos * ESPRESSO
  c_total = croissants * CROISSANT
  j_total = juices * JUICE
  total = e_total + c_total + j_total
  vat = total * 20 / 120

  print("=" * 30)
  print(f"{'CORNER CAFÉ':^30}")
  print("=" * 30)
  print(f"Customer: {name}")
  print(f"{'Espresso':<14}{'x' + str(espressos):<6}{e_total:>10.2f}")
  print(f"{'Croissant':<14}{'x' + str(croissants):<6}{c_total:>10.2f}")
  print(f"{'Orange juice':<14}{'x' + str(juices):<6}{j_total:>10.2f}")
  print("-" * 30)
  print(f"{'Total':<20}{total:>10.2f}")
  print(f"{'of which VAT 20%':<20}{vat:>10.2f}")
  print("=" * 30)
tests: |
  def expected(name, e, c, j):
      rows = [("Espresso", 2.20, e), ("Croissant", 1.80, c), ("Orange juice", 3.50, j)]
      total = sum(q * p for _, p, q in rows)
      lines = ["=" * 30, f"{'CORNER CAFÉ':^30}".rstrip(), "=" * 30, f"Customer: {name}"]
      lines += [f"{n:<14}{'x' + str(q):<6}{q * p:>10.2f}" for n, p, q in rows]
      lines += ["-" * 30, f"{'Total':<20}{total:>10.2f}", f"{'of which VAT 20%':<20}{total * 20 / 120:>10.2f}", "=" * 30]
      return lines

  def compare(got_text, inputs):
      got = [l.rstrip() for l in got_text.strip().splitlines()]
      want = expected(*[inputs[0]] + [int(x) for x in inputs[1:]])
      prompts = ["Name: ", "Espressos: ", "Croissants: ", "Juices: "]
      check(len(got) >= 4 and all(got[i] == (prompts[i] + inputs[i]).rstrip() for i in range(4)), "Ask the four questions first, with exactly the prompts: 'Name: ', 'Espressos: ', 'Croissants: ', 'Juices: '.")
      receipt = got[4:]
      for i, line in enumerate(want):
          check(i < len(receipt), "The receipt stops too early: line {} should be {!r}.".format(i + 1, line))
          check(receipt[i] == line, "Receipt line {} should be {!r}\nbut it is {!r}.".format(i + 1, line, receipt[i]))
      check(len(receipt) == len(want), "The receipt should end after the last line of = signs.")

  compare(output, ["Ada", "2", "1", "0"])
  compare(run_again(["Grace", "0", "3", "2"]), ["Grace", "0", "3", "2"])
hints:
  - "Start with the input: three int(input(...)) lines for the quantities."
  - "Work out each line total, the grand total and the VAT in variables before printing anything."
  - "Print the receipt one line at a time and press Check often: the message tells you the first line that differs."
  - "You can copy the item line from the first exercise, and the header and totals from the other two."
````

```quiz
- q: "Why does the till use `int(input(...))` for the quantities but plain `input(...)` for the name?"
  options:
    - "Names are shorter"
    - "Quantities are used in arithmetic, so they must be numbers"
    - "input() cannot read numbers"
  answer: 1
  explain: "input() always gives text. Quantities are multiplied by prices, so they are converted; the name is only displayed."
- q: "What does `f\"{6.2:>10.2f}\"` produce?"
  options:
    - "`\"6.20\"`"
    - "`\"      6.20\"` (10 characters)"
    - "`\"6.2       \"`"
  answer: 1
  explain: "Two decimals gives 6.20 (4 characters), right-aligned in a width of 10, so 6 spaces come first."
- q: "A jacket costs €60, and the price includes VAT at 20%. How much of the price is tax?"
  options:
    - "€12"
    - "€10"
    - "€20"
  answer: 1
  explain: "The tax is 20/120 of the price: 60 × 20 ÷ 120 = 10. The price without tax is €50, and 20% of €50 is €10."
- q: "Why are the prices written as `ESPRESSO = 2.20` in capitals?"
  options:
    - "Python requires capitals for decimal numbers"
    - "It is a convention that says: this value is a constant and should not change"
    - "Capital names run faster"
  answer: 1
  explain: "Python treats it like any other variable. The capitals are a message to people reading the code."
- q: "An item line uses widths 14, 6 and 10. How wide is the whole line?"
  options:
    - "24"
    - "30"
    - "10"
  answer: 1
  explain: "14 + 6 + 10 = 30, the same width as the lines of = signs."
- q: "What is the best way to build a long program?"
  options:
    - "Write all of it, then run it once at the end"
    - "Write a small piece, run it and check it, then add the next piece"
    - "Copy it from the hints"
  answer: 1
  explain: "Small steps mean that when something breaks, you know it is in the piece you just added."
```

## Key ideas

- A **specification** describes exactly what a program must produce. Every space counts.
- Plan in plain words first (**pseudocode**), then turn each step into Python.
- Calculate everything first, store it in variables, then print.
- Constants are written in CAPITALS by convention.
- When a price already includes 20% VAT, the tax part is `price * 20 / 120`.
- Build in small steps: write a little, run it, check it, repeat.

## New words

- **Specification**: an exact description of what a program must do or produce.
- **Pseudocode**: a plan for a program, written in plain words instead of code.
- **Constant**: a variable whose value should never change; its name is written in CAPITALS.
- **Convention**: a habit that programmers agree to follow, even though Python does not force it.
- **VAT (value added tax)**: a tax included in the price of many things you buy.
- **Column**: a vertical strip of a table or a printout, where values line up under each other.

## Module complete

Well done! You can now store values, calculate with them, shape text, and talk to the user. Your programs can take **input**, **process** it and show **output**.

So far, though, your programs always do the same steps in the same order. In Module 3 they learn to **make decisions**: to do one thing when a condition is true, and something else when it is false.
