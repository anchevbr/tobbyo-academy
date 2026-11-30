---
title: Functions as values
status: published
description: Treat functions as values, pass them to other functions, write small lambda functions, use key= for sorting, and build functions that return functions.
objectives:
  - "Store functions in variables and pass them as arguments"
  - "Write lambda expressions for small, one-off functions"
  - "Use key= with sorted, min and max, and build a simple closure"
---
In Python a function is a value, just like a number or a list. You can give it another name, put it in a list, pass it to another function, or return it from one. This idea sounds abstract, but you have already used it: `sorted(words, key=len)` passes the function `len` to `sorted`.

## Functions are values

```python run
def shout(text):
    return text.upper() + "!"

speak = shout          # no brackets: the function itself, not a call
print(speak("hello"))
print(shout)           # a function object
tools = [str.upper, str.lower, str.title]
for tool in tools:
    print(tool("tOBBYo academy"))
```

The brackets make the difference: `shout` is the function; `shout("hi")` calls it.

## Passing functions to functions

A function that takes another function as an argument is called a **higher-order function**. It lets you write the general part once and plug in the specific part:

```python run
def apply_to_all(func, values):
    return [func(v) for v in values]

def double(x):
    return x * 2

print(apply_to_all(double, [1, 2, 3]))
print(apply_to_all(abs, [-4, 5, -6]))
print(apply_to_all(str, [1, 2, 3]))
```

## lambda

For a tiny function used once, defining it with `def` is a lot of ceremony. A **lambda** is a one-expression function without a name:

```python run
square = lambda x: x * x
print(square(7))
print(sorted([-5, 3, -1, 4], key=lambda n: abs(n)))
```

`lambda x: x * x` means "a function that takes `x` and returns `x * x`". It can contain only one expression, which is its result. If you need more, use `def`.

## key= everywhere

`sorted`, `min` and `max` all accept a `key` function, which says what to compare:

```python run
people = [("Ada", 36), ("Alan", 41), ("Grace", 85), ("Linus", 28)]
print(sorted(people, key=lambda p: p[1]))       # by age
print(max(people, key=lambda p: p[1]))          # the oldest
print(min(people, key=lambda p: len(p[0])))     # the shortest name
```

## Functions that make functions

A function can define and return another function. The inner function **remembers** the variables of the function that made it. This is called a **closure**:

```python run
def make_multiplier(factor):
    def multiply(x):
        return x * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(10), triple(10))
```

`double` remembers `factor = 2`, and `triple` remembers `factor = 3`. Closures appear throughout Python libraries, and in Part 3 you will pass functions around when you train models: the **loss function** and the **activation function** of a neural network are exactly this kind of plug-in.

```exercise
title: Sort the leaderboard
prompt: |
  Each player is a tuple `(name, points, time_seconds)`. Using `sorted` with a `key` function, create `ranking`: highest points first, and for equal points the **faster** (smaller) time first.

  Tip: a key can return a tuple, and tuples compare item by item. Sorting by `(-points, time)` puts high points first and, among equals, short times first.

  Print the names in order, separated by spaces: `Yuki Eleni Marco Sam`
starter: |
  players = [("Marco", 80, 312), ("Eleni", 95, 340), ("Sam", 80, 330), ("Yuki", 95, 301)]
solution: |
  players = [("Marco", 80, 312), ("Eleni", 95, 340), ("Sam", 80, 330), ("Yuki", 95, 301)]
  ranking = sorted(players, key=lambda p: (-p[1], p[2]))
  print(" ".join(p[0] for p in ranking))
tests: |
  check(defined("ranking") and [p[0] for p in ranking] == ["Yuki", "Eleni", "Marco", "Sam"], "ranking should be Yuki, Eleni, Marco, Sam.")
  check(output.strip() == "Yuki Eleni Marco Sam", "Print the names in order: Yuki Eleni Marco Sam")
  check("key=" in source, "Use sorted with a key function.")
hints:
  - "`sorted(players, key=lambda p: (-p[1], p[2]))`"
  - "Then join the names: `\" \".join(p[0] for p in ranking)`."
```

````exercise
title: A discount factory
prompt: |
  Write `make_discount(percent)` that **returns a function**. The returned function takes a price and returns it reduced by `percent` per cent, rounded to 2 decimals.

  ```python
  summer_sale = make_discount(20)
  summer_sale(50)    # 40.0
  staff = make_discount(35)
  staff(19.99)       # 12.99
  ```
starter: |
  def make_discount(percent):
      pass
solution: |
  def make_discount(percent):
      def apply(price):
          return round(price * (1 - percent / 100), 2)
      return apply
tests: |
  check(defined("make_discount"), "Define make_discount.")
  sale = make_discount(20)
  check(callable(sale), "make_discount(20) should return a function.")
  check(sale(50) == 40.0, "make_discount(20)(50) should be 40.0.")
  check(make_discount(35)(19.99) == 12.99, "make_discount(35)(19.99) should be 12.99.")
  check(make_discount(0)(7.5) == 7.5, "A 0% discount should leave the price unchanged.")
  a, b = make_discount(10), make_discount(50)
  check(a(100) == 90.0 and b(100) == 50.0, "Each discount function should remember its own percent.")
hints:
  - "Inside `make_discount`, define another function that takes `price`."
  - "Return the inner function itself, without brackets: `return apply`."
````

```quiz
- q: "What is the difference between `f` and `f()`?"
  options:
    - "None, they are the same"
    - "`f` is the function itself; `f()` calls it and gives its result"
    - "`f()` is the function; `f` calls it"
  answer: 1
  explain: "Without brackets you refer to the function as a value; with brackets you call it."
- q: "What does `(lambda a, b: a + b)(2, 3)` give?"
  options:
    - "`5`"
    - "`(2, 3)`"
    - "A function"
  answer: 0
  explain: "The lambda is called immediately with 2 and 3 and returns their sum."
- q: "What is `max([\"kiwi\", \"fig\", \"banana\"], key=len)`?"
  options:
    - "`\"kiwi\"`"
    - "`\"fig\"`"
    - "`\"banana\"`"
  answer: 2
  explain: "key=len compares the lengths, and banana is the longest."
```

## Key ideas

- Functions are values: assign them, store them, pass them, return them.
- A higher-order function takes or returns functions.
- `lambda args: expression` is a small unnamed function.
- `key=` tells `sorted`, `min` and `max` what to compare.
- A closure is an inner function that remembers the variables of the function that created it.
