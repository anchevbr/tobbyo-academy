---
title: Data classes
status: published
description: Write classes for records in a few lines with @dataclass, which writes __init__, __repr__ and __eq__ for you, and add defaults, lists, frozen objects, sorting and checks.
objectives:
  - "Explain what boring code a data class writes for you"
  - "Define a data class with typed fields and default values"
  - "Give each object its own list with field(default_factory=list)"
  - "Make data classes unchangeable with frozen=True, and sortable with order=True"
  - "Check the values of a new object in __post_init__"
---
Many classes are mostly **records**: a few pieces of data that belong together, like a book (title, author, year), a point (x, y) or a contact (name, phone, city). For these, writing a class by hand means typing the same kind of code every time:

```python run
class Book:
    def __init__(self, title, author, year):
        self.title = title
        self.author = author
        self.year = year

    def __repr__(self):
        return f"Book(title={self.title!r}, author={self.author!r}, year={self.year})"

    def __eq__(self, other):
        if not isinstance(other, Book):
            return NotImplemented
        return (self.title, self.author, self.year) == (other.title, other.author, other.year)

print(Book("Dune", "Frank Herbert", 1965))
```

Every name is written three or four times, and it is easy to forget one in `__eq__`. Code like this, which is always the same shape and needs to be written but says nothing new, is called **boilerplate**. Python can write it for you, with a **data class**.

## @dataclass

```python run
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    author: str
    year: int

b = Book("Dune", "Frank Herbert", 1965)
print(b)
print(b.title, b.year)
print(b == Book("Dune", "Frank Herbert", 1965))
```

That is the whole class! Instead of an `__init__`, you list the **fields**, each with a name, a colon and a **type hint** (from Module 6): `title: str` means "a field called title, which should be a string". The decorator `@dataclass` reads this list and writes three special methods for you:

- `__init__`, taking the fields in this order: `Book("Dune", "Frank Herbert", 1965)`;
- `__repr__`, showing every field: `Book(title='Dune', author='Frank Herbert', year=1965)`;
- `__eq__`, comparing all the fields, so two books with the same data are equal.

As with all type hints, Python does not check the types while running. They describe what each field should hold, for people and for tools.

## Default values

A field can have a default value, just like a function parameter. Fields with defaults must come **after** the fields without:

```python run
from dataclasses import dataclass

@dataclass
class Item:
    name: str
    price: float = 1.0
    quantity: int = 1

print(Item("pen"))
print(Item("notebook", 3.5))
print(Item("pen") == Item("pen", 1.0))
```

`Item("pen")` gets the default price and quantity, so it is equal to `Item("pen", 1.0)`.

## A list for each object: default_factory

What if a field should start as an **empty list**? You know the trap from Modules 6 and 10: a list written once would be **shared** by every object. Data classes protect you from this mistake: `tags: list = []` gives an error straight away. Instead, use **`field(default_factory=list)`**:

```python run
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    scores: list = field(default_factory=list)

mia = Student("Mia")
leo = Student("Leo")
mia.scores.append(90)
print(mia)
print(leo)
```

A **factory** is something that makes things. `default_factory=list` means: "for every new object, call `list()` to make a **fresh** empty list". Mia's score does not appear in Leo's list.

## Methods in a data class

A data class is still a normal class: you can add methods and properties:

```python run
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    scores: list = field(default_factory=list)

    def add(self, score):
        self.scores.append(score)

    @property
    def average(self):
        if not self.scores:
            return 0.0
        return sum(self.scores) / len(self.scores)

s = Student("Priya")
s.add(80)
s.add(95)
print(s.average)
```

The data class writes the boilerplate; you write only what is special about this class.

## frozen: objects that cannot change

Some records should never change once they are made, like a transaction on a bank statement, or a date. Add `frozen=True`, and any attempt to change a field gives an error:

```python run error
from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: float
    y: float

p = Point(3, 4)
print(p)
p.x = 10
```

`FrozenInstanceError: cannot assign to field 'x'`. A frozen object is **immutable**, like a tuple or a string. That makes it safe to share: nobody can change it by accident. And like tuples, frozen data classes can be used as dictionary keys and put in sets.

## order: objects that sort

Add `order=True`, and the data class also writes `__lt__` and the other comparison methods. Objects are compared field by field, **in the order the fields are written**, like tuples:

```python run
from dataclasses import dataclass

@dataclass(order=True)
class Departure:
    time: str
    destination: str

trains = [Departure("11:30", "Madrid"), Departure("08:15", "Paris"), Departure("09:40", "Rome")]
for d in sorted(trains):
    print(d.time, d.destination)
```

The departures are compared by `time` first, because it is the first field. So put the field you want to sort by **first**. (Times like `"08:15"` sort correctly as text because they always have two digits for the hour.)

## Checking the values: \_\_post\_init\_\_

The `__init__` that the data class writes accepts any values. To check them, add a method called **`__post_init__`**: the data class calls it right **after** setting the fields ("post" means "after"):

```python run
from dataclasses import dataclass

@dataclass
class Rating:
    item: str
    stars: int

    def __post_init__(self):
        if not 1 <= self.stars <= 5:
            raise ValueError(f"stars must be from 1 to 5, not {self.stars}")

print(Rating("Café", 4))
try:
    Rating("Café", 9)
except ValueError as e:
    print(e)
```

This is the "fail early" idea from Module 7: a bad object is refused at the moment it is made, so it can never cause trouble later.

## When to use a data class

- **Use a data class** for records: objects that are mostly data, maybe with a few small methods. Books, points, transactions, settings, results.
- **Use a normal class** when the object is mostly **behaviour** and has rules to protect, like the bank account that controls its own balance.
- **A dictionary** is fine for quick, one-off data. But a data class gives you fixed field names (a typo like `b.titel` gives an error instead of silently creating a new key), a readable repr, equality, and a place for methods.

## Common mistakes

**Forgetting the type hints.** Without `title: str`, the line `title = "x"` is just a class attribute, not a field.

**A field with a default before one without.** `price: float = 1.0` then `name: str` is an error. Put the defaults last.

**`items: list = []`.** Data classes refuse it. Use `field(default_factory=list)`.

**Writing your own `__init__` by mistake.** It replaces the generated one. To check values, use `__post_init__` instead.

**Expecting `order=True` to sort by any field.** It compares the fields in the order they are written. Put the sorting field first.

## Your turn

```exercise
title: A book record
prompt: |
  Define a data class `Book` with the fields `title` (str), `author` (str) and `year` (int), and a field `available` (bool) with the default `True`. Add a method `age(this_year)` that returns how many years ago the book came out.

  Then print `Book("Dune", "Frank Herbert", 1965)` and its age in 2026:

  `Book(title='Dune', author='Frank Herbert', year=1965, available=True)` and `61`
starter: |
  from dataclasses import dataclass
solution: |
  from dataclasses import dataclass


  @dataclass
  class Book:
      title: str
      author: str
      year: int
      available: bool = True

      def age(self, this_year):
          """Return how many years ago the book came out."""
          return this_year - self.year


  b = Book("Dune", "Frank Herbert", 1965)
  print(b)
  print(b.age(2026))
tests: |
  import dataclasses
  check(dataclasses.is_dataclass(Book), "Book should be a data class.")
  check(output_lines == ["Book(title='Dune', author='Frank Herbert', year=1965, available=True)", "61"], "Print the book and its age in 2026.")
  check(Book("A", "B", 2000) == Book("A", "B", 2000, True), "Books with the same fields should be equal.")
  check(Book("A", "B", 2000, False).available is False, "available can be given as the fourth argument.")
hints:
  - "@dataclass above class Book:, then the fields with type hints, and available: bool = True last."
  - "def age(self, this_year): return this_year - self.year"
```

```exercise
title: Transactions
prompt: |
  Define a frozen data class `Transaction` with the fields `date` (str, ISO format), `description` (str) and `amount` (float; negative for spending). In `__post_init__`, check that `amount` is not zero and that `date` is a real ISO date (`date.fromisoformat` raises `ValueError` if not); raise `ValueError` if either check fails.

  Then write `balance(transactions)`, which returns the sum of the amounts rounded to 2 decimals, and `largest_expense(transactions)`, which returns the transaction with the most negative amount (or `None` if there is no spending).
starter: |
  from dataclasses import dataclass
  from datetime import date
solution: |
  from dataclasses import dataclass
  from datetime import date


  @dataclass(frozen=True)
  class Transaction:
      date: str
      description: str
      amount: float

      def __post_init__(self):
          date.fromisoformat(self.date)
          if self.amount == 0:
              raise ValueError("amount cannot be zero")


  def balance(transactions):
      """Return the total of the amounts, rounded to cents."""
      return round(sum(t.amount for t in transactions), 2)


  def largest_expense(transactions):
      """Return the transaction with the most negative amount, or None."""
      spending = [t for t in transactions if t.amount < 0]
      if not spending:
          return None
      return min(spending, key=lambda t: t.amount)
tests: |
  import dataclasses
  ts = [Transaction("2026-11-01", "Salary", 1800.0), Transaction("2026-11-02", "Rent", -650.0), Transaction("2026-11-03", "Groceries", -82.35)]
  check(dataclasses.is_dataclass(Transaction), "Transaction should be a data class.")
  check(balance(ts) == 1067.65, "The balance should be 1067.65.")
  check(largest_expense(ts) == Transaction("2026-11-02", "Rent", -650.0), "The largest expense is the rent.")
  check(largest_expense(ts[:1]) is None and balance([]) == 0, "No spending gives None; an empty list balances to 0.")
  for bad in [("2026-13-01", "x", 5.0), ("2026-11-01", "x", 0.0)]:
      try:
          Transaction(*bad); raised = False
      except ValueError:
          raised = True
      check(raised, "Transaction{} should raise ValueError.".format(bad))
  try:
      ts[0].amount = 1; frozen = False
  except dataclasses.FrozenInstanceError:
      frozen = True
  check(frozen, "Transactions should be frozen: use @dataclass(frozen=True).")
hints:
  - "@dataclass(frozen=True) above the class; fields like amount: float."
  - "In __post_init__, calling date.fromisoformat(self.date) raises ValueError for a bad date by itself."
  - "min(spending, key=lambda t: t.amount) finds the most negative amount."
```

```exercise
title: Sort the timetable
prompt: |
  Define a data class `Departure` with the fields `time` (str, `HH:MM`), `destination` (str) and `platform` (int), made with `order=True`, so that departures sort by time first. Make a `Departure` from each tuple in the starter, sort them, and print each one as `09:00 Berlin (platform 4)`.
starter: |
  from dataclasses import dataclass

  raw = [("11:30", "Madrid", 3), ("08:15", "Paris", 3), ("09:40", "Rome", 1), ("09:00", "Berlin", 4)]
solution: |
  from dataclasses import dataclass


  @dataclass(order=True)
  class Departure:
      time: str
      destination: str
      platform: int


  raw = [("11:30", "Madrid", 3), ("08:15", "Paris", 3), ("09:40", "Rome", 1), ("09:00", "Berlin", 4)]
  for d in sorted([Departure(*r) for r in raw]):
      print(f"{d.time} {d.destination} (platform {d.platform})")
tests: |
  import dataclasses
  check(output_lines == ["08:15 Paris (platform 3)", "09:00 Berlin (platform 4)", "09:40 Rome (platform 1)", "11:30 Madrid (platform 3)"], "Print the four departures in time order.")
  check(dataclasses.is_dataclass(Departure), "Departure should be a data class.")
  check(Departure("08:00", "Z", 1) < Departure("09:00", "A", 1), "Departures should sort by time first: use order=True.")
hints:
  - "@dataclass(order=True) writes the comparison methods, comparing the fields in order: time first."
  - "Make objects with Departure(*r), which unpacks each tuple into the three fields."
```

```exercise
title: A class with scores
prompt: |
  Define a data class `Student` with a `name` (str) and `scores`, a list that starts **empty for each student** (use `field(default_factory=list)`). Add:

  - `add(score)`, which appends a score;
  - a property `best`, the highest score, or `None` if there are no scores yet.
starter: |
  from dataclasses import dataclass, field
solution: |
  from dataclasses import dataclass, field


  @dataclass
  class Student:
      name: str
      scores: list = field(default_factory=list)

      def add(self, score):
          self.scores.append(score)

      @property
      def best(self):
          """The highest score, or None."""
          if not self.scores:
              return None
          return max(self.scores)
tests: |
  import dataclasses
  check(dataclasses.is_dataclass(Student), "Student should be a data class.")
  a = Student("Mia"); b = Student("Leo")
  a.add(72); a.add(90)
  check(a.scores == [72, 90] and b.scores == [], "Each student needs their own list of scores.")
  check(a.best == 90 and b.best is None, "best is the highest score, or None without scores.")
  check(Student("Ana", [50]).best == 50, "Scores can also be given when the student is made.")
hints:
  - "scores: list = field(default_factory=list)"
  - "@property above def best(self): return None if not self.scores, otherwise max(self.scores)."
```

```quiz
- q: "What does this print? `@dataclass class Item: name: str; price: float = 1.0`, then `print(Item(\"pen\") == Item(\"pen\", 1.0))`"
  options:
    - "`True`"
    - "`False`"
    - "`None`"
    - "A TypeError"
  answer: 0
  explain: "The data class writes __eq__, which compares all the fields, and both pens have the price 1.0."
- q: "What does `@dataclass` write for you?"
  options:
    - "Only __init__"
    - "__init__, __repr__ and __eq__ (and more with options)"
    - "A database table"
  answer: 1
  explain: "It reads the list of fields and writes the boilerplate methods."
- q: "How do you give a data class field an empty list as its starting value?"
  options:
    - "`items: list = []`"
    - "`items: list = field(default_factory=list)`"
    - "`items: list = list`"
  answer: 1
  explain: "default_factory makes a fresh list for every object."
- q: "What does `frozen=True` do?"
  options:
    - "Makes the class faster"
    - "Makes the objects unchangeable after they are made"
    - "Saves the objects in a file"
  answer: 1
  explain: "Assigning to a field of a frozen object raises FrozenInstanceError."
- q: "With `@dataclass(order=True)` and the fields `time`, then `destination`, how are objects sorted?"
  options:
    - "By destination"
    - "By time, then by destination when the times are equal"
    - "In the order they were made"
  answer: 1
  explain: "The fields are compared in the order they are written, like the items of a tuple."
```

## Key ideas

- A **data class** is a class for records. `@dataclass` writes `__init__`, `__repr__` and `__eq__` from the list of fields.
- Fields are written with type hints: `title: str`. Defaults come last: `price: float = 1.0`.
- A list field needs `field(default_factory=list)`, so that each object gets its own.
- `frozen=True` makes objects unchangeable; `order=True` makes them sortable, field by field.
- `__post_init__` checks the values right after a new object is made.
- Use data classes for data, normal classes for behaviour with rules to protect.

## New words

- **Boilerplate**: code that always has the same shape and must be written, but says nothing new.
- **Data class**: a class made with `@dataclass`, whose methods are written for you from its fields.
- **Field**: one named piece of data in a data class, like `title: str`.
- **default_factory**: a function that a data class calls to make a fresh starting value, such as `list`.
- **Frozen**: unchangeable after it is made.
- **`__post_init__`**: a method a data class calls right after setting the fields, often to check them.
