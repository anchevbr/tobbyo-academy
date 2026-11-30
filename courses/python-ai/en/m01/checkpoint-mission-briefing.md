---
title: "Checkpoint: mission briefing"
status: published
description: The checkpoint for Module 1. Combine printing, strings and every arithmetic operator to produce an exact mission briefing for a rocket crew.
objectives:
  - "Combine print, strings and arithmetic in one program"
  - "Choose the right operator for each question: /, //, % or **"
  - "Produce output that matches a specification exactly, line by line"
  - "Check your own work before running the checks"
---
Time to put Module 1 together. A **checkpoint** is a slightly bigger challenge that uses everything from the module. It is worth more XP than a normal exercise, and there is no time limit. Take it slowly, run your program often, and compare your output with what is asked, line by line.

Here is what you will use:

- `print` with strings, numbers and commas,
- joining and repeating strings with `+` and `*`,
- the operators `+`, `-`, `*`, `/`, `//`, `%` and `**`,
- brackets to decide what is calculated first,
- comments to explain your program.

## The mission

A small research rocket is going to the Moon. Its crew is **Mia, Leo and Priya**.

- The Moon is about **384,400 km** from the Earth.
- The rocket flies at **28,000 km per hour**.

Mission control needs a short **briefing** printed for the crew, with the important numbers worked out by the program. Before you write it, let us work out the numbers together, by hand and with Python.

## Step 1: how long is the flight?

How many hours does the trip take? That is the distance divided by the speed: 384,400 ÷ 28,000. Try the three kinds of division and see what each one tells you:

```python run
print(384400 / 28000)    # the exact time, in hours, as a decimal
print(384400 // 28000)   # whole hours
print(384400 % 28000)    # kilometres still to go after the whole hours
```

- `/` says the flight takes about **13.7 hours**.
- `//` says it takes **13 whole hours**...
- ...and `%` says that after those 13 hours, **20,400 km** are still left.

Check it with the pair rule from the last lesson: 28,000 × 13 + 20,400 = 364,000 + 20,400 = 384,400. It works!

Which one should the briefing use? The crew wants to know the number of **full hours**, and how far they still have to go after that. So you will use `//` and `%`.

## Step 2: how far is that in minutes?

The 20,400 km left over take less than an hour. How many minutes? In one hour the rocket flies 28,000 km, so in one minute it flies 28,000 ÷ 60 km. The time for 20,400 km is 20,400 ÷ (28,000 ÷ 60) minutes, which is the same as 20,400 × 60 ÷ 28,000:

```python run
print(20400 * 60 / 28000)    # minutes, as a decimal
print(20400 * 60 // 28000)   # whole minutes
```

So the last part of the trip takes about **43 whole minutes**. The whole flight takes 13 hours and 43 minutes.

## Step 3: the rocket's fuel tanks

The rocket has **3 fuel tanks**. Each tank is a cube, **2 metres** long on every side. The volume of a cube is side × side × side, which is the side **to the power of 3**:

```python run
print(2 ** 3)        # the volume of one tank, in cubic metres
print(3 * 2 ** 3)    # all three tanks
```

Thanks to the order of operations, `3 * 2 ** 3` works out the power first (8) and then multiplies by 3: **24 cubic metres** of fuel in total.

## A warm-up: the crew list

Before the big challenge, a small warm-up that uses strings.

````exercise
title: The crew list
prompt: |
  Print the crew list, exactly like this:

  ```text
  ---------- CREW ----------
  Commander: Mia
  Pilot: Leo
  Scientist: Priya
  --------------------------
  ```

  The first line is 10 dashes, a space, the word `CREW`, a space and 10 dashes. The last line is 26 dashes. Make the dashes with `"-" * 10` and `"-" * 26`, not by typing them.
starter: |
  print("-" * 10 + " CREW " + "-" * 10)
solution: |
  print("-" * 10 + " CREW " + "-" * 10)
  print("Commander: Mia")
  print("Pilot: Leo")
  print("Scientist: Priya")
  print("-" * 26)
tests: |
  expected = ["---------- CREW ----------", "Commander: Mia", "Pilot: Leo", "Scientist: Priya", "-" * 26]
  check(len(output_lines) == 5, "Print five lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("* 26" in source or "*26" in source, "Make the last line with \"-\" * 26.")
hints:
  - "The first line is already done. Add one print for each crew member."
  - "Copy the spacing exactly: one space after each colon."
  - "The last line is print(\"-\" * 26)"
````

## The challenge: print the mission briefing

Now the real thing. This program prints a briefing with numbers that **Python calculates** from the mission facts. If mission control changes the speed or the distance tomorrow, a program that calculates its numbers only needs one small change. A program with typed-in answers would be wrong everywhere.

````exercise
title: Print the mission briefing
checkpoint: true
prompt: |
  Write a program that prints **exactly** these seven lines:

  ```text
  ===== MISSION BRIEFING =====
  Crew: Mia, Leo and Priya
  Distance to the Moon (km): 384400
  Full hours of flight: 13
  Kilometres left after that: 20400
  Fuel in all tanks (cubic metres): 24
  Good luck, crew!
  ```

  Rules:

  - The first line is 5 equals signs, a space, `MISSION BRIEFING`, a space and 5 equals signs. Make the equals signs with `"=" * 5`.
  - You may type the distance, `384400`, on the third line.
  - The numbers **13**, **20400** and **24** must be **calculated** by Python, from 384400, 28000, 3 and 2. Use `//`, `%` and `**`.
  - Add at least one comment that explains a calculation.
starter: |
  # Mission briefing for the Moon rocket
  print("=" * 5 + " MISSION BRIEFING " + "=" * 5)
solution: |
  # Mission briefing for the Moon rocket
  print("=" * 5 + " MISSION BRIEFING " + "=" * 5)
  print("Crew: Mia, Leo and Priya")
  print("Distance to the Moon (km):", 384400)
  # whole hours, then the kilometres still to go
  print("Full hours of flight:", 384400 // 28000)
  print("Kilometres left after that:", 384400 % 28000)
  # three cube-shaped tanks, 2 metres on each side
  print("Fuel in all tanks (cubic metres):", 3 * 2 ** 3)
  print("Good luck, crew!")
tests: |
  expected = ["===== MISSION BRIEFING =====", "Crew: Mia, Leo and Priya", "Distance to the Moon (km): 384400", "Full hours of flight: 13", "Kilometres left after that: 20400", "Fuel in all tanks (cubic metres): 24", "Good luck, crew!"]
  check(len(output_lines) == 7, "Print exactly seven lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("//" in source and "%" in source and "**" in source, "Calculate the hours with //, the kilometres left with % and the fuel with **.")
  check("20400" not in source and ", 13)" not in source and ", 24)" not in source, "Let Python calculate 13, 20400 and 24 instead of typing them.")
  check('"=" * 5' in source or "'=' * 5" in source or '"="*5' in source, "Make the equals signs with \"=\" * 5.")
  check(source.count("#") >= 2, "Add at least one comment that explains a calculation (the starter's first comment does not count).")
hints:
  - "Write one print for each line, in order. Run your program after each new line to check it."
  - "Full hours: 384400 // 28000. Kilometres left: 384400 % 28000. Fuel: 3 * 2 ** 3."
  - "Use a comma between the label and the calculation, for example: print(\"Full hours of flight:\", 384400 // 28000)"
  - "A comment starts with #, for example: # whole hours of flight"
````

```quiz
- q: "Why should the program calculate 13 instead of printing the number 13 directly?"
  options:
    - "Because Python cannot print numbers"
    - "So the program stays correct if the distance or the speed changes"
    - "Because typed numbers are slower"
  answer: 1
  explain: "When the program calculates its numbers, a change to the distance or the speed updates every line that depends on it. In the next module, variables make this even easier."
- q: "The rocket needs to know how many kilometres are left after the full hours. Which operator gives that?"
  options:
    - "`/`"
    - "`//`"
    - "`%`"
  answer: 2
  explain: "% gives what is left over after whole-number division: 384400 % 28000 is 20400."
- q: "What does `3 * 2 ** 3` work out first?"
  options:
    - "`3 * 2`, because it comes first"
    - "`2 ** 3`, because powers come before multiplication"
  answer: 1
  explain: "Powers come before multiplication, so Python works out 2 ** 3 = 8, then 3 × 8 = 24."
```

## You finished Module 1!

Look at how much you can do already:

- You know what a program is, and that Python follows your instructions exactly, from top to bottom.
- You can show text and numbers with `print`, join strings with `+` and repeat them with `*`.
- You can read an error message from the bottom up, and fix SyntaxErrors, NameErrors and TypeErrors.
- You can explain your code with comments, and switch lines off by commenting them out.
- You can use Python as a calculator for everyday questions: shopping, sharing, time, odd and even numbers, areas and volumes.

You may have noticed one annoying thing in this checkpoint: the numbers 384400 and 28000 appear again and again. If the speed changed, you would have to find and change every copy. In the next module you will learn to give values **names**, called **variables**, so you write each number only once. It is one of the most useful ideas in all of programming.
