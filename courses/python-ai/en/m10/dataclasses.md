---
title: Data classes
status: published
description: Write classes that mainly hold data in a few lines with @dataclass, with defaults, ordering, immutability, validation and conversion to dictionaries.
objectives:
  - "Define data classes with typed fields and defaults"
  - "Use field(default_factory=...) for mutable defaults"
  - "Make data classes ordered, frozen and validated"
---
Many classes exist mainly to hold data: a point, a transaction, a lesson, a train departure. Writing `__init__`, `__repr__` and `__eq__` for each one is repetitive. The `dataclasses` module writes them for you.

## @dataclass

```python run
from dataclasses import dataclass

@dataclass
class Departure:
    time: str
    destination: str
    platform: int = 0          # a default value

d = Departure("09:00", "Thessaloniki", 4)
print(d)
print(d == Departure("09:00", "Thessaloniki", 4))
print(Departure("10:15", "Volos"))
```

From the list of fields, `@dataclass` generated an `__init__` taking those arguments, a readable `__repr__` and an `__eq__` that compares field by field. The annotations (`: str`, `: int`) are required to declare the fields. Like all type hints, they are documentation: Python does not check them at run time.

Data classes are ordinary classes, so you can add methods and properties:

```python run
from dataclasses import dataclass

@dataclass
class Item:
    name: str
    price: float
    quantity: int = 1

    @property
    def total(self):
        return round(self.price * self.quantity, 2)

print(Item("espresso", 2.20, 3).total)
```

## Mutable defaults

The mutable default trap applies here too, and `@dataclass` refuses a plain `[]` default to protect you. Use `field(default_factory=list)`, which creates a new list for each object:

```python run
from dataclasses import dataclass, field

@dataclass
class Basket:
    owner: str
    items: list = field(default_factory=list)

a, b = Basket("Ada"), Basket("Alan")
a.items.append("tea")
print(a, b)
```

## Ordering, immutability, validation

```python run error
from dataclasses import dataclass, asdict

@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int
    patch: int = 0

    def __post_init__(self):
        if min(self.major, self.minor, self.patch) < 0:
            raise ValueError("version numbers cannot be negative")

print(sorted([Version(1, 10), Version(1, 2, 3), Version(0, 9)]))
print(asdict(Version(2, 1)))
v = Version(1, 0)
v.major = 2
```

- `order=True` generates `<`, `<=`, `>` and `>=`, comparing fields in the order they are declared.
- `frozen=True` makes objects immutable: assigning to a field raises an error. Frozen objects can be dictionary keys and set members.
- `__post_init__` runs after the generated `__init__`: the place for validation.
- `asdict` converts an object (and nested data classes) to a dictionary, ready for `json.dumps`.

## When to use which

Use a **data class** when the object is mainly its data. Use a **normal class** when the object is mainly its behaviour and must protect complicated state. A `namedtuple` is a lighter, always-immutable option for very simple records.

````exercise
title: Transactions
prompt: |
  Define a frozen data class `Transaction` with fields `date` (str, ISO format), `description` (str) and `amount` (float; negative for spending). Validate in `__post_init__` that `amount` is not zero and that `date` is a valid ISO date (`date.fromisoformat` raises `ValueError` otherwise); raise `ValueError` if not.

  Then write `balance(transactions)` returning the sum of the amounts rounded to 2 decimals, and `largest_expense(transactions)` returning the transaction with the most negative amount (or `None` if there is no spending).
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
      return round(sum(t.amount for t in transactions), 2)


  def largest_expense(transactions):
      spending = [t for t in transactions if t.amount < 0]
      return min(spending, key=lambda t: t.amount) if spending else None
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
  - "`@dataclass(frozen=True)` above the class; fields like `amount: float`."
  - "In `__post_init__`, calling `date.fromisoformat(self.date)` raises ValueError for a bad date by itself."
  - "`min(spending, key=lambda t: t.amount)` finds the most negative amount."
````

````exercise
title: Sort the timetable
prompt: |
  Define a data class `Departure` with fields `time` (str, `HH:MM`), `destination` (str) and `platform` (int), created with `order=True`, so that departures sort by time first. Sort the list in the starter and print each as `09:00 Thessaloniki (platform 4)`.
starter: |
  from dataclasses import dataclass

  raw = [("11:30", "Kalamata", 3), ("08:15", "Patras", 3), ("09:40", "Volos", 1), ("09:00", "Thessaloniki", 4)]
solution: |
  from dataclasses import dataclass


  @dataclass(order=True)
  class Departure:
      time: str
      destination: str
      platform: int


  raw = [("11:30", "Kalamata", 3), ("08:15", "Patras", 3), ("09:40", "Volos", 1), ("09:00", "Thessaloniki", 4)]
  for d in sorted(Departure(*r) for r in raw):
      print(f"{d.time} {d.destination} (platform {d.platform})")
tests: |
  import dataclasses
  check(output_lines == ["08:15 Patras (platform 3)", "09:00 Thessaloniki (platform 4)", "09:40 Volos (platform 1)", "11:30 Kalamata (platform 3)"], "Print the four departures in time order.")
  check(dataclasses.is_dataclass(Departure), "Departure should be a data class.")
  check(Departure("08:00", "Z", 1) < Departure("09:00", "A", 1), "Departures should sort by time first: use order=True.")
hints:
  - "`@dataclass(order=True)` generates the comparison methods, comparing fields in order: time first."
  - "Create objects with `Departure(*r)`, which unpacks each tuple into the three fields."
````

```quiz
- q: "What does `@dataclass` generate for you?"
  options:
    - "Only `__init__`"
    - "`__init__`, `__repr__` and `__eq__` (and more with options)"
    - "A database table"
  answer: 1
  explain: "From the field list it writes the boilerplate methods."
- q: "How do you give a data class field an empty list as its default?"
  options:
    - "`items: list = []`"
    - "`items: list = field(default_factory=list)`"
    - "`items: list = list`"
  answer: 1
  explain: "default_factory creates a new list for each object."
- q: "What does `frozen=True` do?"
  options:
    - "Makes the object faster"
    - "Makes fields read-only after creation"
    - "Saves the object to a file"
  answer: 1
  explain: "Assigning to a field of a frozen instance raises FrozenInstanceError."
```

## Key ideas

- `@dataclass` turns a list of typed fields into a full class with `__init__`, `__repr__` and `__eq__`.
- Use `field(default_factory=list)` for mutable defaults.
- `order=True` for sorting, `frozen=True` for immutability, `__post_init__` for validation.
- `asdict` converts to a dictionary, ready for JSON.
