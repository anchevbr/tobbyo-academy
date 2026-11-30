---
title: Accuracy, precision and recall
status: published
packages: [numpy]
description: Learn why accuracy alone can fool you, count a classifier's four kinds of answer in a confusion matrix, measure false alarms and misses with precision and recall, choose a threshold, and handle more than two classes.
objectives:
  - "Explain why accuracy can be misleading when one class is rare"
  - "Count true and false positives and negatives, and build a confusion matrix"
  - "Work out precision, recall and F1, and decide which matters for a given use"
  - "Explain the threshold trade-off, and build a confusion matrix for several classes"
---
Think about a smoke alarm. It can go wrong in two very different ways:

- It goes off when you burn some toast. That is a **false alarm**: annoying, but harmless.
- It stays silent during a real fire. That is a **miss**: possibly a disaster.

A smoke alarm that never makes a sound would be right almost every day of the year, because almost every day there is no fire. "Right 99.9% of the time!" And yet it would be completely useless, because it misses the one thing it exists to catch.

Classifiers have exactly the same problem. In this lesson you will learn the numbers professionals use to judge a classifier honestly, and how to choose between false alarms and misses.

## The accuracy trap

**Accuracy** is the share of predictions that are right. It sounds like the obvious way to score a classifier. But look:

```python run
import numpy as np

y_true = np.array([0] * 95 + [1] * 5)        # 100 payments; 5 are fraud (1)
lazy = np.zeros(100, dtype=int)               # a "model" that says nothing is ever fraud
print("accuracy of the lazy model:", (lazy == y_true).mean())
```

95% accurate, and it catches **no fraud at all**. When one class is rare (fraud, illness, a broken machine), accuracy mostly measures how good a model is at saying "everything is fine". We need numbers that look at the rare class directly.

## The four boxes

For a yes/no classifier, every single prediction lands in one of **four** boxes. The rare, important class is usually called **positive** ("yes, fraud"), and the other **negative**:

| | the model says yes | the model says no |
|---|---|---|
| **really yes** | **true positive** (TP): caught it | **false negative** (FN): a **miss** |
| **really no** | **false positive** (FP): a **false alarm** | **true negative** (TN): correctly left alone |

"True" or "false" says whether the model was right; "positive" or "negative" says what it predicted. This table of counts is called a **confusion matrix**, because it shows exactly where the model gets confused. Counting each box is a job for masks (Module 13):

```python run
import numpy as np

y_true = np.array([1, 0, 1, 1, 0, 0, 0, 1, 0, 0])
y_pred = np.array([1, 0, 0, 1, 0, 1, 0, 1, 0, 0])

tp = int(((y_pred == 1) & (y_true == 1)).sum())
fp = int(((y_pred == 1) & (y_true == 0)).sum())
fn = int(((y_pred == 0) & (y_true == 1)).sum())
tn = int(((y_pred == 0) & (y_true == 0)).sum())
print(f"TP = {tp}, FP = {fp}, FN = {fn}, TN = {tn}")
print("accuracy:", (tp + tn) / len(y_true))
```

Out of the 4 real positives, the model caught 3 and missed 1. Out of the 6 real negatives, it raised 1 false alarm.

## Precision and recall

Two numbers summarise the boxes that matter most:

**Precision**: when the model says "yes", how often is it right?

- in words: of everything the model flagged, the share that was really positive;
- in numbers: TP ÷ (TP + FP) = 3 ÷ (3 + 1) = 0.75;
- low precision means **many false alarms**: the smoke alarm that rings at every piece of toast.

**Recall**: of all the real positives, how many did the model find?

- in words: of everything that really was positive, the share the model caught;
- in numbers: TP ÷ (TP + FN) = 3 ÷ (3 + 1) = 0.75;
- low recall means **many misses**: the alarm that sleeps through fires.

Notice that both have TP on top; the difference is what goes underneath. Precision divides by everything the model **flagged**; recall divides by everything that was **really** positive.

Sometimes you want one number that is high only when **both** are high. The **F1 score** combines them:

```text
F1 = 2 × precision × recall ÷ (precision + recall)
```

It is a special kind of average that is pulled down hard by whichever of the two is lower. For the lazy fraud model, recall is 0, so F1 is 0, which tells the truth that accuracy hid.

```python run
import numpy as np

def scores(y_true, y_pred):
    tp = ((y_pred == 1) & (y_true == 1)).sum()
    fp = ((y_pred == 1) & (y_true == 0)).sum()
    fn = ((y_pred == 0) & (y_true == 1)).sum()
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return round(float(precision), 2), round(float(recall), 2), round(float(f1), 2)

y_true = np.array([0] * 95 + [1] * 5)
lazy = np.zeros(100, dtype=int)
print("lazy model: precision, recall, F1 =", scores(y_true, lazy))
```

The `if ... else 0.0` parts protect against dividing by zero: the lazy model flags nothing, so TP + FP is 0.

## Which one matters more?

It depends on what each kind of mistake **costs**:

- **Screening for a serious illness.** A miss can cost a life; a false alarm means an extra test. Favour **recall**: catch as many real cases as possible.
- **A spam filter.** A false alarm hides an important email from a friend; a miss just lets one advert through. Favour **precision**.
- **A shop's fraud check.** A miss loses money; a false alarm annoys an honest customer. Somewhere in between, and worth discussing with the people affected.

There is no universal right answer. A good report says which mistakes matter most, and why, and gives both numbers.

## The threshold trade-off

Remember the threshold from the last lesson: the model flags a case when its probability is above it. Lower the threshold, and the model flags **more** cases. It catches more real positives (recall goes **up**), but it also raises more false alarms (precision usually goes **down**). Raise the threshold, and the opposite happens. You can see the whole trade-off by trying many thresholds:

```python run
import numpy as np

rng = np.random.default_rng(8)
y_true = (rng.random(400) < 0.2).astype(int)
prob = np.clip(0.35 * y_true + rng.normal(0.3, 0.15, 400), 0, 1)   # an imperfect model's probabilities

print("threshold  precision  recall")
for t in [0.2, 0.3, 0.4, 0.5, 0.6, 0.7]:
    pred = (prob >= t).astype(int)
    tp = ((pred == 1) & (y_true == 1)).sum()
    fp = ((pred == 1) & (y_true == 0)).sum()
    fn = ((pred == 0) & (y_true == 1)).sum()
    print(f"{t:9.1f}  {tp / max(tp + fp, 1):9.2f}  {tp / max(tp + fn, 1):6.2f}")
```

At a threshold of 0.2 the model catches every real case (recall 1.00), but most of its alarms are false (precision 0.23). At 0.7 most of its alarms are real (precision 0.88), but it misses more than half the real cases (recall 0.39). Choosing the threshold means choosing your place on this see-saw, based on the costs. Always report the threshold you chose, and why.

## More than two classes

For a classifier with several classes, such as which fruit or which digit, the confusion matrix grows: one row for each **true** class and one column for each **predicted** class. The numbers on the **diagonal** (top left to bottom right) are the correct predictions; everything else is a confusion between two particular classes:

```python run
import numpy as np

y_true = np.array([0, 1, 2, 2, 1, 0, 2, 1])
y_pred = np.array([0, 2, 2, 1, 1, 0, 2, 2])

matrix = np.zeros((3, 3), dtype=int)
np.add.at(matrix, (y_true, y_pred), 1)
print(matrix)
print("accuracy:", np.trace(matrix) / matrix.sum())
```

`np.add.at` adds 1 to the cell (true class, predicted class) for every example, like the pivot tables of Module 14. `np.trace` adds up the diagonal. Here, row 1 shows that class 1 was twice mistaken for class 2. Spotting which classes get confused with which is often the most useful thing a confusion matrix tells you: it shows you where to look to improve the model. You will do this with handwritten digits in this module's checkpoint.

## Common mistakes

**Judging a classifier by accuracy when one class is rare.** A lazy model can be very "accurate". Look at precision and recall.

**Mixing up precision and recall.** Precision: of the flagged ones, how many were real? Recall: of the real ones, how many were flagged?

**Dividing by zero.** If the model flags nothing, TP + FP is 0. Decide what precision should be then (usually 0), and guard the division.

**Reporting one number.** Give precision and recall together, and the threshold you used.

## Your turn

```exercise
title: A metrics report
prompt: |
  Write `confusion(y_true, y_pred)`, which returns a dictionary with the counts `"tp"`, `"fp"`, `"fn"` and `"tn"` as ints. Then write `metrics(y_true, y_pred)`, which uses it to return a dictionary with `"accuracy"`, `"precision"`, `"recall"` and `"f1"` as floats (0.0 whenever a division would be by zero).

  Print `metrics` for the starter's predictions, with every value rounded to 3 decimals.
starter: |
  import numpy as np

  y_true = np.array([1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0])
  y_pred = np.array([1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0])
solution: |
  import numpy as np

  y_true = np.array([1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0])
  y_pred = np.array([1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0])

  def confusion(y_true, y_pred):
      return {
          "tp": int(((y_pred == 1) & (y_true == 1)).sum()),
          "fp": int(((y_pred == 1) & (y_true == 0)).sum()),
          "fn": int(((y_pred == 0) & (y_true == 1)).sum()),
          "tn": int(((y_pred == 0) & (y_true == 0)).sum()),
      }

  def metrics(y_true, y_pred):
      c = confusion(y_true, y_pred)
      precision = c["tp"] / (c["tp"] + c["fp"]) if c["tp"] + c["fp"] else 0.0
      recall = c["tp"] / (c["tp"] + c["fn"]) if c["tp"] + c["fn"] else 0.0
      f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
      return {"accuracy": (c["tp"] + c["tn"]) / len(y_true), "precision": precision, "recall": recall, "f1": f1}

  print({name: round(value, 3) for name, value in metrics(y_true, y_pred).items()})
tests: |
  import numpy as np
  check(confusion(y_true, y_pred) == {"tp": 3, "fp": 1, "fn": 2, "tn": 6}, "confusion should be {'tp': 3, 'fp': 1, 'fn': 2, 'tn': 6}.")
  m = metrics(y_true, y_pred)
  check(abs(m["accuracy"] - 0.75) < 1e-9 and abs(m["precision"] - 0.75) < 1e-9 and abs(m["recall"] - 0.6) < 1e-9, "accuracy 0.75, precision 3/4 = 0.75, recall 3/5 = 0.6.")
  check(abs(m["f1"] - 2 * 0.75 * 0.6 / 1.35) < 1e-9, "f1 should be 2 × 0.75 × 0.6 / (0.75 + 0.6).")
  z = metrics(np.array([1, 0]), np.array([0, 0]))
  check(z["precision"] == 0.0 and z["recall"] == 0.0 and z["f1"] == 0.0, "When the model flags nothing, precision, recall and F1 should be 0.0, not an error.")
  check(output.strip() == "{'accuracy': 0.75, 'precision': 0.75, 'recall': 0.6, 'f1': 0.667}", "Print the rounded metrics.")
hints:
  - "Count each box with a mask such as (y_pred == 1) & (y_true == 0)."
  - "Guard every division: tp / (tp + fp) if tp + fp else 0.0"
```

```exercise
title: Catch the lazy model
prompt: |
  A disease affects 1 person in 25. Write `lazy_report(n_people)`, which builds `y_true` with exactly `n_people // 25` sick people (1) at the end and everyone else healthy (0), and a lazy model's predictions that say "healthy" (0) for everyone. It returns `(accuracy, recall)` as floats.

  Print `lazy_report(1000)`: `(0.96, 0.0)`
starter: |
  import numpy as np

  def lazy_report(n_people):
      return (1.0, 1.0)
solution: |
  import numpy as np

  def lazy_report(n_people):
      sick = n_people // 25
      y_true = np.array([0] * (n_people - sick) + [1] * sick)
      y_pred = np.zeros(n_people, dtype=int)
      accuracy = float((y_pred == y_true).mean())
      tp = ((y_pred == 1) & (y_true == 1)).sum()
      fn = ((y_pred == 0) & (y_true == 1)).sum()
      recall = float(tp / (tp + fn)) if tp + fn else 0.0
      return (accuracy, recall)

  print(lazy_report(1000))
tests: |
  check(lazy_report(1000) == (0.96, 0.0), "lazy_report(1000) should be (0.96, 0.0).")
  check(lazy_report(50) == (0.96, 0.0), "With 50 people, 2 are sick: still 96% accurate and recall 0.")
  check(lazy_report(10)[0] == 1.0, "With 10 people nobody is sick (10 // 25 = 0), so the lazy model is 100% accurate.")
  check(output.strip() == "(0.96, 0.0)", "Print lazy_report(1000).")
hints:
  - "sick = n_people // 25; y_true has n_people - sick zeros, then sick ones."
  - "Accuracy is (y_pred == y_true).mean(); recall is TP / (TP + FN), with a guard for zero."
```

```exercise
title: Choose a threshold
prompt: |
  A clinic wants a screening model to find **at least 90%** of real cases (recall ≥ 0.9). Among the thresholds that achieve this, it wants the one with the **highest precision** (the fewest false alarms). Write `choose_threshold(y_true, prob, candidates)`, which returns `(threshold, precision, recall)` for that threshold, or `None` if no candidate reaches the recall target. If several thresholds tie on precision, return the **highest** threshold.

  Use `candidates = np.round(np.arange(0.05, 0.96, 0.05), 2)`, and print the result for the starter's data with precision and recall rounded to 3 decimals.
starter: |
  import numpy as np

  rng = np.random.default_rng(21)
  y_true = (rng.random(300) < 0.25).astype(int)
  prob = np.clip(0.4 * y_true + rng.normal(0.3, 0.13, 300), 0, 1)

  def choose_threshold(y_true, prob, candidates):
      return None
solution: |
  import numpy as np

  rng = np.random.default_rng(21)
  y_true = (rng.random(300) < 0.25).astype(int)
  prob = np.clip(0.4 * y_true + rng.normal(0.3, 0.13, 300), 0, 1)

  def choose_threshold(y_true, prob, candidates):
      best = None
      for t in candidates:
          pred = (prob >= t).astype(int)
          tp = ((pred == 1) & (y_true == 1)).sum()
          fp = ((pred == 1) & (y_true == 0)).sum()
          fn = ((pred == 0) & (y_true == 1)).sum()
          recall = tp / (tp + fn) if tp + fn else 0.0
          precision = tp / (tp + fp) if tp + fp else 0.0
          if recall >= 0.9 and (best is None or precision >= best[1]):
              best = (float(t), float(precision), float(recall))
      return best

  t, p, r = choose_threshold(y_true, prob, np.round(np.arange(0.05, 0.96, 0.05), 2))
  print(t, round(p, 3), round(r, 3))
tests: |
  import numpy as np
  cands = np.round(np.arange(0.05, 0.96, 0.05), 2)
  def ref(yt, pr, cs):
      best = None
      for t in cs:
          pred = (pr >= t).astype(int)
          tp = ((pred == 1) & (yt == 1)).sum()
          fp = ((pred == 1) & (yt == 0)).sum()
          fn = ((pred == 0) & (yt == 1)).sum()
          rec = tp / (tp + fn) if tp + fn else 0.0
          pre = tp / (tp + fp) if tp + fp else 0.0
          if rec >= 0.9 and (best is None or pre >= best[1]):
              best = (float(t), float(pre), float(rec))
      return best
  got = choose_threshold(y_true, prob, cands)
  want = ref(y_true, prob, cands)
  check(got is not None and abs(got[0] - want[0]) < 1e-9 and abs(got[1] - want[1]) < 1e-9 and abs(got[2] - want[2]) < 1e-9, "The chosen threshold should be {} (precision {:.3f}, recall {:.3f}).".format(want[0], want[1], want[2]))
  check(got[2] >= 0.9, "The chosen threshold must reach a recall of at least 0.9.")
  check(choose_threshold(np.array([1, 1]), np.array([0.1, 0.2]), np.array([0.5, 0.9])) is None, "Return None if no threshold reaches the recall target.")
hints:
  - "For each candidate threshold, work out recall and precision from the predictions prob >= t."
  - "Keep the candidate only if recall ≥ 0.9; among those, keep the best precision (>= lets a later, higher threshold win a tie)."
```

```exercise
title: Which classes get confused?
prompt: |
  Write `confusion_matrix(y_true, y_pred, n_classes)`, which returns an `n_classes × n_classes` int array: the cell `[t, p]` counts the examples whose true class is `t` and predicted class is `p`. Use `np.add.at`.

  Then write `worst_mix_up(matrix)`, which returns `(true_class, predicted_class, count)` for the biggest number **off** the diagonal (the most common mistake). Leave the diagonal out by copying the matrix and setting it to 0 with `np.fill_diagonal`.

  Print `worst_mix_up` for the starter's predictions: `(1, 2, 3)`
starter: |
  import numpy as np

  y_true = np.array([0, 1, 2, 2, 1, 0, 2, 1, 1, 0, 2, 1])
  y_pred = np.array([0, 2, 2, 1, 1, 0, 2, 2, 2, 0, 2, 1])

  def confusion_matrix(y_true, y_pred, n_classes):
      return np.zeros((n_classes, n_classes), dtype=int)

  def worst_mix_up(matrix):
      return (0, 0, 0)
solution: |
  import numpy as np

  y_true = np.array([0, 1, 2, 2, 1, 0, 2, 1, 1, 0, 2, 1])
  y_pred = np.array([0, 2, 2, 1, 1, 0, 2, 2, 2, 0, 2, 1])

  def confusion_matrix(y_true, y_pred, n_classes):
      matrix = np.zeros((n_classes, n_classes), dtype=int)
      np.add.at(matrix, (y_true, y_pred), 1)
      return matrix

  def worst_mix_up(matrix):
      mistakes = matrix.copy()
      np.fill_diagonal(mistakes, 0)
      t, p = np.unravel_index(mistakes.argmax(), mistakes.shape)
      return (int(t), int(p), int(mistakes[t, p]))

  print(worst_mix_up(confusion_matrix(y_true, y_pred, 3)))
tests: |
  import numpy as np
  m = confusion_matrix(y_true, y_pred, 3)
  check(np.array_equal(m, [[3, 0, 0], [0, 2, 3], [0, 1, 3]]), "The matrix should be [[3 0 0] [0 2 3] [0 1 3]].")
  check(m.dtype.kind in "iu" and m.sum() == len(y_true), "Every example should be counted once, as an int.")
  check(worst_mix_up(m) == (1, 2, 3), "The most common mistake is true class 1 predicted as 2, 3 times.")
  check(np.array_equal(m, [[3, 0, 0], [0, 2, 3], [0, 1, 3]]), "worst_mix_up must not change the matrix it is given: work on a copy.")
  check(output.strip() == "(1, 2, 3)", "Print worst_mix_up for the starter's predictions.")
hints:
  - "np.add.at(matrix, (y_true, y_pred), 1) adds 1 at each (true, predicted) cell."
  - "mistakes = matrix.copy(); np.fill_diagonal(mistakes, 0) removes the correct predictions."
  - "np.unravel_index(mistakes.argmax(), mistakes.shape) gives the (row, column) of the biggest mistake (Module 13)."
```

```quiz
- q: "A spam filter marks 20 emails as spam; 15 of them really are spam. Which metric is 15 ÷ 20 = 0.75?"
  options:
    - "Recall"
    - "Precision"
    - "Accuracy"
  answer: 1
  explain: "Of everything flagged, the share that was really positive: precision. Recall would need the total amount of spam."
- q: "In screening for a serious illness, which mistake usually matters most?"
  options:
    - "A false alarm, so precision must be high"
    - "A miss, so recall must be high"
    - "Neither: only accuracy matters"
  answer: 1
  explain: "Missing a real case can be very serious; an extra test is a small cost."
- q: "You raise a classifier's threshold from 0.5 to 0.8. What usually happens?"
  options:
    - "Recall goes up and precision goes down"
    - "Precision goes up and recall goes down"
    - "Nothing changes"
  answer: 1
  explain: "Fewer cases are flagged: fewer false alarms, but more misses."
- q: "Out of 8 people, 2 are sick. A model says everyone is healthy. What is its accuracy?"
  options:
    - "`0.25`"
    - "`0.75`"
    - "`0.0`"
  answer: 1
  explain: "It is right about the 6 healthy people: 6 ÷ 8 = 0.75. Its recall is 0."
- q: "In a confusion matrix for several classes, what do the numbers on the diagonal show?"
  options:
    - "The correct predictions"
    - "The mistakes"
    - "The probabilities"
  answer: 0
  explain: "The diagonal is where the true class equals the predicted class."
- q: "Why is the F1 score low when either precision or recall is low?"
  options:
    - "It is a special average that is pulled down hard by the lower of the two"
    - "It only looks at precision"
    - "It is always 0.5"
  answer: 0
  explain: "F1 is only high when both precision and recall are high."
```

## Key ideas

- **Accuracy** can fool you when one class is rare: a lazy model can be very "accurate" and useless.
- Every yes/no prediction is a **true positive**, **false positive** (false alarm), **false negative** (miss) or **true negative**. Their counts form the **confusion matrix**.
- **Precision** = TP ÷ (TP + FP): how often a "yes" is right. **Recall** = TP ÷ (TP + FN): how many real positives are found. **F1** is high only when both are.
- Which matters more depends on the costs of each mistake. Lowering the threshold raises recall and usually lowers precision.
- With several classes, the confusion matrix shows which classes are mistaken for which.

## New words

- **Accuracy**: the share of predictions that are right.
- **Positive / negative**: the two classes of a yes/no classifier, usually "yes, the thing we are looking for" and "no".
- **True positive, false positive, false negative, true negative**: the four kinds of prediction.
- **Confusion matrix**: a table counting each combination of true class and predicted class.
- **Precision**: of the cases flagged, the share that were really positive.
- **Recall**: of the real positive cases, the share that were flagged.
- **F1 score**: a single number that combines precision and recall.
