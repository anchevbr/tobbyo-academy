---
title: Special methods
status: published
description: Teach your objects to work with Python's own tools - print them nicely, compare them with == and <, sort them, measure them with len, and add them with + - using special methods like __repr__, __eq__ and __add__.
objectives:
  - "Explain what special (dunder) methods are, and when Python calls them"
  - "Give objects a readable form with __repr__ and __str__"
  - "Compare objects by value with __eq__, and sort them with __lt__"
  - "Make len() and in work on your objects"
  - "Make + and * work on your objects, with vectors as the example"
---
The `+` sign means different things to different types. For numbers, `2 + 3` adds them: 5. For strings, `"ice" + "cream"` joins them: `"icecream"`. For lists, `[1] + [2]` puts them together: `[1, 2]`. How does Python know what `+` should do?

The answer: each type **tells** Python. Behind the scenes, `a + b` calls a method on `a` called `__add__`. Every type that supports `+` has its own `__add__`, which says what adding means for it. The same is true for `==`, `<`, `len()`, `print()` and much more.

These methods, with two underscores on each side, are called **special methods** (programmers often say **dunder methods**, short for "double underscore"). You already know one: `__init__`. In this lesson, you will write more of them, so that your own objects work with Python's operators and functions as naturally as numbers and strings do.

## A readable object: \_\_repr\_\_

Print an object of your own class, and you get something unhelpful:

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(3, 4)
print(p)
```

Something like `<__main__.Point object at 0x7f...>`: Python only knows the class name and where the object is stored in memory. To show something useful, write a **`__repr__`** method that **returns** a string describing the object:

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

p = Point(3, 4)
print(p)
print([Point(1, 2), Point(5, 6)])
```

Now printing shows `Point(3, 4)`, and lists of points show readable points too. A good habit is to make `__repr__` look like the code that would create the object: `Point(3, 4)` is exactly how you would make it.

`repr` is short for "representation". It is meant for **programmers**: in error messages, when debugging, in lists. There is also **`__str__`**, meant for **users**, which `print()` and f-strings use if it exists:

```python run
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    def __repr__(self):
        return f"Temperature({self.celsius})"

    def __str__(self):
        return f"{self.celsius} °C"

t = Temperature(21.5)
print(t)
print(f"Today: {t}")
print([t])
```

`print(t)` and the f-string use `__str__`: `21.5 °C`, friendly for a person. The list uses `__repr__`: `Temperature(21.5)`, precise for a programmer. If you write only one, write `__repr__`: Python uses it for both when there is no `__str__`.

## Equal or the same? \_\_eq\_\_

Two points with the same coordinates should be equal. But by default, they are not:

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

print(Point(1, 2) == Point(1, 2))
```

`False`! By default, `==` on your objects asks "is this the **very same object**?", like `is`. Two separately made points are two different objects, even with the same coordinates. Think of two identical twins: they look the same (equal), but they are two different people (not the same).

To compare by **value**, write **`__eq__`**:

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return self.x == other.x and self.y == other.y

print(Point(1, 2) == Point(1, 2))
print(Point(1, 2) == Point(2, 1))
print(Point(1, 2) == "hello")
```

`a == b` calls `a.__eq__(b)`. If `other` is not a point at all, we return the special value **`NotImplemented`**, which tells Python "I do not know how to compare with that". Python then decides the answer is `False`, instead of crashing on `other.x`. And `!=` works automatically once `==` does.

## Sorting: \_\_lt\_\_

`sorted()` and `.sort()` put things in order using `<`. `a < b` calls `a.__lt__(b)` ("less than"). Define it, and your objects can be sorted:

```python run
class Runner:
    def __init__(self, name, seconds):
        self.name = name
        self.seconds = seconds

    def __lt__(self, other):
        return self.seconds < other.seconds

    def __repr__(self):
        return f"{self.name} ({self.seconds}s)"

race = [Runner("Mia", 62), Runner("Leo", 58), Runner("Priya", 60)]
print(sorted(race))
print(min(race))
```

Faster runners have fewer seconds, so they come first. `min` and `max` use `<` too, so `min(race)` is the winner.

## len and in: \_\_len\_\_ and \_\_contains\_\_

```python run
class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __contains__(self, song):
        return song in self.songs

mix = Playlist(["Spring", "Bolero", "Clair de Lune"])
print(len(mix))
print("Bolero" in mix)
print("Jingle" in mix)
```

`len(mix)` calls `mix.__len__()`, and `"Bolero" in mix` calls `mix.__contains__("Bolero")`. Now a playlist feels like a real collection. (`__len__` must return a whole number of 0 or more.)

## Doing maths with objects: vectors

Here is where special methods really shine. In maths and physics, a **vector** is an arrow: how far to move across (x) and how far up (y). "3 across, 4 up" is the vector (3, 4).

**In words.** Adding two vectors means doing one move, then the other. Walk (3, 4), then (1, 2), and you end up where the single move (4, 6) would take you. Multiplying a vector by a number makes the arrow longer: (1, 2) times 3 is (3, 6), the same direction, three times as far. And the **length** of a vector is the straight-line distance, by Pythagoras, from Module 5.

**In numbers.** (3, 4) + (1, 2) = (3 + 1, 4 + 2) = (4, 6). The length of (3, 4) is √(3² + 4²) = √25 = 5.

**In Python**, special methods make the code look exactly like the maths:

```python run
class Vector:
    """An arrow: x across, y up."""

    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __mul__(self, k):
        return Vector(self.x * k, self.y * k)

    def __abs__(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

a = Vector(3, 4)
b = Vector(1, 2)
print(a + b)
print(b * 3)
print(abs(a))
```

`a + b` calls `a.__add__(b)`, `b * 3` calls `b.__mul__(3)`, and `abs(a)` calls `a.__abs__()`. Notice that `__add__` and `__mul__` **return a new vector**, and leave `a` and `b` unchanged, just as `2 + 3` does not change the 2 or the 3.

Vectors are not just a nice example. In Part 3 of this course, data for machine learning is stored as vectors, often with hundreds of numbers instead of two, and adding them, multiplying them and measuring their lengths is exactly what the computer does, millions of times.

## The most useful special methods

| You write | Python calls | Typical job |
|---|---|---|
| `Point(3, 4)` | `__init__` | set up a new object |
| `print(p)`, `f"{p}"` | `__str__` (or `__repr__`) | text for users |
| `repr(p)`, in a list | `__repr__` | text for programmers |
| `a == b` | `__eq__` | equal by value |
| `a < b`, `sorted(...)` | `__lt__` | ordering |
| `len(p)` | `__len__` | how many items |
| `x in p` | `__contains__` | membership |
| `a + b`, `a - b`, `a * k` | `__add__`, `__sub__`, `__mul__` | arithmetic |
| `abs(a)` | `__abs__` | size or length |

## Common mistakes

**Printing in `__repr__` instead of returning.** `__repr__` and `__str__` must **return** a string. Printing inside them gives a `TypeError`.

**Forgetting `NotImplemented` in `__eq__`.** Without the type check, comparing with something else crashes on `other.x`.

**Changing `self` in `__add__`.** `a + b` should make a new object, not change `a`. Return `Vector(...)`.

**Calling special methods directly.** Write `len(p)`, not `p.__len__()`. The special methods are for Python to call.

**One underscore instead of two.** `_repr_` or `__repr` is just an ordinary method, and Python never calls it.

## Your turn

```exercise
title: A readable temperature
prompt: |
  Add `__repr__` and `__str__` to the `Temperature` class:

  - `repr(Temperature(21.5))` is `Temperature(21.5)`;
  - `str(Temperature(21.5))` is `21.5 °C`.

  Then the last two lines should print `Today: 21.5 °C` and `[Temperature(21.5), Temperature(-3)]`.
starter: |
  class Temperature:
      def __init__(self, celsius):
          self.celsius = celsius

  print(f"Today: {Temperature(21.5)}")
  print([Temperature(21.5), Temperature(-3)])
solution: |
  class Temperature:
      def __init__(self, celsius):
          self.celsius = celsius

      def __repr__(self):
          return f"Temperature({self.celsius})"

      def __str__(self):
          return f"{self.celsius} °C"

  print(f"Today: {Temperature(21.5)}")
  print([Temperature(21.5), Temperature(-3)])
tests: |
  check(repr(Temperature(21.5)) == "Temperature(21.5)", "repr(Temperature(21.5)) should be 'Temperature(21.5)'.")
  check(str(Temperature(-3)) == "-3 °C", "str(Temperature(-3)) should be '-3 °C'.")
  check(output_lines == ["Today: 21.5 °C", "[Temperature(21.5), Temperature(-3)]"], "The output should be: Today: 21.5 °C / [Temperature(21.5), Temperature(-3)]")
hints:
  - "def __repr__(self): return f\"Temperature({self.celsius})\""
  - "def __str__(self): return f\"{self.celsius} °C\""
```

```exercise
title: A vector class
prompt: |
  Write a class `Vector` for two-dimensional vectors with attributes `x` and `y`, and these special methods:

  - `__repr__`, giving `Vector(3, 4)`;
  - `__eq__`, comparing both coordinates (and returning `NotImplemented` for things that are not vectors);
  - `__add__` and `__sub__`, giving a new vector;
  - `__mul__`, for multiplying by a number: `Vector(1, 2) * 3` is `Vector(3, 6)`;
  - `__abs__`, giving the length: `abs(Vector(3, 4))` is `5.0`.
starter: |
  class Vector:
      def __init__(self, x, y):
          self.x = x
          self.y = y
solution: |
  class Vector:
      """A two-dimensional vector."""

      def __init__(self, x, y):
          self.x = x
          self.y = y

      def __repr__(self):
          return f"Vector({self.x}, {self.y})"

      def __eq__(self, other):
          if not isinstance(other, Vector):
              return NotImplemented
          return self.x == other.x and self.y == other.y

      def __add__(self, other):
          return Vector(self.x + other.x, self.y + other.y)

      def __sub__(self, other):
          return Vector(self.x - other.x, self.y - other.y)

      def __mul__(self, k):
          return Vector(self.x * k, self.y * k)

      def __abs__(self):
          return (self.x ** 2 + self.y ** 2) ** 0.5
tests: |
  check(repr(Vector(3, 4)) == "Vector(3, 4)", "repr(Vector(3, 4)) should be 'Vector(3, 4)'.")
  check(Vector(1, 2) == Vector(1, 2) and Vector(1, 2) != Vector(2, 1), "Vectors with the same coordinates should be equal.")
  check((Vector(1, 2) == (1, 2)) is False, "Comparing with something that is not a vector should be False (return NotImplemented).")
  check(Vector(1, 2) + Vector(3, 4) == Vector(4, 6), "Vector(1, 2) + Vector(3, 4) should be Vector(4, 6).")
  check(Vector(5, 5) - Vector(1, 2) == Vector(4, 3), "Vector(5, 5) - Vector(1, 2) should be Vector(4, 3).")
  check(Vector(1, 2) * 3 == Vector(3, 6), "Vector(1, 2) * 3 should be Vector(3, 6).")
  check(abs(Vector(3, 4)) == 5.0, "abs(Vector(3, 4)) should be 5.0.")
  a = Vector(1, 1); b = a + Vector(1, 1)
  check(a == Vector(1, 1) and b is not a, "Operators should return new vectors and leave the originals unchanged.")
hints:
  - "__add__(self, other) returns Vector(self.x + other.x, self.y + other.y)."
  - "__abs__ returns (self.x ** 2 + self.y ** 2) ** 0.5."
```

````exercise
title: Sortable lessons
prompt: |
  Write a class `Lesson` with the attributes `module` (a number), `order` (a number) and `title`. Make lessons sort by module, and then by order within the module, by defining `__lt__` and `__eq__` (comparing `(module, order)`), and give it a `__repr__` like `Lesson(7, 2, 'Handling exceptions')`.

  Then print the sorted list given in the starter:

  ```text
  [Lesson(6, 8, 'Grade book'), Lesson(7, 1, 'Reading tracebacks'), Lesson(7, 2, 'Handling exceptions'), Lesson(10, 1, 'Classes')]
  ```
starter: |
  class Lesson:
      def __init__(self, module, order, title):
          self.module = module
          self.order = order
          self.title = title

  lessons = [Lesson(7, 2, "Handling exceptions"), Lesson(6, 8, "Grade book"), Lesson(7, 1, "Reading tracebacks"), Lesson(10, 1, "Classes")]
solution: |
  class Lesson:
      def __init__(self, module, order, title):
          self.module = module
          self.order = order
          self.title = title

      def _key(self):
          return (self.module, self.order)

      def __lt__(self, other):
          return self._key() < other._key()

      def __eq__(self, other):
          if not isinstance(other, Lesson):
              return NotImplemented
          return self._key() == other._key()

      def __repr__(self):
          return f"Lesson({self.module}, {self.order}, {self.title!r})"

  lessons = [Lesson(7, 2, "Handling exceptions"), Lesson(6, 8, "Grade book"), Lesson(7, 1, "Reading tracebacks"), Lesson(10, 1, "Classes")]
  print(sorted(lessons))
tests: |
  check(output.strip() == "[Lesson(6, 8, 'Grade book'), Lesson(7, 1, 'Reading tracebacks'), Lesson(7, 2, 'Handling exceptions'), Lesson(10, 1, 'Classes')]", "Print the lessons sorted by module, then order.")
  check(Lesson(1, 1, "a") == Lesson(1, 1, "b"), "Lessons at the same module and order should be equal.")
  check(Lesson(2, 9, "x") < Lesson(10, 1, "y"), "Module 2 comes before module 10 (compare numbers, not text).")
hints:
  - "Compare tuples: (self.module, self.order) < (other.module, other.order)."
  - "{self.title!r} shows the title with quotes, as in the expected output."
````

```exercise
title: A playlist like a list
prompt: |
  Write a class `Playlist`. `__init__(self, name, songs)` stores the name and a **copy** of the songs as a list. Add:

  - `__len__`, the number of songs;
  - `__contains__`, so that `"Bolero" in playlist` works;
  - `__repr__`, giving `Playlist('Calm', 3 songs)` (with 1 song: `1 song`).
starter: |
  class Playlist:
      pass
solution: |
  class Playlist:
      """A named list of songs."""

      def __init__(self, name, songs):
          self.name = name
          self.songs = list(songs)

      def __len__(self):
          return len(self.songs)

      def __contains__(self, song):
          return song in self.songs

      def __repr__(self):
          word = "song" if len(self) == 1 else "songs"
          return f"Playlist({self.name!r}, {len(self)} {word})"
tests: |
  songs = ["Spring", "Bolero", "Clair de Lune"]
  p = Playlist("Calm", songs)
  check(len(p) == 3, "len(Playlist('Calm', [3 songs])) should be 3.")
  check("Bolero" in p and "Jingle" not in p, "in should check the songs.")
  check(repr(p) == "Playlist('Calm', 3 songs)", "repr should be Playlist('Calm', 3 songs).")
  check(repr(Playlist("Solo", ["Hey"])) == "Playlist('Solo', 1 song)", "With one song: Playlist('Solo', 1 song).")
  songs.append("Extra")
  check(len(p) == 3, "Store a copy of the songs: changing the original list should not change the playlist.")
hints:
  - "self.songs = list(songs) makes a copy."
  - "__len__ returns len(self.songs); __contains__ returns song in self.songs."
  - "In __repr__, len(self) calls your own __len__."
```

```quiz
- q: "What does this print? A class `Point` has `__repr__` giving `Point(x, y)` and `__add__` returning a new `Point` with the coordinates added. Then `print(Point(1, 2) + Point(3, 4))`"
  options:
    - "`Point(4, 6)`"
    - "`Point(1, 2, 3, 4)`"
    - "`(4, 6)`"
    - "A TypeError"
  answer: 0
  explain: "+ calls __add__, which makes Point(4, 6), and print uses __repr__."
- q: "What does this print? A class `Playlist` stores `list(songs)` and defines `__len__` returning `len(self.songs)`. Then `print(len(Playlist([\"a\", \"b\", \"c\"])))`"
  options:
    - "`1`"
    - "`3`"
    - "A TypeError"
    - "`['a', 'b', 'c']`"
  answer: 1
  explain: "len() calls __len__, which counts the songs."
- q: "Without an `__eq__` method, what does `Point(1, 2) == Point(1, 2)` give?"
  options:
    - "True"
    - "False"
    - "An error"
  answer: 1
  explain: "By default, == asks whether they are the very same object, and these are two different objects."
- q: "Which special method do `sorted()` and `min()` use to compare your objects?"
  options:
    - "`__eq__`"
    - "`__lt__`"
    - "`__len__`"
  answer: 1
  explain: "They compare with <, which calls __lt__."
- q: "What is the vector (2, 1) + (3, 5)?"
  options:
    - "(5, 6)"
    - "(6, 5)"
    - "(2, 1, 3, 5)"
  answer: 0
  explain: "Add the x parts and the y parts: (2 + 3, 1 + 5) = (5, 6)."
```

## Key ideas

- **Special methods** (dunder methods) have two underscores on each side. Python calls them when you use operators and built-in functions.
- `__repr__` gives text for programmers; `__str__` gives text for users. Both must **return** a string.
- `__eq__` makes `==` compare by value; return `NotImplemented` for other types. `__lt__` makes sorting work.
- `__len__` and `__contains__` make `len()` and `in` work.
- `__add__`, `__sub__`, `__mul__` and `__abs__` let objects do maths, like vectors. Return a **new** object.

## New words

- **Special method (dunder method)**: a method with two underscores on each side, which Python calls for operators and built-in functions.
- **`__repr__` / `__str__`**: the text of an object for programmers / for users.
- **NotImplemented**: a special value that tells Python "I cannot compare (or combine) with that".
- **Vector**: an arrow with a direction and a length, written as numbers like (3, 4).
- **Identity / equality**: being the very same object (`is`) / having the same value (`==`).
