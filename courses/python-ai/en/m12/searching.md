---
title: Searching
status: published
description: Search lists with linear search and sorted lists with binary search, implement binary search correctly, use the bisect module, and choose the right structure for lookups.
objectives:
  - "Implement linear and binary search"
  - "Explain why binary search needs sorted data and why it is so fast"
  - "Use bisect and choose between list, set and dictionary lookups"
---
Searching is the most common thing programs do: find the customer, the product, the next train. How you search depends on how the data is organised.

## Linear search

With no organisation at all, the only option is to look at every item until you find the one you want:

```python run
def linear_search(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i
    return -1

stations = ["Athens", "Thiva", "Levadia", "Lamia", "Larissa", "Katerini", "Thessaloniki"]
print(linear_search(stations, "Lamia"), linear_search(stations, "Patras"))
```

On average it checks half the list, and all of it when the item is missing. That is what `in`, `index` and `count` do on a list.

## Binary search

If the data is **sorted**, you can do much better, exactly as you did in the guessing game: look in the middle; if the target is smaller, throw away the right half, otherwise the left half; repeat.

```python run
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1           # the target can only be to the right
        else:
            high = mid - 1          # the target can only be to the left
    return -1

prices = [0.9, 1.2, 1.8, 2.2, 2.5, 3.0, 3.5, 4.1, 5.0]
print(binary_search(prices, 3.5), binary_search(prices, 2.0))
```

Each step halves the range. A million sorted items need at most 20 steps; a billion need at most 30. Binary search is famous for being easy to get subtly wrong: the `<=`, the `+ 1` and the `- 1` all matter. Test it on empty lists, one item, the first and last items, and missing items.

## The bisect module

Python's `bisect` module provides tested binary search for sorted lists, including finding where a new item **would** go:

```python run
import bisect

times = ["06:30", "07:15", "08:00", "09:30", "11:00"]
now = "08:40"
i = bisect.bisect_left(times, now)          # position of the first time >= now
print("Next departure:", times[i] if i < len(times) else "none today")

bisect.insort(times, "10:05")               # insert, keeping the list sorted
print(times)
```

ISO times and dates sort correctly as text, which is why this works on strings.

## Choosing a structure for lookups

| Need | Use | Cost of one lookup |
|---|---|---|
| look up by key | `dict` | about the same at any size |
| "is it in the group?" | `set` | about the same at any size |
| find in sorted order, nearest value, ranges | sorted `list` + `bisect` | about log₂(n) steps |
| no organisation | `list` + linear search | up to n steps |

Sorting costs time once; if you search many times, it pays back quickly.

````exercise
title: Binary search, your own
prompt: |
  Write `binary_search(items, target)` for a sorted list, returning the position of `target`, or `-1` if it is not there. Do not use `in`, `index` or the `bisect` module.

  Also count the comparisons: make the function return a tuple `(position, steps)`, where `steps` is the number of times the loop ran.
starter: |
  def binary_search(items, target):
      pass
solution: |
  def binary_search(items, target):
      low, high, steps = 0, len(items) - 1, 0
      while low <= high:
          steps += 1
          mid = (low + high) // 2
          if items[mid] == target:
              return mid, steps
          if items[mid] < target:
              low = mid + 1
          else:
              high = mid - 1
      return -1, steps
tests: |
  data = list(range(0, 2000, 2))
  for target in [0, 2, 998, 1998, 1000]:
      pos, steps = binary_search(data, target)
      check(pos == target // 2, "binary_search should find {} at position {}.".format(target, target // 2))
      check(steps <= 10, "Finding an item in 1000 sorted items should take at most 10 steps, not {}.".format(steps))
  check(binary_search(data, 5)[0] == -1 and binary_search(data, -4)[0] == -1 and binary_search(data, 5000)[0] == -1, "Missing items should give -1.")
  check(binary_search([], 3) == (-1, 0), "An empty list: (-1, 0).")
  check(binary_search([7], 7) == (0, 1), "A single matching item: (0, 1).")
  check(" in items" not in source and ".index(" not in source and "bisect" not in source, "Write the search yourself.")
hints:
  - "Keep `low` and `high` as the range still possible; loop `while low <= high`."
  - "Compare the middle item, then move `low` to `mid + 1` or `high` to `mid - 1`."
  - "Add 1 to a step counter at the top of the loop."
````

````exercise
title: Fare zones
prompt: |
  A railway charges by distance band. `LIMITS` holds the upper limit (in km) of each band, and `FARES` the matching price. Distances above the last limit pay the last fare. Using `bisect.bisect_left`, write `fare(km)`:

  - up to 10 km → €1.40, up to 25 km → €2.10, up to 50 km → €3.60, up to 100 km → €6.20, more → €9.80.

  A distance exactly on a limit belongs to that band (10 km costs €1.40).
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
  - "`bisect.bisect_left(LIMITS, km)` is the index of the first limit that is >= km."
  - "That index is exactly the band, and FARES has one more entry for 'above the last limit'."
````

```quiz
- q: "What must be true before you can use binary search?"
  options:
    - "The list must be short"
    - "The list must be sorted"
    - "The items must be numbers"
  answer: 1
  explain: "Halving only works if everything to one side of the middle is smaller."
- q: "About how many steps does binary search need for a million sorted items?"
  options:
    - "20"
    - "1,000"
    - "500,000"
  answer: 0
  explain: "2²⁰ is about a million, so about 20 halvings."
- q: "You need to check, many times, whether a username is already taken. Which structure?"
  options:
    - "An unsorted list"
    - "A set"
    - "A sorted list with linear search"
  answer: 1
  explain: "Set membership takes about the same time at any size."
```

## Key ideas

- Linear search checks items one by one: up to n steps.
- Binary search halves a sorted range each step: about log₂(n) steps. Test its edges carefully.
- `bisect` gives tested binary search and sorted insertion.
- For lookups by key or membership, a dict or set beats any search.
