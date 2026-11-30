---
title: Lists
status: published
description: Keep many values in order under one name with a list, read items by position, take slices, change items, and use len, in, sum, max and min.
objectives:
  - "Create a list, and an empty list, with square brackets"
  - "Read an item by its index, including negative indexes, and take slices"
  - "Change an item in a list, and explain why lists can change but strings cannot"
  - "Use len(), in, sum(), max() and min() with lists"
  - "Combine lists with + and repeat them with *"
---
Before you go shopping, you might write a list: milk, bread, eggs, apples. A teacher has a list of the students in the class. Your music app has a playlist of songs, in the order they will play.

In each case, **many values belong together**, and their **order** matters. You could store them in separate variables, `item1`, `item2`, `item3`... but that quickly becomes a mess. How many variables would you need for a class of 30, or a playlist of 500 songs? And how would a loop go through them?

Python's answer is the **list**: one name for a whole row of values. You have already met lists briefly, with `.split()` and in the loop patterns. In this module you will learn them properly, along with the other ways Python keeps many values together. They are called **collections**.

## Making a list

Write the values inside **square brackets**, separated by **commas**:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
scores = [72, 45, 90, 38]
print(shopping)
print(scores)
```

Each value in a list is called an **item** (or an **element**). A list can hold any type of value: strings, numbers, `True` and `False`, and even other lists. Usually, all the items in one list are the same kind of thing, like all names or all prices.

A list with nothing in it, `[]`, is called an **empty list**. That sounds useless, but it is very common: you start with an empty list and add items to it, as you will see in the next lessons.

```python run
basket = []
print(basket)
print(len(basket))
```

## Positions: the index

Picture a list as a row of boxes, numbered from **0**, exactly like the characters of a string in Module 2:

```text
 index:     0         1        2        3
        +--------+--------+--------+---------+
        | "milk" |"bread" | "eggs" |"apples" |
        +--------+--------+--------+---------+
 from the end: -4     -3       -2       -1
```

The number of a box is its **index**. You read an item with the list's name and the index in square brackets:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
print(shopping[0])
print(shopping[2])
print(shopping[-1])
```

The first item is at index **0**, so the second is at 1, and the last of 4 items is at 3. Negative indexes count from the end: `-1` is the last item, `-2` the one before it. `shopping[-1]` is the easiest way to get the last item, however long the list is.

What happens if you ask for a box that does not exist?

```python run error
shopping = ["milk", "bread", "eggs", "apples"]
print(shopping[4])
```

`IndexError: list index out of range`. There are 4 items, so the indexes go from 0 to 3. Index 4 would be a fifth item. This is a very common mistake: **the last index is always one less than the length.**

## How many? len()

`len()` gives the number of items, just like the number of characters in a string:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
print(len(shopping))
print(shopping[len(shopping) - 1])
```

## Is it in the list? in

`in` asks whether a value is one of the items. The answer is `True` or `False`:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
print("eggs" in shopping)
print("cheese" in shopping)
print("cheese" not in shopping)
```

This is often used with `if`:

```python run
allergies = ["peanuts", "milk"]
ingredient = "milk"

if ingredient in allergies:
    print(f"Careful: this contains {ingredient}!")
```

Remember Pitfall 1 from Module 3, `answer == "yes" or "y"`? Now there is a neat fix. To compare one value with many, put the many in a list: `if answer in ["yes", "y"]:`.

## Slices: part of a list

Slices work just like with strings: `start:stop` gives the items from `start` up to, but not including, `stop`. The result is a **new list**:

```python run
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
print(days[0:5])
print(days[5:])
print(days[:3])
print(days[-2:])
```

`days[0:5]` gives the five weekdays (indexes 0, 1, 2, 3, 4). `days[5:]` goes from index 5 to the end: the weekend. Leaving out the start means "from the beginning"; leaving out the stop means "to the end".

## Changing an item

Here is a big difference between lists and strings. In Module 2 you learned that a string can never be changed: you can only make a new one. A list **can** be changed. You can put a new value into any box:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
shopping[1] = "rolls"
print(shopping)
```

Python takes the box at index 1 and replaces its contents. The other items stay where they are. Things that can be changed after they are made are called **mutable**; things that cannot are **immutable**. Lists are mutable; strings are immutable:

```python run error
word = "cat"
word[0] = "b"
```

`TypeError: 'str' object does not support item assignment`. For a string, you would build a new one: `word = "b" + word[1:]`.

You can also change an item using its old value, like a variable:

```python run
scores = [72, 45, 90]
scores[1] += 5
print(scores)
```

## Lists of numbers: sum, max and min

For a list of numbers, Python has helpers you met in the loop patterns:

```python run
temperatures = [18, 21, 24, 19, 15, 17, 22]
print(f"Days: {len(temperatures)}")
print(f"Warmest: {max(temperatures)}")
print(f"Coldest: {min(temperatures)}")
print(f"Average: {sum(temperatures) / len(temperatures):.1f}")
```

The average is the total divided by how many there are, so `sum(...) / len(...)`. `max` and `min` also work on lists of strings, using alphabetical order.

## Going through a list

As you know, a `for` loop goes through a list item by item:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
for item in shopping:
    print(f"- {item}")
```

If you need the position too, loop over the indexes with `range(len(...))`:

```python run
shopping = ["milk", "bread", "eggs", "apples"]
for i in range(len(shopping)):
    print(f"{i + 1}. {shopping[i]}")
```

People count from 1, Python counts from 0, so we print `i + 1`. In the lesson after next, you will learn a neater way to do this.

## Joining and repeating lists

`+` joins two lists into a new, longer list, and `*` repeats a list, just like with strings:

```python run
fruit = ["apples", "pears"]
veg = ["carrots", "peas"]
print(fruit + veg)
print([0] * 5)
```

`[0] * 5` is a quick way to make a list of five zeros, for example to start five counters.

## Lists from other things

The function `list()` turns other things into lists. You have already used it with `range`:

```python run
print(list(range(1, 6)))
print(list("hello"))
print("red green blue".split())
```

`list("hello")` gives a list of the characters. And `.split()` cuts a string into a list of words.

## Common mistakes

**Index equal to the length.** A list of 4 items has indexes 0 to 3. `shopping[4]` is an `IndexError`. Use `shopping[-1]` for the last item.

**Forgetting a comma.** `["milk" "bread"]` is a list with **one** item, `"milkbread"`: Python glues two strings that stand next to each other. Always check the commas.

**Round brackets instead of square ones.** `shopping(0)` tries to call the list like a function: `TypeError: 'list' object is not callable`. Indexes always use square brackets.

**Trying to change a string like a list.** Strings are immutable. Make a new string instead.

**Dividing by `len()` of an empty list.** `sum([]) / len([])` is 0 ÷ 0, a `ZeroDivisionError`. Check that the list is not empty first.

## Your turn

````exercise
title: A week of weather
prompt: |
  The starter has a week of temperatures, from Monday to Sunday. Print four lines, using indexes and list functions (do not type the numbers yourself):

  ```text
  Monday: 18
  Sunday: 22
  Warmest: 24
  Average: 19.4
  ```

  The average has one decimal.
starter: |
  temps = [18, 21, 24, 19, 15, 17, 22]
solution: |
  temps = [18, 21, 24, 19, 15, 17, 22]
  print(f"Monday: {temps[0]}")
  print(f"Sunday: {temps[-1]}")
  print(f"Warmest: {max(temps)}")
  print(f"Average: {sum(temps) / len(temps):.1f}")
tests: |
  import io, contextlib
  check(output_lines == ["Monday: 18", "Sunday: 22", "Warmest: 24", "Average: 19.4"], "The program should print: Monday: 18 / Sunday: 22 / Warmest: 24 / Average: 19.4")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      exec(source.replace("temps = [18, 21, 24, 19, 15, 17, 22]", "temps = [5, 3, 9, 2, 7, 4, 6]"), {})
  got = [l.strip() for l in buf.getvalue().strip().splitlines()]
  check(got == ["Monday: 5", "Sunday: 6", "Warmest: 9", "Average: 5.1"], "Use the list, not the numbers: for another week, your program printed:\n" + "\n".join(got))
hints:
  - "Monday is the first item, temps[0]. Sunday is the last, temps[-1]."
  - "max(temps) gives the warmest. The average is sum(temps) / len(temps)."
````

````exercise
title: Playlist
prompt: |
  Start from the playlist in the starter.

  1. Replace the second song with `"Clair de Lune"`.
  2. Add `"Bolero"` to the end, using `+`.
  3. Print the number of songs, then each song on its own line, numbered from 1:

  ```text
  4 songs
  1. Spring
  2. Clair de Lune
  3. Gymnopédie No. 1
  4. Bolero
  ```
starter: |
  playlist = ["Spring", "Moonlight Sonata", "Gymnopédie No. 1"]
solution: |
  playlist = ["Spring", "Moonlight Sonata", "Gymnopédie No. 1"]
  playlist[1] = "Clair de Lune"
  playlist = playlist + ["Bolero"]
  print(f"{len(playlist)} songs")
  for i in range(len(playlist)):
      print(f"{i + 1}. {playlist[i]}")
tests: |
  check(playlist == ["Spring", "Clair de Lune", "Gymnopédie No. 1", "Bolero"], "The playlist should now be: Spring, Clair de Lune, Gymnopédie No. 1, Bolero.")
  check(output_lines == ["4 songs", "1. Spring", "2. Clair de Lune", "3. Gymnopédie No. 1", "4. Bolero"], "Print the count, then the numbered songs.")
  check("[1] =" in source.replace("[1]=", "[1] ="), "Replace the second song by assigning to playlist[1].")
hints:
  - "The second song is at index 1: playlist[1] = \"Clair de Lune\"."
  - "A list with one song can be added to the end: playlist = playlist + [\"Bolero\"]."
  - "Loop over range(len(playlist)) and print i + 1 and playlist[i]."
````

```exercise
title: Fix the last day
prompt: |
  This program should print the last day of the week, `Sun`, but it crashes. Run it, read the error, and fix it so that it would still print the last item even if the list were longer.
starter: |
  days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  print(days[7])
solution: |
  days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  print(days[-1])
tests: |
  import io, contextlib
  check(output.strip() == "Sun", "The program should print Sun.")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      exec(source.replace('"Sun"]', '"Sun", "Holiday"]'), {})
  check(buf.getvalue().strip() == "Holiday", "If the list had one more item, your program should print that last item. Use a negative index.")
hints:
  - "There are 7 days, so the indexes go from 0 to 6."
  - "The last item of any list is at index -1."
```

```exercise
title: Above average
prompt: |
  Given a list of exam marks, build a **new** list `above` containing only the marks that are above the average, in their original order. Then print it.

  For the starter's marks the output is `[78, 91, 85]`.

  Tip: start with an empty list, and use `above = above + [m]` to add a mark to it. (In the next lesson you will learn a shorter way.)
starter: |
  marks = [62, 78, 55, 91, 70, 85]
solution: |
  marks = [62, 78, 55, 91, 70, 85]
  average = sum(marks) / len(marks)
  above = []
  for m in marks:
      if m > average:
          above = above + [m]
  print(above)
tests: |
  check(defined("above") and above == [78, 91, 85], "above should be [78, 91, 85].")
  check(marks == [62, 78, 55, 91, 70, 85], "Do not change the original marks list.")
  check(output.strip() == "[78, 91, 85]", "Print the list.")
hints:
  - "First compute the average with sum(marks) / len(marks)."
  - "Start with above = [], loop over the marks, and add each mark that is greater than the average."
```

```quiz
- q: "`colours = [\"red\", \"green\", \"blue\"]`. What is `colours[1]`?"
  options:
    - "`\"red\"`"
    - "`\"green\"`"
    - "`\"blue\"`"
  answer: 1
  explain: "Indexes start at 0, so index 1 is the second item."
- q: "A list has 10 items. What is the index of the last one?"
  options:
    - "10"
    - "9"
    - "-10"
  answer: 1
  explain: "Indexes go from 0 to 9. The last item can also be reached with -1."
- q: "What does `[1, 2, 3][1:]` give?"
  options:
    - "`[1]`"
    - "`[2, 3]`"
    - "`[1, 2]`"
  answer: 1
  explain: "The slice starts at index 1 and goes to the end."
- q: "Which of these can be changed after it is made?"
  options:
    - "A string"
    - "A list"
    - "Both"
  answer: 1
  explain: "Lists are mutable: items can be replaced. Strings are immutable."
- q: "How many items are in `[\"a\" \"b\", \"c\"]`?"
  options:
    - "3"
    - "2"
    - "1"
  answer: 1
  explain: "There is no comma between \"a\" and \"b\", so Python glues them into \"ab\". The list is [\"ab\", \"c\"]."
- q: "What does `[0] * 3 + [1]` give?"
  options:
    - "`[0, 0, 0, 1]`"
    - "`[1, 1, 1]`"
    - "`[0, 3, 1]`"
  answer: 0
  explain: "[0] * 3 is [0, 0, 0], and + joins [1] to the end."
```

## Key ideas

- A **list** keeps many values in order under one name: `["milk", "bread", "eggs"]`. `[]` is an empty list.
- Each item has an **index**, starting at 0. Negative indexes count from the end: `[-1]` is the last item.
- An index that does not exist gives an `IndexError`. The last index is `len(list) - 1`.
- Slices like `days[1:4]` give a new list with part of the items.
- Lists are **mutable**: `shopping[1] = "rolls"` changes an item. Strings are immutable.
- `len()`, `in`, `sum()`, `max()` and `min()` work with lists. `+` joins lists, `*` repeats them.

## New words

- **Collection**: a value that holds many other values, like a list.
- **List**: an ordered collection of items, written in square brackets.
- **Item (element)**: one value in a list.
- **Index**: the position of an item in a list, starting at 0.
- **Empty list**: a list with no items, `[]`.
- **Mutable / immutable**: can be changed after it is made / cannot be changed.
- **IndexError**: the error when you use an index that does not exist.
