---
title: Classes and objects
status: published
description: Design your own types with class - a blueprint for objects that carry their own data (attributes) and their own actions (methods) - and create as many objects from it as you like.
objectives:
  - "Explain the difference between a class and an object, with an everyday picture"
  - "Define a class with __init__, and create objects from it"
  - "Store data in attributes with self, and read them with a dot"
  - "Write methods that use an object's attributes"
  - "Create many independent objects from one class"
---
Think of a cookie cutter in the shape of a star. The cutter itself is not a cookie: you cannot eat it. But with one cutter, you can make as many star cookies as you like. Each cookie is a real, separate thing: one can have chocolate sprinkles, another can be bigger, and eating one does not change the others.

Or think of an architect's **blueprint** for a house. One blueprint can be used to build a whole street of houses. Every house has the same plan (rooms, doors, windows), but each one has its own address, its own colour, and its own family living in it.

In Python, the cookie cutter or blueprint is called a **class**, and each cookie or house made from it is called an **object** (or an **instance** of the class). Classes let you design **your own types**, alongside the ones Python gives you, like `str`, `list` and `dict`.

## You have used objects all along

Every value in Python is an object, and every object belongs to a class:

```python run
name = "Mia"
scores = [72, 45]
print(type(name).__name__)
print(type(scores).__name__)
print(name.upper())
scores.append(90)
print(scores)
```

`"Mia"` is an object of the class `str`. It carries its own **data** (the letters M, i, a) and has its own **actions** (methods like `.upper()`). The list `scores` has its own data (the numbers) and its own methods (like `.append()`).

That is the big idea of classes: **data and the actions that belong to it, packed together**. With a class, you can make your own kind of object: a train, a bank account, a player in a game, a pet.

## Your first class

Let us make a class for pets in a game. Each pet has a name and a type of animal, and it can make a sound.

```python run
class Pet:
    """A pet in a game."""

    def __init__(self, name, animal):
        self.name = name
        self.animal = animal

    def describe(self):
        return f"{self.name} is a {self.animal}."

rex = Pet("Rex", "dog")
tom = Pet("Tom", "cat")

print(rex.describe())
print(tom.describe())
print(rex.name)
```

There is a lot of new syntax here, so let us go through it slowly.

1. **`class Pet:`** starts the class, like `def` starts a function. Class names are written in **CapitalisedWords** (`Pet`, `BankAccount`), so that they look different from functions and variables.
2. **`def __init__(self, name, animal):`** is a special method that Python runs **automatically** whenever a new object is made. Its job is to set the new object up. The name has two underscores on each side; `init` is short for "initialise", which means "set up at the start".
3. **`self.name = name`** stores the name **inside the object**. A variable that belongs to an object is called an **attribute**.
4. **`def describe(self):`** is a **method**: a function that belongs to the class, and works with one object's data.
5. **`rex = Pet("Rex", "dog")`** makes a new object. It looks like calling a function. Python creates an empty `Pet` object, then calls `__init__` with it, passing `"Rex"` and `"dog"`.

## What is self?

`self` is the most important word in this lesson. **`self` is the object itself**: the particular pet that the code is working on right now.

When Python runs `rex = Pet("Rex", "dog")`, inside `__init__`, `self` **is** the new pet that will become `rex`. So `self.name = name` means "store this name in **this** pet". When it later makes `tom`, `self` is the new pet that becomes `tom`, and its name is stored in **that** pet.

When you call a method, Python passes the object in for you:

```text
rex.describe()     is the same as     Pet.describe(rex)
```

The object before the dot becomes `self`. That is why every method has `self` as its first parameter, but you never write it in the call.

Think of `self` as the word "my": "**my** name", "**my** animal". Each pet's code talks about its **own** name.

## Attributes: an object's data

An object's attributes are read and changed with a dot:

```python run
class Pet:
    def __init__(self, name, animal):
        self.name = name
        self.animal = animal
        self.hunger = 5

rex = Pet("Rex", "dog")
print(rex.name, rex.animal, rex.hunger)

rex.hunger = 0
print(rex.hunger)
```

Notice `self.hunger = 5`: an attribute does not have to come from a parameter. Here, every new pet starts with a hunger of 5.

## Every object has its own data

Objects made from the same class are **independent**. Changing one does not change the others, like eating one cookie does not change the other cookies:

```python run
class Pet:
    def __init__(self, name, animal):
        self.name = name
        self.animal = animal
        self.hunger = 5

    def feed(self):
        self.hunger = 0

rex = Pet("Rex", "dog")
tom = Pet("Tom", "cat")
rex.feed()

print(f"{rex.name}: hunger {rex.hunger}")
print(f"{tom.name}: hunger {tom.hunger}")
```

Only Rex was fed. `feed` changed `self.hunger`, and `self` was `rex`. Tom's hunger is still 5.

This is the real power of classes: you write the code **once**, in the class, and every object gets its own copy of the data, managed by the same methods.

## Methods: an object's actions

Methods can take more parameters after `self`, return values, and change the object's attributes:

```python run
class Rectangle:
    """A rectangle with a width and a height."""

    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        """Return the area: width times height."""
        return self.width * self.height

    def perimeter(self):
        """Return the distance all the way round."""
        return 2 * (self.width + self.height)

    def scale(self, factor):
        """Make the rectangle factor times bigger in each direction."""
        self.width = self.width * factor
        self.height = self.height * factor

r = Rectangle(4, 3)
print(r.area(), r.perimeter())
r.scale(2)
print(r.width, r.height, r.area())
```

Look at what scaling does to the area. Doubling the width **and** the height makes the area **four** times bigger, not twice: 12 becomes 48. That is because the area is width × height, so 2 × 2 = 4 times as much. You saw the same thing with the pizzas in Module 9: size grows in two directions at once.

## Why use classes?

You could store a pet in a dictionary, like `{"name": "Rex", "animal": "dog"}`, and write separate functions like `feed(pet)`. For small things, that is fine. Classes become valuable as programs grow:

- **The data and its actions stay together.** Everything about pets is in one place: the `Pet` class.
- **Every object is built the same way.** `__init__` makes sure every pet has a name, an animal and a hunger. A dictionary could easily be missing a key.
- **Names that read well.** `rex.feed()` reads like a sentence: "Rex, feed".
- **Many objects, one set of code.** A game with 100 pets needs the `Pet` class only once.

## Common mistakes

**Forgetting `self` in the method's parameters.** `def describe():` gives a `TypeError` when called, because Python passes the object in, and there is no parameter to receive it.

**Forgetting `self.` when using an attribute.** Inside a method, `name` alone is a local variable (or a `NameError`); `self.name` is the object's attribute.

**Misspelling `__init__`.** It needs two underscores on each side. With `_init_` or `__int__`, Python never calls it, and the attributes are never set.

**Calling the class without the arguments `__init__` needs.** `Pet("Rex")` gives a `TypeError`: `__init__` also needs `animal`.

**Writing `self` in the call.** It is `rex.describe()`, not `rex.describe(self)` or `rex.describe(rex)`.

## Your turn

````exercise
title: A rectangle class
prompt: |
  Define a class `Rectangle` whose `__init__` takes `width` and `height` and stores them as attributes. Give it two methods:

  - `area()`, which returns width × height;
  - `perimeter()`, which returns 2 × (width + height).

  Then create a 4 by 2.5 rectangle, and print its area and perimeter:

  ```text
  10.0
  13.0
  ```
starter: |
  class Rectangle:
      pass
solution: |
  class Rectangle:
      """A rectangle with a width and a height."""

      def __init__(self, width, height):
          self.width = width
          self.height = height

      def area(self):
          """Return the area."""
          return self.width * self.height

      def perimeter(self):
          """Return the distance all the way round."""
          return 2 * (self.width + self.height)

  r = Rectangle(4, 2.5)
  print(r.area())
  print(r.perimeter())
tests: |
  check(output_lines == ["10.0", "13.0"], "Print the area and perimeter of a 4 by 2.5 rectangle: 10.0 and 13.0")
  a, b = Rectangle(3, 4), Rectangle(10, 1)
  check(a.width == 3 and a.height == 4, "Store width and height as attributes.")
  check(a.area() == 12 and b.area() == 10, "area() should return width × height.")
  check(a.perimeter() == 14 and b.perimeter() == 22, "perimeter() should return 2 × (width + height).")
hints:
  - "def __init__(self, width, height): then self.width = width and self.height = height."
  - "Methods take self as their first parameter: def area(self): return self.width * self.height"
````

```exercise
title: A pet that gets hungry
prompt: |
  Write a class `Pet`:

  - `__init__(self, name)` stores the name, and sets `hunger` to 5;
  - `play()` adds 2 to the hunger (playing makes pets hungry);
  - `feed()` sets the hunger back to 0;
  - `status()` returns `"Rex is hungry"` when the hunger is 7 or more, otherwise `"Rex is happy"` (with the pet's own name).

  Then make a pet called `Rex`, let it play twice, and print its status, feed it, and print its status again:

  `Rex is hungry`, then `Rex is happy`.
starter: |
  class Pet:
      pass
solution: |
  class Pet:
      """A pet that gets hungry when it plays."""

      def __init__(self, name):
          self.name = name
          self.hunger = 5

      def play(self):
          """Playing makes the pet hungrier."""
          self.hunger += 2

      def feed(self):
          """Feeding takes the hunger away."""
          self.hunger = 0

      def status(self):
          """Return how the pet feels."""
          if self.hunger >= 7:
              return f"{self.name} is hungry"
          return f"{self.name} is happy"

  rex = Pet("Rex")
  rex.play()
  rex.play()
  print(rex.status())
  rex.feed()
  print(rex.status())
tests: |
  check(output_lines == ["Rex is hungry", "Rex is happy"], "The output should be: Rex is hungry / Rex is happy")
  p = Pet("Bo")
  check(p.name == "Bo" and p.hunger == 5, "A new pet should have its name and a hunger of 5.")
  check(p.status() == "Bo is happy", "With a hunger of 5, the pet is happy.")
  p.play()
  check(p.hunger == 7 and p.status() == "Bo is hungry", "After one play, the hunger is 7 and the pet is hungry.")
  q = Pet("Kit")
  check(q.hunger == 5, "Each pet should have its own hunger.")
hints:
  - "__init__ sets self.name = name and self.hunger = 5."
  - "play: self.hunger += 2. feed: self.hunger = 0."
  - "status uses self.name in an f-string, and checks self.hunger >= 7."
```

````exercise
title: Book a seat
prompt: |
  Add a method `book(n)` to the `Train` class. It books `n` seats if enough are free and returns `True`, or books nothing and returns `False` if not. Then, on a 300-seat train, book 250 seats, then 60, then 50, printing each result, and finally print `describe()`:

  ```text
  True
  False
  True
  IC52 to Paris: 0 seats free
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
          """Book n seats if they are free; return whether it worked."""
          if n > self.free_seats():
              return False
          self.booked += n
          return True

  ic52 = Train("IC52", "Paris", 300)
  print(ic52.book(250))
  print(ic52.book(60))
  print(ic52.book(50))
  print(ic52.describe())
tests: |
  check(output_lines == ["True", "False", "True", "IC52 to Paris: 0 seats free"], "The output should be True, False, True, then the description with 0 seats free.")
  t = Train("X1", "Rome", 10)
  check(t.book(10) is True and t.free_seats() == 0, "Booking exactly the free seats should work.")
  check(t.book(1) is False and t.booked == 10, "A booking that does not fit should change nothing.")
  u = Train("X2", "Rome", 5)
  check(u.booked == 0, "Each train should have its own bookings.")
hints:
  - "book uses self.free_seats() to see how many seats are left."
  - "If n is too many, return False; otherwise add n to self.booked and return True."
````

```quiz
- q: "What is the difference between a class and an object?"
  options:
    - "They are the same thing"
    - "A class is the blueprint; an object is one thing made from it"
    - "An object is the blueprint; a class is one thing made from it"
  answer: 1
  explain: "Like a cookie cutter (the class) and the cookies (the objects)."
- q: "In a method such as `def deposit(self, amount):`, what is `self`?"
  options:
    - "The class itself"
    - "The object the method was called on"
    - "A copy of the object"
    - "A keyword that the caller must pass"
  answer: 1
  explain: "In account.deposit(50), self is account. Python passes it in for you."
- q: "When does `__init__` run?"
  options:
    - "When the class is defined"
    - "Automatically, each time a new object is created"
    - "Only when you call it by name"
  answer: 1
  explain: "Pet(\"Rex\") creates a new object and runs __init__ to set it up."
- q: "`a = Pet(\"Rex\")` and `b = Pet(\"Tom\")`. Then `a.feed()` sets `self.hunger = 0`. What happens to `b.hunger`?"
  options:
    - "It becomes 0 too"
    - "It does not change"
    - "An error"
  answer: 1
  explain: "Each object has its own attributes; feed changed only a's."
- q: "A rectangle's width and height are both doubled. What happens to its area?"
  options:
    - "It doubles"
    - "It becomes four times bigger"
    - "It stays the same"
  answer: 1
  explain: "Area is width × height, and both are doubled: 2 × 2 = 4 times as much."
```

## Key ideas

- A **class** is a blueprint; an **object** (an **instance**) is one thing made from it. Every value in Python is an object.
- `class Name:` defines a class. `__init__` runs automatically when an object is created, and sets up its attributes.
- **`self`** is the object the code is working on. `self.name = name` stores data in it.
- **Attributes** are an object's data; **methods** are its actions. Both are used with a dot.
- Objects made from the same class are independent: each has its own attributes.

## New words

- **Class**: a blueprint for making objects, with their data and their methods.
- **Object (instance)**: one thing made from a class.
- **Attribute**: a variable that belongs to an object, like `rex.name`.
- **Method**: a function defined in a class, which works with an object's data.
- **`__init__`**: the special method that sets up a new object.
- **self**: the first parameter of every method; the object the method was called on.
