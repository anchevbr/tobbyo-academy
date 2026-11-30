---
title: lambda, map and filter
status: published
description: Use small lambda functions as arguments, transform and filter with map and filter, sort and group with key functions, and compare this style with comprehensions.
objectives:
  - "Write lambda functions for key= arguments and callbacks"
  - "Use map and filter, and know their comprehension equivalents"
  - "Sort by several criteria with key functions and operator helpers"
---
You met `lambda` in Module 6 for sorting keys. This lesson completes the picture with the classic functional tools, `map` and `filter`, and the helpers that make key functions short and fast.

## map and filter

`map(function, items)` applies a function to every item; `filter(function, items)` keeps the items for which the function returns something truthy. Both return lazy iterators:

```python run
prices = [2.20, 1.80, 3.50]
with_vat = map(lambda p: round(p * 1.24, 2), prices)
print(list(with_vat))

words = ["kiln", "", "oven", " ", "bread"]
print(list(filter(lambda w: w.strip(), words)))
print(list(map(str.upper, ["tea", "cake"])))     # any function works, not only lambdas
print(list(map(int, "4 8 15 16".split())))
```

The comprehension equivalents:

```python run
prices = [2.20, 1.80, 3.50]
print([round(p * 1.24, 2) for p in prices])
print([w for w in ["kiln", "", "oven", " ", "bread"] if w.strip()])
```

Most Python developers prefer comprehensions, because the expression is written inline and reads left to right. `map` is neat when you already have a named function, as in `map(int, parts)`.

## Sorting by several criteria

A key function can return a tuple, and tuples compare item by item. To sort by one field descending and another ascending, negate the number:

```python run
players = [("Marco", 80, 312), ("Eleni", 95, 340), ("Sam", 80, 330), ("Yuki", 95, 301)]
# most points first, then fastest time
print(sorted(players, key=lambda p: (-p[1], p[2])))
```

For text fields you cannot negate, sort twice: Python's sort is **stable** (equal items keep their order), so sort by the secondary key first, then by the primary key:

```python run
people = [("Zoe", "Athens"), ("Ada", "Patras"), ("Max", "Athens"), ("Eli", "Patras")]
people.sort(key=lambda p: p[0])                 # secondary: name
people.sort(key=lambda p: p[1], reverse=True)   # primary: city, descending
print(people)
```

## operator: ready-made key functions

The `operator` module has fast, readable replacements for the most common lambdas:

```python run
from operator import itemgetter, attrgetter
from dataclasses import dataclass

rows = [{"item": "tea", "sold": 12}, {"item": "cake", "sold": 30}]
print(max(rows, key=itemgetter("sold")))

@dataclass
class Lesson:
    module: int
    title: str

lessons = [Lesson(7, "Tracebacks"), Lesson(5, "Lists")]
print(sorted(lessons, key=attrgetter("module")))
```

`itemgetter("sold")` is equivalent to `lambda r: r["sold"]`; `attrgetter("module")` to `lambda x: x.module`.

## lambda's limits

A lambda is a single expression with no name. That is its strength for short arguments, and its weakness for anything else: no statements, no docstring, and tracebacks show it only as `<lambda>`. Never write `name = lambda ...`; if a function deserves a name, use `def`.

````exercise
title: Parse and filter with map
prompt: |
  `data` is a line of comma-separated values, some of them not numbers. Using `map` and `filter` (no loops), build:

  - `cleaned`: the parts with surrounding spaces removed,
  - `numbers`: the parts that are whole numbers (`str.isdigit`), converted with `int`,
  - `big`: the numbers greater than 10.

  Print `big`.
starter: |
  data = " 4, 17, x, 23 ,  , 8, 42"
solution: |
  data = " 4, 17, x, 23 ,  , 8, 42"
  cleaned = list(map(str.strip, data.split(",")))
  numbers = list(map(int, filter(str.isdigit, cleaned)))
  big = list(filter(lambda n: n > 10, numbers))
  print(big)
tests: |
  check(cleaned == ["4", "17", "x", "23", "", "8", "42"], "cleaned should hold every part, stripped.")
  check(numbers == [4, 17, 23, 8, 42], "numbers should hold the whole numbers as ints.")
  check(big == [17, 23, 42] and output.strip() == "[17, 23, 42]", "big should be [17, 23, 42], and be printed.")
  check("map(" in source and "filter(" in source and " for " not in source, "Use map and filter rather than loops or comprehensions.")
hints:
  - "`map(str.strip, data.split(\",\"))` strips every part."
  - "`map(int, filter(str.isdigit, cleaned))` keeps the digits and converts them."
````

````exercise
title: League table
prompt: |
  Sort the teams into a league table: most **points** first (3 for a win, 1 for a draw), then the best **goal difference** (scored − conceded), then **name** alphabetically. Use `sorted` with a `key` that returns a tuple, then print the table:

  ```text
  1. Patras 7 pts (+3)
  2. Athens 7 pts (+2)
  3. Larissa 4 pts (+0)
  4. Volos 4 pts (+0)
  5. Chania 0 pts (-5)
  ```
starter: |
  teams = [
      # name, won, drawn, lost, scored, conceded
      ("Athens", 2, 1, 0, 6, 4),
      ("Volos", 1, 1, 1, 4, 4),
      ("Patras", 2, 1, 0, 5, 2),
      ("Chania", 0, 0, 3, 1, 6),
      ("Larissa", 1, 1, 1, 3, 3),
  ]
solution: |
  teams = [
      # name, won, drawn, lost, scored, conceded
      ("Athens", 2, 1, 0, 6, 4),
      ("Volos", 1, 1, 1, 4, 4),
      ("Patras", 2, 1, 0, 5, 2),
      ("Chania", 0, 0, 3, 1, 6),
      ("Larissa", 1, 1, 1, 3, 3),
  ]

  def points(t):
      return 3 * t[1] + t[2]

  def difference(t):
      return t[4] - t[5]

  table = sorted(teams, key=lambda t: (-points(t), -difference(t), t[0]))
  for i, t in enumerate(table, start=1):
      print(f"{i}. {t[0]} {points(t)} pts ({difference(t):+d})")
tests: |
  check(output_lines == ["1. Patras 7 pts (+3)", "2. Athens 7 pts (+2)", "3. Larissa 4 pts (+0)", "4. Volos 4 pts (+0)", "5. Chania 0 pts (-5)"], "The table should be printed exactly as shown.")
  check("key=" in source, "Sort with a key function.")
hints:
  - "Points: `3 * won + drawn`; goal difference: `scored - conceded`."
  - "Key: `(-points, -difference, name)`, so bigger numbers come first and names go A to Z."
  - "`{diff:+d}` always shows the sign: +3, +0, -5."
````

```quiz
- q: "What is `list(map(len, [\"a\", \"bcd\", \"\"]))`?"
  options:
    - "`[1, 3, 0]`"
    - "`['a', 'bcd']`"
    - "`4`"
  answer: 0
  explain: "map applies len to every item."
- q: "Which is equivalent to `filter(lambda x: x > 0, nums)`?"
  options:
    - "`[x > 0 for x in nums]`"
    - "`(x for x in nums if x > 0)`"
    - "`map(lambda x: x > 0, nums)`"
  answer: 1
  explain: "filter keeps the items; the first option would give a list of True/False values."
- q: "Why is Python's sort being stable useful?"
  options:
    - "It never crashes"
    - "You can sort by a secondary key first and the primary key second"
    - "It sorts faster"
  answer: 1
  explain: "Equal items keep their previous order, so sorts can be layered."
```

## Key ideas

- `map` transforms, `filter` selects; both are lazy. Comprehensions usually read better.
- Key functions can return tuples: negate numbers for descending order.
- Sorting is stable: sort by the secondary key, then the primary.
- `operator.itemgetter` / `attrgetter` replace common lambdas; use `def` for anything bigger.
