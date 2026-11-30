---
title: "Checkpoint: inventory manager"
status: published
description: "Module 5 checkpoint: build a stock manager for a shop that stores items in a dictionary of dictionaries, checks every command, and prints a sorted stock report."
objectives:
  - "Choose a data structure for a real problem, and explain the choice"
  - "Read text commands with split() and check them before using them"
  - "Update nested dictionaries"
  - "Produce a sorted, aligned report from a collection"
---
The little shop next to Corner Café needs a **stock manager**: a program that keeps track of what is on the shelves. The staff type short commands, like `add apples 12 0.50` when a delivery arrives or `sell apples 5` when customers buy something. The program keeps the stock up to date and prints a report whenever someone asks. This is a small version of the software behind every till, warehouse and online shop.

This checkpoint uses the whole of Module 5: dictionaries (and dictionaries inside dictionaries), lists, `split` and `join`, sorting, and choosing the right collection. It also uses loops that keep asking from Module 4, decisions from Module 3 and f-string layouts from Module 2.

## Choosing the data structure

Before writing any code, decide how to store the stock. Use the four questions from the last lesson.

1. **Will we look things up by name?** Yes! Every command names an item: `sell apples 5`. So the stock is a **dictionary**, with the item names as keys.
2. What is the value for each item? Each item has **two** facts: how many there are, and the price of one. A small dictionary with the keys `"qty"` and `"price"` keeps them together, with clear names.

So the stock is a **dictionary of dictionaries**:

```python run
inventory = {
    "apples": {"qty": 12, "price": 0.50},
    "pears": {"qty": 3, "price": 0.90},
}
print(inventory["pears"]["qty"])
inventory["pears"]["qty"] += 10
print(inventory["pears"])
inventory["kiwis"] = {"qty": 6, "price": 0.40}
print(sorted(inventory))
```

Read `inventory["pears"]["qty"]` one step at a time: first the pears' dictionary, then the quantity inside it. A new item is added by giving it its own small dictionary.

Why not a list of items? To sell apples, we would have to search the list for them every time. With a dictionary, `inventory["apples"]` goes straight there.

## Reading a command

A command is a line of text, such as `add apples 12 0.50`. `.split()` cuts it into words:

```python run
line = "add apples 12 0.50"
words = line.split()
print(words)
print(len(words))
```

Now each part is at a known position: `words[0]` is the action, `words[1]` the item, `words[2]` the quantity and `words[3]` the price. They are all strings, so the quantity is converted with `int()` and the price with `float()`.

But people make typing mistakes. `add milk 2` has only three words, and `words[3]` would crash with an `IndexError`. So **before** using the parts, check that the command has the right **number of words**:

| Command | Number of words |
|---|---|
| `add <item> <qty> <price>` | 4 |
| `sell <item> <qty>` | 3 |
| `report` | 1 |
| `quit` | 1 |

Anything else is an unknown command. This is validation again, as in Module 3: check first, then use.

## The plan

1. Start with an empty inventory: `inventory = {}`.
2. Keep asking for a command with the prompt `> `:
    1. split it into words;
    2. if it is `quit`: stop the loop;
    3. if it is an `add` with 4 words: add the stock (a new item, or more of an old one) and set the price;
    4. if it is a `sell` with 3 words: check that the item exists and that there is enough, then sell;
    5. if it is `report`: print every item in alphabetical order, and the total value;
    6. otherwise: `Unknown command: ...`.

## The report

The report has one line per item, with three columns, like the receipt in Module 2: the item name left-aligned in 12 characters, the quantity right-aligned in 5, and the **stock value** (quantity × price) right-aligned in 9 with two decimals. Items with fewer than 5 left get `  LOW` at the end, so the staff know what to order.

```python run
item, qty, price = "pears", 3, 0.90
row = f"{item:<12}{qty:>5}{qty * price:>9.2f}"
if qty < 5:
    row += "  LOW"
print(row)
```

## Your turn

```exercise
title: Low stock alert
prompt: |
  Print the names of the items with **fewer than 5** in stock, in alphabetical order, one per line. For the starter's inventory, that is `bananas`, then `pears`. If nothing is low, print `Stock is fine.`
starter: |
  inventory = {
      "pears": {"qty": 3, "price": 0.90},
      "apples": {"qty": 12, "price": 0.50},
      "bananas": {"qty": 0, "price": 0.30},
      "kiwis": {"qty": 5, "price": 0.40},
  }
solution: |
  inventory = {
      "pears": {"qty": 3, "price": 0.90},
      "apples": {"qty": 12, "price": 0.50},
      "bananas": {"qty": 0, "price": 0.30},
      "kiwis": {"qty": 5, "price": 0.40},
  }
  low = sorted([name for name, info in inventory.items() if info["qty"] < 5])
  if low:
      for name in low:
          print(name)
  else:
      print("Stock is fine.")
tests: |
  check(output_lines == ["bananas", "pears"], "The output should be bananas, then pears. (kiwis has exactly 5, which is not fewer than 5.)")
  import io, contextlib
  ns = {}
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      exec(source.replace('"pears": {"qty": 3', '"pears": {"qty": 30').replace('"bananas": {"qty": 0', '"bananas": {"qty": 9'), ns)
  check(buf.getvalue().strip() == "Stock is fine.", "When no item is below 5, print: Stock is fine.")
hints:
  - "Loop over inventory.items(): each pair is a name and its own dictionary."
  - "Collect the low names with a comprehension or a loop, then sort them with sorted()."
  - "An empty list is falsy: if low: ... else: print(\"Stock is fine.\")"
```

````exercise
title: Read a command
prompt: |
  Ask for one command with `input("> ")` and split it into words. Then print what it means:

  - for `add <item> <qty> <price>` (exactly 4 words): `Add 12 apples at €0.50`
  - for `sell <item> <qty>` (exactly 3 words): `Sell 5 apples`
  - for anything else: `Unknown command: <the whole line>`

  ```text
  > add apples 12 0.50
  Add 12 apples at €0.50
  ```
stdin: ["add apples 12 0.50"]
starter: |
  line = input("> ")
  words = line.split()
solution: |
  line = input("> ")
  words = line.split()
  if len(words) == 4 and words[0] == "add":
      item = words[1]
      qty = int(words[2])
      price = float(words[3])
      print(f"Add {qty} {item} at €{price:.2f}")
  elif len(words) == 3 and words[0] == "sell":
      print(f"Sell {int(words[2])} {words[1]}")
  else:
      print(f"Unknown command: {line}")
tests: |
  def last(c):
      return run_again([c]).strip().splitlines()[-1].strip()
  for c, want in [("add apples 12 0.50", "Add 12 apples at €0.50"), ("sell pears 3", "Sell 3 pears"), ("add milk 2", "Unknown command: add milk 2"), ("buy tea 1", "Unknown command: buy tea 1"), ("add tea 20 3.2", "Add 20 tea at €3.20"), ("sell", "Unknown command: sell")]:
      check(last(c) == want, "For the command {!r} the program should print: {}\nIt printed: {}".format(c, want, last(c)))
hints:
  - "Check the number of words and the first word together: if len(words) == 4 and words[0] == \"add\":"
  - "Convert the parts: int(words[2]) for the quantity, float(words[3]) for the price."
  - "Everything else goes to the else, with the whole line."
````

````exercise
title: Stock manager
checkpoint: true
prompt: |
  Write the stock manager. It starts with an empty `inventory` and reads commands with the prompt `> ` until `quit`:

  | Command | Effect and reply |
  |---|---|
  | `add <item> <qty> <price>` | adds the quantity (creating the item if new) and sets the unit price; replies `Added <qty> <item>` |
  | `sell <item> <qty>` | reduces the stock and replies `Sold <qty> <item>`; for an unknown item `Unknown item: <item>`; if there is not enough, `Not enough <item>: only <n> left` and nothing changes |
  | `report` | prints every item in alphabetical order, then the total stock value (see below) |
  | `quit` | ends the program |
  | anything else, including a command with the wrong number of words | `Unknown command: <the whole line>` |

  Each report line has the item left-aligned in 12, the quantity right-aligned in 5, and the stock value (quantity × price) right-aligned in 9 with two decimals. Items with fewer than 5 in stock get `  LOW` (two spaces, then LOW) at the end. A sample session:

  ```text
  > add apples 12 0.50
  Added 12 apples
  > add pears 3 0.90
  Added 3 pears
  > sell apples 5
  Sold 5 apples
  > sell pears 4
  Not enough pears: only 3 left
  > sell kiwis 1
  Unknown item: kiwis
  > add apples 2 0.55
  Added 2 apples
  > report
  apples          9     4.95
  pears           3     2.70  LOW
  Total value: €7.65
  > quit
  ```

  Tip: `line.split()` turns a command into a list of words; check its length before using the parts.
stdin: ["add apples 12 0.50", "add pears 3 0.90", "sell apples 5", "sell pears 4", "sell kiwis 1", "add apples 2 0.55", "report", "quit"]
starter: |
  inventory = {}

  while True:
      line = input("> ")
      words = line.split()
solution: |
  inventory = {}

  while True:
      line = input("> ")
      words = line.split()
      if words == ["quit"]:
          break
      if len(words) == 4 and words[0] == "add":
          item, qty, price = words[1], int(words[2]), float(words[3])
          if item in inventory:
              inventory[item]["qty"] += qty
              inventory[item]["price"] = price
          else:
              inventory[item] = {"qty": qty, "price": price}
          print(f"Added {qty} {item}")
      elif len(words) == 3 and words[0] == "sell":
          item, qty = words[1], int(words[2])
          if item not in inventory:
              print(f"Unknown item: {item}")
          elif inventory[item]["qty"] < qty:
              print(f"Not enough {item}: only {inventory[item]['qty']} left")
          else:
              inventory[item]["qty"] -= qty
              print(f"Sold {qty} {item}")
      elif words == ["report"]:
          total = 0
          for item in sorted(inventory):
              qty = inventory[item]["qty"]
              value = qty * inventory[item]["price"]
              total += value
              row = f"{item:<12}{qty:>5}{value:>9.2f}"
              if qty < 5:
                  row += "  LOW"
              print(row)
          print(f"Total value: €{total:.2f}")
      else:
          print(f"Unknown command: {line}")
tests: |
  def reference(commands):
      inv, out = {}, []
      for line in commands:
          w = line.split()
          if w == ["quit"]:
              break
          if len(w) == 4 and w[0] == "add":
              item, q, p = w[1], int(w[2]), float(w[3])
              cur = inv.get(item, {"qty": 0})
              inv[item] = {"qty": cur["qty"] + q, "price": p}
              out.append("Added {} {}".format(q, item))
          elif len(w) == 3 and w[0] == "sell":
              item, q = w[1], int(w[2])
              if item not in inv:
                  out.append("Unknown item: " + item)
              elif inv[item]["qty"] < q:
                  out.append("Not enough {}: only {} left".format(item, inv[item]["qty"]))
              else:
                  inv[item]["qty"] -= q
                  out.append("Sold {} {}".format(q, item))
          elif w == ["report"]:
              total = 0
              for item in sorted(inv):
                  q = inv[item]["qty"]; v = q * inv[item]["price"]; total += v
                  out.append("{:<12}{:>5}{:>9.2f}".format(item, q, v) + ("  LOW" if q < 5 else ""))
              out.append("Total value: €{:.2f}".format(total))
          else:
              out.append("Unknown command: " + line)
      return out

  def replies(commands):
      lines = [l.rstrip() for l in run_again(commands).strip().splitlines()]
      return [l for l in lines if not l.startswith(">")]

  sessions = [
      ["add apples 12 0.50", "add pears 3 0.90", "sell apples 5", "sell pears 4", "sell kiwis 1", "add apples 2 0.55", "report", "quit"],
      ["report", "add tea 20 3.20", "add coffee 4 6.50", "sell tea 20", "report", "quit"],
      ["add milk 2", "buy milk 1", "sell", "add bread 10 1.10", "sell bread 3", "sell bread 7", "report", "quit"],
  ]
  for commands in sessions:
      want = reference(commands)
      got = replies(commands)
      for i, line in enumerate(want):
          check(i < len(got), "After the command(s) {}, the program stopped early. Expected next: {!r}".format(", ".join(commands[:4]) + "…", line))
          check(got[i] == line, "In the session starting {!r}, reply {} should be\n{!r}\nbut it is\n{!r}".format(commands[0], i + 1, line, got[i]))
      check(len(got) == len(want), "The program printed extra lines at the end of the session starting {!r}.".format(commands[0]))
hints:
  - "Handle quit first with break, then use if/elif on the first word and the number of words."
  - "For add, create the item's dictionary if it is new, otherwise update its quantity and price."
  - "For sell, check three cases in order: unknown item, not enough stock, then the sale."
  - "For the report, loop over sorted(inventory) and keep a running total of the values."
  - "For `sell`, check the two error cases before changing anything."
  - "For `report`, loop over `sorted(inventory)`, which gives the item names in alphabetical order."
````

```quiz
- q: "Why is the stock a dictionary of dictionaries rather than a list?"
  options:
    - "Lists cannot hold numbers"
    - "Commands name the item, so looking items up by name must be quick and simple"
    - "Dictionaries are always faster at everything"
  answer: 1
  explain: "Every command refers to an item by its name, and looking up by key is exactly what a dictionary does."
- q: "In the report, why loop over `sorted(inventory)` instead of `inventory`?"
  options:
    - "Dictionaries cannot be looped over"
    - "To print the items in alphabetical order, not the order they were added"
    - "To remove duplicates"
  answer: 1
  explain: "sorted() on a dictionary gives its keys in alphabetical order, as the report needs."
- q: "Why check `len(words)` before using `words[3]`?"
  options:
    - "So that a command with too few words gives a clear message instead of an IndexError"
    - "Because split() sometimes returns a dictionary"
    - "To make the program faster"
  answer: 0
  explain: "A command like add milk 2 has only 3 words; words[3] would crash. Checking first lets the program answer politely."
- q: "`inventory = {\"tea\": {\"qty\": 20, \"price\": 3.20}}`. What is the stock value of tea?"
  options:
    - "€23.20"
    - "€64.00"
    - "€3.20"
  answer: 1
  explain: "The stock value is the quantity times the price: 20 × 3.20 = 64.00."
```

## Module complete

You can now hold and organise real amounts of data: rows in lists, fixed groups in tuples, look-ups in dictionaries, unique things in sets, and all of them nested together.

Your programs are getting longer, though, and the stock manager is already one long block of code. The final module of Part 1 gives you the most important tool for keeping code under control: **functions**.
