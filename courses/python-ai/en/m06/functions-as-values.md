---
title: Functions as values
status: published
description: Treat functions as values - store them, pass them to other functions, write short lambda functions, keep them in a dictionary, and build functions that make new functions.
objectives:
  - "Explain the difference between a function f and a call f()"
  - "Pass a function as an argument, including as a key for sorted, max and min"
  - "Write short functions with lambda"
  - "Choose a function from a dictionary"
  - "Write a function that returns a new function"
---
Think about a TV remote control. You can **press** a button on it, and the TV changes channel. But you can also **hand the remote** to your sister, so that **she** can choose the channel. Pressing a button and handing over the remote are two different things.

Functions are the same. You can **call** a function, and it does its work. But you can also **hand the function itself** to someone else, a variable or another function, so they can call it when **they** decide. In Python, a function is a value, just like a number, a string or a list. That simple idea unlocks some of the most powerful tools in programming.

## f and f()

Look closely at the difference between a function's name with and without brackets:

```python run
def shout(text):
    """Return text in capitals, with an exclamation mark."""
    return text.upper() + "!"

print(shout("hello"))
print(shout)
```

- `shout("hello")`, **with** brackets, **calls** the function and gives its result: `HELLO!`.
- `shout`, **without** brackets, is the function itself. Printing it shows a description like `<function shout at 0x...>`: Python is telling you "this is a function", the way it would show a list or a number.

Because a function is a value, you can store it in another variable:

```python run
def shout(text):
    return text.upper() + "!"

yell = shout
print(yell("hi"))
```

`yell = shout` does not call anything. It gives the same function a second name, just like `b = a` for a list. Now `yell("hi")` and `shout("hi")` call the same function.

## Passing a function to a function

You have already handed functions to other functions, in Module 5: `sorted(words, key=len)`. There, you did not call `len`; you gave `len` to `sorted`, and `sorted` called it on each word to decide the order.

You can write functions like that yourself. Here is one that applies **any** function twice:

```python run
def twice(f, x):
    """Return f applied to x two times."""
    return f(f(x))

def add_three(n):
    return n + 3

print(twice(add_three, 1))
```

`twice` does not know what `f` will be. It just calls whatever function it was given. With `add_three`: first `add_three(1)` is 4, then `add_three(4)` is 7.

In maths, doing one function and then another is called **composition**, written f(g(x)). With f(x) = x + 3, twice means f(f(x)), so twice of 1 is f(f(1)) = f(4) = 7.

Here is a more useful example: apply a function to every item of a list.

```python run
def apply_to_all(func, items):
    """Return a new list with func applied to every item."""
    return [func(x) for x in items]

def double(n):
    return n * 2

print(apply_to_all(double, [1, 2, 3]))
print(apply_to_all(len, ["cat", "zebra"]))
print(apply_to_all(str.upper, ["mia", "leo"]))
```

One function, `apply_to_all`, does three different jobs, depending on which function it is given. A function that takes or returns other functions is called a **higher-order function**.

## Your own key functions

Sorting with `key=` is the most common place to pass a function. The key function takes **one** item and returns what to sort by. Here, each player is a (name, points) tuple, and we sort by the points:

```python run
players = [("Mia", 72), ("Leo", 95), ("Priya", 88)]

def get_points(player):
    """Return the points of a (name, points) tuple."""
    return player[1]

print(sorted(players, key=get_points))
print(sorted(players, key=get_points, reverse=True))
print(max(players, key=get_points))
```

`sorted` calls `get_points` on each player, and sorts by what it returns. `max` and `min` accept a key too: `max(players, key=get_points)` is the player with the most points, the whole tuple, not just the number.

## lambda: a function in one line

Writing a whole `def` for a tiny key function like `get_points` can feel like too much. Python has a short way to write a small function in one expression, the keyword **`lambda`**:

```python run
players = [("Mia", 72), ("Leo", 95), ("Priya", 88)]
print(sorted(players, key=lambda player: player[1]))
```

`lambda player: player[1]` means: "a function that takes `player` and returns `player[1]`". It is exactly the same as `get_points`, but without a name, and written right where it is needed. The part before the colon is the parameter; the part after is what it returns (no `return` keyword needed).

```python run
square = lambda x: x * x
add = lambda a, b: a + b
print(square(6))
print(add(2, 3))
```

A lambda can only hold **one expression**: no loops, no `if` blocks, no several lines. That is on purpose. Use lambda for tiny functions you pass to `sorted`, `max` or `min`; for anything more, use `def`, with a name and a docstring.

### Sorting by two things

A key function can return a **tuple**. Tuples are compared item by item: first the first items; only if they are equal, the second items; and so on. That lets you sort by one thing, and break ties with another:

```python run
players = [("Max", 80, 312), ("Nina", 95, 340), ("Sam", 80, 330), ("Ken", 95, 301)]
ranking = sorted(players, key=lambda p: (-p[1], p[2]))
for name, points, time in ranking:
    print(name, points, time)
```

Each player is (name, points, time in seconds). We want the most points first, and for equal points, the **fastest** time first. `-p[1]` turns the points negative, so that sorting from small to big puts the **biggest** points first. Then `p[2]`, the time, breaks ties, smallest first.

## Functions in a dictionary

Functions can be stored in collections too. A dictionary of functions makes a neat calculator:

```python run
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

operations = {"+": add, "-": subtract, "*": multiply}

print(operations["*"](6, 7))
symbol = "-"
print(operations[symbol](10, 4))
```

`operations["*"]` looks up the function stored under `"*"`, and `(6, 7)` calls it. Instead of a long `if`/`elif` chain ("if the symbol is +, add; elif it is -, subtract..."), the dictionary chooses the function directly. Adding a new operation is just one more entry.

## Functions that make functions

A function can also **return** a new function. Here is a factory that makes discount functions:

```python run
def make_discount(percent):
    """Return a function that takes percent per cent off a price."""
    def apply(price):
        return round(price * (1 - percent / 100), 2)
    return apply

summer_sale = make_discount(20)
staff_price = make_discount(35)

print(summer_sale(50))
print(staff_price(50))
```

`make_discount(20)` defines a small function `apply` inside itself and returns it, without calling it (`return apply`, no brackets). The returned function **remembers** the `percent` it was made with, even after `make_discount` has finished. So `summer_sale` always takes off 20%, and `staff_price` always 35%. A function that remembers values from where it was made is called a **closure**.

## Common mistakes

**Calling instead of passing.** `sorted(words, key=len())` calls `len` with no argument: `TypeError`. Pass the function itself: `key=len`.

**Forgetting the return in a key function.** A `def` key function without `return` gives `None` for every item, and sorting fails or does nothing useful. (A `lambda` always returns its expression.)

**A lambda that is too clever.** If it is hard to read, write a normal function with a good name.

**Returning `apply()` instead of `apply`.** With brackets, the factory calls the inner function and returns its result, instead of the function itself.

## Your turn

```exercise
title: Apply to all
prompt: |
  Write a function `apply_to_all(func, items)` that returns a **new** list with `func` applied to every item. Then use it to print:

  - the lengths of `["cat", "zebra", "ox"]`: `[3, 5, 2]`
  - the squares of `[1, 2, 3]`, using a lambda: `[1, 4, 9]`
starter: |
  def apply_to_all(func, items):
      pass
solution: |
  def apply_to_all(func, items):
      """Return a new list with func applied to every item."""
      return [func(x) for x in items]

  print(apply_to_all(len, ["cat", "zebra", "ox"]))
  print(apply_to_all(lambda x: x * x, [1, 2, 3]))
tests: |
  check(apply_to_all(len, ["ab", "c"]) == [2, 1], "apply_to_all(len, ['ab', 'c']) should return [2, 1].")
  check(apply_to_all(str.upper, ["mia"]) == ["MIA"], "apply_to_all(str.upper, ['mia']) should return ['MIA'].")
  check(apply_to_all(abs, []) == [], "apply_to_all with an empty list should return [].")
  items = [1, 2]
  apply_to_all(lambda x: x + 1, items)
  check(items == [1, 2], "apply_to_all must not change the list it is given.")
  check(output_lines == ["[3, 5, 2]", "[1, 4, 9]"], "Print [3, 5, 2] and then [1, 4, 9].")
  check("lambda" in source, "Use a lambda for the squares.")
hints:
  - "The body can be one comprehension: return [func(x) for x in items]"
  - "Pass len itself, without brackets. For the squares: lambda x: x * x"
```

```exercise
title: Sort the leaderboard
prompt: |
  Each player is a tuple `(name, points, time_seconds)`. Using `sorted` with a `key` function, create `ranking`: highest points first, and for equal points the **faster** (smaller) time first.

  Tip: a key can return a tuple, and tuples compare item by item. Sorting by `(-points, time)` puts high points first and, among equals, short times first.

  Print the names in order, separated by spaces: `Ken Nina Max Sam`
starter: |
  players = [("Max", 80, 312), ("Nina", 95, 340), ("Sam", 80, 330), ("Ken", 95, 301)]
solution: |
  players = [("Max", 80, 312), ("Nina", 95, 340), ("Sam", 80, 330), ("Ken", 95, 301)]
  ranking = sorted(players, key=lambda p: (-p[1], p[2]))
  print(" ".join([p[0] for p in ranking]))
tests: |
  check(defined("ranking") and [p[0] for p in ranking] == ["Ken", "Nina", "Max", "Sam"], "ranking should be Ken, Nina, Max, Sam.")
  check(output.strip() == "Ken Nina Max Sam", "Print the names in order: Ken Nina Max Sam")
  check("key=" in source, "Use sorted with a key function.")
hints:
  - "sorted(players, key=lambda p: (-p[1], p[2]))"
  - "Then join the names: \" \".join([p[0] for p in ranking])"
```

````exercise
title: Calculator with a dictionary
prompt: |
  Ask for a sum like `6 * 7` with `input("Sum: ")` (two whole numbers and a symbol, separated by spaces). Use a **dictionary of functions** for `+`, `-`, `*` and `/` to work it out, and print the result, like `6 * 7 = 42`. For any other symbol, print `Unknown operation: ^`.

  ```text
  Sum: 6 * 7
  6 * 7 = 42
  ```
stdin: ["6 * 7"]
starter: |
  def add(a, b):
      return a + b

  def subtract(a, b):
      return a - b

  def multiply(a, b):
      return a * b

  def divide(a, b):
      return a / b

  a, symbol, b = input("Sum: ").split()
solution: |
  def add(a, b):
      return a + b

  def subtract(a, b):
      return a - b

  def multiply(a, b):
      return a * b

  def divide(a, b):
      return a / b

  a, symbol, b = input("Sum: ").split()
  operations = {"+": add, "-": subtract, "*": multiply, "/": divide}
  if symbol in operations:
      result = operations[symbol](int(a), int(b))
      print(f"{a} {symbol} {b} = {result}")
  else:
      print(f"Unknown operation: {symbol}")
tests: |
  def last(s):
      return run_again([s]).strip().splitlines()[-1].strip()
  for s, want in [("6 * 7", "6 * 7 = 42"), ("10 - 4", "10 - 4 = 6"), ("3 + 9", "3 + 9 = 12"), ("7 / 2", "7 / 2 = 3.5"), ("2 ^ 3", "Unknown operation: ^")]:
      check(last(s) == want, "For {!r} the program should print: {}\nIt printed: {}".format(s, want, last(s)))
  check("{" in source and ": add" in source.replace(":add", ": add"), "Use a dictionary that maps each symbol to its function, such as {\"+\": add, ...}.")
hints:
  - "operations = {\"+\": add, \"-\": subtract, \"*\": multiply, \"/\": divide}"
  - "Look up the function, then call it: operations[symbol](int(a), int(b))"
````

````exercise
title: A discount factory
prompt: |
  Write `make_discount(percent)` that **returns a function**. The returned function takes a price and returns it reduced by `percent` per cent, rounded to 2 decimals.

  ```python
  summer_sale = make_discount(20)
  summer_sale(50)    # 40.0
  staff = make_discount(35)
  staff(19.99)       # 12.99
  ```
starter: |
  def make_discount(percent):
      pass
solution: |
  def make_discount(percent):
      """Return a function that takes percent per cent off a price."""
      def apply(price):
          return round(price * (1 - percent / 100), 2)
      return apply
tests: |
  check(defined("make_discount"), "Define make_discount.")
  sale = make_discount(20)
  check(callable(sale), "make_discount(20) should return a function.")
  check(sale(50) == 40.0, "make_discount(20)(50) should be 40.0.")
  check(make_discount(35)(19.99) == 12.99, "make_discount(35)(19.99) should be 12.99.")
  check(make_discount(0)(7.5) == 7.5, "A 0% discount should leave the price unchanged.")
  a, b = make_discount(10), make_discount(50)
  check(a(100) == 90.0 and b(100) == 50.0, "Each discount function should remember its own percent.")
hints:
  - "Inside make_discount, define another function that takes price."
  - "Return the inner function itself, without brackets: return apply"
````

```quiz
- q: "What is the difference between `f` and `f()`?"
  options:
    - "None, they are the same"
    - "`f` is the function itself; `f()` calls it and gives its result"
    - "`f()` is the function; `f` calls it"
  answer: 1
  explain: "Without brackets you refer to the function as a value; with brackets you call it."
- q: "What does this print? `def twice(f, x): return f(f(x))`, `def add_three(n): return n + 3`, then `print(twice(add_three, 1))`"
  options:
    - "`4`"
    - "`7`"
    - "`6`"
    - "`9`"
  answer: 1
  explain: "add_three(1) is 4, and add_three(4) is 7."
- q: "What does `(lambda a, b: a + b)(2, 3)` give?"
  options:
    - "`5`"
    - "`(2, 3)`"
    - "A function"
  answer: 0
  explain: "The lambda is called straight away with 2 and 3, and returns their sum."
- q: "What is `max([\"kiwi\", \"fig\", \"banana\"], key=len)`?"
  options:
    - "`\"kiwi\"`"
    - "`\"banana\"`"
    - "`6`"
  answer: 1
  explain: "max compares the words by their length, and gives back the word itself, not the length."
- q: "Why does `sorted(words, key=len())` fail?"
  options:
    - "len() is called with no argument, instead of passing the function len"
    - "sorted does not accept key"
    - "words must be a tuple"
  answer: 0
  explain: "key needs the function itself: key=len."
```

## Key ideas

- A function is a **value**. `f` is the function; `f()` calls it.
- You can store a function in a variable, pass it to another function, keep it in a dictionary, or return it.
- A **key function** for `sorted`, `max` and `min` takes one item and returns what to compare. Return a tuple to break ties.
- **`lambda x: expression`** writes a small function in one line. Use `def` for anything bigger.
- A dictionary of functions can replace a long `if`/`elif` chain.
- A function can return a new function that remembers values from where it was made (a **closure**).

## New words

- **Higher-order function**: a function that takes a function as an argument, or returns one.
- **Key function**: a function that tells `sorted`, `max` or `min` what to compare for each item.
- **lambda**: a keyword for writing a small, nameless function in one expression.
- **Composition**: applying one function to the result of another, like f(g(x)).
- **Closure**: a function that remembers values from the place where it was created.
