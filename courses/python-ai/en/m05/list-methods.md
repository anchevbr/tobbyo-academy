---
title: Changing and sorting lists
status: published
description: Add, insert and remove items, sort lists in place or into a new list, join a list into text, and understand the difference between copying a list and giving it a second name.
objectives:
  - "Add items with append, insert and extend, and remove them with remove, pop and del"
  - "Find items with index and count"
  - "Sort with .sort() and sorted(), from small to big, big to small, and by length"
  - "Turn a list of strings into one string with join"
  - "Explain why b = a does not copy a list, and copy it with .copy()"
---
Think about the to-do list on your fridge. During the week it changes all the time: you **add** new tasks at the bottom, squeeze an urgent one in at the **top**, **cross out** the ones you have done, and sometimes **sort** them by how important they are.

In the last lesson you learned to make a list and read from it. Lists really become useful when they change while the program runs: a basket that fills up while someone shops, a high-score table that updates after every game, a queue of people waiting.

Lists come with many **methods**: tools you call with a dot, like the string methods in Module 2. There is one big difference, though. String methods always give you a **new** string, because strings cannot change. Most list methods **change the list itself**.

## Adding items

### append: add to the end

`.append()` adds one item to the **end** of the list:

```python run
todo = ["homework", "tidy room"]
todo.append("feed the cat")
print(todo)
```

This is the method you will use most. It is the standard way to build a list in a loop: start with an empty list and append to it, one item per round.

```python run
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)
```

Notice that we do **not** write `todo = todo.append(...)`. The method changes `todo` directly. More about this below.

### insert: add at a position

`.insert(index, item)` puts the item **before** the item at that index. Everything after it moves one place to the right:

```python run
todo = ["homework", "tidy room"]
todo.insert(0, "phone Grandma")
print(todo)
```

Index 0 is the front of the list, so "phone Grandma" is now first.

### extend: add many items

`.extend()` adds all the items of another list to the end:

```python run
todo = ["homework"]
todo.extend(["tidy room", "feed the cat"])
print(todo)
```

Compare it with `append`. `todo.append(["tidy room", "feed the cat"])` would add **one** item, which is itself a list, so you would get a list inside a list. `extend` adds the items one by one.

## Removing items

### remove: by value

`.remove(item)` removes the **first** item with that value:

```python run
todo = ["homework", "tidy room", "feed the cat"]
todo.remove("tidy room")
print(todo)
```

If the item is not in the list, Python stops with a `ValueError`:

```python run error
todo = ["homework"]
todo.remove("swimming")
```

So check first with `in`:

```python run
todo = ["homework"]
task = "swimming"
if task in todo:
    todo.remove(task)
else:
    print(f"No such task: {task}")
```

### pop: take an item out

`.pop()` removes the **last** item and **gives it back**, so you can use it. Think of a pile of plates: you take the top one off the pile, and now it is in your hand.

```python run
plates = ["blue", "red", "green"]
top = plates.pop()
print(top)
print(plates)
```

With an index, `.pop(i)` takes out the item at that position. `.pop(0)` takes the first one, like the first person in a queue being served:

```python run
queue = ["Ana", "Ben", "Lily"]
served = queue.pop(0)
print(f"Now serving: {served}")
print(f"Still waiting: {queue}")
```

### del: delete by position

The `del` statement deletes an item by index, without giving it back. It can also delete a whole slice:

```python run
letters = ["a", "b", "c", "d", "e"]
del letters[1]
print(letters)
del letters[0:2]
print(letters)
```

Which one should you use? If you know the **value**, use `remove`. If you know the **position** and want the item, use `pop`. If you know the position and just want it gone, use `del`.

## Finding items

`.index(item)` tells you the position of the first matching item, and `.count(item)` how many times it appears:

```python run
votes = ["cats", "dogs", "cats", "fish", "cats"]
print(votes.count("cats"))
print(votes.index("dogs"))
```

Like `remove`, `index` gives a `ValueError` if the item is not there.

## Sorting

### sort(): sort the list itself

`.sort()` puts the items in order, from smallest to biggest. Numbers are sorted by size, strings in alphabetical order:

```python run
scores = [42, 17, 88, 63, 95]
scores.sort()
print(scores)

names = ["Omar", "Ava", "Leo", "Mia"]
names.sort()
print(names)
```

To sort from **biggest to smallest**, add `reverse=True`:

```python run
scores = [42, 17, 88, 63, 95]
scores.sort(reverse=True)
print(scores)
print(f"Top score: {scores[0]}")
```

### sorted(): a new sorted list

Sometimes you want a sorted version **without** changing the original. The function `sorted()` makes a **new** list and leaves the old one as it was:

```python run
scores = [42, 17, 88, 63, 95]
ranking = sorted(scores, reverse=True)
print(ranking)
print(scores)
```

| | `scores.sort()` | `sorted(scores)` |
|---|---|---|
| What is it? | a method | a function |
| Changes `scores`? | yes | no |
| Gives back | `None` (nothing) | a new sorted list |

### Sorting by something else: key

What if you want to sort words by their **length** instead of alphabetically? Give `sort` or `sorted` a **key**: a function that it calls on each item to decide its place:

```python run
words = ["banana", "fig", "apple", "kiwi"]
print(sorted(words, key=len))
```

`key=len` means: "sort by what `len()` says about each word". Note that you write `len` **without** brackets: you are telling `sorted` which function to use, not calling it yourself.

Remember that capital letters come before small letters in Python's alphabet. To sort names without caring about capitals, use `key=str.lower`:

```python run
names = ["mia", "Leo", "ava", "Omar"]
print(sorted(names))
print(sorted(names, key=str.lower))
```

### Reversing

`.reverse()` turns the list back to front, in place. Or use the slice `[::-1]` from Module 2, which makes a new reversed list:

```python run
numbers = [1, 2, 3, 4]
numbers.reverse()
print(numbers)
print(numbers[::-1])
```

## Methods that change the list give back None

This is the trap that catches almost everyone once:

```python run
scores = [3, 1, 2]
scores = scores.sort()
print(scores)
```

It prints `None`! `.sort()` sorts `scores` and gives back `None`, which means "nothing". Then `scores = ...` puts that `None` into `scores`, and the sorted list is lost.

The rule: methods that **change** a list (`append`, `insert`, `extend`, `remove`, `sort`, `reverse`) give back `None`. Call them on their own line, without `=`. Only `pop` changes the list **and** gives something back.

## From a list to text: join

In Module 4 you used `.split()` to turn a sentence into a list of words. The opposite is **`.join()`**: it glues a list of strings into one string, with a **separator** between the items. The separator comes first:

```python run
words = ["red", "green", "blue"]
print(", ".join(words))
print(" - ".join(words))
print("".join(words))
```

`join` only works with strings. To join numbers, turn each one into a string first:

```python run
numbers = [3, 1, 4]
texts = []
for n in numbers:
    texts.append(str(n))
print(" + ".join(texts))
```

## Copying a list, or giving it a second name?

Look at this carefully:

```python run
a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(b)
```

We only appended to `b`, but `a` changed too! Why?

Think of a variable as a **name tag** stuck on a box. `b = a` does not make a new box. It sticks a **second name tag on the same box**. Now `a` and `b` are two names for one list. When you change the list through one name, you see the change through the other name too. This is called **aliasing**: `b` is an **alias** (another name) for the same list.

To get a real, separate copy, use `.copy()`:

```python run
a = [1, 2, 3]
b = a.copy()
b.append(4)
print(a)
print(b)
```

Now there are two boxes, and changing one does not touch the other. (The slice `a[:]` also makes a copy.)

Why did this never happen with numbers and strings? Because they cannot be changed. With `x = 5` and `y = x`, then `y += 1`, Python makes a new number 6 for `y`; `x` stays 5. Aliasing only surprises you with things that can change, like lists.

## Common mistakes

**`x = x.sort()`.** It sets `x` to `None`. Write `x.sort()` alone, or `x = sorted(x)`.

**Removing something that is not there.** `remove` and `index` give a `ValueError`. Check with `in` first.

**`append` with a list when you meant `extend`.** `append` adds the whole list as one item.

**`join` with numbers.** `", ".join([1, 2])` gives a `TypeError`. Convert the numbers with `str()` first.

**`b = a` when you wanted a copy.** Both names now share one list. Use `b = a.copy()`.

**Removing items from a list while looping over it.** The loop gets confused and skips items. Build a new list with the items you want to keep instead.

## Your turn

```exercise
title: Shopping list changes
prompt: |
  Start from the shopping list in the starter. Then, in this order:

  1. add `"cheese"` to the end;
  2. put `"coffee"` at the very front;
  3. remove `"bread"`;
  4. sort the list alphabetically.

  Finally print the list joined with `, `:

  `apples, cheese, coffee, eggs, milk`
starter: |
  shopping = ["milk", "bread", "eggs", "apples"]
solution: |
  shopping = ["milk", "bread", "eggs", "apples"]
  shopping.append("cheese")
  shopping.insert(0, "coffee")
  shopping.remove("bread")
  shopping.sort()
  print(", ".join(shopping))
tests: |
  check(shopping == ["apples", "cheese", "coffee", "eggs", "milk"], "The list should end up as apples, cheese, coffee, eggs, milk.")
  check(output.strip() == "apples, cheese, coffee, eggs, milk", "Print the list joined with \", \".")
  for m in (".append(", ".insert(", ".remove(", ".sort(", ".join("):
      check(m in source, "Use {}) for this exercise.".format(m))
hints:
  - "shopping.append(\"cheese\") and shopping.insert(0, \"coffee\")."
  - "shopping.remove(\"bread\") and then shopping.sort(), each on its own line."
  - "print(\", \".join(shopping))"
```

```exercise
title: Leaderboard
prompt: |
  Ask for a line of scores separated by spaces, such as `42 17 88 63 95`, with `input("Scores: ")`. Convert them to whole numbers in a list `scores`, then print the top three, highest first, joined with ` > `:

  `95 > 88 > 63`

  If fewer than three scores are given, print the ones there are.
stdin: ["42 17 88 63 95"]
starter: |
  line = input("Scores: ")
solution: |
  line = input("Scores: ")
  scores = []
  for part in line.split():
      scores.append(int(part))
  top = sorted(scores, reverse=True)[:3]
  texts = []
  for s in top:
      texts.append(str(s))
  print(" > ".join(texts))
tests: |
  def top(line):
      return run_again([line]).strip().splitlines()[-1].strip()
  check(top("42 17 88 63 95") == "95 > 88 > 63", "For 42 17 88 63 95 the output should be: 95 > 88 > 63")
  check(top("5 100 7 100") == "100 > 100 > 7", "Equal scores both count: for 5 100 7 100 print 100 > 100 > 7")
  check(top("8 3") == "8 > 3", "With only two scores, print both: 8 > 3")
  check(top("9 10 11") == "11 > 10 > 9", "Compare numbers, not text: 9 10 11 should give 11 > 10 > 9")
hints:
  - "line.split() gives a list of strings; convert each with int() and append it to scores."
  - "sorted(scores, reverse=True)[:3] is the top three. A slice never fails if the list is shorter."
  - "join needs strings, so convert the numbers back with str()."
```

```exercise
title: To-do list commands
prompt: |
  Write a tiny to-do manager. It reads commands with `input("> ")` until `quit`:

  - `add <task>` adds the task to the end;
  - `done <task>` removes it, or prints `No such task: <task>` if it is not in the list;
  - `quit` stops.

  Finally it prints the remaining tasks joined with `, `, or `Nothing to do!` if there are none.

  Tip: `command.split(" ", 1)` splits only at the **first** space, so `"add buy milk"` becomes `["add", "buy milk"]`.
stdin: ["add buy milk", "add call Ana", "done buy milk", "done swim", "add water plants", "quit"]
starter: |
  todo = []
  while True:
      command = input("> ")
      if command == "quit":
          break
solution: |
  todo = []
  while True:
      command = input("> ")
      if command == "quit":
          break
      parts = command.split(" ", 1)
      action = parts[0]
      task = parts[1]
      if action == "add":
          todo.append(task)
      elif action == "done":
          if task in todo:
              todo.remove(task)
          else:
              print(f"No such task: {task}")
  if todo:
      print(", ".join(todo))
  else:
      print("Nothing to do!")
tests: |
  check(defined("todo") and todo == ["call Ana", "water plants"], "After the sample commands the list should be ['call Ana', 'water plants'].")
  check("No such task: swim" in output_lines, "'done swim' should print: No such task: swim")
  check(output_lines[-1] == "call Ana, water plants", "The last line should be: call Ana, water plants")
  check(run_again(["add a", "done a", "quit"]).strip().splitlines()[-1].strip() == "Nothing to do!", "With an empty list at the end, print: Nothing to do!")
hints:
  - "parts = command.split(\" \", 1) gives the action at parts[0] and the task at parts[1]."
  - "Check if task in todo: before calling remove."
  - "An empty list is falsy, so if todo: is True only when there are tasks left."
```

```exercise
title: The backup that changed
prompt: |
  This program makes a backup of a playlist before shuffling things around, so that the original order can be restored. But at the end, the backup has changed too! Fix it so that `backup` keeps the original three songs.
starter: |
  playlist = ["Spring", "Bolero", "Clair de Lune"]
  backup = playlist
  playlist.append("Spring Waltz")
  playlist.sort()
  print(playlist)
  print(backup)
solution: |
  playlist = ["Spring", "Bolero", "Clair de Lune"]
  backup = playlist.copy()
  playlist.append("Spring Waltz")
  playlist.sort()
  print(playlist)
  print(backup)
tests: |
  check(backup == ["Spring", "Bolero", "Clair de Lune"], "backup should still be the original three songs, in the original order.")
  check(playlist == ["Bolero", "Clair de Lune", "Spring", "Spring Waltz"], "playlist should have four songs, sorted.")
  check(backup is not playlist, "backup and playlist should be two separate lists.")
hints:
  - "backup = playlist gives the same list a second name. Both names see every change."
  - "Make a real copy: backup = playlist.copy()"
```

```quiz
- q: "What is `scores` after `scores = [3, 1, 2]` and `scores = scores.sort()`?"
  options:
    - "`[1, 2, 3]`"
    - "`None`"
    - "`[3, 1, 2]`"
  answer: 1
  explain: "sort() sorts in place and gives back None, which is then put into scores. Use scores.sort() on its own, or sorted(scores)."
- q: "What does this print? `nums = [4, 1, 3]`, `nums.sort()`, then `print(nums[-1], nums[0])`"
  options:
    - "`3 4`"
    - "`4 1`"
    - "`1 4`"
  answer: 1
  explain: "After sorting, nums is [1, 3, 4]. The last item is 4 and the first is 1."
- q: "What does this print? `a = [1, 2, 3]`, `b = a.copy()`, `b.append(4)`, `c = a`, `c.append(5)`, then `print(len(a), len(b))`"
  options:
    - "`3 4`"
    - "`4 4`"
    - "`5 5`"
    - "`4 5`"
  answer: 1
  explain: "b is a real copy, so it has 4 items. c is just another name for a, so appending to c adds to a: 4 items too."
- q: "What does `\"-\".join([\"a\", \"b\", \"c\"])` give?"
  options:
    - "`\"a-b-c\"`"
    - "`\"-a-b-c-\"`"
    - "`[\"a-\", \"b-\", \"c\"]`"
  answer: 0
  explain: "join puts the separator between the items."
- q: "Which removes an item by position and gives it back?"
  options:
    - "`remove`"
    - "`pop`"
    - "`del`"
  answer: 1
  explain: "pop(i) takes out the item at position i and gives it to you. remove works by value; del deletes without giving anything back."
```

## Key ideas

- Add items with `append` (one, at the end), `insert` (at a position) and `extend` (many).
- Remove items with `remove` (by value), `pop` (by position, and gives the item back) and `del` (by position).
- `.sort()` sorts the list itself; `sorted()` makes a new sorted list. Both accept `reverse=True` and `key=...`.
- Methods that change a list give back `None`: never write `x = x.sort()`.
- `sep.join(list_of_strings)` glues strings together; it is the opposite of `.split()`.
- `b = a` gives the same list a second name (an **alias**). `b = a.copy()` makes a separate copy.

## New words

- **Method**: a tool that belongs to a value and is called with a dot, like `todo.append("x")`.
- **Separator**: the text that `join` puts between items, like `", "`.
- **Key**: a function that `sort` and `sorted` use to decide the order, like `len`.
- **Alias**: a second name for the same list. A change through one name is seen through the other.
- **ValueError**: the error `remove` and `index` give when the item is not in the list.
