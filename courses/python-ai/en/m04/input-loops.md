---
title: Loops that keep asking
status: published
description: Combine while loops with input to keep asking until the answer is valid, add up values until the user types a stop word, and allow a limited number of attempts.
objectives:
  - "Keep asking until the user gives a valid answer"
  - "Read values until a stop word, keeping a running total and a count"
  - "Limit the number of attempts with a counter and a combined condition"
  - "Ask \"Play again?\" and repeat a whole program"
  - "Know what happens when a program asks for more input than it gets"
---
Think about a waiter in a café. After you order, the waiter asks: "Anything else?" If you say "a juice", they write it down and ask again: "Anything else?" They keep asking until you say "No, thank you". The waiter does not know in advance how many things you will order. Maybe one, maybe ten.

Or think about a cash machine. It asks for your PIN. If the PIN is wrong, it asks again. But not forever: after three wrong tries, it keeps the card.

Both are loops that **talk to a person**. In the last lesson, every loop counted or calculated on its own. In this lesson, the loops ask questions, and the answers decide when the loop stops. Almost every real program has loops like these.

## Asking until the answer is valid

In Module 3 you learned to check input with `if`. But an `if` checks only **once**. If the answer is wrong, the program can only complain and stop. With `while`, it can **keep asking** until the answer is right:

```python run input
rating = int(input("Rate us from 1 to 5: "))

while rating < 1 or rating > 5:
    print("Please type a number from 1 to 5.")
    rating = int(input("Rate us from 1 to 5: "))

print(f"Thank you for rating us {rating}/5.")
--- input ---
9
0
4
```

Remember: each line in the Program input box answers one `input()` call, in order. Here the "user" answers 9, then 0, then 4.

Step by step:

1. Line 1 asks the first question. The answer is 9.
2. The loop checks: is 9 outside the range 1 to 5? Yes, so the block runs. It explains the problem and asks again. The new answer is 0.
3. Back to the condition: is 0 outside the range? Yes. Explain and ask again. The new answer is 4.
4. Is 4 outside the range? No! The loop ends.
5. The last line thanks the user, with the valid rating.

Look at the shape of this program. The question is asked in **two** places:

- once **before** the loop, so that the loop has an answer to check the very first time;
- once at the **end** of the loop's block, to get a new answer for the next check.

This shape is so common that it is worth remembering: **ask, then while the answer is wrong: explain and ask again.**

And if the first answer is already valid? Then the condition is `False` straight away, the block never runs, and the user is thanked at once. Change the Program input box to just `5` and try it.

## Only digits, please

The rating program still has a weak spot: if the user types `five`, `int()` crashes with a `ValueError`. You know the fix from Module 3: keep the answer as text and check it with `.isdigit()`. Now we can put that check in a loop:

```python run input
text = input("How old are you? ")

while not text.isdigit():
    print("Please type your age using digits, like 12.")
    text = input("How old are you? ")

age = int(text)
print(f"In ten years you will be {age + 10}.")
--- input ---
twelve

12
```

The second answer here is an empty line: the user just pressed Enter. `"".isdigit()` is `False`, so that is rejected too. The program only converts the text with `int()` **after** the loop, when we know for sure it is all digits. Nothing the user types can make this program crash.

## Adding things up until "done"

Back to the waiter. A till program adds up prices until the cashier types `done`:

```python run input
total = 0
count = 0

text = input("Price (or done): ")
while text != "done":
    total += float(text)
    count += 1
    text = input("Price (or done): ")

print(f"Items: {count}")
print(f"Total: €{total:.2f}")
--- input ---
2.50
4.20
1.30
done
```

The word `done` is not a price; it is a signal that means "stop now". A special value like this, which marks the end of the input, is called a **sentinel**. (A sentinel is a guard who stands watch, waiting for a signal.)

Two variables are updated in every round:

- `total` is a **running total**: it starts at 0, and each price is added to it, like a till adding up your shopping.
- `count` **counts** the rounds, so at the end we know how many prices were typed.

Here is the trace table for the inputs above:

| Round | `text` | `total` after | `count` after |
|---|---|---|---|
| (before) | `"2.50"` | 0 | 0 |
| 1 | `"4.20"` | 2.50 | 1 |
| 2 | `"1.30"` | 6.70 | 2 |
| 3 | `"done"` | 8.00 | 3 |

The `text` column shows the answer that is read at the end of each round. After round 3, `text` is `"done"`, so the condition `text != "done"` is `False` and the loop stops.

Notice that `done` is never added to the total. That is because of the shape again: the new answer is read at the **end** of the block, and checked by the condition **before** it is used.

### What if the user types done straight away?

Then `total` and `count` are still 0, and the program prints `Items: 0` and `Total: €0.00`. That is correct! A good loop handles the "nothing at all" case without any extra code. But be careful if you calculate an **average**: total ÷ count would be 0 ÷ 0, which is a `ZeroDivisionError`. Check `count > 0` first, as you learned in Module 3.

## A limited number of attempts

A cash machine allows three tries. So the loop needs **two** reasons to stop: the PIN is right, **or** the tries are used up. In other words, it keeps going while the PIN is wrong **and** there are tries left:

```python run input
PIN = "2468"
attempts = 1
guess = input("PIN: ")

while guess != PIN and attempts < 3:
    print("Wrong PIN.")
    attempts += 1
    guess = input("PIN: ")

if guess == PIN:
    print("Welcome!")
else:
    print("Wrong PIN. Your card is blocked.")
--- input ---
1111
2468
```

`attempts` counts the questions asked so far. After the loop, we do not know **why** it stopped: was the PIN right, or did the attempts run out? So we ask with an `if`. Try the Program input box with three wrong PINs, then with the right one first.

Follow it with three wrong answers, `1111`, `2222`, `3333`:

| Check | `guess` | `attempts` | `guess != PIN` | `attempts < 3` | Loop again? |
|---|---|---|---|---|---|
| 1 | `"1111"` | 1 | `True` | `True` | yes |
| 2 | `"2222"` | 2 | `True` | `True` | yes |
| 3 | `"3333"` | 3 | `True` | `False` | no |

After the third answer, `attempts < 3` is `False`, so the loop stops, even though the PIN is still wrong. The `if` after the loop then blocks the card. The program asked exactly three times.

## Play again?

A loop can repeat a whole program. Many games end with "Play again?":

```python run input
again = "y"

while again == "y":
    name = input("Your name: ")
    print(f"Hello, {name}! Welcome to the game.")
    again = input("Play again? (y/n): ").strip().lower()

print("Thanks for playing!")
--- input ---
Ken
y
Lucy
n
```

`again` starts as `"y"` so that the game runs at least once. At the end of each round, the user decides whether there is another one.

## Running out of input

On this page, the Program input box plays the part of the user. What if the program asks more questions than there are lines in the box? Then there is nobody left to answer, and Python stops with an **EOFError** (EOF means "end of file": the end of the input). If you see it, add more lines to the box, or check whether your loop stops when it should.

## Common mistakes

**Asking only before the loop.** If the block never asks again, the answer never changes, and you get an infinite loop. Ask at the end of the block too.

**Asking only inside the loop.** If there is no question before the loop, the condition has nothing to check the first time, and you get a `NameError`. Ask before the loop too.

**Using the sentinel as a value.** If you add to the total before checking for `done`, the program tries `float("done")` and crashes. Keep the shape: ask at the end of the block, check in the condition.

**Converting too early.** `int(input())` crashes on bad input before the loop can help. Keep the text, check it in the loop, and convert after the loop.

**Forgetting to count the attempts.** Without `attempts += 1`, the limit is never reached.

## Your turn

```exercise
title: Rate us
prompt: |
  Ask `Rate us from 1 to 5: ` and convert the answer to a whole number. While the rating is not from 1 to 5, print `Please type a number from 1 to 5.` and ask again. Then print, for example, `Thank you for rating us 4/5.`
stdin: ["9", "0", "4"]
starter: |
  rating = int(input("Rate us from 1 to 5: "))
  print(f"Thank you for rating us {rating}/5.")
solution: |
  rating = int(input("Rate us from 1 to 5: "))
  while rating < 1 or rating > 5:
      print("Please type a number from 1 to 5.")
      rating = int(input("Rate us from 1 to 5: "))
  print(f"Thank you for rating us {rating}/5.")
tests: |
  def replies(answers):
      return [l.strip() for l in run_again(answers).strip().splitlines() if not l.startswith("Rate us")]
  bad = "Please type a number from 1 to 5."
  check(replies(["9", "0", "4"]) == [bad, bad, "Thank you for rating us 4/5."], "For the answers 9, 0, 4 the program should reject 9 and 0, then thank the user for 4/5.")
  check(replies(["5"]) == ["Thank you for rating us 5/5."], "A valid first answer should be accepted straight away.")
  check(replies(["1"]) == ["Thank you for rating us 1/5."], "1 is a valid rating.")
  check(replies(["6", "-2", "100", "3"]) == [bad, bad, bad, "Thank you for rating us 3/5."], "6, -2 and 100 are not from 1 to 5.")
hints:
  - "The loop runs while the rating is wrong: while rating < 1 or rating > 5:"
  - "Inside the loop: print the message, then ask again with the same prompt."
```

```exercise
title: Digits only
prompt: |
  Ask `How many players? ` and keep the answer as text. While the answer is not made of digits only, print `Please type a number using digits.` and ask again. Then convert it and print, for example, `Starting a game for 4 players.`
stdin: ["four", "", "4"]
starter: |
  players = int(input("How many players? "))
  print(f"Starting a game for {players} players.")
solution: |
  text = input("How many players? ")
  while not text.isdigit():
      print("Please type a number using digits.")
      text = input("How many players? ")
  players = int(text)
  print(f"Starting a game for {players} players.")
tests: |
  def replies(answers):
      return [l.strip() for l in run_again(answers).strip().splitlines() if not l.startswith("How many")]
  bad = "Please type a number using digits."
  check(replies(["four", "", "4"]) == [bad, bad, "Starting a game for 4 players."], "For the answers 'four', '' and '4', the program should reject the first two, then start a game for 4 players.")
  check(replies(["2"]) == ["Starting a game for 2 players."], "A valid first answer should be accepted straight away.")
  check(replies(["-3", "2.5", "10"]) == [bad, bad, "Starting a game for 10 players."], "-3 and 2.5 are not made of digits only.")
hints:
  - "Keep the answer as text: text = input(\"How many players? \")"
  - "Loop while not text.isdigit(): explain, then ask again."
  - "Convert with int(text) after the loop, when it is safe."
```

```exercise
title: Till total
prompt: |
  Ask `Price (or done): ` again and again, until the answer is `done`. Add up the prices and count them. Then print two lines:

  `Items: 3` and `Total: €8.00`

  If the first answer is already `done`, the program prints `Items: 0` and `Total: €0.00`.
stdin: ["2.50", "4.20", "1.30", "done"]
starter: |
  total = 0
  count = 0
solution: |
  total = 0
  count = 0
  text = input("Price (or done): ")
  while text != "done":
      total += float(text)
      count += 1
      text = input("Price (or done): ")
  print(f"Items: {count}")
  print(f"Total: €{total:.2f}")
tests: |
  def tail(answers):
      return [l.strip() for l in run_again(answers).strip().splitlines()][-2:]
  check(tail(["2.50", "4.20", "1.30", "done"]) == ["Items: 3", "Total: €8.00"], "For 2.50, 4.20 and 1.30 the program should end with: Items: 3 / Total: €8.00")
  check(tail(["done"]) == ["Items: 0", "Total: €0.00"], "When the first answer is done, it should print Items: 0 and Total: €0.00.")
  check(tail(["10", "done"]) == ["Items: 1", "Total: €10.00"], "For one price of 10, it should print Items: 1 and Total: €10.00.")
  check(tail(["0.10", "0.20", "0.30", "0.40", "done"]) == ["Items: 4", "Total: €1.00"], "For 0.10, 0.20, 0.30 and 0.40 the total is €1.00.")
hints:
  - "Ask once before the loop, and once at the end of the loop's block."
  - "The loop runs while text != \"done\"."
  - "Inside: total += float(text) and count += 1, then ask again."
```

```exercise
title: PIN with three attempts
prompt: |
  The correct PIN is `2468`. Ask `PIN: ` at most **three** times. After each wrong answer that still leaves another try, print `Wrong PIN.` If the right PIN is typed, print `Welcome!` If all three tries are wrong, print `Wrong PIN. Your card is blocked.` and do not ask again.
stdin: ["1111", "2468"]
starter: |
  PIN = "2468"
  guess = input("PIN: ")
solution: |
  PIN = "2468"
  attempts = 1
  guess = input("PIN: ")
  while guess != PIN and attempts < 3:
      print("Wrong PIN.")
      attempts += 1
      guess = input("PIN: ")
  if guess == PIN:
      print("Welcome!")
  else:
      print("Wrong PIN. Your card is blocked.")
tests: |
  def play(answers):
      lines = [l.strip() for l in run_again(answers).strip().splitlines()]
      asked = sum(l.startswith("PIN:") for l in lines)
      return asked, [l for l in lines if not l.startswith("PIN:")]
  check(play(["2468"]) == (1, ["Welcome!"]), "The right PIN first time should print only Welcome!")
  check(play(["1111", "2468"]) == (2, ["Wrong PIN.", "Welcome!"]), "For 1111 then 2468: Wrong PIN. then Welcome!")
  check(play(["1", "2", "2468"]) == (3, ["Wrong PIN.", "Wrong PIN.", "Welcome!"]), "The right PIN on the third try should still be accepted.")
  asked, said = play(["1", "2", "3", "2468"])
  check(asked == 3, "The program should ask at most three times. It asked {} times.".format(asked))
  check(said == ["Wrong PIN.", "Wrong PIN.", "Wrong PIN. Your card is blocked."], "After three wrong tries: Wrong PIN. twice, then Wrong PIN. Your card is blocked.")
hints:
  - "Count the questions: attempts = 1 after the first one."
  - "Keep going while guess != PIN and attempts < 3. Inside: print Wrong PIN., add 1 to attempts, ask again."
  - "After the loop, use if guess == PIN: to decide between Welcome! and the blocked message."
```

```quiz
- q: "In an \"ask until valid\" loop, where is the question asked?"
  options:
    - "Only before the loop"
    - "Only inside the loop"
    - "Before the loop, and again at the end of the loop's block"
  answer: 2
  explain: "The first question gives the condition something to check. The question inside gets a new answer for the next check."
- q: "What is a sentinel?"
  options:
    - "A special value, like done, that tells a loop to stop"
    - "The first value typed by the user"
    - "A kind of error"
  answer: 0
  explain: "A sentinel is not real data. It marks the end of the input."
- q: "A cash machine loop is `while guess != PIN and attempts < 3:`. When does it stop?"
  options:
    - "Only when the PIN is right"
    - "When the PIN is right, or when the attempts reach 3"
    - "Only after 3 attempts"
  answer: 1
  explain: "The loop continues only while both parts are True. As soon as one is False, it stops."
- q: "A program asks for input 4 times, but the Program input box has 3 lines. What happens?"
  options:
    - "The fourth answer is empty"
    - "Python stops with an EOFError"
    - "The first answer is used again"
  answer: 1
  explain: "There is no more input to read, so input() raises an EOFError."
- q: "In the till program, why is `done` never added to the total?"
  options:
    - "float() ignores words"
    - "The new answer is checked by the loop's condition before it is used"
    - "Python skips the last round"
  answer: 1
  explain: "The answer is read at the end of the block. When it is done, the condition is False, so the block never uses it."
```

## Key ideas

- A loop with `input()` keeps talking to the user until a condition says stop.
- **Ask until valid**: ask before the loop; while the answer is wrong, explain and ask again.
- Keep answers as text and check them with `.isdigit()` before converting, so nothing can crash the program.
- A **sentinel** like `done` marks the end of the input. Check for it in the loop's condition, before using the value.
- A **running total** and a **count** grow in every round.
- To limit attempts, count them and stop when the answer is right **or** the attempts are used up.
- Asking for more input than the box has gives an **EOFError**.

## New words

- **Sentinel**: a special value, like `done` or `0`, that marks the end of the input.
- **Running total**: a variable that starts at 0 and has each new value added to it.
- **Attempt**: one try at giving the right answer.
- **EOFError**: Python's error when a program asks for input but there is no more ("end of file").
