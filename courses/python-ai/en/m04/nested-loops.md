---
title: Loops inside loops
status: published
description: Put one loop inside another to work with rows and columns, draw grids and patterns, list every combination, and count the ways two dice can land.
objectives:
  - "Write a loop inside another loop and predict how many rounds the inner block runs"
  - "Build each row of a grid in the inner loop and print it in the outer loop"
  - "Make the inner loop depend on the outer loop's variable, for triangles and other shapes"
  - "List every combination of two choices, and count them"
  - "Know that break only leaves the innermost loop"
---
Look at a clock. For **each hour**, the minute hand goes all the way round, through **60 minutes**. Then the hour changes, and the minute hand goes round again. It is a loop inside a loop: the minutes are the inner loop, and the hours are the outer loop.

Or think of a cinema. To check every seat, you go **row by row**, and in each row, you go **seat by seat**. A school timetable is the same: **for each day**, there are several lessons.

Whenever things are arranged in **rows and columns**, or whenever you combine every choice of one thing with every choice of another, you need a loop inside a loop. This is called a **nested loop**.

## A loop inside a loop

The block of a loop can contain anything, including another loop:

```python run
for row in range(1, 4):
    for seat in range(1, 5):
        print(f"Row {row}, seat {seat}")
```

The rule to understand nested loops is simple: **for each round of the outer loop, the inner loop runs completely, from start to finish.**

Follow it:

1. The outer loop starts: `row` is 1.
2. The inner loop runs all the way: `seat` is 1, 2, 3, 4. That prints four lines for row 1.
3. The inner loop is done, so the outer loop goes to its next round: `row` is 2.
4. The inner loop runs all the way **again**, from the start: `seat` is 1, 2, 3, 4.
5. The same for row 3. Then the outer loop is done too.

How many lines are printed? 3 rows, each with 4 seats: 3 × 4 = **12**. The number of times the inner block runs is the outer count **times** the inner count. That is the same as the number of seats in a cinema with 3 rows of 4 seats, or the number of squares in a 3 by 4 rectangle.

The indentation shows which loop is which. The inner `for` is indented once, because it is inside the outer loop. The inner block is indented twice.

## One row per line

Printing every seat on its own line is not very easy to read. Usually you want **one line per row**. The trick:

- in the **inner** loop, print each item **without** starting a new line (`end=" "`);
- **after** the inner loop, but still inside the outer loop, finish the line with an empty `print()`.

```python run
for row in range(1, 4):
    for seat in range(1, 5):
        print(f"{row}-{seat}", end=" ")
    print()
```

Look carefully at the indentation of the empty `print()`. It is inside the outer loop (indented once), but not inside the inner loop. So it runs once per **row**, after all the seats of that row.

Another way is to **build** each row as a string, and print it when it is complete:

```python run
for row in range(1, 4):
    line = ""
    for seat in range(1, 5):
        line += f"{row}-{seat} "
    print(line.strip())
```

`line = ""` is set at the start of **each row**, inside the outer loop. If it were before both loops, every row would be added to the end of the previous ones. And `.strip()` removes the space at the end of the line.

## A multiplication grid

Nested loops are perfect for a multiplication grid: the row number times the column number.

```python run
for row in range(1, 6):
    for col in range(1, 6):
        print(f"{row * col:4}", end="")
    print()
```

`{row * col:4}` puts each product in a space 4 characters wide, so the columns line up, as you learned with f-strings in Module 2. Look at the grid and you can see some maths: the grid is the same above and below the diagonal, because 3 × 4 is the same as 4 × 3. And the diagonal holds the square numbers: 1, 4, 9, 16, 25.

## When the inner loop depends on the outer loop

The inner loop does not have to be the same every time. Its range can use the **outer** loop's variable. Here, row 1 has 1 star, row 2 has 2 stars, and so on:

```python run
for row in range(1, 6):
    for star in range(row):
        print("*", end="")
    print()
```

When `row` is 1, `range(1)` gives one round. When `row` is 5, `range(5)` gives five rounds. The result is a triangle.

Let us trace a tricky one, with the numbers themselves:

```python run
for i in range(3):
    for j in range(i):
        print(j, end="")
print()
```

| `i` | `range(i)` | `j` values | Prints |
|---|---|---|---|
| 0 | empty | none | nothing |
| 1 | 0 | 0 | `0` |
| 2 | 0, 1 | 0, 1 | `01` |

Everything is printed on one line, because there is no `print()` between the rounds. So the result is `001`. When `i` is 0, `range(0)` is empty, so the inner loop has no rounds at all.

### A chessboard

On a chessboard, the colours alternate. Look at the row and column numbers of each square: when `row + col` is even, the square is one colour; when it is odd, the other. The remainder operator `%` tells us which:

```python run
for row in range(8):
    line = ""
    for col in range(8):
        if (row + col) % 2 == 0:
            line += "#"
        else:
            line += "."
    print(line)
```

The inner block can contain an `if`, or anything else. Nested loops let you decide what goes in **every single cell** of a grid.

## Every combination

Nested loops can also list every **combination** of two choices. Mia has 3 T-shirts (red, blue and green) and 2 pairs of trousers (jeans and shorts). How many different outfits can she make?

```python run
count = 0
for shirt in ["red", "blue", "green"]:
    for trousers in ["jeans", "shorts"]:
        print(f"{shirt} T-shirt with {trousers}")
        count += 1
print(f"{count} outfits")
```

For each T-shirt, she can choose either pair of trousers: 3 × 2 = **6** outfits. This is a basic rule of counting in maths: if one choice has 3 options and another has 2, together they have 3 × 2 combinations.

### Rolling two dice

Here is a famous question: when you roll two dice, which total comes up most often? Let us count the ways three ways.

**In words.** Each die can show 1 to 6. A total of 7 can happen in many ways: 1 and 6, 2 and 5, 3 and 4, 4 and 3, 5 and 2, 6 and 1. A total of 2 can only happen one way: 1 and 1.

**In numbers.** There are 6 × 6 = 36 possible ways for two dice to land. 6 of them make 7, so a 7 comes up 6 times out of 36, which is 1 time in 6 on average.

**In Python.** Let the computer go through all 36 ways and count:

```python run
target = 7
ways = 0
for first in range(1, 7):
    for second in range(1, 7):
        if first + second == target:
            print(f"{first} + {second}")
            ways += 1
print(f"{ways} ways out of 36")
```

Change `target` to 2, 12, 6 or 8. You will find that 7 has the most ways. That is why 7 is so important in many board games. Counting all the possible cases like this is the first step of **probability**, the maths of chance.

## break in nested loops

`break` only leaves the loop it is directly in, the **innermost** one. The outer loop keeps going:

```python run
for row in range(1, 4):
    for seat in range(1, 6):
        if seat == 3:
            break
        print(f"{row}-{seat}", end=" ")
    print()
```

In each row, the inner loop stops at seat 3. But the outer loop still goes on to the next row. To stop **everything** at once, you can use a flag that the outer loop checks, or (in Module 6) put the loops in a function and use `return`.

## Common mistakes

**Using the same variable name for both loops.** `for i in ...:` inside another `for i in ...:` overwrites the outer value. Give each loop its own name, like `row` and `col`.

**The new line in the wrong place.** If the empty `print()` is inside the inner loop, every item gets its own line. If it is after both loops, everything is on one line. It belongs in the outer loop, after the inner loop.

**Starting the row string in the wrong place.** `line = ""` must be at the start of each outer round, not before both loops.

**Expecting `break` to stop both loops.** It only stops the inner one.

**Forgetting how many rounds there are.** An outer loop of 1,000 and an inner loop of 1,000 is a million rounds. Nested loops can get slow quickly.

## Your turn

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
  - "for r in rows: on the outside, for n in range(1, 9): inside."
  - "Build each line as a string, then print it after the inner loop. .strip() removes the last space."
````

````exercise
title: Number triangle
prompt: |
  Ask for a number with `input("Rows: ")` and print a triangle with that many rows, where row `k` contains the numbers 1 to `k` separated by spaces. For 4:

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
  - "The outer loop counts the rows: for k in range(1, n + 1):"
  - "The inner loop depends on k: for i in range(1, k + 1):"
````

````exercise
title: Dice totals
prompt: |
  Ask for a total with `input("Total: ")`. Go through every way two dice can land (each from 1 to 6), and print each pair that adds up to that total, then how many ways there are. For 4:

  ```text
  Total: 4
  1 + 3
  2 + 2
  3 + 1
  3 ways out of 36
  ```
stdin: ["4"]
starter: |
  target = int(input("Total: "))
  ways = 0
solution: |
  target = int(input("Total: "))
  ways = 0
  for first in range(1, 7):
      for second in range(1, 7):
          if first + second == target:
              print(f"{first} + {second}")
              ways += 1
  print(f"{ways} ways out of 36")
tests: |
  def res(t):
      return [l.strip() for l in run_again([str(t)]).strip().splitlines()][1:]
  def want(t):
      pairs = ["{} + {}".format(a, b) for a in range(1, 7) for b in range(1, 7) if a + b == t]
      return pairs + ["{} ways out of 36".format(len(pairs))]
  for t in [4, 7, 2, 12, 13]:
      check(res(t) == want(t), "For a total of {} the program should print:\n{}\nIt printed:\n{}".format(t, "\n".join(want(t)), "\n".join(res(t))))
hints:
  - "Outer loop: for first in range(1, 7):. Inner loop: for second in range(1, 7):."
  - "Inside: if first + second == target: print the pair and add 1 to ways."
  - "Print the number of ways after both loops."
````

````exercise
title: Chessboard
prompt: |
  Ask for a size with `input("Size: ")` and print a square board of that size. The top-left square is `#`, and the squares alternate between `#` and `.` along every row and down every column. For 4:

  ```text
  Size: 4
  #.#.
  .#.#
  #.#.
  .#.#
  ```
stdin: ["4"]
starter: |
  size = int(input("Size: "))
solution: |
  size = int(input("Size: "))
  for row in range(size):
      line = ""
      for col in range(size):
          if (row + col) % 2 == 0:
              line += "#"
          else:
              line += "."
      print(line)
tests: |
  def board(n):
      return [l.strip() for l in run_again([str(n)]).strip().splitlines()][1:]
  def want(n):
      return ["".join("#" if (r + c) % 2 == 0 else "." for c in range(n)) for r in range(n)]
  for n in [4, 1, 5, 8]:
      check(board(n) == want(n), "For size {} the board should be:\n{}\nYour program printed:\n{}".format(n, "\n".join(want(n)), "\n".join(board(n))))
  check(source.count("for") >= 2, "Use two loops, one inside the other.")
hints:
  - "One loop for the rows, one inside it for the columns."
  - "A square is # when (row + col) % 2 == 0, otherwise it is a point."
  - "Build each row as a string, and print it after the inner loop."
````

```quiz
- q: "An outer loop runs 4 times, and the inner loop runs 5 times in each round. How many times does the inner block run?"
  options:
    - "9"
    - "20"
    - "5"
  answer: 1
  explain: "For each of the 4 outer rounds, the inner loop runs completely: 4 × 5 = 20."
- q: "What does this print? `for i in range(3):` then, inside, `for j in range(i):` with `print(j, end=\"\")`"
  options:
    - "`012`"
    - "`001`"
    - "`0012`"
    - "`01`"
  answer: 1
  explain: "When i is 0 nothing is printed, when i is 1 it prints 0, and when i is 2 it prints 01. Together: 001."
- q: "In a grid program, where does the empty `print()` that ends each row go?"
  options:
    - "Inside the inner loop"
    - "Inside the outer loop, after the inner loop"
    - "After both loops"
  answer: 1
  explain: "It must run once per row, after all the items of that row."
- q: "Three kinds of bread and four kinds of filling. How many different sandwiches?"
  options:
    - "7"
    - "12"
    - "34"
  answer: 1
  explain: "Every bread can go with every filling: 3 × 4 = 12."
- q: "What does `break` in the inner loop do?"
  options:
    - "Stops both loops"
    - "Stops only the inner loop; the outer loop continues"
    - "Stops the whole program"
  answer: 1
  explain: "break leaves only the loop it is directly in."
```

## Key ideas

- A **nested loop** is a loop inside another loop.
- For each round of the outer loop, the inner loop runs completely. The inner block runs (outer rounds) × (inner rounds) times.
- For grids: the inner loop builds a row, and the outer loop prints it. Start each row's string inside the outer loop.
- The inner loop can depend on the outer variable, as in `range(row)`, to make triangles and other shapes.
- Nested loops list every **combination**: 3 choices × 2 choices = 6 combinations.
- `break` only leaves the innermost loop.

## New words

- **Nested loop**: a loop inside the block of another loop.
- **Outer loop / inner loop**: the loop on the outside, and the loop inside it.
- **Grid**: values arranged in rows and columns, like a table or a chessboard.
- **Combination**: one choice from each group, like one T-shirt with one pair of trousers.
- **Probability**: the maths of chance; how likely something is, such as 6 ways out of 36.
