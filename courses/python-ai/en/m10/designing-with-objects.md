---
title: Designing with objects
status: published
description: Plan a program as a team of objects - find the classes in a description, give each one a single job, decide which object owns each rule, and let objects work together through their methods.
objectives:
  - "Find the classes, attributes and methods in a plain description of a problem"
  - "Give each class one clear job, and decide which class owns each rule"
  - "Let objects work together by calling each other's methods"
  - "Model something that changes between a fixed set of states"
  - "Decide when classes help, and when functions and dictionaries are enough"
---
Before a team builds a house, an architect draws the plans: which rooms there are, what each room is for, and how they connect. Nobody starts by laying bricks at random.

Bigger programs need plans too. In this module you have learned the tools: classes, methods, properties, inheritance, composition and data classes. This lesson is about using them **well**: how to look at a problem and decide which classes to make, what each one is responsible for, and how they work together. This is called **object-oriented design**.

## Step 1: find the nouns and verbs

A simple way to start is to write the problem down in plain words, and then look at the words. Here is a description of a small school library:

> The library has **books** and **members**. Each book has a title and an author. A member can **borrow** a book and **return** it. A book can only be lent to one member at a time. A member may borrow at most 3 books at once.

- The important **nouns** (things) often become **classes**: library, book, member.
- The **details** of each thing become **attributes**: a book's title and author.
- The **verbs** (actions) often become **methods**: borrow, return.
- The **rules** ("only one member at a time", "at most 3 books") must be checked by some method. Deciding **which** class checks each rule is the heart of design.

## Step 2: give each class one job

Each class should have **one clear job**, which you can say in one sentence:

| Class | Its job | Knows | Can do |
|---|---|---|---|
| `Book` | describe one book, and whether it is lent | title, author, borrower | say if it is available |
| `Member` | describe one person who borrows | name, their books | say if they can borrow more |
| `Library` | own the books and members, and apply the lending rules | all books, all members | lend, take back |

Notice that the **rules about lending** belong to the `Library`, because a loan involves both a book and a member, and the library is the one that knows them both. A good question for every rule is: "**Which object has all the information needed to check this?**"

A class that tries to do everything (knows everything, does everything) is sometimes called a **god object**, and it becomes as hard to manage as one giant function. Small classes with one job each are easier to understand, to test and to change.

## Step 3: write it

```python run
class LoanError(Exception):
    """Raised when a loan breaks the library's rules."""


class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrower = None

    @property
    def available(self):
        return self.borrower is None


class Member:
    MAX_BOOKS = 3

    def __init__(self, name):
        self.name = name
        self.books = []

    @property
    def can_borrow(self):
        return len(self.books) < self.MAX_BOOKS


class Library:
    def __init__(self):
        self.books = {}
        self.members = {}

    def add_book(self, book):
        self.books[book.title] = book

    def join(self, member):
        self.members[member.name] = member

    def lend(self, title, name):
        book = self.books[title]
        member = self.members[name]
        if not book.available:
            raise LoanError(f"{title} is already lent to {book.borrower.name}")
        if not member.can_borrow:
            raise LoanError(f"{name} already has {Member.MAX_BOOKS} books")
        book.borrower = member
        member.books.append(book)

    def take_back(self, title):
        book = self.books[title]
        book.borrower.books.remove(book)
        book.borrower = None


library = Library()
library.add_book(Book("Dune", "Frank Herbert"))
library.add_book(Book("Emma", "Jane Austen"))
library.join(Member("Mia"))
library.join(Member("Leo"))

library.lend("Dune", "Mia")
try:
    library.lend("Dune", "Leo")
except LoanError as e:
    print(e)

library.take_back("Dune")
library.lend("Dune", "Leo")
print([b.title for b in library.members["Leo"].books])
```

Look at how the objects **work together**. `Library.lend` does not look inside the book's or member's attributes to decide by itself; it **asks** them: `book.available` and `member.can_borrow`. Each object answers questions about **itself**. If the rule for "can borrow" ever changes (say, members with a late book cannot borrow), only `Member` needs to change.

Objects calling each other's methods like this is how an object-oriented program works: a team of objects, each doing its own job, asking the others for help.

## Things that change state: state machines

Some objects move between a fixed set of **states**, following rules. A traffic light is **red**, then **green**, then **yellow**, then red again. It is never "purple", and it never jumps from red straight to yellow. An order in a shop goes from "placed" to "packed" to "sent" to "delivered".

A thing like this, with a list of possible states and the allowed moves between them (called **transitions**), is a **state machine**. Classes are perfect for them: the current state is an attribute, and the methods move it only in allowed ways.

```python run
class TrafficLight:
    """A light that goes red, green, yellow, and back to red."""

    NEXT = {"red": "green", "green": "yellow", "yellow": "red"}

    def __init__(self):
        self.colour = "red"

    def change(self):
        self.colour = self.NEXT[self.colour]

light = TrafficLight()
for _ in range(4):
    print(light.colour)
    light.change()
```

The class attribute `NEXT` is a dictionary of the allowed transitions. Because `change` is the only way to move, the light can never get into a wrong order.

## When are classes worth it?

Classes are a tool, not a rule. Sometimes they make a program clearer; sometimes they only add lines.

- **A few functions and dictionaries are enough** for short scripts: read a file, count some things, print a report. A class with one method and no state is usually just a function in disguise.
- **Classes help** when several things share the same kind of data and behaviour (many books, many members), when there are rules to protect (a loan, a balance), and when state changes over time (a game, a traffic light, an order).

A good sign that you need a class: you keep passing the same group of values to many functions, or several functions all change the same dictionary. That group of data and those functions want to live together.

## Common mistakes

**One giant class.** If a class has twenty methods about different things, split it, one job per class.

**Putting a rule in the wrong place.** Ask which object has all the information the rule needs. A rule about a loan needs the book and the member, so it belongs to the library.

**Reaching inside other objects.** Prefer asking (`member.can_borrow`) over digging into attributes (`len(member.books) < 3`) in another class. Then each rule lives in one place.

**Classes for everything.** Small scripts are often clearer as a few functions.

## Your turn

```exercise
title: A shopping cart
prompt: |
  Design two classes that work together:

  - a data class `Product` with `name` (str) and `price` (float);
  - a class `Cart` that **has** a dictionary `items` mapping each `Product` to a quantity (make `Product` frozen, so it can be a dictionary key). Its methods:
    - `add(product, quantity=1)` adds to the quantity (and raises `ValueError` if the quantity is not positive);
    - `remove(product)` removes the product completely;
    - `total()` returns the total price, rounded to 2 decimals.
starter: |
  from dataclasses import dataclass
solution: |
  from dataclasses import dataclass


  @dataclass(frozen=True)
  class Product:
      name: str
      price: float


  class Cart:
      """A shopping cart: products and how many of each."""

      def __init__(self):
          self.items = {}

      def add(self, product, quantity=1):
          if quantity <= 0:
              raise ValueError(f"quantity must be positive, not {quantity}")
          self.items[product] = self.items.get(product, 0) + quantity

      def remove(self, product):
          del self.items[product]

      def total(self):
          return round(sum(p.price * q for p, q in self.items.items()), 2)
tests: |
  tea = Product("tea", 1.80)
  cake = Product("cake", 3.20)
  c = Cart()
  check(c.total() == 0, "An empty cart costs 0.")
  c.add(tea, 2); c.add(cake); c.add(tea)
  check(c.items == {tea: 3, cake: 1}, "Adding the same product again should add to its quantity.")
  check(c.total() == 8.6, "3 teas at 1.80 and 1 cake at 3.20 cost 8.60.")
  c.remove(tea)
  check(c.total() == 3.2 and tea not in c.items, "remove should take the product out completely.")
  try:
      c.add(cake, 0); raised = False
  except ValueError:
      raised = True
  check(raised and c.items[cake] == 1, "A quantity of 0 or less should raise ValueError and change nothing.")
  check(Cart().items == {}, "Each cart needs its own dictionary.")
hints:
  - "@dataclass(frozen=True) makes Product usable as a dictionary key."
  - "add: self.items[product] = self.items.get(product, 0) + quantity, after checking the quantity."
  - "total: sum(p.price * q for p, q in self.items.items()), rounded to 2 decimals."
```

```exercise
title: The library rules
prompt: |
  Complete the `Library` class so that `lend(title, name)` follows the rules, using the `Book` and `Member` classes as they are:

  - if the book is not available, raise `LoanError` with the message `Dune is already lent to Mia` (with the real names);
  - if the member cannot borrow more, raise `LoanError` with the message `Mia already has 3 books`;
  - otherwise, record the loan on **both** the book (`book.borrower = member`) and the member (append the book to `member.books`).

  Also write `take_back(title)`, which ends the loan on both sides.
starter: |
  class LoanError(Exception):
      """Raised when a loan breaks the library's rules."""


  class Book:
      def __init__(self, title):
          self.title = title
          self.borrower = None

      @property
      def available(self):
          return self.borrower is None


  class Member:
      MAX_BOOKS = 3

      def __init__(self, name):
          self.name = name
          self.books = []

      @property
      def can_borrow(self):
          return len(self.books) < self.MAX_BOOKS


  class Library:
      def __init__(self, titles, names):
          self.books = {t: Book(t) for t in titles}
          self.members = {n: Member(n) for n in names}

      def lend(self, title, name):
          pass

      def take_back(self, title):
          pass
solution: |
  class LoanError(Exception):
      """Raised when a loan breaks the library's rules."""


  class Book:
      def __init__(self, title):
          self.title = title
          self.borrower = None

      @property
      def available(self):
          return self.borrower is None


  class Member:
      MAX_BOOKS = 3

      def __init__(self, name):
          self.name = name
          self.books = []

      @property
      def can_borrow(self):
          return len(self.books) < self.MAX_BOOKS


  class Library:
      def __init__(self, titles, names):
          self.books = {t: Book(t) for t in titles}
          self.members = {n: Member(n) for n in names}

      def lend(self, title, name):
          """Lend a book to a member, following the rules."""
          book = self.books[title]
          member = self.members[name]
          if not book.available:
              raise LoanError(f"{title} is already lent to {book.borrower.name}")
          if not member.can_borrow:
              raise LoanError(f"{name} already has {Member.MAX_BOOKS} books")
          book.borrower = member
          member.books.append(book)

      def take_back(self, title):
          """End the loan of a book."""
          book = self.books[title]
          book.borrower.books.remove(book)
          book.borrower = None
tests: |
  lib = Library(["Dune", "Emma", "Ulysses", "Ivanhoe", "Kim"], ["Mia", "Leo"])
  lib.lend("Dune", "Mia")
  check(lib.books["Dune"].borrower is lib.members["Mia"] and lib.members["Mia"].books == [lib.books["Dune"]], "A loan should be recorded on both the book and the member.")
  def error(f, *args):
      try:
          f(*args)
      except LoanError as e:
          return str(e)
      return None
  check(error(lib.lend, "Dune", "Leo") == "Dune is already lent to Mia", "Lending a lent book should raise LoanError('Dune is already lent to Mia').")
  lib.lend("Emma", "Mia"); lib.lend("Ulysses", "Mia")
  check(error(lib.lend, "Kim", "Mia") == "Mia already has 3 books", "A fourth book should raise LoanError('Mia already has 3 books').")
  check(lib.books["Kim"].available, "A refused loan should change nothing.")
  lib.take_back("Dune")
  check(lib.books["Dune"].available and len(lib.members["Mia"].books) == 2, "take_back should end the loan on both sides.")
  lib.lend("Dune", "Leo")
  check(lib.books["Dune"].borrower.name == "Leo", "A returned book can be lent again.")
hints:
  - "Look up the book and the member in the dictionaries first."
  - "Ask the objects: if not book.available: raise ...; if not member.can_borrow: raise ..."
  - "take_back: remove the book from its borrower's list, then set book.borrower = None."
```

```exercise
title: A traffic light
prompt: |
  Write a class `TrafficLight` that starts at `"red"` and moves red → green → yellow → red with `change()`. Store the allowed moves in a class attribute dictionary `NEXT`.

  Also add a property `can_go`, which is `True` only when the light is green.
starter: |
  class TrafficLight:
      pass
solution: |
  class TrafficLight:
      """A light that goes red, green, yellow, and back to red."""

      NEXT = {"red": "green", "green": "yellow", "yellow": "red"}

      def __init__(self):
          self.colour = "red"

      def change(self):
          """Move to the next colour."""
          self.colour = self.NEXT[self.colour]

      @property
      def can_go(self):
          return self.colour == "green"
tests: |
  light = TrafficLight()
  seen = []
  for _ in range(4):
      seen.append((light.colour, light.can_go))
      light.change()
  check(seen == [("red", False), ("green", True), ("yellow", False), ("red", False)], "The light should go red, green, yellow, red, and can_go should be True only on green.")
  check(TrafficLight.NEXT == {"red": "green", "green": "yellow", "yellow": "red"}, "NEXT should hold the allowed moves.")
  check(TrafficLight().colour == "red", "Each new light starts at red.")
hints:
  - "NEXT = {\"red\": \"green\", \"green\": \"yellow\", \"yellow\": \"red\"} in the class body."
  - "change: self.colour = self.NEXT[self.colour]"
```

```quiz
- q: "In a description of a problem, what often becomes a class?"
  options:
    - "The verbs (actions)"
    - "The important nouns (things)"
    - "The adjectives"
  answer: 1
  explain: "Things like book and member become classes; their actions become methods."
- q: "A rule says a book can only be lent to one member at a time, and a member may have at most 3 books. Which class should check the loan?"
  options:
    - "Book, alone"
    - "Member, alone"
    - "Library, which knows both the book and the member"
  answer: 2
  explain: "Put a rule where all the information it needs is available."
- q: "What is a state machine?"
  options:
    - "A computer that never stops"
    - "Something that moves between a fixed set of states, following allowed transitions"
    - "A class with no methods"
  answer: 1
  explain: "A traffic light, or an order that goes from placed to sent to delivered."
- q: "Why should Library ask `member.can_borrow` instead of checking `len(member.books) < 3` itself?"
  options:
    - "It is faster"
    - "So the rule lives in one place, inside Member, and can change without touching Library"
    - "Because len does not work on lists of books"
  answer: 1
  explain: "Each object answers questions about itself."
- q: "A program reads a file, counts some words and prints them. Does it need classes?"
  options:
    - "Yes, always"
    - "Probably not: a few functions are clearer for a short script"
  answer: 1
  explain: "Classes help with many similar things, rules to protect and changing state."
```

## Key ideas

- **Object-oriented design**: plan a program as a team of objects before coding.
- In a description, **nouns** often become classes, their **details** attributes, and **verbs** methods.
- Give each class **one job**. Put each rule in the class that has all the information it needs.
- Objects work together by **asking** each other through methods, not by reaching into each other's attributes.
- A **state machine** moves between a fixed set of states; a class can make sure only allowed transitions happen.
- Use classes when they help: many similar things, rules to protect, changing state. Small scripts are often clearer without them.

## New words

- **Object-oriented design**: deciding which classes a program needs, what each is responsible for, and how they work together.
- **Responsibility**: the job a class is in charge of.
- **God object**: a class that tries to do everything; a sign that it should be split.
- **State machine**: something with a fixed set of states and rules for moving between them.
- **Transition**: an allowed move from one state to another.
