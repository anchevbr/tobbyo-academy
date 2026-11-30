---
title: Changing variables
status: published
description: Change a variable using its own value, use the shortcuts +=, -= and *=, follow programs with a trace table, copy values, and swap two variables.
objectives:
  - "Update a variable from its own current value, as in score = score + 10"
  - "Use the shortcuts +=, -=, *=, /=, //= and %="
  - "Follow a program line by line with a trace table"
  - "Understand that copying a value does not link two variables"
  - "Swap the values of two variables"
---
Many things in life change bit by bit. A game score goes up with every point. Money in a piggy bank grows every week. A phone battery goes down every hour. In programs, we keep track of things like these with variables whose values **change**.

## Overwriting a value

You already know that `=` puts a value into a variable. If you assign to the same variable again, the new value **replaces** the old one. The box can only hold one thing at a time:

```python run
weather = "sunny"
print(weather)
weather = "rainy"
print(weather)
```

The first `print` shows `sunny`. Then the third line throws away `"sunny"` and puts `"rainy"` in the box. The second `print` shows `rainy`.

## Using a variable to change itself

Now something that looks strange at first. A player has 0 points, then scores 10 points:

```python run
score = 0
print("Start:", score)
score = score + 10
print("After one goal:", score)
```

In maths, `score = score + 10` would be impossible: no number is equal to itself plus ten. But remember what `=` means in Python: **work out the right side first, then put the result in the box on the left.**

So Python does `score = score + 10` in two steps:

1. Work out the right side, `score + 10`. Look in the box: `score` is `0`. So the right side is `0 + 10`, which is `10`.
2. Put `10` into the box labelled `score`. The old value, `0`, is replaced.

Run the same line several times and the score keeps growing:

```python run
score = 0
score = score + 10
score = score + 10
score = score + 10
print(score)
```

Each line takes the score that the line above left behind, and adds 10 to it: 0, then 10, then 20, then 30.

## Following it with a trace table

In the last lesson you met the **trace table**: a table that shows what is in each variable after every line. It is the best tool for understanding programs where variables change. Let us trace a piggy bank.

Leo has €5 in his piggy bank. He adds €3 of pocket money, then spends €2 on a comic, then doubles his money with a birthday gift from his grandmother.

```python run
money = 5
money = money + 3
money = money - 2
money = money * 2
print(money)
```

| Line | Right side worked out | money after the line |
|---|---|---|
| 1 | `5` | 5 |
| 2 | `5 + 3` is 8 | 8 |
| 3 | `8 - 2` is 6 | 6 |
| 4 | `6 * 2` is 12 | 12 |
| 5 | show `money` | **12** |

Try making your own trace table on paper for a program, before you run it. Then run it and check. It feels slow at first, but it trains your brain to read code the way Python does.

## Shortcuts: +=, -= and friends

Changing a variable from its own value is so common that Python has shortcuts for it. Instead of `score = score + 10`, you can write `score += 10`. It means exactly the same thing: "add 10 to score".

```python run
battery = 100     # a full phone battery, in percent
battery -= 15     # one hour of videos: battery = battery - 15
battery -= 15     # another hour
battery += 50     # charging for a while: battery = battery + 50
print("Battery:", battery, "%")
```

Here are all the shortcuts. Each one does the operation and puts the result back into the same variable:

| Shortcut | Means | Example: if x is 12 |
|---|---|---|
| `x += 3` | `x = x + 3` | x becomes 15 |
| `x -= 3` | `x = x - 3` | x becomes 9 |
| `x *= 3` | `x = x * 3` | x becomes 36 |
| `x /= 3` | `x = x / 3` | x becomes 4.0 |
| `x //= 5` | `x = x // 5` | x becomes 2 |
| `x %= 5` | `x = x % 5` | x becomes 2 |

There is no space inside the shortcut: `+=` is one symbol. `+ =` with a space is a `SyntaxError`.

The shortcuts work with strings too. `+=` adds text to the end of a string:

```python run
message = "Good"
message += " morning"
message += "!"
print(message)
```

## Counting

A very common job is **counting**: how many goals, how many visitors, how many times something happened. You start a counter at 0 and add 1 each time:

```python run
visitors = 0
visitors += 1    # the first visitor arrives
visitors += 1    # the second
visitors += 1    # the third
print("Visitors today:", visitors)
```

Adding 1 is so common that it has a name: **incrementing**. Taking away 1 is **decrementing**. In the next modules you will learn **loops**, which repeat lines automatically, so you will not have to write `visitors += 1` a hundred times. The idea stays the same.

## Copying a value does not link two variables

What happens when you make one variable from another?

```python run
mia_age = 12
leo_age = mia_age
mia_age = 13
print("Mia:", mia_age)
print("Leo:", leo_age)
```

Line 2 looks in the box `mia_age`, finds `12`, and puts a copy of `12` into `leo_age`. From now on, the two boxes are completely separate. When Mia has her birthday on line 3, only `mia_age` changes. Leo is still 12.

| Line | mia_age | leo_age |
|---|---|---|
| 1 | 12 | |
| 2 | 12 | 12 |
| 3 | 13 | 12 |

This is the same lesson as `fruit = apples + pears` in the last lesson: a variable gets a **value** at the moment the line runs. It does not keep watching the other variable. (Later in the course you will meet values, called lists, that behave differently. We will warn you when we get there.)

## Swapping two values

Here is a classic puzzle. You have a glass of milk on the left and a glass of juice on the right. You want to swap them: juice on the left, milk on the right. You only have two hands and you must use a third, empty glass. How do you do it?

1. Pour the milk (left) into the empty glass.
2. Pour the juice (right) into the left glass.
3. Pour the milk (from the extra glass) into the right glass.

Variables work the same way. This first attempt does **not** work. Run it and see why:

```python run
left = "milk"
right = "juice"
left = right     # the milk is poured away!
right = left
print(left, right)
```

Both glasses now hold juice. On line 3, `left` was replaced by `"juice"`, and the milk was lost forever before we could move it.

With a third variable to hold the milk for a moment, it works:

```python run
left = "milk"
right = "juice"
spare = left     # 1. keep the milk in the spare glass
left = right     # 2. juice into the left glass
right = spare    # 3. milk into the right glass
print(left, right)
```

Python also has a shortcut that does the whole swap in one line:

```python run
left = "milk"
right = "juice"
left, right = right, left
print(left, right)
```

Python works out the whole right side first, `right, left`, which is `"juice", "milk"`. Then it puts the first value into `left` and the second into `right`. Because both values were read **before** anything was replaced, nothing is lost.

## Common mistakes

**Changing a variable that does not exist yet.** `score += 10` needs a box called `score` with something in it, to add 10 to:

```python run error
score += 10
```

You get a `NameError`. Create the variable first: `score = 0`.

**Forgetting to store the result.** `score + 10` on its own works out a number and then throws it away. The variable does not change:

```python run
score = 5
score + 10        # works out 15, then forgets it
print(score)      # still 5
score = score + 10
print(score)      # now 15
```

**A space inside the shortcut.** Write `+=`, not `+ =`.

**Dividing turns whole numbers into decimals.** After `x = 12` and `x /= 3`, x is `4.0`, a float, because `/` always gives a decimal. Use `//=` if you want to stay with whole numbers.

## Your turn

```exercise
title: Level up
prompt: |
  A game character starts with `xp = 120`. Using the shortcuts `+=`, `*=` and `-=`, change `xp` in three steps:

  1. Win a battle: add 80.
  2. Find a magic book: double the XP.
  3. Lose a duel: take away 50.

  Then print `xp`. Do not type the final number yourself.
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
  - "xp += 80 adds 80 to the current value."
  - "Doubling means multiplying by 2: xp *= 2"
  - "Then xp -= 50, and finally print(xp)."
```

````exercise
title: The piggy bank
prompt: |
  Ava's piggy bank starts with `savings = 20` euros. Over four weeks:

  - week 1: she adds 5,
  - week 2: she adds 5,
  - week 3: she spends 12 on a book,
  - week 4: she adds 5.

  Write one line for each week using `+=` or `-=`, and print the result like this:

  ```text
  Savings: 23
  ```
starter: |
  savings = 20
solution: |
  savings = 20
  savings += 5
  savings += 5
  savings -= 12
  savings += 5
  print("Savings:", savings)
tests: |
  check(savings == 23, "After four weeks savings should be 23. It is {}.".format(savings))
  check(source.count("+=") >= 3 and "-=" in source, "Use += for the weeks she adds money and -= for the book.")
  check(output.strip() == "Savings: 23", "Print exactly: Savings: 23")
hints:
  - "One line per week: three lines with += 5 and one line with -= 12."
  - "The book is week 3, so savings -= 12 comes third."
  - "print(\"Savings:\", savings)"
````

````exercise
title: Predict, then print
prompt: |
  Read this program carefully and make a trace table in your head or on paper:

  ```python
  a = 4
  b = a * 3
  a = a + 1
  b -= a
  ```

  Then, **without running it first**, set the variable `answer` to the value you think `b` has at the end, and print it. Finally, add the four lines above your answer and check with Python.
starter: |
  answer = 0
  print(answer)
solution: |
  a = 4
  b = a * 3
  a = a + 1
  b -= a
  answer = 7
  print(answer)
tests: |
  check(defined("answer") and answer == 7, "Follow the lines one by one: b is 12 after line 2, a is 5 after line 3, then b -= a. answer should be the final value of b.")
  check(output.strip() == "7", "Print the answer.")
hints:
  - "After line 2, b is 4 * 3 = 12."
  - "After line 3, a is 5. Line 4 takes a away from b."
  - "12 - 5 = 7"
````

```exercise
title: Swap the drinks
prompt: |
  `cup_a` holds `"tea"` and `cup_b` holds `"lemonade"`. Swap them so that `cup_a` holds `"lemonade"` and `cup_b` holds `"tea"`, then print both on one line:

  `lemonade tea`

  Do **not** type the words "tea" or "lemonade" again: move the values between the variables.
starter: |
  cup_a = "tea"
  cup_b = "lemonade"
  print(cup_a, cup_b)
solution: |
  cup_a = "tea"
  cup_b = "lemonade"
  cup_a, cup_b = cup_b, cup_a
  print(cup_a, cup_b)
tests: |
  check(cup_a == "lemonade" and cup_b == "tea", "cup_a should hold lemonade and cup_b should hold tea.")
  check(source.count("\"tea\"") + source.count("'tea'") == 1 and source.count("\"lemonade\"") + source.count("'lemonade'") == 1, "Do not type the words again: swap the values with a spare variable or with a, b = b, a.")
  check(output.strip() == "lemonade tea", "Print: lemonade tea")
hints:
  - "If you write cup_a = cup_b first, the tea is lost. You need a spare variable, or Python's one-line swap."
  - "One-line swap: cup_a, cup_b = cup_b, cup_a"
  - "Put the swap between the two assignments and the print."
```

```quiz
- q: "What is `a` after these lines: `a = 5`, `a = a * 2`, `a -= 3`?"
  options:
    - "`5`"
    - "`7`"
    - "`10`"
  answer: 1
  explain: "5 doubled is 10, and 10 minus 3 is 7. Each line uses the value the line before it left behind."
- q: "What does `x += 4` mean?"
  options:
    - "`x = 4`"
    - "`x = x + 4`"
    - "`x == x + 4`"
  answer: 1
  explain: "+= adds to the current value and puts the result back into the same variable."
- q: "After `points = 10` and `points + 5`, what is `points`?"
  options:
    - "`10`"
    - "`15`"
    - "An error"
  answer: 0
  explain: "points + 5 works out 15 but does not store it. To change the variable, write points += 5 or points = points + 5."
- q: "After `x = 9`, `y = x`, `x = 1`, what is `y`?"
  options:
    - "`9`"
    - "`1`"
    - "`10`"
  answer: 0
  explain: "y received a copy of 9 when that line ran. Changing x later does not change y."
- q: "What does `x, y = y, x` do?"
  options:
    - "Causes an error"
    - "Swaps the values of x and y"
    - "Makes both variables equal to x"
  answer: 1
  explain: "Python reads both values on the right first, then puts them into x and y, so the values are swapped without losing either one."
- q: "Why does `score += 1` on the very first line of a program give a NameError?"
  options:
    - "Because += is not allowed on the first line"
    - "Because there is no variable called score yet to add 1 to"
    - "Because 1 is too small"
  answer: 1
  explain: "+= changes an existing variable. Create it first, for example with score = 0."
```

## Key ideas

- Assigning to a variable again **replaces** its old value.
- `score = score + 10`: work out the right side with the current value, then store the result back in `score`.
- Shortcuts: `+=`, `-=`, `*=`, `/=`, `//=`, `%=`. `x += 3` means `x = x + 3`.
- A **trace table** shows the value of each variable after each line. Use it to predict what a program does.
- `b = a` copies the value. Changing `a` later does not change `b`.
- Swap with a spare variable, or in one line: `a, b = b, a`.

## New words

- **Overwrite**: replace the old value of a variable with a new one.
- **Increment**: add 1 to a variable, often with `+= 1`.
- **Decrement**: take 1 away from a variable, often with `-= 1`.
- **Counter**: a variable that counts how many times something happens.
- **Swap**: exchange the values of two variables.
