---
title: What does it mean for a machine to learn?
status: published
packages: [numpy]
description: Understand machine learning as finding parameters that fit examples, learn the vocabulary of features, labels, models and training, and see learning happen in a tiny example.
objectives:
  - "Explain the difference between writing rules and learning them from examples"
  - "Use the vocabulary: features, labels, model, parameters, training, prediction"
  - "Distinguish regression from classification, and supervised from unsupervised learning"
---
Until now, you have told computers exactly what to do. Machine learning turns that around: you give the computer **examples**, and it finds the rule. This module builds the core ideas from scratch with NumPy, so that later you will know what any machine learning library is doing underneath.

## Rules versus examples

Suppose you want to flag suspicious messages. You could write rules by hand: more than 3 links, the word "winner", all capitals. Rules are clear, but they are hard to get right, and they need rewriting whenever the messages change.

The machine learning approach: collect messages that people have already labelled as suspicious or fine, and let the computer **choose the rule that best fits those examples**. That choice is the "learning".

## The smallest learning machine

Here is a model with one **parameter**: a threshold on the number of links. "Training" means trying every threshold and keeping the one that classifies the labelled examples best:

```python run
import numpy as np

links = np.array([0, 1, 7, 2, 9, 0, 5, 1, 6, 3, 8, 0])      # feature: links per message
suspicious = np.array([0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0])  # label: 1 = suspicious

best_t, best_acc = None, 0
for t in range(11):
    predictions = (links >= t).astype(int)                  # the model: "suspicious if links >= t"
    accuracy = (predictions == suspicious).mean()
    if accuracy > best_acc:
        best_t, best_acc = t, accuracy
print(f"learned threshold: {best_t}, accuracy on the examples: {best_acc:.0%}")
print("new message with 4 links:", "suspicious" if 4 >= best_t else "fine")
```

That loop contains every ingredient of machine learning:

| Term | Here |
|---|---|
| **features** (inputs, often called `X`) | the number of links |
| **labels** (targets, `y`) | suspicious or not |
| **model** | "suspicious if links ≥ t" |
| **parameters** | the threshold `t` |
| **training** | searching for the parameter values that fit the examples best |
| **loss** (or its opposite, a score) | how badly the model fits: here, 1 − accuracy |
| **prediction** | applying the trained model to a new input |

Real models have thousands or billions of parameters instead of one, and cannot try every value, so they use smarter search methods such as gradient descent (two lessons from now). The idea is the same.

## Kinds of learning

- **Supervised learning**: examples come with labels.
  - **Regression** predicts a number: a price, a temperature, a delivery time.
  - **Classification** predicts a category: spam or not, which digit, which language.
- **Unsupervised learning**: no labels; find structure, such as groups of similar customers.
- **Reinforcement learning**: learn actions from rewards, as in game-playing systems.

This course concentrates on supervised learning, the most widely used kind.

## The workflow

1. Define the question and what a useful answer looks like.
2. Collect and clean data (Module 14 was this step).
3. Choose features and a model.
4. Train on some of the data.
5. Evaluate on data the model has **never seen**: performance on the training examples is not evidence that it works.
6. Use it, and keep monitoring it, because the world changes.

## What learning cannot do

A model learns patterns in its examples, including their mistakes and biases. If the labelled messages came from one country, the model may fail elsewhere. If past decisions were unfair, a model trained on them learns to repeat them. Learning from data is powerful precisely because it copies what is in the data, so the data deserves as much care as the code.

````exercise
title: Learn a threshold
prompt: |
  A café wants to predict whether a day will be **busy** (1) from the forecast temperature. Write `train_threshold(temps, busy)` that tries every whole-number threshold `t` from the minimum to the maximum temperature (inclusive) for the rule "busy if temp ≥ t", and returns `(t, accuracy)` for the threshold with the highest accuracy on the examples. If several thresholds tie, return the **lowest**.

  Then train on the data in the starter and print the result.
starter: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])
solution: |
  import numpy as np

  temps = np.array([14, 22, 25, 18, 27, 16, 23, 29, 19, 21, 26, 15])
  busy = np.array([0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0])

  def train_threshold(temps, busy):
      best_t, best_acc = None, -1.0
      for t in range(int(temps.min()), int(temps.max()) + 1):
          acc = float(((temps >= t).astype(int) == busy).mean())
          if acc > best_acc:
              best_t, best_acc = t, acc
      return best_t, best_acc

  print(train_threshold(temps, busy))
tests: |
  import numpy as np
  t, acc = train_threshold(temps, busy)
  check(t == 20 and abs(acc - 11 / 12) < 1e-9, "On the example data the best threshold is 20, with 11 of 12 correct.")
  t2, acc2 = train_threshold(np.array([1, 2, 3, 4]), np.array([0, 0, 1, 1]))
  check((t2, acc2) == (3, 1.0), "For temps 1–4 with labels 0, 0, 1, 1 the threshold is 3, accuracy 1.0.")
  t3, _ = train_threshold(np.array([10, 20]), np.array([1, 1]))
  check(t3 == 10, "When several thresholds tie, return the lowest.")
hints:
  - "Loop t over `range(temps.min(), temps.max() + 1)`."
  - "Predictions: `(temps >= t).astype(int)`; accuracy: `(predictions == busy).mean()`."
  - "Use `>` (not `>=`) when comparing with the best accuracy so far, to keep the lowest tying threshold."
````

```quiz
- q: "In machine learning, what are the parameters of a model?"
  options:
    - "The input data"
    - "The values that training adjusts so the model fits the examples"
    - "The labels"
  answer: 1
  explain: "Training searches for parameter values; features and labels are the data."
- q: "Predicting tomorrow's number of visitors is…"
  options:
    - "Regression"
    - "Classification"
    - "Unsupervised learning"
  answer: 0
  explain: "Predicting a number is regression; predicting a category is classification."
- q: "Why is high accuracy on the training examples not enough?"
  options:
    - "Accuracy is always wrong"
    - "The model must work on new data it has never seen; it may have merely memorised the examples"
    - "Training data is always too small"
  answer: 1
  explain: "Evaluation on unseen data is the only evidence that a model generalises."
```

## Key ideas

- Machine learning finds the rule (the parameters of a model) that best fits labelled examples.
- Features and labels go in; training adjusts parameters to reduce a loss; prediction applies the result.
- Regression predicts numbers, classification predicts categories.
- Models copy the patterns, and the flaws, of their data; always evaluate on unseen data.
