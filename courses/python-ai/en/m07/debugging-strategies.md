---
title: Debugging strategies
status: published
description: "Find bugs like a detective: reproduce the problem, shrink it, look at the real values with print, test a guess, explain the code out loud and cut the search in half."
objectives:
  - "Follow a step-by-step method to find bugs, instead of guessing"
  - "Reproduce a bug and shrink it to the smallest input that shows it"
  - "Use print to compare what you expect with what really happens"
  - "Narrow down where a bug is by cutting the search in half"
  - "Explain your code line by line to find hidden assumptions"
---
A doctor does not give medicine at random. They listen to what is wrong, ask questions, do some tests, think of possible causes, and check them one by one, until they find the real one. A detective works the same way: collect the clues, think of suspects, and test each one, until only one explanation is left.

A **bug** is a mistake in a program that makes it do the wrong thing. Finding and fixing bugs is called **debugging**. The word comes from a story often told about the early days of computing: a real moth was once found stuck inside a computer, causing it to fail, and it was taped into the log book as the "first actual case of bug being found".

The hardest bugs are the ones **without** an error message: the program runs, but the answer is wrong. For those, guessing and changing random lines does not work. You need a method, like the doctor and the detective.

## The debugging method

1. **Reproduce** the bug: find inputs that make it happen every time.
2. **Shrink** it: find the **smallest** input that still shows the problem.
3. **Look** at the real values: compare what you **expected** at each step with what **really** happened.
4. **Guess** a cause (a hypothesis), and **test** the guess.
5. **Fix** the cause, and check that the original problem is gone, and nothing else broke.

Let us look at each step.

## Step 1: reproduce the bug

You cannot fix a problem you cannot see. First, find exact inputs that make the bug happen, so you can run them again and again: "When I give the function 60 and True, it returns 55.0, but it should return 49.0." A clear description like this is half the work.

## Step 2: shrink the problem

A bug with a list of 1,000 items is hard to follow. The same bug with 2 items is easy. So once you can reproduce a bug, make the input **smaller and simpler**, step by step, while the bug still happens.

Suppose this function gives the wrong average for a long list of test scores:

```python run
def average(scores):
    """Return the average of the scores."""
    total = 0
    for i in range(1, len(scores)):
        total += scores[i]
    return total / len(scores)

print(average([72, 45, 90, 38, 65, 81, 77, 59]))
```

Is that answer right? Hard to tell. Try a tiny input where you know the answer by heart: the average of `[10]` should be 10, and the average of `[10, 20]` should be 15.

```python run
def average(scores):
    """Return the average of the scores."""
    total = 0
    for i in range(1, len(scores)):
        total += scores[i]
    return total / len(scores)

print(average([10]))
print(average([10, 20]))
```

`average([10])` gives 0.0! With such a tiny input, the cause is easy to see: the loop starts at index 1, so the first score is never added. `range(len(scores))` would fix it.

Small inputs where you know the right answer are the most powerful debugging tool there is.

## Step 3: look at the real values

When a program gives a wrong answer, somewhere a value is not what you think it is. The quickest way to find out is to **print** the values at each step and compare them with what you expected. This is called **print debugging**.

This function should give 10% off orders of €50 or more, **and** €5 off for members, after the percentage. A member with a €60 basket should pay 60 − 6 − 5 = €49:

```python run
def final_price(basket, member):
    price = basket
    if basket >= 50:
        price = basket * 0.9
    if member:
        price = basket - 5
    return round(price, 2)

print(final_price(60, True))
```

It prints 55. Let us add prints to see the price after every step:

```python run
def final_price(basket, member):
    price = basket
    print("start:", price)
    if basket >= 50:
        price = basket * 0.9
        print("after 10% off:", price)
    if member:
        price = basket - 5
        print("after member discount:", price)
    return round(price, 2)

print(final_price(60, True))
```

```text
start: 60
after 10% off: 54.0
after member discount: 55
```

After the 10% discount, the price is 54.0, as expected. After the member discount it should be 49, but it is 55. So the bug is in that line: it starts again from `basket` instead of from `price`, throwing the first discount away. The fix is `price = price - 5`.

Two tips for print debugging:

- **Label your prints**, like `"after 10% off:"`, so you know which print is which.
- **Remove them** when the bug is fixed. They were scaffolding, not part of the program.

A neat trick: in an f-string, `{price=}` prints both the name and the value, like `price=54.0`. You saw it in Module 2.

## Step 4: guess, and test the guess

Once you know roughly where the problem is, think of a possible cause, a **hypothesis**: "I think the loop skips the first item." Then design a small test that would prove or disprove it: "If I am right, `average([10])` will give 0." Run it. If the test agrees, you have probably found the cause. If not, cross that suspect off the list, and think of the next one.

This is the scientific method, the same one scientists use: observe, guess, test, repeat.

## Explain it to a duck

Here is a trick that sounds silly but works surprisingly often. Explain your code, **line by line, out loud**, to someone who knows nothing about it. It can be a friend, a pet, or even a rubber duck on your desk (programmers really do call this **rubber duck debugging**).

To explain each line, you have to say what it **really** does, not what you **meant** it to do. Very often, halfway through a sentence like "and here we add the item to... oh, wait, that is the wrong list!", you find the bug yourself. The duck does not even need to answer.

## Cut the search in half

If a long program gives a wrong result and you have no idea where, do not read it all line by line. Put a check in the **middle**: print the important values halfway through. Are they right there?

- If they are already wrong in the middle, the bug is in the **first half**.
- If they are still right, the bug is in the **second half**.

Then do the same with that half, and so on. Each check throws away half of the code you have to search. You saw this idea in Module 4: it is **binary search**, the same trick that wins the guessing game in seven guesses. For a program of 1,000 lines, about 10 checks are enough to find the line where things go wrong.

## Check your assumptions

Many bugs come from something you were **sure** about, but which was not true. "This variable is a number" (but it was a string from `input()`). "This list is a copy" (but it was the same list with two names). "This function returns the total" (but it prints it, and returns `None`).

When you are stuck, list everything you are assuming, and check each one with a `print` or a `type()`. The bug is often hiding in the one you were most sure about.

```python run
def make_team(players=[]):
    return players

red = make_team()
blue = make_team()
red.append("Mia")
print(blue)
print(red is blue)
```

We assumed `red` and `blue` were two different lists. `red is blue` shows that they are the **same** list. That is the mutable default trap from Module 6.

## Common mistakes

**Changing things at random.** Guessing without evidence often adds new bugs. Look at the real values first.

**Debugging with a big input.** Shrink it to the smallest one that still fails, where you know the right answer.

**Trusting your assumptions.** Check them. The bug is often where you did not look.

**Leaving debugging prints in the program.** Remove them when you are done.

**Stopping as soon as it works once.** After a fix, run the original failing case and some others, to make sure the bug is really gone and nothing else broke.

## Your turn

```exercise
title: The missing discount
prompt: |
  `final_price` should give 10% off orders of €50 or more, and **also** €5 off for members (after the percentage discount). For a member with a €60 basket the result should be `49.0`, but the function returns something else, and there is no error.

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
  check(final_price(60, True) == 49.0, "A member with a €60 basket should pay 49.0 (54 after 10% off, minus 5).")
  check(final_price(60, False) == 54.0, "A non-member with €60 should pay 54.0.")
  check(final_price(40, True) == 35.0, "A member with €40 gets only the €5 off: 35.0.")
  check(final_price(40, False) == 40.0, "No discount below €50 for non-members.")
  check(output.strip() == "49.0", "Remove the debugging prints: the program should print only 49.0.")
hints:
  - "Print price after each step. What is it after the member discount?"
  - "The member line starts again from basket, throwing away the 10% discount."
```

```exercise
title: The average that skips
prompt: |
  `average` gives wrong answers, without any error. Test it with **tiny lists** where you know the answer (like `[10]` and `[10, 20]`), find the cause, and fix it. Do not use `sum()`: fix the loop.
starter: |
  def average(scores):
      """Return the average of a non-empty list of scores."""
      total = 0
      for i in range(1, len(scores)):
          total += scores[i]
      return total / len(scores)

  print(average([72, 45, 90, 38]))
solution: |
  def average(scores):
      """Return the average of a non-empty list of scores."""
      total = 0
      for i in range(len(scores)):
          total += scores[i]
      return total / len(scores)

  print(average([72, 45, 90, 38]))
tests: |
  check(average([10]) == 10, "average([10]) should be 10.")
  check(average([10, 20]) == 15, "average([10, 20]) should be 15.")
  check(average([72, 45, 90, 38]) == 61.25, "average([72, 45, 90, 38]) should be 61.25.")
  check("sum(" not in source, "Fix the loop instead of using sum().")
hints:
  - "What does average([10]) give? Which items does the loop add up?"
  - "range(1, len(scores)) starts at index 1, so the first score is skipped. Start at 0."
```

```exercise
title: The shared list
prompt: |
  `make_team` should give each team its own list of players, but adding a player to one team adds them to every team. There is no error message. Find the cause (tip: print `red is blue`) and fix `make_team` so that each call returns a new, separate list.

  The program should print:

  `['Mia'] ['Leo']`
starter: |
  def make_team(players=[]):
      return players

  red = make_team()
  blue = make_team()
  red.append("Mia")
  blue.append("Leo")
  print(red, blue)
solution: |
  def make_team(players=None):
      if players is None:
          players = []
      return players

  red = make_team()
  blue = make_team()
  red.append("Mia")
  blue.append("Leo")
  print(red, blue)
tests: |
  check(output.strip() == "['Mia'] ['Leo']", "The program should print ['Mia'] ['Leo']")
  a, b = make_team(), make_team()
  check(a is not b, "Each call to make_team() should return a new list.")
  given = ["Omar"]
  check(make_team(given) is given, "When a list is passed in, make_team should return that list.")
hints:
  - "Print red is blue to test whether the two names refer to the same list."
  - "This is the list-as-default trap from Module 6: use None as the default and create the list inside."
```

```exercise
title: Find the first wrong step
prompt: |
  This program turns a list of temperatures in Celsius into Fahrenheit and works out the warmest. It should print `Warmest: 77.0 °F`, but it prints something else. Add labelled prints to check the values **in the middle** of the program, find which half the bug is in, and fix it. Remove your prints at the end.

  (Fahrenheit = Celsius × 9 ÷ 5 + 32.)
starter: |
  celsius = [18, 25, 21, 12]

  fahrenheit = []
  for c in celsius:
      fahrenheit.append(c * 9 / 5 + 32)

  warmest = fahrenheit[0]
  for f in fahrenheit:
      if f < warmest:
          warmest = f

  print(f"Warmest: {warmest} °F")
solution: |
  celsius = [18, 25, 21, 12]

  fahrenheit = []
  for c in celsius:
      fahrenheit.append(c * 9 / 5 + 32)

  warmest = fahrenheit[0]
  for f in fahrenheit:
      if f > warmest:
          warmest = f

  print(f"Warmest: {warmest} °F")
tests: |
  check(output_lines == ["Warmest: 77.0 °F"], "The program should print only: Warmest: 77.0 °F")
  check(fahrenheit == [64.4, 77.0, 69.8, 53.6], "The converted list should be [64.4, 77.0, 69.8, 53.6].")
hints:
  - "Print fahrenheit after the first loop. Is the converted list right? Then the bug is in the second half."
  - "The second loop is meant to find the warmest. Which comparison finds the biggest value?"
```

```quiz
- q: "A function returns a wrong result for some inputs. What is the most effective first step?"
  options:
    - "Rewrite the function from scratch"
    - "Find the smallest input that shows the problem, then look at the values step by step"
    - "Add try/except around the call"
    - "Run it many more times to see if the problem goes away"
  answer: 1
  explain: "A tiny failing input, where you know the right answer, makes the cause easy to see."
- q: "What is a hypothesis in debugging?"
  options:
    - "A guess about the cause, which you then test"
    - "An error message"
    - "A kind of loop"
  answer: 0
  explain: "Guess a cause, design a small test that would prove it, and run it."
- q: "Why does explaining code line by line out loud (rubber duck debugging) help?"
  options:
    - "Ducks know Python"
    - "You have to say what each line really does, and the difference from what you meant becomes clear"
    - "It makes the computer faster"
  answer: 1
  explain: "Saying it out loud forces you to check each step, and assumptions come to light."
- q: "In a long program, the values are already wrong halfway through. Where is the bug?"
  options:
    - "In the second half"
    - "In the first half"
    - "It cannot be found"
  answer: 1
  explain: "Cutting the search in half: if the middle is already wrong, the problem is before it."
- q: "What should you do with debugging prints when the bug is fixed?"
  options:
    - "Keep them all"
    - "Remove them"
    - "Turn them into comments in capitals"
  answer: 1
  explain: "They were temporary scaffolding. The finished program should print only what it is meant to."
```

## Key ideas

- **Debugging** is finding and fixing bugs. Use a method, not guesses.
- **Reproduce** the bug, then **shrink** it to the smallest input that still fails, where you know the right answer.
- **Print debugging**: print labelled values at each step, and compare what you expected with what happened.
- Make a **hypothesis** about the cause and test it, like a scientist.
- Explain the code line by line (**rubber duck debugging**) to find hidden assumptions.
- **Cut the search in half** to find where values first go wrong.
- After a fix, test the original case and others, and remove your debugging prints.

## New words

- **Bug**: a mistake in a program that makes it behave wrongly.
- **Debugging**: finding and fixing bugs.
- **Reproduce**: make a bug happen again, on purpose, with known inputs.
- **Hypothesis**: a guess about the cause of a problem, which can be tested.
- **Print debugging**: adding temporary prints to see the values while a program runs.
- **Rubber duck debugging**: explaining code out loud, line by line, to find a mistake.
