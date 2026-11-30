---
title: "Two paths: if and else"
status: published
description: Use else to choose between two paths, set a variable on both paths, and write short one-line choices with a conditional expression.
objectives:
  - "Write an if statement with an else block, and know that exactly one of the two blocks runs"
  - "Check whether a number is even or odd with the remainder operator"
  - "Give a variable a value on both paths and use it after the if/else"
  - "Write a simple one-line choice with a conditional expression"
---
On Saturday, Leo's family makes a plan: **if it is sunny, we go to the beach; otherwise, we go to the cinema**.

This plan is different from the umbrella rule of the last lesson. There, the umbrella step either happened or was skipped. Here there are **two** possible paths, and the family always takes **exactly one** of them. They never go to both places, and they never stay home doing nothing.

Think of a path in a forest that splits in two. You must choose left or right; you cannot walk both ways at once. In Python, the word for "otherwise" is **`else`**.

## if and else

Here is a program that tells a person whether they can vote. In many countries, you must be at least 18:

```python run
age = 15

if age >= 18:
    print("You can vote.")
else:
    print("You cannot vote yet.")

print("Thank you for checking.")
```

Run it, then change `15` to `18` and run it again.

Step by step, with `age = 15`:

1. Python asks: is `15 >= 18`? No, the answer is `False`.
2. Because it is `False`, Python **skips** the `if` block and runs the `else` block instead: `You cannot vote yet.`
3. Then it carries on with the line after the whole if/else: `Thank you for checking.`

With `age = 18`:

1. Is `18 >= 18`? Yes, `True`.
2. Python runs the `if` block: `You can vote.` And it **skips** the `else` block.
3. Then `Thank you for checking.`

| Line | `age = 15` | `age = 18` |
|---|---|---|
| `if age >= 18:` | `False` | `True` |
| `print("You can vote.")` | skipped | runs |
| `print("You cannot vote yet.")` | runs | skipped |
| `print("Thank you for checking.")` | runs | runs |

The most important rule: **with if and else, exactly one of the two blocks runs. Never both, never neither.**

As a text flowchart:

```text
              age = 15
                 |
           is age >= 18 ?
           /            \
         yes             no
          |               |
  "You can vote."   "You cannot vote yet."
          \              /
     "Thank you for checking."
```

## How to write else

Look carefully at the shape:

```text
if age >= 18:
    print("You can vote.")
else:
    print("You cannot vote yet.")
```

- `else` lines up exactly under `if`: same indentation, not pushed in.
- `else` has **no condition**. It does not need one: it simply means "in every other case".
- `else` ends with a colon, just like `if`.
- The `else` block is indented, just like the `if` block.

An `else` can never appear on its own. It always belongs to the `if` just above it.

## Even or odd?

A number is **even** if you can share that many sweets between 2 friends with nothing left over. Otherwise it is **odd**. Let us look at it three ways.

**In words.** Share 14 sweets between 2 friends: each gets 7, and none are left. 14 is even. Share 15 sweets: each gets 7, and 1 is left over. 15 is odd.

**In numbers.** 14 = 2 × 7 + **0**. 15 = 2 × 7 + **1**. The leftover, the **remainder**, is 0 for even numbers and 1 for odd numbers.

**In Python.** The remainder operator `%` from Module 1 gives the leftover: `14 % 2` is `0`, and `15 % 2` is `1`.

```python run
number = 15

if number % 2 == 0:
    print(f"{number} is even.")
else:
    print(f"{number} is odd.")
```

There is no third possibility, so if/else is the perfect fit: when the number is not even, it must be odd.

## Choosing a value

Often you do not want to print something straight away, but **choose a value** and use it later. Set the same variable on both paths:

```python run
hour = 9

if hour < 12:
    greeting = "Good morning"
else:
    greeting = "Good afternoon"

print(f"{greeting}, Mia!")
```

Whichever path Python takes, `greeting` gets a value. So the last line can always use it. Try `hour = 15`.

This is safe only because **both** paths set `greeting`. If only the `if` path set it, then on the other path the variable would not exist, and the last line would fail with a `NameError`. Here is that mistake:

```python run error
hour = 15

if hour < 12:
    greeting = "Good morning"

print(f"{greeting}, Mia!")
```

At 15 o'clock the `if` block is skipped, so `greeting` is never created: `NameError: name 'greeting' is not defined`. The fix is an `else` that gives it a value too.

## A short way: the conditional expression

When you just choose between two values, Python has a shorter way to write it, on one line:

```python run
hour = 9
greeting = "Good morning" if hour < 12 else "Good afternoon"
print(greeting)
```

Read it like an English sentence: "greeting is `"Good morning"` **if** the hour is less than 12, **else** `"Good afternoon"`." This is called a **conditional expression**. It does exactly the same job as the four-line if/else above.

The order is: the value for `True`, then `if` and the condition, then `else` and the value for `False`.

It is perfect for small choices, like the end of a word. One ticket, but two tickets:

```python run
count = 1
word = "ticket" if count == 1 else "tickets"
print(f"You bought {count} {word}.")
```

Try `count = 3`. Without this, programs say silly things like "You bought 1 tickets".

Use the one-line form only for simple choices between two values. When each path does several things, use a normal if/else: it is easier to read.

## Two ifs are not the same as if and else

Beginners sometimes write two separate `if` statements where an if/else belongs:

```python run
score = 50

if score >= 50:
    print("Pass")
if score < 50:
    print("Fail")
```

This works, but it asks two questions, and you must make sure they fit together perfectly. If you made one small mistake, such as `score > 50` in the first line, a score of exactly 50 would print **nothing at all**. With if/else, that can never happen: there is one question, and every score takes exactly one path.

```python run
score = 50

if score >= 50:
    print("Pass")
else:
    print("Fail")
```

## Common mistakes

**Giving else a condition.** `else score < 50:` is not allowed: Python stops with a `SyntaxError`. `else` covers "everything else" on its own. (In the next lesson, you will meet `elif`, which **does** take a condition.)

**Wrong indentation of else.** `else` must line up exactly with its `if`. If it is pushed in, or the `if` block has a line that is not indented, Python cannot match them and stops with a `SyntaxError`.

**Forgetting the colon after else.** It is `else:`, with a colon.

**Setting a variable on only one path.** If you use a variable after the if/else, make sure **both** blocks give it a value.

**Comparing a code as a number.** A door code like `0427` should stay a string. As a number, `int("0427")` is just 427, and the 0 in front is lost.

## Your turn

````exercise
title: Even or odd
prompt: |
  Ask for a whole number with `input("Number: ")`. Print whether it is even or odd, exactly like this:

  ```text
  Number: 14
  14 is even.
  ```

  or, for 15, `15 is odd.`
stdin: ["14"]
starter: |
  number = int(input("Number: "))
solution: |
  number = int(input("Number: "))
  if number % 2 == 0:
      print(f"{number} is even.")
  else:
      print(f"{number} is odd.")
tests: |
  def last(n):
      return run_again([str(n)]).strip().splitlines()[-1].strip()
  for n in [14, 15, 0, 1, 100, 77, -4]:
      want = "{} is {}.".format(n, "even" if n % 2 == 0 else "odd")
      check(last(n) == want, "For {} the program should print: {}\nIt printed: {}".format(n, want, last(n)))
hints:
  - "A number is even when the remainder after dividing by 2 is 0: number % 2 == 0."
  - "Use if for even and else for odd: there is no third possibility."
````

```exercise
title: Free delivery
prompt: |
  An online shop gives free delivery on orders of **€50 or more**. Below that, delivery costs €4.90. Ask for the order total with `input("Order total: ")`, then print either

  `Free delivery.`

  or

  `Delivery: €4.90`
stdin: ["62.5"]
starter: |
  total = float(input("Order total: "))
solution: |
  total = float(input("Order total: "))
  if total >= 50:
      print("Free delivery.")
  else:
      print("Delivery: €4.90")
tests: |
  check(output_lines[-1] == "Free delivery.", "For an order of 62.50 the program should print: Free delivery.")
  check(run_again(["49.99"]).strip().endswith("Delivery: €4.90"), "For an order of 49.99 it should print: Delivery: €4.90")
  check(run_again(["50"]).strip().endswith("Free delivery."), "An order of exactly 50 also gets free delivery (50 or more).")
  check(run_again(["3"]).strip().endswith("Delivery: €4.90"), "For an order of 3 it should print: Delivery: €4.90")
hints:
  - "\"50 or more\" includes 50: total >= 50."
  - "if total >= 50: then an indented print, then else: and another indented print."
```

```exercise
title: Lock the door
prompt: |
  A smart lock opens only for the right code. Ask for a code with `input("Code: ")`. If it is `0427`, print `Door unlocked.`; otherwise print `Wrong code.`

  Then, **after** the if/else and not indented, always print `Goodbye.`

  Careful: the code starts with a 0. Should you convert it to a number?
stdin: ["0427"]
starter: |
  code = input("Code: ")
solution: |
  code = input("Code: ")
  if code == "0427":
      print("Door unlocked.")
  else:
      print("Wrong code.")
  print("Goodbye.")
tests: |
  def tail(c):
      return [l.strip() for l in run_again([c]).strip().splitlines()][-2:]
  check(output_lines[-2:] == ["Door unlocked.", "Goodbye."], "With the code 0427 the output should end with: Door unlocked. / Goodbye.")
  check(tail("1234") == ["Wrong code.", "Goodbye."], "With a wrong code the output should end with: Wrong code. / Goodbye.")
  check(tail("427") == ["Wrong code.", "Goodbye."], "427 is not the code 0427. Keep the code as a string and compare it with \"0427\".")
hints:
  - "input() gives text. Compare it with the string \"0427\", in quotes."
  - "If you convert with int(), 0427 and 427 both become 427, and the wrong code would open the door."
  - "The last print has no indentation, so it runs on both paths."
```

````exercise
title: One ticket, two tickets
prompt: |
  Ask for a number of tickets with `input("Tickets: ")` as a whole number. Print `You bought 1 ticket.` for one ticket and, for example, `You bought 3 tickets.` for any other number.

  Use a **conditional expression** (a one-line if/else) to choose the word.

  ```text
  Tickets: 3
  You bought 3 tickets.
  ```
stdin: ["3"]
starter: |
  count = int(input("Tickets: "))
solution: |
  count = int(input("Tickets: "))
  word = "ticket" if count == 1 else "tickets"
  print(f"You bought {count} {word}.")
tests: |
  def last(n):
      return run_again([str(n)]).strip().splitlines()[-1].strip()
  for n, want in [(3, "You bought 3 tickets."), (1, "You bought 1 ticket."), (2, "You bought 2 tickets."), (10, "You bought 10 tickets.")]:
      check(last(n) == want, "For {} the program should print: {}\nIt printed: {}".format(n, want, last(n)))
  check(any(" if " in l and " else " in l and not l.strip().startswith("if") for l in source.splitlines()), "Choose the word with a one-line conditional expression: word = ... if ... else ...")
hints:
  - "The order is: value if condition else other value."
  - "word = \"ticket\" if count == 1 else \"tickets\""
````

```quiz
- q: "In an if/else, how many of the two blocks run?"
  options:
    - "Both, one after the other"
    - "Exactly one"
    - "One or none"
  answer: 1
  explain: "If the condition is True, the if block runs; otherwise the else block runs. Never both, never neither."
- q: "What does this print? `age = 17` then `print(\"adult\" if age >= 18 else \"minor\")`"
  options:
    - "`adult`"
    - "`minor`"
    - "`True`"
  answer: 1
  explain: "17 >= 18 is False, so the conditional expression gives the value after else."
- q: "Which line is correct?"
  options:
    - "`else age < 18:`"
    - "`else:`"
    - "`else`"
  answer: 1
  explain: "else has no condition, and it ends with a colon."
- q: "What is `27 % 2`?"
  options:
    - "`13`"
    - "`1`"
    - "`0`"
  answer: 1
  explain: "27 = 2 × 13 + 1. The remainder is 1, so 27 is odd."
- q: "Why does this crash for `hour = 20`? `if hour < 12:` with the block `greeting = \"Hi\"`, then `print(greeting)`"
  options:
    - "Because 20 is not a valid hour"
    - "Because the if block is skipped, so greeting is never created"
    - "Because print cannot show strings"
  answer: 1
  explain: "When the condition is False, the variable is never set, and the last line gives a NameError. An else that sets greeting fixes it."
```

## Key ideas

- **`else`** gives an if statement a second path: it runs when the condition is `False`.
- With if/else, **exactly one** of the two blocks runs.
- `else` has no condition, ends with a colon, and lines up with its `if`.
- A number is even when `number % 2 == 0`, otherwise it is odd.
- If you use a variable after an if/else, give it a value on **both** paths.
- A **conditional expression**, `a if condition else b`, chooses between two values on one line.

## New words

- **else**: the part of an if statement that runs when the condition is `False`.
- **Even / odd**: a whole number is even when it divides by 2 with remainder 0, and odd when the remainder is 1.
- **Conditional expression**: a one-line choice between two values: `value_if_true if condition else value_if_false`.
