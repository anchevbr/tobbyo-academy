---
title: Making a choice with if
status: published
description: Use if to run some lines only when a condition is true, understand blocks and indentation, and follow exactly which lines run.
objectives:
  - "Write an if statement with a condition, a colon and an indented block"
  - "Explain what a block is and how indentation shows where it starts and ends"
  - "Predict which lines run for different values"
  - "Use a True or False variable directly as a condition"
  - "Fix a missing colon and wrong indentation"
---
Think about a normal school morning. You get up, get dressed, eat breakfast and go to school. But there is one extra step that only happens on some days: **if it is raining, you take an umbrella**.

That rule has two parts:

1. A **condition**: "it is raining". This is a yes-or-no question, like the comparisons from the last lesson.
2. An **action**: "take an umbrella". This only happens when the answer is yes.

On a dry day you skip the umbrella step, but you still go to school. The rest of the morning does not change.

Programs work exactly the same way. In this lesson you will write your first program that **decides** whether to do something.

## Your first if

Here is the umbrella rule as a Python program, with temperature instead of rain:

```python run
temperature = 3

if temperature < 5:
    print("It is cold. Wear a warm coat!")

print("Have a nice day!")
```

Run it. Both lines are printed. Now change `3` to `15` and run it again. This time only `Have a nice day!` appears.

Let us follow Python step by step, first with `temperature = 3`:

1. Line 1 puts `3` into `temperature`.
2. Line 3 asks the question: is `temperature < 5`? 3 is less than 5, so the answer is `True`.
3. Because the answer is `True`, Python runs the indented line: it prints the warning.
4. Then Python carries on with the next line that is not indented, and prints `Have a nice day!`.

And with `temperature = 15`:

1. Line 1 puts `15` into `temperature`.
2. Line 3 asks: is `15 < 5`? No, the answer is `False`.
3. Because the answer is `False`, Python **skips** the indented line completely.
4. Python carries on with `Have a nice day!`.

This table shows which lines run in each case:

| Line | `temperature = 3` | `temperature = 15` |
|---|---|---|
| `temperature = ...` | runs | runs |
| `if temperature < 5:` | runs, answer `True` | runs, answer `False` |
| `print("It is cold...")` | runs | **skipped** |
| `print("Have a nice day!")` | runs | runs |

The question itself is always asked. Only the indented line depends on the answer.

## The parts of an if statement

Let us look at each part closely:

```text
if temperature < 5:
    print("It is cold. Wear a warm coat!")
```

- **`if`** is a **keyword**: a word with a special meaning in Python. You cannot use it as a variable name.
- **`temperature < 5`** is the **condition**: a question with a `True` or `False` answer.
- **`:`** the colon at the end of the line means "here comes what to do".
- The next line is pushed to the right with 4 spaces. This is called **indentation**. The indented lines are the **block** (or **body**) of the `if`: the lines that run only when the condition is `True`.

The whole thing, from `if` to the end of the block, is called an **if statement**.

Programmers sometimes draw a decision as a **flowchart**: a picture of the paths a program can take. On paper, the question usually goes in a diamond shape and the actions in boxes. Here is a simple version made of text:

```text
          temperature = 3
                 |
       is temperature < 5 ?
          /            \
        yes             no
         |               |
 print the warning       |
          \             /
     print "Have a nice day!"
```

Both paths meet again at the end. That is the line after the block.

## Indentation: how Python sees the block

In many languages, the block is marked with brackets. Python uses **indentation** instead: the lines that belong to the `if` are pushed in, and the block ends at the first line that is **not** pushed in.

The standard is **4 spaces**. In the code editors on this site, pressing the **Tab** key inserts 4 spaces for you, and after you type a line that ends with `:` and press Enter, the editor indents the next line automatically.

A block can have as many lines as you like. They must all have **the same** indentation:

```python run
battery = 15

if battery < 20:
    print("Battery low!")
    print("Power saving is now on.")
    print("Please plug in your charger.")

print(f"Battery: {battery}%")
```

All three indented lines belong to the `if`. With a battery of 15, all three run. Change `battery` to `80` and all three are skipped together.

Indentation is not just for looks in Python: it changes what the program does. Compare these two programs. The only difference is the spaces in front of the last line:

```python run
battery = 80

if battery < 20:
    print("Battery low!")
print("Check done.")
```

```python run
battery = 80

if battery < 20:
    print("Battery low!")
    print("Check done.")
```

In the first program, `Check done.` is **outside** the block, so it always runs. In the second it is **inside**, so with a battery of 80 nothing at all is printed. Same words, different spaces, different program.

## Changing variables inside an if

A block can do anything that normal code can do, including changing variables. A shop gives members 10% off:

```python run
price = 40.00
is_member = True

if is_member:
    price = price * 0.9

print(f"To pay: €{price:.2f}")
```

Notice the condition: `if is_member:`. The variable already holds `True` or `False`, so it **is** the answer to the question. You do not need to write `if is_member == True:`; that would be like asking "is it true that it is true?". Just write `if is_member:` and read it as a sentence: "if is member".

Step by step:

1. `price` starts at 40.00 and `is_member` is `True`.
2. The condition `is_member` is `True`, so the block runs: `price` becomes 40.00 × 0.9 = 36.00.
3. The last line prints `To pay: €36.00`.

Change `True` to `False` and run it: the block is skipped, `price` stays 40.00.

This is a very common pattern: **start with a normal value, and change it only if a condition is true**.

## Decisions with input

Decisions become really useful when the program does not know the values in advance, because the user types them. Each run can then take a different path:

```python run input
age = int(input("How old are you? "))

if age < 13:
    print("Please ask a parent before you sign up.")

print("Welcome to the music club!")
--- input ---
10
```

Try `10`, then `13`, then `40` in the Program input box. Is 13 asked to see a parent? The condition is `age < 13`, and 13 is not less than 13, so no.

## Several ifs in a row

A program can have many `if` statements, one after another. Python checks **each one separately**, from top to bottom. Some may run, some may not, or all of them, or none:

```python run
score = 95

if score >= 50:
    print("You passed the test.")
if score >= 90:
    print("Excellent work!")
if score == 100:
    print("A perfect score!")

print("Thank you for taking the test.")
```

With 95, the first two blocks run and the third is skipped. Try 100 (all three run), 70 (only the first) and 30 (none).

## Common mistakes

**Forgetting the colon.** Every `if` line ends with `:`.

```python run error
temperature = 3
if temperature < 5
    print("Wear a warm coat!")
```

Python stops with `SyntaxError: expected ':'` and points at the line. Add the colon at the end.

**Forgetting to indent.** The block must be pushed in.

```python run error
temperature = 3
if temperature < 5:
print("Wear a warm coat!")
```

This gives an **IndentationError**: Python expected an indented block after the `if`, and did not find one.

**Indenting the wrong lines.** If a line that should always run is pushed in, it becomes part of the block and only runs sometimes. If a line that belongs to the block is not pushed in, it always runs. Read your indentation carefully: it is the only thing that shows Python where the block ends.

**Using `=` instead of `==` in the condition.** `if age = 12:` tries to put 12 into `age` instead of asking a question. Python stops with a `SyntaxError`. Use `if age == 12:`.

**Mixing different amounts of spaces.** All lines of one block need the same indentation. If one line has 4 spaces and the next has 3, Python stops with an `IndentationError`.

## Your turn

````exercise
title: Cold day
prompt: |
  Ask for the temperature with `input("Temperature: ")` and convert it to a whole number. If it is **below 5**, print `Wear a warm coat!`. After that, the program always prints `Have a nice day!`.

  For 3:

  ```text
  Temperature: 3
  Wear a warm coat!
  Have a nice day!
  ```
stdin: ["3"]
starter: |
  temperature = int(input("Temperature: "))
solution: |
  temperature = int(input("Temperature: "))
  if temperature < 5:
      print("Wear a warm coat!")
  print("Have a nice day!")
tests: |
  def lines(t):
      return [l.strip() for l in run_again([str(t)]).strip().splitlines()][1:]
  for t, want in [(3, ["Wear a warm coat!", "Have a nice day!"]), (4, ["Wear a warm coat!", "Have a nice day!"]), (5, ["Have a nice day!"]), (20, ["Have a nice day!"]), (-8, ["Wear a warm coat!", "Have a nice day!"])]:
      got = lines(t)
      check(got == want, "For {} degrees the program should print:\n{}\nbut it printed:\n{}".format(t, "\n".join(want), "\n".join(got) or "(nothing)"))
hints:
  - "\"Below 5\" means less than 5: temperature < 5. Do not forget the colon."
  - "Indent the warning so it belongs to the if. Do not indent Have a nice day!, so it always runs."
````

````exercise
title: Low battery
prompt: |
  Ask for the battery level with `input("Battery: ")` as a whole number. If the battery is **20 or less**, print two lines: `Battery low!` and `Please plug in your charger.` After that, always print the level, like `Battery: 15%`.

  For 15:

  ```text
  Battery: 15
  Battery low!
  Please plug in your charger.
  Battery: 15%
  ```
stdin: ["15"]
starter: |
  battery = int(input("Battery: "))
solution: |
  battery = int(input("Battery: "))
  if battery <= 20:
      print("Battery low!")
      print("Please plug in your charger.")
  print(f"Battery: {battery}%")
tests: |
  def lines(b):
      return [l.strip() for l in run_again([str(b)]).strip().splitlines()][1:]
  low = ["Battery low!", "Please plug in your charger."]
  for b in [15, 20, 21, 80, 1]:
      want = (low if b <= 20 else []) + ["Battery: {}%".format(b)]
      got = lines(b)
      check(got == want, "For a battery of {} the program should print:\n{}\nbut it printed:\n{}".format(b, "\n".join(want), "\n".join(got) or "(nothing)"))
hints:
  - "\"20 or less\" includes 20: battery <= 20."
  - "Both warning lines belong to the block, so indent both of them."
  - "The last line uses an f-string: f\"Battery: {battery}%\"."
````

````exercise
title: Member discount
prompt: |
  Ask for a price (`Price: `, a decimal number) and whether the customer is a member (`Member? (y/n): `). Members get 10% off: if the answer is `y`, multiply the price by 0.9. Then print the price to pay with two decimals.

  ```text
  Price: 50
  Member? (y/n): y
  To pay: €45.00
  ```
stdin: ["50", "y"]
starter: |
  price = float(input("Price: "))
  answer = input("Member? (y/n): ")
solution: |
  price = float(input("Price: "))
  answer = input("Member? (y/n): ")
  if answer == "y":
      price = price * 0.9
  print(f"To pay: €{price:.2f}")
tests: |
  def last(p, a):
      return run_again([p, a]).strip().splitlines()[-1].strip()
  for p, a, want in [("50", "y", "45.00"), ("50", "n", "50.00"), ("19.99", "y", "17.99"), ("120", "y", "108.00"), ("8.40", "n", "8.40")]:
      got = last(p, a)
      check(got == "To pay: €" + want, "For a price of {} and the answer {!r}, the last line should be: To pay: €{}\nYour program printed: {}".format(p, a, want, got))
hints:
  - "Start with the normal price. Change it only inside the if."
  - "if answer == \"y\": then, indented, price = price * 0.9"
  - "Print after the if, not inside it, so it always runs: print(f\"To pay: €{price:.2f}\")"
````

```exercise
title: Fix the medal program
prompt: |
  This program should print `You won a medal!` only for a score of 90 or more, and **always** print the final score, like `Final score: 72`. It has two bugs. Run it, read the error, fix it, then test it with a low score.
stdin: ["95"]
starter: |
  score = int(input("Score: "))
  if score >= 90
      print("You won a medal!")
      print(f"Final score: {score}")
solution: |
  score = int(input("Score: "))
  if score >= 90:
      print("You won a medal!")
  print(f"Final score: {score}")
tests: |
  def lines(s):
      return [l.strip() for l in run_again([str(s)]).strip().splitlines()][1:]
  check(lines(95) == ["You won a medal!", "Final score: 95"], "For 95 the program should print: You won a medal! and then Final score: 95")
  check(lines(90) == ["You won a medal!", "Final score: 90"], "90 is enough for a medal.")
  check(lines(72) == ["Final score: 72"], "For 72 the program should print only: Final score: 72. Should that line be inside the block?")
hints:
  - "The first bug: the if line needs a colon at the end."
  - "The second bug: the final score must always be printed, so it should not be indented."
```

```quiz
- q: "What does this print? `x = 7` then `if x > 10:` with the block `print(\"big\")`, then `print(\"done\")` not indented."
  options:
    - "`big` and `done`"
    - "only `done`"
    - "nothing"
  answer: 1
  explain: "7 > 10 is False, so the block is skipped. The last line is not indented, so it always runs."
- q: "How does Python know which lines belong to an if?"
  options:
    - "They are written in capitals"
    - "They are indented under the if line"
    - "They end with a colon"
  answer: 1
  explain: "The block is the indented lines after the if. It ends at the first line that is not indented."
- q: "What is wrong with `if score > 50`?"
  options:
    - "It needs `==` instead of `>`"
    - "The colon is missing at the end"
    - "Nothing"
  answer: 1
  explain: "Every if line ends with a colon. Without it, Python stops with a SyntaxError."
- q: "`is_raining = True`. Which condition is the clearest?"
  options:
    - "`if is_raining == True:`"
    - "`if is_raining:`"
    - "`if \"is_raining\":`"
  answer: 1
  explain: "is_raining already holds True or False, so it is the answer. Comparing it with True adds nothing. The third option tests a string, not the variable."
- q: "A program has three separate if statements. How many of their blocks can run?"
  options:
    - "Only one"
    - "Exactly three"
    - "Any number from none to three"
  answer: 2
  explain: "Separate if statements are checked one by one. Each block runs if its own condition is True."
```

## Key ideas

- An **if statement** runs its block only when the condition is `True`. When it is `False`, the block is skipped.
- Write `if`, the condition, then a colon. Indent the block with 4 spaces.
- The block ends at the first line that is not indented. That line always runs.
- Indentation changes what a program does: always check which lines are pushed in.
- A variable that holds `True` or `False` can be the condition on its own: `if is_member:`.
- A common pattern: start with a normal value, and change it only if a condition is true.
- Separate `if` statements are each checked on their own.

## New words

- **if statement**: code that runs a block only when a condition is true.
- **Condition**: the yes-or-no question in an if statement; it must give `True` or `False`.
- **Block (body)**: the indented lines that belong to an if statement.
- **Indentation**: the spaces at the start of a line. Python uses it to see which lines belong to a block.
- **Keyword**: a word with a special meaning in Python, like `if`. It cannot be used as a variable name.
- **Flowchart**: a drawing of a program, with boxes for actions, diamonds for questions and arrows for the path.
