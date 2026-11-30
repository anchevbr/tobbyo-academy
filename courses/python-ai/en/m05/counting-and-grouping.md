---
title: Counting and grouping with dictionaries
status: published
description: Use dictionaries to count how often things appear, find the most common, add up totals per group, collect items into groups, and work with a list of records.
objectives:
  - "Count how often each value appears with a dictionary and get()"
  - "Find the most common value, and sort values by their count"
  - "Add up a total for each group"
  - "Collect items into lists, one list per group"
  - "Go through a list of records stored as dictionaries"
---
Your class is voting on where to go for the school trip. The teacher reads out the votes one by one: "beach", "zoo", "museum", "zoo", "beach"... and keeps a tally on the board. For each vote, she looks for that place on the board. If it is already there, she adds a mark next to it. If it is not there yet, she writes it down with one mark.

```text
beach   |||
zoo     ||||
museum  |
park    |
```

At the end, the board shows how many votes each place got, and the winner is easy to see.

That board is a dictionary: each place is a **key**, and its number of marks is the **value**. Counting with a dictionary is one of the most useful things you will ever do in programming. Search engines count words, shops count sales, scientists count measurements, and, as you will see in Part 3, machine learning starts by counting things in data.

## Counting with a dictionary

Here is the teacher's method in Python:

```python run
votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]
counts = {}

for place in votes:
    if place in counts:
        counts[place] += 1
    else:
        counts[place] = 1

print(counts)
```

For each vote: if the place is already a key, add 1 to its count. If not, create it with a count of 1. That is exactly the tally on the board.

Follow the first rounds:

| Round | `place` | Already a key? | `counts` after |
|---|---|---|---|
| 1 | `"beach"` | no | `{"beach": 1}` |
| 2 | `"zoo"` | no | `{"beach": 1, "zoo": 1}` |
| 3 | `"museum"` | no | `{..., "museum": 1}` |
| 4 | `"zoo"` | yes | `{"beach": 1, "zoo": 2, "museum": 1}` |
| 5 | `"beach"` | yes | `{"beach": 2, "zoo": 2, "museum": 1}` |

### The short way, with get

`.get()` with a default makes this a single line. `counts.get(place, 0)` is the current count, or 0 if the place has not been seen yet. Add 1 and store it:

```python run
votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]
counts = {}

for place in votes:
    counts[place] = counts.get(place, 0) + 1

print(counts)
```

This line is worth remembering exactly: **`counts[x] = counts.get(x, 0) + 1`**. It is the standard way to count anything with a dictionary.

Why not just `counts[place] += 1`? Because the first time a place appears, it is not a key yet, and `+=` has to read the old value first: `KeyError`.

## The most common value

Which place won? Remember the "biggest so far" pattern from Module 4. Here, we compare **counts**, but we want to remember the **key**:

```python run
counts = {"beach": 3, "zoo": 4, "museum": 1, "park": 1}
winner = None

for place, n in counts.items():
    if winner is None or n > counts[winner]:
        winner = place

print(f"Winner: {winner} with {counts[winner]} votes")
```

`winner` starts as `None`, meaning "no winner yet", so the first place always becomes the first winner. Then each place takes over only if it has **more** votes.

Python can also do this in one line. `max()` accepts a `key`, just like `sorted()`. `max(counts, key=counts.get)` means: "go through the keys, and pick the one whose `counts.get(...)` is biggest":

```python run
counts = {"beach": 3, "zoo": 4, "museum": 1, "park": 1}
print(max(counts, key=counts.get))
```

Careful: `max(counts)` **without** the key compares the keys themselves, in alphabetical order, and would say "zoo" only because z comes last in the alphabet!

### Sorting by count

To list everything from most to least common, sort the keys with the same key function:

```python run
counts = {"beach": 3, "zoo": 4, "museum": 1, "park": 1}
for place in sorted(counts, key=counts.get, reverse=True):
    print(f"{place:<8}{counts[place]}")
```

When two counts are equal, like museum and park, `sorted` keeps them in the order they were in before. Here, museum was added to the dictionary first, so it comes first.

## Letter frequencies and percentages

How often does each letter appear in a text? This is called the **frequency** of the letters. Long ago, people broke secret codes by counting letters: in English texts, "e" is the most common letter, so the most common symbol in a coded English message probably stands for "e".

```python run
text = "Banana bread and bananas"
counts = {}

for ch in text.lower():
    if ch.isalpha():
        counts[ch] = counts.get(ch, 0) + 1

total = sum(counts.values())
for letter in sorted(counts, key=counts.get, reverse=True):
    share = counts[letter] / total
    print(f"{letter}: {counts[letter]} ({share:.0%})")
```

`sum(counts.values())` adds up all the counts: 21 letters. Each letter's **share** is its count divided by the total: "a" appears 8 times out of 21, which is 0.38, or 38%. The format `:.0%` from Module 2 turns 0.38 into `38%`.

Shares like this are the beginning of **statistics**, the maths of understanding data.

## A total for each group

A dictionary can also add up a **total per group**. A café records every sale as a (category, amount) pair. How much did each category earn today?

```python run
sales = [("drinks", 2.20), ("food", 4.50), ("drinks", 1.80),
         ("snacks", 1.20), ("food", 6.00), ("drinks", 3.00)]
totals = {}

for category, amount in sales:
    totals[category] = totals.get(category, 0) + amount

for category in sorted(totals):
    print(f"{category:<8}€{totals[category]:6.2f}")
```

It is the counting pattern again, but instead of adding 1, each round adds the **amount**. Counting is really a special case of adding up, where every item is worth 1.

## Collecting items into groups

Sometimes you do not want a number per group, but the **items themselves**: all the words that start with the same letter, all the students in the same class. The value for each key is then a **list**:

```python run
words = ["apple", "banana", "avocado", "cherry", "blueberry", "apricot"]
groups = {}

for word in words:
    letter = word[0]
    if letter not in groups:
        groups[letter] = []
    groups[letter].append(word)

for letter in sorted(groups):
    print(f"{letter}: {', '.join(groups[letter])}")
```

For each word: if its group does not exist yet, create an **empty list** for it. Then append the word to its group's list. `groups[letter].append(word)` reads in two steps: `groups[letter]` is the list for that letter, and `.append(word)` adds to it.

## A list of records

Real data often comes as a list of **records**: one dictionary per person, product or measurement, all with the same keys. It is just like a table, where each dictionary is one row:

```python run
students = [
    {"name": "Mia", "class": "5A", "score": 72},
    {"name": "Leo", "class": "5B", "score": 45},
    {"name": "Priya", "class": "5A", "score": 90},
    {"name": "Omar", "class": "5B", "score": 81},
]

for s in students:
    if s["score"] >= 50:
        print(f"{s['name']} ({s['class']}) passed with {s['score']}.")
```

All the patterns you know work on records. Here is the average score per class, built from a total and a count per group:

```python run
students = [
    {"name": "Mia", "class": "5A", "score": 72},
    {"name": "Leo", "class": "5B", "score": 45},
    {"name": "Priya", "class": "5A", "score": 90},
    {"name": "Omar", "class": "5B", "score": 81},
]
totals = {}
counts = {}

for s in students:
    c = s["class"]
    totals[c] = totals.get(c, 0) + s["score"]
    counts[c] = counts.get(c, 0) + 1

for c in sorted(totals):
    print(f"{c}: average {totals[c] / counts[c]:.1f}")
```

Class 5A: (72 + 90) ÷ 2 = 81.0. Class 5B: (45 + 81) ÷ 2 = 63.0.

## Common mistakes

**`counts[x] += 1` for a new key.** The first time, there is no old value: `KeyError`. Use `counts[x] = counts.get(x, 0) + 1`.

**`max(counts)` without a key.** That compares the keys alphabetically. Use `max(counts, key=counts.get)`.

**Appending to a group that does not exist.** `groups[letter].append(word)` gives a `KeyError` if the list was never created. Create it first with `groups[letter] = []`.

**Creating the dictionary inside the loop.** `counts = {}` must come before the loop, or it is emptied every round.

## Your turn

```exercise
title: Class vote
prompt: |
  Count the votes in the starter's list with a dictionary. Then print each place with its number of votes, from most to fewest, like `zoo: 4`, and finally `Winner: zoo`.

  For the starter's votes:

  `zoo: 4`, `beach: 3`, `museum: 1`, `park: 1`, `Winner: zoo`
starter: |
  votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]
solution: |
  votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]
  counts = {}
  for place in votes:
      counts[place] = counts.get(place, 0) + 1
  for place in sorted(counts, key=counts.get, reverse=True):
      print(f"{place}: {counts[place]}")
  print(f"Winner: {max(counts, key=counts.get)}")
tests: |
  import io, contextlib
  check(output_lines == ["zoo: 4", "beach: 3", "museum: 1", "park: 1", "Winner: zoo"], "The output should be: zoo: 4 / beach: 3 / museum: 1 / park: 1 / Winner: zoo")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      exec(source.replace('votes = ["beach", "zoo", "museum", "zoo", "beach", "zoo", "park", "beach", "zoo"]', 'votes = ["park", "museum", "park", "zoo"]'), {})
  got = [l.strip() for l in buf.getvalue().strip().splitlines()]
  check(got == ["park: 2", "museum: 1", "zoo: 1", "Winner: park"], "For the votes park, museum, park, zoo the output should be: park: 2 / museum: 1 / zoo: 1 / Winner: park\nYour program printed:\n" + "\n".join(got))
hints:
  - "Count: counts[place] = counts.get(place, 0) + 1"
  - "Sort from most to fewest: sorted(counts, key=counts.get, reverse=True)"
  - "The winner: max(counts, key=counts.get)"
```

````exercise
title: Letter frequencies
prompt: |
  Ask for a line of text with `input("Text: ")`. Count how often each **letter** appears, ignoring capitals and anything that is not a letter. Then print the three most common letters with their counts, most common first, as `letter: count`. If two letters have the same count, the one that appeared first in the text comes first.

  For `Banana bread and bananas`:

  ```text
  a: 8
  n: 5
  b: 3
  ```
stdin: ["Banana bread and bananas"]
starter: |
  text = input("Text: ")
  counts = {}
solution: |
  text = input("Text: ")
  counts = {}
  for ch in text.lower():
      if ch.isalpha():
          counts[ch] = counts.get(ch, 0) + 1
  ranked = sorted(counts, key=counts.get, reverse=True)
  for letter in ranked[:3]:
      print(f"{letter}: {counts[letter]}")
tests: |
  def top(t):
      return [l.rstrip() for l in run_again([t]).strip().splitlines()][1:]
  check(defined("counts") and counts.get("a") == 8 and "A" not in counts and " " not in counts, "counts should hold small letters only; 'a' appears 8 times.")
  check(top("Banana bread and bananas") == ["a: 8", "n: 5", "b: 3"], "For 'Banana bread and bananas' print a: 8 / n: 5 / b: 3")
  check(top("Mississippi!") == ["i: 4", "s: 4", "p: 2"], "For 'Mississippi!' print i: 4 / s: 4 / p: 2")
hints:
  - "Loop over text.lower() and count only the characters where ch.isalpha() is True."
  - "Sort the letters by their count: sorted(counts, key=counts.get, reverse=True)."
  - "Then print the first three with a slice: [:3]."
````

```exercise
title: Sales by category
prompt: |
  The starter has a day's sales as (category, amount) pairs. Add up a total for each category, then print the categories in alphabetical order with their totals, and finally the total for the whole day:

  `drinks: €7.00`, `food: €10.50`, `snacks: €1.20`, `Day total: €18.70`
starter: |
  sales = [("drinks", 2.20), ("food", 4.50), ("drinks", 1.80),
           ("snacks", 1.20), ("food", 6.00), ("drinks", 3.00)]
solution: |
  sales = [("drinks", 2.20), ("food", 4.50), ("drinks", 1.80),
           ("snacks", 1.20), ("food", 6.00), ("drinks", 3.00)]
  totals = {}
  for category, amount in sales:
      totals[category] = totals.get(category, 0) + amount
  for category in sorted(totals):
      print(f"{category}: €{totals[category]:.2f}")
  print(f"Day total: €{sum(totals.values()):.2f}")
tests: |
  check(output_lines == ["drinks: €7.00", "food: €10.50", "snacks: €1.20", "Day total: €18.70"], "The output should be: drinks: €7.00 / food: €10.50 / snacks: €1.20 / Day total: €18.70")
  check(defined("totals") and isinstance(totals, dict), "Keep the totals in a dictionary called totals.")
hints:
  - "for category, amount in sales: unpacks each pair."
  - "totals[category] = totals.get(category, 0) + amount"
  - "The day total is sum(totals.values())."
```

```exercise
title: Words by first letter
prompt: |
  Ask for a sentence with `input("Words: ")`. Group the words by their first letter (in small letters), keeping each group's words in the order they appeared. Print one line per letter, in alphabetical order, like:

  `a: apple, avocado`
stdin: ["apple Banana avocado cherry blueberry"]
starter: |
  words = input("Words: ").lower().split()
  groups = {}
solution: |
  words = input("Words: ").lower().split()
  groups = {}
  for word in words:
      letter = word[0]
      if letter not in groups:
          groups[letter] = []
      groups[letter].append(word)
  for letter in sorted(groups):
      print(f"{letter}: {', '.join(groups[letter])}")
tests: |
  def res(t):
      return [l.strip() for l in run_again([t]).strip().splitlines()][1:]
  check(res("apple Banana avocado cherry blueberry") == ["a: apple, avocado", "b: banana, blueberry", "c: cherry"], "For 'apple Banana avocado cherry blueberry' the output should be: a: apple, avocado / b: banana, blueberry / c: cherry")
  check(res("dog cat dolphin") == ["c: cat", "d: dog, dolphin"], "For 'dog cat dolphin' the output should be: c: cat / d: dog, dolphin")
hints:
  - "For each word, its group is word[0]."
  - "If the letter is not yet a key, create an empty list for it first. Then append the word."
  - "Print with sorted(groups) and \", \".join(groups[letter])."
```

```quiz
- q: "Why does `counts[x] += 1` fail the first time `x` is seen?"
  options:
    - "Because += does not work with dictionaries"
    - "Because x is not a key yet, so there is no old value to add to"
    - "Because counts must be a list"
  answer: 1
  explain: "+= reads the current value first. A missing key gives a KeyError. counts.get(x, 0) + 1 avoids it."
- q: "`counts = {\"apple\": 5, \"zebra\": 1}`. What does `max(counts)` give?"
  options:
    - "`\"apple\"`"
    - "`\"zebra\"`"
    - "`5`"
  answer: 1
  explain: "Without a key, max compares the keys alphabetically, and \"zebra\" comes last. max(counts, key=counts.get) gives \"apple\"."
- q: "A letter appears 6 times in a text of 24 letters. What is its share?"
  options:
    - "6%"
    - "25%"
    - "4%"
  answer: 1
  explain: "6 ÷ 24 = 0.25, which is 25%."
- q: "In a grouping loop, what must happen before `groups[key].append(item)` the first time?"
  options:
    - "groups[key] = []"
    - "groups[key] = 0"
    - "Nothing"
  answer: 0
  explain: "The group's list must exist before you can append to it."
- q: "What is a list of records?"
  options:
    - "A list of dictionaries that all have the same keys, like the rows of a table"
    - "A list of numbers"
    - "A dictionary of lists"
  answer: 0
  explain: "Each dictionary is one record (one row), and the keys are the columns."
```

## Key ideas

- To **count**: `counts[x] = counts.get(x, 0) + 1` for each item.
- The most common: `max(counts, key=counts.get)`. From most to least: `sorted(counts, key=counts.get, reverse=True)`.
- A **share** is a count divided by the total; `:.0%` shows it as a percentage.
- A **total per group** is the counting pattern, adding the amount instead of 1.
- To **group** items: create an empty list for a new key, then append to it.
- A **list of records** (dictionaries with the same keys) is like a table with one dictionary per row.

## New words

- **Tally**: a running count of how many times each thing appears.
- **Frequency**: how often something appears.
- **Share (proportion)**: a part divided by the whole, often shown as a percentage.
- **Statistics**: the maths of collecting and understanding data.
- **Record**: one row of data, like one student or one sale, often stored as a dictionary.
