---
title: Types, conversion and input
status: published
description: Read what the user types with input(), convert text to numbers and back, and handle the errors that conversion can cause.
objectives:
  - "Ask the user for input with input()"
  - "Convert between str, int and float"
  - "Recognise and avoid the most common type mistakes"
---
So far every value has been written into the program. Real programs react to the person using them. The `input()` function pauses, shows a prompt and waits for the user to type a line.

## Reading input

```python run input
name = input("What is your name? ")
print(f"Welcome aboard, {name}.")
--- input ---
Ada
```

In this course, the **Program input** box plays the part of the keyboard: each line in it answers one `input()` call, in order. Change the name and run it again.

## input() always gives you text

This is the most important fact in this lesson. Whatever the user types, even digits, `input()` returns a **string**:

```python run input
age = input("Age: ")
print(type(age))
print(age + age)    # joins text: not what you wanted
--- input ---
36
```

To do arithmetic you must **convert** the text to a number first:

```python run input
age = int(input("Age: "))
print(f"In ten years you will be {age + 10}.")
--- input ---
36
```

## The conversion functions

| Function | Converts to | Example |
|---|---|---|
| `int(x)` | whole number | `int("42")` → `42` |
| `float(x)` | decimal number | `float("3.5")` → `3.5` |
| `str(x)` | text | `str(42)` → `"42"` |

```python run
print(int("42") + 1)
print(float("2.5") * 2)
print("Room " + str(101))
print(int(float("3.7")))   # text with a decimal point: float first, then int
```

## When conversion fails

If the text does not look like a number, conversion fails with a `ValueError`. Run this and read the message:

```python run error
quantity = int("twelve")
```

`int("3.5")` fails too, because `int()` expects whole-number text. Later in the course you will learn to catch these errors and ask the user again. For now, notice how precise Python's message is: it tells you exactly which text it could not convert.

````exercise
title: Hotel bill
prompt: |
  Ask for the number of nights and the price per night, then print the total with two decimals. Use exactly these prompts, and this output format:

  ```text
  Nights: 3
  Price per night: 85.5
  Total: €256.50
  ```

  (The first two lines are what `input()` shows, including what the user typed.) Your program must work for any numbers, not just these.
stdin: ["3", "85.5"]
starter: |
  nights = input("Nights: ")
solution: |
  nights = int(input("Nights: "))
  price = float(input("Price per night: "))
  total = nights * price
  print(f"Total: €{total:.2f}")
tests: |
  check(output_lines[-1] == "Total: €256.50", "The last line should be: Total: €256.50")
  again = run_again(["2", "100"])
  check("Total: €200.00" in again, "With 2 nights at 100, your program should print Total: €200.00. Make sure you use the values that were typed in.")
hints:
  - "Convert each answer: `int(input(...))` for nights, `float(input(...))` for the price."
  - "Format the total with `{total:.2f}`."
````

```exercise
title: Fix the birthday bug
prompt: |
  This program is supposed to say how old you will be next year, but it crashes. Run it, read the error, then fix it. For the input `29` the output should end with:

  `Next year you will be 30.`
stdin: ["29"]
starter: |
  age = input("Age: ")
  print(f"Next year you will be {age + 1}.")
solution: |
  age = int(input("Age: "))
  print(f"Next year you will be {age + 1}.")
tests: |
  check(output_lines[-1] == "Next year you will be 30.", "For age 29 the last line should be: Next year you will be 30.")
  check("Next year you will be 41." in run_again(["40"]), "Your program should work for any age.")
hints:
  - "The error is a TypeError: Python cannot add the number 1 to the text \"29\"."
  - "Convert the answer with `int(...)` before adding."
```

```quiz
- q: "The user types `7` at `x = input()`. What is `x * 2`?"
  options:
    - "`14`"
    - "`\"77\"`"
    - "An error"
  answer: 1
  explain: "x is the string \"7\", and multiplying a string by 2 repeats it."
- q: "What does `int(\"3.5\")` do?"
  options:
    - "Returns 3"
    - "Returns 4"
    - "Raises a ValueError"
  answer: 2
  explain: "int() only accepts whole-number text. Use int(float(\"3.5\")) if you need to."
- q: "Which line correctly prints `Room 101`?"
  options:
    - "`print(\"Room \" + 101)`"
    - "`print(\"Room \" + str(101))`"
    - "`print(\"Room \" + int(\"101\"))`"
  answer: 1
  explain: "+ joins strings with strings, so the number must be converted with str(). An f-string is even simpler: f\"Room {101}\"."
```

## Key ideas

- `input(prompt)` waits for a line of text and returns it as a **string**.
- Convert with `int()`, `float()` and `str()` before doing arithmetic or joining.
- Text that is not a number raises a `ValueError` when converted.
