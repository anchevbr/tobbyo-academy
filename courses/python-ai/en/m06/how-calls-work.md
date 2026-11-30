---
title: How a function call works
status: published
description: Follow what Python does during a call, step by step - fresh local variables, the call stack, what happens to the arguments you pass, and how to read a traceback through several functions.
objectives:
  - "Explain that each call gets its own fresh local variables, which disappear when it ends"
  - "Follow nested calls with the call stack"
  - "Explain why assigning to a parameter does not change the caller's variable"
  - "Explain why changing a list inside a function does change the caller's list"
  - "Read a traceback that goes through several functions"
---
Imagine you are reading a book, and you reach a little note: "see the map on page 200". You put a **bookmark** in your page, go to page 200, look at the map, and then come back to your bookmark and carry on reading. If the map page itself said "see the table on page 310", you would need a **second** bookmark on page 200, so you could find your way back there, and then back to where you started.

That is exactly what Python does when one function calls another. In this lesson, we look closely at what happens during a call. It explains many surprises, and it will make you much better at finding mistakes.

## Every call gets fresh variables

The parameters of a function, and any variables created inside it, are **local variables**: they belong to **one call** of the function. They are created when the call starts, and they disappear when it ends.

```python run
def make_greeting(name):
    """Return a greeting for name."""
    message = f"Hello, {name}!"
    return message

print(make_greeting("Mia"))
print(make_greeting("Leo"))
```

During the first call, `name` is `"Mia"` and `message` is `"Hello, Mia!"`. When the call returns, both are thrown away. The second call starts with **fresh**, empty boxes: `name` is `"Leo"`, and a new `message` is made.

Because local variables disappear, you cannot use them after the call:

```python run error
def make_greeting(name):
    message = f"Hello, {name}!"
    return message

make_greeting("Mia")
print(message)
```

`NameError: name 'message' is not defined`. `message` only existed inside the call. The way to get a value **out** of a function is to `return` it, and store it in a variable of your own: `text = make_greeting("Mia")`.

Think of each call as a separate sheet of scrap paper. The function does its working out on the sheet, writes the answer on a sticky note (the return value), hands you the note, and throws the sheet away.

## The call stack

When functions call other functions, Python has to remember where to go back to, like the bookmarks. It keeps a pile of **frames**: one frame for each call that has started but not yet finished. Each frame holds that call's local variables and the place to return to. This pile is called the **call stack**.

```python run
def tax(price):
    """Return 20% of price."""
    return price * 0.20

def price_with_tax(price):
    """Return price plus its tax."""
    return price + tax(price)

total = price_with_tax(10)
print(total)
```

Follow the stack, like a pile of plates where you can only add or take the plate on top:

| Step | What happens | The stack, top first |
|---|---|---|
| 1 | The main program calls `price_with_tax(10)` | `price_with_tax` (price = 10), main program |
| 2 | `price_with_tax` calls `tax(10)` | `tax` (price = 10), `price_with_tax` (price = 10), main program |
| 3 | `tax` returns 2.0, and its frame is removed | `price_with_tax` (price = 10), main program |
| 4 | `price_with_tax` returns 12.0, and its frame is removed | main program |
| 5 | The main program stores 12.0 in `total` | main program |

Notice something interesting: in step 2, there are **two** variables called `price`, one in each frame. They do not get mixed up, because each one lives in its own call. Two functions can use the same parameter names without any problem.

## Passing a value: the caller's variable does not change

What happens to the caller's variable when a function changes its parameter? Look carefully:

```python run
def add_bonus(score):
    score = score + 10
    print(f"Inside: {score}")

my_score = 50
add_bonus(my_score)
print(f"Outside: {my_score}")
```

Inside, it is 60. Outside, it is still 50! Why?

When the call starts, the **value** of `my_score`, 50, is put into the parameter `score`. Now there are two names for that value: `my_score` in the main program and `score` in the call. Then `score = score + 10` makes a **new** value, 60, and moves only the local name `score` to it. The caller's name `my_score` is not touched. When the call ends, the local `score` disappears, and the 60 with it.

```text
my_score ---> 50 <--- score         (at the start of the call)

my_score ---> 50      score ---> 60 (after score = score + 10)
```

So a function **cannot** change the caller's number or string by assigning to its parameter. The right way to get a changed value back is to **return** it, and let the caller decide to store it:

```python run
def add_bonus(score):
    """Return the score with a bonus of 10."""
    return score + 10

my_score = 50
my_score = add_bonus(my_score)
print(my_score)
```

## Passing a list: the same list, two names

Now try the same thing with a list:

```python run
def add_item(basket, item):
    basket.append(item)

my_basket = ["bread"]
add_item(my_basket, "milk")
print(my_basket)
```

This time the caller's list **did** change! What is different?

Remember aliasing from Module 5: `b = a` gives the same list a second name. Passing a list to a function does the same: the parameter `basket` is a second name for the **same** list as `my_basket`. `basket.append(...)` does not make a new list; it changes the one list that both names point to. So the caller sees the change.

```text
my_basket ---> ["bread", "milk"] <--- basket
```

Compare that with assigning a **new** list to the parameter:

```python run
def replace_basket(basket):
    basket = ["apples"]

my_basket = ["bread"]
replace_basket(my_basket)
print(my_basket)
```

Here the caller's list does not change, for the same reason as with numbers: `basket = ["apples"]` only moves the local name to a new list.

The rule is the same in every case:

- **Assigning** to a parameter (`x = ...`) only changes the local name. The caller never sees it.
- **Changing** a list (or dictionary, or set) through a parameter (`.append`, `.sort`, `x[0] = ...`) changes the object itself. The caller sees it, because it is the same object.

Changing the caller's list can be useful, but it can also be a nasty surprise. A good habit: only change an argument when that is the clear job of the function, and its name says so (`add_item`, `sort_scores`). Otherwise, leave the argument alone and **return a new list**:

```python run
def with_item(basket, item):
    """Return a new list: basket with item added at the end."""
    return basket + [item]

my_basket = ["bread"]
new_basket = with_item(my_basket, "milk")
print(my_basket)
print(new_basket)
```

## Reading a traceback through several functions

When an error happens deep inside nested calls, the traceback shows the whole call stack: every call that was in progress, from the outside in.

```python run error
def inner(x):
    return 10 / x

def outer(n):
    return inner(n - 3)

print(outer(3))
```

```text
Traceback (most recent call last):
  line 7
    print(outer(3))
  line 5, in outer
    return inner(n - 3)
  line 2, in inner
    return 10 / x
ZeroDivisionError: division by zero
```

Read it from top to bottom, like going down the stack: the main program, on line 7, called `outer`; `outer`, on line 5, called `inner`; and on line 2, in `inner`, the division failed. The **last** line says what went wrong, and the line just above it says where. But the cause is often higher up: `inner` divides by `x`, but the 0 came from `outer`, which passed `n - 3` when `n` was 3. Follow the trail upwards to find where the bad value came from.

## Common mistakes

**Expecting a function to change the caller's number.** Assigning to a parameter only changes the local name. Return the new value, and store it: `x = f(x)`.

**Using a function's local variable outside it.** It no longer exists: `NameError`. Return the value instead.

**Changing a list argument by accident.** If a function appends to, sorts or changes a list it was given, the caller's list changes too. Work on a copy, or build and return a new list.

**Reading only the last line of a traceback.** It tells you what failed, but the lines above it show the calls that led there, and the real cause may be in one of them.

## Your turn

```exercise
title: Return the bonus
prompt: |
  The function `add_bonus` should give a player 10 bonus points, but the score printed at the end is still 50. Fix the program: make `add_bonus` **return** the new score, and use the returned value, so that it prints `Score: 60`.
starter: |
  def add_bonus(score):
      """Add a bonus of 10 points."""
      score = score + 10

  my_score = 50
  add_bonus(my_score)
  print(f"Score: {my_score}")
solution: |
  def add_bonus(score):
      """Return the score with a bonus of 10 points."""
      return score + 10

  my_score = 50
  my_score = add_bonus(my_score)
  print(f"Score: {my_score}")
tests: |
  check(add_bonus(50) == 60 and add_bonus(0) == 10, "add_bonus(50) should return 60.")
  check(output_lines == ["Score: 60"], "The program should print: Score: 60")
hints:
  - "Assigning to score inside the function only changes the local name."
  - "Return the new score: return score + 10."
  - "Store what the function returns: my_score = add_bonus(my_score)."
```

```exercise
title: Change the basket, or not
prompt: |
  Write two functions:

  - `add_item(basket, item)` **changes** the list it is given by appending the item. It returns nothing.
  - `with_item(basket, item)` does **not** change the list it is given. It returns a **new** list with the item added at the end.
starter: |
  def add_item(basket, item):
      pass

  def with_item(basket, item):
      pass
solution: |
  def add_item(basket, item):
      """Append item to basket (changes the list)."""
      basket.append(item)

  def with_item(basket, item):
      """Return a new list: basket with item added."""
      return basket + [item]
tests: |
  b = ["bread"]
  r = add_item(b, "milk")
  check(b == ["bread", "milk"], "add_item should change the list it is given: after add_item(b, 'milk'), b should be ['bread', 'milk'].")
  check(r is None, "add_item should not return anything.")
  b = ["bread"]
  r = with_item(b, "milk")
  check(r == ["bread", "milk"], "with_item(['bread'], 'milk') should return ['bread', 'milk'].")
  check(b == ["bread"], "with_item must not change the list it is given.")
  check(r is not b, "with_item should return a new list, not the same one.")
hints:
  - "add_item: basket.append(item) changes the list that the caller also sees."
  - "with_item: basket + [item] makes a new list and leaves basket alone. Return it."
```

```exercise
title: Prices with tax
prompt: |
  Build three small functions that call each other:

  - `tax(price)` returns 20% of the price;
  - `price_with_tax(price)` returns the price plus its tax, **by calling `tax`**;
  - `basket_total(prices)` returns the total of a list of prices, each with its tax, **by calling `price_with_tax`**, rounded to 2 decimals.

  Then print `basket_total([10, 2.50, 4])`, which is `19.8`.
starter: |
  def tax(price):
      pass

  def price_with_tax(price):
      pass

  def basket_total(prices):
      pass
solution: |
  def tax(price):
      """Return 20% of price."""
      return price * 0.20

  def price_with_tax(price):
      """Return price plus its tax."""
      return price + tax(price)

  def basket_total(prices):
      """Return the total of prices, with tax, rounded to 2 decimals."""
      total = 0
      for p in prices:
          total += price_with_tax(p)
      return round(total, 2)

  print(basket_total([10, 2.50, 4]))
tests: |
  check(abs(tax(10) - 2) < 1e-9 and abs(tax(2.5) - 0.5) < 1e-9, "tax(10) should return 2.0.")
  check(abs(price_with_tax(10) - 12) < 1e-9, "price_with_tax(10) should return 12.0.")
  check(basket_total([10, 2.50, 4]) == 19.8, "basket_total([10, 2.50, 4]) should return 19.8.")
  check(basket_total([]) == 0, "basket_total([]) should return 0.")
  check("tax(" in source.split("def price_with_tax")[1].split("def basket_total")[0], "price_with_tax should call tax.")
  check("price_with_tax(" in source.split("def basket_total")[1], "basket_total should call price_with_tax.")
  check(output.strip() == "19.8", "The program should print 19.8.")
hints:
  - "tax: return price * 0.20"
  - "price_with_tax: return price + tax(price)"
  - "basket_total: a running total of price_with_tax(p) for each p, then return round(total, 2)."
```

```quiz
- q: "What does this print? `def double(x): x = x * 2`, then `n = 5`, `double(n)`, `print(n)`"
  options:
    - "`5`"
    - "`10`"
    - "`None`"
    - "An error"
  answer: 0
  explain: "Assigning to the parameter x only changes the local name. The caller's n is still 5."
- q: "`def add(lst): lst.append(1)`. After `a = []` and `add(a)`, what is `a`?"
  options:
    - "`[]`"
    - "`[1]`"
    - "`None`"
  answer: 1
  explain: "lst and a are two names for the same list, and append changes that list."
- q: "What happens to a function's local variables when the call ends?"
  options:
    - "They stay, for the next call"
    - "They disappear"
    - "They become global variables"
  answer: 1
  explain: "Each call gets fresh local variables, which are thrown away when it returns."
- q: "In a traceback through several functions, which line tells you what went wrong?"
  options:
    - "The first line"
    - "The last line"
    - "The middle line"
  answer: 1
  explain: "The last line names the error. The lines above show the chain of calls that led there."
- q: "`a()` calls `b()`, which calls `c()`. While `c` is running, how many frames are on the call stack, counting the main program?"
  options:
    - "1"
    - "3"
    - "4"
  answer: 2
  explain: "The main program, a, b and c: four calls are in progress at the same time."
```

## Key ideas

- Each call gets fresh **local variables**, which disappear when the call ends. Get values out with `return`.
- The **call stack** keeps one frame per call in progress, so Python always knows where to go back to.
- Two functions can use the same parameter names; each call has its own.
- **Assigning** to a parameter never changes the caller's variable. Return the new value instead.
- **Changing** a list through a parameter changes the caller's list too, because it is the same list. Do this only when it is the function's clear job; otherwise return a new list.
- A traceback lists the calls in progress, from the outside in; the last line names the error.

## New words

- **Local variable**: a variable that belongs to one call of a function, including its parameters.
- **Frame**: the record Python keeps for one call: its local variables and where to return to.
- **Call stack**: the pile of frames for all the calls that have started and not yet finished.
