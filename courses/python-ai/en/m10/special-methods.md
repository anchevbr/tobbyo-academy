---
title: Special methods
status: published
description: Make your objects print nicely, compare, sort, add together and work with len and in, by defining special methods such as __str__, __eq__ and __add__.
objectives:
  - "Give objects readable text with __str__ and __repr__"
  - "Make objects comparable and sortable with __eq__ and __lt__"
  - "Support operators and built-ins such as +, len and in"
---
Print one of your objects and you get something like `<__main__.Money object at 0x7f...>`. Compare two equal ones with `==` and you get `False`. Python can do much better, if you tell it how. Methods with double underscores on both sides (often called **dunder** methods) are hooks that Python calls behind the scenes.

## __repr__ and __str__

```python run
class Money:
    def __init__(self, cents, currency="EUR"):
        self.cents = cents
        self.currency = currency

    def __repr__(self):
        return f"Money({self.cents}, {self.currency!r})"

    def __str__(self):
        return f"{self.cents / 100:.2f} {self.currency}"

price = Money(1250)
print(price)          # print uses __str__
print([price])        # inside a list, Python shows __repr__
print(repr(price))
```

- `__repr__` is for developers: unambiguous, ideally looking like the code that would recreate the object.
- `__str__` is for users: readable. If you define only one, define `__repr__`; Python falls back to it.

## Equality

By default `==` asks "is this the very same object?". Define `__eq__` to compare by value:

```python run
class Money:
    def __init__(self, cents, currency="EUR"):
        self.cents = cents
        self.currency = currency

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.cents == other.cents and self.currency == other.currency

print(Money(500) == Money(500))
print(Money(500) == Money(500, "USD"))
print(Money(500) == 500)
```

Returning `NotImplemented` (a special value, not an exception) tells Python "I do not know how to compare with that", so comparing with an unrelated type gives `False` instead of an error.

## Ordering and sorting

`__lt__` ("less than") makes `<` work, and with it `sorted`, `min` and `max`:

```python run
class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))

    def __lt__(self, other):
        return self.parts < other.parts

    def __repr__(self):
        return "Version(" + repr(".".join(map(str, self.parts))) + ")"

versions = [Version("1.10.0"), Version("1.2.3"), Version("1.9.9")]
print(sorted(versions))
print(max(versions))
```

Compared as plain text, `"1.10.0"` would sort before `"1.2.3"`, because the character `1` comes before `2`. Comparing tuples of numbers gets it right.

## Operators and built-ins

```python run
class Money:
    def __init__(self, cents, currency="EUR"):
        self.cents, self.currency = cents, currency

    def __add__(self, other):
        if other.currency != self.currency:
            raise ValueError("cannot add different currencies")
        return Money(self.cents + other.cents, self.currency)

    def __str__(self):
        return f"{self.cents / 100:.2f} {self.currency}"

class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __contains__(self, song):
        return song in self.songs

    def __iter__(self):
        return iter(self.songs)

print(Money(250) + Money(180))
p = Playlist(["Spring", "Bolero"])
print(len(p), "Bolero" in p)
for song in p:
    print("♪", song)
```

| You write | Python calls |
|---|---|
| `a + b`, `a - b`, `a * b` | `a.__add__(b)`, `__sub__`, `__mul__` |
| `a == b`, `a < b` | `__eq__`, `__lt__` |
| `len(a)` | `__len__` |
| `x in a` | `__contains__` |
| `for x in a` | `__iter__` |
| `str(a)`, `repr(a)` | `__str__`, `__repr__` |

Use these where the meaning is obvious. `money + money` is clear; `train + passenger` is a puzzle. A plain method name, such as `train.board(passenger)`, is better whenever an operator would surprise a reader.

````exercise
title: A vector class
prompt: |
  Write a class `Vector` for two-dimensional vectors with attributes `x` and `y`, and these special methods:

  - `__repr__` returning `Vector(3, 4)`,
  - `__eq__` comparing both coordinates (returning `NotImplemented` for non-vectors),
  - `__add__` and `__sub__` returning a new vector,
  - `__mul__` for multiplying by a number: `Vector(1, 2) * 3` is `Vector(3, 6)`,
  - `__abs__` returning the length: `abs(Vector(3, 4))` is `5.0`.
starter: |
  class Vector:
      def __init__(self, x, y):
          self.x = x
          self.y = y
solution: |
  class Vector:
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
  check((Vector(1, 2) == (1, 2)) is False, "Comparing with a non-vector should be False (return NotImplemented).")
  check(Vector(1, 2) + Vector(3, 4) == Vector(4, 6), "Vector(1, 2) + Vector(3, 4) should be Vector(4, 6).")
  check(Vector(5, 5) - Vector(1, 2) == Vector(4, 3), "Vector(5, 5) - Vector(1, 2) should be Vector(4, 3).")
  check(Vector(1, 2) * 3 == Vector(3, 6), "Vector(1, 2) * 3 should be Vector(3, 6).")
  check(abs(Vector(3, 4)) == 5.0, "abs(Vector(3, 4)) should be 5.0.")
  a = Vector(1, 1); b = a + Vector(1, 1)
  check(a == Vector(1, 1) and b is not a, "Operators should return new vectors and leave the originals unchanged.")
hints:
  - "`__add__(self, other)` returns `Vector(self.x + other.x, self.y + other.y)`."
  - "`__abs__` returns `(self.x ** 2 + self.y ** 2) ** 0.5`."
````

````exercise
title: Sortable lessons
prompt: |
  Write a class `Lesson` with attributes `module` (a number), `order` (a number) and `title`. Make lessons sort by module, then by order within the module, by defining `__lt__` and `__eq__` (comparing `(module, order)`), and give it a `__repr__` like `Lesson(7, 2, 'Handling exceptions')`.

  Then print the sorted list given in the starter.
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
  - "Compare tuples: `(self.module, self.order) < (other.module, other.order)`."
  - "`{self.title!r}` puts quotes around the title in the repr."
````

```quiz
- q: "Which method does `print(obj)` use?"
  options:
    - "`__repr__` only"
    - "`__str__`, falling back to `__repr__`"
    - "`__print__`"
  answer: 1
  explain: "print shows str(obj), which uses __str__ if defined, otherwise __repr__."
- q: "What should `__eq__` return when compared with an unrelated type?"
  options:
    - "Raise TypeError"
    - "`NotImplemented`"
    - "`None`"
  answer: 1
  explain: "NotImplemented lets Python try other options and finally answer False."
- q: "Which method makes `sorted(objects)` work?"
  options:
    - "`__len__`"
    - "`__lt__`"
    - "`__sort__`"
  answer: 1
  explain: "Sorting compares items with <, which calls __lt__."
```

## Key ideas

- Special (dunder) methods are hooks Python calls for operators and built-ins.
- `__repr__` for developers, `__str__` for users.
- `__eq__` compares by value (return `NotImplemented` for foreign types); `__lt__` enables sorting.
- `__add__`, `__len__`, `__contains__`, `__iter__` and friends: use them only where the meaning is obvious.
