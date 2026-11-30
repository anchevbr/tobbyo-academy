---
title: Recursion
status: published
description: Solve a problem by letting a function call itself on a smaller version of it, always with a base case to stop - factorials, Fibonacci numbers, digit sums and folders inside folders.
objectives:
  - "Explain recursion with a base case and a recursive step"
  - "Follow a recursive call down to the base case and back up again"
  - "Calculate factorials and Fibonacci numbers recursively"
  - "Recognise and fix a RecursionError"
  - "Use recursion for nested data, like folders inside folders"
---
You are standing in a long queue for a concert, and you want to know how many people are in front of you. You cannot see the front. So you tap the person in front of you and ask: "How many people are in front of **you**?" They do not know either, so they ask the person in front of them, and so on, all the way up the queue.

Finally, the question reaches the very first person. They do not need to ask anyone: "Nobody is in front of me. Zero!" They tell the person behind them, who says "then there is 1 in front of me". That person tells the one behind them, who says "2", and so on, all the way back down the queue to you.

Each person did the same small job: ask the person in front, then add 1 to their answer. Only the first person had a different, easy job: answer 0. This way of solving a problem is called **recursion**, and in programming it means a function that **calls itself**.

## The two parts of recursion

Every recursive solution has two parts, just like the queue:

1. The **base case**: a version of the problem so small that the answer is obvious, without asking anyone. The first person in the queue: "zero".
2. The **recursive step**: break the problem into a **smaller** version of the same problem, ask a call of the same function to solve that, and use its answer. "Ask the person in front, then add 1."

Each step must make the problem smaller, so that it eventually reaches the base case. Otherwise, the questions would go on forever.

## A first example: counting down

Here is a countdown, written recursively:

```python run
def countdown(n):
    """Print n down to 1, then Lift off!"""
    if n == 0:
        print("Lift off!")
    else:
        print(n)
        countdown(n - 1)

countdown(3)
```

- **Base case**: when `n` is 0, print `Lift off!` and stop calling.
- **Recursive step**: print `n`, then count down from a **smaller** number, `n - 1`.

`countdown(3)` prints 3 and calls `countdown(2)`, which prints 2 and calls `countdown(1)`, which prints 1 and calls `countdown(0)`, which prints `Lift off!` and does not call anything. Then each call finishes, one after another. You could write this with a loop too, but it shows the idea simply.

## Factorials

Here is a problem from maths that recursion solves beautifully. In how many different orders can you put 4 different books on a shelf? Let us work it out three ways.

**In words.** For the first place on the shelf, you can choose any of the 4 books. For the second place, 3 books are left to choose from. Then 2. And for the last place, only 1 book is left.

**In numbers.** 4 × 3 × 2 × 1 = **24** different orders. This product has a name: **4 factorial**, written **4!**. In general, n! is n × (n − 1) × ... × 2 × 1. And by agreement, 0! = 1 (there is exactly one way to arrange no books: an empty shelf).

Now look at it another way: 4! = 4 × **(3 × 2 × 1)** = 4 × **3!**. A factorial is a number times a **smaller factorial**. That is a recursive step! The rule is:

- n! = n × (n − 1)!, and
- 0! = 1 (the base case).

**In Python**, the rule turns directly into a function:

```python run
def factorial(n):
    """Return n! for a whole number n of 0 or more."""
    if n == 0:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
print(factorial(10))
```

10! is already 3,628,800: there are more than three and a half million ways to arrange 10 books!

## Down and back up

To really understand recursion, follow the calls. Each call waits for the smaller call to answer, like the people in the queue. Here is `factorial(4)`:

| Going down (each call waits) | Coming back up (each call finishes) |
|---|---|
| `factorial(4)` needs `4 * factorial(3)` | `factorial(4)` returns 4 × 6 = **24** |
| `factorial(3)` needs `3 * factorial(2)` | `factorial(3)` returns 3 × 2 = 6 |
| `factorial(2)` needs `2 * factorial(1)` | `factorial(2)` returns 2 × 1 = 2 |
| `factorial(1)` needs `1 * factorial(0)` | `factorial(1)` returns 1 × 1 = 1 |
| `factorial(0)` is the base case | `factorial(0)` returns **1** |

Read the left column from top to bottom: the calls go **down**, each one waiting, until the base case. Then read the right column from bottom to top: the answers come back **up**, each call using the answer it was waiting for.

Remember the call stack from the lesson on how calls work: while `factorial(0)` runs, there are five `factorial` frames on the stack, each with its own `n`, from 4 down to 0. That is how each call remembers which number it must multiply by.

## When there is no base case

What if you forget the base case, or the step never reaches it?

```python run error
def countdown(n):
    print(n)
    countdown(n - 1)

countdown(3)
```

The function calls itself with 3, 2, 1, 0, -1, -2... forever. Each call adds a frame to the call stack, and the stack cannot grow forever. After about a thousand calls, Python stops with a **RecursionError**: `maximum recursion depth exceeded`. It is the recursive version of an infinite loop.

When you see it, ask the same two questions as for an infinite loop: Is there a base case? And does every step really get closer to it?

## Fibonacci numbers

Here is a famous sequence of numbers: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34... Can you see the rule? Each number is the **sum of the two before it**: 1 + 2 = 3, 2 + 3 = 5, 3 + 5 = 8. They are called the **Fibonacci numbers**, after an Italian mathematician who wrote about them more than 800 years ago, in a puzzle about rabbits having babies. They also appear in nature: the spirals of seeds in a sunflower and the scales of a pine cone often come in Fibonacci numbers.

The rule is recursive, with **two** base cases:

- fib(0) = 0 and fib(1) = 1;
- for bigger n, fib(n) = fib(n − 1) + fib(n − 2).

```python run
def fib(n):
    """Return the nth Fibonacci number."""
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

for n in range(10):
    print(fib(n), end=" ")
print()
print(fib(7))
```

`fib(7)` is 13. This function is short and matches the maths exactly. But it has a hidden problem: every call makes **two** more calls, and they repeat the same work again and again. `fib(5)` calls `fib(3)` twice, `fib(2)` three times... For `fib(30)`, the function is called more than a million times! A loop that keeps the last two numbers would be much faster. Recursion is beautiful, but not always the best tool.

## Recursion for nested data

Recursion really shines when the **data itself** is nested: things inside things of the same kind. A folder on a computer can contain files, and also other folders, which can contain files and more folders, and so on.

Here is a folder as a dictionary: each key is a name, and each value is either a number (a file, with its size in KB) or another dictionary (a folder inside it):

```python run
project = {
    "notes.txt": 4,
    "photos": {"beach.jpg": 300, "cat.jpg": 250},
    "school": {"maths.txt": 12, "art": {"drawing.png": 500}},
}

def total_size(folder):
    """Return the total size of all the files in folder, at every depth."""
    total = 0
    for value in folder.values():
        if isinstance(value, dict):
            total += total_size(value)
        else:
            total += value
    return total

print(total_size(project))
```

`isinstance(value, dict)` asks: "is this value a dictionary?". For a file, the function adds its size. For a folder, it asks **itself** to work out that folder's total. The base case is hidden but there: a folder that contains only files makes no further calls. Writing this with loops alone would be hard, because we do not know how deep the folders go. With recursion, it is a few lines.

## Common mistakes

**No base case.** The function calls itself forever, and Python stops with a `RecursionError`.

**A step that does not get smaller.** `factorial(n)` calling `factorial(n)` (instead of `n - 1`) never reaches the base case.

**Forgetting `return` before the recursive call.** If the function writes `n * factorial(n - 1)` without `return`, it calculates the answer and throws it away, and the caller gets `None`.

**Using recursion for very deep problems.** Python allows only about a thousand calls deep. For long sequences, a loop is safer.

## Your turn

```exercise
title: Recursive countdown
prompt: |
  Write a **recursive** function `countdown(n)` that prints the numbers from `n` down to 1, one per line, and then `Lift off!`. Do not use a loop. Then call `countdown(3)`.
starter: |
  def countdown(n):
      pass
solution: |
  def countdown(n):
      """Print n down to 1, then Lift off!"""
      if n == 0:
          print("Lift off!")
      else:
          print(n)
          countdown(n - 1)

  countdown(3)
tests: |
  import io, contextlib
  check(output_lines == ["3", "2", "1", "Lift off!"], "countdown(3) should print 3, 2, 1 and Lift off!")
  buf = io.StringIO()
  with contextlib.redirect_stdout(buf):
      countdown(5)
  check(buf.getvalue().split() == ["5", "4", "3", "2", "1", "Lift", "off!"], "countdown(5) should print 5 down to 1, then Lift off!")
  check("for " not in source and "while " not in source, "Do not use a loop: let the function call itself.")
  check(source.count("countdown(") >= 3, "countdown should call itself.")
hints:
  - "The base case: if n == 0, print Lift off!"
  - "Otherwise print n, then call countdown(n - 1)."
```

```exercise
title: Power, recursively
prompt: |
  Write a **recursive** function `power(base, exp)` that returns `base` raised to the whole-number power `exp` (0 or more), without using `**` or `pow`. Use these two facts: anything to the power 0 is 1, and base to the power n is base × (base to the power n − 1). For example, 2⁴ = 2 × 2³.
starter: |
  def power(base, exp):
      pass
solution: |
  def power(base, exp):
      """Return base to the power exp, for exp of 0 or more."""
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
  - "The base case: if exp == 0, return 1."
  - "The recursive step: return base * power(base, exp - 1)."
```

```exercise
title: Digit sum
prompt: |
  The **digit sum** of a number is the sum of its digits: the digit sum of 4721 is 4 + 7 + 2 + 1 = 14. Write a **recursive** function `digit_sum(n)` for a whole number `n` of 0 or more.

  Use these facts: a number below 10 is its own digit sum (the base case); otherwise, `n % 10` is the last digit, and `n // 10` is the number without its last digit.

  (A fun fact from maths: a number can be divided by 3 exactly when its digit sum can.)
starter: |
  def digit_sum(n):
      pass
solution: |
  def digit_sum(n):
      """Return the sum of the digits of n."""
      if n < 10:
          return n
      return n % 10 + digit_sum(n // 10)
tests: |
  check(defined("digit_sum"), "Define digit_sum.")
  for n in [4721, 0, 7, 10, 999, 123456789]:
      want = sum(int(d) for d in str(n))
      check(digit_sum(n) == want, "digit_sum({}) should be {}, but it is {}.".format(n, want, digit_sum(n)))
  check("str(" not in source and source.count("digit_sum(") >= 2, "Use recursion with % and //, not str().")
hints:
  - "Base case: if n < 10: return n"
  - "Recursive step: the last digit plus the digit sum of the rest: return n % 10 + digit_sum(n // 10)"
```

```exercise
title: Count the files
prompt: |
  A folder is a dictionary: each key is a name, and each value is either a **number** (a file and its size in KB) or another **dictionary** (a folder inside it). Write a recursive function `count_files(folder)` that returns the total number of files, at every depth.

  For the starter's folder, the answer is 5.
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
      """Return the number of files in folder, at every depth."""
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
  check(count_files({"x": 1, "y": 2}) == 2, "A folder with two files and no folders inside has 2 files.")
  check(output.strip() == "5", "The program should print 5.")
hints:
  - "Loop over folder.values(). A dictionary is a folder; anything else is a file."
  - "For a folder, add count_files(value); for a file, add 1."
```

```quiz
- q: "What are the two parts of every recursive function?"
  options:
    - "A loop and a return"
    - "A base case that stops, and a recursive step that works on a smaller problem"
    - "A parameter and a print"
  answer: 1
  explain: "The base case ends the calls; each recursive step must get closer to it."
- q: "What is 5! (5 factorial)?"
  options:
    - "15"
    - "120"
    - "25"
  answer: 1
  explain: "5 × 4 × 3 × 2 × 1 = 120."
- q: "What does this print? `def fib(n): if n < 2: return n; return fib(n - 1) + fib(n - 2)`, then `print(fib(7))`"
  options:
    - "`8`"
    - "`13`"
    - "`21`"
    - "It never stops"
  answer: 1
  explain: "The sequence goes 0, 1, 1, 2, 3, 5, 8, 13: fib(7) is 13."
- q: "A recursive function has no base case. What happens?"
  options:
    - "It returns None"
    - "Python stops it with a RecursionError"
    - "It runs once"
  answer: 1
  explain: "It keeps calling itself until the call stack is too deep, and Python stops with a RecursionError."
- q: "When is recursion especially useful?"
  options:
    - "For data with things inside things of the same kind, like folders inside folders"
    - "For printing one line"
    - "For adding two numbers"
  answer: 0
  explain: "Nested data has a natural recursive shape: deal with one level, and let the function call itself for the levels inside."
```

## Key ideas

- **Recursion** means a function that calls itself.
- Every recursive function needs a **base case** (an answer without more calls) and a **recursive step** (a call on a smaller problem).
- The calls go down to the base case, then the answers come back up, each call using the answer it waited for.
- n! = n × (n − 1)!, with 0! = 1. Fibonacci: each number is the sum of the two before it.
- Without a base case, or with a step that does not get smaller, Python stops with a **RecursionError**.
- Recursion fits nested data naturally. For long, simple repetition, a loop is often faster and safer.

## New words

- **Recursion**: solving a problem with a function that calls itself on smaller versions of the problem.
- **Base case**: the simplest case, answered directly, which stops the recursion.
- **Recursive step**: the part that calls the function again on a smaller problem.
- **Factorial**: n! = n × (n − 1) × ... × 1, the number of ways to arrange n different things in a row.
- **Fibonacci numbers**: the sequence 0, 1, 1, 2, 3, 5, 8, ..., where each number is the sum of the two before it.
- **RecursionError**: Python's error when a function calls itself too many times without stopping.
