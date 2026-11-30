---
title: Default and keyword arguments
status: published
description: Give parameters default values, name your arguments in a call, accept any number of arguments with *args, and avoid the classic trap of a list as a default value.
objectives:
  - "Give a parameter a default value, so the argument becomes optional"
  - "Call a function with keyword arguments, in any order"
  - "Use the sep and end keyword arguments of print"
  - "Write a function that accepts any number of arguments with *args"
  - "Avoid a list or dictionary as a default value, and use None instead"
---
When you order a hot chocolate in a café, you might just say "a hot chocolate, please". You do not say "a medium hot chocolate, with normal milk, without cream, in a cup, to drink here". The café has **usual choices** for everything you did not mention. But if you want something different, you can say so: "a hot chocolate, **large**, please".

Functions can work the same way. A parameter can have a **default value**, used whenever the caller does not give one. And the caller can name exactly which choices they want to change, using **keyword arguments**. You have already used both without knowing it: `round(3.14159)` and `round(3.14159, 2)`, `sorted(scores)` and `sorted(scores, reverse=True)`, `print(x)` and `print(x, end=" ")`.

## Default values

In the `def` line, give a parameter a value with `=`. That value is its **default**:

```python run
def greet(name, greeting="Hello"):
    """Return a greeting for name."""
    return f"{greeting}, {name}!"

print(greet("Mia"))
print(greet("Leo", "Good morning"))
```

In the first call, there is no second argument, so `greeting` takes its default, `"Hello"`. In the second call, the argument `"Good morning"` replaces the default. A parameter with a default is **optional**: you may give it, but you do not have to.

Parameters with defaults must come **after** the ones without. `def greet(greeting="Hello", name):` is a `SyntaxError`, because Python could not tell which argument is meant for which parameter.

A function can have several defaults:

```python run
def make_tea(size="medium", milk=True, sugar=0):
    """Return a description of a cup of tea."""
    text = f"a {size} tea"
    if milk:
        text += " with milk"
    if sugar:
        text += f" and {sugar} sugar"
    return text

print(make_tea())
print(make_tea("large"))
print(make_tea("small", False))
```

## Keyword arguments

What if you want a tea with the usual size, but no milk? With positions only, you would have to give the size too: `make_tea("medium", False)`. Instead, you can **name** the parameter in the call:

```python run
def make_tea(size="medium", milk=True, sugar=0):
    """Return a description of a cup of tea."""
    text = f"a {size} tea"
    if milk:
        text += " with milk"
    if sugar:
        text += f" and {sugar} sugar"
    return text

print(make_tea(milk=False))
print(make_tea(sugar=2, size="large"))
```

An argument written as `name=value` in a call is a **keyword argument**. An argument given only by its position is a **positional argument**. Keyword arguments have two big advantages:

1. You can **skip** the ones you do not need, and only change what you want.
2. The **order does not matter**, because each value is matched by its name, not its position. And the call explains itself: `make_tea(sugar=2)` is much clearer than `make_tea("medium", True, 2)`.

You can mix both kinds in one call, but the positional arguments must come **first**:

```python run
def greet(name, greeting="Hello"):
    """Return a greeting for name."""
    return f"{greeting}, {name}!"

print(greet("Ana", greeting="Hi"))
```

`"Ana"` goes into `name` by position, and `greeting="Hi"` is named. Writing `greet(greeting="Hi", "Ana")`, with a positional argument after a keyword one, is a `SyntaxError`.

## print's keyword arguments

`print` has two useful keyword arguments. You know `end`, which says what to print at the end instead of a new line. The other is `sep`, short for separator, which says what to put **between** the values when you print several at once. Its default is a single space:

```python run
print("Mia", "Leo", "Priya")
print("Mia", "Leo", "Priya", sep=", ")
print(2026, 12, 25, sep="-")
print("Loading", end="")
print("...", end="")
print(" done!")
```

## Any number of arguments: *args

`print` can take one argument, three, or ten. How can a function accept **any number** of arguments? Put a star `*` in front of a parameter name. That parameter collects all the positional arguments into a **tuple**:

```python run
def total(*numbers):
    """Return the sum of any number of numbers."""
    print(f"numbers is {numbers}")
    return sum(numbers)

print(total(1, 2, 3))
print(total(10))
print(total())
```

Each call packs its arguments into the tuple `numbers`: `(1, 2, 3)`, then `(10,)`, then `()`, an empty tuple. Then the body can loop over it, or give it to `sum`, like any tuple. The usual name for such a parameter is `*args` ("arguments"), but any name works, and a clear name like `*numbers` is better.

Here is the average of any numbers. Notice how it handles the case of no numbers at all:

```python run
def average(*numbers):
    """Return the mean of the numbers, or 0.0 if there are none."""
    if not numbers:
        return 0.0
    return sum(numbers) / len(numbers)

print(average(4, 8, 6))
print(average())
```

### A star in the call

The star also works the other way round. In a **call**, `*` in front of a list or tuple unpacks it into separate arguments:

```python run
scores = [72, 45, 90]
print(scores)
print(*scores)
print(*scores, sep=" | ")
```

`print(*scores)` is the same as `print(72, 45, 90)`. So if a function returns a tuple, and another function needs its items as separate arguments, a star joins them up.

## The trap: a list as a default

Here is one of the most famous surprises in Python. This function should add a guest to a list, and start a new, empty list if none is given:

```python run
def add_guest(name, guests=[]):
    guests.append(name)
    return guests

print(add_guest("Mia"))
print(add_guest("Leo"))
```

The second call prints `['Mia', 'Leo']`, but Leo should be in a list of his own! What happened?

A default value is made **once**, when the `def` line runs, not each time the function is called. So there is only **one** default list, shared by every call that does not give its own list. The first call appends Mia to it; the second call gets the **same** list, which already contains Mia.

With numbers and strings, this never matters, because they cannot change. With a list (or a dictionary, or a set), it does. The safe way is to use `None` as the default, and create a new list inside the function:

```python run
def add_guest(name, guests=None):
    """Add name to guests and return the list; start a new list if none is given."""
    if guests is None:
        guests = []
    guests.append(name)
    return guests

print(add_guest("Mia"))
print(add_guest("Leo"))
```

Now each call without a list gets a brand new one. Remember the rule: **never use a list, dictionary or set as a default value; use `None`**.

## Common mistakes

**A default before a parameter without one.** `def f(a=1, b):` is a `SyntaxError`. Put the parameters with defaults last.

**A positional argument after a keyword argument.** `f(x=1, 2)` is a `SyntaxError`. Positional arguments come first.

**Misspelling a keyword.** `make_tea(suger=2)` gives `TypeError: make_tea() got an unexpected keyword argument 'suger'`.

**A list as a default value.** It is shared between calls. Use `None`, and create the list inside.

**Forgetting that `*args` is a tuple.** It can be empty. Check for that before dividing by its length.

## Your turn

```exercise
title: Price label
prompt: |
  Write a function `price_label(amount, currency="€", decimals=2)` that returns the amount as text, with the currency in front and the given number of decimals:

  - `price_label(4.5)` → `"€4.50"`
  - `price_label(4.5, "$")` → `"$4.50"`
  - `price_label(1234.567, decimals=1)` → `"€1234.6"`
  - `price_label(3, decimals=0, currency="£")` → `"£3"`

  Tip: an f-string format can use a variable: `f"{amount:.{decimals}f}"`.
starter: |
  def price_label(amount, currency="€", decimals=2):
      pass
solution: |
  def price_label(amount, currency="€", decimals=2):
      """Return the amount as a price label."""
      return f"{currency}{amount:.{decimals}f}"
tests: |
  check(defined("price_label"), "Define price_label.")
  cases = [((4.5,), {}, "€4.50"), ((4.5, "$"), {}, "$4.50"), ((1234.567,), {"decimals": 1}, "€1234.6"), ((3,), {"decimals": 0, "currency": "£"}, "£3"), ((0.1,), {}, "€0.10")]
  for args, kwargs, want in cases:
      got = price_label(*args, **kwargs)
      call = ", ".join([repr(a) for a in args] + ["{}={!r}".format(k, v) for k, v in kwargs.items()])
      check(got == want, "price_label({}) should return {!r}, but it returned {!r}.".format(call, want, got))
hints:
  - "The defaults are already in the def line; the body is one return."
  - "return f\"{currency}{amount:.{decimals}f}\""
```

````exercise
title: A line of any length
prompt: |
  Write a function `line(length=10, char="-")` that **returns** a string of `char` repeated `length` times. Then print these four lines, using keyword arguments where they help:

  ```text
  ----------
  -----
  ==========
  ###
  ```

  (`line()`, a line of 5, a line of `=`, and a line of 3 `#`.)
starter: |
  def line(length=10, char="-"):
      pass
solution: |
  def line(length=10, char="-"):
      """Return char repeated length times."""
      return char * length

  print(line())
  print(line(5))
  print(line(char="="))
  print(line(3, "#"))
tests: |
  check(line() == "-" * 10 and line(5) == "-" * 5 and line(char="=") == "=" * 10 and line(3, "#") == "###", "line should return char repeated length times, with the defaults 10 and \"-\".")
  check(output_lines == ["----------", "-----", "==========", "###"], "Print the four lines shown in the prompt.")
  check("char=" in source.split("def line")[1].split("\n", 1)[1], "Use a keyword argument for at least one call, such as line(char=\"=\").")
hints:
  - "The body is return char * length."
  - "For a line of = with the default length, call line(char=\"=\")."
````

```exercise
title: Average of anything
prompt: |
  Write a function `average(*numbers)` that returns the mean of **any number** of arguments, and `0.0` when it gets none. Then print `average(4, 8, 6)` and `average()`.
starter: |
  def average(*numbers):
      pass
solution: |
  def average(*numbers):
      """Return the mean of the numbers, or 0.0 if there are none."""
      if not numbers:
          return 0.0
      return sum(numbers) / len(numbers)

  print(average(4, 8, 6))
  print(average())
tests: |
  check(defined("average"), "Define average.")
  check(average(4, 8, 6) == 6, "average(4, 8, 6) should be 6.0.")
  check(average(5) == 5, "average(5) should be 5.0.")
  check(average() == 0.0, "average() with no arguments should return 0.0.")
  check(abs(average(1, 2) - 1.5) < 1e-9, "average(1, 2) should be 1.5.")
  check(output_lines == ["6.0", "0.0"], "Print average(4, 8, 6) and average().")
hints:
  - "numbers is a tuple of all the arguments. It is empty when there are none."
  - "if not numbers: return 0.0, otherwise sum(numbers) / len(numbers)."
```

```exercise
title: Fix the guest list bug
prompt: |
  Every new party should start with an empty guest list, but guests from earlier calls keep appearing. Fix `add_guest` so that each call **without** a list gets a brand new one, while a call **with** a list still adds to that list.
starter: |
  def add_guest(name, guests=[]):
      """Add name to the guest list and return it."""
      guests.append(name)
      return guests

  print(add_guest("Mia"))
  print(add_guest("Leo"))
solution: |
  def add_guest(name, guests=None):
      """Add name to the guest list and return it."""
      if guests is None:
          guests = []
      guests.append(name)
      return guests

  print(add_guest("Mia"))
  print(add_guest("Leo"))
tests: |
  check(add_guest("A") == ["A"] and add_guest("B") == ["B"], "Each call without a list should return a new list with just that guest.")
  party = ["Omar"]
  check(add_guest("Zara", party) == ["Omar", "Zara"] and party == ["Omar", "Zara"], "A call with a list should add to that list.")
  check(output_lines == ["['Mia']", "['Leo']"], "The program should print ['Mia'] and then ['Leo'].")
hints:
  - "The default list is created once, when def runs, and shared by every call."
  - "Use guests=None, then inside: if guests is None: guests = []"
```

```quiz
- q: "What does this print? `def greet(name, greeting=\"Hello\"): return f\"{greeting}, {name}!\"` then `print(greet(\"Ana\", greeting=\"Hi\"))`"
  options:
    - "`Hello, Ana!`"
    - "`Hi, Ana!`"
    - "`Ana, Hi!`"
    - "An error"
  answer: 1
  explain: "\"Ana\" goes into name by position, and the keyword argument replaces the default greeting."
- q: "What does this print? `def total(*numbers): return sum(numbers)` then `print(total(1, 2, 3), total())`"
  options:
    - "`6 0`"
    - "`6 None`"
    - "`(1, 2, 3) 0`"
    - "An error"
  answer: 0
  explain: "numbers is (1, 2, 3) in the first call and () in the second; the sum of an empty tuple is 0."
- q: "What does this print? `def collect(item, items=[]): items.append(item); return items`, then `collect(\"a\")`, then `print(collect(\"b\"))`"
  options:
    - "`['b']`"
    - "`['a', 'b']`"
    - "`['a']`"
    - "An error"
  answer: 1
  explain: "The default list is made once and shared, so the second call adds to the list that already holds 'a'."
- q: "What does `print(1, 2, 3, sep=\"-\")` show?"
  options:
    - "`1 2 3`"
    - "`1-2-3`"
    - "`123-`"
  answer: 1
  explain: "sep is put between the values."
- q: "Which `def` line is a SyntaxError?"
  options:
    - "`def f(a, b=2):`"
    - "`def f(a=1, b):`"
    - "`def f(a=1, b=2):`"
  answer: 1
  explain: "A parameter without a default cannot come after one with a default."
```

## Key ideas

- A **default value** (`def f(x, y=0):`) makes a parameter optional. Parameters with defaults come last.
- A **keyword argument** (`f(y=5)`) names the parameter, so you can skip others and use any order. Positional arguments come first.
- `print` has the keyword arguments `sep` (between values) and `end` (at the end).
- `*args` collects any number of positional arguments into a tuple. In a call, `*a_list` unpacks a list into separate arguments.
- A default value is made only once. Never use a list, dictionary or set as a default; use `None` and create it inside.

## New words

- **Default value**: the value a parameter takes when the call does not give one.
- **Optional parameter**: a parameter with a default value.
- **Keyword argument**: an argument given with the parameter's name, like `size="large"`.
- **Positional argument**: an argument matched to a parameter by its position.
- **`*args`**: a parameter with a star, which collects any number of positional arguments into a tuple.
