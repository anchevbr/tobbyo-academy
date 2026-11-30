---
title: What does it mean for a machine to learn?
status: published
packages: [numpy]
description: Machine learning turns programming around. You give examples and the computer finds the rule. Build the smallest learning machine and meet features, labels, models, parameters, loss and training.
objectives:
  - "Explain the difference between writing rules by hand and learning them from examples"
  - "Train the smallest possible model by trying every value of its one parameter"
  - "Use the words features, labels, model, parameters, loss, training and prediction correctly"
  - "Tell regression from classification, and know the steps of a machine learning project"
---
How did you learn what a dog is? Nobody gave you a rule like "an animal with four legs, fur, a tail and floppy ears that barks". That rule would not even work: some dogs have pointy ears, some cats are fluffy, and a fox has four legs, fur and a tail. Instead, people pointed and said "dog", "cat", "dog", "horse", "dog", and after enough **examples**, your brain worked out the pattern by itself. Now you can recognise a breed of dog you have never seen before.

**Machine learning** teaches computers in the same way. Until now in this course, you have always written the **rules** yourself: "if the temperature is above 30, print hot". Machine learning turns programming around:

| Ordinary programming | Machine learning |
|---|---|
| you write the rule | you give **examples**, with the right answers |
| the computer applies the rule to data | the computer **finds the rule** that fits the examples |
| out comes an answer | out comes a **model**: a rule you can use on new data |

In this module you will build machine learning from scratch, with nothing but NumPy and the maths you already know. When you later use big machine learning libraries, you will know exactly what they do inside.

## Rules or examples?

Imagine you want a program that warns people about suspicious messages, the kind that try to trick you into clicking a link. You could write rules by hand: "more than 3 links", "contains the word 'winner'", "written in capital letters". Rules like these are easy to understand. But they are hard to get right, tricksters soon learn to avoid them, and someone has to keep rewriting them.

The machine learning way: collect thousands of messages that people have already **labelled** as "suspicious" or "fine", and let the computer find the rule that best separates them. If the tricksters change their messages, collect new examples and train again.

## The smallest learning machine

Let us build a learning machine so small you can see every part of it. Each example is a message, described by just **one number**: how many links it contains. Each example also has a **label**: 1 for suspicious, 0 for fine.

Our model is a simple rule: "a message is suspicious if it has **at least t** links". The number `t` is the model's **parameter**: the part that can change. Learning means **finding the best value of t**. With so few possibilities, we can simply try them all, and keep the one that gets the most examples right:

```python run
import numpy as np

links = np.array([0, 1, 7, 2, 9, 0, 5, 1, 6, 3, 8, 0])       # one number per message
suspicious = np.array([0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0])  # the right answers

best_t, best_accuracy = None, 0
for t in range(11):
    predictions = (links >= t).astype(int)       # the model: suspicious if links >= t
    accuracy = (predictions == suspicious).mean()
    print(f"t = {t:>2}: {accuracy:.0%} right")
    if accuracy > best_accuracy:
        best_t, best_accuracy = t, accuracy

print("learned: suspicious if links >=", best_t)
print("a new message with 7 links is", "suspicious" if 7 >= best_t else "fine")
```

Let us read the results. With `t = 0`, every message is called suspicious, so only the suspicious ones are right: 42%. As `t` grows, more fine messages are correctly let through. At `t = 4` every example is right: 100%. Bigger values start letting suspicious messages through, and the score falls again. The loop keeps the first best value, 4.

Then we use the learned rule on a **new** message it has never seen. That is the whole point: the rule was learned from old examples, so that it can be used on new ones.

## The words of machine learning

That tiny loop contains every idea of machine learning. Here are their names, which you will use for the rest of the course:

| Word | Meaning | In our example |
|---|---|---|
| **features** (input, often called `X`) | what we know about each example | the number of links |
| **label** (target, often called `y`) | the right answer for each example | suspicious (1) or fine (0) |
| **model** | a rule with adjustable parts, which turns features into a prediction | "suspicious if links ≥ t" |
| **parameters** | the adjustable parts of the model | the threshold `t` |
| **loss** | a number that says how **badly** the model fits the examples | the share it gets wrong: 1 − accuracy |
| **training** | searching for the parameter values with the smallest loss | trying every `t` and keeping the best |
| **prediction** | using the trained model on a new example | "7 links: suspicious" |

Real models have more features (a message might be described by thousands of numbers) and many more parameters: a large language model has billions. Trying every possible value is then impossible, so they use a cleverer search called **gradient descent**, which you will meet two lessons from now. But the idea never changes: **adjust the parameters to make the loss small.**

## Kinds of learning

Machine learning comes in a few big families:

- **Supervised learning**: every example comes with its label, the right answer, like a teacher marking work. There are two kinds:
  - **Regression** predicts a **number**: the price of a flat, tomorrow's temperature, how long a delivery will take.
  - **Classification** predicts a **category**: suspicious or fine, which digit is in a picture, which language a sentence is in.
- **Unsupervised learning**: there are no labels. The computer looks for structure by itself, such as groups of customers who shop in similar ways.
- **Reinforcement learning**: the computer learns by trying actions and getting rewards or penalties, like learning to play a game by playing it many times.

This course concentrates on **supervised learning**, the most used kind. This module is about regression, and the next one about classification.

## The steps of a machine learning project

Every project, from a school science fair to a big company, follows roughly the same steps:

1. **Ask a clear question.** What exactly should be predicted, and what would a useful answer look like?
2. **Collect and clean the data.** Module 14 was all about this step, and it usually takes the most time.
3. **Choose the features and the model.**
4. **Train** the model on some of the data.
5. **Test** it on data it has **never seen**. Doing well on the training examples proves very little: a model might just have memorised them, like a pupil who learned the answers to the practice questions by heart.
6. **Use it, and keep checking it**, because the world changes and models go out of date.

## What learning cannot do

A model learns whatever patterns are in its examples, **including their mistakes and unfairness**. If all the labelled messages came from one country, the model may fail on messages from another. If past decisions were unfair to some group of people, a model trained to copy those decisions will copy the unfairness too, and do it faster and on a bigger scale.

A model also cannot know anything that is not in its data. And, like the AI assistants in the very first lesson of this course, it can be confidently wrong. That is why the data deserves as much care as the code, and why people who understand how models work, and can check them, matter so much.

## Common mistakes

**Mixing up features and labels.** Features are what you know; the label is what you want to predict.

**Mixing up parameters and data.** The data is given. The parameters are what training changes.

**Trusting the score on the training examples.** A model must be tested on examples it has never seen.

**Thinking a model is neutral.** It copies what is in its data, good and bad.

## Your turn

```exercise
title: Learn a threshold
prompt: |
  A café wants to predict whether a day will be **busy** (1) or not (0) from the forecast temperature. Write `train_threshold(temps, busy)`. It tries every whole-number threshold `t` from the lowest to the highest temperature (both included) for the rule "busy if temp ≥ t", and returns `(t, accuracy)` for the threshold with the highest accuracy on the examples. If several thresholds tie, return the **lowest** one.

  Then train it on the data in the starter, and print the result.
starter: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])
solution: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])

  def train_threshold(temps, busy):
      best_t, best_accuracy = None, -1.0
      for t in range(int(temps.min()), int(temps.max()) + 1):
          accuracy = float(((temps >= t).astype(int) == busy).mean())
          if accuracy > best_accuracy:
              best_t, best_accuracy = t, accuracy
      return best_t, best_accuracy

  print(train_threshold(temps, busy))
tests: |
  import numpy as np
  t, accuracy = train_threshold(temps, busy)
  check(t == 20 and abs(accuracy - 11 / 12) < 1e-9, "On the example data, the best threshold is 20, with 11 of the 12 days right.")
  t2, accuracy2 = train_threshold(np.array([1, 2, 3, 4]), np.array([0, 0, 1, 1]))
  check((t2, accuracy2) == (3, 1.0), "For temperatures 1 to 4 with labels 0, 0, 1, 1, the threshold is 3, with accuracy 1.0.")
  t3, _ = train_threshold(np.array([10, 20]), np.array([1, 1]))
  check(t3 == 10, "When several thresholds tie, return the lowest.")
hints:
  - "Loop t over range(temps.min(), temps.max() + 1)."
  - "Predictions: (temps >= t).astype(int). Accuracy: (predictions == busy).mean()."
  - "Use > (not >=) to compare with the best accuracy so far, so the lowest tying threshold is kept."
```

```exercise
title: The loss of a rule
prompt: |
  Write `loss(t, temps, busy)`: the share of days that the rule "busy if temp ≥ t" gets **wrong** (a float from 0 to 1). Then use it to find `best_t`, the threshold from 10 to 30 with the **smallest** loss (the lowest one if tied), with `min` and a key function.

  Print `best_t` and its loss rounded to 3 decimals: `20 0.083`
starter: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])

  def loss(t, temps, busy):
      return 0.0
solution: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])

  def loss(t, temps, busy):
      predictions = (temps >= t).astype(int)
      return float((predictions != busy).mean())

  best_t = min(range(10, 31), key=lambda t: loss(t, temps, busy))
  print(best_t, round(loss(best_t, temps, busy), 3))
tests: |
  import numpy as np
  check(abs(loss(20, temps, busy) - 1 / 12) < 1e-9, "loss(20, ...) should be 1/12: one day of 12 is wrong.")
  check(loss(10, temps, busy) == 0.5, "loss(10, ...) should be 0.5: every day is called busy, and 6 of 12 are not.")
  check(loss(30, np.array([31, 5]), np.array([1, 0])) == 0.0, "A perfect rule has a loss of 0.")
  check(defined("best_t") and best_t == 20, "best_t should be 20.")
  check(output.strip() == "20 0.083", "Print best_t and its loss: 20 0.083")
hints:
  - "The loss is the share of wrong predictions: (predictions != busy).mean()."
  - "min(range(10, 31), key=lambda t: loss(t, temps, busy)) keeps the first smallest one."
```

```exercise
title: Name the parts
prompt: |
  A school wants to predict each pupil's maths test mark from how many hours they practised. They use the rule `mark = a × hours + c`, and search for the best `a` and `c` using last year's pupils.

  Fill in the dictionary `parts` with the right word from this list for each description: `"feature"`, `"label"`, `"parameter"`, `"loss"`, `"prediction"`. Then set `kind` to `"regression"` or `"classification"`.
starter: |
  parts = {
      "hours practised": "",
      "the mark a pupil really got": "",
      "a": "",
      "the average error on last year's pupils": "",
      "the mark the rule gives a new pupil": "",
  }
  kind = ""
solution: |
  parts = {
      "hours practised": "feature",
      "the mark a pupil really got": "label",
      "a": "parameter",
      "the average error on last year's pupils": "loss",
      "the mark the rule gives a new pupil": "prediction",
  }
  kind = "regression"
tests: |
  want = {"hours practised": "feature", "the mark a pupil really got": "label", "a": "parameter", "the average error on last year's pupils": "loss", "the mark the rule gives a new pupil": "prediction"}
  for key, value in want.items():
      check(parts.get(key) == value, "Look again at {!r}: which word fits?".format(key))
  check(kind == "regression", "A mark is a number, so this is regression.")
hints:
  - "What you know about each pupil is a feature; the right answer is the label."
  - "a and c are changed by the search: they are parameters."
  - "Predicting a number (a mark) is regression; predicting a category is classification."
```

```quiz
- q: "What is the big difference between ordinary programming and machine learning?"
  options:
    - "Machine learning does not use code"
    - "In machine learning, the computer finds the rule from examples, instead of a person writing it"
    - "Machine learning is always right"
  answer: 1
  explain: "You give examples with answers; training finds the rule that fits them."
- q: "In machine learning, what are the parameters of a model?"
  options:
    - "The input data"
    - "The adjustable values that training changes so the model fits the examples"
    - "The right answers"
  answer: 1
  explain: "Training searches for parameter values; features and labels are the data."
- q: "Predicting tomorrow's number of visitors to a museum is..."
  options:
    - "Regression"
    - "Classification"
    - "Unsupervised learning"
  answer: 0
  explain: "Predicting a number is regression; predicting a category is classification."
- q: "What makes a learning problem supervised?"
  options:
    - "A person watches the computer while it trains"
    - "Every training example comes with its right answer, the label"
    - "The model has many parameters"
  answer: 1
  explain: "Labels play the role of the teacher who marks the work."
- q: "Why is a high score on the training examples not enough?"
  options:
    - "Scores are always wrong"
    - "The model must work on new examples; it may just have memorised the old ones"
    - "Training data is always too small"
  answer: 1
  explain: "Only testing on unseen examples shows whether a model has really learned."
- q: "A model is trained on past decisions that were unfair to some people. What happens?"
  options:
    - "The model automatically becomes fair"
    - "The model learns to repeat the unfairness"
    - "The model refuses to train"
  answer: 1
  explain: "A model copies the patterns in its data, including the unfair ones."
```

## Key ideas

- **Machine learning** finds a rule from **examples** with their right answers, instead of a person writing the rule.
- **Features** go in, **labels** are the right answers, a **model** turns features into **predictions**, and its **parameters** are what **training** adjusts to make the **loss** (how badly it fits) small.
- **Regression** predicts numbers; **classification** predicts categories. Both are **supervised** learning.
- A machine learning project: question, data, features and model, training, testing on **unseen** data, use and monitoring.
- Models copy the patterns and the flaws of their data.

## New words

- **Machine learning**: finding rules from examples instead of writing them by hand.
- **Feature**: a piece of information about an example that the model uses.
- **Label**: the right answer for an example.
- **Model**: a rule with adjustable parameters that turns features into predictions.
- **Parameter**: an adjustable value inside a model.
- **Loss**: a number that measures how badly a model fits the examples.
- **Training**: searching for the parameter values with the smallest loss.
- **Regression / classification**: predicting a number / predicting a category.
- **Supervised learning**: learning from examples that have labels.
