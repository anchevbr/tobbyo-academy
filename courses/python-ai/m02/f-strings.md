---
title: Formatting with f-strings
status: published
description: Put values inside text with f-strings, and control decimals, width, alignment and thousands separators.
objectives:
  - "Insert variables and expressions into text with f-strings"
  - "Format numbers with a fixed number of decimals and separators"
  - "Line text up in columns with width and alignment"
---
Joining text with `+` gets clumsy, and it fails with numbers. Since Python 3.6 there is a better way: the **f-string**. Put an `f` before the opening quote, and anything inside `{ }` is worked out and inserted.

```python run
name = "Ada"
age = 36
print(f"{name} is {age} years old.")
print(f"Next year she will be {age + 1}.")
print(f"Her name has {len(name)} letters.")
```

Any expression works inside the braces: arithmetic, function calls, method calls.

## Format specifications

After the expression you can add a colon and a **format specification** that controls how the value looks.

```python run
price = 7.4
print(f"{price:.2f}")        # 2 decimal places: 7.40
big = 10400000
print(f"{big:,}")             # thousands separator: 10,400,000
share = 0.256
print(f"{share:.1%}")         # as a percentage: 25.6%
```

`.2f` means "fixed-point, 2 decimals". This is the usual way to show money, because `round(7.4, 2)` would print `7.4`, not `7.40`.

## Width and alignment

A number before the type sets the **minimum width**. `<`, `>` and `^` align left, right and centre:

```python run
print(f"[{'tea':<8}]")
print(f"[{'tea':>8}]")
print(f"[{'tea':^8}]")
print(f"[{3.5:>8.2f}]")      # width 8, 2 decimals, right-aligned
```

That is how you print tidy columns:

```python run
print(f"{'Item':<12}{'Price':>8}")
print(f"{'Espresso':<12}{2.2:>8.2f}")
print(f"{'Croissant':<12}{1.8:>8.2f}")
print(f"{'Cappuccino':<12}{3.1:>8.2f}")
```

Strings inside the braces use the other kind of quote from the f-string itself (`'Item'` inside `f"..."`), so Python can tell where the f-string ends.

## A debugging shortcut

Add `=` after a name, and the f-string prints the name as well as the value. Handy when you want to see what a variable holds:

```python run
speed = 28000
hours = 384400 / speed
print(f"{speed=} {hours=:.1f}")
```

```exercise
title: Price label
prompt: |
  A café sells `item = "Flat white"` at `price = 3.2` euros. Print the label below using one f-string, with the price always shown with two decimals:

  `Flat white: €3.20`
starter: |
  item = "Flat white"
  price = 3.2
solution: |
  item = "Flat white"
  price = 3.2
  print(f"{item}: €{price:.2f}")
tests: |
  check(output.strip() == "Flat white: €3.20", "Print exactly: Flat white: €3.20")
  check("f\"" in source or "f'" in source, "Use an f-string.")
  check(":.2f" in source, "Use the format :.2f to show two decimals.")
hints:
  - "Inside the braces, `{price:.2f}` formats the price with 2 decimals."
  - "`print(f\"{item}: €{price:.2f}\")`"
```

````exercise
title: Departure board
prompt: |
  Print a two-row departure board: the destination left-aligned in a column 10 characters wide (`<10`), then the platform right-aligned in a column 4 characters wide (`>4`). The output should be:

  ```text
  Patras       3
  Thessaloniki  12
  ```

  Look at the second row. "Thessaloniki" has 12 characters, more than the 10 you asked for. A width is a minimum, so Python prints the whole name and the platform column is pushed along. Real departure boards shorten long names for exactly this reason.
starter: |
  city1, platform1 = "Patras", 3
  city2, platform2 = "Thessaloniki", 12
solution: |
  city1, platform1 = "Patras", 3
  city2, platform2 = "Thessaloniki", 12
  print(f"{city1:<10}{platform1:>4}")
  print(f"{city2:<10}{platform2:>4}")
tests: |
  check(output_lines == ["Patras       3", "Thessaloniki  12"], "Use {city:<10} then {platform:>4} on each line.")
hints:
  - "`{city1:<10}` pads the city to 10 characters."
  - "A width is a minimum: longer text is never cut, it just pushes the next column along."
````

```quiz
- q: "What does `f\"{2.5:.2f}\"` produce?"
  options:
    - "`2.5`"
    - "`2.50`"
    - "`3`"
  answer: 1
  explain: ".2f always shows exactly two decimal places."
- q: "Which f-string right-aligns `x` in a column 6 characters wide?"
  options:
    - "`f\"{x:<6}\"`"
    - "`f\"{x:^6}\"`"
    - "`f\"{x:>6}\"`"
  answer: 2
  explain: "> points to the right: the value is pushed to the right edge of the column."
- q: "What happens if the text is longer than the width you asked for?"
  options:
    - "It is cut to the width"
    - "It is printed in full"
    - "Python raises an error"
  answer: 1
  explain: "The width is a minimum. Python never cuts the value; the column just becomes wider."
```

## Key ideas

- `f"... {expression} ..."` inserts values into text.
- After a colon: `.2f` for decimals, `,` for thousands, `.1%` for percentages.
- `<`, `>` and `^` with a width align text into columns; the width is a minimum.
- `{name=}` prints the name and the value, useful for debugging.
