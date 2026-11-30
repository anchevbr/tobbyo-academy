---
title: Lists and loops together
status: published
description: Collect values into a list as they arrive, number items with enumerate, filter and transform lists into new lists, walk two lists together with zip, and store tables as lists of lists.
objectives:
  - "Collect input into a list, and explain why keeping every value can matter"
  - "Number the items of a list with enumerate"
  - "Make a new list by filtering or transforming another list"
  - "Go through two lists side by side with zip"
  - "Store a table as a list of lists and read it with two indexes"
---
Imagine a teacher marking a pile of tests. If all they need is the class average, they can keep a running total in their head and throw each paper on the floor once it is counted. But if they then want to know **which students scored above the average**, they are stuck: the papers are gone! To answer that question, they need to **keep** every score, because the average is only known at the end.

That is the power of lists. A running total, as in Module 4, remembers one number. A list remembers **everything**. Once you have all the values together, you can go through them as many times as you like, in different ways.

This lesson is about the everyday teamwork between lists and loops: collecting values, numbering them, picking some out, changing them, and walking through two lists at once.

## Collecting values into a list

The standard way to collect values is: start with an **empty list**, and **append** each value as it arrives.

```python run input
scores = []

text = input("Score (or done): ")
while text != "done":
    scores.append(int(text))
    text = input("Score (or done): ")

print(scores)
--- input ---
72
45
90
38
done
```

It is the "loop that keeps asking" from Module 4, but instead of only adding each value to a total, we keep it in the list.

Now we can answer questions that need **two passes** over the data: first the average, then the comparison with it:

```python run
scores = [72, 45, 90, 38, 65]
average = sum(scores) / len(scores)

above = 0
for s in scores:
    if s > average:
        above += 1

print(f"Average: {average:.1f}")
print(f"{above} of {len(scores)} scores are above the average.")
```

Without the list, the second loop would have nothing to go through.

## Numbering items: enumerate

You often want each item **and** its position, for example to print a numbered list. In the first lesson of this module you used `range(len(...))`. Python has a neater tool: **`enumerate()`**. Each round, it gives you two things: the position and the item.

```python run
podium = ["Ava", "Omar", "Ken"]
for position, name in enumerate(podium):
    print(position, name)
```

Writing two names after `for` (here `position, name`) takes the pair apart: the first name gets the position, the second gets the item. You will learn more about this in the next lesson.

`enumerate` counts from 0, like indexes. For a list that people will read, you can ask it to **start** at 1:

```python run
podium = ["Ava", "Omar", "Ken"]
for place, name in enumerate(podium, start=1):
    print(f"{place}. {name}")
```

## Filtering: keep only some items

**Filtering** means making a new list with only the items that pass a test. It is like a coffee filter: the coffee goes through, the grounds stay behind.

```python run
prices = [2.50, 12.00, 0.99, 7.80, 15.50, 4.20]
cheap = []

for p in prices:
    if p < 5:
        cheap.append(p)

print(cheap)
```

Empty list first, a loop, an `if`, and `append` for the items that pass. The original list stays as it was.

## Transforming: change every item

**Transforming** means making a new list where every item has been changed in the same way. A shop raises all its prices by 10%:

```python run
prices = [2.50, 12.00, 0.99]
new_prices = []

for p in prices:
    new_prices.append(round(p * 1.10, 2))

print(new_prices)
```

Here is the temperature converter from Module 2, for a whole week at once. Remember the formula: Fahrenheit = Celsius × 9 ÷ 5 + 32.

```python run
celsius = [18, 21, 24, 19, 15]
fahrenheit = []

for c in celsius:
    fahrenheit.append(c * 9 / 5 + 32)

print(fahrenheit)
```

Check the first one by hand: 18 × 9 = 162, 162 ÷ 5 = 32.4, 32.4 + 32 = 64.4. The list agrees.

Filtering and transforming are so common that Python has a short way to write them, called **comprehensions**. You will learn them later in this module. The long way, with a loop, always works and is a good way to understand what is happening.

## Two lists side by side: zip

Sometimes your data is in **two** lists that belong together: names in one, scores in another. Item 0 of one list goes with item 0 of the other, and so on. **`zip()`** walks through both lists at the same time, like a zip on a jacket joining two sides tooth by tooth:

```python run
names = ["Mia", "Leo", "Priya"]
scores = [72, 45, 90]

for name, score in zip(names, scores):
    print(f"{name}: {score}")
```

Each round, `zip` gives one item from each list. If one list is longer, `zip` stops at the end of the shorter one, so no item is ever left without a partner.

You can combine `zip` with an `if`:

```python run
names = ["Mia", "Leo", "Priya"]
scores = [72, 45, 90]

for name, score in zip(names, scores):
    if score >= 50:
        print(f"{name} passed with {score}.")
    else:
        print(f"{name} needs to try again ({score}).")
```

## Tables: lists inside a list

A list can contain other lists. That is the natural way to store a **table** or a **grid**, with rows and columns. Here is the seating plan of a small cinema, with 3 rows of 4 seats. `0` means the seat is free, `1` means it is taken:

```python run
seats = [
    [1, 1, 0, 0],
    [1, 0, 0, 1],
    [0, 0, 0, 0],
]
print(seats[0])
print(seats[1][3])
```

`seats[0]` is the whole first row, which is itself a list. `seats[1][3]` means: in row 1, take seat 3. Read the two indexes from left to right: first the **row**, then the **column**. Remember that both start at 0, so `seats[1][3]` is the second row, fourth seat.

To go through every seat, use the nested loops from Module 4: the outer loop goes through the rows, the inner loop through the seats of each row.

```python run
seats = [
    [1, 1, 0, 0],
    [1, 0, 0, 1],
    [0, 0, 0, 0],
]
free = 0
for row in seats:
    for seat in row:
        if seat == 0:
            free += 1
print(f"Free seats: {free}")
```

To change a seat, assign to it with both indexes: `seats[2][0] = 1` books the first seat of the third row.

## Common mistakes

**Creating the new list inside the loop.** `result = []` must come **before** the loop, or it is emptied every round.

**Changing a list while looping over it.** Removing items from the list you are looping over makes the loop skip items. Build a new list instead, by filtering.

**Forgetting that `enumerate` starts at 0.** For lists that people read, use `start=1`.

**Mixing up rows and columns.** `grid[row][col]`: the row comes first.

**Expecting `zip` to go on to the end of the longer list.** It stops at the end of the shorter one.

## Your turn

```exercise
title: Above the average
prompt: |
  Ask for scores with `input("Score (or done): ")` until the user types `done`, and collect them in a list. Then print two lines, for example:

  `4 scores, average 61.2` and `Above average: 2`

  The average has one decimal. You may assume at least one score is typed.
stdin: ["72", "45", "90", "38", "done"]
starter: |
  scores = []
solution: |
  scores = []
  text = input("Score (or done): ")
  while text != "done":
      scores.append(int(text))
      text = input("Score (or done): ")
  average = sum(scores) / len(scores)
  above = 0
  for s in scores:
      if s > average:
          above += 1
  print(f"{len(scores)} scores, average {average:.1f}")
  print(f"Above average: {above}")
tests: |
  def tail(answers):
      return [l.strip() for l in run_again(answers).strip().splitlines()][-2:]
  for answers in [["72", "45", "90", "38", "done"], ["10", "done"], ["1", "2", "3", "4", "100", "done"]]:
      vals = [int(a) for a in answers[:-1]]
      avg = sum(vals) / len(vals)
      want = ["{} scores, average {:.1f}".format(len(vals), avg), "Above average: {}".format(sum(v > avg for v in vals))]
      check(tail(answers) == want, "For the scores {} the program should end with:\n{}\nIt printed:\n{}".format(", ".join(answers[:-1]), "\n".join(want), "\n".join(tail(answers))))
hints:
  - "Collect: ask before the loop, and inside the loop append int(text) and ask again."
  - "After the loop: average = sum(scores) / len(scores)."
  - "A second loop counts the scores that are greater than the average."
```

```exercise
title: A week in Fahrenheit
prompt: |
  The starter has a week of temperatures in Celsius. Build a **new** list `fahrenheit` with each temperature converted (Celsius × 9 ÷ 5 + 32), rounded to 1 decimal with `round(..., 1)`. Then print it. The original list must not change.

  For the starter's list: `[64.4, 69.8, 75.2, 66.2, 59.0, 62.6, 71.6]`
starter: |
  celsius = [18, 21, 24, 19, 15, 17, 22]
solution: |
  celsius = [18, 21, 24, 19, 15, 17, 22]
  fahrenheit = []
  for c in celsius:
      fahrenheit.append(round(c * 9 / 5 + 32, 1))
  print(fahrenheit)
tests: |
  check(defined("fahrenheit") and fahrenheit == [64.4, 69.8, 75.2, 66.2, 59.0, 62.6, 71.6], "fahrenheit should be [64.4, 69.8, 75.2, 66.2, 59.0, 62.6, 71.6].")
  check(celsius == [18, 21, 24, 19, 15, 17, 22], "Do not change the celsius list: build a new one.")
  check(output.strip() == "[64.4, 69.8, 75.2, 66.2, 59.0, 62.6, 71.6]", "Print the new list.")
hints:
  - "Start with fahrenheit = [] before the loop."
  - "For each c, append round(c * 9 / 5 + 32, 1)."
```

````exercise
title: Report card
prompt: |
  The starter has two lists that belong together: `names` and `scores`. Use `zip` to print one line per student, numbered from 1 with `enumerate`, with `pass` for 50 or more and `try again` otherwise:

  ```text
  1. Mia: 72 (pass)
  2. Leo: 45 (try again)
  3. Priya: 90 (pass)
  4. Sam: 50 (pass)
  ```

  Tip: `enumerate(zip(names, scores), start=1)` gives a number and a pair. Take the pair apart inside the loop: `name, score = pair`.
starter: |
  names = ["Mia", "Leo", "Priya", "Sam"]
  scores = [72, 45, 90, 50]
solution: |
  names = ["Mia", "Leo", "Priya", "Sam"]
  scores = [72, 45, 90, 50]
  for number, pair in enumerate(zip(names, scores), start=1):
      name, score = pair
      result = "pass" if score >= 50 else "try again"
      print(f"{number}. {name}: {score} ({result})")
tests: |
  check(output_lines == ["1. Mia: 72 (pass)", "2. Leo: 45 (try again)", "3. Priya: 90 (pass)", "4. Sam: 50 (pass)"], "The output should be four numbered lines, from 1. Mia: 72 (pass) to 4. Sam: 50 (pass).")
  check("zip(" in source, "Use zip to go through the two lists together.")
hints:
  - "for number, pair in enumerate(zip(names, scores), start=1):"
  - "Inside: name, score = pair, then choose the word with a conditional expression."
````

```exercise
title: Find a free seat
prompt: |
  The starter has a cinema seating plan: a list of rows, where `0` is a free seat and `1` is taken. Print the number of free seats, then the **first** free seat, counting rows and seats from 1 the way people do:

  `Free seats: 7` and `First free: row 1, seat 3`

  If there is no free seat at all, print `Free seats: 0` and `Sold out!`
starter: |
  seats = [
      [1, 1, 0, 0],
      [1, 0, 0, 1],
      [0, 0, 1, 0],
  ]
solution: |
  seats = [
      [1, 1, 0, 0],
      [1, 0, 0, 1],
      [0, 0, 1, 0],
  ]
  free = 0
  first = ""
  for r, row in enumerate(seats, start=1):
      for s, seat in enumerate(row, start=1):
          if seat == 0:
              free += 1
              if first == "":
                  first = f"row {r}, seat {s}"
  print(f"Free seats: {free}")
  if first:
      print(f"First free: {first}")
  else:
      print("Sold out!")
tests: |
  import io, contextlib
  check(output_lines == ["Free seats: 7", "First free: row 1, seat 3"], "For the starter's plan: Free seats: 7 and First free: row 1, seat 3")
  def run_with(plan):
      start = source.index("seats = [")
      end = source.index("\n]", start) + 2
      code = source[:start] + "seats = " + repr(plan) + source[end:]
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          exec(code, {})
      return [l.strip() for l in buf.getvalue().strip().splitlines()]
  check(run_with([[1, 1], [1, 0]]) == ["Free seats: 1", "First free: row 2, seat 2"], "For the plan [[1, 1], [1, 0]]: Free seats: 1 and First free: row 2, seat 2")
  check(run_with([[1, 1], [1, 1]]) == ["Free seats: 0", "Sold out!"], "When every seat is taken: Free seats: 0 and Sold out!")
  check(run_with([[0, 0, 0]]) == ["Free seats: 3", "First free: row 1, seat 1"], "For one row of three free seats: Free seats: 3 and First free: row 1, seat 1")
hints:
  - "Nested loops: for r, row in enumerate(seats, start=1): and inside for s, seat in enumerate(row, start=1):"
  - "Count every free seat. Remember the first one only if you have not remembered one yet."
  - "After the loops, use the count and the first seat (or Sold out!)."
```

```quiz
- q: "Why do you need a list to count the scores above the average?"
  options:
    - "Because the average is only known after all scores are in, so you must go through them again"
    - "Because sum() only works on lists"
    - "You do not need one"
  answer: 0
  explain: "A running total forgets the values. A list keeps them, so a second loop can compare each one with the average."
- q: "What does `for i, x in enumerate([\"a\", \"b\"]):` give in the first round?"
  options:
    - "`i` is 1 and `x` is `\"a\"`"
    - "`i` is 0 and `x` is `\"a\"`"
    - "`i` is `\"a\"` and `x` is 0"
  answer: 1
  explain: "enumerate starts at 0 unless you give start=1, and it gives the position first, then the item."
- q: "`grid = [[1, 2], [3, 4]]`. What is `grid[1][0]`?"
  options:
    - "`2`"
    - "`3`"
    - "`4`"
  answer: 1
  explain: "grid[1] is the second row, [3, 4], and [0] is its first item, 3."
- q: "`zip([1, 2, 3], [\"a\", \"b\"])` gives how many pairs?"
  options:
    - "2"
    - "3"
    - "5"
  answer: 0
  explain: "zip stops at the end of the shorter list."
- q: "You want a new list with only the even numbers of `nums`. What is this called?"
  options:
    - "Transforming"
    - "Filtering"
    - "Sorting"
  answer: 1
  explain: "Filtering keeps the items that pass a test. Transforming changes every item."
```

## Key ideas

- A running total remembers one number; a **list** remembers every value, so you can go through them again.
- Collect values with an empty list and `append`.
- **`enumerate`** gives each item with its position; `start=1` counts like people do.
- **Filtering** keeps the items that pass a test; **transforming** changes every item. Both build a new list with a loop and `append`.
- **`zip`** goes through two lists side by side, and stops at the end of the shorter one.
- A **list of lists** stores a table. `table[row][col]`: the row first, then the column.

## New words

- **enumerate**: a function that gives each item of a list together with its position.
- **Filtering**: making a new list with only the items that pass a test.
- **Transforming**: making a new list where every item has been changed in the same way.
- **zip**: a function that goes through two (or more) lists together, one item from each at a time.
- **List of lists**: a list whose items are lists; a natural way to store a table or grid.
