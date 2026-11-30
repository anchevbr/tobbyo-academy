---
title: Inheritance and composition
status: published
description: Build specialised classes on top of general ones with inheritance and super(), override methods, use polymorphism, and know when composition is the better design.
objectives:
  - "Create a subclass that extends and overrides its parent"
  - "Call the parent's methods with super()"
  - "Choose between inheritance (is-a) and composition (has-a)"
---
Many things are special cases of other things. A savings account is an account, with extra rules. An express train is a train that skips stations. **Inheritance** lets a class reuse everything another class does and change only what is different.

## A subclass

```python run
class Vehicle:
    def __init__(self, name, seats):
        self.name = name
        self.seats = seats

    def describe(self):
        return f"{self.name} with {self.seats} seats"

class Bus(Vehicle):                  # a Bus is a Vehicle
    def __init__(self, name, seats, route):
        super().__init__(name, seats)   # let Vehicle set up its part
        self.route = route

    def describe(self):                 # override: replace the parent's version
        return super().describe() + f" on route {self.route}"

v = Vehicle("Van", 8)
b = Bus("City bus", 60, "X95")
print(v.describe())
print(b.describe())
print(b.seats, isinstance(b, Vehicle), isinstance(v, Bus))
```

- `class Bus(Vehicle):` makes `Bus` a **subclass** of `Vehicle`, the **parent** (or base) class.
- A `Bus` has every method and attribute of a `Vehicle` without writing them again.
- Defining a method with the same name **overrides** the parent's version.
- `super()` gives access to the parent's version, so the subclass can extend it rather than copy it.

## Polymorphism

Code that works with the parent class works with every subclass. Each object runs its own version of the method:

```python run
class Shape:
    def area(self):
        raise NotImplementedError("each shape must define area()")

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return 3.14159 * self.r ** 2

shapes = [Rectangle(2, 3), Circle(1), Rectangle(1, 1)]
print([round(s.area(), 2) for s in shapes])
print(round(sum(s.area() for s in shapes), 2))
```

The loop never asks "is this a circle?". It just calls `area()`, and each shape answers in its own way. That is **polymorphism**: one interface, many implementations. Adding a `Triangle` later needs no change to the loop.

## Exception hierarchies

You have used inheritance since Module 7: `class SeatTaken(Exception)`. Exceptions form a tree, and `except` catches a class **and all its subclasses**, which lets you design families of errors:

```python run
class BookingError(Exception):
    """Any problem with a booking."""

class SeatTaken(BookingError):
    pass

class TrainFull(BookingError):
    pass

for err in [SeatTaken("seat 12"), TrainFull("IC52")]:
    try:
        raise err
    except BookingError as e:          # catches both kinds
        print(type(e).__name__, "-", e)
```

## Composition: has-a, not is-a

Inheritance is for **is-a** relationships. For **has-a** relationships, give one object another as an attribute instead. This is **composition**:

```python run
class Engine:
    def __init__(self, power_kw):
        self.power_kw = power_kw
    def start(self):
        return f"engine of {self.power_kw} kW started"

class Locomotive:
    def __init__(self, name, engine):
        self.name = name
        self.engine = engine           # a locomotive HAS an engine

    def depart(self):
        return f"{self.name}: {self.engine.start()}"

print(Locomotive("Athena", Engine(3200)).depart())
```

A locomotive is not an engine, it has one, and it might get a different one later. A useful rule of thumb from decades of software design: **prefer composition**, and use inheritance only when the subclass really is a special kind of the parent, usable anywhere the parent is. Deep inheritance trees are hard to follow and hard to change.

````exercise
title: Express trains
prompt: |
  The `Train` class is given. Write a subclass `ExpressTrain` that:

  - takes an extra argument `surcharge` (euros) and stores it, using `super().__init__` for the rest;
  - overrides `fare(distance_km)` to return the normal fare **plus** the surcharge (use `super().fare(...)`);
  - overrides `describe()` to add ` (express)` to the parent's description.
starter: |
  class Train:
      PRICE_PER_KM = 0.08

      def __init__(self, number, destination):
          self.number = number
          self.destination = destination

      def fare(self, distance_km):
          return round(distance_km * self.PRICE_PER_KM, 2)

      def describe(self):
          return f"{self.number} to {self.destination}"
solution: |
  class Train:
      PRICE_PER_KM = 0.08

      def __init__(self, number, destination):
          self.number = number
          self.destination = destination

      def fare(self, distance_km):
          return round(distance_km * self.PRICE_PER_KM, 2)

      def describe(self):
          return f"{self.number} to {self.destination}"


  class ExpressTrain(Train):
      def __init__(self, number, destination, surcharge):
          super().__init__(number, destination)
          self.surcharge = surcharge

      def fare(self, distance_km):
          return round(super().fare(distance_km) + self.surcharge, 2)

      def describe(self):
          return super().describe() + " (express)"
tests: |
  e = ExpressTrain("ICE1", "Thessaloniki", 9.5)
  check(isinstance(e, Train), "ExpressTrain should be a subclass of Train.")
  check(e.number == "ICE1" and e.destination == "Thessaloniki" and e.surcharge == 9.5, "Store number and destination through super().__init__, and the surcharge.")
  check(e.fare(500) == 49.5, "The express fare for 500 km should be 40.0 + 9.5 = 49.5.")
  check(Train("R1", "Volos").fare(500) == 40.0, "Do not change Train itself.")
  check(e.describe() == "ICE1 to Thessaloniki (express)", "describe() should add ' (express)'.")
  check("super()" in source, "Use super() to reuse the parent's code.")
hints:
  - "`class ExpressTrain(Train):` then an `__init__` that calls `super().__init__(number, destination)`."
  - "`return round(super().fare(distance_km) + self.surcharge, 2)`"
````

````exercise
title: A playlist with songs
prompt: |
  Use **composition**. Write a class `Song` (with `title` and `seconds`) and a class `Playlist` that **has** a list of songs:

  - `Playlist(name)` starts empty; `add(song)` appends a `Song`;
  - `duration()` returns the total length as text `"M:SS"`, such as `"7:05"`;
  - `longest()` returns the title of the longest song, or `None` if the playlist is empty.

  `Playlist` must not inherit from `list`.
starter: |
  class Song:
      pass

  class Playlist:
      pass
solution: |
  class Song:
      def __init__(self, title, seconds):
          self.title = title
          self.seconds = seconds


  class Playlist:
      def __init__(self, name):
          self.name = name
          self.songs = []

      def add(self, song):
          self.songs.append(song)

      def duration(self):
          total = sum(s.seconds for s in self.songs)
          return f"{total // 60}:{total % 60:02}"

      def longest(self):
          if not self.songs:
              return None
          return max(self.songs, key=lambda s: s.seconds).title
tests: |
  p = Playlist("Morning")
  check(p.longest() is None and p.duration() == "0:00", "An empty playlist lasts 0:00 and has no longest song.")
  p.add(Song("Spring", 200)); p.add(Song("Bolero", 225))
  check(p.duration() == "7:05", "200 + 225 seconds is 7:05.")
  check(p.longest() == "Bolero", "The longest song is Bolero.")
  check(not issubclass(Playlist, list), "Use composition: Playlist should hold a list, not inherit from list.")
  q = Playlist("Other")
  check(q.songs == [] if hasattr(q, "songs") else True, "Each playlist needs its own list of songs.")
hints:
  - "Playlist's `__init__` creates `self.songs = []`."
  - "Minutes and seconds: `total // 60` and `total % 60`, formatted with `:02`."
  - "`max(self.songs, key=lambda s: s.seconds)` finds the longest song."
````

```quiz
- q: "What does `super().__init__(...)` do in a subclass's `__init__`?"
  options:
    - "Creates a second object"
    - "Runs the parent class's initialiser for this object"
    - "Deletes the parent class"
  answer: 1
  explain: "It lets the parent set up its part of the object, so the subclass does not duplicate that code."
- q: "`except BookingError:` is written. `SeatTaken` is a subclass of `BookingError`. Is `SeatTaken` caught?"
  options:
    - "Yes"
    - "No"
  answer: 0
  explain: "except catches the named class and all its subclasses."
- q: "A car has wheels. Which design fits?"
  options:
    - "Car inherits from Wheel"
    - "Car has a list of Wheel objects (composition)"
  answer: 1
  explain: "\"Has-a\" relationships are composition; inheritance is for \"is-a\"."
```

## Key ideas

- `class Child(Parent):` inherits everything; define a method again to override it.
- `super()` reaches the parent's version, to extend rather than copy it.
- Polymorphism: code written for the parent works with every subclass.
- Inheritance is for "is-a"; prefer composition ("has-a") in most designs.
