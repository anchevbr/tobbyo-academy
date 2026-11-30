---
title: "Preparing for the final exam"
status: published
description: "How the final exam works, what it covers, how to revise, how to trace code on paper and manage your time, with practice exercises and a practice round of exam-style questions."
objectives:
  - "Know the exam rules: questions, time limit, pass mark, attempts and the certificate"
  - "Plan your revision across the three parts of the course"
  - "Trace code line by line and spot the details exam questions are built on"
---
Think of a swimmer before a big race. The hard work happened in the months of training. The day before the race is not for learning to swim; it is for knowing the rules, checking the lane, and arriving calm. This lesson is that day before. You have done the hard part already. Here you will find out exactly how the exam works, how to revise, and how to read code quickly and carefully, so there are no surprises.

## How the exam works

- **40 multiple-choice questions**, drawn at random from a larger bank: 13 on Part 1, 13 on Part 2 and 14 on Part 3. Every attempt gets a different selection, with the answers in a different order.
- **60 minutes.** The timer starts when you start the exam, and it keeps running if you close the page. Answers sent after the time limit are not accepted.
- **Pass mark: 70%**, which is 28 correct answers out of 40.
- **Open book.** You may use the course and your notes. You could also run code to check an answer, but 40 questions in 60 minutes leaves about 90 seconds each (60 × 60 ÷ 40 = 90), so that only works for a few. The exam rewards understanding, not searching.
- **Your result** shows your score overall and for each part, so you know what to revise. The correct answers are not shown, because the questions are used again in later attempts.
- **Attempts**: you can start the exam up to three times in 24 hours.
- **The certificate**: when you pass, you type your name as it should appear, and the certificate is made straight away. It has a unique ID and a checking page that anyone can open to confirm it is real. Check the spelling of your name before you confirm, because a certificate cannot be changed afterwards.

The certificate records that you passed the final exam of this course in an online exam without a supervisor. It is a certificate of completion from Tobbyo Academy, not an official school or university qualification.

## What it covers

The questions follow the course, module by module. Most show a short piece of code and ask what it prints, which line is wrong or which change fixes it. Others ask about ideas, such as why a test set must stay unseen.

| Part | Modules | Revise especially |
|---|---|---|
| 1. Python foundations | 1–6 | types and conversions, string methods and slicing, conditions, loops, lists, dictionaries, sets, tuples, writing and calling functions, scope |
| 2. Python for real work | 7–12 | reading tracebacks, exceptions, files, CSV and JSON, modules, classes and special methods, dataclasses, generators, comprehensions, decorators, searching, sorting and Big O |
| 3. Data and AI | 13–18 | NumPy arrays, masks and broadcasting, cleaning and summarising data, linear and logistic regression, gradient descent, training, validation and test sets, overfitting, precision and recall, neural networks, text and language models, responsible use, the capstone |

## How to revise

1. **Redo the checkpoints.** Each module ends with one, and together they cover most of the course. Use *Reset* to start again from the starter code, and solve them without looking at your earlier answer.
2. **Re-read the "Key ideas"** at the end of each lesson. If one of them surprises you, read that lesson again.
3. **Predict before you run.** Take any example in the course, decide what it will print, then run it. Every time you are wrong, you have found something to revise, and this is exactly the skill the exam tests.
4. **Spread it out.** A few short sessions over several days work much better than one long one. Your memory needs sleep in between to keep things.

Here is one way to plan two weeks, about 30 to 45 minutes a day:

| Days | What to do |
|---|---|
| 1–3 | Part 1: re-read the Key ideas of Modules 1–6 and redo their checkpoints |
| 4–6 | Part 2: the same for Modules 7–12 |
| 7–9 | Part 3: the same for Modules 13–18 |
| 10–11 | The practice round below; go back to the lessons behind any mistakes |
| 12–13 | Predict-before-you-run on examples you found hard |
| 14 | Rest, then take the exam when you feel fresh |

You do not have to follow this exactly. If you finished the course recently, a few days may be enough.

## Tracing code on paper

Most exam questions say "What does this print?". The way to answer them reliably is **tracing**: going through the code one line at a time, like a computer, and writing down the value of every variable as it changes. It feels slow, but it is much faster than getting the answer wrong.

Here is a small example. Read it, and try to predict what it prints before you look at the trace.

```python run
total = 0
for n in [3, 4, 5]:
    if n % 2 == 1:
        total += n
    else:
        total -= 1
print(total)
```

The trace, written as a table on paper:

| Step | n | n % 2 == 1? | total after the step |
|---|---|---|---|
| start | | | 0 |
| 1 | 3 | yes | 0 + 3 = 3 |
| 2 | 4 | no | 3 − 1 = 2 |
| 3 | 5 | yes | 2 + 5 = 7 |

So it prints `7`. Every row is one pass through the loop, and every number is written down, not kept in your head. That is the whole trick.

## The details questions are built on

Exam questions are often built on one small detail. Here are the most common ones, each with a tiny example you can run.

```python run
print(list(range(2, 6)))        # range stops BEFORE its end: [2, 3, 4, 5]
word = "planet"
print(word[1:4])                # a slice stops BEFORE its end index: lan
print(17 // 5, 17 % 5)          # whole-number division and remainder: 3 2
a = [1, 2]
b = a                           # b is a second name for the SAME list
b.append(3)
print(a)                        # [1, 2, 3]

def double(x):
    x * 2                       # no return!
print(double(4))                # None

squares = (n * n for n in range(3))
print(list(squares), list(squares))   # a generator can be used only once: [0, 1, 4] []
```

If any line surprises you, go back to the lesson where it was taught: ranges and slices in Modules 2 and 4, division in Module 1, shared lists in Module 4, `return` in Module 6, and generators in Module 11.

## During the exam

- **Trace code line by line.** Write the values of the variables as they change, on paper if that helps. Most mistakes come from skipping a line.
- **Read every option.** Two options are often very close, and differ in exactly the detail the question is about.
- **Skip and come back.** Answer the questions you are sure about first. You can change any answer until you submit.
- **Watch the clock.** At about the halfway mark (30 minutes), you should be around question 20.
- **Answer everything.** Every question counts the same, and a blank answer scores zero, so make your best choice for every question before time runs out.

## Exercises

These exercises practise the exam skills. The first asks you to trace code, so do it on paper first and only then run it to check.

````exercise
title: Trace a loop
prompt: |
  Trace this code on paper, without running it:

  ```python
  total = 0
  for n in range(1, 5):
      if n % 2 == 0:
          total += n * 10
      else:
          total -= n
  ```

  Then write your trace as `trace`, a list of `(n, total)` pairs, one for each pass of the loop, with `total` as it is at the **end** of that pass. Store the final value of `total` in `final`, and print both:

  ```text
  [(1, -1), (2, 19), (3, 16), (4, 56)]
  56
  ```
starter: |
  trace = []
  final = 0
solution: |
  trace = [(1, -1), (2, 19), (3, 16), (4, 56)]
  final = 56
  print(trace)
  print(final)
tests: |
  check(isinstance(trace, list) and len(trace) == 4, "The loop runs 4 times (n = 1, 2, 3, 4), so trace needs 4 pairs.")
  check([p[0] for p in trace] == [1, 2, 3, 4], "The values of n are 1, 2, 3 and 4: range(1, 5) stops before 5.")
  check(trace[0] == (1, -1), "First pass: n = 1 is odd, so total = 0 - 1 = -1.")
  check(trace[1] == (2, 19), "Second pass: n = 2 is even, so total = -1 + 2 * 10 = 19.")
  check(trace == [(1, -1), (2, 19), (3, 16), (4, 56)], "Third pass: 19 - 3 = 16. Fourth pass: 16 + 40 = 56.")
  check(final == 56 and output_lines == ["[(1, -1), (2, 19), (3, 16), (4, 56)]", "56"], "Store 56 in final, and print trace and final.")
hints:
  - "range(1, 5) gives 1, 2, 3 and 4."
  - "Odd n: subtract n. Even n: add n * 10."
  - "Write the total after each pass on paper before you type anything."
````

```exercise
title: Fix the off-by-one
prompt: |
  Both functions below have the same kind of bug: they stop one place too early. Fix them:

  - `count_up(n)` should return the list `[1, 2, …, n]`.
  - `last_three(items)` should return the last three items of a list.

  Then print `count_up(4)` and `last_three([5, 6, 7, 8, 9])`.
starter: |
  def count_up(n):
      return list(range(1, n))

  def last_three(items):
      return items[-3:-1]

  print(count_up(4))
  print(last_three([5, 6, 7, 8, 9]))
solution: |
  def count_up(n):
      return list(range(1, n + 1))

  def last_three(items):
      return items[-3:]

  print(count_up(4))
  print(last_three([5, 6, 7, 8, 9]))
tests: |
  check(count_up(4) == [1, 2, 3, 4] and count_up(1) == [1], "count_up(4) should be [1, 2, 3, 4]: range stops before its end, so the end must be n + 1.")
  check(last_three([5, 6, 7, 8, 9]) == [7, 8, 9] and last_three(["a", "b", "c"]) == ["a", "b", "c"], "last_three([5, 6, 7, 8, 9]) should be [7, 8, 9]: leave out the end of the slice to go all the way.")
  check(output_lines == ["[1, 2, 3, 4]", "[7, 8, 9]"], "Print the two results.")
hints:
  - "range(1, n) stops at n - 1."
  - "items[-3:-1] stops before the last item. items[-3:] goes to the end."
```

````exercise
title: Which part to revise
prompt: |
  After an attempt, the exam shows your score for each part. Write `exam_report(scores)`, where `scores` is a dictionary from part name to `(correct, questions)`. It returns a tuple:

  1. the total number of correct answers;
  2. the total number of questions;
  3. `True` if the total is at least 70% of the questions, otherwise `False` (compare whole numbers: `correct * 100 >= 70 * questions`);
  4. the name of the part with the lowest share of correct answers.

  For the starter's scores, print:

  ```text
  Score: 29 of 40 (72.5%): pass
  Revise first: Part 2 (62%)
  ```
starter: |
  scores = {"Part 1": (11, 13), "Part 2": (8, 13), "Part 3": (10, 14)}

  def exam_report(scores):
      return (0, 0, False, "")
solution: |
  scores = {"Part 1": (11, 13), "Part 2": (8, 13), "Part 3": (10, 14)}

  def exam_report(scores):
      correct = sum(c for c, q in scores.values())
      questions = sum(q for c, q in scores.values())
      passed = correct * 100 >= 70 * questions
      weakest = min(scores, key=lambda part: scores[part][0] / scores[part][1])
      return (correct, questions, passed, weakest)

  correct, questions, passed, weakest = exam_report(scores)
  result = "pass" if passed else "not yet"
  print(f"Score: {correct} of {questions} ({correct / questions:.1%}): {result}")
  c, q = scores[weakest]
  print(f"Revise first: {weakest} ({c / q:.0%})")
tests: |
  check(exam_report(scores) == (29, 40, True, "Part 2"), "For the starter's scores: 29 of 40, a pass, and Part 2 is the weakest.")
  check(exam_report({"A": (14, 20), "B": (14, 20)})[:3] == (28, 40, True), "28 of 40 is exactly 70%, which is a pass.")
  check(exam_report({"A": (13, 20), "B": (14, 20)})[2] is False, "27 of 40 is below 70%, which is not a pass.")
  check(exam_report({"A": (9, 10), "B": (10, 14), "C": (12, 13)})[3] == "B", "The weakest part is the one with the lowest share correct, not the fewest correct answers.")
  check(output_lines == ["Score: 29 of 40 (72.5%): pass", "Revise first: Part 2 (62%)"], "Print the two lines exactly as in the example.")
hints:
  - "sum(c for c, q in scores.values()) adds up the correct answers."
  - "min(scores, key=...) finds the part name whose share is smallest."
  - "Comparing whole numbers avoids surprises with decimals: correct * 100 >= 70 * questions."
````

## A practice round

These questions are in the style of the exam, but they are not from it. Give yourself about 90 seconds for each, and trace on paper when there is code.

````quiz
- q: |
    What does this print?

    ```python
    x = [1, 2, 3]
    y = x
    y.append(4)
    print(len(x))
    ```
  options:
    - "3"
    - "4"
    - "An error, because x was not changed"
  answer: 1
  explain: "`y = x` gives the same list a second name. Appending through `y` changes the one list, so `len(x)` is 4."
- q: |
    What does this print?

    ```python
    def f(n):
        if n <= 1:
            return 1
        return n * f(n - 1)

    print(f(4))
    ```
  options:
    - "4"
    - "10"
    - "24"
    - "It never stops"
  answer: 2
  explain: "f(4) = 4 × 3 × 2 × 1 = 24. The base case stops the recursion at 1."
- q: "What does `{\"a\": 1, \"b\": 2}.get(\"c\", 0)` return?"
  options:
    - "`None`"
    - "`0`"
    - "It raises a KeyError"
  answer: 1
  explain: "`get` returns the default you give it when the key is missing."
- q: |
    What does this print?

    ```python
    word = "python"
    print(word[1:4])
    ```
  options:
    - "`pyt`"
    - "`yth`"
    - "`ytho`"
  answer: 1
  explain: "The slice starts at position 1 (`y`) and stops before position 4, so it takes positions 1, 2 and 3."
- q: "What does `print(len(set(\"banana\")))` print?"
  options:
    - "`6`"
    - "`3`"
    - "`1`"
  answer: 1
  explain: "A set keeps each value only once, so the letters of banana become b, a and n."
- q: |
    What does this print?

    ```python
    try:
        int("3.5")
    except ValueError:
        print("bad")
    else:
        print("ok")
    ```
  options:
    - "`ok`"
    - "`bad`"
    - "`3`"
  answer: 1
  explain: "`int` cannot convert the text \"3.5\", so it raises ValueError, and the `else` block runs only when no exception was raised."
- q: |
    What does this print?

    ```python
    class Tally:
        def __init__(self):
            self.n = 0

        def add(self):
            self.n += 1
            return self

    t = Tally()
    t.add().add()
    print(t.n)
    ```
  options:
    - "`0`"
    - "`1`"
    - "`2`"
  answer: 2
  explain: "`add` returns the object itself, so the second `add` is called on the same object. `n` goes up twice."
- q: |
    What does this print?

    ```python
    words = ["b", "a", "c"]
    print(sorted(words, reverse=True)[0])
    ```
  options:
    - "`a`"
    - "`b`"
    - "`c`"
  answer: 2
  explain: "Sorted in reverse the list is ['c', 'b', 'a'], and its first item is 'c'."
- q: |
    What does this print?

    ```python
    gen = (n * n for n in range(4))
    print(sum(gen), sum(gen))
    ```
  options:
    - "`14 14`"
    - "`14 0`"
    - "`30 30`"
  answer: 1
  explain: "0 + 1 + 4 + 9 = 14. A generator can be used only once, so the second sum gets nothing and is 0."
- q: "A list doubles in size. About how much longer does a linear search (checking items one by one) take in the worst case?"
  options:
    - "The same time"
    - "About twice as long"
    - "About four times as long"
  answer: 1
  explain: "A linear search is O(n): twice the items, about twice the work."
- q: |
    What does this print?

    ```python
    import numpy as np
    a = np.array([1, 2, 3, 4])
    print(a[a > 2].sum())
    ```
  options:
    - "`2`"
    - "`7`"
    - "`10`"
  answer: 1
  explain: "The mask `a > 2` keeps 3 and 4, and their sum is 7."
- q: "What is `np.zeros((3, 4)).T.shape`?"
  options:
    - "`(3, 4)`"
    - "`(4, 3)`"
    - "`(12,)`"
  answer: 1
  explain: "`.T` swaps rows and columns, so 3 rows of 4 become 4 rows of 3."
- q: "A model makes 10 warnings and 4 of them are correct. There were 8 late trains in total. What are its precision and recall?"
  options:
    - "Precision 0.4, recall 0.5"
    - "Precision 0.5, recall 0.4"
    - "Precision 0.8, recall 0.4"
  answer: 0
  explain: "Precision = 4 correct ÷ 10 warnings = 0.4. Recall = 4 found ÷ 8 late trains = 0.5."
- q: "A model has 99% accuracy on its training data and 70% on validation data. What is the most likely explanation?"
  options:
    - "Underfitting: the model is too simple"
    - "Overfitting: it has learned the training data's noise"
    - "The validation set is too easy"
  answer: 1
  explain: "A large gap between training and validation results is the classic sign of overfitting."
- q: "Which data should you use to choose a model's decision threshold?"
  options:
    - "The training set"
    - "The validation set"
    - "The test set"
  answer: 1
  explain: "Settings are chosen on validation data, so the test set stays unseen for one honest final measurement."
````

If you got 11 or more of these 15 right, you are in good shape. If not, look at which part your mistakes came from, and spend a few days on that part before the exam.

## Key ideas

- The exam has 40 questions in 60 minutes (about 90 seconds each), a pass mark of 70% (28 correct), and up to three attempts in 24 hours.
- Revise in short sessions over several days: checkpoints, Key ideas, and predicting before running.
- Trace code on paper, one line at a time, writing down every value.
- Many questions hinge on one detail: where a range or slice stops, `//` and `%`, shared lists, a missing `return`, a used-up generator.

## When you are ready

Find a quiet hour, close other work and [start the final exam](/en/academy/python-ai/exam/). Good luck. You have done the hard part already: from your first `print` to a working, tested and honestly documented machine learning model.
