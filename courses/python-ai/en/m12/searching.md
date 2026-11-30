---
title: Searching
status: published
description: Find things in a list one by one with linear search, and in a sorted list by halving with binary search. Count the steps, use the bisect module, and choose sets and dictionaries for fast lookups.
objectives:
  - "Write linear search, and count its steps in the best and worst case"
  - "Explain why binary search needs sorted data, and why it is so fast"
  - "Write binary search correctly, and use the bisect module"
  - "Choose between a list, a set and a dictionary for lookups"
---
Your friend writes a number between 1 and 100 on a piece of paper, and you have to guess it. After each guess, they say "higher", "lower" or "yes!". What is your first guess?

If you guess 1, then 2, then 3, you might need 100 guesses. A smart player guesses **50** first. Whatever the answer, half of the numbers are gone in one go. Then 25 or 75, and so on. You built this game in Module 4, and the smart way never needs more than 7 guesses.

These two ways of playing are two famous **search algorithms**. The first is called **linear search**, the second **binary search**. Searching is the most common job programs do: find the customer, the product, the next bus, the word. In this lesson you will learn both methods, see exactly why one is so much faster, and learn when you do not need to search at all.

## Linear search: one by one

When the items are in no particular order, the only way to find something is to look at every item, one after another, until you find it. Like looking for your friend in a queue by checking each face from the front:

```python run
def linear_search(items, target):
    for position, item in enumerate(items):
        if item == target:
            return position
    return -1

cities = ["Paris", "Tokyo", "Lima", "Cairo", "Oslo", "Delhi", "Sydney"]
print(linear_search(cities, "Cairo"))
print(linear_search(cities, "Rome"))
```

The function gives back the **position** of the item, or `-1` if it is not there (a common signal for "not found", because -1 can never be a real position).

How many items does it check? It depends on where the target is:

| Case | Example | Items checked |
|---|---|---|
| **best case** | the target is first | 1 |
| **worst case** | the target is last, or missing | all n |
| on average | the target is somewhere in the middle | about n ÷ 2 |

So for a list of a million items, a missing item means a million checks. This is what Python does when you write `target in my_list`, `my_list.index(target)` or `my_list.count(target)`: they all walk through the list one by one.

## Binary search: halve it every time

If the items are **sorted**, you can play the smart game. Look at the **middle** item:

- If it is the target, you are done.
- If the target is **bigger**, it can only be in the right half: forget the left half.
- If the target is **smaller**, it can only be in the left half: forget the right half.

Then do the same with the half that is left, and again, and again, until you find the target or nothing is left.

Let us trace a search for 23 in this sorted list of 9 numbers. `low` and `high` mark the part of the list where the target could still be:

```text
position:  0   1   2   3   4   5   6   7   8
value:     2   5   8  12  16  23  38  56  72
```

| Step | low | high | middle = (low + high) // 2 | value there | Decision |
|---|---|---|---|---|---|
| 1 | 0 | 8 | 4 | 16 | 23 is bigger: low = 5 |
| 2 | 5 | 8 | 6 | 38 | 23 is smaller: high = 5 |
| 3 | 5 | 5 | 5 | 23 | found it, at position 5 |

Three steps instead of six. Here is the algorithm in Python:

```python run
def binary_search(items, target):
    low = 0
    high = len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        if items[middle] == target:
            return middle
        if items[middle] < target:
            low = middle + 1      # the target can only be to the right
        else:
            high = middle - 1     # the target can only be to the left
    return -1

numbers = [2, 5, 8, 12, 16, 23, 38, 56, 72]
print(binary_search(numbers, 23))
print(binary_search(numbers, 20))
```

When the target is missing, `low` and `high` cross over (`low` becomes bigger than `high`), the loop stops, and the function returns `-1`.

### Why it must be sorted

Binary search throws away half the list after **one** look. That is only safe if everything on the left of the middle is smaller and everything on the right is bigger. In an unsorted list, the target could be anywhere, and throwing away half of it might throw away the target. So: **binary search only works on sorted data.** On unsorted data it does not crash; it just gives wrong answers, which is worse.

## How fast is halving?

Each step cuts the list in half. So the question "how many steps for n items?" is the same as "how many times can I halve n before only 1 is left?":

- in words: keep halving until one item is left, and count the halvings;
- in numbers: 1,000,000 → 500,000 → 250,000 → ... → 1 takes about **20** halvings, because 2 × 2 × ... × 2 with 20 twos (written 2²⁰) is 1,048,576, just over a million;
- in Python, the `math` module can work it out for you:

```python run
import math

for n in [100, 1_000, 1_000_000, 1_000_000_000]:
    print(f"{n:>13,} items: log2 is {math.log2(n):.1f}")
```

The number of halvings has a name in maths: the **logarithm to base 2**, written **log₂ n**. It answers "2 to the power of **what** gives n?". You do not need to calculate it by hand, but notice how slowly it grows:

| Items (n) | Linear search, worst case | Binary search, worst case |
|---|---|---|
| 100 | 100 | 7 |
| 1,000 | 1,000 | 10 |
| 1,000,000 | 1,000,000 | 20 |
| 1,000,000,000 | 1,000,000,000 | 30 |

A **billion** sorted items need only about 30 looks. Every time the data doubles, binary search needs just **one** more step. That is why dictionaries in book form, phone books and computer databases all keep their data sorted.

### Easy to get wrong

Binary search is famous for being simple to describe and tricky to write. The `<=` in the `while`, the `+ 1` and the `- 1` all matter: get one wrong and the function might loop forever, or miss the first or last item. When you write it, test the edge cases: an empty list, one item, the first item, the last item, and a missing item smaller than all, bigger than all and in between.

## The bisect module

Because it is so easy to get wrong, Python gives you a tested version in the `bisect` module. `bisect.bisect_left(items, x)` returns the position where `x` **is**, or where it **would go** to keep the list sorted:

```python run
import bisect

departures = ["06:30", "07:15", "08:00", "09:30", "11:00"]
now = "08:40"
i = bisect.bisect_left(departures, now)
print(i)
print("Next bus:", departures[i] if i < len(departures) else "none today")
```

`"08:40"` would go between `"08:00"` and `"09:30"`, at position 3, so the next bus leaves at 09:30. (Times written like `"08:40"`, with leading zeros, sort correctly as text, which is why this works.)

`bisect.insort` adds an item in the right place, keeping the list sorted:

```python run
import bisect

scores = [12, 35, 48, 70]
bisect.insort(scores, 40)
print(scores)
```

Finding "which band does this value fall into" is a classic job for `bisect`. Here, marks become grades: below 50 is a D, below 65 a C, below 80 a B, and 80 or more an A:

```python run
import bisect

LIMITS = [50, 65, 80]
GRADES = ["D", "C", "B", "A"]

def grade(mark):
    return GRADES[bisect.bisect_right(LIMITS, mark)]

for mark in [30, 50, 64, 79, 80, 100]:
    print(mark, grade(mark))
```

`bisect_right` puts a value that is **equal** to a limit on the right of it, so 50 counts as a C. Its partner `bisect_left` puts it on the left. Which one you need depends on whether the limit belongs to the band below or the band above.

## Sometimes you do not need to search at all

A **set** or a **dictionary** does not search. It works more like a cloakroom at a theatre: you hand over your coat, you get a ticket with a number, and when you come back, the attendant goes **straight** to hook number 57. They do not check every coat. Python does something similar: it turns each key into a number (called a **hash**) that says where to store it, so it can go straight there later. That is why `name in a_set` takes about the same time for 10 names or 10 million names.

```python run
import time

names_list = [f"user{i}" for i in range(1_000_000)]
names_set = set(names_list)

start = time.perf_counter()
for _ in range(100):
    "user999999" in names_list
middle = time.perf_counter()
for _ in range(100):
    "user999999" in names_set
end = time.perf_counter()
print(f"list: {1000 * (middle - start):.1f} ms, set: {1000 * (end - middle):.3f} ms")
```

So which should you use?

| You need to... | Use | One lookup costs about |
|---|---|---|
| check "is it in the group?" many times | a `set` | the same at any size |
| look up a value by its key | a `dict` | the same at any size |
| find the nearest value, or a range, in order | a sorted `list` with `bisect` | log₂ n steps |
| search once in data with no order | a `list` with linear search | up to n steps |

Sorting a list takes time, and building a set takes time too. If you only search once, a simple linear search is fine. If you search thousands of times, set up the right structure first, and it pays back quickly.

## Common mistakes

**Binary search on unsorted data.** It gives wrong answers without any error. Sort first, or use a set.

**Off-by-one errors.** `while low < high` instead of `<=`, or `low = middle` instead of `middle + 1`, can skip items or loop forever. Test the first, last and missing items.

**Searching a list again and again.** Thousands of `in` checks on a big list are slow. Turn it into a set once.

**Forgetting that -1 means "not found".** Check for it before using the result as a position; `items[-1]` is the **last** item, not an error.

## Your turn

```exercise
title: Linear search with a step count
prompt: |
  Write `linear_search(items, target)`. It returns a tuple `(position, steps)`: the position of the first item equal to `target` (or `-1` if it is missing), and how many items were checked. Do not use `in`, `.index` or `.count`.

  For example, with `cities = ["Paris", "Tokyo", "Lima", "Cairo"]`, searching for `"Lima"` gives `(2, 3)`, and searching for `"Rome"` gives `(-1, 4)`.
starter: |
  def linear_search(items, target):
      pass
solution: |
  def linear_search(items, target):
      steps = 0
      for position, item in enumerate(items):
          steps += 1
          if item == target:
              return position, steps
      return -1, steps
tests: |
  cities = ["Paris", "Tokyo", "Lima", "Cairo"]
  check(linear_search(cities, "Lima") == (2, 3), "Searching for 'Lima' should give (2, 3).")
  check(linear_search(cities, "Paris") == (0, 1), "The best case: 'Paris' is found after 1 step, (0, 1).")
  check(linear_search(cities, "Rome") == (-1, 4), "A missing item: (-1, 4), after checking all 4.")
  check(linear_search([], "x") == (-1, 0), "An empty list: (-1, 0).")
  check(linear_search([7, 3, 7], 7) == (0, 1), "Return the first match.")
  check(" in items" not in source and ".index(" not in source and ".count(" not in source, "Write the search yourself, without in, index or count.")
hints:
  - "Start steps at 0, and add 1 each time the loop looks at an item."
  - "for position, item in enumerate(items): ... return position, steps when you find it."
  - "After the loop, return -1, steps."
```

```exercise
title: Binary search, your own
prompt: |
  Write `binary_search(items, target)` for a sorted list. It returns a tuple `(position, steps)`: the position of `target`, or `-1` if it is not there, and the number of times the loop ran. Do not use `in`, `index` or the `bisect` module.

  With 1,000 sorted items, it must never need more than 10 steps.
starter: |
  def binary_search(items, target):
      pass
solution: |
  def binary_search(items, target):
      low, high, steps = 0, len(items) - 1, 0
      while low <= high:
          steps += 1
          middle = (low + high) // 2
          if items[middle] == target:
              return middle, steps
          if items[middle] < target:
              low = middle + 1
          else:
              high = middle - 1
      return -1, steps
tests: |
  data = list(range(0, 2000, 2))
  for target in [0, 2, 998, 1998, 1000]:
      position, steps = binary_search(data, target)
      check(position == target // 2, "binary_search should find {} at position {}.".format(target, target // 2))
      check(steps <= 10, "Finding an item among 1,000 sorted items should take at most 10 steps, not {}.".format(steps))
  check(binary_search(data, 5)[0] == -1 and binary_search(data, -4)[0] == -1 and binary_search(data, 5000)[0] == -1, "Missing items should give -1: one in between, one too small, one too big.")
  check(binary_search([], 3) == (-1, 0), "An empty list: (-1, 0).")
  check(binary_search([7], 7) == (0, 1), "A single matching item: (0, 1).")
  check(" in items" not in source and ".index(" not in source and "bisect" not in source, "Write the search yourself.")
hints:
  - "Keep low and high as the part of the list that is still possible, and loop while low <= high."
  - "Look at the middle item, then move low to middle + 1, or high to middle - 1."
  - "Add 1 to a step counter at the top of the loop."
```

```exercise
title: How many guesses?
prompt: |
  In the guessing game, the smart player always guesses the middle of the numbers that are still possible. Write `max_guesses(n)`: the largest number of guesses the smart player could ever need for a secret number from 1 to `n`.

  Work it out with a loop: with `n` numbers possible, one guess either wins, or leaves at most `n // 2` numbers. Count the guesses until no numbers are left.

  `max_guesses(100)` is `7`, `max_guesses(1000)` is `10`, and `max_guesses(1)` is `1`. Print `max_guesses(1_000_000)`.
starter: |
  def max_guesses(n):
      return n
solution: |
  def max_guesses(n):
      guesses = 0
      while n > 0:
          guesses += 1
          n = n // 2
      return guesses

  print(max_guesses(1_000_000))
tests: |
  import math
  for n in [1, 2, 3, 7, 8, 100, 1000, 1024, 5000]:
      want = math.floor(math.log2(n)) + 1
      check(max_guesses(n) == want, "max_guesses({}) should be {}.".format(n, want))
  check(output.strip() == "20", "Print max_guesses(1_000_000): 20.")
hints:
  - "Start with guesses = 0. While n > 0: add 1 to guesses, then n = n // 2."
  - "Check by hand: 1 → one guess. 3 → guess 2; if wrong, 1 is left → two guesses."
```

```exercise
title: Fare zones
prompt: |
  A train company charges by distance. `LIMITS` holds the top of each distance band, in km, and `FARES` the matching price. Using `bisect.bisect_left`, write `fare(km)`:

  - up to 10 km costs €1.40, up to 25 km €2.10, up to 50 km €3.60, up to 100 km €6.20, and more than 100 km €9.80.

  A distance exactly on a limit belongs to that band: 10 km costs €1.40.
starter: |
  import bisect

  LIMITS = [10, 25, 50, 100]
  FARES = [1.40, 2.10, 3.60, 6.20, 9.80]
solution: |
  import bisect

  LIMITS = [10, 25, 50, 100]
  FARES = [1.40, 2.10, 3.60, 6.20, 9.80]

  def fare(km):
      return FARES[bisect.bisect_left(LIMITS, km)]
tests: |
  for km, want in [(0.5, 1.40), (10, 1.40), (10.1, 2.10), (25, 2.10), (49, 3.60), (50, 3.60), (99.9, 6.20), (100, 6.20), (101, 9.80), (500, 9.80)]:
      check(fare(km) == want, "fare({}) should be {}.".format(km, want))
  check("bisect" in source, "Use the bisect module.")
hints:
  - "bisect.bisect_left(LIMITS, km) is the position of the first limit that is >= km."
  - "That position is exactly the band number. FARES has one more price, for 'above the last limit'."
```

```quiz
- q: "What must be true of a list before you can use binary search on it?"
  options:
    - "It must be short"
    - "It must be sorted"
    - "It must contain numbers"
  answer: 1
  explain: "Throwing away half the list after one look only works if everything on one side of the middle is smaller."
- q: "Linear search looks for an item that is not in a list of 500 items. How many items does it check?"
  options:
    - "1"
    - "About 9"
    - "500"
  answer: 2
  explain: "A missing item is the worst case: linear search has to check every item."
- q: "About how many steps does binary search need, at most, for 1,000,000 sorted items?"
  options:
    - "20"
    - "1,000"
    - "500,000"
  answer: 0
  explain: "2²⁰ is about a million, so about 20 halvings."
- q: "The data doubles from 1 million to 2 million sorted items. How many more steps does binary search need?"
  options:
    - "About one more"
    - "Twice as many"
    - "A million more"
  answer: 0
  explain: "One extra halving takes 2 million back down to 1 million."
- q: "A program checks `name in names` thousands of times, with a million names. Why does turning `names` into a set help?"
  options:
    - "Sets keep the names sorted"
    - "A set goes straight to where a name would be stored, instead of checking the names one by one"
    - "Sets use less memory than lists"
  answer: 1
  explain: "Set lookups use a hash to jump to the right place, so they take about the same time at any size."
- q: "What does `bisect.bisect_left([10, 20, 30], 25)` give?"
  options:
    - "`1`"
    - "`2`"
    - "`25`"
  answer: 1
  explain: "25 would go between 20 and 30, at position 2."
```

## Key ideas

- **Linear search** checks items one by one: 1 step at best, n steps at worst (and for a missing item).
- **Binary search** halves a **sorted** list at every step, so it needs only about **log₂ n** steps: 20 for a million, 30 for a billion.
- Binary search is easy to get subtly wrong: test the first, last and missing items. Or use the **bisect** module.
- `bisect_left` finds where a value is, or would go, in a sorted list; it is perfect for bands and nearest values.
- For "is it in the group?" and "look up by key", use a **set** or a **dict**: they jump straight to the answer.

## New words

- **Linear search**: checking items one by one until the target is found.
- **Binary search**: searching a sorted list by repeatedly halving the part where the target could be.
- **Best case / worst case**: the least and the most work an algorithm can need for inputs of a given size.
- **Logarithm (log₂ n)**: how many times you can halve n before reaching 1; "2 to the power of what is n?".
- **Hash**: a number worked out from a value, which tells a set or dictionary where to store it.
