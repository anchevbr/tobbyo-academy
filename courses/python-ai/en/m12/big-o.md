---
title: Big O notation
status: published
description: Describe how the work of an algorithm grows with its input using Big O, learn the common growth classes from O(1) to O(2ⁿ), read Big O from code, and spot the hidden loops that make programs slow.
objectives:
  - "Explain what Big O describes, and why it ignores small details"
  - "Recognise O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ)"
  - "Read the Big O of code from its loops, including hidden ones"
  - "Turn slow code into fast code by choosing better data structures"
---
Here is a question to ask about any job: **what happens if it gets twice as big?**

- Switching on the lights in your classroom takes the same time whether 10 or 20 pupils are in it.
- Handing out one worksheet to each pupil takes **twice** as long for twice as many pupils.
- If every pupil shakes hands with every other pupil, twice as many pupils means about **four times** as many handshakes.
- Finding a word in a dictionary twice as thick takes just **one** more step of opening it in the middle.

These four jobs **grow** in different ways. Computer scientists have a short way to write how the work of an algorithm grows as its input grows. It is called **Big O notation**, and it is how programmers talk about speed without needing a stopwatch. In this lesson you will learn to read it, write it, and spot slow code before it causes trouble.

## Why not just use a stopwatch?

You can time a program, as you have done in this module. But a time depends on the computer, on what else it is doing, and on the exact input. "0.3 seconds" on a fast laptop could be 3 seconds on an old phone. And it does not tell you what happens on **bigger** inputs, which is what really matters.

Big O answers a different question: as the input size **n** grows, how does the **number of steps** grow? That is the same on every computer.

## Keep only what matters when n is big

Imagine an algorithm that takes 3n + 5 steps for n items: 3 steps per item, plus 5 steps to get started. For n = 1,000,000, that is 3,000,005 steps. The `+ 5` makes no difference at all, so Big O drops it. And the `3`? A computer that is 3 times faster would remove it too, so Big O drops it as well. What is left is the important part: the work grows **in step with n**. We write that as **O(n)**, said "oh of n" or "order n".

Big O keeps only the **biggest** part and throws away the constant numbers:

| Exact number of steps | Biggest part | Big O |
|---|---|---|
| 3n + 5 | 3n | O(n) |
| n × n ÷ 2 + n | n × n ÷ 2 | O(n²) |
| 7 | 7 | O(1) |
| 2 × log₂ n + 4 | 2 × log₂ n | O(log n) |
| n × log₂ n + 100n | n × log₂ n | O(n log n) |

Why can we throw these away? Because when n is big, the biggest part wins by far. For n = 1,000,000, n × n ÷ 2 is 500,000,000,000, and the extra n is only 1,000,000 of that: less than a crumb. An O(n) algorithm that is 10 times slower per step still beats an O(n²) one as soon as n is more than a few dozen.

## The common growth classes

Almost every algorithm you will meet belongs to one of these classes. They are listed from the **best** (the work grows slowest) to the **worst** (the work grows fastest):

| Big O | Name | When n doubles, the steps... | Everyday example | Python example |
|---|---|---|---|---|
| O(1) | constant | stay the same | switching on the lights | `d[key]`, `items[0]`, `x in a_set` |
| O(log n) | logarithmic | go up by one | finding a word in a dictionary | binary search |
| O(n) | linear | double | handing out worksheets | `sum`, `max`, `x in a_list` |
| O(n log n) | "n log n" | a bit more than double | sorting papers with merge sort | `sorted`, merge sort |
| O(n²) | quadratic | multiply by 4 | everyone shakes everyone's hand | comparing every pair |
| O(2ⁿ) | exponential | are **squared** | trying every combination of a lock | slow recursive Fibonacci |

Here are the real step counts, worked out in Python:

```python run
import math

print(f"{'n':>7} {'log n':>6} {'n':>9} {'n log n':>11} {'n²':>15}")
for n in [10, 100, 1_000, 10_000, 1_000_000]:
    log_n = round(math.log2(n))
    print(f"{n:>7,} {log_n:>6} {n:>9,} {round(n * math.log2(n)):>11,} {n * n:>15,}")
```

And 2ⁿ? For n = 10 it is 1,024. For n = 100, it is a number with 31 digits: far more steps than any computer could do before the Sun burns out. Exponential algorithms are only usable for tiny inputs.

## Reading Big O from code

You can usually work out the Big O of a function by looking at its loops:

```python run
def first(items):                    # O(1): one step, whatever the size
    return items[0]

def total(items):                    # O(n): one pass over the items
    result = 0
    for x in items:
        result += x
    return result

def count_equal_pairs(items):        # O(n²): a loop inside a loop
    count = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                count += 1
    return count

def halvings(n):                     # O(log n): n halves every step
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

print(first([4, 5]), total([1, 2, 3]), count_equal_pairs([1, 2, 1, 1]), halvings(1_000_000))
```

Three simple rules:

1. **Steps one after another add up**, and the biggest wins. A loop over the items, then another loop over the items: O(n) + O(n) = O(2n), which is still **O(n)**.
2. **Loops inside loops multiply.** A loop over n items, with a loop over n items inside it: O(n) × O(n) = **O(n²)**.
3. **Halving (or doubling) every step gives O(log n).**

Look at this function, which checks whether any two items add up to a target:

```python run
def has_pair_sum(items, target):
    for a in items:
        for b in items:
            if a + b == target:
                return True
    return False

print(has_pair_sum([3, 9, 4], 13))
```

For each of the n items, the inner loop goes through all n items again: n × n steps in the worst case. So it is **O(n²)**. (It also has a bug: it lets an item pair with itself. The first lesson of this module showed a correct O(n) version.)

## Best case and worst case

Linear search finds the first item in 1 step (its **best case**), and needs n steps for a missing item (its **worst case**). Which one does Big O describe? Unless someone says otherwise, Big O describes the **worst case**. That is what you must be ready for: a program that is usually fast but sometimes takes an hour is a slow program.

## Hidden loops

Here is a trap. Some single lines of Python are really loops in disguise. This line looks like one step:

```text
if name in names:
```

But if `names` is a **list**, Python checks the names one by one: that is O(n). Put it inside a loop over n items, and the function is O(n²), even though you only wrote one `for`. Here are the costs of some common operations:

| Operation | Cost | Why |
|---|---|---|
| `items[i]`, `items.append(x)`, `items.pop()` | O(1) | goes straight to the end or to one position |
| `x in items`, `items.index(x)`, `items.count(x)`, `items.remove(x)` | O(n) | checks the items one by one |
| `items.insert(0, x)`, `items.pop(0)` | O(n) | every other item has to move along one place |
| `x in a_set`, `d[key]`, `d[key] = value` | O(1) | jumps straight to the right place (a hash) |
| `sorted(items)`, `items.sort()` | O(n log n) | Timsort |
| `min(items)`, `max(items)`, `sum(items)` | O(n) | looks at every item once |

Watch what one hidden loop does. Both functions below remove the repeated items from a list, keeping the first of each. The only difference is a list or a set for `seen`:

```python run
import time

def unique_slow(items):
    seen = []
    result = []
    for x in items:
        if x not in seen:       # O(n) inside the loop: O(n²) in total
            seen.append(x)
            result.append(x)
    return result

def unique_fast(items):
    seen = set()
    result = []
    for x in items:
        if x not in seen:       # O(1) inside the loop: O(n) in total
            seen.add(x)
            result.append(x)
    return result

data = list(range(5000)) * 2
for f in (unique_slow, unique_fast):
    start = time.perf_counter()
    f(data)
    print(f"{f.__name__}: {1000 * (time.perf_counter() - start):.1f} ms")
```

Changing **one word**, from a list to a set, turns O(n²) into O(n). This is the most common speed fix in real Python programs.

## Memory has a Big O too

Big O can also describe **memory**. `unique_fast` keeps a set that can grow to n items: O(n) extra memory. A generator pipeline from Module 11 holds one record at a time: O(1) extra memory, however long its input. As you saw in the first lesson, algorithms often **trade** memory for time.

## Common mistakes

**Counting `for` keywords only.** Hidden loops, like `in` on a list, `.count`, `.index` or `.pop(0)`, count too.

**Thinking O(n) always beats O(n²).** For 10 items, either is fine. Big O is about what happens when the input gets **big**.

**Keeping the small parts.** O(2n + 3) is just O(n). O(n² + n) is just O(n²).

**Forgetting that Big O means the worst case.** "It is usually fast" is not enough if the worst case takes hours.

## Your turn

```exercise
title: Count the steps
prompt: |
  Write three functions that return how many times their loop body runs, for a given `n`, and set `ANSWERS` to the Big O class of each, as text.

  - `steps_linear(n)`: one loop, `for i in range(n)`.
  - `steps_quadratic(n)`: a loop `for i in range(n)` with `for j in range(n)` inside it.
  - `steps_log(n)`: halve `n` with `n = n // 2`, again and again, while `n > 1`.

  Then write `ANSWERS = {"steps_linear": ..., "steps_quadratic": ..., "steps_log": ...}`, using the strings `"O(1)"`, `"O(log n)"`, `"O(n)"`, `"O(n log n)"` or `"O(n²)"`.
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
          n = n // 2
          count += 1
      return count

  ANSWERS = {"steps_linear": "O(n)", "steps_quadratic": "O(n²)", "steps_log": "O(log n)"}
tests: |
  check(steps_linear(10) == 10 and steps_linear(1000) == 1000, "steps_linear(n) should be n.")
  check(steps_quadratic(10) == 100 and steps_quadratic(30) == 900, "steps_quadratic(n) should be n × n.")
  check(steps_log(1) == 0 and steps_log(8) == 3 and steps_log(1_000_000) == 19, "steps_log(8) should be 3, and steps_log(1_000_000) should be 19.")
  check(ANSWERS.get("steps_linear") == "O(n)", "steps_linear grows in step with n: O(n).")
  check(ANSWERS.get("steps_quadratic") in ("O(n²)", "O(n^2)"), "steps_quadratic grows with n × n: O(n²).")
  check(ANSWERS.get("steps_log") == "O(log n)", "Halving gives O(log n).")
hints:
  - "Each function counts how many times its innermost line runs."
  - "When n doubles, the linear count doubles, the quadratic count multiplies by 4, and the halving count goes up by just 1."
```

```exercise
title: Spot the hidden loop
prompt: |
  `word_counts(words)` returns a dictionary from each word to how many times it appears. The starter looks like one short line, but `words.count(w)` walks through the whole list for **every** word: that is O(n²).

  Rewrite it in O(n): go through the list once, adding 1 to each word's count in a dictionary (you may use `collections.Counter`). The results must stay the same, and it must handle 20,000 words in well under a second. Do not use `.count(`.
starter: |
  def word_counts(words):
      return {w: words.count(w) for w in words}
solution: |
  def word_counts(words):
      counts = {}
      for w in words:
          counts[w] = counts.get(w, 0) + 1
      return counts
tests: |
  check(word_counts(["a", "b", "a", "c", "a"]) == {"a": 3, "b": 1, "c": 1}, "word_counts(['a', 'b', 'a', 'c', 'a']) should be {'a': 3, 'b': 1, 'c': 1}.")
  check(word_counts([]) == {}, "An empty list gives an empty dictionary.")
  check(".count(" not in source, "Do not use .count(: it is a hidden loop.")
  import time
  big = [f"w{i % 5000}" for i in range(20_000)]
  start = time.perf_counter(); result = word_counts(big); took = time.perf_counter() - start
  check(dict(result) == {f"w{i}": 4 for i in range(5000)} and took < 1.0, "word_counts should handle 20,000 words quickly, in one pass.")
hints:
  - "Start with counts = {}."
  - "For each word: counts[w] = counts.get(w, 0) + 1."
```

```exercise
title: Make it scale
prompt: |
  `common_customers(a, b)` returns the customers who appear in **both** lists, in the order of `a`, without repeats. The starter is correct, but `c in b` and `c not in result` are both hidden loops, so it is O(n²).

  Rewrite it in O(n) using sets, with exactly the same results. It must handle two lists of 40,000 customers within the time limit.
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
      seen = set()
      result = []
      for c in a:
          if c in in_b and c not in seen:
              seen.add(c)
              result.append(c)
      return result
tests: |
  check(common_customers(["mia", "leo", "mia", "ava"], ["ava", "mia", "sam"]) == ["mia", "ava"], "Keep the order of a, without repeats: ['mia', 'ava'].")
  check(common_customers([], ["x"]) == [] and common_customers(["x"], []) == [], "Empty lists give an empty result.")
  a = [f"c{i}" for i in range(40_000)]
  b = [f"c{i}" for i in range(20_000, 60_000)]
  result = common_customers(a, b)
  check(len(result) == 20_000 and result[0] == "c20000" and result[-1] == "c39999", "With 40,000 customers in each list, the result should be the 20,000 shared ones.")
hints:
  - "Turn b into a set once, before the loop."
  - "Keep the customers already added in a second set, instead of searching the result list."
```

````exercise
title: Fast Fibonacci
prompt: |
  The Fibonacci numbers start 0, 1, and each next one is the sum of the two before: 0, 1, 1, 2, 3, 5, 8, 13, ... The famous recursive version is very short:

  ```text
  def fib(n):
      if n < 2:
          return n
      return fib(n - 1) + fib(n - 2)
  ```

  But each call makes two more calls, so the work roughly doubles every time `n` goes up by 1: about O(2ⁿ). `fib(100)` would never finish.

  Write `fib(n)` with a **loop** instead, keeping just the last two numbers, so it is O(n). `fib(10)` is `55`, and `fib(100)` must come back instantly.
starter: |
  def fib(n):
      pass
solution: |
  def fib(n):
      previous, current = 0, 1
      for _ in range(n):
          previous, current = current, previous + current
      return previous
tests: |
  want = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
  for n, value in enumerate(want):
      check(fib(n) == value, "fib({}) should be {}.".format(n, value))
  check(fib(100) == 354224848179261915075, "fib(100) should be 354224848179261915075.")
  check(fib(1000) % 1000 == 875, "fib(1000) should come back quickly too.")
hints:
  - "Keep two numbers: previous = 0 and current = 1."
  - "Repeat n times: previous, current = current, previous + current."
  - "At the end, previous is fib(n)."
````

```quiz
- q: "What is the Big O of a function with a loop over n items, and another loop over n items inside it?"
  options:
    - "O(n)"
    - "O(2n)"
    - "O(n²)"
  answer: 2
  explain: "Loops inside loops multiply: n × n."
- q: "An algorithm takes 5n + 20 steps. What is its Big O?"
  options:
    - "O(5n + 20)"
    - "O(n)"
    - "O(20)"
  answer: 1
  explain: "Keep only the biggest part, and drop the constant numbers."
- q: "When n doubles, which kind of algorithm needs only about one more step?"
  options:
    - "O(log n)"
    - "O(n)"
    - "O(n²)"
  answer: 0
  explain: "One more halving brings 2n back down to n."
- q: "What is the Big O of `for x in a: if x in b: ...`, where `a` and `b` are both lists of n items?"
  options:
    - "O(n)"
    - "O(n²)"
    - "O(log n)"
  answer: 1
  explain: "x in b is a hidden O(n) loop, done n times. Making b a set turns it into O(n)."
- q: "Which of these is O(1)?"
  options:
    - "`x in a_list`"
    - "`d[key]` on a dictionary"
    - "`sorted(items)`"
  answer: 1
  explain: "A dictionary jumps straight to the key. x in a list is O(n), and sorting is O(n log n)."
- q: "Unless someone says otherwise, which case does Big O describe?"
  options:
    - "The best case"
    - "The worst case"
    - "Only lists of 10 items"
  answer: 1
  explain: "You must be ready for the worst case."
```

## Key ideas

- **Big O** describes how the number of steps grows as the input size n grows. It keeps the biggest part and drops constant numbers.
- From best to worst: **O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)**. Ask "what happens when n doubles?".
- Steps one after another add (the biggest wins); loops inside loops multiply; halving gives log n.
- Watch for **hidden loops**: `in`, `.count`, `.index`, `.remove` and `.pop(0)` on a list are all O(n).
- Swapping a list for a set or a dictionary often turns O(n²) into O(n).
- Big O usually means the **worst case**, and it can describe memory too.

## New words

- **Big O notation**: a way of writing how the work of an algorithm grows with the size of its input, such as O(n).
- **Constant time, O(1)**: the same number of steps whatever the size.
- **Linear time, O(n)**: steps that grow in step with the input.
- **Quadratic time, O(n²)**: steps that grow with the square of the input.
- **Exponential time, O(2ⁿ)**: steps that double every time the input grows by one.
- **Hidden loop**: a single operation that secretly goes through a whole collection.
