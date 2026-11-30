---
title: Methods and state
status: published
description: Keep an object's data valid by changing it only through methods, use properties for computed and checked attributes, and tell instance attributes from class attributes.
objectives:
  - "Protect an object's state by validating changes in methods"
  - "Use @property for computed attributes and checked setters"
  - "Tell class attributes from instance attributes"
---
An object's attributes at any moment are its **state**. The point of a class is that the object takes care of its own state: it should never be possible to put it into an impossible condition, such as a train with more bookings than seats.

## Change state through methods

```python run
class Thermostat:
    MIN, MAX = 5, 30          # class attributes: shared by every thermostat

    def __init__(self, target=20):
        self.target = target

    def raise_by(self, degrees):
        self.target = min(self.target + degrees, self.MAX)

    def lower_by(self, degrees):
        self.target = max(self.target - degrees, self.MIN)

t = Thermostat()
t.raise_by(15)
print(t.target)          # 30, not 35
t.lower_by(40)
print(t.target)          # 5, not -10
```

The methods enforce the rules. Code that uses the thermostat calls `raise_by` and cannot forget the limits, because the limits live in one place.

## A leading underscore means "internal"

Python does not stop anyone from writing `t.target = 99` directly. Instead, there is a convention: a name starting with an underscore, such as `self._balance`, means "internal: use the methods, not this". Python programmers respect it.

## Properties

A **property** looks like an attribute from the outside, but runs a method when it is read. It is ideal for values computed from other attributes:

```python run
class Basket:
    def __init__(self):
        self._items = []

    def add(self, name, price):
        self._items.append((name, price))

    @property
    def total(self):
        return round(sum(price for _, price in self._items), 2)

    @property
    def count(self):
        return len(self._items)

b = Basket()
b.add("espresso", 2.20)
b.add("croissant", 1.80)
print(b.count, b.total)        # no brackets: they read like attributes
```

A property can also have a **setter**, which runs when someone assigns to it. That is how you validate assignments:

```python run error
class Thermostat:
    def __init__(self, target=20):
        self.target = target          # goes through the setter below

    @property
    def target(self):
        return self._target

    @target.setter
    def target(self, value):
        if not 5 <= value <= 30:
            raise ValueError(f"target must be between 5 and 30, not {value}")
        self._target = value

t = Thermostat(22)
t.target = 25
print(t.target)
t.target = 99
```

## Class attributes and instance attributes

Attributes assigned with `self.` belong to one object. Attributes assigned in the class body belong to the class and are shared by all its objects. Shared constants are a good use; shared changing data needs care:

```python run
class Ticket:
    issued = 0                        # shared by all tickets

    def __init__(self, passenger):
        Ticket.issued += 1
        self.number = Ticket.issued   # each ticket's own number
        self.passenger = passenger

a = Ticket("Ada")
b = Ticket("Alan")
print(a.number, b.number, Ticket.issued)
```

Note `Ticket.issued += 1`, not `self.issued += 1`: assigning through `self` would create a separate attribute on that one object instead of updating the shared counter.

````exercise
title: A safe counter
prompt: |
  Write a class `StepCounter` for a fitness band:

  - it starts at 0 steps, with a daily `goal` (default 10000) given to the initialiser;
  - `walk(steps)` adds steps, and raises `ValueError` for a negative number;
  - a property `remaining` gives the steps still needed to reach the goal (never below 0);
  - a property `reached` is `True` once the goal is met.
starter: |
  class StepCounter:
      pass
solution: |
  class StepCounter:
      def __init__(self, goal=10000):
          self.goal = goal
          self.steps = 0

      def walk(self, steps):
          if steps < 0:
              raise ValueError(f"steps cannot be negative: {steps}")
          self.steps += steps

      @property
      def remaining(self):
          return max(self.goal - self.steps, 0)

      @property
      def reached(self):
          return self.steps >= self.goal
tests: |
  c = StepCounter()
  check(c.goal == 10000 and c.remaining == 10000 and c.reached is False, "A new counter has a 10000 goal, 10000 remaining and reached False.")
  c.walk(4000); c.walk(5500)
  check(c.remaining == 500 and not c.reached, "After 9500 steps, 500 remain.")
  c.walk(1200)
  check(c.remaining == 0 and c.reached is True, "Past the goal, remaining is 0 (not negative) and reached is True.")
  d = StepCounter(goal=3000)
  check(d.remaining == 3000, "The goal can be set in the initialiser.")
  try:
      d.walk(-5)
      ok = False
  except ValueError:
      ok = True
  check(ok and d.remaining == 3000, "walk(-5) should raise ValueError and change nothing.")
  check(isinstance(type(c).__dict__.get("remaining"), property) and isinstance(type(c).__dict__.get("reached"), property), "remaining and reached should be properties (use @property).")
hints:
  - "Store `goal` and `steps` in `__init__`."
  - "`@property` above `def remaining(self):` makes it readable as `c.remaining`."
  - "`max(self.goal - self.steps, 0)` never goes below 0."
````

````exercise
title: Unique order numbers
prompt: |
  Write a class `Order` that gives every new order a number, starting at 1001 and increasing by one, using a **class attribute** to remember the last number used. Each order also stores its `customer` and starts with an empty list of `items`; `add(item)` appends to that list.

  Make sure two orders never share the same list of items.
starter: |
  class Order:
      pass
solution: |
  class Order:
      last_number = 1000

      def __init__(self, customer):
          Order.last_number += 1
          self.number = Order.last_number
          self.customer = customer
          self.items = []

      def add(self, item):
          self.items.append(item)
tests: |
  start = Order.last_number
  a = Order("Ada"); b = Order("Alan")
  check(b.number == a.number + 1, "Each new order should get the next number.")
  check(a.number == start + 1, "Numbers should come from the class attribute last_number.")
  a.add("espresso")
  check(a.items == ["espresso"] and b.items == [], "Each order needs its own items list.")
  check(a.customer == "Ada", "Store the customer.")
  Order.last_number = 1000
  check(Order("Zoe").number == 1001, "Starting from last_number = 1000, the first order is 1001.")
hints:
  - "A class attribute: `last_number = 1000` in the class body."
  - "In `__init__`: `Order.last_number += 1` then `self.number = Order.last_number`."
  - "Create the list inside `__init__` (`self.items = []`), not in the class body, or every order would share it."
````

```quiz
- q: "What does `@property` let you do?"
  options:
    - "Make an attribute impossible to read"
    - "Read a computed value with attribute syntax, without brackets"
    - "Create a class attribute"
  answer: 1
  explain: "A property runs a method when the attribute is read (and, with a setter, when it is assigned)."
- q: "What does a leading underscore, as in `self._balance`, mean?"
  options:
    - "Python forbids access to it"
    - "By convention: internal, use the class's methods instead"
    - "It is a class attribute"
  answer: 1
  explain: "It is a convention, not enforced; Python developers respect it."
- q: "Why is `items = []` in the class body (instead of in `__init__`) a bug?"
  options:
    - "Lists cannot be class attributes"
    - "One list would be shared by every object"
    - "It is not a bug"
  answer: 1
  explain: "Class attributes are shared; mutable data that belongs to each object must be created in __init__."
```

## Key ideas

- An object guards its state: change it through methods that enforce the rules.
- `_name` marks internal attributes by convention.
- `@property` makes computed attributes; a setter validates assignments.
- Class attributes are shared by all instances; create per-object data in `__init__`.
