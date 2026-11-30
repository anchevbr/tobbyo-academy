---
title: Attention, explained
status: published
packages: [numpy]
description: Understand the attention mechanism at the heart of transformers, with queries, keys and values, implement scaled dot-product attention and causal masking in NumPy, and see how a transformer block is assembled.
objectives:
  - "Explain why a word's representation should depend on its context"
  - "Implement scaled dot-product attention with queries, keys and values"
  - "Apply a causal mask, and describe multi-head attention and transformer blocks"
---
The word "bank" means different things in "the bank raised its rates" and "we sat on the river bank". An embedding gives "bank" one fixed vector, but its meaning depends on the other words around it. **Attention** lets each token build a new representation by gathering information from the tokens that matter to it. It is the central idea of the transformer, the architecture behind today's language models.

## Queries, keys and values

For every token, the model computes three vectors by multiplying its embedding by three learned matrices:

- a **query**: what this token is looking for;
- a **key**: what this token offers, to be matched against queries;
- a **value**: the information this token passes on if it is attended to.

Each token compares its query with every token's key (a dot product). Large dot products mean "relevant". Softmax turns the scores into weights that sum to 1, and the token's output is the **weighted average of the values**:

```text
Attention(Q, K, V) = softmax( Q Kᵀ / √d ) V
```

`d` is the length of the key vectors; dividing by `√d` keeps the scores in a range where softmax still spreads its weight sensibly.

## In NumPy

Here are three tokens with hand-made 2-dimensional queries, keys and values, so you can follow every number:

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

tokens = ["river", "bank", "money"]
Q = np.array([[1.0, 0.0], [0.9, 0.1], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.6, 0.6], [0.0, 1.0]])
V = np.array([[1.0, 0.0], [0.5, 0.5], [0.0, 1.0]])   # value dimensions: [nature, finance]

scores = Q @ K.T / np.sqrt(K.shape[1])
weights = softmax(scores)
out = weights @ V
for t, w, o in zip(tokens, weights, out):
    print(f"{t:<6} attends {np.round(w, 2)}  →  output {np.round(o, 2)}")
```

Each row of `weights` says how much one token attends to every token. In this toy example, "bank" next to "river" draws mostly on nature-like information. In a real model, Q, K and V come from learned matrices, so the network learns **what to look for** during training.

All tokens are processed at once with matrix multiplications, which is why transformers run so efficiently on GPUs, and why every token can relate directly to every other one, however far apart.

## Causal masking

A language model predicts the next token, so when processing token 3 it must not see tokens 4, 5, … (that would be cheating: the answer is right there). A **causal mask** sets the scores for future positions to minus infinity before the softmax, which makes their weights exactly 0:

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

n = 4
scores = np.zeros((n, n))                          # equal scores, to show the mask clearly
mask = np.triu(np.ones((n, n), dtype=bool), k=1)   # True above the diagonal: the future
scores[mask] = -np.inf
print(softmax(scores).round(2))
```

Token 1 can only attend to itself, token 2 to tokens 1 and 2, and so on.

## Order, heads and blocks

- **Position.** Attention by itself ignores order: shuffle the tokens and each one gets the same weighted average. Transformers therefore add **positional information** to the embeddings, so "dog bites man" and "man bites dog" differ.
- **Multiple heads.** A model runs several attention operations in parallel, each with its own Q, K and V matrices (**multi-head attention**), so different heads can track different relationships, such as grammar in one and meaning in another, and concatenates their outputs.
- **Transformer blocks.** A block combines multi-head attention with a small feed-forward network (two layers, as in Module 16) applied to each token, plus **residual connections** (adding each layer's input to its output) and normalisation, which help very deep stacks train. A large language model stacks many such blocks, then a final layer and softmax give the next-token probabilities.

Every piece of that is something you have now built: embeddings, matrix multiplication, softmax, two-layer networks, and training by gradient descent with backpropagation. The difference in today's systems is scale, engineering and data.

````exercise
title: Scaled dot-product attention
prompt: |
  Write `attention(Q, K, V, mask=None)` returning `(output, weights)`:

  - scores `Q @ K.T / √d`, where `d` is the number of columns of `K`;
  - if `mask` is given (a boolean array, `True` where attention is **not** allowed), set those scores to `-np.inf`;
  - weights: row-wise softmax of the scores; output: `weights @ V`.

  Also write `causal_mask(n)`, the `(n, n)` boolean mask that hides future positions. Print the weights for the starter's tokens with a causal mask, rounded to 2 decimals.
starter: |
  import numpy as np

  rng = np.random.default_rng(0)
  Q, K, V = rng.normal(0, 1, (3, 4, 8))

  def softmax(s):
      e = np.exp(s - s.max(axis=-1, keepdims=True))
      return e / e.sum(axis=-1, keepdims=True)
solution: |
  import numpy as np

  rng = np.random.default_rng(0)
  Q, K, V = rng.normal(0, 1, (3, 4, 8))

  def softmax(s):
      e = np.exp(s - s.max(axis=-1, keepdims=True))
      return e / e.sum(axis=-1, keepdims=True)

  def attention(Q, K, V, mask=None):
      scores = Q @ K.T / np.sqrt(K.shape[1])
      if mask is not None:
          scores = np.where(mask, -np.inf, scores)
      weights = softmax(scores)
      return weights @ V, weights

  def causal_mask(n):
      return np.triu(np.ones((n, n), dtype=bool), k=1)

  out, w = attention(Q, K, V, causal_mask(4))
  print(w.round(2))
tests: |
  import numpy as np
  out, w = attention(Q, K, V)
  s = Q @ K.T / np.sqrt(8); e = np.exp(s - s.max(1, keepdims=True)); ref_w = e / e.sum(1, keepdims=True)
  check(np.allclose(w, ref_w) and np.allclose(out, ref_w @ V), "Without a mask: weights = softmax(QKᵀ/√d), output = weights @ V.")
  check(out.shape == (4, 8) and np.allclose(w.sum(axis=1), 1), "One output row per query; each row of weights sums to 1.")
  m = causal_mask(4)
  check(m.dtype == bool and m.shape == (4, 4) and m[0, 1] and not m[1, 0] and not m[2, 2], "causal_mask(4) should be True above the diagonal only.")
  out_c, w_c = attention(Q, K, V, m)
  check(np.allclose(np.triu(w_c, 1), 0) and np.allclose(w_c[0], [1, 0, 0, 0]), "With the causal mask, no weight goes to future positions.")
  V2 = V.copy(); V2[3] += 10
  out_c2, _ = attention(Q, K, V2, m)
  check(np.allclose(out_c[:3], out_c2[:3]), "With the mask, changing the last token's value must not change the earlier outputs.")
  check(output.strip() == str(w_c.round(2)), "Print the masked weights rounded to 2 decimals.")
hints:
  - "`scores = Q @ K.T / np.sqrt(K.shape[1])`."
  - "`np.where(mask, -np.inf, scores)` hides the masked positions."
  - "`np.triu(np.ones((n, n), dtype=bool), k=1)` is True strictly above the diagonal."
````

```quiz
- q: "In attention, what does the softmax over QKᵀ produce?"
  options:
    - "The next token"
    - "For each token, weights over all tokens that sum to 1, saying how much to draw from each"
    - "The embeddings"
  answer: 1
  explain: "The output is the weighted average of the value vectors using those weights."
- q: "Why do language models use a causal mask?"
  options:
    - "To make training faster"
    - "So that predicting a token never uses the tokens that come after it"
    - "To remove stop words"
  answer: 1
  explain: "When learning to predict the future, the model must not see it."
- q: "Why do transformers add positional information to embeddings?"
  options:
    - "Attention on its own ignores word order"
    - "To make the vectors longer"
    - "To mark the end of a sentence"
  answer: 0
  explain: "Weighted averages do not depend on order, so position must be encoded explicitly."
```

## Key ideas

- Attention lets each token build its representation from the tokens most relevant to it.
- Queries are matched with keys; softmax of `QKᵀ/√d` weights the values.
- A causal mask stops tokens attending to the future; position must be added explicitly.
- Transformers stack blocks of multi-head attention and feed-forward layers, with residual connections.
