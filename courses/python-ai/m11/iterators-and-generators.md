---
title: Iterators and generators
status: published
description: Understand how for loops really work, write generator functions with yield, process large or endless data lazily, and chain generators into pipelines.
objectives:
  - "Explain iterables, iterators and next()"
  - "Write generator functions with yield and generator expressions"
  - "Process data lazily, one item at a time, in a pipeline"
---
A `for` loop works on lists, strings, dictionaries, files, ranges, and even on `itertools.count()`, which never ends. How can one loop handle all of them? Through a simple protocol, and once you understand it you can create your own sequences that produce values only when they are needed.

## Iterables and iterators

An **iterable** is anything you can loop over. Calling `iter()` on it gives an **iterator**: an object that hands out the next value each time you call `next()`, and raises `StopIteration` when it runs out.

```python run
colours = ["red", "green", "blue"]
it = iter(colours)
print(next(it))
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("no more values")
```

That is exactly what `for` does behind the scenes: call `iter()`, then `next()` repeatedly until `StopIteration`.

## Generators: functions that pause

A function containing `yield` is a **generator function**. Calling it does not run it; it returns a generator, an iterator that runs the function's body step by step. Each `yield` hands out one value and **pauses** the function until the next value is asked for:

```python run
def countdown(n):
    print("starting")
    while n > 0:
        yield n
        n -= 1
    print("lift-off")

for x in countdown(3):
    print(x)
```

Notice the order of the printed lines: the function runs a little, pauses at `yield`, the loop body runs, then the function continues from where it stopped.

## Lazy is good

A list holds all its values in memory at once. A generator produces each value only when asked, so it can describe sequences that are huge, or endless:

```python run
def fibonacci():
    a, b = 0, 1
    while True:            # endless, but only computed as far as needed
        yield a
        a, b = b, a + b

from itertools import islice
print(list(islice(fibonacci(), 12)))

squares = (n * n for n in range(1_000_000))   # a generator expression: round brackets
print(sum(squares))
```

`(n * n for n in range(1_000_000))` looks like a list comprehension with round brackets. It computes the same values, but never stores a million-item list.

A generator can be consumed **only once**: after it is exhausted, looping over it again gives nothing.

```python run
gen = (x * 2 for x in [1, 2, 3])
print(list(gen))
print(list(gen))    # already used up
```

## Pipelines

Generators chain naturally. Each stage pulls items from the previous one, one at a time, so even a multi-gigabyte log file flows through using almost no memory:

```python run
lines = ["200 /en/", "404 /x", "", "500 /api", "200 /en/academy/", "oops"]

def non_blank(rows):
    for row in rows:
        if row.strip():
            yield row

def parsed(rows):
    for row in rows:
        parts = row.split()
        if len(parts) == 2 and parts[0].isdigit():
            yield int(parts[0]), parts[1]

def errors(records):
    return ((code, path) for code, path in records if code >= 400)

print(list(errors(parsed(non_blank(lines)))))
```

With a real file, the first stage would simply be `open("access.log")`, which is itself an iterator over lines.

`yield from other` hands out every value of another iterable, which helps when one generator builds on another:

```python run
def all_lessons(modules):
    for module in modules:
        yield from module

print(list(all_lessons([["m01a", "m01b"], ["m02a"]])))
```

````exercise
title: Chunks
prompt: |
  Write a generator function `chunks(items, size)` that yields lists of up to `size` consecutive items. The last chunk may be shorter. It must work with **any** iterable, including generators, so loop over `items` rather than slicing it.

  ```python
  list(chunks([1, 2, 3, 4, 5], 2))   # [[1, 2], [3, 4], [5]]
  ```
starter: |
  def chunks(items, size):
      pass
solution: |
  def chunks(items, size):
      batch = []
      for item in items:
          batch.append(item)
          if len(batch) == size:
              yield batch
              batch = []
      if batch:
          yield batch
tests: |
  import inspect
  check(inspect.isgeneratorfunction(chunks), "chunks should be a generator function: use yield.")
  check(list(chunks([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]], "chunks([1, 2, 3, 4, 5], 2) should give [[1, 2], [3, 4], [5]].")
  check(list(chunks([1, 2, 3, 4], 2)) == [[1, 2], [3, 4]], "No empty chunk at the end when the items divide evenly.")
  check(list(chunks([], 3)) == [], "No items, no chunks.")
  check(list(chunks((x * x for x in range(5)), 3)) == [[0, 1, 4], [9, 16]], "chunks should work with a generator as input.")
  from itertools import count, islice
  check(list(islice(chunks(count(), 2), 3)) == [[0, 1], [2, 3], [4, 5]], "chunks should even work with an endless input, one chunk at a time.")
hints:
  - "Collect items in a list; when it reaches `size`, `yield` it and start a new list."
  - "After the loop, yield what is left, if anything."
````

````exercise
title: A lazy pipeline
prompt: |
  Build a pipeline of three generators over the lines of `readings.txt`, a sensor log with one temperature per line (some lines are blank or broken):

  - `numbers(lines)` yields each line converted to `float`, skipping lines that cannot be converted;
  - `above(values, limit)` yields only the values greater than `limit`;
  - `running_max(values)` yields, for each value, the largest value seen so far.

  Then print the list of running maximums of the readings above 20.0, read straight from the open file:

  `[21.5, 23.0, 23.0, 24.5]`
files:
  readings.txt: |
    19.5
    21.5

    20.0
    23.0
    error
    22.1
    18.0
    24.5
starter: |
  def numbers(lines):
      pass

  def above(values, limit):
      pass

  def running_max(values):
      pass
solution: |
  def numbers(lines):
      for line in lines:
          try:
              yield float(line)
          except ValueError:
              continue

  def above(values, limit):
      for v in values:
          if v > limit:
              yield v

  def running_max(values):
      best = None
      for v in values:
          best = v if best is None else max(best, v)
          yield best

  with open("readings.txt", encoding="utf-8") as f:
      print(list(running_max(above(numbers(f), 20.0))))
tests: |
  import inspect
  check(output.strip() == "[21.5, 23.0, 23.0, 24.5]", "The program should print [21.5, 23.0, 23.0, 24.5]")
  for g in (numbers, above, running_max):
      check(inspect.isgeneratorfunction(g), "{} should be a generator function.".format(g.__name__))
  check(list(numbers(["1", "x", " 2.5 ", ""])) == [1.0, 2.5], "numbers should skip lines that are not numbers.")
  check(list(running_max([3, 1, 4, 1, 5])) == [3, 3, 4, 4, 5], "running_max([3, 1, 4, 1, 5]) should be [3, 3, 4, 4, 5].")
  check(list(running_max([-5, -9])) == [-5, -5], "running_max should work with negative numbers.")
hints:
  - "numbers: `try: yield float(line)` and `except ValueError: continue`."
  - "running_max: keep the best so far (start with None) and yield it after each value."
  - "Pass the open file object straight into numbers: a file is an iterator over its lines."
````

```quiz
- q: "What does calling a generator function return?"
  options:
    - "The list of all its values"
    - "A generator object, which runs the body step by step as values are requested"
    - "The first value"
  answer: 1
  explain: "Nothing in the body runs until you ask for the first value."
- q: "What is the difference between `[x*x for x in data]` and `(x*x for x in data)`?"
  options:
    - "None"
    - "The first builds the whole list now; the second produces values lazily, one at a time"
    - "The second is a tuple"
  answer: 1
  explain: "Round brackets make a generator expression, not a tuple."
- q: "A generator has been looped over completely. What happens if you loop over it again?"
  options:
    - "It starts again from the beginning"
    - "Nothing: it is exhausted"
    - "An error is raised"
  answer: 1
  explain: "Generators run once. Call the generator function again for a fresh one."
```

## Key ideas

- `for` calls `iter()` then `next()` until `StopIteration`.
- `yield` turns a function into a generator that pauses between values.
- Generators and generator expressions are lazy: they handle huge or endless data in little memory.
- Chain generators into pipelines; a generator can be used only once.
