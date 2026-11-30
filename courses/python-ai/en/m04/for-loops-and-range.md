---
title: for loops and range
status: published
description: Repeat a block for each number in a range with a for loop, master range's start, stop and step, and add up long sequences of numbers.
objectives:
  - "Write a for loop that repeats a block a fixed number of times"
  - "Use range() with one, two and three numbers, including counting down"
  - "Predict exactly which numbers a range gives, including the stop value"
  - "Use the loop variable in calculations, such as a times table or a sum"
  - "Choose between a for loop and a while loop"
---
Imagine you are handing out cake at a party: **for each guest, put a slice on a plate.** You know exactly who the guests are, so you know exactly how many slices you need. You go through them one by one, and when every guest has a slice, you are done.

Or a coach at a sports club: **for each lap from 1 to 10, run once around the track.**

This kind of repetition is a little different from the `while` loops of the last lessons. With `while`, you repeat **until something happens**, like the bath being full. Here, you know the **things to go through** before you even start: these 10 laps, these 8 guests. For that, Python has a second kind of loop: the **`for` loop**.

## Your first for loop

Here is the "count from 1 to 5" program from the start of this module, written with `for`:

```python run
for number in range(1, 6):
    print(number)

print("Done!")
```

Compare it with the `while` version:

```python run
number = 1
while number <= 5:
    print(number)
    number += 1

print("Done!")
```

Both print 1 to 5. But the `for` loop is shorter, and it cannot become an infinite loop by accident. Remember the three parts of a counting loop: the start, the condition and the step. With `for` and `range`, Python looks after **all three** for you.

Read the first line like a sentence: "**for** each number **in** the range from 1 to 6, do this". Python takes the numbers one at a time. Each round, the **loop variable** `number` holds the next value:

| Round | `number` | Prints |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 3 | 3 | 3 |
| 4 | 4 | 4 |
| 5 | 5 | 5 |

When there are no more numbers, the loop ends and Python continues with the line after it.

The shape is like the other blocks you know: the keyword `for`, a name for the loop variable, the keyword `in`, what to go through, a colon, and an indented block.

## range: a row of numbers

`range` produces a row of whole numbers, one after another. It can take one, two or three numbers in its brackets.

### range(stop)

With one number, the range starts at **0** and stops **just before** that number:

```python run
for i in range(5):
    print(i)
```

This prints 0, 1, 2, 3, 4. That is **five** numbers, but it starts at 0 and the 5 is not included. This is the same idea as string indexes in Module 2: counting starts at 0, and `range(5)` gives exactly the 5 positions 0 to 4.

To see a whole range at once, you can turn it into a **list** with `list()`. You will learn all about lists in Module 5; for now, it is just a handy way to look inside:

```python run
print(list(range(5)))
print(list(range(10)))
```

### range(start, stop)

With two numbers, you choose where to start. The start is **included**, the stop is **not**:

```python run
print(list(range(1, 6)))
print(list(range(10, 15)))
```

A quick way to know how many numbers you get: **stop − start**. `range(10, 15)` gives 15 − 10 = 5 numbers: 10, 11, 12, 13, 14.

Why does Python leave out the stop? It feels strange at first, but it makes many things simpler. `range(0, 5)` and `range(5, 10)` fit together perfectly, with no number counted twice. And `range(n)` gives exactly `n` numbers. You saw the same rule with slices in Module 2: `word[2:5]` takes positions 2, 3 and 4, but not 5.

The most common mistake with `range` is forgetting this. To count from 1 to 10, you need `range(1, 11)`.

### range(start, stop, step)

The third number is the **step**: how much to add each time. The default step is 1.

```python run
print(list(range(0, 20, 5)))
print(list(range(2, 10, 3)))
```

`range(2, 10, 3)` starts at 2 and adds 3 each time: 2, 5, 8. The next would be 11, but that is past the stop, so the range ends.

With a **negative** step, the range counts **down**. Now the start must be bigger than the stop:

```python run
for seconds in range(5, 0, -1):
    print(seconds)
print("Lift off!")
```

5, 4, 3, 2, 1: the stop, 0, is again not included.

Here is a summary of the three forms:

| Code | Numbers | Think of it as |
|---|---|---|
| `range(4)` | 0, 1, 2, 3 | 4 numbers, starting at 0 |
| `range(3, 7)` | 3, 4, 5, 6 | from 3, up to but not including 7 |
| `range(0, 10, 2)` | 0, 2, 4, 6, 8 | from 0, in steps of 2 |
| `range(10, 0, -3)` | 10, 7, 4, 1 | from 10, down in steps of 3 |

## Repeating without using the number

Sometimes you just want to do something a number of times, and you do not need the number at all:

```python run
for _ in range(3):
    print("Hip hip hooray!")
```

The name `_` (a single underscore) is a normal variable name. Programmers use it to say: "I need a name here, but I will not use it."

## Using the loop variable

The loop variable is a normal variable, so you can calculate with it. Here are the squares of the numbers from 1 to 5:

```python run
for n in range(1, 6):
    print(f"{n} x {n} = {n * n}")
```

And here is how much a plant grows if it gets 3 cm taller every week:

```python run
for week in range(1, 5):
    print(f"Week {week}: {week * 3} cm")
```

## Adding up: the story of 1 + 2 + ... + 100

There is a famous story about a mathematician called Carl Friedrich Gauss. When he was about 9 years old, his teacher wanted to keep the class busy and asked them to add up all the numbers from 1 to 100. Young Gauss had the answer in a few moments. Let us solve it three ways: his way, and two others.

**In words, with a computer.** Start with 0. Add 1. Add 2. Add 3. And so on, up to 100. That is boring for a person, but perfect for a loop:

```python run
total = 0
for n in range(1, 101):
    total += n
print(total)
```

This is a **running total**, like the till in the last lesson: `total` starts at 0, and each round adds the next number. Note `range(1, 101)`, so that 100 is included.

Follow the first few rounds:

| Round | `n` | `total` after |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |
| 4 | 4 | 10 |
| ... | ... | ... |
| 100 | 100 | 5050 |

**In numbers: the trick Gauss found.** Write the numbers in pairs from the outside in: 1 + 100 = 101, 2 + 99 = 101, 3 + 98 = 101... Every pair adds up to 101! There are 100 numbers, so there are 50 pairs. 50 × 101 = **5050**.

**In Python, with the formula.** Gauss's trick works for any number `n`: the sum from 1 to `n` is `n × (n + 1) ÷ 2`.

```python run
n = 100
print(n * (n + 1) // 2)
```

Both ways give 5050. The loop is easier to think of; the formula is faster. Computers are so fast that the loop takes only a moment, even for a million numbers. But a good formula, when you can find one, is always a beautiful thing.

## for or while?

You now know two loops. How do you choose?

- Use **`for`** when you know what to go through: a range of numbers, a fixed number of times, or (in the next lesson) every letter of a word.
- Use **`while`** when you repeat **until something happens**: until the user types `done`, until the savings reach the goal, until the guess is right.

If you can say "for each...", it is a `for` loop. If you say "keep going until...", it is a `while` loop.

## After the loop

After a `for` loop ends, the loop variable still exists, and it holds the **last** value it had:

```python run
for n in range(1, 6):
    pass
print(n)
```

(`pass` is a keyword that does nothing. It is useful when Python needs a block but you have nothing to put in it.) This prints 5, the last number of the range.

## Common mistakes

**Forgetting that the stop is not included.** `range(1, 10)` stops at 9. To include 10, write `range(1, 11)`.

**Counting down with a positive step.** `range(5, 0)` is empty: you cannot go up from 5 to 0. Add the step: `range(5, 0, -1)`.

**Decimal numbers in range.** `range(0, 1, 0.1)` gives a `TypeError`: `range` only works with whole numbers.

**Changing the loop variable inside the loop.** In a `for` loop, Python gives the variable the next value from the range at the start of every round, whatever you did to it. If you want to control the counting yourself, use `while`.

**Forgetting the colon or the indentation.** Just like `if` and `while`.

## Your turn

````exercise
title: Times table
prompt: |
  Ask for a number with `input("Table of: ")` and print its times table from 1 to 10, in this format (for 6):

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
  - "range(1, 11) gives 1 to 10."
  - "print(f\"{n} x {i} = {n * i}\")"
````

```exercise
title: Add up 1 to n
prompt: |
  Ask for a number with `input("Up to: ")`. Use a `for` loop to add up all the whole numbers from 1 to that number (included), then print, for example:

  `The sum from 1 to 100 is 5050.`
stdin: ["100"]
starter: |
  n = int(input("Up to: "))
  total = 0
solution: |
  n = int(input("Up to: "))
  total = 0
  for k in range(1, n + 1):
      total += k
  print(f"The sum from 1 to {n} is {total}.")
tests: |
  check("for" in source, "Use a for loop.")
  def last(k):
      return run_again([str(k)]).strip().splitlines()[-1].strip()
  for k in [100, 10, 1, 4, 1000]:
      want = "The sum from 1 to {} is {}.".format(k, k * (k + 1) // 2)
      check(last(k) == want, "For {} the program should print: {}\nIt printed: {}".format(k, want, last(k)))
hints:
  - "The range must include n itself, so the stop is n + 1: range(1, n + 1)."
  - "Inside the loop, add each number to the running total: total += k."
  - "Print after the loop, not inside it."
```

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
  - "Start at 2 and go up in steps of 2."
  - "range(2, 1001, 2): the stop must be one past 1000."
```

````exercise
title: Countdown with range
prompt: |
  Ask for a starting number with `input("Start: ")`. Use a `for` loop with a **negative step** to print the numbers from it down to 1, all on one line with a space after each, then `Lift off!` on the next line. For 5:

  ```text
  Start: 5
  5 4 3 2 1
  Lift off!
  ```
stdin: ["5"]
starter: |
  start = int(input("Start: "))
solution: |
  start = int(input("Start: "))
  for n in range(start, 0, -1):
      print(n, end=" ")
  print()
  print("Lift off!")
tests: |
  def lines(k):
      return [l.rstrip() for l in run_again([str(k)]).strip().splitlines()][1:]
  for k in [5, 3, 10]:
      want = [" ".join(str(i) for i in range(k, 0, -1)), "Lift off!"]
      check(lines(k) == want, "Starting from {}, the program should print:\n{}\nIt printed:\n{}".format(k, "\n".join(want), "\n".join(lines(k))))
  check("-1" in source.replace(" ", ""), "Use range with a step of -1.")
hints:
  - "range(start, 0, -1) counts down from start to 1."
  - "print(n, end=\" \") keeps the numbers on one line."
  - "An empty print() after the loop finishes the line."
````

```quiz
- q: "What does this print? `for i in range(2, 10, 3):` with the block `print(i, end=\" \")`"
  options:
    - "`2 5 8`"
    - "`2 5 8 11`"
    - "`3 6 9`"
    - "`2 3 4 5 6 7 8 9`"
  answer: 0
  explain: "Start at 2 and add 3: 2, 5, 8. The next, 11, is past the stop."
- q: "What does this print? `total = 0`, then `for n in range(5):` with `total += n`, then `print(total)`"
  options:
    - "`15`"
    - "`10`"
    - "`5`"
    - "`4`"
  answer: 1
  explain: "range(5) is 0, 1, 2, 3, 4, and 0 + 1 + 2 + 3 + 4 = 10."
- q: "Which range gives the numbers 1 to 10?"
  options:
    - "`range(10)`"
    - "`range(1, 10)`"
    - "`range(1, 11)`"
  answer: 2
  explain: "The stop is not included, so it must be one past 10. range(10) gives 0 to 9."
- q: "How many numbers does `range(20, 30)` give?"
  options:
    - "9"
    - "10"
    - "11"
  answer: 1
  explain: "stop − start = 30 − 20 = 10: the numbers 20 to 29."
- q: "What does `list(range(5, 0))` give?"
  options:
    - "`[5, 4, 3, 2, 1]`"
    - "`[]`, an empty list"
    - "An error"
  answer: 1
  explain: "With the default step of 1, you cannot go up from 5 to 0, so the range is empty. Counting down needs a step of -1."
- q: "Which loop fits best: \"keep asking until the user types quit\"?"
  options:
    - "A for loop with range"
    - "A while loop"
  answer: 1
  explain: "You do not know in advance how many rounds there will be. \"Until something happens\" is a while loop."
```

## Key ideas

- A **`for` loop** goes through values one at a time. The loop variable holds the next value in each round.
- `range(stop)` starts at 0; `range(start, stop)` starts where you say; `range(start, stop, step)` jumps by `step`.
- The **stop is never included**. `range(1, 11)` is 1 to 10. A range gives stop − start numbers (with a step of 1).
- A negative step counts down: `range(5, 0, -1)` is 5, 4, 3, 2, 1.
- A **running total** starts at 0 and adds a value in each round.
- Use `for` when you know what to go through ("for each..."); use `while` to repeat until something happens.

## New words

- **for loop**: a loop that runs its block once for each value it goes through.
- **range**: a row of whole numbers, from a start up to (but not including) a stop, in steps.
- **Step**: how much a range adds each time; it can be negative to count down.
- **List**: a collection of values written in square brackets, like `[0, 1, 2]`. You will learn about lists in Module 5.
- **pass**: a keyword that does nothing, used where Python needs a block but there is nothing to do.
