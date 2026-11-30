---
title: "Capstone: build and evaluate"
status: published
packages: [numpy]
description: "Train the late-departure model and decide when to warn: a baseline, logistic regression, a threshold chosen on validation data, one honest test, and a check of every line."
objectives:
  - "Compare a model with a baseline using the log loss on validation data"
  - "Scale features with training statistics only, and read a model's weights"
  - "Choose a decision threshold for a recall goal, then report honest test results, overall and per line"
---
You have features and three piles. Now comes the part everyone looks forward to: training the model. But a model on its own does not send any warnings. It gives a **probability**, such as "this train has a 35% chance of being late". Somebody still has to decide: is 35% enough to send a warning? That decision is the second half of this lesson, and it is where the operations team's goal comes back.

There are two steps, each with a warm-up and a main exercise:

1. **Train**: measure a baseline, then train logistic regression, and check that it really beats the baseline.
2. **Decide**: choose when to warn, test once, and check every line. This is the module's checkpoint.

The files for each exercise contain a reference version of the earlier steps, so a mistake in one step never blocks you in the next. You are welcome to use your own versions instead.

## Step 1: a baseline and a model

### Scoring a forecast: the log loss

Imagine two weather forecasters. Every evening each one says the chance of rain tomorrow. How do you decide which one is better?

You cannot just count "right" and "wrong", because a forecast of 60% is neither. Instead, you measure **surprise**. If a forecaster said 90% and it rained, they were hardly surprised. If they said 10% and it rained, they were very surprised. In Module 16 you saw that surprise is measured with the logarithm:

```text
surprise when the event happens        = −ln(probability you gave it)
surprise when the event does not happen = −ln(1 − probability you gave it)
```

```python run
import math

for p in [0.9, 0.5, 0.27, 0.1]:
    print(f"said {p:.0%}: surprise if late {-math.log(p):.2f}, surprise if on time {-math.log(1 - p):.2f}")
```

The **log loss** is the average surprise over many forecasts. Lower is better. It judges the probabilities themselves, before any decision about warnings, which makes it the right number for comparing models.

### The baseline: always say 27%

The simplest honest forecaster looks at the training data, sees that 27% of trains were late, and says "27%" for every single train. It never changes its mind, but it is not silly: it knows the overall rate. Its log loss on the validation set is about **0.57**. Any model worth using must have a lower log loss than that.

### Scaling with training numbers only

In Module 15 you learned to **standardise** features: subtract the mean and divide by the standard deviation, so that every feature is on a similar scale and gradient descent works well. Here is the rule that matters:

> The mean and standard deviation are computed **once**, on the **training** rows. Then exactly the same numbers are used for validation, test and every future train.

Think of it like a ruler. You choose your ruler using the training data, and then you measure everything with that same ruler. If you made a new ruler for the test set, information from the test set would leak into your model, and its results would look better than they really are.

### Reading the weights

After standardising, all features are on the same scale, so you can compare the weights: the bigger the weight (ignoring the sign), the more that feature moves the prediction. A positive weight pushes towards "late", a negative weight towards "on time". This is a free check on your model: the weights should tell a story that matches what you saw when exploring.

````exercise
title: Log loss by hand
prompt: |
  Write `log_loss(p, y)`, which takes a list of probabilities and a list of answers (0 or 1) and returns the mean surprise. First clip the probabilities to the range `[1e-9, 1 - 1e-9]` with `np.clip`, so a probability of exactly 0 or 1 does not cause `log(0)`.

  Then print, rounded to 3 decimals, the log loss of the three forecasts in the starter, and of two constant forecasters on the four days in the starter:

  ```text
  three forecasts: 0.499
  always 25%: 0.562
  always 50%: 0.693
  ```
starter: |
  import numpy as np

  forecasts, answers = [0.8, 0.3, 0.6], [1, 0, 0]
  days = [0, 0, 1, 0]

  def log_loss(p, y):
      return 0.0
solution: |
  import numpy as np

  forecasts, answers = [0.8, 0.3, 0.6], [1, 0, 0]
  days = [0, 0, 1, 0]

  def log_loss(p, y):
      p = np.clip(np.asarray(p, dtype=float), 1e-9, 1 - 1e-9)
      y = np.asarray(y)
      return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

  print(f"three forecasts: {log_loss(forecasts, answers):.3f}")
  print(f"always 25%: {log_loss([0.25] * 4, days):.3f}")
  print(f"always 50%: {log_loss([0.5] * 4, days):.3f}")
tests: |
  import math
  check(abs(log_loss([0.5], [1]) - math.log(2)) < 1e-9, "log_loss([0.5], [1]) should be ln 2, about 0.693.")
  check(abs(log_loss([0.8, 0.3, 0.6], [1, 0, 0]) - 0.4987) < 1e-3, "log_loss([0.8, 0.3, 0.6], [1, 0, 0]) should be about 0.499.")
  check(abs(log_loss([0.9], [0]) - (-math.log(0.1))) < 1e-9, "When the answer is 0, the surprise is -ln(1 - p).")
  edge = log_loss([0.0, 1.0], [1, 0])
  check(math.isfinite(edge) and edge > 10, "Clip the probabilities, so that 0 and 1 give a large but finite loss.")
  check(output_lines == ["three forecasts: 0.499", "always 25%: 0.562", "always 50%: 0.693"], "Print the three lines exactly as in the example.")
hints:
  - "With NumPy arrays you can write the whole formula at once: y * np.log(p) + (1 - y) * np.log(1 - p)."
  - "When y is 1 the second part is zero, and when y is 0 the first part is zero, so each forecast gets the right surprise."
  - "Take the mean, then put a minus sign in front."
````

On the four days, one day in four was rainy, so "always 25%" (0.562) beats "always 50%" (0.693): a forecaster who knows the overall rate beats a coin. The baseline for the trains works the same way.

Now the real model.

````exercise
title: Baseline and logistic regression
xp: 25
prompt: |
  `features.py` contains the code from the last lesson. Write:

  - `fit_scaler(X)`: the mean and standard deviation of each column. Replace a standard deviation of 0 with 1, so a column that never changes does not cause a division by zero.
  - `scale(X, mean, std)`: standardise with those numbers.
  - `train_logistic(X, y, lr=0.5, epochs=2000)`: full-batch gradient descent on the mean cross-entropy, starting from zero weights and bias. Return `w, b`.
  - `predict_proba(X, w, b)`: the probabilities.
  - `log_loss(p, y)`: as in the warm-up.

  Then fit the scaler on the training rows, train, and store `model_loss` (the validation log loss of the model) and `baseline_loss` (the validation log loss of predicting the training late rate for everyone). Print both and the three weights with the largest size:

  ```text
  Constant baseline: validation log loss 0.570
  Logistic regression: validation log loss 0.449
  Largest weights: load +0.59, prev_delay_min +0.53, rain_at_peak +0.47
  ```
files:
  departures.csv: |
    date,hour,line,rain_mm,load,prev_delay_min,late
    2026-09-01,5,X7,0.5,0.26,0,0
    2026-09-01,8,X7,0.0,0.69,0,0
    2026-09-01,15,IC52,0.0,0.29,0,0
    2026-09-01,16,IC52,0.0,0.50,1,0
    2026-09-01,17,IC52,0.0,0.71,1,0
    2026-09-01,17,S3,0.0,1.09,0,0
    2026-09-01,18,X7,0.0,1.14,0,1
    2026-09-01,19,IC52,0.0,0.65,0,0
    2026-09-01,21,IC52,0.0,0.68,8,0
    2026-09-02,9,R14,0.0,0.99,0,0
    2026-09-02,10,X7,0.0,0.67,3,0
    2026-09-02,17,X7,3.3,0.69,0,0
    2026-09-02,20,R14,0.0,0.65,0,0
    2026-09-02,20,X7,0.0,0.62,0,0
    2026-09-02,22,IC52,0.0,0.48,0,0
    2026-09-02,22,S3,3.2,0.65,0,0
    2026-09-02,23,X7,0.0,0.61,8,0
    2026-09-03,13,R14,0.6,0.53,0,1
    2026-09-03,19,R14,0.0,0.89,0,1
    2026-09-03,21,IC52,1.1,0.59,0,0
    2026-09-03,22,IC52,0.0,0.62,0,0
    2026-09-04,7,X7,0.0,1.33,0,0
    2026-09-04,8,X7,0.0,1.19,0,0
    2026-09-04,9,X7,4.4,1.15,0,1
    2026-09-04,12,IC52,0.0,1.02,0,0
    2026-09-04,13,IC52,0.0,0.37,0,1
    2026-09-04,14,IC52,3.1,0.61,1,1
    2026-09-04,17,X7,0.0,0.94,0,0
    2026-09-04,22,IC52,0.0,0.44,2,0
    2026-09-04,22,S3,0.0,0.44,0,0
    2026-09-04,23,IC52,0.0,0.56,0,1
    2026-09-04,23,IC52,0.0,0.49,2,0
    2026-09-04,23,IC52,0.0,0.36,0,1
    2026-09-05,6,X7,0.0,0.14,0,0
    2026-09-05,6,X7,0.0,0.66,4,0
    2026-09-05,9,X7,0.0,1.05,4,1
    2026-09-05,10,X7,0.0,0.53,10,0
    2026-09-05,14,X7,0.0,0.67,1,0
    2026-09-05,16,X7,0.0,0.77,5,0
    2026-09-05,17,X7,0.0,0.90,0,1
    2026-09-05,17,R14,1.6,0.95,0,1
    2026-09-05,17,R14,1.0,0.94,0,0
    2026-09-05,21,IC52,0.0,0.91,2,0
    2026-09-06,7,S3,0.0,1.13,3,0
    2026-09-06,7,X7,0.0,0.82,0,0
    2026-09-06,8,R14,0.0,0.89,0,1
    2026-09-06,9,S3,0.0,1.18,0,0
    2026-09-06,11,IC52,0.0,0.51,0,0
    2026-09-06,13,R14,0.0,0.39,0,0
    2026-09-06,15,S3,0.0,0.49,0,0
    2026-09-06,17,S3,0.0,0.75,0,0
    2026-09-06,20,S3,0.0,0.61,0,0
    2026-09-06,22,IC52,0.0,0.37,0,0
    2026-09-06,23,X7,0.0,0.70,1,0
    2026-09-07,5,X7,0.0,0.78,1,0
    2026-09-07,6,IC52,0.0,0.38,0,0
    2026-09-07,10,S3,4.8,0.38,0,0
    2026-09-07,11,S3,0.0,0.51,0,0
    2026-09-07,12,S3,0.0,0.37,0,0
    2026-09-07,17,R14,0.0,1.14,0,0
    2026-09-07,19,IC52,0.0,0.53,1,0
    2026-09-08,5,R14,0.6,0.51,0,0
    2026-09-08,8,S3,1.2,1.07,0,1
    2026-09-08,9,X7,0.0,0.89,0,0
    2026-09-08,10,IC52,0.0,0.68,0,1
    2026-09-08,19,R14,0.0,0.77,0,0
    2026-09-08,21,R14,0.0,0.27,7,1
    2026-09-08,22,X7,0.0,0.34,3,0
    2026-09-08,22,IC52,0.6,0.40,7,0
    2026-09-09,9,X7,0.0,0.69,0,0
    2026-09-09,11,S3,0.0,0.62,0,0
    2026-09-09,14,S3,1.7,0.39,0,0
    2026-09-09,16,S3,0.0,0.72,4,0
    2026-09-09,17,IC52,2.7,0.84,0,1
    2026-09-09,17,X7,0.0,0.63,2,0
    2026-09-09,23,S3,0.0,0.48,5,0
    2026-09-10,5,R14,0.0,0.42,16,0
    2026-09-10,5,R14,0.0,0.45,4,1
    2026-09-10,5,X7,0.0,0.51,3,0
    2026-09-10,8,X7,0.0,0.92,1,0
    2026-09-10,11,X7,0.0,0.67,5,0
    2026-09-10,14,IC52,0.0,0.59,0,1
    2026-09-10,16,IC52,0.0,0.34,9,0
    2026-09-10,17,S3,0.0,0.93,0,1
    2026-09-10,18,X7,0.0,0.83,0,1
    2026-09-10,19,IC52,3.8,0.88,0,0
    2026-09-10,20,S3,0.0,0.52,4,0
    2026-09-10,21,R14,0.0,0.40,11,0
    2026-09-10,22,IC52,0.0,0.61,2,0
    2026-09-11,9,R14,1.3,0.87,0,1
    2026-09-11,9,R14,0.0,0.80,5,0
    2026-09-11,11,R14,0.0,0.86,0,0
    2026-09-11,11,S3,1.2,0.53,4,0
    2026-09-11,12,IC52,0.0,0.60,2,1
    2026-09-11,16,IC52,0.0,0.68,0,1
    2026-09-11,17,X7,0.3,0.64,1,1
    2026-09-11,18,S3,2.0,0.98,0,1
    2026-09-11,18,IC52,0.0,1.11,0,0
    2026-09-12,5,X7,0.0,0.76,1,1
    2026-09-12,9,IC52,0.0,0.95,0,0
    2026-09-12,10,X7,0.0,0.52,10,0
    2026-09-12,11,IC52,0.0,0.40,0,0
    2026-09-12,23,S3,1.6,0.51,12,0
    2026-09-12,23,S3,0.0,0.32,8,0
    2026-09-13,5,IC52,0.0,0.28,9,0
    2026-09-13,6,IC52,0.0,0.49,7,0
    2026-09-13,8,IC52,0.7,0.93,0,1
    2026-09-13,13,R14,0.0,0.39,1,0
    2026-09-13,13,X7,0.2,0.53,11,0
    2026-09-13,17,X7,1.4,0.86,1,1
    2026-09-13,17,X7,0.5,0.93,4,1
    2026-09-13,19,X7,0.0,1.05,2,1
    2026-09-13,20,R14,4.5,0.42,0,0
    2026-09-14,6,R14,0.0,0.56,0,0
    2026-09-14,6,IC52,0.0,0.66,2,1
    2026-09-14,14,R14,3.5,0.48,0,1
    2026-09-14,14,S3,1.4,0.77,0,0
    2026-09-14,16,R14,0.8,0.66,0,0
    2026-09-14,17,IC52,0.0,0.48,1,0
    2026-09-14,18,X7,0.0,0.94,0,0
    2026-09-14,19,R14,0.0,0.94,0,0
    2026-09-14,20,IC52,0.0,0.55,0,0
    2026-09-14,20,R14,0.0,0.62,6,1
    2026-09-14,22,IC52,5.1,0.68,0,0
    2026-09-15,5,R14,0.0,0.53,0,1
    2026-09-15,11,R14,0.0,0.48,0,0
    2026-09-15,12,S3,0.3,0.32,5,0
    2026-09-15,12,R14,0.0,0.61,1,0
    2026-09-15,13,R14,0.0,0.50,0,0
    2026-09-15,14,R14,0.0,0.33,0,0
    2026-09-15,17,S3,0.1,0.69,0,1
    2026-09-15,17,S3,0.0,1.02,8,0
    2026-09-15,22,IC52,1.9,0.87,0,0
    2026-09-16,9,R14,0.5,1.01,0,0
    2026-09-16,14,IC52,0.0,0.20,0,0
    2026-09-16,20,S3,0.6,0.53,5,0
    2026-09-16,21,R14,0.0,0.57,0,0
    2026-09-17,7,IC52,0.0,0.97,0,0
    2026-09-17,18,IC52,2.5,0.78,0,1
    2026-09-17,19,IC52,0.0,0.55,0,0
    2026-09-17,20,R14,0.0,0.46,0,0
    2026-09-17,21,R14,0.0,0.43,0,0
    2026-09-17,22,R14,0.0,0.38,0,0
    2026-09-18,5,X7,0.0,0.65,4,1
    2026-09-18,9,IC52,0.0,0.92,0,0
    2026-09-18,10,S3,0.0,0.54,6,0
    2026-09-18,12,IC52,2.2,0.62,1,1
    2026-09-18,12,S3,0.0,0.27,0,0
    2026-09-18,13,R14,0.8,0.77,10,1
    2026-09-18,13,X7,0.0,0.34,0,1
    2026-09-18,15,IC52,0.0,0.77,1,0
    2026-09-18,15,X7,0.0,0.75,0,0
    2026-09-18,17,IC52,0.0,0.84,6,0
    2026-09-18,18,S3,0.0,0.81,0,0
    2026-09-18,18,S3,5.0,0.78,0,1
    2026-09-18,19,IC52,0.0,0.75,6,0
    2026-09-18,20,R14,0.0,0.80,0,1
    2026-09-18,20,X7,0.0,0.69,0,1
    2026-09-18,20,S3,0.0,0.37,2,0
    2026-09-18,23,IC52,0.0,0.93,0,1
    2026-09-19,5,S3,0.0,0.48,0,0
    2026-09-19,8,R14,0.0,1.09,3,0
    2026-09-19,9,X7,0.0,0.83,10,1
    2026-09-19,12,X7,0.0,0.59,0,1
    2026-09-19,13,S3,0.0,0.72,9,0
    2026-09-19,14,R14,0.0,0.52,0,0
    2026-09-19,15,R14,0.0,0.31,0,0
    2026-09-19,19,X7,0.0,1.22,0,1
    2026-09-19,19,R14,0.7,1.07,0,0
    2026-09-19,20,S3,0.0,0.79,7,0
    2026-09-19,20,S3,0.0,0.72,12,0
    2026-09-19,21,S3,1.2,0.33,0,0
    2026-09-19,23,S3,0.0,0.17,0,0
    2026-09-20,5,IC52,0.0,0.47,1,0
    2026-09-20,19,X7,0.0,0.82,7,0
    2026-09-20,19,R14,0.0,0.53,0,0
    2026-09-21,5,X7,0.0,0.48,0,0
    2026-09-21,6,R14,0.0,0.80,0,1
    2026-09-21,7,R14,0.0,0.99,0,1
    2026-09-21,8,R14,0.0,1.19,15,1
    2026-09-21,13,IC52,0.3,0.46,0,0
    2026-09-21,14,X7,0.8,0.48,2,0
    2026-09-21,16,R14,11.4,0.78,0,0
    2026-09-21,18,S3,0.0,0.90,0,0
    2026-09-21,22,X7,0.0,0.58,4,1
    2026-09-21,23,R14,3.5,0.61,0,0
    2026-09-21,23,R14,0.0,0.33,4,0
    2026-09-22,7,R14,0.0,0.51,0,1
    2026-09-22,8,X7,0.0,0.98,4,1
    2026-09-22,9,S3,0.0,0.98,9,0
    2026-09-22,10,S3,0.0,0.16,1,0
    2026-09-22,10,IC52,0.0,0.55,0,0
    2026-09-22,13,IC52,0.0,0.71,0,0
    2026-09-22,15,X7,0.0,0.36,0,0
    2026-09-22,16,IC52,0.0,0.34,0,0
    2026-09-22,17,X7,0.0,0.74,7,1
    2026-09-22,21,R14,0.0,0.08,10,0
    2026-09-22,22,R14,1.3,0.43,5,0
    2026-09-22,22,S3,0.0,0.60,0,0
    2026-09-22,23,X7,0.7,0.69,1,0
    2026-09-23,12,R14,0.0,0.21,0,0
    2026-09-23,17,X7,0.0,0.85,0,0
    2026-09-24,5,S3,1.2,0.48,19,1
    2026-09-24,9,R14,0.0,0.69,2,0
    2026-09-24,11,X7,0.0,0.66,0,1
    2026-09-24,11,X7,0.0,0.34,0,0
    2026-09-24,17,S3,0.0,1.10,2,0
    2026-09-24,17,IC52,0.0,0.51,3,0
    2026-09-25,10,R14,1.9,0.85,0,0
    2026-09-25,10,X7,0.5,0.64,0,0
    2026-09-25,11,X7,0.0,0.74,0,0
    2026-09-25,12,S3,0.0,0.60,1,0
    2026-09-25,17,R14,1.7,0.99,0,0
    2026-09-25,21,IC52,2.1,0.43,0,1
    2026-09-26,5,S3,0.0,0.23,0,0
    2026-09-26,6,IC52,2.2,0.41,1,0
    2026-09-26,6,IC52,0.0,0.58,0,0
    2026-09-26,9,X7,5.8,0.67,1,1
    2026-09-26,9,S3,0.0,0.86,0,0
    2026-09-26,11,S3,1.5,0.37,1,0
    2026-09-26,13,X7,2.1,0.52,0,0
    2026-09-26,15,X7,0.0,0.26,7,0
    2026-09-26,17,IC52,0.7,0.86,0,1
    2026-09-26,19,IC52,0.0,1.02,0,1
    2026-09-26,21,R14,0.0,0.74,0,0
    2026-09-27,5,R14,0.0,0.52,0,0
    2026-09-27,5,S3,3.4,0.63,3,0
    2026-09-27,6,X7,0.0,0.55,3,0
    2026-09-27,7,IC52,0.0,0.83,3,0
    2026-09-27,10,S3,0.0,0.69,0,0
    2026-09-27,11,R14,0.0,0.58,0,0
    2026-09-27,15,S3,0.0,0.74,2,0
    2026-09-27,16,R14,0.0,0.53,0,0
    2026-09-27,18,X7,4.1,1.04,0,1
    2026-09-27,20,R14,4.3,0.60,0,0
    2026-09-28,5,R14,0.0,0.80,0,0
    2026-09-28,9,X7,0.0,0.97,3,0
    2026-09-28,9,S3,0.0,0.90,6,0
    2026-09-28,10,R14,3.2,0.52,0,0
    2026-09-28,13,X7,1.4,0.70,8,1
    2026-09-28,15,S3,1.9,0.30,5,0
    2026-09-28,15,S3,1.4,0.41,0,0
    2026-09-28,16,X7,0.0,0.52,2,0
    2026-09-28,19,X7,0.0,0.73,0,0
    2026-09-29,6,X7,0.0,0.75,0,0
    2026-09-29,6,R14,0.0,0.34,2,0
    2026-09-29,7,X7,0.2,0.99,3,1
    2026-09-29,8,S3,0.0,0.84,2,0
    2026-09-29,11,S3,0.0,0.75,5,0
    2026-09-29,11,X7,0.6,0.14,0,0
    2026-09-29,12,X7,0.0,0.90,0,0
    2026-09-29,13,X7,1.8,0.42,1,0
    2026-09-29,16,IC52,0.0,0.49,4,0
    2026-09-29,23,X7,0.0,0.56,0,1
    2026-09-30,9,IC52,0.0,1.03,0,0
    2026-09-30,17,IC52,2.6,0.43,11,0
    2026-09-30,18,IC52,1.7,0.87,2,1
    2026-09-30,21,IC52,0.6,0.63,6,1
    2026-09-30,21,IC52,1.2,0.62,1,0
    2026-10-01,6,S3,0.0,0.27,0,0
    2026-10-01,7,X7,0.9,0.71,3,0
    2026-10-01,9,IC52,0.0,0.60,2,0
    2026-10-01,10,IC52,4.0,0.56,0,0
    2026-10-01,14,IC52,2.3,0.28,6,0
    2026-10-01,14,IC52,0.0,0.56,0,0
    2026-10-01,19,S3,0.5,0.70,1,1
    2026-10-01,21,X7,0.0,0.69,0,0
    2026-10-01,23,IC52,4.2,0.72,0,0
    2026-10-02,19,IC52,0.0,0.63,1,0
    2026-10-02,19,R14,0.0,0.62,0,0
    2026-10-02,22,S3,4.6,0.47,1,0
    2026-10-03,9,S3,0.0,0.89,2,0
    2026-10-03,9,X7,0.0,0.82,0,0
    2026-10-03,10,IC52,0.0,0.26,2,0
    2026-10-03,11,S3,0.0,0.71,0,0
    2026-10-03,12,IC52,0.0,0.72,2,0
    2026-10-03,13,IC52,6.9,0.59,0,0
    2026-10-03,16,R14,0.0,0.44,0,0
    2026-10-03,17,IC52,1.9,0.63,15,1
    2026-10-03,18,R14,0.0,0.66,0,0
    2026-10-03,20,S3,0.0,0.41,0,0
    2026-10-03,21,X7,0.0,0.67,0,0
    2026-10-03,22,S3,2.3,0.36,2,0
    2026-10-04,6,R14,0.0,0.57,2,0
    2026-10-04,9,R14,2.9,0.98,1,1
    2026-10-04,15,IC52,0.0,0.45,8,0
    2026-10-04,16,IC52,0.0,0.47,0,0
    2026-10-04,21,S3,0.0,0.78,0,1
    2026-10-05,5,S3,0.0,0.73,0,0
    2026-10-05,17,S3,0.0,0.58,0,0
    2026-10-05,17,S3,0.0,0.72,0,0
    2026-10-05,18,X7,0.0,0.85,0,1
    2026-10-05,19,IC52,0.0,1.04,0,0
    2026-10-05,22,X7,0.0,0.71,0,0
    2026-10-05,22,X7,0.0,0.07,0,1
    2026-10-05,23,R14,0.0,0.57,4,0
    2026-10-06,9,X7,2.9,0.99,0,1
    2026-10-06,9,X7,0.0,0.95,0,1
    2026-10-06,10,S3,0.0,0.60,6,0
    2026-10-06,17,S3,0.0,1.15,0,1
    2026-10-07,6,R14,0.0,0.63,3,0
    2026-10-07,10,S3,0.0,0.65,7,1
    2026-10-07,11,S3,2.2,0.71,4,0
    2026-10-07,14,R14,5.4,0.51,0,0
    2026-10-07,15,R14,0.0,0.46,0,0
    2026-10-07,16,IC52,0.3,0.45,0,0
    2026-10-07,19,X7,0.0,0.90,0,0
    2026-10-07,20,R14,0.0,0.85,0,0
    2026-10-07,23,X7,0.0,0.95,2,0
    2026-10-08,6,IC52,7.8,0.69,2,1
    2026-10-08,8,IC52,0.0,0.94,0,1
    2026-10-08,10,IC52,3.2,0.62,0,1
    2026-10-08,11,IC52,0.0,0.59,0,0
    2026-10-08,15,R14,0.0,0.39,3,0
    2026-10-08,16,S3,0.0,0.29,20,0
    2026-10-08,18,R14,0.0,0.98,2,1
    2026-10-08,19,X7,0.0,0.63,0,0
    2026-10-09,7,R14,0.0,0.96,1,1
    2026-10-09,7,IC52,6.4,0.86,0,1
    2026-10-09,9,IC52,0.0,0.94,1,1
    2026-10-09,14,S3,0.0,0.73,6,0
    2026-10-09,16,S3,1.6,0.75,0,0
    2026-10-10,7,R14,0.0,0.84,0,0
    2026-10-10,7,IC52,0.0,0.76,0,1
    2026-10-10,8,X7,4.7,0.54,0,0
    2026-10-10,13,X7,0.0,0.07,0,0
    2026-10-10,16,IC52,0.0,0.39,0,0
    2026-10-10,18,S3,0.3,0.59,1,0
    2026-10-10,18,S3,2.2,0.52,0,0
    2026-10-10,20,R14,0.0,0.46,0,0
    2026-10-11,13,X7,3.0,0.64,0,0
    2026-10-11,14,IC52,0.3,0.35,0,0
    2026-10-11,19,S3,0.0,0.74,1,0
    2026-10-11,21,S3,0.5,0.59,0,0
    2026-10-12,10,S3,1.2,0.56,0,0
    2026-10-12,11,X7,0.6,0.77,0,0
    2026-10-12,14,R14,0.0,0.84,0,0
    2026-10-12,14,IC52,0.0,0.35,0,0
    2026-10-12,18,X7,0.0,0.73,0,0
    2026-10-12,20,IC52,0.0,0.48,0,1
    2026-10-13,5,S3,1.4,0.27,5,0
    2026-10-13,8,X7,0.0,1.10,0,0
    2026-10-13,12,X7,0.0,0.65,0,1
    2026-10-13,17,IC52,0.0,0.76,2,0
    2026-10-14,6,R14,1.0,0.38,2,1
    2026-10-14,8,R14,0.0,0.79,0,0
    2026-10-14,12,IC52,0.0,0.55,4,1
    2026-10-14,13,X7,0.0,0.35,5,0
    2026-10-14,14,R14,0.0,0.53,0,0
    2026-10-14,15,R14,0.0,0.80,1,1
    2026-10-14,19,R14,0.0,0.90,0,0
    2026-10-14,20,X7,0.0,0.69,0,1
    2026-10-14,23,X7,3.6,0.77,0,1
    2026-10-15,7,IC52,0.0,0.66,2,0
    2026-10-15,9,IC52,0.0,0.75,2,1
    2026-10-15,16,IC52,0.0,0.66,0,0
    2026-10-15,20,R14,0.0,0.71,0,0
    2026-10-15,21,S3,0.0,0.58,6,0
    2026-10-16,7,X7,0.0,0.64,0,0
    2026-10-16,7,S3,1.8,0.83,0,0
    2026-10-16,13,S3,0.0,0.26,0,0
    2026-10-16,14,X7,0.1,0.73,0,1
    2026-10-16,15,X7,0.0,0.79,1,1
    2026-10-16,15,R14,0.9,0.19,0,0
    2026-10-16,17,X7,0.8,1.06,0,1
    2026-10-16,20,S3,1.0,0.44,0,0
    2026-10-16,22,S3,0.0,0.65,0,0
    2026-10-17,5,X7,0.0,0.72,7,0
    2026-10-17,5,X7,1.2,0.69,1,0
    2026-10-17,11,X7,1.6,0.45,0,0
    2026-10-17,11,IC52,11.9,0.64,15,1
    2026-10-17,11,R14,0.5,0.50,10,1
    2026-10-17,16,S3,0.0,0.71,0,0
    2026-10-17,19,R14,0.0,0.81,0,1
    2026-10-17,21,R14,0.0,0.78,0,0
    2026-10-17,23,X7,0.0,0.51,1,0
    2026-10-17,23,X7,0.0,0.53,0,0
    2026-10-18,8,S3,0.0,1.08,0,1
    2026-10-18,9,X7,0.0,1.15,0,0
    2026-10-18,9,IC52,0.0,0.61,5,0
    2026-10-18,12,IC52,0.0,0.80,0,0
    2026-10-18,15,X7,0.0,0.72,0,0
    2026-10-18,16,X7,0.0,1.06,15,1
    2026-10-18,17,R14,0.0,0.61,2,0
    2026-10-18,18,X7,0.0,0.88,2,0
    2026-10-18,19,R14,0.0,0.63,8,0
    2026-10-18,21,R14,2.8,0.29,1,0
    2026-10-18,21,IC52,0.0,0.85,8,0
    2026-10-19,9,X7,0.0,0.58,10,0
    2026-10-19,10,X7,0.0,0.59,0,1
    2026-10-19,11,IC52,0.0,0.39,1,0
    2026-10-19,11,IC52,0.0,0.50,8,1
    2026-10-19,12,X7,0.0,0.46,0,0
    2026-10-19,15,R14,1.3,0.49,4,1
    2026-10-19,19,IC52,6.0,0.72,0,1
    2026-10-19,20,R14,0.0,0.75,1,0
    2026-10-20,12,S3,0.0,0.58,0,0
    2026-10-20,12,IC52,0.0,0.78,2,1
    2026-10-20,13,S3,0.0,0.44,1,0
    2026-10-20,18,S3,2.8,0.86,3,1
    2026-10-20,19,IC52,0.0,1.12,8,0
    2026-10-20,20,X7,0.0,0.71,0,0
    2026-10-20,21,X7,0.0,0.42,0,0
    2026-10-20,21,X7,0.6,0.59,10,0
    2026-10-20,21,S3,0.0,0.46,6,0
    2026-10-21,7,S3,0.0,0.78,0,1
    2026-10-21,10,S3,0.0,0.38,7,0
    2026-10-21,10,IC52,0.2,0.60,1,0
    2026-10-21,14,S3,2.2,0.48,16,0
    2026-10-21,15,S3,0.0,0.68,6,1
    2026-10-21,15,R14,0.0,0.57,0,1
    2026-10-21,18,IC52,2.3,0.84,0,0
    2026-10-21,20,X7,0.0,0.58,0,1
    2026-10-21,20,IC52,0.0,0.56,5,1
    2026-10-21,21,IC52,0.0,0.45,3,0
    2026-10-22,7,X7,0.0,0.44,3,0
    2026-10-22,14,IC52,0.3,0.50,0,1
    2026-10-22,14,R14,0.0,0.32,0,0
    2026-10-22,14,R14,0.0,0.50,2,0
    2026-10-22,15,R14,2.9,0.45,3,0
    2026-10-22,16,R14,2.5,0.79,4,0
    2026-10-22,19,R14,0.0,0.88,0,0
    2026-10-22,19,S3,0.0,0.73,2,0
    2026-10-22,20,IC52,0.0,0.52,1,0
    2026-10-22,21,IC52,0.0,0.76,0,0
    2026-10-23,6,R14,0.6,0.45,2,0
    2026-10-23,7,R14,0.0,0.99,0,1
    2026-10-23,12,R14,0.0,0.61,0,1
    2026-10-23,12,R14,0.0,0.41,0,1
    2026-10-23,15,S3,0.0,0.60,0,0
    2026-10-23,17,S3,5.3,0.75,0,1
    2026-10-23,19,R14,0.0,1.07,0,1
    2026-10-23,20,IC52,0.0,0.83,0,0
    2026-10-23,20,S3,0.0,0.27,0,0
    2026-10-23,22,IC52,0.0,0.44,5,0
    2026-10-24,5,X7,0.9,0.43,1,0
    2026-10-24,6,R14,0.7,0.69,0,1
    2026-10-24,8,S3,0.8,1.12,6,0
    2026-10-24,10,X7,2.0,0.35,1,1
    2026-10-24,11,R14,0.0,0.75,0,0
    2026-10-24,15,X7,0.9,0.69,0,0
    2026-10-24,15,IC52,1.4,0.63,2,0
    2026-10-24,21,R14,0.1,0.76,0,0
    2026-10-24,21,S3,0.0,1.00,0,1
    2026-10-24,22,IC52,1.2,0.48,0,0
    2026-10-25,11,R14,0.5,0.43,1,1
    2026-10-25,12,R14,0.5,0.68,26,1
    2026-10-25,14,X7,17.7,0.58,1,0
    2026-10-25,16,R14,0.0,0.55,0,0
    2026-10-25,21,IC52,0.0,0.69,4,0
    2026-10-25,22,IC52,0.0,0.39,0,0
    2026-10-25,23,S3,0.0,0.68,0,0
    2026-10-25,23,S3,4.9,0.66,0,0
    2026-10-26,16,R14,0.0,0.70,4,1
    2026-10-26,16,S3,0.0,0.89,0,0
    2026-10-26,16,X7,0.0,0.53,0,1
    2026-10-26,21,X7,0.0,0.46,0,0
    2026-10-27,7,R14,0.0,0.73,0,1
    2026-10-27,7,S3,0.0,0.75,0,0
    2026-10-27,9,S3,0.0,0.94,0,0
    2026-10-27,9,IC52,0.0,1.15,0,1
    2026-10-27,13,X7,0.8,0.87,0,0
    2026-10-27,14,X7,0.0,0.69,2,0
    2026-10-27,18,R14,0.0,0.59,0,0
    2026-10-27,20,R14,0.0,0.38,0,0
    2026-10-27,23,IC52,0.0,0.48,0,0
    2026-10-28,5,IC52,0.0,0.35,0,0
    2026-10-28,6,X7,0.0,0.71,0,0
    2026-10-28,7,R14,1.2,0.78,2,0
    2026-10-28,8,IC52,1.9,0.88,0,0
    2026-10-28,15,X7,0.0,0.30,4,1
    2026-10-28,16,R14,3.4,0.84,1,1
    2026-10-28,17,X7,0.9,1.14,1,0
    2026-10-28,18,IC52,0.0,1.06,8,1
    2026-10-28,21,IC52,1.8,0.68,0,0
    2026-10-28,23,S3,0.0,0.38,8,0
    2026-10-29,9,IC52,0.0,1.09,8,0
    2026-10-29,12,X7,0.0,0.50,1,1
    2026-10-29,17,S3,0.0,0.76,1,0
    2026-10-29,20,X7,7.0,0.46,2,0
    2026-10-29,20,IC52,0.0,0.66,0,1
    2026-10-29,22,IC52,0.0,0.34,0,0
    2026-10-29,22,X7,0.0,0.59,0,1
    2026-10-29,23,S3,1.2,0.56,6,0
    2026-10-30,5,R14,0.0,0.66,2,0
    2026-10-30,6,R14,0.0,0.63,0,0
    2026-10-30,9,S3,3.4,0.62,0,0
    2026-10-30,11,X7,0.0,0.43,12,1
    2026-10-30,15,IC52,0.0,0.81,0,1
    2026-10-30,15,X7,0.0,0.54,0,0
    2026-10-30,15,X7,0.0,0.49,2,0
    2026-10-30,17,R14,0.0,0.84,0,0
    2026-10-30,22,X7,0.8,0.55,3,0
    2026-10-30,23,S3,0.0,0.39,3,1
    2026-10-31,8,X7,0.0,0.67,2,0
    2026-10-31,9,IC52,2.9,0.94,3,1
    2026-10-31,12,S3,0.0,0.75,7,0
    2026-10-31,15,IC52,2.5,0.80,0,0
    2026-10-31,17,X7,0.0,0.80,0,1
    2026-10-31,19,S3,2.0,1.05,0,1
    2026-10-31,20,S3,1.4,0.59,2,0
    2026-10-31,22,IC52,0.0,0.26,3,0
    2026-11-01,5,X7,1.7,0.35,5,1
    2026-11-01,6,IC52,0.0,0.62,0,0
    2026-11-01,11,IC52,0.0,0.72,0,0
    2026-11-01,16,S3,0.0,0.66,3,0
    2026-11-01,19,S3,2.1,0.66,8,0
    2026-11-02,11,X7,0.0,0.47,0,0
    2026-11-02,12,IC52,0.0,0.50,2,0
    2026-11-02,14,X7,0.0,0.45,0,1
    2026-11-02,15,R14,4.1,0.92,0,0
    2026-11-02,18,X7,0.0,0.66,1,1
    2026-11-02,21,S3,0.0,0.63,0,0
    2026-11-02,22,R14,0.0,0.81,0,1
    2026-11-03,5,X7,1.8,0.38,0,0
    2026-11-03,6,S3,0.0,0.27,0,0
    2026-11-03,8,IC52,0.0,0.93,0,0
    2026-11-03,10,S3,1.2,0.65,0,0
    2026-11-03,11,R14,0.1,0.50,0,0
    2026-11-03,16,R14,0.0,0.69,0,0
    2026-11-03,17,S3,0.0,0.82,4,1
    2026-11-03,23,S3,0.0,0.39,0,0
    2026-11-04,7,S3,0.0,1.12,1,0
    2026-11-04,12,X7,4.4,0.45,1,0
    2026-11-04,12,S3,0.0,0.39,0,0
    2026-11-04,12,IC52,2.5,0.54,0,0
    2026-11-04,13,X7,0.0,0.34,0,0
    2026-11-04,14,IC52,0.0,0.77,0,0
    2026-11-04,15,R14,0.0,0.44,2,0
    2026-11-04,15,X7,0.0,0.71,2,0
    2026-11-04,18,IC52,0.0,0.62,0,0
    2026-11-05,5,IC52,0.0,0.68,0,0
    2026-11-05,5,X7,2.4,0.43,5,1
    2026-11-05,7,X7,1.1,0.87,20,1
    2026-11-05,7,R14,0.4,1.01,1,0
    2026-11-05,8,R14,0.0,0.87,3,1
    2026-11-05,11,R14,0.0,0.51,0,0
    2026-11-05,13,S3,0.0,0.52,0,0
    2026-11-05,13,X7,0.0,0.62,0,0
    2026-11-05,13,IC52,0.0,0.38,0,0
    2026-11-05,17,X7,6.7,0.67,0,1
    2026-11-05,17,X7,0.0,0.91,0,0
    2026-11-05,21,IC52,0.0,0.56,11,1
    2026-11-05,21,R14,0.0,0.59,0,0
    2026-11-06,8,S3,2.5,0.72,9,1
    2026-11-06,8,IC52,3.9,0.90,0,1
    2026-11-06,10,X7,0.0,0.62,3,1
    2026-11-06,15,X7,0.0,0.32,4,0
    2026-11-06,19,IC52,0.0,0.50,0,0
    2026-11-06,21,S3,0.0,0.53,1,0
    2026-11-06,22,X7,2.2,0.54,0,1
    2026-11-06,22,IC52,0.0,0.28,7,0
    2026-11-07,6,X7,0.0,0.62,22,0
    2026-11-07,8,R14,0.0,1.13,0,0
    2026-11-07,12,R14,0.0,0.83,0,0
    2026-11-07,12,R14,3.8,0.57,1,0
    2026-11-07,12,R14,0.0,0.70,5,0
    2026-11-07,13,IC52,1.1,0.85,4,1
    2026-11-07,14,S3,0.0,0.72,13,1
    2026-11-07,14,S3,0.0,0.48,0,0
    2026-11-07,20,S3,1.7,0.36,0,0
    2026-11-08,5,S3,0.0,0.53,0,0
    2026-11-08,5,X7,0.0,0.47,8,0
    2026-11-08,8,X7,0.0,1.17,1,0
    2026-11-08,10,S3,4.3,0.79,0,0
    2026-11-08,10,R14,0.5,0.25,0,0
    2026-11-08,10,R14,0.5,0.74,0,0
    2026-11-08,11,IC52,0.0,0.79,0,0
    2026-11-08,14,IC52,0.0,0.72,0,0
    2026-11-08,14,IC52,0.0,0.58,1,0
    2026-11-08,14,IC52,0.0,0.62,0,0
    2026-11-08,16,IC52,0.0,0.65,5,0
    2026-11-08,17,X7,1.2,1.01,1,0
    2026-11-08,20,R14,0.0,0.38,0,0
    2026-11-09,5,IC52,0.0,0.41,3,1
    2026-11-09,6,S3,0.0,0.68,22,1
    2026-11-09,7,S3,0.0,1.04,0,0
    2026-11-09,7,X7,1.1,0.80,0,1
    2026-11-09,9,R14,0.0,0.70,5,1
    2026-11-09,12,R14,0.0,0.67,0,0
    2026-11-09,12,IC52,0.0,0.71,0,0
    2026-11-09,14,S3,1.4,0.63,2,0
    2026-11-09,14,R14,0.0,0.85,3,0
    2026-11-09,23,S3,0.0,0.77,0,0
    2026-11-10,7,S3,0.0,0.72,2,1
    2026-11-10,7,X7,7.6,0.82,2,1
    2026-11-10,9,R14,0.0,0.78,0,0
    2026-11-10,12,IC52,0.0,0.28,0,0
    2026-11-10,13,IC52,0.0,0.75,3,1
    2026-11-10,13,IC52,0.2,0.92,0,0
    2026-11-10,16,S3,1.3,0.44,1,0
    2026-11-10,17,R14,1.1,0.77,0,0
    2026-11-10,18,R14,0.0,0.91,6,0
    2026-11-10,21,R14,1.6,0.55,3,0
    2026-11-10,23,R14,0.8,0.28,0,0
    2026-11-10,23,S3,0.0,0.76,4,0
    2026-11-11,5,R14,0.6,0.45,0,0
    2026-11-11,6,R14,0.2,0.44,5,0
    2026-11-11,9,X7,0.0,0.88,0,0
    2026-11-11,10,X7,0.0,0.28,1,0
    2026-11-11,13,IC52,0.0,0.26,2,0
    2026-11-11,15,X7,3.8,0.31,10,1
    2026-11-11,17,S3,0.0,1.05,0,1
    2026-11-11,18,X7,0.0,0.65,3,0
    2026-11-11,18,R14,0.0,0.92,3,0
    2026-11-11,18,R14,0.0,0.77,0,0
    2026-11-11,18,R14,0.0,0.85,0,0
    2026-11-11,19,X7,1.8,0.90,0,1
    2026-11-11,19,IC52,0.0,0.61,0,0
    2026-11-11,19,IC52,0.0,0.51,3,0
    2026-11-11,21,S3,1.1,0.76,10,0
    2026-11-11,22,R14,2.1,0.63,3,0
    2026-11-11,23,R14,0.0,0.66,9,0
    2026-11-12,9,S3,0.8,0.79,1,0
    2026-11-12,10,X7,0.0,0.49,0,0
    2026-11-12,10,R14,0.0,0.47,0,0
    2026-11-12,11,S3,4.1,0.50,1,0
    2026-11-12,18,S3,2.8,0.96,0,0
    2026-11-12,19,X7,0.0,0.73,0,0
    2026-11-12,20,IC52,0.0,0.69,1,0
    2026-11-13,5,R14,0.7,0.42,1,0
    2026-11-13,5,X7,1.9,0.52,4,1
    2026-11-13,8,X7,0.0,0.78,3,0
    2026-11-13,16,S3,0.0,0.31,10,0
    2026-11-13,17,R14,0.0,0.68,0,0
    2026-11-13,19,IC52,0.0,0.96,3,1
    2026-11-13,20,X7,0.0,0.54,16,1
    2026-11-13,20,S3,5.4,0.74,1,1
    2026-11-13,21,X7,0.5,0.83,1,1
    2026-11-14,7,S3,0.0,0.77,0,0
    2026-11-14,9,S3,0.0,1.16,0,0
    2026-11-14,9,R14,0.0,0.82,3,0
    2026-11-14,13,X7,0.0,0.58,12,1
    2026-11-14,14,X7,0.0,0.48,2,0
    2026-11-14,14,IC52,0.0,0.41,3,1
    2026-11-14,17,S3,0.0,1.09,4,1
    2026-11-15,5,X7,0.0,0.44,0,0
    2026-11-15,8,X7,0.0,1.36,0,0
    2026-11-15,8,S3,0.0,0.83,0,0
    2026-11-15,9,IC52,0.0,0.62,1,0
    2026-11-15,10,S3,1.1,0.59,2,0
    2026-11-15,12,S3,0.0,0.57,0,0
    2026-11-15,13,IC52,0.0,0.46,1,0
    2026-11-15,15,R14,0.0,0.43,0,0
    2026-11-15,17,R14,0.0,0.72,1,0
    2026-11-16,5,X7,0.0,0.74,1,0
    2026-11-16,6,R14,0.0,0.73,0,1
    2026-11-16,7,X7,9.3,1.24,0,1
    2026-11-16,12,X7,0.0,0.68,0,1
    2026-11-16,12,IC52,0.0,0.60,0,0
    2026-11-16,14,S3,0.0,0.82,13,1
    2026-11-16,15,S3,0.0,0.55,0,0
    2026-11-16,22,S3,0.7,0.49,1,0
    2026-11-17,5,IC52,0.0,0.78,0,1
    2026-11-17,6,S3,0.6,0.59,2,0
    2026-11-17,8,IC52,0.0,1.14,0,0
    2026-11-17,11,R14,0.0,0.56,0,1
    2026-11-17,15,IC52,2.6,0.51,0,0
    2026-11-17,17,S3,0.0,0.77,0,0
    2026-11-17,23,R14,0.0,0.55,0,0
    2026-11-18,9,S3,0.4,1.20,0,1
    2026-11-18,16,IC52,0.0,0.71,0,1
    2026-11-18,17,IC52,0.0,0.96,0,0
    2026-11-18,17,R14,0.0,0.81,8,0
    2026-11-18,20,IC52,0.0,0.33,0,0
    2026-11-18,20,X7,0.2,0.42,3,1
    2026-11-19,5,R14,0.1,0.55,0,0
    2026-11-19,8,IC52,0.0,0.83,0,0
    2026-11-19,8,X7,0.0,0.88,0,1
    2026-11-19,9,IC52,0.0,1.13,0,0
    2026-11-19,10,R14,4.4,0.49,0,0
    2026-11-19,10,X7,0.0,0.55,0,0
    2026-11-19,12,S3,0.0,0.74,0,0
    2026-11-19,15,IC52,0.0,0.40,0,0
    2026-11-19,16,X7,0.0,0.57,6,1
    2026-11-19,17,R14,0.0,0.76,0,0
    2026-11-19,18,IC52,0.0,0.70,0,0
    2026-11-19,18,IC52,4.2,1.18,1,1
    2026-11-19,20,IC52,0.0,0.49,0,1
    2026-11-19,22,IC52,2.3,0.73,0,0
    2026-11-19,22,R14,0.0,0.65,2,1
    2026-11-19,22,R14,0.4,0.69,3,1
    2026-11-20,8,S3,0.0,1.18,20,1
    2026-11-20,10,R14,0.0,0.50,0,1
    2026-11-20,12,R14,0.0,0.56,3,0
    2026-11-20,18,R14,0.0,0.97,24,1
    2026-11-20,20,IC52,0.0,0.17,0,0
    2026-11-20,21,S3,0.0,0.54,0,0
    2026-11-20,21,X7,0.0,0.63,0,0
    2026-11-20,23,IC52,0.0,0.60,12,1
    2026-11-20,23,R14,0.0,0.36,2,0
    2026-11-21,6,IC52,0.3,0.85,0,1
    2026-11-21,6,R14,2.7,0.54,8,0
    2026-11-21,8,S3,1.7,1.04,0,0
    2026-11-21,12,X7,3.7,0.60,1,0
    2026-11-21,13,IC52,2.9,0.64,3,0
    2026-11-21,14,S3,0.0,0.67,0,0
    2026-11-21,17,R14,0.0,0.87,0,0
    2026-11-22,5,S3,0.0,0.49,1,0
    2026-11-22,8,S3,0.0,0.72,0,0
    2026-11-22,9,S3,2.5,0.91,0,0
    2026-11-22,10,X7,7.4,0.56,0,0
    2026-11-22,13,S3,0.0,0.66,2,0
    2026-11-22,13,X7,0.0,0.74,9,0
    2026-11-22,15,IC52,0.0,0.68,4,0
    2026-11-22,19,X7,1.4,0.59,9,1
    2026-11-22,20,R14,0.0,0.45,0,0
    2026-11-23,6,R14,0.0,0.57,3,0
    2026-11-23,7,R14,0.0,0.88,3,0
    2026-11-23,8,X7,0.0,0.90,0,1
    2026-11-23,9,X7,0.0,0.89,0,1
    2026-11-23,11,IC52,0.0,0.38,0,0
    2026-11-23,12,X7,0.6,0.62,0,0
    2026-11-23,15,X7,0.0,0.52,10,1
    2026-11-23,16,X7,0.0,0.27,1,0
    2026-11-23,16,X7,0.0,0.43,2,0
    2026-11-23,17,R14,0.0,0.67,0,0
    2026-11-23,20,X7,1.8,0.39,0,0
    2026-11-23,22,S3,0.0,0.66,0,0
    2026-11-23,22,X7,0.0,0.21,0,0
  features.py: |
    """Step 1 of the capstone: load the departures, build features and split the data."""
    import csv
    import datetime

    import numpy as np

    LINES = ["IC52", "R14", "S3", "X7"]
    PEAK_HOURS = (7, 8, 9, 17, 18, 19)
    FEATURE_NAMES = ["rain_mm", "load", "prev_delay_min", "peak", "rain_at_peak", "friday", "weekend",
                     "line_IC52", "line_R14", "line_S3", "line_X7"]


    def load(path="departures.csv"):
        """Read the CSV into a list of dictionaries (all values are strings)."""
        with open(path, encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))


    def labels(rows):
        """The label column as an array of 0 and 1."""
        return np.array([int(r["late"]) for r in rows])


    def make_features(rows):
        """One row of 11 numbers per departure, in the order of FEATURE_NAMES."""
        X = []
        for r in rows:
            rain = float(r["rain_mm"])
            peak = 1.0 if int(r["hour"]) in PEAK_HOURS else 0.0
            weekday = datetime.date.fromisoformat(r["date"]).weekday()
            X.append([rain, float(r["load"]), float(r["prev_delay_min"]), peak, rain * peak,
                      1.0 if weekday == 4 else 0.0, 1.0 if weekday >= 5 else 0.0]
                     + [1.0 if r["line"] == line else 0.0 for line in LINES])
        return np.array(X, dtype=float).reshape(len(rows), len(FEATURE_NAMES))


    def split(n, seed=7):
        """Shuffle the indices 0..n-1 and cut them into 60% training, 20% validation, 20% test."""
        order = np.random.default_rng(seed).permutation(n)
        size = n // 5
        return order[2 * size:], order[size:2 * size], order[:size]
starter: |
  import numpy as np
  from features import FEATURE_NAMES, load, labels, make_features, split

  rows = load()
  y = labels(rows)
  X = make_features(rows)
  train, val, test = split(len(rows))
solution: |
  import numpy as np
  from features import FEATURE_NAMES, load, labels, make_features, split

  rows = load()
  y = labels(rows)
  X = make_features(rows)
  train, val, test = split(len(rows))

  def fit_scaler(X):
      mean = X.mean(axis=0)
      std = X.std(axis=0)
      std[std == 0] = 1.0
      return mean, std

  def scale(X, mean, std):
      return (X - mean) / std

  def predict_proba(X, w, b):
      return 1 / (1 + np.exp(-(X @ w + b)))

  def train_logistic(X, y, lr=0.5, epochs=2000):
      w = np.zeros(X.shape[1])
      b = 0.0
      for _ in range(epochs):
          error = predict_proba(X, w, b) - y
          w -= lr * X.T @ error / len(y)
          b -= lr * error.mean()
      return w, b

  def log_loss(p, y):
      p = np.clip(p, 1e-9, 1 - 1e-9)
      return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

  mean, std = fit_scaler(X[train])
  w, b = train_logistic(scale(X[train], mean, std), y[train])
  model_loss = log_loss(predict_proba(scale(X[val], mean, std), w, b), y[val])
  baseline_loss = log_loss(np.full(len(val), y[train].mean()), y[val])

  print(f"Constant baseline: validation log loss {baseline_loss:.3f}")
  print(f"Logistic regression: validation log loss {model_loss:.3f}")
  top = np.argsort(-np.abs(w))[:3]
  print("Largest weights: " + ", ".join(f"{FEATURE_NAMES[i]} {w[i]:+.2f}" for i in top))
tests: |
  import numpy as _np
  from features import load as _load, labels as _labels, make_features as _mf, split as _split
  check(defined("fit_scaler") and defined("scale") and defined("train_logistic") and defined("predict_proba") and defined("log_loss"), "Define fit_scaler, scale, train_logistic, predict_proba and log_loss.")
  _m, _s = fit_scaler(_np.array([[1.0, 5.0], [3.0, 5.0]]))
  check(_np.allclose(_m, [2.0, 5.0]) and _np.allclose(_s, [1.0, 1.0]), "fit_scaler([[1, 5], [3, 5]]) should give mean [2, 5] and std [1, 1]: the constant column's std of 0 becomes 1.")
  check(abs(log_loss(_np.array([0.5]), _np.array([1])) - _np.log(2)) < 1e-9, "log_loss([0.5], [1]) should be log(2), about 0.693.")
  _edge = log_loss(_np.array([0.0, 1.0]), _np.array([1, 0]))
  check(_np.isfinite(_edge), "log_loss should clip probabilities, so a probability of exactly 0 or 1 gives a large but finite loss.")
  _R = _load(); _y = _labels(_R); _X = _mf(_R); _tr, _va, _te = _split(len(_R))
  _m, _s = fit_scaler(_X[_tr])
  check(_np.allclose(scale(_X[_va], _m, _s), (_X[_va] - _m) / _s), "scale should subtract the mean and divide by the std.")
  _w, _b = train_logistic(scale(_X[_tr], _m, _s), _y[_tr])
  _p = _np.asarray(predict_proba(scale(_X[_va], _m, _s), _w, _b))
  check(_np.shape(_w) == (11,) and _p.shape == (144,) and ((_p > 0) & (_p < 1)).all(), "train_logistic should return 11 weights and a bias; predict_proba one probability per row.")
  _loss = log_loss(_p, _y[_va])
  check(_loss < 0.47, "Your trained model has validation log loss {:.3f}; it should be about 0.45. Check the gradient: X.T @ (p - y) / n.".format(_loss))
  check(defined("model_loss") and defined("baseline_loss") and abs(model_loss - _loss) < 1e-3, "Store the model's validation log loss in model_loss.")
  check(abs(baseline_loss - log_loss(_np.full(144, _y[_tr].mean()), _y[_va])) < 1e-3, "baseline_loss uses the training late rate as the prediction for every validation departure.")
  check(len(output_lines) == 3 and output_lines[2].startswith("Largest weights: load +0.59"), "Print the two losses and the three largest weights, as in the example.")
hints:
  - "std[std == 0] = 1.0 replaces the zeros in an array."
  - "The gradient for the weights is X.T @ (p - y) / len(y), and for the bias (p - y).mean()."
  - "np.argsort(-np.abs(w))[:3] gives the positions of the three largest weights by size."
  - "np.full(len(val), y[train].mean()) makes the baseline's forecast for every validation departure."
````

The model's log loss (0.449) is clearly lower than the baseline's (0.570): it really has learned something. And the weights tell a sensible story:

| Feature | Weight | What it says |
|---|---|---|
| `load` | +0.59 | fuller trains are more often late |
| `prev_delay_min` | +0.53 | a late train before means trouble now |
| `rain_at_peak` | +0.47 | rain at busy hours is bad, just as the exploration showed |
| `line_S3` | −0.36 | the S3 line is usually punctual |
| `friday` and `weekend` | +0.24 and −0.25 | busy Fridays, quiet weekends |

One weight may surprise you: `peak` on its own is slightly negative (−0.27). That does not mean peak hours are good. Peak trains are also the crowded ones, so `load` and `rain_at_peak` already take most of the credit, and `peak` is left to make a small correction. Weights share the credit between features that go together, so read them as a team, not one by one.

A model whose weights contradict everything you know about the problem deserves suspicion, even when its numbers look good.

## Step 2: the decision

### The threshold dial

The model gives every departure a probability. To send a warning, you need a yes or no. The rule is a **threshold**:

```text
send a warning if the probability ≥ threshold
```

Picture the threshold as a dial on the warning system.

- Turn it **down** (say 0.10): almost every train gets a warning. You catch nearly every late train (high recall), but most warnings are false alarms (low precision). That is close to "always warn".
- Turn it **up** (say 0.50): only the most certain cases get a warning. Most warnings are right (high precision), but you miss many late trains (low recall). That is close to "never warn".

Here is what the dial does on the validation set, which has 144 departures, 37 of them late:

| Threshold | Warnings sent | Late trains caught | Recall | Precision |
|---|---|---|---|---|
| 0.10 | 125 | 37 | 1.00 | 0.30 |
| 0.20 | 90 | 34 | 0.92 | 0.38 |
| 0.23 | 73 | 30 | 0.81 | 0.41 |
| **0.24** | **68** | **30** | **0.81** | **0.44** |
| 0.25 | 63 | 27 | 0.73 | 0.43 |
| 0.30 | 52 | 24 | 0.65 | 0.46 |
| 0.40 | 37 | 19 | 0.51 | 0.51 |
| 0.50 | 20 | 14 | 0.38 | 0.70 |

The goal says: recall at least 0.8, then as few false warnings as possible. As the dial goes up, false warnings go down, so you want the **highest** threshold that still reaches recall 0.8. Here that is **0.24**: it catches 30 of the 37 late trains (0.81) with 68 warnings. At 0.25, recall drops to 0.73, below the goal.

Notice that this choice was made on the **validation** set. The test set has not been touched yet.

### Test once, and report what you get

Now, and only now, you run the model on the test set, with the threshold fixed at 0.24. You do this **once**. Whatever the result is, it is the result. If you did not like it and went back to change the threshold until the test looked good, the test would have become just another practice test, and you would have no honest measurement left.

### Check every line

An average can hide a group the model serves badly. A class average of 80% can hide one pupil who scored 20%. So after the overall result, you look at the recall of each line separately.

````exercise
title: Pick the threshold
prompt: |
  Write `recall(pred, truth)` (the share of real 1s that got a 1) and `pick_threshold(probs, truth, goal)`, which tries the thresholds 0.1, 0.2, … 0.9 (use `t / 10` for `t` from 1 to 9) and returns the **highest** one whose recall is at least `goal`. If none reaches the goal, return `None`.

  For the ten departures in the starter, print the chosen threshold, and the recall at that threshold and at the next one up:

  ```text
  threshold 0.4: recall 0.8
  at 0.5: recall 0.6
  ```
starter: |
  import numpy as np

  probs = np.array([0.9, 0.8, 0.65, 0.6, 0.45, 0.4, 0.3, 0.25, 0.2, 0.1])
  truth = np.array([1, 1, 0, 1, 1, 0, 0, 1, 0, 0])

  def recall(pred, truth):
      return 0.0

  def pick_threshold(probs, truth, goal):
      return None
solution: |
  import numpy as np

  probs = np.array([0.9, 0.8, 0.65, 0.6, 0.45, 0.4, 0.3, 0.25, 0.2, 0.1])
  truth = np.array([1, 1, 0, 1, 1, 0, 0, 1, 0, 0])

  def recall(pred, truth):
      caught = ((pred == 1) & (truth == 1)).sum()
      return float(caught / (truth == 1).sum())

  def pick_threshold(probs, truth, goal):
      best = None
      for t in range(1, 10):
          threshold = t / 10
          if recall((probs >= threshold).astype(int), truth) >= goal:
              best = threshold
      return best

  t = pick_threshold(probs, truth, 0.8)
  print(f"threshold {t}: recall {recall((probs >= t).astype(int), truth)}")
  print(f"at {t + 0.1:.1f}: recall {recall((probs >= t + 0.1).astype(int), truth)}")
tests: |
  import numpy as _np
  check(recall(_np.array([1, 0, 1, 0]), _np.array([1, 1, 1, 0])) == 2 / 3, "recall([1, 0, 1, 0], [1, 1, 1, 0]) should be 2/3: two of the three real 1s were caught.")
  check(pick_threshold(probs, truth, 0.8) == 0.4, "For the starter's data, the highest threshold with recall at least 0.8 is 0.4.")
  check(pick_threshold(probs, truth, 1.0) == 0.2, "For a goal of 1.0 the highest threshold that catches all five is 0.2.")
  check(pick_threshold(probs, truth, 0.4) == 0.8, "For a goal of 0.4 the highest threshold is 0.8.")
  check(pick_threshold(_np.array([0.05, 0.05]), _np.array([1, 0]), 0.8) is None, "If no threshold reaches the goal, return None.")
  check(output_lines == ["threshold 0.4: recall 0.8", "at 0.5: recall 0.6"], "Print the two lines exactly as in the example.")
hints:
  - "(probs >= threshold).astype(int) turns the probabilities into warnings, 1 or 0."
  - "Go through the thresholds from low to high and remember the last one that reaches the goal: it is the highest."
````

Now the real thing. This is the checkpoint of the whole course: it uses features, a split, scaling, logistic regression, a threshold, metrics and a per-group check.

````exercise
title: "Checkpoint: the warning model"
checkpoint: true
xp: 100
prompt: |
  `pipeline.py` contains the code of the earlier steps. Using it (or your own versions):

  1. Fit the scaler on the training rows and train the logistic regression.
  2. Write `late_probability(rows)`: it takes rows as `load()` returns them and returns the probability of a late departure for each, scaled with the **training** mean and standard deviation.
  3. Choose `threshold`: try 0.05, 0.06, … up to 0.95, and keep the highest for which the validation recall is at least 0.8.
  4. Write `predict_late(rows)`: 1 where the probability is at least `threshold`, 0 elsewhere.
  5. Evaluate once on the test set: `test_metrics` is a dictionary with `precision`, `recall` and `accuracy`, rounded to 3 decimals.
  6. `per_line_recall`: the test recall of each line, rounded to 3 decimals, with the lines in alphabetical order.

  Print a short report:

  ```text
  Threshold 0.24: validation recall 0.811, precision 0.441
  Test: precision 0.443, recall 0.628, accuracy 0.653
  Test base rate: 0.299
    IC52: recall 0.714 (14 late departures)
    R14: recall 0.600 (5 late departures)
    S3: recall 0.167 (6 late departures)
    X7: recall 0.722 (18 late departures)
  ```

  The checks also make 3,000 **new** departures with the same hidden rule (the data is synthetic, so more can be made) and run your `predict_late` on them. It must find at least 60% of the late departures with a precision of at least 0.33. For comparison, warning about every departure gives a precision of about 0.27.
files:
  departures.csv: |
    date,hour,line,rain_mm,load,prev_delay_min,late
    2026-09-01,5,X7,0.5,0.26,0,0
    2026-09-01,8,X7,0.0,0.69,0,0
    2026-09-01,15,IC52,0.0,0.29,0,0
    2026-09-01,16,IC52,0.0,0.50,1,0
    2026-09-01,17,IC52,0.0,0.71,1,0
    2026-09-01,17,S3,0.0,1.09,0,0
    2026-09-01,18,X7,0.0,1.14,0,1
    2026-09-01,19,IC52,0.0,0.65,0,0
    2026-09-01,21,IC52,0.0,0.68,8,0
    2026-09-02,9,R14,0.0,0.99,0,0
    2026-09-02,10,X7,0.0,0.67,3,0
    2026-09-02,17,X7,3.3,0.69,0,0
    2026-09-02,20,R14,0.0,0.65,0,0
    2026-09-02,20,X7,0.0,0.62,0,0
    2026-09-02,22,IC52,0.0,0.48,0,0
    2026-09-02,22,S3,3.2,0.65,0,0
    2026-09-02,23,X7,0.0,0.61,8,0
    2026-09-03,13,R14,0.6,0.53,0,1
    2026-09-03,19,R14,0.0,0.89,0,1
    2026-09-03,21,IC52,1.1,0.59,0,0
    2026-09-03,22,IC52,0.0,0.62,0,0
    2026-09-04,7,X7,0.0,1.33,0,0
    2026-09-04,8,X7,0.0,1.19,0,0
    2026-09-04,9,X7,4.4,1.15,0,1
    2026-09-04,12,IC52,0.0,1.02,0,0
    2026-09-04,13,IC52,0.0,0.37,0,1
    2026-09-04,14,IC52,3.1,0.61,1,1
    2026-09-04,17,X7,0.0,0.94,0,0
    2026-09-04,22,IC52,0.0,0.44,2,0
    2026-09-04,22,S3,0.0,0.44,0,0
    2026-09-04,23,IC52,0.0,0.56,0,1
    2026-09-04,23,IC52,0.0,0.49,2,0
    2026-09-04,23,IC52,0.0,0.36,0,1
    2026-09-05,6,X7,0.0,0.14,0,0
    2026-09-05,6,X7,0.0,0.66,4,0
    2026-09-05,9,X7,0.0,1.05,4,1
    2026-09-05,10,X7,0.0,0.53,10,0
    2026-09-05,14,X7,0.0,0.67,1,0
    2026-09-05,16,X7,0.0,0.77,5,0
    2026-09-05,17,X7,0.0,0.90,0,1
    2026-09-05,17,R14,1.6,0.95,0,1
    2026-09-05,17,R14,1.0,0.94,0,0
    2026-09-05,21,IC52,0.0,0.91,2,0
    2026-09-06,7,S3,0.0,1.13,3,0
    2026-09-06,7,X7,0.0,0.82,0,0
    2026-09-06,8,R14,0.0,0.89,0,1
    2026-09-06,9,S3,0.0,1.18,0,0
    2026-09-06,11,IC52,0.0,0.51,0,0
    2026-09-06,13,R14,0.0,0.39,0,0
    2026-09-06,15,S3,0.0,0.49,0,0
    2026-09-06,17,S3,0.0,0.75,0,0
    2026-09-06,20,S3,0.0,0.61,0,0
    2026-09-06,22,IC52,0.0,0.37,0,0
    2026-09-06,23,X7,0.0,0.70,1,0
    2026-09-07,5,X7,0.0,0.78,1,0
    2026-09-07,6,IC52,0.0,0.38,0,0
    2026-09-07,10,S3,4.8,0.38,0,0
    2026-09-07,11,S3,0.0,0.51,0,0
    2026-09-07,12,S3,0.0,0.37,0,0
    2026-09-07,17,R14,0.0,1.14,0,0
    2026-09-07,19,IC52,0.0,0.53,1,0
    2026-09-08,5,R14,0.6,0.51,0,0
    2026-09-08,8,S3,1.2,1.07,0,1
    2026-09-08,9,X7,0.0,0.89,0,0
    2026-09-08,10,IC52,0.0,0.68,0,1
    2026-09-08,19,R14,0.0,0.77,0,0
    2026-09-08,21,R14,0.0,0.27,7,1
    2026-09-08,22,X7,0.0,0.34,3,0
    2026-09-08,22,IC52,0.6,0.40,7,0
    2026-09-09,9,X7,0.0,0.69,0,0
    2026-09-09,11,S3,0.0,0.62,0,0
    2026-09-09,14,S3,1.7,0.39,0,0
    2026-09-09,16,S3,0.0,0.72,4,0
    2026-09-09,17,IC52,2.7,0.84,0,1
    2026-09-09,17,X7,0.0,0.63,2,0
    2026-09-09,23,S3,0.0,0.48,5,0
    2026-09-10,5,R14,0.0,0.42,16,0
    2026-09-10,5,R14,0.0,0.45,4,1
    2026-09-10,5,X7,0.0,0.51,3,0
    2026-09-10,8,X7,0.0,0.92,1,0
    2026-09-10,11,X7,0.0,0.67,5,0
    2026-09-10,14,IC52,0.0,0.59,0,1
    2026-09-10,16,IC52,0.0,0.34,9,0
    2026-09-10,17,S3,0.0,0.93,0,1
    2026-09-10,18,X7,0.0,0.83,0,1
    2026-09-10,19,IC52,3.8,0.88,0,0
    2026-09-10,20,S3,0.0,0.52,4,0
    2026-09-10,21,R14,0.0,0.40,11,0
    2026-09-10,22,IC52,0.0,0.61,2,0
    2026-09-11,9,R14,1.3,0.87,0,1
    2026-09-11,9,R14,0.0,0.80,5,0
    2026-09-11,11,R14,0.0,0.86,0,0
    2026-09-11,11,S3,1.2,0.53,4,0
    2026-09-11,12,IC52,0.0,0.60,2,1
    2026-09-11,16,IC52,0.0,0.68,0,1
    2026-09-11,17,X7,0.3,0.64,1,1
    2026-09-11,18,S3,2.0,0.98,0,1
    2026-09-11,18,IC52,0.0,1.11,0,0
    2026-09-12,5,X7,0.0,0.76,1,1
    2026-09-12,9,IC52,0.0,0.95,0,0
    2026-09-12,10,X7,0.0,0.52,10,0
    2026-09-12,11,IC52,0.0,0.40,0,0
    2026-09-12,23,S3,1.6,0.51,12,0
    2026-09-12,23,S3,0.0,0.32,8,0
    2026-09-13,5,IC52,0.0,0.28,9,0
    2026-09-13,6,IC52,0.0,0.49,7,0
    2026-09-13,8,IC52,0.7,0.93,0,1
    2026-09-13,13,R14,0.0,0.39,1,0
    2026-09-13,13,X7,0.2,0.53,11,0
    2026-09-13,17,X7,1.4,0.86,1,1
    2026-09-13,17,X7,0.5,0.93,4,1
    2026-09-13,19,X7,0.0,1.05,2,1
    2026-09-13,20,R14,4.5,0.42,0,0
    2026-09-14,6,R14,0.0,0.56,0,0
    2026-09-14,6,IC52,0.0,0.66,2,1
    2026-09-14,14,R14,3.5,0.48,0,1
    2026-09-14,14,S3,1.4,0.77,0,0
    2026-09-14,16,R14,0.8,0.66,0,0
    2026-09-14,17,IC52,0.0,0.48,1,0
    2026-09-14,18,X7,0.0,0.94,0,0
    2026-09-14,19,R14,0.0,0.94,0,0
    2026-09-14,20,IC52,0.0,0.55,0,0
    2026-09-14,20,R14,0.0,0.62,6,1
    2026-09-14,22,IC52,5.1,0.68,0,0
    2026-09-15,5,R14,0.0,0.53,0,1
    2026-09-15,11,R14,0.0,0.48,0,0
    2026-09-15,12,S3,0.3,0.32,5,0
    2026-09-15,12,R14,0.0,0.61,1,0
    2026-09-15,13,R14,0.0,0.50,0,0
    2026-09-15,14,R14,0.0,0.33,0,0
    2026-09-15,17,S3,0.1,0.69,0,1
    2026-09-15,17,S3,0.0,1.02,8,0
    2026-09-15,22,IC52,1.9,0.87,0,0
    2026-09-16,9,R14,0.5,1.01,0,0
    2026-09-16,14,IC52,0.0,0.20,0,0
    2026-09-16,20,S3,0.6,0.53,5,0
    2026-09-16,21,R14,0.0,0.57,0,0
    2026-09-17,7,IC52,0.0,0.97,0,0
    2026-09-17,18,IC52,2.5,0.78,0,1
    2026-09-17,19,IC52,0.0,0.55,0,0
    2026-09-17,20,R14,0.0,0.46,0,0
    2026-09-17,21,R14,0.0,0.43,0,0
    2026-09-17,22,R14,0.0,0.38,0,0
    2026-09-18,5,X7,0.0,0.65,4,1
    2026-09-18,9,IC52,0.0,0.92,0,0
    2026-09-18,10,S3,0.0,0.54,6,0
    2026-09-18,12,IC52,2.2,0.62,1,1
    2026-09-18,12,S3,0.0,0.27,0,0
    2026-09-18,13,R14,0.8,0.77,10,1
    2026-09-18,13,X7,0.0,0.34,0,1
    2026-09-18,15,IC52,0.0,0.77,1,0
    2026-09-18,15,X7,0.0,0.75,0,0
    2026-09-18,17,IC52,0.0,0.84,6,0
    2026-09-18,18,S3,0.0,0.81,0,0
    2026-09-18,18,S3,5.0,0.78,0,1
    2026-09-18,19,IC52,0.0,0.75,6,0
    2026-09-18,20,R14,0.0,0.80,0,1
    2026-09-18,20,X7,0.0,0.69,0,1
    2026-09-18,20,S3,0.0,0.37,2,0
    2026-09-18,23,IC52,0.0,0.93,0,1
    2026-09-19,5,S3,0.0,0.48,0,0
    2026-09-19,8,R14,0.0,1.09,3,0
    2026-09-19,9,X7,0.0,0.83,10,1
    2026-09-19,12,X7,0.0,0.59,0,1
    2026-09-19,13,S3,0.0,0.72,9,0
    2026-09-19,14,R14,0.0,0.52,0,0
    2026-09-19,15,R14,0.0,0.31,0,0
    2026-09-19,19,X7,0.0,1.22,0,1
    2026-09-19,19,R14,0.7,1.07,0,0
    2026-09-19,20,S3,0.0,0.79,7,0
    2026-09-19,20,S3,0.0,0.72,12,0
    2026-09-19,21,S3,1.2,0.33,0,0
    2026-09-19,23,S3,0.0,0.17,0,0
    2026-09-20,5,IC52,0.0,0.47,1,0
    2026-09-20,19,X7,0.0,0.82,7,0
    2026-09-20,19,R14,0.0,0.53,0,0
    2026-09-21,5,X7,0.0,0.48,0,0
    2026-09-21,6,R14,0.0,0.80,0,1
    2026-09-21,7,R14,0.0,0.99,0,1
    2026-09-21,8,R14,0.0,1.19,15,1
    2026-09-21,13,IC52,0.3,0.46,0,0
    2026-09-21,14,X7,0.8,0.48,2,0
    2026-09-21,16,R14,11.4,0.78,0,0
    2026-09-21,18,S3,0.0,0.90,0,0
    2026-09-21,22,X7,0.0,0.58,4,1
    2026-09-21,23,R14,3.5,0.61,0,0
    2026-09-21,23,R14,0.0,0.33,4,0
    2026-09-22,7,R14,0.0,0.51,0,1
    2026-09-22,8,X7,0.0,0.98,4,1
    2026-09-22,9,S3,0.0,0.98,9,0
    2026-09-22,10,S3,0.0,0.16,1,0
    2026-09-22,10,IC52,0.0,0.55,0,0
    2026-09-22,13,IC52,0.0,0.71,0,0
    2026-09-22,15,X7,0.0,0.36,0,0
    2026-09-22,16,IC52,0.0,0.34,0,0
    2026-09-22,17,X7,0.0,0.74,7,1
    2026-09-22,21,R14,0.0,0.08,10,0
    2026-09-22,22,R14,1.3,0.43,5,0
    2026-09-22,22,S3,0.0,0.60,0,0
    2026-09-22,23,X7,0.7,0.69,1,0
    2026-09-23,12,R14,0.0,0.21,0,0
    2026-09-23,17,X7,0.0,0.85,0,0
    2026-09-24,5,S3,1.2,0.48,19,1
    2026-09-24,9,R14,0.0,0.69,2,0
    2026-09-24,11,X7,0.0,0.66,0,1
    2026-09-24,11,X7,0.0,0.34,0,0
    2026-09-24,17,S3,0.0,1.10,2,0
    2026-09-24,17,IC52,0.0,0.51,3,0
    2026-09-25,10,R14,1.9,0.85,0,0
    2026-09-25,10,X7,0.5,0.64,0,0
    2026-09-25,11,X7,0.0,0.74,0,0
    2026-09-25,12,S3,0.0,0.60,1,0
    2026-09-25,17,R14,1.7,0.99,0,0
    2026-09-25,21,IC52,2.1,0.43,0,1
    2026-09-26,5,S3,0.0,0.23,0,0
    2026-09-26,6,IC52,2.2,0.41,1,0
    2026-09-26,6,IC52,0.0,0.58,0,0
    2026-09-26,9,X7,5.8,0.67,1,1
    2026-09-26,9,S3,0.0,0.86,0,0
    2026-09-26,11,S3,1.5,0.37,1,0
    2026-09-26,13,X7,2.1,0.52,0,0
    2026-09-26,15,X7,0.0,0.26,7,0
    2026-09-26,17,IC52,0.7,0.86,0,1
    2026-09-26,19,IC52,0.0,1.02,0,1
    2026-09-26,21,R14,0.0,0.74,0,0
    2026-09-27,5,R14,0.0,0.52,0,0
    2026-09-27,5,S3,3.4,0.63,3,0
    2026-09-27,6,X7,0.0,0.55,3,0
    2026-09-27,7,IC52,0.0,0.83,3,0
    2026-09-27,10,S3,0.0,0.69,0,0
    2026-09-27,11,R14,0.0,0.58,0,0
    2026-09-27,15,S3,0.0,0.74,2,0
    2026-09-27,16,R14,0.0,0.53,0,0
    2026-09-27,18,X7,4.1,1.04,0,1
    2026-09-27,20,R14,4.3,0.60,0,0
    2026-09-28,5,R14,0.0,0.80,0,0
    2026-09-28,9,X7,0.0,0.97,3,0
    2026-09-28,9,S3,0.0,0.90,6,0
    2026-09-28,10,R14,3.2,0.52,0,0
    2026-09-28,13,X7,1.4,0.70,8,1
    2026-09-28,15,S3,1.9,0.30,5,0
    2026-09-28,15,S3,1.4,0.41,0,0
    2026-09-28,16,X7,0.0,0.52,2,0
    2026-09-28,19,X7,0.0,0.73,0,0
    2026-09-29,6,X7,0.0,0.75,0,0
    2026-09-29,6,R14,0.0,0.34,2,0
    2026-09-29,7,X7,0.2,0.99,3,1
    2026-09-29,8,S3,0.0,0.84,2,0
    2026-09-29,11,S3,0.0,0.75,5,0
    2026-09-29,11,X7,0.6,0.14,0,0
    2026-09-29,12,X7,0.0,0.90,0,0
    2026-09-29,13,X7,1.8,0.42,1,0
    2026-09-29,16,IC52,0.0,0.49,4,0
    2026-09-29,23,X7,0.0,0.56,0,1
    2026-09-30,9,IC52,0.0,1.03,0,0
    2026-09-30,17,IC52,2.6,0.43,11,0
    2026-09-30,18,IC52,1.7,0.87,2,1
    2026-09-30,21,IC52,0.6,0.63,6,1
    2026-09-30,21,IC52,1.2,0.62,1,0
    2026-10-01,6,S3,0.0,0.27,0,0
    2026-10-01,7,X7,0.9,0.71,3,0
    2026-10-01,9,IC52,0.0,0.60,2,0
    2026-10-01,10,IC52,4.0,0.56,0,0
    2026-10-01,14,IC52,2.3,0.28,6,0
    2026-10-01,14,IC52,0.0,0.56,0,0
    2026-10-01,19,S3,0.5,0.70,1,1
    2026-10-01,21,X7,0.0,0.69,0,0
    2026-10-01,23,IC52,4.2,0.72,0,0
    2026-10-02,19,IC52,0.0,0.63,1,0
    2026-10-02,19,R14,0.0,0.62,0,0
    2026-10-02,22,S3,4.6,0.47,1,0
    2026-10-03,9,S3,0.0,0.89,2,0
    2026-10-03,9,X7,0.0,0.82,0,0
    2026-10-03,10,IC52,0.0,0.26,2,0
    2026-10-03,11,S3,0.0,0.71,0,0
    2026-10-03,12,IC52,0.0,0.72,2,0
    2026-10-03,13,IC52,6.9,0.59,0,0
    2026-10-03,16,R14,0.0,0.44,0,0
    2026-10-03,17,IC52,1.9,0.63,15,1
    2026-10-03,18,R14,0.0,0.66,0,0
    2026-10-03,20,S3,0.0,0.41,0,0
    2026-10-03,21,X7,0.0,0.67,0,0
    2026-10-03,22,S3,2.3,0.36,2,0
    2026-10-04,6,R14,0.0,0.57,2,0
    2026-10-04,9,R14,2.9,0.98,1,1
    2026-10-04,15,IC52,0.0,0.45,8,0
    2026-10-04,16,IC52,0.0,0.47,0,0
    2026-10-04,21,S3,0.0,0.78,0,1
    2026-10-05,5,S3,0.0,0.73,0,0
    2026-10-05,17,S3,0.0,0.58,0,0
    2026-10-05,17,S3,0.0,0.72,0,0
    2026-10-05,18,X7,0.0,0.85,0,1
    2026-10-05,19,IC52,0.0,1.04,0,0
    2026-10-05,22,X7,0.0,0.71,0,0
    2026-10-05,22,X7,0.0,0.07,0,1
    2026-10-05,23,R14,0.0,0.57,4,0
    2026-10-06,9,X7,2.9,0.99,0,1
    2026-10-06,9,X7,0.0,0.95,0,1
    2026-10-06,10,S3,0.0,0.60,6,0
    2026-10-06,17,S3,0.0,1.15,0,1
    2026-10-07,6,R14,0.0,0.63,3,0
    2026-10-07,10,S3,0.0,0.65,7,1
    2026-10-07,11,S3,2.2,0.71,4,0
    2026-10-07,14,R14,5.4,0.51,0,0
    2026-10-07,15,R14,0.0,0.46,0,0
    2026-10-07,16,IC52,0.3,0.45,0,0
    2026-10-07,19,X7,0.0,0.90,0,0
    2026-10-07,20,R14,0.0,0.85,0,0
    2026-10-07,23,X7,0.0,0.95,2,0
    2026-10-08,6,IC52,7.8,0.69,2,1
    2026-10-08,8,IC52,0.0,0.94,0,1
    2026-10-08,10,IC52,3.2,0.62,0,1
    2026-10-08,11,IC52,0.0,0.59,0,0
    2026-10-08,15,R14,0.0,0.39,3,0
    2026-10-08,16,S3,0.0,0.29,20,0
    2026-10-08,18,R14,0.0,0.98,2,1
    2026-10-08,19,X7,0.0,0.63,0,0
    2026-10-09,7,R14,0.0,0.96,1,1
    2026-10-09,7,IC52,6.4,0.86,0,1
    2026-10-09,9,IC52,0.0,0.94,1,1
    2026-10-09,14,S3,0.0,0.73,6,0
    2026-10-09,16,S3,1.6,0.75,0,0
    2026-10-10,7,R14,0.0,0.84,0,0
    2026-10-10,7,IC52,0.0,0.76,0,1
    2026-10-10,8,X7,4.7,0.54,0,0
    2026-10-10,13,X7,0.0,0.07,0,0
    2026-10-10,16,IC52,0.0,0.39,0,0
    2026-10-10,18,S3,0.3,0.59,1,0
    2026-10-10,18,S3,2.2,0.52,0,0
    2026-10-10,20,R14,0.0,0.46,0,0
    2026-10-11,13,X7,3.0,0.64,0,0
    2026-10-11,14,IC52,0.3,0.35,0,0
    2026-10-11,19,S3,0.0,0.74,1,0
    2026-10-11,21,S3,0.5,0.59,0,0
    2026-10-12,10,S3,1.2,0.56,0,0
    2026-10-12,11,X7,0.6,0.77,0,0
    2026-10-12,14,R14,0.0,0.84,0,0
    2026-10-12,14,IC52,0.0,0.35,0,0
    2026-10-12,18,X7,0.0,0.73,0,0
    2026-10-12,20,IC52,0.0,0.48,0,1
    2026-10-13,5,S3,1.4,0.27,5,0
    2026-10-13,8,X7,0.0,1.10,0,0
    2026-10-13,12,X7,0.0,0.65,0,1
    2026-10-13,17,IC52,0.0,0.76,2,0
    2026-10-14,6,R14,1.0,0.38,2,1
    2026-10-14,8,R14,0.0,0.79,0,0
    2026-10-14,12,IC52,0.0,0.55,4,1
    2026-10-14,13,X7,0.0,0.35,5,0
    2026-10-14,14,R14,0.0,0.53,0,0
    2026-10-14,15,R14,0.0,0.80,1,1
    2026-10-14,19,R14,0.0,0.90,0,0
    2026-10-14,20,X7,0.0,0.69,0,1
    2026-10-14,23,X7,3.6,0.77,0,1
    2026-10-15,7,IC52,0.0,0.66,2,0
    2026-10-15,9,IC52,0.0,0.75,2,1
    2026-10-15,16,IC52,0.0,0.66,0,0
    2026-10-15,20,R14,0.0,0.71,0,0
    2026-10-15,21,S3,0.0,0.58,6,0
    2026-10-16,7,X7,0.0,0.64,0,0
    2026-10-16,7,S3,1.8,0.83,0,0
    2026-10-16,13,S3,0.0,0.26,0,0
    2026-10-16,14,X7,0.1,0.73,0,1
    2026-10-16,15,X7,0.0,0.79,1,1
    2026-10-16,15,R14,0.9,0.19,0,0
    2026-10-16,17,X7,0.8,1.06,0,1
    2026-10-16,20,S3,1.0,0.44,0,0
    2026-10-16,22,S3,0.0,0.65,0,0
    2026-10-17,5,X7,0.0,0.72,7,0
    2026-10-17,5,X7,1.2,0.69,1,0
    2026-10-17,11,X7,1.6,0.45,0,0
    2026-10-17,11,IC52,11.9,0.64,15,1
    2026-10-17,11,R14,0.5,0.50,10,1
    2026-10-17,16,S3,0.0,0.71,0,0
    2026-10-17,19,R14,0.0,0.81,0,1
    2026-10-17,21,R14,0.0,0.78,0,0
    2026-10-17,23,X7,0.0,0.51,1,0
    2026-10-17,23,X7,0.0,0.53,0,0
    2026-10-18,8,S3,0.0,1.08,0,1
    2026-10-18,9,X7,0.0,1.15,0,0
    2026-10-18,9,IC52,0.0,0.61,5,0
    2026-10-18,12,IC52,0.0,0.80,0,0
    2026-10-18,15,X7,0.0,0.72,0,0
    2026-10-18,16,X7,0.0,1.06,15,1
    2026-10-18,17,R14,0.0,0.61,2,0
    2026-10-18,18,X7,0.0,0.88,2,0
    2026-10-18,19,R14,0.0,0.63,8,0
    2026-10-18,21,R14,2.8,0.29,1,0
    2026-10-18,21,IC52,0.0,0.85,8,0
    2026-10-19,9,X7,0.0,0.58,10,0
    2026-10-19,10,X7,0.0,0.59,0,1
    2026-10-19,11,IC52,0.0,0.39,1,0
    2026-10-19,11,IC52,0.0,0.50,8,1
    2026-10-19,12,X7,0.0,0.46,0,0
    2026-10-19,15,R14,1.3,0.49,4,1
    2026-10-19,19,IC52,6.0,0.72,0,1
    2026-10-19,20,R14,0.0,0.75,1,0
    2026-10-20,12,S3,0.0,0.58,0,0
    2026-10-20,12,IC52,0.0,0.78,2,1
    2026-10-20,13,S3,0.0,0.44,1,0
    2026-10-20,18,S3,2.8,0.86,3,1
    2026-10-20,19,IC52,0.0,1.12,8,0
    2026-10-20,20,X7,0.0,0.71,0,0
    2026-10-20,21,X7,0.0,0.42,0,0
    2026-10-20,21,X7,0.6,0.59,10,0
    2026-10-20,21,S3,0.0,0.46,6,0
    2026-10-21,7,S3,0.0,0.78,0,1
    2026-10-21,10,S3,0.0,0.38,7,0
    2026-10-21,10,IC52,0.2,0.60,1,0
    2026-10-21,14,S3,2.2,0.48,16,0
    2026-10-21,15,S3,0.0,0.68,6,1
    2026-10-21,15,R14,0.0,0.57,0,1
    2026-10-21,18,IC52,2.3,0.84,0,0
    2026-10-21,20,X7,0.0,0.58,0,1
    2026-10-21,20,IC52,0.0,0.56,5,1
    2026-10-21,21,IC52,0.0,0.45,3,0
    2026-10-22,7,X7,0.0,0.44,3,0
    2026-10-22,14,IC52,0.3,0.50,0,1
    2026-10-22,14,R14,0.0,0.32,0,0
    2026-10-22,14,R14,0.0,0.50,2,0
    2026-10-22,15,R14,2.9,0.45,3,0
    2026-10-22,16,R14,2.5,0.79,4,0
    2026-10-22,19,R14,0.0,0.88,0,0
    2026-10-22,19,S3,0.0,0.73,2,0
    2026-10-22,20,IC52,0.0,0.52,1,0
    2026-10-22,21,IC52,0.0,0.76,0,0
    2026-10-23,6,R14,0.6,0.45,2,0
    2026-10-23,7,R14,0.0,0.99,0,1
    2026-10-23,12,R14,0.0,0.61,0,1
    2026-10-23,12,R14,0.0,0.41,0,1
    2026-10-23,15,S3,0.0,0.60,0,0
    2026-10-23,17,S3,5.3,0.75,0,1
    2026-10-23,19,R14,0.0,1.07,0,1
    2026-10-23,20,IC52,0.0,0.83,0,0
    2026-10-23,20,S3,0.0,0.27,0,0
    2026-10-23,22,IC52,0.0,0.44,5,0
    2026-10-24,5,X7,0.9,0.43,1,0
    2026-10-24,6,R14,0.7,0.69,0,1
    2026-10-24,8,S3,0.8,1.12,6,0
    2026-10-24,10,X7,2.0,0.35,1,1
    2026-10-24,11,R14,0.0,0.75,0,0
    2026-10-24,15,X7,0.9,0.69,0,0
    2026-10-24,15,IC52,1.4,0.63,2,0
    2026-10-24,21,R14,0.1,0.76,0,0
    2026-10-24,21,S3,0.0,1.00,0,1
    2026-10-24,22,IC52,1.2,0.48,0,0
    2026-10-25,11,R14,0.5,0.43,1,1
    2026-10-25,12,R14,0.5,0.68,26,1
    2026-10-25,14,X7,17.7,0.58,1,0
    2026-10-25,16,R14,0.0,0.55,0,0
    2026-10-25,21,IC52,0.0,0.69,4,0
    2026-10-25,22,IC52,0.0,0.39,0,0
    2026-10-25,23,S3,0.0,0.68,0,0
    2026-10-25,23,S3,4.9,0.66,0,0
    2026-10-26,16,R14,0.0,0.70,4,1
    2026-10-26,16,S3,0.0,0.89,0,0
    2026-10-26,16,X7,0.0,0.53,0,1
    2026-10-26,21,X7,0.0,0.46,0,0
    2026-10-27,7,R14,0.0,0.73,0,1
    2026-10-27,7,S3,0.0,0.75,0,0
    2026-10-27,9,S3,0.0,0.94,0,0
    2026-10-27,9,IC52,0.0,1.15,0,1
    2026-10-27,13,X7,0.8,0.87,0,0
    2026-10-27,14,X7,0.0,0.69,2,0
    2026-10-27,18,R14,0.0,0.59,0,0
    2026-10-27,20,R14,0.0,0.38,0,0
    2026-10-27,23,IC52,0.0,0.48,0,0
    2026-10-28,5,IC52,0.0,0.35,0,0
    2026-10-28,6,X7,0.0,0.71,0,0
    2026-10-28,7,R14,1.2,0.78,2,0
    2026-10-28,8,IC52,1.9,0.88,0,0
    2026-10-28,15,X7,0.0,0.30,4,1
    2026-10-28,16,R14,3.4,0.84,1,1
    2026-10-28,17,X7,0.9,1.14,1,0
    2026-10-28,18,IC52,0.0,1.06,8,1
    2026-10-28,21,IC52,1.8,0.68,0,0
    2026-10-28,23,S3,0.0,0.38,8,0
    2026-10-29,9,IC52,0.0,1.09,8,0
    2026-10-29,12,X7,0.0,0.50,1,1
    2026-10-29,17,S3,0.0,0.76,1,0
    2026-10-29,20,X7,7.0,0.46,2,0
    2026-10-29,20,IC52,0.0,0.66,0,1
    2026-10-29,22,IC52,0.0,0.34,0,0
    2026-10-29,22,X7,0.0,0.59,0,1
    2026-10-29,23,S3,1.2,0.56,6,0
    2026-10-30,5,R14,0.0,0.66,2,0
    2026-10-30,6,R14,0.0,0.63,0,0
    2026-10-30,9,S3,3.4,0.62,0,0
    2026-10-30,11,X7,0.0,0.43,12,1
    2026-10-30,15,IC52,0.0,0.81,0,1
    2026-10-30,15,X7,0.0,0.54,0,0
    2026-10-30,15,X7,0.0,0.49,2,0
    2026-10-30,17,R14,0.0,0.84,0,0
    2026-10-30,22,X7,0.8,0.55,3,0
    2026-10-30,23,S3,0.0,0.39,3,1
    2026-10-31,8,X7,0.0,0.67,2,0
    2026-10-31,9,IC52,2.9,0.94,3,1
    2026-10-31,12,S3,0.0,0.75,7,0
    2026-10-31,15,IC52,2.5,0.80,0,0
    2026-10-31,17,X7,0.0,0.80,0,1
    2026-10-31,19,S3,2.0,1.05,0,1
    2026-10-31,20,S3,1.4,0.59,2,0
    2026-10-31,22,IC52,0.0,0.26,3,0
    2026-11-01,5,X7,1.7,0.35,5,1
    2026-11-01,6,IC52,0.0,0.62,0,0
    2026-11-01,11,IC52,0.0,0.72,0,0
    2026-11-01,16,S3,0.0,0.66,3,0
    2026-11-01,19,S3,2.1,0.66,8,0
    2026-11-02,11,X7,0.0,0.47,0,0
    2026-11-02,12,IC52,0.0,0.50,2,0
    2026-11-02,14,X7,0.0,0.45,0,1
    2026-11-02,15,R14,4.1,0.92,0,0
    2026-11-02,18,X7,0.0,0.66,1,1
    2026-11-02,21,S3,0.0,0.63,0,0
    2026-11-02,22,R14,0.0,0.81,0,1
    2026-11-03,5,X7,1.8,0.38,0,0
    2026-11-03,6,S3,0.0,0.27,0,0
    2026-11-03,8,IC52,0.0,0.93,0,0
    2026-11-03,10,S3,1.2,0.65,0,0
    2026-11-03,11,R14,0.1,0.50,0,0
    2026-11-03,16,R14,0.0,0.69,0,0
    2026-11-03,17,S3,0.0,0.82,4,1
    2026-11-03,23,S3,0.0,0.39,0,0
    2026-11-04,7,S3,0.0,1.12,1,0
    2026-11-04,12,X7,4.4,0.45,1,0
    2026-11-04,12,S3,0.0,0.39,0,0
    2026-11-04,12,IC52,2.5,0.54,0,0
    2026-11-04,13,X7,0.0,0.34,0,0
    2026-11-04,14,IC52,0.0,0.77,0,0
    2026-11-04,15,R14,0.0,0.44,2,0
    2026-11-04,15,X7,0.0,0.71,2,0
    2026-11-04,18,IC52,0.0,0.62,0,0
    2026-11-05,5,IC52,0.0,0.68,0,0
    2026-11-05,5,X7,2.4,0.43,5,1
    2026-11-05,7,X7,1.1,0.87,20,1
    2026-11-05,7,R14,0.4,1.01,1,0
    2026-11-05,8,R14,0.0,0.87,3,1
    2026-11-05,11,R14,0.0,0.51,0,0
    2026-11-05,13,S3,0.0,0.52,0,0
    2026-11-05,13,X7,0.0,0.62,0,0
    2026-11-05,13,IC52,0.0,0.38,0,0
    2026-11-05,17,X7,6.7,0.67,0,1
    2026-11-05,17,X7,0.0,0.91,0,0
    2026-11-05,21,IC52,0.0,0.56,11,1
    2026-11-05,21,R14,0.0,0.59,0,0
    2026-11-06,8,S3,2.5,0.72,9,1
    2026-11-06,8,IC52,3.9,0.90,0,1
    2026-11-06,10,X7,0.0,0.62,3,1
    2026-11-06,15,X7,0.0,0.32,4,0
    2026-11-06,19,IC52,0.0,0.50,0,0
    2026-11-06,21,S3,0.0,0.53,1,0
    2026-11-06,22,X7,2.2,0.54,0,1
    2026-11-06,22,IC52,0.0,0.28,7,0
    2026-11-07,6,X7,0.0,0.62,22,0
    2026-11-07,8,R14,0.0,1.13,0,0
    2026-11-07,12,R14,0.0,0.83,0,0
    2026-11-07,12,R14,3.8,0.57,1,0
    2026-11-07,12,R14,0.0,0.70,5,0
    2026-11-07,13,IC52,1.1,0.85,4,1
    2026-11-07,14,S3,0.0,0.72,13,1
    2026-11-07,14,S3,0.0,0.48,0,0
    2026-11-07,20,S3,1.7,0.36,0,0
    2026-11-08,5,S3,0.0,0.53,0,0
    2026-11-08,5,X7,0.0,0.47,8,0
    2026-11-08,8,X7,0.0,1.17,1,0
    2026-11-08,10,S3,4.3,0.79,0,0
    2026-11-08,10,R14,0.5,0.25,0,0
    2026-11-08,10,R14,0.5,0.74,0,0
    2026-11-08,11,IC52,0.0,0.79,0,0
    2026-11-08,14,IC52,0.0,0.72,0,0
    2026-11-08,14,IC52,0.0,0.58,1,0
    2026-11-08,14,IC52,0.0,0.62,0,0
    2026-11-08,16,IC52,0.0,0.65,5,0
    2026-11-08,17,X7,1.2,1.01,1,0
    2026-11-08,20,R14,0.0,0.38,0,0
    2026-11-09,5,IC52,0.0,0.41,3,1
    2026-11-09,6,S3,0.0,0.68,22,1
    2026-11-09,7,S3,0.0,1.04,0,0
    2026-11-09,7,X7,1.1,0.80,0,1
    2026-11-09,9,R14,0.0,0.70,5,1
    2026-11-09,12,R14,0.0,0.67,0,0
    2026-11-09,12,IC52,0.0,0.71,0,0
    2026-11-09,14,S3,1.4,0.63,2,0
    2026-11-09,14,R14,0.0,0.85,3,0
    2026-11-09,23,S3,0.0,0.77,0,0
    2026-11-10,7,S3,0.0,0.72,2,1
    2026-11-10,7,X7,7.6,0.82,2,1
    2026-11-10,9,R14,0.0,0.78,0,0
    2026-11-10,12,IC52,0.0,0.28,0,0
    2026-11-10,13,IC52,0.0,0.75,3,1
    2026-11-10,13,IC52,0.2,0.92,0,0
    2026-11-10,16,S3,1.3,0.44,1,0
    2026-11-10,17,R14,1.1,0.77,0,0
    2026-11-10,18,R14,0.0,0.91,6,0
    2026-11-10,21,R14,1.6,0.55,3,0
    2026-11-10,23,R14,0.8,0.28,0,0
    2026-11-10,23,S3,0.0,0.76,4,0
    2026-11-11,5,R14,0.6,0.45,0,0
    2026-11-11,6,R14,0.2,0.44,5,0
    2026-11-11,9,X7,0.0,0.88,0,0
    2026-11-11,10,X7,0.0,0.28,1,0
    2026-11-11,13,IC52,0.0,0.26,2,0
    2026-11-11,15,X7,3.8,0.31,10,1
    2026-11-11,17,S3,0.0,1.05,0,1
    2026-11-11,18,X7,0.0,0.65,3,0
    2026-11-11,18,R14,0.0,0.92,3,0
    2026-11-11,18,R14,0.0,0.77,0,0
    2026-11-11,18,R14,0.0,0.85,0,0
    2026-11-11,19,X7,1.8,0.90,0,1
    2026-11-11,19,IC52,0.0,0.61,0,0
    2026-11-11,19,IC52,0.0,0.51,3,0
    2026-11-11,21,S3,1.1,0.76,10,0
    2026-11-11,22,R14,2.1,0.63,3,0
    2026-11-11,23,R14,0.0,0.66,9,0
    2026-11-12,9,S3,0.8,0.79,1,0
    2026-11-12,10,X7,0.0,0.49,0,0
    2026-11-12,10,R14,0.0,0.47,0,0
    2026-11-12,11,S3,4.1,0.50,1,0
    2026-11-12,18,S3,2.8,0.96,0,0
    2026-11-12,19,X7,0.0,0.73,0,0
    2026-11-12,20,IC52,0.0,0.69,1,0
    2026-11-13,5,R14,0.7,0.42,1,0
    2026-11-13,5,X7,1.9,0.52,4,1
    2026-11-13,8,X7,0.0,0.78,3,0
    2026-11-13,16,S3,0.0,0.31,10,0
    2026-11-13,17,R14,0.0,0.68,0,0
    2026-11-13,19,IC52,0.0,0.96,3,1
    2026-11-13,20,X7,0.0,0.54,16,1
    2026-11-13,20,S3,5.4,0.74,1,1
    2026-11-13,21,X7,0.5,0.83,1,1
    2026-11-14,7,S3,0.0,0.77,0,0
    2026-11-14,9,S3,0.0,1.16,0,0
    2026-11-14,9,R14,0.0,0.82,3,0
    2026-11-14,13,X7,0.0,0.58,12,1
    2026-11-14,14,X7,0.0,0.48,2,0
    2026-11-14,14,IC52,0.0,0.41,3,1
    2026-11-14,17,S3,0.0,1.09,4,1
    2026-11-15,5,X7,0.0,0.44,0,0
    2026-11-15,8,X7,0.0,1.36,0,0
    2026-11-15,8,S3,0.0,0.83,0,0
    2026-11-15,9,IC52,0.0,0.62,1,0
    2026-11-15,10,S3,1.1,0.59,2,0
    2026-11-15,12,S3,0.0,0.57,0,0
    2026-11-15,13,IC52,0.0,0.46,1,0
    2026-11-15,15,R14,0.0,0.43,0,0
    2026-11-15,17,R14,0.0,0.72,1,0
    2026-11-16,5,X7,0.0,0.74,1,0
    2026-11-16,6,R14,0.0,0.73,0,1
    2026-11-16,7,X7,9.3,1.24,0,1
    2026-11-16,12,X7,0.0,0.68,0,1
    2026-11-16,12,IC52,0.0,0.60,0,0
    2026-11-16,14,S3,0.0,0.82,13,1
    2026-11-16,15,S3,0.0,0.55,0,0
    2026-11-16,22,S3,0.7,0.49,1,0
    2026-11-17,5,IC52,0.0,0.78,0,1
    2026-11-17,6,S3,0.6,0.59,2,0
    2026-11-17,8,IC52,0.0,1.14,0,0
    2026-11-17,11,R14,0.0,0.56,0,1
    2026-11-17,15,IC52,2.6,0.51,0,0
    2026-11-17,17,S3,0.0,0.77,0,0
    2026-11-17,23,R14,0.0,0.55,0,0
    2026-11-18,9,S3,0.4,1.20,0,1
    2026-11-18,16,IC52,0.0,0.71,0,1
    2026-11-18,17,IC52,0.0,0.96,0,0
    2026-11-18,17,R14,0.0,0.81,8,0
    2026-11-18,20,IC52,0.0,0.33,0,0
    2026-11-18,20,X7,0.2,0.42,3,1
    2026-11-19,5,R14,0.1,0.55,0,0
    2026-11-19,8,IC52,0.0,0.83,0,0
    2026-11-19,8,X7,0.0,0.88,0,1
    2026-11-19,9,IC52,0.0,1.13,0,0
    2026-11-19,10,R14,4.4,0.49,0,0
    2026-11-19,10,X7,0.0,0.55,0,0
    2026-11-19,12,S3,0.0,0.74,0,0
    2026-11-19,15,IC52,0.0,0.40,0,0
    2026-11-19,16,X7,0.0,0.57,6,1
    2026-11-19,17,R14,0.0,0.76,0,0
    2026-11-19,18,IC52,0.0,0.70,0,0
    2026-11-19,18,IC52,4.2,1.18,1,1
    2026-11-19,20,IC52,0.0,0.49,0,1
    2026-11-19,22,IC52,2.3,0.73,0,0
    2026-11-19,22,R14,0.0,0.65,2,1
    2026-11-19,22,R14,0.4,0.69,3,1
    2026-11-20,8,S3,0.0,1.18,20,1
    2026-11-20,10,R14,0.0,0.50,0,1
    2026-11-20,12,R14,0.0,0.56,3,0
    2026-11-20,18,R14,0.0,0.97,24,1
    2026-11-20,20,IC52,0.0,0.17,0,0
    2026-11-20,21,S3,0.0,0.54,0,0
    2026-11-20,21,X7,0.0,0.63,0,0
    2026-11-20,23,IC52,0.0,0.60,12,1
    2026-11-20,23,R14,0.0,0.36,2,0
    2026-11-21,6,IC52,0.3,0.85,0,1
    2026-11-21,6,R14,2.7,0.54,8,0
    2026-11-21,8,S3,1.7,1.04,0,0
    2026-11-21,12,X7,3.7,0.60,1,0
    2026-11-21,13,IC52,2.9,0.64,3,0
    2026-11-21,14,S3,0.0,0.67,0,0
    2026-11-21,17,R14,0.0,0.87,0,0
    2026-11-22,5,S3,0.0,0.49,1,0
    2026-11-22,8,S3,0.0,0.72,0,0
    2026-11-22,9,S3,2.5,0.91,0,0
    2026-11-22,10,X7,7.4,0.56,0,0
    2026-11-22,13,S3,0.0,0.66,2,0
    2026-11-22,13,X7,0.0,0.74,9,0
    2026-11-22,15,IC52,0.0,0.68,4,0
    2026-11-22,19,X7,1.4,0.59,9,1
    2026-11-22,20,R14,0.0,0.45,0,0
    2026-11-23,6,R14,0.0,0.57,3,0
    2026-11-23,7,R14,0.0,0.88,3,0
    2026-11-23,8,X7,0.0,0.90,0,1
    2026-11-23,9,X7,0.0,0.89,0,1
    2026-11-23,11,IC52,0.0,0.38,0,0
    2026-11-23,12,X7,0.6,0.62,0,0
    2026-11-23,15,X7,0.0,0.52,10,1
    2026-11-23,16,X7,0.0,0.27,1,0
    2026-11-23,16,X7,0.0,0.43,2,0
    2026-11-23,17,R14,0.0,0.67,0,0
    2026-11-23,20,X7,1.8,0.39,0,0
    2026-11-23,22,S3,0.0,0.66,0,0
    2026-11-23,22,X7,0.0,0.21,0,0
  pipeline.py: |
    """Steps 1 and 2 of the capstone: features, split, scaling and logistic regression."""
    import csv
    import datetime

    import numpy as np

    LINES = ["IC52", "R14", "S3", "X7"]
    PEAK_HOURS = (7, 8, 9, 17, 18, 19)
    FEATURE_NAMES = ["rain_mm", "load", "prev_delay_min", "peak", "rain_at_peak", "friday", "weekend",
                     "line_IC52", "line_R14", "line_S3", "line_X7"]


    def load(path="departures.csv"):
        """Read the CSV into a list of dictionaries (all values are strings)."""
        with open(path, encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))


    def labels(rows):
        """The label column as an array of 0 and 1."""
        return np.array([int(r["late"]) for r in rows])


    def make_features(rows):
        """One row of 11 numbers per departure, in the order of FEATURE_NAMES."""
        X = []
        for r in rows:
            rain = float(r["rain_mm"])
            peak = 1.0 if int(r["hour"]) in PEAK_HOURS else 0.0
            weekday = datetime.date.fromisoformat(r["date"]).weekday()
            X.append([rain, float(r["load"]), float(r["prev_delay_min"]), peak, rain * peak,
                      1.0 if weekday == 4 else 0.0, 1.0 if weekday >= 5 else 0.0]
                     + [1.0 if r["line"] == line else 0.0 for line in LINES])
        return np.array(X, dtype=float).reshape(len(rows), len(FEATURE_NAMES))


    def split(n, seed=7):
        """Shuffle the indices 0..n-1 and cut them into 60% training, 20% validation, 20% test."""
        order = np.random.default_rng(seed).permutation(n)
        size = n // 5
        return order[2 * size:], order[size:2 * size], order[:size]


    def fit_scaler(X):
        """Mean and standard deviation of each column (a standard deviation of 0 becomes 1)."""
        mean = X.mean(axis=0)
        std = X.std(axis=0)
        std[std == 0] = 1.0
        return mean, std


    def scale(X, mean, std):
        return (X - mean) / std


    def sigmoid(z):
        return 1 / (1 + np.exp(-z))


    def train_logistic(X, y, lr=0.5, epochs=2000):
        """Full-batch gradient descent on the mean cross-entropy. Returns the weights and the bias."""
        w = np.zeros(X.shape[1])
        b = 0.0
        for _ in range(epochs):
            error = sigmoid(X @ w + b) - y
            w -= lr * X.T @ error / len(y)
            b -= lr * error.mean()
        return w, b


    def predict_proba(X, w, b):
        return sigmoid(X @ w + b)


    def log_loss(p, y):
        p = np.clip(p, 1e-9, 1 - 1e-9)
        return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))
starter: |
  import numpy as np
  from pipeline import LINES, load, labels, make_features, split, fit_scaler, scale, train_logistic, predict_proba

  rows = load()
  y = labels(rows)
  X = make_features(rows)
  train, val, test = split(len(rows))
solution: |
  import numpy as np
  from pipeline import LINES, load, labels, make_features, split, fit_scaler, scale, train_logistic, predict_proba

  rows = load()
  y = labels(rows)
  X = make_features(rows)
  train, val, test = split(len(rows))

  mean, std = fit_scaler(X[train])
  w, b = train_logistic(scale(X[train], mean, std), y[train])

  def late_probability(rows):
      return predict_proba(scale(make_features(rows), mean, std), w, b)

  def metrics(pred, truth):
      tp = int(((pred == 1) & (truth == 1)).sum())
      fp = int(((pred == 1) & (truth == 0)).sum())
      fn = int(((pred == 0) & (truth == 1)).sum())
      return {
          "precision": round(tp / (tp + fp), 3) if tp + fp else 0.0,
          "recall": round(tp / (tp + fn), 3) if tp + fn else 0.0,
          "accuracy": round(float((pred == truth).mean()), 3),
      }

  # Choose the threshold on validation data only.
  val_rows = [rows[i] for i in val]
  p_val = late_probability(val_rows)
  threshold = None
  for t in range(5, 96):
      if metrics((p_val >= t / 100).astype(int), y[val])["recall"] >= 0.8:
          threshold = t / 100
  val_metrics = metrics((p_val >= threshold).astype(int), y[val])

  def predict_late(rows):
      return (late_probability(rows) >= threshold).astype(int)

  # Evaluate once on the test set.
  test_rows = [rows[i] for i in test]
  test_pred = predict_late(test_rows)
  test_metrics = metrics(test_pred, y[test])

  # Check every line.
  test_lines = np.array([r["line"] for r in test_rows])
  per_line_recall = {}
  for line in LINES:
      mask = test_lines == line
      per_line_recall[line] = metrics(test_pred[mask], y[test][mask])["recall"]

  print(f"Threshold {threshold:.2f}: validation recall {val_metrics['recall']:.3f}, precision {val_metrics['precision']:.3f}")
  print(f"Test: precision {test_metrics['precision']:.3f}, recall {test_metrics['recall']:.3f}, accuracy {test_metrics['accuracy']:.3f}")
  print(f"Test base rate: {y[test].mean():.3f}")
  for line, r in per_line_recall.items():
      late = int(y[test][test_lines == line].sum())
      print(f"  {line}: recall {r:.3f} ({late} late departures)")
tests: |
  import datetime as _dt
  import numpy as _np
  from pipeline import load as _load, labels as _labels, split as _split
  check(defined("late_probability") and defined("predict_late") and defined("threshold"), "Define late_probability(rows), predict_late(rows) and threshold.")
  _R = _load(); _Y = _labels(_R); _TR, _VA, _TE = _split(len(_R))
  def _pick(idx):
      return [_R[i] for i in idx]
  _pv = _np.asarray(late_probability(_pick(_VA)), dtype=float)
  check(_pv.shape == (144,) and ((_pv >= 0) & (_pv <= 1)).all(), "late_probability(rows) should return one probability between 0 and 1 for each row.")
  _dv = _np.asarray(predict_late(_pick(_VA))).astype(int)
  check(_np.array_equal(_dv, (_pv >= threshold).astype(int)), "predict_late(rows) should give 1 where late_probability(rows) >= threshold and 0 elsewhere.")
  def _m(pred, truth):
      tp = int(((pred == 1) & (truth == 1)).sum()); fp = int(((pred == 1) & (truth == 0)).sum()); fn = int(((pred == 0) & (truth == 1)).sum())
      return {"precision": round(tp / (tp + fp), 3) if tp + fp else 0.0, "recall": round(tp / (tp + fn), 3) if tp + fn else 0.0, "accuracy": round(float((pred == truth).mean()), 3)}
  _mv = _m(_dv, _Y[_VA])
  check(_mv["recall"] >= 0.8, "With threshold {} the validation recall is {:.3f}; the brief asks for at least 0.8.".format(threshold, _mv["recall"]))
  _higher = round(float(threshold) + 0.01, 2)
  check(_higher > 0.95 or _m((_pv >= _higher).astype(int), _Y[_VA])["recall"] < 0.8, "A higher threshold ({}) still reaches recall 0.8 on validation, with fewer false warnings. Keep the highest one.".format(_higher))
  _dt_ = _np.asarray(predict_late(_pick(_TE))).astype(int)
  check(defined("test_metrics") and test_metrics == _m(_dt_, _Y[_TE]), "test_metrics should be {} for your model on the test set.".format(_m(_dt_, _Y[_TE])))
  _lines = _np.array([_R[i]["line"] for i in _TE])
  _want = {l: _m(_dt_[_lines == l], _Y[_TE][_lines == l])["recall"] for l in ("IC52", "R14", "S3", "X7")}
  check(defined("per_line_recall") and per_line_recall == _want and list(per_line_recall) == sorted(_want), "per_line_recall should be {}.".format(_want))
  _EFFECT = {"IC52": 0.3, "R14": 0.0, "S3": -0.5, "X7": 0.6}
  def _simulate(n, seed):
      rng = _np.random.default_rng(seed); start = _dt.date(2026, 9, 1); out = []
      for _ in range(n):
          day = start + _dt.timedelta(days=int(rng.integers(0, 84))); hour = int(rng.integers(5, 24))
          line = ("IC52", "R14", "S3", "X7")[int(rng.integers(0, 4))]
          rain = round(float(rng.exponential(2.0)), 1) if rng.random() < 0.3 else 0.0
          peak = hour in (7, 8, 9, 17, 18, 19)
          load = round(float(_np.clip(rng.normal(0.85 if peak else 0.55, 0.18), 0.05, 1.4)), 2)
          prev = int(rng.exponential(4.0)) if rng.random() < 0.5 else 0
          wd = day.weekday()
          z = -1.45 + 0.12 * rain + (0.35 * rain if peak else 0.0) + 2.2 * (load - 0.7) + 0.13 * prev + _EFFECT[line] + (0.4 if wd == 4 else 0.0) - (0.6 if wd >= 5 else 0.0)
          late = int(rng.random() < 1 / (1 + _np.exp(-z)))
          out.append({"date": day.isoformat(), "hour": str(hour), "line": line, "rain_mm": f"{rain:.1f}", "load": f"{load:.2f}", "prev_delay_min": str(prev), "late": str(late)})
      return out
  _F = _simulate(3000, 2027); _yf = _np.array([int(r["late"]) for r in _F])
  _mf = _m(_np.asarray(predict_late(_F)).astype(int), _yf)
  check(_mf["recall"] >= 0.6, "On 3,000 new departures your model finds {:.0%} of late departures; it should find at least 60%.".format(_mf["recall"]))
  check(_mf["precision"] >= 0.33, "On 3,000 new departures your warnings have precision {:.2f}; at least 0.33 is needed. Too many false warnings: use all the features and the highest threshold that reaches recall 0.8.".format(_mf["precision"]))
  check(len(output_lines) >= 3 and output_lines[0].startswith("Threshold ") and output_lines[1].startswith("Test: "), "Print the report: the threshold and validation metrics first, then the test metrics.")
hints:
  - "late_probability: predict_proba(scale(make_features(rows), mean, std), w, b), with mean and std from the training rows."
  - "Loop over range(5, 96) and use t / 100 as the threshold; overwrite threshold every time the recall is at least 0.8, so the last one kept is the highest."
  - "Recall is true positives divided by all real late departures; precision is true positives divided by all warnings."
  - "For one line: mask = test_lines == 'S3', then compute the recall on test_pred[mask] and y[test][mask]."
````

## What the test tells you

Read the report slowly, because it contains the two most important findings of the project.

**1. The test recall is 0.63, not 0.81.** On validation, the threshold reached its goal: 30 of 37 late trains caught. On the test set, the model caught 27 of 43, which is 63%. Why the drop? The validation set has only 37 late departures, so each one moves the recall by almost 3 percentage points (1 ÷ 37 ≈ 0.027). The threshold was tuned to just clear the bar on those particular 37 trains. On other trains, it falls short.

It is like practising a speech in front of the same three friends until they all laugh at your jokes, and then finding that a new audience laughs at only some of them. The honest summary for the operations team is:

> "On departures it has never seen, the model warns about roughly two out of three late trains, not the four out of five requested. About 44% of its warnings are correct, compared with 27% if we warned about every train."

That sentence is less exciting than "it meets the goal", but it is true, and the team can plan around it.

**2. The S3 line is badly served.** On S3, the model warned about only 1 of its 6 late test departures. S3 is usually punctual, so the model gives S3 trains low probabilities, and one shared threshold leaves its late trains without a warning. Six departures are too few to measure S3 precisely, but the direction is clear and must be reported.

Neither of these is a coding mistake, and neither should be hidden. The next two lessons look at what can be done about them.

## Common mistakes

- **Scaling with all the data.** The mean and standard deviation must come from the training rows only. Otherwise the test set leaks into the model.
- **Choosing the threshold on the test set.** Then the test is no longer a test. Choose on validation; test once.
- **Testing again and again.** Changing something and re-running the test until the number looks good is the same mistake in slow motion.
- **Taking the first threshold that reaches the goal.** Going up from 0.05, the first one that reaches recall 0.8 is the lowest, with the most false warnings. You want the highest.
- **Reporting only the average.** Always check groups: here, every line.
- **Reading one weight alone.** Features that go together share the credit. Read the weights as a team.

## Quiz

```quiz
- q: "Why are the scaling mean and standard deviation computed on the training rows only?"
  options:
    - "It is faster"
    - "Using validation or test rows would let information from them leak into the model, making its results look better than they are"
    - "Standard deviations cannot be computed on small sets"
  answer: 1
  explain: "Everything the model learns, including the numbers used for scaling, must come from the training data."
- q: "A forecaster says 10% and the train is late. Another says 90% and the train is late. Who has the bigger surprise?"
  options:
    - "The one who said 10%"
    - "The one who said 90%"
    - "They are equally surprised"
  answer: 0
  explain: "−ln(0.1) is about 2.3, while −ln(0.9) is only about 0.1."
- q: "In the threshold table, moving the dial from 0.20 to 0.50 cuts the warnings from 90 to 20. What happens to recall and precision?"
  options:
    - "Recall falls from 0.92 to 0.38, and precision rises from 0.38 to 0.70"
    - "Both rise"
    - "Recall rises and precision falls"
  answer: 0
  explain: "Fewer, surer warnings: more of them are right, but more late trains are missed."
- q: "A teammate wants recall of at least 0.9 instead of 0.8, with as few false warnings as possible. Using the validation table in this lesson, which threshold should they choose?"
  options:
    - "0.10"
    - "0.20"
    - "0.24"
  answer: 1
  explain: "0.20 is the highest threshold in the table with recall 0.9 or more (0.92). At 0.23 recall is already down to 0.81."
- q: "A model reached recall 0.85 on validation but 0.70 on the test set. A colleague suggests trying new random splits until the test recall is 0.85 too. What is wrong with that?"
  options:
    - "Nothing: more tries give a better estimate"
    - "The test set would become part of the tuning, so its result would no longer be an honest measure of new data"
    - "Random splits are not allowed in machine learning"
  answer: 1
  explain: "Trying again until the number looks good is choosing on the test set, in slow motion."
- q: "Why does one shared threshold give such a low recall on the S3 line?"
  options:
    - "The S3 data is broken"
    - "S3 trains are usually punctual, so the model gives them low probabilities and its late trains often fall below the shared threshold"
    - "The model was not trained on any S3 departures"
  answer: 1
  explain: "A group with a low late rate gets low scores, so a threshold that works on average can miss most of that group's late trains."
```

## Key ideas

- Compare models with the log loss on validation data, and always against a baseline.
- Fit everything, even the scaling, on the training rows only; then use the same numbers for all other data.
- A probability is not a decision. The threshold turns it into one; choose it on validation for the goal (here, the highest threshold with recall at least 0.8).
- Test once, and report the result as it is, in words the team can use.
- Check every group. An average can hide a group the model serves badly.

## New words

- **Log loss**: the average surprise of a set of probability forecasts; lower is better.
- **Standardise**: subtract a feature's mean and divide by its standard deviation, using numbers from the training data.
- **Threshold**: the probability above which the model's answer becomes "yes".
- **Base rate**: how common the "yes" answer is in a group, such as 30% late trains in the test set.
- **Per-group check**: measuring a model separately for each group (here, each line) to find groups it serves badly.
