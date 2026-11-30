---
title: "Variables: giving values names"
status: published
description: Store values in variables, use them in calculations and text, choose clear names, and understand what the = sign really does in Python.
objectives:
  - "Create a variable with = and use its value later"
  - "Read an assignment correctly: the right side first, then the name on the left"
  - "Use variables so that a number is written only once"
  - "Choose clear names that follow Python's rules"
---
At the end of Module 1, the numbers `384400` and `28000` appeared again and again in the mission briefing. If mission control changed the speed of the rocket, you would have to find every `28000` in the program and change each one. Miss one, and the briefing would be wrong.

Programmers solve this problem with one of the most important ideas in programming: **variables**.

## Labelled boxes

Imagine a row of boxes on a shelf. Each box has a **label** on the front, and something inside. A box labelled "pencils" holds pencils. When you need a pencil, you do not search the whole room: you look for the label.

A **variable** is like a labelled box in the computer's memory:

- the **name** of the variable is the label,
- the **value** of the variable is what is inside.

Here is how you make a variable in Python:

```python run
speed = 28000
print(speed)
```

The first line creates a variable called `speed` and puts the value `28000` in it. The second line asks for the value with the label `speed`, and `print` shows it: `28000`. Notice that `print(speed)` has **no quotation marks**. You want the value inside the box, not the word "speed".

## Assignment: the = sign

A line like `speed = 28000` is called an **assignment**: it assigns a value to a name.

Be careful: in maths, `=` means "is equal to". In Python, `=` means something different. It is an instruction: **"put the value on the right into the box with the name on the left."** You can read `speed = 28000` as "let speed be 28000", or "speed gets 28000".

Python always does an assignment in this order:

1. First, it works out the **right side**, whatever is after the `=`.
2. Then it puts that result into the variable named on the **left side**.

So the right side can be a calculation:

```python run
minutes_in_a_day = 24 * 60
print(minutes_in_a_day)
```

Python first calculates `24 * 60`, which is `1440`, and then puts `1440` into the box labelled `minutes_in_a_day`.

The name always goes on the left. `28000 = speed` is not allowed: you cannot put a box inside a number!

## Using variables

Once a variable exists, you can use its name anywhere you could write its value. Python replaces the name with the value inside the box:

```python run
distance = 384400
speed = 28000
print("Distance:", distance)
print("Speed:", speed)
print("Full hours of flight:", distance // speed)
print("Kilometres left:", distance % speed)
```

When Python reaches `distance // speed`, it looks inside the two boxes, finds `384400` and `28000`, and calculates `384400 // 28000`, which is `13`.

Now for the magic. Change `speed = 28000` to `speed = 40000` in the cell above and run it again. **Every** line that uses `speed` now uses the new value. You changed one number in one place, and the whole program followed. That is the main reason variables exist.

## Variables can hold text too

A variable can hold any kind of value: whole numbers, decimals, strings, and many more kinds you will meet later.

```python run
city = "Tokyo"
temperature = 18.5
print("Weather in", city)
print("Temperature:", temperature, "degrees")
```

Compare these two lines carefully:

```python run
city = "Tokyo"
print(city)      # the value inside the box: Tokyo
print("city")    # just the word city, because of the quotes
```

With quotation marks, `"city"` is a string: four letters, shown exactly as they are. Without quotation marks, `city` is a name: Python looks inside the box and shows what it finds, `Tokyo`.

## Variables make programs easier to read

Compare two programs that calculate the same thing. First, without variables:

```python run
print(3 * 4.50 + 2 * 1.20)
```

What is it calculating? It is hard to say. Now with variables:

```python run
sandwich_price = 4.50
juice_price = 1.20
sandwiches = 3
juices = 2
total = sandwiches * sandwich_price + juices * juice_price
print("Total:", total)
```

It is longer, but you can read it almost like a sentence: "the total is the number of sandwiches times the sandwich price, plus the number of juices times the juice price." Good variable names explain the program to the next person who reads it, and that person is often you, a few weeks later.

## Rules for names

Python has a few strict rules for variable names:

- A name can contain **letters**, **digits** and the **underscore** `_`.
- A name **cannot start with a digit**. `2nd_place` is not allowed; `second_place` is.
- A name **cannot contain spaces**. `total price` is two names, not one. Use `total_price`.
- A name cannot be one of Python's own **keywords**, the special words of the language, such as `if`, `for` and `while`. You will meet them in the next modules.

And one more rule that catches many beginners: **names are case-sensitive.** `score`, `Score` and `SCORE` are three different variables, just like `print` and `Print` were different in Module 1.

## Habits for good names

The rules say what is **allowed**. Good habits make your code **easy to read**:

- **Say what the value is.** `price`, `seats_left`, `city` are clear. `x`, `a2`, `thing` tell the reader nothing.
- **Use lowercase words joined with underscores.** This style is called **snake_case**, because the words look like a snake lying on the ground: `total_price`, `minutes_in_a_day`. It is the usual style in Python.
- **Add the unit when it helps.** `distance_km` and `time_hours` say what the numbers mean.
- **Do not reuse the names of Python's functions.** After `print = 5`, the box labelled `print` holds the number 5, and the real `print` function is gone until you run the program again from the start.

```python run
seats_left = 12          # clear
total_price_eur = 9.50   # clear, with the unit
x = 12                   # allowed, but what is x?
print(seats_left, total_price_eur, x)
```

## Following a program step by step

When a program has several variables, it helps to follow it line by line, writing down what is in each box. Let us follow this program:

```python run
apples = 6
pears = 4
fruit = apples + pears
apples = 10
print(fruit)
```

| Line | What happens | apples | pears | fruit |
|---|---|---|---|---|
| 1 | put 6 in `apples` | 6 | | |
| 2 | put 4 in `pears` | 6 | 4 | |
| 3 | work out 6 + 4, put 10 in `fruit` | 6 | 4 | 10 |
| 4 | put 10 in `apples` | 10 | 4 | 10 |
| 5 | show `fruit` | | | **10** |

Did you expect 14? Line 3 worked out `apples + pears` **at that moment**, when `apples` was 6, and put the result, 10, into `fruit`. Changing `apples` later, on line 4, does not go back and change `fruit`. A variable holds a value, not a formula.

A table like this is called a **trace table**. Programmers use them to understand tricky code. You will use one again in the next lesson.

## Common mistakes

**Using a variable before creating it.** Python runs from top to bottom. If you use a name before the line that creates it, the box does not exist yet:

```python run error
print(total)
total = 25
```

The error is `NameError: name 'total' is not defined`. Move the assignment above the `print`.

**Spelling the name differently.** `seats_left` and `seat_left` are different names. If you create one and use the other, you get a `NameError`. The same happens with capital letters.

**Quotation marks around a variable name.** `print("price")` shows the word price, not the value. Remove the quotes to get the value.

**Writing the assignment backwards.** `5 = apples` is a `SyntaxError`. The name always goes on the left.

```python run error
5 = apples
```

**Spaces in names.** `my score = 10` is a `SyntaxError`. Write `my_score = 10`.

## Your turn

````exercise
title: Café order total
prompt: |
  At a café, a coffee costs 3 euros and a pastry costs 2 euros. The prices are already stored in variables.

  1. Create a variable `coffees` with the value `4`.
  2. Create a variable `pastries` with the value `3`.
  3. Create a variable `total` that **calculates** the cost of the whole order from the four variables.
  4. Print the line:

  ```text
  Total: 18
  ```
starter: |
  coffee_price = 3
  pastry_price = 2
solution: |
  coffee_price = 3
  pastry_price = 2
  coffees = 4
  pastries = 3
  total = coffees * coffee_price + pastries * pastry_price
  print("Total:", total)
tests: |
  check(defined("coffees") and coffees == 4, "Create a variable called coffees with the value 4.")
  check(defined("pastries") and pastries == 3, "Create a variable called pastries with the value 3.")
  check(defined("total"), "Create a variable called total.")
  check(total == 18, "total should be 18, the price of 4 coffees and 3 pastries. It is {}.".format(total))
  check("18" not in source, "Let Python calculate the total instead of typing 18.")
  check(output.strip() == "Total: 18", "Print exactly: Total: 18")
hints:
  - "Each coffee costs coffee_price, so 4 coffees cost coffees * coffee_price."
  - "Add the cost of the coffees and the cost of the pastries."
  - "total = coffees * coffee_price + pastries * pastry_price"
````

````exercise
title: A trip to Rome
prompt: |
  A train ticket to Rome costs `45` euros, and a night in a hotel costs `70` euros. Sam travels with friends.

  Create these variables: `people = 3`, `nights = 2`, `ticket_price = 45` and `hotel_price = 70`.
  Then create `total` with the cost for everyone: each person needs a ticket, and the group pays the hotel for each night (one room for the whole group).
  Print:

  ```text
  Total cost: 275
  ```

  Then change `people` to 4 and run the program again: the total should change by itself.
starter: |
  people = 3
solution: |
  people = 3
  nights = 2
  ticket_price = 45
  hotel_price = 70
  total = people * ticket_price + nights * hotel_price
  print("Total cost:", total)
tests: |
  check(defined("nights") and nights == 2 and defined("ticket_price") and ticket_price == 45 and defined("hotel_price") and hotel_price == 70, "Create nights = 2, ticket_price = 45 and hotel_price = 70.")
  check(defined("total"), "Create a variable called total.")
  check(total == people * ticket_price + nights * hotel_price, "total should be people times the ticket price, plus nights times the hotel price.")
  check(output.strip() == "Total cost: {}".format(total), "Print: Total cost: followed by the total.")
  check("275" not in source, "Let Python calculate 275.")
hints:
  - "Tickets: people * ticket_price. Hotel: nights * hotel_price."
  - "Add the two together and store the result in total."
  - "print(\"Total cost:\", total)"
````

````exercise
title: A profile card
prompt: |
  Store information about a person in variables, then print a profile card that **uses the variables**, not typed-in values:

  ```text
  Name: Zara
  City: Toronto
  Age: 14
  In 5 years: 19
  ```

  Create the variables `name = "Zara"`, `city = "Toronto"` and `age = 14`. The last line must be calculated from `age`.
starter: |
  name = "Zara"
solution: |
  name = "Zara"
  city = "Toronto"
  age = 14
  print("Name:", name)
  print("City:", city)
  print("Age:", age)
  print("In 5 years:", age + 5)
tests: |
  check(defined("city") and city == "Toronto" and defined("age") and age == 14, "Create city = \"Toronto\" and age = 14.")
  check(output_lines == ["Name: Zara", "City: Toronto", "Age: 14", "In 5 years: 19"], "The card should be the four lines shown.")
  check("19" not in source and "\"Zara\")" not in source, "Use the variables in your print lines, and calculate 19 from age.")
hints:
  - "print(\"Name:\", name) shows the label and the value inside the box name."
  - "The last line calculates the age in 5 years: age + 5."
  - "Do not put quotation marks around the variable names in print."
````

```exercise
title: Fix the names
prompt: |
  This program has three mistakes with variable names. Fix them so that it prints `Score: 30`.
starter: |
  first score = 10
  2nd_score = 20
  total = first_score + second_score
  print("Score:", Total)
solution: |
  first_score = 10
  second_score = 20
  total = first_score + second_score
  print("Score:", total)
tests: |
  check(output.strip() == "Score: 30", "The program should print: Score: 30")
hints:
  - "A name cannot contain a space: first score should be first_score."
  - "A name cannot start with a digit. Line 3 already uses the name second_score."
  - "Names are case-sensitive: Total and total are different names."
```

```quiz
- q: "What does `price = 4 * 2` do?"
  options:
    - "It checks whether price is equal to 4 * 2"
    - "It works out 4 * 2 and puts 8 into the variable price"
    - "It shows 8 on the screen"
  answer: 1
  explain: "An assignment works out the right side first, then puts the result into the variable named on the left. Nothing is shown until you print it."
- q: "After `city = \"Paris\"`, what does `print(\"city\")` show?"
  options:
    - "`Paris`"
    - "`city`"
    - "An error"
  answer: 1
  explain: "With quotation marks, \"city\" is just a string of four letters. To show the value, write print(city) without quotes."
- q: "Which of these is a valid variable name?"
  options:
    - "`2nd_place`"
    - "`total price`"
    - "`total_price`"
  answer: 2
  explain: "Names cannot start with a digit or contain spaces. Underscores join words."
- q: "What does this print? `a = 3`, then `b = a + 1`, then `a = 10`, then `print(b)`."
  options:
    - "`4`"
    - "`11`"
    - "`10`"
  answer: 0
  explain: "b got its value, 4, when that line ran. Changing a afterwards does not change b."
- q: "Why do programmers use variables instead of typing the same number many times?"
  options:
    - "Because Python cannot use the same number twice"
    - "So that a change in one place updates the whole program, and the code is easier to read"
    - "Because variables make the program run faster"
  answer: 1
  explain: "One value, one name, one place to change it. And a good name explains what the value means."
- q: "What happens when you run `print(score)` on line 1 and `score = 0` on line 2?"
  options:
    - "It prints 0"
    - "A NameError, because score does not exist yet when line 1 runs"
    - "It prints score"
  answer: 1
  explain: "Python runs from top to bottom. On line 1, there is no box labelled score yet."
```

## Key ideas

- A **variable** is a name for a value, like a label on a box.
- `name = value` is an **assignment**: Python works out the right side first, then puts the result into the variable on the left.
- Use a variable's name without quotes to get its value. With quotes it is just text.
- A variable holds a **value**, not a formula. Later changes to other variables do not change it.
- Names: letters, digits and `_`; no spaces; not starting with a digit; case-sensitive. Use clear `snake_case` names.
- Variables mean you write each value once, and change it in one place.

## New words

- **Variable**: a name that refers to a value stored in the computer's memory.
- **Value**: the thing a variable holds, such as `28000` or `"Tokyo"`.
- **Assignment**: an instruction with `=` that puts a value into a variable.
- **Keyword**: a special word of the Python language, like `if` or `for`, that cannot be used as a name.
- **Case-sensitive**: capital and small letters count as different.
- **snake_case**: the style of writing names in lowercase words joined by underscores.
- **Trace table**: a table that shows the value of each variable after each line of a program.
