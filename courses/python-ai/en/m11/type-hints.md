---
title: Type hints
status: published
description: Annotate variables, parameters and return values with type hints, use the common forms for collections, optional values and unions, and know what checkers do with them.
objectives:
  - "Write type hints for functions, including collections and optional values"
  - "Read hints such as list[str], dict[str, int] and int | None"
  - "Explain what type checkers do, and what hints do not do"
---
In Module 6 you saw that a function can say what types it expects: `def mean(values: list[float]) -> float:`. In larger programs, and in almost every modern library, you will find hints everywhere. They make code easier to read and let tools catch mistakes before the program runs.

## The basics

```python run
def greet(name: str, times: int = 1) -> str:
    return ", ".join([f"Hello {name}"] * times)

def is_adult(age: int) -> bool:
    return age >= 18

def log(message: str) -> None:        # None: returns nothing useful
    print(f"[log] {message}")

count: int = 0                         # variables can be annotated too
print(greet("Ada", 2), is_adult(17))
log("done")
```

## Collections

The built-in collection types take the types of their contents in square brackets:

```python run
def total(prices: list[float]) -> float:
    return sum(prices)

def index_by_name(people: list[dict[str, str]]) -> dict[str, dict[str, str]]:
    return {p["name"]: p for p in people}

point: tuple[float, float] = (37.98, 23.73)       # exactly two floats
scores: tuple[int, ...] = (90, 85, 77)            # any number of ints
tags: set[str] = {"python", "ai"}
print(total([2.2, 1.8]), index_by_name([{"name": "Ada", "city": "London"}]))
```

## Optional values and unions

`X | Y` means "either type". The most common case is a value that may be `None`:

```python run
def find(items: list[str], wanted: str) -> int | None:
    """Return the position of wanted, or None if it is not there."""
    for i, item in enumerate(items):
        if item == wanted:
            return i
    return None

def parse(value: str | int) -> int:
    return int(value)

print(find(["a", "b"], "b"), find(["a"], "z"), parse("7") + parse(3))
```

In older code you will see the same ideas written as `Optional[int]` and `Union[str, int]`, imported from the `typing` module, and `List[str]` instead of `list[str]`. They mean the same thing.

A few more names from `typing` that you will meet:

```python run
from typing import Any, Callable, Iterable, Iterator

def apply(func: Callable[[int], int], values: Iterable[int]) -> list[int]:
    return [func(v) for v in values]

def countdown(n: int) -> Iterator[int]:
    while n > 0:
        yield n
        n -= 1

def describe(x: Any) -> str:          # any type at all
    return repr(x)

print(apply(abs, [-1, 2]), list(countdown(3)), describe({1: 2}))
```

`Iterable` accepts lists, tuples, sets, generators… anything you can loop over, which makes a function more flexible than requiring `list`.

## What hints do and do not do

Python itself **ignores** hints when running the program:

```python run
def double(n: int) -> int:
    return n * 2

print(double("ha"))      # no error: hints are not enforced
```

Their value comes from tools. A **type checker** such as mypy or pyright reads your code without running it and reports mistakes like `double("ha")` before they become bugs. Editors use the same information for autocompletion and warnings as you type. Data classes, and libraries such as FastAPI and pydantic, also read hints to build behaviour from them.

````exercise
title: Annotate the functions
prompt: |
  Add type hints to every parameter and return value of the three functions. Do not change what they do.

  - `average` takes a list of floats and returns a float, or `None` for an empty list;
  - `word_lengths` takes a string and returns a dictionary from strings to ints;
  - `first_long` takes any iterable of strings and a minimum length (int, default 5) and returns a string or `None`.
starter: |
  def average(values):
      if not values:
          return None
      return sum(values) / len(values)

  def word_lengths(text):
      return {w: len(w) for w in text.split()}

  def first_long(words, minimum=5):
      for w in words:
          if len(w) >= minimum:
              return w
      return None
solution: |
  from typing import Iterable

  def average(values: list[float]) -> float | None:
      if not values:
          return None
      return sum(values) / len(values)

  def word_lengths(text: str) -> dict[str, int]:
      return {w: len(w) for w in text.split()}

  def first_long(words: Iterable[str], minimum: int = 5) -> str | None:
      for w in words:
          if len(w) >= minimum:
              return w
      return None
tests: |
  import typing
  def hints(f):
      return {k: str(v).replace("typing.", "").replace("collections.abc.", "") for k, v in typing.get_type_hints(f).items()}
  h = hints(average)
  check(h.get("values") == "list[float]" and h.get("return") in ("float | None", "Optional[float]"), "average: values: list[float], returns float | None.")
  h = hints(word_lengths)
  check(h.get("text") == "<class 'str'>" and h.get("return") == "dict[str, int]", "word_lengths: text: str, returns dict[str, int].")
  h = hints(first_long)
  check(h.get("words") == "Iterable[str]" and h.get("minimum") == "<class 'int'>" and h.get("return") in ("str | None", "Optional[str]"), "first_long: words: Iterable[str], minimum: int, returns str | None.")
  check(average([1.0, 2.0]) == 1.5 and average([]) is None and first_long(["hi", "hello"]) == "hello", "The functions should behave exactly as before.")
hints:
  - "Parameters: `name: type`; return: `-> type` before the colon."
  - "`from typing import Iterable` for the words parameter."
  - "\"or None\" is written `float | None`."
````

```quiz
- q: "What does `def f(x: int) -> str:` promise?"
  options:
    - "Python will raise an error if x is not an int"
    - "That f expects an int and returns a str; tools can check this, Python does not"
    - "That f converts x to str"
  answer: 1
  explain: "Hints are documentation that type checkers and editors use; they are not enforced at run time."
- q: "How do you write \"an int, or None\"?"
  options:
    - "`int or None`"
    - "`int | None`"
    - "`int + None`"
  answer: 1
  explain: "X | Y is a union. Older code writes Optional[int]."
- q: "Why annotate a parameter as `Iterable[str]` rather than `list[str]`?"
  options:
    - "It is shorter"
    - "It accepts any iterable of strings: lists, tuples, sets, generators, files"
    - "Lists are deprecated"
  answer: 1
  explain: "Ask for the least you need, and more callers can use the function."
```

## Key ideas

- Hints: `param: type`, `-> return_type`; `None` for no useful result.
- Collections: `list[str]`, `dict[str, int]`, `tuple[float, float]`, `set[str]`.
- `X | None` for optional values; `Iterable`, `Callable`, `Any` from `typing`.
- Python does not enforce hints; type checkers, editors and some libraries use them.
