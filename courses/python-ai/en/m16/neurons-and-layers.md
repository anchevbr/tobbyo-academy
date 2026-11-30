---
title: Neurons and layers
status: published
packages: [numpy]
description: Build a neural network from simple parts. A neuron weighs its inputs and fires through an activation; a layer is one matrix multiplication; softmax turns scores into probabilities for many classes.
objectives:
  - "Explain an artificial neuron as a weighted sum, a bias and an activation function"
  - "Compute a whole layer for a whole batch with one matrix multiplication, and follow the shapes"
  - "Explain why networks need non-linear activations, using logic gates and XOR"
  - "Turn output scores into class probabilities with softmax, and count a network's parameters"
---
It is Saturday morning, and you are deciding whether to go to the beach. You think about a few things:

- Is it sunny? That makes you **much** keener.
- Is it warm? That makes you a bit keener.
- Is there homework due on Monday? That makes you **much less** keen.

Each reason counts for a different amount, and some count **against**. You add them all up in your head, along with how much you like the beach in general, and if the total is high enough, you go.

That is exactly what an artificial **neuron** does. Neural networks, the technology behind image recognition, voice assistants and the language models in AI chatbots, are made of huge numbers of these little decision-makers, connected in **layers**. They were inspired by the nerve cells in brains, but an artificial neuron is just simple maths you already know. In this lesson you will build one, then a layer, then a whole network.

## One neuron

A neuron takes some **inputs** (numbers), multiplies each one by a **weight** (how much it cares about that input), adds them up, adds a **bias** (how keen it is anyway), and passes the total through an **activation function**, which decides how strongly the neuron "fires":

```text
output = activation( inputs @ weights + bias )
```

Here is the beach neuron. The inputs are 1 for "yes" and 0 for "no":

```python run
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

weights = np.array([3.0, 2.0, -4.0])     # sunny, warm, homework due
bias = -1.0                              # a little lazy, in general

saturday = np.array([1, 1, 0])           # sunny, warm, no homework
sunday = np.array([1, 0, 1])             # sunny, cold, homework due
print(sigmoid(saturday @ weights + bias))
print(sigmoid(sunday @ weights + bias))
```

Saturday: 3 + 2 − 0 − 1 = 4, and sigmoid(4) is about 0.98: "definitely go!". Sunday: 3 + 0 − 4 − 1 = −2, and sigmoid(−2) is about 0.12: "probably stay home".

Look closely: a weighted sum, plus a bias, through a sigmoid. That is exactly **logistic regression** from two lessons ago. A single neuron with a sigmoid **is** logistic regression. Neural networks are what you get when you connect many of them.

## A layer of neurons

A **layer** is a group of neurons that all look at the **same** inputs, each with its own weights and its own bias. Imagine five friends each deciding about the beach, each caring about different things.

You could compute each neuron separately. But there is a neat trick: put each neuron's weights in a **column** of one matrix `W`. Then a single matrix multiplication (Module 13) computes every neuron at once, and it even works for many examples at once, one per row of `X`:

```python run
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (4, 3))        # 4 examples, 3 inputs each
W = rng.normal(0, 1, (3, 5))        # 5 neurons, each with 3 weights (one column each)
b = np.zeros(5)                     # one bias per neuron

H = np.maximum(0, X @ W + b)        # the layer's outputs, with the ReLU activation
print(H.shape)
print(H.round(2))
```

Shapes are your best friend when building networks:

| Array | Shape | Meaning |
|---|---|---|
| `X` | (examples, inputs) | (4, 3) |
| `W` | (inputs, neurons) | (3, 5) |
| `X @ W + b` | (examples, neurons) | (4, 5): every neuron's total for every example |

The rule from Module 13 makes it work: the number of **columns** of `X` (3 inputs) must match the number of **rows** of `W` (3 weights per neuron). The output `H` has one row per example and one column per neuron. These outputs then become the **inputs** of the next layer.

## Activation functions

The activation function decides how a neuron turns its total into an output. Three are common:

```python run
import numpy as np

z = np.array([-3.0, -1.0, 0.0, 1.0, 3.0])
print("z       ", z)
print("sigmoid ", (1 / (1 + np.exp(-z))).round(2))
print("tanh    ", np.tanh(z).round(2))
print("ReLU    ", np.maximum(0, z))
```

- **Sigmoid**: squeezes into 0 to 1. Useful for a final yes/no probability.
- **tanh**: like the sigmoid, but squeezes into −1 to 1.
- **ReLU** (rectified linear unit): `max(0, z)`. Negative totals become 0, positive totals pass through unchanged. It is the most common choice inside modern networks: very cheap to compute, and networks with it train well.

## Neurons as logic gates

Here is a fun way to see what neurons can do. Computers are built from tiny switches called **logic gates**. The **AND** gate outputs 1 only if **both** its inputs are 1; the **OR** gate outputs 1 if **at least one** input is 1. A single neuron, with a simple "fire if the total is at least 0" activation, can be either gate. Only the bias changes:

```python run
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
w = np.array([1, 1])

def fire(z):
    return (z >= 0).astype(int)

print("AND:", fire(X @ w - 1.5))     # total ≥ 1.5 only when both are 1
print("OR: ", fire(X @ w - 0.5))     # total ≥ 0.5 when at least one is 1
```

## XOR: why one neuron is not enough

Now a harder gate: **XOR** ("exclusive or") outputs 1 when **exactly one** input is 1, but not both. Like a light on a staircase with a switch at the top and the bottom: flipping either switch changes the light, but flipping both puts it back.

| x1 | x2 | XOR |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

No single neuron can do this. A neuron's decision boundary is a straight line (just like logistic regression), and if you draw the four inputs as corners of a square, the two 1s sit on opposite corners, with the two 0s on the other corners. No straight line can put both 1s on one side and both 0s on the other.

But two **layers** can. Notice that XOR means "OR, but not AND". So let a hidden layer work out OR and AND, then let an output neuron combine them:

```python run
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)

W1 = np.array([[1.0, 1.0],
               [1.0, 1.0]])            # both hidden neurons add up the two inputs
b1 = np.array([-0.5, -1.5])           # neuron 0 is OR, neuron 1 is AND
H = (X @ W1 + b1 >= 0).astype(int)
print(H)                               # columns: OR, AND

W2 = np.array([1.0, -2.0])            # OR counts for, AND counts strongly against
b2 = -0.5
print((H @ W2 + b2 >= 0).astype(int))  # 0, 1, 1, 0: XOR!
```

The **hidden layer** turned the raw inputs into new, more useful features ("at least one is on", "both are on"). From those, the answer is a simple weighted sum. That is what hidden layers do in every neural network: they learn useful in-between features. In a network that reads pictures, the first layers might find edges, the next ones shapes, and the last ones whole digits or faces.

Here we chose the weights by hand. The magic of neural networks is that they **learn** their weights from examples, with gradient descent. That is the next lesson.

## Why the activation matters

What if we left out the activation functions, and just stacked weighted sums? Then the network would be no more powerful than **one** layer:

```text
(X @ W1 + b1) @ W2 + b2  =  X @ (W1 @ W2) + (b1 @ W2 + b2)
```

The two layers collapse into one layer with weights `W1 @ W2`. And a single layer is a straight-line model, which cannot do XOR. The **non-linear** activation (ReLU, sigmoid, or the "fire" step above) between the layers is what lets a network bend its decision boundaries and learn complicated patterns.

## Many classes: softmax

For a yes/no question, one output neuron with a sigmoid is enough. For **several** classes, such as the ten digits 0 to 9, the last layer has **one neuron per class**. Each gives a score, and the **softmax** function turns those scores into probabilities that are all between 0 and 1 **and add up to 1**:

1. Raise e to the power of each score with `np.exp`, which makes every number positive (bigger scores become much bigger).
2. Divide each by the total, so they add up to 1.

```python run
import numpy as np

def softmax(scores):
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

scores = np.array([[2.0, 1.0, 0.1],
                   [0.5, 0.5, 3.0]])
p = softmax(scores)
print(p.round(3))
print(p.sum(axis=1))
print("predicted classes:", p.argmax(axis=1))
```

The first example's scores 2.0, 1.0 and 0.1 become probabilities of about 0.66, 0.24 and 0.10: the highest score gets the highest probability, but the others are not zero. The predicted class is the one with the biggest probability, found with `argmax`.

Why subtract each row's biggest score first? Because `np.exp` of a large number, like 1000, is too big for a float and becomes infinity. Subtracting the same number from every score in a row does not change the result (it cancels out in the division), but it keeps the numbers small.

## How many parameters?

Each layer has one weight for every (input, neuron) pair, plus one bias per neuron. A network with 35 inputs, a hidden layer of 32 neurons and 10 outputs has:

- in words: (inputs × neurons + neurons) for each layer, added up;
- in numbers: (35 × 32 + 32) + (32 × 10 + 10) = 1,152 + 330 = **1,482** parameters;
- in Python: `W1.size + b1.size + W2.size + b2.size`.

That is the network you will build in this module's checkpoint. Large language models have **billions** of parameters, built from exactly the same pieces.

## Common mistakes

**Getting the shape of W the wrong way round.** It is (inputs, neurons), so that `X @ W` works.

**Forgetting the activation between layers.** Without it, many layers are no better than one.

**Using ReLU on the output for probabilities.** Use the sigmoid (two classes) or softmax (several classes) on the last layer.

**Computing softmax without subtracting the maximum.** Large scores overflow to infinity.

## Your turn

```exercise
title: The beach neuron
prompt: |
  Write `neuron(x, w, b)`, which returns `sigmoid(x @ w + b)` for one input vector `x`. Then use the beach weights from the lesson to work out how keen you are on a day that is **not** sunny, **warm**, with **no** homework, and print it rounded to 2 decimals: `0.73`
starter: |
  import numpy as np

  weights = np.array([3.0, 2.0, -4.0])     # sunny, warm, homework due
  bias = -1.0

  def neuron(x, w, b):
      return 0.0
solution: |
  import numpy as np

  weights = np.array([3.0, 2.0, -4.0])     # sunny, warm, homework due
  bias = -1.0

  def neuron(x, w, b):
      return float(1 / (1 + np.exp(-(x @ w + b))))

  day = np.array([0, 1, 0])
  print(round(neuron(day, weights, bias), 2))
tests: |
  import numpy as np
  check(abs(neuron(np.array([1, 1, 0]), weights, bias) - 1 / (1 + np.exp(-4))) < 1e-9, "Saturday's total is 4, so the neuron should give sigmoid(4).")
  check(abs(neuron(np.array([0, 0, 0]), np.array([1.0, 1.0, 1.0]), 0.0) - 0.5) < 1e-12, "A total of 0 gives 0.5.")
  check(output.strip() == "0.73", "Not sunny, warm, no homework: 0 + 2 - 0 - 1 = 1, and sigmoid(1) ≈ 0.73.")
hints:
  - "The total is x @ w + b; the sigmoid is 1 / (1 + np.exp(-total))."
  - "Not sunny, warm, no homework is np.array([0, 1, 0])."
```

```exercise
title: Logic gates
prompt: |
  Using `fire(z)` (1 when z ≥ 0, else 0) and weights of 1 for both inputs, write three functions that each take the 4 × 2 array `X` of all input pairs and return their 0/1 outputs:

  - `gate_and(X)`, with a bias of −1.5;
  - `gate_or(X)`, with a bias of −0.5;
  - `gate_nand(X)` ("not and": 1 unless both are 1): choose the weights and the bias yourself.

  Print the three outputs: `[0 0 0 1]`, `[0 1 1 1]` and `[1 1 1 0]`
starter: |
  import numpy as np

  X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])

  def fire(z):
      return (z >= 0).astype(int)
solution: |
  import numpy as np

  X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])

  def fire(z):
      return (z >= 0).astype(int)

  def gate_and(X):
      return fire(X @ np.array([1, 1]) - 1.5)

  def gate_or(X):
      return fire(X @ np.array([1, 1]) - 0.5)

  def gate_nand(X):
      return fire(X @ np.array([-1, -1]) + 1.5)

  print(gate_and(X))
  print(gate_or(X))
  print(gate_nand(X))
tests: |
  import numpy as np
  check(list(gate_and(X)) == [0, 0, 0, 1], "AND should give [0 0 0 1].")
  check(list(gate_or(X)) == [0, 1, 1, 1], "OR should give [0 1 1 1].")
  check(list(gate_nand(X)) == [1, 1, 1, 0], "NAND should give [1 1 1 0].")
  check(output_lines == ["[0 0 0 1]", "[0 1 1 1]", "[1 1 1 0]"], "Print the three outputs.")
hints:
  - "AND: fire(X @ np.array([1, 1]) - 1.5)."
  - "NAND is the opposite of AND: flip the signs of the weights and the bias."
```

```exercise
title: Forward pass
prompt: |
  Write:

  - `relu(z)` and `softmax(scores)` (row by row, subtracting each row's maximum first);
  - `forward(X, W1, b1, W2, b2)`: a two-layer network, `H = relu(X @ W1 + b1)`, then `softmax(H @ W2 + b2)`. It returns the probabilities.

  Run the network in the starter on its batch of 5 examples, and print the predicted class of each one.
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
  check(np.array_equal(relu(np.array([-1.0, 0.0, 2.5])), [0.0, 0.0, 2.5]), "relu should turn negatives into 0.")
  s = softmax(np.array([[1000.0, 1000.0], [0.0, np.log(3.0)]]))
  check(np.allclose(s, [[0.5, 0.5], [0.25, 0.75]]), "softmax should be stable for big scores and give [[0.5, 0.5], [0.25, 0.75]].")
  P = forward(X, W1, b1, W2, b2)
  e = np.exp(np.maximum(0, X @ W1 + b1) @ W2 + b2)
  e = e / e.sum(axis=1, keepdims=True)
  check(np.shape(P) == (5, 3) and np.allclose(P, e), "forward should return the (5, 3) table of probabilities.")
  check(np.allclose(P.sum(axis=1), 1), "Each row of probabilities should add up to 1.")
  check(output.strip() == str(e.argmax(axis=1)), "Print the predicted class of each example.")
hints:
  - "softmax: e = np.exp(scores - scores.max(axis=1, keepdims=True)), then e / e.sum(axis=1, keepdims=True)."
  - "Shapes: X (5, 4) @ W1 (4, 6) gives (5, 6); then @ W2 (6, 3) gives (5, 3)."
```

```exercise
title: Two layers without activation collapse
prompt: |
  Show that without an activation function, two layers are just one. Using the starter's random matrices, compute:

  - `two_layers`: `(X @ W1 + b1) @ W2 + b2`;
  - `W` and `b`: the weights and bias of a **single** layer with exactly the same effect (expand the brackets);
  - `one_layer`: `X @ W + b`.

  Print whether the two results are equal, with `np.allclose`.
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
  check(defined("W") and np.shape(W) == (4, 2) and np.allclose(W, W1 @ W2), "W should be W1 @ W2, shape (4, 2).")
  check(defined("b") and np.shape(b) == (2,) and np.allclose(b, b1 @ W2 + b2), "b should be b1 @ W2 + b2.")
  check(defined("one_layer") and np.allclose(one_layer, (X @ W1 + b1) @ W2 + b2), "one_layer should equal two_layers.")
  check(output.strip() == "True", "Print True.")
hints:
  - "(X @ W1 + b1) @ W2 + b2 = X @ (W1 @ W2) + (b1 @ W2 + b2)."
```

```exercise
title: Count the parameters
prompt: |
  Write `count_parameters(layer_sizes)`. `layer_sizes` lists the number of inputs, then the number of neurons in each layer, such as `[35, 32, 10]`. Each layer has (inputs × neurons) weights plus one bias per neuron. Return the total.

  Print `count_parameters([35, 32, 10])` and `count_parameters([784, 128, 64, 10])`: `1482 109386`
starter: |
  def count_parameters(layer_sizes):
      return 0
solution: |
  def count_parameters(layer_sizes):
      total = 0
      for inputs, neurons in zip(layer_sizes, layer_sizes[1:]):
          total += inputs * neurons + neurons
      return total

  print(count_parameters([35, 32, 10]), count_parameters([784, 128, 64, 10]))
tests: |
  check(count_parameters([35, 32, 10]) == 1482, "35 → 32 → 10 has 35×32 + 32 + 32×10 + 10 = 1482 parameters.")
  check(count_parameters([2, 1]) == 3, "One neuron with 2 inputs has 2 weights and 1 bias.")
  check(count_parameters([784, 128, 64, 10]) == 109386, "784 → 128 → 64 → 10 has 109386 parameters.")
  check(output.strip() == "1482 109386", "Print the two counts.")
hints:
  - "zip(layer_sizes, layer_sizes[1:]) pairs each layer's inputs with its number of neurons."
  - "Each pair adds inputs * neurons + neurons."
```

```quiz
- q: "What does `print(np.maximum(0, np.array([-4, 2, 0, 7])))` show?"
  options:
    - "`[0 2 0 7]`"
    - "`[4 2 0 7]`"
    - "`[-4 0 0 0]`"
  answer: 0
  explain: "ReLU keeps positive numbers and turns negative ones into 0."
- q: "A single neuron with a sigmoid activation is the same as..."
  options:
    - "k-nearest neighbours"
    - "Logistic regression"
    - "A whole network"
  answer: 1
  explain: "A weighted sum plus a bias through a sigmoid: exactly logistic regression."
- q: "`X` has shape (32, 10) and `W` has shape (10, 64). What is the shape of `X @ W`?"
  options:
    - "`(32, 64)`"
    - "`(10, 64)`"
    - "`(64, 32)`"
  answer: 0
  explain: "(examples, inputs) @ (inputs, neurons) gives (examples, neurons)."
- q: "Why does a neural network need a non-linear activation, such as ReLU, between its layers?"
  options:
    - "To make it run faster"
    - "Without it, the layers collapse into one linear layer, which cannot learn patterns like XOR"
    - "To keep the numbers positive"
  answer: 1
  explain: "(X @ W1) @ W2 is just X @ (W1 @ W2): still a straight-line model."
- q: "What does softmax do to a network's output scores?"
  options:
    - "Picks the biggest score and sets the others to 0"
    - "Turns them into probabilities between 0 and 1 that add up to 1"
    - "Sorts them"
  answer: 1
  explain: "Bigger scores get bigger probabilities, and all the probabilities add up to 1."
- q: "Why can no single neuron compute XOR?"
  options:
    - "Its decision boundary is a straight line, and no straight line separates XOR's 1s from its 0s"
    - "XOR needs negative weights"
    - "Neurons can only add"
  answer: 0
  explain: "The two 1s are on opposite corners of the square; a hidden layer is needed."
```

## Key ideas

- A **neuron** computes `activation(inputs @ weights + bias)`. With a sigmoid, one neuron is logistic regression.
- A **layer** of neurons is one matrix multiplication: `(examples, inputs) @ (inputs, neurons)` gives `(examples, neurons)`.
- **Activations** such as ReLU (`max(0, z)`) make networks non-linear. Without them, any number of layers collapses into one.
- **Hidden layers** build useful new features; two layers can compute XOR, which one neuron cannot.
- **Softmax** turns one score per class into probabilities that add up to 1; `argmax` picks the class.
- Each layer has inputs × neurons weights plus one bias per neuron.

## New words

- **Neuron**: a unit that computes a weighted sum of its inputs plus a bias, through an activation function.
- **Activation function**: the function a neuron applies to its total, such as sigmoid or ReLU.
- **ReLU**: max(0, z); the most common activation inside networks.
- **Layer**: a group of neurons that look at the same inputs.
- **Hidden layer**: a layer between the inputs and the output layer.
- **Neural network**: layers of neurons, where each layer's outputs are the next layer's inputs.
- **Logic gate**: a switch that combines 0/1 inputs, such as AND, OR and XOR.
- **Softmax**: a function that turns scores into probabilities adding up to 1.
