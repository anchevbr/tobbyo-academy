---
title: Tuples and unpacking
status: published
description: Group a fixed set of values in a tuple, unpack values into names, loop over pairs, and see why some data should never change.
objectives:
  - "Create tuples and know how they differ from lists"
  - "Unpack a sequence into several names, including with *rest"
  - "Loop over pairs with unpacking, enumerate and zip"
---
A **tuple** is like a list that cannot change. It is written with round brackets, and is used for a small, fixed group of values that belong together: a point `(x, y)`, a colour `(red, green, blue)`, a date `(2026, 11, 29)`.

## Tuples

```python run
point = (3, 4)
print(point[0], point[1], len(point))
colour = (255, 140, 0)
print(colour)
```

Try to change one, and Python refuses:

```python run error
point = (3, 4)
point[0] = 10
```

Why have a list you cannot change? Because a tuple *promises* it will not change. When a function receives a date as a tuple, it knows nothing can alter it behind its back. Tuples can also be used in places where lists cannot, such as dictionary keys, which you will see in the next lesson.

A one-item tuple needs a trailing comma, because `(5)` is just the number 5 in brackets:

```python run
print(type((5)), type((5,)))
```

## Unpacking

You have already swapped two variables with `a, b = b, a`. That is **unpacking**: the values on the right are taken apart and given to the names on the left, in order.

```python run
x, y = (3, 4)
print(x, y)
year, month, day = (2026, 11, 29)
print(f"{day}/{month}/{year}")
name, *others = ["Ada", "Grace", "Alan", "Linus"]
print(name, others)          # *others collects the rest into a list
first, *_, last = [10, 20, 30, 40, 50]
print(first, last)
```

The number of names must match the number of values (unless one name has a `*`):

```python run error
a, b = (1, 2, 3)
```

## Looping over pairs

Unpacking really pays off in loops. A list of tuples is a simple table, and you can unpack each row as you go:

```python run
orders = [("espresso", 2), ("croissant", 3), ("juice", 1)]
for item, qty in orders:
    print(f"{qty} × {item}")
```

`enumerate` produces `(position, item)` pairs, and **`zip`** walks through two lists side by side, producing pairs:

```python run
names = ["Ada", "Grace", "Alan"]
scores = [92, 88, 79]
for name, score in zip(names, scores):
    print(f"{name:<6}{score:>4}")
```

## Returning several values

Functions (Module 6) often return a tuple, and the caller unpacks it. Python's built-in `divmod` is an example: it returns the quotient and the remainder together.

```python run
minutes, seconds = divmod(200, 60)
print(f"{minutes} min {seconds} s")
```

```exercise
title: Distance between two points
prompt: |
  Points are stored as `(x, y)` tuples. Unpack both points and compute the straight-line distance between them with Pythagoras' rule:

  distance = √((x₂ − x₁)² + (y₂ − y₁)²)

  Raising to the power 0.5 is the square root. Store it in `distance` and print it rounded to 2 decimals. For the starter's points the output is `5.0`.
starter: |
  a = (1, 2)
  b = (4, 6)
solution: |
  a = (1, 2)
  b = (4, 6)
  x1, y1 = a
  x2, y2 = b
  distance = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
  print(round(distance, 2))
tests: |
  check(defined("distance") and abs(distance - 5.0) < 1e-9, "distance should be 5.0 for (1, 2) and (4, 6).")
  check(output.strip() == "5.0", "Print the distance rounded to 2 decimals.")
  check("x1, y1 = a" in source or "x1,y1=a" in source.replace(" ", ""), "Unpack each point, for example x1, y1 = a.")
hints:
  - "`x1, y1 = a` unpacks the first point."
  - "`** 2` squares a number, and `** 0.5` takes the square root."
```

````exercise
title: Race results
prompt: |
  Two lists hold runners and their times in seconds, in the same order. Use `zip` to loop over them together and print each runner with the time as minutes and seconds (use `divmod`), like this:

  ```text
  Eleni 3:52
  Marco 4:05
  Yuki 3:47
  ```

  The seconds always have two digits: use the format `{s:02}`.
starter: |
  runners = ["Eleni", "Marco", "Yuki"]
  times = [232, 245, 227]
solution: |
  runners = ["Eleni", "Marco", "Yuki"]
  times = [232, 245, 227]
  for name, t in zip(runners, times):
      m, s = divmod(t, 60)
      print(f"{name} {m}:{s:02}")
tests: |
  check(output_lines == ["Eleni 3:52", "Marco 4:05", "Yuki 3:47"], "The output should be: Eleni 3:52 / Marco 4:05 / Yuki 3:47")
  check("zip(" in source and "divmod(" in source, "Use zip() and divmod().")
hints:
  - "`for name, t in zip(runners, times):`"
  - "`m, s = divmod(t, 60)` then `f\"{name} {m}:{s:02}\"`."
````

```quiz
- q: "What is the main difference between a tuple and a list?"
  options:
    - "Tuples can only hold numbers"
    - "Tuples cannot be changed after they are created"
    - "Tuples are always longer"
  answer: 1
  explain: "Tuples are immutable. They are used for small fixed groups of values."
- q: "After `a, *b = [1, 2, 3, 4]`, what is `b`?"
  options:
    - "`2`"
    - "`[2, 3, 4]`"
    - "`(2, 3, 4)`"
  answer: 1
  explain: "The starred name collects all the remaining values into a list."
- q: "What does `list(zip([1, 2, 3], [\"a\", \"b\", \"c\"]))` produce?"
  options:
    - "`[1, 2, 3, \"a\", \"b\", \"c\"]`"
    - "`[(1, \"a\"), (2, \"b\"), (3, \"c\")]`"
    - "`[[1, 2, 3], [\"a\", \"b\", \"c\"]]`"
  answer: 1
  explain: "zip pairs up the items at the same position."
```

## Key ideas

- A tuple `(a, b)` is an immutable sequence; one item needs a comma: `(a,)`.
- Unpacking assigns several names at once: `x, y = point`, `first, *rest = items`.
- Loop over pairs with unpacking; `enumerate` and `zip` produce pairs for you.
