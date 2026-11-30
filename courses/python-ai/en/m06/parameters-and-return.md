---
title: Parameters and return values
status: published
description: Give a function inputs with parameters, send a result back with return, understand the difference between printing and returning, and write functions like the ones in maths.
objectives:
  - "Define a function with parameters, and call it with arguments"
  - "Send a result back with return, and use it in an expression"
  - "Explain the difference between printing a value and returning it"
  - "Write functions that answer True or False, and functions that return several values"
  - "Connect Python functions to functions in maths, like f(x) = 2x + 1"
---
Think of a juice machine. You put **in** some fruit: oranges, or apples, or strawberries. The machine does its work, and **out** comes a glass of juice. The same machine makes different juice depending on what you put in.

The functions in the last lesson always did exactly the same thing: `say_hello()` always said hello. Most useful functions are more like the juice machine: you give them something, and they give you something back.

- What you give a function are its **inputs**, called **arguments**.
- What it gives back is its **output**, called the **return value**.

You already know many functions like this. `len("hello")` takes a string and gives back 5. `round(3.14159, 2)` takes a number and gives back 3.14. Now you will write your own.

## Parameters: the inputs

To let a function take an input, put a name in the brackets of the `def` line. This name is a **parameter**:

```python run
def greet(name):
    """Print a greeting for name."""
    print(f"Hello, {name}!")

greet("Mia")
greet("Omar")
```

When you call `greet("Mia")`, Python first puts `"Mia"` into the parameter `name`, and then runs the body. In the next call, `name` holds `"Omar"`. The same code works with different values.

Two words that people often mix up:

- A **parameter** is the name in the definition: `name` in `def greet(name):`. It is like an empty box with a label.
- An **argument** is the actual value in the call: `"Mia"` in `greet("Mia")`. It is what goes into the box.

A function can have several parameters, separated by commas. The arguments are matched to the parameters **in order**: the first argument goes into the first parameter, and so on.

```python run
def introduce(name, city):
    """Print who someone is and where they live."""
    print(f"This is {name} from {city}.")

introduce("Lily", "Toronto")
introduce("Toronto", "Lily")
```

The second call swaps the arguments, so the result is nonsense. The order matters!

## return: the output

A function sends a value back with the keyword **`return`**:

```python run
def double(n):
    """Return twice n."""
    return n * 2

result = double(21)
print(result)
print(double(5) + double(10))
```

When Python runs `double(21)`:

1. It puts 21 into the parameter `n`.
2. It works out `n * 2`, which is 42.
3. `return` sends 42 back, and the function ends.
4. The call `double(21)` is **replaced** by 42, as if you had written `result = 42`.

Because a call with a return value becomes a value, you can use it anywhere you could use a number: in a calculation, in a variable, in a `print`, in an `if`, even as the argument of another call.

```python run
def double(n):
    """Return twice n."""
    return n * 2

print(double(double(3)))
```

The inner call goes first: `double(3)` is 6. Then `double(6)` is 12.

## Functions in maths

In maths, you may have seen functions written like **f(x) = 2x + 1**. It means: "the function f takes a number x, and gives back 2 times x, plus 1". So f(3) = 2 × 3 + 1 = 7, and f(10) = 21.

That is exactly a Python function with a parameter and a return value:

```python run
def f(x):
    """Return 2x + 1."""
    return 2 * x + 1

for x in range(5):
    print(f"f({x}) = {f(x)}")
```

The loop makes a **table of values**, like the ones you draw in maths before plotting a graph. A function is a **machine**: a number goes in, a number comes out, and the same input always gives the same output.

```text
   3  --->  [ f: times 2, plus 1 ]  --->  7
```

Real formulas become functions in the same way:

```python run
def rectangle_area(width, height):
    """Return the area of a rectangle."""
    return width * height

def celsius_to_fahrenheit(c):
    """Return the temperature c in degrees Fahrenheit."""
    return c * 9 / 5 + 32

print(rectangle_area(4, 3))
print(celsius_to_fahrenheit(100))
```

## Printing is not returning

This is the most important idea in this lesson, and the one that confuses almost everyone at first. Look at these two functions:

```python run
def add_and_print(a, b):
    print(a + b)

def add_and_return(a, b):
    return a + b

x = add_and_print(2, 3)
y = add_and_return(2, 3)
print(x)
print(y)
```

Both functions show 5 on the screen... or do they? `add_and_print` **prints** 5, but gives nothing back. `add_and_return` prints nothing, but **gives back** 5.

Then `print(x)` shows `None`! A function without a `return` gives back the special value `None`, which you met in Module 3: "no value". So `x` holds `None`, and you cannot calculate with it:

```python run error
def add_and_print(a, b):
    print(a + b)

total = add_and_print(2, 3) + 10
```

`TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'`. Python tried to add 10 to `None`.

Think of the difference like this:

- **Printing** is like a calculator showing the answer on its screen. You can read it, but the answer stays in the calculator.
- **Returning** is like the calculator handing you a piece of paper with the answer on it. Now **you** have it, and you can do whatever you want with it: add more to it, store it, print it, or compare it.

So the rule is: **a function that calculates something should return it**, and let the code that called it decide what to do with it. Only functions whose job is to show something (like `name_tag` or a receipt) should print.

## return ends the function

When Python reaches `return`, the function stops at once, even if there are more lines below. That lets you return different values on different paths:

```python run
def sign(n):
    """Return "positive", "negative" or "zero"."""
    if n > 0:
        return "positive"
    if n < 0:
        return "negative"
    return "zero"

print(sign(5))
print(sign(-2))
print(sign(0))
```

For 5, the first `return` runs and the function ends: the other lines are never reached. Notice that there is no `elif` or `else`: after a `return`, there is no need, because the function has already finished.

## Functions that answer yes or no

A function that returns `True` or `False` answers a question. Its name often starts with `is_` or `has_`, so that a call reads like a question:

```python run
def is_even(n):
    """Return True if n is even."""
    return n % 2 == 0

print(is_even(4))
print(is_even(7))

for n in range(1, 7):
    if is_even(n):
        print(f"{n} is even")
```

`n % 2 == 0` is already `True` or `False`, so the function can return it directly. You do not need `if n % 2 == 0: return True else: return False`.

## Returning several values

A function can return several values at once, separated by commas. Python packs them into a **tuple**, and the caller can unpack it, as you learned in Module 5:

```python run
def min_max(numbers):
    """Return the smallest and the biggest number."""
    return min(numbers), max(numbers)

low, high = min_max([18, 21, 24, 15, 22])
print(f"Coldest {low}, warmest {high}")
```

## Common mistakes

**Printing instead of returning.** If the result is needed later, the function must `return` it. A function without `return` gives back `None`.

**The wrong number of arguments.** `double()` or `double(1, 2)` gives a `TypeError`, such as `double() missing 1 required positional argument: 'n'`. Give exactly one argument per parameter.

**Code after return.** Lines after a `return` in the same block never run.

**Forgetting to use the return value.** `double(21)` on a line of its own works out 42 and throws it away. Store it or use it: `result = double(21)`.

**Returning inside a loop too early.** A `return` inside a loop ends the whole function in the first round. If you need to look at every item, return **after** the loop.

## Your turn

```exercise
title: Temperature converter
prompt: |
  Write a function `celsius_to_fahrenheit(c)` that **returns** (not prints) the temperature in degrees Fahrenheit: c × 9 ÷ 5 + 32. Give it a docstring.

  Then print `20 °C is 68.0 °F` by calling your function.
starter: |
  def celsius_to_fahrenheit(c):
      pass
solution: |
  def celsius_to_fahrenheit(c):
      """Return the temperature c in degrees Fahrenheit."""
      return c * 9 / 5 + 32

  print(f"20 °C is {celsius_to_fahrenheit(20)} °F")
tests: |
  import io, contextlib
  check(defined("celsius_to_fahrenheit"), "Define celsius_to_fahrenheit.")
  for c, f in [(0, 32), (100, 212), (20, 68), (-40, -40), (37, 98.6)]:
      got = celsius_to_fahrenheit(c)
      check(got is not None, "celsius_to_fahrenheit should return the result, not print it. It returned None.")
      check(abs(got - f) < 1e-9, "celsius_to_fahrenheit({}) should return {}, but it returned {}.".format(c, f, got))
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      celsius_to_fahrenheit(5)
  check(buf.getvalue() == "", "The function should return the result without printing anything.")
  check(output.strip() == "20 °C is 68.0 °F", "The program should print: 20 °C is 68.0 °F")
hints:
  - "The body is one line: return c * 9 / 5 + 32"
  - "Call the function inside the f-string: {celsius_to_fahrenheit(20)}"
```

```exercise
title: Area and perimeter
prompt: |
  Write a function `rectangle(width, height)` that returns **two** values: the area (width × height) and the perimeter (the distance all the way round: 2 × width + 2 × height).

  Then unpack the result for a 5 by 3 rectangle and print `Area 15, perimeter 16`.
starter: |
  def rectangle(width, height):
      pass
solution: |
  def rectangle(width, height):
      """Return the area and the perimeter of a rectangle."""
      area = width * height
      perimeter = 2 * width + 2 * height
      return area, perimeter

  area, perimeter = rectangle(5, 3)
  print(f"Area {area}, perimeter {perimeter}")
tests: |
  check(defined("rectangle"), "Define rectangle.")
  for w, h in [(5, 3), (1, 1), (10, 2), (7, 7)]:
      check(rectangle(w, h) == (w * h, 2 * w + 2 * h), "rectangle({}, {}) should return ({}, {}), but it returned {}.".format(w, h, w * h, 2 * w + 2 * h, rectangle(w, h)))
  check(output.strip() == "Area 15, perimeter 16", "The program should print: Area 15, perimeter 16")
hints:
  - "Work out both values, then return area, perimeter"
  - "Unpack the call: area, perimeter = rectangle(5, 3)"
```

```exercise
title: Validate a username
prompt: |
  Write a function `is_valid_username(name)` that returns `True` if the name follows **all** these rules, and `False` otherwise:

  - it is 3 to 12 characters long;
  - it contains only letters, digits and underscores (`_`);
  - it does not start with a digit.

  Tip: return `False` as soon as one rule is broken, and `True` at the very end.
starter: |
  def is_valid_username(name):
      pass
solution: |
  def is_valid_username(name):
      """Return True if name is a valid username."""
      if not 3 <= len(name) <= 12:
          return False
      if name[0].isdigit():
          return False
      for ch in name:
          if not (ch.isalnum() or ch == "_"):
              return False
      return True
tests: |
  check(defined("is_valid_username"), "Define is_valid_username.")
  cases = [("leo_42", True), ("Ana", True), ("ab", False), ("a" * 12, True), ("a" * 13, False), ("7up", False), ("hello world", False), ("mia!", False), ("_hidden", True), ("Max99", True)]
  for name, want in cases:
      got = is_valid_username(name)
      check(got is want, "is_valid_username({!r}) should return {}, but it returned {}.".format(name, want, got))
hints:
  - "Length: if not 3 <= len(name) <= 12: return False"
  - "First character: name[0].isdigit()"
  - "Loop over the characters: ch.isalnum() is True for letters and digits. Allow \"_\" too."
  - "If no rule was broken, return True after the loop."
```

```exercise
title: Print or return?
prompt: |
  This program should print `Total with delivery: €19.40`, but it crashes. The function `basket_total` prints the total instead of returning it. Fix the function so that it **returns** the total and prints nothing. Leave the last two lines as they are.
starter: |
  def basket_total(prices):
      """Work out the total of a list of prices."""
      print(sum(prices))

  total = basket_total([3.50, 7.20, 3.80])
  print(f"Total with delivery: €{total + 4.90:.2f}")
solution: |
  def basket_total(prices):
      """Return the total of a list of prices."""
      return sum(prices)

  total = basket_total([3.50, 7.20, 3.80])
  print(f"Total with delivery: €{total + 4.90:.2f}")
tests: |
  check(abs(basket_total([1, 2, 3]) - 6) < 1e-9, "basket_total([1, 2, 3]) should return 6.")
  check(output_lines == ["Total with delivery: €19.40"], "The program should print only: Total with delivery: €19.40")
hints:
  - "The error says Python tried to add a number to None. Which function gave back None?"
  - "Replace print(sum(prices)) with return sum(prices)."
```

```quiz
- q: "In `def greet(name):` and `greet(\"Mia\")`, which is the parameter and which is the argument?"
  options:
    - "name is the parameter, \"Mia\" is the argument"
    - "\"Mia\" is the parameter, name is the argument"
    - "Both are parameters"
  answer: 0
  explain: "The parameter is the name in the definition; the argument is the value given in the call."
- q: "What does this print? `def add(a, b): print(a + b)`, then `result = add(2, 3)`, then `print(result)`"
  options:
    - "`5`, then `5`"
    - "`5`, then `None`"
    - "`None`"
    - "Only `5`"
  answer: 1
  explain: "add prints 5 but has no return, so it gives back None, which is then printed."
- q: "`def f(x): return 3 * x - 1`. What is `f(4)`?"
  options:
    - "11"
    - "12"
    - "9"
  answer: 0
  explain: "3 × 4 − 1 = 11."
- q: "What happens to the lines after a `return` in the same block?"
  options:
    - "They run after the value is returned"
    - "They never run"
    - "They cause an error"
  answer: 1
  explain: "return ends the function immediately."
- q: "What does `print(double(double(3)))` show, if `double` returns twice its argument?"
  options:
    - "6"
    - "12"
    - "9"
  answer: 1
  explain: "The inner call gives 6, then the outer call doubles that to 12."
- q: "A function has no `return` line. What does a call to it give back?"
  options:
    - "0"
    - "An empty string"
    - "`None`"
  answer: 2
  explain: "Without return, a function gives back None."
```

## Key ideas

- **Parameters** are the names in the `def` brackets; **arguments** are the values given in the call. They are matched in order.
- **`return`** sends a value back and ends the function. The call is replaced by that value.
- A function without `return` gives back `None`.
- **Printing is not returning**: a function that calculates something should return it, and let the caller decide what to do with it.
- Python functions work like maths functions: f(x) = 2x + 1 becomes `def f(x): return 2 * x + 1`.
- Functions that answer yes or no return `True` or `False`; `return a, b` returns several values as a tuple.

## New words

- **Parameter**: a name in a function's definition that receives a value when the function is called.
- **Argument**: a value given to a function in a call.
- **Return value**: the value a function sends back with `return`.
- **return**: the keyword that ends a function and sends a value back.
- **Table of values**: a table showing what a function gives for several inputs.
