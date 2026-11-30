---
title: Decorators
status: published
description: Understand decorators as functions that wrap other functions, pass any arguments through with *args and **kwargs, keep names with functools.wraps, and build decorators that take settings.
objectives:
  - "Explain what the @ line above a def does"
  - "Write a decorator that adds behaviour before and after a function runs"
  - "Pass any arguments through a wrapper with *args and **kwargs"
  - "Keep a function's name with functools.wraps, and write decorators that take settings"
---
Think about a phone case. You put your phone inside it, and the phone works **exactly** as before: you can still call, text and play games. But now it has something extra: it is protected when it falls, and maybe it has a stand or a pocket for a card. The case does not change the phone itself. It **wraps** it, and adds something around it.

A **decorator** is a phone case for a function. It takes a function, wraps it, and gives back a new function that still does the original job, plus something extra: printing a message, counting the calls, checking the inputs, remembering answers.

You have already used some: `@cache` in Module 9, and `@property` and `@dataclass` in Module 10. In this lesson you will see how they work, and you will write your own.

## Two things you already know

Decorators are built from two ideas from Module 6.

**1. A function is a value.** You can store it in a variable and pass it to another function, without calling it:

```python run
def greet(name):
    return f"hello, {name}"

say = greet          # no brackets: the function itself
print(say("Mia"))
```

**2. A function can make and return another function:**

```python run
def make_adder(n):
    def add(x):
        return x + n
    return add

add_ten = make_adder(10)
print(add_ten(5))
```

`make_adder` builds a brand-new function, `add`, and hands it back. The new function remembers `n`, even after `make_adder` has finished.

Put these two ideas together: a function that **takes** a function and **returns** a new function. That is a decorator.

## Your first decorator, by hand

Here is a decorator called `loud`. It takes a function, and gives back a new one that calls the original, then shouts the result:

```python run
def loud(func):
    def wrapper(name):
        result = func(name)
        return result.upper() + "!"
    return wrapper

def greet(name):
    return f"hello, {name}"

greet = loud(greet)
print(greet("Mia"))
```

Let us follow it step by step:

1. `loud(greet)` is called. Inside, Python creates a new function called `wrapper`, which remembers `func` (the original `greet`). `loud` returns `wrapper`.
2. `greet = loud(greet)` puts that wrapper into the name `greet`. From now on, `greet` means the wrapper, the phone in its case.
3. `greet("Mia")` calls the **wrapper** with `"Mia"`. The wrapper calls the original function, gets `"hello, Mia"`, and returns `"HELLO, MIA!"`.

The original function was not changed at all. It is still inside, doing its job. The wrapper only adds something around it.

## The @ line

Writing `greet = loud(greet)` after every function would be boring, so Python has a shortcut. Put `@loud` on the line above the `def`:

```python run
def loud(func):
    def wrapper(name):
        return func(name).upper() + "!"
    return wrapper

@loud
def greet(name):
    return f"hello, {name}"

print(greet("Leo"))
```

`@loud` above `def greet` means exactly the same as writing `greet = loud(greet)` straight after the function. Nothing more, nothing less. When you see an `@` line, read it as "wrap this function in that decorator".

## Any arguments at all: *args and **kwargs

Our wrapper only works for functions with exactly **one** argument, because it is written as `wrapper(name)`. A good decorator should work for **any** function, whatever arguments it takes.

In Module 6, you learned that `*args` collects any number of positional arguments into a tuple. There is a partner for keyword arguments: `**kwargs` (two stars) collects them into a **dictionary**:

```python run
def show(*args, **kwargs):
    print("args:", args)
    print("kwargs:", kwargs)

show(1, 2, size="large", milk=False)
```

The plain values go into the tuple `args`; the `name=value` ones go into the dictionary `kwargs` ("keyword arguments"). The names `args` and `kwargs` are just a tradition; the stars are what matter.

The stars also work the other way. In a **call**, `*args` unpacks a tuple into separate arguments, and `**kwargs` unpacks a dictionary into keyword arguments. So a wrapper can accept everything and pass everything on, unchanged:

```python run
def loud(func):
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper() + "!"
    return wrapper

@loud
def greet(name, greeting="hello"):
    return f"{greeting}, {name}"

print(greet("Ava"))
print(greet("Sam", greeting="good morning"))
```

Now `loud` works with any function that returns text, however many arguments it takes. Almost every decorator you will ever write has this shape:

```text
def decorator(func):
    def wrapper(*args, **kwargs):
        # something before
        result = func(*args, **kwargs)
        # something after
        return result
    return wrapper
```

## Before and after

A wrapper can do things **before** the original function runs, **after** it runs, or both. This decorator writes a little diary of every call:

```python run
def logged(func):
    def wrapper(*args, **kwargs):
        print(f"calling {func.__name__} with {args}")
        result = func(*args, **kwargs)
        print(f"{func.__name__} gave back {result}")
        return result
    return wrapper

@logged
def add(a, b):
    return a + b

total = add(3, 4)
print(total)
```

Every function has a `__name__`, its name as text, which is handy for messages like these. Notice the last line of the wrapper: `return result`. Without it, the wrapper would return `None`, and `total` would be `None`. The case must still let the phone work!

## Keeping the name tag: functools.wraps

There is a small problem. After decorating, what is the function's name?

```python run
def logged(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@logged
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__)
print(add.__doc__)
```

It says `wrapper`, and the docstring is gone! Because `add` now **is** the wrapper. That makes error messages and help pages confusing: every decorated function would be called "wrapper".

The fix is in the `functools` module from Module 9. Put `@wraps(func)` above the wrapper. It copies the original's name, docstring and other details onto the wrapper, like moving the name tag from the phone onto its case:

```python run
from functools import wraps

def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@logged
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__)
print(add.__doc__)
```

Yes, `wraps` is itself a decorator, used to decorate the wrapper. Always use it: it costs one line and saves a lot of confusion.

## How @cache works

In Module 9, `@cache` made a slow function fast by remembering its answers. Now you can build a simple version yourself. The wrapper keeps a dictionary of answers it has already worked out:

```python run
from functools import wraps

def remember(func):
    answers = {}
    @wraps(func)
    def wrapper(n):
        if n not in answers:
            answers[n] = func(n)
        return answers[n]
    return wrapper

@remember
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(80))
```

Without `@remember`, `fib(80)` would take longer than your whole life, because the same small answers are worked out again and again (you saw this in Module 6). With it, each answer is worked out once, then looked up in the dictionary. The wrapper does not change how Fibonacci numbers are calculated; it only adds a memory around it.

This also shows something important: the `answers` dictionary lives in `remember`, but the wrapper can still use it, long after `remember` has finished. Each decorated function gets its **own** dictionary, because `remember` runs once for each function it decorates.

## Decorators with settings

Sometimes you want to give a decorator a setting, like `@repeat(3)` to run a function three times. For that, you need **one more layer**: a function that takes the setting and **builds** the decorator:

```python run
from functools import wraps

def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def cheer(name):
    print(f"Go, {name}!")

cheer("Priya")
```

Three layers look scary, but each one has a single job:

| Layer | Receives | Job |
|---|---|---|
| `repeat(times)` | the setting | builds a decorator that remembers the setting |
| `decorator(func)` | the function | wraps it |
| `wrapper(*args, **kwargs)` | the arguments | runs when the function is called |

`@repeat(3)` first **calls** `repeat(3)`. That returns `decorator`, and then Python does `cheer = decorator(cheer)`. That is why there are brackets after `repeat`, but no brackets after `loud`: `loud` already is a decorator, while `repeat(3)` makes one.

## Stacking decorators

A function can wear several decorators. They are applied from the **bottom up**: the one nearest the `def` wraps the function first, and the top one wraps everything.

```python run
from functools import wraps

def loud(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

def excited(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs) + "!!!"
    return wrapper

@excited
@loud
def greet(name):
    return f"hi, {name}"

print(greet("Zara"))
```

This is the same as `greet = excited(loud(greet))`: first `loud` wraps it, then `excited` wraps that. Like putting a phone in a case, and then the case in a bag.

## Where decorators are useful

Decorators shine for jobs that many functions need, but that are not their main job: printing a diary of calls, timing how long things take, remembering answers, checking inputs, or trying again when the internet is slow. Instead of copying the same lines into twenty functions, you write them once, in a decorator, and add one `@` line to each function.

## Common mistakes

**Forgetting `return wrapper`.** Then the decorator returns `None`, and your function becomes `None`. Calling it gives `TypeError: 'NoneType' object is not callable`.

**Forgetting `return result` inside the wrapper.** The function still runs, but always gives back `None`.

**Calling the function too early.** `return wrapper()` (with brackets) calls the wrapper immediately. Return the function itself: `return wrapper`.

**Brackets in the wrong place.** A plain decorator is used as `@loud`. A decorator with settings is used as `@repeat(3)`. Writing `@loud()` calls `loud` with no function and fails.

**Forgetting `@wraps(func)`.** Everything works, but every decorated function is called "wrapper".

## Your turn

````exercise
title: Say please
prompt: |
  Write a decorator `polite` that adds `", please"` to the end of whatever text the decorated function returns. Use `*args, **kwargs` so it works with any function. Then decorate `order` with it, and print `order("tea")` and `order("cake", 2)`:

  ```text
  1 tea, please
  2 cake, please
  ```
starter: |
  def polite(func):
      pass

  def order(item, how_many=1):
      return f"{how_many} {item}"

  print(order("tea"))
  print(order("cake", 2))
solution: |
  def polite(func):
      def wrapper(*args, **kwargs):
          return func(*args, **kwargs) + ", please"
      return wrapper

  @polite
  def order(item, how_many=1):
      return f"{how_many} {item}"

  print(order("tea"))
  print(order("cake", 2))
tests: |
  check(output_lines == ["1 tea, please", "2 cake, please"], "Print '1 tea, please', then '2 cake, please'.")
  check(order(how_many=3, item="buns") == "3 buns, please", "The wrapper should pass keyword arguments on too: use **kwargs.")
  check("@polite" in source, "Decorate order with @polite.")
hints:
  - "Inside polite, define wrapper(*args, **kwargs), and return wrapper at the end."
  - "The wrapper returns func(*args, **kwargs) + \", please\"."
  - "Put @polite on the line above def order."
````

````exercise
title: Count the calls
prompt: |
  Write a decorator `counted` that counts how many times the decorated function has been called. Store the count on the wrapper as `wrapper.calls`, starting at 0 (functions can have their own values, like objects). Use `functools.wraps`, and pass through all the arguments and the result.

  ```text
  @counted
  def add(a, b):
      return a + b

  add(1, 2)
  add(3, 4)
  print(add.calls)    # 2
  ```
starter: |
  from functools import wraps

  def counted(func):
      pass
solution: |
  from functools import wraps

  def counted(func):
      @wraps(func)
      def wrapper(*args, **kwargs):
          wrapper.calls += 1
          return func(*args, **kwargs)
      wrapper.calls = 0
      return wrapper
tests: |
  @counted
  def add(a, b):
      """Add two numbers."""
      return a + b
  check(add.calls == 0, "Before any call, calls should be 0.")
  check(add(1, 2) == 3 and add(b=10, a=5) == 15, "The decorated function should still work, including with keyword arguments.")
  check(add.calls == 2, "After two calls, calls should be 2.")
  check(add.__name__ == "add" and add.__doc__ == "Add two numbers.", "Use functools.wraps so the name and docstring are kept.")
  @counted
  def other():
      return "x"
  other()
  check(other.calls == 1 and add.calls == 2, "Each decorated function should have its own counter.")
hints:
  - "Define wrapper(*args, **kwargs) inside counted, with @wraps(func) above it."
  - "Before returning the wrapper, set wrapper.calls = 0. Inside the wrapper, add 1 to wrapper.calls."
````

```exercise
title: Remember the answers
prompt: |
  Write a decorator `remember` that keeps a dictionary of answers, like the one in the lesson, so each answer is only worked out once. It should work for functions with **any** positional arguments: use the tuple `args` as the dictionary key.

  `slow_square` below prints a line every time it really works something out. Decorate it, then call `slow_square(4)` twice and `slow_square(5)` once. Only two "working out" lines should appear:

  `working out 4`, `16`, `16`, `working out 5`, `25`
starter: |
  from functools import wraps

  def remember(func):
      pass

  def slow_square(n):
      print(f"working out {n}")
      return n * n

  print(slow_square(4))
  print(slow_square(4))
  print(slow_square(5))
solution: |
  from functools import wraps

  def remember(func):
      answers = {}
      @wraps(func)
      def wrapper(*args):
          if args not in answers:
              answers[args] = func(*args)
          return answers[args]
      return wrapper

  @remember
  def slow_square(n):
      print(f"working out {n}")
      return n * n

  print(slow_square(4))
  print(slow_square(4))
  print(slow_square(5))
tests: |
  check(output_lines == ["working out 4", "16", "16", "working out 5", "25"], "Each answer should be worked out only once.")
  import io, contextlib
  @remember
  def plus(a, b):
      print("adding")
      return a + b
  buffer = io.StringIO()
  with contextlib.redirect_stdout(buffer):
      results = [plus(1, 2), plus(1, 2), plus(2, 1)]
  check(results == [3, 3, 3] and buffer.getvalue().count("adding") == 2, "remember should work with two arguments: (1, 2) and (2, 1) are different keys.")
  check(slow_square.__name__ == "slow_square", "Use functools.wraps.")
hints:
  - "Create answers = {} inside remember, before defining the wrapper."
  - "args is a tuple, such as (4,), so it can be a dictionary key."
  - "if args not in answers: answers[args] = func(*args). Then return answers[args]."
```

````exercise
title: Cap the result
prompt: |
  Write a decorator **with a setting**, `at_most(limit)`, which makes sure a function never returns more than `limit`: if the result is bigger, the wrapper returns `limit` instead. Use three layers, and `functools.wraps`.

  A game gives 10 points for each star collected, but the score shown can never go above 100:

  ```text
  @at_most(100)
  def score(stars):
      return stars * 10

  print(score(4))     # 40
  print(score(15))    # 100
  ```
starter: |
  from functools import wraps

  def at_most(limit):
      pass
solution: |
  from functools import wraps

  def at_most(limit):
      def decorator(func):
          @wraps(func)
          def wrapper(*args, **kwargs):
              result = func(*args, **kwargs)
              return min(result, limit)
          return wrapper
      return decorator
tests: |
  @at_most(100)
  def score(stars):
      """Ten points per star."""
      return stars * 10
  check(score(4) == 40, "score(4) should be 40.")
  check(score(15) == 100, "score(15) should be capped at 100.")
  check(score(stars=10) == 100, "Keyword arguments should be passed on too.")
  @at_most(5)
  def add(a, b):
      return a + b
  check(add(1, 2) == 3 and add(4, 4) == 5, "With @at_most(5), add(4, 4) should give 5.")
  check(score.__name__ == "score" and score.__doc__ == "Ten points per star.", "Use functools.wraps.")
hints:
  - "at_most(limit) defines and returns decorator(func); decorator defines and returns wrapper(*args, **kwargs)."
  - "Inside the wrapper: result = func(*args, **kwargs), then return min(result, limit)."
````

```quiz
- q: "What does `@loud` above `def greet(...)` mean?"
  options:
    - "`greet = loud(greet)` straight after the def"
    - "`loud = greet(loud)`"
    - "Call greet once, loudly"
  answer: 0
  explain: "The decorator receives the function, and whatever it returns replaces the function."
- q: "In `def wrapper(*args, **kwargs)`, what is `kwargs`?"
  options:
    - "A tuple of the positional arguments"
    - "A dictionary of the keyword arguments"
    - "The number of arguments"
  answer: 1
  explain: "Two stars collect name=value arguments into a dictionary. One star collects positional ones into a tuple."
- q: "A decorator forgets `return result` in its wrapper. What happens?"
  options:
    - "A SyntaxError"
    - "The decorated function still runs, but always gives back None"
    - "The function is not called at all"
  answer: 1
  explain: "A function without return gives back None, and the wrapper is now the function."
- q: "Why use `@wraps(func)` on a wrapper?"
  options:
    - "It makes the function faster"
    - "It keeps the original function's name and docstring"
    - "Python needs it for decorators to work"
  answer: 1
  explain: "Without it, every decorated function is called 'wrapper' in messages and help."
- q: "In `@repeat(3)`, what does `repeat(3)` give back?"
  options:
    - "The number 3"
    - "A decorator, which then wraps the function"
    - "The decorated function"
  answer: 1
  explain: "A decorator with settings is a function that builds the real decorator."
- q: "With `@excited` on top of `@loud` on top of `def greet`, what is it the same as?"
  options:
    - "`greet = excited(loud(greet))`"
    - "`greet = loud(excited(greet))`"
    - "Only the top decorator is used"
  answer: 0
  explain: "Decorators apply from the bottom up: the nearest one wraps the function first."
```

## Key ideas

- A decorator takes a function and returns a new function that wraps it. `@d` above a `def` means `f = d(f)`.
- The wrapper usually does something before and after calling the original, and must `return` its result.
- `*args` collects positional arguments into a tuple; `**kwargs` collects keyword arguments into a dictionary. Together they pass everything through.
- `@wraps(func)` keeps the original's name and docstring.
- A decorator with settings needs a third layer: `@repeat(3)` calls `repeat(3)`, which returns the real decorator.
- Stacked decorators apply from the bottom up.

## New words

- **Decorator**: a function that takes a function and returns a wrapped version of it, used with `@` above a `def`.
- **Wrapper**: the new function a decorator returns; it calls the original inside.
- **`**kwargs`**: a parameter with two stars, which collects keyword arguments into a dictionary.
