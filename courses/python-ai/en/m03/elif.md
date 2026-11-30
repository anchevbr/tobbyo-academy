---
title: Choosing between many options
status: published
description: Handle three or more cases with elif, and learn why the order of the conditions decides which branch runs.
objectives:
  - "Write if/elif/else chains"
  - "Order conditions so the right branch wins"
  - "Map ranges of numbers to categories"
---
Life rarely has only two options. A parcel is light, medium or heavy; a grade is A, B, C, D or F. `elif` (short for "else if") adds more branches to an `if`.

## if, elif, else

```python run input
hour = int(input("Hour (0-23): "))
if hour < 12:
    print("Good morning.")
elif hour < 18:
    print("Good afternoon.")
else:
    print("Good evening.")
--- input ---
15
```

Python tests the conditions **from top to bottom** and runs the block of the **first** one that is `True`. Then it skips the rest of the chain. The `else` at the end catches everything that matched nothing; it is optional.

Notice that the second condition is only `hour < 18`, not `12 <= hour < 18`. It does not need to be: if `hour` were below 12, the first branch would already have won.

## Order matters

Because the first true condition wins, conditions that overlap must go from the most specific to the most general. This version has a bug. Can you see it before you run it?

```python run
score = 95
if score >= 50:
    grade = "pass"
elif score >= 90:
    grade = "distinction"
else:
    grade = "fail"
print(grade)
```

95 is at least 50, so the first branch wins and the distinction branch can never be reached. Swap the first two conditions and it works.

## elif versus several ifs

A chain of `elif` picks **one** branch. Separate `if` statements are independent: each one is tested, and several can run.

```python run
points = 120
if points > 100:
    print("Bronze badge")
if points > 50:
    print("Welcome badge")   # also runs: a separate if
print("---")
if points > 100:
    print("Bronze badge")
elif points > 50:
    print("Welcome badge")   # skipped: the chain already matched
```

Use `elif` when the options exclude each other; use separate `if`s when several things can be true at once.

```exercise
title: Postage calculator
prompt: |
  The post office charges by weight in grams:

  | Weight | Price |
  |---|---|
  | up to 20 g | €0.90 |
  | up to 100 g | €1.60 |
  | up to 2000 g | €4.50 |
  | over 2000 g | not accepted |

  Read the weight, then print `Postage: €0.90` (with the right price), or `Too heavy for a letter.` for anything over 2000 g. "Up to" includes the limit itself.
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
  check(last(100) == "Postage: €1.60", "Exactly 100 g should cost €1.60.")
  check(last(2000) == "Postage: €4.50", "Exactly 2000 g should cost €4.50.")
  check(last(2001) == "Too heavy for a letter.", "2001 g is too heavy.")
  check("elif" in source, "Use elif for the middle bands.")
hints:
  - "Start with the lightest band: `if weight <= 20:`."
  - "Each `elif` only needs the upper limit, because lighter weights were already caught."
```

```exercise
title: Fix the grade bands
prompt: |
  This program should print `A` for 90 and above, `B` for 75–89, `C` for 50–74 and `F` below 50. It gives wrong grades for some scores. Find the cause and fix it, keeping the if/elif/else structure.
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
  - "Test the highest band first."
```

```quiz
- q: "What does this print?\n\n```python\nx = 8\nif x > 5:\n    print(\"A\")\nelif x > 2:\n    print(\"B\")\n```"
  options:
    - "`A`"
    - "`B`"
    - "`A` and `B`"
  answer: 0
  explain: "The first true condition wins and the rest of the chain is skipped."
- q: "Is the `else` at the end of an if/elif chain required?"
  options:
    - "Yes, always"
    - "No, it is optional"
  answer: 1
  explain: "Without else, nothing happens when no condition is True."
- q: "With separate `if` statements instead of `elif`, what changes?"
  options:
    - "Nothing"
    - "Each if is tested on its own, so several blocks can run"
    - "Only the last if is tested"
  answer: 1
  explain: "elif links the branches into one choice; separate ifs are independent decisions."
```

## Key ideas

- `if` / `elif` / `else` chooses exactly one branch: the first whose condition is `True`.
- Put specific conditions before general ones.
- Use `elif` for options that exclude each other, separate `if`s for independent checks.
