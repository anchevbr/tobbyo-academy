---
title: Sorting algorithms
status: published
description: Write selection sort, insertion sort and merge sort yourself, count their steps to see why some slow down so much more than others, and learn what Python's own sort does and what a stable sort is.
objectives:
  - "Write selection sort and insertion sort, and trace them by hand"
  - "Merge two sorted lists, and write merge sort with divide and conquer"
  - "Compare n × n with n × log₂ n steps, and explain why merge sort scales"
  - "Explain what a stable sort is, and why Python's sort is the one to use"
---
Your teacher has a pile of 30 test papers, and wants them in order from the lowest score to the highest. How would you do it? Some people look through the whole pile for the lowest score, put it down, and repeat. Some people pick up papers one at a time and slot each into the right place in the pile they are holding. Some people split the pile with a friend, each sorts half, and then they combine the two sorted halves.

All three work. But with 30 papers you would not notice a difference, and with 30,000 papers, one of them would take you all year and another would take an afternoon.

In real programs you will almost always sort with Python's own `sorted()` or `.sort()`. So why learn how sorting works? Because sorting is the perfect playground for algorithmic thinking: the problem is simple to say, and the solutions are dramatically different. You will see three famous methods, count their steps, and discover a big idea called **divide and conquer**.

## Selection sort: find the smallest, again and again

Imagine lining up a group of children by height. You look at all of them, find the **shortest**, and send them to the front. Then you look at everyone who is left, find the shortest of **them**, and send them to second place. And so on, until everyone is in place.

That is **selection sort**: repeatedly **select** the smallest of the items that are not sorted yet, and swap it into the next place. Let us trace it on `[5, 2, 8, 1]`. The square brackets hold the sorted part, on the left:

| Round | Before | Smallest of the rest | After the swap |
|---|---|---|---|
| 1 | `[] 5 2 8 1` | 1 | `[1] 2 8 5` |
| 2 | `[1] 2 8 5` | 2 | `[1 2] 8 5` |
| 3 | `[1 2] 8 5` | 5 | `[1 2 5] 8` |

After 3 rounds, the last item must be the biggest, so the list is sorted: `[1, 2, 5, 8]`.

```python run
def selection_sort(items):
    result = list(items)                       # sort a copy
    for i in range(len(result)):
        smallest = i
        for j in range(i + 1, len(result)):    # look through the rest
            if result[j] < result[smallest]:
                smallest = j
        result[i], result[smallest] = result[smallest], result[i]
    return result

print(selection_sort([5, 2, 8, 1]))
```

How much work is it? In round 1, it compares the first item with the 3 others; then 2; then 1. For n items, that is (n − 1) + (n − 2) + ... + 1 comparisons. That is exactly the **handshake** sum from the first lesson of this module: n × (n − 1) ÷ 2. For 1,000 items, about half a million comparisons. And selection sort always does all of them, even if the list was already sorted.

## Insertion sort: slot each card into place

When you pick up playing cards one at a time, you probably slide each new card into its place among the cards already in your hand. That is **insertion sort**:

1. The first card on its own is already "sorted".
2. Take the next card. Slide it to the left past every card that is bigger than it.
3. Put it down in the gap. Repeat with the next card.

Tracing `[5, 2, 8, 1]` again, with the sorted hand in square brackets:

| Next card | Hand before | Slides past | Hand after |
|---|---|---|---|
| 2 | `[5] 2 8 1` | 5 | `[2 5] 8 1` |
| 8 | `[2 5] 8 1` | nothing | `[2 5 8] 1` |
| 1 | `[2 5 8] 1` | 8, 5, 2 | `[1 2 5 8]` |

```python run
def insertion_sort(items):
    result = list(items)
    for i in range(1, len(result)):
        current = result[i]
        j = i - 1
        while j >= 0 and result[j] > current:
            result[j + 1] = result[j]     # move the bigger card one place right
            j -= 1
        result[j + 1] = current           # drop the card into the gap
    return result

print(insertion_sort([5, 2, 8, 1]))
```

Its worst case is a list in **reverse** order: every new card slides past **all** the cards in the hand, which is the handshake sum again, about n × n ÷ 2 steps. But its **best** case is lovely: on a list that is already sorted, or nearly sorted, each card hardly moves, so it takes about n steps. That is why real sorting libraries still use insertion sort for small or nearly sorted pieces.

## Merging two sorted piles

Now a different idea. Two teachers each give you a pile of papers, and **each pile is already sorted**, lowest score on top. How do you combine them into one sorted pile?

Easy: look at the top paper of each pile, take the **lower** one, and put it on your new pile. Repeat. When one pile runs out, put the whole other pile on the end. You only ever compare two papers: the two on top.

```python run
def merge(left, right):
    result = []
    i = 0      # position in left
    j = 0      # position in right
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])     # whatever is left of either pile
    result.extend(right[j:])
    return result

print(merge([1, 4, 9], [2, 3, 10, 11]))
```

Merging two piles with n papers in total takes about n steps, because every step puts one paper on the new pile.

## Merge sort: divide and conquer

Here is the clever part. Merging is easy, **if** the two halves are already sorted. So how do we sort each half? With the same trick! Split each half in half again, and again, until the pieces have just **one** item. A pile of one paper is always sorted. Then merge the pieces back together, two at a time.

```text
            [38 27 43 3 9 82 10]
         split /           \ split
      [38 27 43]          [3 9 82 10]
       /     \             /      \
    [38]  [27 43]       [3 9]   [82 10]
           /   \        /  \     /   \
         [27] [43]    [3]  [9] [82] [10]
           merge        merge    merge
    [38]  [27 43]       [3 9]   [10 82]
       merge                merge
      [27 38 43]          [3 9 10 82]
                  merge
           [3 9 10 27 38 43 82]
```

This idea is called **divide and conquer**: split a big problem into smaller problems of the same kind, solve those (in the same way), and combine the answers. In Python, "in the same way" means **recursion**, from Module 6:

```python run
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
    if len(items) <= 1:                 # base case: already sorted
        return list(items)
    middle = len(items) // 2
    left = merge_sort(items[:middle])   # sort each half...
    right = merge_sort(items[middle:])
    return merge(left, right)           # ...then merge them

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
```

### Why merge sort is so much faster

Look at the picture again. It has **levels**. How many? The list is halved again and again until the pieces have one item, so the number of levels is the number of halvings: about **log₂ n**, from the last lesson. And on **each** level, all n items are merged once, which is about n steps. So in total:

- in words: about log₂ n levels, with about n steps on each level;
- in numbers: for 1,000 items, about 10 levels × 1,000 = 10,000 steps;
- in Python: `n * math.log2(n)`.

Compare that with the n × n ÷ 2 of selection sort and insertion sort:

```python run
import math

for n in [10, 1_000, 1_000_000]:
    slow = n * (n - 1) // 2
    fast = round(n * math.log2(n))
    print(f"{n:>9,} items: about {slow:>15,} steps vs {fast:>12,} steps")
```

For a million items, selection sort needs about 500 **billion** steps, and merge sort about 20 **million**: around 25,000 times fewer. The bigger the list, the bigger the gap.

## Python's own sort

Python's `sorted()` and `.sort()` use a method called **Timsort**, invented for Python by a programmer called Tim Peters. It is a clever mix of merge sort and insertion sort, written in fast C code. It takes about n × log₂ n steps in the worst case, and it notices runs of items that are already in order, so it is extra fast on real data, which is often partly sorted already:

```python run
import random
import time

data = [random.random() for _ in range(200_000)]
start = time.perf_counter()
ordered = sorted(data)
print(f"sorted 200,000 numbers in {1000 * (time.perf_counter() - start):.0f} ms")
```

So in real programs: **use Python's sort**. Write your own only to learn, as you are doing now.

## Stability

When two items are **equal** by the rule you sort by, which one comes first? A sort is called **stable** if equal items keep the order they had before sorting. Python's sort is stable, and so is our merge sort (that is why the merge uses `<=`: on a tie, it takes from the left pile first).

```python run
orders = [("Mia", 3), ("Leo", 1), ("Ava", 3), ("Sam", 2)]
print(sorted(orders, key=lambda order: order[1], reverse=True))
```

Mia and Ava both ordered 3 items. Mia came before Ava in the original list, so she stays before Ava in the result.

Stability is not just tidy, it is useful. In Module 11 you sorted by several rules with a tuple key. Stability gives you another way: sort by the **less** important rule first, then by the **more** important rule. Items that tie on the second sort keep the order from the first:

```python run
people = [("Zara", "Lima"), ("Ana", "Oslo"), ("Max", "Lima"), ("Ben", "Oslo")]
people.sort(key=lambda p: p[0])      # first: by name
people.sort(key=lambda p: p[1])      # then: by city
print(people)
```

Within each city, the names are still in alphabetical order, because the second sort kept the order of the first one for people in the same city.

## Common mistakes

**Changing the caller's list by accident.** Our functions start with `result = list(items)` to sort a copy. Without it, the original list changes too.

**Forgetting the base case in merge sort.** Without `if len(items) <= 1`, the function splits forever, until Python stops it with a `RecursionError`.

**Forgetting the leftovers when merging.** When one pile runs out, the rest of the other pile must be added on the end.

**Using `<` instead of `<=` in the merge.** It still sorts, but equal items can swap places, so the sort is no longer stable.

**Writing your own sort in real code.** Python's sort is faster and well tested. Use it.

## Your turn

```exercise
title: Selection sort
prompt: |
  Write `selection_sort(items)`. It returns a **new** sorted list, and leaves the original list unchanged. Use the method from the lesson: for each position, find the smallest item in the rest of the list and swap it into that position. Do not use `sort`, `sorted` or `min`.
starter: |
  def selection_sort(items):
      pass
solution: |
  def selection_sort(items):
      result = list(items)
      for i in range(len(result)):
          smallest = i
          for j in range(i + 1, len(result)):
              if result[j] < result[smallest]:
                  smallest = j
          result[i], result[smallest] = result[smallest], result[i]
      return result
tests: |
  import random
  random.seed(3)
  for n in [0, 1, 2, 5, 30]:
      data = [random.randint(-20, 20) for _ in range(n)]
      check(selection_sort(data) == sorted(data), "selection_sort should sort {}.".format(data))
  original = [3, 1, 2]
  selection_sort(original)
  check(original == [3, 1, 2], "Return a new list; do not change the original.")
  check(selection_sort(["pear", "fig", "apple"]) == ["apple", "fig", "pear"], "It should sort words too.")
  check("sorted(" not in source and ".sort(" not in source and "min(" not in source, "Do not use sort, sorted or min.")
hints:
  - "Copy the list first: result = list(items)."
  - "For each i, start with smallest = i, then look through positions i + 1 onwards for anything smaller."
  - "Swap with result[i], result[smallest] = result[smallest], result[i]."
```

```exercise
title: Insertion sort with a key
prompt: |
  Write `insertion_sort(items, key=lambda x: x)`. It returns a new sorted list, without using `sort` or `sorted`. It compares `key(item)` values instead of the items themselves (like the `key` of `sorted`), and it must be **stable**: items with equal keys keep their original order.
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
  check(original == [3, 1, 2], "Return a new list; do not change the original.")
  pairs = [("b", 1), ("a", 0), ("c", 1), ("d", 0)]
  check(insertion_sort(pairs, key=lambda p: p[1]) == [("a", 0), ("d", 0), ("b", 1), ("c", 1)], "With a key, equal items should keep their original order (stable).")
  check(insertion_sort(["kiwi", "fig", "banana"], key=len) == ["fig", "kiwi", "banana"], "insertion_sort(words, key=len) should sort by length.")
  check("sorted(" not in source and ".sort(" not in source, "Do not use sort or sorted.")
hints:
  - "Copy the list first: result = list(items)."
  - "For each position i, save the item, shift bigger items right while key(result[j]) > key(current), then drop the item into the gap."
  - "Using > (not >=) in the comparison is what keeps equal items in their order."
```

```exercise
title: Merge two sorted piles
prompt: |
  Write `merge(left, right)`. Both lists are already sorted. It returns one sorted list with all their items, by repeatedly taking the smaller of the two front items. Do not use `sort` or `sorted`, and do not just add the lists together and sort them.

  `merge([1, 4, 9], [2, 3, 10, 11])` is `[1, 2, 3, 4, 9, 10, 11]`.
starter: |
  def merge(left, right):
      pass
solution: |
  def merge(left, right):
      result = []
      i = 0
      j = 0
      while i < len(left) and j < len(right):
          if left[i] <= right[j]:
              result.append(left[i])
              i += 1
          else:
              result.append(right[j])
              j += 1
      result.extend(left[i:])
      result.extend(right[j:])
      return result
tests: |
  check(merge([1, 4, 9], [2, 3, 10, 11]) == [1, 2, 3, 4, 9, 10, 11], "merge([1, 4, 9], [2, 3, 10, 11]) should be [1, 2, 3, 4, 9, 10, 11].")
  check(merge([], [1, 2]) == [1, 2] and merge([3], []) == [3] and merge([], []) == [], "merge should work when one or both piles are empty.")
  check(merge([1, 1, 5], [1, 2]) == [1, 1, 1, 2, 5], "merge should keep repeated values.")
  check(merge([1, 2], [2, 3]) == [1, 2, 2, 3], "Equal items from both piles should all appear.")
  check("sorted(" not in source and ".sort(" not in source, "Do not use sort or sorted: merge the piles by comparing their front items.")
hints:
  - "Keep two positions, i for left and j for right, both starting at 0."
  - "While both piles have items: append the smaller front item and move that position on by 1."
  - "When one pile runs out, extend the result with the rest of both: left[i:] and right[j:]."
```

```exercise
title: Merge sort
prompt: |
  `merge` is given in the starter. Write `merge_sort(items)`: if the list has 0 or 1 items, return a copy of it; otherwise, sort each half with `merge_sort` (recursion!) and merge the two sorted halves. Do not use `sort` or `sorted`.

  Your merge sort must sort 50,000 numbers comfortably within the time limit, which a slow sort could not.
starter: |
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
      middle = len(items) // 2
      left = merge_sort(items[:middle])
      right = merge_sort(items[middle:])
      return merge(left, right)
tests: |
  import random
  random.seed(9)
  for n in [0, 1, 2, 3, 17, 100]:
      data = [random.randint(-50, 50) for _ in range(n)]
      check(merge_sort(data) == sorted(data), "merge_sort should sort a list of {} items.".format(n))
  original = [3, 1, 2]
  merge_sort(original)
  check(original == [3, 1, 2], "Return a new list; do not change the original.")
  big = [random.random() for _ in range(50_000)]
  check(merge_sort(big) == sorted(big), "merge_sort should sort 50,000 numbers.")
  check("sorted(" not in source and ".sort(" not in source, "Do not use sort or sorted.")
hints:
  - "Base case: if len(items) <= 1: return list(items)"
  - "middle = len(items) // 2; sort items[:middle] and items[middle:] with merge_sort."
  - "Return merge(left, right)."
```

```quiz
- q: "Selection sort is sorting 6 items. How many comparisons does it make in total?"
  options:
    - "6"
    - "15"
    - "36"
  answer: 1
  explain: "5 + 4 + 3 + 2 + 1 = 15, which is 6 × 5 ÷ 2: the handshake sum."
- q: "When is insertion sort very fast?"
  options:
    - "When the list is in reverse order"
    - "When the list is already sorted, or nearly sorted"
    - "Never"
  answer: 1
  explain: "Each card hardly moves, so it takes about n steps. A reversed list is its worst case."
- q: "What is the base case of merge sort?"
  options:
    - "A list of 0 or 1 items, which is already sorted"
    - "A list of 10 items"
    - "Two items in the wrong order"
  answer: 0
  explain: "Splitting stops when a piece cannot be out of order."
- q: "About how many steps does merge sort need for 1,000 items?"
  options:
    - "About 1,000"
    - "About 10,000"
    - "About 500,000"
  answer: 1
  explain: "About log₂ 1,000 ≈ 10 levels, each with about 1,000 steps: n × log₂ n."
- q: "Python's `sorted` is stable. What does that mean?"
  options:
    - "It never crashes"
    - "Items that are equal by the sort rule keep their original order"
    - "It always takes exactly the same time"
  answer: 1
  explain: "That is what lets you sort by one rule and then another, keeping ties in order."
- q: "Which idea does merge sort use?"
  options:
    - "Divide and conquer: split the problem, solve the parts the same way, combine the answers"
    - "Trying every possible order"
    - "Guessing and checking"
  answer: 0
  explain: "It splits the list, sorts the halves recursively, and merges them."
```

## Key ideas

- **Selection sort** finds the smallest remaining item again and again. It always takes about n × n ÷ 2 comparisons.
- **Insertion sort** slides each item into its place. About n × n ÷ 2 steps in the worst case, but very fast on nearly sorted lists.
- **Merging** two sorted lists takes about n steps: always take the smaller front item.
- **Merge sort** uses **divide and conquer**: split, sort each half recursively, merge. About n × log₂ n steps, which is enormously less than n × n for big lists.
- Python's sort (**Timsort**) is fast and **stable**. Use it in real programs.

## New words

- **Selection sort**: a sort that repeatedly selects the smallest remaining item.
- **Insertion sort**: a sort that inserts each item into its place among the items already sorted.
- **Merge**: combining two sorted lists into one sorted list.
- **Divide and conquer**: solving a problem by splitting it into smaller problems of the same kind.
- **Stable sort**: a sort that keeps equal items in their original order.
