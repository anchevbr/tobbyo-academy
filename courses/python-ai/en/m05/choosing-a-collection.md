---
title: Choosing the right collection
status: published
description: Compare lists, tuples, dictionaries and sets, choose the right one with four questions, combine them into nested data, and convert between them.
objectives:
  - "Compare the four collections: order, changes, duplicates and how you find things"
  - "Choose a collection by asking four questions"
  - "Combine collections into nested data, such as a list of dictionaries"
  - "Convert between collections with list(), tuple(), set() and dict()"
---
A toolbox has a hammer, a screwdriver, a saw and a spanner. Each one is good at one job. You *could* bang in a screw with a hammer, but the result would not be pretty. Choosing the right tool makes the job easy.

You now know four collections: **lists**, **tuples**, **dictionaries** and **sets**. Each one is good at a different job. Choosing the right one makes your program shorter, clearer and often faster. Choosing the wrong one makes everything harder. In this lesson, you will learn how to choose.

## The four collections side by side

| | List | Tuple | Dictionary | Set |
|---|---|---|---|---|
| Written as | `[1, 2, 3]` | `(1, 2, 3)` | `{"a": 1}` | `{1, 2, 3}` |
| Empty | `[]` | `()` | `{}` | `set()` |
| Has an order? | yes | yes | keeps the order of adding | no |
| Can change? | yes | **no** | yes | yes |
| Duplicates? | allowed | allowed | keys are unique | **never** |
| Find things by | position | position | **key** | is it in? |
| Fast `in` check? | no (looks at each item) | no | **yes** (for keys) | **yes** |
| Typical use | a row of similar things | a small fixed group | look up by name | unique things |

## Four questions

When you need a collection, ask these four questions, in this order. The first "yes" gives you the answer.

1. **Will I look things up by a name or a label?** A price by the dish's name, a phone number by a person's name, a count by a word. Then use a **dictionary**.
2. **Do I only care whether something is there, and each thing only once?** Stickers in a collection, unique visitors, words already seen. Then use a **set**.
3. **Is it a small group of values with fixed roles, which should not change?** A date (day, month, year), a point (x, y), a colour (red, green, blue). Then use a **tuple**.
4. **Otherwise**, for an ordered row of similar things that may grow, shrink or be sorted, use a **list**. When in doubt, a list is a fine place to start.

Let us try the questions on some examples:

| What to store | Choice | Why |
|---|---|---|
| The songs of a playlist, in order | list | an ordered row that changes |
| The days of the week | tuple | seven fixed values that never change |
| Each student's score, found by name | dictionary | look up by name |
| The countries a traveller has visited | set | each country counts once; "have I been there?" |
| A point on a map | tuple | two values with fixed roles: x and y |
| The people waiting in a queue | list | order matters; people join and leave |
| How many times each word appears | dictionary | look up the count by word |
| The ingredients of a recipe and their amounts | dictionary | look up the amount by ingredient |

## A common mistake: two lists that belong together

Beginners often store related data in **two lists** whose items belong together by position:

```python run
names = ["Mia", "Leo", "Priya"]
phones = ["555-0101", "555-0172", "555-0144"]

# What is Leo's number?
position = names.index("Leo")
print(phones[position])
```

This works, but it is fragile. If someone sorts `names` but not `phones`, or deletes from one list and forgets the other, every number belongs to the wrong person, and Python will not notice. Question 1 says: we look things up by name, so use a **dictionary**. Then each name and its number are stuck together, and looking up is direct:

```python run
phones = {"Mia": "555-0101", "Leo": "555-0172", "Priya": "555-0144"}
print(phones["Leo"])
```

If you already have two such lists, `zip` and `dict` turn them into a dictionary in one line:

```python run
names = ["Mia", "Leo", "Priya"]
numbers = ["555-0101", "555-0172", "555-0144"]
phones = dict(zip(names, numbers))
print(phones)
```

`zip` makes the (name, number) pairs, and `dict()` turns a collection of pairs into a dictionary.

## Nested data: collections inside collections

Real data usually needs more than one collection, one inside another. You have already met most of these combinations. Here they are together:

| Shape | Example | Good for |
|---|---|---|
| list of lists | `[[1, 0], [0, 1]]` | a grid or a table of numbers |
| list of tuples | `[("Mia", 72), ("Leo", 45)]` | pairs, kept in order |
| list of dictionaries | `[{"name": "Mia", "score": 72}, ...]` | records: one dictionary per row |
| dictionary of lists | `{"5A": ["Mia", "Priya"], "5B": ["Leo"]}` | groups |
| dictionary of dictionaries | `{"apples": {"qty": 12, "price": 0.50}}` | details looked up by name |
| set of tuples | `{(0, 0), (0, 1)}` | unique positions, such as squares already visited |

To read nested data, go one step at a time, from left to right:

```python run
inventory = {
    "apples": {"qty": 12, "price": 0.50},
    "pears": {"qty": 3, "price": 0.90},
}
print(inventory["pears"])
print(inventory["pears"]["qty"])
inventory["pears"]["qty"] += 10
print(inventory["pears"]["qty"])
```

`inventory["pears"]` is the pears' own dictionary. `["qty"]` looks up the quantity inside it. You will use exactly this shape in the checkpoint.

## Converting between collections

Each collection has a function with its own name that builds it from another collection:

```python run
letters = ["b", "a", "b", "c"]
print(tuple(letters))
print(set(letters))
print(list(set(letters)))
print(sorted(set(letters)))

pairs = [("x", 1), ("y", 2)]
print(dict(pairs))
print(list({"x": 1, "y": 2}.items()))
```

- `tuple()`, `set()` and `list()` take any collection and build a new one with the same items. `set()` drops the duplicates.
- `dict()` builds a dictionary from (key, value) pairs, and `.items()` turns a dictionary back into pairs.
- A set has no order, so to get the unique items in a predictable order, use `sorted(set(...))`.

## Speed matters when data grows

For a list with a few items, speed does not matter. But programs often work with thousands or millions of values. Remember from the lesson on sets: `in` on a list looks at each item, one by one, while `in` on a set or a dictionary goes straight to the right place. If your program checks membership many times in a large collection, a set or a dictionary can be hundreds of times faster. That is one more reason to choose well.

## Common mistakes

**Two lists that belong together.** They get out of step. Use a dictionary, or a list of tuples or dictionaries.

**A list for "is it there?" checks in big data.** Use a set.

**A set when the count matters.** A set forgets duplicates. To count, use a dictionary.

**A tuple for something that grows.** Tuples cannot change. Use a list.

**Expecting a set to keep your order.** It does not. Sort it, or use a list.

## Your turn

```exercise
title: Phone book
prompt: |
  The starter has two lists that belong together. Turn them into a dictionary called `phones` with `dict(zip(...))`. Then ask for a name with `input("Name: ")` and print the number, like `Leo: 555-0172`, or `No number for Sam.` if the name is not in the phone book.
stdin: ["Leo"]
starter: |
  names = ["Mia", "Leo", "Priya"]
  numbers = ["555-0101", "555-0172", "555-0144"]
solution: |
  names = ["Mia", "Leo", "Priya"]
  numbers = ["555-0101", "555-0172", "555-0144"]
  phones = dict(zip(names, numbers))
  name = input("Name: ")
  if name in phones:
      print(f"{name}: {phones[name]}")
  else:
      print(f"No number for {name}.")
tests: |
  check(defined("phones") and phones == {"Mia": "555-0101", "Leo": "555-0172", "Priya": "555-0144"}, "phones should be a dictionary from each name to its number.")
  def last(n):
      return run_again([n]).strip().splitlines()[-1].strip()
  for n, want in [("Leo", "Leo: 555-0172"), ("Priya", "Priya: 555-0144"), ("Sam", "No number for Sam.")]:
      check(last(n) == want, "For {} the program should print: {}\nIt printed: {}".format(n, want, last(n)))
hints:
  - "phones = dict(zip(names, numbers))"
  - "Check with if name in phones: before looking the number up."
```

```exercise
title: Model a library loan
prompt: |
  Build the data for a small library, and use it. Create:

  - `members`: a **dictionary** from member number to name: `101` → `"Ana"`, `102` → `"Ben"`;
  - `loans`: a **list** of `(member_number, title)` **tuples**: Ana has borrowed `"Dune"` and `"Emma"`, and Ben has borrowed `"Dune"` (the library has two copies);
  - `titles_out`: a **set** of all the titles currently on loan, built from `loans`.

  Then print each loan as `Ana: Dune`, one per line in the order of `loans`, and finally `2 different titles out`.
starter: |
  # build members, loans and titles_out here
solution: |
  members = {101: "Ana", 102: "Ben"}
  loans = [(101, "Dune"), (101, "Emma"), (102, "Dune")]
  titles_out = {title for number, title in loans}
  for number, title in loans:
      print(f"{members[number]}: {title}")
  print(f"{len(titles_out)} different titles out")
tests: |
  check(defined("members") and members == {101: "Ana", 102: "Ben"}, "members should map 101 to 'Ana' and 102 to 'Ben'.")
  check(defined("loans") and isinstance(loans, list) and all(isinstance(t, tuple) for t in loans), "loans should be a list of tuples.")
  check(sorted(loans) == sorted([(101, "Dune"), (101, "Emma"), (102, "Dune")]), "loans should hold (101, 'Dune'), (101, 'Emma') and (102, 'Dune').")
  check(defined("titles_out") and titles_out == {"Dune", "Emma"}, "titles_out should be the set {'Dune', 'Emma'}.")
  check(output_lines[-1] == "2 different titles out", "The last line should be: 2 different titles out")
  check(len(output_lines) == 4 and all(": " in l for l in output_lines[:3]), "Print the three loans, then the count.")
hints:
  - "A tuple in a list: loans = [(101, \"Dune\"), ...]"
  - "Build the set from the loans: {title for number, title in loans}"
  - "Look the name up while printing: members[number]"
```

````exercise
title: Robot walk
prompt: |
  A robot starts at position `(0, 0)` on a grid. It follows the moves in the starter: `U` (up: y + 1), `D` (down: y − 1), `R` (right: x + 1) and `L` (left: x − 1). Keep the positions it has visited, including the start, in a **set of tuples** called `visited`. Then print:

  ```text
  End: (0, 2)
  Squares visited: 5
  Back at the start: False
  ```
starter: |
  moves = "URDLUU"
solution: |
  moves = "URDLUU"
  x, y = 0, 0
  visited = {(0, 0)}
  for m in moves:
      if m == "U":
          y += 1
      elif m == "D":
          y -= 1
      elif m == "R":
          x += 1
      elif m == "L":
          x -= 1
      visited.add((x, y))
  print(f"End: {(x, y)}")
  print(f"Squares visited: {len(visited)}")
  print(f"Back at the start: {(x, y) == (0, 0)}")
tests: |
  import io, contextlib
  def walk(ms):
      x = y = 0
      seen = {(0, 0)}
      for m in ms:
          x += (m == "R") - (m == "L")
          y += (m == "U") - (m == "D")
          seen.add((x, y))
      return ["End: {}".format((x, y)), "Squares visited: {}".format(len(seen)), "Back at the start: {}".format((x, y) == (0, 0))]
  check(output_lines == walk("URDLUU"), "For the starter's moves the output should be:\n" + "\n".join(walk("URDLUU")))
  check(defined("visited") and isinstance(visited, set) and (0, 0) in visited, "visited should be a set of (x, y) tuples, including the start (0, 0).")
  for ms in ["URDL", "RRRR", "UDUDUD"]:
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          exec(source.replace('moves = "URDLUU"', 'moves = "{}"'.format(ms)), {})
      got = [l.strip() for l in buf.getvalue().strip().splitlines()]
      check(got == walk(ms), "For the moves {} the output should be:\n{}\nYour program printed:\n{}".format(ms, "\n".join(walk(ms)), "\n".join(got)))
hints:
  - "Keep the position in two variables, x and y, starting at 0."
  - "Start the set with the start position: visited = {(0, 0)}. After each move, visited.add((x, y))."
  - "A set keeps each square once, so len(visited) counts the different squares."
````

```quiz
- q: "You need to look up a word's meaning by the word itself. Which collection?"
  options:
    - "A list"
    - "A dictionary"
    - "A set"
  answer: 1
  explain: "Looking things up by a name or label is exactly what dictionaries are for."
- q: "Which collection keeps only one copy of each value and has no order?"
  options:
    - "A tuple"
    - "A set"
    - "A list"
  answer: 1
  explain: "Sets hold unique values and have no order."
- q: "The months of the year, which never change. Which is the best fit?"
  options:
    - "A tuple"
    - "A dictionary"
    - "A set"
  answer: 0
  explain: "A fixed group in a fixed order that should never change: a tuple."
- q: "What does `dict(zip([\"a\", \"b\"], [1, 2]))` give?"
  options:
    - "`{\"a\": 1, \"b\": 2}`"
    - "`[(\"a\", 1), (\"b\", 2)]`"
    - "`{\"a\", \"b\", 1, 2}`"
  answer: 0
  explain: "zip makes the pairs, and dict turns pairs into key: value entries."
- q: "Why are two lists that belong together (names and phone numbers) risky?"
  options:
    - "Lists cannot hold strings"
    - "If one list is sorted or changed without the other, the items no longer match"
    - "They use too much memory"
  answer: 1
  explain: "The only link between the two is the position. A dictionary keeps each name and number together."
```

## Key ideas

- **List**: an ordered row of similar things that can change. **Tuple**: a small fixed group with roles. **Dictionary**: look up values by key. **Set**: unique things, fast "is it in?".
- Ask: look up by name? (dictionary) Only "is it there?" (set) A fixed group? (tuple) Otherwise, a list.
- Do not keep related data in two lists side by side; use a dictionary, or a list of records.
- Real data is often nested: lists of dictionaries, dictionaries of lists, dictionaries of dictionaries. Read nested data one step at a time.
- `list()`, `tuple()`, `set()` and `dict()` convert between collections.

## New words

- **Nested data**: collections inside other collections, such as a list of dictionaries.
- **Parallel lists**: two lists whose items belong together by position; usually better replaced by a dictionary.
