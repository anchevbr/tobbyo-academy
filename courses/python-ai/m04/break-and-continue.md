---
title: break, continue and loop else
status: published
description: Leave a loop early with break, skip an iteration with continue, and use a loop's else clause to handle "not found".
objectives:
  - "Stop a loop early with break"
  - "Skip the rest of an iteration with continue"
  - "Use for/else to tell whether a search succeeded"
---
Sometimes you know part-way through a loop that there is no point continuing, or that this particular item should be skipped. Two short statements handle that.

## break: leave the loop now

```python run
for n in range(1, 100):
    if n * n > 50:
        print(f"{n} is the first number whose square is over 50")
        break
    print(n, n * n)
```

`break` ends the loop immediately; the program carries on after the loop.

## The while True pattern

A common style is a loop that runs "forever", with a `break` as the exit. It reads naturally when the exit decision comes in the middle of the work:

```python run input
total = 0
while True:
    entry = input("Price (blank to finish): ")
    if entry == "":
        break
    total += float(entry)
print(f"Total: €{total:.2f}")
--- input ---
3.20
1.80
4.50

```

The last, empty line in the Program input box plays the part of pressing **Enter** on its own.

## continue: skip to the next iteration

`continue` abandons the current iteration and goes straight to the next one:

```python run
for n in range(1, 11):
    if n % 3 == 0:
        continue          # skip multiples of 3
    print(n, end=" ")
print()
```

`print(..., end=" ")` ends with a space instead of a new line, so the numbers stay on one line. The final `print()` ends the line.

`continue` is handy for filtering out bad data early, so the rest of the loop body only deals with good values.

## else on a loop

A loop can have an `else` block. It runs when the loop finishes **normally**, without a `break`. That makes it perfect for searches: the `else` means "not found".

```python run
seats = "AAXAXXAA"   # A = available, X = taken
wanted = 4
for i in range(wanted, len(seats)):
    if seats[i] == "A":
        print(f"Seat {i} is free")
        break
else:
    print("No free seat after that position")
```

Change `wanted` to 7, then to 8, and run again.

```exercise
title: First negative reading
prompt: |
  A sensor sends temperature readings. Using a `for` loop over the list of readings, find the **first** reading below zero, print `First frost at reading N: X` (counting from 1) and stop. If there is none, print `No frost.` Use `break`, and `else` on the loop.

  For the starter's readings the output is `First frost at reading 4: -1`.
starter: |
  readings = [3, 2, 1, -1, -3, 0, 2]
solution: |
  readings = [3, 2, 1, -1, -3, 0, 2]
  for i, r in enumerate(readings):
      if r < 0:
          print(f"First frost at reading {i + 1}: {r}")
          break
  else:
      print("No frost.")
tests: |
  check(output.strip() == "First frost at reading 4: -1", "For the starter's readings: First frost at reading 4: -1")
  check("break" in source and "else" in source, "Use break, and else on the loop.")
  def run_with(values):
      ns = {}
      import io, contextlib
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          exec(source.replace("readings = [3, 2, 1, -1, -3, 0, 2]", "readings = " + repr(values)), ns)
      return buf.getvalue().strip()
  check(run_with([5, 4, 6]) == "No frost.", "With no negative reading it should print: No frost.")
  check(run_with([-2, 1]) == "First frost at reading 1: -2", "If the very first reading is below zero, it is reading 1.")
hints:
  - "`for i, r in enumerate(readings):` gives positions from 0, so print `i + 1`."
  - "Put the `else:` at the same indentation as the `for`, not the `if`."
```

```exercise
title: Shopping total with skips
prompt: |
  Ask for prices with `input("Price: ")` in a `while True` loop until the user types `done`. Skip (with `continue`) any entry that is not a number, printing `Skipped: <entry>`. A simple test for "is a number": `entry.replace(".", "", 1).isdigit()`. Finally print the total with two decimals and the count of items, like this:

  `3 items, total €9.50`
stdin: ["3.20", "abc", "1.80", "4.50", "done"]
starter: |
  total = 0
  items = 0
solution: |
  total = 0
  items = 0
  while True:
      entry = input("Price: ")
      if entry == "done":
          break
      if not entry.replace(".", "", 1).isdigit():
          print(f"Skipped: {entry}")
          continue
      total += float(entry)
      items += 1
  print(f"{items} items, total €{total:.2f}")
tests: |
  out = output_lines
  check("Skipped: abc" in out, "The entry abc should be skipped with the message: Skipped: abc")
  check(out[-1] == "3 items, total €9.50", "The last line should be: 3 items, total €9.50")
  again = [l.rstrip() for l in run_again(["10", "x", "y", "2.5", "done"]).strip().splitlines()]
  check(again[-1] == "2 items, total €12.50", "For 10, x, y, 2.5 the last line should be: 2 items, total €12.50")
  check("continue" in source and "break" in source, "Use break to finish and continue to skip.")
hints:
  - "Check for `done` first and `break`."
  - "Then, if the entry is not a number, print the message and `continue`."
```

```quiz
- q: "What does `break` do?"
  options:
    - "Skips to the next iteration"
    - "Ends the loop immediately"
    - "Ends the whole program"
  answer: 1
  explain: "break leaves the innermost loop; the program continues after it."
- q: "When does the `else` block of a `for` loop run?"
  options:
    - "When the loop body raises an error"
    - "When the loop finishes without a break"
    - "Never, loops cannot have else"
  answer: 1
  explain: "for/else runs the else block only if the loop was not ended by break, which makes it ideal for 'not found'."
- q: "What does this print?\n\n```python\nfor n in range(5):\n    if n == 2:\n        continue\n    print(n, end=\"\")\n```"
  options:
    - "`01234`"
    - "`0134`"
    - "`01`"
  answer: 1
  explain: "continue skips the print for 2 only."
```

## Key ideas

- `break` leaves a loop at once; `while True` with a `break` is a common pattern.
- `continue` skips the rest of the current iteration.
- A loop's `else` runs only when no `break` happened: use it for "not found".
