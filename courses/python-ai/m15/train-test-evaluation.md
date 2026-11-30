---
title: Training, testing and evaluation
status: published
packages: [numpy]
description: Evaluate models honestly on data they have never seen, split data into training and test sets, compare with a baseline, use MAE and RMSE, apply cross-validation and avoid data leakage.
objectives:
  - "Split data into training and test sets, randomly and reproducibly"
  - "Evaluate regression models with MAE, RMSE and R², against a baseline"
  - "Use k-fold cross-validation and recognise data leakage"
---
A model is only useful if it works on **new** data. The single most important habit in machine learning is to measure performance on examples the model never saw during training. Everything in this lesson serves that habit.

## The train/test split

Hide part of the data before training. Train on the rest, then evaluate once on the hidden part, the **test set**:

```python run
import numpy as np

def train_test_split(X, y, test_fraction=0.25, seed=0):
    rng = np.random.default_rng(seed)
    order = rng.permutation(len(y))            # shuffle, so the split is not biased by the file's order
    n_test = int(round(len(y) * test_fraction))
    test, train = order[:n_test], order[n_test:]
    return X[train], X[test], y[train], y[test]

X = np.arange(20).reshape(10, 2)
y = np.arange(10)
X_train, X_test, y_train, y_test = train_test_split(X, y)
print(y_train, y_test)
```

Shuffling matters: data files are often sorted (by date, by region), and taking the last rows as the test set would test on a different kind of data. The fixed seed makes the split reproducible.

## A baseline

A number such as "RMSE 21.4" means nothing on its own. Compare it with a **baseline**: the simplest sensible prediction, usually the mean of the training labels. A model that cannot beat the baseline has learned nothing useful.

```python run
import numpy as np

rng = np.random.default_rng(1)
size = rng.uniform(35, 140, 80)
price = 1.9 * size + 25 + rng.normal(0, 18, 80)

order = rng.permutation(80)
train, test = order[20:], order[:20]

w = np.mean((size[train] - size[train].mean()) * (price[train] - price[train].mean())) / np.var(size[train])
b = price[train].mean() - w * size[train].mean()

def rmse(y, p):
    return np.sqrt(np.mean((y - p) ** 2))

def mae(y, p):
    return np.mean(np.abs(y - p))

baseline = np.full(len(test), price[train].mean())
model = w * size[test] + b
print(f"baseline: RMSE {rmse(price[test], baseline):5.1f}   MAE {mae(price[test], baseline):5.1f}")
print(f"model:    RMSE {rmse(price[test], model):5.1f}   MAE {mae(price[test], model):5.1f}")
```

## Choosing a metric

| Metric | Meaning | Note |
|---|---|---|
| MAE, mean absolute error | the average size of the error | easy to explain: "on average 14 thousand euros off" |
| RMSE, root mean squared error | like MAE, but large errors count more | use when big mistakes are especially costly |
| R² | share of the variation explained, compared with the mean | unitless; can be negative on test data |

Report the metric in terms your audience understands, and always on the test set.

## Cross-validation

With little data, a single test split is noisy: a lucky or unlucky split changes the score. **k-fold cross-validation** splits the data into k parts, trains k times (each time testing on a different part) and averages the scores:

```python run
import numpy as np

def k_fold_indices(n, k, seed=0):
    order = np.random.default_rng(seed).permutation(n)
    folds = np.array_split(order, k)
    for i in range(k):
        test = folds[i]
        train = np.concatenate([folds[j] for j in range(k) if j != i])
        yield train, test

for train, test in k_fold_indices(10, 5):
    print("test:", sorted(test.tolist()), " train size:", len(train))
```

Every example is used for testing exactly once. Cross-validation is used to compare models and settings; a final test set, untouched until the very end, still gives the honest final score.

## Data leakage

**Leakage** happens when information from the test set sneaks into training, making the score look better than reality. Common forms:

- scaling or cleaning with statistics (mean, standard deviation) computed on **all** the data, instead of the training part only;
- duplicates of the same example in both sets;
- features that would not be available at prediction time ("number of complaints" when predicting whether a customer will complain);
- shuffling time series, so the model is trained on the future and tested on the past. For data ordered in time, test on the most recent period.

Leakage is the most common reason a model that looked excellent fails in production.

````exercise
title: Split and beat the baseline
prompt: |
  Write `split(n, test_fraction, seed)` returning `(train_idx, test_idx)`: a random permutation of `range(n)` from `np.random.default_rng(seed)`, with the first `round(n × test_fraction)` positions as the test set.

  Then, for the delivery data, use `split(len(km), 0.25, 7)`, fit a line on the training part only (least squares formula), and compute `model_mae` and `baseline_mae` (predicting the training mean) on the test part. Print both rounded to 2 decimals.
starter: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0, 2.0, 3.6, 5.9, 8.1])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43, 17, 23, 31, 39])

  def split(n, test_fraction, seed):
      pass
solution: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0, 2.0, 3.6, 5.9, 8.1])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43, 17, 23, 31, 39])

  def split(n, test_fraction, seed):
      order = np.random.default_rng(seed).permutation(n)
      n_test = int(round(n * test_fraction))
      return order[n_test:], order[:n_test]

  train, test = split(len(km), 0.25, 7)
  x, y = km[train], minutes[train]
  w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x)
  b = y.mean() - w * x.mean()
  model_mae = float(np.mean(np.abs(minutes[test] - (w * km[test] + b))))
  baseline_mae = float(np.mean(np.abs(minutes[test] - y.mean())))
  print(round(model_mae, 2), round(baseline_mae, 2))
tests: |
  import numpy as np
  tr, te = split(12, 0.25, 7)
  order = np.random.default_rng(7).permutation(12)
  check(list(te) == list(order[:3]) and list(tr) == list(order[3:]), "split should use the first round(n × fraction) positions of the permutation as the test set.")
  check(len(set(tr) & set(te)) == 0 and len(tr) + len(te) == 12, "Train and test must not overlap and together cover all rows.")
  x, y = km[tr], minutes[tr]
  w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x); b = y.mean() - w * x.mean()
  m = float(np.mean(np.abs(minutes[te] - (w * km[te] + b)))); base = float(np.mean(np.abs(minutes[te] - y.mean())))
  check(abs(model_mae - m) < 1e-9 and abs(baseline_mae - base) < 1e-9, "Fit on the training rows only, and evaluate both on the test rows.")
  check(model_mae < baseline_mae, "The model should beat the baseline.")
  check(output.split() == [str(round(m, 2)), str(round(base, 2))], "Print model_mae and baseline_mae rounded to 2 decimals.")
hints:
  - "`np.random.default_rng(seed).permutation(n)` shuffles the indexes; slice it into test and train."
  - "Use only `km[train]` and `minutes[train]` to compute w, b and the baseline mean."
````

````exercise
title: Cross-validated score
prompt: |
  Write `cross_val_mae(x, y, k, seed)` that performs k-fold cross-validation of the least squares line: shuffle the indexes with `np.random.default_rng(seed).permutation(len(y))`, split them into k folds with `np.array_split`, and for each fold fit on the other folds and compute the MAE on that fold. Return the **mean** of the k MAEs.

  Print the 4-fold score of the delivery data with seed 0, rounded to 2 decimals.
starter: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0, 2.0, 3.6, 5.9, 8.1])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43, 17, 23, 31, 39])

  def cross_val_mae(x, y, k, seed):
      pass
solution: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0, 2.0, 3.6, 5.9, 8.1])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43, 17, 23, 31, 39])

  def fit_line(x, y):
      w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x)
      return w, y.mean() - w * x.mean()

  def cross_val_mae(x, y, k, seed):
      folds = np.array_split(np.random.default_rng(seed).permutation(len(y)), k)
      scores = []
      for i in range(k):
          test = folds[i]
          train = np.concatenate([folds[j] for j in range(k) if j != i])
          w, b = fit_line(x[train], y[train])
          scores.append(np.mean(np.abs(y[test] - (w * x[test] + b))))
      return float(np.mean(scores))

  print(round(cross_val_mae(km, minutes, 4, 0), 2))
tests: |
  import numpy as np
  def ref(x, y, k, seed):
      folds = np.array_split(np.random.default_rng(seed).permutation(len(y)), k)
      s = []
      for i in range(k):
          te = folds[i]; tr = np.concatenate([folds[j] for j in range(k) if j != i])
          w = np.mean((x[tr] - x[tr].mean()) * (y[tr] - y[tr].mean())) / np.var(x[tr]); b = y[tr].mean() - w * x[tr].mean()
          s.append(np.mean(np.abs(y[te] - (w * x[te] + b))))
      return float(np.mean(s))
  for k, seed in [(4, 0), (3, 5), (6, 1)]:
      check(abs(cross_val_mae(km, minutes, k, seed) - ref(km, minutes, k, seed)) < 1e-9, "cross_val_mae should match the k-fold procedure for k={}, seed={}.".format(k, seed))
  check(output.strip() == str(round(ref(km, minutes, 4, 0), 2)), "Print the 4-fold score with seed 0, rounded to 2 decimals.")
hints:
  - "`folds = np.array_split(order, k)` gives k arrays of indexes."
  - "For fold i, the training indexes are all the other folds joined with `np.concatenate`."
````

```quiz
- q: "Why must the test set be kept out of training?"
  options:
    - "It is too small"
    - "Only performance on unseen data shows whether the model generalises"
    - "It contains errors"
  answer: 1
  explain: "A model can fit, or memorise, its training data; the test set measures real-world performance."
- q: "You standardise features using the mean of the whole dataset, then split. What is the problem?"
  options:
    - "Nothing"
    - "Data leakage: statistics from the test set influenced training"
    - "The model becomes slower"
  answer: 1
  explain: "Compute scaling statistics on the training data only, then apply them to the test data."
- q: "A model's test MAE is 20, and predicting the training mean gives an MAE of 19. What does this tell you?"
  options:
    - "The model is good"
    - "The model is no better than the baseline; it has not learned anything useful"
    - "MAE is the wrong metric"
  answer: 1
  explain: "Always compare with a baseline before celebrating a score."
```

## Key ideas

- Evaluate on data the model never saw: shuffle, split, train on one part, test on the other.
- Compare every score with a baseline such as the training mean.
- MAE is easy to explain; RMSE punishes big errors; R² compares with the mean.
- Cross-validation gives steadier estimates on small data; guard against leakage.
