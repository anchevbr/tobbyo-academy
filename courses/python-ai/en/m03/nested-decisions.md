---
title: Decisions inside decisions
status: published
description: Put an if inside another if, read which else belongs to which if, check input before using it, and keep decisions flat and readable.
objectives:
  - "Write an if statement inside another if statement, with the right indentation"
  - "Tell which else belongs to which if by reading the indentation"
  - "Choose between a nested if and a combined condition"
  - "Check that input is valid with .isdigit() before converting it"
  - "Rewrite deep nesting as a flat chain when that is clearer"
---
Think about what you do when you come home from school:

- **If you are hungry:**
  - if there is pizza in the fridge, eat pizza;
  - otherwise, make a sandwich.
- **If you are not hungry:** go out and play.

The question "is there pizza?" only matters if you are hungry. If you are not hungry, you never even open the fridge. One decision lives **inside** another decision.

In Python, you can put an if statement inside the block of another if statement. This is called **nesting**, and the inner if is a **nested if**.

## An if inside an if

A cinema checks two things. First: does the person have a ticket? Only if they do, the second question matters: is the film suitable for their age? This film is for ages 12 and over.

```python run
has_ticket = True
age = 10

if has_ticket:
    if age >= 12:
        print("Enjoy the film!")
    else:
        print("Sorry, this film is for ages 12 and over.")
else:
    print("Please buy a ticket first.")
```

Look at the indentation. The inner `if` and its `else` are pushed in **once**, because they belong to the block of `if has_ticket:`. Their own blocks are pushed in **twice**: 8 spaces.

Step by step, with a ticket and age 10:

1. Is `has_ticket` true? Yes, so Python goes into the first block.
2. Inside, it asks: is `10 >= 12`? No, so it runs the inner `else`: `Sorry, this film is for ages 12 and over.`
3. The outer `else` belongs to `if has_ticket`, which was true, so it is skipped.

Now try `has_ticket = False`. Python skips the whole first block, including the age question, and goes straight to the outer `else`: `Please buy a ticket first.` The age is never even looked at.

A decision with nested ifs looks like a tree, with branches that split again:

```text
                  has a ticket?
                 /             \
               yes              no
                |                |
           age >= 12?    "Please buy a ticket first."
           /        \
         yes         no
          |           |
  "Enjoy the film!"  "Sorry, this film is for ages 12 and over."
```

There are three possible endings, and every person reaches exactly one of them.

## Which else belongs to which if?

When there are several `if` and `else` lines, how do you know which ones belong together? **The indentation tells you.** An `else` belongs to the `if` that is **exactly above it, at the same indentation**.

```text
if has_ticket:                 <- outer if
    if age >= 12:              <- inner if
        print("Enjoy the film!")
    else:                      <- same column as the inner if: belongs to it
        print("Sorry, ...")
else:                          <- same column as the outer if: belongs to it
    print("Please buy a ticket first.")
```

If you move a line by four spaces, it can belong to a different `if`, and the program means something else. In Python, the spaces are part of the meaning.

## Nested if or `and`?

In the last lesson, a ride needed you to be tall enough **and** old enough, and we joined the two rules with `and`:

```python run
height = 130
age = 7

if height >= 120 and age >= 8:
    print("Enjoy the ride!")
else:
    print("Sorry, not this time.")
```

This works, but when the answer is "no", the person does not know **why**. Were they too short, or too young? With nested ifs, each rule can have its own answer:

```python run
height = 130
age = 7

if height >= 120:
    if age >= 8:
        print("Enjoy the ride!")
    else:
        print("Sorry, you are too young.")
else:
    print("Sorry, you are too short.")
```

How do you choose?

- Use **`and`** when you only need one yes-or-no answer for all the rules together.
- Use **nested ifs** when each rule needs its own message or its own action.

## Check the input first

Here is a problem from Module 2. When the program asks for a number and the user types a word, `int()` crashes with a `ValueError`:

```python run input error
slices = int(input("How many slices of pizza? "))
--- input ---
three
```

With a decision, we can **check** the input before we use it. Strings have a method called **`.isdigit()`**. It answers the question: "Is every character in this string a digit from 0 to 9?"

```python run
print("12".isdigit())
print("three".isdigit())
print("4.5".isdigit())
print("".isdigit())
```

Only `"12"` gives `True`. The point in `"4.5"` is not a digit, and an empty string has no digits at all. (`.isdigit()` also says `False` for negative numbers like `"-3"`, because the minus sign is not a digit. For counting things like slices, that is exactly what we want.)

Now we can check first, and only convert when it is safe:

```python run input
text = input("How many slices of pizza? ")

if text.isdigit():
    slices = int(text)
    if slices > 8:
        print("Sorry, the most we can make is 8 slices.")
    else:
        print(f"{slices} slices coming up!")
else:
    print("Please type a number using digits only.")
--- input ---
three
```

Try `three`, `3`, `12` and `-2`. The program never crashes. Checking that input makes sense before using it is called **validation**, and every real program does it. The pattern is:

1. **Check** that the input is valid.
2. If it is, do the real work **inside** that block.
3. If not, explain to the user what to type instead.

## Keep it flat

Nesting is useful, but deep nesting quickly becomes hard to read. Here is a program for a school trip, nested three levels deep:

```python run
has_form = True
paid = True
age = 9

if has_form:
    if paid:
        if age >= 8:
            print("You are on the trip!")
        else:
            print("This trip is for ages 8 and over.")
    else:
        print("Please pay for the trip.")
else:
    print("Please bring the signed form.")
```

It works, but each message is far away from the question it answers. The same decision can be written as a flat chain with `elif`. The trick is to check each **problem** first, in order, and leave the happy ending for the `else`:

```python run
has_form = True
paid = True
age = 9

if not has_form:
    print("Please bring the signed form.")
elif not paid:
    print("Please pay for the trip.")
elif age < 8:
    print("This trip is for ages 8 and over.")
else:
    print("You are on the trip!")
```

Both programs give the same answer in every case. Try changing the three values and compare. In the flat version, each question sits right next to its answer, and the code never moves more than one step to the right.

A good rule: if your code is nested more than two levels deep, see whether a flat chain would be clearer.

## Common mistakes

**The inner else at the wrong level.** If the inner `else` lines up with the outer `if`, it belongs to the outer `if`. Read the columns carefully.

**Converting before checking.** `int(input(...))` crashes on bad input before any `if` can help. Keep the text first, check it with `.isdigit()`, and convert inside the `if`.

**Expecting `.isdigit()` to accept decimals or minus signs.** `"4.5".isdigit()` and `"-3".isdigit()` are both `False`. Use it for whole numbers that cannot be negative, like counts and ages.

**Nesting too deep.** Three or four levels of nesting are hard to follow. Try a flat chain that checks the problems one by one.

## Your turn

```exercise
title: At the cinema
prompt: |
  Ask whether the person has a ticket (`Ticket? (y/n): `) and their age (`Age: `, a whole number). The film is for ages 12 and over. Print:

  - `Please buy a ticket first.` if the answer is not `y`;
  - `Enjoy the film!` if they have a ticket and are 12 or older;
  - `Sorry, this film is for ages 12 and over.` if they have a ticket but are younger.
stdin: ["y", "10"]
starter: |
  answer = input("Ticket? (y/n): ")
  age = int(input("Age: "))
solution: |
  answer = input("Ticket? (y/n): ")
  age = int(input("Age: "))
  if answer == "y":
      if age >= 12:
          print("Enjoy the film!")
      else:
          print("Sorry, this film is for ages 12 and over.")
  else:
      print("Please buy a ticket first.")
tests: |
  def last(t, a):
      return run_again([t, str(a)]).strip().splitlines()[-1].strip()
  ok, young, buy = "Enjoy the film!", "Sorry, this film is for ages 12 and over.", "Please buy a ticket first."
  for t, a, want in [("y", 10, young), ("y", 12, ok), ("y", 40, ok), ("n", 40, buy), ("n", 5, buy), ("y", 11, young)]:
      check(last(t, a) == want, "For ticket {!r} and age {}, the program should print: {}\nIt printed: {}".format(t, a, want, last(t, a)))
hints:
  - "The outer if checks the ticket: if answer == \"y\":"
  - "Inside it, a second if checks the age, with its own else."
  - "The outer else, lined up with the first if, prints Please buy a ticket first."
```

```exercise
title: Why can't I ride?
prompt: |
  A ride needs riders to be at least 120 cm tall and at least 8 years old. Ask for the height (`Height: `) and the age (`Age: `). Print:

  - `Sorry, you are too short.` if the height is under 120 (whatever the age);
  - `Sorry, you are too young.` if they are tall enough but under 8;
  - `Enjoy the ride!` if both rules are met.
stdin: ["130", "7"]
starter: |
  height = int(input("Height: "))
  age = int(input("Age: "))
solution: |
  height = int(input("Height: "))
  age = int(input("Age: "))
  if height >= 120:
      if age >= 8:
          print("Enjoy the ride!")
      else:
          print("Sorry, you are too young.")
  else:
      print("Sorry, you are too short.")
tests: |
  def last(h, a):
      return run_again([str(h), str(a)]).strip().splitlines()[-1].strip()
  ok, young, short = "Enjoy the ride!", "Sorry, you are too young.", "Sorry, you are too short."
  for h, a, want in [(130, 7, young), (130, 8, ok), (120, 8, ok), (119, 12, short), (100, 5, short), (150, 30, ok)]:
      check(last(h, a) == want, "For a height of {} and an age of {}, the program should print: {}\nIt printed: {}".format(h, a, want, last(h, a)))
hints:
  - "Check the height first. Only when it is high enough does the age matter."
  - "Put a second if/else for the age inside the height's block."
```

```exercise
title: Pizza order
prompt: |
  Ask `How many slices of pizza? ` and keep the answer as text. Then:

  - if the answer is not made of digits only, print `Please type a number using digits only.`;
  - if it is a number over 8, print `Sorry, the most we can make is 8 slices.`;
  - otherwise print, for example, `3 slices coming up!`

  Your program must never crash, whatever the user types.
stdin: ["three"]
starter: |
  slices = int(input("How many slices of pizza? "))
  print(f"{slices} slices coming up!")
solution: |
  text = input("How many slices of pizza? ")
  if text.isdigit():
      slices = int(text)
      if slices > 8:
          print("Sorry, the most we can make is 8 slices.")
      else:
          print(f"{slices} slices coming up!")
  else:
      print("Please type a number using digits only.")
tests: |
  def last(t):
      out = run_again([t]).strip().splitlines()
      return out[-1].strip() if out else ""
  bad = "Please type a number using digits only."
  for t, want in [("three", bad), ("3", "3 slices coming up!"), ("8", "8 slices coming up!"), ("9", "Sorry, the most we can make is 8 slices."), ("", bad), ("-2", bad), ("2.5", bad)]:
      got = last(t)
      check(got == want, "For the answer {!r} the program should print: {}\nIt printed: {}".format(t, want, got))
hints:
  - "Do not convert straight away: text = input(\"How many slices of pizza? \")"
  - "if text.isdigit(): convert inside the block, then check the number with a nested if/else."
  - "The outer else prints the message for answers that are not numbers."
```

```exercise
title: Flatten it
prompt: |
  This program works, but it is nested three levels deep. Rewrite it as **one flat chain** of `if`, `elif` and `else`, with **no nested if**, that prints exactly the same message in every case.

  Tip: check each problem first, and leave the happy ending for the `else`.
starter: |
  has_form = True
  paid = True
  age = 9

  if has_form:
      if paid:
          if age >= 8:
              print("You are on the trip!")
          else:
              print("This trip is for ages 8 and over.")
      else:
          print("Please pay for the trip.")
  else:
      print("Please bring the signed form.")
solution: |
  has_form = True
  paid = True
  age = 9

  if not has_form:
      print("Please bring the signed form.")
  elif not paid:
      print("Please pay for the trip.")
  elif age < 8:
      print("This trip is for ages 8 and over.")
  else:
      print("You are on the trip!")
tests: |
  import io, contextlib
  def run_with(form, pay, a):
      code = source.replace("has_form = True", "has_form = {}".format(form)).replace("paid = True", "paid = {}".format(pay)).replace("age = 9", "age = {}".format(a))
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          exec(code, {})
      return buf.getvalue().strip()
  cases = [(True, True, 9, "You are on the trip!"), (True, True, 7, "This trip is for ages 8 and over."), (True, False, 9, "Please pay for the trip."), (False, True, 9, "Please bring the signed form."), (False, False, 5, "Please bring the signed form."), (True, False, 5, "Please pay for the trip.")]
  for f, p, a, want in cases:
      got = run_with(f, p, a)
      check(got == want, "With has_form={}, paid={}, age={}, the program should print: {}\nIt printed: {}".format(f, p, a, want, got or "(nothing)"))
  indented_ifs = [l for l in source.splitlines() if l.startswith((" ", "\t")) and l.strip().startswith(("if ", "elif ", "else"))]
  check(not indented_ifs, "Use one flat chain: no if, elif or else should be indented.")
hints:
  - "Start with the first problem: if not has_form:"
  - "Then elif not paid:, then elif age < 8:."
  - "The else at the end is the happy ending: You are on the trip!"
```

```quiz
- q: "With `has_ticket = False`, what happens to the age question in the cinema program?"
  options:
    - "It is asked first"
    - "It is never asked, because it is inside the block of if has_ticket"
    - "It causes an error"
  answer: 1
  explain: "The inner if is inside the outer block. When the outer condition is False, the whole block, including the inner if, is skipped."
- q: "How do you know which if an else belongs to?"
  options:
    - "It belongs to the first if in the program"
    - "It belongs to the if exactly above it at the same indentation"
    - "It belongs to the closest if, whatever the indentation"
  answer: 1
  explain: "In Python, the indentation decides. An else is matched with the if in the same column."
- q: "What is `\"2.5\".isdigit()`?"
  options:
    - "`True`"
    - "`False`"
    - "An error"
  answer: 1
  explain: "The point is not a digit, so not every character is a digit."
- q: "When is a nested if better than one condition with and?"
  options:
    - "When each rule needs its own message"
    - "Always"
    - "Never"
  answer: 0
  explain: "and gives one answer for all the rules together. Nested ifs let you say exactly which rule was not met."
- q: "Why check input with `.isdigit()` before calling `int()`?"
  options:
    - "int() is slow"
    - "So the program can explain the problem instead of crashing with a ValueError"
    - "Because int() only accepts digits typed by Python"
  answer: 1
  explain: "int(\"three\") raises a ValueError. Checking first lets the program answer politely."
```

## Key ideas

- An if statement can sit inside the block of another if statement. This is called **nesting**.
- The inner block is indented twice. The indentation shows which `else` belongs to which `if`.
- Use `and` for one answer to several rules; use nested ifs when each rule needs its own answer.
- **Validation**: check input before using it. `text.isdigit()` is `True` when every character is a digit.
- Convert inside the `if` that checked the input, so bad input never reaches `int()`.
- Deep nesting is hard to read. A flat chain that checks the problems first is often clearer.

## New words

- **Nesting**: putting one if statement (or other block) inside another.
- **Nested if**: an if statement inside the block of another if statement.
- **Validation**: checking that input makes sense before using it.
- **`.isdigit()`**: a string method that gives `True` when the string is not empty and every character is a digit from 0 to 9.
