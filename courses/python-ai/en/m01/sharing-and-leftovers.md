---
title: Sharing and leftovers
status: published
description: Share things out fairly with //, find what is left over with %, turn minutes into hours, tell odd from even numbers, and multiply a number by itself with **.
objectives:
  - "Use // to find how many whole times one number fits into another"
  - "Use % to find what is left over"
  - "Turn minutes into hours and minutes, and tell odd numbers from even ones"
  - "Use ** for powers, such as squares and doubling"
  - "Know where //, % and ** fit in the order of operations"
---
In the last lesson, `/` always gave an exact answer, often with a decimal: `18 / 4` is `4.5`. But many everyday questions do not want a decimal. You cannot give a friend four and a half sweets, or catch 2.25 buses. You want to know **how many whole ones** and **how many are left over**.

Python has two operators for exactly this: `//` and `%`. And a third one, `**`, for multiplying a number by itself again and again.

## Sharing sweets

You have **17 sweets** and **5 friends**. You want to give every friend the same number of sweets. How many does each friend get, and how many are left over?

Let us do it by hand first. Give the sweets out one round at a time, one sweet to each friend per round:

- After round 1, you have given 5 sweets. 12 are left.
- After round 2, you have given 10 sweets. 7 are left.
- After round 3, you have given 15 sweets. 2 are left.
- You cannot do another round: 2 sweets are not enough for 5 friends.

So each friend gets **3** sweets, and **2** are left over. You can write this as:

> 17 = 5 × 3 + 2

Seventeen is five friends times three sweets each, plus two left over. Now let Python do the same:

```python run
print(17 // 5)   # how many sweets each friend gets
print(17 % 5)    # how many sweets are left over
```

- `//` is called **floor division** or **whole-number division**. It answers: "How many **whole** times does 5 fit into 17?" The answer is `3`.
- `%` is called **modulo** or **remainder**. It answers: "After that, what is **left over**?" The answer is `2`.

Notice that `//` gives a whole number, `3`, not `3.4`. It throws away the part after the decimal point. And `%` gives what was thrown away, as a whole number of sweets.

The two operators always work as a pair. For any two whole numbers, the first number is always equal to: the second number × the `//` answer + the `%` answer. Check it for the sweets: 5 × 3 + 2 = 17.

## / and // side by side

Compare the two kinds of division on the same numbers:

```python run
print(17 / 5)    # exact division: 3.4
print(17 // 5)   # whole-number division: 3
print(17 % 5)    # remainder: 2
```

Use `/` when you want the exact amount, like sharing money: €17 shared between 5 friends is €3.40 each. Use `//` and `%` when the things cannot be cut into pieces, like sweets, people or buses.

## When there is nothing left over

If the sharing works out perfectly, the remainder is `0`:

```python run
print(20 // 5)   # 4 each
print(20 % 5)    # nothing left over
```

A remainder of 0 means the second number **divides** the first one exactly. Remember that, because you will use it in a moment to find even numbers.

## Turning minutes into hours

A film lasts **135 minutes**. How long is that in hours and minutes?

There are 60 minutes in an hour. So the question is: how many whole hours fit into 135 minutes, and how many minutes are left over? That is exactly the sweets question, with minutes instead of sweets and hours instead of friends:

- 60 fits into 135 **two** whole times (2 × 60 = 120).
- 135 − 120 = **15** minutes are left over.

So the film lasts 2 hours and 15 minutes. In Python:

```python run
print("Hours:", 135 // 60)
print("Minutes:", 135 % 60)
```

The same trick works for any units. How many whole weeks and extra days are 100 days?

```python run
print("Weeks:", 100 // 7)
print("Days:", 100 % 7)
```

100 days is 14 weeks and 2 days, because 7 × 14 + 2 = 100.

## Packing eggs into boxes

A farm has **23 eggs**. An egg box holds **6 eggs**. How many boxes can be filled completely, and how many eggs are left over?

```python run
print("Full boxes:", 23 // 6)
print("Eggs left over:", 23 % 6)
```

3 full boxes (18 eggs) and 5 eggs left over. If the farm wants to pack every egg, it needs one more box for the last 5: 4 boxes in total. Later in the course you will learn how a program can make that decision by itself.

## Odd and even numbers

An **even** number can be split into pairs with nothing left over: 2, 4, 6, 8... An **odd** number always has one left over: 1, 3, 5, 7...

Think of socks. With 8 socks you can make 4 pairs. With 9 socks you make 4 pairs and one sock is left alone.

So to find out if a number is even or odd, share it into pairs and look at the remainder, with `% 2`:

```python run
print(8 % 2)    # 0: eight is even
print(9 % 2)    # 1: nine is odd
print(1000 % 2) # 0: even
print(777 % 2)  # 1: odd
```

The rule is simple: **if `number % 2` is 0, the number is even; if it is 1, the number is odd.** Programmers use this trick all the time, for example to colour every second row of a table differently.

## Clock arithmetic

It is **9 o'clock**. What time will it be **5 hours** later?

9 + 5 = 14, but a 12-hour clock does not show 14. It goes round: after 12 it starts again at 1. The `%` operator does this "going round" for you:

```python run
print((9 + 5) % 12)
```

The answer is `2`: 2 o'clock. You can think of it as sharing 14 hours into whole rounds of the clock (12 hours) and keeping what is left over: 2 hours.

With a 24-hour clock, use `% 24`. A train leaves at 22:00 and the trip takes 5 hours. It arrives at:

```python run
print((22 + 5) % 24)
```

`3`, so 03:00 in the morning. This is why `%` is sometimes called **clock arithmetic**.

## Powers: multiplying a number by itself

The last new operator is the double star `**`. It means **to the power of**: multiply a number by itself several times.

`2 ** 3` means 2 × 2 × 2 = 8. The first number is what you multiply; the second number says how many of them to multiply together.

```python run
print(2 ** 3)    # 2 × 2 × 2 = 8
print(5 ** 2)    # 5 × 5 = 25
print(10 ** 3)   # 10 × 10 × 10 = 1000
```

### Squares

A number to the power of 2 is called its **square**, because it gives the area of a square. A square room that is 4 metres long on each side has a floor area of 4 × 4 = 16 square metres:

```python run
print("Floor area:", 4 ** 2)
```

### Doubling

Powers of 2 grow surprisingly fast. Imagine a story: a magic plant doubles in size every day. On day 1 it is 2 cm tall, on day 2 it is 4 cm, on day 3 it is 8 cm, and so on. On day 10, how tall is it?

```python run
print(2 ** 10)
print(2 ** 20)
```

On day 10 the plant is 1024 cm tall, more than 10 metres. On day 20 it would be over a million centimetres, which is more than 10 kilometres! Doubling again and again grows very quickly. You will meet this idea again when we talk about how fast programs are, and about how computers store numbers.

## The full order of operations

Now that you know all the operators, here is the complete order that Python follows, from first to last:

1. **Brackets**: `( )`
2. **Powers**: `**`
3. **Multiplication and all kinds of division**: `*`, `/`, `//`, `%` (from left to right)
4. **Addition and subtraction**: `+`, `-` (from left to right)

Let us work out `2 + 3 * 4 ** 2` step by step, exactly as Python does:

1. There are no brackets.
2. Powers first: `4 ** 2` is `16`. The sum becomes `2 + 3 * 16`.
3. Then multiplication: `3 * 16` is `48`. The sum becomes `2 + 48`.
4. Then addition: `2 + 48` is `50`.

```python run
print(2 + 3 * 4 ** 2)
```

And with brackets, the answer changes completely:

```python run
print((2 + 3) * 4 ** 2)    # 5 * 16 = 80
print(((2 + 3) * 4) ** 2)  # 20 * 20 = 400
```

## Common mistakes

**Mixing up `/` and `//`.** `17 / 5` is `3.4`; `17 // 5` is `3`. If you get a decimal when you expected a whole number, check which one you used.

**Mixing up `//` and `%`.** `//` gives the number of whole groups (each friend's sweets). `%` gives what is left over. Say the question out loud: "how many each" or "how many left".

**Writing powers with `^`.** In some calculators and spreadsheets, `2^3` means two to the power of three. In Python, `^` means something completely different. Always use `**` for powers.

```python run
print(2 ** 3)   # 8: the power
print(2 ^ 3)    # 1: not a power at all!
```

**Dividing by zero.** Sharing sweets among zero friends makes no sense, and Python agrees:

```python run error
print(17 // 0)
```

The error is a `ZeroDivisionError`. It happens with `/`, `//` and `%` whenever the second number is 0.

## Your turn

````exercise
title: Share the stickers
prompt: |
  Leo has **47 stickers** to share equally among **6 friends**. Print how many stickers each friend gets, and how many are left over, like this:

  ```text
  Each friend gets: 7
  Left over: 5
  ```

  Use `//` and `%` so that Python calculates both numbers.
starter: |
  print("Each friend gets:", 47 / 6)
solution: |
  print("Each friend gets:", 47 // 6)
  print("Left over:", 47 % 6)
tests: |
  expected = ["Each friend gets: 7", "Left over: 5"]
  check(len(output_lines) == 2, "Print two lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("//" in source and "%" in source, "Use // for the stickers each friend gets and % for the ones left over.")
hints:
  - "Run the starter: 7.833... is the exact division. Friends get whole stickers, so use // instead of /."
  - "The second line uses % to find what is left over."
  - "print(\"Left over:\", 47 % 6)"
````

````exercise
title: How long is the film?
prompt: |
  A film lasts **158 minutes**. Print how long it is in hours and minutes:

  ```text
  Hours: 2
  Minutes: 38
  ```

  Let Python calculate both numbers from 158 and 60.
starter: |
  print("Hours:", 158)
solution: |
  print("Hours:", 158 // 60)
  print("Minutes:", 158 % 60)
tests: |
  expected = ["Hours: 2", "Minutes: 38"]
  check(len(output_lines) == 2, "Print two lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check("38" not in source and ", 2)" not in source, "Let Python calculate 2 and 38 instead of typing them.")
hints:
  - "There are 60 minutes in an hour. How many whole hours fit into 158 minutes?"
  - "Hours: 158 // 60. Minutes left over: 158 % 60."
  - "print(\"Minutes:\", 158 % 60)"
````

````exercise
title: Odd or even?
prompt: |
  Print the remainder after dividing each of these numbers by 2, so that you can see which ones are even (0) and which are odd (1):

  ```text
  14 0
  27 1
  100 0
  ```

  Each line shows the number, then a space, then the remainder **calculated with %**. Use `print` with a comma, for example `print(14, 14 % 2)`.
starter: |
  print(14, 14 % 2)
solution: |
  print(14, 14 % 2)
  print(27, 27 % 2)
  print(100, 100 % 2)
tests: |
  expected = ["14 0", "27 1", "100 0"]
  check(len(output_lines) == 3, "Print three lines. Your program printed {}.".format(len(output_lines)))
  for n, (got, want) in enumerate(zip(output_lines, expected), start=1):
      check(got == want, "Line {} should be: {}   but it was: {}".format(n, want, got))
  check(source.count("% 2") + source.count("%2") >= 3, "Calculate each remainder with % 2.")
hints:
  - "The first line is done. Write two more lines in the same pattern."
  - "For 27: print(27, 27 % 2)"
  - "For 100: print(100, 100 % 2)"
````

```exercise
title: The square garden
prompt: |
  A square garden is **12 metres** long on each side. Print its area in square metres, calculated with `**`.

  The output should be `144`.
starter: |
  print(12 * 2)
solution: |
  print(12 ** 2)
tests: |
  check(output.strip() == "144", "The area should be 144. Your program printed: " + (output.strip() or "nothing"))
  check("**" in source, "Use ** to square the side length.")
  check("144" not in source, "Let Python calculate 144.")
hints:
  - "The starter multiplies 12 by 2, which is not the area. The area of a square is the side times the side."
  - "Side times side is the same as the side to the power of 2."
  - "print(12 ** 2)"
```

```quiz
- q: "What does `print(7 // 2, 7 % 2)` show?"
  options:
    - "`3.5 1`"
    - "`3 1`"
    - "`3 0.5`"
    - "`4 1`"
  answer: 1
  explain: "2 fits into 7 three whole times (that is 7 // 2), and 1 is left over (that is 7 % 2)."
- q: "Which line tells you how many minutes are left after taking whole hours out of 200 minutes?"
  options:
    - "`print(200 // 60)`"
    - "`print(200 % 60)`"
    - "`print(200 / 60)`"
  answer: 1
  explain: "% gives what is left over. 60 fits into 200 three times (180), and 20 minutes are left."
- q: "`number % 2` is 0. What does that tell you?"
  options:
    - "The number is odd"
    - "The number is even"
    - "The number is 0"
  answer: 1
  explain: "If a number shares into pairs with nothing left over, it is even."
- q: "What does `print(3 ** 2)` show?"
  options:
    - "`6`"
    - "`9`"
    - "`5`"
  answer: 1
  explain: "** means to the power of: 3 ** 2 is 3 × 3 = 9. It is not 3 × 2."
- q: "What does `print(2 + 3 * 4 ** 2)` show?"
  options:
    - "`50`"
    - "`400`"
    - "`146`"
    - "`98`"
  answer: 0
  explain: "Powers first: 4 ** 2 = 16. Then multiplication: 3 × 16 = 48. Then addition: 2 + 48 = 50."
- q: "It is 10 o'clock. What does `print((10 + 4) % 12)` show, and what does it mean?"
  options:
    - "`14`: it will be 14 o'clock"
    - "`2`: four hours later it will be 2 o'clock"
    - "`1`: the clock has gone round once"
  answer: 1
  explain: "10 + 4 = 14. On a 12-hour clock, % 12 goes round: 14 % 12 = 2, so it will be 2 o'clock."
```

## Key ideas

- `//` (**floor division**) gives how many **whole** times one number fits into another: `17 // 5` is `3`.
- `%` (**modulo**) gives what is **left over**: `17 % 5` is `2`. Together: 17 = 5 × 3 + 2.
- Use them to turn minutes into hours and minutes: `135 // 60` and `135 % 60`.
- `number % 2` is `0` for even numbers and `1` for odd numbers.
- `%` also does clock arithmetic: `(9 + 5) % 12` is `2`.
- `**` means **to the power of**: `2 ** 3` is 2 × 2 × 2 = 8. `n ** 2` is the square of n.
- Order: brackets, then `**`, then `*` `/` `//` `%`, then `+` `-`.
- Dividing by zero gives a `ZeroDivisionError`.

## New words

- **Floor division** (`//`): division that keeps only the whole number part of the answer.
- **Modulo** or **remainder** (`%`): what is left over after whole-number division.
- **Even**: a whole number that splits into pairs with nothing left over (remainder 0 when divided by 2).
- **Odd**: a whole number that has one left over when split into pairs (remainder 1 when divided by 2).
- **Power** (`**`): multiplying a number by itself a number of times. `2 ** 3` is "two to the power of three".
- **Square**: a number to the power of 2, like `4 ** 2`, which is 16.
- **ZeroDivisionError**: Python's error when you divide by zero.
