---
title: Changing and sorting lists
status: published
description: Insert, remove and pop items, sort lists in place or into a copy, sort by a key, and split and join text.
objectives:
  - "Add and remove items with insert, remove, pop and del"
  - "Sort with sort() and sorted(), including by a key"
  - "Turn text into lists with split() and back with join()"
---
Lists come with methods that cover almost everything you need to do with a sequence. This lesson is a tour of the important ones. Run every example; change it; break it.

## Adding

```python run
queue = ["Ada", "Grace"]
queue.append("Alan")            # to the end
queue.insert(0, "Katherine")    # at a position
queue.extend(["Linus", "Tim"])  # several at once
print(queue)
```

## Removing

```python run
queue = ["Katherine", "Ada", "Grace", "Alan", "Linus"]
queue.remove("Grace")      # by value (the first match)
first = queue.pop(0)       # by position, and gives it back
last = queue.pop()         # no position: the last item
del queue[0]               # by position, without giving it back
print(first, last, queue)
```

`remove` raises a `ValueError` if the value is not there, and `pop` raises an `IndexError` on an empty list. Check with `in` or `len()` first when you are not sure.

## Finding and counting

```python run
rolls = [3, 6, 2, 6, 6, 1]
print(rolls.count(6))
print(rolls.index(2))    # position of the first 2
```

## Sorting

There are two ways to sort, and the difference matters:

```python run
scores = [42, 17, 88, 63]
ordered = sorted(scores)   # a new sorted list; the original is untouched
print(ordered, scores)
scores.sort()              # sorts this list in place, and returns None
print(scores)
scores.sort(reverse=True)
print(scores)
```

A classic bug is `scores = scores.sort()`, which throws the list away and leaves `None`, because `sort()` returns nothing.

Strings sort alphabetically, capitals first. A **key** function tells `sort` what to compare instead of the items themselves:

```python run
words = ["banana", "Apple", "cherry", "fig"]
print(sorted(words))
print(sorted(words, key=str.lower))   # ignore case
print(sorted(words, key=len))         # shortest first
```

## From text to lists and back

`split()` cuts a string into a list of words; `join()` glues a list of strings into one:

```python run
sentence = "the quick brown fox"
words = sentence.split()
print(words)
print(" ".join(reversed(words)))
row = "Athens,Patras,Volos"
print(row.split(","))
print(" | ".join(row.split(",")))
```

`join` is called on the **separator**, which looks odd at first: `", ".join(items)`. All the items must be strings.

```exercise
title: Leaderboard
prompt: |
  Read a line of scores separated by spaces, such as `42 17 88 63 95`. Convert them to whole numbers in a list `scores`, then print the top three, highest first, joined with ` > `:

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
  - "`line.split()` gives a list of strings; convert each with `int()`."
  - "`sorted(scores, reverse=True)[:3]` is the top three (a slice never fails if the list is shorter)."
  - "`join` needs strings, so convert the numbers back with `str()`."
```

```exercise
title: To-do list commands
prompt: |
  Write a tiny to-do manager. It reads commands until `quit`:

  - `add <task>` adds the task to the end,
  - `done <task>` removes it, or prints `No such task: <task>` if it is not in the list,
  - `quit` stops.

  Finally it prints the remaining tasks joined with `, `, or `Nothing to do!` if there are none. Tip: `command.split(" ", 1)` splits only at the first space, so `"add buy milk"` becomes `["add", "buy milk"]`.
stdin: ["add buy milk", "add call Ada", "done buy milk", "done swim", "add water plants", "quit"]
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
      action, task = command.split(" ", 1)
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
  check(defined("todo") and todo == ["call Ada", "water plants"], "After the sample commands the list should be ['call Ada', 'water plants'].")
  check("No such task: swim" in output_lines, "'done swim' should print: No such task: swim")
  check(output_lines[-1] == "call Ada, water plants", "The last line should be: call Ada, water plants")
  check(run_again(["add a", "done a", "quit"]).strip().splitlines()[-1].strip() == "Nothing to do!", "With an empty list at the end, print: Nothing to do!")
hints:
  - "`action, task = command.split(\" \", 1)` gives the two parts in one go."
  - "Check `if task in todo:` before calling `remove`."
```

```quiz
- q: "What is `scores` after `scores = [3, 1, 2]` and `scores = scores.sort()`?"
  options:
    - "`[1, 2, 3]`"
    - "`None`"
    - "`[3, 1, 2]`"
  answer: 1
  explain: "sort() sorts in place and returns None, which is then assigned to scores. Use scores.sort() on its own, or sorted(scores)."
- q: "What does `\"-\".join([\"a\", \"b\", \"c\"])` give?"
  options:
    - "`\"a-b-c\"`"
    - "`\"-a-b-c-\"`"
    - "`[\"a-\", \"b-\", \"c\"]`"
  answer: 0
  explain: "join puts the separator between the items."
- q: "Which method removes an item by position and returns it?"
  options:
    - "`remove`"
    - "`pop`"
    - "`del`"
  answer: 1
  explain: "pop(i) removes the item at position i and gives it back; remove works by value; del is a statement, not a method."
```

## Key ideas

- Add with `append`, `insert`, `extend`; remove with `remove`, `pop`, `del`.
- `sorted(x)` returns a new list; `x.sort()` changes x and returns `None`. Both accept `key=` and `reverse=`.
- `split()` turns text into a list; `sep.join(items)` turns a list of strings into text.
