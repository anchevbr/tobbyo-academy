---
title: Choosing between many options
status: published
description: Use elif to choose between three or more paths, put the conditions in the right order, and split numbers into bands without gaps.
objectives:
  - "Write a chain of if, elif and else, and know that only the first true condition runs"
  - "Order the conditions correctly for bands like grades, prices and temperatures"
  - "Explain the difference between a chain of elif and separate if statements"
  - "Find and fix gaps and wrong orders in a chain of conditions"
---
A traffic light has three colours, and each one means something different:

- **red**: stop;
- **yellow**: get ready to stop;
- **green**: go.

With `if` and `else` you can only choose between **two** paths. A traffic light needs **three**. And many decisions in life have even more: a grade can be A, B, C or F; a parcel can be small, medium, large or too big; a ticket can be for a baby, a child, an adult or a senior.

For these, Python has **`elif`**, short for "else if". It means: "if the conditions above were not true, then check this one."

## if, elif, else

Here is the traffic light:

```python run
colour = "yellow"

if colour == "red":
    print("Stop.")
elif colour == "yellow":
    print("Get ready to stop.")
elif colour == "green":
    print("Go.")
else:
    print("The light is broken!")
```

Step by step, with `colour = "yellow"`:

1. Python asks the first question: is `colour == "red"`? No. It moves on.
2. It asks the next question: is `colour == "yellow"`? Yes! It runs that block: `Get ready to stop.`
3. Now Python **jumps past the rest of the chain**. It does not even ask about green, and it skips the `else`.

Try `"red"`, `"green"`, and `"blue"`. For `"blue"`, none of the three questions is true, so the `else` block runs.

This is the rule for a chain of `if`, `elif` and `else`:

> Python asks the questions **from top to bottom**. It runs the block of the **first** question that is true, then skips everything else in the chain. If no question is true, it runs the `else` block.

So, just like with if/else, **at most one block runs**. The chain is one single decision with many possible answers.

How to write it:

- The chain starts with exactly one `if`.
- Then as many `elif` lines as you need. Each `elif` has its own condition and a colon.
- At the end, **one** `else`, if you want a "none of the above" path. It is optional.
- `if`, every `elif` and `else` line up under each other.

## Bands of numbers

Many decisions put a number into a **band**: a range with a lowest and highest value. What should you wear today?

| Temperature | Advice |
|---|---|
| below 0 | freezing: hat, gloves and a big coat |
| 0 to 14 | cold: wear a jacket |
| 15 to 24 | mild: a T-shirt is fine |
| 25 and above | hot: shorts and sun cream |

Imagine the temperatures on a number line, cut into four pieces:

```text
   freezing  |     cold     |     mild     |    hot
 ------------0--------------15-------------25------------>
```

Here is the program:

```python run
temperature = 18

if temperature < 0:
    print("Freezing: hat, gloves and a big coat.")
elif temperature < 15:
    print("Cold: wear a jacket.")
elif temperature < 25:
    print("Mild: a T-shirt is fine.")
else:
    print("Hot: shorts and sun cream.")
```

Follow it with 18 degrees:

1. Is 18 below 0? No.
2. Is 18 below 15? No.
3. Is 18 below 25? Yes. Print `Mild...` and stop.

Look at the third question: `temperature < 25`. It does not say `temperature >= 15 and temperature < 25`. Why not? Because when Python reaches this line, it **already knows** that the temperature is not below 15: otherwise it would have stopped at the second question. Each `elif` only has to check the **upper** edge of its band. The chain does the rest.

Try the edges: -1, 0, 14, 15, 24 and 25. Each should land in the right band, using the table above.

## The order matters

Because Python stops at the first true condition, the order of the questions is very important. Here is a program for school grades: A for 90 and above, B for 75 to 89, C for 50 to 74, and F below 50. Can you see the problem?

```python run
score = 93

if score >= 50:
    print("C")
elif score >= 75:
    print("B")
elif score >= 90:
    print("A")
else:
    print("F")
```

It prints `C` for 93! Follow Python: is 93 at least 50? Yes. So it prints `C` and stops. It never gets to ask about 75 or 90. In this order, nobody can ever get an A or a B.

The fix is to ask the questions in the right order. There are two good ways:

- With `>=`, start at the **top**: check the biggest band first, then go down.
- With `<`, start at the **bottom**: check the smallest band first, then go up (like the temperature program).

```python run
score = 93

if score >= 90:
    print("A")
elif score >= 75:
    print("B")
elif score >= 50:
    print("C")
else:
    print("F")
```

Now 93 gets an A. And 80? Is 80 at least 90? No. Is it at least 75? Yes: B. Each band is checked only after the higher bands have been ruled out.

## A menu

`elif` is also perfect for menus, where the user picks an option by typing a number or a word:

```python run input
print("1. Start a new game")
print("2. Load a saved game")
print("3. Quit")
choice = input("Your choice: ")

if choice == "1":
    print("Starting a new game...")
elif choice == "2":
    print("Loading your game...")
elif choice == "3":
    print("Goodbye!")
else:
    print("Please type 1, 2 or 3.")
--- input ---
2
```

Notice that `choice` stays a string, and we compare it with `"1"`, `"2"` and `"3"` in quotes. There is no maths to do with the choice, so there is no need to convert it. And if the user types `hello`, the `else` catches it, instead of the program crashing.

## A chain or separate ifs?

A chain of `elif` and a list of separate `if` statements look similar, but they behave very differently.

First, a small extra about `print`. Normally, every `print` ends by starting a new line. You can tell it to end with something else instead, using `end`:

```python run
print("one", end=" ")
print("two", end=" ")
print("three")
```

Now compare these two programs. Both get the score 95:

```python run
score = 95

if score >= 50:
    print("pass", end=" ")
elif score >= 90:
    print("excellent", end=" ")
print()
```

```python run
score = 95

if score >= 50:
    print("pass", end=" ")
if score >= 90:
    print("excellent", end=" ")
print()
```

(The empty `print()` at the end just finishes the line.)

The first program prints only `pass`: it is one chain, so after the first true answer it stops. The second prints `pass excellent`: these are two separate decisions, and each is checked on its own.

So ask yourself: **"Should only one of these happen, or can several happen?"**

- Only one, like a grade or a traffic light: use one chain with `elif`.
- Several, like badges a player can collect: use separate `if` statements.

## Common mistakes

**Writing `else if`.** In Python it is one word: `elif`. `else if score > 50:` stops the program with a `SyntaxError`.

**The wrong order.** If an early condition is also true for later bands, the later bands never run. Order bands from biggest to smallest with `>=`, or from smallest to biggest with `<`.

**An elif after the else.** The `else` must come last. Anything after it in the same chain is a `SyntaxError`.

**Gaps between bands.** Look at this chain:

```text
if temperature < 15:
    print("Cold")
elif temperature > 15:
    print("Warm")
```

What happens at exactly 15? Neither condition is true, so nothing is printed. Using the chain's own logic (`if temperature < 15` and then simply `else`) leaves no gaps.

**Using separate ifs when only one answer is allowed.** A score of 95 would get two grades. Use `elif`.

## Your turn

```exercise
title: Traffic light
prompt: |
  Ask for a colour with `input("Colour: ")`. Print `Stop.` for `red`, `Get ready to stop.` for `yellow`, `Go.` for `green`, and `The light is broken!` for anything else.

  People might type capitals or spaces, like ` Red `, so tidy the answer first with `.strip().lower()`.
stdin: ["green"]
starter: |
  colour = input("Colour: ")
solution: |
  colour = input("Colour: ").strip().lower()
  if colour == "red":
      print("Stop.")
  elif colour == "yellow":
      print("Get ready to stop.")
  elif colour == "green":
      print("Go.")
  else:
      print("The light is broken!")
tests: |
  def last(c):
      return run_again([c]).strip().splitlines()[-1].strip()
  for c, want in [("green", "Go."), ("red", "Stop."), ("yellow", "Get ready to stop."), (" Red ", "Stop."), ("GREEN", "Go."), ("blue", "The light is broken!"), ("", "The light is broken!")]:
      check(last(c) == want, "For the colour {!r} the program should print: {}\nIt printed: {}".format(c, want, last(c)))
  check("elif" in source, "Use elif for the second and third colours.")
hints:
  - "colour = input(\"Colour: \").strip().lower()"
  - "if colour == \"red\": ... elif colour == \"yellow\": ... elif colour == \"green\": ... else: ..."
```

```exercise
title: What to wear
prompt: |
  Ask for the temperature with `input("Temperature: ")` as a whole number, then print one piece of advice:

  | Temperature | Print |
  |---|---|
  | below 0 | `Freezing: hat, gloves and a big coat.` |
  | 0 to 14 | `Cold: wear a jacket.` |
  | 15 to 24 | `Mild: a T-shirt is fine.` |
  | 25 and above | `Hot: shorts and sun cream.` |
stdin: ["18"]
starter: |
  temperature = int(input("Temperature: "))
solution: |
  temperature = int(input("Temperature: "))
  if temperature < 0:
      print("Freezing: hat, gloves and a big coat.")
  elif temperature < 15:
      print("Cold: wear a jacket.")
  elif temperature < 25:
      print("Mild: a T-shirt is fine.")
  else:
      print("Hot: shorts and sun cream.")
tests: |
  def last(t):
      return run_again([str(t)]).strip().splitlines()[-1].strip()
  bands = {"f": "Freezing: hat, gloves and a big coat.", "c": "Cold: wear a jacket.", "m": "Mild: a T-shirt is fine.", "h": "Hot: shorts and sun cream."}
  for t, b in [(18, "m"), (-5, "f"), (-1, "f"), (0, "c"), (14, "c"), (15, "m"), (24, "m"), (25, "h"), (38, "h")]:
      check(last(t) == bands[b], "For {} degrees the program should print: {}\nIt printed: {}".format(t, bands[b], last(t)))
hints:
  - "Start with the coldest band and go up, using <."
  - "Each elif only needs the upper edge: elif temperature < 15:, then elif temperature < 25:."
  - "Everything that is left is hot, so the last one is else."
```

```exercise
title: Postage calculator
prompt: |
  The post office charges for letters by weight in grams:

  | Weight | Price |
  |---|---|
  | up to 20 g | €0.90 |
  | up to 100 g | €1.60 |
  | up to 2000 g | €4.50 |
  | over 2000 g | not accepted |

  Ask for the weight with `input("Weight in grams: ")`, then print `Postage: €0.90` (with the right price), or `Too heavy for a letter.` for anything over 2000 g. "Up to" includes the limit itself.
stdin: ["75"]
starter: |
  weight = int(input("Weight in grams: "))
solution: |
  weight = int(input("Weight in grams: "))
  if weight <= 20:
      print("Postage: €0.90")
  elif weight <= 100:
      print("Postage: €1.60")
  elif weight <= 2000:
      print("Postage: €4.50")
  else:
      print("Too heavy for a letter.")
tests: |
  def last(w):
      return run_again([str(w)]).strip().splitlines()[-1].rstrip()
  check(last(75) == "Postage: €1.60", "75 g should cost €1.60.")
  check(last(20) == "Postage: €0.90", "Exactly 20 g is 'up to 20 g': €0.90.")
  check(last(5) == "Postage: €0.90", "5 g should cost €0.90.")
  check(last(21) == "Postage: €1.60", "21 g should cost €1.60.")
  check(last(100) == "Postage: €1.60", "Exactly 100 g should cost €1.60.")
  check(last(2000) == "Postage: €4.50", "Exactly 2000 g should cost €4.50.")
  check(last(2001) == "Too heavy for a letter.", "2001 g is too heavy.")
  check("elif" in source, "Use elif for the middle bands.")
hints:
  - "\"Up to 20\" includes 20: weight <= 20. Start with the lightest band."
  - "Each elif only needs the upper limit, because lighter weights were already caught."
```

```exercise
title: Fix the grade bands
prompt: |
  This program should print `A` for 90 and above, `B` for 75 to 89, `C` for 50 to 74 and `F` below 50. It gives wrong grades for some scores. Find the cause and fix it, keeping the if/elif/else structure.
stdin: ["93"]
starter: |
  score = int(input("Score: "))
  if score >= 50:
      print("C")
  elif score >= 75:
      print("B")
  elif score >= 90:
      print("A")
  else:
      print("F")
solution: |
  score = int(input("Score: "))
  if score >= 90:
      print("A")
  elif score >= 75:
      print("B")
  elif score >= 50:
      print("C")
  else:
      print("F")
tests: |
  def grade(s):
      return run_again([str(s)]).strip().splitlines()[-1].strip()
  for s, g in [(93, "A"), (90, "A"), (89, "B"), (75, "B"), (74, "C"), (50, "C"), (49, "F"), (0, "F")]:
      check(grade(s) == g, "A score of {} should give {}, but your program prints {}.".format(s, g, grade(s)))
hints:
  - "Python takes the first condition that is True. What happens to a score of 93 at the first line?"
  - "With >=, test the highest band first."
```

```quiz
- q: "What does this print? `x = 15`, then `if x > 10:` print `big`, `elif x > 5:` print `medium`, `else:` print `small`."
  options:
    - "`big`"
    - "`medium`"
    - "`big` and then `medium`"
    - "`small`"
  answer: 0
  explain: "15 > 10 is True, so the first block runs and the rest of the chain is skipped, even though 15 > 5 is also True."
- q: "In one chain of if, elif and else, how many blocks can run?"
  options:
    - "All the blocks whose condition is True"
    - "At most one"
    - "Always exactly two"
  answer: 1
  explain: "Python runs the first block whose condition is True and skips the rest. With an else, exactly one runs; without one, possibly none."
- q: "How do you write \"else if\" in Python?"
  options:
    - "`else if`"
    - "`elseif`"
    - "`elif`"
  answer: 2
  explain: "Python uses the short keyword elif."
- q: "A chain checks bands with `>=`. Which band should come first?"
  options:
    - "The lowest band"
    - "The highest band"
    - "It does not matter"
  answer: 1
  explain: "With >=, a low limit is also true for high values. Check the highest band first, so it gets its chance."
- q: "With `score = 72`, what does this print? `if score >= 50:` print `pass` with `end=\" \"`, then a separate `if score >= 70:` print `merit` with `end=\" \"`."
  options:
    - "`pass`"
    - "`pass merit`"
    - "`merit`"
  answer: 1
  explain: "These are two separate if statements, so each is checked on its own, and both are True."
- q: "Is the `else` at the end of a chain required?"
  options:
    - "Yes, every chain needs one"
    - "No. Without it, nothing happens when no condition is True"
    - "Only when there are more than two elifs"
  answer: 1
  explain: "else is optional. Add it when you want something to happen in every other case."
```

## Key ideas

- **`elif`** ("else if") adds more paths to an if statement.
- Python checks the conditions from top to bottom, runs the **first** true one, and skips the rest of the chain.
- `else` at the end is optional; it catches every case that no condition matched.
- The order matters. With `>=`, check the highest band first; with `<`, check the lowest band first.
- Each `elif` only needs to check one edge, because the earlier conditions already ruled the others out.
- One chain means "only one of these". Separate `if` statements mean "any of these".
- `print(..., end=" ")` ends with a space instead of starting a new line.

## New words

- **elif**: short for "else if"; a condition that is checked only when the conditions above it were all `False`.
- **Chain**: an `if` followed by any number of `elif` and an optional `else`, which together make one decision.
- **Band**: a range of values that all get the same answer, like 75 to 89 for a B.
