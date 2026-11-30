---
title: "Checkpoint: digit recogniser"
status: published
packages: [numpy]
description: "Module 16 checkpoint: build, train and evaluate a neural network that reads digits from noisy pixel images, written from scratch in NumPy, and compare it with a simple baseline."
objectives:
  - "Prepare image data and one-hot labels for a classifier"
  - "Train a two-layer neural network from scratch and evaluate it on unseen images"
  - "Compare with a baseline and look at the mistakes the model makes"
---
Reading handwritten digits was one of the first big successes of neural networks, and it is still the classic first network to build. You will do it from scratch.

The images come from `digits.py` (open it below): each digit is drawn from a 5 × 7 pixel font, then about 10% of pixels are flipped at random and many images are shifted one pixel sideways. The data is synthetic, so you can generate as many examples as you like, and every image is different. Here is what they look like:

```python run
import numpy as np

FONT_3 = ["11110", "00001", "00001", "01110", "00001", "00001", "11110"]
rng = np.random.default_rng(7)
image = np.array([[int(c) for c in row] for row in FONT_3], dtype=float)
noisy = np.where(rng.random(image.shape) < 0.1, 1 - image, image)
for a, b in zip(image, noisy):
    print("".join("█" if v else "·" for v in a), "   ", "".join("█" if v else "·" for v in b))
```

A simple baseline compares each image with the 10 clean font templates and picks the closest. Because of the noise and the shifts, it gets only about 60% right. Your network should do much better.

## The recogniser

````exercise
title: Read the digits
checkpoint: true
xp: 80
prompt: |
  Using `make_digits` from `digits.py`:

  1. Create a training set of 2,000 images with `seed=1` and a validation set of 500 with `seed=2`.
  2. Write `init(seed)` returning `[W1, b1, W2, b2]` for a network with 35 inputs, 32 ReLU hidden neurons and 10 softmax outputs. Use He initialisation, `rng.normal(0, np.sqrt(2 / fan_in), shape)`, and zero biases.
  3. Write `train(X, y, params, lr=0.5, epochs=300)`: full-batch gradient descent on the mean cross-entropy, returning the trained parameters.
  4. Write `predict(X, params)` returning the predicted digit (0–9) for each row.
  5. Train, then print the validation accuracy, the baseline accuracy of `template_predict` (provided) on the same validation set, and the most common mistake as `true → predicted (count)`.

  The checks test your `predict` on 1,000 **new** images the network has never seen. It must reach at least 90% accuracy.

  ```text
  Network: 93.2% correct on validation
  Template baseline: 59.2% correct
  Most common mistake: 0 → 9 (2 times)
  ```

  (Following the steps exactly gives these numbers; small changes, such as a different seed, give slightly different ones.)
files:
  digits.py: |
    """Synthetic handwritten-style digits: a 5 × 7 pixel font with random noise.

    Each image is 35 pixels (7 rows of 5), flattened to a vector of 0.0 and 1.0.
    make_digits(n, seed) draws n random digits, flips each pixel with probability `noise`,
    and shifts about a third of them one pixel left or right, so no two images are identical.
    """
    import numpy as np

    FONT = {
        0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
        1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
        2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
        3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
        4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
        5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
        6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
        7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
        8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
        9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    }
    TEMPLATES = np.array([[[int(c) for c in row] for row in FONT[d]] for d in range(10)], dtype=float)


    def make_digits(n, seed=0, noise=0.1):
        """Return (X, y): n noisy digit images of shape (n, 35) and their labels."""
        rng = np.random.default_rng(seed)
        y = rng.integers(0, 10, n)
        images = TEMPLATES[y].copy()
        shift = rng.choice([-1, 0, 0, 1], size=n)
        for s in (-1, 1):
            images[shift == s] = np.roll(images[shift == s], s, axis=2)
        flips = rng.random(images.shape) < noise
        images[flips] = 1 - images[flips]
        return images.reshape(n, 35), y


    def show(image):
        """Return a picture of one image as text, using █ for ink."""
        rows = np.asarray(image).reshape(7, 5)
        return "\n".join("".join("█" if v > 0.5 else "·" for v in row) for row in rows)
starter: |
  import numpy as np
  from digits import make_digits, TEMPLATES

  def template_predict(X):
      """Baseline: the nearest clean template."""
      return ((X[:, None, :] - TEMPLATES.reshape(10, 35)[None]) ** 2).sum(axis=2).argmin(axis=1)
solution: |
  import numpy as np
  from digits import make_digits, TEMPLATES

  def template_predict(X):
      """Baseline: the nearest clean template."""
      return ((X[:, None, :] - TEMPLATES.reshape(10, 35)[None]) ** 2).sum(axis=2).argmin(axis=1)

  def softmax(s):
      e = np.exp(s - s.max(axis=1, keepdims=True))
      return e / e.sum(axis=1, keepdims=True)

  def init(seed):
      rng = np.random.default_rng(seed)
      return [rng.normal(0, np.sqrt(2 / 35), (35, 32)), np.zeros(32),
              rng.normal(0, np.sqrt(2 / 32), (32, 10)), np.zeros(10)]

  def train(X, y, params, lr=0.5, epochs=300):
      W1, b1, W2, b2 = [p.copy() for p in params]
      Y = np.eye(10)[y]
      n = len(X)
      for _ in range(epochs):
          Z1 = X @ W1 + b1
          H = np.maximum(0, Z1)
          P = softmax(H @ W2 + b2)
          dZ2 = (P - Y) / n
          dZ1 = (dZ2 @ W2.T) * (Z1 > 0)
          W2 -= lr * H.T @ dZ2
          b2 -= lr * dZ2.sum(axis=0)
          W1 -= lr * X.T @ dZ1
          b1 -= lr * dZ1.sum(axis=0)
      return [W1, b1, W2, b2]

  def predict(X, params):
      W1, b1, W2, b2 = params
      return (np.maximum(0, X @ W1 + b1) @ W2 + b2).argmax(axis=1)

  X_train, y_train = make_digits(2000, seed=1)
  X_val, y_val = make_digits(500, seed=2)
  params = train(X_train, y_train, init(0))

  pred = predict(X_val, params)
  print(f"Network: {(pred == y_val).mean():.1%} correct on validation")
  print(f"Template baseline: {(template_predict(X_val) == y_val).mean():.1%} correct")
  wrong = pred != y_val
  pairs = y_val[wrong] * 10 + pred[wrong]
  top = np.bincount(pairs, minlength=100).argmax()
  print(f"Most common mistake: {top // 10} → {top % 10} ({np.bincount(pairs, minlength=100).max()} times)")
tests: |
  import numpy as np
  from digits import make_digits
  p0 = init(0)
  check(len(p0) == 4 and p0[0].shape == (35, 32) and p0[1].shape == (32,) and p0[2].shape == (32, 10) and p0[3].shape == (10,), "init should return W1 (35, 32), b1 (32,), W2 (32, 10), b2 (10,).")
  check(not p0[1].any() and not p0[3].any(), "Biases start at zero.")
  check(abs(p0[0].std() - np.sqrt(2 / 35)) < 0.03, "Use He initialisation: standard deviation sqrt(2 / 35) for W1.")
  X_new, y_new = make_digits(1000, seed=12345)
  acc = float((predict(X_new, params) == y_new).mean())
  check(acc >= 0.90, "On 1,000 new images your network is {:.1%} correct; it needs at least 90%.".format(acc))
  check(output_lines[0].startswith("Network: ") and "Template baseline" in output, "Print the validation accuracy and the baseline.")
  check(len(output_lines) == 3 and output_lines[2].startswith("Most common mistake: "), "Print the most common mistake on the third line.")
hints:
  - "One-hot labels: `np.eye(10)[y]`."
  - "The training loop is the one from the backpropagation lesson, with 10 outputs instead of 2."
  - "predict does not need softmax: the largest score is also the largest probability."
  - "To find the most common mistake, encode each wrong (true, predicted) pair as `true * 10 + predicted` and use np.bincount."
````

```quiz
- q: "Why does the network beat the template baseline by so much?"
  options:
    - "It memorised the validation set"
    - "Its hidden layer learns features that survive noise and shifts, instead of comparing raw pixels with one fixed picture"
    - "It uses more images at prediction time"
  answer: 1
  explain: "Learned features generalise better than fixed templates when the inputs vary."
- q: "The checks test your network on 1,000 newly generated images. Why?"
  options:
    - "To make the test longer"
    - "Only images the network has never seen show whether it generalises"
    - "Because validation images are too easy"
  answer: 1
  explain: "Fresh data is the honest test of a model."
```

## Module complete

You have built logistic regression, k-nearest neighbours and a neural network from scratch, and measured them properly. The last content module turns to the area that has transformed public awareness of AI: **language**.
