---
title: Methods and state
status: published
description: "Keep objects valid: change them only through methods that check the rules, read calculated values as properties, mark internal attributes, chain calls, and share class attributes."
objectives:
  - "Explain an object's state, and why methods should protect it"
  - "Write methods that check their input and refuse bad changes"
  - "Read computed values with @property, without brackets"
  - "Use a leading underscore for internal attributes"
  - "Tell class attributes from instance attributes, and return self to chain calls"
---
A car has a **state**: how much fuel is in the tank, how fast it is going, whether the lights are on. The driver does not change the state directly, by pouring numbers into the speedometer. They use the **controls**: the pedals, the steering wheel, the light switch. And the controls follow the rules: the accelerator cannot make the car go faster than its engine allows, and the fuel gauge cannot show less than empty.

An object's **state** is the values of its attributes at any moment. Its **methods** are its controls. In this lesson, you will learn to design methods that keep an object's state **valid**, always following its rules, so that bugs cannot creep in from outside.

## State changes through methods

Here is a simple bank account. Its state is its balance:

```python run
class Account:
    """A bank account with a balance in euros."""

    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        """Add money to the account."""
        if amount <= 0:
            raise ValueError(f"deposit must be positive, not {amount}")
        self.balance += amount

    def withdraw(self, amount):
        """Take money out, if there is enough."""
        if amount <= 0:
            raise ValueError(f"withdrawal must be positive, not {amount}")
        if amount > self.balance:
            raise ValueError(f"cannot withdraw {amount}, balance is {self.balance}")
        self.balance -= amount

acc = Account("Mia")
acc.deposit(100)
acc.withdraw(30)
print(acc.balance)

try:
    acc.withdraw(500)
except ValueError as e:
    print(e)
print(acc.balance)
```

The rules of a bank account are: deposits and withdrawals must be positive, and you cannot take out more than you have. Each method checks its rules **before** changing anything, and refuses with a `ValueError` (from Module 7) if the change would break them. After the failed withdrawal, the balance is still 70: the object stayed valid.

A rule that must always be true for an object, like "the balance is never negative", is called an **invariant**. Good methods protect the invariants.

## Do not reach inside

The methods protect the rules, but nothing stops someone from writing `acc.balance = -1000000` directly, going around them. Python does not forbid it. Instead, programmers use a **convention**: an attribute whose name starts with an **underscore** is **internal**. It means: "this is part of how the object works inside; please do not touch it from outside; use the methods".

```python run
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount

acc = Account("Leo")
acc.deposit(50)
print(acc._balance)
```

Python still lets you read `acc._balance`, but the underscore is a clear sign to every programmer: this is not for you. It is like a door marked "Staff only": not locked, but you know not to go in.

## Properties: computed values without brackets

How should other code **read** the balance, if `_balance` is internal? A method like `get_balance()` works. But Python has a neater way: a **property**. Put `@property` on the line above a method, and you can read it like an attribute, **without brackets**:

```python run
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0

    @property
    def balance(self):
        """The current balance, read-only."""
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount

acc = Account("Leo")
acc.deposit(50)
print(acc.balance)
```

`acc.balance` looks like an attribute, but it runs the method and gives back its result. And because there is no way to **set** it, `acc.balance = 5` gives an `AttributeError`: the balance can only change through `deposit`.

Properties are perfect for values that are **calculated** from the state, so they can never be out of date:

```python run
class StepCounter:
    """A fitness band that counts steps towards a daily goal."""

    def __init__(self, goal=10000):
        self.goal = goal
        self.steps = 0

    def walk(self, steps):
        if steps < 0:
            raise ValueError("steps cannot be negative")
        self.steps += steps

    @property
    def remaining(self):
        """Steps still needed to reach the goal, never below 0."""
        return max(self.goal - self.steps, 0)

    @property
    def percent(self):
        """How much of the goal is done, as a percentage."""
        return min(100, round(self.steps / self.goal * 100))

band = StepCounter()
band.walk(4000)
band.walk(2500)
print(band.remaining, band.percent)
```

If `remaining` were a normal attribute, every method that changes `steps` would have to remember to update it too. As a property, it is worked out fresh, from `steps`, every time someone reads it. There is only **one** source of truth: the number of steps.

(The `@` line above a `def` is a **decorator**, like `@cache` in Module 9. You will see how they work in Module 11.)

## Returning self: chaining calls

A method that changes an object can **return the object itself**. Then you can call another method straight away, on the same line:

```python run
class Clicker:
    """Counts clicks."""

    def __init__(self):
        self.count = 0

    def click(self):
        self.count += 1
        return self

c = Clicker()
c.click().click().click()
print(c.count)
```

`c.click()` adds 1 and gives back `c`, so `.click()` is called on `c` again, and again. The count is 3. This is called **method chaining**. You have seen it with strings: `text.strip().lower()`, where each method gives back a string for the next one.

## Class attributes: shared by every object

So far, every attribute has belonged to **one** object, set with `self.something` in `__init__`. Those are **instance attributes**. An attribute written directly in the class body, outside any method, is a **class attribute**: it belongs to the class itself, and is **shared** by all its objects:

```python run
class Account:
    rate = 0.02          # a class attribute: shared

    def __init__(self, owner):
        self.owner = owner      # an instance attribute: one per object

a = Account("Mia")
b = Account("Leo")
print(a.rate, b.rate, Account.rate)
```

When Python looks for `a.rate`, it first looks in the object `a`. Not finding it there, it looks in the class, and finds 0.02. So every account sees the same rate.

But be careful when you **assign** through an object:

```python run
class Account:
    rate = 0.02

a = Account()
b = Account()
a.rate = 0.05
print(a.rate, b.rate)
```

`a.rate = 0.05` does **not** change the class attribute. It creates a new **instance** attribute on `a` only, which hides the shared one. `b` still sees the class's 0.02. To change it for everyone, assign to the class: `Account.rate = 0.05`.

### A shared counter

Class attributes are useful for things that belong to the whole class, like a counter that gives every order a unique number:

```python run
class Order:
    last_number = 1000

    def __init__(self, customer):
        Order.last_number += 1
        self.number = Order.last_number
        self.customer = customer

a = Order("Mia")
b = Order("Leo")
print(a.number, b.number)
```

Notice `Order.last_number += 1`, through the **class**, so the change is shared. Then each order stores its own number as an instance attribute.

### The list trap, again

Never put a list (or another changeable value) as a class attribute when each object needs its own:

```python run
class Order:
    items = []          # a trap: one list, shared by every order!

    def add(self, item):
        self.items.append(item)

a = Order()
b = Order()
a.add("tea")
print(b.items)
```

Order `b` has tea, but only `a` ordered it! There is only **one** list, in the class, and both orders append to it. It is the same trap as the list default in Module 6. The fix: create the list in `__init__`, with `self.items = []`, so that each order gets its own.

## Common mistakes

**Changing attributes from outside instead of using methods.** The methods are there to keep the rules. Mark internal attributes with `_`, and use the methods.

**Brackets after a property.** `band.remaining()` gives a `TypeError`: a property is read without brackets.

**Assigning to a class attribute through an object.** `a.rate = 0.05` only changes `a`. Use `Account.rate` to change it for everyone.

**A list as a class attribute.** It is shared by every object. Create lists in `__init__`.

**Forgetting `return self` when chaining.** Without it, the method returns `None`, and the next `.click()` gives an `AttributeError`.

## Your turn

```exercise
title: A safe account
prompt: |
  Write a class `Account` with:

  - `__init__(self, owner)`, which stores the owner and starts an internal `_balance` at 0;
  - a property `balance` that gives the balance;
  - `deposit(amount)`, which raises `ValueError` if the amount is not positive;
  - `withdraw(amount)`, which raises `ValueError` if the amount is not positive, or if it is more than the balance.

  A failed deposit or withdrawal must not change the balance.
starter: |
  class Account:
      pass
solution: |
  class Account:
      """A bank account that never goes below zero."""

      def __init__(self, owner):
          self.owner = owner
          self._balance = 0

      @property
      def balance(self):
          """The current balance."""
          return self._balance

      def deposit(self, amount):
          """Add a positive amount."""
          if amount <= 0:
              raise ValueError(f"deposit must be positive, not {amount}")
          self._balance += amount

      def withdraw(self, amount):
          """Take out a positive amount, if there is enough."""
          if amount <= 0:
              raise ValueError(f"withdrawal must be positive, not {amount}")
          if amount > self._balance:
              raise ValueError(f"cannot withdraw {amount}, balance is {self._balance}")
          self._balance -= amount
tests: |
  a = Account("Mia")
  check(a.owner == "Mia" and a.balance == 0, "A new account belongs to its owner and starts at 0.")
  a.deposit(100)
  a.withdraw(30)
  check(a.balance == 70, "After depositing 100 and withdrawing 30, the balance is 70.")
  def refuses(f, x):
      try:
          f(x)
      except ValueError:
          return True
      return False
  check(refuses(a.deposit, 0) and refuses(a.deposit, -5), "Deposits of 0 or less should raise ValueError.")
  check(refuses(a.withdraw, 71) and a.balance == 70, "Withdrawing more than the balance should raise ValueError and change nothing.")
  check(refuses(a.withdraw, -1) and a.balance == 70, "Negative withdrawals should raise ValueError.")
  a.withdraw(70)
  check(a.balance == 0, "Withdrawing exactly the balance is allowed.")
  check(isinstance(type(a).__dict__.get("balance"), property), "balance should be a property (use @property).")
hints:
  - "In __init__: self.owner = owner and self._balance = 0."
  - "@property above def balance(self): return self._balance"
  - "Check the rules first, and raise ValueError, before changing self._balance."
```

```exercise
title: A step counter
prompt: |
  Write a class `StepCounter` for a fitness band:

  - it starts at 0 steps, with a daily `goal` (default 10000) given to `__init__`;
  - `walk(steps)` adds steps, and raises `ValueError` for a negative number;
  - a property `remaining` gives the steps still needed to reach the goal (never below 0);
  - a property `reached` is `True` once the goal is met.
starter: |
  class StepCounter:
      pass
solution: |
  class StepCounter:
      """A fitness band that counts steps towards a daily goal."""

      def __init__(self, goal=10000):
          self.goal = goal
          self.steps = 0

      def walk(self, steps):
          """Add steps; refuse negative numbers."""
          if steps < 0:
              raise ValueError(f"steps cannot be negative: {steps}")
          self.steps += steps

      @property
      def remaining(self):
          """Steps still needed, never below 0."""
          return max(self.goal - self.steps, 0)

      @property
      def reached(self):
          """True once the goal is met."""
          return self.steps >= self.goal
tests: |
  c = StepCounter()
  check(c.goal == 10000 and c.remaining == 10000 and c.reached is False, "A new counter has a 10000 goal, 10000 remaining and reached False.")
  c.walk(4000); c.walk(5500)
  check(c.remaining == 500 and not c.reached, "After 9500 steps, 500 remain.")
  c.walk(1200)
  check(c.remaining == 0 and c.reached is True, "Past the goal, remaining is 0 (not negative) and reached is True.")
  d = StepCounter(goal=3000)
  check(d.remaining == 3000, "The goal can be set in __init__.")
  try:
      d.walk(-5)
      ok = False
  except ValueError:
      ok = True
  check(ok and d.remaining == 3000, "walk(-5) should raise ValueError and change nothing.")
  check(isinstance(type(c).__dict__.get("remaining"), property) and isinstance(type(c).__dict__.get("reached"), property), "remaining and reached should be properties (use @property).")
hints:
  - "Store goal and steps in __init__."
  - "@property above def remaining(self): makes it readable as c.remaining."
  - "max(self.goal - self.steps, 0) never goes below 0."
```

```exercise
title: Unique order numbers
prompt: |
  Write a class `Order` that gives every new order a number, starting at 1001 and going up by one, using a **class attribute** `last_number` to remember the last number used. Each order also stores its `customer`, and starts with an empty list of `items`; `add(item)` appends to that list and **returns the order**, so calls can be chained: `order.add("tea").add("cake")`.

  Make sure two orders never share the same list of items.
starter: |
  class Order:
      pass
solution: |
  class Order:
      """A customer's order, with a unique number."""

      last_number = 1000

      def __init__(self, customer):
          Order.last_number += 1
          self.number = Order.last_number
          self.customer = customer
          self.items = []

      def add(self, item):
          """Add an item, and return the order for chaining."""
          self.items.append(item)
          return self
tests: |
  start = Order.last_number
  a = Order("Mia"); b = Order("Leo")
  check(b.number == a.number + 1, "Each new order should get the next number.")
  check(a.number == start + 1, "Numbers should come from the class attribute last_number.")
  a.add("espresso")
  check(a.items == ["espresso"] and b.items == [], "Each order needs its own items list.")
  check(a.customer == "Mia", "Store the customer.")
  c = Order("Zara")
  check(c.add("tea").add("cake") is c and c.items == ["tea", "cake"], "add should return the order, so calls can be chained.")
  Order.last_number = 1000
  check(Order("Ken").number == 1001, "Starting from last_number = 1000, the first order is 1001.")
hints:
  - "A class attribute: last_number = 1000 in the class body."
  - "In __init__: Order.last_number += 1, then self.number = Order.last_number."
  - "Create the list inside __init__ (self.items = []), not in the class body, or every order would share it. In add, return self."
```

```quiz
- q: "What does this print? `class Clicker` has `__init__` setting `self.count = 0`, and `click` adding 1 and returning `self`. Then `c = Clicker()`, `c.click().click()`, `print(c.count)`"
  options:
    - "`0`"
    - "`1`"
    - "`2`"
    - "An error"
  answer: 2
  explain: "Each click adds 1 and returns c, so the second click is also on c."
- q: "What does this print? `class Account: rate = 0.02`, then `a, b = Account(), Account()`, `a.rate = 0.05`, `print(a.rate, b.rate)`"
  options:
    - "`0.05 0.05`"
    - "`0.05 0.02`"
    - "`0.02 0.02`"
    - "An error"
  answer: 1
  explain: "a.rate = 0.05 creates an instance attribute on a only. b still reads the class attribute."
- q: "What does `@property` let you do?"
  options:
    - "Make an attribute impossible to read"
    - "Read a calculated value like an attribute, without brackets"
    - "Create a class attribute"
  answer: 1
  explain: "Reading band.remaining runs the method and gives back its result."
- q: "What does a leading underscore, as in `self._balance`, mean?"
  options:
    - "Python forbids access to it"
    - "By convention: internal, use the class's methods instead"
    - "It is a class attribute"
  answer: 1
  explain: "It is a sign to programmers, not a lock. Everyone respects it."
- q: "Why is `items = []` in the class body (instead of in `__init__`) a bug?"
  options:
    - "Class bodies cannot hold lists"
    - "There is only one list, shared by every object"
    - "It makes the list read-only"
  answer: 1
  explain: "A class attribute is shared; each object needs its own list, created in __init__."
```

## Key ideas

- An object's **state** is the values of its attributes. Methods are its controls.
- Methods should check the rules (the **invariants**) before changing anything, and refuse bad changes with an error.
- A leading underscore, like `_balance`, marks an attribute as internal: use the methods instead.
- **`@property`** lets you read a calculated value without brackets; it is always up to date.
- Returning `self` from a method lets calls be **chained**.
- **Class attributes** are shared by all objects; **instance attributes** (`self.x`) belong to one. Create lists in `__init__`.

## New words

- **State**: the values of an object's attributes at a given moment.
- **Invariant**: a rule that must always be true for an object, like "the balance is never negative".
- **Internal attribute**: an attribute meant only for the class's own methods, marked with a leading underscore.
- **Property**: a method that is read like an attribute, made with `@property`.
- **Method chaining**: calling several methods one after another on the same line, when each returns the object.
- **Class attribute / instance attribute**: an attribute shared by every object / belonging to one object.
