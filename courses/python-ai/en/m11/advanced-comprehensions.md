---
title: Advanced comprehensions
status: published
description: Write comprehensions with several for clauses, flatten and transpose nested data, combine conditions, use the walrus operator, and know when a loop reads better.
objectives:
  - "Write comprehensions with nested for clauses"
  - "Flatten and transpose nested lists"
  - "Use conditional expressions and the walrus operator inside comprehensions, with restraint"
---
You met comprehensions in Module 5. They have a few more tricks, and these come up constantly in data work.

## Several for clauses

A comprehension can contain more than one `for`. They nest in the order written, exactly as the equivalent loops would:

```python run
sizes = ["S", "M", "L"]
colours = ["red", "blue"]
print([f"{s}-{c}" for s in sizes for c in colours])

# the same as:
result = []
for s in sizes:
    for c in colours:
        result.append(f"{s}-{c}")
print(result)
```

## Flattening

The most common use: turning a list of lists into one flat list.

```python run
modules = [["variables", "numbers"], ["if-else", "elif"], ["lists"]]
lessons = [lesson for module in modules for lesson in module]
print(lessons)
```

Read it as: "for each module, for each lesson in that module, keep the lesson".

## Nested comprehensions

A comprehension can be the expression **inside** another one. That builds nested structures, such as a grid:

```python run
grid = [[row * 3 + col for col in range(3)] for row in range(3)]
print(grid)

transposed = [[row[i] for row in grid] for i in range(3)]   # rows become columns
print(transposed)
print([list(col) for col in zip(*grid)])                     # the same, with zip
```

`zip(*grid)` unpacks the rows as separate arguments to `zip`, which then pairs up their first items, their second items, and so on: a neat transpose.

## Conditions in both places

A filter (`if` at the end) and a choice (`if … else` at the front) can appear together:

```python run
scores = {"Ada": 92, "Alan": 48, "Grace": 77, "Linus": None}
results = {name: ("pass" if s >= 50 else "fail") for name, s in scores.items() if s is not None}
print(results)
```

## The walrus operator

`:=` assigns a value **inside** an expression. In a comprehension it lets you compute something once, test it, and keep it:

```python run
raw = ["  12", "x", "7 ", "", "30"]
numbers = [n for text in raw if (n := text.strip()).isdigit()]
print(numbers)
print([int(n) for text in raw if (n := text.strip()).isdigit()])
```

It is called the walrus operator because `:=` looks like a walrus lying on its side. Use it sparingly; it is easy to make a line too clever.

## Know when to stop

This is a valid comprehension:

```python
result = [x * y for x in range(10) if x % 2 for y in range(x) if (x + y) % 3 == 0]
```

But hardly anyone can read it at a glance. If a comprehension needs more than two clauses, or you have to pause to understand it, write a loop. Clear beats clever.

````exercise
title: Flatten the timetable
prompt: |
  `timetable` maps each line to its list of departure times. Using **one** list comprehension, build `departures`: a list of `(time, line)` tuples for every departure, sorted by time. Then print the first three.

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
  - "Loop over `timetable.items()` to get each line and its times, then over the times."
  - "`sorted([(time, line) for line, times in timetable.items() for time in times])`"
````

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
  - "The inner comprehension builds one row: `[... for s in \"ABCD\"]`; the outer one repeats it for each row number."
  - "Choose the label with a conditional expression: `\"--\" if label in taken else label`."
````

```quiz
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
  explain: "zip(*rows) pairs up the first items, then the second: a transpose."
- q: "When should you rewrite a comprehension as a loop?"
  options:
    - "Never"
    - "When a reader would have to pause to understand it"
    - "Whenever it has a condition"
  answer: 1
  explain: "Comprehensions are for simple transformations; clarity comes first."
```

## Key ideas

- Several `for` clauses nest in the order written; use them to flatten nested data.
- A comprehension inside a comprehension builds nested structures; `zip(*rows)` transposes.
- Filters go at the end, choices (`a if c else b`) at the front.
- `:=` can compute-and-keep a value; use it and long comprehensions sparingly.
