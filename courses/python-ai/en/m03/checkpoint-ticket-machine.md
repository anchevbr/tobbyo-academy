---
title: "Checkpoint: ticket machine"
status: published
description: "Module 3 checkpoint: turn a fares office's rules into a rail ticket machine that applies zones, return fares and age discounts, and rejects invalid requests."
objectives:
  - "Turn rules written in plain words into if, elif and else, exactly"
  - "Plan a program with a decision table and a list of edges to test"
  - "Check that a request is valid before doing any other work"
  - "Build a bigger program from small parts that are tested one by one"
---
Tobbyo Rail is a railway that we made up for this course, and you are going to write the program for its ticket machine. You know the kind of machine: you tap your answers on a screen, and it tells you the price of your ticket.

The rules come from the fares office. They are written in plain words, as real **requirements** usually are. A requirement is something a program must do. Your job is to translate every rule into conditions, exactly, without adding anything and without leaving anything out.

This checkpoint uses everything from Module 3: comparisons, `if`, `else`, `elif`, `and`, `or`, nesting, validation and careful testing. It also uses input, conversion and f-strings from Module 2.

## The rules from the fares office

1. Tickets are sold for 1, 2 or 3 zones. For any other number of zones, the machine prints only `Sorry, tickets are sold for 1 to 3 zones.`
2. A single ticket costs €1.50 for 1 zone, €2.20 for 2 zones and €3.00 for 3 zones.
3. A return ticket costs 1.8 times the single fare. The answer counts as yes for `y` or `yes`, in any capitals; anything else means a single ticket.
4. Infants (under 6) travel free. Children (6 to 17) and seniors (65 and over) pay half. Everyone else is an adult and pays the full fare.

Read them twice. Every word matters.

## Where does 1.8 come from?

A return ticket is two journeys: there and back. Let us see why it costs 1.8 times the single fare, three ways.

**In words.** Two single tickets would cost 2 times the fare. But the railway gives a 10% discount on a return ticket, so you pay 90% of that.

**In numbers.** For 2 zones, two singles cost 2 × €2.20 = €4.40. 10% of €4.40 is €0.44. So the return ticket costs €4.40 − €0.44 = **€3.96**. And 2.20 × 1.8 = 3.96 too: 2 × 0.9 = 1.8.

**In Python:**

```python run
fare = 2.20
print(f"{fare * 2 * 0.9:.2f}")
print(f"{fare * 1.8:.2f}")
```

And "half price" is simply the fare divided by 2. A child's return ticket for 2 zones is €3.96 ÷ 2 = **€1.98**.

## A decision table

The age rule (rule 4) has four groups. Before writing code, it helps to put the rule into a **decision table**: one row for each group, with the exact edges written out.

| Age | Type | Pays |
|---|---|---|
| 0 to 5 | Infant | nothing |
| 6 to 17 | Child | half |
| 18 to 64 | Adult | full fare |
| 65 and over | Senior | half |

Now look at each edge closely. "Under 6" means 5 is an infant but 6 is not. "6 to 17" includes both 6 and 17. "65 and over" includes 65. A table like this makes the edges impossible to miss.

## The edges to test

Before writing the code, write down the inputs you will test it with. For this machine:

- **Ages at every edge:** 5 and 6, 17 and 18, 64 and 65.
- **Every zone:** 1, 2 and 3, and the invalid values just outside, 0 and 4.
- **Every kind of answer:** `y`, `yes`, `Y`, `YES`, `n`, `no`, and something unexpected.
- **The wording:** 1 zone must say `1 zone`, not `1 zones`.

The checks for the final exercise test all of these. If you test them yourself first, there will be no surprises.

## The plan

Here is a plan in plain words (pseudocode), in the order the machine works:

1. Ask the three questions: age, zones, return trip.
2. If the zones are not 1, 2 or 3: print the apology. **Nothing else happens.**
3. Otherwise:
    1. find the single fare for the zones;
    2. if it is a return trip, multiply the fare by 1.8;
    3. find the passenger type, and change the fare for infants, children and seniors;
    4. print the two lines of the ticket.

Step 2 is **validation**, as in the lesson on nested decisions: check first, and put all the real work inside the `else`. That way, an invalid request can never print a ticket.

Notice also the order of steps 3.2 and 3.3: first the return rule, then the age rule. Does the order matter? Try it: 2.20 × 1.8 ÷ 2 and 2.20 ÷ 2 × 1.8 are both 1.98. For multiplying and dividing, the order does not change the answer. That is a nice fact from maths that makes the plan simpler.

## Build it in parts

The first three exercises build the parts of the machine, one at a time. The fourth puts them together.

## Your turn

```exercise
title: Passenger type
prompt: |
  Ask for an age with `input("Age: ")` and print the passenger type:

  | Age | Type |
  |---|---|
  | under 6 | `Infant` |
  | 6 to 17 | `Child` |
  | 65 and over | `Senior` |
  | everyone else | `Adult` |
stdin: ["17"]
starter: |
  age = int(input("Age: "))
solution: |
  age = int(input("Age: "))
  if age < 6:
      print("Infant")
  elif age < 18:
      print("Child")
  elif age >= 65:
      print("Senior")
  else:
      print("Adult")
tests: |
  def kind(a):
      return run_again([str(a)]).strip().splitlines()[-1].strip()
  for a, want in [(17, "Child"), (0, "Infant"), (5, "Infant"), (6, "Child"), (18, "Adult"), (64, "Adult"), (65, "Senior"), (90, "Senior")]:
      check(kind(a) == want, "Age {} should be {}, but your program prints {}.".format(a, want, kind(a)))
hints:
  - "Go from the youngest group upwards with <: under 6, then under 18."
  - "Check for seniors (>= 65) before the final else, which is for adults."
```

```exercise
title: Zone fare
prompt: |
  Ask for the number of zones with `input("Zones (1-3): ")`. Print the single fare, for example `Fare: €2.20` for 2 zones, using the prices from rule 2. For any number that is not 1, 2 or 3, print only `Sorry, tickets are sold for 1 to 3 zones.`
stdin: ["2"]
starter: |
  zones = int(input("Zones (1-3): "))
solution: |
  zones = int(input("Zones (1-3): "))
  if zones == 1:
      print("Fare: €1.50")
  elif zones == 2:
      print("Fare: €2.20")
  elif zones == 3:
      print("Fare: €3.00")
  else:
      print("Sorry, tickets are sold for 1 to 3 zones.")
tests: |
  def last(z):
      return run_again([str(z)]).strip().splitlines()[-1].strip()
  sorry = "Sorry, tickets are sold for 1 to 3 zones."
  for z, want in [(2, "Fare: €2.20"), (1, "Fare: €1.50"), (3, "Fare: €3.00"), (0, sorry), (4, sorry), (-1, sorry), (10, sorry)]:
      check(last(z) == want, "For {} zones the program should print: {}\nIt printed: {}".format(z, want, last(z)))
hints:
  - "One branch for each valid number of zones: if zones == 1:, elif zones == 2:, elif zones == 3:."
  - "Every other number goes to the else, with the apology."
```

```exercise
title: Single or return
prompt: |
  The single fare is already in the starter. Ask `Return trip? (y/n): `. If the answer is `y` or `yes`, in any capitals and with any spaces around it, print the return fare (1.8 times the single fare). Otherwise print the single fare:

  `Return: €3.96` or `Single: €2.20`
stdin: ["y"]
starter: |
  fare = 2.20
  answer = input("Return trip? (y/n): ")
solution: |
  fare = 2.20
  answer = input("Return trip? (y/n): ").strip().lower()
  if answer == "y" or answer == "yes":
      print(f"Return: €{fare * 1.8:.2f}")
  else:
      print(f"Single: €{fare:.2f}")
tests: |
  def last(a):
      return run_again([a]).strip().splitlines()[-1].strip()
  ret, single = "Return: €3.96", "Single: €2.20"
  for a, want in [("y", ret), ("yes", ret), ("YES", ret), (" Y ", ret), ("n", single), ("no", single), ("maybe", single), ("", single)]:
      check(last(a) == want, "For the answer {!r} the program should print: {}\nIt printed: {}".format(a, want, last(a)))
hints:
  - "Tidy the answer once: .strip().lower(), then compare it with \"y\" and \"yes\"."
  - "Remember Pitfall 1: write the full comparison on both sides of or."
  - "Format the money with :.2f, for example f\"Return: €{fare * 1.8:.2f}\"."
```

````exercise
title: Tobbyo Rail ticket machine
checkpoint: true
prompt: |
  Now build the whole machine. It asks three questions, in this order and with exactly these prompts:

  `Age: `, `Zones (1-3): `, `Return trip? (y/n): `

  Then it applies the four rules from the fares office (at the top of this lesson). For a valid request it prints two lines. For age 34, 2 zones, return:

  ```text
  Ticket: Adult, 2 zones, return
  Price: €3.96
  ```

  For a child of 10, 1 zone, single:

  ```text
  Ticket: Child, 1 zone, single
  Price: €0.75
  ```

  For 1 zone, write `1 zone`, not `1 zones`. For an invalid number of zones, print only the apology from rule 1.
stdin: ["34", "2", "y"]
starter: |
  age = int(input("Age: "))
  zones = int(input("Zones (1-3): "))
  answer = input("Return trip? (y/n): ")
  # 1. if the zones are not valid, print the apology
  # 2. otherwise: single fare, return rule, age rule, then the two lines
solution: |
  age = int(input("Age: "))
  zones = int(input("Zones (1-3): "))
  answer = input("Return trip? (y/n): ").strip().lower()

  if zones < 1 or zones > 3:
      print("Sorry, tickets are sold for 1 to 3 zones.")
  else:
      if zones == 1:
          fare = 1.50
      elif zones == 2:
          fare = 2.20
      else:
          fare = 3.00

      if answer == "y" or answer == "yes":
          trip = "return"
          fare = fare * 1.8
      else:
          trip = "single"

      if age < 6:
          kind = "Infant"
          fare = 0
      elif age < 18:
          kind = "Child"
          fare = fare / 2
      elif age >= 65:
          kind = "Senior"
          fare = fare / 2
      else:
          kind = "Adult"

      zone_text = "1 zone" if zones == 1 else f"{zones} zones"

      print(f"Ticket: {kind}, {zone_text}, {trip}")
      print(f"Price: €{fare:.2f}")
tests: |
  def expected(age, zones, ret):
      if zones not in (1, 2, 3):
          return ["Sorry, tickets are sold for 1 to 3 zones."]
      fare = {1: 1.50, 2: 2.20, 3: 3.00}[zones]
      trip = "return" if ret.strip().lower() in ("y", "yes") else "single"
      if trip == "return":
          fare = fare * 1.8
      if age < 6:
          kind, fare = "Infant", 0
      elif age < 18:
          kind, fare = "Child", fare / 2
      elif age >= 65:
          kind, fare = "Senior", fare / 2
      else:
          kind = "Adult"
      unit = "1 zone" if zones == 1 else "{} zones".format(zones)
      return ["Ticket: {}, {}, {}".format(kind, unit, trip), "Price: €{:.2f}".format(fare)]

  prompts = ["Age: ", "Zones (1-3): ", "Return trip? (y/n): "]
  cases = [("34", "2", "y"), ("34", "2", "n"), ("10", "1", "Y"), ("70", "3", "no"), ("4", "3", "yes"),
           ("17", "2", "YES"), ("18", "1", "n"), ("65", "1", "y"), ("6", "3", "y"), ("5", "2", "n"),
           ("64", "3", "y"), ("30", "0", "y"), ("30", "4", "n")]
  for a, z, r in cases:
      got = [l.rstrip() for l in run_again([a, z, r]).strip().splitlines()]
      check(got[:3] == [(prompts[i] + v).rstrip() for i, v in enumerate((a, z, r))], "Ask the three questions first, with exactly the prompts 'Age: ', 'Zones (1-3): ' and 'Return trip? (y/n): '.")
      want = expected(int(a), int(z), r)
      check(got[3:] == want, "For age {}, {} zone(s) and answer {!r}, the machine should print:\n{}\nbut it printed:\n{}".format(a, z, r, "\n".join(want), "\n".join(got[3:]) or "(nothing)"))
hints:
  - "Check the zones first, and put all the other work inside the else, so an invalid request prints only the apology."
  - "Inside the else: work out the single fare, then apply the return rule, then the age rule, then print."
  - "Tidy the answer once: answer.strip().lower(), then compare with \"y\" and \"yes\"."
  - "For the zone text, a conditional expression works well: \"1 zone\" if zones == 1 else f\"{zones} zones\"."
````

```quiz
- q: "Why does the machine check the zones before anything else?"
  options:
    - "Because zones is the second question"
    - "So that an invalid request prints only the apology, and never a ticket"
    - "Because Python requires it"
  answer: 1
  explain: "Validation first: when the request is invalid, the else with all the real work is skipped completely."
- q: "A return ticket for 3 zones. The single fare is €3.00. What does the return cost?"
  options:
    - "€6.00"
    - "€5.40"
    - "€3.60"
  answer: 1
  explain: "3.00 × 1.8 = 5.40: two singles (€6.00) with 10% off."
- q: "Which ages are on the edges of the Child group (6 to 17)?"
  options:
    - "6 and 17, plus 5 and 18 just outside"
    - "Only 10"
    - "0 and 100"
  answer: 0
  explain: "Test the first and last ages inside the group, and the ages just outside it. That is where mistakes hide."
- q: "Does it matter whether you apply the return rule (× 1.8) before or after the child rule (÷ 2)?"
  options:
    - "Yes, the answers are different"
    - "No: 2.20 × 1.8 ÷ 2 and 2.20 ÷ 2 × 1.8 are both 1.98"
  answer: 1
  explain: "When you only multiply and divide, the order does not change the result."
- q: "What should the machine print for 1 zone?"
  options:
    - "`1 zones`"
    - "`1 zone`"
    - "`zone 1`"
  answer: 1
  explain: "The requirement says so: one zone, two zones. A conditional expression chooses the right word."
```

## Key ideas

- A **requirement** is something a program must do. Translate each rule exactly: no more, no less.
- A **decision table** writes every group and every edge down before you code.
- List the test cases first: every path, every edge, and strange input.
- **Validate first**: check the request, and do the real work inside the `else`.
- Build big programs from small parts, and test each part on its own.

## New words

- **Requirement**: something a program must do, usually written in plain words by the people who need the program.
- **Decision table**: a table with one row for each possible case and what should happen in it.

## Module complete

Your programs can now **decide**. They can ask yes-or-no questions, choose between two paths or many, combine rules with `and`, `or` and `not`, and refuse input that makes no sense.

Next comes the other half of what makes computers so useful: doing something many times, quickly, without ever getting bored. In Module 4 you will learn **loops**.
