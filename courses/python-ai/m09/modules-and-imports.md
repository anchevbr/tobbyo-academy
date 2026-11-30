---
title: Modules and imports
status: published
description: Use code from other files with import, choose between import styles, write your own modules, and understand if __name__ == "__main__".
objectives:
  - "Import modules and names in the common styles"
  - "Split a program into your own modules"
  - "Explain what if __name__ == \"__main__\" is for"
---
A **module** is simply a Python file whose code other programs can use. Python comes with hundreds of them, the **standard library**, covering maths, dates, files, data formats, networking, compression and much more. People say Python comes with "batteries included". This module is a tour of the batteries you will use most.

## Ways to import

```python run
import math
print(math.sqrt(16), math.pi)

from math import sqrt, pi
print(sqrt(25), pi)

import statistics as stats
print(stats.mean([3, 5, 10]))
```

- `import math` loads the module, and you use its contents with a dot: `math.sqrt`. You can always see where a name came from.
- `from math import sqrt` brings specific names in directly. Shorter, but less obvious when the file is long.
- `import statistics as stats` gives the module a shorter name. Some aliases are universal conventions, such as `import numpy as np`, which you will use in Part 3.

Avoid `from module import *`: it pours every name into your program, and you can no longer tell where anything came from (or which of your own names it just overwrote).

## Exploring a module

```python run
import random
print([name for name in dir(random) if not name.startswith("_")][:12])
print(random.randint.__doc__.splitlines()[0])
```

`dir` lists what a module contains, and docstrings explain each part. The official documentation at docs.python.org describes every standard module, with examples.

## Your own modules

Any `.py` file is a module. When a program grows past a few hundred lines, splitting it into modules by topic keeps each part understandable. Exercises in this course can provide extra files; this one comes with `pricing.py`:

````exercise
title: Use a module
prompt: |
  The file `pricing.py` (open it below) defines a VAT rate and two functions. Import it, and use its functions to print the price of a 10 euro item with VAT, and the VAT included in a 12.40 euro price:

  ```text
  12.40
  2.40
  ```

  Do not copy the functions into your code: import them.
files:
  pricing.py: |
    """Prices for Café Kiln. All prices include VAT at the Greek standard rate."""

    VAT_RATE = 0.24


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
  print(f"{pricing.vat_part(12.40):.2f}")
tests: |
  check(output_lines == ["12.40", "2.40"], "The program should print 12.40 and 2.40, each with two decimals.")
  check("import pricing" in source or "from pricing import" in source, "Import the pricing module.")
  check("def with_vat" not in source and "def vat_part" not in source, "Use the module's functions instead of copying them.")
hints:
  - "`import pricing` then call `pricing.with_vat(10)`."
  - "Format with two decimals: `f\"{value:.2f}\"`."
````

## if __name__ == "__main__"

When Python imports a module, it runs the whole file. Usually the file only defines functions, so nothing visible happens. But often a module also has code you want to run only when the file is started directly, such as a demonstration or its own tests. Python sets a special variable, `__name__`, to `"__main__"` in the file that was started, and to the module's name in an imported file:

```python
# temperature.py
def to_fahrenheit(c):
    return c * 9 / 5 + 32

if __name__ == "__main__":       # only when run as a program, not when imported
    for c in [0, 25, 100]:
        print(c, "→", to_fahrenheit(c))
```

You will see this pattern at the bottom of countless Python files.

````exercise
title: A module with a demo
prompt: |
  Write the code for a module, `units.py`, as if it were a file of its own:

  - a constant `KM_PER_MILE = 1.609344`,
  - `km_to_miles(km)` and `miles_to_km(miles)`,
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
      return km / KM_PER_MILE

  def miles_to_km(miles):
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
  - "Put the print under `if __name__ == \"__main__\":`, indented."
  - "`miles_to_km` multiplies by KM_PER_MILE."
````

## Third-party packages

Beyond the standard library, the Python Package Index (PyPI) hosts hundreds of thousands of packages written by others. On your own computer you install them with `pip install name`, ideally inside a **virtual environment** that keeps each project's packages separate. In this course, the packages you need (such as NumPy in Part 3) are installed for you in the browser.

```quiz
- q: "After `from math import sqrt`, how do you call it?"
  options:
    - "`math.sqrt(9)`"
    - "`sqrt(9)`"
    - "`import.sqrt(9)`"
  answer: 1
  explain: "from … import brings the name in directly."
- q: "What is `__name__` inside a module that was imported?"
  options:
    - "`\"__main__\"`"
    - "The module's own name"
    - "`None`"
  answer: 1
  explain: "__name__ is \"__main__\" only in the file that was started directly."
- q: "Why avoid `from module import *`?"
  options:
    - "It is slower"
    - "You can no longer tell where names come from, and it can silently overwrite your own names"
    - "It only works for the standard library"
  answer: 1
  explain: "Explicit imports keep a program readable and predictable."
```

## Key ideas

- A module is a `.py` file; the standard library is a large set of them that comes with Python.
- `import m`, `from m import name`, `import m as alias`; avoid `import *`.
- Split large programs into modules by topic.
- `if __name__ == "__main__":` holds code that should run only when the file is started directly.
