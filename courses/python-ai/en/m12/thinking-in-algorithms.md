---
title: Thinking in algorithms
status: published
description: What an algorithm is, how to describe one in plain words before coding, how to compare two correct methods by counting their steps, and how to check a method with small examples and edge cases.
objectives:
  - "Describe an algorithm in precise steps, before writing any code"
  - "Compare two correct algorithms by counting how much work they do"
  - "Use known patterns, such as the seen set, and trade memory for time"
  - "Check an algorithm by hand and with edge cases"
---
Try this with a friend. Ask them to tell you, step by step, how to make a jam sandwich, while you pretend to be a robot that does **exactly** what you are told. "Put the jam on the bread." You put the whole jar on top of the bread. "Open the jar first, then spread the jam on the bread with a knife." Which knife? Spread how much? Which side of the bread?

It is funny, but it shows something important. Computers are like that robot: they do exactly what the steps say, nothing more. A set of steps that is **precise** enough for a machine to follow, without guessing, is called an **algorithm**.

You have written many algorithms already in this course: finding the biggest number, counting words, the guessing game. In this module, we look at algorithms themselves: how to design them, how to tell a good one from a slow one, and some famous ones that every programmer knows. You will see that choosing the right method often matters far more than having a fast computer.

## Algorithms are everywhere

You follow algorithms every day without calling them that:

- **Finding a word in a dictionary book**: open it near the middle, see whether your word comes before or after, and keep going in the right half.
- **Sorting the cards in your hand**: pick up each new card and slide it into its place among the ones you hold.
- **Finding the tallest person in your class**: remember the tallest so far, and compare each person with them.

Each of these is a method that works for **any** dictionary, **any** hand of cards and **any** class. That is what makes it an algorithm, and not just one answer.

## Words first, code second

Take a real question: in a list of payments, **are any two the same**? (A shop might charge you twice by mistake.) Before you type any code, describe the method in plain words:

1. Take each payment in turn.
2. Compare it with every payment after it in the list.
3. If two are equal, the answer is "yes". If you get to the end without finding a match, the answer is "no".

That description **is** the algorithm. The code is only a translation of it into Python:

```python run
def has_duplicates_pairs(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

print(has_duplicates_pairs([12.50, 8.00, 3.20, 8.00]))
print(has_duplicates_pairs([1, 2, 3]))
```

Writing the steps in words first has a big advantage: you can check your **idea** before you worry about brackets and colons. If the idea is wrong, no amount of careful typing will fix it.

## How much work does it do?

This method is correct. But how much work is it? Think of a party where every guest shakes hands with every other guest, once. That is exactly what our method does: it compares every payment with every other payment.

With 4 guests: the first shakes 3 hands, the second 2 more, the third 1 more. That is 3 + 2 + 1 = **6** handshakes. In general, for n guests, the number of handshakes is:

- in words: each of the n guests shakes hands with the other n − 1, but that counts every handshake twice (once for each person), so halve it;
- in numbers: for 10 guests, 10 × 9 ÷ 2 = 45; for 100 guests, 100 × 99 ÷ 2 = 4,950;
- in Python: `n * (n - 1) // 2`.

Let us count the comparisons our function really does, to check:

```python run
def count_comparisons(n):
    comparisons = 0
    for i in range(n):
        for j in range(i + 1, n):
            comparisons += 1
    return comparisons

for n in [4, 10, 100, 1000]:
    print(n, count_comparisons(n), n * (n - 1) // 2)
```

The counts match the formula. Now look at how fast they grow. When the list is 10 times longer (from 100 to 1,000), the work is about **100 times** bigger (from 4,950 to 499,500). For a million payments, it would be about 500,000,000,000 comparisons. Even a fast computer would need hours.

## A better idea: remember what you have seen

Here is a different method for the same question. Think of a guest list at the door of a party: the guard writes down each name as the person comes in, and if a name is already on the list, they have found a duplicate.

1. Start with an empty set of payments you have seen.
2. Take each payment in turn. If it is already in the set, the answer is "yes".
3. Otherwise, add it to the set and move on.
4. If you get to the end, the answer is "no".

```python run
def has_duplicates_seen(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

print(has_duplicates_seen([12.50, 8.00, 3.20, 8.00]))
print(has_duplicates_seen([1, 2, 3]))
```

This method looks at each payment **once**. Checking whether something is in a set is very fast, whatever the size of the set (you saw this in Module 5). So for a list 10 times longer, it does about 10 times more work, not 100 times. Let us time both on lists with no duplicates, the case where both methods have to look at everything:

```python run
import time

def has_duplicates_pairs(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def has_duplicates_seen(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

for n in [500, 1000, 2000]:
    data = list(range(n))
    start = time.perf_counter()
    has_duplicates_pairs(data)
    middle = time.perf_counter()
    has_duplicates_seen(data)
    end = time.perf_counter()
    print(f"n = {n:>4}: pairs {1000 * (middle - start):7.1f} ms, seen {1000 * (end - middle):5.2f} ms")
```

Your exact times will be different, but the pattern is always the same: each time `n` doubles, the pairs method takes about **four times** as long, and the seen-set method about **twice** as long. For small lists, nobody notices. For big ones, it is the difference between a blink and an afternoon. A computer twice as fast only halves the time; a better algorithm can make it thousands of times faster.

## Trading memory for time

The faster method is not free: the set uses **extra memory** to remember every payment. That is a trade: a bit more memory, a lot less time. You will see this trade again and again, in the `@cache` decorator of Module 11, in dictionaries for counting, and in the algorithms of this module. Most of the time, it is a very good deal.

## How to design an algorithm

There is no single recipe, but a few habits solve a surprising number of problems:

1. **Solve tiny cases by hand first.** What is the answer for 0 items? 1 item? 2 items? Doing it yourself often shows you the method.
2. **Break the problem into steps you already know.** "Read the file, then group the lines, then sort the groups": each step is easy on its own.
3. **Look for patterns you know.** Counting, finding the biggest, searching, the seen set, adding up a running total. Most new problems are old ones in disguise.
4. **Ask: am I doing the same work twice?** If so, remember the result instead (memory for time again).

## How to check an algorithm

Before you trust an algorithm, check it in two ways.

**Trace it by hand** on a small example, writing down the values at each step, like the tables in earlier lessons. For `has_duplicates_seen([4, 7, 4])`:

| Step | item | Already in seen? | seen afterwards |
|---|---|---|---|
| 1 | 4 | no | {4} |
| 2 | 7 | no | {4, 7} |
| 3 | 4 | **yes**, return True | |

**Test the edge cases**: the unusual inputs at the edges of what is possible. Most algorithm bugs hide there:

| Edge case | Example | Why it is tricky |
|---|---|---|
| empty | `[]` | loops never run; `items[0]` fails |
| one item | `[5]` | nothing to compare with |
| all the same | `[3, 3, 3]` | many ties |
| already sorted, or reversed | `[1, 2, 3]`, `[3, 2, 1]` | the best and the worst case for some methods |
| negative numbers or zero | `[-2, 0]` | a starting value such as `biggest = 0` is wrong |

## Common mistakes

**Coding before thinking.** Write the steps in words first. It is much easier to fix an idea than a program.

**Only testing the normal case.** Try the edge cases: empty, one item, all the same, negatives.

**Judging speed by small tests.** Almost any method is fast on 10 items. The difference shows on thousands or millions.

**Thinking a faster computer is the answer.** A better algorithm usually wins by far more.

## Your turn

```exercise
title: The first repeated character
prompt: |
  Write `first_repeat(text)`. It returns the first character that appears for the **second** time, reading from left to right, or `None` if no character repeats.

  For `"swiss"` the answer is `"s"` (the `s` at position 3 is the first character we have seen before). For `"abcdeb"` it is `"b"`.

  Use the seen-set idea, so the function reads the text only once.
starter: |
  def first_repeat(text):
      pass
solution: |
  def first_repeat(text):
      seen = set()
      for ch in text:
          if ch in seen:
              return ch
          seen.add(ch)
      return None
tests: |
  for text, want in [("swiss", "s"), ("abcdeb", "b"), ("abc", None), ("", None), ("aa", "a"), ("abba", "b")]:
      check(first_repeat(text) == want, "first_repeat({!r}) should be {!r}.".format(text, want))
  import time
  big = "".join(chr(0x4E00 + i) for i in range(20000)) + "x" + "x"
  start = time.perf_counter(); result = first_repeat(big); took = time.perf_counter() - start
  check(result == "x" and took < 5.0, "first_repeat should be fast on long text: use a set of the characters already seen.")
hints:
  - "Keep a set of the characters you have already read."
  - "The first character that is already in the set is the answer. If the loop ends, return None."
```

```exercise
title: Count the handshakes
prompt: |
  At a party, every guest shakes hands with every other guest once. Write two functions that work out the number of handshakes for `n` guests:

  - `handshakes_loop(n)`: count them one by one, with two nested loops, like the comparisons in the lesson.
  - `handshakes(n)`: use the formula `n * (n - 1) // 2`, with no loop at all.

  Then print `handshakes(1_000_000)`. (Try to imagine how long the loop version would take for that!)
starter: |
  def handshakes_loop(n):
      pass

  def handshakes(n):
      pass
solution: |
  def handshakes_loop(n):
      count = 0
      for i in range(n):
          for j in range(i + 1, n):
              count += 1
      return count

  def handshakes(n):
      return n * (n - 1) // 2

  print(handshakes(1_000_000))
tests: |
  for n in range(0, 25):
      check(handshakes_loop(n) == n * (n - 1) // 2, "handshakes_loop({}) should be {}.".format(n, n * (n - 1) // 2))
      check(handshakes(n) == n * (n - 1) // 2, "handshakes({}) should be {}.".format(n, n * (n - 1) // 2))
  check(output.strip() == "499999500000", "Print handshakes(1_000_000): 499999500000.")
  body = source.split("def handshakes(")[1] if "def handshakes(" in source else ""
  check("for " not in body and "while " not in body, "handshakes should use the formula, with no loop.")
hints:
  - "handshakes_loop: start count at 0; for i in range(n): for j in range(i + 1, n): count += 1."
  - "handshakes: return n * (n - 1) // 2"
```

```exercise
title: Pairs that add up to a target
prompt: |
  Write `has_pair(numbers, target)`. It returns `True` if two numbers at **different positions** in the list add up to `target`.

  The starter uses a double loop, which is correct but far too slow for big lists. Make it fast: for each number `n`, the partner it needs is `target - n`. Remember the numbers you have seen in a set, and check whether the partner is already there.

  `has_pair([3, 9, 4, 7], 11)` is `True` (4 + 7). `has_pair([5], 10)` is `False`, because a number cannot pair with itself.
starter: |
  def has_pair(numbers, target):
      for i in range(len(numbers)):
          for j in range(i + 1, len(numbers)):
              if numbers[i] + numbers[j] == target:
                  return True
      return False
solution: |
  def has_pair(numbers, target):
      seen = set()
      for n in numbers:
          if target - n in seen:
              return True
          seen.add(n)
      return False
tests: |
  for nums, target, want in [([3, 9, 4, 7], 11, True), ([5], 10, False), ([5, 5], 10, True), ([], 0, False), ([1, 2, 3], 7, False), ([-2, 8], 6, True)]:
      check(has_pair(nums, target) is want, "has_pair({}, {}) should be {}.".format(nums, target, want))
  import time
  big = list(range(0, 400_000, 2))
  start = time.perf_counter(); result = has_pair(big, 3); took = time.perf_counter() - start
  check(result is False and took < 5.0, "has_pair should handle 200,000 numbers quickly: use a set instead of a double loop.")
hints:
  - "For each number n, the partner you need is target - n."
  - "Check whether the partner is already in the set first, and only then add n. That way, a number never pairs with itself."
```

```exercise
title: Edge cases first
prompt: |
  `second_biggest(numbers)` should return the second biggest **different** value in the list, or `None` if there is no such value. The starter works for normal lists, but it breaks on the edge cases. Fix it so that:

  - `second_biggest([4, 9, 7])` is `7`,
  - `second_biggest([9, 9, 7])` is `7` (the two 9s are the same value),
  - `second_biggest([5, 5])`, `second_biggest([3])` and `second_biggest([])` are `None`,
  - `second_biggest([-1, -5])` is `-5`.
starter: |
  def second_biggest(numbers):
      return sorted(numbers)[-2]
solution: |
  def second_biggest(numbers):
      values = sorted(set(numbers))
      if len(values) < 2:
          return None
      return values[-2]
tests: |
  cases = [([4, 9, 7], 7), ([9, 9, 7], 7), ([5, 5], None), ([3], None), ([], None), ([-1, -5], -5), ([1, 2, 3, 3], 2)]
  for nums, want in cases:
      try:
          got = second_biggest(nums)
      except Exception as err:
          got = type(err).__name__
      check(got == want, "second_biggest({}) should be {}, but it gave {}.".format(nums, want, got))
hints:
  - "set(numbers) removes the repeated values."
  - "After sorting the different values, if there are fewer than 2, return None."
```

```quiz
- q: "What is an algorithm?"
  options:
    - "Any Python program"
    - "A precise, step-by-step method that solves a problem for any valid input"
    - "A very fast computer"
  answer: 1
  explain: "An algorithm is the method. A program is one way of writing it down."
- q: "How many handshakes are there when 10 people each shake hands with everyone else once?"
  options:
    - "100"
    - "90"
    - "45"
  answer: 2
  explain: "10 × 9 ÷ 2 = 45. Each handshake involves two people, so halve 10 × 9."
- q: "A method compares every item with every other item. The list grows from 1,000 to 10,000 items. Roughly how much more work is it?"
  options:
    - "10 times"
    - "100 times"
    - "1,000 times"
  answer: 1
  explain: "The number of pairs grows with the square of n: 10 times more items means about 100 times more work."
- q: "What did the faster duplicate check give up to gain its speed?"
  options:
    - "Correctness"
    - "Some extra memory, for the set of seen items"
    - "The ability to handle numbers"
  answer: 1
  explain: "Trading memory for time is one of the most common moves in algorithm design."
- q: "Which of these is an edge case for a function that works on a list?"
  options:
    - "A list of five ordinary numbers"
    - "An empty list"
    - "A list written on one line"
  answer: 1
  explain: "Empty input, one item, all the same and negative numbers are classic edge cases."
```

## Key ideas

- An **algorithm** is a precise method that works for any valid input. Describe it in words before you write code.
- Two correct algorithms can do hugely different amounts of work. Count the steps: comparing every pair takes about n × n ÷ 2 steps; looking at each item once takes about n.
- The **seen set** is a powerful pattern: remember what you have met, so you do not look again.
- Spending a little memory to save a lot of time is usually a good trade.
- Check an algorithm by tracing it by hand and by testing its **edge cases**.

## New words

- **Algorithm**: a precise, step-by-step method for solving a problem.
- **Edge case**: an unusual input at the edge of what is possible, such as an empty list.
- **Trace**: to follow an algorithm by hand, writing down the values at each step.
