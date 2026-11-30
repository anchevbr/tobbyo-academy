---
title: "Checkpoint: bank account system"
status: published
description: "Module 10 checkpoint: design accounts, a savings account with limits and interest, and a bank that moves money safely, using classes, data classes, inheritance, composition and custom exceptions."
objectives:
  - "Design a small system of classes that work together"
  - "Use inheritance for a special kind of account, and composition for the bank"
  - "Keep money safe: check every change, and make transfers all-or-nothing"
---
Banking software is the classic example for object-oriented design, for good reasons. The rules are strict, the data must **never** become inconsistent (money cannot appear from nowhere or disappear), and mistakes cost real money. In this checkpoint you will build a small bank, Tobbyo Bank, using everything from Module 10.

## The design

Start, as in the last lesson, with the things and their jobs:

| Class | Its job | Kind |
|---|---|---|
| `Entry` | one line in an account's history: date, description, amount | a **frozen data class**: history never changes |
| `Account` | an account with a history of entries | a normal class, protecting its rules |
| `SavingsAccount` | an account **with** interest and a limit of 3 withdrawals a month | **inherits** from `Account`: it **is an** account |
| `Bank` | holds the accounts and moves money between them | **composition**: a bank **has** accounts |
| `InsufficientFunds`, `LimitReached` | the two ways a withdrawal can be refused | custom exceptions |

### The balance is calculated, never stored

Here is the most important design decision. An account does **not** keep its balance in an attribute that is changed by every deposit and withdrawal. Instead, it keeps the **list of entries**, the history, and the balance is a **property** that adds them up:

```text
entries:  +1800 (Salary)   -650 (Rent)   -500 (Transfer)
balance:  1800 - 650 - 500 = 650
```

Why? If both a history and a separate balance were stored, a bug could one day change one without the other, and then they would disagree: which one is right? With the balance calculated from the history, there is only **one source of truth**, and the two can never disagree. You used the same idea for the step counter's `remaining` property.

### All or nothing

A transfer is two steps: take money out of one account, and put it into another. What if the first step fails, because there is not enough money? Then the second step must **not** happen, or money would appear from nowhere. So the bank does the step that can fail (the withdrawal) **first**. If it raises an error, the function stops there, and nothing has changed. This makes the transfer **all-or-nothing**: either both steps happen, or neither does.

### Interest

A savings account earns **interest**: the bank pays a small share of the balance, as a thank-you for keeping the money there. The rate is given **per year**, like 3%, but it is paid every month, so each month the account gets one twelfth: **balance × rate ÷ 12**. For €500 at 3% a year: 500 × 0.03 ÷ 12 = €1.25 for the month.

## Warm-up: a history and a balance

```exercise
title: Entries and a balance
prompt: |
  Build the heart of the design first:

  - a frozen data class `Entry` with the fields `date` (str), `description` (str) and `amount` (float);
  - a class `Account` with `number` and `owner`, and an empty list `entries`;
  - `deposit(amount, date, description="Deposit")`, which appends an `Entry` with a positive amount (and raises `ValueError` if the amount is not positive);
  - a property `balance`: the sum of all the entry amounts, rounded to 2 decimals.
starter: |
  from dataclasses import dataclass
solution: |
  from dataclasses import dataclass


  @dataclass(frozen=True)
  class Entry:
      date: str
      description: str
      amount: float


  class Account:
      def __init__(self, number, owner):
          self.number = number
          self.owner = owner
          self.entries = []

      @property
      def balance(self):
          return round(sum(e.amount for e in self.entries), 2)

      def deposit(self, amount, date, description="Deposit"):
          if amount <= 0:
              raise ValueError(f"amount must be positive, not {amount}")
          self.entries.append(Entry(date, description, amount))
tests: |
  import dataclasses
  a = Account("TB01", "Ana")
  check(a.balance == 0 and a.entries == [], "A new account has no entries and a balance of 0.")
  a.deposit(100, "2026-01-01")
  a.deposit(0.1, "2026-01-02", "Gift")
  check(a.entries[0] == Entry("2026-01-01", "Deposit", 100), "deposit should add an Entry with the default description Deposit.")
  check(a.balance == 100.1, "The balance is the sum of the entries, rounded to 2 decimals.")
  try:
      a.deposit(-5, "2026-01-03"); raised = False
  except ValueError:
      raised = True
  check(raised and len(a.entries) == 2, "A deposit that is not positive should raise ValueError and add nothing.")
  check(isinstance(type(a).__dict__.get("balance"), property), "balance should be a property.")
  try:
      a.entries[0].amount = 5; frozen = False
  except dataclasses.FrozenInstanceError:
      frozen = True
  check(frozen, "Entry should be a frozen data class.")
hints:
  - "@dataclass(frozen=True) above class Entry:, with the three fields."
  - "@property above def balance(self): return round(sum(e.amount for e in self.entries), 2)"
  - "deposit checks the amount first, then appends Entry(date, description, amount)."
```

## The bank

````exercise
title: Tobbyo Bank
checkpoint: true
xp: 60
prompt: |
  Complete the classes in the starter so that they behave as follows.

  **`Account(number, owner)`** starts with no entries.

  - `balance` is a property: the sum of all entry amounts, rounded to 2 decimals.
  - `deposit(amount, date, description="Deposit")` adds an entry with a positive amount.
  - `withdraw(amount, date, description="Withdrawal")` adds an entry with a **negative** amount. If `amount` is larger than the balance, it raises `InsufficientFunds` with the message `TB01: cannot withdraw 1000.00, balance is 650.00` (with the real numbers) and changes nothing.
  - Both raise `ValueError` if `amount` is not positive.
  - `statement()` returns a list of lines, one per entry: the date, two spaces, the description left-aligned in 20, the amount with its sign right-aligned in 10 with 2 decimals, and the running balance right-aligned in 10 with 2 decimals. Format: `f"{date}  {description:<20}{amount:+10.2f}{running:10.2f}"`.

  **`SavingsAccount(number, owner, rate)`** is an `Account` with a yearly interest `rate` (such as `0.03`).

  - `add_interest(date)` deposits one month of interest, `balance * rate / 12` rounded to cents, described as `Interest`.
  - Only 3 withdrawals are allowed per calendar month (the month is `date[:7]`). A fourth raises `LimitReached` and changes nothing.

  **`Bank(name)`** holds accounts by number.

  - `add(account)` stores it, raising `ValueError` if the number is already used.
  - `transfer(from_number, to_number, amount, date)` withdraws from one account (description `Transfer to TB02`) and deposits into the other (description `Transfer from TB01`). It raises `ValueError` if either account does not exist. If the withdrawal fails, nothing at all changes.

  The scenario at the bottom should print the declined laptop purchase and both statements.
starter: |
  from dataclasses import dataclass


  class InsufficientFunds(Exception):
      """Raised when a withdrawal is larger than the balance."""


  class LimitReached(Exception):
      """Raised when a savings account has used its withdrawals for the month."""


  @dataclass(frozen=True)
  class Entry:
      date: str
      description: str
      amount: float


  class Account:
      def __init__(self, number, owner):
          self.number = number
          self.owner = owner
          self.entries = []


  class SavingsAccount(Account):
      pass


  class Bank:
      pass


  if __name__ == "__main__":
      bank = Bank("Tobbyo Bank")
      ana = Account("TB01", "Ana")
      savings = SavingsAccount("TB02", "Ana", 0.03)
      bank.add(ana)
      bank.add(savings)
      ana.deposit(1800, "2026-11-01", "Salary")
      ana.withdraw(650, "2026-11-02", "Rent")
      bank.transfer("TB01", "TB02", 500, "2026-11-03")
      try:
          ana.withdraw(1000, "2026-11-04", "Laptop")
      except InsufficientFunds as err:
          print("Declined:", err)
      savings.add_interest("2026-11-30")
      for line in ana.statement() + savings.statement():
          print(line)
solution: |
  from dataclasses import dataclass


  class InsufficientFunds(Exception):
      """Raised when a withdrawal is larger than the balance."""


  class LimitReached(Exception):
      """Raised when a savings account has used its withdrawals for the month."""


  @dataclass(frozen=True)
  class Entry:
      date: str
      description: str
      amount: float


  class Account:
      def __init__(self, number, owner):
          self.number = number
          self.owner = owner
          self.entries = []

      @property
      def balance(self):
          return round(sum(e.amount for e in self.entries), 2)

      def _check_amount(self, amount):
          if amount <= 0:
              raise ValueError(f"amount must be positive, not {amount}")

      def deposit(self, amount, date, description="Deposit"):
          self._check_amount(amount)
          self.entries.append(Entry(date, description, amount))

      def withdraw(self, amount, date, description="Withdrawal"):
          self._check_amount(amount)
          if amount > self.balance:
              raise InsufficientFunds(f"{self.number}: cannot withdraw {amount:.2f}, balance is {self.balance:.2f}")
          self.entries.append(Entry(date, description, -amount))

      def statement(self):
          lines, running = [], 0
          for e in self.entries:
              running = round(running + e.amount, 2)
              lines.append(f"{e.date}  {e.description:<20}{e.amount:+10.2f}{running:10.2f}")
          return lines


  class SavingsAccount(Account):
      MAX_WITHDRAWALS = 3

      def __init__(self, number, owner, rate):
          super().__init__(number, owner)
          self.rate = rate

      def add_interest(self, date):
          interest = round(self.balance * self.rate / 12, 2)
          if interest > 0:
              self.deposit(interest, date, "Interest")

      def withdraw(self, amount, date, description="Withdrawal"):
          month = date[:7]
          used = sum(1 for e in self.entries if e.amount < 0 and e.date[:7] == month)
          if used >= self.MAX_WITHDRAWALS:
              raise LimitReached(f"{self.number}: only {self.MAX_WITHDRAWALS} withdrawals a month")
          super().withdraw(amount, date, description)


  class Bank:
      def __init__(self, name):
          self.name = name
          self.accounts = {}

      def add(self, account):
          if account.number in self.accounts:
              raise ValueError(f"account {account.number} already exists")
          self.accounts[account.number] = account

      def transfer(self, from_number, to_number, amount, date):
          for n in (from_number, to_number):
              if n not in self.accounts:
                  raise ValueError(f"no such account: {n}")
          source, target = self.accounts[from_number], self.accounts[to_number]
          source.withdraw(amount, date, f"Transfer to {to_number}")
          target.deposit(amount, date, f"Transfer from {from_number}")


  if __name__ == "__main__":
      bank = Bank("Tobbyo Bank")
      ana = Account("TB01", "Ana")
      savings = SavingsAccount("TB02", "Ana", 0.03)
      bank.add(ana)
      bank.add(savings)
      ana.deposit(1800, "2026-11-01", "Salary")
      ana.withdraw(650, "2026-11-02", "Rent")
      bank.transfer("TB01", "TB02", 500, "2026-11-03")
      try:
          ana.withdraw(1000, "2026-11-04", "Laptop")
      except InsufficientFunds as err:
          print("Declined:", err)
      savings.add_interest("2026-11-30")
      for line in ana.statement() + savings.statement():
          print(line)
tests: |
  def fmt(d, desc, amount, running):
      return f"{d}  {desc:<20}{amount:+10.2f}{running:10.2f}"
  want = ["Declined: TB01: cannot withdraw 1000.00, balance is 650.00",
          fmt("2026-11-01", "Salary", 1800, 1800), fmt("2026-11-02", "Rent", -650, 1150), fmt("2026-11-03", "Transfer to TB02", -500, 650),
          fmt("2026-11-03", "Transfer from TB01", 500, 500), fmt("2026-11-30", "Interest", 1.25, 501.25)]
  check(output_lines == [w.rstrip() for w in want], "The scenario should print the declined purchase and both statements:\n" + "\n".join(want))

  def raises(kind, f, *args):
      try:
          f(*args)
      except kind:
          return True
      except Exception as err:
          return False
      return False

  a = Account("A1", "Zara")
  check(a.balance == 0 and a.statement() == [], "A new account has balance 0 and an empty statement.")
  a.deposit(100, "2026-01-01")
  check(a.entries[0] == Entry("2026-01-01", "Deposit", 100), "deposit should add an Entry with the default description 'Deposit'.")
  check(raises(ValueError, a.deposit, 0, "2026-01-02") and raises(ValueError, a.withdraw, -5, "2026-01-02"), "Non-positive amounts should raise ValueError.")
  check(raises(InsufficientFunds, a.withdraw, 100.01, "2026-01-02") and a.balance == 100, "Withdrawing more than the balance raises InsufficientFunds and changes nothing.")
  a.withdraw(100, "2026-01-02")
  check(a.balance == 0 and a.entries[-1].amount == -100, "Withdrawing the exact balance is allowed; the entry amount is negative.")
  check(not hasattr(type(a), "balance") or isinstance(type(a).__dict__.get("balance"), property), "balance should be a property computed from the entries.")

  s = SavingsAccount("S1", "Zara", 0.024)
  check(isinstance(s, Account), "SavingsAccount should inherit from Account.")
  s.deposit(1000, "2026-02-01")
  for day in ("03", "10", "20"):
      s.withdraw(10, f"2026-02-{day}")
  check(raises(LimitReached, s.withdraw, 10, "2026-02-25") and s.balance == 970, "A fourth withdrawal in the same month raises LimitReached and changes nothing.")
  s.withdraw(10, "2026-03-01")
  check(s.balance == 960, "A new month allows withdrawals again.")
  s.add_interest("2026-03-31")
  check(s.entries[-1] == Entry("2026-03-31", "Interest", 1.92), "Interest on 960 at 2.4% a year for one month is 1.92.")

  b = Bank("Test")
  x, y = Account("X", "Ana"), SavingsAccount("Y", "Ana", 0.01)
  b.add(x); b.add(y)
  check(raises(ValueError, b.add, Account("X", "Other")), "Adding a second account with the same number raises ValueError.")
  x.deposit(50, "2026-04-01")
  check(raises(InsufficientFunds, b.transfer, "X", "Y", 80, "2026-04-02") and x.balance == 50 and y.balance == 0, "A failed transfer changes nothing.")
  check(raises(ValueError, b.transfer, "X", "NOPE", 10, "2026-04-02") and x.balance == 50, "A transfer to a missing account raises ValueError and changes nothing.")
  b.transfer("X", "Y", 20, "2026-04-03")
  check(x.balance == 30 and y.balance == 20 and y.entries[-1].description == "Transfer from X", "A transfer moves the money and records both sides.")
hints:
  - "balance: round(sum(e.amount for e in self.entries), 2) under @property."
  - "withdraw: check the amount, compare it with the balance, then append Entry(date, description, -amount)."
  - "statement: keep a running total while looping over the entries."
  - "SavingsAccount.withdraw: count this month's negative entries, raise LimitReached if there are already 3, otherwise call super().withdraw(...)."
  - "Bank.transfer: check both accounts exist first; then withdraw (which may raise) before depositing, so a failure changes nothing."
````

```quiz
- q: "Why is the balance calculated from the entries, instead of stored in its own attribute?"
  options:
    - "It is faster"
    - "So the balance can never disagree with the history: there is one source of truth"
    - "Properties are required for money"
  answer: 1
  explain: "With only the history stored, there is no second number that could get out of step."
- q: "Why must `transfer` withdraw before it deposits?"
  options:
    - "Alphabetical order"
    - "If the withdrawal fails, nothing has been deposited, so no money appears from nowhere"
    - "Deposits are slower"
  answer: 1
  explain: "Doing the step that can fail first keeps the transfer all-or-nothing."
- q: "A savings account has €1,200 at 2% a year. How much interest does one month add?"
  options:
    - "€24.00"
    - "€2.00"
    - "€0.20"
  answer: 1
  explain: "1200 × 0.02 ÷ 12 = 2.00."
- q: "Why does SavingsAccount inherit from Account, while Bank does not?"
  options:
    - "A savings account is a kind of account; a bank is not an account, it has accounts"
    - "Banks cannot inherit"
    - "It makes no difference"
  answer: 0
  explain: "Inheritance for is a, composition for has a."
```

## Module complete

You can now design programs as teams of objects: classes that protect their rules, properties that are always up to date, special methods that make your types feel like Python's own, inheritance where something really is a special kind, composition everywhere else, and data classes for plain records.

Next, in Module 11, you will learn the habits that make Python code feel like Python: generators, decorators (at last you will see how `@property` and `@cache` work), type hints and a readable style.
