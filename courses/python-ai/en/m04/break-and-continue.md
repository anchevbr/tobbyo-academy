---
title: break, continue and loop else
status: published
description: Leave a loop early with break, skip a round with continue, run code only when a search finds nothing with a loop's else, and test whether a number is prime.
objectives:
  - "Stop a loop as soon as its job is done with break"
  - "Skip the rest of one round with continue"
  - "Write a while True loop that ends with break"
  - "Use else on a loop to handle \"not found\""
  - "Check whether a number is prime with a loop"
---
You are looking for your keys. You check the first drawer: no keys. The second drawer: no keys. The third drawer: there they are! Do you keep opening the other drawers? Of course not. **As soon as you find what you are looking for, you stop.**

Now imagine eating a bag of mixed sweets, but you do not like the green ones. You take them out one by one. When you get a green one, you **skip it** and take the next one. You do not stop eating the whole bag because of one green sweet.

Loops often need exactly these two moves:

- **stop the whole loop early**: Python's word for this is **`break`**;
- **skip the rest of this round, and go on with the next one**: Python's word is **`continue`**.

## break: stop the loop now

`break` ends the loop **immediately**, even if there are more rounds to go. Python jumps straight to the first line after the loop.

Here is a search: what is the first number from 50 onwards that is divisible by 7?

```python run
for n in range(50, 100):
    if n % 7 == 0:
        print(f"Found it: {n}")
        break
    print(f"{n} is not divisible by 7")

print("Search finished.")
```

Follow the rounds:

| Round | `n` | `n % 7 == 0`? | What happens |
|---|---|---|---|
| 1 | 50 | `False` (50 % 7 is 1) | prints "50 is not divisible by 7" |
| 2 | 51 | `False` (remainder 2) | prints "51 is not..." |
| ... | ... | ... | ... |
| 7 | 56 | `True` (56 = 7 × 8) | prints "Found it: 56", then **break** |

The range goes all the way to 99, but the loop stops after 7 rounds. The lines after `break` in the same round are skipped too: "56 is not divisible by 7" is never printed. Python continues with `Search finished.`

After a `break`, the loop variable keeps the value it had at that moment:

```python run
for n in range(10):
    if n * n > 20:
        break
print(n)
```

0 × 0, 1 × 1... 4 × 4 = 16 is not more than 20. 5 × 5 = 25 is! So the loop breaks with `n` equal to 5, and 5 is printed.

## while True: loop until break

In the lesson on loops that keep asking, every input loop had the same shape: ask before the loop, check in the condition, ask again at the end of the block. With `break`, there is another way to write it:

```python run input
total = 0

while True:
    text = input("Price (or done): ")
    if text == "done":
        break
    total += float(text)

print(f"Total: €{total:.2f}")
--- input ---
2.50
4.20
done
```

`while True:` means "loop forever", because the condition `True` can never become `False`. The only way out is the `break` inside. Read it as: "**keep going**: ask for a price; **if** it is done, **stop**; otherwise add it."

Many programmers like this shape because the question appears only **once**. Both shapes are correct; use the one you find easier to read. Just make sure that a `while True` loop always has a `break` that will really be reached. Otherwise you have built an infinite loop.

## continue: skip to the next round

`continue` ends **the current round** early and jumps back to the top of the loop, to start the next round. The loop itself goes on.

Print the numbers from 1 to 10, but skip the multiples of 3:

```python run
for n in range(1, 11):
    if n % 3 == 0:
        continue
    print(n, end=" ")
print()
```

When `n` is 3, 6 or 9, `continue` jumps back to the top, so the `print` below it is skipped for that round. The loop goes on with the next number.

Here are `break` and `continue` side by side, so you can see the difference:

```python run
for ch in "abcd":
    if ch == "b":
        continue
    if ch == "d":
        break
    print(ch, end="")
print()
```

`a` is printed. `b` is skipped by `continue`. `c` is printed. At `d`, `break` stops the whole loop, so `d` is never printed. The result is `ac`.

`continue` is very useful for **ignoring bad input** in a loop. Instead of nesting all the real work inside an `if`, you deal with the bad case first and skip it:

```python run input
total = 0

while True:
    text = input("Price (or done): ")
    if text == "done":
        break
    if not text.replace(".", "", 1).isdigit():
        print(f"Skipped: {text}")
        continue
    total += float(text)

print(f"Total: €{total:.2f}")
--- input ---
3.20
abc
1.80
done
```

What is `text.replace(".", "", 1).isdigit()`? `.isdigit()` alone says `False` for `"3.20"`, because of the point. So we first remove **one** point (the `1` means "replace only the first one"), turning `"3.20"` into `"320"`, which is all digits. A real price passes, and `abc` or `1.2.3` do not.

## Loop else: when nothing was found

Here is a new idea: a loop can have an **`else`**. The loop's `else` block runs only if the loop finished **normally**, by going through all its rounds, and **not** because of a `break`.

That sounds strange at first, but it is exactly what you need when searching. Back to the keys: "Look in each drawer. If you find the keys, stop. **If you looked in every drawer and found nothing**, tell someone the keys are lost."

```python run
for n in [3, 5, 7]:
    if n % 2 == 0:
        print(f"Found an even number: {n}")
        break
else:
    print("No even number in the list.")
```

The values in square brackets are a **list**, as you saw with `.split()`. A `for` loop goes through them one by one. None of 3, 5 and 7 is even, so the loop never breaks, and the `else` block runs. Change the 5 to 6 and run it again: now the loop breaks at 6, and the `else` is skipped.

Look at where the `else` is: it lines up with **`for`**, not with the `if`. That is how Python knows it belongs to the loop. A good way to read the loop's `else` is "**no break**": "else, if there was no break, do this."

## Is it a prime number?

A **prime number** is a whole number greater than 1 that can only be divided exactly by 1 and by itself. The first primes are 2, 3, 5, 7, 11, 13... Primes are the building blocks of all whole numbers, and they keep your messages safe on the internet: secret codes are built from very large primes. Let us check for them three ways.

**In words.** Try to divide the number by every whole number between 2 and one less than the number. If any of them divides it exactly, it is not prime. If none of them does, it is prime.

**In numbers.**

- 7: 7 ÷ 2 leaves 1, 7 ÷ 3 leaves 1, 7 ÷ 4 leaves 3, 7 ÷ 5 leaves 2, 7 ÷ 6 leaves 1. Nothing divides it: **7 is prime**.
- 9: 9 ÷ 2 leaves 1, 9 ÷ 3 leaves **0**. We can stop right there: **9 is not prime**, because 9 = 3 × 3.

**In Python.** "Divides exactly" means the remainder is 0. "We can stop right there" is a `break`. And "if none of them does" is the loop's `else`:

```python run
n = 91

for d in range(2, n):
    if n % d == 0:
        print(f"{n} is not prime: it divides by {d}.")
        break
else:
    print(f"{n} is prime.")
```

91 looks like it might be prime, but 91 = 7 × 13. Try 97, 2, 15 and 101. For 2, `range(2, 2)` is empty, so the loop has no rounds at all, never breaks, and the `else` says 2 is prime. That is correct!

## Common mistakes

**`break` or `continue` outside a loop.** They only make sense inside a loop. Anywhere else, Python stops with a `SyntaxError`.

**`continue` before the step in a `while` loop.** In a `while` loop, if `continue` jumps back to the top before the counter is increased, the counter never changes and the loop never ends. In a `for` loop this cannot happen, because `for` gets the next value itself.

**The loop's `else` at the wrong level.** If the `else` lines up with the `if` inside the loop, it is an ordinary `if`/`else` and runs in every round where the `if` is false. For "not found", line it up with the `for`.

**A `while True` without a reachable `break`.** Check that the `break` will really happen, for every possible input.

**Using `break` when a condition would be clearer.** If the loop simply stops at a limit, `while count < 10:` is easier to read than `while True:` with a `break` at the end.

## Your turn

```exercise
title: First multiple of 7
prompt: |
  Ask for a starting number with `input("Start: ")`. Use a `for` loop and `break` to find the first number, from the starting number upwards, that is divisible by 7. Print, for example:

  `The first multiple of 7 from 50 is 56.`

  (You will always find one within 7 numbers, so `range(start, start + 7)` is long enough.)
stdin: ["50"]
starter: |
  start = int(input("Start: "))
solution: |
  start = int(input("Start: "))
  for n in range(start, start + 7):
      if n % 7 == 0:
          print(f"The first multiple of 7 from {start} is {n}.")
          break
tests: |
  def last(s):
      return run_again([str(s)]).strip().splitlines()[-1].strip()
  for s in [50, 56, 1, 100, 13]:
      n = s
      while n % 7:
          n += 1
      want = "The first multiple of 7 from {} is {}.".format(s, n)
      check(last(s) == want, "For {} the program should print: {}\nIt printed: {}".format(s, want, last(s)))
  check("break" in source, "Use break to stop as soon as you find it.")
hints:
  - "for n in range(start, start + 7): then test n % 7 == 0."
  - "When you find it, print the message and break."
```

```exercise
title: Is it prime?
prompt: |
  Ask for a whole number of 2 or more with `input("Number: ")`. Use a loop with `break` and a loop `else` to print either

  `91 is not prime: it divides by 7.` (with the **smallest** divisor)

  or

  `97 is prime.`
stdin: ["91"]
starter: |
  n = int(input("Number: "))
solution: |
  n = int(input("Number: "))
  for d in range(2, n):
      if n % d == 0:
          print(f"{n} is not prime: it divides by {d}.")
          break
  else:
      print(f"{n} is prime.")
tests: |
  def last(k):
      return run_again([str(k)]).strip().splitlines()[-1].strip()
  def want(k):
      for d in range(2, k):
          if k % d == 0:
              return "{} is not prime: it divides by {}.".format(k, d)
      return "{} is prime.".format(k)
  for k in [91, 97, 2, 3, 9, 15, 49, 101, 1000]:
      check(last(k) == want(k), "For {} the program should print: {}\nIt printed: {}".format(k, want(k), last(k)))
  check("break" in source, "Use break to stop at the first divisor.")
hints:
  - "Try every d in range(2, n). If n % d == 0, you found a divisor: print and break."
  - "The else lines up with the for. It runs only when the loop finished without a break."
```

````exercise
title: The seven game
prompt: |
  In the seven game, players count from 1 upwards, but they must **skip** every number that is divisible by 7 **or** has the digit 7 in it. Ask for the last number with `input("Up to: ")`, then print the numbers that are said, on one line with a space after each. Use `continue` to skip. For 20:

  ```text
  Up to: 20
  1 2 3 4 5 6 8 9 10 11 12 13 15 16 18 19 20
  ```

  Tip: `"7" in str(n)` tells you whether the number has a 7 in it.
stdin: ["20"]
starter: |
  last = int(input("Up to: "))
solution: |
  last = int(input("Up to: "))
  for n in range(1, last + 1):
      if n % 7 == 0 or "7" in str(n):
          continue
      print(n, end=" ")
  print()
tests: |
  def said(k):
      return run_again([str(k)]).strip().splitlines()[-1].split()
  def want(k):
      return [str(n) for n in range(1, k + 1) if n % 7 and "7" not in str(n)]
  for k in [20, 7, 30, 80]:
      check(said(k) == want(k), "Up to {}, the numbers said should be:\n{}\nYour program printed:\n{}".format(k, " ".join(want(k)), " ".join(said(k))))
  check("continue" in source, "Use continue to skip a number.")
hints:
  - "Loop over range(1, last + 1)."
  - "Skip with continue when n % 7 == 0 or \"7\" in str(n)."
  - "Otherwise print(n, end=\" \"). An empty print() after the loop ends the line."
````

```exercise
title: Shopping total with skips
prompt: |
  Ask for prices with `input("Price: ")` in a `while True` loop until the user types `done`. Skip (with `continue`) any entry that is not a number, printing `Skipped: <entry>`. To test whether an entry is a number, use `entry.replace(".", "", 1).isdigit()`. Finally print the count of items and the total with two decimals, like this:

  `3 items, total €9.50`
stdin: ["3.20", "abc", "1.80", "4.50", "done"]
starter: |
  total = 0
  items = 0
solution: |
  total = 0
  items = 0
  while True:
      entry = input("Price: ")
      if entry == "done":
          break
      if not entry.replace(".", "", 1).isdigit():
          print(f"Skipped: {entry}")
          continue
      total += float(entry)
      items += 1
  print(f"{items} items, total €{total:.2f}")
tests: |
  out = output_lines
  check("Skipped: abc" in out, "The entry abc should be skipped with the message: Skipped: abc")
  check(out[-1] == "3 items, total €9.50", "The last line should be: 3 items, total €9.50")
  again = [l.rstrip() for l in run_again(["10", "x", "y", "2.5", "done"]).strip().splitlines()]
  check(again[-1] == "2 items, total €12.50", "For 10, x, y, 2.5 the last line should be: 2 items, total €12.50")
  check(run_again(["done"]).strip().splitlines()[-1].strip() == "0 items, total €0.00", "If the first entry is done: 0 items, total €0.00")
  check("continue" in source and "break" in source, "Use break to finish and continue to skip.")
hints:
  - "Inside while True: ask, then check for done first and break."
  - "Then, if the entry is not a number, print the message and continue."
  - "Only then add the price and count the item."
```

```quiz
- q: "What does `break` do?"
  options:
    - "Skips the rest of this round and starts the next one"
    - "Ends the whole loop immediately"
    - "Stops the whole program"
  answer: 1
  explain: "break leaves the loop at once. The program continues with the first line after the loop."
- q: "What does this print? `for c in \"abcd\":` then `if c == \"b\": continue`, `if c == \"d\": break`, `print(c, end=\"\")`"
  options:
    - "`a`"
    - "`ac`"
    - "`acd`"
    - "`abc`"
  answer: 1
  explain: "a is printed, b is skipped by continue, c is printed, and at d the loop breaks."
- q: "What does this print? `for n in range(10):` with `if n * n > 20: break`, then `print(n)` after the loop."
  options:
    - "`4`"
    - "`5`"
    - "`9`"
    - "`20`"
  answer: 1
  explain: "4 × 4 = 16 is not more than 20, but 5 × 5 = 25 is. The loop breaks with n equal to 5."
- q: "A loop goes through `[3, 5, 7]` and breaks if it finds an even number. Its `else` prints `none`. What is printed?"
  options:
    - "`found 3`"
    - "`none`"
    - "Nothing"
  answer: 1
  explain: "No number is even, so the loop finishes without a break, and the loop's else runs."
- q: "Why can `continue` cause an infinite loop in a `while` loop?"
  options:
    - "continue restarts the program"
    - "If it jumps back before the counter is increased, the counter never changes"
    - "continue is not allowed in while loops"
  answer: 1
  explain: "In a while loop, you change the loop variable yourself. Skipping that line means the condition never changes."
- q: "Is 51 a prime number?"
  options:
    - "Yes"
    - "No, 51 = 3 × 17"
  answer: 1
  explain: "51 ÷ 3 = 17 with remainder 0. A prime can only be divided exactly by 1 and itself."
```

## Key ideas

- **`break`** ends the whole loop immediately. Use it for "stop as soon as...".
- **`continue`** ends the current round and starts the next one. Use it for "skip this one".
- `while True:` loops until a `break`. Make sure the `break` is always reached.
- A loop's **`else`** runs only if the loop ended without a `break`. Read it as "no break": it is perfect for "not found".
- A **prime number** has no divisors except 1 and itself. A loop with `break` and `else` can check it.

## New words

- **break**: a keyword that ends a loop immediately.
- **continue**: a keyword that skips the rest of the current round and starts the next one.
- **Loop else**: an `else` block after a loop, which runs only when the loop ended without `break`.
- **Prime number**: a whole number greater than 1 that can only be divided exactly by 1 and itself.
- **Divisor**: a number that divides another exactly, with remainder 0; 7 is a divisor of 91.
