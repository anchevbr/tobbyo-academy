---
title: Your first program
status: published
description: Write programs that print text, understand strings and quotation marks, and print several values on one line.
objectives:
  - "Use print() to show text and numbers"
  - "Know what a string is and why it needs quotation marks"
  - "Print several values on one line, and print empty lines"
---
A program is a list of instructions that a computer follows, one after another, from top to bottom. Your first instruction is the one almost every programmer starts with: showing some text on the screen.

## print()

`print` is a **function**: a named piece of behaviour that you can use. To use (or *call*) it, write its name followed by round brackets, and put what you want to show inside them.

```python run
print("Welcome aboard.")
print("Systems are online.")
print("Have a nice flight!")
```

Each `print` shows one line, and the lines appear in the order the instructions are written. Try swapping two lines and running the cell again.

## Strings: text in quotation marks

Text in a program is called a **string** (a string of characters). Strings go inside quotation marks, so Python knows where the text starts and ends. You can use double quotes `"..."` or single quotes `'...'`; they work the same.

```python run
print("Double quotes work.")
print('Single quotes work too.')
print("It's easy to put an apostrophe inside double quotes.")
```

Without quotes, Python thinks the words are names of things in your program, and it complains that it does not know them. You will meet that error in the next lesson.

## Printing numbers

Numbers do not need quotes. Python understands them as numbers, and can even calculate with them before printing:

```python run
print(42)
print(3.5)
print(2 + 3)
print("2 + 3")
```

Look at the last two lines carefully. `2 + 3` is a calculation, so Python prints `5`. `"2 + 3"` is a string, so Python prints it exactly as written.

## Several values on one line

Give `print` several values separated by commas, and it prints them on one line with a space between each:

```python run
print("Score:", 10)
print("Level", 3, "of", 10)
print()
print("The empty print() above made a blank line.")
```

````exercise
title: A three-line ticket
prompt: |
  Write a program that prints this ticket, exactly as shown, on three lines:

  ```text
  TOBBYO RAIL
  From: Athens
  To: Thessaloniki
  ```
starter: |
  print("TOBBYO RAIL")
solution: |
  print("TOBBYO RAIL")
  print("From: Athens")
  print("To: Thessaloniki")
tests: |
  check(len(output_lines) >= 1 and output_lines[0] == "TOBBYO RAIL", "The first line should be: TOBBYO RAIL")
  check(len(output_lines) == 3, "Print exactly three lines. Your program printed {}.".format(len(output_lines)))
  check(output_lines[1] == "From: Athens", "The second line should be: From: Athens")
  check(output_lines[2] == "To: Thessaloniki", "The third line should be: To: Thessaloniki")
hints:
  - "You need one print() for each line."
  - "Copy the spacing exactly: one space after each colon."
````

```exercise
title: Mixing text and numbers
prompt: |
  Use **one** `print` with commas to show this line:

  `Seats left: 12`

  Write the number `12` as a number, not inside the quotes.
starter: |
  print()
solution: |
  print("Seats left:", 12)
tests: |
  check(output.strip() == "Seats left: 12", "The output should be exactly: Seats left: 12")
  check('12"' not in source and "12'" not in source, "Pass 12 as a number, outside the quotation marks.")
hints:
  - "Put two values inside print, separated by a comma: a string and a number."
  - "`print(\"Seats left:\", 12)` — print adds the space for you."
```

```quiz
- q: "What does `print(\"5 + 5\")` show?"
  options:
    - "`10`"
    - "`5 + 5`"
    - "An error"
  answer: 1
  explain: "The quotation marks make it a string, so Python prints the text exactly as it is written. Without quotes, `print(5 + 5)` would show 10."
- q: "What does `print(\"A\", \"B\", 3)` show?"
  options:
    - "`AB3`"
    - "`A B 3`"
    - "`A, B, 3`"
  answer: 1
  explain: "When you give print several values separated by commas, it prints them separated by single spaces."
- q: "Which of these is a string?"
  options:
    - "`7`"
    - "`print`"
    - "`'7'`"
  answer: 2
  explain: "Anything inside quotation marks is a string, even if it looks like a number."
```

## Key ideas

- A program runs its instructions from top to bottom.
- `print(...)` shows values; each call prints one line.
- Text goes in quotation marks and is called a string. Numbers do not need quotes.
- Commas inside `print` show several values, separated by spaces.
