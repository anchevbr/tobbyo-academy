---
title: Gradient descent
status: published
packages: [numpy]
description: The search method behind nearly all of modern AI. Picture the loss as a valley, feel the slope by nudging a parameter, step downhill, choose a learning rate, train weights and a bias together, and scale your features.
objectives:
  - "Picture the loss as a landscape, and explain what the slope (gradient) tells you"
  - "Measure a slope by nudging a parameter, and compare it with the formula for the MSE"
  - "Train a model step by step with w ← w − learning rate × slope, and choose a sensible learning rate"
  - "Train many weights at once with vectorised gradients, and explain why features must be scaled"
---
Imagine you are standing on a hillside in thick fog. You want to get down to the bottom of the valley, but you cannot see more than a step ahead. What do you do?

You feel the ground with your feet. If it slopes down to your left, you take a step to the left. Then you feel again, and take another step. Steep ground means you are still far from the bottom; flat ground means you are nearly there. Step by step, without ever seeing the valley, you reach the bottom.

That is **gradient descent**, the search method behind nearly all of modern machine learning, including the neural networks you will build in Module 16 and the language models behind AI assistants. In the last lesson, a formula found the best straight line. But almost no other model has such a formula. For those, training means walking downhill in the fog, one careful step at a time.

## The loss as a landscape

Let us start with the simplest possible model, with just one parameter and no bias: `prediction = w × x`. Here are four examples where y is roughly twice x:

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

def loss(w):
    return np.mean((w * x - y) ** 2)

for w in [0, 1, 1.5, 2, 2.5, 3, 4]:
    print(f"w = {w:<4} loss = {loss(w):7.3f}")
```

Look at the losses: big at w = 0, falling to almost nothing at w = 2, then climbing again. If you drew them, they would make a valley, shaped like a bowl. This valley is the **loss landscape**. Each value of `w` is a place on the hillside, and the loss is how high up you are. Training means finding the bottom of the valley.

With one parameter we could just try lots of values, as in the last lesson. But a neural network can have millions of parameters, and then the landscape has millions of directions. Trying everything is impossible. We need to feel our way down.

## Feeling the slope

How can a program "feel" which way is downhill? By taking a tiny step and seeing what happens. Move `w` by a tiny amount, say 0.001, and look at how much the loss changes:

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

def loss(w):
    return np.mean((w * x - y) ** 2)

for w in [1.0, 3.0]:
    nudge = 0.001
    slope = (loss(w + nudge) - loss(w)) / nudge
    print(f"at w = {w}: slope = {slope:.2f}")
```

The **slope** is "how much the loss goes up for each unit you move `w`":

- At w = 1, the slope is about **−14.8**: moving `w` up makes the loss go **down**. Downhill is to the right, so `w` should **grow**.
- At w = 3, the slope is about **+15.2**: moving `w` up makes the loss go **up**. Downhill is to the left, so `w` should **shrink**.

The slope tells us two things: its **sign** says which way is uphill, and its **size** says how steep it is. In maths, the slope of the loss is called the **gradient**. (With many parameters, the gradient is a list of slopes, one for each parameter.)

## One step downhill

The rule of gradient descent is one line:

```text
w ← w − learning_rate × slope
```

Why **minus**? Because the slope points **uphill**, and we want to go down. If the slope is negative (downhill to the right), subtracting a negative number makes `w` bigger: we step right. If the slope is positive, we step left. Either way, we go downhill.

The **learning rate** is a small number that decides how big the steps are. Notice that the step is also bigger when the slope is steeper: far from the bottom we take big steps, and close to it, where the ground is nearly flat, we take small, careful ones.

## The slope without nudging

Nudging works, but it is slow when there are millions of parameters, because each one needs its own nudge. For the MSE, there is a short formula for the slope:

```text
slope = mean( 2 × error × x )      where error = w × x − y
```

Where does it come from? Think about what happens to one example when `w` grows by a tiny amount `d`:

1. Its prediction, `w × x`, grows by `x × d`.
2. So its error grows by `x × d` too.
3. Its squared error, `error²`, then grows by about `2 × error × x × d`. (For example, if the error grows from 5 to 5.01, the square grows from 25 to 25.1001: about 2 × 5 × 0.01 = 0.1.)
4. Divide by `d` to get "per unit of w", and take the mean over all the examples: `mean(2 × error × x)`.

Let us check the formula against the nudging:

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

def loss(w):
    return np.mean((w * x - y) ** 2)

for w in [1.0, 3.0]:
    nudged = (loss(w + 0.001) - loss(w)) / 0.001
    formula = np.mean(2 * (w * x - y) * x)
    print(f"w = {w}: nudging {nudged:.2f}, formula {formula:.2f}")
```

Almost exactly the same. (The tiny difference is because a nudge of 0.001 is small, but not infinitely small.) Working out formulas like this is a part of maths called **calculus**. Machine learning libraries work them out automatically, for any model, which is a big part of what makes them so useful.

## Training, step by step

Now put it all together. Start somewhere (w = 0), and repeat: work out the slope, take a step downhill.

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

w = 0.0
learning_rate = 0.05
for step in range(1, 31):
    error = w * x - y
    slope = np.mean(2 * error * x)
    w = w - learning_rate * slope
    if step in (1, 2, 3, 5, 10, 30):
        print(f"step {step:>2}: w = {w:.3f}, loss = {np.mean((w * x - y) ** 2):.3f}")
```

Watch `w` walk downhill: 1.49 after one step, 1.87 after two, then settling at about 1.99, where the loss stops falling. That is the bottom of the valley: the model has **learned** that y is about 2 × x.

## The learning rate: not too small, not too big

The learning rate is a setting you choose before training. Watch what happens with three different values, all for 30 steps:

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.2, 7.8])

for learning_rate in [0.001, 0.05, 0.16]:
    w = 0.0
    for _ in range(30):
        w = w - learning_rate * np.mean(2 * (w * x - y) * x)
    print(f"learning rate {learning_rate}: w after 30 steps = {w:.3f}")
```

- **Too small** (0.001): tiny steps. After 30 steps, `w` is only about 0.73, still far up the hillside. It would get there eventually, but very slowly.
- **Just right** (0.05): it reaches the bottom, about 1.99, in a few steps.
- **Too big** (0.16): each step **jumps right over** the valley, landing higher up on the other side, where the slope is even steeper, so the next jump is even bigger. The loss gets worse and worse, and `w` flies off to a huge number. This is called **diverging**.

So if your loss jumps around and grows bigger with every step, the most likely cause is a learning rate that is too big. Try one ten times smaller. Choosing a good learning rate is part of every training job, even for the biggest AI models.

## A weight and a bias together

A real straight line needs a bias as well: `prediction = w × x + b`. Now the landscape has **two** directions, so we need two slopes, one for each parameter. Using the same nudging idea, the slope for `b` is `mean(2 × error)`, because when `b` grows by `d`, every prediction grows by exactly `d`.

Each step updates **both** parameters, using slopes worked out from the **same** errors:

```python run
import numpy as np

km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

w, b = 0.0, 0.0
learning_rate = 0.01
for epoch in range(2000):
    error = w * km + b - minutes
    slope_w = np.mean(2 * error * km)
    slope_b = np.mean(2 * error)
    w = w - learning_rate * slope_w
    b = b - learning_rate * slope_b
print(f"minutes ≈ {w:.2f} × km + {b:.2f}")
```

After 2,000 steps, gradient descent finds the same line as the least squares formula in the last lesson: about 3.58 minutes per km, plus about 10 minutes. One pass over all the training examples is called an **epoch**, so this trained for 2,000 epochs.

## Many weights at once

With several features, each weight needs its own slope. The slope for weight number j is `mean(2 × error × x_j)`: the same formula, with that feature's column. NumPy can work out **all** of them in one go with a matrix multiplication (Module 13). If `X` has one row per example and one column per feature:

```text
error = X @ w + b − y
slopes for w = 2 / n × (Xᵀ @ error)
slope for b  = 2 × mean(error)
```

`Xᵀ @ error` (`X.T` is the transpose) multiplies every feature's column by the errors and adds them up, for every feature at once. The same code works for 2 features or 2,000:

```python run
import numpy as np

rng = np.random.default_rng(3)
n = 200
X = rng.uniform(0, 1, (n, 2))
y = X @ np.array([3.0, -2.0]) + 1.0 + rng.normal(0, 0.1, n)   # hidden rule: 3, -2 and 1

w = np.zeros(2)
b = 0.0
learning_rate = 0.5
for epoch in range(500):
    error = X @ w + b - y
    w = w - learning_rate * 2 / n * (X.T @ error)
    b = b - learning_rate * 2 * error.mean()
print("learned w:", w.round(2), "b:", round(b, 2))
```

It finds the hidden rule: weights of about 3 and −2, and a bias of about 1.

## Scale your features

There is a catch. Imagine predicting flat prices from two features: the size in m² (numbers around 100) and the distance to the nearest station in km (numbers around 1). The slope for the size weight is multiplied by numbers around 100, and the slope for the distance weight by numbers around 1. So the landscape is **squashed**: extremely steep in one direction and nearly flat in the other, like a long, narrow canyon. A learning rate small enough not to fly off in the steep direction is far too small to make progress in the flat one.

The fix is to put every feature on the same scale before training. **Standardising** (from Module 13: z-scores) subtracts each column's mean and divides by its standard deviation, so every feature ends up with a mean of 0 and a standard deviation of 1:

```python run
import numpy as np

size = np.array([45.0, 62, 80, 95, 120, 140])
km_to_station = np.array([0.3, 1.2, 0.5, 2.0, 0.8, 3.1])
X = np.column_stack([size, km_to_station])

mean = X.mean(axis=0)
std = X.std(axis=0)
X_scaled = (X - mean) / std
print(X_scaled.round(2))
print(X_scaled.mean(axis=0).round(6), X_scaled.std(axis=0))
```

Now the canyon becomes a round bowl, and one learning rate suits every weight.

One important rule: **keep the `mean` and `std`**. When you later predict for a new flat, you must scale its features with the **same** numbers you used for training. The weights only make sense on that scale.

## Common mistakes

**Adding the slope instead of subtracting it.** That walks uphill, and the loss grows.

**A learning rate that is too big.** The loss jumps around and grows. Make it smaller.

**A learning rate that is too small.** The loss falls, but painfully slowly. Make it bigger, or train for more epochs.

**Updating `w` before working out `b`'s slope.** Work out both slopes from the same errors, then update both.

**Forgetting to scale, or scaling new data differently.** Standardise the features with the training mean and standard deviation, and use those same numbers for every new example.

## Your turn

```exercise
title: Feel the slope
prompt: |
  Write `slope(loss, w, nudge=0.0001)`. `loss` is a function of one number. Return the slope of `loss` at `w`, measured by nudging: (loss(w + nudge) − loss(w)) ÷ nudge.

  Test it on `bowl(w) = (w − 3) ** 2`, a valley with its bottom at 3. Print the slope at w = 1 and at w = 5, rounded to 2 decimals: `-4.0 4.0`
starter: |
  def bowl(w):
      return (w - 3) ** 2

  def slope(loss, w, nudge=0.0001):
      return 0
solution: |
  def bowl(w):
      return (w - 3) ** 2

  def slope(loss, w, nudge=0.0001):
      return (loss(w + nudge) - loss(w)) / nudge

  print(round(slope(bowl, 1), 2), round(slope(bowl, 5), 2))
tests: |
  check(abs(slope(bowl, 1) - (-4)) < 0.01, "At w = 1 the slope of bowl should be about -4 (downhill to the right).")
  check(abs(slope(bowl, 5) - 4) < 0.01, "At w = 5 the slope should be about +4 (downhill to the left).")
  check(abs(slope(bowl, 3)) < 0.01, "At the bottom, w = 3, the slope should be about 0.")
  def line(w):
      return 7 * w + 1
  check(abs(slope(line, 10) - 7) < 1e-6, "The slope of 7w + 1 is 7 everywhere.")
  check(output.strip() == "-4.0 4.0", "Print the two slopes, rounded: -4.0 4.0")
hints:
  - "Call loss twice: once at w + nudge and once at w."
  - "return (loss(w + nudge) - loss(w)) / nudge"
```

```exercise
title: Walk down the bowl
prompt: |
  Write `descend(start, learning_rate, steps)`. Starting at `w = start`, it repeats `steps` times: `w = w - learning_rate * slope`, where the slope of the bowl `(w − 3)²` is exactly `2 × (w − 3)`. It returns the list of every `w` it visits, including the start.

  Print the last `w` of `descend(0, 0.1, 50)`, rounded to 3 decimals (it should be very close to 3), and then `descend(0, 1.1, 5)` rounded to 1 decimal, to see a learning rate that is too big.
starter: |
  def descend(start, learning_rate, steps):
      return [start]
solution: |
  def descend(start, learning_rate, steps):
      w = start
      visited = [w]
      for _ in range(steps):
          w = w - learning_rate * 2 * (w - 3)
          visited.append(w)
      return visited

  print(round(descend(0, 0.1, 50)[-1], 3))
  print([round(w, 1) for w in descend(0, 1.1, 5)])
tests: |
  path = descend(0, 0.1, 50)
  check(len(path) == 51 and path[0] == 0, "descend should return the start plus one w per step: 51 values.")
  check(abs(path[1] - 0.6) < 1e-9, "The first step from 0 with learning rate 0.1: 0 - 0.1 × 2 × (0 - 3) = 0.6.")
  check(abs(path[-1] - 3) < 0.001, "After 50 steps, w should be very close to 3.")
  wild = descend(0, 1.1, 5)
  check(abs(wild[-1]) > 10, "With a learning rate of 1.1, each step overshoots further: w should end far from 3.")
  check(output_lines[0] == "3.0", "Print the last w of descend(0, 0.1, 50), rounded to 3 decimals.")
hints:
  - "Start with w = start and a list holding it."
  - "Each step: w = w - learning_rate * 2 * (w - 3), then append w."
```

```exercise
title: Train a line with gradient descent
prompt: |
  Write `train(x, y, learning_rate=0.01, epochs=2000)`, which learns `w` and `b` for `prediction = w × x + b` by gradient descent on the MSE, starting from `w = 0` and `b = 0`, and returns `(w, b)`. Use the slopes `mean(2 × error × x)` for `w` and `mean(2 × error)` for `b`, where `error = w × x + b − y`, and update both in every epoch.

  Train it on the delivery data, and print `w` and `b` rounded to 2 decimals. They should match the least squares answer to within 0.01.
starter: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

  def train(x, y, learning_rate=0.01, epochs=2000):
      pass
solution: |
  import numpy as np

  km = np.array([1.2, 2.5, 3.1, 4.0, 5.2, 6.8, 7.5, 9.0])
  minutes = np.array([14, 19, 22, 24, 29, 34, 36, 43])

  def train(x, y, learning_rate=0.01, epochs=2000):
      w, b = 0.0, 0.0
      for _ in range(epochs):
          error = w * x + b - y
          slope_w = np.mean(2 * error * x)
          slope_b = np.mean(2 * error)
          w = w - learning_rate * slope_w
          b = b - learning_rate * slope_b
      return float(w), float(b)

  w, b = train(km, minutes)
  print(round(w, 2), round(b, 2))
tests: |
  import numpy as np
  w, b = train(km, minutes)
  ref_w, ref_b = np.polyfit(km, minutes, 1)
  check(abs(w - ref_w) < 0.01 and abs(b - ref_b) < 0.01, "After 2000 epochs, w and b should be within 0.01 of the least squares answer ({:.2f}, {:.2f}).".format(ref_w, ref_b))
  w2, b2 = train(np.array([0.0, 1.0, 2.0]), np.array([1.0, 3.0, 5.0]), learning_rate=0.1, epochs=3000)
  check(abs(w2 - 2) < 1e-3 and abs(b2 - 1) < 1e-3, "On y = 2x + 1, training should find w = 2 and b = 1.")
  w0, b0 = train(km, minutes, epochs=0)
  check((w0, b0) == (0.0, 0.0), "With 0 epochs, w and b stay at 0.")
  check("polyfit" not in source and "lstsq" not in source, "Train with gradient descent, not a formula.")
hints:
  - "Inside the loop: work out the error, then both slopes, then update w and b."
  - "Work out both slopes from the same error before changing w or b."
```

```exercise
title: Scaled features, vectorised
prompt: |
  Write `fit(X, y, learning_rate=0.1, epochs=1000)`, which:

  1. standardises the columns of `X`, keeping their means and standard deviations;
  2. trains `w` (one weight per column) and `b` by vectorised gradient descent on the MSE, starting from zeros;
  3. returns a function `predict(X_new)`, which scales `X_new` with the **kept** means and standard deviations and returns `X_scaled @ w + b`.

  Fit the flat data (size in m², age in years → price in thousands of euros), and print the predicted price of an 85 m² flat that is 12 years old, rounded to 1 decimal.
starter: |
  import numpy as np

  X = np.array([[45, 30], [62, 12], [80, 25], [95, 5], [120, 40], [140, 8], [70, 18], [110, 15]], dtype=float)
  y = np.array([118.0, 172.0, 182.0, 231.0, 226.0, 314.0, 165.0, 247.0])

  def fit(X, y, learning_rate=0.1, epochs=1000):
      pass
solution: |
  import numpy as np

  X = np.array([[45, 30], [62, 12], [80, 25], [95, 5], [120, 40], [140, 8], [70, 18], [110, 15]], dtype=float)
  y = np.array([118.0, 172.0, 182.0, 231.0, 226.0, 314.0, 165.0, 247.0])

  def fit(X, y, learning_rate=0.1, epochs=1000):
      mean = X.mean(axis=0)
      std = X.std(axis=0)
      X_scaled = (X - mean) / std
      n = len(y)
      w = np.zeros(X.shape[1])
      b = 0.0
      for _ in range(epochs):
          error = X_scaled @ w + b - y
          w = w - learning_rate * 2 / n * (X_scaled.T @ error)
          b = b - learning_rate * 2 * error.mean()

      def predict(X_new):
          return ((np.asarray(X_new, dtype=float) - mean) / std) @ w + b
      return predict

  predict = fit(X, y)
  print(round(float(predict(np.array([[85, 12]]))[0]), 1))
tests: |
  import numpy as np
  p = fit(X, y)
  A = np.column_stack([X, np.ones(len(y))])
  coef, *_ = np.linalg.lstsq(A, y, rcond=None)
  new = np.array([[85.0, 12.0], [50.0, 35.0]])
  check(np.allclose(p(new), np.column_stack([new, np.ones(2)]) @ coef, atol=0.05), "fit should reach the least squares predictions (within 0.05).")
  check(np.allclose(p(X), A @ coef, atol=0.05), "Predictions on the training data should match least squares too.")
  want = round(float(np.array([85, 12, 1.0]) @ coef), 1)
  check(abs(float(output.strip()) - want) <= 0.1, "Print the prediction for 85 m² and 12 years: about {}.".format(want))
  check("lstsq" not in (source.split("def fit")[1] if "def fit" in source else "lstsq"), "Train with gradient descent inside fit.")
hints:
  - "Standardise with (X - mean) / std, and keep mean and std for predict."
  - "Slopes: 2 / n * (X_scaled.T @ error) for the weights, 2 * error.mean() for the bias."
  - "Define predict inside fit, so it remembers mean, std, w and b (Module 6), and return it."
```

```quiz
- q: "What does one step of gradient descent do?"
  options:
    - "Tries every possible value of the parameters"
    - "Moves each parameter a little in the direction that makes the loss smaller"
    - "Adds more training data"
  answer: 1
  explain: "It works out the slope and steps downhill: parameter − learning rate × slope."
- q: "At the current w, the slope of the loss is −6. Which way should w move?"
  options:
    - "Up: a negative slope means the loss falls when w grows"
    - "Down: always move w towards zero"
    - "It should not move"
  answer: 0
  explain: "w − learning rate × (−6) makes w bigger, which is downhill."
- q: "During training, the loss jumps around and gets bigger with every step. What is the most likely cause?"
  options:
    - "Too many examples"
    - "The learning rate is too big, so each step overshoots the valley"
    - "The data is sorted"
  answer: 1
  explain: "Overshooting steps land higher on the other side each time, and the parameters fly off."
- q: "What is an epoch?"
  options:
    - "One pass over all the training examples"
    - "One parameter"
    - "The size of each step"
  answer: 0
  explain: "Training usually runs for many epochs."
- q: "Why do we standardise the features before gradient descent?"
  options:
    - "To make the numbers look tidier"
    - "So every feature is on the same scale, and one learning rate suits every weight"
    - "Because NumPy cannot handle big numbers"
  answer: 1
  explain: "Features on very different scales squash the loss landscape into a narrow canyon."
- q: "After standardising the training features, how must new inputs be scaled?"
  options:
    - "With their own mean and standard deviation"
    - "With the mean and standard deviation of the training data"
    - "They should not be scaled"
  answer: 1
  explain: "The weights only make sense on the scale the model was trained on."
```

## Key ideas

- The **loss landscape** shows the loss for every value of the parameters; training looks for its lowest point.
- The **slope** (gradient) says which way is uphill and how steep it is. Measure it by nudging, or with a formula: for the MSE, `mean(2 × error × x)` for a weight and `mean(2 × error)` for the bias.
- **Gradient descent** repeats `parameter ← parameter − learning rate × slope`, stepping downhill.
- The **learning rate** sets the step size: too small is slow, too big **diverges**.
- With many features, `2 / n × (Xᵀ @ error)` gives every weight's slope at once. One pass over the data is an **epoch**.
- **Standardise** features so one learning rate suits every weight, and scale new data with the training mean and standard deviation.

## New words

- **Gradient descent**: training by repeatedly stepping downhill on the loss.
- **Loss landscape**: the loss for every possible value of the parameters, pictured as hills and valleys.
- **Slope / gradient**: how much the loss changes per unit change of a parameter; the gradient lists the slopes for all parameters.
- **Learning rate**: the number that sets how big each step is.
- **Diverge**: when training goes wrong and the loss grows instead of shrinking.
- **Epoch**: one pass over all the training examples.
- **Calculus**: the part of maths that works out slopes exactly.
- **Standardise**: subtract the mean and divide by the standard deviation.
