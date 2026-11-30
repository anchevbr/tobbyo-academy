---
title: Counter, defaultdict and deque
status: published
description: Count anything with Counter, group data without boilerplate using defaultdict, keep a sliding window with deque, and name tuple fields with namedtuple.
objectives:
  - "Count items and find the most common ones with Counter"
  - "Group values with defaultdict"
  - "Use deque for queues and recent-item windows"
---
The `collections` module offers specialised containers for jobs you have already done by hand. They make that code shorter, clearer and often faster.

## Counter

Counting with a dictionary needed `counts.get(x, 0) + 1`. `Counter` does it in one step:

```python run
from collections import Counter

words = "the cat and the hat and the bat".split()
counts = Counter(words)
print(counts)
print(counts["the"], counts["dog"])     # missing items count as 0
print(counts.most_common(2))
```

Counters can be updated and combined:

```python run
from collections import Counter

monday = Counter(espresso=12, croissant=7)
tuesday = Counter(espresso=9, juice=4)
week = monday + tuesday
print(week)
week.update(["espresso", "espresso", "tea"])   # count more items
print(week.most_common(1))
print(sum(week.values()), "items in total")
```

## defaultdict

Grouping things into lists usually starts with "if the key is new, create an empty list". A `defaultdict` creates the default value for you the first time a key is used:

```python run
from collections import defaultdict

orders = [("Ada", "espresso"), ("Alan", "tea"), ("Ada", "croissant"), ("Grace", "tea"), ("Alan", "cake")]
by_customer = defaultdict(list)
for name, item in orders:
    by_customer[name].append(item)        # no need to check whether the key exists
print(dict(by_customer))

totals = defaultdict(int)                   # int() is 0
for name, item in orders:
    totals[name] += 1
print(dict(totals))
```

The argument is a function that makes the default: `list`, `int`, `set`, or any function of your own.

## deque

A `deque` ("deck", double-ended queue) adds and removes items quickly at **both** ends. Removing from the front of a normal list is slow for long lists, because every other item has to move; a deque does not have that problem:

```python run
from collections import deque

queue = deque(["Ada", "Alan"])
queue.append("Grace")          # joins at the back
first = queue.popleft()        # served from the front
print(first, list(queue))
```

With `maxlen`, a deque keeps only the most recent items: perfect for "the last 5 readings" or "recently viewed":

```python run
from collections import deque

recent = deque(maxlen=3)
for page in ["home", "academy", "lesson 1", "lesson 2", "lesson 3"]:
    recent.append(page)
    print(list(recent))
```

## namedtuple

A tuple whose fields have names reads much better than `point[0]` and `point[1]`:

```python run
from collections import namedtuple

Station = namedtuple("Station", ["name", "lat", "lon"])
athens = Station("Athens", 37.98, 23.73)
print(athens.name, athens.lat)
print(athens)
```

In Module 10 you will meet **data classes**, a more flexible way to do the same.

````exercise
title: Most common words
prompt: |
  Read `review.txt`, lowercase it, remove the punctuation characters `.,!?;:"` and split it into words. Use a `Counter` to print the 3 most common words that are **not** in the `STOP_WORDS` set, as `word: count`:

  ```text
  coffee: 4
  service: 3
  bread: 2
  ```
files:
  review.txt: |
    The coffee was excellent! The bread was fresh, and the coffee was hot.
    Service was slow at first; the service improved after nine.
    Great coffee, great bread. Coffee lovers: the service is friendly.
starter: |
  from collections import Counter

  STOP_WORDS = {"the", "was", "and", "at", "is", "after", "a"}
solution: |
  from collections import Counter

  STOP_WORDS = {"the", "was", "and", "at", "is", "after", "a"}

  with open("review.txt", encoding="utf-8") as f:
      text = f.read().lower()
  for ch in '.,!?;:"':
      text = text.replace(ch, " ")
  counts = Counter(w for w in text.split() if w not in STOP_WORDS)
  for word, n in counts.most_common(3):
      print(f"{word}: {n}")
tests: |
  check(output_lines[:3] == ["coffee: 4", "service: 3", "bread: 2"] or output_lines[:3] == ["coffee: 4", "service: 3", "great: 2"], "The top three should be coffee: 4, service: 3, then a word with 2.")
  check(len(output_lines) == 3, "Print exactly three lines.")
  check("Counter" in source and "most_common" in source, "Use Counter and most_common.")
hints:
  - "Replace each punctuation character with a space, then split."
  - "`Counter(w for w in words if w not in STOP_WORDS).most_common(3)`"
````

````exercise
title: Group by platform
prompt: |
  Using a `defaultdict(list)`, group the departures by platform, then print the platforms in ascending order with their destinations in departure order:

  ```text
  Platform 1: Volos, Chalkida
  Platform 3: Patras, Kalamata
  Platform 4: Thessaloniki
  ```
starter: |
  from collections import defaultdict

  departures = [("08:15", "Patras", 3), ("09:00", "Thessaloniki", 4), ("09:40", "Volos", 1),
                ("11:30", "Kalamata", 3), ("12:05", "Chalkida", 1)]
solution: |
  from collections import defaultdict

  departures = [("08:15", "Patras", 3), ("09:00", "Thessaloniki", 4), ("09:40", "Volos", 1),
                ("11:30", "Kalamata", 3), ("12:05", "Chalkida", 1)]

  by_platform = defaultdict(list)
  for time, destination, platform in departures:
      by_platform[platform].append(destination)
  for platform in sorted(by_platform):
      print(f"Platform {platform}: {', '.join(by_platform[platform])}")
tests: |
  check(output_lines == ["Platform 1: Volos, Chalkida", "Platform 3: Patras, Kalamata", "Platform 4: Thessaloniki"], "The output should list platforms 1, 3 and 4 with their destinations.")
  check("defaultdict(list)" in source, "Use defaultdict(list).")
hints:
  - "`by_platform[platform].append(destination)` works even the first time a platform appears."
  - "Loop over `sorted(by_platform)` to print in platform order."
````

```quiz
- q: "What is `Counter(\"banana\")[\"a\"]`?"
  options:
    - "`1`"
    - "`3`"
    - "An error"
  answer: 1
  explain: "Counter counts each character of the string: three a's."
- q: "What does `defaultdict(int)` give for a key that has never been used?"
  options:
    - "A KeyError"
    - "`0`"
    - "`None`"
  answer: 1
  explain: "It calls int(), which returns 0, and stores it."
- q: "Why use a deque for a queue instead of a list?"
  options:
    - "Lists cannot hold strings"
    - "Removing from the front of a long list is slow; a deque does it quickly"
    - "Deques are sorted"
  answer: 1
  explain: "list.pop(0) shifts every remaining item; deque.popleft() does not."
```

## Key ideas

- `Counter` counts anything iterable; `most_common(n)` ranks; counters add together.
- `defaultdict(list)` / `defaultdict(int)` remove "is this key new?" code.
- `deque` is fast at both ends; `maxlen` keeps a sliding window.
- `namedtuple` gives tuple fields readable names.
