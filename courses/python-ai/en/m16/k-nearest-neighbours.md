---
title: k-nearest neighbours
status: published
packages: [numpy]
description: Classify by looking at the most similar known examples, compute all distances at once with broadcasting, choose k with validation, and see why feature scaling matters.
objectives:
  - "Explain how k-nearest neighbours classifies a new example"
  - "Compute distances between many points at once with broadcasting"
  - "Choose k by validation, and scale features before measuring distance"
---
**k-nearest neighbours** (k-NN) is the most intuitive classifier there is: to classify something new, find the k most similar examples you already know, and go with the majority. There is no training at all; the model **is** the data. It is a useful baseline, and its central idea, similarity as distance between vectors, returns in the next module with word embeddings.

## Distance

Each example is a point: a vector of feature values. The usual distance is the straight-line (**Euclidean**) distance:

```python run
import numpy as np

a = np.array([1.0, 2.0])
b = np.array([4.0, 6.0])
print(np.sqrt(np.sum((a - b) ** 2)), np.linalg.norm(a - b))   # both 5.0
```

To classify many new points against many known points, compute **all** distances at once with broadcasting. Give the new points shape `(m, 1, d)` and the known points `(1, n, d)`; the difference has shape `(m, n, d)`:

```python run
import numpy as np

known = np.array([[1.0, 1.0], [2.0, 1.0], [8.0, 9.0], [9.0, 8.0]])
new = np.array([[1.5, 1.2], [8.5, 8.0]])
dist = np.sqrt(((new[:, None, :] - known[None, :, :]) ** 2).sum(axis=2))
print(dist.round(2))            # row i: distances from new point i to every known point
print(dist.argmin(axis=1))      # the nearest known point for each new point
```

## Voting

```python run
import numpy as np

def knn_predict(X_train, y_train, X_new, k=3):
    dist = np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))
    nearest = np.argsort(dist, axis=1)[:, :k]          # indexes of the k closest
    votes = y_train[nearest]                            # their labels
    return np.array([np.bincount(row).argmax() for row in votes])

rng = np.random.default_rng(6)
X_train = np.vstack([rng.normal([0, 0], 1, (30, 2)), rng.normal([3, 3], 1, (30, 2))])
y_train = np.array([0] * 30 + [1] * 30)
X_new = np.array([[0.2, -0.5], [2.8, 3.4], [1.5, 1.5]])
print(knn_predict(X_train, y_train, X_new, k=5))
```

`np.bincount(row).argmax()` counts the votes for each class and picks the winner (the lowest class number wins a tie).

## Choosing k

- **k = 1** follows every quirk of the training data, including noise: it overfits.
- **Very large k** averages over so many points that it ignores local structure: it underfits. At k = n it always predicts the majority class.
- Choose k with validation data, exactly as you chose the polynomial degree. Odd values of k avoid ties between two classes.

## Scaling matters

Distance adds up differences across features. If one feature is income in euros (differences of thousands) and another is age in years (differences of tens), income completely dominates and age is ignored. **Standardise features** before using any distance-based method, using statistics from the training data.

```python run
import numpy as np

people = np.array([[52000.0, 25], [53000.0, 61], [90000.0, 26]])   # income, age
query = np.array([52900.0, 26])
raw = np.linalg.norm(people - query, axis=1)
mean, std = people.mean(axis=0), people.std(axis=0)
scaled = np.linalg.norm((people - mean) / std - (query - mean) / std, axis=1)
print("nearest without scaling:", raw.argmin(), " with scaling:", scaled.argmin())
```

Without scaling, the 61-year-old is "nearest" to a 26-year-old because their incomes are closest; with scaling, age counts too, and the 25-year-old with a similar income is nearest.

## Strengths and limits

k-NN needs no training, handles many classes naturally and draws curved boundaries. But every prediction compares against **every** stored example, so it becomes slow with large datasets, and in high dimensions distances become less informative. Its central idea, that similar inputs should have similar outputs, underlies much of machine learning.

````exercise
title: Classify fruit by size and colour
prompt: |
  Write `knn_predict(X_train, y_train, X_new, k)` using vectorised distances (no loop over the training points), returning an integer array of predicted classes.

  Then standardise the fruit features with the **training** statistics, and print the predictions for the three new fruits with `k=3`. Classes: 0 = apple, 1 = orange, 2 = lemon. The expected output is `[0 1 2]`.
starter: |
  import numpy as np

  # weight in grams, redness 0–10
  X_train = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                      [200, 3], [220, 2], [210, 4], [190, 3],
                      [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  y_train = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])
  X_new = np.array([[155, 7], [205, 3], [112, 2]], dtype=float)
solution: |
  import numpy as np

  # weight in grams, redness 0–10
  X_train = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                      [200, 3], [220, 2], [210, 4], [190, 3],
                      [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  y_train = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])
  X_new = np.array([[155, 7], [205, 3], [112, 2]], dtype=float)

  def knn_predict(X_train, y_train, X_new, k):
      dist = np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))
      nearest = np.argsort(dist, axis=1)[:, :k]
      return np.array([np.bincount(y_train[row]).argmax() for row in nearest])

  mean, std = X_train.mean(axis=0), X_train.std(axis=0)
  print(knn_predict((X_train - mean) / std, y_train, (X_new - mean) / std, 3))
tests: |
  import numpy as np
  check(output.strip() == "[0 1 2]", "The predictions should be [0 1 2].")
  Xa = np.array([[0.0], [1.0], [10.0], [11.0], [12.0]]); ya = np.array([0, 0, 1, 1, 1])
  check(list(knn_predict(Xa, ya, np.array([[0.5], [10.5]]), 1)) == [0, 1], "k=1 should take the single nearest neighbour's class.")
  check(list(knn_predict(Xa, ya, np.array([[0.5]]), 5)) == [1], "With k equal to all points, the majority class (1) wins.")
  check(knn_predict(Xa, ya, np.array([[0.5]]), 3).dtype.kind in "iu", "Return integer class labels.")
  body = source.split("def knn_predict")[1].split("mean, std")[0] if "def knn_predict" in source else ""
  check("for i in range(len(X_train" not in body, "Compute the distances with broadcasting, not a loop over the training points.")
hints:
  - "Distances: `np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))`."
  - "`np.argsort(dist, axis=1)[:, :k]` gives the k nearest for each new point; `np.bincount(labels).argmax()` takes the vote."
  - "Scale both sets with the training mean and std before calling knn_predict."
````

```quiz
- q: "What does k-NN do during training?"
  options:
    - "Gradient descent"
    - "Nothing: it stores the examples and does all its work at prediction time"
    - "It sorts the features"
  answer: 1
  explain: "k-NN is a 'lazy' learner: the model is the training data."
- q: "Why standardise features before k-NN?"
  options:
    - "To make predictions faster"
    - "So that features with large units do not dominate the distance"
    - "Because k-NN needs negative numbers"
  answer: 1
  explain: "Distances add up feature differences; unscaled features with big ranges swamp the others."
- q: "What happens with k = 1?"
  options:
    - "The model tends to overfit, following every noisy example"
    - "The model always predicts the majority class"
    - "The model cannot predict"
  answer: 0
  explain: "A single neighbour reproduces every quirk of the training data."
```

## Key ideas

- k-NN predicts by majority vote among the k most similar training examples.
- Broadcasting computes all pairwise distances at once.
- Choose k by validation; scale features before measuring distance.
- No training, but every prediction scans the data; similarity as distance is a recurring idea.
