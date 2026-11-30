---
title: Decorators
status: published
description: Understand decorators as functions that wrap functions, write your own for timing, logging, retries and validation, accept arguments, and preserve metadata with functools.wraps.
objectives:
  - "Explain what the @decorator syntax does"
  - "Write decorators that add behaviour before and after a function call"
  - "Write decorators that take arguments, using functools.wraps"
---
You have already used decorators: `@property`, `@dataclass`, `@cache`. Each one takes a function or class and returns an improved version of it. Now that you know functions are values (Module 6) and can be defined inside other functions, you can write your own.

## A decorator is a function that wraps a function

```python run
def shout(func):
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper() + "!"
    return wrapper

def greet(name):
    return f"hello, {name}"

greet = shout(greet)          # wrap it by hand
print(greet("ada"))
```

`shout` receives a function and returns a new one, `wrapper`, which calls the original and changes its result. `*args, **kwargs` accepts and passes on any arguments at all, so the wrapper works for any function.

The `@` line is just a shorter way to write `greet = shout(greet)`:

```python run
def shout(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper() + "!"
    return wrapper

@shout
def greet(name):
    return f"hello, {name}"

print(greet("grace"))
```

## Useful decorators

Decorators shine for **cross-cutting concerns**: behaviour that many functions need but that is not their main job, such as timing, logging, checking permissions or retrying.

```python run
import time
from functools import wraps

def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {(time.perf_counter() - start) * 1000:.1f} ms")
        return result
    return wrapper

@timed
def slow_sum(n):
    """Add up the numbers below n, the slow way."""
    total = 0
    for i in range(n):
        total += i
    return total

print(slow_sum(300_000))
print(slow_sum.__name__, "-", slow_sum.__doc__)
```

`@wraps(func)` copies the original function's name, docstring and other details onto the wrapper. Without it, every decorated function would be called `wrapper` in tracebacks and documentation. Always use it.

## Decorators with arguments

To configure a decorator, add one more layer: a function that takes the settings and returns the actual decorator.

```python run
from functools import wraps

def retry(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as err:
                    print(f"attempt {attempt} failed: {err}")
            raise ConnectionError(f"{func.__name__} failed {times} times")
        return wrapper
    return decorator

calls = {"n": 0}

@retry(times=3)
def fetch_prices():
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("network busy")
    return {"espresso": 2.20}

print(fetch_prices())
```

`@retry(times=3)` first calls `retry(3)`, which returns `decorator`, and that decorates `fetch_prices`. Three layers look intimidating, but each one has a single job: settings, function, call.

## Stacking

Several decorators can be stacked. They apply from the bottom up: the one nearest the function wraps it first.

```python
@timed
@retry(times=3)
def fetch_prices(): ...
```

Here `retry` wraps the function, and `timed` wraps the result, so the time measured includes the retries.

````exercise
title: Count the calls
prompt: |
  Write a decorator `counted` that counts how many times the decorated function has been called. Store the count in an attribute `calls` on the wrapper (start at 0), use `functools.wraps`, and pass through any arguments and the return value.

  ```python
  @counted
  def add(a, b):
      return a + b

  add(1, 2); add(3, 4)
  add.calls       # 2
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
  check(add(1, 2) == 3 and add(b=10, a=5) == 15, "The decorated function should still work, including keyword arguments.")
  check(add.calls == 2, "After two calls, calls should be 2.")
  check(add.__name__ == "add" and add.__doc__ == "Add two numbers.", "Use functools.wraps so the name and docstring are kept.")
  @counted
  def other():
      return "x"
  other()
  check(other.calls == 1 and add.calls == 2, "Each decorated function should have its own counter.")
hints:
  - "Define `wrapper(*args, **kwargs)` inside `counted`, decorated with `@wraps(func)`."
  - "Functions can have attributes: set `wrapper.calls = 0` before returning it, and add 1 inside it."
````

````exercise
title: Validate the arguments
prompt: |
  Write a decorator with an argument, `positive(*names)`, that checks the named keyword or positional arguments of a function are greater than zero before calling it, and raises `ValueError` naming the argument otherwise, such as `price must be positive, not -3`.

  To find each argument's value whether it was passed by position or by keyword, use `inspect.signature(func).bind(*args, **kwargs).arguments`, a dictionary from parameter names to values.
starter: |
  import inspect
  from functools import wraps

  def positive(*names):
      pass

  @positive("price", "quantity")
  def line_total(item, price, quantity=1):
      return round(price * quantity, 2)
solution: |
  import inspect
  from functools import wraps

  def positive(*names):
      def decorator(func):
          sig = inspect.signature(func)
          @wraps(func)
          def wrapper(*args, **kwargs):
              values = sig.bind(*args, **kwargs).arguments
              for name in names:
                  if name in values and not values[name] > 0:
                      raise ValueError(f"{name} must be positive, not {values[name]}")
              return func(*args, **kwargs)
          return wrapper
      return decorator

  @positive("price", "quantity")
  def line_total(item, price, quantity=1):
      return round(price * quantity, 2)
tests: |
  check(line_total("tea", 2.5, 3) == 7.5 and line_total("tea", 2.5) == 2.5, "Valid calls should work, with or without the default quantity.")
  check(line_total(item="tea", quantity=2, price=1.1) == 2.2, "Keyword arguments should work too.")
  def message(*args, **kwargs):
      try:
          line_total(*args, **kwargs)
      except ValueError as err:
          return str(err)
      return None
  check(message("tea", -3) == "price must be positive, not -3", "A negative price should raise ValueError('price must be positive, not -3').")
  check(message("tea", 2, quantity=0) == "quantity must be positive, not 0", "A zero quantity passed by keyword should be rejected too.")
  check(line_total.__name__ == "line_total", "Use functools.wraps.")
hints:
  - "Three layers: `positive(*names)` returns `decorator(func)`, which returns `wrapper(*args, **kwargs)`."
  - "`inspect.signature(func).bind(*args, **kwargs).arguments` gives the values by name (defaults that were not passed are not included, and that is fine here)."
````

```quiz
- q: "What is `@timed` above `def f():` equivalent to?"
  options:
    - "`f = timed(f)` after the definition"
    - "`timed = f(timed)`"
    - "Calling f once with a timer"
  answer: 0
  explain: "The decorator receives the function and its return value replaces it."
- q: "Why use `functools.wraps` in a decorator?"
  options:
    - "It makes the wrapper faster"
    - "It keeps the original function's name and docstring on the wrapper"
    - "It is required by Python"
  answer: 1
  explain: "Without it, every decorated function looks like 'wrapper' in tracebacks and help."
- q: "In `@retry(times=3)`, what does `retry(times=3)` return?"
  options:
    - "The decorated function"
    - "A decorator, which is then applied to the function"
    - "The number 3"
  answer: 1
  explain: "A decorator with arguments is a function that builds the real decorator."
```

## Key ideas

- A decorator takes a function and returns a new function that wraps it; `@d` means `f = d(f)`.
- Wrappers use `*args, **kwargs` to pass everything through, and `@wraps(func)` to keep metadata.
- Decorators suit cross-cutting concerns: timing, logging, caching, retries, validation.
- A decorator with arguments adds one more layer; stacked decorators apply bottom-up.
