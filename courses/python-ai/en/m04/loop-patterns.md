---
title: Counting, summing and searching
status: published
description: Learn the handful of loop patterns behind most programs, counting, summing, averaging, finding the largest and searching, then meet the built-ins that do them for you.
objectives:
  - "Recognise and write the count, sum, maximum and search patterns"
  - "Use a flag variable to check that every item meets a rule"
  - "Know when a built-in such as sum() or max() does the job"
---
Most loops you will ever write are one of a few patterns. Learn to recognise them and many problems become "oh, that is just a maximum loop".

The examples use one list of daily step counts:

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
print(len(steps), "days")
```

## Count: how many match?

Start a counter at 0 and add 1 for each item that matches:

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
active_days = 0
for s in steps:
    if s >= 10000:
        active_days += 1
print(f"{active_days} days with 10,000 steps or more")
```

## Sum and average

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
total = 0
for s in steps:
    total += s
average = total / len(steps)
print(f"Total {total:,}, average {average:,.0f} a day")
```

## Maximum: the best so far

Keep the best value seen so far, and replace it whenever something better comes along. Start with the **first item**, not with 0, so the pattern also works when every value is negative:

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
best = steps[0]
for s in steps:
    if s > best:
        best = s
print("Best day:", best)
```

To remember *where* the best was, track its position too, using `enumerate`:

```python run
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
best_i = 0
for i, s in enumerate(steps):
    if s > steps[best_i]:
        best_i = i
print(f"Best day: {days[best_i]} with {steps[best_i]:,} steps")
```

## Search: is there one? Are they all?

To check that **every** item meets a rule, start by assuming yes, and change your mind on the first counter-example. A variable used like this is called a **flag**:

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
every_day_over_5000 = True
for s in steps:
    if s <= 5000:
        every_day_over_5000 = False
        break        # one counter-example is enough
print(every_day_over_5000)
```

## The built-ins

Python has built-in functions for the most common patterns. Now that you know what they do inside, use them:

```python run
steps = [8200, 11050, 4300, 9900, 12400, 7600, 10100]
print(sum(steps), max(steps), min(steps), len(steps))
print(any(s > 12000 for s in steps))    # is there one?
print(all(s > 5000 for s in steps))     # are they all?
```

`any` and `all` use a **generator expression**, a compact loop you will study with comprehensions in the next module. Knowing the hand-written patterns still matters: real problems often need a twist that no built-in offers, such as "the longest run of active days".

```exercise
title: Weather report
prompt: |
  Given a week of midday temperatures, compute **without** using `max`, `min` or `sum` (write the loops yourself):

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
  - "Start both `warmest` and `coldest` at `temps[0]`."
  - "One loop can do all three jobs: an `if` for the warmest, an `if` for the coldest, and `total += t`."
```

```exercise
title: All checked in?
prompt: |
  Each passenger's status is `"in"` (checked in) or `"out"`. Use a **flag** and a loop to set `all_in` to `True` only if every passenger has checked in; also count how many are still out in `missing`. Print:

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
hints:
  - "Start with `all_in = True` and `missing = 0`."
  - "Do not `break` this time: you still need to count everyone who is out."
```

```quiz
- q: "Why does a maximum loop start with `best = items[0]` rather than `best = 0`?"
  options:
    - "It is faster"
    - "So it works when every value is negative"
    - "Because 0 is not allowed"
  answer: 1
  explain: "If every value were below 0, starting at 0 would wrongly report 0 as the maximum."
- q: "What does `any(x > 10 for x in nums)` answer?"
  options:
    - "Are all the numbers over 10?"
    - "Is at least one number over 10?"
    - "How many numbers are over 10?"
  answer: 1
  explain: "any() is True as soon as one item matches."
- q: "To check that every item meets a rule, a flag should start as…"
  options:
    - "`True`, and become False at the first counter-example"
    - "`False`, and become True at the first match"
  answer: 0
  explain: "Assume yes, and one counter-example is enough to change your mind."
```

## Key ideas

- **Count**: a counter plus an `if`. **Sum**: an accumulator. **Average**: sum ÷ count.
- **Maximum/minimum**: keep the best so far, starting from the first item.
- **Search**: a flag, and often a `break`.
- `len`, `sum`, `max`, `min`, `any` and `all` do the common cases for you.
