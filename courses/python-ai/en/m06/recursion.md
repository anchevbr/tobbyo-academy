---
title: Recursion
status: published
description: Write functions that call themselves, identify the base case and the recursive step, trace a recursive call, and know when a loop is the better tool.
objectives:
  - "Write a recursive function with a base case and a recursive step"
  - "Trace how recursive calls build up and return"
  - "Recognise problems that are naturally recursive, and the limits of recursion"
---
A function can call itself. That sounds like a recipe for an infinite loop, and it can be, but used carefully it is one of the most elegant ideas in programming. A function that calls itself is **recursive**.

## The idea

Some problems contain smaller copies of themselves. The factorial of 5, written 5!, is 5 × 4 × 3 × 2 × 1. Notice that 5! is just 5 × 4!, and 4! is 4 × 3!, and so on down to 1! = 1.

```python run
def factorial(n):
    if n <= 1:                     # base case: the answer is known
        return 1
    return n * factorial(n - 1)    # recursive step: a smaller problem

print(factorial(5))
print(factorial(20))
```

Every recursive function needs two parts:

1. a **base case**, small enough to answer directly, which stops the recursion;
2. a **recursive step**, which solves the problem using the answer to a *smaller* version of the same problem.

## Tracing a call

Each call waits for the call it made to finish. This version prints what happens, indented by depth:

```python run
def factorial(n, depth=0):
    pad = "  " * depth
    print(f"{pad}factorial({n}) called")
    if n <= 1:
        print(f"{pad}base case: return 1")
        return 1
    result = n * factorial(n - 1, depth + 1)
    print(f"{pad}return {result}")
    return result

factorial(4)
```

The calls go down to the base case, then the answers come back up, each one multiplied on the way.

## Forgetting the base case

Without a base case that is reached, the function calls itself until Python gives up. Python stops at about 1000 nested calls with a `RecursionError`:

```python run error
def countdown(n):
    print(n)
    countdown(n - 1)    # no base case

countdown(3)
```

## Naturally recursive problems

Recursion shines when data is **nested**: folders inside folders, comments with replies, the branches of a tree. Here a list may contain lists, to any depth:

```python run
def total(items):
    result = 0
    for item in items:
        if isinstance(item, list):
            result += total(item)     # a smaller copy of the same problem
        else:
            result += item
    return result

print(total([1, [2, 3], [4, [5, [6]]]]))
```

`isinstance(item, list)` checks whether `item` is a list. Writing this with loops alone would be hard, because you do not know in advance how deep the nesting goes.

## Recursion or a loop?

For simple counting problems such as factorial, a loop is just as clear and has no depth limit. A naïve recursive Fibonacci is a famous warning: it recomputes the same values again and again, and becomes slow surprisingly fast.

```python run
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(15)])
```

Try `fib(30)` and notice the delay; `fib(40)` would take far too long. In Part 2 you will fix this with **memoisation**, remembering answers already computed.

```exercise
title: Power, recursively
prompt: |
  Write a **recursive** function `power(base, exp)` that returns `base` raised to the whole-number power `exp` (0 or more) without using `**` or `pow`. Use the facts that `base⁰ = 1` and `baseⁿ = base × baseⁿ⁻¹`.
starter: |
  def power(base, exp):
      pass
solution: |
  def power(base, exp):
      if exp == 0:
          return 1
      return base * power(base, exp - 1)
tests: |
  check(defined("power"), "Define power.")
  for b, e in [(2, 0), (2, 10), (3, 4), (5, 1), (10, 3), (-2, 3)]:
      check(power(b, e) == b ** e, "power({}, {}) should be {}, but it is {}.".format(b, e, b ** e, power(b, e)))
  check("**" not in source and "pow(" not in source, "Do not use ** or pow(): use recursion.")
  check(source.count("power(") >= 2, "power should call itself.")
hints:
  - "The base case: if `exp == 0`, return 1."
  - "The recursive step: `return base * power(base, exp - 1)`."
```

```exercise
title: Count the files
prompt: |
  A folder is a dictionary: each key is a name, and each value is either a **number** (a file and its size in KB) or another **dictionary** (a sub-folder). Write a recursive function `count_files(folder)` that returns the total number of files at every depth.

  For the starter's folder the answer is 5.
starter: |
  project = {
      "README.md": 4,
      "src": {"main.py": 12, "utils.py": 7, "data": {"cities.csv": 230}},
      "docs": {"guide.md": 18, "images": {}},
  }

  def count_files(folder):
      pass

  print(count_files(project))
solution: |
  project = {
      "README.md": 4,
      "src": {"main.py": 12, "utils.py": 7, "data": {"cities.csv": 230}},
      "docs": {"guide.md": 18, "images": {}},
  }

  def count_files(folder):
      count = 0
      for value in folder.values():
          if isinstance(value, dict):
              count += count_files(value)
          else:
              count += 1
      return count

  print(count_files(project))
tests: |
  check(count_files(project) == 5, "count_files(project) should be 5.")
  check(count_files({}) == 0, "An empty folder has 0 files.")
  check(count_files({"a": {"b": {"c": {"d": 1}}}}) == 1, "A file nested four folders deep should still be counted.")
  check(count_files({"x": 1, "y": 2}) == 2, "A folder with two files and no sub-folders has 2 files.")
  check(output.strip() == "5", "The program should print 5.")
hints:
  - "Loop over `folder.values()`. A dictionary is a sub-folder; anything else is a file."
  - "For a sub-folder, add `count_files(value)`; for a file, add 1."
```

```quiz
- q: "What stops a recursive function from calling itself forever?"
  options:
    - "The return statement"
    - "A base case that is eventually reached"
    - "Python's time limit"
  answer: 1
  explain: "Each call must move towards a base case that returns without recursing."
- q: "What does `f(3)` return?\n\n```python\ndef f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\n```"
  options:
    - "`3`"
    - "`6`"
    - "It never returns"
  answer: 1
  explain: "3 + 2 + 1 + 0 = 6."
- q: "For which problem is recursion the most natural fit?"
  options:
    - "Adding up a flat list of numbers"
    - "Exploring folders that contain folders to any depth"
    - "Printing the numbers 1 to 10"
  answer: 1
  explain: "Nested structures of unknown depth are where recursion is clearer than loops."
```

## Key ideas

- A recursive function calls itself on a smaller version of the problem.
- It needs a base case that is always reached, or it fails with `RecursionError`.
- Recursion fits nested data; simple counting is often clearer as a loop.
- Naïve recursion can repeat work enormously, as with Fibonacci.
