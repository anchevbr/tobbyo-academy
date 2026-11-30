---
title: Advanced comprehensions
status: published
description: Write comprehensions with two for clauses, flatten nested lists, build grids with comprehensions inside comprehensions, turn rows into columns with zip, and know when a loop is clearer.
objectives:
  - "Write a comprehension with two for clauses, and know the order they run in"
  - "Flatten a list of lists with one comprehension"
  - "Build a grid with a comprehension inside a comprehension"
  - "Turn rows into columns with zip(*rows)"
  - "Choose a normal loop when a comprehension gets hard to read"
---
In Module 5, comprehensions built a new list from **one** collection: `[n * n for n in numbers]`. In Module 4, nested loops went through **two** things at once: every row and every seat, every shirt and every pair of trousers.

A comprehension can do that too. In this lesson you will learn comprehensions with two loops, and comprehensions inside comprehensions. They are short and powerful, and they appear everywhere in data work. But they can also become puzzles, so you will also learn when to stop and write a normal loop instead.

## Two for clauses

A comprehension can have **more than one** `for`. Here is every outfit from Module 4, in one line:

```python run
shirts = ["red", "blue"]
trousers = ["jeans", "shorts", "skirt"]
outfits = [f"{s} + {t}" for s in shirts for t in trousers]
print(outfits)
print(len(outfits))
```

The `for` clauses run in the **same order as nested loops written from top to bottom**: the first `for` is the outer loop, the second is the inner loop. So it is exactly the same as:

```python run
shirts = ["red", "blue"]
trousers = ["jeans", "shorts", "skirt"]
outfits = []
for s in shirts:
    for t in trousers:
        outfits.append(f"{s} + {t}")
print(outfits)
```

A good way to read a two-loop comprehension: cover the expression at the front, and read the `for`s from left to right as if they were indented loops.

Let us trace a small one exactly:

```python run
print([x * y for x in range(1, 3) for y in range(1, 3)])
```

| x (outer) | y (inner) | x * y |
|---|---|---|
| 1 | 1 | 1 |
| 1 | 2 | 2 |
| 2 | 1 | 2 |
| 2 | 2 | 4 |

The result is `[1, 2, 2, 4]`. For each `x`, every `y` is used before `x` moves on.

An `if` can be added at the end, as before. This lists the pairs of dice that add up to 7, from Module 4:

```python run
pairs = [(a, b) for a in range(1, 7) for b in range(1, 7) if a + b == 7]
print(pairs)
```

## Flattening a list of lists

Data often comes as a list of lists: the students in each class, the scores of each game. To get **one** flat list of everything, use two `for`s: the outer one goes through the inner lists, and the inner one through their items:

```python run
classes = [["Mia", "Leo"], ["Priya"], ["Omar", "Zara", "Ken"]]
everyone = [name for group in classes for name in group]
print(everyone)
```

Read it as "**name**, for each **group** in classes, for each **name** in that group". The order of the `for`s matters: `group` must be defined (in the first `for`) before the second `for` can use it.

The same works for a dictionary of lists. Here, every departure of every train line, as (time, line) pairs, sorted by time:

```python run
timetable = {
    "Intercity": ["07:00", "10:00"],
    "Local": ["06:30", "07:15", "08:00"],
}
departures = sorted([(time, line) for line, times in timetable.items() for time in times])
print(departures)
```

## A comprehension inside a comprehension

A comprehension can also be the **expression** of another comprehension. Then the result is a list of lists: a grid. Here is a multiplication table, as rows:

```python run
table = [[row * col for col in range(1, 5)] for row in range(1, 4)]
for line in table:
    print(line)
```

Read it from the outside: "for each **row** from 1 to 3, make a list: `[row * col for col in range(1, 5)]`". The **inner** comprehension builds one row; the **outer** one builds a row for each row number.

Notice the difference between these two:

| Code | Result |
|---|---|
| `[a * b for a in A for b in B]` | one **flat** list |
| `[[a * b for b in B] for a in A]` | a list of **lists** (a grid) |

The brackets show the shape: two `for`s inside one pair of brackets make one flat list; a bracketed comprehension inside another makes a list of rows.

A grid comprehension can make choices for each cell, like the cinema seats in Module 4:

```python run
taken = {"1C", "3A"}
seats = [["--" if f"{r}{s}" in taken else f"{r}{s}" for s in "ABCD"] for r in range(1, 4)]
for row in seats:
    print(" ".join(row))
```

## Rows into columns: zip(*rows)

A table is a list of **rows**. Sometimes you need its **columns** instead: all the first values together, all the second values together. You know `zip` from Module 5, and the star that unpacks a list into separate arguments from Module 6. Together, they **transpose** a table, turning rows into columns:

```python run
rows = [
    ["Mia", 72, 88],
    ["Leo", 45, 60],
    ["Priya", 90, 95],
]
columns = list(zip(*rows))
print(columns)

names, test1, test2 = columns
print(sum(test1) / len(test1))
```

`zip(*rows)` is the same as `zip(["Mia", 72, 88], ["Leo", 45, 60], ["Priya", 90, 95])`: it takes the first item of each row, then the second item of each, and so on. In maths, swapping the rows and the columns of a table is called **transposing**, and you will meet it again in Part 3, where data tables are everywhere.

## Dictionary and set comprehensions, again

Everything here works for dictionaries and sets too:

```python run
words = ["hi", "hello", "hey"]
print({w: len(w) for w in words})

grid = [[1, 2], [2, 3], [3, 1]]
print({n for row in grid for n in row})
```

The second one flattens the grid **and** removes duplicates, by using set brackets.

## When to stop

A comprehension is great when it reads like one clear sentence. But this one is legal Python:

```text
result = [cell.upper() if len(cell) > 2 else cell for row in table if row for cell in row if cell]
```

Can you tell, at a glance, what it does? Most people cannot. When a comprehension needs a moment of puzzling, rewrite it as a normal loop, with names and maybe a comment. A rule of thumb many programmers use: **at most two `for`s and one `if`**, and the whole thing fits comfortably on one line.

Code is read many more times than it is written. A few extra lines that anyone can understand are better than one clever line that nobody can.

## Common mistakes

**The `for`s in the wrong order.** `[name for name in group for group in classes]` fails, because `group` is used before it exists. Write them in the same order as nested loops.

**Mixing up a flat list and a grid.** Two `for`s in one comprehension give a flat list. A comprehension inside another gives a list of lists.

**Forgetting the star in `zip(*rows)`.** `zip(rows)` makes one-item tuples. The star unpacks the rows as separate arguments.

**Comprehensions that are too clever.** If it takes thinking to read, use a loop.

## Your turn

```exercise
title: Flatten the timetable
prompt: |
  `timetable` maps each line to its list of departure times. Using **one** list comprehension, build `departures`: a list of `(time, line)` tuples for every departure, sorted by time. Then print the first three:

  `[('06:30', 'Suburban'), ('07:00', 'Intercity'), ('07:15', 'Suburban')]`
starter: |
  timetable = {
      "Intercity": ["07:00", "10:00", "13:00"],
      "Suburban": ["06:30", "07:15", "08:00", "08:45"],
      "Express": ["09:30", "15:30"],
  }
solution: |
  timetable = {
      "Intercity": ["07:00", "10:00", "13:00"],
      "Suburban": ["06:30", "07:15", "08:00", "08:45"],
      "Express": ["09:30", "15:30"],
  }
  departures = sorted([(time, line) for line, times in timetable.items() for time in times])
  print(departures[:3])
tests: |
  check(defined("departures") and len(departures) == 9, "departures should hold all 9 departures.")
  check(departures == sorted(departures) and departures[0] == ("06:30", "Suburban") and departures[-1] == ("15:30", "Express"), "departures should be (time, line) tuples sorted by time.")
  check(output.strip() == "[('06:30', 'Suburban'), ('07:00', 'Intercity'), ('07:15', 'Suburban')]", "Print the first three departures.")
  check(source.count(" for ") >= 2 and "append" not in source, "Build the list with a single comprehension with two for clauses.")
hints:
  - "Loop over timetable.items() to get each line and its times, then over the times."
  - "sorted([(time, line) for line, times in timetable.items() for time in times])"
```

````exercise
title: Seat matrix
prompt: |
  A small plane has rows 1 to 4 and seats `A` to `D`. Using a **nested** comprehension, build `seats`, a list of 4 rows where each row is a list of labels such as `"1A"`. Seats in the `taken` set are shown as `"--"` instead. Print each row joined with spaces:

  ```text
  1A 1B -- 1D
  2A 2B 2C 2D
  -- 3B 3C --
  4A 4B 4C 4D
  ```
starter: |
  taken = {"1C", "3A", "3D"}
solution: |
  taken = {"1C", "3A", "3D"}
  seats = [["--" if f"{r}{s}" in taken else f"{r}{s}" for s in "ABCD"] for r in range(1, 5)]
  for row in seats:
      print(" ".join(row))
tests: |
  check(output_lines == ["1A 1B -- 1D", "2A 2B 2C 2D", "-- 3B 3C --", "4A 4B 4C 4D"], "The seat map should be printed as shown.")
  check(defined("seats") and len(seats) == 4 and all(len(r) == 4 for r in seats), "seats should be a list of 4 rows of 4 labels.")
hints:
  - "The inner comprehension builds one row: [... for s in \"ABCD\"]; the outer one repeats it for each row number."
  - "Choose the label with a conditional expression: \"--\" if label in taken else label."
````

```exercise
title: Test averages by column
prompt: |
  Each row of `results` is a student's name followed by their scores in three tests. Use `zip(*results)` to turn the rows into columns, and print the average of each test, with one decimal, using a comprehension:

  `[69.0, 81.0, 74.0]`
starter: |
  results = [
      ["Mia", 72, 88, 70],
      ["Leo", 45, 60, 58],
      ["Priya", 90, 95, 94],
  ]
solution: |
  results = [
      ["Mia", 72, 88, 70],
      ["Leo", 45, 60, 58],
      ["Priya", 90, 95, 94],
  ]
  columns = list(zip(*results))
  scores = columns[1:]
  print([round(sum(t) / len(t), 1) for t in scores])
tests: |
  check(output.strip() == "[69.0, 81.0, 74.0]", "The program should print [69.0, 81.0, 74.0]")
  check("zip(*" in source.replace(" ", ""), "Use zip(*results) to get the columns.")
hints:
  - "zip(*results) gives the columns: the names, then each test's scores."
  - "Leave out the first column (the names) with a slice: scores = columns[1:]."
  - "[round(sum(t) / len(t), 1) for t in scores]"
```

```exercise
title: Unique words of every line
prompt: |
  `lines` is a list of sentences. With **one** set comprehension, build `words`: the set of every different word in all the lines, in small letters. Then print how many different words there are, and the first five in alphabetical order:

  `6` and `['and', 'cat', 'dog', 'ran', 'sat']`
starter: |
  lines = ["The cat sat", "The dog ran", "Cat and dog sat"]
solution: |
  lines = ["The cat sat", "The dog ran", "Cat and dog sat"]
  words = {word.lower() for line in lines for word in line.split()}
  print(len(words))
  print(sorted(words)[:5])
tests: |
  check(defined("words") and isinstance(words, set) and words == {"the", "cat", "sat", "dog", "ran", "and"}, "words should be {'the', 'cat', 'sat', 'dog', 'ran', 'and'}.")
  check(output_lines == ["6", "['and', 'cat', 'dog', 'ran', 'sat']"], "Print 6, then ['and', 'cat', 'dog', 'ran', 'sat'].")
hints:
  - "Two for clauses: for line in lines, then for word in line.split()."
  - "Use curly brackets for a set, and word.lower() at the front."
```

```quiz
- q: "What does `print([x * y for x in range(1, 3) for y in range(1, 3)])` show?"
  options:
    - "`[1, 4]`"
    - "`[1, 2, 2, 4]`"
    - "`[[1, 2], [2, 4]]`"
  answer: 1
  explain: "For x = 1, y goes 1, 2; for x = 2, y goes 1, 2: 1, 2, 2, 4, in one flat list."
- q: "What does `print({w: len(w) for w in [\"hi\", \"hello\"]})` show?"
  options:
    - "`{'hi': 2, 'hello': 5}`"
    - "`[2, 5]`"
    - "`{2, 5}`"
  answer: 0
  explain: "A dictionary comprehension: each word maps to its length."
- q: "What is `[a + b for a in \"xy\" for b in \"12\"]`?"
  options:
    - "`['x1', 'x2', 'y1', 'y2']`"
    - "`['x1', 'y2']`"
    - "`['x1', 'y1', 'x2', 'y2']`"
  answer: 0
  explain: "The clauses nest in the order written: for each a, every b."
- q: "What does `list(zip(*[[1, 2], [3, 4]]))` give?"
  options:
    - "`[(1, 2), (3, 4)]`"
    - "`[(1, 3), (2, 4)]`"
    - "`[1, 2, 3, 4]`"
  answer: 1
  explain: "zip(*rows) pairs the first items, then the second: the columns."
- q: "When should you rewrite a comprehension as a normal loop?"
  options:
    - "Never"
    - "When a reader would have to stop and puzzle over it"
    - "Whenever it has an if"
  answer: 1
  explain: "Comprehensions are for clear, simple transformations. Clarity comes first."
```

## Key ideas

- Several `for` clauses in one comprehension run like nested loops, in the order they are written. The result is one flat list.
- `[x for group in groups for x in group]` flattens a list of lists.
- A comprehension **inside** another builds a grid: `[[... for col in cols] for row in rows]`.
- `zip(*rows)` turns rows into columns (a **transpose**).
- Dictionary and set comprehensions work the same way.
- Keep comprehensions readable: at most two `for`s and one `if`. Otherwise, write a loop.

## New words

- **Flatten**: turn a list of lists into one list with all the items.
- **Nested comprehension**: a comprehension used as the expression of another comprehension.
- **Transpose**: swap the rows and the columns of a table.
