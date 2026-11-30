---
title: Big O notation
status: published
description: Describe how an algorithm's work grows with its input using Big O, recognise the common classes, know the cost of Python's everyday operations, and use this to make code scale.
objectives:
  - "Describe the growth of an algorithm with Big O notation"
  - "Recognise O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ) in code"
  - "Use the costs of common Python operations to spot and fix slow code"
---
Timing code tells you how fast it is on one computer with one input. Computer scientists also want a way to describe how the work **grows** as the input grows, independent of the machine. That is what **Big O notation** does.

## The idea

Big O describes the work an algorithm does as a function of the input size `n`, keeping only the part that dominates when `n` is large, and ignoring constant factors:

- a loop over the input that does a fixed amount of work per item: about `3n + 2` steps → **O(n)**;
- a loop inside a loop over the input: about `n²/2` steps → **O(n²)**;
- halving the input each step: about `log₂ n` steps → **O(log n)**.

Constant factors matter in practice, but when `n` grows the dominant term overwhelms them. An O(n) algorithm that is 10 times slower per step still beats an O(n²) algorithm once n is a few hundred.

## The common classes

| Big O | Name | Example | Steps for n = 1,000,000 |
|---|---|---|---|
| O(1) | constant | dictionary lookup, `list.append` | 1 |
| O(log n) | logarithmic | binary search | ~20 |
| O(n) | linear | `sum`, `max`, linear search, `x in list` | 1,000,000 |
| O(n log n) | linearithmic | `sorted`, merge sort | ~20,000,000 |
| O(n²) | quadratic | comparing every pair | 10¹² (hours) |
| O(2ⁿ) | exponential | naïve recursive Fibonacci, trying every subset | impossible beyond n ≈ 50 |

## Reading Big O from code

```python run
def first(items):                     # O(1): one step, whatever the size
    return items[0]

def total(items):                     # O(n): one pass
    t = 0
    for x in items:
        t += x
    return t

def count_pairs_equal(items):         # O(n²): every pair
    n = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                n += 1
    return n

def halvings(n):                      # O(log n): the input halves each step
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

print(first([4, 5]), total(range(10)), count_pairs_equal([1, 2, 1, 1]), halvings(1_000_000))
```

Rules of thumb: sequential steps add (O(n) + O(n) is still O(n)); nested loops multiply (O(n) × O(n) = O(n²)); and watch out for hidden loops inside a single line.

## Hidden costs in Python

Some lines that look like one step are really loops:

| Operation | Cost |
|---|---|
| `lst[i]`, `lst.append(x)`, `lst.pop()` | O(1) |
| `x in lst`, `lst.index(x)`, `lst.count(x)`, `lst.remove(x)` | O(n) |
| `lst.insert(0, x)`, `lst.pop(0)` | O(n): every other item moves |
| `x in a_set`, `d[key]`, `d[key] = v` | O(1) on average |
| `sorted(lst)`, `lst.sort()` | O(n log n) |
| `s1 + s2` (strings or lists) | O(length of the result) |

So this innocent loop is O(n²), because `x in seen_list` is itself O(n):

```python run
import time

def unique_slow(items):
    seen = []
    for x in items:
        if x not in seen:          # O(n) inside an O(n) loop
            seen.append(x)
    return seen

def unique_fast(items):
    seen, result = set(), []
    for x in items:
        if x not in seen:          # O(1)
            seen.add(x)
            result.append(x)
    return result

data = list(range(5000)) * 2
for f in (unique_slow, unique_fast):
    t = time.perf_counter(); f(data)
    print(f"{f.__name__}: {(time.perf_counter() - t) * 1000:.1f} ms")
```

## Space

Big O also describes **memory**. `unique_fast` uses O(n) extra memory for its set; a generator pipeline uses O(1) extra memory however long its input. Algorithms often trade one for the other.

## Best, worst, average

Linear search finds the first item in one step (best case) and a missing item in n steps (worst case). Unless stated otherwise, Big O usually describes the **worst case**, because that is what you must be prepared for.

````exercise
title: Make it scale
prompt: |
  `common_customers(a, b)` returns the customers who appear in both lists, in the order of `a`, without duplicates. The version in the starter is correct but O(n²) (and worse, because of the `not in result` check). Rewrite it to run in O(n) using sets, keeping exactly the same results. It must handle two lists of 40,000 customers within the time limit.
starter: |
  def common_customers(a, b):
      result = []
      for c in a:
          if c in b and c not in result:
              result.append(c)
      return result
solution: |
  def common_customers(a, b):
      in_b = set(b)
      seen, result = set(), []
      for c in a:
          if c in in_b and c not in seen:
              seen.add(c)
              result.append(c)
      return result
tests: |
  check(common_customers(["ada", "alan", "ada", "grace"], ["grace", "ada", "linus"]) == ["ada", "grace"], "Keep the order of a, without duplicates.")
  check(common_customers([], ["x"]) == [] and common_customers(["x"], []) == [], "Empty inputs give an empty result.")
  a = [f"c{i}" for i in range(40_000)]
  b = [f"c{i}" for i in range(20_000, 60_000)]
  r = common_customers(a, b)
  check(len(r) == 20_000 and r[0] == "c20000" and r[-1] == "c39999", "With 40,000 customers each, the result should be the 20,000 shared ones.")
hints:
  - "Turn `b` into a set once, before the loop."
  - "Track the customers already added in another set, instead of checking the result list."
````

````exercise
title: Count the steps
prompt: |
  Write three functions that return how many times their loop body runs for a given `n`, and set `ANSWERS` to the Big O class of each, as text.

  - `steps_linear(n)`: a loop `for i in range(n)`;
  - `steps_quadratic(n)`: a loop `for i in range(n)` containing `for j in range(n)`;
  - `steps_log(n)`: repeatedly halve `n` with `n //= 2` while `n > 1`.

  `ANSWERS = {"steps_linear": "O(n)", ...}` using the strings `"O(1)"`, `"O(log n)"`, `"O(n)"`, `"O(n log n)"` or `"O(n²)"`.
starter: |
  def steps_linear(n):
      pass

  def steps_quadratic(n):
      pass

  def steps_log(n):
      pass

  ANSWERS = {}
solution: |
  def steps_linear(n):
      count = 0
      for i in range(n):
          count += 1
      return count

  def steps_quadratic(n):
      count = 0
      for i in range(n):
          for j in range(n):
              count += 1
      return count

  def steps_log(n):
      count = 0
      while n > 1:
          n //= 2
          count += 1
      return count

  ANSWERS = {"steps_linear": "O(n)", "steps_quadratic": "O(n²)", "steps_log": "O(log n)"}
tests: |
  check(steps_linear(10) == 10 and steps_linear(1000) == 1000, "steps_linear(n) should be n.")
  check(steps_quadratic(10) == 100 and steps_quadratic(30) == 900, "steps_quadratic(n) should be n × n.")
  check(steps_log(1) == 0 and steps_log(8) == 3 and steps_log(1_000_000) == 19, "steps_log(8) should be 3; steps_log(1,000,000) is 19.")
  check(ANSWERS.get("steps_linear") == "O(n)", "steps_linear grows linearly: O(n).")
  check(ANSWERS.get("steps_quadratic") in ("O(n²)", "O(n^2)"), "steps_quadratic grows with the square of n: O(n²).")
  check(ANSWERS.get("steps_log") == "O(log n)", "Halving gives O(log n).")
hints:
  - "Each function counts how many times its innermost line runs."
  - "Doubling n doubles the linear count, quadruples the quadratic count, and adds just 1 to the halving count."
````

```quiz
- q: "What is the Big O of `if x in my_list:` inside `for x in other_list:` (both of length n)?"
  options:
    - "O(n)"
    - "O(n²)"
    - "O(log n)"
  answer: 1
  explain: "x in list is O(n), done n times."
- q: "Which grows slowest as n gets large?"
  options:
    - "O(n)"
    - "O(log n)"
    - "O(n log n)"
  answer: 1
  explain: "log n barely grows: about 20 for a million, 30 for a billion."
- q: "Why are constant factors dropped in Big O?"
  options:
    - "They are always 1"
    - "For large n, the growth rate dominates any constant factor"
    - "Python ignores them"
  answer: 1
  explain: "Big O compares how work scales, not exact speed on one machine."
```

## Key ideas

- Big O describes how work (or memory) grows with input size, keeping the dominant term.
- Know the ladder: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).
- Nested loops multiply; watch hidden loops such as `in` on a list or `insert(0, ...)`.
- Swapping a list for a set or dict often turns O(n²) into O(n).
