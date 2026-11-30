---
title: "Scope: where names live"
status: published
description: Learn where each variable can be seen - inside a function or in the whole program - why changing a global from a function goes wrong, and how parameters and return values keep functions clean.
objectives:
  - "Tell local variables from global variables"
  - "Explain why assigning inside a function creates a new local variable"
  - "Understand and fix an UnboundLocalError"
  - "Replace global variables with parameters and return values"
  - "Avoid hiding Python's own names, such as sum and list"
---
In your home, when someone says "put it in the kitchen", everyone knows which kitchen they mean: yours. At a friend's house, "the kitchen" means **their** kitchen. The same word, "kitchen", means a different room depending on **where you are** when you say it.

Names in a program work the same way. A variable created inside a function belongs to that function. A variable created outside all functions belongs to the whole program. The part of a program where a name can be used is called its **scope**. Understanding scope explains some confusing errors, and it shows why good functions take their inputs as parameters and give their results with `return`.

## Local and global

A variable created at the top level of a program, outside any function, is a **global variable**. A variable created inside a function, including its parameters, is a **local variable** (you met these in the lesson on how calls work).

```python run
greeting = "Hello"          # global

def welcome(name):
    message = f"{greeting}, {name}!"   # message and name are local
    return message

print(welcome("Lily"))
print(greeting)
```

Two things happen here:

- The function **reads** the global `greeting`. A function can see the global variables of the program.
- The function's local variables, `name` and `message`, exist only during the call. The main program cannot see them.

Think of the global variables as things on a notice board in a school's main hall: every classroom can read them. A local variable is written on one classroom's whiteboard, and only that classroom can see it. And when the lesson ends, the board is wiped.

## Assigning inside a function makes a new local

What if a function **assigns** to a name that is also global?

```python run
score = 100

def reset():
    score = 0
    print(f"Inside: {score}")

reset()
print(f"Outside: {score}")
```

Inside, 0. Outside, still 100! Assigning to `score` inside the function did not change the global. Instead, it created a **new local** variable that happens to have the same name. The local one hides the global one, but only inside the function. This is called **shadowing**.

This is a safety feature. When you write a function, you can choose any local names you like without worrying about breaking a variable with the same name somewhere else in a big program.

## UnboundLocalError

Now a puzzle. This program tries to add to a global total from a function:

```python run error
total = 0

def add(n):
    total += n

add(1)
```

Python stops with `UnboundLocalError: cannot access local variable 'total' where it is not associated with a value`. That is a long message. What does it mean?

Before running a function, Python looks through its whole body. If a name is **assigned** anywhere in the function (and `total += n` is an assignment: it means `total = total + n`), Python decides that this name is **local** for the entire function. So inside `add`, `total` is a local variable. Then `total + n` tries to read the local `total`, which has not been given a value yet. "Unbound" means "has no value".

In plain words: "you told me `total` is a local variable here, but you are using it before giving it a value".

## The global keyword, and why to avoid it

Python does have a way to say "I really mean the global variable": the keyword **`global`**.

```python run
total = 0

def add(n):
    global total
    total += n

add(1)
add(5)
print(total)
```

It works. But experienced programmers use `global` very rarely, because it makes programs hard to understand. If many functions can change a global variable, then when its value is wrong, any of them could be the culprit. You cannot understand a function by reading it alone: you also need to know what all the other functions did to the globals before it ran. And a function that changes globals is hard to test, because its result depends on, and changes, things outside it.

There is a much better way, which you already know: **pass values in as parameters, and send results out with `return`**.

```python run
def add(total, n):
    """Return total plus n."""
    return total + n

total = 0
total = add(total, 1)
total = add(total, 5)
print(total)
```

Now `add` is completely self-contained. Everything it needs comes in through its parameters, and everything it produces goes out through `return`. You can understand it, and test it, all on its own. A function like this, which only depends on its arguments and does not change anything outside itself, is called a **pure function**. Pure functions are the easiest kind of code to get right.

### Constants are fine

Reading a global is not a problem when it never changes. Fixed values, written in CAPITALS as you learned in Module 2, are often kept at the top of a program and read by functions:

```python run
VAT_RATE = 0.20

def price_with_vat(price):
    """Return price with VAT added."""
    return round(price * (1 + VAT_RATE), 2)

print(price_with_vat(10))
```

The function reads `VAT_RATE` but never changes it, so there is no confusion.

## Python's own names

Python has some names that are always available: `print`, `len`, `sum`, `max`, `min`, `list`, `str`, `input` and many more. They are called **built-in** names. You can create a variable with the same name, but then it **hides** the built-in one, and you lose it:

```python run error
scores = [72, 45, 90]
sum = 0
for s in scores:
    sum += s
print(sum)
print(sum(scores))
```

The first `print` works. The second gives `TypeError: 'int' object is not callable`: `sum` is now the number 207, not the function, and you cannot call a number. This is an easy mistake to make, because `sum`, `max`, `list` and `str` sound like good variable names. Use names like `total`, `biggest`, `items` and `text` instead.

## How Python finds a name

When Python meets a name, it looks for it in this order, and stops at the first place it finds it:

1. **Local**: the variables of the function that is running.
2. **Global**: the variables of the whole program.
3. **Built-in**: Python's own names, like `print` and `len`.

So a local variable hides a global one with the same name, and either of them hides a built-in. If the name is in none of these places, you get a `NameError`.

## Common mistakes

**Expecting a function to change a global by assigning to it.** It creates a local instead. Return the new value and assign it in the caller.

**`+=` on a global inside a function.** This gives an `UnboundLocalError`. Pass the value in as a parameter and return the result.

**Using `global` to share data between functions.** It works, but it makes the program hard to follow and to test. Use parameters and return values.

**Naming a variable `sum`, `max`, `list`, `str` or `input`.** It hides Python's function with the same name.

## Your turn

```exercise
title: No more globals
prompt: |
  This program keeps a player's score in a global variable, changed by a function with `global`. Rewrite `add_points` as a **pure function**: `add_points(score, points)` returns the new score, and does not use `global`. Then use it so the program still prints `Score: 35`.
starter: |
  score = 0

  def add_points(points):
      global score
      score += points

  add_points(10)
  add_points(25)
  print(f"Score: {score}")
solution: |
  def add_points(score, points):
      """Return the score with points added."""
      return score + points

  score = 0
  score = add_points(score, 10)
  score = add_points(score, 25)
  print(f"Score: {score}")
tests: |
  check("global" not in source, "Do not use global: pass the score in and return the new score.")
  check(add_points(10, 5) == 15 and add_points(0, 0) == 0, "add_points(10, 5) should return 15.")
  check(output_lines == ["Score: 35"], "The program should print: Score: 35")
hints:
  - "def add_points(score, points): return score + points"
  - "Store each result: score = add_points(score, 10)"
```

```exercise
title: Fix the vowel counter
prompt: |
  This function should return the number of vowels in a word, but it stops with an `UnboundLocalError`. Fix it, so that it uses a **local** counter and works for every call. The program should print `3` and then `2`.
starter: |
  count = 0

  def count_vowels(text):
      """Return the number of vowels in text."""
      for ch in text:
          if ch in "aeiou":
              count += 1
      return count

  print(count_vowels("banana"))
  print(count_vowels("apple"))
solution: |
  def count_vowels(text):
      """Return the number of vowels in text."""
      count = 0
      for ch in text:
          if ch in "aeiou":
              count += 1
      return count

  print(count_vowels("banana"))
  print(count_vowels("apple"))
tests: |
  check(count_vowels("banana") == 3 and count_vowels("apple") == 2 and count_vowels("rhythm") == 0, "count_vowels should return 3 for banana, 2 for apple and 0 for rhythm.")
  check(count_vowels("banana") == 3, "Calling the function again should give the same answer: the counter must start at 0 in every call.")
  check("global" not in source, "Do not use global: start the counter inside the function.")
  check(output_lines == ["3", "2"], "The program should print 3 and then 2.")
hints:
  - "count += 1 makes count local, but the local count has no value yet."
  - "Start the counter inside the function: count = 0 as its first line."
```

```exercise
title: Discount without side effects
prompt: |
  `apply_discount` changes the global list of prices, so after one call the original prices are lost. Rewrite it as a pure function: `apply_discount(prices, percent)` **returns a new list** with every price reduced by `percent` percent and rounded to 2 decimals, and leaves the list it is given unchanged.

  The program should print the new prices and then the original ones:

  `[8.0, 4.5, 2.4]` and `[10.0, 5.625, 3.0]`
starter: |
  prices = [10.0, 5.625, 3.0]

  def apply_discount(percent):
      for i in range(len(prices)):
          prices[i] = round(prices[i] * (1 - percent / 100), 2)

  apply_discount(20)
  print(prices)
solution: |
  def apply_discount(prices, percent):
      """Return a new list of prices reduced by percent percent."""
      return [round(p * (1 - percent / 100), 2) for p in prices]

  prices = [10.0, 5.625, 3.0]
  sale = apply_discount(prices, 20)
  print(sale)
  print(prices)
tests: |
  original = [10.0, 5.625, 3.0]
  result = apply_discount(original, 20)
  check(result == [8.0, 4.5, 2.4], "apply_discount([10.0, 5.625, 3.0], 20) should return [8.0, 4.5, 2.4].")
  check(original == [10.0, 5.625, 3.0], "apply_discount must not change the list it is given.")
  check(apply_discount([100], 50) == [50.0], "apply_discount([100], 50) should return [50.0].")
  check(output_lines == ["[8.0, 4.5, 2.4]", "[10.0, 5.625, 3.0]"], "Print the new prices, then the original prices.")
hints:
  - "Take the list as a parameter, and build a new list instead of changing items."
  - "A comprehension works well: [round(p * (1 - percent / 100), 2) for p in prices]"
```

```exercise
title: Do not hide sum
prompt: |
  This program should print the total of the scores, the range (biggest minus smallest) and the average: `207`, `45` and `69.0`. It crashes on the last line. Find out why, and fix it by **renaming** a variable.
starter: |
  scores = [72, 45, 90]
  sum = 0
  for s in scores:
      sum += s
  print(sum)
  print(max(scores) - min(scores))
  print(sum(scores) / len(scores))
solution: |
  scores = [72, 45, 90]
  total = 0
  for s in scores:
      total += s
  print(total)
  print(max(scores) - min(scores))
  print(sum(scores) / len(scores))
tests: |
  check(output_lines == ["207", "45", "69.0"], "The program should print 207, 45 and 69.0.")
  check("sum =" not in source.replace("sum=", "sum ="), "Do not use sum as a variable name: it hides Python's sum function.")
hints:
  - "The error says an int is not callable. Which name was turned into a number?"
  - "Rename the variable sum to total everywhere it is used as a variable."
```

```quiz
- q: "Which error does this raise? `total = 0`, then `def add(n): total += n`, then `add(1)`"
  options:
    - "NameError"
    - "UnboundLocalError"
    - "TypeError"
    - "None: total becomes 1"
  answer: 1
  explain: "total is assigned in the function, so Python treats it as local, and it is read before it has a value."
- q: "`x = 5`, then `def f(): x = 10`, then `f()`, then `print(x)`. What is printed?"
  options:
    - "`5`"
    - "`10`"
    - "An error"
  answer: 0
  explain: "x = 10 inside f creates a new local x. The global x is not changed."
- q: "What is a pure function?"
  options:
    - "A function that only depends on its arguments and does not change anything outside itself"
    - "A function without parameters"
    - "A function that uses global"
  answer: 0
  explain: "Everything comes in through parameters and goes out through return. That makes it easy to understand and test."
- q: "Why does `sum = 0` cause trouble later?"
  options:
    - "0 is not a valid value"
    - "It hides Python's built-in sum function"
    - "sum is a keyword"
  answer: 1
  explain: "After sum = 0, the name sum means the number, so sum(scores) tries to call a number: TypeError."
- q: "In which order does Python look for a name?"
  options:
    - "Built-in, global, local"
    - "Local, global, built-in"
    - "Global, local, built-in"
  answer: 1
  explain: "The innermost place first: the function's own variables, then the program's, then Python's built-in names."
```

## Key ideas

- **Scope** is the part of a program where a name can be used.
- Variables inside a function (and its parameters) are **local**; variables at the top level are **global**.
- A function can **read** a global, but **assigning** to that name inside the function creates a new local.
- `+=` on a global inside a function gives an **UnboundLocalError**.
- Avoid `global`. Pass values in as parameters and return results: that makes **pure functions**, easy to read and test.
- Constants in CAPITALS are fine to read from functions.
- Do not use built-in names like `sum`, `max`, `list` or `str` for your variables.

## New words

- **Scope**: the part of a program where a name can be seen and used.
- **Global variable**: a variable created at the top level of a program.
- **Shadowing**: a local name hiding a global or built-in name with the same spelling.
- **UnboundLocalError**: the error when a local variable is read before it has been given a value.
- **Pure function**: a function whose result depends only on its arguments, and which changes nothing outside itself.
- **Built-in name**: a name Python always provides, like `print`, `len` or `sum`.
