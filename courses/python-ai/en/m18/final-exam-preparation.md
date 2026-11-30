---
title: "Preparing for the final exam"
status: published
description: "How the final exam works, what it covers, how to revise and how to manage your time, with a practice round of exam-style questions."
objectives:
  - "Know the exam rules: questions, time limit, pass mark, attempts and the certificate"
  - "Plan your revision across the three parts of the course"
  - "Practise the kinds of question the exam asks"
---
You have reached the end of the course. The final exam checks that you have understood it, and passing it earns the Tobbyo Academy certificate. This lesson tells you exactly what to expect, so there are no surprises.

## How the exam works

- **40 multiple-choice questions**, drawn at random from a larger bank: 13 on Part 1, 13 on Part 2 and 14 on Part 3. Every attempt gets a different selection, with the answers in a different order.
- **60 minutes.** The timer starts when you start the exam, and it keeps running if you close the page. Answers submitted after the time limit are not accepted.
- **Pass mark: 70%**, which is 28 correct answers out of 40.
- **Open book.** You may use the course and your notes. You could also run code to check an answer, but 40 questions in 60 minutes leaves about 90 seconds each, so that only works for a few. The exam rewards understanding, not searching.
- **Your result**: your score overall and for each part, so you know what to revise. The correct answers are not shown, because the questions are reused in later attempts.
- **Attempts**: you can start the exam up to three times in 24 hours.
- **The certificate**: when you pass, you type your name as it should appear and the certificate is issued straight away. It has a unique ID and a verification page that anyone can open to confirm it. Check the spelling before you confirm, because a certificate cannot be edited afterwards.

The certificate records that you passed the final exam of this course in an unsupervised online exam. It is a certificate of completion from Tobbyo Academy, not an accredited academic qualification.

## What it covers

The questions follow the course, module by module. Most show a short piece of code and ask what it prints, which line is wrong or which change fixes it; others ask about ideas, such as why a test set must stay unseen.

| Part | Modules | Revise especially |
|---|---|---|
| 1. Python foundations | 1–6 | types and conversions, string methods and slicing, conditions, loops, lists, dictionaries, sets, tuples, writing and calling functions, scope |
| 2. Python for real work | 7–12 | reading tracebacks, exceptions, files, CSV and JSON, modules, classes and special methods, dataclasses, generators, comprehensions, decorators, searching, sorting and Big O |
| 3. Data and AI | 13–18 | NumPy arrays, masks and broadcasting, cleaning and summarising data, linear and logistic regression, gradient descent, training, validation and test sets, overfitting, precision and recall, neural networks, text and language models, responsible use |

## How to revise

1. **Redo the checkpoints.** Each module ends with one, and together they cover most of the course. Use *Reset* to start from the starter code and solve them again without looking at your earlier answer.
2. **Re-read the "Key ideas"** at the end of each lesson. If one of them surprises you, reread that lesson.
3. **Predict before you run.** Take any example in the course, decide what it will print, then run it. Every mismatch is something to revise, and this is exactly the skill the exam tests.
4. **Spread it out.** A few short sessions over several days work better than one long one.

## During the exam

- **Trace code line by line.** Write down the values of the variables as they change, on paper if that helps. Most mistakes come from skipping a line.
- **Watch the details** the questions are built on: `range` stops before its end, slices exclude the stop index, integer division with `//`, mutable objects shared between names, a function without `return` returns `None`.
- **Skip and come back.** Answer the questions you are sure of first. You can change any answer until you submit.
- **Every question counts the same**, and a blank answer scores zero, so answer everything before time runs out.

## A practice round

These questions are in the style of the exam, but they are not from it.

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
  explain: "A large gap between training and validation performance is the classic sign of overfitting."
- q: "Which data should you use to choose a model's decision threshold?"
  options:
    - "The training set"
    - "The validation set"
    - "The test set"
  answer: 1
  explain: "Settings are chosen on validation data, so the test set stays unseen for one honest final measurement."
````

## When you are ready

Find a quiet hour, close other work and [start the final exam](/en/academy/python-ai/exam/). Good luck. You have done the hard part already.
