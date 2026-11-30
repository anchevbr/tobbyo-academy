---
title: "Checkpoint: guessing game"
status: published
description: "Module 4 checkpoint: build a number-guessing game with limited attempts, hints, input validation and a proper ending."
objectives:
  - "Combine a loop, conditions and counters in a complete game"
  - "Validate input without counting invalid entries as attempts"
  - "End a loop in more than one way and report the right outcome"
---
Time to build a real game. The computer thinks of a number from 1 to 100; the player has seven guesses, and after each wrong one the game says whether to go higher or lower.

Seven guesses are always enough if you play well: halve the range each time (50, then 25 or 75, and so on). That strategy is called **binary search**, and you will meet it again as a fundamental algorithm in Part 2.

For the checks to work, the secret number is fixed in the starter code. When you have finished, you can make it random (see the end of the lesson) and play for real.

## The game

````exercise
title: Guess the number
checkpoint: true
prompt: |
  Write the game. The secret is `SECRET`, and the player has **7** guesses. Ask with the prompt `Guess: ` and respond to each answer:

  | The player types | The game prints | Counts as a guess? |
  |---|---|---|
  | something that is not a whole number | `That is not a number.` | no |
  | a number outside 1–100 | `Please guess between 1 and 100.` | no |
  | a number below the secret | `Too low.` | yes |
  | a number above the secret | `Too high.` | yes |
  | the secret | `Correct! You found it in N guesses.` and the game ends | yes |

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
  - "Loop `while guesses < MAX_GUESSES:` and read one answer per iteration."
  - "Handle the two kinds of invalid answer first, each with `continue`, before adding 1 to `guesses`."
  - "On a correct guess, print the message and `break`."
  - "Use `else:` on the while loop for the 'Out of guesses' message: it runs only if the loop ended without a break."
````

## Play it for real

Once your game passes, replace the first line with these two and press **Run**:

```python
import random
SECRET = random.randint(1, 100)
```

`random.randint(1, 100)` picks a whole number from 1 to 100, both included. `import random` loads Python's random-number **module**; you will learn about modules in Part 2. Type your guesses into the Program input box, one per line, before pressing Run. Can you always win in seven?

```quiz
- q: "Why should invalid answers be checked before `guesses += 1`?"
  options:
    - "So that typing mistakes do not use up the player's guesses"
    - "Because int() must come last"
    - "It does not matter"
  answer: 0
  explain: "The rules say invalid answers do not count, so they must be handled (with continue) before the counter is increased."
- q: "Using binary search, what is the best first guess for a number from 1 to 100?"
  options:
    - "1"
    - "50"
    - "99"
  answer: 1
  explain: "Guessing the middle halves the range whatever the answer, and 7 halvings are enough for 100 numbers (2⁷ = 128)."
```

## Part 1 is halfway done

You can now write programs that store data, decide and repeat. That is already enough to express any computation, in principle. The next two modules give you the tools to do it *comfortably*: collections to hold lots of data, and functions to organise your code.
