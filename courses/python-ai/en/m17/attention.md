---
title: Attention, explained
status: published
packages: [numpy]
description: The idea at the heart of today's language models. Every word looks at the other words and decides how much each matters, using queries, keys, values, softmax and a mask so it cannot peek ahead.
objectives:
  - "Explain why a word's meaning depends on the words around it"
  - "Describe queries, keys and values with the picture of a library search"
  - "Compute scaled dot-product attention step by step, by hand and with NumPy"
  - "Explain the causal mask, positions, multiple heads and transformer blocks"
---
Read these two sentences:

- "We sat on the river **bank** and watched the ducks."
- "She put her savings in the **bank**."

The word "bank" is spelled exactly the same, but it means two completely different things. How do you know which one? You look at the **other words**: "river" and "ducks" in the first, "savings" in the second.

Here is another one: "The dog chased the ball because **it** was bouncing." What does "it" mean? You look back and decide: the ball, not the dog.

When you read, every word quietly **pays attention** to the other words that help explain it. An embedding, from two lessons ago, gives "bank" one fixed vector, whatever sentence it is in. **Attention** lets each word build a new vector that mixes in information from the words that matter to it, so "bank" next to "river" ends up meaning something different from "bank" next to "money". Attention is the central idea of the **transformer**, the design behind today's large language models.

## A library search: queries, keys and values

Imagine you walk into a library looking for something about volcanoes. You have a **question** in your head: "volcanoes". Every book has a **label** on its spine: "dinosaurs", "volcanoes and earthquakes", "football". You compare your question with every label, and the better a label matches, the more of that book you read. What you take home is a **mix** of the **contents** of the books, mostly from the best-matching ones.

Attention works exactly like that. For every token, the model makes three vectors:

| Vector | In the library | In attention |
|---|---|---|
| **query** | your question | what this token is looking for |
| **key** | the label on each book's spine | what each token offers, to be matched against queries |
| **value** | the contents of each book | the information each token passes on if it is chosen |

Each token compares its query with **every** token's key, with a dot product (Module 13): a big dot product means a good match. Softmax (Module 16) turns the match scores into **weights** that add up to 1. The token's new vector is the **weighted average of the values**: mostly the values of the tokens that matched best. In one line:

```text
Attention(Q, K, V) = softmax( Q Kᵀ / √d ) V
```

`d` is the length of the key vectors. Dividing by `√d` keeps the scores from getting too big when vectors are long; very big scores would make the softmax put almost all the weight on one token, which makes training hard.

In a real transformer, the queries, keys and values are made by multiplying each token's embedding by three weight matrices, and those matrices are **learned** with backpropagation (Module 16). So the network learns by itself what each word should look for.

## Bank, step by step

Let us follow the "bank" example with tiny 2-number vectors, so you can see every step. The two numbers mean [nature, money]. The values say what each word **means**: "river" is all nature, "money" is all money, "bank" on its own is half and half. The keys say what each word **offers** to others. "bank" asks the same question in both sentences, with the query (1, 1): "what kind of place am I?".

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

keys = {"the": [0, 0], "river": [3, 0], "money": [0, 3], "bank": [0.5, 0.5]}
values = {"the": [0, 0], "river": [1, 0], "money": [0, 1], "bank": [0.5, 0.5]}
query_of_bank = np.array([1.0, 1.0])

for sentence in [["the", "river", "bank"], ["the", "money", "bank"]]:
    K = np.array([keys[w] for w in sentence], dtype=float)
    V = np.array([values[w] for w in sentence], dtype=float)
    scores = query_of_bank @ K.T / np.sqrt(2)
    weights = softmax(scores)
    print(sentence, "weights", weights.round(2), "-> bank means", (weights @ V).round(2))
```

Let us check the first sentence by hand:

1. **Scores.** The dot products of the query (1, 1) with the keys: "the" (0, 0) gives 0; "river" (3, 0) gives 3; "bank" (0.5, 0.5) gives 1. Divided by √2 ≈ 1.41: 0, 2.12 and 0.71.
2. **Weights.** Softmax turns them into 0.09, 0.73 and 0.18. "bank" pays 73% of its attention to "river".
3. **Mix.** 0.73 × river's value (1, 0) + 0.18 × bank's value (0.5, 0.5) + 0.09 × (0, 0) = (0.82, 0.09): mostly **nature**.

In the second sentence, the weights are the same (the money key matches the query just as well), but the values mixed in are different, so "bank" comes out as (0.09, 0.82): mostly **money**. Same word, same query, different meaning, depending on its neighbours. That is what attention gives a language model.

## All the words at once

In a real sentence, **every** word asks its own question at the same time. With one row per token in `Q`, `K` and `V`, a single matrix multiplication `Q @ K.T` gives a whole table of scores: row i holds the scores of token i's query against every key. Softmax along each row gives a table of weights, and `weights @ V` gives every token's new vector:

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

tokens = ["the", "river", "bank"]
Q = np.array([[0.0, 0.0], [1.0, 0.0], [1.0, 1.0]])
K = np.array([[0.0, 0.0], [3.0, 0.0], [0.5, 0.5]])
V = np.array([[0.0, 0.0], [1.0, 0.0], [0.5, 0.5]])

weights = softmax(Q @ K.T / np.sqrt(K.shape[1]))
for token, row in zip(tokens, weights):
    print(f"{token:<6} attends {row.round(2)}")
print((weights @ V).round(2))
```

Each row of the weights table adds up to 1. Because everything is matrix multiplication, attention runs extremely fast on the graphics processors (GPUs) that AI is trained on, and every token can look directly at every other token, however far apart they are in the text.

## No peeking: the causal mask

A language model learns by predicting the next token (last lesson). While it works on token 3, it must **not** look at tokens 4, 5 and beyond, because the answer would be right there: that would be cheating, like reading the answers at the back of the book. A **causal mask** covers up the future, like a sheet of paper sliding down the page. The scores for future positions are set to minus infinity before the softmax, so their weights become exactly 0:

```python run
import numpy as np

def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

n = 4
scores = np.zeros((n, n))                          # equal scores, to show the mask clearly
mask = np.triu(np.ones((n, n), dtype=bool), k=1)   # True above the diagonal: the future
print(mask)
scores[mask] = -np.inf
print(softmax(scores).round(2))
```

`np.triu(..., k=1)` keeps only the part above the diagonal (the "upper triangle"). The first token can only attend to itself; the second to the first two; and so on. Each row shares its attention among the tokens it is allowed to see.

## Order, heads and blocks

Three more ideas complete the picture of a transformer:

- **Positions.** Attention on its own does not know word order: shuffle the tokens, and each one gets the same weighted mix. But "dog bites man" and "man bites dog" are very different! So transformers add information about each token's **position** to its embedding before attention.
- **Multiple heads.** A transformer runs several attentions side by side, each with its own query, key and value matrices: **multi-head attention**. Different heads can learn to track different things: one might link pronouns like "it" to the nouns they mean, another might link verbs to their subjects.
- **Transformer blocks.** A block is multi-head attention followed by a small two-layer network (exactly like Module 16) applied to every token, with a couple of tricks that help very deep networks train. A large language model stacks dozens of these blocks. At the end, a final layer and softmax give the probabilities of the next token.

Look at that list again: embeddings, matrix multiplication, softmax, two-layer networks, and training with gradient descent and backpropagation. You have built **every one** of those pieces yourself in this course. What makes today's systems so powerful is their enormous size, clever engineering and huge amounts of data, but the pieces are the ones you know.

## Common mistakes

**Forgetting the √d.** Without it, scores grow with the vector length, and the softmax puts nearly all the weight on one token.

**Taking the softmax over the wrong axis.** Each **row** (one query against all keys) must add up to 1: `axis=-1`.

**Masking the wrong triangle.** The future is **above** the diagonal: `np.triu(..., k=1)`.

**Thinking attention knows word order.** It needs positional information added to the embeddings.

## Your turn

```exercise
title: Match the query
prompt: |
  Write `scores(query, keys)`, which returns the dot product of one query vector with every row of `keys`, divided by `√d` (where `d` is the length of the query), as an array.

  Then write `weights(query, keys)`, which turns those scores into attention weights with softmax.

  Print `scores` and `weights` for the starter's query and keys, rounded to 2 decimals: `[0.   2.12 0.71]` and `[0.09 0.73 0.18]`
starter: |
  import numpy as np

  query = np.array([1.0, 1.0])
  keys = np.array([[0.0, 0.0], [3.0, 0.0], [0.5, 0.5]])

  def scores(query, keys):
      return np.zeros(len(keys))

  def weights(query, keys):
      return np.zeros(len(keys))
solution: |
  import numpy as np

  query = np.array([1.0, 1.0])
  keys = np.array([[0.0, 0.0], [3.0, 0.0], [0.5, 0.5]])

  def scores(query, keys):
      return keys @ query / np.sqrt(len(query))

  def weights(query, keys):
      s = scores(query, keys)
      e = np.exp(s - s.max())
      return e / e.sum()

  print(scores(query, keys).round(2))
  print(weights(query, keys).round(2))
tests: |
  import numpy as np
  check(np.allclose(scores(query, keys), [0, 3 / np.sqrt(2), 1 / np.sqrt(2)]), "scores should be [0, 3/√2, 1/√2].")
  w = weights(query, keys)
  check(abs(w.sum() - 1) < 1e-12, "The weights should add up to 1.")
  check(np.allclose(w, np.exp(scores(query, keys)) / np.exp(scores(query, keys)).sum()), "weights should be the softmax of the scores.")
  check(np.allclose(scores(np.array([1.0, 0, 0, 0]), np.array([[2.0, 0, 0, 0]])), [1.0]), "With d = 4, a dot product of 2 becomes 2 / √4 = 1.")
  check(output_lines == ["[0.   2.12 0.71]", "[0.09 0.73 0.18]"], "Print the rounded scores, then the rounded weights.")
hints:
  - "keys @ query gives one dot product per key; divide by np.sqrt(len(query))."
  - "Softmax: e = np.exp(s - s.max()), then e / e.sum()."
```

```exercise
title: Who does "it" attend to?
prompt: |
  In the sentence `"the dog chased the ball because it bounced"`, a trained attention head gave the token "it" the weights in the starter (one per token). Write `most_attended(tokens, weights)`, which returns the token with the biggest weight, and `mix(weights, values)`, which returns the weighted average of the value vectors (`weights @ values`).

  Print `most_attended(tokens, weights_of_it)`: `ball`
starter: |
  import numpy as np

  tokens = ["the", "dog", "chased", "the", "ball", "because", "it", "bounced"]
  weights_of_it = np.array([0.01, 0.12, 0.03, 0.01, 0.71, 0.02, 0.06, 0.04])
  values = np.eye(8)

  def most_attended(tokens, weights):
      return tokens[0]

  def mix(weights, values):
      return values[0]
solution: |
  import numpy as np

  tokens = ["the", "dog", "chased", "the", "ball", "because", "it", "bounced"]
  weights_of_it = np.array([0.01, 0.12, 0.03, 0.01, 0.71, 0.02, 0.06, 0.04])
  values = np.eye(8)

  def most_attended(tokens, weights):
      return tokens[int(np.argmax(weights))]

  def mix(weights, values):
      return weights @ values

  print(most_attended(tokens, weights_of_it))
tests: |
  import numpy as np
  check(most_attended(tokens, weights_of_it) == "ball", "'it' pays most attention to 'ball'.")
  check(most_attended(["a", "b"], np.array([0.6, 0.4])) == "a", "most_attended should work for any tokens.")
  out = mix(np.array([0.25, 0.75]), np.array([[4.0, 0.0], [0.0, 8.0]]))
  check(np.allclose(out, [1.0, 6.0]), "mix([0.25, 0.75], [[4, 0], [0, 8]]) should be [1, 6].")
  check(np.allclose(mix(weights_of_it, values), weights_of_it), "Mixing the rows of the identity matrix gives back the weights.")
  check(output.strip() == "ball", "Print the most attended token.")
hints:
  - "np.argmax(weights) gives the position of the biggest weight."
  - "The weighted average of the values is weights @ values."
```

````exercise
title: Scaled dot-product attention
prompt: |
  Write `attention(Q, K, V, mask=None)` returning `(output, weights)`:

  - scores `Q @ K.T / √d`, where `d` is the number of columns of `K`;
  - if `mask` is given (a boolean array, `True` where attention is **not** allowed), set those scores to `-np.inf`;
  - weights: row-wise softmax of the scores; output: `weights @ V`.

  Also write `causal_mask(n)`, the `(n, n)` boolean mask that hides future positions. Print the weights for the starter's 4 tokens with a causal mask, rounded to 2 decimals. (The starter's `Q, K, V = rng.normal(0, 1, (3, 4, 8))` makes three random 4 × 8 tables at once.)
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
- q: "How does attention help a model understand the word \"bank\" in \"the river bank\"?"
  options:
    - "It looks the word up in a dictionary"
    - "The token for \"bank\" mixes in information from \"river\", so its vector leans towards the nature meaning"
    - "It deletes the word \"river\""
  answer: 1
  explain: "Each token's new vector is a weighted mix of the other tokens' values."
- q: "In the library picture, what are the keys?"
  options:
    - "The questions people bring"
    - "The labels on the books' spines, which questions are matched against"
    - "The contents of the books"
  answer: 1
  explain: "Queries are matched against keys; the values are what gets mixed in."
- q: "What does the softmax over Q Kᵀ produce?"
  options:
    - "The next token"
    - "For each token, weights over all the tokens that add up to 1"
    - "The embeddings"
  answer: 1
  explain: "Each row says how much of each token's value to mix in."
- q: "Why does a language model use a causal mask?"
  options:
    - "To make training faster"
    - "So that a token cannot look at the tokens after it, which would give away the answer"
    - "To remove rare words"
  answer: 1
  explain: "Predicting the next token is only a fair task if the future is hidden."
- q: "Why do transformers add positional information to their embeddings?"
  options:
    - "Attention on its own ignores word order, but order changes meaning"
    - "To make the vectors longer"
    - "To hide the future"
  answer: 0
  explain: "Without positions, 'dog bites man' and 'man bites dog' would look the same."
```

## Key ideas

- A word's meaning depends on its neighbours. **Attention** lets each token build a new vector from the tokens that matter to it.
- Each token has a **query** (what it looks for), a **key** (what it offers) and a **value** (what it passes on), made by learned weight matrices.
- **Scaled dot-product attention**: `softmax(Q Kᵀ / √d) V`: match queries with keys, turn the scores into weights, mix the values.
- A **causal mask** hides future tokens, so a language model cannot peek at the answer.
- Transformers add **positions**, use several **heads** at once, and stack **blocks** of attention and small two-layer networks.
- Every piece of a transformer is something you have built in this course; today's models add size, engineering and data.

## New words

- **Attention**: a way for each token to gather information from other tokens, weighted by how relevant they are.
- **Query, key, value**: the three vectors each token makes for attention.
- **Transformer**: the neural network design behind today's language models, built from attention.
- **Causal mask**: a mask that hides future tokens from each token.
- **Multi-head attention**: several attention operations running side by side.
- **Transformer block**: attention plus a small feed-forward network, stacked many times in a transformer.
- **GPU**: a graphics processor, very fast at the matrix multiplications that AI uses.
