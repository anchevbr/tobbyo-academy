---
title: "Variables: giving values names"
status: published
description: Store values in variables, update them, choose good names, and understand what assignment really does.
objectives:
  - "Create and use variables with ="
  - "Update a variable using its own current value"
  - "Choose clear names that follow Python's rules"
---
In the last checkpoint you typed 384400 and 28000 several times. If the rocket got faster, you would have to find and change every copy. Variables solve that: give a value a name once, then use the name everywhere.

## Assignment

```python run
distance = 384400
speed = 28000
print("Hours to the Moon:", distance / speed)
```

`distance = 384400` is an **assignment**. Read it as "let `distance` refer to 384400", not as "distance equals 384400" in the maths sense. The right side is worked out first, then the name on the left is attached to the result.

## Variables can change

Because the right side is calculated before the name is updated, a variable can be used to calculate its own new value:

```python run
score = 0
print("Start:", score)
score = score + 10
print("After a correct answer:", score)
score += 5       # shorthand for score = score + 5
score -= 3       # also *=, /=, //=, %=
print("Now:", score)
```

`score = score + 10` would be nonsense in maths. In Python it means: take the current value of `score`, add 10, then let `score` refer to the result.

## Naming rules and good habits

Names may contain letters, digits and underscores. They cannot start with a digit, contain spaces, or be one of Python's reserved words such as `if`, `for` or `while`. Avoid reusing the names of built-in functions too: after `print = 5`, the `print` function is gone until you restart.

```python run
seats_left = 12        # good: lowercase words joined by underscores ("snake_case")
total_price_eur = 9.5  # good: the unit is in the name
x = 12                 # legal, but what is x?
print(seats_left, total_price_eur, x)
```

Good names make programs read like sentences. Python style is `snake_case`, all lowercase. Names are case-sensitive, so `Score` and `score` are different variables.

## Swapping values

A classic puzzle: exchange the values of two variables. Python can assign several names at once, which makes it easy:

```python run
left = "coffee"
right = "tea"
left, right = right, left
print(left, right)
```

```exercise
title: Café order total
prompt: |
  At Café Kiln a coffee costs 3 euros and a pastry costs 2 euros.
  Create variables `coffees = 4` and `pastries = 3`, then a variable `total` that holds the cost of the whole order. Finally print the line:

  `Total: 18`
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
  check(total == 18, "total should be 18, the price of 4 coffees and 3 pastries.")
  check(output.strip() == "Total: 18", "Print exactly: Total: 18")
hints:
  - "Multiply each quantity by its price, then add the two results."
  - "`total = coffees * coffee_price + pastries * pastry_price`"
```

```exercise
title: Level up
prompt: |
  A game character starts with `xp = 120`. Using the shorthand operators (`+=`, `-=`, `*=`), update `xp` in three steps:

  1. win a battle: add 80,
  2. find a book: double the XP,
  3. lose a duel: subtract 50.

  Then print `xp`. Do not write the final number yourself.
starter: |
  xp = 120
solution: |
  xp = 120
  xp += 80
  xp *= 2
  xp -= 50
  print(xp)
tests: |
  check(xp == 350, "After the three steps xp should be 350. It is {}.".format(xp))
  check("+=" in source and "*=" in source and "-=" in source, "Use +=, *= and -= for the three steps.")
  check(output.strip() == "350", "Print the final value of xp.")
hints:
  - "`xp += 80` adds 80 to the current value."
  - "Doubling is `xp *= 2`."
```

```quiz
- q: "After `a = 5` then `a = a * 2` then `a -= 3`, what is `a`?"
  options:
    - "`5`"
    - "`7`"
    - "`10`"
  answer: 1
  explain: "5 doubled is 10, and 10 minus 3 is 7. Each line uses the value the previous line left behind."
- q: "Which of these is a valid variable name?"
  options:
    - "`2nd_place`"
    - "`total price`"
    - "`total_price`"
  answer: 2
  explain: "Names cannot start with a digit or contain spaces. Underscores join words."
- q: "What does `x, y = y, x` do?"
  options:
    - "Causes an error"
    - "Swaps the values of x and y"
    - "Makes both variables equal to x"
  answer: 1
  explain: "The right side is evaluated first (into a pair of values), then the two names are attached in order, so the values are swapped."
```

## Key ideas

- `name = value` attaches a name to a value; the right side is calculated first.
- A variable can be updated from its own value: `score = score + 1`, or `score += 1`.
- Use clear `snake_case` names. Names are case-sensitive.
- `a, b = b, a` swaps two values.
