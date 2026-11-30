---
title: Choosing the right collection
status: published
description: Decide between a list, tuple, dictionary and set by asking what you need to do with the data, and see how the choice affects speed.
objectives:
  - "Choose a collection from the questions your program needs to answer"
  - "Combine collections to model real data"
  - "Understand why the choice can change a program's speed"
---
You now have four collections. Choosing between them is one of the first design decisions in any program, and a good choice makes the rest of the code simple. The trick is to ask: **what will I need to do with this data?**

## Four questions

| If you need to… | Use | Example |
|---|---|---|
| keep items **in order**, possibly with duplicates, and change them | **list** | a playlist, the moves in a game |
| group a **fixed** set of values that belong together | **tuple** | a point `(x, y)`, a date |
| look things up **by a key** | **dict** | prices by item, users by email |
| keep **unique** items and test membership fast | **set** | tags, visited pages, banned words |

## Combining them

Real data is usually a combination. A list of dictionaries is the most common shape of all: it is what a spreadsheet or a database table looks like once loaded into Python.

```python run
books = [
    {"title": "Dune", "year": 1965, "tags": {"sci-fi", "classic"}},
    {"title": "Neuromancer", "year": 1984, "tags": {"sci-fi", "cyberpunk"}},
    {"title": "Emma", "year": 1815, "tags": {"classic", "romance"}},
]
classics = [b["title"] for b in books if "classic" in b["tags"]]
print(classics)
by_title = {b["title"]: b for b in books}     # an index for fast lookup
print(by_title["Emma"]["year"])
all_tags = set()
for b in books:
    all_tags |= b["tags"]
print(sorted(all_tags))
```

Each collection is doing the job it is best at: the list keeps the books in order, each dictionary names the fields of one book, the sets hold unique tags, and `by_title` gives instant lookup.

## Speed can depend on the choice

Checking membership in a list means looking at the items one by one. A set jumps straight to the answer. The difference is invisible with 10 items and enormous with a million. This example measures it with the `time` module:

```python run
import time
items = list(range(200_000))
as_set = set(items)

start = time.perf_counter()
for _ in range(100):
    found = 199_999 in items
list_time = time.perf_counter() - start

start = time.perf_counter()
for _ in range(100):
    found = 199_999 in as_set
set_time = time.perf_counter() - start

print(f"list: {list_time * 1000:.1f} ms   set: {set_time * 1000:.3f} ms")
```

The exact numbers depend on your device, but the set is typically thousands of times faster here. In Part 2 you will learn the language for this, **Big O notation**.

```exercise
title: Model a library loan
prompt: |
  Build a data structure for a small library and use it. Create:

  - `members`: a **dictionary** mapping member id to name: `101` → `"Ada"`, `102` → `"Alan"`;
  - `loans`: a **list** of `(member_id, title)` **tuples**: Ada has borrowed `"Dune"` and `"Emma"`, Alan has borrowed `"Dune"`;
  - `titles_out`: a **set** of all the titles currently on loan, built from `loans`.

  Then print each loan as `Ada: Dune`, one per line in the order of `loans`, and finally `2 different titles out`.
starter: |
  # build members, loans and titles_out here
solution: |
  members = {101: "Ada", 102: "Alan"}
  loans = [(101, "Dune"), (101, "Emma"), (102, "Dune")]
  titles_out = {title for _, title in loans}
  for member_id, title in loans:
      print(f"{members[member_id]}: {title}")
  print(f"{len(titles_out)} different titles out")
tests: |
  check(defined("members") and members == {101: "Ada", 102: "Alan"}, "members should map 101 to 'Ada' and 102 to 'Alan'.")
  check(defined("loans") and isinstance(loans, list) and all(isinstance(t, tuple) for t in loans), "loans should be a list of tuples.")
  check(sorted(loans) == sorted([(101, "Dune"), (101, "Emma"), (102, "Dune")]), "loans should hold (101, 'Dune'), (101, 'Emma') and (102, 'Dune').")
  check(defined("titles_out") and titles_out == {"Dune", "Emma"}, "titles_out should be the set {'Dune', 'Emma'}.")
  check(output_lines[-1] == "2 different titles out", "The last line should be: 2 different titles out")
  check(len(output_lines) == 4 and all(": " in l for l in output_lines[:3]), "Print the three loans, then the count.")
hints:
  - "A tuple in a list: `loans = [(101, \"Dune\"), ...]`."
  - "Build the set from the loans: `{title for _, title in loans}`."
  - "Look the name up while printing: `members[member_id]`."
```

```quiz
- q: "You need to store a phone book and find a number by a person's name. Which collection?"
  options:
    - "A list"
    - "A dictionary"
    - "A set"
  answer: 1
  explain: "Looking up by a key (the name) is exactly what a dictionary is for."
- q: "You need to remember which web pages a crawler has already visited. Which collection?"
  options:
    - "A tuple"
    - "A set"
    - "A list"
  answer: 1
  explain: "You need unique items and a fast 'have I seen this?' check: a set."
- q: "Why can a tuple be a dictionary key but a list cannot?"
  options:
    - "Tuples are shorter"
    - "Keys must be immutable, and tuples are"
    - "Lists are too slow"
  answer: 1
  explain: "Hashing requires a key that never changes; lists can change, tuples cannot."
```

## Key ideas

- **List**: ordered, changeable. **Tuple**: fixed group. **Dict**: lookup by key. **Set**: unique items, fast membership.
- A list of dictionaries is the everyday shape of tabular data.
- The right collection keeps code simple, and can make it thousands of times faster.
