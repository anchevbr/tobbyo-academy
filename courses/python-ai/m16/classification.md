---
title: Classification and logistic regression
status: published
packages: [numpy]
description: Predict categories with logistic regression, turn scores into probabilities with the sigmoid function, train with the log loss and gradient descent, and choose a decision threshold.
objectives:
  - "Explain how logistic regression turns a weighted sum into a probability"
  - "Train a logistic regression model with gradient descent on the log loss"
  - "Make class predictions from probabilities with a threshold"
---
Regression predicts numbers. **Classification** predicts categories: will this customer cancel, is this transaction fraud, which digit is in this image. The simplest serious classifier is **logistic regression**, and despite its name it is a classification model. It is also, as you will see, a neural network with a single neuron.

## From score to probability

Start with the same weighted sum as linear regression, a **score** `z = X @ w + b`. A score can be any number, but a probability must lie between 0 and 1. The **sigmoid** function squeezes any number into that range:

```python run
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

for z in [-6, -2, 0, 2, 6]:
    print(f"z = {z:>2}  →  {sigmoid(z):.3f}")
```

Large positive scores become probabilities near 1, large negative scores near 0, and a score of 0 means 50%. The model therefore says: "the probability of class 1 is `sigmoid(X @ w + b)`".

## The loss: log loss

Mean squared error is not a good loss for probabilities. Logistic regression uses the **log loss** (also called binary **cross-entropy**):

```text
loss = −mean( y · log(p) + (1 − y) · log(1 − p) )
```

If the true class is 1, only `log(p)` counts: a confident correct prediction (p near 1) costs almost nothing, and a confident wrong one (p near 0) costs a lot. It punishes overconfident mistakes hard, which is exactly what you want from a probability.

Its gradient is remarkably simple, and looks just like linear regression's:

```text
d loss / dw = Xᵀ @ (p − y) / n        d loss / db = mean(p − y)
```

## Training

The data below is synthetic: two groups of points, the "approved" and "declined" loan applications, described by two standardised features.

```python run
import numpy as np

rng = np.random.default_rng(5)
n = 100
X = np.vstack([rng.normal([-1, -1], 0.8, (n, 2)), rng.normal([1, 1], 0.8, (n, 2))])
y = np.array([0] * n + [1] * n)

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

w, b, lr = np.zeros(2), 0.0, 0.5
for epoch in range(301):
    p = sigmoid(X @ w + b)
    if epoch % 100 == 0:
        loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
        print(f"epoch {epoch:>3}: loss {loss:.3f}, accuracy {((p >= 0.5) == y).mean():.0%}")
    w -= lr * X.T @ (p - y) / len(y)
    b -= lr * np.mean(p - y)
print("w:", w.round(2), "b:", round(b, 2))
```

## The decision boundary

The model predicts class 1 when `p ≥ 0.5`, that is, when the score `X @ w + b ≥ 0`. In two dimensions that boundary is a straight line: logistic regression is a **linear classifier**. It works well when a straight line (or a flat plane, in more dimensions) separates the classes reasonably, and fails when it cannot, such as one class surrounding the other. Neural networks, later in this module, remove that limitation.

## Thresholds

0.5 is only a default. If missing a fraudulent transaction is far worse than checking an honest one, flag anything above 0.2; if false alarms are expensive, require 0.8. The model gives probabilities; the threshold is a **business decision**. The next lesson shows how to measure the trade-off.

```python run
import numpy as np

p = np.array([0.05, 0.30, 0.45, 0.55, 0.70, 0.95])
for threshold in [0.2, 0.5, 0.8]:
    print(threshold, (p >= threshold).astype(int))
```

````exercise
title: Logistic regression from scratch
prompt: |
  Write:

  - `sigmoid(z)`;
  - `log_loss(y, p)`, the mean binary cross-entropy (clip `p` to `[1e-12, 1 − 1e-12]` with `np.clip` to avoid `log(0)`);
  - `train_logistic(X, y, lr=0.5, epochs=500)`, gradient descent from zeros, returning `(w, b)`;
  - `predict(X, w, b, threshold=0.5)`, returning 0/1 predictions as integers.

  Train on the starter's data (students' study hours and practice tests → passed or not) and print the training accuracy as a percentage with no decimals.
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

  def log_loss(y, p):
      p = np.clip(p, 1e-12, 1 - 1e-12)
      return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

  def train_logistic(X, y, lr=0.5, epochs=500):
      w, b = np.zeros(X.shape[1]), 0.0
      for _ in range(epochs):
          p = sigmoid(X @ w + b)
          w -= lr * X.T @ (p - y) / len(y)
          b -= lr * np.mean(p - y)
      return w, b

  def predict(X, w, b, threshold=0.5):
      return (sigmoid(X @ w + b) >= threshold).astype(int)

  w, b = train_logistic(X, passed)
  print(f"{(predict(X, w, b) == passed).mean():.0%}")
tests: |
  import numpy as np
  check(abs(sigmoid(0) - 0.5) < 1e-12 and sigmoid(np.array([100.0]))[0] > 0.999, "sigmoid(0) is 0.5 and large scores give values near 1.")
  check(abs(log_loss(np.array([1, 0]), np.array([0.9, 0.1])) - (-np.log(0.9))) < 1e-9, "log_loss([1, 0], [0.9, 0.1]) should be −log(0.9).")
  check(np.isfinite(log_loss(np.array([1]), np.array([0.0]))), "Clip p so that log_loss never returns infinity.")
  w, b = train_logistic(X, passed)
  p = 1 / (1 + np.exp(-(X @ w + b)))
  wr, br = np.zeros(2), 0.0
  for _ in range(500):
      pr = 1 / (1 + np.exp(-(X @ wr + br))); wr -= 0.5 * X.T @ (pr - passed) / 16; br -= 0.5 * np.mean(pr - passed)
  check(np.allclose(w, wr) and abs(b - br) < 1e-9, "train_logistic should follow the gradient updates from zeros exactly.")
  pred = predict(X, w, b)
  check(pred.dtype.kind in "iu" and set(np.unique(pred)) <= {0, 1}, "predict should return integer 0/1 predictions.")
  check(np.array_equal(predict(X, w, b, threshold=0.99), (p >= 0.99).astype(int)), "predict should respect the threshold argument.")
  check(output.strip() == f"{(pred == passed).mean():.0%}", "Print the training accuracy as a percentage.")
hints:
  - "sigmoid: `1 / (1 + np.exp(-z))`."
  - "The gradients are `X.T @ (p - y) / n` for w and `mean(p - y)` for b."
  - "predict: `(sigmoid(X @ w + b) >= threshold).astype(int)`."
````

```quiz
- q: "What does the sigmoid function do?"
  options:
    - "Sorts the scores"
    - "Turns any score into a number between 0 and 1, read as a probability"
    - "Computes the loss"
  answer: 1
  explain: "sigmoid(0) = 0.5; large positive scores approach 1, large negative approach 0."
- q: "Why is the decision boundary of logistic regression a straight line (in two dimensions)?"
  options:
    - "Because the sigmoid is straight"
    - "Because p ≥ 0.5 exactly when the linear score X @ w + b ≥ 0"
    - "It is a curve"
  answer: 1
  explain: "The threshold on p corresponds to a threshold on a linear function of the features."
- q: "Who should choose the classification threshold?"
  options:
    - "Always 0.5"
    - "Whoever understands the costs of the two kinds of mistake for this use"
    - "The training algorithm"
  answer: 1
  explain: "The model outputs probabilities; the threshold reflects the costs of false alarms and misses."
```

## Key ideas

- Logistic regression: probability = `sigmoid(X @ w + b)`.
- Trained by gradient descent on the log loss; gradients `Xᵀ(p − y)/n` and `mean(p − y)`.
- It is a linear classifier: its boundary is a line or plane.
- The threshold turns probabilities into decisions and should reflect the costs of errors.
