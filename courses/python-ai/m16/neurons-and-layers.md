---
title: Neurons and layers
status: published
packages: [numpy]
description: "Build a neuron and a layer with matrix multiplication, learn why activation functions and non-linearity matter, solve XOR with two layers, and turn scores into probabilities with softmax."
objectives:
  - "Compute the output of a neuron and of a whole layer with @"
  - "Explain why activation functions are needed, using the XOR problem"
  - "Run a forward pass through a two-layer network with softmax output"
---
A neural network is not magic, and not a brain. It is a sequence of the operations you already know: weighted sums, as in linear regression, each followed by a simple non-linear function. This lesson builds one from those pieces.

## A neuron

An artificial **neuron** takes inputs, computes a weighted sum plus a bias, and passes the result through an **activation function**:

```python run
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

x = np.array([0.5, -1.2, 3.0])      # inputs
w = np.array([0.8, 0.1, -0.4])      # weights
b = 0.2                              # bias
print(sigmoid(x @ w + b))
```

With a sigmoid activation, that single neuron **is** logistic regression.

## A layer

A **layer** is several neurons looking at the same inputs, each with its own weights. Stacking their weight vectors as the columns of a matrix turns the whole layer into one matrix multiplication, and doing it for a whole batch of examples at once is still one `@`:

```python run
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (4, 3))        # 4 examples, 3 features each
W = rng.normal(0, 1, (3, 5))        # 5 neurons, 3 weights each
b = np.zeros(5)
H = np.maximum(0, X @ W + b)        # ReLU activation
print(H.shape)                      # (4 examples, 5 neuron outputs)
print(H.round(2))
```

Shapes are your best friend: `(examples, inputs) @ (inputs, neurons)` gives `(examples, neurons)`. A deep network is a chain of such layers, each one's outputs feeding the next.

## Activation functions

```python run
import numpy as np

z = np.linspace(-3, 3, 7)
print("z       ", z)
print("sigmoid ", (1 / (1 + np.exp(-z))).round(2))
print("tanh    ", np.tanh(z).round(2))
print("ReLU    ", np.maximum(0, z))
```

**ReLU** (rectified linear unit, `max(0, z)`) is the default choice for hidden layers in modern networks: it is cheap to compute and trains well.

## Why non-linearity?

Without activations, two layers collapse into one: `(X @ W1) @ W2` equals `X @ (W1 @ W2)`, still a linear model. Activations are what let networks represent curved boundaries.

The classic example is **XOR**: output 1 when exactly one of two inputs is 1. No straight line separates the 1s from the 0s, so logistic regression cannot learn it. Two layers can. Here the weights are set by hand to show that a solution exists; the next lesson shows how a network **learns** them:

```python run
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
W1 = np.array([[1.0, 1.0], [1.0, 1.0]]); b1 = np.array([0.0, -1.0])
W2 = np.array([1.0, -2.0]); b2 = 0.0

H = np.maximum(0, X @ W1 + b1)      # hidden neuron 1: x1 + x2, neuron 2: x1 + x2 − 1 (only active for 1, 1)
out = H @ W2 + b2
print(H)
print(out)                           # 0, 1, 1, 0: XOR
```

The hidden layer creates new features (here "at least one input is on" and "both are on") from which the answer is a simple weighted sum. That is what hidden layers do in general: they learn useful intermediate features.

## Several classes: softmax

For more than two classes, the output layer has one neuron per class, and **softmax** turns their scores into probabilities that sum to 1:

```python run
import numpy as np

def softmax(scores):
    e = np.exp(scores - scores.max(axis=1, keepdims=True))   # subtracting the max avoids overflow
    return e / e.sum(axis=1, keepdims=True)

scores = np.array([[2.0, 1.0, 0.1], [0.5, 0.5, 3.0]])
p = softmax(scores)
print(p.round(3), p.sum(axis=1))
print("predicted classes:", p.argmax(axis=1))
```

Subtracting each row's maximum does not change the result (it cancels in the division) but keeps `exp` from overflowing on large scores.

````exercise
title: Forward pass
prompt: |
  Write:

  - `relu(z)` and `softmax(scores)` (row-wise, numerically stable);
  - `forward(X, W1, b1, W2, b2)`: a two-layer network, `H = relu(X @ W1 + b1)`, then `softmax(H @ W2 + b2)`; return the probabilities.

  Run the network in the starter on its batch and print the predicted class of each example.
starter: |
  import numpy as np

  rng = np.random.default_rng(1)
  X = rng.normal(0, 1, (5, 4))
  W1, b1 = rng.normal(0, 0.5, (4, 6)), np.zeros(6)
  W2, b2 = rng.normal(0, 0.5, (6, 3)), np.zeros(3)
solution: |
  import numpy as np

  rng = np.random.default_rng(1)
  X = rng.normal(0, 1, (5, 4))
  W1, b1 = rng.normal(0, 0.5, (4, 6)), np.zeros(6)
  W2, b2 = rng.normal(0, 0.5, (6, 3)), np.zeros(3)

  def relu(z):
      return np.maximum(0, z)

  def softmax(scores):
      e = np.exp(scores - scores.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)

  def forward(X, W1, b1, W2, b2):
      H = relu(X @ W1 + b1)
      return softmax(H @ W2 + b2)

  print(forward(X, W1, b1, W2, b2).argmax(axis=1))
tests: |
  import numpy as np
  check(np.array_equal(relu(np.array([-2.0, 0.0, 3.0])), [0.0, 0.0, 3.0]), "relu should be max(0, z).")
  s = softmax(np.array([[1000.0, 1000.0], [0.0, np.log(3.0)]]))
  check(np.all(np.isfinite(s)) and np.allclose(s, [[0.5, 0.5], [0.25, 0.75]]), "softmax should be numerically stable (subtract the row maximum) and normalise each row.")
  P = forward(X, W1, b1, W2, b2)
  e = np.exp((np.maximum(0, X @ W1 + b1) @ W2 + b2)); e = e / e.sum(axis=1, keepdims=True)
  check(P.shape == (5, 3) and np.allclose(P, e) and np.allclose(P.sum(axis=1), 1), "forward should return a (5, 3) array of probabilities, one row per example.")
  check(output.strip() == str(e.argmax(axis=1)), "Print the predicted class of each example.")
hints:
  - "softmax: `e = np.exp(scores - scores.max(axis=1, keepdims=True))`, then divide by `e.sum(axis=1, keepdims=True)`."
  - "Shapes: X (5, 4) @ W1 (4, 6) → (5, 6); then @ W2 (6, 3) → (5, 3)."
````

````exercise
title: Two layers are not enough without activation
prompt: |
  Show that without an activation function, two layers are just one linear layer. Using the starter's random matrices, compute:

  - `two_layers`: `(X @ W1 + b1) @ W2 + b2`;
  - `W`, `b`: a **single** layer's weights and bias with the same effect (work them out algebraically: expand the brackets);
  - `one_layer`: `X @ W + b`.

  Print whether the two results are equal, using `np.allclose`.
starter: |
  import numpy as np

  rng = np.random.default_rng(3)
  X = rng.normal(0, 1, (6, 4))
  W1, b1 = rng.normal(0, 1, (4, 5)), rng.normal(0, 1, 5)
  W2, b2 = rng.normal(0, 1, (5, 2)), rng.normal(0, 1, 2)
solution: |
  import numpy as np

  rng = np.random.default_rng(3)
  X = rng.normal(0, 1, (6, 4))
  W1, b1 = rng.normal(0, 1, (4, 5)), rng.normal(0, 1, 5)
  W2, b2 = rng.normal(0, 1, (5, 2)), rng.normal(0, 1, 2)

  two_layers = (X @ W1 + b1) @ W2 + b2
  W = W1 @ W2
  b = b1 @ W2 + b2
  one_layer = X @ W + b
  print(np.allclose(two_layers, one_layer))
tests: |
  import numpy as np
  check(np.shape(W) == (4, 2) and np.allclose(W, W1 @ W2), "W should be W1 @ W2, shape (4, 2).")
  check(np.shape(b) == (2,) and np.allclose(b, b1 @ W2 + b2), "b should be b1 @ W2 + b2.")
  check(np.allclose(one_layer, two_layers), "one_layer should equal two_layers.")
  check(output.strip() == "True", "Print True.")
hints:
  - "(X @ W1 + b1) @ W2 + b2 = X @ (W1 @ W2) + (b1 @ W2 + b2)."
````

```quiz
- q: "A layer receives a batch of shape (32, 10) and has 64 neurons. What is the shape of its weight matrix?"
  options:
    - "`(64, 10)`"
    - "`(10, 64)`"
    - "`(32, 64)`"
  answer: 1
  explain: "(32, 10) @ (10, 64) → (32, 64): one output per example per neuron."
- q: "Why do neural networks need activation functions?"
  options:
    - "To make training faster"
    - "Without them, any number of layers collapses into a single linear model"
    - "To keep the weights positive"
  answer: 1
  explain: "Non-linear activations are what allow curved decision boundaries, such as XOR."
- q: "What does softmax guarantee about its outputs?"
  options:
    - "They are 0 or 1"
    - "They are positive and each row sums to 1, like probabilities"
    - "They are sorted"
  answer: 1
  explain: "softmax exponentiates and normalises the scores."
```

## Key ideas

- A neuron: weighted sum + bias + activation. A layer of neurons is one matrix multiplication.
- Track shapes: `(examples, inputs) @ (inputs, neurons) → (examples, neurons)`.
- Non-linear activations (ReLU, sigmoid, tanh) let stacked layers represent curved boundaries such as XOR.
- Softmax turns output scores into class probabilities; subtract the maximum for stability.
