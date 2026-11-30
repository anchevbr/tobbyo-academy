---
title: while loops
status: published
description: Repeat code while a condition holds, update a loop variable safely, avoid infinite loops, and keep asking until the input is valid.
objectives:
  - "Write a while loop that ends"
  - "Use a counter and an accumulator inside a loop"
  - "Keep asking for input until it is valid"
---
Computers are tireless. They will do the same thing a million times without complaint, provided you tell them when to stop. A `while` loop repeats a block **as long as** its condition is true.

## Counting down

```python run
count = 5
while count > 0:
    print(count)
    count = count - 1
print("Lift-off!")
```

Each pass through the block is called an **iteration**. Before every iteration Python checks the condition again. When `count` reaches 0 the condition is false, the loop ends, and the program continues after it.

Trace it with a pencil once: what is `count` before the first print, and after the last?

## Infinite loops

If nothing inside the loop ever makes the condition false, the loop never ends:

```python
count = 5
while count > 0:
    print(count)      # count never changes, so this runs forever
```

Every programmer writes one of these sooner or later. In this course a program is stopped after 10 seconds, and you will see a message saying so. On your own computer you would press **Ctrl + C**.

Two questions catch most infinite loops: *What changes on each iteration?* and *Will that change eventually make the condition false?*

## Accumulating

A loop often builds up a result in a variable, called an **accumulator**. This one adds up savings week by week until a goal is reached:

```python run
goal = 500
saved = 0
week = 0
while saved < goal:
    week += 1
    saved += 45
print(f"Goal reached in week {week}, with €{saved} saved.")
```

## Asking until the answer is valid

A loop is the natural way to insist on valid input. The loop keeps asking while the answer is wrong:

```python run input
rating = int(input("Rate us from 1 to 5: "))
while rating < 1 or rating > 5:
    print("Please enter a number from 1 to 5.")
    rating = int(input("Rate us from 1 to 5: "))
print(f"Thank you for rating us {rating}/5.")
--- input ---
9
0
4
```

Each line in the Program input box answers one `input()` call: 9 and 0 are rejected, and 4 is accepted.

```exercise
title: Doubling bacteria
prompt: |
  A culture starts with 1 bacterium, and the population doubles every 20 minutes. Use a `while` loop to find how many minutes it takes to reach **at least 1,000,000** bacteria, then print:

  `1048576 bacteria after 400 minutes`
starter: |
  population = 1
  minutes = 0
solution: |
  population = 1
  minutes = 0
  while population < 1_000_000:
      population *= 2
      minutes += 20
  print(f"{population} bacteria after {minutes} minutes")
tests: |
  check("while" in source, "Use a while loop.")
  check(output.strip() == "1048576 bacteria after 400 minutes", "The output should be: 1048576 bacteria after 400 minutes")
  check("400" not in source and "1048576" not in source, "Let the loop find the answer; do not type it in.")
hints:
  - "Loop `while population < 1_000_000:`."
  - "Inside the loop, double the population and add 20 to the minutes."
```

```exercise
title: PIN with three attempts
prompt: |
  A cash machine allows three attempts at the PIN, which is `"2580"`. Use a `while` loop that keeps asking `PIN: ` until the PIN is right or three attempts have been used.

  - On success, print `Access granted.`
  - After three wrong attempts, print `Card retained.`

  You will need to count the attempts.
stdin: ["1111", "2580"]
starter: |
  attempts = 0
  pin = input("PIN: ")
solution: |
  attempts = 1
  pin = input("PIN: ")
  while pin != "2580" and attempts < 3:
      pin = input("PIN: ")
      attempts += 1
  if pin == "2580":
      print("Access granted.")
  else:
      print("Card retained.")
tests: |
  def lines(inputs):
      return [l.rstrip() for l in run_again(inputs).strip().splitlines()]
  check(lines(["2580"])[-1] == "Access granted.", "The right PIN first time should print: Access granted.")
  check(lines(["1111", "2580"])[-1] == "Access granted.", "The right PIN on the second attempt should print: Access granted.")
  check(lines(["1", "2", "2580"])[-1] == "Access granted.", "The right PIN on the third attempt should still work.")
  out = lines(["1", "2", "3", "2580"])
  check(out[-1] == "Card retained.", "After three wrong PINs the program should print: Card retained.")
  check(sum(l.startswith("PIN:") for l in out) == 3, "The machine should ask for the PIN at most three times.")
hints:
  - "Keep looping while the PIN is wrong **and** fewer than 3 attempts have been made."
  - "Count the first attempt too: after the first input(), one attempt has been used."
  - "After the loop, check the PIN once more to decide which message to print."
```

```quiz
- q: "How many times does this print?\n\n```python\nn = 0\nwhile n < 3:\n    print(n)\n    n += 1\n```"
  options:
    - "2"
    - "3"
    - "4"
  answer: 1
  explain: "It prints 0, 1 and 2. When n becomes 3 the condition is False."
- q: "What is the usual cause of an infinite loop?"
  options:
    - "The loop has too many lines"
    - "Nothing in the loop makes its condition false"
    - "The condition uses <"
  answer: 1
  explain: "Something inside the loop must eventually change the condition from True to False."
- q: "When is a while loop's condition checked?"
  options:
    - "Only once, at the start"
    - "Before every iteration"
    - "After the loop ends"
  answer: 1
  explain: "Python checks the condition before each pass through the block."
```

## Key ideas

- `while condition:` repeats its block as long as the condition is true.
- Something inside the loop must change, or the loop never ends.
- Counters and accumulators build results across iterations.
- A `while` loop can insist on valid input.
