---
title: for loops and range
status: published
description: Repeat a block a set number of times with for and range(), use start, stop and step, and loop over a list of values.
objectives:
  - "Use for with range() to repeat a fixed number of times"
  - "Control where range starts, stops and how it steps"
  - "Loop over a list of values"
---
A `while` loop runs until something happens. When you know in advance how many times to repeat, or you want to go through a set of values one by one, the `for` loop is simpler and safer.

## for and range

```python run
for i in range(5):
    print("Lap", i)
```

`range(5)` produces the numbers 0, 1, 2, 3, 4: five numbers, starting at 0 and stopping **before** 5, just like slicing. On each iteration the **loop variable** `i` takes the next value.

You cannot forget to update `i`, so a `for` loop over a range cannot run forever.

## start, stop and step

`range` takes up to three numbers: `range(start, stop, step)`.

```python run
print(list(range(1, 6)))         # 1 to 5
print(list(range(0, 50, 10)))    # 0, 10, 20, 30, 40
print(list(range(10, 0, -2)))    # counting down
```

`list(...)` turns the range into a list so you can see all its numbers at once. You will meet lists properly in the next module.

## Using the loop variable

```python run
for n in range(1, 11):
    print(f"7 × {n} = {7 * n}")
```

If you do not need the loop variable, the convention is to call it `_`:

```python run
for _ in range(3):
    print("Hip hip, hooray!")
```

## Looping over values

A `for` loop works with any sequence, not just ranges. Put the values in square brackets and the loop visits each one in turn:

```python run
for city in ["Athens", "Lisbon", "Oslo"]:
    print(f"Next stop: {city}")
```

## Summing with for

The accumulator pattern from the last lesson works just as well with `for`:

```python run
total = 0
for n in range(1, 101):
    total += n
print(total)   # 1 + 2 + ... + 100
```

(There is a story that the mathematician Gauss found this total in his head as a schoolboy: 50 pairs that each add up to 101.)

````exercise
title: Times table
prompt: |
  Read a number with `input("Table of: ")` and print its times table from 1 to 10, in this format (for 6):

  ```text
  6 x 1 = 6
  6 x 2 = 12
  ...
  6 x 10 = 60
  ```
stdin: ["6"]
starter: |
  n = int(input("Table of: "))
solution: |
  n = int(input("Table of: "))
  for i in range(1, 11):
      print(f"{n} x {i} = {n * i}")
tests: |
  check("for" in source and "range" in source, "Use a for loop with range().")
  def table(k):
      return [l.rstrip() for l in run_again([str(k)]).strip().splitlines()][1:]
  check(table(6) == ["6 x {} = {}".format(i, 6 * i) for i in range(1, 11)], "For 6 the program should print 10 lines, from 6 x 1 = 6 to 6 x 10 = 60.")
  check(table(13) == ["13 x {} = {}".format(i, 13 * i) for i in range(1, 11)], "It should work for any number, such as 13.")
hints:
  - "`range(1, 11)` gives 1 to 10."
  - "`print(f\"{n} x {i} = {n * i}\")`"
````

```exercise
title: Sum of the even numbers
prompt: |
  Use a `for` loop with a **step** to add up all the even numbers from 2 to 1000 (including 1000). Store the result in `total` and print it.
starter: |
  total = 0
solution: |
  total = 0
  for n in range(2, 1001, 2):
      total += n
  print(total)
tests: |
  check(defined("total") and total == 250500, "total should be 250500.")
  check(output.strip() == "250500", "Print the total.")
  check("range(" in source and ", 2)" in source.replace(",2)", ", 2)"), "Use range with a step of 2.")
hints:
  - "`range(2, 1001, 2)`: the stop value must be one past 1000."
```

```quiz
- q: "Which numbers does `range(3, 8)` produce?"
  options:
    - "3, 4, 5, 6, 7, 8"
    - "3, 4, 5, 6, 7"
    - "4, 5, 6, 7, 8"
  answer: 1
  explain: "range starts at the first number and stops before the second."
- q: "How many times does `for _ in range(10):` repeat?"
  options:
    - "9"
    - "10"
    - "11"
  answer: 1
  explain: "range(10) produces 0 to 9: ten numbers."
- q: "Which range counts 10, 8, 6, 4, 2?"
  options:
    - "`range(10, 0, -2)`"
    - "`range(10, 2, -2)`"
    - "`range(2, 10, 2)`"
  answer: 0
  explain: "Start at 10, step -2, and stop before 0, so 2 is the last number."
```

## Key ideas

- `for x in range(n):` repeats n times, with x from 0 to n-1.
- `range(start, stop, step)`; stop is never included; the step can be negative.
- `for` visits each value of a sequence in turn, and cannot loop forever over a range.
