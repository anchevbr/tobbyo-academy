---
title: Loops inside loops
status: published
description: Put one loop inside another to work with rows and columns, draw text patterns, and understand how quickly nested loops multiply the work.
objectives:
  - "Trace the order in which nested loops run"
  - "Use nested loops for grids, tables and patterns"
  - "Estimate how many times a nested loop body runs"
---
A loop's block can contain another loop. For every single iteration of the outer loop, the inner loop runs **all the way through**. That is exactly what you need for anything with rows and columns: tables, seat maps, images, game boards.

## The order of events

```python run
for row in range(1, 4):
    for col in range(1, 3):
        print(f"row {row}, col {col}")
    print("-- end of row", row)
```

Like the hands of a clock, the inner loop is the minute hand: it goes all the way round before the outer hour hand moves on by one.

## A multiplication grid

```python run
for a in range(1, 6):
    for b in range(1, 6):
        print(f"{a * b:4}", end="")
    print()   # finish the row
```

`end=""` keeps the inner prints on one line; the `print()` after the inner loop ends each row. `{a * b:4}` gives each number a column four characters wide.

## Patterns

The inner loop can depend on the outer loop's variable. Here each row is one character longer than the last:

```python run
for row in range(1, 6):
    line = ""
    for _ in range(row):
        line += "*"
    print(line)
```

(With what you learned about strings, `print("*" * row)` would do the same in one line. Nested loops shine when each cell needs its own decision, as in the next example.)

```python run
size = 6
for r in range(size):
    line = ""
    for c in range(size):
        if (r + c) % 2 == 0:
            line += "█"
        else:
            line += "·"
    print(line)
```

## How much work?

If the outer loop runs 1,000 times and the inner loop runs 1,000 times, the inner block runs **1,000,000** times. Nested loops are often the reason a program that was fast on small data becomes slow on real data. Keep that in mind; you will return to it when you measure performance in Part 2.

````exercise
title: Cinema seat map
prompt: |
  A small cinema has rows `A` to `E` with seats 1 to 8. Print a seat map where every seat shows its label, separated by spaces, one row per line:

  ```text
  A1 A2 A3 A4 A5 A6 A7 A8
  B1 B2 B3 B4 B5 B6 B7 B8
  ...
  E1 E2 E3 E4 E5 E6 E7 E8
  ```

  Use one loop over the row letters and one over the seat numbers.
starter: |
  rows = "ABCDE"
solution: |
  rows = "ABCDE"
  for r in rows:
      line = ""
      for n in range(1, 9):
          line += f"{r}{n} "
      print(line.strip())
tests: |
  want = [" ".join(r + str(n) for n in range(1, 9)) for r in "ABCDE"]
  check(output_lines == want, "The map should have 5 lines, from 'A1 A2 ... A8' to 'E1 E2 ... E8', one space between seats.")
  check(source.count("for") >= 2, "Use two loops, one inside the other.")
hints:
  - "`for r in rows:` on the outside, `for n in range(1, 9):` inside."
  - "Build each line as a string, then print it after the inner loop. `.strip()` removes the last space."
````

````exercise
title: Number triangle
prompt: |
  Read a number `n` and print a triangle of `n` rows where row `k` contains the numbers 1 to `k` separated by spaces. For `n = 4`:

  ```text
  1
  1 2
  1 2 3
  1 2 3 4
  ```
stdin: ["4"]
starter: |
  n = int(input("Rows: "))
solution: |
  n = int(input("Rows: "))
  for k in range(1, n + 1):
      line = ""
      for i in range(1, k + 1):
          line += f"{i} "
      print(line.strip())
tests: |
  def tri(n):
      return [l.rstrip() for l in run_again([str(n)]).strip().splitlines()][1:]
  check(tri(4) == ["1", "1 2", "1 2 3", "1 2 3 4"], "For 4 rows the triangle should be: 1 / 1 2 / 1 2 3 / 1 2 3 4")
  check(tri(6)[-1] == "1 2 3 4 5 6" and len(tri(6)) == 6, "For 6 rows the last line should be 1 2 3 4 5 6.")
  check(tri(1) == ["1"], "For 1 row it should print just 1.")
hints:
  - "The outer loop counts the rows: `for k in range(1, n + 1):`."
  - "The inner loop depends on k: `for i in range(1, k + 1):`."
````

```quiz
- q: "How many times does the inner `print` run?\n\n```python\nfor a in range(3):\n    for b in range(4):\n        print(a, b)\n```"
  options:
    - "7"
    - "12"
    - "4"
  answer: 1
  explain: "The inner loop runs 4 times for each of the 3 outer iterations: 3 × 4 = 12."
- q: "In nested loops, which loop finishes all its iterations first?"
  options:
    - "The outer loop"
    - "The inner loop"
    - "They take turns"
  answer: 1
  explain: "For each outer iteration, the inner loop runs completely."
```

## Key ideas

- The inner loop runs completely for each iteration of the outer loop.
- Nested loops handle rows and columns: grids, tables, maps, patterns.
- The inner loop can depend on the outer loop's variable.
- Nested loops multiply the work: 1,000 × 1,000 is a million.
