---
title: "Checkpoint: inventory manager"
status: published
description: "Module 5 checkpoint: build a command-driven stock manager that stores items in nested dictionaries, validates every command and prints a sorted stock report."
objectives:
  - "Model data with nested dictionaries"
  - "Parse text commands and validate them"
  - "Produce a sorted, aligned report from a collection"
---
The corner shop next to Café Kiln wants a stock manager. Staff type short commands; the program keeps the inventory up to date and prints a report on request. This is a small version of the software behind every till, warehouse and online shop.

The inventory is a dictionary of dictionaries. Each item name maps to its quantity and unit price:

```python run
inventory = {
    "apples": {"qty": 12, "price": 0.50},
    "pears": {"qty": 3, "price": 0.90},
}
print(inventory["pears"]["qty"])
inventory["pears"]["qty"] += 10
print(inventory["pears"])
```

## Warm-up: low stock

```exercise
title: Low stock alert
prompt: |
  Print the names of the items with fewer than 5 in stock, in alphabetical order, one per line. For the starter's inventory:

  `bananas`
  `pears`

  If nothing is low, print `Stock is fine.`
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
  low = sorted(name for name, info in inventory.items() if info["qty"] < 5)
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
  - "Loop over `inventory.items()`: each pair is a name and its info dictionary."
  - "Collect the low names in a list, then `sorted()` them."
```

## The stock manager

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
  - "Handle `quit` first with `break`, then use `if`/`elif` on the first word and the number of words."
  - "For `add`, create the item's dictionary if it is new, otherwise update its quantity and price."
  - "For `sell`, check the two error cases before changing anything."
  - "For `report`, loop over `sorted(inventory)`, which gives the item names in alphabetical order."
````

```quiz
- q: "Why does the inventory use a dictionary of dictionaries rather than a list?"
  options:
    - "Lists cannot hold numbers"
    - "Commands name the item, so looking items up by name must be quick and simple"
    - "Dictionaries are always faster at everything"
  answer: 1
  explain: "Every command refers to an item by name: lookup by key is exactly what a dictionary does."
- q: "In the report, why loop over `sorted(inventory)` instead of `inventory`?"
  options:
    - "Dictionaries cannot be looped over"
    - "To print the items in alphabetical order, not the order they were added"
    - "To remove duplicates"
  answer: 1
  explain: "sorted() on a dictionary gives its keys in order; the report specification asks for alphabetical order."
```

## Module complete

You can now hold and organise real amounts of data. Your programs are getting longer, though, and the stock manager is already a single long block. The final module of Part 1 gives you the most important tool for keeping code under control: **functions**.
