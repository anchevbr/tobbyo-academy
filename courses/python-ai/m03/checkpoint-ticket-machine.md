---
title: "Checkpoint: ticket machine"
status: published
description: "Module 3 checkpoint: program a rail ticket machine that applies zones, return fares and age discounts, and rejects invalid requests."
objectives:
  - "Turn a written set of rules into if/elif/else logic"
  - "Validate input before using it"
  - "Test a program against many cases, including the edges"
---
Tobbyo Rail is a fictional railway, and you are writing its ticket machine. The rules come from the fares office, written in plain language, as real requirements usually are. Your job is to translate them into conditions, exactly.

Before you write code, read the rules twice and note the **edges**: what happens at exactly 6, 18 or 65 years? Testing at the edges is where most bugs are found.

## Warm-up: passenger type

```exercise
title: Passenger type
prompt: |
  Read an age and print the passenger type:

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
  - "Go from the youngest band upwards, then check for seniors before the final else."
```

## The machine

````exercise
title: Tobbyo Rail ticket machine
checkpoint: true
prompt: |
  The machine asks three questions, in this order and with exactly these prompts:

  `Age: `, `Zones (1-3): `, `Return trip? (y/n): `

  Then it applies the fares office's rules:

  1. Tickets are sold for 1, 2 or 3 zones. For any other number, print only `Sorry, tickets are sold for 1 to 3 zones.`
  2. A single ticket costs €1.50 for 1 zone, €2.20 for 2 zones and €3.00 for 3 zones.
  3. A return ticket costs 1.8 times the single fare. The answer counts as yes for `y` or `yes` in any capitals; anything else means a single ticket.
  4. Infants (under 6) travel free. Children (6–17) and seniors (65 and over) pay half. Everyone else is an adult and pays the full fare.

  For a valid request it prints two lines. For age 34, 2 zones, return:

  ```text
  Ticket: Adult, 2 zones, return
  Price: €3.96
  ```

  For 1 zone, write `1 zone`, not `1 zones`.
stdin: ["34", "2", "y"]
starter: |
  age = int(input("Age: "))
  zones = int(input("Zones (1-3): "))
  answer = input("Return trip? (y/n): ")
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

      if zones == 1:
          zone_text = "1 zone"
      else:
          zone_text = f"{zones} zones"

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
           ("17", "2", "YES"), ("18", "1", "n"), ("65", "1", "y"), ("6", "3", "y"), ("30", "0", "y"), ("30", "4", "n")]
  for a, z, r in cases:
      got = [l.rstrip() for l in run_again([a, z, r]).strip().splitlines()]
      check(got[:3] == [(prompts[i] + v).rstrip() for i, v in enumerate((a, z, r))], "Ask the three questions first, with exactly the prompts 'Age: ', 'Zones (1-3): ' and 'Return trip? (y/n): '.")
      want = expected(int(a), int(z), r)
      check(got[3:] == want, "For age {}, {} zone(s) and answer {!r}, the machine should print:\n{}\nbut it printed:\n{}".format(a, z, r, "\n".join(want), "\n".join(got[3:]) or "(nothing)"))
hints:
  - "Check the zones first; put all the other work inside the else, so an invalid request prints only the apology."
  - "Work out the single fare, then apply the return rule, then the age rule, then print."
  - "Normalise the answer once: `answer.strip().lower()`, then compare with \"y\" and \"yes\"."
  - "For the zone text: `if zones == 1:` use \"1 zone\", otherwise an f-string with \"zones\"."
````

## Module complete

Your programs can now decide. Next comes the other half of what makes computers useful: doing something many times without getting bored. On to **loops**.
