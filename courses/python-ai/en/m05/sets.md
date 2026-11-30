---
title: Sets
status: published
description: Keep only unique values with a set, check membership quickly, and combine sets with union, intersection and difference, just like Venn diagrams in maths.
objectives:
  - "Create a set, and remove duplicates from a list with set()"
  - "Add and remove items, and check membership with in"
  - "Explain why checking in a set is much faster than checking in a list"
  - "Combine sets with union, intersection and difference, and draw them as a Venn diagram"
  - "Remember what you have already seen with a set"
---
You collect football stickers. When you open a new packet, the only question that matters is: **do I already have this one?** If you do, it is a duplicate, and it does not make your collection any bigger. Your collection is about **which** stickers you have, not how many copies, and not in which order you got them.

Or think of the guest list for a party. Leo is invited. If someone writes "Leo" on the list twice, Leo is still one guest.

For groups like these, where every value counts **only once** and the order does not matter, Python has the **set**. Sets are also the computer version of something you may know from maths lessons: the **Venn diagram**, with its overlapping circles.

## Making a set

A set is written with curly brackets, like a dictionary, but with single values instead of key: value pairs:

```python run
stickers = {"lion", "tiger", "zebra", "lion"}
print(stickers)
print(len(stickers))
```

"lion" was written twice, but the set keeps only **one** copy. A set never contains duplicates.

You may also notice that the set may print its items in a different order from the one you typed. A set has **no order**, so there is no first or last item, and no index: `stickers[0]` is a `TypeError`. If you need the items in order, use `sorted()`, which gives a sorted list.

### From a list to a set

`set()` turns a list (or a string, or a range) into a set. That is the quickest way to **remove duplicates**:

```python run
visitors = ["Ana", "Ben", "Ana", "Lily", "Ben", "Ana"]
unique = set(visitors)
print(len(visitors))
print(len(unique))
print(sorted(unique))
```

6 visits, but only 3 different visitors. A website counting "unique visitors" does exactly this.

### The empty set

Careful: `{}` is **not** an empty set. Because dictionaries came first in Python, `{}` is an empty **dictionary**. An empty set is written `set()`:

```python run
a = {}
b = set()
print(type(a).__name__)
print(type(b).__name__)
```

## Adding, removing and checking

```python run
album = {"lion", "tiger"}
album.add("zebra")
album.add("lion")
print(album)

album.remove("tiger")
album.discard("giraffe")
print(album)

print("zebra" in album)
print("tiger" in album)
```

- `.add()` adds one item. Adding something that is already there changes nothing.
- `.remove()` removes an item, and gives a `KeyError` if it is not there.
- `.discard()` removes an item if it is there, and does nothing if it is not. No error.
- `in` checks whether an item is in the set.

## Why sets are fast

Imagine a list with a million usernames. To check whether "sam_42" is taken, `"sam_42" in names` has to look at the names **one by one**, from the start, until it finds it or reaches the end. That can be a million comparisons, for every single check.

A set works differently. When an item is added, the set uses a clever calculation (called a **hash**) to decide exactly where to store it, like a library that always puts a book on a shelf chosen by its title. To check for "sam_42", the set does the same calculation and looks in that **one place**. Whether the set has ten items or ten million, a check takes about the same, tiny amount of time.

Let us see it. This program checks for a number that is not there, 200 times, in a list and in a set of 100,000 numbers:

```python run
import time

numbers_list = list(range(100000))
numbers_set = set(numbers_list)

start = time.time()
for _ in range(200):
    -1 in numbers_list
list_time = time.time() - start

start = time.time()
for _ in range(200):
    -1 in numbers_set
set_time = time.time() - start

print(f"List: {list_time:.3f} seconds")
print(f"Set:  {set_time:.5f} seconds")
```

(`import time` loads Python's time tools, and `time.time()` reads the clock in seconds.) The exact numbers depend on your computer, but the set is many hundreds of times faster. So when a program must check membership many times in a big collection, use a set. Dictionaries use the same trick for their keys, which is why looking up a key is fast too.

## Set maths: Venn diagrams

Sets can be combined, just like the circles of a Venn diagram. Here are the friends who like pizza and the friends who like pasta:

```python run
pizza = {"Mia", "Leo", "Sam", "Ava"}
pasta = {"Sam", "Ava", "Omar"}

print(sorted(pizza & pasta))
print(sorted(pizza | pasta))
print(sorted(pizza - pasta))
print(sorted(pasta - pizza))
```

```text
     pizza only          both          pasta only
  +--------------+----------------+--------------+
  |   Mia, Leo   |    Sam, Ava    |     Omar     |
  +--------------+----------------+--------------+
  <----------- pizza ------------>
                 <------------ pasta ------------>
```

| Operation | Symbol | Method | Means | Here |
|---|---|---|---|---|
| **Intersection** | `a & b` | `a.intersection(b)` | in **both** | Sam, Ava |
| **Union** | `a \| b` | `a.union(b)` | in **either** (or both) | all five friends |
| **Difference** | `a - b` | `a.difference(b)` | in `a` but **not** in `b` | Mia, Leo |

The order matters for difference: `pizza - pasta` is the friends who like only pizza, and `pasta - pizza` is those who like only pasta (just Omar).

There is one more: `a ^ b`, the **symmetric difference**, gives the items in exactly one of the two sets, not both: Mia, Leo and Omar.

Let us check the union with some maths. 4 friends like pizza, 3 like pasta, but 4 + 3 = 7 is too many, because Sam and Ava were counted twice. The rule is: **union = first + second − both** = 4 + 3 − 2 = **5**.

```python run
pizza = {"Mia", "Leo", "Sam", "Ava"}
pasta = {"Sam", "Ava", "Omar"}
print(len(pizza | pasta))
print(len(pizza) + len(pasta) - len(pizza & pasta))
```

## Remembering what you have seen

A very common job for a set is to remember what has already happened. This program spots repeated words, as someone types them:

```python run input
seen = set()

word = input("Word (or done): ")
while word != "done":
    if word in seen:
        print(f"Already seen: {word}")
    else:
        seen.add(word)
    word = input("Word (or done): ")

print(f"{len(seen)} different words")
--- input ---
cat
dog
cat
fish
dog
done
```

The set `seen` starts empty, with `set()`. Each new word is added; each repeated word is spotted with a fast `in` check.

## Common mistakes

**`{}` for an empty set.** That is an empty dictionary. Use `set()`.

**Expecting an order or an index.** Sets have no order. Use `sorted(s)` when you need one.

**Putting a list in a set.** Like dictionary keys, set items must be unchangeable: `{[1, 2]}` is a `TypeError`. Use a tuple.

**Using a set when duplicates matter.** For counting how often something appears, use a dictionary. A set only knows whether it appeared at all.

**`remove` for an item that may not be there.** It gives a `KeyError`. Use `discard`.

## Your turn

````exercise
title: Unique words
prompt: |
  Ask for a sentence with `input("Sentence: ")` and print how many **different** words it contains, ignoring capitals, followed by the words in alphabetical order, separated by spaces. For `The cat saw the other cat`:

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
  - "set(sentence.lower().split()) gives the different words."
  - "sorted() turns the set into an alphabetical list, ready for \" \".join(...)."
````

````exercise
title: Sticker swap
prompt: |
  Mia and Leo collect animal stickers. Using set operations, print three sorted lists:

  ```text
  Both have: ['lion', 'panda']
  Mia can give Leo: ['tiger', 'zebra']
  Different stickers in total: 6
  ```
starter: |
  mia = {"lion", "tiger", "zebra", "panda"}
  leo = {"panda", "lion", "koala", "eagle"}
solution: |
  mia = {"lion", "tiger", "zebra", "panda"}
  leo = {"panda", "lion", "koala", "eagle"}
  print("Both have:", sorted(mia & leo))
  print("Mia can give Leo:", sorted(mia - leo))
  print("Different stickers in total:", len(mia | leo))
tests: |
  check(output_lines == ["Both have: ['lion', 'panda']", "Mia can give Leo: ['tiger', 'zebra']", "Different stickers in total: 6"], "Print the three lines exactly as shown.")
  check("&" in source and "-" in source and "|" in source, "Use the set operators &, - and |.")
hints:
  - "mia & leo: the stickers in both sets."
  - "mia - leo: the stickers Mia has and Leo does not."
  - "len(mia | leo): how many different stickers there are altogether."
````

```exercise
title: Already seen
prompt: |
  Ask for words with `input("Word (or done): ")` until `done`. When a word has been typed before, print `Already seen: <word>`. At the end, print how many different words were typed, like `3 different words`. Use a set to remember the words.
stdin: ["cat", "dog", "cat", "fish", "dog", "done"]
starter: |
  seen = set()
solution: |
  seen = set()
  word = input("Word (or done): ")
  while word != "done":
      if word in seen:
          print(f"Already seen: {word}")
      else:
          seen.add(word)
      word = input("Word (or done): ")
  print(f"{len(seen)} different words")
tests: |
  def replies(ws):
      return [l.strip() for l in run_again(ws).strip().splitlines() if not l.startswith("Word")]
  check(replies(["cat", "dog", "cat", "fish", "dog", "done"]) == ["Already seen: cat", "Already seen: dog", "3 different words"], "For cat, dog, cat, fish, dog: Already seen: cat / Already seen: dog / 3 different words")
  check(replies(["done"]) == ["0 different words"], "If the first word is done: 0 different words")
  check(replies(["a", "a", "a", "done"]) == ["Already seen: a", "Already seen: a", "1 different words"], "For a, a, a: Already seen: a twice, then 1 different words")
hints:
  - "Ask before the loop, and again at the end of the loop's block."
  - "if word in seen: print the message; else: seen.add(word)."
```

````exercise
title: Course enrolment
prompt: |
  Two sets list the students enrolled in two courses. Print three sorted lists (use `sorted()`):

  1. `Both:` students in both courses;
  2. `Only Python:` students in Python but not in Data;
  3. `All:` everyone, without duplicates.

  ```text
  Both: ['Sam', 'Zara']
  Only Python: ['Ken', 'Nina']
  All: ['Ana', 'Ken', 'Nina', 'Sam', 'Zara']
  ```
starter: |
  python = {"Nina", "Ken", "Zara", "Sam"}
  data = {"Zara", "Sam", "Ana"}
solution: |
  python = {"Nina", "Ken", "Zara", "Sam"}
  data = {"Zara", "Sam", "Ana"}
  print("Both:", sorted(python & data))
  print("Only Python:", sorted(python - data))
  print("All:", sorted(python | data))
tests: |
  check(output_lines == ["Both: ['Sam', 'Zara']", "Only Python: ['Ken', 'Nina']", "All: ['Ana', 'Ken', 'Nina', 'Sam', 'Zara']"], "Print the three sorted lists exactly as shown.")
  check("&" in source and "-" in source and "|" in source, "Use the set operators &, - and |.")
hints:
  - "python & data is the intersection; python - data the difference; python | data the union."
````

```quiz
- q: "What is `len({1, 2, 2, 3, 3, 3})`?"
  options:
    - "6"
    - "3"
    - "1"
  answer: 1
  explain: "A set keeps only one copy of each value: {1, 2, 3}."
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
- q: "A program must check, many times, whether a username is already taken among a million names. Which collection makes each check fast?"
  options:
    - "A list"
    - "A tuple"
    - "A set"
  answer: 2
  explain: "A set finds an item in about the same short time however big it is. A list checks the items one by one."
- q: "12 students play football, 8 play tennis, and 5 play both. How many play at least one of the two?"
  options:
    - "20"
    - "15"
    - "25"
  answer: 1
  explain: "Union = first + second − both = 12 + 8 − 5 = 15."
```

## Key ideas

- A **set** holds unique values, with no order and no index: `{"lion", "tiger"}`. The empty set is `set()`.
- `set(a_list)` removes duplicates. Use `sorted()` to get the items in order.
- `.add()`, `.remove()`, `.discard()`, and `in` to check membership.
- Checking `in` a set is fast, whatever its size, because sets use a hash to know where each item lives.
- `a & b` (both), `a | b` (either), `a - b` (in `a` only), `a ^ b` (in exactly one).
- len(a | b) = len(a) + len(b) − len(a & b).

## New words

- **Set**: an unordered collection of unique values.
- **Duplicate**: a value that appears more than once.
- **Membership**: whether a value is in a collection, checked with `in`.
- **Hash**: a calculation that turns a value into a storage place, which makes sets and dictionaries fast.
- **Intersection, union, difference**: the items in both sets, in either set, and in one set but not the other.
- **Venn diagram**: a drawing of sets as overlapping circles.
