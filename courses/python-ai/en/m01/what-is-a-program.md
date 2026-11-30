---
title: What is a program?
status: published
description: What a program is, why computers need exact instructions in the right order, and how Python reads your code from top to bottom.
objectives:
  - "Explain in your own words what a program is"
  - "Understand that a computer follows instructions exactly, in order, without guessing"
  - "Predict the output of a short program by reading it from top to bottom"
  - "Put instructions in the right order to get the result you want"
---
Before we write real programs, let us look at an idea you already know very well: **instructions**.

## You already follow programs

Think about a recipe for a cheese sandwich:

1. Take two slices of bread.
2. Put a slice of cheese on one slice of bread.
3. Put the other slice of bread on top.
4. Cut the sandwich in half.

That list is a set of **instructions**: small steps, written in order, that lead to a result. If you follow them, you get a sandwich.

You meet instructions like this every day:

- A recipe tells you how to cook something.
- The steps on a box of flat-pack furniture tell you how to build a shelf.
- A teacher's instructions tell you how to do your homework.
- Directions from a map app tell you where to turn: "Walk 200 metres, then turn left."

A **program** is exactly this: a list of instructions. The only difference is who follows them. A recipe is for a person. A program is for a computer.

## Programs are everywhere

Almost every machine with a screen or a button runs programs:

- The alarm on a phone runs a program: "When the time is 7:00, play a sound."
- A calculator runs a program: "When the user presses =, work out the answer and show it."
- A video game runs a program that moves the characters, counts the points and checks if you won.
- A washing machine runs a program: "Fill with water, wash for 30 minutes, empty the water, spin."

Each of these programs was written by a person, a **programmer**, using a programming language. By the end of this course, that person can be you.

## Computers do exactly what you say

Here is the most important thing to know about computers: **a computer does exactly what the instructions say, nothing more and nothing less.** It never guesses what you meant.

Imagine you ask a very literal robot to make the cheese sandwich, and your first instruction is "Put the cheese on the bread." The robot might put the whole block of cheese, still in its packet, on top of the whole loaf of bread, still in its bag. You said "put the cheese on the bread", and it did!

A person would understand what you meant. A computer does not. That is why programs must be **exact**:

- every word spelled correctly,
- every symbol, like a bracket or a quotation mark, in its place,
- every step written down, even the ones that seem obvious,
- and every step in the right **order**.

This can feel strict at first. But it is also what makes computers so useful: they do the same thing, perfectly, every single time, millions of times a second, and they never get bored.

## Order matters

Let us look at the order of steps. Here is a morning routine:

1. Wake up.
2. Brush your teeth.
3. Get dressed.
4. Leave the house.

Now swap the steps around:

1. Leave the house.
2. Wake up.
3. Get dressed.
4. Brush your teeth.

The same four steps, in a different order, give a very strange morning! Programs work the same way. The same instructions in a different order can give a completely different result.

## How Python reads your code

Python reads your program the way you read a page in a book: **from the top to the bottom, one line at a time.** It does what the first line says, then the second line, then the third, and so on, until it reaches the end.

Here is the morning routine as a Python program. Each line uses `print`, which shows a line of text. Run it:

```python run
print("Wake up")
print("Brush your teeth")
print("Get dressed")
print("Leave the house")
```

What happened, step by step:

1. Python read the first line and showed `Wake up`.
2. Python moved down to the second line and showed `Brush your teeth`.
3. Then the third line, `Get dressed`.
4. Then the fourth line, `Leave the house`. There were no more lines, so the program ended.

The output is in the same order as the lines of code. Now try this: in the cell above, move the line `print("Leave the house")` to the very top (cut it and paste it above the first line), and run the program again. The output changes, because the order of the instructions changed.

## Predict, then run

A good habit for every program in this course is to **predict** the output before you press Run. Read each line, say what it will show, and then check if you were right.

What do you think this program will show? Decide first, then run it.

```python run
print("3")
print("2")
print("1")
print("Lift off!")
```

It counts down like a rocket launch, because Python runs the lines in order: `3`, then `2`, then `1`, then `Lift off!`.

## Exact spelling and capital letters

Because computers do exactly what you write, small differences matter. In Python, `print` must be written in small (lowercase) letters. `Print` with a capital P is a different word, and Python does not know it:

```python run error
Print("Hello")
```

Python stopped and showed an **error**. The last line of the error says `NameError: name 'Print' is not defined`. In plain words: "I do not know any word called `Print`." A person would understand you, but Python does not guess. Change `Print` to `print` and the program works.

Spelling mistakes have the same effect. `prnt` or `pritn` are not words Python knows either. You will learn to read error messages properly two lessons from now. For now, remember: when Python complains, look closely at spelling, capital letters and symbols.

## Input, process, output

Many machines follow the same pattern. Think of a toaster:

- **Input**: you put bread in.
- **Process**: it heats the bread for a while.
- **Output**: toast comes out.

Or a calculator: the input is the numbers and the buttons you press, the process is the calculation, and the output is the answer on the screen.

Programs work the same way. They take some **input** (numbers, text, a click, a file), they **process** it (calculate, sort, compare), and they produce **output** (text on the screen, a picture, a sound, a saved file). Right now our programs only have output, because we just print text. Soon you will give your programs input too, and they will start to feel alive.

## Your turn

````exercise
title: Make a cup of tea
prompt: |
  The steps for making a cup of tea are in the wrong order. Change the **order of the lines** so the program prints:

  ```text
  Boil the water
  Put a tea bag in the cup
  Pour the water into the cup
  Wait three minutes
  Take out the tea bag
  ```

  Do not change the text inside the quotation marks. Only move the lines.
starter: |
  print("Wait three minutes")
  print("Put a tea bag in the cup")
  print("Take out the tea bag")
  print("Boil the water")
  print("Pour the water into the cup")
solution: |
  print("Boil the water")
  print("Put a tea bag in the cup")
  print("Pour the water into the cup")
  print("Wait three minutes")
  print("Take out the tea bag")
tests: |
  expected = ["Boil the water", "Put a tea bag in the cup", "Pour the water into the cup", "Wait three minutes", "Take out the tea bag"]
  check(len(output_lines) == 5, "Print exactly five lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Step {} should be: {}   but your program printed: {}".format(n, want, got))
hints:
  - "Python runs the lines from top to bottom, so the first step must be on the first line."
  - "Which step comes first when you make tea? You need hot water before anything else."
  - "The order is: boil, tea bag, pour, wait, take out."
````

````exercise
title: The missing step
prompt: |
  This program prints the steps for sending a letter, but one step is missing. Add the missing line so the program prints:

  ```text
  Write the letter
  Put it in an envelope
  Write the address on the envelope
  Put a stamp on it
  Post it
  ```
starter: |
  print("Write the letter")
  print("Put it in an envelope")
  print("Put a stamp on it")
  print("Post it")
solution: |
  print("Write the letter")
  print("Put it in an envelope")
  print("Write the address on the envelope")
  print("Put a stamp on it")
  print("Post it")
tests: |
  expected = ["Write the letter", "Put it in an envelope", "Write the address on the envelope", "Put a stamp on it", "Post it"]
  check(len(output_lines) == 5, "The program should print five lines. It printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but your program printed: {}".format(n, want, got))
hints:
  - "The missing step is: Write the address on the envelope."
  - "Add a new print line between the second and the third line."
  - "The new line is: print(\"Write the address on the envelope\")"
````

````exercise
title: Rocket countdown
prompt: |
  Write a program that counts down from 5 and then launches, like this:

  ```text
  5
  4
  3
  2
  1
  Lift off!
  ```

  Each line of output needs its own `print`.
starter: |
  print("5")
solution: |
  print("5")
  print("4")
  print("3")
  print("2")
  print("1")
  print("Lift off!")
tests: |
  expected = ["5", "4", "3", "2", "1", "Lift off!"]
  check(len(output_lines) == 6, "Print exactly six lines: five numbers and Lift off! Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but your program printed: {}".format(n, want, got))
hints:
  - "You need six print lines, one under the other."
  - "The numbers go down: 5, 4, 3, 2, 1. Then the last line prints Lift off!"
  - "Capital L, small o, the exclamation mark at the end: Lift off!"
````

```quiz
- q: "What is a program?"
  options:
    - "A list of instructions that a computer follows"
    - "A picture on the computer screen"
    - "The cable that connects a computer to the internet"
  answer: 0
  explain: "A program is a list of instructions, like a recipe, but written for a computer."
- q: "In which order does Python run the lines of a program?"
  options:
    - "From the bottom to the top"
    - "In a random order"
    - "From the top to the bottom, one line at a time"
  answer: 2
  explain: "Python reads and runs your code like you read a page: from the top line down to the last one."
- q: "You write `Print(\"Hi\")` with a capital P. What happens?"
  options:
    - "Python shows Hi, because it understands what you meant"
    - "Python shows an error, because it does not know the word Print"
    - "Python shows Print"
  answer: 1
  explain: "Python never guesses. The function is called print, in lowercase. Print with a capital P is a different, unknown word, so you get a NameError."
- q: "What does this program show? `print(\"Lunch\")` on the first line and `print(\"Breakfast\")` on the second line."
  options:
    - "Breakfast, then Lunch"
    - "Lunch, then Breakfast"
    - "Only Lunch"
  answer: 1
  explain: "Python follows the order of the lines, not the order that makes sense to us. Lunch is on the first line, so it is shown first."
- q: "A washing machine takes in dirty clothes, washes them, and gives back clean clothes. In the input, process, output pattern, what is the output?"
  options:
    - "The dirty clothes"
    - "The washing"
    - "The clean clothes"
  answer: 2
  explain: "The input goes in (dirty clothes), the process changes it (washing), and the output comes out (clean clothes)."
```

## Key ideas

- A **program** is a list of instructions for a computer, like a recipe is a list of instructions for a person.
- A computer does **exactly** what the instructions say. It never guesses what you meant, so spelling, capital letters and symbols must be exactly right.
- Python runs your code **from top to bottom**, one line at a time. Changing the order of the lines changes what happens.
- Before you run a program, **predict** its output. Then run it and check.
- Many programs follow the pattern **input → process → output**.

## New words

- **Instruction**: one step that tells someone, or a computer, what to do.
- **Program**: a list of instructions for a computer.
- **Programmer**: a person who writes programs.
- **Order**: which instruction comes first, second, third and so on.
- **Input**: what goes into a program, such as numbers, text or a click.
- **Process**: what the program does with the input, such as calculating or sorting.
- **Output**: what comes out of a program, such as text on the screen.
