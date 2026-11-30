---
title: Inheritance and composition
status: published
description: Build special kinds of a class with inheritance, replace and extend methods with overriding and super(), check types with isinstance, and build objects out of other objects with composition.
objectives:
  - "Create a subclass that inherits the attributes and methods of a parent class"
  - "Override a method, and reuse the parent's version with super()"
  - "Call the parent's __init__ with super().__init__"
  - "Use isinstance, and treat different subclasses the same way"
  - "Choose between inheritance (is a) and composition (has a)"
---
Think about animals. A dog **is an** animal. So is a cat, and so is a bird. All animals have a name, they eat and they sleep. But each kind also has something special: a dog barks, a cat purrs, a bird flies.

You would not want to describe eating and sleeping separately for every kind of animal. It is better to say once what **every** animal does, and then, for each kind, only what is **different**. That is exactly what **inheritance** does in programming: a new class can take everything from an existing class, and then add or change just what is special about it.

Then there is a second way to build things: a car is not a kind of engine, but a car **has an** engine, four wheels and some seats. Building an object out of other objects is called **composition**. Good programs use both, each for the right job.

## A subclass

Here is a general class, and a special kind of it:

```python run
class Animal:
    """Any animal in a zoo game."""

    def __init__(self, name):
        self.name = name

    def eat(self):
        return f"{self.name} is eating."

    def sound(self):
        return "..."

class Dog(Animal):
    """A dog is an animal that barks."""

    def sound(self):
        return "Woof!"

rex = Dog("Rex")
print(rex.eat())
print(rex.sound())
```

`class Dog(Animal):` means "a `Dog` is a kind of `Animal`". `Animal` is the **parent class** (also called the base class or superclass), and `Dog` is the **child class** (or **subclass**). The child **inherits** everything from its parent:

- `Dog` has no `__init__` of its own, so it uses `Animal`'s: that is why `Dog("Rex")` works and sets the name.
- `Dog` has no `eat` method, so `rex.eat()` uses `Animal`'s.
- `Dog` **does** have its own `sound` method, which **replaces** the parent's. This is called **overriding**.

When Python looks for a method on `rex`, it looks in `Dog` first. If it is not there, it looks in `Animal`. The first one it finds is the one that runs.

## The same call, different behaviour

Because every animal has a `sound` method, you can treat a mixed list of animals in the same way, and each one does its own thing:

```python run
class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        return "..."

class Dog(Animal):
    def sound(self):
        return "Woof!"

class Cat(Animal):
    def sound(self):
        return "Meow!"

zoo = [Dog("Rex"), Cat("Tom"), Animal("Fish")]
for animal in zoo:
    print(f"{animal.name}: {animal.sound()}")
```

The loop does not need any `if` to check which kind of animal it has. It just calls `animal.sound()`, and each object answers in its own way. This idea, "the same method call, a different behaviour for each type", has a long name: **polymorphism** ("many shapes").

## Adding to the parent's \_\_init\_\_: super()

Often a subclass needs **extra** data. A student is a person, with a name, but also has a year at school. The subclass needs its own `__init__`, but it should not repeat what the parent's `__init__` already does. **`super()`** gives you the parent class, so you can call its version of a method:

```python run
class Person:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name}"

class Student(Person):
    def __init__(self, name, year):
        super().__init__(name)
        self.year = year

    def describe(self):
        return f"{super().describe()}, year {self.year}"

s = Student("Ana", 2)
print(s.name, s.year)
print(s.describe())
print(isinstance(s, Person))
```

- `super().__init__(name)` runs `Person`'s `__init__`, which sets `self.name`. Then `Student` adds `self.year`.
- `describe` is overridden, but it **reuses** the parent's version through `super().describe()`, and adds the year. Overriding does not always mean "throw the old one away": often it means "do what the parent does, plus a bit more".

## isinstance: is it a kind of...?

`isinstance(obj, SomeClass)` asks whether an object is of that class **or any of its subclasses**:

```python run
class Animal:
    pass

class Dog(Animal):
    pass

rex = Dog()
print(isinstance(rex, Dog))
print(isinstance(rex, Animal))
print(isinstance(rex, str))
print(type(rex).__name__)
```

A dog **is an** animal, so `isinstance(rex, Animal)` is `True`. That is the test for inheritance: if "a ___ is a ___" sounds right, inheritance fits.

You have already used inheritance without knowing it, in Module 7: `class SeatTaken(Exception):` made a new kind of exception. And `except Exception:` catches **every** subclass of `Exception`, for the same reason that a dog counts as an animal.

## Composition: has a

Inheritance is for "**is a**". But very often the relationship is "**has a**": a playlist **has** songs; a car **has** an engine; a school **has** classes, and each class **has** students. For these, the object simply **keeps other objects in its attributes**. This is **composition**:

```python run
class Song:
    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

class Playlist:
    """A playlist has songs: composition, not inheritance."""

    def __init__(self, name):
        self.name = name
        self.songs = []

    def add(self, song):
        self.songs.append(song)

    def total_seconds(self):
        return sum(s.seconds for s in self.songs)

mix = Playlist("Morning")
mix.add(Song("Spring", 200))
mix.add(Song("Bolero", 225))
minutes, seconds = divmod(mix.total_seconds(), 60)
print(f"{mix.name}: {len(mix.songs)} songs, {minutes}:{seconds:02}")
```

A playlist is not a kind of song, so inheritance would make no sense here. The playlist **has** a list of `Song` objects, and its methods use them.

## Which one to choose?

Say the relationship out loud:

| Sentence | Relationship | Use |
|---|---|---|
| "A dog **is an** animal" | is a | inheritance: `class Dog(Animal)` |
| "A student **is a** person" | is a | inheritance |
| "A car **has an** engine" | has a | composition: `self.engine = Engine()` |
| "A playlist **has** songs" | has a | composition: `self.songs = [...]` |

When in doubt, prefer **composition**. It keeps classes small and independent: you can change how a `Song` works without breaking `Playlist`. Inheritance ties a child closely to its parent, so use it only when the child really is a special kind of the parent, and can be used everywhere the parent can.

## Common mistakes

**Forgetting `super().__init__(...)`.** If the child has its own `__init__` and does not call the parent's, the parent's attributes (like `self.name`) are never set: `AttributeError` later.

**Inheriting for "has a".** A `Car(Engine)` would make a car a kind of engine, which is nonsense. Keep an engine in an attribute instead.

**Copying the parent's code into the child.** If you override a method only to add something, call `super().method()` for the part that is the same.

**Checking types with `type(x) == Animal`.** That is `False` for a `Dog`. Use `isinstance(x, Animal)`, which counts subclasses.

## Your turn

```exercise
title: Animal sounds
prompt: |
  The class `Animal` is given. Write two subclasses, `Dog` and `Cat`, that **override** `sound()` to return `"Woof!"` and `"Meow!"`. Then loop over the starter's list and print each animal as `Rex says Woof!`:

  `Rex says Woof!`, `Tom says Meow!`, `Fish says ...`
starter: |
  class Animal:
      def __init__(self, name):
          self.name = name

      def sound(self):
          return "..."
solution: |
  class Animal:
      def __init__(self, name):
          self.name = name

      def sound(self):
          return "..."


  class Dog(Animal):
      def sound(self):
          return "Woof!"


  class Cat(Animal):
      def sound(self):
          return "Meow!"


  for animal in [Dog("Rex"), Cat("Tom"), Animal("Fish")]:
      print(f"{animal.name} says {animal.sound()}")
tests: |
  check(output_lines == ["Rex says Woof!", "Tom says Meow!", "Fish says ..."], "The output should be: Rex says Woof! / Tom says Meow! / Fish says ...")
  check(issubclass(Dog, Animal) and issubclass(Cat, Animal), "Dog and Cat should be subclasses of Animal.")
  check(Dog("A").name == "A", "Dog should inherit Animal's __init__.")
hints:
  - "class Dog(Animal): with a def sound(self): that returns \"Woof!\"."
  - "Loop over [Dog(\"Rex\"), Cat(\"Tom\"), Animal(\"Fish\")] and use animal.name and animal.sound()."
```

```exercise
title: Express trains
prompt: |
  The `Train` class is given. Write a subclass `ExpressTrain` that:

  - takes an extra argument `surcharge` (in euros) and stores it, using `super().__init__` for the rest;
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
      """A faster train with a surcharge."""

      def __init__(self, number, destination, surcharge):
          super().__init__(number, destination)
          self.surcharge = surcharge

      def fare(self, distance_km):
          return round(super().fare(distance_km) + self.surcharge, 2)

      def describe(self):
          return super().describe() + " (express)"
tests: |
  e = ExpressTrain("ICE1", "Berlin", 9.5)
  check(isinstance(e, Train), "ExpressTrain should be a subclass of Train.")
  check(e.number == "ICE1" and e.destination == "Berlin" and e.surcharge == 9.5, "Store number and destination through super().__init__, and the surcharge.")
  check(e.fare(500) == 49.5, "The express fare for 500 km should be 40.0 + 9.5 = 49.5.")
  check(Train("R1", "Rome").fare(500) == 40.0, "Do not change Train itself.")
  check(e.describe() == "ICE1 to Berlin (express)", "describe() should add ' (express)'.")
  check("super()" in source, "Use super() to reuse the parent's code.")
hints:
  - "class ExpressTrain(Train): then an __init__ that calls super().__init__(number, destination)."
  - "return round(super().fare(distance_km) + self.surcharge, 2)"
```

```exercise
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
      """A playlist has songs."""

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
  check(getattr(q, "songs", None) == [], "Each playlist needs its own list of songs.")
hints:
  - "Playlist's __init__ creates self.songs = []."
  - "Minutes and seconds: total // 60 and total % 60, formatted with :02."
  - "max(self.songs, key=lambda s: s.seconds) finds the longest song."
```

```quiz
- q: "What does this print? `class Animal` has `sound()` returning `\"...\"`; `class Dog(Animal)` overrides it to return `\"Woof\"`. Then `for a in [Animal(), Dog()]: print(a.sound(), end=\" \")`"
  options:
    - "`... ...`"
    - "`... Woof`"
    - "`Woof Woof`"
    - "An error"
  answer: 1
  explain: "Each object uses its own class's method: Animal's for the animal, Dog's for the dog."
- q: "What does this print? `Student(Person)` calls `super().__init__(name)` and sets `self.year`. Then `s = Student(\"Ana\", 2)` and `print(s.name, s.year, isinstance(s, Person))`"
  options:
    - "`Ana 2 True`"
    - "`Ana 2 False`"
    - "`None 2 True`"
    - "An AttributeError"
  answer: 0
  explain: "super().__init__ sets the name, Student adds the year, and a student is a person."
- q: "What does `super().__init__(...)` do in a subclass's `__init__`?"
  options:
    - "Creates a second object"
    - "Runs the parent class's __init__ for this object"
    - "Deletes the parent class"
  answer: 1
  explain: "It lets the parent set up its part of the object, so the child does not repeat that code."
- q: "A car has wheels. Which design fits?"
  options:
    - "Car inherits from Wheel"
    - "Car keeps a list of Wheel objects (composition)"
  answer: 1
  explain: "\"Has a\" is composition; inheritance is for \"is a\"."
- q: "`class SeatTaken(BookingError)`. Does `except BookingError:` catch a `SeatTaken` error?"
  options:
    - "Yes"
    - "No"
  answer: 0
  explain: "except catches the named class and all its subclasses, because a SeatTaken is a BookingError."
```

## Key ideas

- **Inheritance**: `class Child(Parent):` gives the child all the parent's attributes and methods.
- **Overriding**: a method with the same name in the child replaces the parent's.
- **`super()`** reaches the parent's version: `super().__init__(...)` and `super().method()` reuse its code.
- `isinstance(obj, Parent)` is `True` for objects of the parent and of every subclass.
- **Polymorphism**: the same call (like `animal.sound()`) does the right thing for each type.
- **Composition**: an object keeps other objects in its attributes ("has a"). Use inheritance only for "is a", and prefer composition when unsure.

## New words

- **Inheritance**: building a new class from an existing one, which it takes everything from.
- **Parent class / child class (subclass)**: the class being inherited from / the new, more special class.
- **Override**: to replace an inherited method with a new version in the child class.
- **super()**: a way to call the parent class's version of a method.
- **Polymorphism**: different types answering the same method call in their own way.
- **Composition**: building an object from other objects that it keeps in its attributes.
