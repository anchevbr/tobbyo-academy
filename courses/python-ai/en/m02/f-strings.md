---
title: Formatting with f-strings
status: published
description: Put variables and calculations straight into text with f-strings, show money with two decimals, add thousands separators and percentages, and line text up in neat columns.
objectives:
  - "Write f-strings that put values and calculations inside text"
  - "Show numbers with a fixed number of decimals, such as :.2f for money"
  - "Use , for thousands separators and % for percentages"
  - "Line up text and numbers in columns with widths and alignment"
  - "Use the = shortcut to see the name and value of a variable"
---
So far you have built sentences from pieces: with commas in `print`, or with `+` and `str()`. Both work, but they get clumsy:

```python run
name = "Mia"
age = 12
print("Hi " + name + ", next year you will be " + str(age + 1) + ".")
```

All those quotes, plus signs and `str()` calls make it hard to read and easy to get wrong. Python has a much nicer way to put values inside text: **f-strings**.

## Your first f-string

Put the letter `f` just before the opening quotation mark. Then, inside the string, write any variable in curly brackets `{ }`:

```python run
name = "Mia"
age = 12
print(f"Hi {name}, next year you will be {age + 1}.")
```

The `f` stands for **formatted**. When Python meets an f-string, it looks at every pair of curly brackets, works out what is inside, and puts the result into the text in that place. Think of it as a form with blanks to fill in: "Hi ___, next year you will be ___." The curly brackets are the blanks.

Notice three nice things:

- You do not need `str()`. The f-string turns numbers into text by itself.
- You can put **calculations** inside the brackets, like `{age + 1}`.
- The spaces and punctuation are exactly what you type. There are no surprise extra spaces, as there are with commas in `print`.

The curly brackets `{ }` are on most keyboards next to the square brackets. Remember: round brackets `( )` call functions, square brackets `[ ]` pick parts of strings, and curly brackets `{ }` are the blanks in an f-string.

## Anything can go inside the brackets

Inside the curly brackets, you can write any Python **expression**: anything that gives a value. That includes calculations, method calls, indexing and function calls:

```python run
city = "lisbon"
temperature = 21.5
print(f"Weather in {city.title()}: {temperature} degrees")
print(f"The name has {len(city)} letters and starts with {city[0].upper()}.")
print(f"In Fahrenheit that is {temperature * 9 / 5 + 32} degrees.")
```

## Money with two decimals: :.2f

Prices need exactly two digits after the decimal point. Look at this problem:

```python run
price = 3.2
print(f"Price: €{price}")
```

It shows `€3.2`, but a price should be `€3.20`. And with a calculation, it can be worse:

```python run
total = 3 * 1.10
print(f"Total: €{total}")
```

Python shows `€3.3000000000000003`! To control how a number looks, add a colon `:` and a **format specification** after the value, inside the curly brackets. For two decimal places, use `.2f`:

```python run
price = 3.2
total = 3 * 1.10
print(f"Price: €{price:.2f}")
print(f"Total: €{total:.2f}")
```

Now you get `€3.20` and `€3.30`. Read `:.2f` as: "**f**ixed-point number, with **2** digits after the point". The number is rounded for display; the variable itself does not change.

You can choose any number of decimals:

```python run
pi = 3.14159265
print(f"{pi:.0f}")   # 3
print(f"{pi:.1f}")   # 3.1
print(f"{pi:.2f}")   # 3.14
print(f"{pi:.4f}")   # 3.1416
```

## Big numbers with separators: :,

Big numbers are hard to read without separators. Add a comma `,` in the format specification, and Python puts a comma between every group of three digits:

```python run
population = 37400000
print(f"Population of Tokyo: {population:,}")
price = 1234567.891
print(f"Price: €{price:,.2f}")
```

The second line combines both: commas between the thousands, **and** two decimals.

## Percentages: :%

A **percentage** means "out of a hundred". 0.25 is the same as 25 out of 100, or 25%. The format `%` multiplies a number by 100 and adds the percent sign. With `.0%`, there are no decimals:

```python run
correct = 18
questions = 24
score = correct / questions
print(f"Score: {score:.0%}")
print(f"Score: {score:.1%}")
```

18 out of 24 is 0.75, which shows as `75%`.

## Lining things up: width and alignment

Lists and tables look much better when the columns line up. Look at this messy timetable:

```python run
print(f"{'Paris'} {3}")
print(f"{'Amsterdam'} {12}")
```

You can give each value a **width**: the number of characters it should take up. Python fills the rest with spaces. A `<` before the width means **align to the left**, `>` means **align to the right**, and `^` means **centre**:

```python run
print(f"[{'left':<10}]")
print(f"[{'right':>10}]")
print(f"[{'centre':^10}]")
```

The square brackets in the output show where each 10-character space starts and ends.

Now the timetable, with the city names on the left in a 10-character column and the platform numbers on the right in a 4-character column:

```python run
print(f"{'Paris':<10}{3:>4}")
print(f"{'Amsterdam':<10}{12:>4}")
print(f"{'Rome':<10}{7:>4}")
```

The usual habit: **text on the left, numbers on the right**. Numbers lined up on the right are easy to compare, because the ones, tens and hundreds all stand above each other.

Width and decimals can be used together. `:>8.2f` means: a number with two decimals, right-aligned in 8 characters:

```python run
print(f"{'Bread':<10}{1.5:>8.2f}")
print(f"{'Cheese':<10}{12.75:>8.2f}")
print(f"{'Total':<10}{14.25:>8.2f}")
```

What if the text is longer than the width? Then Python simply uses more space. It never cuts your text:

```python run
print(f"[{'Rio de Janeiro':<5}]")
```

## Filling with other characters

By default the empty space is filled with spaces. Put a character **before** the alignment sign to fill with that character instead:

```python run
print(f"{'MENU':*^20}")
print(f"{7:0>3}")
```

The first line centres `MENU` in 20 characters and fills the rest with stars. The second fills the space before the 7 with zeros: `007`. Zero-filled numbers are common in ticket numbers and codes.

## The = shortcut for checking values

When you are fixing a problem, you often want to see the name and the value of a variable together. Put `=` after the name, inside the curly brackets:

```python run
speed = 28000
distance = 384400
print(f"{speed=}")
print(f"{distance // speed=}")
```

Python shows `speed=28000`, and even the calculation with its answer. It is a quick way to look inside your program while you work.

## Curly brackets in the text

If you need a real curly bracket in an f-string, write it twice, `{{` or `}}`:

```python run
print(f"In Python, f-strings use {{ and }} for blanks.")
```

## Common mistakes

**Forgetting the f.** Without the `f`, the curly brackets are just characters:

```python run
name = "Leo"
print("Hello {name}")     # forgot the f
print(f"Hello {name}")    # correct
```

**Putting a space between f and the quote.** `f "Hello"` is a `SyntaxError`. The `f` must touch the quotation mark.

**Using the same quotes inside and outside.** To write a string inside the curly brackets, use the other kind of quotes: `f"{'Paris':<10}"`, with single quotes inside double quotes.

**Forgetting the colon in the format.** `{price.2f}` is an error. The format always comes after a colon: `{price:.2f}`.

## Your turn

```exercise
title: Price label
prompt: |
  Create `product = "Flat white"` and `price = 3.2`. Use an f-string with the format `:.2f` to print:

  `Flat white: €3.20`
starter: |
  product = "Flat white"
  price = 3.2
solution: |
  product = "Flat white"
  price = 3.2
  print(f"{product}: €{price:.2f}")
tests: |
  check(output.strip() == "Flat white: €3.20", "Print exactly: Flat white: €3.20")
  check("f\"" in source or "f'" in source, "Use an f-string.")
  check(":.2f" in source, "Use the format :.2f to show two decimals.")
hints:
  - "Start the string with f: f\"...\""
  - "Put the variables in curly brackets: {product} and {price:.2f}"
  - "print(f\"{product}: €{price:.2f}\")"
```

````exercise
title: Departure board
prompt: |
  Use f-strings to print a departure board with the city names left-aligned in **10** characters, and the platform numbers right-aligned in **4** characters:

  ```text
  Paris        3
  Amsterdam   12
  ```

  Use `{city:<10}` and `{platform:>4}`. The variables are ready for the first line; set them again for the second line.
starter: |
  city = "Paris"
  platform = 3
  print(f"{city}{platform}")
solution: |
  city = "Paris"
  platform = 3
  print(f"{city:<10}{platform:>4}")
  city = "Amsterdam"
  platform = 12
  print(f"{city:<10}{platform:>4}")
tests: |
  check(output_lines == ["Paris        3", "Amsterdam   12"], "Use {city:<10} then {platform:>4} on each line.")
hints:
  - "{city:<10} puts the city on the left of a 10-character space."
  - "{platform:>4} puts the number on the right of a 4-character space."
  - "For the second line, set city = \"Amsterdam\" and platform = 12, then use the same print."
````

```exercise
title: Test score
prompt: |
  Priya got `correct = 27` answers right out of `questions = 30`. Print her result as a percentage with no decimals, using an f-string and the format `:.0%`:

  `Priya scored 90%`
starter: |
  correct = 27
  questions = 30
solution: |
  correct = 27
  questions = 30
  print(f"Priya scored {correct / questions:.0%}")
tests: |
  check(output.strip() == "Priya scored 90%", "Print exactly: Priya scored 90%")
  check(":.0%" in source, "Use the format :.0% to show a percentage.")
  check("90" not in source, "Let Python calculate the percentage.")
hints:
  - "The score is correct / questions, which is 0.9."
  - "The format .0% turns 0.9 into 90%."
  - "print(f\"Priya scored {correct / questions:.0%}\")"
```

````exercise
title: A small bill
prompt: |
  Print this bill, with the items left-aligned in 12 characters and the prices right-aligned in 7 characters with two decimals:

  ```text
  Pizza         11.50
  Lemonade       2.80
  Total         14.30
  ```

  Calculate the total from the two prices, inside the f-string.
starter: |
  pizza = 11.5
  lemonade = 2.8
solution: |
  pizza = 11.5
  lemonade = 2.8
  print(f"{'Pizza':<12}{pizza:>7.2f}")
  print(f"{'Lemonade':<12}{lemonade:>7.2f}")
  print(f"{'Total':<12}{pizza + lemonade:>7.2f}")
tests: |
  check(output_lines == ["Pizza         11.50", "Lemonade       2.80", "Total         14.30"], "Print the three lines shown: items in 12 characters on the left, prices in 7 characters on the right with 2 decimals.")
  check("14.3" not in source, "Calculate the total inside the f-string: {pizza + lemonade:>7.2f}")
hints:
  - "For the item name, use a string inside the brackets: {'Pizza':<12}"
  - "For the price: {pizza:>7.2f} means right-aligned, 7 characters, 2 decimals."
  - "Total line: print(f\"{'Total':<12}{pizza + lemonade:>7.2f}\")"
````

```quiz
- q: "What does `f\"{2.5:.2f}\"` produce?"
  options:
    - "`2.5`"
    - "`2.50`"
    - "`3`"
  answer: 1
  explain: ".2f means two digits after the decimal point."
- q: "If `price = 3.14159`, what does `print(f\"{price:.2f}\")` show?"
  options:
    - "`3.14`"
    - "`3.15`"
    - "`3.14159`"
  answer: 0
  explain: "The number is rounded to two decimals for display: 3.14."
- q: "Which f-string right-aligns `x` in a column 6 characters wide?"
  options:
    - "`f\"{x:<6}\"`"
    - "`f\"{x:>6}\"`"
    - "`f\"{x:^6}\"`"
  answer: 1
  explain: "> aligns to the right, < to the left, and ^ centres."
- q: "What happens if the text is longer than the width you asked for?"
  options:
    - "The text is cut to fit"
    - "Python uses as much space as the text needs"
    - "Python raises an error"
  answer: 1
  explain: "The width is a minimum. Python never cuts your text."
- q: "What does `print(\"Hi {name}\")` show if `name = \"Ana\"`?"
  options:
    - "`Hi Ana`"
    - "`Hi {name}`"
    - "An error"
  answer: 1
  explain: "Without the f before the quote, it is an ordinary string, and the curly brackets are shown as they are."
- q: "What does `f\"{1500000:,}\"` produce?"
  options:
    - "`1500000`"
    - "`1,500,000`"
    - "`1.5 million`"
  answer: 1
  explain: "The comma format puts a comma between every group of three digits."
```

## Key ideas

- An **f-string** starts with `f`, and puts the value of anything in `{ }` into the text: `f"Hi {name}"`.
- Inside `{ }` you can write variables, calculations and method calls. No `str()` is needed.
- After a colon comes the **format**: `:.2f` two decimals, `:,` thousands separators, `:.0%` a percentage.
- Width and alignment: `:<10` left, `:>10` right, `:^10` centre. Text left, numbers right.
- A fill character goes before the alignment: `:*^20`, `:0>3`.
- `{name=}` shows the name and the value: handy for checking your program.

## New words

- **f-string**: a string that starts with `f`, with values filled in from curly brackets.
- **Expression**: any piece of code that gives a value, such as `age + 1` or `name.upper()`.
- **Format specification**: the part after the colon in `{price:.2f}` that says how to show the value.
- **Alignment**: whether text sits on the left, on the right or in the centre of its space.
- **Percentage**: an amount out of a hundred, written with `%`.
