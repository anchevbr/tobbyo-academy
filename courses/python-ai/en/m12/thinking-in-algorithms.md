---
title: Thinking in algorithms
status: published
description: What an algorithm is, how to design one by breaking a problem down, how to check it with examples and edge cases, and why the choice of algorithm can matter more than the computer.
objectives:
  - "Describe an algorithm precisely, before writing code"
  - "Design algorithms by decomposing problems and solving small cases first"
  - "Compare two correct algorithms by how much work they do"
---
An **algorithm** is a precise, step-by-step method for solving a problem: precise enough that a machine can follow it without judgement. You have written dozens already: finding a maximum, merging intervals, binary search in the guessing game. This module looks at algorithms directly, because the choice of method often matters more than the speed of the computer.

## From problem to steps

Take a real question: *are any two of these transactions duplicates?* Before typing any code, describe the method in plain language:

1. Look at each transaction in turn.
2. Compare it with every transaction after it.
3. If two match, the answer is yes. If you finish without a match, the answer is no.

That description is the algorithm. The code is a translation:

```python run
def has_duplicates_pairs(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

print(has_duplicates_pairs([12.5, 8.0, 3.2, 8.0]))
print(has_duplicates_pairs([1, 2, 3]))
```

## A better idea

Here is a different method for the same problem: remember every item you have seen in a set, and stop as soon as one comes up again.

```python run
def has_duplicates_seen(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

print(has_duplicates_seen([12.5, 8.0, 3.2, 8.0]))
print(has_duplicates_seen([1, 2, 3]))
```

Both are correct. Now measure them on bigger inputs:

```python run
import time

def has_duplicates_pairs(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def has_duplicates_seen(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

for n in [500, 1000, 2000]:
    data = list(range(n))              # no duplicates: the worst case for both
    t0 = time.perf_counter(); has_duplicates_pairs(data); t1 = time.perf_counter()
    has_duplicates_seen(data); t2 = time.perf_counter()
    print(f"n={n:>5}: pairs {1000 * (t1 - t0):7.1f} ms   seen {1000 * (t2 - t1):5.2f} ms")
```

Each time `n` doubles, the pairs method takes about **four times** as long, because it compares every item with every other: about n²/2 comparisons. The set method takes about **twice** as long, because it looks at each item once. For a million transactions, that is the difference between a fraction of a second and many hours. No faster computer closes that gap; a better algorithm does.

## Designing algorithms

A few strategies cover a surprising share of problems:

- **Solve small cases by hand** first: what is the answer for 0 items, 1 item, 2 items? The pattern often reveals the method.
- **Decompose**: split the problem into steps you already know how to do (parse, then group, then sort).
- **Reuse known patterns**: counting, maximum, search, merge, the "seen set". Most new problems are old ones in disguise.
- **Trade memory for time**: the set used extra memory to save an enormous amount of time. This trade is everywhere.

## Checking an algorithm

Before trusting an algorithm, walk it through by hand on a small example, then test it on the **edge cases**: empty input, one item, all items equal, items already sorted, items in reverse. Most algorithm bugs live there.

````exercise
title: The first repeated character
prompt: |
  Write `first_repeat(text)` that returns the first character that appears for the **second** time while reading left to right, or `None` if no character repeats. For `"swiss"` it is `"s"` (positions 0 and 3); for `"abcdeb"` it is `"b"`.

  Use the "seen set" idea, so that the function reads the text only once.
starter: |
  def first_repeat(text):
      pass
solution: |
  def first_repeat(text):
      seen = set()
      for ch in text:
          if ch in seen:
              return ch
          seen.add(ch)
      return None
tests: |
  for text, want in [("swiss", "s"), ("abcdeb", "b"), ("abc", None), ("", None), ("aa", "a"), ("abba", "b")]:
      check(first_repeat(text) == want, "first_repeat({!r}) should be {!r}.".format(text, want))
  import time
  big = "".join(chr(0x4E00 + i) for i in range(20000)) + "x" + "x"
  t = time.perf_counter(); r = first_repeat(big); took = time.perf_counter() - t
  check(r == "x" and took < 5.0, "first_repeat should be fast on long text: use a set of characters already seen.")
hints:
  - "Keep a set of the characters you have already read."
  - "The first character that is already in the set is the answer."
````

````exercise
title: Pairs that sum to a target
prompt: |
  Write `has_pair(numbers, target)` that returns `True` if two **different positions** in the list hold numbers adding up to `target`. A double loop works but is slow for big lists; make it fast by remembering, for each number, which value would complete the pair.

  `has_pair([3, 9, 4, 7], 11)` is `True` (4 + 7); `has_pair([5], 10)` is `False` (a number cannot pair with itself).
starter: |
  def has_pair(numbers, target):
      for i in range(len(numbers)):
          for j in range(i + 1, len(numbers)):
              if numbers[i] + numbers[j] == target:
                  return True
      return False
solution: |
  def has_pair(numbers, target):
      seen = set()
      for n in numbers:
          if target - n in seen:
              return True
          seen.add(n)
      return False
tests: |
  for nums, target, want in [([3, 9, 4, 7], 11, True), ([5], 10, False), ([5, 5], 10, True), ([], 0, False), ([1, 2, 3], 7, False), ([-2, 8], 6, True)]:
      check(has_pair(nums, target) is want, "has_pair({}, {}) should be {}.".format(nums, target, want))
  import time
  big = list(range(0, 400_000, 2))
  t = time.perf_counter(); r = has_pair(big, 3); took = time.perf_counter() - t
  check(r is False and took < 5.0, "has_pair should handle 200,000 numbers quickly: use a set instead of a double loop.")
hints:
  - "For each number n, the partner you need is `target - n`."
  - "Check whether the partner is in a set of numbers seen so far, then add n to the set."
````

```quiz
- q: "An algorithm compares every item with every other item. The input grows from 1,000 to 10,000 items. Roughly how much longer does it take?"
  options:
    - "10 times"
    - "100 times"
    - "1,000 times"
  answer: 1
  explain: "The number of pairs grows with the square of n: 10× more items, about 100× more work."
- q: "What did the faster duplicate check trade for its speed?"
  options:
    - "Correctness"
    - "Extra memory, for the set of seen items"
    - "Readability"
  answer: 1
  explain: "Trading memory for time is one of the most common algorithm design moves."
```

## Key ideas

- An algorithm is a precise method; describe it in words before writing code.
- Two correct algorithms can differ enormously in the work they do as the input grows.
- Design by trying small cases, decomposing and reusing known patterns; trade memory for time.
- Check algorithms by hand and on the edge cases.
