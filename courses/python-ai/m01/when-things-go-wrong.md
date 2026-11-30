---
title: When things go wrong
status: published
description: Errors are normal. Learn to read Python's error messages, fix the most common beginner mistakes, and use comments.
objectives:
  - "Read an error message: its type, its line number and its description"
  - "Fix SyntaxError and NameError, the two most common beginner errors"
  - "Write comments, and use them to switch lines off"
---
Every programmer, on every working day, writes code that does not work the first time. Errors are not a sign that you are bad at this; they are how Python tells you what to fix. The skill is to read them calmly.

## Anatomy of an error

Run this cell. It has a mistake on purpose:

```python run error
print("Line one works")
print("Line two is missing its closing bracket"
print("Line three never runs")
```

The message tells you three things:

1. **Where:** the line number. Python points at the place it got confused, sometimes the line just after the real mistake.
2. **What kind:** `SyntaxError` means Python could not even read the code. Nothing ran, not even line one.
3. **Why:** a short description, here that a bracket was never closed.

Below the error, these lessons add a plain-language **hint**. Real Python does not do that, so learn to read the message itself too.

## NameError: a name Python does not know

```python run error
print("Starting")
Print("This line has a capital P")
```

This time line one *did* run, because the code could be read. The problem appeared only when Python reached line two and found a name, `Print`, that it does not know. Python is **case-sensitive**: `print` and `Print` are different names.

Forgetting quotation marks causes the same error, because Python reads the words as names:

```python run error
print(hello)
```

## Comments

A `#` starts a **comment**. Python ignores everything from `#` to the end of the line. Comments are notes for people reading the code, including you, next week.

```python run
# This program greets the crew.
print("Good morning, crew.")  # a comment can also follow code
# print("This line is switched off, so it does not run.")
```

Putting `#` in front of a line is called *commenting it out*. It is a handy way to switch code off while you look for a problem.

```exercise
title: Fix the launch checklist
prompt: |
  This program should print three lines, but it has **two** mistakes. Fix them so it prints:

  `Fuel: OK`
  `Engines: OK`
  `Ready for launch`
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
  - "Run it first and read the error message: which line does it point to?"
  - "One string is missing its closing quotation mark."
  - "Python is case-sensitive: `Print` is not the same as `print`."
```

```exercise
title: Switch off a line
prompt: |
  The program below prints a test message that should not appear. **Comment out** that line (do not delete it) so the program prints only `All systems go`.
starter: |
  print("TEST MESSAGE, DO NOT SHOW")
  print("All systems go")
solution: |
  # print("TEST MESSAGE, DO NOT SHOW")
  print("All systems go")
tests: |
  check(output.strip() == "All systems go", "Only 'All systems go' should be printed.")
  check("TEST MESSAGE" in source, "Keep the line in the program, and switch it off with # instead of deleting it.")
hints:
  - "Put `#` at the very start of the line you want to switch off."
```

```quiz
- q: "A program has a SyntaxError on line 5. What happens to lines 1 to 4?"
  options:
    - "They run, then the program stops at line 5"
    - "Nothing runs at all"
    - "Python skips line 5 and runs everything else"
  answer: 1
  explain: "A SyntaxError means Python cannot read the program, so it runs none of it. Other errors, such as NameError, happen while running, after the earlier lines have already run."
- q: "Why does `print(Hello)` cause a NameError?"
  options:
    - "Because Hello needs a capital letter"
    - "Because without quotation marks, Python treats Hello as a name it does not know"
    - "Because print cannot show the word Hello"
  answer: 1
  explain: "Text must be in quotation marks. Without them, Python looks for something called Hello and does not find it."
- q: "What does Python do with `# check the fuel`?"
  options:
    - "Prints it"
    - "Ignores it"
    - "Reports an error"
  answer: 1
  explain: "Everything after # on a line is a comment, written for people. Python ignores it."
```

## Key ideas

- Errors are normal. Read them: type, line, description.
- `SyntaxError`: Python cannot read the code, so nothing runs.
- `NameError`: Python reached a name it does not know, often a typo or missing quotes.
- `#` starts a comment. Commenting out lines helps you find problems.
