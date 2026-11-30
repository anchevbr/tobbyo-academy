---
title: Debugging strategies
status: published
description: Find bugs systematically when there is no error message, using reproduction, print debugging, checking assumptions, narrowing down and explaining the code out loud.
objectives:
  - "Reproduce a bug with the smallest possible input"
  - "Use print and f-string debugging to see what the program really does"
  - "Narrow down the location of a bug methodically instead of guessing"
---
The hardest bugs produce no traceback at all. The program runs, prints something, and the something is wrong. For those you need a method, not luck. Experienced developers do not stare harder; they gather evidence.

## 1. Reproduce it, small

First make the bug happen reliably, with the smallest input that still shows it. A bug you can trigger in one line is half fixed.

```python run
def average(values):
    total = 0
    for i in range(1, len(values)):
        total += values[i]
    return total / len(values)

print(average([10, 20, 30]))   # expected 20.0
print(average([5]))            # expected 5.0: the smallest failing case
```

`average([5])` returns `0.0`. With one value there is almost nothing to look at, which makes the cause easier to spot.

## 2. Look, do not guess

Print what the program actually does. The `=` form of f-strings prints names and values together:

```python run
def average(values):
    total = 0
    for i in range(1, len(values)):
        print(f"  {i=} {values[i]=} {total=}")
        total += values[i]
    return total / len(values)

print(average([10, 20, 30]))
```

The output shows the loop starting at index 1: the first value is never added. The fix is `range(len(values))` (or, better, `for v in values:`). Remove the debugging prints when you are done.

## 3. Check your assumptions

Bugs live where reality differs from what you believe. Write your beliefs down as `assert` statements, and the program tells you the moment one is false:

```python run error
def apply_vat(net, rate):
    assert 0 <= rate < 1, f"rate should be a fraction such as 0.24, got {rate}"
    return round(net * (1 + rate), 2)

print(apply_vat(100, 0.24))
print(apply_vat(100, 24))    # someone passed a percentage
```

## 4. Narrow it down

If you do not know where the problem is, cut the search space in half. Print an intermediate result halfway through the program: if it is already wrong, the bug is in the first half; if it is right, it is in the second. Repeat. Ten halvings find one bad line in a thousand. (This is the same binary search you used in the guessing game.)

## 5. Explain it out loud

Explain the code, line by line, to someone else, or to a rubber duck on your desk. This works surprisingly often: saying "and then this adds the price…" makes you notice that it actually adds the quantity. The technique is so common it has a name: **rubber duck debugging**.

## 6. Change one thing at a time

When you try a fix, change one thing, then test. If you change five things at once and the bug disappears, you do not know which change fixed it, or whether one of the others broke something else.

## Tools you will meet later

On your own computer, a **debugger** lets you pause a program at any line and inspect every variable; Python's is called `pdb`, and editors such as VS Code have one built in. The browser in this course cannot pause a program, so here print debugging is the tool. The method is the same either way: reproduce, observe, narrow down, fix one thing, test again.

```exercise
title: The missing discount
prompt: |
  `final_price` should give 10% off orders of 50 euros or more, and **also** 5 euros off for members (after the percentage discount). For a member with a 60 euro basket the result should be `49.0`, but the function returns something else, and there is no error.

  Use print debugging to find out why, then fix the function. Remove your debugging prints when you are done.
starter: |
  def final_price(basket, member):
      price = basket
      if basket >= 50:
          price = basket * 0.9
      if member:
          price = basket - 5
      return round(price, 2)

  print(final_price(60, True))
solution: |
  def final_price(basket, member):
      price = basket
      if basket >= 50:
          price = basket * 0.9
      if member:
          price = price - 5
      return round(price, 2)

  print(final_price(60, True))
tests: |
  check(final_price(60, True) == 49.0, "A member with a 60 euro basket should pay 49.0 (54 after 10% off, minus 5).")
  check(final_price(60, False) == 54.0, "A non-member with 60 euros should pay 54.0.")
  check(final_price(40, True) == 35.0, "A member with 40 euros gets only the 5 euros off: 35.0.")
  check(final_price(40, False) == 40.0, "No discount below 50 for non-members.")
  check(output.strip() == "49.0", "Remove the debugging prints: the program should print only 49.0.")
hints:
  - "Print `price` after each step. What is it after the member discount?"
  - "The member line starts again from `basket`, throwing away the 10% discount."
```

```exercise
title: The shared list
prompt: |
  `make_team` should give each team its own list of players, but adding a player to one team adds them to every team. There is no error message. Find the cause and fix `make_team` so that each call returns a new, independent list.

  The program should print:

  `['Ada'] ['Alan']`
starter: |
  def make_team(players=[]):
      return players

  red = make_team()
  blue = make_team()
  red.append("Ada")
  blue.append("Alan")
  print(red, blue)
solution: |
  def make_team(players=None):
      if players is None:
          players = []
      return players

  red = make_team()
  blue = make_team()
  red.append("Ada")
  blue.append("Alan")
  print(red, blue)
tests: |
  check(output.strip() == "['Ada'] ['Alan']", "The program should print ['Ada'] ['Alan']")
  a, b = make_team(), make_team()
  check(a is not b, "Each call to make_team() should return a new list.")
  given = ["Grace"]
  check(make_team(given) is given, "When a list is passed in, make_team should return that list.")
hints:
  - "Print `red is blue` to test whether the two names refer to the same list."
  - "This is the mutable default trap from Module 6: use `None` as the default and create the list inside."
```

```quiz
- q: "What is the first step when a program gives a wrong answer without an error?"
  options:
    - "Rewrite the function from scratch"
    - "Reproduce the problem reliably, ideally with the smallest input"
    - "Add try/except around everything"
  answer: 1
  explain: "A bug you can reproduce in a tiny case is far easier to understand."
- q: "What does `print(f\"{total=}\")` print when total is 42?"
  options:
    - "`42`"
    - "`total=42`"
    - "`{total=}`"
  answer: 1
  explain: "The = form prints the expression and its value, ideal for debugging."
- q: "Why change only one thing at a time when fixing a bug?"
  options:
    - "Python only allows one change per run"
    - "So you know which change fixed it, and notice if a change broke something else"
    - "It is faster to type"
  answer: 1
  explain: "One change per test keeps cause and effect clear."
```

## Key ideas

- Reproduce the bug with the smallest input you can.
- Observe with prints (`{name=}`), rather than guessing.
- State assumptions as `assert`s; narrow down by halves; explain the code out loud.
- Change one thing at a time, and test after each change.
