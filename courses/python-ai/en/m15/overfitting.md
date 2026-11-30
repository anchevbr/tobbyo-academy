---
title: Overfitting and generalisation
status: published
packages: [numpy]
description: A model can be too simple to see the pattern, or so flexible that it memorises the noise. Fit curves, watch overfitting happen, choose flexibility by validation, and tame it with more data and ridge.
objectives:
  - "Explain underfitting and overfitting, and recognise them from training and test errors"
  - "Fit curves with polynomial features and least squares"
  - "Choose how flexible a model should be with a validation set"
  - "Reduce overfitting with more data and with ridge regression, and explain what a hyperparameter is"
---
Draw a dozen dots on a page, roughly in the shape of a gentle hill, and ask three friends to draw "the line that goes through the pattern".

- The first friend takes a ruler and draws a **straight line**. It misses the hill completely: it is too simple to follow the shape.
- The second friend draws a **smooth curve** over the hill. It does not touch every dot exactly, but it clearly follows the pattern.
- The third friend wants to touch **every single dot**, so their line zigzags wildly up and down, swinging far off the page between the dots.

Now add a few new dots from the same hill. The smooth curve passes close to them. The straight line still misses the hill. And the zigzag? Between the old dots, it swings so wildly that it misses the new dots by miles.

The third friend's line is **overfitting**: it is so flexible that it followed not only the pattern, but also the random wobble (the noise) of those particular dots. The first friend's line is **underfitting**: it is too simple to capture the pattern at all. Finding the middle, a model that is "just right", is one of the central problems of machine learning, and this lesson is about how to do it.

## Curves from straight-line maths

So far, our models have been straight lines. But many patterns are curved. Here is a neat trick: give a linear model **curved features**. As well as `x`, add `x²` (x squared) and `x³` (x cubed) as extra columns. The model is still "a weight times each column, added up", so least squares works exactly as before, but the result can bend:

```python run
import numpy as np

def poly_features(x, degree):
    return np.column_stack([x ** d for d in range(degree + 1)])   # columns: 1, x, x², ...

print(poly_features(np.array([1.0, 2.0, 3.0]), 3))
```

Each row is one example; the columns are 1 (for the bias), x, x² and x³. A model with these features is called a **polynomial** of **degree** 3. The higher the degree, the more bends the curve can make, and the more flexible the model is:

- degree 1: a straight line;
- degree 2: one bend, like a hill or a valley;
- degree 3 or more: more and more wiggles.

## Watching overfitting happen

Let us make some synthetic data from a smooth wave, plus noise. We take 12 points to train on, and 50 more points from the same wave to test on. Then we fit polynomials of higher and higher degree, and compare the errors on the training points and the test points:

```python run
import numpy as np

rng = np.random.default_rng(4)

def wave(x):
    return np.sin(2 * np.pi * x)

def poly_features(x, degree):
    return np.column_stack([x ** d for d in range(degree + 1)])

def rmse(real, predicted):
    return np.sqrt(np.mean((real - predicted) ** 2))

x_train = np.sort(rng.uniform(0, 1, 12))
y_train = wave(x_train) + rng.normal(0, 0.25, 12)
x_test = rng.uniform(0, 1, 50)
y_test = wave(x_test) + rng.normal(0, 0.25, 50)

print("degree   train RMSE   test RMSE")
for degree in [0, 1, 3, 5, 9, 11]:
    w, *_ = np.linalg.lstsq(poly_features(x_train, degree), y_train, rcond=None)
    train_error = rmse(y_train, poly_features(x_train, degree) @ w)
    test_error = rmse(y_test, poly_features(x_test, degree) @ w)
    print(f"{degree:>6}   {train_error:10.3f}   {test_error:9.3f}")
```

Read the two columns together, from top to bottom:

- **Degree 0 and 1** are too simple: a flat line and a straight line cannot follow a wave. Both errors are high. That is **underfitting**.
- **Degree 3 and 5**: both errors are low, and close to each other. The model has captured the wave. Just right.
- **Degree 9**: the training error is even lower, but the test error has jumped to about 7: the curve swings wildly between the training points.
- **Degree 11**: with 12 parameters for 12 points, the curve can pass through **every** training point exactly. Its training error is practically 0. Its test error is in the hundreds. It has memorised the noise, like Sam learning the practice answers by heart.

Here is the most important sentence of this lesson: **the training error always goes down as a model gets more flexible, but the test error does not.** That is why you must never judge a model by its training error. The **gap** between the training error and the test error is the warning sign of overfitting.

A model that works well on new data is said to **generalise** well. Generalising, not memorising, is the whole point of learning.

## Choosing the flexibility with validation

So how do you choose the degree? Not with the training error (it always prefers the most flexible model), and not with the test set (it must stay unseen until the end, as you learned in the last lesson). Use a **validation set**:

1. Train each candidate model (each degree) on the training set.
2. Measure each one's error on the validation set.
3. Keep the one with the lowest validation error.
4. At the very end, measure that one model on the test set, once.

The degree is a **hyperparameter**: a setting **you** choose before training, as opposed to a parameter (a weight) that training learns. The learning rate and the number of epochs are hyperparameters too.

## More data helps

Overfitting happens when a flexible model has too few examples to pin it down. With more examples, the noise of individual points averages out, and a flexible model has less room to memorise. Watch the same degree-9 model trained on 12 points and on 200 points:

```python run
import numpy as np

def wave(x):
    return np.sin(2 * np.pi * x)

def poly_features(x, degree):
    return np.column_stack([x ** d for d in range(degree + 1)])

def rmse(real, predicted):
    return np.sqrt(np.mean((real - predicted) ** 2))

rng = np.random.default_rng(4)
x_test = rng.uniform(0, 1, 50)
y_test = wave(x_test) + rng.normal(0, 0.25, 50)

for n in [12, 200]:
    r = np.random.default_rng(8)
    x = r.uniform(0, 1, n)
    y = wave(x) + r.normal(0, 0.25, n)
    w, *_ = np.linalg.lstsq(poly_features(x, 9), y, rcond=None)
    print(f"{n:>3} training points: test RMSE {rmse(y_test, poly_features(x_test, 9) @ w):.3f}")
```

With 200 points, the same flexible model behaves beautifully. That is one reason modern AI needs so much data: very flexible models, such as neural networks with millions of parameters, need huge numbers of examples to learn patterns instead of memorising.

## Regularisation: a penalty for wild weights

Look inside an overfitted polynomial and you find **enormous** weights, some hugely positive and some hugely negative, cancelling each other out between the training points and swinging wildly everywhere else. So here is another idea: keep the flexible model, but **penalise big weights**.

**Ridge regression** changes the loss to:

```text
loss = MSE + λ × (sum of the squared weights)
```

The Greek letter **λ** (said "lambda") sets how strong the penalty is. Now the model must balance two wishes: fit the examples well, **and** keep its weights small. It is like giving the zigzagging friend a rule: "you may bend the line, but every bend costs you". Ridge regression still has an exact answer:

```text
w = (XᵀX + λI)⁻¹ Xᵀy
```

You do not need to follow the algebra. `I` is the **identity matrix**: a square of zeros with ones along the diagonal, made by `np.eye`. In NumPy, `np.linalg.solve` finds `w` directly:

```python run
import numpy as np

def wave(x):
    return np.sin(2 * np.pi * x)

def poly_features(x, degree):
    return np.column_stack([x ** d for d in range(degree + 1)])

def rmse(real, predicted):
    return np.sqrt(np.mean((real - predicted) ** 2))

rng = np.random.default_rng(4)
x_train = np.sort(rng.uniform(0, 1, 12))
y_train = wave(x_train) + rng.normal(0, 0.25, 12)
x_test = rng.uniform(0, 1, 50)
y_test = wave(x_test) + rng.normal(0, 0.25, 50)

X = poly_features(x_train, 9)
X_test = poly_features(x_test, 9)
for lam in [0, 1e-6, 1e-3, 1e-1, 10]:
    w = np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y_train)
    print(f"λ = {lam:<6} test RMSE {rmse(y_test, X_test @ w):8.3f}   biggest weight {np.abs(w).max():12.1f}")
```

With no penalty (λ = 0), the biggest weight is in the millions and the test error is huge. A tiny penalty (λ = 0.000001) brings the test error right down. But too much penalty (λ = 10) squeezes the weights so hard that the model can hardly bend at all, and it underfits again. λ is another **hyperparameter**, chosen with a validation set. (To keep the example simple, it also penalises the bias; libraries usually do not.)

## The remedies, in short

When a model overfits, you can:

1. **Choose a simpler model**, or fewer features, using a validation set to decide.
2. **Get more data.**
3. **Regularise**: penalise big weights, as ridge regression does.
4. **Stop training early**: with gradient descent, watch the validation error and stop when it starts to rise. (Neural networks use this a lot.)

When a model underfits, do the opposite: a more flexible model, better features, or less regularisation.

## Common mistakes

**Choosing the model with the lowest training error.** It always picks the most flexible model. Use validation error.

**Thinking more flexible is always better.** Past a point, extra flexibility only fits noise.

**Confusing parameters with hyperparameters.** Training learns the parameters (weights); you choose the hyperparameters (degree, λ, learning rate) with validation.

**Setting λ by looking at the test set.** That leaks the test set into your choices.

## Your turn

```exercise
title: Polynomial features
prompt: |
  Write `poly_features(x, degree)`, which returns a table with one row per value in `x`, and the columns 1, x, x², ..., up to x to the power `degree`.

  Print `poly_features(np.array([2.0, 3.0]), 3)`:

  `[[ 1.  2.  4.  8.] [ 1.  3.  9. 27.]]`
starter: |
  import numpy as np

  def poly_features(x, degree):
      return x
solution: |
  import numpy as np

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  print(poly_features(np.array([2.0, 3.0]), 3))
tests: |
  import numpy as np
  out = poly_features(np.array([2.0, 3.0]), 3)
  check(np.shape(out) == (2, 4) and np.allclose(out, [[1, 2, 4, 8], [1, 3, 9, 27]]), "poly_features([2, 3], 3) should be [[1, 2, 4, 8], [1, 3, 9, 27]].")
  check(np.allclose(poly_features(np.array([5.0, -1.0]), 0), [[1], [1]]), "Degree 0 is just a column of ones.")
  check(np.allclose(poly_features(np.array([4.0]), 1), [[1, 4]]), "Degree 1 is the ones column and x.")
hints:
  - "One column per power d from 0 to degree: x ** d."
  - "np.column_stack([x ** d for d in range(degree + 1)])"
```

```exercise
title: Pick the degree by validation
prompt: |
  Write `best_degree(x_train, y_train, x_val, y_val, max_degree)`. For each degree from 0 to `max_degree`, it fits a polynomial to the **training** data with `np.linalg.lstsq`, and measures the RMSE on the **validation** data. It returns the degree with the lowest validation RMSE (the lowest degree if tied). A `poly_features` function is given.

  Print the best degree for the data in the starter, with `max_degree=8`. The hidden rule is a curve with one bend, so you would expect a low degree.
starter: |
  import numpy as np

  rng = np.random.default_rng(1)
  x_train = rng.uniform(-1, 1, 20)
  y_train = 1 - 2 * x_train + 3 * x_train ** 2 + rng.normal(0, 0.3, 20)
  x_val = rng.uniform(-1, 1, 30)
  y_val = 1 - 2 * x_val + 3 * x_val ** 2 + rng.normal(0, 0.3, 30)

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  def best_degree(x_train, y_train, x_val, y_val, max_degree):
      return max_degree
solution: |
  import numpy as np

  rng = np.random.default_rng(1)
  x_train = rng.uniform(-1, 1, 20)
  y_train = 1 - 2 * x_train + 3 * x_train ** 2 + rng.normal(0, 0.3, 20)
  x_val = rng.uniform(-1, 1, 30)
  y_val = 1 - 2 * x_val + 3 * x_val ** 2 + rng.normal(0, 0.3, 30)

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  def best_degree(x_train, y_train, x_val, y_val, max_degree):
      best, best_error = None, None
      for degree in range(max_degree + 1):
          w, *_ = np.linalg.lstsq(poly_features(x_train, degree), y_train, rcond=None)
          error = np.sqrt(np.mean((y_val - poly_features(x_val, degree) @ w) ** 2))
          if best_error is None or error < best_error:
              best, best_error = degree, error
      return best

  print(best_degree(x_train, y_train, x_val, y_val, 8))
tests: |
  import numpy as np
  def ref(xt, yt, xv, yv, m):
      best, best_error = None, None
      for d in range(m + 1):
          P = np.column_stack([xt ** k for k in range(d + 1)])
          w, *_ = np.linalg.lstsq(P, yt, rcond=None)
          e = np.sqrt(np.mean((yv - np.column_stack([xv ** k for k in range(d + 1)]) @ w) ** 2))
          if best_error is None or e < best_error:
              best, best_error = d, e
      return best
  want = ref(x_train, y_train, x_val, y_val, 8)
  check(best_degree(x_train, y_train, x_val, y_val, 8) == want, "best_degree should be {} for the starter data.".format(want))
  check(want <= 3, "The best degree should be small for a curve with one bend.")
  r = np.random.default_rng(3)
  xa = r.uniform(-1, 1, 30); ya = 2 * xa + 1 + r.normal(0, 0.05, 30)
  xb = r.uniform(-1, 1, 30); yb = 2 * xb + 1 + r.normal(0, 0.05, 30)
  check(best_degree(xa, ya, xb, yb, 6) == ref(xa, ya, xb, yb, 6), "best_degree should follow the same steps on other data.")
  check(output.strip() == str(want), "Print the best degree.")
hints:
  - "Loop over degree from 0 to max_degree, fitting on the training data only."
  - "Measure the RMSE on the validation data, and remember the degree with the smallest one."
  - "Use < (not <=) so the lowest degree wins a tie."
```

```exercise
title: More data tames overfitting
prompt: |
  Write `test_error(n, seed)`. It makes `n` training points from the wave with `r = np.random.default_rng(seed)`: `x = r.uniform(0, 1, n)` and `y = wave(x) + r.normal(0, 0.25, n)`, fits a **degree-9** polynomial with `np.linalg.lstsq`, and returns its RMSE on the fixed test set `x_test`, `y_test` in the starter.

  Print `test_error(12, 8)` and `test_error(200, 8)`, rounded to 2 decimals. The first should be far bigger than the second.
starter: |
  import numpy as np

  def wave(x):
      return np.sin(2 * np.pi * x)

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  rng = np.random.default_rng(4)
  x_test = rng.uniform(0, 1, 50)
  y_test = wave(x_test) + rng.normal(0, 0.25, 50)

  def test_error(n, seed):
      return 0.0
solution: |
  import numpy as np

  def wave(x):
      return np.sin(2 * np.pi * x)

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  rng = np.random.default_rng(4)
  x_test = rng.uniform(0, 1, 50)
  y_test = wave(x_test) + rng.normal(0, 0.25, 50)

  def test_error(n, seed):
      r = np.random.default_rng(seed)
      x = r.uniform(0, 1, n)
      y = wave(x) + r.normal(0, 0.25, n)
      w, *_ = np.linalg.lstsq(poly_features(x, 9), y, rcond=None)
      predictions = poly_features(x_test, 9) @ w
      return float(np.sqrt(np.mean((y_test - predictions) ** 2)))

  print(round(test_error(12, 8), 2), round(test_error(200, 8), 2))
tests: |
  small = test_error(12, 8)
  big = test_error(200, 8)
  check(small > 2, "With 12 training points, the degree-9 model should overfit badly: a test RMSE well above 2 (yours is {:.2f}).".format(small))
  check(big < 0.4, "With 200 training points, the test RMSE should be small, below 0.4 (yours is {:.2f}).".format(big))
  check(test_error(200, 8) == big, "The same seed should give the same answer.")
  check(len(output.split()) == 2, "Print the two test errors.")
hints:
  - "r = np.random.default_rng(seed); then x and y as in the prompt."
  - "w, *_ = np.linalg.lstsq(poly_features(x, 9), y, rcond=None)"
  - "The RMSE on the test set: np.sqrt(np.mean((y_test - poly_features(x_test, 9) @ w) ** 2))"
```

```exercise
title: Ridge regression
prompt: |
  Write `ridge(X, y, lam)`, which returns the weights `w = (XᵀX + λI)⁻¹ Xᵀy`. Use `np.linalg.solve(A, b)`, which finds `w` with `A @ w = b` more accurately than working out an inverse.

  Then check two facts on the starter's data, and print them:

  - `same`: with `lam = 0`, ridge gives the same weights as `np.linalg.lstsq` (True or False);
  - `shrinking`: as `lam` grows through 0, 1, 10 and 100, the size of the weights, `np.linalg.norm(w)`, never grows (True or False).
starter: |
  import numpy as np

  rng = np.random.default_rng(2)
  X = rng.normal(0, 1, (40, 5))
  y = X @ np.array([4.0, -3.0, 0.0, 2.0, 1.0]) + rng.normal(0, 0.5, 40)

  def ridge(X, y, lam):
      pass
solution: |
  import numpy as np

  rng = np.random.default_rng(2)
  X = rng.normal(0, 1, (40, 5))
  y = X @ np.array([4.0, -3.0, 0.0, 2.0, 1.0]) + rng.normal(0, 0.5, 40)

  def ridge(X, y, lam):
      return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)

  same = bool(np.allclose(ridge(X, y, 0), np.linalg.lstsq(X, y, rcond=None)[0]))
  sizes = [np.linalg.norm(ridge(X, y, lam)) for lam in [0, 1, 10, 100]]
  shrinking = all(a >= b for a, b in zip(sizes, sizes[1:]))
  print(same, shrinking)
tests: |
  import numpy as np
  w10 = ridge(X, y, 10)
  check(np.shape(w10) == (5,) and np.allclose((X.T @ X + 10 * np.eye(5)) @ w10, X.T @ y), "ridge(X, y, 10) should solve (XᵀX + 10·I) w = Xᵀy.")
  sizes = [np.linalg.norm(ridge(X, y, lam)) for lam in [0, 1, 10, 100, 1000]]
  check(all(a >= b for a, b in zip(sizes, sizes[1:])), "Bigger lam should never make the weights bigger.")
  check(defined("same") and same is True and defined("shrinking") and shrinking is True, "same and shrinking should both be True.")
  check(output.strip() == "True True", "Print same and shrinking.")
hints:
  - "np.eye(k) is the k × k identity matrix I; here k is X.shape[1]."
  - "np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)"
  - "zip(sizes, sizes[1:]) pairs each size with the next one."
```

```quiz
- q: "As a model gets more flexible, its training error keeps falling, but its validation error starts rising. What is happening?"
  options:
    - "Underfitting"
    - "Overfitting: the model is starting to fit the noise in the training examples"
    - "The validation set is broken"
  answer: 1
  explain: "A growing gap between training and validation error is the sign of overfitting."
- q: "A straight line is fitted to data shaped like a hill. Both errors are high. What is this?"
  options:
    - "Underfitting: the model is too simple for the pattern"
    - "Overfitting"
    - "A perfect fit"
  answer: 0
  explain: "When even the training error is high, the model cannot capture the pattern."
- q: "Why should you never choose a model's flexibility by its training error?"
  options:
    - "Training error always falls as models get more flexible, even when they do worse on new data"
    - "Training error is random"
    - "It takes too long to work out"
  answer: 0
  explain: "Use validation error, or cross-validation, to choose."
- q: "Which of these is a hyperparameter?"
  options:
    - "A weight learned by training"
    - "The degree of the polynomial, chosen before training"
    - "A training example"
  answer: 1
  explain: "Hyperparameters are settings you choose; parameters are learned."
- q: "What does making ridge regression's λ bigger do?"
  options:
    - "Makes the weights bigger and the model more flexible"
    - "Penalises big weights more, making the model simpler; too big and it underfits"
    - "Adds more training data"
  answer: 1
  explain: "λ trades fitting the examples against keeping the weights small."
- q: "Why does more training data usually reduce overfitting?"
  options:
    - "The noise of individual points averages out, leaving the model less room to memorise"
    - "More data makes the model simpler"
    - "It does not"
  answer: 0
  explain: "Flexible models need many examples to learn the pattern rather than the noise."
```

## Key ideas

- **Underfitting**: the model is too simple; both errors are high. **Overfitting**: the model fits the noise; low training error, high test error.
- **Polynomial features** (1, x, x², ...) let a linear model fit curves; the **degree** sets how flexible it is.
- Training error always falls with more flexibility; test error does not. A model should **generalise**, not memorise.
- Choose **hyperparameters**, such as the degree or λ, with a **validation set**, never with the training or test error.
- Fight overfitting with a simpler model, **more data**, **regularisation** (ridge regression penalises big weights), or stopping training early.

## New words

- **Overfitting**: fitting the training examples so closely that the model fits their noise and fails on new data.
- **Underfitting**: a model too simple to capture the pattern.
- **Generalise**: to work well on new examples, not just the training ones.
- **Polynomial**: a sum of powers of x, each times a weight; its **degree** is the highest power.
- **Hyperparameter**: a setting chosen before training, such as the degree, λ or the learning rate.
- **Regularisation**: adding a penalty to the loss to keep a model simple.
- **Ridge regression**: linear regression with a penalty on the sum of the squared weights.
- **Identity matrix**: a square matrix with ones on the diagonal and zeros elsewhere.
