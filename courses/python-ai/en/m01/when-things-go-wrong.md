---
title: When things go wrong
status: published
description: Read Python's error messages calmly, find the line and the kind of mistake, fix it step by step, and use comments to explain and switch off code.
objectives:
  - "Understand that errors are normal and helpful, not a sign of failure"
  - "Read a traceback from the bottom: the kind of error, the message and the line"
  - "Recognise SyntaxError, NameError and TypeError and fix them"
  - "Follow a simple routine to fix any error"
  - "Write comments, and use them to switch a line off"
---
Every programmer makes mistakes. Not just beginners: people who have programmed for twenty years see error messages many times every day. The difference is that experienced programmers are not scared of them. They read them, fix the problem, and move on, usually in less than a minute.

In this lesson you will learn to do the same. By the end, an error message will feel less like a red cross on your homework and more like a helpful note in the margin that says: "Look here, something is not right."

## What an error is

An **error** is Python's way of saying: "I tried to follow your instructions, but at this point I could not." When that happens, Python stops the program and shows a message that explains what went wrong and where.

Imagine giving a friend directions to your house: "Go to the bakery, turn left, then take the third street on the right." If there is no bakery, your friend stops and calls you: "I can't find the bakery!" That call is an error message. It tells you two useful things: **what** the problem is (no bakery) and **where** they got stuck (at the very first step).

Python's error messages tell you the same two things.

## Anatomy of an error message

Run this program. It has a spelling mistake on purpose: `pritn` instead of `print`.

```python run error
print("Line one works.")
print("Line two works too.")
pritn("Line three has a typo.")
print("Line four never runs.")
```

Look carefully at what you got. First, the two lines that worked:

```text
Line one works.
Line two works too.
```

Then the error message. An error message like this is called a **traceback**, because it traces back to the place where the problem happened. It looks like this:

```text
Traceback (most recent call last):
  line 3
    pritn("Line three has a typo.")
NameError: name 'pritn' is not defined
```

Read it **from the bottom up**, because the most useful part is at the end:

1. **The last line** names the **kind** of error, `NameError`, and gives a **message**: `name 'pritn' is not defined`. In plain words: "I do not know anything called pritn."
2. **The line above it** shows the line of code where the problem happened.
3. **Above that**, `line 3` tells you the **line number**. Line 1 is the first line of your program, line 2 the second, and so on.

On this page, the line with the error is also marked in the code box, and under the traceback you get a short **hint** in plain English.

Notice something else: lines 1 and 2 ran and showed their text. Then Python reached line 3, could not do it, and **stopped**. Line 4 never ran. Python does not skip the broken line and carry on. It stops at the first problem.

## The three errors you will meet most

There are many kinds of errors, but at the start you will meet three of them again and again. Each one has its own meaning.

### SyntaxError: "I cannot read this"

**Syntax** means the grammar of a language: which words and symbols go where. In English, "the cat sat on the mat" follows the grammar. "Cat the mat on sat the" uses the same words but breaks the grammar. You cannot really read it.

A **SyntaxError** means Python could not even read your code, because something is missing or in the wrong place: a quotation mark, a bracket, a comma.

```python run error
print("Hello)
```

The string starts with `"` but never ends, so Python reads to the end of the line looking for the closing quote and gives up. The last line of the error says `SyntaxError: unterminated string literal`, and a little `^` points at the place where the string started. That sounds complicated, but it only means: "A string started here and never ended." (A **literal** is a value written directly in the code, like `"Hello"` or `42`.)

Here is another one, a missing closing bracket. Python says `'(' was never closed`: a bracket was opened and never closed again.

```python run error
print("Good morning"
print("Good night")
```

There is something special about syntax errors: Python checks the grammar of the **whole program before it runs any of it**. So if there is a syntax error anywhere, even on the last line, **nothing** runs, not even the lines that are correct.

```python run error
print("This line is fine.")
print("This line is fine too.")
print("This one is broken)
```

Run it: you see the error, but no output at all. Fix the last line and all three lines appear.

### NameError: "I do not know this name"

A **NameError** means Python met a word it does not know. This usually happens for one of two reasons.

A **typo** in a name:

```python run error
prnt("Hello")
```

Or **forgotten quotation marks**, so Python thinks your text is a name:

```python run error
print(Hello)
```

In both cases, check the spelling, check the capital letters (`Print` is not `print`), and check that text has quotes around it.

### TypeError: "This action does not work with these values"

A **TypeError** means you asked Python to do something with a kind of value that does not allow it. For example, `+` can add two numbers, or join two strings, but it cannot join a string and a number:

```python run error
print("Total: " + 5)
```

The message says `can only concatenate str (not "int") to str`. Translated: "I can only join a string (`str`) to another string, and you gave me a whole number (`int`)." You will learn the words `str` and `int` properly in the next module. For now, the fix is to make both sides strings, `"5"`, or to use a comma in `print` instead.

## A routine for fixing any error

When you see an error, do not panic and do not change things at random. Follow these four steps:

1. **Read the last line.** What kind of error is it? What does the message say?
2. **Find the line.** Look at the line number, and look at that line in your code.
3. **Look closely.** Check that line, character by character: spelling, capital letters, quotation marks, brackets, commas. For a SyntaxError, the mistake is often just **before** the place Python points to, or at the end of the line above.
4. **Change one thing and run again.** If there is a new error, start again from step 1. A new error is good news: it means the first problem is fixed and Python got further.

Let us practise the routine on a program with **three** mistakes. Run it, fix the first error, run it again, and repeat until it works:

```python run error
print("Breakfast menu")
print("Pancakes"
pritn("Fruit salad")
print("Toast + " 2)
```

Here is how it goes:

- First run: `SyntaxError` on line 2: `'(' was never closed`. Add `)` at the end of line 2 and run again.
- Second run: still a `SyntaxError`, now on line 4: `invalid syntax. Perhaps you forgot a comma?` The string `"Toast + "` and the number `2` sit side by side with nothing between them. Python even guesses the fix: put a comma between them. Remember: Python checks the grammar of the whole program first, so all syntax errors are found before anything runs.
- Third run: `NameError` on line 3: `pritn` should be `print`. Fix it and run again.
- Fourth run: it works.

One problem at a time, starting from the first one Python reports. That is all there is to it.

## Comments: notes for humans

Sometimes you want to write a note in your program, for yourself or for another person who reads it later. For that, Python has **comments**.

A comment starts with the `#` symbol (called hash). Python **ignores** everything from `#` to the end of the line. It does not run it and does not show it:

```python run
# This program prints a short shopping list.
print("Milk")      # for breakfast
print("Bread")
# print("Chocolate")
print("Apples")
```

There are three comments here:

- The first line is a whole-line comment that explains what the program does.
- After `print("Milk")` there is a comment at the end of a line. The code before `#` runs; the note after it is ignored.
- The line `# print("Chocolate")` is a line of code that has been **commented out**. Because it starts with `#`, Python ignores it, so "Chocolate" is not printed.

Commenting out is a handy trick when you are looking for a problem: you can switch a line off without deleting it, run the program, and switch the line on again later by removing the `#`.

Good comments explain **why** something is done, or what a part of the program is for. You do not need a comment for every line. `print("Milk")  # prints Milk` does not help anyone; the code already says that.

## Your turn

````exercise
title: Fix the launch checklist
prompt: |
  This program should print three lines, but it has **two** mistakes. Run it, read the errors, and fix them so it prints:

  ```text
  Fuel: OK
  Engines: OK
  Ready for launch
  ```
starter: |
  print("Fuel: OK")
  print("Engines: OK)
  Print("Ready for launch")
solution: |
  print("Fuel: OK")
  print("Engines: OK")
  print("Ready for launch")
tests: |
  check(output_lines == ["Fuel: OK", "Engines: OK", "Ready for launch"], "The program should print the three lines exactly as shown.")
hints:
  - "Run it first and read the last line of the error. Which line number does it point to?"
  - "One string is missing its closing quotation mark."
  - "Python only knows print with a small p. Print with a capital P is a NameError."
````

```exercise
title: Switch off a line
prompt: |
  The program below prints a test message that should not be shown. **Comment out** that line (do not delete it), so the program prints only `All systems go`.
starter: |
  print("TEST MESSAGE, DO NOT SHOW")
  print("All systems go")
solution: |
  # print("TEST MESSAGE, DO NOT SHOW")
  print("All systems go")
tests: |
  check(output.strip() == "All systems go", "Only All systems go should be printed. Your program printed: " + output.strip())
  check("TEST MESSAGE" in source, "Keep the line in the program, and switch it off with # instead of deleting it.")
hints:
  - "Put # at the very start of the line you want to switch off."
  - "The first line should become: # print(\"TEST MESSAGE, DO NOT SHOW\")"
```

````exercise
title: Three bugs in the menu
prompt: |
  A mistake in a program is often called a **bug**. This menu has three bugs: a missing bracket, a misspelled `print`, and missing quotation marks. Fix all three so the program prints:

  ```text
  Lunch menu
  Soup
  Pasta
  Ice cream
  ```

  Fix them one at a time: run, read the error, fix, run again.
starter: |
  print("Lunch menu")
  print("Soup"
  prnt("Pasta")
  print(Ice cream)
solution: |
  print("Lunch menu")
  print("Soup")
  print("Pasta")
  print("Ice cream")
tests: |
  expected = ["Lunch menu", "Soup", "Pasta", "Ice cream"]
  check(len(output_lines) == 4, "The program should print four lines. It printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
hints:
  - "First error: a SyntaxError on line 2. Count the brackets on that line."
  - "Next: prnt is not a name Python knows. How do you spell print?"
  - "Last: Ice cream is text, so it needs quotation marks: print(\"Ice cream\")"
````

```exercise
title: Explain it with comments
prompt: |
  Add **two** comments to this program:

  1. On the very first line, a whole-line comment that says what the program does.
  2. At the end of the last line, a comment that explains it.

  The program must still print exactly the same output.
starter: |
  print("Today's weather")
  print("Rome: 24 degrees, sunny")
  print("Tokyo: 18 degrees, cloudy")
solution: |
  # Shows today's weather in two cities.
  print("Today's weather")
  print("Rome: 24 degrees, sunny")
  print("Tokyo: 18 degrees, cloudy")  # degrees are Celsius
tests: |
  lines = source.strip().splitlines()
  check(output_lines == ["Today's weather", "Rome: 24 degrees, sunny", "Tokyo: 18 degrees, cloudy"], "The output must stay the same as before.")
  check(lines[0].strip().startswith("#"), "The first line should be a comment that starts with #.")
  check("#" in lines[-1] and lines[-1].strip().startswith("print"), "Add a comment at the end of the last print line, after the code.")
hints:
  - "A comment starts with #. Python ignores everything after it."
  - "Add a new first line, for example: # Shows today's weather in two cities."
  - "At the end of the last line, after the closing bracket, add two spaces and something like: # degrees are Celsius"
```

```quiz
- q: "Where in a traceback do you find the kind of error and its message?"
  options:
    - "On the first line"
    - "On the last line"
    - "Python does not say what kind of error it was"
  answer: 1
  explain: "Read a traceback from the bottom up. The last line names the error, like NameError, and explains it."
- q: "A program has a SyntaxError on its last line. What happens to the lines before it?"
  options:
    - "They run normally, then the program stops at the last line"
    - "None of them run, because Python checks the grammar of the whole program first"
    - "Python skips the broken line and runs all the others"
  answer: 1
  explain: "Python reads the whole program before running it. If it cannot read part of it, it does not run any of it."
- q: "A program has a NameError on line 3. What happens to lines 1 and 2?"
  options:
    - "They run, then Python stops at line 3"
    - "None of them run"
    - "Python fixes line 3 by itself"
  answer: 0
  explain: "A NameError is found while the program runs. Lines 1 and 2 have already run when Python reaches line 3 and stops."
- q: "Which error do you get from `print(Hello)`?"
  options:
    - "SyntaxError"
    - "NameError"
    - "TypeError"
  answer: 1
  explain: "Without quotes, Hello looks like a name. Python looks for something called Hello, finds nothing, and reports a NameError."
- q: "Which error do you get from `print(\"Age: \" + 12)`?"
  options:
    - "SyntaxError"
    - "NameError"
    - "TypeError"
  answer: 2
  explain: "The line is written correctly, but + cannot join a string and a number. That is a TypeError: the action does not work with these kinds of values."
- q: "What does Python do with `# print(\"Hi\")`?"
  options:
    - "It shows Hi"
    - "It shows # print(\"Hi\")"
    - "Nothing: the line is a comment, so Python ignores it"
  answer: 2
  explain: "Everything after # is a comment. Python does not run it and does not show it."
```

## Key ideas

- Errors are normal. They are messages that help you find what to fix.
- Read a **traceback from the bottom up**: the last line gives the kind of error and a message; above it you find the line number and the line of code.
- **SyntaxError**: Python cannot read the code (a missing quote, bracket or comma). Nothing runs until it is fixed.
- **NameError**: a name Python does not know (a typo, or text without quotes).
- **TypeError**: an action that does not work with those kinds of values, like joining a string and a number with `+`.
- Fix errors one at a time: read the last line, find the line, look closely, change one thing, run again.
- `#` starts a **comment**: a note for humans that Python ignores. Commenting out a line switches it off.

## New words

- **Error**: a message from Python saying it could not continue, with what went wrong and where.
- **Traceback**: the full error message, which traces back to the line where the problem happened.
- **Syntax**: the grammar of a programming language, the rules for which words and symbols go where.
- **Literal**: a value written directly in the code, like `"Hello"` or `42`.
- **Bug**: a mistake in a program. Fixing bugs is called **debugging**.
- **Comment**: a note in the code that starts with `#`. Python ignores it.
- **Commenting out**: putting `#` in front of a line of code to switch it off without deleting it.
