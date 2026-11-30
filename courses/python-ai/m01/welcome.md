---
title: Welcome to the course
status: published
description: How this free Python and AI course works, what you will build, and how to get the most out of the interactive lessons.
objectives:
  - "Understand how the course is organised, from Python basics to neural networks"
  - "Run your first line of Python in the browser"
  - "Know how exercises, XP, streaks and the certificate work"
---
Welcome. Over the next fifty-eight hours or so you will go from your first line of code to a neural network you built yourself. No installation is needed: everything happens on this page, in a real Python interpreter that runs inside your browser.

## How the course is organised

The course has three parts:

1. **Python foundations.** Values, decisions, loops, collections and functions: the core of every program.
2. **Python for real work.** Errors and testing, files and data, the standard library, classes and algorithms.
3. **Data and AI.** NumPy, data analysis, machine learning and neural networks built by hand, how language models work, and a final project.

Each part is split into modules, and each module into short lessons of 15 to 40 minutes. Every module ends with a **checkpoint**: a slightly bigger challenge that uses everything from that module.

## Running code

This is a code cell. Press **Run** (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd> while typing in it):

```python run
print("Hello from Tobbyo Academy!")
```

The first run takes a few seconds, because your browser is downloading Python. After that it starts almost instantly. You can edit any code cell: change the text between the quotes and run it again. **Reset** puts the original code back.

> **Tip:** Do not just read the examples. Change them, break them on purpose, and see what happens. That is how programmers learn.

## Exercises, hints and solutions

Exercises ask you to write or fix some code, then **Check my answer** runs a few checks on it. If you are stuck, **Hint** reveals hints one at a time. **Show solution** is always there, but you will not earn XP for that exercise if you use it, so try the hints first.

Here is your first one.

```exercise
title: Say you are ready
prompt: |
  Change the program so that it prints exactly this line:

  `I am ready to learn Python`
starter: |
  print("Hello")
solution: |
  print("I am ready to learn Python")
tests: |
  check(output != "", "Your program does not print anything yet.")
  check(output.strip() == "I am ready to learn Python", "Print exactly: I am ready to learn Python (check spelling and capital letters).")
hints:
  - "Replace the text between the quotation marks, and keep the quotation marks."
  - "Capital letters matter: `I` and `Python` start with capitals."
```

## XP, streaks and finishing lessons

- **XP** (experience points): 20 for an exercise, 50 for a checkpoint challenge, 5 for each quiz question you answer correctly the first time, and 10 for finishing a lesson.
- **Streak**: the number of days in a row on which you did something in the course.
- **Modules**: when you finish every lesson in a module, its station locks into place on the course map.

Your progress is saved in this browser only. There is no account. On the course page you can export your progress and import it on another device.

## The certificate

At the end of Part 3 there is a final exam. Pass it and you receive a **certificate of completion** from Tobbyo Academy, with a link anyone can use to check that it is genuine. It records what you learned; it is not an accredited academic qualification.

```quiz
- q: "Where does the Python code in these lessons run?"
  options:
    - "On a Tobbyo server"
    - "In your own browser"
    - "You need to install Python first"
  answer: 1
  explain: "A complete Python interpreter runs inside your browser, so nothing is installed and your code never leaves your device."
- q: "You are stuck on an exercise. What is the best first step?"
  options:
    - "Show the solution straight away"
    - "Skip the exercise"
    - "Read the hints, one at a time"
  answer: 2
  explain: "Hints keep you thinking. The solution is there when you need it, but working it out yourself is how the ideas stick."
```

## Key ideas

- The course goes from Python basics to neural networks in three parts.
- Code cells are editable. Run them, change them, break them.
- Exercises check your answer instantly; hints come before solutions.
- Progress lives in your browser. Export it to move it.
