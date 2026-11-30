---
title: Gradient descent
status: published
packages: [numpy]
description: Train a model by repeatedly stepping downhill on its loss, compute gradients of mean squared error, choose a learning rate, scale features, and write fully vectorised gradient descent.
objectives:
  - "Explain gradient descent as following the slope of the loss downhill"
  - "Compute the gradient of MSE for a linear model and update the parameters"
  - "Choose a learning rate, scale features and vectorise the training loop"
---
Least squares has an exact formula, but almost no other model does. Neural networks, for example, can only be trained by searching. The search method behind nearly all of modern machine learning is **gradient descent**, and it is simpler than its name suggests.

## Walking downhill in fog

Imagine standing on a hillside in thick fog, trying to reach the valley. You cannot see the valley, but you can feel which way the ground slopes under your feet. Take a step downhill, feel again, take another step. Eventually you reach the bottom.

For a model, the "landscape" is the **loss** as a function of the parameters, and the "slope under your feet" is the **gradient**: how much the loss changes when each parameter changes a tiny bit. Gradient descent repeats:

```text
parameter ← parameter − learning_rate × gradient
```

Subtracting the gradient moves against the slope, which is downhill.

## One parameter

Start with a model with only a weight, `prediction = w × x`, and the MSE loss. Calculus gives its gradient with respect to `w`:

```text
loss(w)     = mean((w·x − y)²)
d loss / dw = mean(2 · (w·x − y) · x)
```

You do not need to derive these yourself to use the method; the important part is reading them: the gradient is large when errors are large, and its sign tells you which direction reduces the error.

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])          # roughly y = 2x

w, learning_rate = 0.0, 0.05
for step in range(1, 31):
    error = w * x - y
    gradient = np.mean(2 * error * x)
    w -= learning_rate * gradient
    if step in (1, 2, 5, 10, 30):
        print(f"step {step:>2}: w = {w:.3f}, loss = {np.mean(error ** 2):.3f}")
```

Each step moves `w` closer to about 2, and the loss falls.

## The learning rate

The **learning rate** is the size of each step. Too small, and training takes forever; too large, and each step overshoots the valley, possibly further each time:

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

for lr in [0.001, 0.05, 0.16]:
    w = 0.0
    for _ in range(30):
        w -= lr * np.mean(2 * (w * x - y) * x)
    print(f"learning rate {lr}: w after 30 steps = {w:.3f}")
```

With 0.001 it is still far from 2 after 30 steps; with 0.16 every step overshoots further than the last, and `w` explodes. Finding a good learning rate is part of every training job.

## Weight and bias, vectorised

For a full linear model `prediction = X @ w + b` with any number of features, the gradients are:

```text
error = X @ w + b − y
d loss / dw = 2 / n · Xᵀ @ error
d loss / db = 2 · mean(error)
```

`Xᵀ @ error` computes, in one operation, how much each feature's weight contributed to the errors. This is the same code whether there are 2 features or 2,000:

```python run
import numpy as np

rng = np.random.default_rng(3)
n = 200
X = rng.uniform(0, 1, (n, 2))
y = X @ np.array([3.0, -2.0]) + 1.0 + rng.normal(0, 0.1, n)

w, b, lr = np.zeros(2), 0.0, 0.5
for epoch in range(500):
    error = X @ w + b - y
    w -= lr * 2 / n * (X.T @ error)
    b -= lr * 2 * error.mean()
print("learned w:", w.round(2), "b:", round(b, 2), "  (true: [3, -2] and 1)")
```

One pass over the training data is called an **epoch**.

## Scale your features

If one feature is measured in square metres (around 100) and another in kilometres (around 1), their gradients have very different sizes, and no single learning rate suits both. **Standardising** each feature (subtract its mean, divide by its standard deviation) puts them on the same scale, and gradient descent behaves much better:

```python run
import numpy as np

size = np.array([45.0, 62, 80, 95, 120, 140])
km_to_metro = np.array([0.3, 1.2, 0.5, 2.0, 0.8, 3.1])
X = np.column_stack([size, km_to_metro])
mean, std = X.mean(axis=0), X.std(axis=0)
X_scaled = (X - mean) / std
print(X_scaled.round(2))
print(X_scaled.mean(axis=0).round(6), X_scaled.std(axis=0))
```

Remember the `mean` and `std`: new data must be scaled with the **same** numbers before predicting.

````exercise
title: Train a line with gradient descent
prompt: |
  Write `train(x, y, lr=0.01, epochs=2000)` that learns `w` and `b` for `prediction = w × x + b` by gradient descent on the MSE, starting from `w = 0` and `b = 0`, and returns `(w, b)`. Use the gradients `mean(2 × error × x)` for `w` and `mean(2 × error)` for `b`, where `error = w × x + b − y`, and update both in each epoch.

  Train on the delivery data and print `w` and `b` rounded to 2 decimals. They should match the least squares answer to within 0.01.
starter: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

  def train(x, y, lr=0.01, epochs=2000):
      pass
solution: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

  def train(x, y, lr=0.01, epochs=2000):
      w, b = 0.0, 0.0
      for _ in range(epochs):
          error = w * x + b - y
          grad_w = np.mean(2 * error * x)
          grad_b = np.mean(2 * error)
          w -= lr * grad_w
          b -= lr * grad_b
      return float(w), float(b)

  w, b = train(km, minutes)
  print(round(w, 2), round(b, 2))
tests: |
  import numpy as np
  w, b = train(km, minutes)
  ref_w, ref_b = np.polyfit(km, minutes, 1)
  check(abs(w - ref_w) < 0.01 and abs(b - ref_b) < 0.01, "After 2000 epochs, w and b should be within 0.01 of the least squares answer ({:.2f}, {:.2f}).".format(ref_w, ref_b))
  w2, b2 = train(np.array([0.0, 1.0, 2.0]), np.array([1.0, 3.0, 5.0]), lr=0.1, epochs=3000)
  check(abs(w2 - 2) < 1e-3 and abs(b2 - 1) < 1e-3, "On y = 2x + 1 the training should find w = 2 and b = 1.")
  w0, b0 = train(km, minutes, epochs=0)
  check((w0, b0) == (0.0, 0.0), "With 0 epochs, w and b stay at 0.")
  check("polyfit" not in source and "lstsq" not in source, "Train with gradient descent, not a formula.")
hints:
  - "Inside the loop: compute the error, then both gradients, then update w and b."
  - "Compute both gradients from the same error before changing w or b."
````

````exercise
title: Vectorised training with scaled features
prompt: |
  Write `fit(X, y, lr=0.1, epochs=1000)` that:

  1. standardises the columns of `X` (store the column means and standard deviations);
  2. trains `w` (one weight per column) and `b` by vectorised gradient descent on the MSE, starting from zeros;
  3. returns a function `predict(X_new)` that scales `X_new` with the **stored** means and standard deviations and returns `X_scaled @ w + b`.

  Fit the apartment data and print the predicted price (thousands of euros, 1 decimal) of an 85 m² apartment, 12 years old.
starter: |
  import numpy as np

  X = np.array([[45, 30], [62, 12], [80, 25], [95, 5], [120, 40], [140, 8], [70, 18], [110, 15]], dtype=float)
  y = np.array([118.0, 172.0, 182.0, 231.0, 226.0, 314.0, 165.0, 247.0])

  def fit(X, y, lr=0.1, epochs=1000):
      pass
solution: |
  import numpy as np

  X = np.array([[45, 30], [62, 12], [80, 25], [95, 5], [120, 40], [140, 8], [70, 18], [110, 15]], dtype=float)
  y = np.array([118.0, 172.0, 182.0, 231.0, 226.0, 314.0, 165.0, 247.0])

  def fit(X, y, lr=0.1, epochs=1000):
      mean, std = X.mean(axis=0), X.std(axis=0)
      Xs = (X - mean) / std
      n = len(y)
      w, b = np.zeros(X.shape[1]), 0.0
      for _ in range(epochs):
          error = Xs @ w + b - y
          w -= lr * 2 / n * (Xs.T @ error)
          b -= lr * 2 * error.mean()

      def predict(X_new):
          return ((np.asarray(X_new, dtype=float) - mean) / std) @ w + b
      return predict

  predict = fit(X, y)
  print(round(float(predict(np.array([[85, 12]]))[0]), 1))
tests: |
  import numpy as np
  p = fit(X, y)
  A = np.column_stack([X, np.ones(len(y))])
  coef, *_ = np.linalg.lstsq(A, y, rcond=None)
  new = np.array([[85.0, 12.0], [50.0, 35.0]])
  check(np.allclose(p(new), np.column_stack([new, np.ones(2)]) @ coef, atol=0.05), "fit should converge to the least squares predictions (within 0.05).")
  check(np.allclose(p(X), A @ coef, atol=0.05), "Predictions on the training data should match least squares too.")
  want = round(float(np.array([85, 12, 1.0]) @ coef), 1)
  check(abs(float(output.strip()) - want) <= 0.1, "Print the prediction for 85 m², 12 years: about {}.".format(want))
  check("lstsq" not in source.split("def fit")[1] if "def fit" in source else False, "Train with gradient descent inside fit.")
hints:
  - "Standardise with `(X - mean) / std`, keeping mean and std for predict."
  - "Gradient for the weights: `2 / n * (Xs.T @ error)`; for the bias: `2 * error.mean()`."
  - "Define predict inside fit, so it remembers mean, std, w and b (a closure), and return it."
````

```quiz
- q: "In gradient descent, why do we subtract the gradient?"
  options:
    - "The gradient points uphill, so subtracting it moves downhill, reducing the loss"
    - "To make the parameters smaller"
    - "Because the gradient is always negative"
  answer: 0
  explain: "The gradient points in the direction of steepest increase of the loss."
- q: "Training loss grows larger and larger each epoch. What is the most likely cause?"
  options:
    - "Too many features"
    - "The learning rate is too large, so each step overshoots"
    - "The data is sorted"
  answer: 1
  explain: "Overshooting steps make the parameters oscillate and diverge."
- q: "After standardising the training features, how must new inputs be scaled?"
  options:
    - "With their own mean and standard deviation"
    - "With the mean and standard deviation of the training data"
    - "They should not be scaled"
  answer: 1
  explain: "The model's weights only make sense on the same scale it was trained on."
```

## Key ideas

- Gradient descent repeats `parameter -= learning_rate × gradient`, walking downhill on the loss.
- For MSE and a linear model, the gradients are `2/n · Xᵀ @ error` and `2 · mean(error)`.
- The learning rate controls step size: too small is slow, too large diverges.
- Standardise features, and reuse the training means and standard deviations for new data.
