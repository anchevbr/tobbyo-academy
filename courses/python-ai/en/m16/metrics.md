---
title: Accuracy, precision and recall
status: published
packages: [numpy]
description: Measure classifiers properly with the confusion matrix, precision, recall and F1, see why accuracy misleads on imbalanced data, and choose a threshold for the trade-off that matters.
objectives:
  - "Build and read a confusion matrix"
  - "Compute precision, recall and F1, and explain what each one protects against"
  - "Choose a threshold to meet a precision or recall target"
---
"95% accurate" sounds impressive. If 95% of transactions are honest, a model that calls **every** transaction honest is 95% accurate, and catches no fraud at all. Accuracy hides the very cases that usually matter most. This lesson gives you the measures professionals actually use.

## The confusion matrix

For a yes/no classifier, every prediction falls into one of four boxes:

| | predicted yes | predicted no |
|---|---|---|
| **actually yes** | true positive (TP) | false negative (FN): a **miss** |
| **actually no** | false positive (FP): a **false alarm** | true negative (TN) |

```python run
import numpy as np

y_true = np.array([1, 0, 1, 1, 0, 0, 0, 1, 0, 0])
y_pred = np.array([1, 0, 0, 1, 0, 1, 0, 1, 0, 0])

tp = int(((y_pred == 1) & (y_true == 1)).sum())
fp = int(((y_pred == 1) & (y_true == 0)).sum())
fn = int(((y_pred == 0) & (y_true == 1)).sum())
tn = int(((y_pred == 0) & (y_true == 0)).sum())
print(f"TP={tp} FP={fp} FN={fn} TN={tn}")
print("accuracy:", (tp + tn) / len(y_true))
```

## Precision and recall

- **Precision** = TP / (TP + FP): of everything the model flagged, how much was really positive? Low precision means many false alarms.
- **Recall** = TP / (TP + FN): of all the real positives, how many did the model find? Low recall means many misses.
- **F1** = 2 · precision · recall / (precision + recall): one number that is high only when both are.

```python run
import numpy as np

def scores(y_true, y_pred):
    tp = ((y_pred == 1) & (y_true == 1)).sum()
    fp = ((y_pred == 1) & (y_true == 0)).sum()
    fn = ((y_pred == 0) & (y_true == 1)).sum()
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return precision, recall, f1

y_true = np.array([0] * 95 + [1] * 5)          # 5% fraud
lazy = np.zeros(100, dtype=int)                 # "nothing is ever fraud"
print("lazy model accuracy:", (lazy == y_true).mean(), "precision, recall, F1:", scores(y_true, lazy))
```

The lazy model is 95% accurate and has a recall of 0: it never finds a single fraud.

## Which one matters?

It depends on the cost of each mistake:

- **Screening for a serious disease**: a miss can be fatal, a false alarm means a follow-up test. Favour **recall**.
- **A spam filter**: a false alarm hides a genuine email, a miss is a mild nuisance. Favour **precision**.
- **Most real problems** sit between the two and need a conversation with the people affected, not just a metric.

## The threshold trade-off

Lowering the threshold flags more cases: recall goes up, precision usually goes down. Scanning thresholds shows the whole trade-off:

```python run
import numpy as np

rng = np.random.default_rng(8)
y_true = (rng.random(400) < 0.2).astype(int)
prob = np.clip(0.35 * y_true + rng.normal(0.3, 0.15, 400), 0, 1)   # an imperfect model's probabilities

print("threshold precision recall")
for t in [0.2, 0.3, 0.4, 0.5, 0.6, 0.7]:
    pred = (prob >= t).astype(int)
    tp = ((pred == 1) & (y_true == 1)).sum(); fp = ((pred == 1) & (y_true == 0)).sum(); fn = ((pred == 0) & (y_true == 1)).sum()
    print(f"{t:9.1f} {tp / max(tp + fp, 1):9.2f} {tp / max(tp + fn, 1):6.2f}")
```

Report the threshold you chose and why, together with precision and recall, so readers understand what the model will do in practice.

````exercise
title: A metrics report
prompt: |
  Write `confusion(y_true, y_pred)` returning a dictionary with the integer counts `"tp"`, `"fp"`, `"fn"`, `"tn"`, and `metrics(y_true, y_pred)` returning a dictionary with `"accuracy"`, `"precision"`, `"recall"` and `"f1"` as floats (use 0.0 when a denominator is 0).

  Print `metrics` for the starter's predictions, each value rounded to 3 decimals.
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

  print({k: round(v, 3) for k, v in metrics(y_true, y_pred).items()})
tests: |
  import numpy as np
  check(confusion(y_true, y_pred) == {"tp": 3, "fp": 1, "fn": 2, "tn": 6}, "confusion should be {'tp': 3, 'fp': 1, 'fn': 2, 'tn': 6}.")
  m = metrics(y_true, y_pred)
  check(abs(m["accuracy"] - 0.75) < 1e-9 and abs(m["precision"] - 0.75) < 1e-9 and abs(m["recall"] - 0.6) < 1e-9, "accuracy 0.75, precision 0.75, recall 0.6.")
  check(abs(m["f1"] - 2 * 0.75 * 0.6 / 1.35) < 1e-9, "f1 should be 2PR / (P + R).")
  z = metrics(np.array([1, 0]), np.array([0, 0]))
  check(z["precision"] == 0.0 and z["recall"] == 0.0 and z["f1"] == 0.0, "With no positive predictions, precision and F1 are 0.0, not an error.")
  check(output.strip() == str({k: round(v, 3) for k, v in m.items()}), "Print the metrics rounded to 3 decimals.")
hints:
  - "Count each box with a mask such as `(y_pred == 1) & (y_true == 0)`."
  - "Guard every division: `tp / (tp + fp) if tp + fp else 0.0`."
````

````exercise
title: Choose a threshold
prompt: |
  A clinic wants a screening model to find **at least 90%** of real cases (recall ≥ 0.9), and among the thresholds that achieve this, the one with the **highest precision**. Write `choose_threshold(y_true, prob, candidates)` returning `(threshold, precision, recall)` for that threshold, or `None` if no candidate reaches the recall target. If several thresholds tie on precision, return the highest threshold.

  Use `candidates = np.round(np.arange(0.05, 0.96, 0.05), 2)` and print the result for the starter's data, with precision and recall rounded to 3 decimals.
starter: |
  import numpy as np

  rng = np.random.default_rng(21)
  y_true = (rng.random(300) < 0.25).astype(int)
  prob = np.clip(0.4 * y_true + rng.normal(0.3, 0.13, 300), 0, 1)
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
          tp = ((pred == 1) & (yt == 1)).sum(); fp = ((pred == 1) & (yt == 0)).sum(); fn = ((pred == 0) & (yt == 1)).sum()
          rec = tp / (tp + fn) if tp + fn else 0.0; pre = tp / (tp + fp) if tp + fp else 0.0
          if rec >= 0.9 and (best is None or pre >= best[1]):
              best = (float(t), float(pre), float(rec))
      return best
  got = choose_threshold(y_true, prob, cands); want = ref(y_true, prob, cands)
  check(got is not None and abs(got[0] - want[0]) < 1e-9 and abs(got[1] - want[1]) < 1e-9 and abs(got[2] - want[2]) < 1e-9, "Expected {} (threshold, precision, recall).".format(want))
  check(got[2] >= 0.9, "The chosen threshold must give recall of at least 0.9.")
  check(choose_threshold(np.array([1, 1]), np.array([0.1, 0.2]), np.array([0.5, 0.9])) is None, "Return None when no threshold reaches the recall target.")
  check(output.split() == [str(want[0]), str(round(want[1], 3)), str(round(want[2], 3))], "Print the threshold, precision and recall.")
hints:
  - "For each candidate threshold, compute recall and precision from the predictions `prob >= t`."
  - "Keep the candidate only if recall ≥ 0.9; among those, keep the best precision (`>=` keeps the later, higher threshold on ties)."
````

```quiz
- q: "A model flags 10 transactions as fraud; 8 really are. What is its precision?"
  options:
    - "0.8"
    - "Cannot tell without knowing how many frauds there were in total"
    - "0.2"
  answer: 0
  explain: "Precision is TP / (TP + FP) = 8 / 10. Recall would need the total number of frauds."
- q: "For cancer screening, which mistake is usually worse?"
  options:
    - "A false positive (a false alarm)"
    - "A false negative (a missed case)"
  answer: 1
  explain: "Missing a real case can be fatal, so screening favours recall."
- q: "Lowering the classification threshold usually…"
  options:
    - "raises recall and lowers precision"
    - "raises precision and lowers recall"
    - "changes nothing"
  answer: 0
  explain: "More cases are flagged: fewer misses, more false alarms."
```

## Key ideas

- The confusion matrix counts true/false positives and negatives.
- Precision: how many flagged cases are real. Recall: how many real cases are found. F1 balances them.
- Accuracy misleads on imbalanced data.
- The threshold trades precision against recall; choose it from the costs of each mistake, and report it.
