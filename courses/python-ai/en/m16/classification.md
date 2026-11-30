---
title: Classification and logistic regression
status: published
packages: [numpy]
description: Predict a probability instead of a number. Squeeze a score into 0 to 1 with the sigmoid, measure mistakes with the log loss, train with gradient descent, and see why the decision boundary is a straight line.
objectives:
  - "Turn a weighted score into a probability with the sigmoid function"
  - "Explain the log loss, and why confident mistakes cost so much"
  - "Train logistic regression with gradient descent, using the gradient X.T @ (p − y) / n"
  - "Describe the decision boundary and the threshold, and the limits of a linear classifier"
---
A weather forecast does not just say "rain" or "no rain". It says "**70% chance** of rain". That is much more useful: at 70% you take an umbrella, at 10% you probably do not, and if you are planning a wedding outdoors, even 30% might worry you.

Good classifiers work the same way. Instead of only saying "suspicious" or "fine", they give a **probability**: "this message is 92% likely to be suspicious". Then people can decide what to do with it.

In this lesson you will build **logistic regression**, the most widely used classifier that gives probabilities. Despite its name, it is a **classification** model, not a regression model. It reuses almost everything from Module 15: a weighted sum, a loss and gradient descent. And, as you will see in two lessons' time, it is also a neural network with a single neuron.

## From a score to a probability

Start with the same weighted sum as linear regression. For each example, add up the features times their weights, plus a bias. We call the result the **score**:

```text
score = X @ w + b
```

A score can be any number: −50, 0.3, 1000. But a probability must be between 0 and 1. So we need a machine that **squeezes** any number into that range. That machine is the **sigmoid** function:

```text
sigmoid(z) = 1 ÷ (1 + e^(−z))
```

Here `e` is a special number, about 2.718, and `np.exp(z)` works out e to the power z. You do not need to work with `e` by hand; what matters is what the sigmoid **does**:

```python run
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

for z in [-6, -2, -1, 0, 1, 2, 6]:
    print(f"score {z:>2}  ->  probability {sigmoid(z):.3f}")
```

- A score of **0** becomes exactly **0.5**: completely unsure.
- Big **positive** scores become probabilities close to **1**: very sure it is class 1.
- Big **negative** scores become probabilities close to **0**: very sure it is class 0.
- It is **symmetric**: a score of +2 gives 0.881, and −2 gives 1 − 0.881 = 0.119.

Picture the sigmoid as an S-shaped slide: flat at 0 on the far left, rising steeply through the middle, and flat at 1 on the far right. So the model says: "the probability of class 1 is `sigmoid(X @ w + b)`".

## Deciding: the threshold

To turn a probability into a decision, compare it with a **threshold**, usually 0.5: class 1 if the probability is at least 0.5, otherwise class 0. Since the sigmoid gives exactly 0.5 for a score of 0, that is the same as "class 1 if the score is at least 0".

0.5 is only a starting point. If missing a fraudulent payment is much worse than double-checking an honest one, a bank might flag anything above 0.2. If false alarms are expensive, it might require 0.8. The model gives the probabilities; choosing the threshold is a decision for the people who understand the costs of each kind of mistake. The next lesson is all about measuring that.

```python run
import numpy as np

probabilities = np.array([0.05, 0.30, 0.45, 0.55, 0.70, 0.95])
for threshold in [0.2, 0.5, 0.8]:
    print(threshold, (probabilities >= threshold).astype(int))
```

## The loss: how surprised was the model?

For regression we used the mean squared error. For probabilities, there is a better loss: the **log loss** (also called **cross-entropy**). The idea is **surprise**. If the model said "99% sure it is class 1" and it was class 1, it is not surprised at all: tiny loss. If it said "99% sure" and it was class 0, it should be **very** surprised: huge loss.

For one example whose true class is 1, the loss is `−log(p)`, where p is the probability the model gave to class 1 (and `log` is the natural logarithm, `np.log`):

| The model's probability for the right class | Loss |
|---|---|
| 0.99 (confident and right) | 0.01 |
| 0.9 | 0.105 |
| 0.5 (unsure) | 0.693 |
| 0.1 | 2.303 |
| 0.01 (confident and wrong) | 4.605 |

Look how fast the loss grows as the model becomes confidently wrong. Being unsure costs a little; being sure and wrong costs a lot. That is exactly what we want from a model that gives probabilities: it is pushed to be confident only when it is right.

When the true class is 0, the probability of the right class is `1 − p`, so the loss is `−log(1 − p)`. Both cases fit in one formula, averaged over all examples:

```text
log loss = −mean( y × log(p) + (1 − y) × log(1 − p) )
```

When y is 1, the second part disappears; when y is 0, the first part disappears.

## Training with gradient descent

Here is a lovely surprise. The slope of the log loss (worked out with calculus) is:

```text
slopes for w = Xᵀ @ (p − y) / n
slope for b  = mean(p − y)
```

That is almost exactly the same as for linear regression in Module 15, with `p − y` playing the part of the error: how far the predicted probability is from the true answer (0 or 1). So the training loop looks very familiar. Here, two groups of points (say, loan applications that were approved or declined, described by two scaled features) are synthetic:

```python run
import numpy as np

rng = np.random.default_rng(5)
n = 100
X = np.vstack([rng.normal([-1, -1], 0.8, (n, 2)), rng.normal([1, 1], 0.8, (n, 2))])
y = np.array([0] * n + [1] * n)

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

w = np.zeros(2)
b = 0.0
learning_rate = 0.5
for epoch in range(301):
    p = sigmoid(X @ w + b)
    if epoch % 100 == 0:
        loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
        accuracy = ((p >= 0.5) == y).mean()
        print(f"epoch {epoch:>3}: loss {loss:.3f}, accuracy {accuracy:.1%}")
    w = w - learning_rate * X.T @ (p - y) / len(y)
    b = b - learning_rate * np.mean(p - y)
print("w:", w.round(2), "b:", round(b, 2))
```

At the start, with all weights 0, every probability is 0.5: the loss is 0.693 and the accuracy 50%, like guessing. After training, the loss is much lower and the model gets 97.5% of the examples right.

## The decision boundary

Where does the model switch from class 0 to class 1? Exactly where the score is 0: `w1 × x1 + w2 × x2 + b = 0`. With two features, that is the equation of a **straight line**, called the **decision boundary**. Everything on one side gets class 1, everything on the other side class 0.

For the model above, w is about (2.97, 2.85) and b about 0.08, so the boundary is roughly the line `x1 + x2 = 0`, running diagonally between the two groups.

Because its boundary is always straight (a flat plane with more features), logistic regression is a **linear classifier**. That is fine when a straight line can separate the classes reasonably well. But some patterns cannot be separated by any straight line: one class surrounding the other in a ring, for example. For those, we need something more flexible: a **neural network**, which you will build later in this module.

## Common mistakes

**Using the score as a probability.** Scores can be any number; only `sigmoid(score)` is a probability.

**Taking `log(0)`.** If a probability is exactly 0 or 1, `np.log` gives minus infinity. Clip the probabilities first, for example with `np.clip(p, 1e-12, 1 - 1e-12)`.

**Thinking 0.5 is the only threshold.** It is a default; choose the threshold from the costs of each kind of mistake.

**Expecting a straight boundary to fit any pattern.** Logistic regression is linear; curved patterns need more flexible models.

## Your turn

```exercise
title: The sigmoid
prompt: |
  Write `sigmoid(z)` so it works for a single number and for a NumPy array. Then write `predict_class(scores, threshold=0.5)`, which turns an array of scores into 0/1 classes (as ints): class 1 when `sigmoid(score)` is at least the threshold.

  Print `round(float(sigmoid(2)), 3)` and `predict_class(np.array([-3.0, 0.0, 0.4, 5.0]))`: `0.881` and `[0 1 1 1]`
starter: |
  import numpy as np

  def sigmoid(z):
      return z

  def predict_class(scores, threshold=0.5):
      return scores
solution: |
  import numpy as np

  def sigmoid(z):
      return 1 / (1 + np.exp(-z))

  def predict_class(scores, threshold=0.5):
      return (sigmoid(scores) >= threshold).astype(int)

  print(round(float(sigmoid(2)), 3))
  print(predict_class(np.array([-3.0, 0.0, 0.4, 5.0])))
tests: |
  import numpy as np
  check(abs(sigmoid(0) - 0.5) < 1e-12, "sigmoid(0) should be 0.5.")
  check(abs(sigmoid(2) + sigmoid(-2) - 1) < 1e-12, "sigmoid should be symmetric: sigmoid(2) + sigmoid(-2) = 1.")
  check(np.allclose(sigmoid(np.array([-100.0, 100.0])), [0, 1], atol=1e-9), "Very negative scores give about 0, very positive about 1.")
  out = predict_class(np.array([-3.0, 0.0, 0.4, 5.0]))
  check(list(out) == [0, 1, 1, 1] and out.dtype.kind in "iu", "predict_class should give [0 1 1 1] as ints.")
  check(list(predict_class(np.array([0.4, 2.0]), threshold=0.8)) == [0, 1], "With threshold 0.8, a score of 0.4 (probability 0.6) is class 0.")
  check(output_lines == ["0.881", "[0 1 1 1]"], "Print the two results.")
hints:
  - "sigmoid: 1 / (1 + np.exp(-z)) works for numbers and arrays."
  - "predict_class: (sigmoid(scores) >= threshold).astype(int)"
```

```exercise
title: The log loss
prompt: |
  Write `log_loss(y, p)`, the mean binary cross-entropy: `−mean(y × log(p) + (1 − y) × log(1 − p))`. First **clip** `p` to the range `[1e-12, 1 − 1e-12]` with `np.clip`, so a probability of exactly 0 or 1 never makes `log` return infinity.

  Print the loss for a confident right answer, `log_loss(np.array([1]), np.array([0.9]))`, and a confident wrong answer, `log_loss(np.array([1]), np.array([0.1]))`, rounded to 3 decimals: `0.105 2.303`
starter: |
  import numpy as np

  def log_loss(y, p):
      return 0.0
solution: |
  import numpy as np

  def log_loss(y, p):
      p = np.clip(p, 1e-12, 1 - 1e-12)
      return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

  print(round(log_loss(np.array([1]), np.array([0.9])), 3), round(log_loss(np.array([1]), np.array([0.1])), 3))
tests: |
  import numpy as np
  check(abs(log_loss(np.array([1, 0]), np.array([0.9, 0.1])) - (-np.log(0.9))) < 1e-9, "log_loss([1, 0], [0.9, 0.1]) should be −log(0.9): both answers are 90% right.")
  check(abs(log_loss(np.array([0]), np.array([0.5])) - np.log(2)) < 1e-9, "An unsure answer (0.5) costs log 2, about 0.693, whatever the class.")
  check(np.isfinite(log_loss(np.array([1]), np.array([0.0]))), "Clip p so that log_loss never returns infinity.")
  check(log_loss(np.array([1]), np.array([0.1])) > 2, "A confident wrong answer should cost a lot.")
  check(output.strip() == "0.105 2.303", "Print the two losses: 0.105 2.303")
hints:
  - "p = np.clip(p, 1e-12, 1 - 1e-12) first."
  - "Then -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))."
```

```exercise
title: Logistic regression from scratch
prompt: |
  Write:

  - `sigmoid(z)`;
  - `train_logistic(X, y, learning_rate=0.5, epochs=500)`: gradient descent from zeros, using the slopes `X.T @ (p − y) / n` and `mean(p − y)`, returning `(w, b)`;
  - `predict(X, w, b, threshold=0.5)`, which returns 0/1 predictions as ints.

  Train it on the starter's data (pupils' hours of study and practice tests taken → passed or not, already standardised), and print the training accuracy as a percentage with no decimals.
starter: |
  import numpy as np

  hours = np.array([1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 8, 9, 3, 5, 7, 1], dtype=float)
  tests = np.array([0, 1, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 0, 1, 1, 2], dtype=float)
  passed = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0])
  X = np.column_stack([hours, tests])
  X = (X - X.mean(axis=0)) / X.std(axis=0)
solution: |
  import numpy as np

  hours = np.array([1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 8, 9, 3, 5, 7, 1], dtype=float)
  tests = np.array([0, 1, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 0, 1, 1, 2], dtype=float)
  passed = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0])
  X = np.column_stack([hours, tests])
  X = (X - X.mean(axis=0)) / X.std(axis=0)

  def sigmoid(z):
      return 1 / (1 + np.exp(-z))

  def train_logistic(X, y, learning_rate=0.5, epochs=500):
      w = np.zeros(X.shape[1])
      b = 0.0
      for _ in range(epochs):
          p = sigmoid(X @ w + b)
          w = w - learning_rate * X.T @ (p - y) / len(y)
          b = b - learning_rate * np.mean(p - y)
      return w, b

  def predict(X, w, b, threshold=0.5):
      return (sigmoid(X @ w + b) >= threshold).astype(int)

  w, b = train_logistic(X, passed)
  print(f"{(predict(X, w, b) == passed).mean():.0%}")
tests: |
  import numpy as np
  check(abs(sigmoid(0) - 0.5) < 1e-12 and sigmoid(np.array([100.0]))[0] > 0.999, "sigmoid(0) is 0.5, and large scores give values near 1.")
  w, b = train_logistic(X, passed)
  p = 1 / (1 + np.exp(-(X @ w + b)))
  wr, br = np.zeros(2), 0.0
  for _ in range(500):
      pr = 1 / (1 + np.exp(-(X @ wr + br)))
      wr = wr - 0.5 * X.T @ (pr - passed) / 16
      br = br - 0.5 * np.mean(pr - passed)
  check(np.allclose(w, wr) and abs(b - br) < 1e-9, "train_logistic should follow the gradient descent updates from zeros exactly.")
  pred = predict(X, w, b)
  check(pred.dtype.kind in "iu" and set(np.unique(pred)) <= {0, 1}, "predict should return whole-number 0/1 predictions.")
  check(np.array_equal(predict(X, w, b, threshold=0.99), (p >= 0.99).astype(int)), "predict should use the threshold argument.")
  check(output.strip() == f"{(pred == passed).mean():.0%}", "Print the training accuracy as a percentage.")
hints:
  - "sigmoid: 1 / (1 + np.exp(-z))."
  - "In each epoch: p = sigmoid(X @ w + b), then update w with X.T @ (p - y) / len(y) and b with np.mean(p - y)."
  - "predict: (sigmoid(X @ w + b) >= threshold).astype(int)."
```

```exercise
title: Where is the boundary?
prompt: |
  A trained logistic regression model has `w = [2.0, -1.0]` and `b = 0.5`, for two features x1 and x2. Its decision boundary is where `2 × x1 − 1 × x2 + 0.5 = 0`.

  - Write `side(points)`, which returns the predicted class (0 or 1, as ints) for each row of `points`, using the **score** (no sigmoid needed): class 1 when the score is at least 0.
  - Write `boundary_x2(x1)`, which returns the x2 value on the boundary for a given x1 (solve the equation for x2).

  Print `side(np.array([[0, 0], [0, 3], [1, 2]]))` and `boundary_x2(1)`: `[1 0 1]` and `2.5`
starter: |
  import numpy as np

  w = np.array([2.0, -1.0])
  b = 0.5

  def side(points):
      return np.zeros(len(points), dtype=int)

  def boundary_x2(x1):
      return 0.0
solution: |
  import numpy as np

  w = np.array([2.0, -1.0])
  b = 0.5

  def side(points):
      return (points @ w + b >= 0).astype(int)

  def boundary_x2(x1):
      return (w[0] * x1 + b) / -w[1]

  print(side(np.array([[0, 0], [0, 3], [1, 2]])))
  print(boundary_x2(1))
tests: |
  import numpy as np
  check(list(side(np.array([[0, 0], [0, 3], [1, 2]]))) == [1, 0, 1], "side should give [1 0 1]: scores 0.5, -2.5 and 0.5.")
  check(abs(boundary_x2(1) - 2.5) < 1e-12 and abs(boundary_x2(0) - 0.5) < 1e-12, "boundary_x2(1) should be 2.5, and boundary_x2(0) should be 0.5.")
  x1 = 3.0
  check(abs(w[0] * x1 + w[1] * boundary_x2(x1) + b) < 1e-12, "A point on the boundary should have a score of 0.")
  check(output_lines == ["[1 0 1]", "2.5"], "Print the classes and the boundary point.")
hints:
  - "The score of every point at once: points @ w + b."
  - "From 2 × x1 − x2 + 0.5 = 0, move x2 to the other side: x2 = 2 × x1 + 0.5."
```

```quiz
- q: "`sigmoid(3)` is about 0.953. What is `sigmoid(-3)`?"
  options:
    - "About 0.047"
    - "About -0.953"
    - "About 0.5"
  answer: 0
  explain: "The sigmoid is symmetric: sigmoid(-z) = 1 - sigmoid(z), and probabilities are never negative."
- q: "What does the sigmoid function do?"
  options:
    - "Sorts the scores"
    - "Turns any score into a number between 0 and 1, read as a probability"
    - "Works out the loss"
  answer: 1
  explain: "Big positive scores give nearly 1, big negative scores nearly 0, and 0 gives 0.5."
- q: "The true class is 1. Which prediction gives the biggest log loss?"
  options:
    - "p = 0.9"
    - "p = 0.5"
    - "p = 0.05"
  answer: 2
  explain: "Being confident and wrong is punished hardest: −log(0.05) is about 3.0."
- q: "Why is logistic regression's decision boundary a straight line (with two features)?"
  options:
    - "Because the sigmoid is straight"
    - "Because p ≥ 0.5 exactly when the score X @ w + b ≥ 0, a straight-line equation"
    - "It is a curve"
  answer: 1
  explain: "The threshold on the probability is the same as a threshold on a weighted sum."
- q: "Who should choose the classification threshold?"
  options:
    - "It is always 0.5"
    - "People who understand the costs of the two kinds of mistake for this use"
    - "The training algorithm"
  answer: 1
  explain: "The model gives probabilities; the threshold reflects the costs of false alarms and misses."
```

## Key ideas

- **Logistic regression** is a classifier: it gives the probability of class 1 as `sigmoid(X @ w + b)`.
- The **sigmoid** squeezes any score into 0 to 1: 0 becomes 0.5, big positive scores approach 1, big negative scores approach 0.
- A **threshold** (0.5 by default) turns probabilities into classes; choose it from the costs of each kind of mistake.
- The **log loss** measures surprise: confident wrong answers cost far more than unsure ones.
- Gradient descent uses `X.T @ (p − y) / n` and `mean(p − y)`, just like linear regression.
- The **decision boundary** is a straight line (a **linear classifier**); curved patterns need neural networks.

## New words

- **Logistic regression**: a classifier that turns a weighted sum into a probability with the sigmoid.
- **Score**: the weighted sum of the features plus the bias, before the sigmoid.
- **Sigmoid**: an S-shaped function that squeezes any number into the range 0 to 1.
- **Probability**: a number from 0 to 1 that says how likely something is.
- **Threshold**: the probability above which an example is put in class 1.
- **Log loss** (cross-entropy): a loss for probabilities that punishes confident mistakes hardest.
- **Decision boundary**: the line (or surface) where a classifier switches from one class to the other.
- **Linear classifier**: a classifier whose decision boundary is straight.
