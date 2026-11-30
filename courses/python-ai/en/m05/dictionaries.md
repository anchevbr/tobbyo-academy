---
title: Dictionaries
status: published
description: Store values under names instead of positions with a dictionary, look them up safely with in and get, add, change and remove entries, and go through keys and values with a loop.
objectives:
  - "Create a dictionary of keys and values, and look up a value by its key"
  - "Avoid a KeyError with in and with get and a default value"
  - "Add, change and remove entries"
  - "Loop over the keys, the values, or both with items()"
  - "Know which values can be keys, and use a tuple as a key"
---
How do you find a word in a dictionary? You do not count pages ("the meaning of 'river' is the 48,213th entry"). You look it up by the **word itself**, and find its meaning next to it. Your phone's contacts work the same way: you look for "Leo", and you find Leo's number. A café menu: you look for "hot chocolate", and next to it is the price.

In each case, there are pairs: something you **look up**, and the **value** that belongs to it. A list is great when position matters (first, second, last), but it is clumsy for this. To find Leo's number in a list, you would have to go through it from the start.

Python has a collection made exactly for looking things up by name: the **dictionary**, or **dict** for short.

## Making a dictionary

A dictionary is written with **curly brackets** `{ }`. Inside are pairs, written `key: value`, separated by commas:

```python run
menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
print(menu)
print(len(menu))
```

- The **key** is what you look things up by: here, the name of a drink.
- The **value** is what you find: here, the price.
- One key and its value together are an **entry** (or an item).

`len()` gives the number of entries. `{}` on its own is an **empty dictionary**.

Long dictionaries are easier to read with one entry per line:

```python run
capitals = {
    "France": "Paris",
    "Japan": "Tokyo",
    "Egypt": "Cairo",
    "Canada": "Ottawa",
}
print(capitals)
```

## Looking things up

To look up a value, put the **key** in square brackets, just like an index, but with a key instead of a position:

```python run
menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
print(menu["tea"])
print(f"Two espressos cost €{2 * menu['espresso']:.2f}")
```

(Inside an f-string that already uses double quotes, write the key with single quotes, as in `menu['espresso']`.)

What if the key is not in the dictionary?

```python run error
menu = {"espresso": 2.20, "tea": 1.80}
print(menu["lemonade"])
```

Python stops with a **KeyError**: `'lemonade'`. There is no entry with that key. There are two ways to avoid this.

### Check first with in

`in` asks whether a **key** is in the dictionary:

```python run
menu = {"espresso": 2.20, "tea": 1.80}
drink = "lemonade"

if drink in menu:
    print(f"{drink}: €{menu[drink]:.2f}")
else:
    print(f"Sorry, we do not have {drink}.")
```

Note that `in` only looks at the **keys**, not the values. `"Paris" in capitals` is `False`, because "Paris" is a value, not a key. To search the values, use `"Paris" in capitals.values()`.

### Use get with a default

The method **`.get(key, default)`** gives the value if the key exists, and the **default** if it does not. No error either way:

```python run
stock = {"pens": 4, "ink": 0}
print(stock.get("pens", 0))
print(stock.get("paper", 0))
print(stock.get("paper", 0) + stock["pens"])
```

There is no paper in the dictionary, so `get` gives the default, 0. That is often exactly the right answer: if a shop has no entry for paper, it has 0 paper. If you leave the default out, `get` gives `None` for a missing key.

## Adding and changing entries

To add an entry, assign to a new key. To change an entry, assign to an existing key. It is the same line either way:

```python run
menu = {"espresso": 2.20, "tea": 1.80}
menu["lemonade"] = 2.90
menu["tea"] = 1.95
print(menu)
```

- `"lemonade"` was not a key, so a new entry is **added**.
- `"tea"` was already a key, so its value is **replaced**.

A dictionary can never have the same key twice. Each key is **unique**, like each word appears only once in a real dictionary.

You can also update a value using its old value, like a variable:

```python run
d = {"x": 1}
d["y"] = 2
d["x"] += 10
print(d)
```

`d["x"] += 10` takes the value of `"x"` (1), adds 10, and stores 11.

## Removing entries

`del` removes an entry, and `.pop(key)` removes it and gives you its value:

```python run
menu = {"espresso": 2.20, "tea": 1.80, "lemonade": 2.90}
del menu["tea"]
price = menu.pop("lemonade")
print(price)
print(menu)
```

Both give a `KeyError` if the key does not exist, so check with `in` first when you are not sure.

## Going through a dictionary

A `for` loop over a dictionary gives you its **keys**, in the order they were added:

```python run
menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
for drink in menu:
    print(drink)
```

With the key, you can look up the value inside the loop. But the neatest way to get both is **`.items()`**, which gives each entry as a (key, value) tuple that you can unpack:

```python run
menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
for drink, price in menu.items():
    print(f"{drink:<15} €{price:.2f}")
```

There are three ways to look inside a dictionary:

| Method | Gives | Example use |
|---|---|---|
| `.keys()` (or the dict itself) | the keys | every drink on the menu |
| `.values()` | the values | `sum(menu.values())`, `max(menu.values())` |
| `.items()` | (key, value) pairs | printing the whole menu |

To go through the keys in alphabetical order, use `sorted()`:

```python run
menu = {"tea": 1.80, "espresso": 2.20, "hot chocolate": 3.00}
for drink in sorted(menu):
    print(f"{drink}: €{menu[drink]:.2f}")
```

## What can be a key?

Values can be anything at all: numbers, strings, lists, even other dictionaries. But **keys** must be things that cannot change: strings, numbers and tuples. A list cannot be a key:

```python run error
places = {["Paris", "France"]: "Eiffel Tower"}
```

`TypeError: unhashable type: 'list'`. "Unhashable" is Python's word for "this can change, so it cannot be used as a key". If a key could change after it was stored, the dictionary could never find it again.

That is one place where tuples shine. A treasure map is a grid, and each square has a (row, column) position. A tuple works perfectly as a key:

```python run
treasure_map = {(2, 3): "gold", (0, 1): "trap", (4, 4): "map piece"}
square = (2, 3)
print(treasure_map.get(square, "nothing here"))
print(treasure_map.get((1, 1), "nothing here"))
```

## Values can be anything

A value can be a list or even another dictionary. That lets you store rich information:

```python run
contacts = {
    "Leo": {"phone": "555-0142", "city": "Toronto"},
    "Zara": {"phone": "555-0199", "city": "Sydney"},
}
print(contacts["Zara"]["city"])

timetable = {"Monday": ["maths", "art"], "Tuesday": ["science", "music", "sport"]}
print(len(timetable["Tuesday"]))
```

`contacts["Zara"]` is Zara's own dictionary, and `["city"]` looks up the city in it. Read the brackets from left to right, one step at a time. You will build data like this in the checkpoint of this module.

## Common mistakes

**A KeyError for a missing key.** Check with `in`, or use `.get(key, default)`.

**Forgetting the quotes around a string key.** `menu[tea]` looks for a **variable** called `tea`, which gives a `NameError`. Write `menu["tea"]`.

**Searching for a value with `in`.** `in` checks keys only. Use `in d.values()` for values.

**Using a list as a key.** Lists can change, so they cannot be keys. Use a tuple.

**Expecting a dictionary to have positions.** `menu[0]` looks for the **key** 0, not the first entry. Dictionaries are for looking up by key.

## Your turn

```exercise
title: What does it cost?
prompt: |
  Ask for a drink with `input("Drink: ")`. If it is on the menu, print its price, like `tea: €1.80`. If not, print `Sorry, we do not have lemonade.` (with the drink that was asked for). Capitals and spaces in the answer should not matter.
stdin: ["tea"]
starter: |
  menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
  drink = input("Drink: ")
solution: |
  menu = {"espresso": 2.20, "tea": 1.80, "hot chocolate": 3.00}
  drink = input("Drink: ").strip().lower()
  if drink in menu:
      print(f"{drink}: €{menu[drink]:.2f}")
  else:
      print(f"Sorry, we do not have {drink}.")
tests: |
  def last(d):
      return run_again([d]).strip().splitlines()[-1].strip()
  for d, want in [("tea", "tea: €1.80"), ("Espresso ", "espresso: €2.20"), ("hot chocolate", "hot chocolate: €3.00"), ("lemonade", "Sorry, we do not have lemonade.")]:
      check(last(d) == want, "For {!r} the program should print: {}\nIt printed: {}".format(d, want, last(d)))
hints:
  - "Tidy the answer: .strip().lower()"
  - "if drink in menu: checks the keys. Inside, menu[drink] is the price."
```

````exercise
title: Café order
prompt: |
  Using the `menu` dictionary, work out the cost of the order in the `order` list (an item appears once for each one ordered). Items that are not on the menu are printed as `Not on the menu: <item>` and skipped. Finally print the total with two decimals.

  For the starter's order:

  ```text
  Not on the menu: tea
  Total: €8.00
  ```
starter: |
  menu = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50}
  order = ["espresso", "croissant", "tea", "espresso", "croissant"]
solution: |
  menu = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50}
  order = ["espresso", "croissant", "tea", "espresso", "croissant"]
  total = 0
  for item in order:
      if item in menu:
          total += menu[item]
      else:
          print(f"Not on the menu: {item}")
  print(f"Total: €{total:.2f}")
tests: |
  check(output_lines == ["Not on the menu: tea", "Total: €8.00"], "The output should be: Not on the menu: tea / Total: €8.00 (two espressos and two croissants).")
  check("menu[" in source or "menu.get(" in source, "Look prices up in the menu dictionary.")
hints:
  - "Loop over the order; check if item in menu: before looking the price up."
  - "Add menu[item] to a running total."
````

```exercise
title: Stock update
prompt: |
  The starter has a shop's stock. Make these changes, in this order:

  1. 3 apples were sold;
  2. a delivery of 12 lemons arrived (lemons are new);
  3. the shop stops selling pears: remove them.

  Then print every item and its quantity, in **alphabetical order**, one per line, like `apples: 7`.
starter: |
  stock = {"pears": 5, "apples": 10, "bananas": 6}
solution: |
  stock = {"pears": 5, "apples": 10, "bananas": 6}
  stock["apples"] -= 3
  stock["lemons"] = 12
  del stock["pears"]
  for item in sorted(stock):
      print(f"{item}: {stock[item]}")
tests: |
  check(stock == {"apples": 7, "bananas": 6, "lemons": 12}, "The stock should end up as apples 7, bananas 6, lemons 12, with no pears.")
  check(output_lines == ["apples: 7", "bananas: 6", "lemons: 12"], "Print the items in alphabetical order: apples: 7 / bananas: 6 / lemons: 12")
hints:
  - "stock[\"apples\"] -= 3 and stock[\"lemons\"] = 12"
  - "del stock[\"pears\"] removes an entry."
  - "for item in sorted(stock): goes through the keys in alphabetical order."
```

```exercise
title: Currency converter
prompt: |
  The starter has exchange rates: how much of each currency you get for €1. Ask for an amount in euros (`Euros: `) and a currency code (`Currency: `). Print the converted amount with two decimals, like `€50.00 = 54.00 USD`. If the code is not in the dictionary, print `Unknown currency: XYZ` (with the code that was typed, in capitals). Codes may be typed in small letters.
stdin: ["50", "usd"]
starter: |
  rates = {"USD": 1.08, "GBP": 0.85, "JPY": 162.0, "INR": 90.5}
  euros = float(input("Euros: "))
  code = input("Currency: ")
solution: |
  rates = {"USD": 1.08, "GBP": 0.85, "JPY": 162.0, "INR": 90.5}
  euros = float(input("Euros: "))
  code = input("Currency: ").strip().upper()
  rate = rates.get(code)
  if rate is None:
      print(f"Unknown currency: {code}")
  else:
      print(f"€{euros:.2f} = {euros * rate:.2f} {code}")
tests: |
  def last(e, c):
      return run_again([e, c]).strip().splitlines()[-1].strip()
  for e, c, want in [("50", "usd", "€50.00 = 54.00 USD"), ("10", "GBP", "€10.00 = 8.50 GBP"), ("2.5", "jpy", "€2.50 = 405.00 JPY"), ("100", "chf", "Unknown currency: CHF")]:
      check(last(e, c) == want, "For {} euros in {!r} the program should print: {}\nIt printed: {}".format(e, c, want, last(e, c)))
hints:
  - "Tidy the code with .strip().upper(), because the keys are in capitals."
  - "rates.get(code) gives None when the code is missing; or check with if code in rates:."
  - "The converted amount is euros * rate."
```

```quiz
- q: "What does this print? `d = {\"x\": 1}`, `d[\"y\"] = 2`, `d[\"x\"] += 10`, `print(d)`"
  options:
    - "`{'x': 1, 'y': 2}`"
    - "`{'x': 11, 'y': 2}`"
    - "`{'x': 11}`"
    - "An error"
  answer: 1
  explain: "\"y\" is added as a new entry, and the value of \"x\" goes from 1 to 11."
- q: "What does this print? `stock = {\"pens\": 4, \"ink\": 0}` then `print(stock.get(\"paper\", 0) + stock[\"pens\"])`"
  options:
    - "`4`"
    - "`0`"
    - "`None`"
    - "A KeyError"
  answer: 0
  explain: "get gives the default 0 for the missing key \"paper\", and 0 + 4 is 4."
- q: "What does `\"Paris\" in {\"France\": \"Paris\"}` give?"
  options:
    - "`True`"
    - "`False`"
  answer: 1
  explain: "in checks the keys, not the values. \"France\" is a key; \"Paris\" is a value."
- q: "After `d = {\"a\": 1}` and `d[\"a\"] = 5`, what is `d`?"
  options:
    - "`{\"a\": 1, \"a\": 5}`"
    - "`{\"a\": 5}`"
    - "An error"
  answer: 1
  explain: "Keys are unique. Assigning to an existing key replaces its value."
- q: "Which of these can be a dictionary key?"
  options:
    - "`[1, 2]`"
    - "`(1, 2)`"
    - "Both"
  answer: 1
  explain: "Keys must not be able to change. A tuple is immutable; a list is not."
- q: "Which loop gives you both the key and the value of each entry?"
  options:
    - "`for k in d:`"
    - "`for k, v in d.items():`"
    - "`for v in d.values():`"
  answer: 1
  explain: "items() gives (key, value) pairs, which the loop unpacks."
```

## Key ideas

- A **dictionary** stores **key: value** pairs in curly brackets, and finds values by key: `menu["tea"]`.
- A missing key gives a **KeyError**. Check with `key in d`, or use `d.get(key, default)`.
- `d[key] = value` adds a new entry or replaces an existing one. Keys are unique.
- `del d[key]` and `d.pop(key)` remove entries.
- A loop over a dictionary gives its keys. `.values()` gives the values, and `.items()` gives (key, value) pairs.
- Keys must be immutable (strings, numbers, tuples). Values can be anything, even lists and dictionaries.

## New words

- **Dictionary (dict)**: a collection of key: value pairs, for looking values up by key.
- **Key**: what you look up in a dictionary; each key appears only once.
- **Value**: what is stored under a key.
- **Entry**: one key together with its value.
- **KeyError**: the error when you look up a key that is not in the dictionary.
- **Default**: the value `get` gives back when the key is missing.
