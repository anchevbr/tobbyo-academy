---
title: "Training a network: backpropagation"
status: published
packages: [numpy]
description: Train a neural network from scratch, computing every gradient with the chain rule (backpropagation), checking it numerically, and watching a two-layer network learn a non-linear boundary.
objectives:
  - "Explain backpropagation as the chain rule applied layer by layer, from the loss backwards"
  - "Implement the forward and backward pass of a two-layer network in NumPy"
  - "Verify gradients numerically and train a network with gradient descent"
---
In the last lesson you set XOR's weights by hand. Real networks have thousands to billions of weights, set by gradient descent. Gradient descent needs the gradient of the loss with respect to **every** weight, and **backpropagation** is the algorithm that computes them all efficiently. It is the engine of deep learning, and it fits on one screen.

## The chain rule, informally

If changing `a` by a small amount changes `b` three times as much, and changing `b` changes the loss twice as much, then changing `a` changes the loss 3 × 2 = 6 times as much. That multiplication along a chain of dependencies is the **chain rule**. A network is a long chain (input → layer 1 → activation → layer 2 → softmax → loss), so the gradient for an early weight is a product of local effects along the way. Backpropagation computes those products starting from the loss and moving **backwards**, reusing each intermediate result.

## The network and its loss

```text
Z1 = X @ W1 + b1        H = relu(Z1)
Z2 = H @ W2 + b2        P = softmax(Z2)
loss = −mean over examples of log(P[correct class])        (cross-entropy)
```

Cross-entropy is the multi-class version of the log loss: it is small when the network gives the correct class a high probability.

## The backward pass

Working back from the loss, each step uses the gradient from the step after it. With `Y` the one-hot labels (a row of zeros with a 1 at the correct class) and `n` the number of examples:

```text
dZ2 = (P − Y) / n                      softmax and cross-entropy together give this simple form
dW2 = Hᵀ @ dZ2        db2 = sum of dZ2 over examples
dH  = dZ2 @ W2ᵀ                        pass the gradient back through layer 2
dZ1 = dH × (Z1 > 0)                    through ReLU: gradient flows only where the neuron was active
dW1 = Xᵀ @ dZ1        db1 = sum of dZ1 over examples
```

Notice the symmetry: in the forward pass, inputs are multiplied by `W`; in the backward pass, gradients are multiplied by `Wᵀ`. Every weight gradient is "input to the layer, transposed, times the gradient coming out of it".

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
    dW2, db2 = H.T @ dZ2, dZ2.sum(axis=0)
    dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
    dW1, db1 = X.T @ dZ1, dZ1.sum(axis=0)
    return [dW1, db1, dW2, db2]

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (6, 3))
Y = np.eye(2)[rng.integers(0, 2, 6)]           # one-hot labels for 2 classes
params = [rng.normal(0, 0.5, (3, 4)), np.zeros(4), rng.normal(0, 0.5, (4, 2)), np.zeros(2)]
grads = backward(X, Y, params)
print([g.shape for g in grads])
print("loss:", round(loss(X, Y, params), 4))
```

## Checking gradients numerically

Backpropagation code is easy to get subtly wrong, and a wrong gradient often still "trains" a little, which hides the bug. Check it against a numerical estimate: nudge one weight up and down by a tiny ε and see how the loss changes:

```text
numerical gradient ≈ (loss(w + ε) − loss(w − ε)) / (2ε)
```

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=1, keepdims=True)); return e / e.sum(axis=1, keepdims=True)
def forward(X, p):
    Z1 = X @ p[0] + p[1]; H = np.maximum(0, Z1); return Z1, H, softmax(H @ p[2] + p[3])
def loss(X, Y, p):
    return -np.mean(np.log(forward(X, p)[2][Y == 1]))
def backward(X, Y, p):
    Z1, H, P = forward(X, p); dZ2 = (P - Y) / len(X); dZ1 = (dZ2 @ p[2].T) * (Z1 > 0)
    return [X.T @ dZ1, dZ1.sum(0), H.T @ dZ2, dZ2.sum(0)]

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (6, 3)); Y = np.eye(2)[rng.integers(0, 2, 6)]
params = [rng.normal(0, 0.5, (3, 4)), np.zeros(4), rng.normal(0, 0.5, (4, 2)), np.zeros(2)]
grads = backward(X, Y, params)

eps, worst = 1e-6, 0.0
for k, p in enumerate(params):
    for idx in np.ndindex(p.shape):
        old = p[idx]
        p[idx] = old + eps; up = loss(X, Y, params)
        p[idx] = old - eps; down = loss(X, Y, params)
        p[idx] = old
        worst = max(worst, abs((up - down) / (2 * eps) - grads[k][idx]))
print(f"largest difference between backprop and numerical gradients: {worst:.2e}")
```

A difference around 10⁻⁸ or smaller means the backward pass is right. Numerical gradients are far too slow for training (two loss evaluations per weight), but perfect for testing.

## Training

Put it together: initialise small random weights, then repeat forward pass, backward pass, update. The data is a spiral: two interleaved arms that no straight line can separate.

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=1, keepdims=True)); return e / e.sum(axis=1, keepdims=True)

rng = np.random.default_rng(2)
n = 200
t = rng.uniform(0.5, 3.5, n)
cls = rng.integers(0, 2, n)
X = np.column_stack([t * np.cos(t + np.pi * cls), t * np.sin(t + np.pi * cls)]) + rng.normal(0, 0.1, (n, 2))
Y = np.eye(2)[cls]

W1, b1 = rng.normal(0, np.sqrt(2 / 2), (2, 32)), np.zeros(32)
W2, b2 = rng.normal(0, np.sqrt(2 / 32), (32, 2)), np.zeros(2)
lr = 0.5
for epoch in range(2001):
    Z1 = X @ W1 + b1; H = np.maximum(0, Z1); P = softmax(H @ W2 + b2)
    if epoch % 500 == 0:
        print(f"epoch {epoch:>4}: loss {-np.mean(np.log(P[Y == 1])):.3f}, accuracy {(P.argmax(1) == cls).mean():.0%}")
    dZ2 = (P - Y) / n; dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
    W2 -= lr * H.T @ dZ2; b2 -= lr * dZ2.sum(0)
    W1 -= lr * X.T @ dZ1; b1 -= lr * dZ1.sum(0)
```

Two details matter in practice:

- **Random initialisation.** If every weight started at zero, every hidden neuron would compute the same thing and receive the same gradient, forever. Small random values break that symmetry. Scaling them by `√(2 / inputs)` (He initialisation) suits ReLU layers.
- **Mini-batches.** Large datasets are processed in small random batches (say 32 to 512 examples) per update, rather than all at once. Each step is cheaper and slightly noisy, which in practice often helps.

Libraries such as PyTorch and JAX compute the backward pass **automatically** (automatic differentiation) for any network you write. What they compute is exactly what you just did by hand.

````exercise
title: Gradients that pass the check
prompt: |
  Implement `backward(X, Y, params)` for the two-layer network above (ReLU hidden layer, softmax output, mean cross-entropy loss), returning the gradients `[dW1, db1, dW2, db2]`. `forward` and `loss` are provided. The checks compare your gradients with numerical ones on random networks.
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
      dW2, db2 = H.T @ dZ2, dZ2.sum(axis=0)
      dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
      dW1, db1 = X.T @ dZ1, dZ1.sum(axis=0)
      return [dW1, db1, dW2, db2]
tests: |
  import numpy as np
  for seed in (0, 1, 2):
      rng = np.random.default_rng(seed)
      X = rng.normal(0, 1, (7, 4)); Y = np.eye(3)[rng.integers(0, 3, 7)]
      params = [rng.normal(0, 0.6, (4, 5)), rng.normal(0, 0.1, 5), rng.normal(0, 0.6, (5, 3)), rng.normal(0, 0.1, 3)]
      grads = backward(X, Y, params)
      check(isinstance(grads, (list, tuple)) and len(grads) == 4 and all(np.shape(g) == p.shape for g, p in zip(grads, params)), "backward should return four gradients with the same shapes as W1, b1, W2, b2.")
      worst = 0.0
      for k, p in enumerate(params):
          for idx in np.ndindex(p.shape):
              old = p[idx]
              p[idx] = old + 1e-6; up = loss(X, Y, params)
              p[idx] = old - 1e-6; down = loss(X, Y, params)
              p[idx] = old
              worst = max(worst, abs((up - down) / 2e-6 - grads[k][idx]))
      check(worst < 1e-6, "Your gradients differ from the numerical ones by up to {:.1e} (seed {}).".format(worst, seed))
hints:
  - "Start from `dZ2 = (P - Y) / n`, where n is the number of examples."
  - "dW2 = Hᵀ @ dZ2 and db2 = dZ2 summed over axis 0."
  - "Back through layer 2: `dZ2 @ W2.T`; back through ReLU: multiply by `(Z1 > 0)`."
````

````exercise
title: Learn XOR
prompt: |
  Train a network with 2 inputs, 8 hidden ReLU neurons and 2 softmax outputs on the four XOR examples until it classifies all four correctly. Initialise with `rng = np.random.default_rng(0)`, `W1 = rng.normal(0, 1, (2, 8))`, `W2 = rng.normal(0, 1, (8, 2))` and zero biases, and use full-batch gradient descent with `lr = 0.5` for 2000 epochs.

  Write `train_xor()` returning the trained `[W1, b1, W2, b2]`, and print the predicted classes for the four inputs: `[0 1 1 0]`.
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

  def train_xor(lr=0.5, epochs=2000):
      rng = np.random.default_rng(0)
      W1, b1 = rng.normal(0, 1, (2, 8)), np.zeros(8)
      W2, b2 = rng.normal(0, 1, (8, 2)), np.zeros(2)
      for _ in range(epochs):
          Z1 = X @ W1 + b1
          H = np.maximum(0, Z1)
          P = softmax(H @ W2 + b2)
          dZ2 = (P - Y) / len(X)
          dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
          W2 -= lr * H.T @ dZ2
          b2 -= lr * dZ2.sum(axis=0)
          W1 -= lr * X.T @ dZ1
          b1 -= lr * dZ1.sum(axis=0)
      return [W1, b1, W2, b2]

  W1, b1, W2, b2 = train_xor()
  print(softmax(np.maximum(0, X @ W1 + b1) @ W2 + b2).argmax(axis=1))
tests: |
  import numpy as np
  W1, b1, W2, b2 = train_xor()
  check(W1.shape == (2, 8) and W2.shape == (8, 2), "The network should have 8 hidden neurons: W1 (2, 8), W2 (8, 2).")
  P = softmax(np.maximum(0, X @ W1 + b1) @ W2 + b2)
  check(np.array_equal(P.argmax(axis=1), y), "The trained network should classify all four XOR inputs correctly.")
  check(P[np.arange(4), y].min() > 0.9, "After training, the network should be confident: at least 0.9 for every correct class.")
  check(output.strip() == "[0 1 1 0]", "Print the predicted classes: [0 1 1 0]")
hints:
  - "Reuse the training loop from the spiral example: forward pass, dZ2, dZ1, then update all four parameters."
  - "Create the weights from `np.random.default_rng(0)` inside train_xor, in the order W1, then W2."
````

```quiz
- q: "Why is backpropagation computed from the loss backwards?"
  options:
    - "Because the input layer is the hardest"
    - "Each layer's gradient depends on the gradient of the layer after it, so working backwards reuses those results"
    - "It is an arbitrary convention"
  answer: 1
  explain: "The chain rule multiplies local effects; going backwards computes each product once."
- q: "Why not initialise all weights to zero?"
  options:
    - "Zero is not allowed in NumPy"
    - "Every hidden neuron would compute and learn the same thing; random values break the symmetry"
    - "Training would be too fast"
  answer: 1
  explain: "Identical neurons receive identical gradients and stay identical."
- q: "What is a numerical gradient check used for?"
  options:
    - "Training large networks quickly"
    - "Verifying that a backward pass computes correct gradients"
    - "Choosing the learning rate"
  answer: 1
  explain: "It is slow but reliable, perfect for testing backprop code."
```

## Key ideas

- Backpropagation applies the chain rule from the loss backwards, layer by layer.
- With softmax and cross-entropy, `dZ2 = (P − Y)/n`; each weight gradient is `inputᵀ @ gradient`; ReLU passes gradients only where it was active.
- Check gradients numerically; initialise weights randomly; train with repeated forward, backward and update steps.
- Libraries automate the backward pass, but compute exactly this.
