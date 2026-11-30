---
title: Counter, defaultdict and deque
status: published
description: Count anything in one line with Counter, group without checking for missing keys with defaultdict, and run fair queues and recent-history lists with deque.
objectives:
  - "Count items and find the most common ones with Counter"
  - "Group and count with defaultdict, without checking for missing keys"
  - "Explain how a defaultdict creates a value for a missing key"
  - "Run a first-in, first-out queue with deque"
  - "Keep only the last few items with deque and maxlen"
---
In Module 5, you counted votes and grouped words with dictionaries, writing patterns like `counts[x] = counts.get(x, 0) + 1` and "if the key is not there yet, create an empty list". These patterns are so common that Python has ready-made tools for them, in the **collections** module.

It is like the difference between measuring flour with a teaspoon, again and again, and using a measuring jug: the result is the same, but the jug is quicker and harder to get wrong. In this lesson you will meet three of these tools: **Counter**, **defaultdict** and **deque**.

## Counter: counting in one line

A **Counter** is a dictionary made for counting. Give it any collection, and it counts every item:

```python run
from collections import Counter

votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]
counts = Counter(votes)
print(counts)
print(counts["zoo"])
print(counts["cinema"])
```

One line does the whole tally from Module 5. And notice the last line: a Counter gives **0** for something it has never seen, instead of a `KeyError`. That makes sense: if nobody voted for the cinema, it has 0 votes.

It counts the characters of a string too:

```python run
from collections import Counter

letters = Counter("banana")
print(letters)
print(letters.most_common(1))
print(letters.most_common(2))
```

`most_common(n)` gives the `n` most common items, as a list of (item, count) pairs, most common first. `most_common(1)` is the winner: `[('a', 3)]`. Compare that with Module 5, where you needed `sorted(counts, key=counts.get, reverse=True)`.

A Counter is still a dictionary, so you can add to it as you go:

```python run
from collections import Counter

scores = Counter()
for player in ["Mia", "Leo", "Mia", "Mia", "Leo"]:
    scores[player] += 1
print(scores)
print(sum(scores.values()))
```

`scores[player] += 1` works even the first time a player appears, because the missing count starts at 0. And `sum(scores.values())` is the total of all the counts.

### Counting words

Here is a real job: the most common words in a text. Real texts have capitals and punctuation, which must be cleaned first, or "Coffee," and "coffee" would be counted as different words:

```python run
from collections import Counter

text = "The coffee was hot. The bread was fresh, and the coffee was cheap!"
for ch in ".,!?":
    text = text.replace(ch, " ")
words = text.lower().split()
print(Counter(words).most_common(3))
```

The most common words in any English text are little words like "the", "was" and "and". They tell you nothing about the text, so programs often skip them. These are called **stop words**. You will use this idea in Part 3, when programs learn to understand text.

## defaultdict: no more missing keys

In Module 5, grouping items needed an `if` to create each new list:

```python run
words = ["apple", "avocado", "banana", "blueberry", "cherry"]
groups = {}
for word in words:
    letter = word[0]
    if letter not in groups:
        groups[letter] = []
    groups[letter].append(word)
print(groups)
```

A **defaultdict** does that `if` for you. When you ask for a key that is missing, it **creates** it, with a starting value:

```python run
from collections import defaultdict

words = ["apple", "avocado", "banana", "blueberry", "cherry"]
groups = defaultdict(list)
for word in words:
    groups[word[0]].append(word)
print(dict(groups))
```

How does it know what the starting value should be? `defaultdict(list)` is given the function `list`. Whenever a key is missing, it calls `list()`, which makes an empty list `[]`, stores it under that key, and then `.append` adds to it. (Remember that functions are values, from Module 6: we pass `list` itself, without brackets.)

With `int` instead, missing keys start at `int()`, which is 0, perfect for counting and totals:

```python run
from collections import defaultdict

sales = [("drinks", 2.20), ("food", 4.50), ("drinks", 1.80), ("food", 6.00)]
totals = defaultdict(int)
for category, amount in sales:
    totals[category] += amount
print(dict(totals))
```

`dict(...)` around a defaultdict just turns it into an ordinary dictionary, so it prints more simply.

| Tool | Missing key starts as | Typical use |
|---|---|---|
| `Counter()` | 0 | counting things, finding the most common |
| `defaultdict(int)` | 0 | totals per group |
| `defaultdict(list)` | `[]` | collecting items into groups |
| `defaultdict(set)` | `set()` | collecting unique items into groups |

## deque: a fair queue

At a bakery, people wait in a queue. New customers join at the **back**, and the person at the **front** is served first. This rule is called **first in, first out** (FIFO): the first to arrive is the first to leave.

You could use a list, with `append` to join and `pop(0)` to serve. It works, but `pop(0)` is slow for long lists: every other item has to move one place forward, like everyone in a real queue taking a step. For a list of a million items, that is a million moves, every time someone is served.

A **deque** (say "deck"; it stands for "double-ended queue") is made for this. Adding or removing at **either end** is always quick:

```python run
from collections import deque

queue = deque(["Ana", "Ben"])
queue.append("Lily")
print(queue)

served = queue.popleft()
print(f"Now serving: {served}")
print(queue)
print(len(queue))
```

- `append` adds at the right end (the back of the queue);
- `popleft` removes from the left end (the front), and gives it back;
- there are also `appendleft` and `pop`, for the other ends.

### Only the last few

A deque can have a **maximum length**. When it is full and a new item is added, the oldest one falls off the other end automatically. That is exactly what "recent history" needs, like the last three searches in an app:

```python run
from collections import deque

recent = deque(maxlen=3)
for search in ["cats", "dogs", "pandas", "owls", "foxes"]:
    recent.append(search)
    print(list(recent))
```

Once the deque holds three searches, each new search pushes the oldest one out. You never have to write the code that removes it.

## Common mistakes

**`defaultdict(list())` instead of `defaultdict(list)`.** Pass the function itself, without brackets. With brackets, you pass an empty list, not a function, and get a `TypeError`.

**Printing a defaultdict and being surprised.** It shows as `defaultdict(<class 'list'>, {...})`. Wrap it in `dict()` for a simpler display.

**Typing a key by mistake.** A defaultdict creates any key you ask for, even a typo like `groups["aplle"]`, silently. A normal dictionary would give a `KeyError` that shows the mistake.

**`pop(0)` on a long list.** It is slow. Use a deque and `popleft()` for queues.

**Forgetting that `most_common` gives pairs.** `counts.most_common(1)` is `[('a', 3)]`, a list with one tuple, not just `'a'`.

## Your turn

````exercise
title: Most common words
prompt: |
  Read `review.txt`, make it lowercase, replace the punctuation characters `.,!?;:` with spaces, and split it into words. Use a `Counter` to print the 3 most common words that are **not** in the `STOP_WORDS` set, as `word: count`:

  ```text
  coffee: 4
  service: 3
  bread: 2
  ```
files:
  review.txt: |
    The coffee was excellent! The bread was fresh, and the coffee was hot.
    Service was slow at first; the service improved after nine.
    Lovely coffee, warm bread. Coffee lovers: the service is friendly.
starter: |
  from collections import Counter

  STOP_WORDS = {"the", "was", "and", "at", "is", "after", "a"}
solution: |
  from collections import Counter

  STOP_WORDS = {"the", "was", "and", "at", "is", "after", "a"}

  with open("review.txt", encoding="utf-8") as f:
      text = f.read().lower()
  for ch in ".,!?;:":
      text = text.replace(ch, " ")
  counts = Counter([w for w in text.split() if w not in STOP_WORDS])
  for word, n in counts.most_common(3):
      print(f"{word}: {n}")
tests: |
  check(output_lines == ["coffee: 4", "service: 3", "bread: 2"], "The output should be: coffee: 4 / service: 3 / bread: 2")
  check("Counter" in source and "most_common" in source, "Use Counter and most_common.")
hints:
  - "Replace each punctuation character with a space, then split."
  - "Counter([w for w in words if w not in STOP_WORDS]).most_common(3)"
````

````exercise
title: Group by platform
prompt: |
  Using a `defaultdict(list)`, group the departures by platform, then print the platforms in order, with their destinations in departure order:

  ```text
  Platform 1: Rome, Vienna
  Platform 3: Paris, Madrid
  Platform 4: Berlin
  ```
starter: |
  from collections import defaultdict

  departures = [("08:15", "Paris", 3), ("09:00", "Berlin", 4), ("09:40", "Rome", 1),
                ("11:30", "Madrid", 3), ("12:05", "Vienna", 1)]
solution: |
  from collections import defaultdict

  departures = [("08:15", "Paris", 3), ("09:00", "Berlin", 4), ("09:40", "Rome", 1),
                ("11:30", "Madrid", 3), ("12:05", "Vienna", 1)]

  by_platform = defaultdict(list)
  for time, destination, platform in departures:
      by_platform[platform].append(destination)
  for platform in sorted(by_platform):
      print(f"Platform {platform}: {', '.join(by_platform[platform])}")
tests: |
  check(output_lines == ["Platform 1: Rome, Vienna", "Platform 3: Paris, Madrid", "Platform 4: Berlin"], "The output should list platforms 1, 3 and 4 with their destinations.")
  check("defaultdict(list)" in source, "Use defaultdict(list).")
hints:
  - "by_platform[platform].append(destination) works even the first time a platform appears."
  - "Loop over sorted(by_platform) to print in platform order."
````

```exercise
title: The bakery queue
prompt: |
  Write `serve(queue, events)`. `queue` is a deque of names already waiting; `events` is a list of strings: a name means that person **joins** the back of the queue, and `"next"` means the person at the **front** is served. The function returns the list of names in the order they were served. If `"next"` comes when the queue is empty, it is ignored.

  `serve(deque(["Ana", "Ben"]), ["Lily", "next", "next", "Omar", "next"])` → `["Ana", "Ben", "Lily"]`
starter: |
  from collections import deque

  def serve(queue, events):
      pass
solution: |
  from collections import deque

  def serve(queue, events):
      """Return the names in the order they were served."""
      served = []
      for event in events:
          if event == "next":
              if queue:
                  served.append(queue.popleft())
          else:
              queue.append(event)
      return served
tests: |
  from collections import deque
  check(serve(deque(["Ana", "Ben"]), ["Lily", "next", "next", "Omar", "next"]) == ["Ana", "Ben", "Lily"], "The first example should give ['Ana', 'Ben', 'Lily'].")
  check(serve(deque(), ["next", "Max", "next", "next"]) == ["Max"], "\"next\" on an empty queue is ignored.")
  q = deque(["Zara"])
  serve(q, ["Ken"])
  check(list(q) == ["Zara", "Ken"], "People who join should wait at the back of the queue.")
  check("popleft" in source, "Serve from the front with popleft().")
hints:
  - "For each event: if it is \"next\", serve the front person with queue.popleft() (only if the queue is not empty)."
  - "Otherwise the event is a name: queue.append(event)."
```

```exercise
title: Recent searches
prompt: |
  Write `recent_searches(searches, n)`, which returns a list of the last `n` searches, oldest first. Use a `deque` with `maxlen`.

  `recent_searches(["cats", "dogs", "pandas", "owls", "foxes"], 3)` → `["pandas", "owls", "foxes"]`
starter: |
  from collections import deque

  def recent_searches(searches, n):
      pass
solution: |
  from collections import deque

  def recent_searches(searches, n):
      """Return the last n searches, oldest first."""
      recent = deque(maxlen=n)
      for s in searches:
          recent.append(s)
      return list(recent)
tests: |
  check(recent_searches(["cats", "dogs", "pandas", "owls", "foxes"], 3) == ["pandas", "owls", "foxes"], "The first example should give ['pandas', 'owls', 'foxes'].")
  check(recent_searches(["a", "b"], 5) == ["a", "b"], "With fewer searches than n, return them all.")
  check(recent_searches([], 3) == [], "With no searches, return [].")
  check("maxlen" in source, "Use a deque with maxlen.")
hints:
  - "recent = deque(maxlen=n) keeps at most n items."
  - "Append every search, then return list(recent)."
```

```quiz
- q: "What does `print(Counter(\"banana\").most_common(1))` show?"
  options:
    - "`a`"
    - "`[('a', 3)]`"
    - "`3`"
  answer: 1
  explain: "most_common gives a list of (item, count) pairs; a appears 3 times."
- q: "What does this print? `groups = defaultdict(list)`, then for `\"apple\"`, `\"avocado\"`, `\"banana\"`: `groups[word[0]].append(word)`, then `print(dict(groups))`"
  options:
    - "`{'a': ['apple', 'avocado'], 'b': ['banana']}`"
    - "A KeyError"
    - "`{'a': 'avocado', 'b': 'banana'}`"
  answer: 0
  explain: "Each missing letter gets a new empty list, and the words are appended to their letter's list."
- q: "What does `Counter([\"a\", \"b\"])[\"z\"]` give?"
  options:
    - "A KeyError"
    - "`0`"
    - "`None`"
  answer: 1
  explain: "A Counter gives 0 for items it has never seen."
- q: "Why is a deque better than a list for a long queue?"
  options:
    - "It can hold more items"
    - "Removing from the front with popleft() is quick, while list.pop(0) moves every other item"
    - "It sorts the items"
  answer: 1
  explain: "A deque adds and removes quickly at both ends."
- q: "A `deque(maxlen=2)` has `\"x\"` and `\"y\"`. You append `\"z\"`. What is in it?"
  options:
    - "`x, y, z`"
    - "`y, z`"
    - "`x, y`"
  answer: 1
  explain: "When it is full, the oldest item, x, falls off the other end."
```

## Key ideas

- The **collections** module has ready-made tools for common patterns.
- **Counter** counts the items of any collection; missing items count as 0, and `most_common(n)` gives the top `n`.
- **defaultdict** creates a missing key with a starting value: `defaultdict(list)` for groups, `defaultdict(int)` for counts and totals.
- Pass the function itself to defaultdict: `defaultdict(list)`, not `defaultdict(list())`.
- **deque** is a double-ended queue: quick `append` and `popleft` for first-in, first-out queues.
- `deque(maxlen=n)` keeps only the last `n` items.

## New words

- **collections module**: Python's module of extra collection types, like Counter, defaultdict and deque.
- **Counter**: a dictionary that counts things.
- **defaultdict**: a dictionary that creates a starting value for a missing key.
- **deque**: a double-ended queue, quick to change at both ends.
- **FIFO (first in, first out)**: the rule of a fair queue: the first to arrive is the first served.
- **Stop words**: very common words like "the" and "and", which programs often skip when studying a text.
