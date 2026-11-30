---
title: "Scope: where names live"
status: published
description: Understand local and global variables, why a function cannot simply change a variable outside it, and why passing values in and out is the better design.
objectives:
  - "Tell local variables from global ones"
  - "Explain the UnboundLocalError and how to avoid it"
  - "Design functions that use parameters and return values instead of globals"
---
Every name in Python lives somewhere. Where a name can be seen is called its **scope**. Understanding scope explains several puzzling errors, and leads to a simple rule for writing good functions.

## Local variables

A variable created inside a function is **local**: it exists only while the function runs, and is invisible outside.

```python run error
def make_tea():
    water = "boiling"
    return "tea"

make_tea()
print(water)
```

That is a good thing. You can use a name such as `total` inside twenty different functions without them interfering with one another, just as two people called Maria in two different offices do not get each other's post.

Parameters are local variables too.

## Reading a global variable

A variable created outside any function is **global**. A function can read it:

```python run
VAT_RATE = 0.24

def with_vat(price):
    return price * (1 + VAT_RATE)

print(round(with_vat(10), 2))
```

Reading a global **constant** like this is common and fine. (Remember the convention: CAPITALS for values that should not change.)

## Assigning creates a local

Assigning to a name inside a function makes it local to that function, **for the whole function**. This produces a confusing error:

```python run error
count = 0

def increment():
    count = count + 1   # count is local here, and has no value yet
    return count

increment()
```

Because `count` is assigned inside `increment`, Python treats every `count` in that function as local, including the one on the right-hand side, which has no value yet.

There is a `global` statement that makes the assignment change the global instead. It works, but avoid it: when functions secretly change globals, you cannot understand one part of a program without reading all of it.

## The better design: in through parameters, out through return

Instead of reaching outside, pass what a function needs in, and return what it produces:

```python run
def increment(count):
    return count + 1

count = 0
count = increment(count)
count = increment(count)
print(count)
```

A function like this depends only on its arguments, so you can test it, reuse it and reason about it on its own. This is the single most valuable habit in this module.

## Mutable arguments

Passing a list into a function gives the function the **same list**, not a copy (remember the labels on a box). Changes made inside are visible outside:

```python run
def add_bonus(scores):
    for i in range(len(scores)):
        scores[i] += 5

team = [70, 82, 64]
add_bonus(team)
print(team)
```

Sometimes that is exactly what you want. If not, work on a copy or build a new list and return it. Either way, say in the docstring which one the function does.

```exercise
title: No more globals
prompt: |
  This shopping-basket code works, but `add_to_total` changes a global variable. Rewrite `add_to_total(total, price)` so that it takes the current total as a parameter and **returns** the new total, without using `global`. Then update the calls so that the program still prints `Total: 7.5`.
starter: |
  total = 0

  def add_to_total(price):
      global total
      total = total + price

  add_to_total(2.5)
  add_to_total(5)
  print(f"Total: {total}")
solution: |
  def add_to_total(total, price):
      return total + price

  total = 0
  total = add_to_total(total, 2.5)
  total = add_to_total(total, 5)
  print(f"Total: {total}")
tests: |
  check("global" not in source, "Remove the global statement.")
  check(add_to_total(10, 2.5) == 12.5, "add_to_total(10, 2.5) should return 12.5.")
  check(add_to_total(0, 0) == 0, "add_to_total(0, 0) should return 0.")
  check(output.strip() == "Total: 7.5", "The program should still print Total: 7.5")
hints:
  - "The new definition starts `def add_to_total(total, price):` and returns `total + price`."
  - "Each call becomes `total = add_to_total(total, ...)`."
```

```exercise
title: Discount without side effects
prompt: |
  Write `discounted(prices, percent)` that **returns a new list** with every price reduced by `percent` per cent and rounded to 2 decimals, and does **not** change the list passed in.

  `discounted([10, 20, 5.5], 10)` returns `[9.0, 18.0, 4.95]`.
starter: |
  def discounted(prices, percent):
      for i in range(len(prices)):
          prices[i] = prices[i] * (1 - percent / 100)
      return prices
solution: |
  def discounted(prices, percent):
      return [round(p * (1 - percent / 100), 2) for p in prices]
tests: |
  original = [10, 20, 5.5]
  result = discounted(original, 10)
  check(result == [9.0, 18.0, 4.95], "discounted([10, 20, 5.5], 10) should return [9.0, 18.0, 4.95].")
  check(original == [10, 20, 5.5], "The list passed in must not change.")
  check(result is not original, "Return a new list rather than the one passed in.")
  check(discounted([], 50) == [], "An empty list should give an empty list.")
hints:
  - "Build a new list, for example with a comprehension."
  - "`[round(p * (1 - percent / 100), 2) for p in prices]`"
```

```quiz
- q: "What happens when you print a variable that was created only inside a function?"
  options:
    - "It prints the last value it had"
    - "A NameError, because the variable is local to the function"
    - "It prints None"
  answer: 1
  explain: "Local variables exist only while the function runs and cannot be seen outside it."
- q: "Why does assigning to `count` inside a function cause an error when the function also reads `count` first?"
  options:
    - "Because the assignment makes count local for the whole function, and it has no value yet when it is read"
    - "Because count is a reserved word"
    - "Because functions cannot use numbers"
  answer: 0
  explain: "That is the UnboundLocalError. Pass the value in as a parameter instead."
- q: "A function receives a list and appends to it. Does the caller see the change?"
  options:
    - "Yes, it is the same list"
    - "No, functions get a copy"
  answer: 0
  explain: "The function gets the same list object, so changes inside are visible outside."
```

## Key ideas

- Names assigned inside a function are local to it; parameters are local too.
- Functions can read globals, but assigning to a name makes it local for the whole function.
- Avoid `global`: pass values in as parameters and send results out with `return`.
- A list passed to a function is shared, not copied: document whether you change it.
