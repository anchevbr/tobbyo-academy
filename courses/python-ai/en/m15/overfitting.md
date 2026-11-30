---
title: Overfitting and generalisation
status: published
packages: [numpy]
description: See a flexible model memorise noise, watch training error fall while test error rises, and control overfitting with simpler models, more data and ridge regularisation.
objectives:
  - "Recognise overfitting and underfitting from training and test errors"
  - "Build polynomial features and fit models of increasing flexibility"
  - "Reduce overfitting with regularisation (ridge regression)"
---
A model can be too simple to capture the pattern (**underfitting**), or so flexible that it fits the noise in its particular training examples (**overfitting**). An overfitted model looks brilliant on the training data and disappoints on new data. Finding the balance is the central tension of machine learning.

## Polynomial features

A linear model can fit curves if you give it curved features: `x`, `x²`, `x³` and so on. The model is still linear in its weights, so least squares works unchanged:

```python run
import numpy as np

def poly_features(x, degree):
    return np.column_stack([x ** d for d in range(degree + 1)])   # columns: 1, x, x², ...

print(poly_features(np.array([1.0, 2.0, 3.0]), 3))
```

The higher the degree, the more flexible the curve.

## Watching overfitting happen

The data below comes from a smooth curve plus noise. Fit polynomials of increasing degree to 12 training points, and measure the error on 50 test points from the same curve:

```python run
import numpy as np

rng = np.random.default_rng(4)
def truth(x):
    return np.sin(2 * np.pi * x)

x_train = np.sort(rng.uniform(0, 1, 12))
y_train = truth(x_train) + rng.normal(0, 0.25, 12)
x_test = rng.uniform(0, 1, 50)
y_test = truth(x_test) + rng.normal(0, 0.25, 50)

def poly(x, d):
    return np.column_stack([x ** k for k in range(d + 1)])

def rmse(y, p):
    return np.sqrt(np.mean((y - p) ** 2))

print("degree  train RMSE  test RMSE")
for d in [0, 1, 3, 5, 9, 11]:
    w, *_ = np.linalg.lstsq(poly(x_train, d), y_train, rcond=None)
    print(f"{d:>6}  {rmse(y_train, poly(x_train, d) @ w):10.3f}  {rmse(y_test, poly(x_test, d) @ w):9.3f}")
```

Read the two columns together:

- degree 0 and 1 are too simple: both errors are high (underfitting);
- around degree 3 to 5 both errors are low: the model has captured the curve;
- at degree 11, with 12 parameters for 12 points, the curve passes through every training point (training error near 0) but swings wildly between them, so the test error explodes. It has memorised the noise.

**Training error always falls as models get more flexible. Test error does not.** That is why you must never choose a model by its training error.

## Remedies

- **Choose the flexibility with validation data**: pick the degree (or any other setting) with the lowest validation or cross-validation error, then confirm on the test set.
- **More data**: noise averages out, and a flexible model has less room to memorise.
- **Simpler models or fewer features**.
- **Regularisation**: keep the model flexible, but penalise large weights.

## Ridge regression

Overfitted models typically have huge weights that cancel each other out. **Ridge regression** adds a penalty to the loss, `λ × (sum of squared weights)`, so the fit must balance accuracy against weight size. It still has an exact solution:

```text
w = (XᵀX + λI)⁻¹ Xᵀy
```

```python run
import numpy as np

rng = np.random.default_rng(4)
def truth(x):
    return np.sin(2 * np.pi * x)
x_train = np.sort(rng.uniform(0, 1, 12)); y_train = truth(x_train) + rng.normal(0, 0.25, 12)
x_test = rng.uniform(0, 1, 50); y_test = truth(x_test) + rng.normal(0, 0.25, 50)
poly = lambda x, d: np.column_stack([x ** k for k in range(d + 1)])
rmse = lambda y, p: np.sqrt(np.mean((y - p) ** 2))

X, Xt = poly(x_train, 9), poly(x_test, 9)
for lam in [0, 1e-6, 1e-3, 1e-1, 10]:
    w = np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y_train)
    print(f"λ = {lam:<6} test RMSE {rmse(y_test, Xt @ w):7.3f}   largest weight {np.abs(w).max():12.1f}")
```

A small λ tames the degree-9 model dramatically; a very large λ forces the weights towards zero and the model underfits again. λ is a **hyperparameter**: a setting chosen by validation, not learned from the training data directly. (For simplicity this example also penalises the bias; libraries usually do not.)

````exercise
title: Pick the degree by validation
prompt: |
  Write `poly_features(x, degree)` returning the columns `1, x, x², …, x^degree`, and `best_degree(x_train, y_train, x_val, y_val, max_degree)` that fits each degree from 0 to `max_degree` with `np.linalg.lstsq` on the training data and returns the degree with the lowest **validation** RMSE (the lowest degree if tied).

  Print the best degree for the data in the starter, with `max_degree=8`.
starter: |
  import numpy as np

  rng = np.random.default_rng(11)
  x_train = rng.uniform(-1, 1, 20)
  y_train = 1 - 2 * x_train + 3 * x_train ** 2 + rng.normal(0, 0.2, 20)
  x_val = rng.uniform(-1, 1, 30)
  y_val = 1 - 2 * x_val + 3 * x_val ** 2 + rng.normal(0, 0.2, 30)
solution: |
  import numpy as np

  rng = np.random.default_rng(11)
  x_train = rng.uniform(-1, 1, 20)
  y_train = 1 - 2 * x_train + 3 * x_train ** 2 + rng.normal(0, 0.2, 20)
  x_val = rng.uniform(-1, 1, 30)
  y_val = 1 - 2 * x_val + 3 * x_val ** 2 + rng.normal(0, 0.2, 30)

  def poly_features(x, degree):
      return np.column_stack([x ** d for d in range(degree + 1)])

  def best_degree(x_train, y_train, x_val, y_val, max_degree):
      best, best_err = None, None
      for d in range(max_degree + 1):
          w, *_ = np.linalg.lstsq(poly_features(x_train, d), y_train, rcond=None)
          err = np.sqrt(np.mean((y_val - poly_features(x_val, d) @ w) ** 2))
          if best_err is None or err < best_err:
              best, best_err = d, err
      return best

  print(best_degree(x_train, y_train, x_val, y_val, 8))
tests: |
  import numpy as np
  check(np.allclose(poly_features(np.array([2.0, 3.0]), 2), [[1, 2, 4], [1, 3, 9]]), "poly_features([2, 3], 2) should be [[1, 2, 4], [1, 3, 9]].")
  check(poly_features(np.array([5.0]), 0).shape == (1, 1), "Degree 0 has just the column of ones.")
  def ref():
      best, be = None, None
      for d in range(9):
          P = lambda x: np.column_stack([x ** k for k in range(d + 1)])
          w, *_ = np.linalg.lstsq(P(x_train), y_train, rcond=None)
          e = np.sqrt(np.mean((y_val - P(x_val) @ w) ** 2))
          if be is None or e < be:
              best, be = d, e
      return best
  b = best_degree(x_train, y_train, x_val, y_val, 8)
  check(b == ref(), "best_degree should pick the degree with the lowest validation RMSE ({}).".format(ref()))
  check(b == 2 or ref() != 2, "The data comes from a quadratic, so degree 2 is expected here.")
  check(output.strip() == str(ref()), "Print the best degree.")
hints:
  - "`np.column_stack([x ** d for d in range(degree + 1)])`."
  - "Fit on the training data only; measure RMSE on the validation data; keep the smallest."
````

````exercise
title: Ridge regression
prompt: |
  Write `ridge(X, y, lam)` returning the weights `w = (XᵀX + λI)⁻¹ Xᵀy`. Use `np.linalg.solve(A, b)`, which solves `A w = b` more accurately than computing an inverse.

  Check two properties on the starter's data and print them:

  - with `lam = 0`, ridge gives the same weights as `np.linalg.lstsq`;
  - as `lam` grows (0, 1, 10, 100), the size of the weight vector, `np.linalg.norm(w)`, never increases.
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

  same = np.allclose(ridge(X, y, 0), np.linalg.lstsq(X, y, rcond=None)[0])
  norms = [np.linalg.norm(ridge(X, y, lam)) for lam in [0, 1, 10, 100]]
  shrinking = all(a >= b for a, b in zip(norms, norms[1:]))
  print(same, shrinking)
tests: |
  import numpy as np
  check(np.allclose(ridge(X, y, 0), np.linalg.lstsq(X, y, rcond=None)[0]), "With lam = 0, ridge should equal least squares.")
  w10 = ridge(X, y, 10)
  check(np.allclose((X.T @ X + 10 * np.eye(5)) @ w10, X.T @ y), "ridge(X, y, 10) should solve (XᵀX + 10·I) w = Xᵀy.")
  n = [np.linalg.norm(ridge(X, y, l)) for l in [0, 1, 10, 100, 1000]]
  check(all(a >= b for a, b in zip(n, n[1:])), "Larger lam should never give larger weights.")
  check(output.split() == ["True", "True"], "Print the two checks: True True")
hints:
  - "`np.eye(k)` is the k × k identity matrix I."
  - "`np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)`."
````

```quiz
- q: "Training error is tiny but test error is large. What is happening?"
  options:
    - "Underfitting"
    - "Overfitting: the model has fitted the noise in the training data"
    - "The test set is wrong"
  answer: 1
  explain: "A gap between training and test error is the signature of overfitting."
- q: "Why must you never choose a model's flexibility by its training error?"
  options:
    - "Training error always falls as models get more flexible, even when they generalise worse"
    - "Training error is random"
    - "It is too slow to compute"
  answer: 0
  explain: "Use validation or cross-validation error to choose."
- q: "What does increasing ridge's λ do?"
  options:
    - "Makes weights larger and the model more flexible"
    - "Penalises large weights, making the model simpler; too large and it underfits"
    - "Adds more training data"
  answer: 1
  explain: "λ trades fit against weight size, and is chosen by validation."
```

## Key ideas

- Underfitting: too simple, both errors high. Overfitting: training error low, test error high.
- Training error always falls with flexibility; choose with validation data.
- More data, simpler models and regularisation all reduce overfitting.
- Ridge regression penalises large weights: `w = (XᵀX + λI)⁻¹ Xᵀy`; λ is a hyperparameter.
