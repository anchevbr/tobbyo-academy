---
title: Your first program
status: published
description: Show text and numbers with print(), learn what strings are, join and repeat text, and avoid the most common beginner mistakes.
objectives:
  - "Use print() to show text and numbers"
  - "Explain what a string is and why it needs quotation marks"
  - "Tell the difference between the number 7 and the string \"7\""
  - "Show several values on one line, and make empty lines"
  - "Join text with + and repeat text with *"
---
In the last lesson you saw that a program is a list of instructions. Now you will write your own. You will use one instruction more than any other in this module: `print`, which shows something on the screen.

## print(): the instruction that shows things

Here is a complete Python program:

```python run
print("Hello, world!")
```

It has one instruction. Let us take it apart, piece by piece:

- `print` is the name of the instruction. It means "show this on the screen".
- The round brackets `( )` come straight after the name. They hold the thing you want to show.
- `"Hello, world!"` is the text to show. The quotation marks `" "` mark where the text starts and where it ends.

You can think of `print` as a machine with one job. You put something into its brackets, like putting a letter into an envelope, and the machine shows it on the screen.

In Python, an instruction like `print` is called a **function**. A function is a named action that you can use whenever you want. Using a function is called **calling** it. To call a function, you write its name and then round brackets. You will meet many other functions later, and you will even write your own.

> **Why "Hello, world!"?** For more than fifty years, programmers have started learning each new programming language by making it print "Hello, world!". Now you are part of that tradition.

## One print, one line

Each `print` shows one line. If you call `print` three times, you get three lines, in the same order as the code:

```python run
print("Welcome on board.")
print("Please fasten your seat belt.")
print("We hope you enjoy the flight.")
```

Change the text between the quotation marks, add a fourth `print` line, and run it again.

## Strings: text in quotation marks

A piece of text in a program is called a **string**. The name comes from the idea of a string of letters, one after another, like beads on a string. `"Hello"` is a string. `"I like pizza"` is a string. Even `"7"` and `" "` (a single space) are strings.

Strings always go inside **quotation marks**. The quotation marks are like the speech bubble in a comic: they show exactly where the words start and end. You can use double quotes `"` or single quotes `'`. Both work the same:

```python run
print("Double quotes work.")
print('Single quotes work too.')
```

The only rule is that a string must start and end with the **same** kind of quote. `"Hello'` is not allowed.

Why have both kinds? Because sometimes the text itself contains a quote. An apostrophe, as in "it's", is the same character as a single quote. If you put it inside a string made with single quotes, Python thinks the string ends there. Use double quotes around it instead:

```python run
print("It's a sunny day.")
print('She said "Hello!" and smiled.')
```

The first line uses double quotes outside, so the apostrophe inside is safe. The second line does the opposite: single quotes outside, so the double quotes inside are safe.

## Why do strings need quotes?

What happens if you forget the quotation marks? Try it:

```python run error
print(Hello)
```

Python shows an error ending in `NameError: name 'Hello' is not defined`. Without quotes, Python does not see the text "Hello". It thinks `Hello` is the **name** of something in your program, like the name `print`. It looks for something called `Hello`, finds nothing, and stops.

So the quotation marks tell Python: "This is not a name or an instruction. This is just text. Show it exactly as it is."

## Numbers do not need quotes

Numbers are different. Python understands numbers by itself, so you write them without quotation marks:

```python run
print(42)
print(3.5)
print(-10)
```

Notice that decimal numbers use a **dot**, not a comma: `3.5`, not `3,5`. You will see why in a moment.

Python can also calculate before it prints. Look at the difference between these two lines, then run them:

```python run
print(2 + 3)
print("2 + 3")
```

The first line has no quotes, so `2 + 3` is a calculation. Python works it out and shows `5`. The second line has quotes, so `"2 + 3"` is just a string of five characters, and Python shows it exactly as written: `2 + 3`.

This is a very important idea: **the number `7` and the string `"7"` are different things**. The number 7 is an amount: you can add it, double it, share it. The string `"7"` is just the picture of the character 7, like the 7 printed on a bus or on a shirt. You cannot do maths with a picture.

## Several values in one print

You can give `print` several values at once. Separate them with commas, and `print` shows them all on one line, with a space between each one:

```python run
print("Score:", 10)
print("Level", 3, "of", 10)
print("Tickets:", 2, "Price:", 8.5)
```

This is how you mix text and numbers in one line. In `print("Score:", 10)`, the first value is the string `"Score:"` and the second is the number `10`. `print` puts a space between them for you, so the output is `Score: 10`.

Now you can see why decimal numbers use a dot. A comma inside `print` separates values:

```python run
print(2.5)
print(2,5)
```

The first line shows the number two and a half. The second line shows two separate numbers, `2` and `5`, with a space between them. A small comma makes a big difference!

## Empty lines

Calling `print` with nothing inside the brackets shows an empty line. It is useful to make output easier to read, like the gap between paragraphs in a letter:

```python run
print("Shopping list")
print()
print("Milk")
print("Bread")
print("Apples")
```

## Joining strings with +

You can join two strings into one with the plus sign `+`. This is called **joining** or **concatenation**. Think of it as gluing pieces of text together, end to end:

```python run
print("ice" + "cream")
print("sun" + "flower")
print("Good" + " " + "night")
```

Notice that `+` does not add a space by itself. `"ice" + "cream"` gives `icecream`. If you want a space, you must add it yourself, as in the third line, where `" "` is a string with one space inside.

Now a puzzle. What does this show?

```python run
print(3 + 4)
print("3" + "4")
```

The first line adds two numbers and shows `7`. The second line joins two strings, the picture of a 3 and the picture of a 4, and shows `34`. The same `+` sign does different things for numbers and for strings: it **adds** numbers and it **joins** strings.

What happens if you try to join a string and a number?

```python run error
print("I am " + 10 + " years old")
```

Python stops with a `TypeError`. It does not know whether you want to add or to join, so it refuses to guess. For now, there are two easy fixes: write the number as a string, `"10"`, or use commas instead of `+`, which `print` is happy to mix:

```python run
print("I am " + "10" + " years old")
print("I am", 10, "years old")
```

## Repeating strings with *

The star `*` means "times" in Python. With a string and a number, it repeats the string that many times:

```python run
print("ha" * 3)
print("-" * 20)
print("=" * 5, "RESULTS", "=" * 5)
```

`"-" * 20` makes a line of twenty dashes. This is a quick way to draw lines and borders in your output, like the line under the title of a receipt.

## Common mistakes

These are the mistakes almost everyone makes in their first week. Seeing them now will save you time later.

**A missing quotation mark.** Every string needs a quote at the start and at the end. Without the end quote, Python does not know where the text stops:

```python run error
print("Hello)
```

The error is a `SyntaxError`, which means "I cannot read this line". Python points at the place where it got confused.

**A missing bracket.** Every `(` needs a matching `)`:

```python run error
print("Hello"
```

**Curly quotes.** Word processors and some websites turn straight quotes `"` into curly ones `“ ”`. They look almost the same, but Python only accepts straight quotes. If you copy code from a document and get a strange `SyntaxError`, check the quotation marks.

**A capital letter in print.** `Print` and `PRINT` are not the same as `print`. Python only knows `print`.

## Your turn

````exercise
title: A train ticket
prompt: |
  Write a program that prints this ticket, exactly as shown, on three lines:

  ```text
  TOBBYO RAIL
  From: London
  To: Paris
  ```
starter: |
  print("TOBBYO RAIL")
solution: |
  print("TOBBYO RAIL")
  print("From: London")
  print("To: Paris")
tests: |
  check(len(output_lines) >= 1 and output_lines[0] == "TOBBYO RAIL", "The first line should be: TOBBYO RAIL")
  check(len(output_lines) == 3, "Print exactly three lines. Your program printed {}.".format(len(output_lines)))
  check(output_lines[1] == "From: London", "The second line should be: From: London   Yours was: " + output_lines[1])
  check(output_lines[2] == "To: Paris", "The third line should be: To: Paris   Yours was: " + output_lines[2])
hints:
  - "You need one print() for each line, so three print lines in total."
  - "Copy the spacing exactly: one space after each colon."
  - "The last two lines are print(\"From: London\") and print(\"To: Paris\")."
````

```exercise
title: Mixing text and numbers
prompt: |
  Use **one** `print` with a comma to show this line:

  `Seats left: 12`

  Write `12` as a number, outside the quotation marks.
starter: |
  print()
solution: |
  print("Seats left:", 12)
tests: |
  check(output.strip() == "Seats left: 12", "The output should be exactly: Seats left: 12   Your program printed: " + output.strip())
  check('12"' not in source and "12'" not in source, "Give 12 to print as a number, outside the quotation marks.")
  check(source.count("print") == 1, "Use only one print for this exercise.")
hints:
  - "Put two values inside the brackets, separated by a comma: a string and a number."
  - "The string is \"Seats left:\" and the number is 12. print adds the space between them."
  - "print(\"Seats left:\", 12)"
```

```exercise
title: Glue a full name
prompt: |
  Use `+` to join the first name `"Mia"`, a space, and the last name `"Lopez"`, so that the program prints:

  `Mia Lopez`

  Use **three** strings joined with `+`: the first name, a string with one space, and the last name.
starter: |
  print("Mia" + "Lopez")
solution: |
  print("Mia" + " " + "Lopez")
tests: |
  check(output.strip() == "Mia Lopez", "The output should be: Mia Lopez   Your program printed: " + output.strip())
  check(source.count("+") >= 2, "Join the three strings with + (you need two plus signs).")
hints:
  - "Right now the two names are glued with no space in between."
  - "A space is a string too: \" \" (a quote, a space, a quote)."
  - "print(\"Mia\" + \" \" + \"Lopez\")"
```

````exercise
title: A box for a title
prompt: |
  Use `*` to repeat a character, and print this little title box:

  ```text
  ********************
  MY GAME
  ********************
  ```

  Each line of stars has exactly 20 stars. Make them with `"*" * 20`, not by typing 20 stars.
starter: |
  print("MY GAME")
solution: |
  print("*" * 20)
  print("MY GAME")
  print("*" * 20)
tests: |
  expected = ["*" * 20, "MY GAME", "*" * 20]
  check(len(output_lines) == 3, "Print exactly three lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("* 20" in source or "*20" in source, "Make the lines with \"*\" * 20 instead of typing the stars.")
hints:
  - "You need three print lines: stars, the title, stars."
  - "\"*\" * 20 makes a string of twenty stars."
  - "The first and the last lines are both: print(\"*\" * 20)"
````

```quiz
- q: "What does `print(\"5 + 5\")` show?"
  options:
    - "`10`"
    - "`5 + 5`"
    - "An error"
  answer: 1
  explain: "The quotation marks make it a string, so Python shows the text exactly as written. Without quotes, print(5 + 5) would show 10."
- q: "What does `print(\"A\", \"B\", 3)` show?"
  options:
    - "`AB3`"
    - "`A B 3`"
    - "`A, B, 3`"
  answer: 1
  explain: "When you give print several values separated by commas, it shows them on one line with one space between each."
- q: "What does `print(\"3\" + \"4\")` show?"
  options:
    - "`7`"
    - "`34`"
    - "`3 4`"
  answer: 1
  explain: "With strings, + joins them end to end: the text 3 followed by the text 4 is 34. With numbers, 3 + 4 would be 7."
- q: "Which of these is a string?"
  options:
    - "`7`"
    - "`print`"
    - "`'7'`"
  answer: 2
  explain: "Anything inside quotation marks is a string, even if it looks like a number."
- q: "What does `print(\"-\" * 4)` show?"
  options:
    - "`----`"
    - "`-4`"
    - "`- - - -`"
  answer: 0
  explain: "A string times a number repeats the string that many times, with nothing in between."
- q: "Why does `print(Hello)` (without quotes) give an error?"
  options:
    - "Because Hello has a capital letter"
    - "Because without quotes Python thinks Hello is the name of something, and nothing has that name"
    - "Because print can only show numbers"
  answer: 1
  explain: "Quotes turn words into text. Without them, Python looks for something named Hello, finds nothing, and reports a NameError."
```

## Key ideas

- `print(...)` shows what is inside its brackets. Each call shows one line.
- Text in a program is a **string**. Strings go inside quotation marks, `"..."` or `'...'`.
- Numbers do not need quotes, and decimals use a dot: `3.5`.
- The number `7` and the string `"7"` are different: you can calculate with the number, not with the string.
- Commas inside `print` show several values on one line, separated by spaces. `print()` shows an empty line.
- `+` adds numbers and joins strings. `*` repeats a string.

## New words

- **Function**: a named action you can use, like `print`.
- **Call**: to use a function, by writing its name and round brackets, such as `print("Hi")`.
- **String**: a piece of text, written inside quotation marks.
- **Concatenation**: joining strings end to end with `+`.
- **SyntaxError**: Python's message when it cannot read a line, for example because a quote or a bracket is missing.
- **NameError**: Python's message when it meets a name it does not know.
- **TypeError**: Python's message when an action does not work with that kind of value, like joining a string and a number with `+`.
