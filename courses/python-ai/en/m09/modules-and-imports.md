---
title: Modules and imports
status: published
description: Use code from other files with import, learn the different ways to import, explore what a module offers, split your own programs into modules, and guard a demo with if __name__ == "__main__".
objectives:
  - "Explain what a module is, and what the standard library is"
  - "Import a module, or names from it, in the four common ways"
  - "Explore a module with dir() and the documentation"
  - "Use a module you wrote yourself, from another file"
  - "Run demo code only when a file is started directly, with if __name__ == \"__main__\""
---
Imagine building a house, and having to make every single brick, nail and window yourself, from scratch. You would never finish! Real builders buy ready-made parts, and spend their time on the parts that make **this** house special.

Programming works the same way. You do not need to write your own square root function, your own calendar or your own random number generator: other people have already written them, tested them carefully, and packed them into **modules** you can use.

A **module** is simply a file of Python code, with functions, values and other useful things inside, that other programs can use. Every copy of Python comes with hundreds of them, ready to use, called the **standard library**. People often say that Python comes with "batteries included". In this module, you will meet the most useful of them.

## import

You have already used modules a few times in this course: `import random` in the guessing game, `import json` and `import csv` for files, `from pathlib import Path`. Now let us see exactly how importing works.

```python run
import math

print(math.sqrt(16))
print(math.pi)
print(math.floor(3.7))
```

`import math` finds the module called `math` and loads it. After that, you use its contents with the module's name, a dot, and the name you want: `math.sqrt` is the square root function from the `math` module, and `math.pi` is the number π (pi). The dot means "the thing called sqrt inside math", like `"hello".upper()` means "the upper method of this string".

Why the module name in front? Because it keeps things tidy. Many modules could have a function called `floor` or `load`. Writing `math.floor` or `json.load` makes it completely clear which one you mean.

## Four ways to import

| How | Then you write | When to use it |
|---|---|---|
| `import math` | `math.sqrt(16)` | most of the time: clear where everything comes from |
| `from math import sqrt, pi` | `sqrt(16)` | when you use a few names many times |
| `import statistics as st` | `st.mean(values)` | when a module name is long; `as` gives it a short nickname |
| `from math import *` | `sqrt(16)` | almost never: you cannot see which names it brings in |

```python run
from math import sqrt, pi
import statistics as st

print(sqrt(81))
print(round(pi, 2))
print(st.mean([2, 4, 9]))
```

After `from math import sqrt`, the name `sqrt` is available directly, without `math.`. But only the names you listed: `math` itself is not available, and neither is `floor`.

Avoid `from module import *`. It pours **every** name from the module into your program, and one of them might quietly replace a name of your own, like `sum` did in Module 6.

Imports usually go at the **top** of a file, so that anyone reading it can see at once which modules it uses.

## What is inside a module?

How do you find out what a module offers? There are three good ways:

1. **The documentation.** Every standard module is described on Python's official website, docs.python.org, with examples. Searching for "python math module" finds it.
2. **`dir()`** lists the names inside a module:

```python run
import math

names = [name for name in dir(math) if not name.startswith("_")]
print(names)
```

(The comprehension leaves out names starting with `_`, which are for Python's internal use.)

3. **The docstring** of each function, which you can print:

```python run
import math

print(math.gcd.__doc__)
print(math.gcd(12, 18))
```

`gcd` stands for **greatest common divisor**: the biggest number that divides both 12 and 18 exactly. 12 = 6 × 2 and 18 = 6 × 3, so it is 6. You may know it from simplifying fractions: 12/18 = 2/3.

## Your own modules

Any Python file can be used as a module. If you have a file called `pricing.py` in the same folder as your program, then `import pricing` loads it, and you can use its functions as `pricing.with_vat(...)`. This is how bigger programs are organised: instead of one enormous file, the code is split into several files, each with one topic, like the chapters of a book.

On this page, some exercises provide extra files, like `pricing.py` in the exercise below. You can open them to see what is inside, and import them like any other module.

When Python imports a module, it **runs the whole file** once, from top to bottom. Normally a module only defines functions and values, so nothing visible happens. But if the module had a `print` at the top level, it would print as soon as it was imported, which would be a surprise.

## if \_\_name\_\_ == "\_\_main\_\_"

Often a file is useful in two ways: as a **module** that other programs import, and as a **program** that you run directly, for example to show a demonstration or to run its tests. How can the file know which one is happening?

Python sets a special variable called `__name__` (with two underscores on each side). In the file you start directly, `__name__` is the string `"__main__"`. In a file that is being imported, it is the module's own name, like `"pricing"`.

```python run
def to_fahrenheit(c):
    """Return the temperature c in degrees Fahrenheit."""
    return c * 9 / 5 + 32

print(f"This file is running as: {__name__}")

if __name__ == "__main__":
    for c in [0, 25, 100]:
        print(c, "->", to_fahrenheit(c))
```

Here the file was started directly, so `__name__` is `"__main__"`, and the demo runs. If another program imported this file, `__name__` would be its module name, the `if` would be `False`, and only the function would be defined, with no demo printed. You will see this line at the bottom of many Python files.

## Modules you install

The standard library is big, but the Python world is much bigger. Hundreds of thousands of extra modules, called **packages**, are shared for free by programmers around the world, on a website called **PyPI** (the Python Package Index). On your own computer, you install one with a tool called `pip`, for example `pip install numpy`. In Part 3 of this course, you will use some of the most famous ones, like NumPy, for working with large tables of numbers. On this page, the ones the lessons need are already set up for you.

## Common mistakes

**Forgetting the module name.** After `import math`, write `math.sqrt`, not `sqrt`. Plain `sqrt` gives a `NameError`.

**Naming your own file like a standard module.** If you save a file called `random.py` or `math.py`, then `import random` loads **your** file instead of Python's, and everything breaks in confusing ways. Do not give your files the names of standard modules.

**Using `from module import *`.** It hides where names come from, and can replace your own names.

**Code at the top level of a module.** It runs every time the module is imported. Put demos under `if __name__ == "__main__":`.

**Importing in the middle of the code.** It works, but put imports at the top, where readers expect them.

## Your turn

````exercise
title: Use a module
prompt: |
  The file `pricing.py` (open it below) defines a VAT rate and two functions. Import it, and use its functions to print the price of a €10 item with VAT, and the VAT included in a €12.00 price, each with two decimals:

  ```text
  12.00
  2.00
  ```

  Do not copy the functions into your code: import them.
files:
  pricing.py: |
    """Prices for Corner Café. All prices include VAT at 20%."""

    VAT_RATE = 0.20


    def with_vat(net):
        """Return the price including VAT, rounded to cents."""
        return round(net * (1 + VAT_RATE), 2)


    def vat_part(gross):
        """Return the VAT included in a gross price, rounded to cents."""
        return round(gross * VAT_RATE / (1 + VAT_RATE), 2)
starter: |
  # import pricing here
solution: |
  import pricing

  print(f"{pricing.with_vat(10):.2f}")
  print(f"{pricing.vat_part(12.00):.2f}")
tests: |
  check(output_lines == ["12.00", "2.00"], "The program should print 12.00 and 2.00, each with two decimals.")
  check("import pricing" in source or "from pricing import" in source, "Import the pricing module.")
  check("def with_vat" not in source and "def vat_part" not in source, "Use the module's functions instead of copying them.")
hints:
  - "import pricing, then call pricing.with_vat(10)."
  - "Format with two decimals: f\"{value:.2f}\"."
````

```exercise
title: Three ways to import
prompt: |
  Print the square root of 2, rounded to 3 decimals, **three times**, importing in three different ways:

  1. `import math`, then `math.sqrt`;
  2. `from math import sqrt`, then `sqrt`;
  3. `import math as m`, then `m.sqrt`.

  The output is `1.414` three times.
starter: |
  # 1. import math

  # 2. from math import sqrt

  # 3. import math as m
solution: |
  import math
  print(round(math.sqrt(2), 3))

  from math import sqrt
  print(round(sqrt(2), 3))

  import math as m
  print(round(m.sqrt(2), 3))
tests: |
  check(output_lines == ["1.414", "1.414", "1.414"], "The program should print 1.414 three times.")
  for line in ["import math", "from math import sqrt", "import math as m"]:
      check(line in source, "Use this import: " + line)
  check("m.sqrt(" in source and "math.sqrt(" in source, "Call sqrt in each of the three ways: math.sqrt, sqrt and m.sqrt.")
hints:
  - "After import math, the function is math.sqrt."
  - "After from math import sqrt, it is just sqrt."
  - "After import math as m, it is m.sqrt."
```

```exercise
title: Simplify a fraction
prompt: |
  Use `math.gcd` (the greatest common divisor) to write `simplify(top, bottom)`, which returns the fraction in its simplest form as a tuple. For example, 12/18 simplifies to 2/3, because 6 divides both.

  - `simplify(12, 18)` → `(2, 3)`
  - `simplify(10, 5)` → `(2, 1)`
  - `simplify(7, 9)` → `(7, 9)`
starter: |
  import math

  def simplify(top, bottom):
      pass
solution: |
  import math

  def simplify(top, bottom):
      """Return the fraction top/bottom in its simplest form, as a tuple."""
      d = math.gcd(top, bottom)
      return top // d, bottom // d
tests: |
  for args, want in [((12, 18), (2, 3)), ((10, 5), (2, 1)), ((7, 9), (7, 9)), ((100, 75), (4, 3)), ((6, 6), (1, 1))]:
      check(simplify(*args) == want, "simplify{} should return {}, but it returned {}.".format(args, want, simplify(*args)))
  check("gcd(" in source, "Use math.gcd.")
hints:
  - "d = math.gcd(top, bottom) is the biggest number that divides both."
  - "Divide both by it, with // so the results are whole numbers."
```

```exercise
title: A module with a demo
prompt: |
  Write the code for a module, `units.py`, as if it were a file of its own:

  - a constant `KM_PER_MILE = 1.609344`;
  - `km_to_miles(km)` and `miles_to_km(miles)`;
  - and a demonstration that prints `42.195 km = 26.2 miles`, which runs **only** when the file is started directly.

  Press Run: as the started program, it prints the demo. The checks also import your code as a module, and then it must print nothing.
starter: |
  KM_PER_MILE = 1.609344

  def km_to_miles(km):
      return km / KM_PER_MILE

  print(f"42.195 km = {km_to_miles(42.195):.1f} miles")
solution: |
  KM_PER_MILE = 1.609344

  def km_to_miles(km):
      """Return the distance km in miles."""
      return km / KM_PER_MILE

  def miles_to_km(miles):
      """Return the distance miles in kilometres."""
      return miles * KM_PER_MILE

  if __name__ == "__main__":
      print(f"42.195 km = {km_to_miles(42.195):.1f} miles")
tests: |
  import io, contextlib
  check(output_lines == ["42.195 km = 26.2 miles"], "Run as a program, it should print: 42.195 km = 26.2 miles")
  check(defined("miles_to_km") and abs(miles_to_km(26.2) - 42.1648) < 0.001, "Define miles_to_km(miles) too.")
  ns = {"__name__": "units"}
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      exec(source, ns)
  check(buf.getvalue() == "", "Imported as a module, your code should print nothing: guard the demo with if __name__ == \"__main__\":")
hints:
  - "Put the print under if __name__ == \"__main__\":, indented."
  - "miles_to_km multiplies by KM_PER_MILE."
```

```quiz
- q: "After `from math import sqrt`, how do you call the square root function?"
  options:
    - "`math.sqrt(9)`"
    - "`sqrt(9)`"
    - "`math(sqrt(9))`"
  answer: 1
  explain: "from ... import brings the name itself into your program, without the module name in front."
- q: "What is the standard library?"
  options:
    - "A website of Python books"
    - "The modules that come with every copy of Python"
    - "Modules you must buy"
  answer: 1
  explain: "Python comes with hundreds of ready-made modules: batteries included."
- q: "Why should you not save your own file as `random.py`?"
  options:
    - "It is not allowed"
    - "import random would load your file instead of Python's random module"
    - "Files cannot be called random"
  answer: 1
  explain: "Python looks in your folder first, so your file would hide the standard module."
- q: "In a file that is started directly, what is `__name__`?"
  options:
    - "The file's name"
    - "`\"__main__\"`"
    - "`None`"
  answer: 1
  explain: "In an imported file, __name__ is the module's name; in the file you start, it is \"__main__\"."
- q: "What does `import statistics as st` do?"
  options:
    - "Imports statistics, and lets you call it st"
    - "Imports only a function called st"
    - "Renames the module file"
  answer: 0
  explain: "as gives the module a short nickname: st.mean(...) instead of statistics.mean(...)."
```

## Key ideas

- A **module** is a file of Python code that other programs can use. The **standard library** is the large set of modules that comes with Python.
- `import math` then `math.sqrt(...)`; `from math import sqrt` then `sqrt(...)`; `import statistics as st` for a short name. Avoid `import *`.
- Explore a module with its documentation, `dir()`, and its functions' docstrings.
- Any `.py` file can be imported as a module; importing runs the whole file once.
- Code under `if __name__ == "__main__":` runs only when the file is started directly, not when it is imported.
- Extra packages from PyPI are installed with `pip`.

## New words

- **Module**: a file of Python code with functions and values that other programs can import.
- **Standard library**: the modules that come with every copy of Python.
- **import**: the keyword that loads a module so you can use it.
- **Alias**: here, a nickname for a module, given with `as`.
- **`__name__`**: a special variable that is `"__main__"` in the file you start, and the module's name in an imported file.
- **Package**: a module (or a group of modules) shared for others to install, often from PyPI with `pip`.
- **Greatest common divisor (gcd)**: the biggest whole number that divides two numbers exactly.
