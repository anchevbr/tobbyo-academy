---
title: Type hints
status: published
description: Write type hints for parameters, results and variables, describe lists, dictionaries and values that may be None, and understand what hints do and what they do not do.
objectives:
  - "Write type hints for parameters, return values and variables"
  - "Read and write hints such as list[str], dict[str, int] and int | None"
  - "Use Iterable, Iterator and Callable from the typing module"
  - "Explain why Python does not check hints, and who does"
---
In a kitchen, the jars have labels: "sugar", "salt", "flour". A label tells everyone what **should** be inside, so nobody puts salt in their tea by mistake. But a label cannot stop anyone. If someone pours salt into the sugar jar, the label still says "sugar". The label is a promise and a help, not a lock.

**Type hints** are labels for your code. They say which type each parameter should be, what a function gives back, and what a variable holds. You met them briefly in Module 6, and again with data classes in Module 10. In this lesson you will learn to write them for everything, including lists, dictionaries and values that might be missing, and you will see exactly what they do and do not do.

## The basics

A hint goes after a colon, and the hint for the **result** of a function goes after an arrow `->`, before the final colon:

```python run
def greet(name: str, times: int = 1) -> str:
    return " ".join([f"Hello, {name}!"] * times)

def is_adult(age: int) -> bool:
    return age >= 18

print(greet("Mia", 2))
print(is_adult(12))
```

Read the first `def` line aloud: "`greet` takes a `name`, which is a string, and `times`, which is an int with a default of 1, and it **gives back** a string." Notice where the default goes: after the hint, `times: int = 1`.

A function that does not give back anything useful (it only prints, for example) returns `None`, so its hint is `-> None`:

```python run
def log(message: str) -> None:
    print(f"[log] {message}")

log("all done")
```

Variables can have hints too, although you usually only add them when the type is not obvious:

```python run
count: int = 0
names: list[str] = []
names.append("Leo")
print(count, names)
```

## Hints for collections

For a list, the type of the **items** goes in square brackets: `list[int]` means "a list of ints". The same pattern works for the other collections:

| Hint | Means | Example value |
|---|---|---|
| `list[str]` | a list of strings | `["tea", "cake"]` |
| `set[int]` | a set of ints | `{1, 5, 9}` |
| `dict[str, float]` | a dictionary from strings to floats | `{"tea": 2.2}` |
| `tuple[str, int]` | a tuple of exactly a string, then an int | `("Mia", 12)` |
| `tuple[int, ...]` | a tuple of any number of ints | `(90, 85, 77)` |

A dictionary hint has **two** types: the type of the keys, then the type of the values. A tuple hint lists the type of **each** position, because a tuple usually holds a fixed set of different things, like a name and an age. The three dots `...` mean "any number of these".

```python run
def total(prices: list[float]) -> float:
    return sum(prices)

def word_lengths(text: str) -> dict[str, int]:
    return {word: len(word) for word in text.split()}

def oldest(people: list[tuple[str, int]]) -> str:
    name, age = max(people, key=lambda p: p[1])
    return name

print(total([2.2, 1.8]))
print(word_lengths("the cat sat"))
print(oldest([("Mia", 12), ("Leo", 14), ("Ava", 9)]))
```

Hints can be **nested**, just like the values: `list[tuple[str, int]]` is "a list of (string, int) tuples". Reading from the outside in helps.

## Maybe a value, maybe None: X | None

Many functions **sometimes** give back nothing. A search might not find anything; a dictionary lookup with `.get` might find no key. In Python, "nothing" is `None`, so the result is "an int **or** None". The bar `|` means "or":

```python run
def find(items: list[str], wanted: str) -> int | None:
    """Return the position of wanted, or None if it is not there."""
    for i, item in enumerate(items):
        if item == wanted:
            return i
    return None

print(find(["tea", "cake", "bun"], "cake"))
print(find(["tea"], "pizza"))
```

This hint is a very useful warning to anyone who calls `find`: "careful, you might get `None`, so check before you do maths with it". Forgetting that check is one of the most common bugs in all programs, and the hint makes it visible.

`|` works for any types, not only `None`. `str | int` means "a string or an int":

```python run
def to_number(value: str | int) -> int:
    return int(value)

print(to_number("7") + to_number(3))
```

In older code, you will see the same ideas written with names from the `typing` module: `Optional[int]` instead of `int | None`, `Union[str, int]` instead of `str | int`, and `List[str]` with a capital L instead of `list[str]`. They mean exactly the same thing; the newer way is just shorter.

## More hints from the typing module

A few more names, from the `typing` module, come up all the time.

**`Iterable`** means "anything you can loop over": a list, a tuple, a set, a string, a generator, a file. Asking for `Iterable[str]` instead of `list[str]` makes a function more flexible, because callers can pass any of them:

```python run
from typing import Iterable

def shout_all(words: Iterable[str]) -> list[str]:
    return [w.upper() for w in words]

print(shout_all(["hi", "bye"]))
print(shout_all(("tea", "cake")))
print(shout_all(w for w in "a b c".split()))
```

**`Iterator`** is the hint for what a generator function gives back, from the first lesson of this module:

```python run
from typing import Iterator

def countdown(n: int) -> Iterator[int]:
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))
```

**`Callable`** means "a function". `Callable[[int], int]` is "a function that takes one int and gives back an int". The list in the first brackets holds the parameter types:

```python run
from typing import Callable

def apply_to_all(func: Callable[[int], int], values: list[int]) -> list[int]:
    return [func(v) for v in values]

print(apply_to_all(abs, [-1, 2, -3]))
```

**`Any`** means "any type at all". It switches off checking for that value, so use it only when a value really can be anything.

## What hints do not do

Here is the most important thing in this lesson. **Python does not check hints when your program runs.** Like the label on the jar, a hint cannot stop anything:

```python run
def double(n: int) -> int:
    return n * 2

print(double("ha"))
```

`double` says it takes an int, but we gave it a string, and Python ran it anyway: `"ha" * 2` is `"haha"`. No error at all. The hints are stored on the function, so tools can read them, but the running program ignores them:

```python run
def double(n: int) -> int:
    return n * 2

print(double.__annotations__)
```

Sometimes the wrong type does cause an error, but only because the **code** cannot work with it, not because of the hint:

```python run error
def half(n: int) -> float:
    return n / 2

print(half("4"))
```

The `TypeError` here comes from `"4" / 2`: you cannot divide a string. Python would have raised the same error with no hint at all.

## So who reads the hints?

If Python ignores them, why write them? Because many other things read them:

1. **People.** `def find(items: list[str], wanted: str) -> int | None` tells you how to use the function without reading its body. Hints are documentation that cannot fall out of date as easily as a comment.
2. **Your editor.** Code editors use hints to suggest the right methods as you type (after `name.`, it offers string methods because it knows `name` is a `str`), and to underline mistakes in red.
3. **Type checkers.** Programs such as **mypy** and **pyright** read your code **without running it** and report calls like `double("ha")` before they ever become bugs. Big projects run a type checker automatically, like a spell checker for types.
4. **Libraries.** Some tools build behaviour from hints. You saw `@dataclass` in Module 10 use them to find the fields. Libraries for building websites and checking data do the same.

If you really need a function to refuse the wrong type **while running**, you have to check it yourself, with `isinstance` and `raise`, as you learned in Module 7.

## Common mistakes

**Thinking hints are checked.** They are labels, not locks. Python runs the code whatever types you pass.

**Forgetting `| None`.** If a function can return `None`, say so. Otherwise readers will trust that they always get a value.

**Writing the default before the hint.** It is `times: int = 1`, not `times = 1: int`.

**Using `list` when any loopable thing would do.** If the function only loops over its input, `Iterable[str]` lets callers pass tuples, sets and generators too.

**Putting the arrow in the wrong place.** The return hint goes after the closing bracket and before the colon: `def f(x: int) -> str:`.

## Your turn

```exercise
title: Annotate the functions
prompt: |
  Add type hints to every parameter and every return value of the three functions. Do not change what they do.

  - `average` takes a list of floats, and returns a float, or `None` for an empty list.
  - `word_lengths` takes a string, and returns a dictionary from strings to ints.
  - `first_long` takes any iterable of strings and a minimum length (an int, default 5), and returns a string or `None`.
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
  check(h.get("values") == "list[float]" and h.get("return") in ("float | None", "Optional[float]"), "average: values should be list[float], and it returns float | None.")
  h = hints(word_lengths)
  check(h.get("text") == "<class 'str'>" and h.get("return") == "dict[str, int]", "word_lengths: text should be str, and it returns dict[str, int].")
  h = hints(first_long)
  check(h.get("words") == "Iterable[str]" and h.get("minimum") == "<class 'int'>" and h.get("return") in ("str | None", "Optional[str]"), "first_long: words should be Iterable[str], minimum int, and it returns str | None.")
  check(average([1.0, 2.0]) == 1.5 and average([]) is None and first_long(["hi", "hello"]) == "hello", "The functions should behave exactly as before.")
hints:
  - "Parameters: `name: type`. The result: `-> type` just before the colon."
  - "Add `from typing import Iterable` at the top for the words parameter."
  - "\"A float or None\" is written `float | None`."
```

```exercise
title: Hint a generator
prompt: |
  Write a generator function `evens_up_to(limit)` that yields the even numbers from 0 up to and including `limit`. Give it full type hints: `limit` is an int, and the function returns an `Iterator` of ints. Then print `list(evens_up_to(8))`:

  `[0, 2, 4, 6, 8]`
starter: |
  from typing import Iterator

  def evens_up_to(limit):
      return []

  print(list(evens_up_to(8)))
solution: |
  from typing import Iterator

  def evens_up_to(limit: int) -> Iterator[int]:
      n = 0
      while n <= limit:
          yield n
          n += 2

  print(list(evens_up_to(8)))
tests: |
  import typing, inspect
  check(output.strip() == "[0, 2, 4, 6, 8]", "Print [0, 2, 4, 6, 8].")
  check(list(evens_up_to(5)) == [0, 2, 4] and list(evens_up_to(0)) == [0], "evens_up_to(5) should give 0, 2, 4.")
  check(inspect.isgeneratorfunction(evens_up_to), "Use yield, so evens_up_to is a generator function.")
  h = {k: str(v).replace("typing.", "").replace("collections.abc.", "") for k, v in typing.get_type_hints(evens_up_to).items()}
  check(h.get("limit") == "<class 'int'>" and h.get("return") in ("Iterator[int]", "Iterable[int]", "Generator[int, None, None]"), "Hint limit as int and the result as Iterator[int].")
hints:
  - "The def line: def evens_up_to(limit: int) -> Iterator[int]:"
  - "Start n at 0, and while n <= limit: yield n, then add 2."
```

```exercise
title: Check it yourself
prompt: |
  The hint on `add_vat` says `price` is a float, but Python will not check it. Make the function check for itself: if `price` is not an `int` or a `float`, raise a `TypeError` with the message `price must be a number, not str` (using the real type's name, from `type(price).__name__`). Otherwise, return the price with 20% VAT, rounded to 2 decimals.
starter: |
  def add_vat(price: float) -> float:
      return round(price * 1.20, 2)
solution: |
  def add_vat(price: float) -> float:
      if not isinstance(price, (int, float)):
          raise TypeError(f"price must be a number, not {type(price).__name__}")
      return round(price * 1.20, 2)
tests: |
  check(add_vat(10) == 12.0 and add_vat(2.5) == 3.0, "add_vat(10) should be 12.0, and add_vat(2.5) should be 3.0.")
  def message(value):
      try:
          add_vat(value)
      except TypeError as err:
          return str(err)
      return None
  check(message("3") == "price must be a number, not str", "add_vat(\"3\") should raise TypeError('price must be a number, not str'). (Careful: \"3\" * 1.20 already fails, but with Python's own message.)")
  check(message([1]) == "price must be a number, not list", "add_vat([1]) should raise TypeError('price must be a number, not list').")
hints:
  - "isinstance(price, (int, float)) is True for ints and floats."
  - "type(price).__name__ gives the type's name as text, such as 'str'."
  - "raise TypeError(f\"price must be a number, not {type(price).__name__}\")"
```

```quiz
- q: "What does `def f(x: int) -> str:` promise?"
  options:
    - "Python will raise an error if x is not an int"
    - "That f expects an int and returns a string; tools can check this, but Python does not"
    - "That f turns x into a string"
  answer: 1
  explain: "Hints are labels that people, editors and type checkers use. The running program ignores them."
- q: "What happens when you run `def half(n: int) -> float: return n / 2` and then `half(\"4\")`?"
  options:
    - "It prints 2.0, because the hint converts \"4\" to 4"
    - "A TypeError, because a string cannot be divided by 2"
    - "A HintError"
  answer: 1
  explain: "The hint does nothing at run time. The error comes from the code itself: \"4\" / 2 is not allowed."
- q: "How do you write the hint \"an int, or None\"?"
  options:
    - "`int or None`"
    - "`int | None`"
    - "`int + None`"
  answer: 1
  explain: "The bar means 'or'. Older code writes Optional[int]."
- q: "What does `dict[str, int]` describe?"
  options:
    - "A dictionary with string keys and int values"
    - "A dictionary with int keys and string values"
    - "A list of strings and ints"
  answer: 0
  explain: "The key type comes first, then the value type."
- q: "Why might you write `Iterable[str]` instead of `list[str]` for a parameter?"
  options:
    - "It is shorter"
    - "So callers can pass any loopable thing: lists, tuples, sets, generators"
    - "Lists are not allowed in hints"
  answer: 1
  explain: "If the function only loops over its input, asking for less lets more callers use it."
- q: "Which tool reads your hints and reports type mistakes without running the program?"
  options:
    - "A type checker, such as mypy"
    - "The print function"
    - "Python itself, every time the program starts"
  answer: 0
  explain: "Type checkers, and editors, read the code without running it."
```

## Key ideas

- Hints: `param: type` for parameters, `-> type` for the result, `name: type = value` for variables. `-> None` when nothing useful comes back.
- Collections: `list[str]`, `set[int]`, `dict[str, int]` (keys, then values), `tuple[str, int]`, `tuple[int, ...]`.
- `X | None` means "an X, or nothing". `str | int` means "a string or an int".
- From `typing`: `Iterable` (anything loopable), `Iterator` (what generators give back), `Callable` (a function), `Any`.
- **Python does not check hints while running.** People, editors, type checkers and some libraries use them. To refuse wrong types at run time, check with `isinstance` and `raise`.

## New words

- **Type hint** (or **annotation**): a label in the code saying which type a value should have.
- **Type checker**: a program, such as mypy or pyright, that reads code without running it and reports type mistakes.
- **Union**: a hint meaning "one of these types", written with `|`.
- **Iterable**: anything you can loop over with `for`.
