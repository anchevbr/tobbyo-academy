---
title: Sets
status: published
description: Use sets to remove duplicates, test membership quickly, and compare groups with union, intersection and difference.
objectives:
  - "Create sets and remove duplicates with set()"
  - "Combine and compare sets with |, & and -"
  - "Know when a set is a better choice than a list"
---
A **set** is an unordered collection with **no duplicates**. It answers one question extremely quickly: "is this in the group?" And it can compare whole groups at once: who is in both, in either, in one but not the other.

## Creating sets

```python run
colours = {"red", "green", "blue", "green"}
print(colours)            # the duplicate is gone; the order is not guaranteed
print(len(colours))
print("red" in colours)
visitors = ["ada", "alan", "ada", "grace", "alan", "ada"]
print(len(set(visitors)), "different visitors")
```

`set(items)` is the quickest way to remove duplicates. Sets have no positions, so `colours[0]` is an error. An empty set is written `set()`, because `{}` is an empty dictionary.

```python run
tags = set()
tags.add("python")
tags.add("ai")
tags.add("python")       # already there: nothing happens
tags.discard("java")     # not there: no error with discard
print(sorted(tags))
```

## Comparing groups

```python run
python_club = {"Eleni", "Marco", "Yuki", "Sam"}
robotics_club = {"Yuki", "Sam", "Ana"}
print(python_club & robotics_club)   # in both (intersection)
print(python_club | robotics_club)   # in either (union)
print(python_club - robotics_club)   # in Python but not robotics (difference)
print(python_club ^ robotics_club)   # in exactly one (symmetric difference)
```

Printing a set shows it in no particular order. Use `sorted(...)` when you need a predictable order, as the exercises below do.

## Why sets are fast

To check `x in some_list`, Python looks at the items one by one. With a million items, that can be a million comparisons. A set (like a dictionary's keys) uses a technique called **hashing** to jump straight to where the item would be, so `x in some_set` takes about the same time whatever its size. That is also why set items, and dictionary keys, must be immutable: numbers, strings and tuples, but not lists.

````exercise
title: Unique words
prompt: |
  Read a sentence and print how many **different** words it contains, ignoring capitals, followed by the words in alphabetical order, separated by spaces. For `The cat saw the other cat`:

  ```text
  4 different words
  cat other saw the
  ```
stdin: ["The cat saw the other cat"]
starter: |
  sentence = input("Sentence: ")
solution: |
  sentence = input("Sentence: ")
  words = set(sentence.lower().split())
  print(f"{len(words)} different words")
  print(" ".join(sorted(words)))
tests: |
  def res(t):
      return [l.rstrip() for l in run_again([t]).strip().splitlines()][1:]
  check(res("The cat saw the other cat") == ["4 different words", "cat other saw the"], "For 'The cat saw the other cat': 4 different words / cat other saw the")
  check(res("Go go GO stop") == ["2 different words", "go stop"], "Capitals should not count as different words: 'Go go GO stop' has 2.")
  check("set(" in source, "Use a set to remove the duplicates.")
hints:
  - "`set(sentence.lower().split())` gives the different words."
  - "`sorted()` turns the set into an alphabetical list, ready for `\" \".join(...)`."
````

````exercise
title: Course enrolment
prompt: |
  Two sets list the students enrolled in two courses. Print three sorted lists (use `sorted()`):

  1. `Both:` students in both courses,
  2. `Only Python:` students in Python but not Data,
  3. `All:` everyone, without duplicates.

  ```text
  Both: ['Sam', 'Yuki']
  Only Python: ['Eleni', 'Marco']
  All: ['Ana', 'Eleni', 'Marco', 'Sam', 'Yuki']
  ```
starter: |
  python = {"Eleni", "Marco", "Yuki", "Sam"}
  data = {"Yuki", "Sam", "Ana"}
solution: |
  python = {"Eleni", "Marco", "Yuki", "Sam"}
  data = {"Yuki", "Sam", "Ana"}
  print("Both:", sorted(python & data))
  print("Only Python:", sorted(python - data))
  print("All:", sorted(python | data))
tests: |
  check(output_lines == ["Both: ['Sam', 'Yuki']", "Only Python: ['Eleni', 'Marco']", "All: ['Ana', 'Eleni', 'Marco', 'Sam', 'Yuki']"], "Print the three sorted lists exactly as shown.")
  check("&" in source and "-" in source and "|" in source, "Use the set operators &, - and |.")
hints:
  - "`python & data` is the intersection; `python - data` the difference; `python | data` the union."
````

```quiz
- q: "What is `len({1, 2, 2, 3, 3, 3})`?"
  options:
    - "6"
    - "3"
    - "1"
  answer: 1
  explain: "A set keeps only one copy of each value."
- q: "How do you create an empty set?"
  options:
    - "`{}`"
    - "`set()`"
    - "`[]`"
  answer: 1
  explain: "{} is an empty dictionary. Use set() for an empty set."
- q: "Which operator gives the items that are in both sets?"
  options:
    - "`|`"
    - "`&`"
    - "`-`"
  answer: 1
  explain: "& is the intersection; | is the union; - is the difference."
```

## Key ideas

- A set holds unique values, in no particular order: `{a, b}`; `set()` is empty.
- `set(items)` removes duplicates; `in` on a set is fast.
- `&` both, `|` either, `-` in the first only, `^` in exactly one.
- Set items and dictionary keys must be immutable.
