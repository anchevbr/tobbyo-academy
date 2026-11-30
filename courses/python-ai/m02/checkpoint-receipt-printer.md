---
title: "Checkpoint: receipt printer"
status: published
description: "Module 2 checkpoint: build a café till that asks for an order and prints a neatly aligned receipt with VAT."
objectives:
  - "Combine input, conversion, arithmetic and f-strings in one program"
  - "Produce output that matches a specification exactly"
---
Café Kiln needs a till. The staff will type the customer's name and how many of each item they ordered; your program prints a receipt that lines up perfectly. Everything you need is from this module: variables, numbers, strings, f-strings and input.

Matching a specification exactly is a real professional skill. Receipts, invoices and reports are read by other programs as well as by people, and one space in the wrong place can break them. Take it one line at a time.

## Warm-up: one line of the receipt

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
  - "Build the quantity text first: `qty = \"x\" + str(quantity)` (or `f\"x{quantity}\"`)."
  - "Then three fields in one f-string: `{item:<14}`, `{qty:<6}` and `{quantity * price:>10.2f}`."
````

## The till

````exercise
title: Café Kiln till
checkpoint: true
prompt: |
  Write the full till. It asks four questions, using exactly these prompts:

  `Name: `, `Espressos: `, `Croissants: `, `Juices: `

  Prices are already in the starter. (Names written in CAPITALS are a Python convention for values that should not change.) Then it prints this receipt. For the order Ada, 2, 1, 0 it looks like this:

  ```text
  ==============================
            CAFÉ KILN
  ==============================
  Customer: Ada
  Espresso      x2          4.40
  Croissant     x1          1.80
  Orange juice  x0          0.00
  ------------------------------
  Total                     6.20
  of which VAT 24%          1.20
  ==============================
  ```

  The rules:

  - the `=` and `-` lines are 30 characters; the café name is centred in 30 (`^30`);
  - item lines use the same three columns as the warm-up;
  - the `Total` and `VAT` labels are left-aligned in 20, the amounts right-aligned in 10 with two decimals;
  - prices include VAT at 24%, so the VAT part of the total is `total * 24 / 124`.

  The checks also try a different order, so the program must use what is typed in.
stdin: ["Ada", "2", "1", "0"]
starter: |
  ESPRESSO = 2.20
  CROISSANT = 1.80
  JUICE = 3.50

  name = input("Name: ")
  # ask for the three quantities, then print the receipt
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
  vat = total * 24 / 124

  print("=" * 30)
  print(f"{'CAFÉ KILN':^30}")
  print("=" * 30)
  print(f"Customer: {name}")
  print(f"{'Espresso':<14}{'x' + str(espressos):<6}{e_total:>10.2f}")
  print(f"{'Croissant':<14}{'x' + str(croissants):<6}{c_total:>10.2f}")
  print(f"{'Orange juice':<14}{'x' + str(juices):<6}{j_total:>10.2f}")
  print("-" * 30)
  print(f"{'Total':<20}{total:>10.2f}")
  print(f"{'of which VAT 24%':<20}{vat:>10.2f}")
  print("=" * 30)
tests: |
  def expected(name, e, c, j):
      rows = [("Espresso", 2.20, e), ("Croissant", 1.80, c), ("Orange juice", 3.50, j)]
      total = sum(q * p for _, p, q in rows)
      lines = ["=" * 30, f"{'CAFÉ KILN':^30}".rstrip(), "=" * 30, f"Customer: {name}"]
      lines += [f"{n:<14}{'x' + str(q):<6}{q * p:>10.2f}" for n, p, q in rows]
      lines += ["-" * 30, f"{'Total':<20}{total:>10.2f}", f"{'of which VAT 24%':<20}{total * 24 / 124:>10.2f}", "=" * 30]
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
  - "Start with the input: three `int(input(...))` lines for the quantities."
  - "Work out each line total and the grand total in variables before printing anything."
  - "Print the receipt one line at a time and press Check often: the message tells you the first line that differs."
  - "The centred title is `f\"{'CAFÉ KILN':^30}\"`."
````

```quiz
- q: "Why does the till use `int(input(...))` for the quantities but plain `input(...)` for the name?"
  options:
    - "Names are shorter"
    - "Quantities are used in arithmetic, so they must be numbers"
    - "input() cannot read numbers"
  answer: 1
  explain: "input() always returns text. Quantities are multiplied by prices, so they are converted; the name is only displayed."
- q: "What does `f\"{6.2:>10.2f}\"` produce?"
  options:
    - "`\"6.20\"`"
    - "`\"      6.20\"` (10 characters)"
    - "`\"6.2       \"`"
  answer: 1
  explain: "Two decimals gives 6.20 (4 characters), right-aligned in a width of 10, so 6 spaces come first."
```

## Module complete

You can now store values, compute with them, shape text and talk to the user. Next you will teach your programs to **make decisions**.
