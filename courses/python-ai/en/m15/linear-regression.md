---
title: Linear regression by hand
status: published
packages: [numpy]
description: Predict a number with a straight line. Understand slope and intercept, measure errors with the mean squared error, find the best line by searching and by formula, score it with R², and use several features at once.
objectives:
  - "Explain a straight-line model, prediction = w × x + b, with its weight and bias"
  - "Work out errors, the mean squared error, RMSE and MAE by hand and in NumPy"
  - "Find the best line by searching, and with the least squares formula"
  - "Score a model with R², and fit a model with several features using lstsq"
---
A taxi company charges €3 when you get in, plus €1.50 for every kilometre. How much is a 4 km ride?

- in words: the starting fee, plus the price per kilometre times the number of kilometres;
- in numbers: 3 + 1.50 × 4 = 3 + 6 = €9;
- in Python: `1.50 * km + 3`.

That is a **straight-line rule**. Draw the price for every distance, and you get a straight line that starts at €3 and climbs €1.50 for every kilometre.

Now turn the problem around. Imagine you **do not know** the taxi's prices. All you have is a list of your past rides: how far you went, and what you paid. Could you work out the starting fee and the price per kilometre from that list? That is exactly what **linear regression** does: it finds the straight line that best fits a set of examples. It is the "hello world" of machine learning, and still one of the most used models in the world. And everything in this lesson, a model with parameters, a loss that measures its errors, and a way to make the loss small, carries straight over to neural networks.

## The model: a straight line

With one feature, the model is:

```text
prediction = w × x + b
```

- `x` is the **feature**: the distance, the size of a flat, the hours of practice.
- `w` is the **weight** (also called the **slope**): how much the prediction goes up when `x` goes up by 1. For the taxi, €1.50 per km.
- `b` is the **bias** (also called the **intercept**): the prediction when `x` is 0. For the taxi, the €3 starting fee.

`w` and `b` are the model's two **parameters**. With NumPy, one line predicts a whole array of examples at once:

```python run
import numpy as np

km = np.array([1, 4, 10])
w, b = 1.50, 3
print(w * km + b)
```

## Real data is never a perfect line

Here are eight real-looking food deliveries: how far each one went (in km), and how many minutes it took. Longer trips take longer, but not in a perfectly straight line, because of traffic lights, busy restaurants and stairs. Data scientists call this wobble **noise**.

```python run
import numpy as np

km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

for w, b in [(2, 15), (4, 10), (3.5, 10)]:
    predictions = w * km + b
    errors = minutes - predictions
    print(f"w = {w}, b = {b}: errors {np.round(errors, 1)}")
```

Some lines are clearly better than others. The first line (`w = 2, b = 15`) is too flat: its errors grow along the line. The last one is much closer everywhere. To find the **best** line, we need one number that says how badly a line fits.

## Measuring the errors

For each example, the **error** (also called the **residual**) is the real value minus the prediction. Positive means the prediction was too low; negative means too high.

The most used loss for regression is the **mean squared error** (**MSE**): square every error, then take the mean. Let us do it by hand for three examples:

| Real value | Prediction | Error | Error squared |
|---|---|---|---|
| 10 | 12 | −2 | 4 |
| 15 | 14 | 1 | 1 |
| 20 | 17 | 3 | 9 |

- in words: square each error, add the squares up, divide by how many there are;
- in numbers: (4 + 1 + 9) ÷ 3 = 14 ÷ 3 ≈ 4.67;
- in Python:

```python run
import numpy as np

real = np.array([10.0, 15.0, 20.0])
predicted = np.array([12.0, 14.0, 17.0])
errors = real - predicted
print(errors)
print(errors ** 2)
print(np.mean(errors ** 2))
```

Why **square** the errors? For the same two reasons as the standard deviation in Module 13. First, squares are never negative, so errors above and below cannot cancel each other out. Second, squaring punishes **big** errors much more than small ones: an error of 3 counts 9 times as much as an error of 1. A line that is a little bit off everywhere beats a line that is perfect in some places and terribly wrong in others.

Two cousins of the MSE are easier to explain to people:

- **RMSE** (root mean squared error): the square root of the MSE. It is in the **same units** as what you predict: "typically about 2 minutes off".
- **MAE** (mean absolute error): the mean of the errors without their signs. "On average, 1.8 minutes off."

## Finding the best line by searching

We could find the best line the same way we found the best threshold in the last lesson: try lots of values for `w` and `b`, and keep the pair with the smallest MSE.

```python run
import numpy as np

km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

best = None
tried = 0
for w in np.arange(0, 6.01, 0.1):
    for b in np.arange(0, 20.01, 0.5):
        loss = np.mean((minutes - (w * km + b)) ** 2)
        tried += 1
        if best is None or loss < best[0]:
            best = (loss, w, b)

loss, w, b = best
print(f"tried {tried} lines; best: w = {w:.1f}, b = {b:.1f}, MSE = {loss:.2f}")
```

It works: about 3.6 minutes per km, plus about 10 minutes to start (waiting for the food, finding a parking space). But it tried 2,501 lines, and it can only find values on its grid (steps of 0.1 and 0.5). With 10 parameters instead of 2, and 50 values to try for each, a grid would need 50¹⁰ lines: about a hundred million billion, which would keep even a very fast computer busy for years. We need something smarter.

## The best line, by formula

For a straight line, mathematicians found a **formula** for the line with the smallest MSE, over 200 years ago. It is called the **least squares** solution. It has two parts.

First, the best line always passes through the "middle" of the data: the point (mean of x, mean of y). So once we know `w`, we get `b` from:

```text
b = mean(y) − w × mean(x)
```

Second, the slope `w` is "how much x and y move together, divided by how much x moves on its own":

```text
w = mean( (x − mean x) × (y − mean y) ) ÷ mean( (x − mean x)² )
```

Let us do it by hand on four points, x = 1, 2, 3, 4 and y = 2, 5, 6, 9:

1. The means: mean x = 2.5, mean y = 5.5.
2. Distances from the means: for x, −1.5, −0.5, 0.5, 1.5; for y, −3.5, −0.5, 0.5, 3.5.
3. Multiply the pairs: 5.25, 0.25, 0.25, 5.25. Their mean is 11 ÷ 4 = 2.75. This is "how much x and y move together" (it is called the **covariance**).
4. Square the x distances: 2.25, 0.25, 0.25, 2.25. Their mean is 5 ÷ 4 = 1.25. This is "how much x moves" (the **variance**, from Module 13).
5. `w` = 2.75 ÷ 1.25 = **2.2**, and `b` = 5.5 − 2.2 × 2.5 = **0**.

So the best line is y = 2.2 × x. In Python, for the deliveries:

```python run
import numpy as np

km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

w = np.mean((km - km.mean()) * (minutes - minutes.mean())) / np.var(km)
b = minutes.mean() - w * km.mean()
print(f"minutes ≈ {w:.2f} × km + {b:.2f}")
print("MSE:", round(np.mean((minutes - (w * km + b)) ** 2), 2))
print("a 6 km delivery: about", round(w * 6 + b), "minutes")
```

The formula gives w ≈ 3.58 and b ≈ 10.03, with an MSE a little smaller than the grid search found, because it is not limited to grid steps. The model has **learned** something we can read and use: each extra kilometre adds about 3.6 minutes.

## How good is the fit? R²

An MSE of 0.32 sounds small, but is it good? It depends on how much the data varies in the first place. **R²** (said "R squared") compares the model with the laziest possible model: always predicting the **mean**, whatever `x` is.

```text
R² = 1 − MSE(model) ÷ MSE(always predicting the mean)
```

- R² = 1: perfect predictions.
- R² = 0: no better than always guessing the mean.
- R² below 0: worse than always guessing the mean!

```python run
import numpy as np

def r2(real, predicted):
    return 1 - np.mean((real - predicted) ** 2) / np.mean((real - real.mean()) ** 2)

y = np.array([3.0, 5.0, 7.0, 9.0])
print(r2(y, np.array([3.1, 4.9, 7.2, 8.8])))
print(r2(y, np.full(4, y.mean())))
```

The first prediction is almost perfect (R² close to 1). The second always predicts the mean, 6, so its R² is exactly 0.

## Several features

The time of a delivery does not only depend on the distance. The weather, the time of day and the number of stairs matter too. A linear model can use **several features**: one weight per feature, all added up, plus the bias:

```text
prediction = w1 × x1 + w2 × x2 + ... + b
```

That is a dot product! If each row of a table `X` is one example and `w` holds one weight per column, all the predictions are `X @ w + b`, from Module 13.

A neat trick: add a column of **ones** to `X`. Its weight then works as the bias, because weight × 1 is just the weight. NumPy's `np.linalg.lstsq` (least squares) finds the best weights for any number of features:

```python run
import numpy as np

rng = np.random.default_rng(1)
n = 60
size = rng.uniform(35, 140, n)                    # m²
age = rng.uniform(0, 50, n)                       # years
price = 2.0 * size - 0.8 * age + 40 + rng.normal(0, 12, n)   # thousands of euros

X = np.column_stack([size, age, np.ones(n)])      # the last column learns the bias
coef, *_ = np.linalg.lstsq(X, price, rcond=None)
print("weights for size and age, then the bias:", coef.round(2))
print("prediction for 80 m², 10 years old:", round(float(np.array([80, 10, 1]) @ coef), 1))
```

This data is **synthetic**: we made it ourselves from a hidden rule (2 per m², −0.8 per year, plus 40) plus random noise, so we can check that the method finds the rule. It does, nearly: about 2 thousand euros more per m², and about 0.8 thousand euros **less** for every year of age, if the other feature stays the same. Being able to read the weights like this is one reason linear models are still so popular.

`coef, *_ = ...` takes the first thing `lstsq` gives back and ignores the rest (the star collects the others, Module 6).

## Common mistakes

**Mixing up the weight and the bias.** The weight is the slope (per unit of x); the bias is the prediction when x is 0.

**Forgetting to square the errors.** The plain mean of the errors can be 0 even for a bad line, because positive and negative errors cancel out.

**Reading a weight without the other features.** In a model with several features, each weight means "if this feature goes up by 1, and the others stay the same".

**Forgetting the column of ones.** Without it, `lstsq` forces the line through zero.

**Trusting the line far outside the data.** The deliveries went up to 9 km. Predicting a 100 km delivery with the same line is a guess, not knowledge.

## Your turn

```exercise
title: Taxi fares
prompt: |
  A taxi charges a starting fee `b` plus `w` euros per kilometre. Write `fares(km, w, b)`, which returns the fare for every distance in the array `km`, rounded to 2 decimals, with no loop.

  Then print the fares for 2, 5 and 12 km with w = 1.80 and b = 2.50: `[ 6.1 11.5 24.1]`
starter: |
  import numpy as np

  def fares(km, w, b):
      return km
solution: |
  import numpy as np

  def fares(km, w, b):
      return np.round(w * km + b, 2)

  print(fares(np.array([2, 5, 12]), 1.80, 2.50))
tests: |
  import numpy as np
  check(np.allclose(fares(np.array([2, 5, 12]), 1.80, 2.50), [6.1, 11.5, 24.1]), "fares([2, 5, 12], 1.80, 2.50) should be [6.1, 11.5, 24.1].")
  check(np.allclose(fares(np.array([0.0]), 1.80, 2.50), [2.5]), "A 0 km ride costs just the starting fee.")
  check(np.allclose(fares(np.array([1.0, 3.0]), 2.0, 0.0), [2.0, 6.0]), "fares should work for any w and b.")
  check(output.strip() == "[ 6.1 11.5 24.1]", "Print the three fares.")
  check("for " not in source, "Use vectorised maths, not a loop.")
hints:
  - "The rule is w * km + b, and it works on the whole array at once."
  - "np.round(..., 2) rounds every fare."
```

```exercise
title: Three ways to measure errors
prompt: |
  Write three functions, each taking an array of real values and an array of predictions:

  - `mse(real, predicted)`: the mean of the squared errors;
  - `rmse(real, predicted)`: the square root of the MSE;
  - `mae(real, predicted)`: the mean of the errors without their signs (`np.abs`).

  Each returns a float. Then print the three for `real = [10, 15, 20]` and `predicted = [12, 14, 17]`, rounded to 2 decimals: `4.67 2.16 2.0`
starter: |
  import numpy as np

  real = np.array([10.0, 15.0, 20.0])
  predicted = np.array([12.0, 14.0, 17.0])
solution: |
  import numpy as np

  real = np.array([10.0, 15.0, 20.0])
  predicted = np.array([12.0, 14.0, 17.0])

  def mse(real, predicted):
      return float(np.mean((real - predicted) ** 2))

  def rmse(real, predicted):
      return float(np.sqrt(mse(real, predicted)))

  def mae(real, predicted):
      return float(np.mean(np.abs(real - predicted)))

  print(round(mse(real, predicted), 2), round(rmse(real, predicted), 2), round(mae(real, predicted), 2))
tests: |
  import numpy as np
  a = np.array([1.0, 2.0])
  b = np.array([2.0, 4.0])
  check(abs(mse(a, b) - 2.5) < 1e-12, "mse([1, 2], [2, 4]) should be (1 + 4) / 2 = 2.5.")
  check(abs(rmse(a, b) - 2.5 ** 0.5) < 1e-12, "rmse is the square root of mse.")
  check(abs(mae(a, b) - 1.5) < 1e-12, "mae([1, 2], [2, 4]) should be (1 + 2) / 2 = 1.5.")
  check(mse(a, a) == 0 and mae(a, a) == 0, "Perfect predictions have no error.")
  check(output.strip() == "4.67 2.16 2.0", "Print the three, rounded: 4.67 2.16 2.0")
hints:
  - "errors = real - predicted. mse: np.mean(errors ** 2)."
  - "rmse: np.sqrt(mse(...)). mae: np.mean(np.abs(errors))."
```

```exercise
title: Fit a line from the formula
prompt: |
  Write three functions:

  - `fit_line(x, y)`, which returns `(w, b)` from the least squares formula;
  - `mse(real, predicted)`;
  - `r2(real, predicted)`.

  Then fit the delivery data in the starter, and print `w` and `b` rounded to 2 decimals, and R² rounded to 3.
starter: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])
solution: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

  def fit_line(x, y):
      w = np.mean((x - x.mean()) * (y - y.mean())) / np.var(x)
      b = y.mean() - w * x.mean()
      return float(w), float(b)

  def mse(real, predicted):
      return float(np.mean((real - predicted) ** 2))

  def r2(real, predicted):
      return 1 - mse(real, predicted) / float(np.mean((real - real.mean()) ** 2))

  w, b = fit_line(km, minutes)
  print(round(w, 2), round(b, 2), round(r2(minutes, w * km + b), 3))
tests: |
  import numpy as np
  w, b = fit_line(km, minutes)
  ref_w, ref_b = np.polyfit(km, minutes, 1)
  check(abs(w - ref_w) < 1e-6 and abs(b - ref_b) < 1e-6, "fit_line should return the least squares slope and intercept.")
  check(abs(mse(np.array([1.0, 2.0]), np.array([2.0, 4.0])) - 2.5) < 1e-12, "mse([1, 2], [2, 4]) should be 2.5.")
  y = np.array([1.0, 2.0, 3.0])
  check(abs(r2(y, y) - 1) < 1e-12 and abs(r2(y, np.full(3, 2.0))) < 1e-12, "r2 is 1 for perfect predictions and 0 for always predicting the mean.")
  w2, b2 = fit_line(np.array([1.0, 2.0, 3.0, 4.0]), np.array([2.0, 5.0, 6.0, 9.0]))
  check(abs(w2 - 2.2) < 1e-9 and abs(b2) < 1e-9, "For the four points worked out by hand, w should be 2.2 and b 0.")
  want = [round(float(ref_w), 2), round(float(ref_b), 2), round(1 - np.mean((minutes - (ref_w * km + ref_b)) ** 2) / np.var(minutes), 3)]
  check(output.split() == [str(v) for v in want], "Print w, b (2 decimals) and R² (3 decimals): " + " ".join(map(str, want)))
  check("polyfit" not in source and "lstsq" not in source, "Use the formula, not polyfit or lstsq.")
hints:
  - "w is the mean of (x − mean x) × (y − mean y), divided by the variance of x, np.var(x)."
  - "b = mean(y) − w × mean(x)."
  - "R² = 1 − MSE(model) ÷ MSE(always predicting the mean)."
```

```exercise
title: Two features with lstsq
prompt: |
  Predict a café's daily takings from the temperature and whether it is a weekend (1) or not (0). Build the table `X` with a column of ones for the bias, fit it with `np.linalg.lstsq`, and set:

  - `coef`: the three learned values (temperature weight, weekend weight, bias);
  - `pred_sat`: the predicted takings for a 24 °C Saturday;
  - `fit_r2`: R² on the data.

  Print `coef` rounded to 1 decimal.
starter: |
  import numpy as np

  temp = np.array([12, 15, 18, 21, 24, 27, 14, 19, 23, 26, 16, 22])
  weekend = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1])
  takings = np.array([410, 455, 480, 520, 560, 590, 610, 680, 720, 760, 470, 700])
solution: |
  import numpy as np

  temp = np.array([12, 15, 18, 21, 24, 27, 14, 19, 23, 26, 16, 22])
  weekend = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1])
  takings = np.array([410, 455, 480, 520, 560, 590, 610, 680, 720, 760, 470, 700])

  X = np.column_stack([temp, weekend, np.ones(len(temp))])
  coef, *_ = np.linalg.lstsq(X, takings, rcond=None)
  pred_sat = float(np.array([24, 1, 1]) @ coef)
  predictions = X @ coef
  fit_r2 = 1 - np.mean((takings - predictions) ** 2) / np.var(takings)
  print(coef.round(1))
tests: |
  import numpy as np
  Xr = np.column_stack([temp, weekend, np.ones(len(temp))])
  ref, *_ = np.linalg.lstsq(Xr, takings, rcond=None)
  check(defined("coef") and np.shape(coef) == (3,) and np.allclose(coef, ref), "coef should be the least squares solution for the columns [temp, weekend, 1].")
  check(defined("pred_sat") and abs(pred_sat - float(np.array([24, 1, 1]) @ ref)) < 1e-6, "pred_sat should be the prediction for 24 °C on a weekend day.")
  pr = Xr @ ref
  check(defined("fit_r2") and abs(fit_r2 - (1 - np.mean((takings - pr) ** 2) / np.var(takings))) < 1e-9 and fit_r2 > 0.95, "fit_r2 should be the R² of the fitted model (about 0.99 here).")
  check(output.strip() == str(ref.round(1)), "Print coef rounded to 1 decimal.")
hints:
  - "X = np.column_stack([temp, weekend, np.ones(len(temp))])"
  - "coef, *_ = np.linalg.lstsq(X, takings, rcond=None)"
  - "Predictions are X @ coef; for one new day, np.array([24, 1, 1]) @ coef."
```

```quiz
- q: "In `prediction = w × x + b`, what does the weight w mean?"
  options:
    - "The prediction when x is 0"
    - "How much the prediction goes up when x goes up by 1"
    - "The error of the model"
  answer: 1
  explain: "w is the slope. b, the bias, is the prediction when x is 0."
- q: "With w = 3 and b = 2, what does `w * np.array([0, 1, 4]) + b` give?"
  options:
    - "`[ 2  5 14]`"
    - "`[ 0  3 12]`"
    - "`[ 5  6  9]`"
  answer: 0
  explain: "3 × 0 + 2 = 2, 3 × 1 + 2 = 5, 3 × 4 + 2 = 14."
- q: "The real values are [5, 1] and the predictions [3, 4]. What is the MSE?"
  options:
    - "`6.5`"
    - "`2.5`"
    - "`-0.5`"
  answer: 0
  explain: "The errors are 2 and −3; their squares are 4 and 9; the mean is 13 ÷ 2 = 6.5."
- q: "Why are errors squared in the MSE?"
  options:
    - "To make the numbers bigger"
    - "So positive and negative errors cannot cancel out, and big errors count much more"
    - "Because NumPy needs it"
  answer: 1
  explain: "Squares are never negative, and an error of 3 counts 9 times as much as an error of 1."
- q: "What does an R² of 0 mean?"
  options:
    - "Perfect predictions"
    - "No better than always predicting the mean"
    - "The model is broken"
  answer: 1
  explain: "R² compares the model with the lazy model that always predicts the mean."
- q: "Why do we add a column of ones to X before using lstsq?"
  options:
    - "To make the table square"
    - "So the bias is learned as an ordinary weight"
    - "To avoid dividing by zero"
  answer: 1
  explain: "A feature that is always 1, times its weight, is just the weight: the bias."
```

## Key ideas

- A straight-line model predicts `w × x + b`: the **weight** (slope) per unit of x, plus the **bias** (the value at x = 0).
- An **error** is the real value minus the prediction. The **MSE** squares the errors and takes their mean; **RMSE** and **MAE** are in the same units as the predictions.
- Training means finding the `w` and `b` with the smallest loss. Searching a grid works but is slow; for a line, the **least squares formula** gives the answer directly.
- **R²** compares the model with always predicting the mean: 1 is perfect, 0 is no better.
- With several features, predictions are `X @ w + b`; a column of ones learns the bias, and `np.linalg.lstsq` finds the weights.

## New words

- **Linear regression**: predicting a number with a weighted sum of features plus a bias.
- **Weight** (slope): how much the prediction changes per unit of a feature.
- **Bias** (intercept): the prediction when every feature is 0.
- **Noise**: random wobble in data that no model can predict.
- **Error** (residual): the real value minus the prediction.
- **MSE / RMSE / MAE**: mean squared error, its square root, and the mean absolute error.
- **Least squares**: the method that finds the line with the smallest squared errors.
- **R²**: a score comparing a model with always predicting the mean.
- **Synthetic data**: data made from a known rule plus noise, used to check methods.
