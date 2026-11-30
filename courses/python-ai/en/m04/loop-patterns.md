---
title: Counting, summing and searching
status: published
description: "Learn the handful of loop patterns that solve most problems: count, total, average, biggest and smallest, search, and check that everything passes."
objectives:
  - "Recognise the common loop patterns and what each needs before, during and after the loop"
  - "Count, add up and average values with a loop"
  - "Find the biggest and smallest value without max() or min()"
  - "Search for a value, and check whether all values pass a test, with a flag"
  - "Combine several patterns in one loop"
---
A cook does not invent a new way of cooking for every meal. They know a few basic methods, like boiling, frying and baking, and almost every recipe uses a mix of them.

Loops are similar. When you look at many different programs, you find that most loops do one of just a few jobs:

- **count** how many things pass a test;
- **add up** all the values, and maybe work out the **average**;
- find the **biggest** or **smallest** value;
- **search** for something;
- **check** whether everything passes a test.

These are called **loop patterns**. In this lesson, you will learn each one like a recipe. Once you know them, you will recognise them everywhere, and many problems will become easy.

## A list of numbers

The examples in this lesson work with a group of numbers, such as the test scores of a class. You have already met **lists**: values in square brackets, separated by commas. A `for` loop goes through a list one value at a time, just like it goes through the characters of a string:

```python run
scores = [72, 45, 90, 38, 65, 81]

for score in scores:
    print(score)
```

`len(scores)` gives the number of values, like with strings, and `scores[0]` is the first value. You will learn much more about lists in the next module. For now, that is all you need.

## Every pattern has three parts

Every pattern in this lesson has the same three parts, and it helps to think about each one:

1. **Before the loop**: set up a variable to hold the result, with the right **starting value**.
2. **In each round**: update the result using the current value.
3. **After the loop**: use the result, for example print it.

Here are all the patterns of this lesson in one table. Come back to it whenever you need it:

| Pattern | Before the loop | In each round | After the loop |
|---|---|---|---|
| Count | `count = 0` | `if test: count += 1` | `count` is the answer |
| Total | `total = 0` | `total += value` | `total` is the answer |
| Average | `total = 0` | `total += value` | `total / count` |
| Biggest | `biggest = first value` | `if value > biggest: biggest = value` | `biggest` is the answer |
| Search | nothing | `if test: ... break` | loop `else`: not found |
| Check all | `all_ok = True` | `if not test: all_ok = False` | `all_ok` is the answer |

## Counting

How many students passed the test, with 50 or more?

```python run
scores = [72, 45, 90, 38, 65, 81]
passed = 0

for score in scores:
    if score >= 50:
        passed += 1

print(f"{passed} of {len(scores)} students passed.")
```

The **counter** starts at 0. It only goes up when the test is true. You used exactly this pattern to count vowels in the lesson on looping over text.

## Adding up

What do all the scores add up to?

```python run
scores = [72, 45, 90, 38, 65, 81]
total = 0

for score in scores:
    total += score

print(f"Total: {total}")
```

The **running total** starts at 0, because adding 0 changes nothing, and each round adds the next score. You saw it in the till programs and in the sum from 1 to 100.

## The average

The **average** (also called the **mean**) is what each value would be if everything were shared out equally. Three ways again:

**In words.** Five friends have different amounts of pocket money: €4, €6, €3, €5 and €2. If they put it all together and shared it out equally, how much would each have?

**In numbers.** Altogether: 4 + 6 + 3 + 5 + 2 = €20. Shared between 5 friends: 20 ÷ 5 = **€4** each. So the average is €4.

**In Python.** The average is the **total divided by how many values there are**:

```python run
scores = [72, 45, 90, 38, 65, 81]
total = 0
count = 0

for score in scores:
    total += score
    count += 1

average = total / count
print(f"Average: {average:.1f}")
```

The division happens **after** the loop, once, when the total is complete. (Here `count` ends up equal to `len(scores)`, so you could use that. Counting yourself works even when the values come from `input()`, and you do not know how many there will be.)

Remember: if there could be no values at all, `count` is 0, and dividing by 0 is an error. Check `if count > 0:` first.

## The biggest and the smallest

What was the highest score? Think about how **you** would do it with a pile of test papers. You pick up the first paper and remember its score: "the best so far is 72". You look at the next paper: 45. Not better, keep 72. Next: 90. Better! Now "the best so far is 90". And so on. When you reach the end of the pile, the best so far is the best of all.

That is exactly the pattern. It is sometimes called **king of the hill**: the current champion stays on top until someone better comes along.

```python run
scores = [72, 45, 90, 38, 65, 81]
best = scores[0]

for score in scores:
    if score > best:
        best = score

print(f"Best score: {best}")
```

| Round | `score` | `score > best`? | `best` after |
|---|---|---|---|
| (start) | | | 72 |
| 1 | 72 | `False` | 72 |
| 2 | 45 | `False` | 72 |
| 3 | 90 | `True` | 90 |
| 4 | 38 | `False` | 90 |
| 5 | 65 | `False` | 90 |
| 6 | 81 | `False` | 90 |

Why start with `scores[0]`, the first value, and not with 0? Because 0 is not always smaller than everything. Think of the temperatures of a cold winter week: -3, -8, -1, -5. If `warmest` started at 0, no temperature would ever be bigger than 0, and the program would say the warmest day was 0 degrees, a temperature that never happened! Starting with a real value from the data is always safe.

For the **smallest** value, the pattern is the same, with `<` instead of `>`.

## Searching

Is there any student who scored under 40? You already know this pattern from the last lesson: loop, `break` when you find it, and the loop's `else` for "not found":

```python run
scores = [72, 45, 90, 38, 65, 81]

for score in scores:
    if score < 40:
        print(f"Found a score under 40: {score}")
        break
else:
    print("Nobody scored under 40.")
```

The search stops as soon as it finds the first match. There is no need to look at the rest.

## Checking that all values pass

Did **every** student pass? This is the opposite question to searching. A single failing score is enough to make the answer "no".

The pattern uses a **flag**: a `True`/`False` variable that starts in one position and flips if something happens, like the flag on a mailbox that goes up when there is a letter. We start by assuming everything is fine, and lower the flag if we see a problem:

```python run
scores = [72, 45, 90, 38, 65, 81]
all_passed = True

for score in scores:
    if score < 50:
        all_passed = False

print(f"Everyone passed: {all_passed}")
```

Once the flag is `False`, it never goes back to `True`: no later score can undo a fail. Here, 45 sets the flag to `False`, and it stays that way.

You could add a `break` after `all_passed = False`, because the answer cannot change any more. But if you also want to **count** how many failed, you must not break: you need to see every score.

## Several patterns in one loop

One loop can do several jobs at the same time. Here is a full report on the scores, all in a single loop:

```python run
scores = [72, 45, 90, 38, 65, 81]
total = 0
passed = 0
best = scores[0]
worst = scores[0]

for score in scores:
    total += score
    if score >= 50:
        passed += 1
    if score > best:
        best = score
    if score < worst:
        worst = score

print(f"Average: {total / len(scores):.1f}")
print(f"Passed: {passed} of {len(scores)}")
print(f"Best: {best}, worst: {worst}")
```

Four patterns, four variables set up before the loop, four updates inside it, and the results used after it.

## Python's helpers

Python already has functions for some of these jobs: `sum(scores)` adds up a list, `max(scores)` finds the biggest value, and `min(scores)` the smallest.

```python run
scores = [72, 45, 90, 38, 65, 81]
print(sum(scores), max(scores), min(scores))
```

You will use them a lot. So why learn the loops? Because the helpers only do these exact jobs. Counting the scores over 50, finding the longest word, or checking a rule for every value: for those, you need the patterns. And knowing how the helpers work inside makes you a better programmer.

## Common mistakes

**Setting up the result inside the loop.** `total = 0` inside the loop resets it every round. Set up before the loop.

**Starting the biggest at 0.** With negative values, the answer is wrong. Start with the first value of the data.

**Dividing inside the loop.** Work out the average once, after the loop, when the total is complete.

**Breaking too early.** A `break` stops counting and adding. Only break when the rest of the values cannot change the answer.

**Flipping the flag back.** In a "check all" loop, never set the flag back to `True` inside the loop, or one good value at the end would hide an earlier problem.

## Your turn

```exercise
title: Class results
prompt: |
  Use one loop over `scores` to count how many scores are **50 or more** (`passed`) and to add them all up (`total`). Then print two lines:

  `Passed: 4 of 6` and `Average: 65.2` (with one decimal).
starter: |
  scores = [72, 45, 90, 38, 65, 81]
solution: |
  scores = [72, 45, 90, 38, 65, 81]
  passed = 0
  total = 0
  for score in scores:
      total += score
      if score >= 50:
          passed += 1
  print(f"Passed: {passed} of {len(scores)}")
  print(f"Average: {total / len(scores):.1f}")
tests: |
  import io, contextlib
  check(output_lines == ["Passed: 4 of 6", "Average: 65.2"], "The program should print: Passed: 4 of 6 / Average: 65.2")
  def run_with(values):
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          exec(source.replace("scores = [72, 45, 90, 38, 65, 81]", "scores = " + repr(values)), {})
      return [l.strip() for l in buf.getvalue().strip().splitlines()]
  for vals in [[50, 49], [100, 90, 80], [10, 20, 30, 41]]:
      want = ["Passed: {} of {}".format(sum(v >= 50 for v in vals), len(vals)), "Average: {:.1f}".format(sum(vals) / len(vals))]
      check(run_with(vals) == want, "For the scores {} the program should print:\n{}\nIt printed:\n{}".format(vals, "\n".join(want), "\n".join(run_with(vals))))
hints:
  - "Before the loop: passed = 0 and total = 0."
  - "In the loop: total += score, and if score >= 50: passed += 1."
  - "After the loop: the average is total / len(scores)."
```

```exercise
title: Weather report
prompt: |
  Given a week of midday temperatures, work out **without** using `max`, `min` or `sum` (write the loops yourself):

  - `warmest`: the highest temperature,
  - `coldest`: the lowest,
  - `average`: the mean,

  then print `Warmest 24, coldest 15, average 19.4` (average with 1 decimal).
starter: |
  temps = [18, 21, 24, 19, 15, 17, 22]
solution: |
  temps = [18, 21, 24, 19, 15, 17, 22]
  warmest = temps[0]
  coldest = temps[0]
  total = 0
  for t in temps:
      if t > warmest:
          warmest = t
      if t < coldest:
          coldest = t
      total += t
  average = total / len(temps)
  print(f"Warmest {warmest}, coldest {coldest}, average {average:.1f}")
tests: |
  check(defined("warmest") and warmest == 24, "warmest should be 24.")
  check(defined("coldest") and coldest == 15, "coldest should be 15.")
  check(defined("average") and abs(average - 136 / 7) < 1e-9, "average should be the mean of the temperatures.")
  check(output.strip() == "Warmest 24, coldest 15, average 19.4", "Print: Warmest 24, coldest 15, average 19.4")
  for name in ("max(", "min(", "sum("):
      check(name not in source, "Write the loop yourself instead of using {}).".format(name))
  ns = {}
  import io, contextlib
  with contextlib.redirect_stdout(io.StringIO()):
      exec(source.replace("temps = [18, 21, 24, 19, 15, 17, 22]", "temps = [-3, -8, -1, -5]"), ns)
  check(ns.get("warmest") == -1 and ns.get("coldest") == -8, "Your loops should also work for a winter week of negative temperatures: start from temps[0], not from 0.")
hints:
  - "Start both warmest and coldest at temps[0]."
  - "One loop can do all three jobs: an if for the warmest, an if for the coldest, and total += t."
```

```exercise
title: All checked in?
prompt: |
  Each passenger's status is `"in"` (checked in) or `"out"`. Use a **flag** and a loop to set `all_in` to `True` only if every passenger has checked in, and count how many are still out in `missing`. Print:

  `All checked in: False (2 missing)`
starter: |
  status = ["in", "in", "out", "in", "out", "in"]
solution: |
  status = ["in", "in", "out", "in", "out", "in"]
  all_in = True
  missing = 0
  for s in status:
      if s != "in":
          all_in = False
          missing += 1
  print(f"All checked in: {all_in} ({missing} missing)")
tests: |
  check(defined("all_in") and all_in is False, "all_in should be False, as two passengers are out.")
  check(defined("missing") and missing == 2, "missing should be 2.")
  check(output.strip() == "All checked in: False (2 missing)", "Print: All checked in: False (2 missing)")
  ns = {}
  import io, contextlib
  with contextlib.redirect_stdout(io.StringIO()):
      exec(source.replace('status = ["in", "in", "out", "in", "out", "in"]', 'status = ["in", "in"]'), ns)
  check(ns.get("all_in") is True and ns.get("missing") == 0, "When everyone is in, all_in should be True and missing 0.")
  ns = {}
  with contextlib.redirect_stdout(io.StringIO()):
      exec(source.replace('status = ["in", "in", "out", "in", "out", "in"]', 'status = ["out", "in", "in"]'), ns)
  check(ns.get("all_in") is False and ns.get("missing") == 1, "If only the first passenger is out, all_in should still be False and missing 1.")
hints:
  - "Start with all_in = True and missing = 0."
  - "For each status that is not \"in\": set the flag to False and add 1 to missing."
  - "Do not break this time: you still need to count everyone who is out."
```

```exercise
title: The longest word
prompt: |
  Ask for a sentence with `input("Sentence: ")`. Use `.split()` and the "biggest so far" pattern to find the longest word. If two words are equally long, keep the **first** one. Print, for example:

  `Longest word: elephant (8 letters)`
stdin: ["The elephant drank some water"]
starter: |
  words = input("Sentence: ").split()
solution: |
  words = input("Sentence: ").split()
  longest = words[0]
  for word in words:
      if len(word) > len(longest):
          longest = word
  print(f"Longest word: {longest} ({len(longest)} letters)")
tests: |
  def last(s):
      return run_again([s]).strip().splitlines()[-1].strip()
  for s, w in [("The elephant drank some water", "elephant"), ("I like big cats", "like"), ("hello", "hello"), ("one three five seven", "three")]:
      want = "Longest word: {} ({} letters)".format(w, len(w))
      check(last(s) == want, "For {!r} the program should print: {}\nIt printed: {}".format(s, want, last(s)))
  check("max(" not in source, "Write the loop yourself instead of using max().")
hints:
  - "Start with the first word: longest = words[0]."
  - "Compare lengths: if len(word) > len(longest): then the new word becomes the longest."
  - "Use > and not >=, so that the first of two equally long words stays."
```

```quiz
- q: "What should `total` start at before a loop that adds up values?"
  options:
    - "The first value"
    - "0"
    - "1"
  answer: 1
  explain: "Adding 0 changes nothing, so 0 is the right start for a running total."
- q: "Why should `biggest` start at the first value of the data, and not at 0?"
  options:
    - "Because 0 is not allowed in a loop"
    - "Because if all the values are negative, 0 would wrongly stay the biggest"
    - "It makes the loop faster"
  answer: 1
  explain: "0 is not always smaller than every value. A real value from the data is always a safe start."
- q: "Four friends have €3, €5, €6 and €2. What is the average?"
  options:
    - "€4"
    - "€16"
    - "€5"
  answer: 0
  explain: "The total is 3 + 5 + 6 + 2 = 16, and 16 ÷ 4 = 4."
- q: "In a \"check all\" loop, the flag `all_ok` starts as `True`. When does it change?"
  options:
    - "When a value passes the test"
    - "When a value fails the test, and then it stays False"
    - "At the end of every round"
  answer: 1
  explain: "One failure is enough to make the answer False, and nothing later can undo it."
- q: "Where should the average be calculated?"
  options:
    - "Inside the loop, every round"
    - "After the loop, once"
    - "Before the loop"
  answer: 1
  explain: "The total is only complete after the last round, so divide after the loop."
```

## Key ideas

- Most loops follow a few **patterns**: count, total, average, biggest/smallest, search, check all.
- Each pattern has three parts: set up **before** the loop, update **in each round**, use the result **after** the loop.
- A counter and a total start at 0. The average is total ÷ count, calculated after the loop.
- "Biggest so far" starts with the first value, not 0.
- To search, `break` when found and use the loop's `else` for "not found".
- To check all values, a **flag** starts `True` and becomes `False` at the first failure.
- Python has `sum()`, `max()` and `min()` for simple cases; the patterns work for everything else.

## New words

- **Loop pattern**: a common way of using a loop to do a typical job, like counting or finding the biggest value.
- **Average (mean)**: the total of the values divided by how many values there are.
- **Flag**: a `True`/`False` variable that records whether something has happened.
- **`sum()`, `max()`, `min()`**: Python functions that add up, find the biggest and find the smallest value of a list.
