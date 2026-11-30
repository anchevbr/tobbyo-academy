---
title: "Checkpoint: digit recogniser"
status: published
packages: [numpy]
description: "Module 16 checkpoint: build, train and test a neural network that reads digits from noisy pixel pictures, written from scratch in NumPy, and compare it with a simple baseline."
objectives:
  - "Prepare picture data and one-hot labels for a classifier"
  - "Train a two-layer neural network from scratch, and test it on pictures it has never seen"
  - "Compare it with a baseline, and look at the mistakes it makes"
---
Every day, machines read millions of handwritten numbers: postcodes on envelopes, amounts on cheques, answers on exam forms. Teaching a computer to read handwritten digits was one of the first great successes of neural networks, and it is still the classic first network that every AI engineer builds. Now it is your turn, from scratch.

## The pictures

The pictures come from a small helper file, `digits.py` (you can open it in the exercise below). Each digit starts as a tiny 5 × 7 pixel drawing, like the pixel art in Module 13. Then, to make it look more like real handwriting, about 10% of the pixels are flipped at random, and many pictures are shifted one pixel to the left or right. Because the pictures are made by a program, you can make as many as you like, and every one is different. Here is a clean 3 next to a noisy one:

```python run
import numpy as np

FONT_3 = ["11110", "00001", "00001", "01110", "00001", "00001", "11110"]
rng = np.random.default_rng(7)
image = np.array([[int(c) for c in row] for row in FONT_3], dtype=float)
noisy = np.where(rng.random(image.shape) < 0.1, 1 - image, image)
for clean_row, noisy_row in zip(image, noisy):
    print("".join("#" if v else "." for v in clean_row), "   ", "".join("#" if v else "." for v in noisy_row))
```

Each picture is **flattened** into 35 numbers (Module 13), so a set of `n` pictures is an array of shape `(n, 35)`, and the labels are the digits 0 to 9.

## The baseline

Before building the network, build something simple to beat. The **template baseline** compares each picture with the 10 clean digit drawings and picks the nearest one, using the distance from the k-nearest neighbours lesson. It sounds sensible, but the noise and the shifts fool it badly: it gets only about 60% right. A shifted 1 looks more like a 7 than like a centred 1!

Your network has to do much better, on pictures it has **never seen**.

## Plan before you code

| Step | What to do | Lesson |
|---|---|---|
| 1. Data | 2,000 training pictures and 500 validation pictures from `make_digits` | Training, testing and evaluation (Module 15) |
| 2. Labels | one-hot rows with `np.eye(10)[y]` | Backpropagation |
| 3. Start | weights with He initialisation, biases at zero: 35 inputs, 32 hidden ReLU neurons, 10 outputs | Neurons and layers, Backpropagation |
| 4. Train | forward pass, backward pass, gradient descent step, 300 times | Backpropagation |
| 5. Test | accuracy on the validation pictures, next to the template baseline | Accuracy, precision and recall |
| 6. Look at the mistakes | which digit is most often mistaken for which | Accuracy, precision and recall |

Two warm-ups first, for steps 3 and 6.

## Warm-up 1: starting weights

```exercise
title: He initialisation
prompt: |
  Write `init(layer_sizes, seed)`. `layer_sizes` lists the inputs and then the neurons of each layer, such as `[35, 32, 10]`. Using `rng = np.random.default_rng(seed)`, it returns a list `[W1, b1, W2, b2, ...]`: for each layer, a weight matrix of shape (inputs, neurons) drawn with `rng.normal(0, np.sqrt(2 / inputs), (inputs, neurons))`, then a bias of zeros with one value per neuron.

  Print the shapes of `init([35, 32, 10], 0)`: `[(35, 32), (32,), (32, 10), (10,)]`
starter: |
  import numpy as np

  def init(layer_sizes, seed):
      return []
solution: |
  import numpy as np

  def init(layer_sizes, seed):
      rng = np.random.default_rng(seed)
      params = []
      for inputs, neurons in zip(layer_sizes, layer_sizes[1:]):
          params.append(rng.normal(0, np.sqrt(2 / inputs), (inputs, neurons)))
          params.append(np.zeros(neurons))
      return params

  print([p.shape for p in init([35, 32, 10], 0)])
tests: |
  import numpy as np
  p = init([35, 32, 10], 0)
  check([q.shape for q in p] == [(35, 32), (32,), (32, 10), (10,)], "init([35, 32, 10], 0) should give shapes (35, 32), (32,), (32, 10) and (10,).")
  check(not p[1].any() and not p[3].any(), "The biases should start at zero.")
  big = init([400, 300], 1)[0]
  check(abs(big.std() - np.sqrt(2 / 400)) < 0.005, "The weights should have a standard deviation of about sqrt(2 / inputs).")
  check(len(init([4, 3, 3, 2], 2)) == 6, "Three layers give six arrays.")
  check(np.allclose(init([5, 2], 9)[0], init([5, 2], 9)[0]), "The same seed should give the same weights.")
hints:
  - "zip(layer_sizes, layer_sizes[1:]) gives each layer's (inputs, neurons)."
  - "Append rng.normal(0, np.sqrt(2 / inputs), (inputs, neurons)), then np.zeros(neurons)."
```

## Warm-up 2: the most common mistake

````exercise
title: The most common mistake
prompt: |
  Write `most_common_mistake(y_true, y_pred)`, which returns `(true_digit, predicted_digit, count)` for the mix-up that happens most often among the **wrong** predictions. Use this trick: write each wrong pair as one number, `true × 10 + predicted` (so true 4 predicted as 9 becomes 49), count them with `np.bincount(..., minlength=100)`, and split the winner back into its two digits with `// 10` and `% 10`. If several mix-ups tie, the smallest code wins (that is what `argmax` does).

  For the starter's predictions, print the result:

  ```text
  (4, 9, 3)
  ```
starter: |
  import numpy as np

  y_true = np.array([4, 4, 1, 7, 4, 3, 8, 7, 4, 1])
  y_pred = np.array([9, 9, 1, 1, 9, 3, 3, 7, 4, 7])

  def most_common_mistake(y_true, y_pred):
      return (0, 0, 0)
solution: |
  import numpy as np

  y_true = np.array([4, 4, 1, 7, 4, 3, 8, 7, 4, 1])
  y_pred = np.array([9, 9, 1, 1, 9, 3, 3, 7, 4, 7])

  def most_common_mistake(y_true, y_pred):
      wrong = y_true != y_pred
      codes = y_true[wrong] * 10 + y_pred[wrong]
      counts = np.bincount(codes, minlength=100)
      top = int(counts.argmax())
      return (top // 10, top % 10, int(counts[top]))

  print(most_common_mistake(y_true, y_pred))
tests: |
  import numpy as np
  check(most_common_mistake(y_true, y_pred) == (4, 9, 3), "The most common mistake is 4 read as 9, 3 times.")
  check(most_common_mistake(np.array([2, 2, 5]), np.array([7, 7, 5])) == (2, 7, 2), "For [2, 2, 5] predicted as [7, 7, 5], the answer is (2, 7, 2).")
  check(most_common_mistake(np.array([0, 3]), np.array([8, 5])) == (0, 8, 1), "On a tie, the smallest code (08) wins.")
  check(output.strip() == "(4, 9, 3)", "Print the most common mistake.")
hints:
  - "wrong = y_true != y_pred keeps only the mistakes."
  - "codes = y_true[wrong] * 10 + y_pred[wrong]; counts = np.bincount(codes, minlength=100)."
  - "top = counts.argmax(); the digits are top // 10 and top % 10."
````

## The recogniser

Now build the whole thing. Train first, then look at the numbers, then look at the mistakes.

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
        """Return a picture of one image as text, using # for ink."""
        rows = np.asarray(image).reshape(7, 5)
        return "\n".join("".join("#" if v > 0.5 else "." for v in row) for row in rows)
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

## Check your work

Your network should read about 93% of new digits correctly, against about 59% for the template baseline. Look at the most common mistake it makes. Is it a confusion you might make yourself, with messy handwriting? Digits that share many pixels, such as 0 and 9, or 1 and 7, are the ones a network confuses most.

Then think about what the network actually did. Nobody told it what a 3 looks like, where its curves are, or how to ignore noise and shifts. It worked that out by itself, from 2,000 examples and a few hundred small steps downhill. The hidden layer learned its own features, ones that survive noise and shifting, which a fixed template cannot.

```quiz
- q: "Why does the network beat the template baseline by so much?"
  options:
    - "It memorised the validation pictures"
    - "Its hidden layer learns features that survive noise and shifts, instead of comparing raw pixels with one fixed picture"
    - "It looks at more pictures when it predicts"
  answer: 1
  explain: "Learned features generalise better than fixed templates when the inputs vary."
- q: "The checks test your network on 1,000 newly made pictures. Why?"
  options:
    - "To make the test longer"
    - "Only pictures the network has never seen show whether it generalises"
    - "Because the validation pictures are too easy"
  answer: 1
  explain: "Fresh data is the honest test of a model."
- q: "Why does `predict` not need softmax?"
  options:
    - "Softmax would make it slower and change the answer"
    - "Softmax never changes which score is biggest, so argmax of the scores gives the same class"
    - "Because the network has no output layer"
  answer: 1
  explain: "Bigger scores always get bigger probabilities, so the winner is the same."
- q: "Each picture of 7 rows × 5 columns is flattened. How many inputs does the network have?"
  options:
    - "12"
    - "35"
    - "10"
  answer: 1
  explain: "7 × 5 = 35 pixels, one input each."
- q: "What do the labels look like after `np.eye(10)[y]`?"
  options:
    - "One row of 10 numbers per picture, all 0 except a 1 at the correct digit"
    - "The digits themselves, 0 to 9"
    - "The probabilities from the network"
  answer: 0
  explain: "One-hot rows, which can be compared directly with the softmax probabilities."
```

## Module complete

You have built k-nearest neighbours, logistic regression and a neural network from scratch, and judged them honestly with the right numbers. That is the heart of modern machine learning, and you understand every line of it. The last content module turns to the area that has made AI famous: **language**. How do computers work with words, and how do AI chatbots actually work?
