---
title: Repeating with while
status: published
description: Repeat a block of code as long as a condition is true, follow a loop round by round with a trace table, and avoid loops that never stop.
objectives:
  - "Explain what a loop is and why programs need loops"
  - "Write a while loop with a start value, a condition and a step"
  - "Follow a loop round by round with a trace table"
  - "Recognise an infinite loop and fix it"
  - "Use a loop to repeat a calculation until a goal is reached"
---
Imagine you are filling a bath. You do not decide in advance: "I will let exactly 237 litres of water run." Instead, you follow a much simpler rule: **while the bath is not full, keep the tap running.** You check again and again, and as soon as the bath is full, you stop.

Or think about doing the washing-up: **while there are still dirty plates, wash one more plate.** It does not matter whether there are 3 plates or 30. The same rule works for both.

Doing something again and again is called **repetition**, and it is the thing computers are best at. A computer can do the same job a million times, without getting tired or bored, and without making a careless mistake on the 999th time. In this module, you will learn to make your programs repeat.

## Why we need loops

Suppose you want to print the numbers from 1 to 5. You could write:

```python run
print(1)
print(2)
print(3)
print(4)
print(5)
```

That works for 5 numbers. But what about 1 to 1,000? Nobody wants to type a thousand lines. And what if the program does not know in advance how many times to repeat, like the bath? We need a way to say "do this again and again". That is called a **loop**.

## Your first while loop

Python's simplest loop is the **`while` loop**. It works exactly like the bath rule: while a condition is true, repeat a block of code.

```python run
number = 1

while number <= 5:
    print(number)
    number = number + 1

print("Done!")
```

Five lines of code print the five numbers. And if you change `5` to `1000`, the same five lines print a thousand numbers. Try it!

A `while` loop looks a lot like an `if` statement: the keyword, a condition, a colon, and an indented block. The difference is what happens **after** the block:

- With `if`, Python runs the block **once** and moves on.
- With `while`, Python runs the block and then **goes back up** to check the condition again. If it is still true, the block runs again. And again. Only when the condition is `False` does Python move on to the line after the loop.

Each time the block runs is called an **iteration**, or simply a **round**. This loop does 5 rounds.

## Following the loop with a trace table

To understand a loop, follow it round by round, the way Python does. A **trace table** keeps track of the values:

| Round | `number` at the start | `number <= 5`? | Prints | `number` at the end |
|---|---|---|---|---|
| 1 | 1 | `True` | 1 | 2 |
| 2 | 2 | `True` | 2 | 3 |
| 3 | 3 | `True` | 3 | 4 |
| 4 | 4 | `True` | 4 | 5 |
| 5 | 5 | `True` | 5 | 6 |
| | 6 | `False` | | |

After round 5, `number` is 6. Python goes back up and asks: is `6 <= 5`? No! So the loop ends, and Python continues with `print("Done!")`.

Notice that the condition is checked **6 times**, but the block runs only **5 times**. The last check is the one that stops the loop.

## The three parts of a counting loop

Almost every loop that counts has three parts. Look for them in the example:

1. **The start**: `number = 1`, before the loop. The variable needs a value before the first check.
2. **The condition**: `while number <= 5:`. It decides whether to do another round.
3. **The step**: `number = number + 1`, inside the loop. It changes the variable a little every round, so that one day the condition becomes `False`.

A variable that changes every round and controls the loop is called the **loop variable** or **counter**.

Programmers write the step so often that Python has the shortcut you met in Module 2: `number += 1` means the same as `number = number + 1`.

## Counting down

The step does not have to add 1. Here is a rocket launch, counting down:

```python run
seconds = 5

while seconds > 0:
    print(seconds)
    seconds -= 1

print("Lift off!")
```

Start at 5, stop when we reach 0, subtract 1 each round. Try to fill in a trace table for this loop on paper before you run it: how many rounds will there be, and what is `seconds` at the end?

(Answer: 5 rounds. At the end, `seconds` is 0, which is why `seconds > 0` becomes `False`.)

You can also count in bigger steps. This prints the even numbers up to 20:

```python run
n = 2

while n <= 20:
    print(n, end=" ")
    n += 2

print()
```

Remember `end=" "` from Module 3: it puts a space after each number instead of starting a new line. The empty `print()` at the end finishes the line.

## Loops that never end

What happens if you forget the step?

```text
number = 1
while number <= 5:
    print(number)
```

`number` stays 1 forever. The condition `1 <= 5` is always `True`, so the loop never stops. It prints 1, 1, 1, 1... until someone stops the program. This is called an **infinite loop**.

Every programmer writes an infinite loop sooner or later, so do not worry when it happens to you. On this site, a program that runs for more than 10 seconds is stopped, and you see a message saying so. On your own computer, you would press **Ctrl + C** to stop it.

When a loop does not stop, ask yourself two questions:

1. **What changes in each round?** If nothing changes, the condition can never change either.
2. **Does that change bring the loop closer to its end?** Here is a sneaky example: `n = 1`, `while n != 10:`, `n += 2`. `n` goes 1, 3, 5, 7, 9, 11, 13... It jumps right over 10 and never stops! Using `n < 10` instead of `n != 10` would be safe.

## Repeating until a goal is reached

The real power of `while` is that **you do not need to know in advance how many rounds there will be**. The loop simply keeps going until the goal is reached, like the bath.

Ava wants to buy a bike for €180. She already has €20 and saves €15 every week. How many weeks until she can buy it?

```python run
price = 180
saved = 20
weeks = 0

while saved < price:
    saved += 15
    weeks += 1

print(f"After {weeks} weeks, Ava has €{saved}.")
```

Let us check it by hand, using maths. She needs €180 − €20 = €160 more. €160 ÷ €15 = 10.67 weeks. She cannot save for a part of a week, so she needs **11** weeks, and then she has €20 + 11 × €15 = €185. The program agrees.

Notice the two variables that change: `saved` grows by 15, and `weeks` counts the rounds. The condition only looks at `saved`, but `weeks` tells us how many rounds it took.

### Doubling

Some things grow faster and faster. A video is shared by 1 person on the first day. Every day, everyone who has shared it gets one more person to share it, so the number **doubles**: 1, 2, 4, 8, 16... How many days until more than 1,000 people have shared it?

```python run
people = 1
day = 1

while people <= 1000:
    people *= 2
    day += 1

print(f"Day {day}: {people} people have shared the video.")
```

`people *= 2` means `people = people * 2`. On day 11, 1,024 people have shared it. Doubling grows surprisingly fast: in 10 more days it would be over a million!

## Common mistakes

**Forgetting the step.** If the loop variable never changes, the loop never ends. Make sure something in the block moves the loop towards its end.

**Putting the step outside the block.** If `number += 1` is not indented, it is not part of the loop. The loop repeats only the indented lines, so `number` never changes inside it.

**A condition that is false from the start.** If `number` starts at 10 and the condition is `number <= 5`, the block never runs at all. That is not an error, but it may not be what you wanted.

**`!=` in the condition.** If the loop variable can jump over the stop value, `!=` never becomes `False`. Prefer `<`, `<=`, `>` or `>=`.

**An off-by-one mistake.** `while n < 5` stops before 5; `while n <= 5` includes 5. Make a quick trace table of the last two rounds to check.

## Your turn

```exercise
title: Count to ten
prompt: |
  Use a `while` loop to print the numbers from 1 to 10, one per line. Then, after the loop, print `Ready or not, here I come!`
starter: |
  number = 1
solution: |
  number = 1
  while number <= 10:
      print(number)
      number += 1
  print("Ready or not, here I come!")
tests: |
  want = [str(n) for n in range(1, 11)] + ["Ready or not, here I come!"]
  check(output_lines == want, "The program should print 1 to 10, one per line, then: Ready or not, here I come!\nIt printed:\n" + "\n".join(output_lines))
  check("while" in source, "Use a while loop.")
  check(source.count("print(") <= 3, "Use a loop instead of writing many print lines.")
hints:
  - "The condition: while number <= 10:"
  - "Inside the loop: print the number, then add 1 to it."
  - "The last print is not indented, so it runs once, after the loop."
```

````exercise
title: Countdown
prompt: |
  Ask for a starting number with `input("Start: ")`. Count down from it to 1, printing each number on its own line, then print `Lift off!`

  For 3:

  ```text
  Start: 3
  3
  2
  1
  Lift off!
  ```
stdin: ["3"]
starter: |
  seconds = int(input("Start: "))
solution: |
  seconds = int(input("Start: "))
  while seconds > 0:
      print(seconds)
      seconds -= 1
  print("Lift off!")
tests: |
  def lines(n):
      return [l.strip() for l in run_again([str(n)]).strip().splitlines()][1:]
  for n in [3, 5, 1, 10]:
      want = [str(k) for k in range(n, 0, -1)] + ["Lift off!"]
      check(lines(n) == want, "Starting from {}, the program should print:\n{}\nIt printed:\n{}".format(n, "\n".join(want), "\n".join(lines(n))))
  check(lines(0) == ["Lift off!"], "Starting from 0, there is nothing to count: the program should print only Lift off!")
hints:
  - "Keep going while seconds > 0."
  - "Inside the loop, print seconds, then subtract 1: seconds -= 1."
````

```exercise
title: Saving for a bike
prompt: |
  A bike costs €180. Ava has €20 and saves €15 every week. Use a `while` loop to find how many weeks it takes until she has **at least** €180. Store the number of weeks in `weeks` and the money she has then in `saved`, and print:

  `After 11 weeks, Ava has €185.`

  The checks also try other prices, so use the variables, not the answer.
starter: |
  price = 180
  saved = 20
  weekly = 15
  weeks = 0
solution: |
  price = 180
  saved = 20
  weekly = 15
  weeks = 0
  while saved < price:
      saved += weekly
      weeks += 1
  print(f"After {weeks} weeks, Ava has €{saved}.")
tests: |
  import io, contextlib
  check(output_lines == ["After 11 weeks, Ava has €185."], "The program should print: After 11 weeks, Ava has €185.")
  def run_with(p):
      buf = io.StringIO()
      ns = {}
      with contextlib.redirect_stdout(buf):
          exec(source.replace("price = 180", "price = {}".format(p)), ns)
      return ns.get("weeks"), ns.get("saved")
  for p, w, s in [(20, 0, 20), (35, 1, 35), (36, 2, 50), (500, 32, 500)]:
      check(run_with(p) == (w, s), "For a price of €{}, weeks should be {} and saved should be {}. Your program gives weeks = {}, saved = {}.".format(p, w, s, *run_with(p)))
hints:
  - "Keep saving while saved < price."
  - "Each round: saved += weekly and weeks += 1."
  - "Print after the loop, with an f-string."
```

````exercise
title: Fix the endless loop
prompt: |
  This program should print the odd numbers from 1 to 9 on one line, then `Done`:

  ```text
  1 3 5 7 9
  Done
  ```

  Instead, it never stops. Find out why, and fix it **by changing only the condition**.
starter: |
  n = 1
  while n != 10:
      print(n, end=" ")
      n += 2
  print()
  print("Done")
solution: |
  n = 1
  while n < 10:
      print(n, end=" ")
      n += 2
  print()
  print("Done")
tests: |
  check(output_lines == ["1 3 5 7 9", "Done"], "The program should print 1 3 5 7 9 on one line, then Done.")
  check("n += 2" in source, "Keep the step n += 2: change only the condition.")
hints:
  - "Write down the values of n: 1, 3, 5, 7, 9, 11... Is n ever equal to 10?"
  - "Use a condition that becomes False as soon as n goes past 10: while n < 10:"
````

```quiz
- q: "What is the difference between `if` and `while`?"
  options:
    - "while runs its block at most once"
    - "After its block, while goes back and checks the condition again"
    - "while does not need a condition"
  answer: 1
  explain: "if runs its block once at most. while keeps repeating its block for as long as the condition is True."
- q: "How many times does this loop print? `n = 0`, then `while n < 3:` with the block `print(n)` and `n += 1`"
  options:
    - "2"
    - "3"
    - "4"
  answer: 1
  explain: "It prints 0, 1 and 2. When n becomes 3, the condition 3 < 3 is False and the loop stops."
- q: "What does this print? `n = 1`, then `while n < 50:` with the block `n *= 3`, then `print(n)` after the loop."
  options:
    - "`27`"
    - "`49`"
    - "`81`"
    - "`50`"
  answer: 2
  explain: "n goes 1, 3, 9, 27, 81. At 27 the condition is still True, so it multiplies once more. 81 < 50 is False, so the loop stops and prints 81."
- q: "What is the usual cause of an infinite loop?"
  options:
    - "The block is too long"
    - "Nothing in the block changes the condition, or the change never makes it False"
    - "Using print inside the loop"
  answer: 1
  explain: "A loop stops only when its condition becomes False. Something in each round must move it towards that."
- q: "What is one round of a loop called?"
  options:
    - "An iteration"
    - "A condition"
    - "A block"
  answer: 0
  explain: "Each time the block runs is one iteration."
```

## Key ideas

- A **loop** repeats a block of code. A **`while` loop** repeats it as long as its condition is `True`.
- After each round, Python goes back up and checks the condition again. When it is `False`, the program continues after the loop.
- A counting loop has three parts: the **start** (before the loop), the **condition**, and the **step** (inside the loop).
- A **trace table** follows the values round by round. Use it whenever a loop surprises you.
- If nothing moves the loop towards its end, it becomes an **infinite loop**.
- A `while` loop is perfect when you do not know in advance how many rounds you need: "repeat until the goal is reached".

## New words

- **Repetition**: doing the same thing again and again.
- **Loop**: code that repeats a block.
- **while loop**: a loop that repeats its block as long as a condition is `True`.
- **Iteration (round)**: one run of the loop's block.
- **Loop variable (counter)**: a variable that changes every round and controls when the loop stops.
- **Trace table**: a table that shows the values of the variables round by round.
- **Infinite loop**: a loop whose condition never becomes `False`, so it never stops by itself.
