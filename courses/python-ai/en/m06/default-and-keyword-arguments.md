---
title: Default and keyword arguments
status: published
description: Give parameters default values, call functions with named arguments, avoid the mutable default trap, and accept any number of arguments with *args.
objectives:
  - "Give parameters default values"
  - "Call functions with keyword arguments for clarity"
  - "Avoid the mutable default argument bug, and use *args"
---
Functions in real code often have options. `print` is a good example: you have already used its `end=` option. This lesson shows how to give your own functions options with sensible defaults.

## Default values

A parameter can have a **default value**, used when the caller leaves it out:

```python run
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"))
print(greet("Ada", "Good morning"))
```

Parameters with defaults must come after those without.

## Keyword arguments

Any argument can be passed **by name**. Then the order no longer matters, and the call explains itself:

```python run
def book_room(guest, nights, breakfast=False, late_checkout=False):
    extras = []
    if breakfast:
        extras.append("breakfast")
    if late_checkout:
        extras.append("late checkout")
    return f"{guest}: {nights} nights" + (f" with {', '.join(extras)}" if extras else "")

print(book_room("Eleni", 3, late_checkout=True))
print(book_room(nights=2, guest="Marco", breakfast=True))
```

Compare `book_room("Eleni", 3, False, True)` with `book_room("Eleni", 3, late_checkout=True)`. The second says what `True` means. Use keywords whenever an argument's meaning is not obvious, especially for `True`/`False` options.

You have used keyword arguments already: `sorted(words, key=len, reverse=True)` and `print(x, end="")`.

## The mutable default trap

A default value is created **once**, when the function is defined, and shared by every call. With numbers and strings that is harmless. With a list, it causes a famous bug:

```python run
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("tea"))
print(add_item("cake"))    # the same list as before!
```

The fix is to use `None` as the default and create a new list inside the function:

```python run
def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add_item("tea"))
print(add_item("cake"))
```

## Any number of arguments

A parameter with a `*` in front collects any number of positional arguments into a tuple. By convention it is called `*args`:

```python run
def average(*numbers):
    if not numbers:
        return None
    return sum(numbers) / len(numbers)

print(average(4, 8))
print(average(3, 5, 7, 9))
print(average())
```

Its cousin `**kwargs` collects keyword arguments into a dictionary. You will see it in library code; you rarely need to write it in your own.

```exercise
title: Flexible price formatter
prompt: |
  Write `format_price(amount, currency="€", decimals=2)` that returns the amount formatted with the given number of decimals and the currency symbol in front, for example:

  - `format_price(3.5)` → `"€3.50"`
  - `format_price(1200, currency="$", decimals=0)` → `"$1200"`
  - `format_price(9.99, decimals=1)` → `"€10.0"`

  Tip: a format specification can be built from a variable: `f"{amount:.{decimals}f}"`.
starter: |
  def format_price(amount):
      pass
solution: |
  def format_price(amount, currency="€", decimals=2):
      return f"{currency}{amount:.{decimals}f}"
tests: |
  check(defined("format_price"), "Define format_price.")
  check(format_price(3.5) == "€3.50", "format_price(3.5) should return '€3.50'.")
  check(format_price(1200, currency="$", decimals=0) == "$1200", "format_price(1200, currency='$', decimals=0) should return '$1200'.")
  check(format_price(9.99, decimals=1) == "€10.0", "format_price(9.99, decimals=1) should return '€10.0'.")
  check(format_price(5, "£") == "£5.00", "The currency can also be given by position: format_price(5, '£') should return '£5.00'.")
hints:
  - "Give the two options defaults in the definition: `currency=\"€\", decimals=2`."
  - "`return f\"{currency}{amount:.{decimals}f}\"`"
```

```exercise
title: Fix the guest list bug
prompt: |
  `add_guest` should return a list containing the guests passed to it, starting from an empty list each time unless a list is given. But guests leak from one call into the next. Fix the function without changing how it is called.
starter: |
  def add_guest(name, guests=[]):
      guests.append(name)
      return guests

  party_a = add_guest("Ada")
  party_b = add_guest("Alan")
  print(party_a, party_b)
solution: |
  def add_guest(name, guests=None):
      if guests is None:
          guests = []
      guests.append(name)
      return guests

  party_a = add_guest("Ada")
  party_b = add_guest("Alan")
  print(party_a, party_b)
tests: |
  check(add_guest("X") == ["X"] and add_guest("Y") == ["Y"], "Each call without a list should start from an empty list.")
  existing = ["Grace"]
  check(add_guest("Linus", existing) == ["Grace", "Linus"], "When a list is given, the guest should be added to it.")
  check(output.strip() == "['Ada'] ['Alan']", "The program should print ['Ada'] ['Alan'].")
hints:
  - "The default list is created once and shared by every call."
  - "Use `guests=None` and create the list inside: `if guests is None: guests = []`."
```

```quiz
- q: "What does `greet(\"Sam\")` return?\n\n```python\ndef greet(name, punctuation=\"!\"):\n    return \"Hi \" + name + punctuation\n```"
  options:
    - "`Hi Sam`"
    - "`Hi Sam!`"
    - "An error, because punctuation is missing"
  answer: 1
  explain: "punctuation is optional; its default \"!\" is used."
- q: "Why should you avoid `def f(items=[]):`?"
  options:
    - "Lists are not allowed as defaults"
    - "The same list is shared by every call, so changes leak between calls"
    - "It is slower"
  answer: 1
  explain: "Defaults are created once. Use None and create a new list inside the function."
- q: "Inside `def total(*prices):`, what is `prices`?"
  options:
    - "A list"
    - "A tuple of all the positional arguments"
    - "The first argument only"
  answer: 1
  explain: "*prices collects all positional arguments into a tuple."
```

## Key ideas

- `def f(a, b=10):` gives `b` a default; defaults come last.
- Keyword arguments (`f(a=1, b=2)`) make calls self-explanatory and order-free.
- Never use a mutable default such as `[]`; use `None` and create it inside.
- `*args` collects any number of positional arguments into a tuple.
