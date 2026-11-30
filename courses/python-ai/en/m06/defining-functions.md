---
title: Defining functions
status: published
description: Give a piece of code a name with def, call it as many times as you like, follow how Python jumps into a function and back, and build bigger jobs from smaller functions.
objectives:
  - "Explain why programs are split into functions"
  - "Define a function with def, and call it with brackets"
  - "Follow how Python jumps into a function and back again"
  - "Describe a function with a docstring"
  - "Build a bigger job from functions that call other functions"
---
Think of a recipe card for pancakes. Someone wrote the steps once: mix the flour, eggs and milk; heat the pan; pour in some batter; flip it. Now, whenever anyone wants pancakes, they do not need to work the steps out again. They just say "let's make pancakes", and follow the card.

Or think of a song. The chorus is written out once, and the rest of the song just says "chorus" wherever it should be sung again.

Programs do the same. A **function** is a piece of code with a **name**. You write it once, and then you can **call** it by its name as many times as you like, wherever you need it.

You have been using functions since your very first lesson: `print()`, `len()`, `input()`, `round()`, `sorted()` are all functions. Someone else wrote them, gave them a name, and now everyone can use them. In this module, you will write your own.

## Why functions?

As programs grow, they quickly become long and hard to follow. The stock manager in the last checkpoint was already one long block of code. Functions help in four ways:

1. **No repeating yourself.** Write a piece of code once, use it many times. No copy and paste.
2. **Fix once.** If there is a mistake in the function, you fix it in one place, and every part of the program that uses it is fixed too.
3. **Names explain.** A line like `print_receipt()` tells the reader what happens, without them having to read every line of how.
4. **Small pieces.** A big problem is easier to solve as several small ones, each in its own function, each easy to test.

## Your first function

You **define** a function with the keyword **`def`**, then its name, round brackets, and a colon. The lines that belong to the function, its **body**, are indented:

```python run
def say_hello():
    print("Hello!")
    print("Welcome to Python.")

say_hello()
say_hello()
```

There are two very different things happening here:

- Lines 1 to 3 **define** the function. That only teaches Python a new name, `say_hello`, and remembers the code. It does not run the code. If you deleted the last two lines, nothing at all would be printed.
- `say_hello()` **calls** the function: "run the code with that name now". The round brackets are what make it a call.

We called it twice, so the two lines are printed twice.

## Following a call

When Python reaches a call, it **jumps** into the function, runs the body from top to bottom, and then **comes back** to where it was, and carries on. Let us number the lines and follow Python:

```python run
def chorus():
    print("La la la!")
    print("Sing along!")

print("Verse one")
chorus()
print("Verse two")
chorus()
print("The end")
```

1. Lines 1 to 3: Python learns the function `chorus`. Nothing is printed.
2. `print("Verse one")`.
3. `chorus()`: Python jumps into the function and prints its two lines. At the end of the body, it jumps **back** to just after the call.
4. `print("Verse two")`.
5. `chorus()` again: jump in, two lines, jump back.
6. `print("The end")`.

The program reads from top to bottom, but each call is a little trip into the function and back, like reading a recipe book that says "now make the sauce (see page 12)" and then returning to where you were.

## Define first, then call

Python reads a program from top to bottom. A function must be **defined before** the line that calls it runs:

```python run error
greet()

def greet():
    print("Hi!")
```

`NameError: name 'greet' is not defined`. When Python reached the call on line 1, it had not yet seen the definition. That is why programs usually put all their functions at the top, and the code that uses them at the bottom.

## Names for functions

Function names follow the same rules as variable names: letters, digits and underscores, not starting with a digit, words joined with underscores. Because a function **does** something, its name is usually a **verb** or starts with one: `print_menu`, `draw_line`, `say_hello`, `ask_for_age`. A good name tells you what the function does without having to read it.

## Describing a function: the docstring

Right under the `def` line, you can write a string in triple quotes that explains what the function does. It is called a **docstring** (documentation string):

```python run
def draw_line():
    """Print a line of 20 equals signs."""
    print("=" * 20)

draw_line()
print(draw_line.__doc__)
```

The docstring does not change what the function does. It is there for people: anyone reading your code can see what the function is for. Python also keeps it, as you can see with `draw_line.__doc__` (and the `help()` function shows it too). Every function you write from now on should have one.

## Functions inside loops, and loops inside functions

A function body can contain anything: loops, `if` statements, variables. And a call can be placed anywhere, including inside a loop:

```python run
def draw_row():
    """Print one row of five stars."""
    for _ in range(5):
        print("*", end=" ")
    print()

for _ in range(3):
    draw_row()
```

The loop calls `draw_row` three times, and each call runs its own loop of five stars.

## Functions that call functions

A function can call other functions. That is how big jobs are built from small ones. Here is a birthday song, built from a chorus:

```python run
def chorus():
    """Print the repeated line of the song."""
    print("Happy birthday to you!")

def song():
    """Print the whole birthday song."""
    chorus()
    chorus()
    print("Happy birthday, dear friend!")
    chorus()

song()
```

Calling `song()` makes Python jump into `song`, which jumps into `chorus`, back to `song`, into `chorus` again, and so on. When `song` finishes, Python jumps back to the main program. The trips can go many levels deep, and Python always remembers the way back.

Notice how readable `song` is: it reads almost like the song itself. This is one of the biggest benefits of functions. A long program made of well-named functions reads like a list of steps:

```text
show_menu()
take_order()
print_receipt()
```

## A placeholder: pass

Sometimes you want to name a function now and write its body later. A function must have at least one line in its body, so Python has a keyword that does nothing: **`pass`** (you met it in Module 4):

```python run
def print_receipt():
    pass   # to do: write this later

print_receipt()
print("The program still runs.")
```

## Common mistakes

**Forgetting the brackets when calling.** `say_hello` on its own line does nothing: it only names the function. To run it, write `say_hello()`. And `print(say_hello)` shows something like `<function say_hello at 0x...>`, which is Python describing the function itself.

**Calling before defining.** Python must have read the `def` before the call runs: `NameError`.

**Forgetting the colon or the indentation.** The `def` line ends with a colon, and the body is indented, just like `if` and `for`.

**Expecting the definition to run the code.** Defining a function only stores it. Nothing happens until you call it.

## Your turn

```exercise
title: Your first function
prompt: |
  Define a function `countdown` that prints the numbers 3, 2, 1 on separate lines, then `Go!`. Then call it **twice**.
starter: |
  # define countdown here, then call it twice
solution: |
  def countdown():
      """Print 3, 2, 1 and Go!"""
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
  - "Start with def countdown(): and indent the body."
  - "After the definition, without indentation, write countdown() twice."
```

````exercise
title: Name tag
prompt: |
  Define a function `name_tag(name)` with a docstring. It prints a tag like this for `name_tag("Ana")`:

  ```text
  +-------+
  |  Ana  |
  +-------+
  ```

  The name has two spaces on each side, and the border fits the name's length. Call it for `"Ana"` and then for `"Priya"`.

  (The `name` in brackets is a **parameter**: it lets the function work with a different name each time. You will learn all about parameters in the next lesson; here, just use `name` like a variable.)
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

  name_tag("Ana")
  name_tag("Priya")
tests: |
  check(defined("name_tag") and callable(name_tag), "Define a function called name_tag.")
  check(name_tag.__doc__ is not None and name_tag.__doc__.strip() != "", "Give name_tag a docstring.")
  check(output_lines == ["+-------+", "|  Ana  |", "+-------+", "+---------+", "|  Priya  |", "+---------+"], "The output should be the Ana tag followed by the Priya tag.")
hints:
  - "The border is \"+\" + \"-\" * (len(name) + 4) + \"+\"."
  - "pass is a placeholder that does nothing: replace it with the body."
````

```exercise
title: Birthday song
prompt: |
  Define two functions:

  - `chorus()` prints `Happy birthday to you!`;
  - `song()` prints the whole song by **calling `chorus()`**: the chorus twice, then `Happy birthday, dear friend!`, then the chorus once more.

  Then call `song()` once. Give both functions a docstring.
starter: |
  # define chorus and song here, then call song()
solution: |
  def chorus():
      """Print the repeated line of the song."""
      print("Happy birthday to you!")

  def song():
      """Print the whole birthday song."""
      chorus()
      chorus()
      print("Happy birthday, dear friend!")
      chorus()

  song()
tests: |
  check(defined("chorus") and defined("song"), "Define two functions, chorus and song.")
  c = "Happy birthday to you!"
  check(output_lines == [c, c, "Happy birthday, dear friend!", c], "The song should be: the chorus twice, Happy birthday, dear friend!, then the chorus.")
  check(source.count("Happy birthday to you!") == 1, "Write the chorus text only once, inside chorus(), and call chorus() from song().")
  check(song.__doc__ and chorus.__doc__, "Give both functions a docstring.")
hints:
  - "song's body calls chorus() three times, with the special line between the second and third call."
  - "After both definitions, call song() once."
```

```exercise
title: Fix the calls
prompt: |
  This program should print `Welcome to the club!` **twice**. It has two mistakes. Run it, read the error, and fix both, keeping the function.
starter: |
  greet()

  def greet():
      """Print a welcome message."""
      print("Welcome to the club!")

  greet
solution: |
  def greet():
      """Print a welcome message."""
      print("Welcome to the club!")

  greet()
  greet()
tests: |
  check(defined("greet"), "Keep the function greet.")
  check(output_lines == ["Welcome to the club!", "Welcome to the club!"], "The program should print Welcome to the club! twice.")
hints:
  - "The first call comes before the def: Python has not seen the function yet. Move the call below the definition."
  - "A function name on its own does not call it. Add the brackets: greet()."
```

```quiz
- q: "What does defining a function with `def` do?"
  options:
    - "It runs the function's code straight away"
    - "It stores the code under a name, to be run when the function is called"
    - "It prints the function's name"
  answer: 1
  explain: "def only teaches Python the function. The code runs each time the function is called."
- q: "How do you call a function named `show_menu`?"
  options:
    - "`show_menu`"
    - "`show_menu()`"
    - "`def show_menu()`"
  answer: 1
  explain: "The round brackets make it a call. The name alone does not run the code."
- q: "What happens when a program calls a function before its `def` line?"
  options:
    - "It works, because Python reads the whole file first"
    - "A NameError, because Python has not seen the definition yet"
    - "The call is skipped"
  answer: 1
  explain: "Python runs from top to bottom. The definition must have run before the call."
- q: "What is a docstring?"
  options:
    - "A string in triple quotes under the def line that explains what the function does"
    - "Any string printed by a function"
    - "An error message"
  answer: 0
  explain: "It documents the function for people. help() and __doc__ show it."
- q: "`song()` calls `chorus()` three times, and the main program calls `song()` twice. How many times does `chorus` run?"
  options:
    - "3"
    - "5"
    - "6"
  answer: 2
  explain: "Each call to song makes three calls to chorus: 2 × 3 = 6."
```

## Key ideas

- A **function** is a named piece of code. `def name():` defines it, and `name()` calls it.
- Defining stores the code; calling runs it. A function must be defined before it is called.
- A call jumps into the function, runs the body, and jumps back to where it was.
- Functions avoid repetition, let you fix things in one place, and make programs read like a list of steps.
- Give every function a verb-like name and a **docstring**.
- Functions can call other functions, so big jobs are built from small ones.

## New words

- **Function**: a named piece of code that runs when it is called.
- **Define**: to create a function with `def`, giving it a name and a body.
- **Call**: to run a function, by writing its name followed by round brackets.
- **Body**: the indented lines of a function.
- **Docstring**: a string in triple quotes right under the `def` line, explaining what the function does.
