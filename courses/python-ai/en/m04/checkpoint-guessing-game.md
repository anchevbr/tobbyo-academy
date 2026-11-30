---
title: "Checkpoint: guessing game"
status: published
description: "Module 4 checkpoint: build a number-guessing game with limited guesses, hints, input checking and a proper ending, and discover why seven guesses are always enough."
objectives:
  - "Combine a loop, conditions and counters in a complete game"
  - "Check input without counting invalid answers as guesses"
  - "End a loop in more than one way and report the right result"
  - "Explain binary search: why halving finds a number from 1 to 100 in at most seven guesses"
---
Time to build a real game! The computer thinks of a secret number from 1 to 100. The player has **seven** guesses. After each wrong guess, the game says whether the secret is higher or lower. Find it in time, and you win.

This checkpoint uses everything from Module 4: `while` loops, loops that keep asking, counters, `break` and `continue`, and the loop's `else`. It also uses `if`/`elif`/`else` and input checking from Module 3, and f-strings from Module 2.

## Why seven guesses are enough

Before writing the game, let us find a way to **win** it. Is seven guesses a lot, or a little? Think about it three ways.

**In words.** The clever way to play is to always guess the **middle** of the numbers that are still possible. Whatever the answer is, "higher" or "lower", half of the possible numbers are gone. Then you guess the middle of the half that is left, and so on.

**In numbers.** Say the secret is 37.

| Guess | Numbers still possible | Answer |
|---|---|---|
| 50 | 1 to 100 (100 numbers) | lower |
| 25 | 1 to 49 (49 numbers) | higher |
| 37 | 26 to 49 (24 numbers) | correct! |

Even in the worst case, each guess about halves the numbers left: 100, 50, 25, 12, 6, 3, 1. After at most **7** guesses, only one number can be left. Doubling the other way round gives the same answer: 2 × 2 × 2 × 2 × 2 × 2 × 2 = 2⁷ = 128, which is more than 100.

**In Python.** Keep halving with `//` and count the steps:

```python run
remaining = 100
guesses = 0

while remaining > 0:
    remaining = remaining // 2
    guesses += 1

print(f"At most {guesses} guesses")
```

This clever method has a name: **binary search** ("binary" means "in two", because it cuts the possibilities in two every time). It is one of the most important ideas in computer science. When you search for a word in a dictionary, you are doing something similar: you open it in the middle and decide which half to look in. You will meet binary search again later in this course.

## The rules of the game

| The player types | The game prints | Counts as a guess? |
|---|---|---|
| something that is not a whole number | `That is not a number.` | no |
| a number outside 1 to 100 | `Please guess between 1 and 100.` | no |
| a number below the secret | `Too low.` | yes |
| a number above the secret | `Too high.` | yes |
| the secret | `Correct! You found it in N guesses.` and the game ends | yes |

After 7 counted guesses without finding it, the game prints `Out of guesses. The number was 37.` (with the real secret) and ends.

Notice the third column. A typing mistake should not cost the player a guess, so invalid answers are **not counted**. That will decide where the counter goes in your loop.

## The plan

Here is the game in plain words:

1. Set the guess counter to 0.
2. **While** the player has guesses left:
    1. ask for a guess;
    2. if it is not a whole number: say so, and **skip to the next round** (do not count it);
    3. if it is outside 1 to 100: say so, and skip to the next round;
    4. now it is a real guess: **count it**;
    5. if it is too low or too high: say so;
    6. if it is correct: congratulate the player and **stop the loop**.
3. If the loop ended because the guesses ran out (**not** because of a stop), reveal the number.

Each part of this plan matches something you learned in this module:

- "while the player has guesses left" is `while guesses < MAX_GUESSES:`;
- "skip to the next round" is `continue`;
- "stop the loop" is `break`;
- "if the loop ended without a stop" is the loop's `else`.

## Testing a game with secret numbers

A real game picks the secret at random. But a check cannot test a program whose answer changes every time! So in the exercises, the secret is **fixed** in the starter code, as `SECRET = 37`. The checks also change it to other numbers, to make sure your game uses `SECRET` everywhere. At the end of the lesson, you will make it random and play for real.

## Your turn

```exercise
title: How many guesses?
prompt: |
  Ask how many numbers there are with `input("Numbers: ")`. Use the halving loop to work out the most guesses that binary search needs, and print, for example:

  `For 100 numbers you need at most 7 guesses.`
stdin: ["100"]
starter: |
  remaining = int(input("Numbers: "))
  guesses = 0
solution: |
  remaining = int(input("Numbers: "))
  total = remaining
  guesses = 0
  while remaining > 0:
      remaining = remaining // 2
      guesses += 1
  print(f"For {total} numbers you need at most {guesses} guesses.")
tests: |
  def last(n):
      return run_again([str(n)]).strip().splitlines()[-1].strip()
  for n, g in [(100, 7), (1000, 10), (10, 4), (2, 2), (128, 8), (127, 7)]:
      want = "For {} numbers you need at most {} guesses.".format(n, g)
      check(last(n) == want, "For {} numbers the program should print: {}\nIt printed: {}".format(n, want, last(n)))
hints:
  - "The loop changes remaining, so keep a copy of the original number for the message."
  - "while remaining > 0: halve with remaining = remaining // 2 and add 1 to guesses."
```

````exercise
title: Guess until you get it
prompt: |
  A first version of the game, with no limit and no checking. The secret is `SECRET`. Keep asking `Guess: ` until the player finds it. After each wrong guess, print `Too low.` or `Too high.`. When the guess is right, print `Correct! You found it in 3 guesses.` (with the real count) and stop. For now, you may assume the player always types a whole number.

  ```text
  Guess: 50
  Too high.
  Guess: 25
  Too low.
  Guess: 37
  Correct! You found it in 3 guesses.
  ```
stdin: ["50", "25", "37"]
starter: |
  SECRET = 37
  guesses = 0
solution: |
  SECRET = 37
  guesses = 0
  while True:
      guess = int(input("Guess: "))
      guesses += 1
      if guess < SECRET:
          print("Too low.")
      elif guess > SECRET:
          print("Too high.")
      else:
          print(f"Correct! You found it in {guesses} guesses.")
          break
tests: |
  def replies(answers):
      return [l.strip() for l in run_again(answers).strip().splitlines() if not l.startswith("Guess:")]
  check(replies(["50", "25", "37"]) == ["Too high.", "Too low.", "Correct! You found it in 3 guesses."], "For 50, 25, 37: Too high. / Too low. / Correct! You found it in 3 guesses.")
  check(replies(["1", "2", "99", "36", "38", "37"])[-1] == "Correct! You found it in 6 guesses.", "The count should include every guess, also the right one.")
  check(replies(["99", "37"]) == ["Too high.", "Correct! You found it in 2 guesses."], "For 99, 37: Too high. / Correct! You found it in 2 guesses.")
hints:
  - "Loop with while True:, and break when the guess is right."
  - "Each round: ask, convert, add 1 to guesses, then if/elif/else."
````

````exercise
title: Guess the number
checkpoint: true
prompt: |
  Now write the full game. The secret is `SECRET`, and the player has **7** guesses (`MAX_GUESSES`). Ask with the prompt `Guess: ` and answer each guess following the rules table at the top of this lesson.

  Write `1 guess`, not `1 guesses`. After 7 counted guesses without success, print `Out of guesses. The number was 37.` (with the real secret) and end.

  A sample game:

  ```text
  Guess: 50
  Too high.
  Guess: twenty
  That is not a number.
  Guess: 25
  Too low.
  Guess: 37
  Correct! You found it in 3 guesses.
  ```

  Use `.isdigit()` to test the answer before converting it.
stdin: ["50", "twenty", "25", "37"]
starter: |
  SECRET = 37
  MAX_GUESSES = 7

  guesses = 0
solution: |
  SECRET = 37
  MAX_GUESSES = 7

  guesses = 0
  while guesses < MAX_GUESSES:
      answer = input("Guess: ").strip()
      if not answer.isdigit():
          print("That is not a number.")
          continue
      guess = int(answer)
      if guess < 1 or guess > 100:
          print("Please guess between 1 and 100.")
          continue
      guesses += 1
      if guess < SECRET:
          print("Too low.")
      elif guess > SECRET:
          print("Too high.")
      else:
          word = "guess" if guesses == 1 else "guesses"
          print(f"Correct! You found it in {guesses} {word}.")
          break
  else:
      print(f"Out of guesses. The number was {SECRET}.")
tests: |
  import io, contextlib

  def play(answers, secret=37):
      queue = list(answers)
      buf = io.StringIO()
      def fake_input(prompt=""):
          buf.write(prompt)
          if not queue:
              raise EOFError("the game asked for more guesses than the test provides")
          v = queue.pop(0)
          buf.write(v + "\n")
          return v
      ns = {"input": fake_input}
      code = source.replace("SECRET = 37", "SECRET = {}".format(secret), 1)
      try:
          with contextlib.redirect_stdout(buf):
              exec(code, ns)
      except EOFError:
          pass
      return [l.rstrip() for l in buf.getvalue().strip().splitlines()]

  def replies(lines):
      return [l for l in lines if not l.startswith("Guess:")]

  got = replies(play(["50", "twenty", "25", "37"]))
  check(got == ["Too high.", "That is not a number.", "Too low.", "Correct! You found it in 3 guesses."], "The sample game should give: Too high. / That is not a number. / Too low. / Correct! You found it in 3 guesses.\nYour game printed:\n" + "\n".join(got))
  check(replies(play(["37"])) == ["Correct! You found it in 1 guess."], "A first-time win should print: Correct! You found it in 1 guess.")
  got = replies(play(["0", "101", "-5", "3.5", "37"]))
  check(got[:4] == ["Please guess between 1 and 100.", "Please guess between 1 and 100.", "That is not a number.", "That is not a number."], "0 and 101 are out of range; -5 and 3.5 are not whole numbers (\"-5\".isdigit() is False).")
  check(got[-1] == "Correct! You found it in 1 guess.", "Invalid answers must not count as guesses.")
  lines = play(["10", "20", "30", "40", "90", "80", "70", "36"])
  check(replies(lines)[-1] == "Out of guesses. The number was 37.", "After 7 wrong guesses the game should print: Out of guesses. The number was 37.")
  check(sum(l.startswith("Guess:") for l in lines) == 7, "The game should stop asking after 7 counted guesses.")
  check(replies(play(["50", "75", "62"], secret=62))[-1] == "Correct! You found it in 3 guesses.", "Your game should use SECRET, not the number 37 written somewhere else.")
  check(replies(play(["1", "2"], secret=99))[-1] == "Too low.", "Use SECRET for the comparisons.")
hints:
  - "Loop while guesses < MAX_GUESSES: and read one answer per round."
  - "Handle the two kinds of invalid answer first, each with continue, before adding 1 to guesses."
  - "On a correct guess, print the message and break. Choose the word with \"guess\" if guesses == 1 else \"guesses\"."
  - "Put else: on the while loop (lined up with while) for the Out of guesses message: it runs only if the loop ended without a break."
````

## Play it for real

Once your game passes the checks, replace the first line, `SECRET = 37`, with these two lines and press **Run**:

```python
import random
SECRET = random.randint(1, 100)
```

`random.randint(1, 100)` picks a whole number from 1 to 100, both included, by chance. `import random` loads Python's **random** module: a collection of ready-made tools for chance. You will learn about modules in Part 2.

On this page, type your guesses into the Program input box, one per line, before you press Run. With binary search, can you always win in seven?

```quiz
- q: "Why are invalid answers handled before `guesses += 1`?"
  options:
    - "So that typing mistakes do not use up the player's guesses"
    - "Because int() must come last"
    - "It does not matter"
  answer: 0
  explain: "The rules say invalid answers do not count, so they are handled with continue before the counter goes up."
- q: "Using binary search, what is the best first guess for a number from 1 to 100?"
  options:
    - "1"
    - "50"
    - "99"
  answer: 1
  explain: "Guessing the middle halves the possible numbers, whatever the answer."
- q: "How many guesses does binary search need at most for a number from 1 to 1,000?"
  options:
    - "10"
    - "100"
    - "500"
  answer: 0
  explain: "2¹⁰ = 1,024, which is more than 1,000. Ten halvings are enough."
- q: "When does the `else` of the game's `while` loop run?"
  options:
    - "After every wrong guess"
    - "Only when the loop ends without a break, so when the guesses run out"
    - "When the player wins"
  answer: 1
  explain: "A win ends the loop with break, which skips the loop's else. Running out of guesses ends it normally."
- q: "Why is the secret fixed at 37 in the exercise?"
  options:
    - "Because random numbers do not work in the browser"
    - "So the checks can know the right answers; they also try other secrets"
    - "Because 37 is a prime number"
  answer: 1
  explain: "A test needs to know what the program should print. A random secret would change every run."
```

## Part 1 is halfway done

Your programs can now store data, decide, and repeat. In principle, that is already enough to write **any** program a computer can run. The next two modules give you the tools to write them comfortably: **collections** to hold lots of data, and **functions** to organise your code into pieces you can reuse.
