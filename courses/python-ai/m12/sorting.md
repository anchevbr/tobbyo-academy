---
title: Sorting algorithms
status: published
description: Implement insertion sort and merge sort, see why one slows down quadratically and the other does not, and learn what Python's built-in sort does and why stability matters.
objectives:
  - "Implement insertion sort and explain why it is slow on large inputs"
  - "Implement merge sort using divide and conquer"
  - "Know when to rely on sorted() and what stability means"
---
You will almost always sort with `sorted()` or `list.sort()`. Writing sorting algorithms yourself is still one of the best ways to learn algorithmic thinking, because the problem is simple to state and the solutions differ so dramatically.

## Insertion sort

This is how many people sort a hand of cards: take each new card and slide it left until it sits in the right place among the cards already sorted.

```python run
def insertion_sort(items):
    items = list(items)                 # sort a copy
    for i in range(1, len(items)):
        current = items[i]
        j = i - 1
        while j >= 0 and items[j] > current:
            items[j + 1] = items[j]     # shift bigger items one place right
            j -= 1
        items[j + 1] = current
    return items

print(insertion_sort([5, 2, 9, 1, 5, 6]))
```

For each item, the inner loop may shift every item before it. On reversed input that is 1 + 2 + … + (n − 1) shifts, about n²/2: for 10,000 items, around 50 million steps. On almost-sorted input, though, it is very fast, which is why it still appears inside real sorting libraries for small or nearly sorted pieces.

## Merge sort: divide and conquer

Merge sort uses a different idea. Splitting a list in half is easy, and **merging** two sorted lists into one sorted list is easy too: repeatedly take the smaller of the two front items.

```python run
def merge(left, right):
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result

print(merge([1, 4, 9], [2, 3, 10, 11]))
```

So: split the list in half, sort each half (with merge sort, recursively), and merge the two sorted halves. A list of 0 or 1 items is already sorted: that is the base case.

```python run
def merge(left, right):
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    return result + left[i:] + right[j:]

def merge_sort(items):
    if len(items) <= 1:
        return list(items)
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
```

The list is halved about log₂(n) times, and each level of halving does about n steps of merging. In total about n × log₂(n) steps: for 10,000 items, around 130,000 instead of 50 million. This strategy, **divide and conquer**, appears all over computer science.

## Python's sort

```python run
import random, time

data = [random.random() for _ in range(200_000)]
start = time.perf_counter()
ordered = sorted(data)
print(f"sorted 200,000 floats in {(time.perf_counter() - start) * 1000:.0f} ms")
```

Python's built-in sort is a highly tuned hybrid of merge sort and insertion sort (known as Timsort), written in C. It takes about n log n steps in the worst case and exploits runs of already-ordered data, so it is extremely fast on real-world data. Use it. Write your own sort only to learn, or for very special needs.

## Stability

A sort is **stable** if items that compare equal keep their original order. Merge sort (with `<=` in the merge, as above) is stable, and so is Python's sort. That is what makes sorting by several keys in several passes work:

```python run
orders = [("Ada", 3), ("Alan", 1), ("Grace", 3), ("Linus", 2)]
print(sorted(orders, key=lambda o: o[1], reverse=True))   # Ada stays before Grace
```

````exercise
title: Insertion sort
prompt: |
  Implement `insertion_sort(items)` returning a new sorted list, without using `sort` or `sorted`. Also accept a `key` function (default: the identity, `lambda x: x`) and compare `key(item)` values, keeping the sort **stable**.
starter: |
  def insertion_sort(items, key=lambda x: x):
      pass
solution: |
  def insertion_sort(items, key=lambda x: x):
      result = list(items)
      for i in range(1, len(result)):
          current = result[i]
          j = i - 1
          while j >= 0 and key(result[j]) > key(current):
              result[j + 1] = result[j]
              j -= 1
          result[j + 1] = current
      return result
tests: |
  import random
  random.seed(5)
  for n in [0, 1, 2, 10, 50]:
      data = [random.randint(0, 20) for _ in range(n)]
      check(insertion_sort(data) == sorted(data), "insertion_sort should sort {}.".format(data))
  original = [3, 1, 2]
  insertion_sort(original)
  check(original == [3, 1, 2], "Return a new list; do not change the input.")
  pairs = [("b", 1), ("a", 0), ("c", 1), ("d", 0)]
  check(insertion_sort(pairs, key=lambda p: p[1]) == [("a", 0), ("d", 0), ("b", 1), ("c", 1)], "With a key, equal items should keep their original order (stable).")
  check("sorted(" not in source and ".sort(" not in source, "Do not use sort or sorted.")
hints:
  - "Copy the list first: `result = list(items)`."
  - "For each position i, save the item, shift bigger items right while `key(result[j]) > key(current)`, then drop the item in."
  - "Using `>` (not `>=`) in the comparison is what keeps equal items in order."
````

````exercise
title: Merge sort
prompt: |
  Implement `merge(left, right)`, which merges two sorted lists into one sorted list, and `merge_sort(items)`, which sorts recursively by splitting in half and merging. Do not use `sort` or `sorted`. Your merge sort must handle 50,000 items comfortably within the time limit.
starter: |
  def merge(left, right):
      pass

  def merge_sort(items):
      pass
solution: |
  def merge(left, right):
      result, i, j = [], 0, 0
      while i < len(left) and j < len(right):
          if left[i] <= right[j]:
              result.append(left[i])
              i += 1
          else:
              result.append(right[j])
              j += 1
      return result + left[i:] + right[j:]

  def merge_sort(items):
      if len(items) <= 1:
          return list(items)
      mid = len(items) // 2
      return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))
tests: |
  check(merge([1, 4, 9], [2, 3, 10, 11]) == [1, 2, 3, 4, 9, 10, 11], "merge([1, 4, 9], [2, 3, 10, 11]) should be [1, 2, 3, 4, 9, 10, 11].")
  check(merge([], [1]) == [1] and merge([2], []) == [2], "merge should handle an empty side.")
  import random
  random.seed(9)
  for n in [0, 1, 2, 3, 17, 100]:
      data = [random.randint(-50, 50) for _ in range(n)]
      check(merge_sort(data) == sorted(data), "merge_sort should sort a list of {} items.".format(n))
  big = [random.random() for _ in range(50_000)]
  check(merge_sort(big) == sorted(big), "merge_sort should sort 50,000 items.")
  check("sorted(" not in source.split("check")[0] and ".sort(" not in source, "Do not use sort or sorted.")
hints:
  - "merge: two indexes, take the smaller front item each time, then add whatever is left of either list."
  - "merge_sort: lists of 0 or 1 items are already sorted; otherwise sort each half and merge."
````

```quiz
- q: "Roughly how many steps does insertion sort take on a reversed list of n items?"
  options:
    - "About n"
    - "About n²/2"
    - "About n log n"
  answer: 1
  explain: "Each item may shift past every item before it: 1 + 2 + … + (n − 1)."
- q: "What is the base case of merge sort?"
  options:
    - "A list of 0 or 1 items, which is already sorted"
    - "A list of 10 items"
    - "Two items in order"
  answer: 0
  explain: "Splitting stops when a piece cannot be out of order."
- q: "What does it mean that Python's sort is stable?"
  options:
    - "It never crashes"
    - "Items that compare equal keep their original relative order"
    - "It always takes the same time"
  answer: 1
  explain: "Stability is what allows multi-pass sorting by several keys."
```

## Key ideas

- Insertion sort is simple and quick on nearly sorted data, but about n² on large or reversed input.
- Merge sort divides, sorts halves recursively and merges: about n log n.
- Python's built-in sort is fast, stable and the right choice in practice.
- Stability keeps equal items in order, enabling multi-key sorting.
