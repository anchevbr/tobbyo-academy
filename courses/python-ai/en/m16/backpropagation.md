---
title: "Training a network: backpropagation"
status: published
packages: [numpy]
description: How a network finds the slope for every weight at once. The chain rule as a row of gears, passing the blame backwards layer by layer, checking gradients by nudging, and training a real network until it learns.
objectives:
  - "Explain the chain rule with gears, and use it to work out a slope by hand"
  - "Explain backpropagation as passing the error backwards through the layers"
  - "Write the backward pass of a two-layer network, and check it against nudged slopes"
  - "Train a network with gradient descent, starting from small random weights"
---
Imagine a row of three gears. When you turn the first gear once, the second gear turns **3** times. When the second gear turns once, the third turns **2** times. So how many times does the third gear turn when you turn the first one once?

3 × 2 = **6** times. You just multiply along the chain.

That simple idea, called the **chain rule**, is the secret behind how every neural network learns, from the small one you will train in this lesson to the giant models behind AI assistants. The method is called **backpropagation**, and in this lesson you will build it yourself.

## The problem: millions of slopes

In Module 15, gradient descent needed the **slope** of the loss for each parameter: "if I nudge this weight a tiny bit, how much does the loss change?". With one or two weights, we could simply nudge each one and measure. But the network in this module's checkpoint has 1,482 weights. Nudging each one would mean running the whole network almost 3,000 times **for every single step** of training. A large language model has billions of weights. Nudging is hopeless.

Backpropagation works out **all** the slopes with just one extra pass through the network, going **backwards**. Here is the idea behind it.

## The chain rule in numbers

Let us take a tiny chain. A number `a` goes through two steps:

```text
y = 3 × a                 (a gear that multiplies by 3)
loss = (y − 10)²          (how far y is from the target, 10)
```

What is the slope of the loss for `a`, when `a` is 2? Follow the gears:

1. How fast does `y` change when `a` changes? `y = 3a`, so `y` changes **3** times as fast as `a`.
2. How fast does the loss change when `y` changes? For a square, the slope is 2 × (y − 10) (you saw this kind of formula in Module 15). With a = 2, y = 6, so the slope is 2 × (6 − 10) = **−8**.
3. Multiply along the chain: 3 × (−8) = **−24**.

Let us check by nudging:

```python run
def loss(a):
    y = 3 * a
    return (y - 10) ** 2

a = 2.0
nudge = 0.000001
print("by nudging:     ", (loss(a + nudge) - loss(a - nudge)) / (2 * nudge))
print("by the chain rule:", 3 * (2 * (3 * a - 10)))
```

Both give −24. (This nudge goes a little both ways, up and down, and divides by the whole width; it is more accurate than nudging one way only.) The chain rule gave us the slope with one multiplication per step, no nudging needed.

A neural network is just a longer chain: inputs → layer 1 → ReLU → layer 2 → softmax → loss. The slope for a weight in the first layer is the product of all the little "how fast does this change that" steps along the way.

## Passing the blame backwards

Here is another way to picture it. A football team loses 3–0. Who is to blame, and how much? The coach starts from the result and works **backwards**: "the defence let in three goals; the defence was in the wrong place because the midfield lost the ball; the midfield lost the ball because...". Each player's share of the blame is worked out from the blame of the people **after** them in the chain.

Backpropagation does exactly this with the error. It starts at the loss, works out how much each output neuron is to blame, then passes the blame back to the hidden layer, through each weight, then back to the first layer's weights. Each layer's blame is computed from the layer after it, and reused, so nothing is computed twice. That is why it goes **backwards**, and why it is so fast.

## The network and its loss

Here is the network from the last lesson, step by step, with names for every in-between result:

```text
Z1 = X @ W1 + b1        the hidden layer's totals
H  = relu(Z1)           the hidden layer's outputs
Z2 = H @ W2 + b2        the output scores
P  = softmax(Z2)        the probabilities of each class
loss = −mean( log( P[the correct class] ) )
```

The loss is the **cross-entropy**, the many-class version of the log loss from earlier in this module: for each example, take the probability the network gave to the **correct** class, and the more surprised it was (the smaller that probability), the bigger the loss.

To compare the probabilities with the right answers, the labels are written as **one-hot** rows: a row of zeros with a single 1 at the correct class. For three classes, class 2 is `[0, 0, 1]`. NumPy makes them with a neat trick: `np.eye(k)` is the k × k identity matrix (Module 15), and its rows are exactly the one-hot rows:

```python run
import numpy as np

labels = np.array([2, 0, 1, 2])
Y = np.eye(3)[labels]
print(Y)
```

## The backward pass

Now walk back from the loss, one step at a time. `n` is the number of examples:

```text
dZ2 = (P − Y) / n              blame on each output score
dW2 = Hᵀ @ dZ2                 slopes for the output weights
db2 = dZ2 summed over the examples
dH  = dZ2 @ W2ᵀ                blame passed back to the hidden outputs
dZ1 = dH × (Z1 > 0)            through ReLU: only active neurons pass blame back
dW1 = Xᵀ @ dZ1                 slopes for the hidden weights
db1 = dZ1 summed over the examples
```

Each line in words:

1. **`dZ2 = (P − Y) / n`.** The blame on each output score is simply "predicted probability minus the right answer". If the network said 0.9 for the correct class (should be 1), the blame is −0.1, a small push upwards. If it said 0.7 for a wrong class (should be 0), the blame is +0.7, a big push down. It is the same `p − y` you met in logistic regression! (Softmax and cross-entropy fit together so neatly that this is all that is left.)
2. **`dW2 = Hᵀ @ dZ2`.** A weight's slope is "the input that went into it" times "the blame that came out of it", added up over all examples. That is what `Hᵀ @ dZ2` computes, for every weight at once, just like `Xᵀ @ error` in Module 15.
3. **`dH = dZ2 @ W2ᵀ`.** Pass the blame back to the hidden neurons. Each hidden neuron gets blame from every output score, through the weight that connects them. Notice the mirror: going forwards we multiplied by `W2`; going backwards we multiply by `W2ᵀ`.
4. **`dZ1 = dH × (Z1 > 0)`.** Back through ReLU. A neuron that was **off** (its total was negative, so ReLU gave 0) had no effect on the output, so it gets no blame. `(Z1 > 0)` is a mask of the active neurons (Module 13).
5. **`dW1 = Xᵀ @ dZ1`.** The same rule as step 2, for the first layer: input in, times blame out.

Every weight's slope follows the same pattern: **what went in, times the blame that came out**.

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

def forward(X, params):
    W1, b1, W2, b2 = params
    Z1 = X @ W1 + b1
    H = np.maximum(0, Z1)
    P = softmax(H @ W2 + b2)
    return Z1, H, P

def loss(X, Y, params):
    P = forward(X, params)[2]
    return -np.mean(np.log(P[Y == 1]))

def backward(X, Y, params):
    W1, b1, W2, b2 = params
    Z1, H, P = forward(X, params)
    n = len(X)
    dZ2 = (P - Y) / n
    dW2 = H.T @ dZ2
    db2 = dZ2.sum(axis=0)
    dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
    dW1 = X.T @ dZ1
    db1 = dZ1.sum(axis=0)
    return [dW1, db1, dW2, db2]

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (6, 3))
Y = np.eye(2)[rng.integers(0, 2, 6)]
params = [rng.normal(0, 0.5, (3, 4)), np.zeros(4), rng.normal(0, 0.5, (4, 2)), np.zeros(2)]
grads = backward(X, Y, params)
print([g.shape for g in grads])
print("loss:", round(loss(X, Y, params), 4))
```

`P[Y == 1]` picks, from each row of probabilities, the one at the correct class (where the one-hot row has its 1). Notice that every gradient has exactly the same shape as its parameter: one slope per weight.

## Checking the gradients by nudging

Backpropagation code is easy to get slightly wrong, and the nasty part is that a slightly wrong gradient often still trains a little, so the bug hides. The cure: check the slopes against **nudging** on a small network, where nudging every weight is still quick:

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

def forward(X, params):
    Z1 = X @ params[0] + params[1]
    H = np.maximum(0, Z1)
    return Z1, H, softmax(H @ params[2] + params[3])

def loss(X, Y, params):
    return -np.mean(np.log(forward(X, params)[2][Y == 1]))

def backward(X, Y, params):
    Z1, H, P = forward(X, params)
    dZ2 = (P - Y) / len(X)
    dZ1 = (dZ2 @ params[2].T) * (Z1 > 0)
    return [X.T @ dZ1, dZ1.sum(axis=0), H.T @ dZ2, dZ2.sum(axis=0)]

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (6, 3))
Y = np.eye(2)[rng.integers(0, 2, 6)]
params = [rng.normal(0, 0.5, (3, 4)), np.zeros(4), rng.normal(0, 0.5, (4, 2)), np.zeros(2)]
grads = backward(X, Y, params)

nudge = 1e-6
worst = 0.0
for k, p in enumerate(params):
    for position in np.ndindex(p.shape):
        old = p[position]
        p[position] = old + nudge
        up = loss(X, Y, params)
        p[position] = old - nudge
        down = loss(X, Y, params)
        p[position] = old
        nudged_slope = (up - down) / (2 * nudge)
        worst = max(worst, abs(nudged_slope - grads[k][position]))
print(f"biggest difference between backprop and nudging: {worst:.1e}")
```

`np.ndindex(p.shape)` gives every position in an array, one after another, such as (0, 0), (0, 1), and so on. A difference of about 0.00000001 (written 1e-8) or less means the backward pass is right. Nudging is far too slow for training, but it is perfect for **testing** backpropagation.

## Training a network

Now put it all together: start with small random weights, then repeat forward pass, backward pass, step downhill. This data is a **spiral**: two arms that wind around each other, which no straight line could ever separate.

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

rng = np.random.default_rng(2)
n = 200
t = rng.uniform(0.5, 3.5, n)
cls = rng.integers(0, 2, n)
X = np.column_stack([t * np.cos(t + np.pi * cls), t * np.sin(t + np.pi * cls)]) + rng.normal(0, 0.1, (n, 2))
Y = np.eye(2)[cls]

W1, b1 = rng.normal(0, np.sqrt(2 / 2), (2, 32)), np.zeros(32)
W2, b2 = rng.normal(0, np.sqrt(2 / 32), (32, 2)), np.zeros(2)
learning_rate = 0.5
for epoch in range(2001):
    Z1 = X @ W1 + b1
    H = np.maximum(0, Z1)
    P = softmax(H @ W2 + b2)
    if epoch % 500 == 0:
        print(f"epoch {epoch:>4}: loss {-np.mean(np.log(P[Y == 1])):.4f}, accuracy {(P.argmax(axis=1) == cls).mean():.0%}")
    dZ2 = (P - Y) / n
    dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
    W2 -= learning_rate * H.T @ dZ2
    b2 -= learning_rate * dZ2.sum(axis=0)
    W1 -= learning_rate * X.T @ dZ1
    b1 -= learning_rate * dZ1.sum(axis=0)
```

At the start, the random network is no better than guessing. After training, it classifies every point of the spiral correctly: the hidden layer has learned to bend the decision boundary around the arms. Nobody told it how. It learned from examples, one small step downhill at a time.

(`W2 -= ...` is short for `W2 = W2 - ...`, which you met in Module 2.)

Two details make training work in practice:

- **Start with small random weights.** If every weight started at 0, every hidden neuron would compute exactly the same thing, get exactly the same blame, and change in exactly the same way, forever. They would be 32 copies of one neuron. Random starting values make each neuron different. Scaling them by `√(2 ÷ number of inputs)`, called **He initialisation**, keeps the numbers a sensible size as they pass through ReLU layers.
- **Mini-batches.** With a huge dataset, networks do not look at every example before each step. They take a small random **batch** (say 32 to 512 examples), do one step, then take the next batch. Each step is cheaper, and the small amount of randomness often helps.

You will never have to write a backward pass by hand in real work. Libraries such as **PyTorch** and **JAX** work it out automatically for any network you write, which is called **automatic differentiation**. But what they compute is exactly what you just did.

## Common mistakes

**Forgetting to divide by n.** Then the slopes grow with the number of examples, and a learning rate that worked for 10 examples explodes for 10,000.

**Getting a transpose wrong.** Check the shapes: every gradient must have the same shape as its parameter.

**Forgetting the ReLU mask.** Inactive neurons must pass no blame back: multiply by `(Z1 > 0)`.

**Starting every weight at zero.** All the hidden neurons stay identical. Start with small random values.

**Not checking the gradients.** A slightly wrong backward pass can still train a little. Check it against nudging on a small network.

## Your turn

```exercise
title: The chain rule by numbers
prompt: |
  A number `a` passes through three gears: `b = 4 × a`, then `c = b + 2`, then `loss = c²`. Write two functions:

  - `loss(a)`, which follows the three steps;
  - `slope(a)`, which multiplies the three gears' rates: 4 (from b = 4a), 1 (from c = b + 2) and 2 × c (from loss = c²).

  Print `slope(1.5)`, and the nudged slope `(loss(1.5 + 1e-6) − loss(1.5 − 1e-6)) / 2e-6` rounded to 4 decimals: `64.0 64.0`
starter: |
  def loss(a):
      return 0.0

  def slope(a):
      return 0.0
solution: |
  def loss(a):
      b = 4 * a
      c = b + 2
      return c ** 2

  def slope(a):
      b = 4 * a
      c = b + 2
      return 4 * 1 * (2 * c)

  print(slope(1.5), round((loss(1.5 + 1e-6) - loss(1.5 - 1e-6)) / 2e-6, 4))
tests: |
  check(loss(1.5) == 64.0, "loss(1.5): b = 6, c = 8, loss = 64.")
  check(slope(1.5) == 64.0, "slope(1.5): 4 × 1 × (2 × 8) = 64.")
  for a in [-2.0, 0.0, 3.0]:
      nudged = (loss(a + 1e-6) - loss(a - 1e-6)) / 2e-6
      check(abs(slope(a) - nudged) < 1e-4, "slope({}) should match the nudged slope, {:.4f}.".format(a, nudged))
  check(output.strip() == "64.0 64.0", "Print the two slopes.")
hints:
  - "loss: work out b, then c, then return c ** 2."
  - "slope: work out c the same way, then multiply the rates: 4 * 1 * (2 * c)."
```

```exercise
title: One-hot labels
prompt: |
  Write `one_hot(labels, n_classes)`, which returns a float array with one row per label: zeros everywhere except a 1 at the label's position. Use `np.eye`. Then write `correct_probs(P, Y)`, which returns, for each row, the probability at the correct class, using `P[Y == 1]`.

  Print `one_hot(np.array([2, 0]), 3)` and `correct_probs(...)` for the starter's `P` and labels `[1, 0]`: `[0.7 0.6]`
starter: |
  import numpy as np

  P = np.array([[0.2, 0.7, 0.1],
                [0.6, 0.3, 0.1]])

  def one_hot(labels, n_classes):
      return np.zeros((len(labels), n_classes))

  def correct_probs(P, Y):
      return P[:, 0]
solution: |
  import numpy as np

  P = np.array([[0.2, 0.7, 0.1],
                [0.6, 0.3, 0.1]])

  def one_hot(labels, n_classes):
      return np.eye(n_classes)[labels]

  def correct_probs(P, Y):
      return P[Y == 1]

  print(one_hot(np.array([2, 0]), 3))
  print(correct_probs(P, one_hot(np.array([1, 0]), 3)))
tests: |
  import numpy as np
  check(np.array_equal(one_hot(np.array([2, 0]), 3), [[0, 0, 1], [1, 0, 0]]), "one_hot([2, 0], 3) should be [[0 0 1] [1 0 0]].")
  check(one_hot(np.array([1]), 4).shape == (1, 4), "one_hot should have one column per class.")
  check(np.allclose(correct_probs(P, one_hot(np.array([1, 0]), 3)), [0.7, 0.6]), "correct_probs should pick 0.7 and 0.6.")
  check(np.allclose(correct_probs(P, one_hot(np.array([2, 2]), 3)), [0.1, 0.1]), "correct_probs should follow the labels.")
  check(output_lines[-1] == "[0.7 0.6]", "Print the correct probabilities last.")
hints:
  - "np.eye(n_classes) has one one-hot row per class; index it with the labels."
  - "Y == 1 is a mask with exactly one True per row."
```

```exercise
title: Gradients that pass the check
prompt: |
  Write `backward(X, Y, params)` for the two-layer network of this lesson (ReLU hidden layer, softmax output, mean cross-entropy loss). It returns the gradients `[dW1, db1, dW2, db2]`. `forward` and `loss` are given. The checks compare your gradients with nudged slopes on random networks.
starter: |
  import numpy as np

  def softmax(s):
      e = np.exp(s - s.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)

  def forward(X, params):
      W1, b1, W2, b2 = params
      Z1 = X @ W1 + b1
      H = np.maximum(0, Z1)
      P = softmax(H @ W2 + b2)
      return Z1, H, P

  def loss(X, Y, params):
      return -np.mean(np.log(forward(X, params)[2][Y == 1]))

  def backward(X, Y, params):
      pass
solution: |
  import numpy as np

  def softmax(s):
      e = np.exp(s - s.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)

  def forward(X, params):
      W1, b1, W2, b2 = params
      Z1 = X @ W1 + b1
      H = np.maximum(0, Z1)
      P = softmax(H @ W2 + b2)
      return Z1, H, P

  def loss(X, Y, params):
      return -np.mean(np.log(forward(X, params)[2][Y == 1]))

  def backward(X, Y, params):
      W1, b1, W2, b2 = params
      Z1, H, P = forward(X, params)
      dZ2 = (P - Y) / len(X)
      dW2 = H.T @ dZ2
      db2 = dZ2.sum(axis=0)
      dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
      dW1 = X.T @ dZ1
      db1 = dZ1.sum(axis=0)
      return [dW1, db1, dW2, db2]
tests: |
  import numpy as np
  for seed in (0, 1, 2):
      rng = np.random.default_rng(seed)
      X = rng.normal(0, 1, (7, 4))
      Y = np.eye(3)[rng.integers(0, 3, 7)]
      params = [rng.normal(0, 0.6, (4, 5)), rng.normal(0, 0.1, 5), rng.normal(0, 0.6, (5, 3)), rng.normal(0, 0.1, 3)]
      grads = backward(X, Y, params)
      check(isinstance(grads, (list, tuple)) and len(grads) == 4 and all(np.shape(g) == p.shape for g, p in zip(grads, params)), "backward should return four gradients with the same shapes as W1, b1, W2 and b2.")
      worst = 0.0
      for k, p in enumerate(params):
          for idx in np.ndindex(p.shape):
              old = p[idx]
              p[idx] = old + 1e-6
              up = loss(X, Y, params)
              p[idx] = old - 1e-6
              down = loss(X, Y, params)
              p[idx] = old
              worst = max(worst, abs((up - down) / 2e-6 - grads[k][idx]))
      check(worst < 1e-6, "Your gradients differ from the nudged slopes by up to {:.1e} (seed {}).".format(worst, seed))
hints:
  - "Start from dZ2 = (P - Y) / n, where n is the number of examples."
  - "dW2 = H.T @ dZ2, and db2 is dZ2 summed over axis 0."
  - "Back through layer 2: dZ2 @ W2.T; back through ReLU: multiply by (Z1 > 0)."
```

```exercise
title: Learn XOR
prompt: |
  In the last lesson you set XOR's weights by hand. Now let a network **learn** them. Train a network with 2 inputs, 8 hidden ReLU neurons and 2 softmax outputs on the four XOR examples, with full-batch gradient descent:

  - make the weights inside `train_xor` with `rng = np.random.default_rng(0)`: first `W1 = rng.normal(0, 1, (2, 8))`, then `W2 = rng.normal(0, 1, (8, 2))`, with zero biases;
  - use `learning_rate = 0.5` for 2000 epochs.

  `train_xor()` returns the trained `[W1, b1, W2, b2]`. Print the predicted classes for the four inputs: `[0 1 1 0]`
starter: |
  import numpy as np

  X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
  y = np.array([0, 1, 1, 0])
  Y = np.eye(2)[y]

  def softmax(s):
      e = np.exp(s - s.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)
solution: |
  import numpy as np

  X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
  y = np.array([0, 1, 1, 0])
  Y = np.eye(2)[y]

  def softmax(s):
      e = np.exp(s - s.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)

  def train_xor(learning_rate=0.5, epochs=2000):
      rng = np.random.default_rng(0)
      W1, b1 = rng.normal(0, 1, (2, 8)), np.zeros(8)
      W2, b2 = rng.normal(0, 1, (8, 2)), np.zeros(2)
      for _ in range(epochs):
          Z1 = X @ W1 + b1
          H = np.maximum(0, Z1)
          P = softmax(H @ W2 + b2)
          dZ2 = (P - Y) / len(X)
          dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
          W2 -= learning_rate * H.T @ dZ2
          b2 -= learning_rate * dZ2.sum(axis=0)
          W1 -= learning_rate * X.T @ dZ1
          b1 -= learning_rate * dZ1.sum(axis=0)
      return [W1, b1, W2, b2]

  W1, b1, W2, b2 = train_xor()
  print(softmax(np.maximum(0, X @ W1 + b1) @ W2 + b2).argmax(axis=1))
tests: |
  import numpy as np
  W1, b1, W2, b2 = train_xor()
  P = softmax(np.maximum(0, X @ W1 + b1) @ W2 + b2)
  check(np.shape(W1) == (2, 8) and np.shape(W2) == (8, 2), "W1 should be (2, 8) and W2 (8, 2).")
  check(list(P.argmax(axis=1)) == [0, 1, 1, 0], "The trained network should classify XOR correctly: [0 1 1 0].")
  check(P[np.arange(4), y].min() > 0.9, "After 2000 epochs, the network should be confident on all four examples.")
  check(output.strip() == "[0 1 1 0]", "Print the predicted classes.")
hints:
  - "Reuse the training loop from the spiral example: forward pass, dZ2, dZ1, then update all four parameters."
  - "Make the weights from np.random.default_rng(0) inside train_xor, W1 first and then W2."
```

```quiz
- q: "Gear A turns gear B 5 times as fast, and gear B turns gear C 2 times as fast. How fast does A turn C?"
  options:
    - "7 times"
    - "10 times"
    - "2.5 times"
  answer: 1
  explain: "The chain rule: multiply along the chain, 5 × 2 = 10."
- q: "What does backpropagation compute?"
  options:
    - "The predictions of the network"
    - "The slope of the loss for every weight, by passing the error backwards with the chain rule"
    - "The best learning rate"
  answer: 1
  explain: "It works out all the gradients in one backward pass, reusing each layer's results."
- q: "Why does backpropagation go from the loss backwards?"
  options:
    - "Because the first layer is the hardest"
    - "Each layer's blame depends on the blame of the layer after it, so going backwards reuses those results"
    - "It is just a tradition"
  answer: 1
  explain: "The chain rule multiplies along the chain; going backwards computes each product once."
- q: "During the backward pass, a hidden ReLU neuron's total was negative. How much blame does it pass back?"
  options:
    - "None: it gave 0 and had no effect on the output"
    - "All of it"
    - "Half of it"
  answer: 0
  explain: "The mask (Z1 > 0) blocks the gradient for inactive neurons."
- q: "Why not start all the weights at zero?"
  options:
    - "NumPy does not allow zeros"
    - "Every hidden neuron would compute and learn exactly the same thing; random values make them different"
    - "Training would be too fast"
  answer: 1
  explain: "Identical neurons get identical gradients and stay identical forever."
- q: "What is a gradient check used for?"
  options:
    - "Training big networks quickly"
    - "Testing that a backward pass gives the right slopes, by comparing with nudging"
    - "Choosing the number of layers"
  answer: 1
  explain: "Nudging is slow but reliable: perfect for testing backpropagation code."
```

## Key ideas

- The **chain rule**: when steps are chained, their rates of change **multiply**, like gears.
- **Backpropagation** works out the slope of the loss for every weight in one backward pass, passing the blame from the loss back through the layers.
- For softmax with cross-entropy, the blame on the output scores is `(P − Y) / n`. Each weight's slope is "what went in" times "the blame that came out": `Hᵀ @ dZ2`, `Xᵀ @ dZ1`. ReLU passes blame only through active neurons.
- Labels for many classes are written as **one-hot** rows: `np.eye(k)[labels]`.
- Check a backward pass against **nudged** slopes on a small network.
- Training repeats forward pass, backward pass and a gradient descent step, starting from small **random** weights.

## New words

- **Chain rule**: the rule that the rates of change along a chain of steps multiply together.
- **Backpropagation**: working out every weight's slope by passing the error backwards through the network.
- **Forward pass / backward pass**: computing the outputs from the inputs / computing the slopes from the loss back to the inputs.
- **Cross-entropy**: the loss for many classes: minus the log of the probability given to the correct class.
- **One-hot**: a row of zeros with a single 1 marking a class.
- **Gradient check**: testing gradients by comparing them with nudged slopes.
- **He initialisation**: starting weights as small random numbers scaled by √(2 ÷ inputs).
- **Mini-batch**: a small random group of examples used for one training step.
- **Automatic differentiation**: libraries working out the backward pass for you.
