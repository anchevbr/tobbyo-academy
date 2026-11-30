---
title: Iterators and generators
status: published
description: Learn what really happens in a for loop, write generator functions with yield that make values one at a time, save memory with generator expressions, and chain generators into lazy pipelines.
objectives:
  - "Explain the difference between an iterable and an iterator, with iter() and next()"
  - "Write a generator function with yield, and follow how it pauses and continues"
  - "Explain lazy evaluation, and why generators save memory"
  - "Use generator expressions, including inside sum(), max() and min()"
  - "Chain generators into a pipeline that processes data one item at a time"
---
Imagine a bakery that makes 10,000 bread rolls every morning and piles them all up on the counter before the first customer arrives. It needs a huge counter, and if only 50 customers come, most of the rolls are wasted.

A smarter bakery makes rolls **as customers ask for them**: one customer, one fresh roll. It never needs a big counter, and it never makes more than it needs. If a thousand customers come, it makes a thousand rolls, one at a time.

Python has both kinds of bakery. A list is the first kind: all its values exist at once, in memory. A **generator** is the second kind: it makes each value **only when it is asked for**. This idea is called **lazy evaluation**, and it lets programs work with huge amounts of data, even endless streams, using very little memory. In this lesson you will see how `for` loops really work, and write generators of your own.

## What a for loop really does

You have used `for` with lists, strings, ranges, dictionaries and files. How can one loop work with so many different things? Because they all follow the same small agreement.

Anything you can loop over is called an **iterable**. When a `for` loop starts, it asks the iterable for an **iterator** with the function `iter()`. An iterator is like a bookmark that remembers where you are. Then the loop calls `next()` on it again and again, and each call gives the next value. When there are no more values, the iterator raises **StopIteration**, and the loop ends quietly.

You can do the same by hand:

```python run
colours = ["red", "green", "blue"]
it = iter(colours)
print(next(it))
print(next(it))
print(next(it))
```

Three calls, three colours. A fourth `next(it)` would raise `StopIteration`: the bookmark has reached the end. So a `for` loop is really this, written for you:

```text
it = iter(colours)
repeat:
    try to get value = next(it)
    if that raised StopIteration: stop the loop
    otherwise run the loop's block with value
```

An iterator can only go **forwards**, and only **once**. When it is used up, it stays used up:

```python run
numbers = iter([1, 2, 3])
print(list(numbers))
print(list(numbers))
```

The second `list` is empty: the iterator was already at the end. (The original list is still fine: `iter()` would give a fresh iterator for it.)

## Generator functions: yield

A **generator function** looks like a normal function, but it uses **`yield`** instead of (or as well as) `return`. Calling it does **not** run its body. It gives back a **generator**, a kind of iterator, which runs the body only as values are asked for:

```python run
def countdown(n):
    """Yield n, n - 1, ..., 1."""
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))

for x in countdown(5):
    print(x, end=" ")
print()
```

What does `yield` do? It hands one value to whoever asked, and then **pauses** the function, right there, remembering all its local variables. When the next value is asked for, the function **continues** from where it paused, until it reaches the next `yield`. When the function's body ends, the generator is finished.

Let us watch it happen, step by step, with prints inside:

```python run
def three_steps():
    print("  starting")
    yield 1
    print("  after the first yield")
    yield 2
    print("  after the second yield")
    yield 3
    print("  finished")

gen = three_steps()
print("generator made, nothing has run yet")
print(next(gen))
print(next(gen))
print(next(gen))
```

`three_steps()` printed nothing: the body did not start. Each `next(gen)` runs the body only up to the next `yield`, then pauses. A normal function is like a single trip; a generator is like a trip with stops, where it waits at each stop until someone says "go on".

## Lazy evaluation saves memory

Why is this useful? Because a generator never holds all its values at once. Compare a list of a million squares with a generator of them:

```python run
import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))

print(sys.getsizeof(squares_list), "bytes")
print(sys.getsizeof(squares_gen), "bytes")
print(sum(squares_gen))
```

(`sys.getsizeof` shows roughly how much memory something uses.) The list needs megabytes, because all million numbers exist at the same time. The generator needs only about two hundred bytes, whatever the size of the range: it just remembers where it is. Both give the same sum.

The second line uses round brackets instead of square ones: that makes a **generator expression**, the lazy version of a list comprehension. You met them in Module 5 inside `sum()`, where the brackets can be left out:

```python run
print(sum(n * n for n in range(1, 11)))
print(max(len(word) for word in ["kiwi", "banana", "fig"]))
```

Use a list when you need to keep the values, look at them several times, or index them. Use a generator when you only need to go through the values **once**, especially when there are many of them.

## Endless generators

Because a generator makes values only on demand, it can even be **endless**. This one gives every even number, forever:

```python run
def evens():
    n = 0
    while True:
        yield n
        n += 2

for e in evens():
    if e > 10:
        break
    print(e, end=" ")
print()
```

`while True` would be an infinite loop in a normal function. In a generator, it is fine: each value is only made when the `for` loop asks, and the loop stops asking at `break`. You could never make a **list** of all even numbers; a generator of them is easy.

## Pipelines: generators feeding generators

Generators can be chained, each one taking values from the one before it, like stations on a factory conveyor belt. Each station does one small job, and an item travels along the whole belt before the next one starts:

```python run
def read_numbers(lines):
    """Yield each line as a number, skipping lines that are not numbers."""
    for line in lines:
        try:
            yield float(line)
        except ValueError:
            pass

def only_positive(values):
    """Yield only the values greater than 0."""
    for v in values:
        if v > 0:
            yield v

def doubled(values):
    for v in values:
        yield v * 2

lines = ["4", "-1", "oops", "2.5", "0", "7"]
print(list(doubled(only_positive(read_numbers(lines)))))
```

Read the last line from the inside out: `read_numbers` turns lines into numbers, `only_positive` keeps the positive ones, and `doubled` doubles them. Because they are generators, no big list is ever built in between: each number travels through all three stages before the next line is read. A file object is an iterator over its lines too, so you could pass an open file straight in, and process a file of millions of lines with tiny memory.

Professional **data pipelines** are built exactly like this: small stages, each with one job, each easy to test on its own. You will build one in this module's checkpoint.

If a generator just wants to hand on every value from another iterable, it can write **`yield from`**:

```python run
def all_items(groups):
    for group in groups:
        yield from group

print(list(all_items([[1, 2], [3], [4, 5]])))
```

`yield from group` is the same as `for x in group: yield x`.

## Common mistakes

**Using an iterator twice.** Once it is used up, it gives nothing. Make a new one, or store the values in a list if you need them more than once.

**Expecting a generator function to run when called.** Calling it only makes the generator. The body runs as values are asked for.

**`len()` or indexing on a generator.** A generator does not know how many values it will make, and cannot jump to the 5th. Use `list(...)` first if you really need that.

**Using `return value` to give values.** In a generator, `return` just ends it. Use `yield` for each value.

**Building a huge list when you only need to go through it once.** Use a generator expression instead.

## Your turn

```exercise
title: Count up to
prompt: |
  Write a generator function `count_up(start, stop, step=1)` that yields `start`, `start + step`, and so on, as long as the value is **less than** `stop`. It must use `yield`.

  - `list(count_up(1, 5))` → `[1, 2, 3, 4]`
  - `list(count_up(0, 10, 3))` → `[0, 3, 6, 9]`
  - `list(count_up(0, 1, 0.25))` → `[0, 0.25, 0.5, 0.75]`
starter: |
  def count_up(start, stop, step=1):
      pass
solution: |
  def count_up(start, stop, step=1):
      """Yield start, start + step, ... while the value is less than stop."""
      value = start
      while value < stop:
          yield value
          value += step
tests: |
  import inspect
  check(inspect.isgeneratorfunction(count_up), "count_up should be a generator function: use yield.")
  check(list(count_up(1, 5)) == [1, 2, 3, 4], "count_up(1, 5) should give [1, 2, 3, 4].")
  check(list(count_up(0, 10, 3)) == [0, 3, 6, 9], "count_up(0, 10, 3) should give [0, 3, 6, 9].")
  check(list(count_up(0, 1, 0.25)) == [0, 0.25, 0.5, 0.75], "count_up should work with decimal steps too, unlike range.")
  check(list(count_up(5, 5)) == [], "count_up(5, 5) should give nothing.")
hints:
  - "Start a variable at start, and loop while it is less than stop."
  - "Inside the loop: yield the value, then add step."
```

```exercise
title: Chunks
prompt: |
  Write a generator function `chunks(items, size)` that yields lists of up to `size` items in a row. The last chunk may be shorter. It must work with **any** iterable, including generators, so loop over `items` instead of slicing it.

  `list(chunks([1, 2, 3, 4, 5], 2))` → `[[1, 2], [3, 4], [5]]`
starter: |
  def chunks(items, size):
      pass
solution: |
  def chunks(items, size):
      """Yield lists of up to size items in a row."""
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
  - "Collect items in a list; when it reaches size, yield it and start a new list."
  - "After the loop, yield what is left, if anything."
```

```exercise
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
          if best is None or v > best:
              best = v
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
  - "numbers: try: yield float(line), and except ValueError: continue."
  - "running_max: keep the best so far (start with None), and yield it after each value."
  - "Pass the open file straight into numbers: a file is an iterator over its lines."
```

```quiz
- q: "What does this print? `def countdown(n):` with `while n > 0: yield n; n -= 1`, then `print(list(countdown(3)))`"
  options:
    - "`[3, 2, 1]`"
    - "`[3, 2, 1, 0]`"
    - "`3`"
    - "`<generator object ...>`"
  answer: 0
  explain: "list asks the generator for every value: 3, 2, 1, then it stops when n reaches 0."
- q: "What does calling a generator function give back?"
  options:
    - "The list of all its values"
    - "A generator, which runs the body only as values are asked for"
    - "The first value"
  answer: 1
  explain: "Calling it does not run the body. Each next() runs it up to the next yield."
- q: "You need the sum of the squares of 10 million numbers. Why is `sum(n * n for n in range(10_000_000))` better than `sum([n * n for n in range(10_000_000)])`?"
  options:
    - "It gives a different answer"
    - "It makes the squares one at a time, without building a list of 10 million numbers in memory"
    - "Lists cannot hold that many numbers"
  answer: 1
  explain: "The generator expression is lazy: it needs almost no memory, whatever the size."
- q: "`it = iter([1, 2])`. What do two calls to `list(it)` give?"
  options:
    - "`[1, 2]` and `[1, 2]`"
    - "`[1, 2]` and `[]`"
    - "An error"
  answer: 1
  explain: "An iterator is used up after one pass."
- q: "What does `yield` do?"
  options:
    - "Ends the function, like return"
    - "Hands out one value and pauses the function, which continues from there next time"
    - "Prints a value"
  answer: 1
  explain: "The generator remembers its place and its local variables between values."
```

## Key ideas

- An **iterable** is anything you can loop over. `iter()` gives an **iterator**, and `next()` gives its values one by one, until **StopIteration**.
- An iterator only goes forwards, and only once.
- A **generator function** uses **`yield`**. Calling it makes a generator; each value is made only when asked for, and the function pauses between values.
- **Lazy evaluation** saves memory: a generator never holds all its values at once, and can even be endless.
- A **generator expression** uses round brackets: `(n * n for n in range(10))`.
- Chain generators into **pipelines**, each stage doing one job. `yield from` hands on every value of another iterable.

## New words

- **Iterable**: anything you can loop over with `for`.
- **Iterator**: an object that gives the values of an iterable one at a time, with `next()`.
- **StopIteration**: the signal an iterator gives when it has no more values.
- **Generator**: an iterator made by a generator function or a generator expression.
- **yield**: the keyword that hands out one value from a generator and pauses it.
- **Lazy evaluation**: making values only when they are needed.
- **Pipeline**: a chain of stages, each taking values from the one before and passing results on.
