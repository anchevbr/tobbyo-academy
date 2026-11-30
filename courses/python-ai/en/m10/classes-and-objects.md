---
title: Classes and objects
status: published
description: Define your own types with class, create objects with __init__, store data in attributes, and understand self and the difference between a class and its instances.
objectives:
  - "Define a class with an __init__ method and attributes"
  - "Create several independent objects from one class"
  - "Explain what self refers to"
---
So far you have used types that Python provides: numbers, strings, lists, dictionaries. Real programs deal with things that Python has never heard of: a train, a bank account, a lesson, a player. A **class** lets you define a new type that bundles the data about such a thing with the operations that make sense for it.

## A first class

```python run
class Train:
    def __init__(self, number, destination, seats):
        self.number = number
        self.destination = destination
        self.seats = seats
        self.booked = 0

ic52 = Train("IC52", "Thessaloniki", 300)
r14 = Train("R14", "Patras", 120)

print(ic52.destination, ic52.seats)
print(r14.destination, r14.booked)
```

- `class Train:` defines the class: a blueprint for train objects.
- `Train("IC52", "Thessaloniki", 300)` creates an **object** (also called an **instance**) of the class.
- `__init__` (two underscores on each side) is the **initialiser**: Python calls it automatically when an object is created, passing the arguments you gave.
- `self.number = number` stores a value on the new object. Values stored on an object are its **attributes**.

## What is self?

Every method receives the object it was called on as its first parameter, by convention named `self`. Inside `__init__`, `self` is the brand-new object being set up. `self.seats = seats` means "this train's seats are the value passed in". Without `self.`, `seats` would be an ordinary local variable that disappears when `__init__` ends.

## Objects are independent

Each object has its own attributes. Changing one does not affect the others:

```python run
class Train:
    def __init__(self, number, destination, seats):
        self.number = number
        self.destination = destination
        self.seats = seats
        self.booked = 0

ic52 = Train("IC52", "Thessaloniki", 300)
r14 = Train("R14", "Patras", 120)
ic52.booked += 2
print(ic52.booked, r14.booked)
print(type(ic52))
print(isinstance(r14, Train))
```

## Methods: behaviour that belongs to the data

A function defined inside a class is a **method**. It works on the object's own data through `self`:

```python run
class Train:
    def __init__(self, number, destination, seats):
        self.number = number
        self.destination = destination
        self.seats = seats
        self.booked = 0

    def free_seats(self):
        return self.seats - self.booked

    def describe(self):
        return f"{self.number} to {self.destination}: {self.free_seats()} seats free"

ic52 = Train("IC52", "Thessaloniki", 300)
ic52.booked = 280
print(ic52.describe())
```

When you write `ic52.describe()`, Python calls `Train.describe(ic52)`: the object before the dot becomes `self`. You have been doing this all along: `"text".upper()` calls the `upper` method of the `str` class on that string.

## Why bother?

Compare a train stored as a dictionary, `{"number": "IC52", "seats": 300, ...}`, with a class. The class gives the data a fixed shape (no misspelt keys), keeps the functions that work on trains next to the data they use, and lets you write `train.free_seats()` instead of remembering which helper function to call. As programs grow, this is how they stay organised.

Class names use **CapitalisedWords** (`Train`, `BankAccount`); methods and attributes use `snake_case`.

````exercise
title: A rectangle class
prompt: |
  Define a class `Rectangle` whose initialiser takes `width` and `height` and stores them as attributes. Give it two methods:

  - `area()`, returning width × height,
  - `perimeter()`, returning 2 × (width + height).

  Then create a 4 × 2.5 rectangle and print its area and perimeter:

  ```text
  10.0
  13.0
  ```
starter: |
  class Rectangle:
      pass
solution: |
  class Rectangle:
      def __init__(self, width, height):
          self.width = width
          self.height = height

      def area(self):
          return self.width * self.height

      def perimeter(self):
          return 2 * (self.width + self.height)

  r = Rectangle(4, 2.5)
  print(r.area())
  print(r.perimeter())
tests: |
  check(output_lines == ["10.0", "13.0"], "Print the area and perimeter of a 4 × 2.5 rectangle: 10.0 and 13.0")
  a, b = Rectangle(3, 4), Rectangle(10, 1)
  check(a.width == 3 and a.height == 4, "Store width and height as attributes.")
  check(a.area() == 12 and b.area() == 10, "area() should return width × height.")
  check(a.perimeter() == 14 and b.perimeter() == 22, "perimeter() should return 2 × (width + height).")
hints:
  - "`def __init__(self, width, height):` then `self.width = width` and `self.height = height`."
  - "Methods take `self` as their first parameter: `def area(self): return self.width * self.height`."
````

````exercise
title: Book a seat
prompt: |
  Extend the `Train` class with a method `book(n)` that books `n` seats if enough are free and returns `True`, or books nothing and returns `False` if not. Then book 250 seats, then 60, then 50 on a 300-seat train, printing each result and finally `describe()`:

  ```text
  True
  False
  True
  IC52 to Thessaloniki: 0 seats free
  ```
starter: |
  class Train:
      def __init__(self, number, destination, seats):
          self.number = number
          self.destination = destination
          self.seats = seats
          self.booked = 0

      def free_seats(self):
          return self.seats - self.booked

      def describe(self):
          return f"{self.number} to {self.destination}: {self.free_seats()} seats free"
solution: |
  class Train:
      def __init__(self, number, destination, seats):
          self.number = number
          self.destination = destination
          self.seats = seats
          self.booked = 0

      def free_seats(self):
          return self.seats - self.booked

      def describe(self):
          return f"{self.number} to {self.destination}: {self.free_seats()} seats free"

      def book(self, n):
          if n > self.free_seats():
              return False
          self.booked += n
          return True

  ic52 = Train("IC52", "Thessaloniki", 300)
  print(ic52.book(250))
  print(ic52.book(60))
  print(ic52.book(50))
  print(ic52.describe())
tests: |
  check(output_lines == ["True", "False", "True", "IC52 to Thessaloniki: 0 seats free"], "The output should be True, False, True, then the description with 0 seats free.")
  t = Train("X1", "Volos", 10)
  check(t.book(10) is True and t.free_seats() == 0, "Booking exactly the free seats should work.")
  check(t.book(1) is False and t.booked == 10, "A booking that does not fit should change nothing.")
  u = Train("X2", "Volos", 5)
  check(u.booked == 0, "Each train should keep its own bookings.")
hints:
  - "Inside `book`, compare `n` with `self.free_seats()`."
  - "Only add to `self.booked` when the booking fits."
````

```quiz
- q: "When is `__init__` called?"
  options:
    - "When you call it by name"
    - "Automatically, when a new object is created"
    - "When the program ends"
  answer: 1
  explain: "Train(...) creates the object and then calls __init__ to set it up."
- q: "In `ic52.describe()`, what is `self` inside describe?"
  options:
    - "The Train class"
    - "The object ic52"
    - "Nothing"
  answer: 1
  explain: "The object before the dot is passed in as self."
- q: "Two objects are created from the same class. One's attribute changes. What happens to the other?"
  options:
    - "It changes too"
    - "Nothing: each object has its own attributes"
  answer: 1
  explain: "Instance attributes belong to each object separately."
```

## Key ideas

- A class is a blueprint; objects (instances) are made from it by calling the class.
- `__init__(self, ...)` sets up each new object; `self.name = value` creates attributes.
- Methods are functions inside the class; `obj.method()` passes `obj` as `self`.
- Classes keep data and the behaviour that belongs to it together.
