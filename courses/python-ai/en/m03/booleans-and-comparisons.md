---
title: True, False and comparisons
status: published
description: Meet True and False, ask yes-or-no questions with the six comparison operators, check ranges, and compare text the way Python does.
objectives:
  - "Explain what the values True and False are, and what the type bool means"
  - "Use the six comparison operators: ==, !=, <, >, <= and >="
  - "Turn everyday phrases like \"at least\" and \"under\" into the right operator"
  - "Check whether a value is inside a range with a chained comparison"
  - "Compare strings, and know why \"Apple\" and \"apple\" are different"
---
Every day you answer yes-or-no questions without even noticing. Is it raining? Is the shop open? Am I tall enough for this ride? Do I have enough money for an ice cream?

Programs need to ask questions like these too. A game asks: has the player run out of lives? A shop asks: is the basket over €50, so delivery is free? A phone asks: is the battery below 20%, so it should show a warning?

In this module, your programs learn to **make decisions**. And every decision starts with a yes-or-no question. This lesson is about asking those questions.

## True and False

In Python, the answer to a yes-or-no question is one of two special values: **`True`** (yes) or **`False`** (no).

```python run
print(True)
print(False)
print(type(True).__name__)
```

The type of `True` and `False` is **`bool`**, short for **Boolean**. It is named after George Boole, a mathematician who lived about 200 years ago and wrote down the rules for calculating with "true" and "false". He could not have known it, but his ideas became the base of every computer.

A `bool` is the simplest type of all: there are only two possible values. Compare that with an `int`, which can be any whole number, or a `str`, which can be any text.

Two details matter:

- `True` and `False` start with a **capital letter**. `true` is just an unknown name to Python.
- They have **no quotation marks**. `"True"` with quotes is a string of four letters, not the value `True`.

```python run
print(type(True).__name__)
print(type("True").__name__)
```

## Asking a question: comparisons

A **comparison** compares two values and answers with `True` or `False`. The symbol in the middle is called a **comparison operator**.

```python run
print(5 > 3)
print(5 < 3)
```

Read `5 > 3` as a question: "Is 5 greater than 3?" Python answers `True`. Then "Is 5 less than 3?" gets `False`.

Python has six comparison operators. You know most of them from maths lessons, but some are typed differently, because a keyboard has no `≤` or `≠` key:

| Python | In maths | Question it asks | Example | Answer |
|---|---|---|---|---|
| `==` | = | Are they equal? | `7 == 7` | `True` |
| `!=` | ≠ | Are they different? | `7 != 7` | `False` |
| `<` | < | Is the left one smaller? | `3 < 8` | `True` |
| `>` | > | Is the left one bigger? | `3 > 8` | `False` |
| `<=` | ≤ | Is the left one smaller, or equal? | `4 <= 4` | `True` |
| `>=` | ≥ | Is the left one bigger, or equal? | `4 >= 5` | `False` |

A trick to remember `<` and `>`: the wide, open side faces the bigger number, like a hungry mouth that wants to eat the bigger meal. In `3 < 8`, the open side faces 8.

For `<=` and `>=`, the `=` always comes **second**. You say "less than or equal", so you type `<` then `=`.

Run the full set and check each answer against the table:

```python run
print(7 == 7)
print(7 != 7)
print(3 < 8)
print(3 > 8)
print(4 <= 4)
print(4 >= 5)
```

## One equals sign or two?

This is the most important detail of the lesson, so let us take it slowly.

- **One** equals sign, `=`, is **assignment**: it **puts** a value into a variable. `age = 12` means "put 12 into the box called age".
- **Two** equals signs, `==`, is **comparison**: it **asks** whether two values are the same. `age == 12` means "is the value in the box equal to 12?"

```python run
age = 12           # put 12 into age
print(age == 12)   # ask: is age equal to 12?
print(age == 13)   # ask: is age equal to 13?
```

A way to remember it: `=` is a **command** ("make it so"), `==` is a **question** ("is it so?"). Asking a question never changes anything: after `age == 13`, `age` is still 12.

## "At least", "more than", "under": choosing the operator

Rules in everyday life are written in words. To turn them into code, you must choose the right operator, and the small words matter a lot.

Take a ride at a funfair with a sign: **"You must be at least 120 cm tall."** Is a child of exactly 120 cm allowed? Yes! "At least 120" includes 120 itself. So the question is `height >= 120`.

Now a different sign: **"Only for children under 120 cm."** Can a child of exactly 120 cm go in? No. "Under 120" means smaller than 120, and 120 is not smaller than 120. So the question is `height < 120`.

Here are the phrases you will meet again and again:

| Words | Includes the number itself? | Python |
|---|---|---|
| more than 120, over 120 | no | `height > 120` |
| at least 120, 120 or more | yes | `height >= 120` |
| less than 120, under 120 | no | `height < 120` |
| at most 120, no more than 120 | yes | `height <= 120` |
| exactly 120 | yes | `height == 120` |
| not 120 | no | `height != 120` |

Picture a number line with 120 in the middle. For `>` and `<`, the number 120 itself is **left out**. For `>=` and `<=`, the number 120 is **let in**. The numbers right at the border, like 120 here, are called the **edges**, and they are where most mistakes happen. Always ask yourself: "What should happen at exactly the edge?"

```python run
height = 120
print(height >= 120)   # at least 120: allowed
print(height > 120)    # more than 120: not allowed
```

Change `height` to 119, then to 121, and run it again. Watch how the answers change.

## Keeping the answer in a variable

A comparison gives back a value, `True` or `False`, just like `3 + 4` gives back `7`. So you can store the answer in a variable:

```python run
height = 132
can_ride = height >= 120
print(can_ride)
```

Step by step, this is what Python does:

1. Line 1 puts `132` into `height`.
2. On line 2, Python first works out the right side: is 132 at least 120? Yes, so the right side becomes `True`.
3. Then the `=` puts `True` into `can_ride`.
4. Line 3 prints `True`.

Programmers like to start the names of such variables with `is_`, `has_` or `can_`: `is_raining`, `has_ticket`, `can_ride`. When you read `if can_ride` later, it sounds just like a sentence.

## Calculating, then comparing

You can compare the results of calculations. Python always does the maths **first**, and compares **after**:

```python run
price = 12.50
quantity = 4
print(price * quantity > 50)
```

Python works out `12.50 * 4`, which is `50.0`. Then it asks: is 50.0 more than 50? No, it is exactly 50. So the answer is `False`. If the shop gives free delivery for orders **over** €50, this order just misses it. If the rule were "€50 or more", you would need `>=`, and the answer would be `True`.

Another example: is a number **even**? A number is even when it can be shared between 2 people with nothing left over. You met the remainder operator `%` in Module 1, so the question is: is the remainder after dividing by 2 equal to 0?

```python run
number = 14
print(number % 2 == 0)
```

Python works out `14 % 2`, which is `0`, then asks: is 0 equal to 0? `True`. Try 15.

## Ranges: is it between two numbers?

Many questions are about a **range**: is a value between two other values? Is the room temperature comfortable, between 18 and 24 degrees? Is a test score between 0 and 100?

In maths you might write 18 ≤ t ≤ 24. Python lets you write it almost the same way, which is called a **chained comparison**:

```python run
temperature = 21
print(18 <= temperature <= 24)
```

Read it as: "Is 18 less than or equal to the temperature, **and** is the temperature less than or equal to 24?" Both parts must be true. For 21, both are true, so the answer is `True`. Try 17, 18, 24 and 25.

You can mix the operators to include one edge and leave out the other. A clock shows hours from 0 to 23, so 24 is not a valid hour:

```python run
hour = 24
print(0 <= hour < 24)
```

0 is included (`<=`), 24 is not (`<`). So `0 <= hour < 24` is `False` for 24, and `True` for 0 up to 23.

## Comparing text

Comparisons also work with strings. With `==` and `!=`, Python checks whether two strings are **exactly** the same, character by character:

```python run
print("pizza" == "pizza")
print("pizza" == "Pizza")
print("pizza" == "pizza ")
```

Only the first answer is `True`. For Python, a capital `P` is a different character from a small `p`, and a space at the end is a character too. To a computer, "almost the same" is simply "different".

This matters when people type answers. If you ask "Do you like pizza?" someone might type `Yes`, `yes`, `YES` or ` yes`. The fix is what you learned in Module 2: tidy the text before you compare it, with `.strip()` and `.lower()`:

```python run
answer = "  YES "
print(answer == "yes")
print(answer.strip().lower() == "yes")
```

### Alphabetical order

`<` and `>` compare strings in **alphabetical order**, like words in a dictionary. "Smaller" means "comes first":

```python run
print("apple" < "banana")
print("cat" < "car")
```

`"apple"` comes before `"banana"`, so the first answer is `True`. For `"cat"` and `"car"`, the first two letters are the same; then Python compares `t` with `r`. `r` comes first in the alphabet, so `"car"` is smaller, and `"cat" < "car"` is `False`.

There is one surprise. Inside the computer, every character has a number, and the capital letters all have **smaller** numbers than the small letters. So every capital comes before every small letter:

```python run
print("Zebra" < "apple")
print("zebra" < "apple")
```

`"Zebra"` comes before `"apple"`, because capital Z comes before small a! If you want dictionary order no matter the capitals, compare the `.lower()` versions.

## Comparing numbers with text

What happens if you compare a number with a string?

```python run error
print(3 < "4")
```

Python stops with a **TypeError**: `'<' not supported between instances of 'int' and 'str'`. In plain words: "I do not know how to decide whether a number is smaller than some text." It is like asking whether 3 is smaller than a banana.

With `==` there is no error, but the answer is always `False`, because a number and a string are never the same thing:

```python run
print(5 == "5")
```

This is where the lesson about `input()` comes back. `input()` always gives a string, so you must convert the answer before comparing it with a number:

```python run input error
age = input("How old are you? ")
print(age >= 12)
--- input ---
13
```

The fix is `age = int(input("How old are you? "))`, as in Module 2.

## Common mistakes

**One equals sign instead of two.** `age = 12` does not ask anything: it **changes** `age` to 12. To ask whether `age` is 12, use `age == 12`. (In the next lesson you will see that Python stops with a `SyntaxError` if you use `=` where a question belongs.)

**Writing `true` or `"True"`.** The values are `True` and `False`, with a capital letter and no quotes. `true` gives a `NameError`, and `"True"` is just text.

**The symbols in the wrong order.** It is `>=` and `<=`, never `=>` or `=<`. Say it out loud: "greater than, or equal".

**Choosing the wrong edge.** "At least 18" is `>= 18`; "over 18" is `> 18`. Test with the edge itself: what should happen at exactly 18?

**Forgetting to convert input.** Comparing the string from `input()` with a number gives a `TypeError`. Convert it with `int()` or `float()` first.

## Your turn

```exercise
title: Tall enough?
prompt: |
  A ride at a funfair has a sign: "You must be at least 120 cm tall." Given `height = 132`, create a variable `can_ride` that is `True` when the person is tall enough, and print it.

  The checks also try other heights, including exactly 120.
starter: |
  height = 132
solution: |
  height = 132
  can_ride = height >= 120
  print(can_ride)
tests: |
  check(defined("can_ride"), "Create a variable called can_ride.")
  check(can_ride is True, "With a height of 132, can_ride should be True.")
  check(output.strip() == "True", "Print can_ride.")
  for h, want in [(120, True), (119, False), (150, True), (90, False)]:
      trial = {}
      exec(source.replace("height = 132", "height = {}".format(h)), trial)
      check(trial.get("can_ride") is want, "With a height of {}, can_ride should be {}. Is the edge, 120, included?".format(h, want))
hints:
  - "\"At least 120\" includes 120 itself."
  - "can_ride = height >= 120"
```

```exercise
title: Boarding check
prompt: |
  A flight closes boarding 20 minutes before departure. Given `minutes_to_departure = 25`, create a variable `can_board` that is `True` when there are **more than** 20 minutes left, and print it.

  Then change the starting value to 20 and run it again: `can_board` should become `False`.
starter: |
  minutes_to_departure = 25
solution: |
  minutes_to_departure = 25
  can_board = minutes_to_departure > 20
  print(can_board)
tests: |
  check(defined("can_board"), "Create a variable called can_board.")
  check(can_board is True, "With 25 minutes left, can_board should be True.")
  check(output.strip() == "True", "Print can_board.")
  trial = {}
  exec(source.replace("minutes_to_departure = 25", "minutes_to_departure = 20"), trial)
  check(trial.get("can_board") is False, "With exactly 20 minutes left, can_board should be False: boarding needs more than 20.")
hints:
  - "\"More than 20\" does not include 20 itself."
  - "can_board = minutes_to_departure > 20"
```

```exercise
title: A comfortable room
prompt: |
  A room is comfortable when the temperature is between 18 and 24 degrees, **both included**. Given `temperature = 21`, create `is_comfortable` with **one chained comparison** and print it.
starter: |
  temperature = 21
solution: |
  temperature = 21
  is_comfortable = 18 <= temperature <= 24
  print(is_comfortable)
tests: |
  check(defined("is_comfortable") and is_comfortable is True, "At 21 degrees, is_comfortable should be True.")
  check(output.strip() == "True", "Print is_comfortable.")
  for t, want in [(18, True), (24, True), (17, False), (25, False), (17.5, False), (23.9, True)]:
      trial = {}
      exec(source.replace("temperature = 21", "temperature = {}".format(t)), trial)
      check(trial.get("is_comfortable") is want, "At {} degrees, is_comfortable should be {}.".format(t, want))
hints:
  - "Both edges are included, so use <= on both sides."
  - "is_comfortable = 18 <= temperature <= 24"
```

```exercise
title: New password rules
prompt: |
  A sign-up form has `password` and `confirm` (the password typed a second time). Create two variables and print them on separate lines:

  - `long_enough`: `True` if the password has at least 12 characters;
  - `matches`: `True` if the two entries are exactly the same.
starter: |
  password = "sunny-garden-seven"
  confirm = "sunny-garden-sevne"
solution: |
  password = "sunny-garden-seven"
  confirm = "sunny-garden-sevne"
  long_enough = len(password) >= 12
  matches = password == confirm
  print(long_enough)
  print(matches)
tests: |
  check(defined("long_enough") and long_enough is True, "long_enough should be True: the password has 18 characters.")
  check(defined("matches") and matches is False, "matches should be False: look closely at the end of the two strings.")
  check(output_lines == ["True", "False"], "Print long_enough, then matches.")
  check("len(" in source, "Use len() to count the characters.")
hints:
  - "len(password) gives the number of characters. At least 12 means >= 12."
  - "== compares two strings exactly, character by character."
```

```exercise
title: Same answer?
prompt: |
  Two friends answer the quiz question "What is the capital of Japan?". Their answers are in `first` and `second`. Create a variable `same` that is `True` when the two answers are the same word, **ignoring capitals and spaces around the words**, and print it.
starter: |
  first = "  Tokyo"
  second = "TOKYO "
solution: |
  first = "  Tokyo"
  second = "TOKYO "
  same = first.strip().lower() == second.strip().lower()
  print(same)
tests: |
  check(defined("same") and same is True, "\"  Tokyo\" and \"TOKYO \" are the same answer, so same should be True.")
  check(output.strip() == "True", "Print same.")
  trial = {}
  exec(source.replace('second = "TOKYO "', 'second = "Kyoto"'), trial)
  check(trial.get("same") is False, "\"  Tokyo\" and \"Kyoto\" are different answers, so same should be False.")
hints:
  - "Tidy both strings the same way before you compare them."
  - ".strip() removes spaces at the ends, .lower() makes every letter small."
  - "same = first.strip().lower() == second.strip().lower()"
```

```quiz
- q: "What is the value of `3 != 4`?"
  options:
    - "`True`"
    - "`False`"
    - "`-1`"
  answer: 0
  explain: "!= asks \"are they different?\", and 3 is indeed different from 4."
- q: "Which line *asks* whether `x` equals 10?"
  options:
    - "`x = 10`"
    - "`x == 10`"
    - "`x => 10`"
  answer: 1
  explain: "== asks a question; = puts a value into a variable."
- q: "A sign says \"Free entry for children under 6\". Which comparison is right?"
  options:
    - "`age <= 6`"
    - "`age < 6`"
    - "`age > 6`"
  answer: 1
  explain: "\"Under 6\" means smaller than 6. A child of exactly 6 is not under 6, so 6 is left out: <."
- q: "What does `\"Python\" == \"python\"` give?"
  options:
    - "`True`"
    - "`False`"
  answer: 1
  explain: "For Python, a capital P and a small p are different characters. Compare the .lower() versions if capitals should not matter."
- q: "Which expression checks that `n` is between 1 and 10, with 1 and 10 included?"
  options:
    - "`1 < n < 10`"
    - "`1 <= n <= 10`"
    - "`n >= 1 <= 10`"
  answer: 1
  explain: "<= on both sides lets both edges in."
- q: "What does `print(5 == \"5\")` show?"
  options:
    - "`True`"
    - "`False`"
    - "A TypeError"
  answer: 1
  explain: "A number and a string are never equal. With == there is no error, just False. With < or > you would get a TypeError."
```

## Key ideas

- A yes-or-no answer in Python is `True` or `False`. Their type is `bool`.
- The six comparison operators are `==`, `!=`, `<`, `>`, `<=` and `>=`. Each gives `True` or `False`.
- `=` puts a value into a variable; `==` asks whether two values are equal.
- Choose the operator from the words: "at least" is `>=`, "more than" is `>`, "under" is `<`, "at most" is `<=`. Always test the edge.
- A chained comparison like `18 <= t <= 24` checks a range.
- Strings are compared exactly, character by character. Tidy them with `.strip().lower()` first if capitals and spaces should not matter.
- Convert input to a number before comparing it with a number.

## New words

- **Boolean (`bool`)**: the type with only two values, `True` and `False`.
- **Comparison**: an expression that compares two values and gives `True` or `False`, like `5 > 3`.
- **Comparison operator**: the symbol in a comparison: `==`, `!=`, `<`, `>`, `<=` or `>=`.
- **Edge**: the value right at the border of a rule, like exactly 120 in "at least 120 cm". Edges are where most mistakes hide.
- **Range**: all the values between a smallest and a largest value.
- **Chained comparison**: two comparisons written together, like `18 <= t <= 24`.
