---
title: Training, testing and evaluation
status: published
packages: [numpy]
description: Find out honestly whether a model works on new data. Split data into training and test sets, beat a simple baseline, choose a metric, use validation and cross-validation, and avoid data leakage.
objectives:
  - "Explain why a model must be tested on examples it never saw during training"
  - "Shuffle and split data into training and test sets, reproducibly"
  - "Compare a model with a baseline, using MAE, RMSE or R²"
  - "Use a validation set or k-fold cross-validation to choose settings, and spot data leakage"
---
Imagine your teacher gives the class 20 practice questions before a test. One pupil, Sam, learns the answers **by heart**: question 7 is "42", question 12 is "Paris". Another pupil, Ava, learns **how to solve** that kind of question.

On the practice questions, both score 100%. Then the real test arrives, with **new** questions. Ava does well. Sam has no idea, because he never learned how, only what.

A machine learning model can be just like Sam. It might fit its training examples perfectly by memorising them, and still be useless on anything new. And a model that only works on examples it has already seen is no use at all: the whole point is to predict things we do **not** know yet. So the most important habit in machine learning is this: **always measure how well a model works on examples it has never seen.**

## The train/test split

Before training anything, **hide** some of the examples, usually about a fifth or a quarter. They become the **test set**: the real exam. Train the model on the rest, the **training set**. Only at the very end do you check the model on the test set, once.

```python run
import numpy as np

def split(n, test_fraction, seed):
    order = np.random.default_rng(seed).permutation(n)   # shuffle the positions 0..n-1
    n_test = int(round(n * test_fraction))
    test = order[:n_test]
    train = order[n_test:]
    return train, test

train, test = split(10, 0.3, seed=0)
print("train:", train)
print("test: ", test)
```

The function **shuffles** the positions of the examples, then takes the first part as the test set and the rest as the training set. Two details matter:

- **Why shuffle?** Data files are often sorted: by date, by town, by price. If the last rows of a file were the test set, the model might be tested on a completely different kind of example from the ones it learned on (only the newest, or only one town).
- **Why a seed?** So that the same split comes out every time, and anyone can repeat and check your results.

## A baseline: is the model any good?

You trained a model, and its test error is "MAE 14.2". Is that good? On its own, a number like that means nothing. You need something to compare it with.

The simplest comparison is a **baseline**: the dumbest sensible prediction. For regression, it is usually "always predict the mean of the training labels", whatever the features are. Any model worth using must beat it, clearly. A model that cannot beat the baseline has learned nothing useful, however clever it looks.

```python run
import numpy as np

rng = np.random.default_rng(1)
size = rng.uniform(35, 140, 80)                       # m²
price = 1.9 * size + 25 + rng.normal(0, 18, 80)      # thousands of euros

order = rng.permutation(80)
train, test = order[20:], order[:20]

# Train the line on the training examples ONLY
x, y = size[train], price[train]
w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x)
b = y.mean() - w * x.mean()

def mae(real, predicted):
    return np.mean(np.abs(real - predicted))

model_predictions = w * size[test] + b
baseline_predictions = np.full(len(test), y.mean())   # always the training mean
print(f"baseline MAE: {mae(price[test], baseline_predictions):5.1f}")
print(f"model MAE:    {mae(price[test], model_predictions):5.1f}")
```

The baseline is off by about 60 thousand euros on average; the model by about 14. Now "14" means something: the model is about four times better than guessing.

## Choosing a metric

Which number should you report? It depends on what matters to the people who will use the model:

| Metric | What it means | When to use it |
|---|---|---|
| **MAE** (mean absolute error) | the average size of the errors | easiest to explain: "on average, 15 thousand euros off" |
| **RMSE** (root mean squared error) | like MAE, but big errors count more | when big mistakes are especially bad, such as a delivery that is an hour late |
| **R²** | how much better than always predicting the mean, from 1 (perfect) down | to compare across problems; it can be **below 0** on a test set, if the model is worse than the mean |

Whatever you choose, report it **on the test set**, in words your audience understands, and next to the baseline.

## Three piles: training, validation and test

Models have **settings** that you choose before training: the learning rate, how many epochs, how flexible the model is (next lesson). How do you choose them? Not with the test set! If you try ten settings and keep the one that does best on the test set, you have quietly used the test set to make a choice, and it is no longer a fair, unseen exam. Its score will look better than the model really is.

So professionals use **three** piles:

1. The **training set**: to learn the parameters.
2. The **validation set**: to compare settings and choose the best one.
3. The **test set**: locked away, used **once** at the very end, for the honest final score.

It is like practising with past papers (training), doing a mock exam to decide what to revise (validation), and then sitting the real exam (test).

## Cross-validation: everyone takes a turn

With little data, one validation pile is small, and its score depends a lot on luck: which examples happened to land in it. **k-fold cross-validation** fixes this by letting every example take a turn:

1. Shuffle the examples and cut them into `k` equal parts, called **folds** (often 5).
2. Train on all the folds except one, and measure the error on that one.
3. Repeat so each fold has one turn as the one left out.
4. Take the average of the `k` errors.

```python run
import numpy as np

def k_folds(n, k, seed):
    order = np.random.default_rng(seed).permutation(n)
    folds = np.array_split(order, k)
    for i in range(k):
        test = folds[i]
        train = np.concatenate([folds[j] for j in range(k) if j != i])
        yield train, test

for train, test in k_folds(10, 5, seed=0):
    print("left out:", sorted(test.tolist()), " trained on", len(train), "examples")
```

`np.array_split` cuts an array into `k` nearly equal pieces. Every example is left out exactly once, so every example counts towards the score, and the average is far less affected by luck. Cross-validation is used to compare models and choose settings; a separate test set, untouched until the end, still gives the final honest score.

## Data leakage

**Leakage** happens when information from the test set sneaks into training, like a pupil who saw the exam paper the night before. The test score then looks wonderful, and the model fails in real life. Common ways it happens:

- **Scaling with all the data.** If you standardise using the mean and standard deviation of **all** the examples, the test examples have already influenced the training. Work out the mean and standard deviation on the **training set only**, and use them for both.
- **Duplicates** of the same example in both the training and the test set.
- **Features from the future.** Predicting whether a customer will complain using "number of complaints this month" uses the answer as a clue.
- **Shuffling time.** For data in time order, like daily sales, a random split lets the model learn from the future and be tested on the past. For time data, train on the past and test on the most recent period.

Leakage is the most common reason a model that looked excellent fails when it is used for real.

## Common mistakes

**Testing on the training examples.** That measures memory, not learning.

**Not shuffling a sorted file before splitting.** The test set becomes a different kind of data.

**Reporting a score without a baseline.** "MAE 14" means nothing until you know the baseline is 60.

**Choosing settings with the test set.** Use a validation set or cross-validation; keep the test set for the very end.

**Scaling or cleaning with statistics from all the data.** Fit everything on the training set only.

## Your turn

```exercise
title: Split and beat the baseline
prompt: |
  Write `split(n, test_fraction, seed)`, which returns `(train, test)`: a random permutation of `range(n)` from `np.random.default_rng(seed)`, with the first `round(n × test_fraction)` positions as the test set and the rest as the training set.

  Then, for the delivery data, use `split(len(km), 0.25, 7)`, fit a line on the **training part only** (with the least squares formula), and compute `model_mae` and `baseline_mae` (always predicting the training mean) on the test part. Print both, rounded to 2 decimals.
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
  check(list(te) == list(order[:3]) and list(tr) == list(order[3:]), "split(12, 0.25, 7): the first 3 shuffled positions are the test set, the rest the training set.")
  check(len(split(10, 0.3, 1)[1]) == 3, "split(10, 0.3, ...) should put 3 examples in the test set.")
  x, y = km[tr], minutes[tr]
  w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x)
  b = y.mean() - w * x.mean()
  m = float(np.mean(np.abs(minutes[te] - (w * km[te] + b))))
  base = float(np.mean(np.abs(minutes[te] - y.mean())))
  check(defined("model_mae") and abs(model_mae - m) < 1e-9, "model_mae should use a line fitted on the training part only.")
  check(defined("baseline_mae") and abs(baseline_mae - base) < 1e-9, "baseline_mae should always predict the training mean.")
  check(model_mae < baseline_mae, "The model should beat the baseline.")
  check(output.split() == [str(round(m, 2)), str(round(base, 2))], "Print model_mae and baseline_mae, rounded to 2 decimals.")
hints:
  - "np.random.default_rng(seed).permutation(n) shuffles the positions; slice it into test and train."
  - "Use only km[train] and minutes[train] to work out w, b and the baseline mean."
```

```exercise
title: Scale without leaking
prompt: |
  Write `scale(X_train, X_test)`, which standardises **both** tables using the mean and standard deviation of the columns of `X_train` **only**. It returns `(train_scaled, test_scaled)`.

  Print the column means of `train_scaled` (they should be 0) and the first row of `test_scaled`, rounded to 2 decimals.
starter: |
  import numpy as np

  X_train = np.array([[50.0, 1.0], [70.0, 3.0], [90.0, 2.0], [110.0, 6.0]])
  X_test = np.array([[80.0, 4.0], [130.0, 1.0]])

  def scale(X_train, X_test):
      both = np.vstack([X_train, X_test])
      mean, std = both.mean(axis=0), both.std(axis=0)
      return (X_train - mean) / std, (X_test - mean) / std
solution: |
  import numpy as np

  X_train = np.array([[50.0, 1.0], [70.0, 3.0], [90.0, 2.0], [110.0, 6.0]])
  X_test = np.array([[80.0, 4.0], [130.0, 1.0]])

  def scale(X_train, X_test):
      mean = X_train.mean(axis=0)
      std = X_train.std(axis=0)
      return (X_train - mean) / std, (X_test - mean) / std

  train_scaled, test_scaled = scale(X_train, X_test)
  print(train_scaled.mean(axis=0).round(2))
  print(test_scaled[0].round(2))
tests: |
  import numpy as np
  tr, te = scale(X_train, X_test)
  m, s = X_train.mean(axis=0), X_train.std(axis=0)
  check(np.allclose(tr, (X_train - m) / s), "The training table should be standardised with its own mean and std.")
  check(np.allclose(te, (X_test - m) / s), "The test table must be scaled with the TRAINING mean and std, not with statistics that include the test rows.")
  check(np.allclose(tr.mean(axis=0), 0) and np.allclose(tr.std(axis=0), 1), "The scaled training columns should have mean 0 and std 1.")
  tr2, te2 = scale(np.array([[0.0], [2.0]]), np.array([[100.0]]))
  check(np.allclose(te2, [[99.0]]), "With training values 0 and 2 (mean 1, std 1), a test value of 100 scales to 99.")
hints:
  - "Work out mean and std from X_train only."
  - "Use those same two arrays to scale X_train and X_test."
```

```exercise
title: Cross-validated score
prompt: |
  Write `cross_val_mae(x, y, k, seed)`, which does k-fold cross-validation of the least squares line:

  - shuffle the positions with `np.random.default_rng(seed).permutation(len(y))`;
  - cut them into `k` folds with `np.array_split`;
  - for each fold, fit the line on all the **other** folds, and work out the MAE on that fold;
  - return the **mean** of the `k` MAEs.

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
          te = folds[i]
          tr = np.concatenate([folds[j] for j in range(k) if j != i])
          w = np.mean((x[tr] - x[tr].mean()) * (y[tr] - y[tr].mean())) / np.var(x[tr])
          b = y[tr].mean() - w * x[tr].mean()
          s.append(np.mean(np.abs(y[te] - (w * x[te] + b))))
      return float(np.mean(s))
  for k, seed in [(4, 0), (3, 5), (6, 1)]:
      check(abs(cross_val_mae(km, minutes, k, seed) - ref(km, minutes, k, seed)) < 1e-9, "cross_val_mae should follow the k-fold steps for k={}, seed={}.".format(k, seed))
  check(output.strip() == str(round(ref(km, minutes, 4, 0), 2)), "Print the 4-fold score with seed 0, rounded to 2 decimals.")
hints:
  - "folds = np.array_split(order, k) gives k arrays of positions."
  - "For fold i, the training positions are all the other folds joined with np.concatenate."
  - "Collect the k MAEs in a list, and return their mean."
```

```quiz
- q: "Why must the test set stay unseen until the very end?"
  options:
    - "Because testing is slow"
    - "So its score shows how the model does on truly new examples; once it is used for choices, it is no longer unseen"
    - "Because the test set is smaller"
  answer: 1
  explain: "The test set plays the part of the future. Using it to make choices leaks it into the model."
- q: "Why shuffle the examples before splitting them?"
  options:
    - "Files are often sorted, so the last rows may be a different kind of example"
    - "It makes training faster"
    - "Shuffling removes duplicates"
  answer: 0
  explain: "A random split makes the training and test sets alike."
- q: "A price model has an average error of €20,000. What should you compare it with before calling it good?"
  options:
    - "Nothing: €20,000 is small"
    - "A baseline, such as always predicting the average price, on the same test set"
    - "The error on the training set"
  answer: 1
  explain: "A score only means something next to a baseline."
- q: "You try ten learning rates. Which data should you use to choose the best one?"
  options:
    - "The test set"
    - "A validation set, or cross-validation on the training data"
    - "The training set's error after training"
  answer: 1
  explain: "Keep the test set for the final, honest score."
- q: "In 5-fold cross-validation, how many times is each example used for measuring the error?"
  options:
    - "Never"
    - "Exactly once"
    - "Five times"
  answer: 1
  explain: "Each fold is left out once, and each example is in exactly one fold."
- q: "Which of these is data leakage?"
  options:
    - "Standardising with the mean and standard deviation of all the data, including the test set"
    - "Shuffling before splitting"
    - "Using a seed"
  answer: 0
  explain: "Test examples then influence training. Fit the scaling on the training set only."
```

## Key ideas

- A model must be judged on examples it has **never seen**: doing well on the training set may just be memory.
- **Shuffle** with a seed, then split into a **training set** and a **test set** (often 20 to 25%).
- Compare every score with a **baseline**, such as always predicting the training mean.
- **MAE** is easy to explain, **RMSE** punishes big errors more, **R²** compares with the mean.
- Choose settings with a **validation set** or **k-fold cross-validation**; use the test set **once**, at the end.
- Avoid **data leakage**: fit scaling and cleaning on the training data only, remove duplicates, never use future information, and split time data by time.

## New words

- **Training set**: the examples a model learns from.
- **Test set**: examples kept hidden until the end, to measure how well the model works on new data.
- **Validation set**: examples used to compare settings and choose between models.
- **Baseline**: the simplest sensible prediction, used as a comparison.
- **Fold**: one of the k equal parts in k-fold cross-validation.
- **Cross-validation**: taking turns to leave each fold out, and averaging the scores.
- **Data leakage**: information from the test set sneaking into training.
