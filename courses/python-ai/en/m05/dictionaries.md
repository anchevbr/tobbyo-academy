---
title: Dictionaries
status: published
description: Look values up by key with dictionaries, add, change and remove entries, loop over keys and values, count things, and nest data.
objectives:
  - "Create dictionaries and look values up by key"
  - "Add, update and remove entries, and use get() safely"
  - "Loop over items, count with a dictionary, and nest data structures"
---
A list finds things by **position**. Often you want to find things by **name** instead: the price of an espresso, the phone number of a friend, the capital of a country. A **dictionary** (`dict`) stores pairs of **keys** and **values**, and finds a value by its key, instantly, however large the dictionary is.

## Creating and looking up

```python run
prices = {"espresso": 2.20, "croissant": 1.80, "juice": 3.50}
print(prices["espresso"])
print(len(prices))
print("tea" in prices)       # in checks the keys
```

Each entry is `key: value`, and entries are separated by commas inside curly braces. Keys are usually strings or numbers, and each key appears only once.

Asking for a key that is not there is a `KeyError`:

```python run error
prices = {"espresso": 2.20}
print(prices["tea"])
```

`get` returns `None`, or a default you choose, instead of failing:

```python run
prices = {"espresso": 2.20}
print(prices.get("tea"))
print(prices.get("tea", 0))
```

## Adding, changing, removing

Assigning to a key adds the entry if it is new, or replaces the value if it exists:

```python run
stock = {"espresso": 40}
stock["croissant"] = 12      # add
stock["espresso"] -= 1       # change
removed = stock.pop("croissant")
print(stock, removed)
```

## Looping

```python run
capitals = {"Greece": "Athens", "Portugal": "Lisbon", "Norway": "Oslo"}
for country in capitals:               # keys
    print(country)
for country, city in capitals.items(): # key-value pairs
    print(f"The capital of {country} is {city}.")
print(list(capitals.values()))
```

Dictionaries remember the order in which keys were added.

## Counting with a dictionary

One of the most useful patterns in programming: count how often each thing appears.

```python run
text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
```

`counts.get(word, 0)` is 0 the first time a word is seen, so every count starts from zero. To list the most common first, sort the items by their value:

```python run
counts = {"the": 3, "cat": 1, "and": 2, "hat": 1, "bat": 1}
for word, n in sorted(counts.items(), key=lambda pair: pair[1], reverse=True):
    print(word, n)
```

`lambda pair: pair[1]` is a tiny unnamed function that picks the count out of each pair. You will learn about `lambda` in Module 6.

## Nesting

Values can be lists or dictionaries themselves, which lets you describe almost any data. This is the shape of most data you will meet on the web (JSON):

```python run
student = {
    "name": "Eleni",
    "scores": [88, 92, 79],
    "address": {"city": "Thessaloniki", "postcode": "54622"},
}
print(student["scores"][1])
print(student["address"]["city"])
student["scores"].append(95)
print(sum(student["scores"]) / len(student["scores"]))
```

````exercise
title: Café order
prompt: |
  Using the `menu` dictionary, work out the cost of the order in the `order` list (each item appears once per unit ordered). Items not on the menu are printed as `Not on the menu: <item>` and skipped. Finally print the total with two decimals.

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
  - "Loop over the order; check `if item in menu:` before looking the price up."
  - "Add `menu[item]` to a running total."
````

````exercise
title: Letter frequencies
prompt: |
  Read a line of text and count how often each **letter** appears, ignoring case and anything that is not a letter. Then print the three most common letters with their counts, most common first, as `letter: count`. If two letters have the same count, the one that appeared first in the text comes first (sorting keeps that order for you).

  For `Banana bread and bananas`:

  ```text
  a: 8
  n: 5
  b: 3
  ```
stdin: ["Banana bread and bananas"]
starter: |
  text = input("Text: ")
  counts = {}
solution: |
  text = input("Text: ")
  counts = {}
  for ch in text.lower():
      if ch.isalpha():
          counts[ch] = counts.get(ch, 0) + 1
  ranked = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)
  for letter, n in ranked[:3]:
      print(f"{letter}: {n}")
tests: |
  def top(t):
      return [l.rstrip() for l in run_again([t]).strip().splitlines()][1:]
  check(defined("counts") and counts.get("a") == 8 and "A" not in counts and " " not in counts, "counts should hold lowercase letters only; 'a' appears 8 times.")
  check(top("Banana bread and bananas") == ["a: 8", "n: 5", "b: 3"], "For 'Banana bread and bananas' print a: 8 / n: 5 / b: 3")
  check(top("Mississippi!") == ["i: 4", "s: 4", "p: 2"], "For 'Mississippi!' print i: 4 / s: 4 / p: 2")
hints:
  - "Loop over `text.lower()` and count only characters where `ch.isalpha()` is True."
  - "Sort the items by count: `sorted(counts.items(), key=lambda pair: pair[1], reverse=True)`."
  - "Then print the first three with a slice: `[:3]`."
````

```quiz
- q: "What does `d.get(\"x\", 0)` return if `\"x\"` is not a key of `d`?"
  options:
    - "A KeyError"
    - "`0`"
    - "`None`"
  answer: 1
  explain: "get returns the default you give it when the key is missing (None if you give none)."
- q: "What does `\"Athens\" in {\"Greece\": \"Athens\"}` give?"
  options:
    - "`True`"
    - "`False`"
  answer: 1
  explain: "in checks the keys of a dictionary, not its values. Use `in d.values()` to search the values."
- q: "After `d = {\"a\": 1}` and `d[\"a\"] = 5`, what is `d`?"
  options:
    - "`{\"a\": 1, \"a\": 5}`"
    - "`{\"a\": 5}`"
    - "An error"
  answer: 1
  explain: "Keys are unique; assigning to an existing key replaces its value."
```

## Key ideas

- A dictionary maps keys to values: `{"key": value}`; look up with `d[key]`.
- Assigning to a key adds or replaces; `pop` removes; `get(key, default)` avoids `KeyError`.
- Loop with `.items()` for key-value pairs. `in` checks keys.
- `counts[k] = counts.get(k, 0) + 1` is the counting pattern.
- Dictionaries and lists nest to describe structured data.
