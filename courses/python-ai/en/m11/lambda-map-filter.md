---
title: lambda, map and filter
status: published
description: Change every item with map, keep some items with filter, ask questions about a whole list with any and all, and sort or pick items with key functions and lambda.
objectives:
  - "Change every item of a collection with map, and keep only some items with filter"
  - "Ask yes-or-no questions about a whole collection with any and all"
  - "Use key functions with sorted, min and max, including tuples for several rules"
  - "Choose between map and filter, a comprehension and a normal loop"
---
Picture a factory that makes biscuits. The biscuits ride along a moving belt. At one machine, every biscuit gets a layer of chocolate: the machine does **the same thing to every item**. At the next machine, a worker looks at each biscuit and throws away the broken ones: only some items **pass through**.

Python has a tool for each of these machines. `map` does the same thing to every item. `filter` keeps only the items that pass a test. In this lesson you will learn both, plus two questions you can ask about a whole list (`any` and `all`), and how to sort and choose items by any rule you like.

## lambda, a quick reminder

In Module 6 you met **lambda**: a way to write a small function in one line, without a name.

```python run
def double(n):
    return n * 2

double_too = lambda n: n * 2

print(double(5), double_too(5))
```

Both are functions that take `n` and give back `n * 2`. A lambda has the parameters before the colon, and **one expression** after it. Its value is returned automatically, so there is no `return`. You will see why such tiny, nameless functions are handy in a moment: they are perfect for passing to another function.

## map: do the same thing to every item

`map(function, items)` calls the function on **every** item, and gives back the results. Here, the Corner Café adds 20% VAT to every price:

```python run
prices = [2.20, 1.80, 3.50]
with_vat = map(lambda p: round(p * 1.20, 2), prices)
print(list(with_vat))
```

In words: "for each price, work out `round(price * 1.20, 2)`". In numbers: 2.20 × 1.20 = 2.64, 1.80 × 1.20 = 2.16, 3.50 × 1.20 = 4.20.

Notice the `list(...)`. Like a generator from the first lesson of this module, `map` is **lazy**: it does not do any work until you ask for the results. `print(map(...))` would only show `<map object at ...>`. Wrapping it in `list` collects all the results, and a `for` loop can also go through them one by one.

Any function works with `map`, not only lambdas. These are some of the most useful:

```python run
print(list(map(int, "4 8 15 16".split())))
print(list(map(str.upper, ["tea", "cake"])))
print(list(map(len, ["hi", "hello", ""])))
```

The first line is a classic: `"4 8 15 16".split()` gives four **strings**, and `map(int, ...)` turns each one into a number. Notice that you pass `int`, the function itself, not `int()`. You are handing the machine to `map`, and `map` decides when to run it (the difference between `f` and `f()` from Module 6).

## filter: keep the items that pass a test

`filter(function, items)` calls the function on every item, and keeps the item only if the answer is **truthy** (`True`, or anything that counts as true, from Module 3):

```python run
scores = [72, 45, 90, 38, 66]
passed = filter(lambda s: s >= 50, scores)
print(list(passed))
```

The test `s >= 50` is `True` for 72, 90 and 66, so those are kept. `filter` is lazy too, so again we use `list` to see the results.

Because only truthiness matters, the test does not have to return exactly `True` or `False`. This keeps the odd numbers:

```python run
print(list(filter(lambda x: x % 2, range(6))))
```

Step by step: `x % 2` is the remainder after dividing by 2. For even numbers it is `0`, which counts as false, so they are thrown away. For odd numbers it is `1`, which counts as true, so they are kept. The result is `[1, 3, 5]`.

And this keeps only the lines that are not empty, because an empty string, or a string of only spaces after `strip()`, counts as false:

```python run
lines = ["milk", "", "eggs", "   ", "bread"]
print(list(filter(lambda w: w.strip(), lines)))
```

## Putting machines in a row

Like the factory belt, the output of one machine can go straight into the next. This takes the odd numbers, then squares them:

```python run
print(list(map(lambda x: x * x, filter(lambda x: x % 2, range(6)))))
```

Read it from the **inside out**: `range(6)` gives 0 to 5; `filter` keeps 1, 3, 5; `map` squares them to 1, 9, 25. Because both are lazy, each number travels along the whole belt before the next one starts, just like the generator pipelines you built at the start of this module.

## map and filter, or a comprehension?

Everything `map` and `filter` do, a comprehension can also do:

| With map and filter | With a comprehension |
|---|---|
| `list(map(lambda p: p * 2, prices))` | `[p * 2 for p in prices]` |
| `list(filter(lambda s: s >= 50, scores))` | `[s for s in scores if s >= 50]` |
| `list(map(lambda x: x * x, filter(lambda x: x % 2, nums)))` | `[x * x for x in nums if x % 2]` |

Most Python programmers prefer the comprehension, because it reads from left to right like a sentence, with no `lambda` and no extra brackets. But `map` is very neat when you **already have** a function with a name: `map(int, parts)` is shorter and clearer than `[int(p) for p in parts]`. Use whichever reads better, and you will see both in other people's code.

## any and all: questions about a whole list

Two built-in functions answer yes-or-no questions about every item at once:

- `any(items)` is `True` if **at least one** item is truthy.
- `all(items)` is `True` if **every** item is truthy.

They work beautifully with a generator expression inside:

```python run
scores = [72, 45, 90, 38, 66]
print(any(s >= 90 for s in scores))    # did anyone get 90 or more?
print(all(s >= 50 for s in scores))    # did everyone pass?
print(all(s >= 30 for s in scores))    # did everyone get at least 30?
```

In everyday words: `any` is "is there **at least one**...?", like asking a class "has anyone got a pencil?". `all` is "is it true for **everyone**...?", like asking "has everyone got their coat?".

Both are clever about stopping early. `any` stops at the first true item, because one is enough. `all` stops at the first false one, because one failure is enough. And for an **empty** list: `any([])` is `False` (nobody has a pencil), but `all([])` is `True`, because there is nobody who fails. This last one surprises many people, so remember it.

```python run
password = "Sunny2026"
print(any(c.isdigit() for c in password))   # has a digit?
print(any(c.isupper() for c in password))   # has a capital letter?
print(all(c.isalnum() for c in password))   # only letters and digits?
```

## Key functions: sorting and choosing by any rule

You met `key=` in Module 6. `sorted`, `min` and `max` all accept a **key function**: Python calls it on every item, and compares the **results** instead of the items themselves.

```python run
words = ["fig", "banana", "kiwi", "apple"]
print(sorted(words))                          # A to Z
print(sorted(words, key=len))                 # shortest first
print(sorted(words, key=len, reverse=True))   # longest first
print(max(words, key=len))                    # the longest one
```

With `key=len`, the words are compared by their lengths: 3, 6, 4, 5. Notice that `max(words, key=len)` gives back the **word** `"banana"`, not the number 6. The key is only used for comparing.

A key is often a lambda that picks out one part of each item. These pairs are ways to get to school, with the minutes each takes:

```python run
trips = [("bus", 35), ("bike", 20), ("walk", 50)]
print(min(trips, key=lambda t: t[1]))   # the quickest
print(max(trips, key=lambda t: t[1]))   # the slowest
```

`lambda t: t[1]` says "compare the trips by their second part, the minutes". The result is the whole pair, `('bike', 20)`.

### Several rules at once

What if two items are equal by the first rule? In a sports table, teams with the same points are ordered by goal difference. A key can return a **tuple**, and tuples are compared item by item, just like words in a dictionary are compared letter by letter:

```python run
players = [("Mia", 80, 312), ("Leo", 95, 340), ("Sam", 80, 330), ("Ava", 95, 301)]
# most points first, then the fastest time
print(sorted(players, key=lambda p: (-p[1], p[2])))
```

Two tricks are hiding here:

1. **Most points first** means descending order, but the time must stay ascending. `reverse=True` would flip both. Instead, the minus sign turns 95 into -95, and -95 is smaller than -80, so the higher points come first.
2. For players with equal points, Python compares the second part of the tuple, the time, from smallest to biggest.

So Ava (95 points, 301) comes before Leo (95 points, 340), then Mia (80, 312) before Sam (80, 330).

## Where lambda stops

A lambda is a single expression with no name. That is perfect for a short key or a quick `map`. But it cannot hold statements like `if` blocks, loops or `return`, it has no docstring, and in a traceback it appears only as `<lambda>`, which does not help you find the bug.

So follow this rule: if a function deserves a name, write it with `def`. Writing `price_with_vat = lambda p: p * 1.20` works, but it is a `def` in disguise, and style guides ask you not to do it.

## Common mistakes

**Printing a map or filter directly.** You see `<map object at ...>`. Wrap it in `list(...)`, or loop over it.

**Using a map twice.** Like any iterator, a map is used up after one pass. A second `list(...)` gives `[]`. Store `list(map(...))` in a variable if you need it again.

**Calling the function you pass.** `map(int(), parts)` is wrong. Pass the function itself: `map(int, parts)`.

**Writing `return` in a lambda.** `lambda x: return x * 2` is a `SyntaxError`. The expression is returned automatically.

**Forgetting that `all([])` is `True`.** An empty list passes every test, because nothing in it fails.

## Your turn

````exercise
title: Parse and filter with map
prompt: |
  `data` is a line of comma-separated values, and some of them are not numbers. Using `map` and `filter` (no loops or comprehensions), build:

  - `cleaned`: the parts with the spaces around them removed,
  - `numbers`: the parts that are whole numbers (`str.isdigit`), turned into `int`s,
  - `big`: the numbers greater than 10.

  Then print `big`:

  ```text
  [17, 23, 42]
  ```
starter: |
  data = " 4, 17, x, 23 ,  , 8, 42"
solution: |
  data = " 4, 17, x, 23 ,  , 8, 42"
  cleaned = list(map(str.strip, data.split(",")))
  numbers = list(map(int, filter(str.isdigit, cleaned)))
  big = list(filter(lambda n: n > 10, numbers))
  print(big)
tests: |
  check(defined("cleaned") and cleaned == ["4", "17", "x", "23", "", "8", "42"], "cleaned should hold every part, with its spaces removed.")
  check(defined("numbers") and numbers == [4, 17, 23, 8, 42], "numbers should hold the whole numbers, as ints.")
  check(defined("big") and big == [17, 23, 42] and output.strip() == "[17, 23, 42]", "big should be [17, 23, 42], and be printed.")
  check("map(" in source and "filter(" in source and " for " not in source, "Use map and filter rather than loops or comprehensions.")
hints:
  - "`map(str.strip, data.split(\",\"))` strips every part."
  - "`map(int, filter(str.isdigit, cleaned))` keeps the digit-only parts and turns them into numbers."
  - "`filter(lambda n: n > 10, numbers)` keeps the big ones."
````

```exercise
title: Is the password strong?
prompt: |
  Write `is_strong(password)`. It returns `True` only if the password:

  - is at least 8 characters long, **and**
  - contains at least one digit, **and**
  - contains at least one capital letter.

  Use `any` with a generator expression for the two "at least one" rules. Then print `is_strong("Sunny2026")` and `is_strong("sunny2026")`.
starter: |
  def is_strong(password):
      return len(password) >= 8

  print(is_strong("Sunny2026"))
  print(is_strong("sunny2026"))
solution: |
  def is_strong(password):
      long_enough = len(password) >= 8
      has_digit = any(c.isdigit() for c in password)
      has_capital = any(c.isupper() for c in password)
      return long_enough and has_digit and has_capital

  print(is_strong("Sunny2026"))
  print(is_strong("sunny2026"))
tests: |
  cases = [("Sunny2026", True), ("sunny2026", False), ("SunnyDays", False), ("Sun2026", False), ("A1bcdefg", True), ("", False), ("12345678", False)]
  for pw, want in cases:
      check(is_strong(pw) == want, "is_strong({!r}) should be {}, but it is {}.".format(pw, want, is_strong(pw)))
  check(output_lines == ["True", "False"], "Print True, then False.")
  check("any(" in source, "Use any() for the 'at least one' rules.")
hints:
  - "`any(c.isdigit() for c in password)` is True if at least one character is a digit."
  - "Combine the three rules with `and`."
```

````exercise
title: Quickest way to school
prompt: |
  `trips` holds ways to get to school, with the minutes each takes. Using key functions:

  1. Print the quickest trip, with `min` and a lambda.
  2. Print the list of the trip **names**, from the slowest to the quickest.

  ```text
  ('bike', 20)
  ['walk', 'bus', 'train', 'bike']
  ```
starter: |
  trips = [("bus", 35), ("bike", 20), ("walk", 50), ("train", 25)]
solution: |
  trips = [("bus", 35), ("bike", 20), ("walk", 50), ("train", 25)]
  print(min(trips, key=lambda t: t[1]))
  slowest_first = sorted(trips, key=lambda t: t[1], reverse=True)
  print([name for name, minutes in slowest_first])
tests: |
  check(output_lines == ["('bike', 20)", "['walk', 'bus', 'train', 'bike']"], "Print ('bike', 20), then ['walk', 'bus', 'train', 'bike'].")
  check("min(" in source and "key=" in source, "Use min with a key function.")
hints:
  - "`min(trips, key=lambda t: t[1])` compares the trips by their minutes."
  - "`sorted(trips, key=lambda t: t[1], reverse=True)` puts the slowest first; then take the names with a comprehension."
````

````exercise
title: League table
prompt: |
  Sort the teams into a league table. The rules, in order:

  1. Most **points** first (3 for a win, 1 for a draw).
  2. Then the best **goal difference** (goals scored − goals let in).
  3. Then the **name**, A to Z.

  Use `sorted` with a `key` that returns a tuple, then print the table:

  ```text
  1. Eagles 7 pts (+3)
  2. Lions 7 pts (+2)
  3. Bears 4 pts (+0)
  4. Tigers 4 pts (+0)
  5. Wolves 0 pts (-5)
  ```
starter: |
  teams = [
      # name, won, drawn, lost, scored, let in
      ("Lions", 2, 1, 0, 6, 4),
      ("Tigers", 1, 1, 1, 4, 4),
      ("Eagles", 2, 1, 0, 5, 2),
      ("Wolves", 0, 0, 3, 1, 6),
      ("Bears", 1, 1, 1, 3, 3),
  ]
solution: |
  teams = [
      # name, won, drawn, lost, scored, let in
      ("Lions", 2, 1, 0, 6, 4),
      ("Tigers", 1, 1, 1, 4, 4),
      ("Eagles", 2, 1, 0, 5, 2),
      ("Wolves", 0, 0, 3, 1, 6),
      ("Bears", 1, 1, 1, 3, 3),
  ]

  def points(team):
      return 3 * team[1] + team[2]

  def difference(team):
      return team[4] - team[5]

  table = sorted(teams, key=lambda t: (-points(t), -difference(t), t[0]))
  for place, team in enumerate(table, start=1):
      print(f"{place}. {team[0]} {points(team)} pts ({difference(team):+d})")
tests: |
  check(output_lines == ["1. Eagles 7 pts (+3)", "2. Lions 7 pts (+2)", "3. Bears 4 pts (+0)", "4. Tigers 4 pts (+0)", "5. Wolves 0 pts (-5)"], "The table should be printed exactly as shown.")
  check("key=" in source, "Sort with a key function.")
hints:
  - "Points: `3 * won + drawn`. Goal difference: `scored - let_in`."
  - "Key: `(-points, -difference, name)`, so bigger numbers come first and names go A to Z."
  - "`{diff:+d}` always shows the sign: +3, +0, -5."
````

```quiz
- q: "What does `print(list(map(len, [\"a\", \"bcd\", \"\"])))` show?"
  options:
    - "`[1, 3, 0]`"
    - "`['a', 'bcd']`"
    - "`4`"
  answer: 0
  explain: "map calls len on every item: 1, 3 and 0."
- q: "What does `print(list(filter(lambda x: x % 2, range(6))))` show?"
  options:
    - "`[0, 2, 4]`"
    - "`[1, 3, 5]`"
    - "`[1, 1, 1]`"
  answer: 1
  explain: "x % 2 is 1 (truthy) for odd numbers and 0 (falsy) for even ones. filter keeps the items, not the test results."
- q: "What is `all([])`?"
  options:
    - "`True`"
    - "`False`"
    - "An error"
  answer: 0
  explain: "An empty list has no item that fails, so all() is True. any([]) is False."
- q: "What does `print(sorted([\"fig\", \"banana\", \"kiwi\"], key=len, reverse=True))` show?"
  options:
    - "`['banana', 'fig', 'kiwi']`"
    - "`['banana', 'kiwi', 'fig']`"
    - "`[6, 4, 3]`"
  answer: 1
  explain: "The words are compared by their length, longest first. The result is still the words."
- q: "What does `print(min([(\"a\", 3), (\"b\", 1)], key=lambda p: p[1]))` show?"
  options:
    - "`1`"
    - "`('a', 3)`"
    - "`('b', 1)`"
  answer: 2
  explain: "The pairs are compared by their second item; the smallest is 1, and min gives back the whole pair."
- q: "Which is the same as `list(filter(lambda s: s > 0, nums))`?"
  options:
    - "`[s > 0 for s in nums]`"
    - "`[s for s in nums if s > 0]`"
    - "`list(map(lambda s: s > 0, nums))`"
  answer: 1
  explain: "filter keeps items. The other two give a list of True and False values."
```

## Key ideas

- `map(f, items)` does `f` to every item; `filter(f, items)` keeps the items where `f` is truthy. Both are lazy, so use `list(...)` to see them.
- Pass the function itself (`map(int, parts)`), not a call.
- A comprehension can do the same jobs, and is often easier to read.
- `any` asks "at least one?", `all` asks "every one?". `all([])` is `True`.
- `key=` makes `sorted`, `min` and `max` compare by any rule. A tuple key gives several rules, and a minus sign flips a number rule.
- Use lambda for small, throwaway functions; use `def` for anything with a name.

## New words

- **map**: a built-in that applies a function to every item of a collection.
- **filter**: a built-in that keeps only the items that pass a test.
- **any / all**: built-ins that check whether at least one item, or every item, is truthy.
- **Key function**: a function that `sorted`, `min` or `max` call on each item to decide how to compare it.
