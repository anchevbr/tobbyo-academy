---
title: Defining functions
status: published
description: Package a block of code under a name with def, call it as often as you like, document it with a docstring, and see why functions keep programs manageable.
objectives:
  - "Define and call your own functions"
  - "Explain why functions make programs easier to write and change"
  - "Document a function with a docstring"
---
You have been using functions since your first lesson: `print`, `len`, `input`, `round`, `sorted`. Now you will write your own. A **function** is a named block of code that you can run, or **call**, whenever you need it.

## def

```python run
def greet():
    print("Welcome to Café Kiln!")
    print("Today's special: lemon cake.")

greet()
print("...")
greet()
```

`def` starts the **definition**: the name, a pair of brackets, a colon, and an indented block called the **body**. Defining a function does not run it. The body runs only when the function is **called** with its name and brackets, `greet()`.

Calling it before it is defined fails, because Python reads the file from top to bottom:

```python run error
say_hi()

def say_hi():
    print("hi")
```

## Why bother?

Three reasons, and you will feel each one as your programs grow:

1. **No repetition.** Write the logic once, use it many times. If it needs fixing, you fix it in one place.
2. **Names explain.** A line like `print_receipt()` says what happens without the reader needing to study twenty lines.
3. **Divide and conquer.** A big problem becomes several small ones, each solved and tested on its own.

## Giving a function information

Most functions need some input. Names in the brackets of the definition are **parameters**; the values you give when calling are **arguments**:

```python run
def banner(text):
    line = "=" * (len(text) + 4)
    print(line)
    print(f"| {text} |")
    print(line)

banner("Module 6")
banner("Functions")
```

The next lesson covers parameters and results properly.

## Docstrings

The first line of a function body can be a string describing what the function does. It is called a **docstring**, and tools (and colleagues) read it. Python keeps it in the function's `__doc__` attribute, and `help(banner)` displays it in an interactive session:

```python run
def banner(text):
    """Print text inside a box made of = and | characters."""
    line = "=" * (len(text) + 4)
    print(line)
    print(f"| {text} |")
    print(line)

print(banner.__doc__)
```

## Functions calling functions

A function can call other functions, including ones you wrote:

```python run
def line():
    print("-" * 24)

def menu():
    line()
    print("Espresso         €2.20")
    print("Croissant        €1.80")
    line()

menu()
```

```exercise
title: Your first function
prompt: |
  Define a function `countdown` that prints the numbers 3, 2, 1 on separate lines, then `Go!`. Then call it **twice**.
starter: |
  # define countdown here, then call it twice
solution: |
  def countdown():
      for n in range(3, 0, -1):
          print(n)
      print("Go!")

  countdown()
  countdown()
tests: |
  check(defined("countdown") and callable(countdown), "Define a function called countdown.")
  check(output_lines == ["3", "2", "1", "Go!"] * 2, "Calling countdown twice should print 3, 2, 1, Go! two times.")
  check(source.count("countdown()") >= 2, "Call the function twice: countdown()")
hints:
  - "Start with `def countdown():` and indent the body."
  - "After the definition, without indentation, write `countdown()` twice."
```

````exercise
title: Name tag
prompt: |
  Define a function `name_tag(name)` with a docstring. It prints a tag like this for `name_tag("Ada")`:

  ```text
  +-------+
  |  Ada  |
  +-------+
  ```

  The name has two spaces on each side, and the border fits the name's length. Call it for `"Ada"` and then for `"Grace"`.
starter: |
  def name_tag(name):
      pass  # replace with your code
solution: |
  def name_tag(name):
      """Print the name inside a border that fits its length."""
      border = "+" + "-" * (len(name) + 4) + "+"
      print(border)
      print(f"|  {name}  |")
      print(border)

  name_tag("Ada")
  name_tag("Grace")
tests: |
  check(defined("name_tag") and callable(name_tag), "Define a function called name_tag.")
  check(name_tag.__doc__ is not None and name_tag.__doc__.strip() != "", "Give name_tag a docstring.")
  check(output_lines == ["+-------+", "|  Ada  |", "+-------+", "+---------+", "|  Grace  |", "+---------+"], "The output should be the Ada tag followed by the Grace tag.")
hints:
  - "The border is `\"+\" + \"-\" * (len(name) + 4) + \"+\"`."
  - "`pass` is a placeholder that does nothing: replace it with the body."
````

```quiz
- q: "What happens when Python reaches a `def` statement?"
  options:
    - "It runs the function body"
    - "It defines the function, without running the body"
    - "It asks for the arguments"
  answer: 1
  explain: "The body runs only when the function is called."
- q: "In `def area(width, height):`, what are `width` and `height`?"
  options:
    - "Arguments"
    - "Parameters"
    - "Return values"
  answer: 1
  explain: "Names in the definition are parameters; the values passed in a call are arguments."
- q: "What is a docstring?"
  options:
    - "A comment starting with #"
    - "A string at the start of a function body that describes it"
    - "The name of the function"
  answer: 1
  explain: "Docstrings are real strings that help() and other tools can read."
```

## Key ideas

- `def name(parameters):` defines a function; `name(arguments)` calls it.
- A function must be defined before it is called.
- Functions remove repetition, explain intent and break problems into parts.
- Start the body with a docstring that says what the function does.
