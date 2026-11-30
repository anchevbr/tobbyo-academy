---
title: k-nearest neighbours
status: published
packages: [numpy]
description: Classify something new by finding the most similar examples you already know and letting them vote. Measure distance with Pythagoras, compute many distances at once with broadcasting, choose k, and scale your features.
objectives:
  - "Explain classification, and picture examples as points whose features are coordinates"
  - "Measure the distance between two points with Pythagoras, in NumPy"
  - "Classify new points by a vote among their k nearest neighbours, with vectorised distances"
  - "Explain how k changes the model, and why features must be scaled first"
---
In the dark, someone hands you a fruit. You cannot see its colour, but you can feel that it is small, round and quite light. Is it an apple, an orange or a lemon? You compare it with fruits you remember: "it feels most like the lemons I have held". You have just classified it by **similarity**.

In Module 15 you predicted **numbers**: prices, minutes. This module is about predicting **categories**, called **classification**: is this message suspicious or not, which fruit is this, which digit is in this picture. You will build several classifiers, ending with a real neural network that reads handwritten digits.

The first classifier is the most natural one of all, the one you just used in the dark. It is called **k-nearest neighbours**, or **k-NN**: to classify something new, find the **k** most similar examples you already know, and let them **vote**.

## Examples as points

Each fruit we know is described by two features: its **weight** in grams and how **red** it is, on a scale from 0 to 10. Two numbers are exactly what you need to place a point on a map: weight along one direction, redness along the other. Every known fruit becomes a dot, and fruits of the same kind cluster together:

```text
redness
  9 |             a
  8 |       a   a
  7 |     a          ?
  4 |                          o
  3 |                       o     o
  2 |   l                             o
  1 | l   l   l
    +------------------------------------- weight (g)
     100     140    170    200    220
     a = apple   o = orange   l = lemon   ? = new fruit
```

A new fruit is just a new point on the map. To classify it, look at which known points are **nearest** to it. That only needs one tool: a way to measure distance.

## Measuring distance

On a map, the straight-line distance between two points comes from **Pythagoras' theorem**, which you might know from school maths. Go from point a = (1, 2) to point b = (4, 6):

- in words: find how far apart they are in each direction, square both, add the squares, and take the square root;
- in numbers: across, 4 − 1 = 3; up, 6 − 2 = 4; then 3² + 4² = 9 + 16 = 25, and √25 = **5**;
- in Python:

```python run
import numpy as np

a = np.array([1.0, 2.0])
b = np.array([4.0, 6.0])
print(np.sqrt(np.sum((a - b) ** 2)))
print(np.linalg.norm(a - b))
```

`np.linalg.norm` does the same calculation in one call. This is called the **Euclidean distance**, after the Greek mathematician Euclid. It works for any number of features, not just two: with ten features, you square ten differences and add them all up. We cannot draw ten directions, but the maths does not care.

## The nearest neighbour

Now classify a new fruit: 205 g, redness 3. Measure its distance to every known fruit, and look at the nearest one:

```python run
import numpy as np

# weight in grams, redness 0 to 10
known = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                  [200, 3], [220, 2], [210, 4], [190, 3],
                  [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
kind = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])     # 0 apple, 1 orange, 2 lemon
names = ["apple", "orange", "lemon"]

new = np.array([205.0, 3.0])
distances = np.sqrt(((known - new) ** 2).sum(axis=1))
print(distances.round(1))
nearest = distances.argmin()
print("nearest is fruit", nearest, "which is an", names[kind[nearest]])
```

`known - new` uses broadcasting from Module 13: the one new point is subtracted from **every** row of `known` at once. Then `.sum(axis=1)` adds up the squared differences across each row, giving one distance per known fruit.

## Let k neighbours vote

Trusting only the single nearest example is risky: what if that one example was unusual, or wrongly labelled? It is safer to ask **several** neighbours and take a majority vote. That is the "k" in k-nearest neighbours:

```python run
import numpy as np
from collections import Counter

known = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                  [200, 3], [220, 2], [210, 4], [190, 3],
                  [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
kind = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])

new = np.array([205.0, 3.0])
distances = np.sqrt(((known - new) ** 2).sum(axis=1))
k = 3
nearest = np.argsort(distances)[:k]       # positions of the k closest fruits
votes = kind[nearest]
print("the 3 nearest are kinds", votes)
print("the winner:", Counter(votes.tolist()).most_common(1)[0][0])
```

`np.argsort(distances)` lists the positions from the nearest to the furthest (Module 13); the first `k` are the neighbours. Their labels vote, and the most common one wins. NumPy can also count the votes: `np.bincount(votes).argmax()` counts how many votes each class number got and picks the biggest (the lowest class number wins a tie).

That is the whole algorithm. Notice something strange: there was **no training**. k-NN just remembers all the examples, and does all its work when it is asked to classify something. The model **is** the data.

## Many new points at once

To classify many new points, we need the distance from **every** new point to **every** known point: a table with one row per new point and one column per known point. Broadcasting can build that whole table in one go, by giving the arrays an extra dimension:

```python run
import numpy as np

known = np.array([[1.0, 1.0], [2.0, 1.0], [8.0, 9.0], [9.0, 8.0]])   # 4 known points
new = np.array([[1.5, 1.2], [8.5, 8.0]])                               # 2 new points

difference = new[:, None, :] - known[None, :, :]
print(difference.shape)
distances = np.sqrt((difference ** 2).sum(axis=2))
print(distances.round(2))
print(distances.argmin(axis=1))
```

Here is what the shapes do:

| Array | Shape | Read it as |
|---|---|---|
| `new[:, None, :]` | (2, 1, 2) | 2 new points, a spare axis, 2 features |
| `known[None, :, :]` | (1, 4, 2) | a spare axis, 4 known points, 2 features |
| their difference | (2, 4, 2) | for each new point, for each known point, the 2 differences |
| after `.sum(axis=2)` | (2, 4) | one distance per (new, known) pair |

`None` adds an axis of size 1, which broadcasting then stretches. Row 0 of the result holds the distances from the first new point to all four known points. This trick turns two nested loops into one line, and it runs at NumPy speed.

## Choosing k

The number of neighbours changes how the model behaves:

- **k = 1** follows every single example, including the odd and the mislabelled ones. It is very flexible, and it **overfits** (Module 15).
- **A very large k** averages over so many points that it ignores the local picture. With k equal to the number of examples, every new point gets the same answer: the most common class. It **underfits**.
- **In between** is usually best. Choose k with a validation set, just as you chose the polynomial degree. With two classes, an **odd** k avoids ties.

## Scaling matters

Distance adds up the differences of all the features. So what happens if one feature is measured in big units and another in small ones? Look at the fruits again: weights differ by tens of grams, but redness only by a few points. The weight completely dominates the distance, and redness hardly counts at all. (In one of the exercises below, a pale fruit gets voted an apple for exactly this reason.)

It is worse with people: income in euros (differences of thousands) and age in years (differences of tens):

```python run
import numpy as np

people = np.array([[52000.0, 25], [53000.0, 61], [90000.0, 26]])   # income, age
query = np.array([52900.0, 26])

raw = np.linalg.norm(people - query, axis=1)
mean = people.mean(axis=0)
std = people.std(axis=0)
scaled = np.linalg.norm((people - mean) / std - (query - mean) / std, axis=1)
print("nearest without scaling:", raw.argmin())
print("nearest with scaling:   ", scaled.argmin())
```

Without scaling, the 61-year-old is "nearest" to a 26-year-old, just because their incomes are closest. After **standardising** (Module 15), age counts too, and the 25-year-old with a similar income is nearest. So: **always standardise the features before using distances**, with the training data's mean and standard deviation.

## Strengths and limits

k-NN has real strengths: it needs no training, it works for any number of classes, and it can follow curved, complicated borders between classes. It also makes a great baseline. But every prediction compares the new point with **every** stored example, so it becomes slow with millions of examples. And when there are hundreds of features, distances become less meaningful: everything is far from everything.

Its central idea, though, is everywhere in AI: **similar things should get similar answers**, and similarity can be measured as a distance between lists of numbers. You will meet it again in Module 17, where words become points and similar words sit close together.

## Common mistakes

**Forgetting to scale.** The feature with the biggest units takes over the distance.

**Using k = 1.** It copies every quirk of the data. Choose k with validation.

**Scaling new points with their own statistics.** Use the training mean and standard deviation for everything.

**Mixing up the axes of the distance table.** Rows are the new points, columns the known points; `argmin(axis=1)` finds each new point's nearest neighbour.

## Your turn

```exercise
title: Distance between two points
prompt: |
  Write `distance(a, b)`, which returns the Euclidean distance between two points given as NumPy arrays of any length, **without** `np.linalg.norm`: subtract, square, add up, square root.

  Print `distance(np.array([1, 2]), np.array([4, 6]))` and `distance(np.array([0, 0, 0]), np.array([2, 3, 6]))`: `5.0 7.0`
starter: |
  import numpy as np

  def distance(a, b):
      return 0.0
solution: |
  import numpy as np

  def distance(a, b):
      return float(np.sqrt(np.sum((a - b) ** 2)))

  print(distance(np.array([1, 2]), np.array([4, 6])), distance(np.array([0, 0, 0]), np.array([2, 3, 6])))
tests: |
  import numpy as np
  check(abs(distance(np.array([1, 2]), np.array([4, 6])) - 5) < 1e-12, "The distance from (1, 2) to (4, 6) is 5.")
  check(abs(distance(np.array([0, 0, 0]), np.array([2, 3, 6])) - 7) < 1e-12, "In three dimensions: √(4 + 9 + 36) = 7.")
  check(distance(np.array([3.0, 3.0]), np.array([3.0, 3.0])) == 0, "A point is at distance 0 from itself.")
  check(abs(distance(np.array([5.0]), np.array([2.0])) - 3) < 1e-12, "With one feature, the distance is the size of the difference.")
  check("norm" not in source, "Work it out with subtract, square, sum and sqrt.")
  check(output.strip() == "5.0 7.0", "Print the two distances.")
hints:
  - "a - b gives the differences; ** 2 squares them."
  - "np.sum adds them up, and np.sqrt takes the square root."
```

```exercise
title: Vote among the neighbours
prompt: |
  Write `classify(known, labels, new, k)` for **one** new point: work out its distance to every known point (with broadcasting, no loop), take the labels of the `k` nearest, and return the most common label as an int (with `np.bincount(...).argmax()`).

  Using the fruits in the starter (not scaled yet), print the class of a fruit of 179.5 g with redness 3, for k = 1 and for k = 5: `1 0`. (Notice how the weight decides almost everything, because it is not scaled.)
starter: |
  import numpy as np

  known = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                    [200, 3], [220, 2], [210, 4], [190, 3],
                    [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  labels = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])

  def classify(known, labels, new, k):
      return 0
solution: |
  import numpy as np

  known = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                    [200, 3], [220, 2], [210, 4], [190, 3],
                    [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  labels = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])

  def classify(known, labels, new, k):
      distances = np.sqrt(((known - new) ** 2).sum(axis=1))
      nearest = np.argsort(distances)[:k]
      return int(np.bincount(labels[nearest]).argmax())

  new = np.array([179.5, 3.0])
  print(classify(known, labels, new, 1), classify(known, labels, new, 5))
tests: |
  import numpy as np
  new = np.array([179.5, 3.0])
  check(classify(known, labels, new, 1) == 1, "With k = 1, the single nearest fruit (190 g) is an orange: 1.")
  check(classify(known, labels, new, 5) == 0, "With k = 5, the apples win the vote: 0.")
  check(classify(known, labels, np.array([108.0, 1.0]), 3) == 2, "A light, pale fruit should be a lemon: 2.")
  check(isinstance(classify(known, labels, new, 3), int), "Return an int.")
  check(output.strip() == "1 0", "Print the classes for k = 1 and k = 5.")
hints:
  - "distances = np.sqrt(((known - new) ** 2).sum(axis=1))"
  - "np.argsort(distances)[:k] gives the positions of the k nearest; labels[...] gives their labels."
  - "int(np.bincount(votes).argmax()) picks the most common label."
```

```exercise
title: Classify fruit by size and colour
prompt: |
  Write `knn_predict(X_train, y_train, X_new, k)` for **many** new points, using a broadcast distance table (no loop over the training points). It returns an int array of predicted classes.

  Then standardise the fruit features with the **training** mean and standard deviation, and print the predictions for the three new fruits with `k=3`. Classes: 0 is apple, 1 orange, 2 lemon. The expected output is `[0 1 2]`.
starter: |
  import numpy as np

  # weight in grams, redness 0 to 10
  X_train = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                      [200, 3], [220, 2], [210, 4], [190, 3],
                      [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  y_train = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])
  X_new = np.array([[155, 7], [205, 3], [112, 2]], dtype=float)
solution: |
  import numpy as np

  # weight in grams, redness 0 to 10
  X_train = np.array([[150, 8], [170, 9], [140, 7], [160, 8],
                      [200, 3], [220, 2], [210, 4], [190, 3],
                      [110, 1], [100, 2], [120, 1], [105, 1]], dtype=float)
  y_train = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])
  X_new = np.array([[155, 7], [205, 3], [112, 2]], dtype=float)

  def knn_predict(X_train, y_train, X_new, k):
      distances = np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))
      nearest = np.argsort(distances, axis=1)[:, :k]
      return np.array([np.bincount(y_train[row]).argmax() for row in nearest])

  mean = X_train.mean(axis=0)
  std = X_train.std(axis=0)
  print(knn_predict((X_train - mean) / std, y_train, (X_new - mean) / std, 3))
tests: |
  import numpy as np
  check(output.strip() == "[0 1 2]", "The predictions should be [0 1 2].")
  Xa = np.array([[0.0], [1.0], [10.0], [11.0], [12.0]])
  ya = np.array([0, 0, 1, 1, 1])
  check(list(knn_predict(Xa, ya, np.array([[0.5], [10.5]]), 1)) == [0, 1], "k = 1 should take the single nearest neighbour's class.")
  check(list(knn_predict(Xa, ya, np.array([[0.5]]), 5)) == [1], "With k equal to all the points, the most common class (1) wins.")
  check(knn_predict(Xa, ya, np.array([[0.5]]), 3).dtype.kind in "iu", "Return whole-number class labels.")
  body = source.split("def knn_predict")[1].split("mean = ")[0] if "def knn_predict" in source else ""
  check("for i in range(len(X_train" not in body, "Work out the distances with broadcasting, not a loop over the training points.")
hints:
  - "The distance table: np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))."
  - "np.argsort(distances, axis=1)[:, :k] gives the k nearest for each new point; np.bincount(labels).argmax() takes the vote."
  - "Scale both sets with the training mean and std before calling knn_predict."
```

```exercise
title: Choose k by validation
prompt: |
  Write `best_k(X_train, y_train, X_val, y_val, candidates)`, which returns the value of k from `candidates` with the highest **validation accuracy** (the smallest k if tied). `knn_predict` is given.

  The starter makes two overlapping groups of points (with some noise). Print the best k from `[1, 3, 5, 9, 15, 25]`, and its validation accuracy rounded to 2 decimals.
starter: |
  import numpy as np

  def knn_predict(X_train, y_train, X_new, k):
      distances = np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))
      nearest = np.argsort(distances, axis=1)[:, :k]
      return np.array([np.bincount(y_train[row]).argmax() for row in nearest])

  rng = np.random.default_rng(6)
  def make(n):
      y = rng.integers(0, 2, n)
      X = rng.normal(0, 1, (n, 2)) + np.where(y[:, None] == 1, 1.2, -1.2)
      return X, y
  X_train, y_train = make(120)
  X_val, y_val = make(80)

  def best_k(X_train, y_train, X_val, y_val, candidates):
      return candidates[0]
solution: |
  import numpy as np

  def knn_predict(X_train, y_train, X_new, k):
      distances = np.sqrt(((X_new[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2))
      nearest = np.argsort(distances, axis=1)[:, :k]
      return np.array([np.bincount(y_train[row]).argmax() for row in nearest])

  rng = np.random.default_rng(6)
  def make(n):
      y = rng.integers(0, 2, n)
      X = rng.normal(0, 1, (n, 2)) + np.where(y[:, None] == 1, 1.2, -1.2)
      return X, y
  X_train, y_train = make(120)
  X_val, y_val = make(80)

  def best_k(X_train, y_train, X_val, y_val, candidates):
      best, best_accuracy = None, -1.0
      for k in candidates:
          accuracy = (knn_predict(X_train, y_train, X_val, k) == y_val).mean()
          if accuracy > best_accuracy:
              best, best_accuracy = k, accuracy
      return best

  k = best_k(X_train, y_train, X_val, y_val, [1, 3, 5, 9, 15, 25])
  print(k, round(float((knn_predict(X_train, y_train, X_val, k) == y_val).mean()), 2))
tests: |
  import numpy as np
  cands = [1, 3, 5, 9, 15, 25]
  accs = [(knn_predict(X_train, y_train, X_val, k) == y_val).mean() for k in cands]
  want = cands[int(np.argmax(accs))]
  check(best_k(X_train, y_train, X_val, y_val, cands) == want, "best_k should return {}, the k with the highest validation accuracy.".format(want))
  check(best_k(X_train, y_train, X_val, y_val, [3, 3]) == 3, "With equal accuracies, keep the first (smallest) k.")
  check(output.split()[0] == str(want), "Print the best k and its accuracy.")
hints:
  - "For each k: accuracy = (knn_predict(X_train, y_train, X_val, k) == y_val).mean()."
  - "Keep the k with the highest accuracy; use > so the first one wins a tie."
```

```quiz
- q: "What does k-NN do during training?"
  options:
    - "Gradient descent"
    - "Nothing: it stores the examples, and does all its work when asked to classify"
    - "It sorts the features"
  answer: 1
  explain: "The model is the training data itself."
- q: "What is the distance between the points (2, 1) and (5, 5)?"
  options:
    - "`5.0`"
    - "`7.0`"
    - "`25.0`"
  answer: 0
  explain: "Across 3, up 4: √(9 + 16) = √25 = 5."
- q: "Why must features be scaled before using k-nearest neighbours?"
  options:
    - "To make predictions faster"
    - "So a feature measured in big units does not dominate the distance"
    - "Because k-NN needs negative numbers"
  answer: 1
  explain: "Distances add up feature differences; unscaled features with big ranges swamp the others."
- q: "What tends to happen with k = 1?"
  options:
    - "The model overfits, following every odd or mislabelled example"
    - "The model always predicts the most common class"
    - "The model cannot predict anything"
  answer: 0
  explain: "A single neighbour copies every quirk of the training data."
- q: "`new` has shape (5, 1, 3) and `known` has shape (1, 8, 3). What is the shape of `((new - known) ** 2).sum(axis=2)`?"
  options:
    - "`(5, 8)`"
    - "`(5, 3)`"
    - "`(8, 3)`"
  answer: 0
  explain: "The difference broadcasts to (5, 8, 3); summing over the features leaves one distance per pair."
- q: "Why is k-NN slow on very large datasets?"
  options:
    - "Its training takes a long time"
    - "Every prediction compares the new point with every stored example"
    - "It cannot use NumPy"
  answer: 1
  explain: "No training, but all the work happens at prediction time."
```

## Key ideas

- **Classification** predicts a category. Picture each example as a point, with its features as coordinates.
- The **Euclidean distance** comes from Pythagoras: square the differences, add them up, take the square root.
- **k-nearest neighbours** classifies a new point by a **vote** among the k closest known examples. There is no training: the model is the data.
- Broadcasting with `[:, None, :]` and `[None, :, :]` builds the whole table of distances at once.
- Small k overfits, huge k underfits: choose k with validation.
- Always **standardise** the features first, with the training statistics.

## New words

- **Classification**: predicting a category instead of a number.
- **k-nearest neighbours (k-NN)**: classifying by a majority vote of the k most similar known examples.
- **Euclidean distance**: the straight-line distance between two points, from Pythagoras' theorem.
- **Neighbour**: a known example close to a new point.
- **Majority vote**: choosing the answer given by the most voters.
