---
title: Types, conversion and input
status: published
description: Ask the user questions with input(), understand that input always gives text, convert between str, int and float, and read the ValueError when a conversion fails.
objectives:
  - "Ask the user for a value with input() and use the answer"
  - "Remember that input() always gives a string, even when the user types digits"
  - "Convert between str, int and float with str(), int() and float()"
  - "Recognise a ValueError and know why it happened"
  - "Build small programs that take input, process it and show output"
---
Until now, every value in your programs was written in the code. The programs did the same thing every time you ran them. Real programs are different: a calculator works with the numbers **you** type, a game asks for **your** name, a shop asks how many items **you** want.

In Module 1 you met the pattern **input → process → output**. In this lesson your programs finally get the first part: **input** from the person using them.

## Asking a question: input()

The function `input()` shows a message, called a **prompt**, then **waits** for the person to type an answer. When they press Enter, `input()` gives back what they typed, so you can store it in a variable:

```python run input
name = input("What is your name? ")
print(f"Nice to meet you, {name}!")
--- input ---
Lily
```

On this page, there is no keyboard to type into while the program runs. Instead, a box called **Program input** plays the part of the keyboard. Each line in that box is one answer, given to the `input()` calls in order. Change `Lily` to your own name in the Program input box and run the program again.

Notice the space at the end of the prompt, `"What is your name? "`. Without it, the answer would be glued to the question mark. Small details like this make a program pleasant to use.

## Several questions

Each `input()` takes the next line of the Program input box:

```python run input
name = input("Name: ")
city = input("City: ")
food = input("Favourite food: ")
print(f"{name} from {city} loves {food}.")
--- input ---
Max
Berlin
pasta
```

Python runs from top to bottom, as always: it asks the first question and waits, then the second, then the third. Only then does it print the sentence.

## input() always gives text

Here is the single most important fact in this lesson: **whatever the user types, `input()` gives back a string.** Even if they type digits!

Let us see what goes wrong. This program asks for an age and tries to add one year:

```python run input error
age = input("How old are you? ")
print(age + 1)
--- input ---
12
```

It crashes with a `TypeError`: `can only concatenate str (not "int") to str`. The user typed `12`, but `age` holds the **string** `"12"`, the two characters 1 and 2. And you cannot add the number 1 to a string.

Let us check the type:

```python run input
age = input("How old are you? ")
print(type(age).__name__)
print(age * 2)
--- input ---
12
```

The type is `str`. And `age * 2` does not give 24: it repeats the string, `1212`. For Python, `"12"` is text that just happens to contain digits, like the number on a football shirt.

## Converting text to numbers

To calculate with what the user typed, you must first **convert** the string to a number. You already know the conversion functions:

| Function | Turns a value into | Example |
|---|---|---|
| `int(x)` | a whole number | `int("42")` gives `42` |
| `float(x)` | a decimal number | `float("3.5")` gives `3.5` |
| `str(x)` | text | `str(42)` gives `"42"` |

So the fix for the age program is to wrap `input()` in `int()`:

```python run input
age = int(input("How old are you? "))
print(f"Next year you will be {age + 1}.")
--- input ---
12
```

Read `int(input("How old are you? "))` from the inside out:

1. `input(...)` asks the question and gives back the string `"12"`.
2. `int(...)` turns `"12"` into the number `12`.
3. The `=` puts the number `12` into `age`.

Now `age + 1` is a real sum, and the answer is 13.

Which one should you use, `int()` or `float()`? Think about what the user is answering:

- **Counting** something (people, tickets, nights, an age in years): use `int()`.
- **Measuring** something (a price, a weight, a temperature, a distance): use `float()`, because the answer might have a decimal point.
- A **name**, a city or a word: no conversion. Keep the string.

## A worked example: a temperature converter

Many countries measure temperature in degrees Celsius; a few, like the United States, use degrees Fahrenheit. The formula is:

> Fahrenheit = Celsius × 9 ÷ 5 + 32

Let us check it by hand for 20 degrees Celsius: 20 × 9 = 180, 180 ÷ 5 = 36, 36 + 32 = **68** degrees Fahrenheit. Now let the program do it for any temperature the user types:

```python run input
celsius = float(input("Temperature in Celsius: "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius} °C is {fahrenheit:.1f} °F")
--- input ---
20
```

This is the full **input → process → output** pattern:

1. **Input:** ask for the temperature and convert it to a number.
2. **Process:** calculate with the formula.
3. **Output:** show the result in a sentence.

Try other temperatures in the Program input box: `0` (water freezes), `100` (water boils), `37` (the human body), `-40` (a surprise!).

## When conversion fails: ValueError

What if the user types something that is not a number?

```python run error
quantity = int("twelve")
```

Python stops with a **ValueError**: `invalid literal for int() with base 10: 'twelve'`. In plain words: "I cannot turn the text 'twelve' into a whole number." Python cannot read number words; it only understands digits.

A `ValueError` means the **type** of the value was fine (it is a string, and `int()` accepts strings), but the **value** itself makes no sense for this job. Compare it with a `TypeError`, where the type itself is wrong, like adding a string and a number.

`int()` is strict in other ways too:

```python run error
print(int("3.5"))
```

`int()` only accepts text that looks like a **whole** number. For `"3.5"`, use `float()`. If you really need a whole number, convert twice: first to a float, then to an int: `int(float("3.5"))` gives `3`.

Spaces around the digits are fine, though: `int(" 42 ")` gives `42`, because `int()` ignores spaces at the ends.

In Module 7 you will learn to **catch** errors like this one, and ask the user again politely instead of crashing. For now, it is enough to recognise the error and understand it.

## Turning numbers back into text

When you build a string with `+`, numbers must be converted back into text with `str()`. In most cases, an f-string is easier, because it converts for you:

```python run
room = 101
print("Room " + str(room))   # works
print(f"Room {room}")        # easier
```

## Common mistakes

**Calculating with the string from `input()`.** `input()` gives text. Convert it with `int()` or `float()` before any maths.

**Using `int()` for prices or measurements.** If the user types `4.99`, `int(input())` crashes with a `ValueError`. Use `float()` for anything that can have decimals.

**Converting a name.** `int(input("Name: "))` crashes as soon as someone types their name. Only convert answers that are numbers.

**Forgetting a bracket.** `int(input("Age: ")` is missing the last `)`. Count them: `int(` opens one, `input(` opens another, so you need `))` at the end.

## Your turn

````exercise
title: Hotel bill
prompt: |
  Ask for the number of nights and the price per night, then print the total with two decimals. Use exactly these prompts, and this output format:

  ```text
  Nights: 3
  Price per night: 85.5
  Total: €256.50
  ```

  (The first two lines are what `input()` shows, with what the user typed.) Your program must work for **any** numbers, not just these.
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
  - "Nights are counted, so convert with int(). The price can have decimals, so convert with float()."
  - "nights = int(input(\"Nights: \")) and price = float(input(\"Price per night: \"))"
  - "Format the total with {total:.2f}."
````

```exercise
title: Fix the birthday bug
prompt: |
  This program should say how old you will be next year, but it crashes. Run it, read the error, then fix it. For the input `29`, the output should end with:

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
  - "Convert the answer with int(...) before adding."
  - "age = int(input(\"Age: \"))"
```

````exercise
title: Kilometres to miles
prompt: |
  Ask for a distance in kilometres, convert it to miles (1 kilometre is 0.621371 miles), and print the answer with one decimal:

  ```text
  Kilometres: 42.195
  That is 26.2 miles.
  ```

  (42.195 km is the length of a marathon.) The program must work for any distance.
stdin: ["42.195"]
starter: |
  km = input("Kilometres: ")
solution: |
  km = float(input("Kilometres: "))
  miles = km * 0.621371
  print(f"That is {miles:.1f} miles.")
tests: |
  check(output_lines[-1] == "That is 26.2 miles.", "For 42.195 km the last line should be: That is 26.2 miles.")
  check("That is 6.2 miles." in run_again(["10"]), "For 10 km your program should print: That is 6.2 miles.")
hints:
  - "A distance can have decimals, so convert with float()."
  - "Multiply the kilometres by 0.621371."
  - "print(f\"That is {miles:.1f} miles.\")"
````

````exercise
title: Split the bill
prompt: |
  A group of friends eats at a restaurant. Ask for the total bill and the number of people, then print what each person pays, with two decimals:

  ```text
  Total bill: 84.60
  People: 4
  Each person pays €21.15
  ```
stdin: ["84.60", "4"]
starter: |
  bill = input("Total bill: ")
  people = input("People: ")
solution: |
  bill = float(input("Total bill: "))
  people = int(input("People: "))
  print(f"Each person pays €{bill / people:.2f}")
tests: |
  check(output_lines[-1] == "Each person pays €21.15", "For 84.60 and 4 people the last line should be: Each person pays €21.15")
  check("Each person pays €10.00" in run_again(["30", "3"]), "For a bill of 30 and 3 people, your program should print: Each person pays €10.00")
hints:
  - "The bill can have decimals: float(). People are counted: int()."
  - "Each person pays bill / people."
  - "print(f\"Each person pays €{bill / people:.2f}\")"
````

```quiz
- q: "The user types `7` at `x = input()`. What is `x * 2`?"
  options:
    - "`14`"
    - "`\"77\"`"
    - "An error"
  answer: 1
  explain: "x is the string \"7\", and a string times 2 repeats it."
- q: "What does `print(int(\"12\") + float(\"0.5\"))` show?"
  options:
    - "`12.5`"
    - "`120.5`"
    - "An error"
  answer: 0
  explain: "Both strings are converted to numbers first: 12 + 0.5 is 12.5."
- q: "What does `int(\"3.5\")` do?"
  options:
    - "Returns 3"
    - "Returns 4"
    - "Raises a ValueError"
  answer: 2
  explain: "int() only accepts text that looks like a whole number. Use float(\"3.5\"), or int(float(\"3.5\")) for a whole number."
- q: "Which error does this program raise? `age = 30` then `print(\"Age: \" + age)`"
  options:
    - "ValueError"
    - "TypeError"
    - "NameError"
  answer: 1
  explain: "+ cannot join a string and a number: the types do not fit. Use str(age), or an f-string."
- q: "A program asks for the price of a jacket. Which line is best?"
  options:
    - "`price = input(\"Price: \")`"
    - "`price = int(input(\"Price: \"))`"
    - "`price = float(input(\"Price: \"))`"
  answer: 2
  explain: "A price can have decimals, like 59.99, so convert it with float(). Without a conversion, you could not calculate with it."
- q: "Which line correctly prints `Room 101`?"
  options:
    - "`print(\"Room \" + 101)`"
    - "`print(\"Room \" + str(101))`"
    - "`print(\"Room \" + int(\"101\"))`"
  answer: 1
  explain: "+ joins strings with strings, so the number must be turned into text with str(). An f-string is even simpler: f\"Room {101}\"."
```

## Key ideas

- `input("prompt")` shows the prompt, waits for the user, and gives back what they typed.
- `input()` **always** gives a string, even when the user types digits.
- Convert before calculating: `int()` for counted things, `float()` for measured things. Keep names as strings.
- `int(input(...))`: read it from the inside out.
- A **ValueError** means the text cannot be converted, like `int("twelve")` or `int("3.5")`.
- Use f-strings to turn numbers back into text easily.

## New words

- **Input**: data that comes into a program, for example from the keyboard.
- **Prompt**: the message that `input()` shows to tell the user what to type.
- **Conversion**: turning a value of one type into another type, like `int("42")`.
- **ValueError**: Python's error when a value has the right type but cannot be used, like `int("twelve")`.
