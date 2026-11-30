---
title: if and else
status: published
description: Make programs choose between two paths with if and else, and understand how indentation groups lines into blocks.
objectives:
  - "Write if and if/else statements"
  - "Use indentation to group lines into a block"
  - "Trace which lines run for a given input"
---
Until now, every line of every program ran, top to bottom. With `if`, a program can decide to run some lines only when a condition is `True`.

## if

```python run
temperature = 31
if temperature > 30:
    print("Heat warning: drink water.")
    print("Avoid the sun at midday.")
print("Have a good day.")
```

Three details matter:

1. the line starting with `if` ends with a **colon**;
2. the lines that belong to the `if` are **indented**, by 4 spaces;
3. the first line that is *not* indented is outside the `if`, and runs whatever happens.

Change the temperature to 20 and run it again. The two warnings are skipped, but the last line still runs.

## else

`else` gives the program a second path, taken when the condition is `False`. Exactly one of the two blocks runs, never both, never neither.

```python run input
number = int(input("Number: "))
if number % 2 == 0:
    print(f"{number} is even.")
else:
    print(f"{number} is odd.")
--- input ---
7
```

`number % 2` is the remainder after dividing by 2, so it is 0 for every even number. This is a pattern you will use again and again.

## Blocks and indentation

The indented lines form a **block**. Many languages mark blocks with braces `{ }`; Python uses indentation, so the indentation *is* the meaning. These two programs differ only in one indent, and behave differently:

```python run
balance = 5
if balance < 10:
    print("Low balance.")
    print("Please top up.")
print("---")
if balance > 10:
    print("Balance is fine.")
print("Please top up.")   # not indented: always runs
```

The editor indents for you after a colon (press **Enter**), and **Tab** adds four spaces. Mixing different indents inside one block gives an `IndentationError`:

```python run error
if True:
    print("four spaces")
  print("two spaces")
```

## Blocks inside blocks

A block can contain another `if`. Each level is indented four more spaces:

```python run
has_ticket = True
bag_weight = 26
if has_ticket:
    print("Welcome aboard.")
    if bag_weight > 23:
        print("Your bag is over 23 kg: please pay the surcharge.")
else:
    print("Please buy a ticket first.")
```

```exercise
title: Free delivery
prompt: |
  An online shop gives free delivery on orders of **50 euros or more**; below that, delivery costs 4.90. Read the order total, then print either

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
hints:
  - "`if total >= 50:` then an indented print, then `else:` and another indented print."
```

```exercise
title: Lock the door
prompt: |
  A smart lock opens only for the right code. Read a code with `input("Code: ")`. If it equals `"4721"`, print `Door unlocked.`; otherwise print `Wrong code.`

  Then, **after** the if/else and not indented, always print `Goodbye.`
stdin: ["4721"]
starter: |
  code = input("Code: ")
solution: |
  code = input("Code: ")
  if code == "4721":
      print("Door unlocked.")
  else:
      print("Wrong code.")
  print("Goodbye.")
tests: |
  check(output_lines[-2:] == ["Door unlocked.", "Goodbye."], "With the code 4721 the output should end with: Door unlocked. / Goodbye.")
  wrong = [l.rstrip() for l in run_again(["1234"]).strip().splitlines()]
  check(wrong[-2:] == ["Wrong code.", "Goodbye."], "With a wrong code the output should end with: Wrong code. / Goodbye.")
hints:
  - "input() returns text, so compare with the string \"4721\", in quotes."
  - "The last print has no indentation, so it runs on both paths."
```

```quiz
- q: "What does this print when `x = 3`?\n\n```python\nif x > 5:\n    print(\"big\")\nprint(\"done\")\n```"
  options:
    - "`big` and `done`"
    - "Only `done`"
    - "Nothing"
  answer: 1
  explain: "The condition is False, so the indented line is skipped. The unindented line always runs."
- q: "In an if/else, how many of the two blocks run?"
  options:
    - "Exactly one"
    - "Possibly both"
    - "Possibly neither"
  answer: 0
  explain: "If the condition is True the if block runs; otherwise the else block does. Always exactly one."
- q: "What tells Python which lines belong to an if?"
  options:
    - "Curly braces"
    - "Indentation"
    - "Blank lines"
  answer: 1
  explain: "In Python the indentation itself defines the block."
```

## Key ideas

- `if condition:` runs the indented block only when the condition is `True`.
- `else:` runs when it is `False`: exactly one of the two blocks runs.
- Indentation (4 spaces) defines blocks; blocks can contain blocks.
- `n % 2 == 0` tests whether a number is even.
