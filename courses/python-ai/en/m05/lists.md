---
title: Lists
status: published
description: Store many values in one list, read items by index and slice, change items, loop over lists, and understand that two names can share one list.
objectives:
  - "Create lists and read items by index and slice"
  - "Change, add and loop over items"
  - "Understand that assignment shares a list rather than copying it"
---
A variable holds one value. A **list** holds many, in order, under one name: the songs in a playlist, the scores in a game, the readings from a sensor. You have already written a few lists in square brackets; now you will learn what they can do.

## Creating and reading

```python run
planets = ["Mercury", "Venus", "Earth", "Mars"]
print(planets)
print(len(planets))
print(planets[0], planets[-1])   # indexes work as for strings
print(planets[1:3])              # and so do slices
```

A list can hold any values, even a mix of types, and can be empty:

```python run
mixed = [42, "answer", 3.14, True]
empty = []
print(mixed, empty, len(empty))
```

## Lists can change

Unlike strings, lists are **mutable**: you can change them in place.

```python run
scores = [12, 15, 9]
scores[2] = 19          # replace an item
scores.append(21)       # add one to the end
print(scores)
```

## Looping over a list

```python run
prices = [2.20, 1.80, 3.50]
total = 0
for p in prices:
    total += p
print(f"€{total:.2f}")
```

To change items while looping, loop over the **positions**:

```python run
prices = [2.20, 1.80, 3.50]
for i in range(len(prices)):
    prices[i] = round(prices[i] * 1.1, 2)   # 10% price rise
print(prices)
```

## Membership

```python run
guests = ["Ada", "Grace", "Alan"]
print("Grace" in guests)
print("Linus" not in guests)
```

## Two names, one list

This surprises almost everyone once. Assigning a list to a second name does **not** copy it. Both names now refer to the same list:

```python run
a = [1, 2, 3]
b = a
b.append(4)
print(a)        # a has changed too!
c = a.copy()    # a real, separate copy
c.append(5)
print(a, c)
```

Think of a list as a box with a label. `b = a` sticks a second label on the same box; `a.copy()` builds a new box with the same contents. Strings and numbers never change, so with them the difference never shows.

````exercise
title: Playlist
prompt: |
  Start from the playlist in the starter.

  1. Replace the second song with `"Clair de Lune"`.
  2. Add `"Bolero"` to the end.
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
  playlist.append("Bolero")
  print(f"{len(playlist)} songs")
  for i, song in enumerate(playlist):
      print(f"{i + 1}. {song}")
tests: |
  check(playlist == ["Spring", "Clair de Lune", "Gymnopédie No. 1", "Bolero"], "The playlist should now be: Spring, Clair de Lune, Gymnopédie No. 1, Bolero.")
  check(output_lines == ["4 songs", "1. Spring", "2. Clair de Lune", "3. Gymnopédie No. 1", "4. Bolero"], "Print the count, then the numbered songs.")
  check("[1] =" in source.replace("[1]=", "[1] ="), "Replace the second song by assigning to playlist[1].")
hints:
  - "The second song is at index 1."
  - "`enumerate(playlist)` gives positions from 0, so print `i + 1`."
````

```exercise
title: Above average
prompt: |
  Given a list of exam marks, build a **new** list `above` containing only the marks that are above the average, in their original order. Then print it.

  For the starter's marks the output is `[78, 91, 85]`.
starter: |
  marks = [62, 78, 55, 91, 70, 85]
solution: |
  marks = [62, 78, 55, 91, 70, 85]
  average = sum(marks) / len(marks)
  above = []
  for m in marks:
      if m > average:
          above.append(m)
  print(above)
tests: |
  check(defined("above") and above == [78, 91, 85], "above should be [78, 91, 85].")
  check(marks == [62, 78, 55, 91, 70, 85], "Do not change the original marks list.")
  check(output.strip() == "[78, 91, 85]", "Print the list.")
hints:
  - "First compute the average with `sum(marks) / len(marks)`."
  - "Start with `above = []` and `append` each mark that is greater than the average."
```

```quiz
- q: "What is `[10, 20, 30, 40][-2]`?"
  options:
    - "`20`"
    - "`30`"
    - "`40`"
  answer: 1
  explain: "-1 is the last item, -2 the one before it."
- q: "After `x = [1, 2]`, `y = x` and `y.append(3)`, what is `x`?"
  options:
    - "`[1, 2]`"
    - "`[1, 2, 3]`"
    - "An error"
  answer: 1
  explain: "y = x makes both names refer to the same list. Use x.copy() for an independent copy."
- q: "Which of these can be changed in place?"
  options:
    - "A string"
    - "A list"
    - "Both"
  answer: 1
  explain: "Lists are mutable; strings are immutable."
```

## Key ideas

- A list holds many values in order: `[a, b, c]`. Index and slice it like a string.
- Lists are mutable: assign to `items[i]`, add with `append`.
- `in` tests membership. Loop over items, or over `range(len(items))` to change them.
- `b = a` shares one list; `a.copy()` makes a new one.
