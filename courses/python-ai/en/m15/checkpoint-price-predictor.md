---
title: "Checkpoint: price predictor"
status: published
packages: [numpy]
description: "Module 15 checkpoint: build an apartment price model from scratch: split the data, scale features, train by gradient descent, beat the baseline on test data, interpret the weights and make a prediction."
objectives:
  - "Run a complete supervised learning workflow without a machine learning library"
  - "Train with vectorised gradient descent and verify the result"
  - "Evaluate honestly on a test set and interpret what the model learned"
---
Time to put the whole module together. `apartments.csv` contains 120 apartments with five features and a price in thousands of euros. The data is **synthetic**: it was generated from a known formula plus random noise, so you can check that your model recovers sensible values. Real housing data is messier, but the workflow is exactly the same.

| Column | Meaning |
|---|---|
| `size_m2` | floor area in m² |
| `rooms` | number of rooms |
| `age_years` | age of the building |
| `metro_km` | distance to the nearest metro station |
| `floor` | floor number (0 is the ground floor) |
| `price_k` | price in thousands of euros (the label) |

## The model

````exercise
title: Apartment price predictor
checkpoint: true
xp: 60
prompt: |
  Write the following, then run the workflow and print the report.

  1. `load(path)`: returns `X` (shape `(120, 5)`, floats) and `y` (shape `(120,)`) from the CSV.
  2. `split(n, test_fraction, seed)`: as in the evaluation lesson; use `test_fraction=0.25` and `seed=42`.
  3. `standardise(X_train)`: returns `(mean, std)` of each column. Scale both sets with the **training** statistics.
  4. `train_gd(X, y, lr=0.1, epochs=3000)`: vectorised gradient descent on the MSE, from zeros, returning `(w, b)`.
  5. Evaluate on the test set: `model_mae`, `baseline_mae` (predicting the training mean) and `test_r2`.
  6. `per_unit`: the effect of one unit of each original feature on the price, `w / std` (thousands of euros).
  7. `new_price`: the predicted price, in euros (not thousands), rounded to the nearest 1,000, of a 75 m², 3-room, 20-year-old apartment, 0.6 km from the metro, on floor 3.

  Print:

  ```text
  Test MAE: model 10.6 vs baseline 62.7 (thousand euros)
  Test R²: 0.961
  Per unit: size +1.79 per m², rooms +7.01, age -0.87 per year, metro -13.96 per km, floor +1.86
  New apartment: about €173,000
  ```

  (If you follow the steps your numbers will match these; the checks compare your values with a reference calculation.) The data was generated with +1.8 per m², +6 per room, −0.9 per year, −14 per km and +2 per floor: compare what your model learned with that hidden rule.
files:
  apartments.csv: |
    size_m2,rooms,age_years,metro_km,floor,price_k
    124,3,55,0.1,1,266.8
    44,1,23,3.7,4,70.0
    109,4,51,1.2,3,197.2
    138,4,59,2.2,6,253.1
    134,3,54,0.1,1,239.0
    129,4,5,3.6,5,236.6
    77,2,48,0.4,7,180.8
    55,2,13,3.2,0,117.7
    53,1,23,2.8,1,70.9
    84,3,10,2.9,6,163.4
    117,4,25,0.8,3,242.5
    74,3,1,1.8,4,169.2
    78,3,6,3.5,2,137.1
    57,2,29,2.0,6,139.9
    49,1,25,1.6,0,76.5
    42,1,54,0.5,6,91.7
    44,2,42,4.0,7,38.4
    114,2,17,0.7,4,252.4
    65,2,1,0.4,0,161.6
    133,4,38,0.3,5,273.6
    83,2,13,1.5,0,176.4
    91,3,58,1.1,3,156.2
    61,2,39,3.9,7,98.1
    54,2,57,0.8,0,95.5
    55,1,29,2.8,0,91.8
    99,4,52,2.8,4,190.3
    115,4,59,2.9,2,190.7
    71,3,53,2.6,6,99.3
    61,2,39,3.0,5,95.8
    91,3,35,2.2,5,158.1
    68,2,60,3.5,0,62.7
    98,2,22,2.6,3,181.4
    108,3,36,3.9,7,173.8
    32,1,32,2.4,2,74.5
    35,1,21,3.4,4,68.3
    110,3,31,1.1,0,203.1
    125,4,8,3.6,3,257.2
    64,2,23,3.9,6,118.0
    76,2,44,3.5,2,116.9
    136,4,56,2.4,5,236.4
    55,1,23,2.1,3,95.6
    45,1,8,1.6,0,71.2
    36,1,25,1.0,2,88.7
    58,2,58,2.5,2,67.6
    146,4,23,3.7,1,278.1
    45,1,54,3.0,5,45.6
    90,3,12,0.6,3,215.6
    135,4,28,0.7,0,303.0
    124,3,26,1.8,0,274.9
    32,1,57,2.6,2,16.2
    33,2,49,2.6,6,41.8
    96,3,13,1.3,6,201.1
    132,3,27,3.7,6,215.8
    112,4,41,0.4,3,243.9
    109,3,28,2.2,7,210.0
    73,3,18,2.7,5,144.0
    57,2,54,3.2,3,66.2
    46,1,38,0.6,1,65.7
    64,1,16,2.9,1,94.7
    140,5,1,1.9,2,316.8
    117,4,20,1.7,4,214.8
    70,2,36,2.0,6,113.5
    75,2,55,3.9,0,103.1
    54,2,9,2.2,1,97.0
    46,1,42,3.4,7,60.1
    72,1,30,3.5,1,107.0
    65,3,43,2.2,2,112.6
    103,3,51,0.4,3,183.6
    138,4,46,2.5,5,256.1
    143,4,47,2.8,0,231.7
    102,3,29,0.8,6,207.0
    51,1,41,2.3,5,76.9
    64,3,22,3.8,6,133.3
    34,1,52,3.3,2,10.8
    56,1,21,1.3,5,138.0
    90,3,52,0.3,4,193.8
    66,1,57,3.5,7,57.6
    39,1,4,1.5,0,83.8
    125,4,39,1.5,4,237.9
    70,2,36,1.5,4,143.2
    54,1,41,3.9,4,57.0
    115,3,12,0.2,1,258.4
    144,5,8,2.4,3,266.8
    95,3,52,2.0,2,169.6
    124,5,47,3.7,7,209.3
    93,3,21,0.4,5,193.2
    43,1,10,0.4,7,126.1
    122,4,57,3.8,4,196.9
    143,4,4,1.4,5,298.6
    105,3,55,3.6,7,161.1
    102,3,60,0.1,1,191.6
    133,4,55,1.5,6,236.7
    108,3,41,3.9,3,164.9
    62,2,30,1.8,2,127.8
    133,4,22,1.1,4,280.4
    106,3,37,1.4,6,228.0
    144,5,14,2.7,1,277.5
    70,2,36,0.1,6,166.1
    41,1,39,0.2,3,98.8
    127,4,49,1.2,0,230.9
    40,3,21,0.2,7,127.9
    123,5,15,0.2,0,261.3
    66,1,44,3.2,6,92.7
    82,3,14,2.5,2,159.8
    109,3,36,0.4,0,225.6
    139,4,57,4.0,4,230.9
    126,4,3,2.4,5,242.8
    130,3,54,2.5,3,206.0
    105,3,3,2.7,0,226.5
    42,1,9,0.2,4,98.6
    93,2,33,2.3,2,121.8
    138,5,44,1.5,0,269.1
    107,4,13,1.6,3,228.2
    144,4,28,1.8,4,292.2
    45,2,0,1.2,4,158.1
    147,5,47,2.6,1,244.2
    94,3,20,3.3,5,189.7
    98,3,17,2.2,7,198.4
    127,4,46,2.0,2,195.2
    65,2,51,3.9,0,82.7
starter: |
  import csv
  import numpy as np
solution: |
  import csv
  import numpy as np


  def load(path):
      with open(path, encoding="utf-8", newline="") as f:
          rows = list(csv.DictReader(f))
      names = ["size_m2", "rooms", "age_years", "metro_km", "floor"]
      X = np.array([[float(r[c]) for c in names] for r in rows])
      y = np.array([float(r["price_k"]) for r in rows])
      return X, y


  def split(n, test_fraction, seed):
      order = np.random.default_rng(seed).permutation(n)
      n_test = int(round(n * test_fraction))
      return order[n_test:], order[:n_test]


  def standardise(X_train):
      return X_train.mean(axis=0), X_train.std(axis=0)


  def train_gd(X, y, lr=0.1, epochs=3000):
      n = len(y)
      w, b = np.zeros(X.shape[1]), 0.0
      for _ in range(epochs):
          error = X @ w + b - y
          w -= lr * 2 / n * (X.T @ error)
          b -= lr * 2 * error.mean()
      return w, b


  X, y = load("apartments.csv")
  train, test = split(len(y), 0.25, 42)
  mean, std = standardise(X[train])
  Xtr, Xte = (X[train] - mean) / std, (X[test] - mean) / std
  w, b = train_gd(Xtr, y[train])

  pred = Xte @ w + b
  model_mae = float(np.mean(np.abs(y[test] - pred)))
  baseline_mae = float(np.mean(np.abs(y[test] - y[train].mean())))
  test_r2 = float(1 - np.mean((y[test] - pred) ** 2) / np.mean((y[test] - y[test].mean()) ** 2))
  per_unit = w / std

  new = (np.array([75, 3, 20, 0.6, 3]) - mean) / std
  new_price = int(round(float(new @ w + b) * 1000, -3))

  print(f"Test MAE: model {model_mae:.1f} vs baseline {baseline_mae:.1f} (thousand euros)")
  print(f"Test R²: {test_r2:.3f}")
  print(f"Per unit: size {per_unit[0]:+.2f} per m², rooms {per_unit[1]:+.2f}, age {per_unit[2]:+.2f} per year, "
        f"metro {per_unit[3]:+.2f} per km, floor {per_unit[4]:+.2f}")
  print(f"New apartment: about €{new_price:,}")
tests: |
  import numpy as np, csv
  with open("apartments.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))
  RX = np.array([[float(r[c]) for c in ["size_m2", "rooms", "age_years", "metro_km", "floor"]] for r in rows])
  Ry = np.array([float(r["price_k"]) for r in rows])
  Xl, yl = load("apartments.csv")
  check(np.shape(Xl) == (120, 5) and np.allclose(Xl, RX) and np.allclose(yl, Ry), "load should return X with the five feature columns, in order, and y with the prices.")
  order = np.random.default_rng(42).permutation(120)
  tr, te = split(120, 0.25, 42)
  check(list(te) == list(order[:30]) and list(tr) == list(order[30:]), "split(120, 0.25, 42): the first 30 shuffled indexes are the test set.")
  m, s = RX[order[30:]].mean(axis=0), RX[order[30:]].std(axis=0)
  mm, ss = standardise(RX[order[30:]])
  check(np.allclose(mm, m) and np.allclose(ss, s), "standardise should return the mean and standard deviation of each training column.")
  A = np.column_stack([(RX[order[30:]] - m) / s, np.ones(90)])
  ref, *_ = np.linalg.lstsq(A, Ry[order[30:]], rcond=None)
  w0, b0 = train_gd((RX[order[30:]] - m) / s, Ry[order[30:]])
  check(np.allclose(w0, ref[:5], atol=0.01) and abs(b0 - ref[5]) < 0.01, "train_gd should converge to the least squares weights (within 0.01).")
  pred = (RX[order[:30]] - m) / s @ ref[:5] + ref[5]
  check(abs(model_mae - np.mean(np.abs(Ry[order[:30]] - pred))) < 0.01, "model_mae should be the mean absolute error on the test set.")
  check(abs(baseline_mae - np.mean(np.abs(Ry[order[:30]] - Ry[order[30:]].mean()))) < 1e-6, "baseline_mae should use the training mean as the prediction.")
  check(model_mae < baseline_mae / 3, "The model should be far better than the baseline.")
  check(np.allclose(per_unit, ref[:5] / s, atol=0.01), "per_unit should be w / std.")
  check(abs(per_unit[0] - 1.8) < 0.15 and per_unit[2] < 0 and per_unit[3] < 0, "The model should recover sensible effects: about +1.8 per m², negative for age and distance.")
  want_price = int(round(float(((np.array([75, 3, 20, 0.6, 3]) - m) / s) @ ref[:5] + ref[5]) * 1000, -3))
  check(abs(new_price - want_price) <= 1000, "new_price should be about €{:,}.".format(want_price))
  check(len(output_lines) == 4 and output_lines[0].startswith("Test MAE: model") and output_lines[3].startswith("New apartment: about €"), "Print the four report lines.")
hints:
  - "load: csv.DictReader, then build X row by row from the five columns, as floats."
  - "Scale both sets with the training mean and std: `(X[test] - mean) / std`."
  - "train_gd is the vectorised loop from the gradient descent lesson."
  - "R² on the test set: 1 − MSE(model) / MSE(predicting the test mean)."
  - "Scale the new apartment with the same mean and std before predicting; `round(x * 1000, -3)` rounds to the nearest thousand euros."
````

```quiz
- q: "Why are the features scaled with the training set's mean and standard deviation, even for the test set?"
  options:
    - "It is faster"
    - "Using test statistics would leak information from the test set into the model"
    - "The test set has no mean"
  answer: 1
  explain: "The test set must play the role of future, unseen data."
- q: "What does `per_unit = w / std` give you?"
  options:
    - "The weights in standardised units"
    - "The effect of one original unit of each feature (one m², one year…) on the prediction"
    - "The test error"
  answer: 1
  explain: "A standardised weight is per standard deviation; dividing by std converts it back to per unit."
```

## Module complete

You have built machine learning from first principles: a model, a loss, gradient descent, honest evaluation and regularisation. Every larger model you will meet, including neural networks, adds to this foundation rather than replacing it. Next: predicting **categories** instead of numbers, and your first neural network.
