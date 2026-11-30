---
title: "Checkpoint: mission briefing"
status: published
description: A checkpoint challenge for Module 1. Combine printing, arithmetic and careful formatting to produce a short mission briefing.
objectives:
  - "Combine print, strings and arithmetic in one program"
  - "Produce output that matches a specification exactly"
  - "Check your own work before running the checks"
---
Time to put Module 1 together. Checkpoints are a little longer than normal exercises and worth more XP. Take your time, run your program often, and compare its output with the specification line by line.

## The situation

A small research rocket travels at **28,000 km/h**. The Moon is about **384,400 km** away. Mission control needs a short briefing printed for the crew.

Before you write it, try the pieces you will need:

```python run
print(384400 / 28000)    # hours to reach the Moon, as a decimal
print(384400 // 28000)   # whole hours
print(384400 % 28000)    # kilometres left after the whole hours
```

````exercise
title: Print the mission briefing
checkpoint: true
prompt: |
  Write a program that prints **exactly** these five lines. The three numbers must be **calculated by Python** from 384400 and 28000, not typed in.

  ```text
  === MISSION BRIEFING ===
  Distance to the Moon (km): 384400
  Full hours of flight: 13
  Kilometres left after that: 20400
  Good luck, crew!
  ```

  Notice that the second line shows the distance itself, which you may type.
starter: |
  print("=== MISSION BRIEFING ===")
solution: |
  print("=== MISSION BRIEFING ===")
  print("Distance to the Moon (km):", 384400)
  print("Full hours of flight:", 384400 // 28000)
  print("Kilometres left after that:", 384400 % 28000)
  print("Good luck, crew!")
tests: |
  expected = ["=== MISSION BRIEFING ===", "Distance to the Moon (km): 384400", "Full hours of flight: 13", "Kilometres left after that: 20400", "Good luck, crew!"]
  check(len(output_lines) == 5, "Print exactly five lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("//" in source and "%" in source, "Calculate the hours with // and the remaining kilometres with %.")
  check("20400" not in source and ", 13)" not in source, "Let Python calculate 13 and 20400 instead of typing them.")
hints:
  - "Use print with commas, for example `print(\"Full hours of flight:\", ...)`, and put the calculation where the dots are."
  - "Whole hours: `384400 // 28000`. Remaining kilometres: `384400 % 28000`."
  - "Compare spaces and punctuation with the specification character by character."
````

```quiz
- q: "Why should the program calculate 13 instead of printing the number 13 directly?"
  options:
    - "Because Python cannot print numbers"
    - "So the program stays correct if the distance or the speed changes"
    - "Because typed numbers are slower"
  answer: 1
  explain: "Calculations keep the output tied to the inputs. Change the speed, and every line that depends on it updates. You will make this even easier with variables in the next module."
```

## You finished Module 1

You can now write programs that print text and numbers, calculate with all of Python's arithmetic operators, read error messages and use comments. Next, you will give values **names**, which makes programs far easier to write, read and change.
