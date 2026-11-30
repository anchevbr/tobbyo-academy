---
title: Python as a calculator
status: published
description: Add, subtract, multiply and divide with Python, understand decimals, follow the order of operations, and use brackets to solve everyday sums.
objectives:
  - "Use +, -, * and / to calculate with whole numbers and decimals"
  - "Know that / always gives a decimal answer"
  - "Apply the order of operations, and use brackets to change it"
  - "Turn an everyday question into a Python calculation"
---
Computers were first built to calculate. The word "computer" even comes from "compute", which means "calculate". Long before phones and games, computers worked out sums for scientists, engineers and banks, much faster than any person could.

Python is a very good calculator. In this lesson you will learn to use it for the kinds of sums you meet every day: shopping, sharing a bill, measuring time and distance.

## The four basic operations

Here are the four operations you know from school, in Python:

```python run
print(7 + 3)    # add
print(7 - 3)    # subtract
print(7 * 3)    # multiply
print(7 / 3)    # divide
```

Most of them look the way you expect. Two of them look different from school:

- To **multiply**, Python uses the star `*`, not `×`. The `×` sign is not on most keyboards, and the letter `x` would be confused with a name.
- To **divide**, Python uses the slash `/`, not `÷`.

The signs `+`, `-`, `*` and `/` are called **operators**. An operator is a symbol that does something with the values next to it. The values themselves are called **operands**, but you do not need to remember that word.

Spaces around operators are optional: `7+3` and `7 + 3` give the same answer. Programmers usually add spaces, because they make the sum easier to read.

## Everyday sums

Let us use the operators for real questions.

**Shopping.** You buy a sandwich for €4.50 and a juice for €2.20. How much do you pay?

```python run
print(4.50 + 2.20)
```

**Change.** You pay with a €10 note. How much change do you get back?

```python run
print(10 - 6.70)
```

**Several of the same thing.** A bus ticket costs €1.80. How much do 5 tickets cost?

```python run
print(5 * 1.80)
```

**Sharing.** Four friends share a pizza that costs €18. How much does each one pay?

```python run
print(18 / 4)
```

Notice that the money is written as decimal numbers, with a dot: `4.50`, `1.80`. You do not write the € sign in the code; Python only sees the number. You can put the sign in the text you print, as you will see later.

## Decimals and whole numbers

Numbers in Python come in two main kinds:

- **Whole numbers**, like `7`, `0`, `-3` or `1000`. Python calls them **integers**, or `int` for short.
- **Decimal numbers**, like `4.5`, `0.25` or `-1.8`. Python calls them **floats**, short for "floating-point numbers". You can think of the decimal point as "floating" to wherever it is needed.

Adding, subtracting and multiplying whole numbers gives a whole number. But **division with `/` always gives a decimal**, even when the answer is a whole number:

```python run
print(10 / 2)
print(10 / 4)
print(9 / 3)
```

`10 / 2` is five, but Python shows `5.0`: five, as a decimal. The `.0` tells you the answer is a float. It is still exactly five. In the next lesson you will meet `//`, a kind of division that gives whole numbers.

As soon as one number in a sum is a decimal, the answer is a decimal too:

```python run
print(2 + 3)
print(2 + 3.0)
print(4 * 2.5)
```

## Strange decimals

Try this sum. You expect `0.3`. What do you get?

```python run
print(0.1 + 0.2)
```

Python shows `0.30000000000000004`. This is not a bug in Python. Computers store numbers in **binary** (only zeros and ones), and some decimals, like 0.1, cannot be stored exactly in binary, the same way that one third cannot be written exactly as a decimal: 0.3333... goes on forever. So the computer stores a number extremely close to 0.1, and the tiny difference sometimes shows up.

For everyday sums, the difference is far too small to matter. Later you will learn to round numbers so they look tidy, like `0.3` or `€0.30`.

## Negative numbers

When the second number is bigger, subtraction gives a **negative** number, a number below zero. Think of a thermometer on a cold morning:

```python run
print(5 - 8)     # the temperature was 5 degrees and fell by 8
print(-4 + 10)   # it was -4 degrees and rose by 10
```

You write a negative number with a minus sign in front: `-4`.

## Big numbers

In everyday writing, we put commas or spaces in big numbers to make them easier to read: one million is "1,000,000". In Python, a comma would separate two values. So you either write big numbers with no separators, or use an underscore `_`, which Python ignores:

```python run
print(1000000)
print(1_000_000)
print(1,000,000)
```

The first two lines show one million. The third line shows three separate numbers: `1`, `0` and `0`. Commas inside `print` separate values!

## The order of operations

What is `2 + 3 * 4`? If you work from left to right, you get 2 + 3 = 5, then 5 × 4 = 20. But that is not how maths works, and it is not how Python works.

In maths, and in Python, **multiplication and division come before addition and subtraction**. So Python first works out 3 × 4 = 12, then adds 2, and the answer is 14:

```python run
print(2 + 3 * 4)
```

This rule is called the **order of operations**. It makes sense when you think of a real shopping list. You buy one newspaper for €2 and three coffees at €4 each. You pay 2 + 3 × 4: the coffees are 3 × 4 = 12, plus the newspaper, 14. You would never work out "2 + 3 = 5 things, times 4".

Here is the order Python follows:

1. **Brackets** first: whatever is inside `( )`.
2. Then **multiplication and division**: `*` and `/`.
3. Then **addition and subtraction**: `+` and `-`.

When two operations have the same rank, like `+` and `-`, Python works from **left to right**: `10 - 4 + 1` is 6 + 1 = 7.

In the next lesson you will meet a few more operators, and see where they fit in this order.

## Brackets change the order

When you want something to happen first, put it in brackets. Brackets in Python are the round ones, `( )`, just like in maths:

```python run
print(2 + 3 * 4)      # multiplication first: 14
print((2 + 3) * 4)    # brackets first: 20
```

Brackets are very useful for averages and for sharing costs. Three friends have dinner. The food costs €36 and the drinks cost €12. How much does each friend pay?

```python run
print((36 + 12) / 3)    # first the total bill, then share it: 16.0
print(36 + 12 / 3)      # wrong! only the drinks are shared: 40.0
```

The first line is right: add up the whole bill, then divide by three. Without brackets, Python divides only the 12 by 3, and then adds 36. The answer, 40, is clearly wrong: each friend cannot pay more than the whole food bill!

> **Tip:** If you are not sure which operation Python will do first, add brackets. Brackets never hurt, and they make your sum easier to read for others too.

## Working it out step by step

Let us follow one longer sum, the way Python does: `(4 + 6) * 3 - 8 / 2`.

1. Brackets first: `4 + 6` is `10`. Now the sum is `10 * 3 - 8 / 2`.
2. Multiplication and division, from left to right: `10 * 3` is `30`, and `8 / 2` is `4.0`. Now the sum is `30 - 4.0`.
3. Subtraction: `30 - 4.0` is `26.0`. It is a decimal, because one part of the sum (the division) gave a decimal.

```python run
print((4 + 6) * 3 - 8 / 2)
```

## Showing sums with words

A number on its own is not very helpful. `print` with commas lets you add a label that explains it:

```python run
print("Price of 5 tickets:", 5 * 1.80)
print("Each friend pays:", (36 + 12) / 3)
```

Python first works out the sum, then shows the label and the answer on one line.

## Common mistakes

**Using `x` to multiply.** `3 x 4` is not Python. Python sees a name `x` it does not know, or a syntax error. Use `*`.

```python run error
print(3 x 4)
```

**A comma instead of a dot.** `2,5` is two values, not two and a half. Write `2.5`.

**Forgetting brackets.** `10 + 20 / 2` is 20.0, not 15. If you meant "the average of 10 and 20", write `(10 + 20) / 2`.

**Writing the € or % sign in the sum.** `print(€4 + €2)` is an error. Only numbers and operators go in the sum. Put signs inside the text: `print("Total: €", 4 + 2)`.

## Your turn

```exercise
title: Minutes in a week
prompt: |
  How many minutes are there in a week? There are 7 days in a week, 24 hours in a day and 60 minutes in an hour.

  Write a program that **calculates** the answer with `*` and prints it. Do not type the answer yourself: let Python work it out.
starter: |
  # 7 days, 24 hours each, 60 minutes each
  print()
solution: |
  # 7 days, 24 hours each, 60 minutes each
  print(7 * 24 * 60)
tests: |
  check(output.strip() == "10080", "The program should print 10080. It printed: " + (output.strip() or "nothing"))
  check("10080" not in source, "Let Python calculate the answer instead of typing 10080.")
  check(source.count("*") >= 2, "Multiply the three numbers with *.")
hints:
  - "Put the calculation inside the brackets of print."
  - "Multiply all three numbers together: days, hours and minutes."
  - "print(7 * 24 * 60)"
```

```exercise
title: The school trip
prompt: |
  A school trip costs €12 per student for the bus and €8 per student for the museum ticket. 25 students go on the trip.

  Print the **total cost** of the trip for all 25 students, worked out by Python in one sum. Use brackets: first the cost per student, then times 25.
starter: |
  print()
solution: |
  print((12 + 8) * 25)
tests: |
  check(output.strip() == "500", "The total should be 500. Your program printed: " + (output.strip() or "nothing"))
  check("500" not in source, "Let Python calculate 500 instead of typing it.")
  check("(" in source.replace("print(", "", 1), "Use brackets around the cost per student, like (12 + 8).")
hints:
  - "One student costs 12 + 8. All the students cost that, times 25."
  - "Without brackets, 12 + 8 * 25 multiplies first, which only counts the museum tickets 25 times."
  - "print((12 + 8) * 25)"
```

```exercise
title: Average test score
prompt: |
  Ana scored 72, 85 and 91 in three tests. Her average is the three scores added together, divided by 3.

  Print the average, worked out by Python. Your answer should be `82.66666666666667`.
starter: |
  print(72 + 85 + 91 / 3)
solution: |
  print((72 + 85 + 91) / 3)
tests: |
  check(output.strip() == "82.66666666666667", "The average should be 82.66666666666667. Your program printed: " + (output.strip() or "nothing"))
  check("82.6" not in source, "Let Python calculate the average.")
hints:
  - "Run the starter first. Its answer, 187.33..., is too big: only 91 is divided by 3."
  - "Put brackets around the three scores so they are added first."
  - "print((72 + 85 + 91) / 3)"
```

````exercise
title: The shopping receipt
prompt: |
  Mia buys 3 notebooks at €2.50 each and 2 pens at €1.20 each. Print a little receipt with labels, like this:

  ```text
  Notebooks: 7.5
  Pens: 2.4
  Total: 9.9
  ```

  Every number must be **calculated** by Python. Use `print` with a comma between the label and the sum.
starter: |
  print("Notebooks:", 3 * 2.50)
solution: |
  print("Notebooks:", 3 * 2.50)
  print("Pens:", 2 * 1.20)
  print("Total:", 3 * 2.50 + 2 * 1.20)
tests: |
  expected = ["Notebooks: 7.5", "Pens: 2.4", "Total: 9.9"]
  check(len(output_lines) == 3, "Print three lines: notebooks, pens and total. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("9.9" not in source and "7.5" not in source and "2.4" not in source, "Let Python calculate the numbers instead of typing them.")
hints:
  - "The pens line is like the notebooks line: a label, a comma, then 2 * 1.20."
  - "The total is the two sums added together: 3 * 2.50 + 2 * 1.20. Multiplication happens first, so no brackets are needed."
  - "print(\"Total:\", 3 * 2.50 + 2 * 1.20)"
````

```quiz
- q: "What does `print(10 / 4)` show?"
  options:
    - "`2`"
    - "`2.5`"
    - "`2.0`"
  answer: 1
  explain: "Division with / gives the exact answer as a decimal: ten divided by four is two and a half."
- q: "What does `print(10 / 2)` show?"
  options:
    - "`5`"
    - "`5.0`"
    - "An error"
  answer: 1
  explain: "Division with / always gives a decimal (a float), even when the answer is a whole number. 5.0 is exactly five."
- q: "What does `print(2 + 3 * 4)` show?"
  options:
    - "`20`"
    - "`14`"
    - "`24`"
  answer: 1
  explain: "Multiplication comes before addition: 3 × 4 = 12, then 2 + 12 = 14."
- q: "Which line gives the average of 6 and 10?"
  options:
    - "`print(6 + 10 / 2)`"
    - "`print((6 + 10) / 2)`"
    - "`print(6 + (10 / 2))`"
  answer: 1
  explain: "Add the two numbers first, then divide by two. Only the brackets around 6 + 10 make Python add first."
- q: "What does `print(2,5)` show?"
  options:
    - "`2.5`"
    - "`2 5`"
    - "`25`"
  answer: 1
  explain: "A comma inside print separates two values, so Python shows the numbers 2 and 5 with a space between them. Two and a half is written 2.5."
- q: "What does `print(5 - 8)` show?"
  options:
    - "`3`"
    - "`-3`"
    - "An error, because 8 is bigger than 5"
  answer: 1
  explain: "Subtraction can go below zero. 5 - 8 is -3, like a temperature of 5 degrees that falls by 8."
```

## Key ideas

- Python's operators: `+` add, `-` subtract, `*` multiply, `/` divide.
- Whole numbers are **integers** (`int`); decimal numbers are **floats** (`float`). Decimals use a dot: `2.5`.
- Division with `/` always gives a decimal, like `5.0`.
- **Order of operations**: brackets first, then `*` and `/`, then `+` and `-`. Same rank: left to right.
- Use brackets to make something happen first, such as adding up a bill before sharing it. When in doubt, add brackets.
- Add a label with a comma: `print("Total:", 4 + 2)`.

## New words

- **Operator**: a symbol that does something with values, like `+` or `*`.
- **Integer** (`int`): a whole number, like `7` or `-3`.
- **Float** (`float`): a decimal number, like `4.5`.
- **Order of operations**: the rules that decide which part of a sum is worked out first.
- **Binary**: the way computers store everything, using only the digits 0 and 1.
