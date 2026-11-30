---
title: Bag of words and sentiment
status: published
packages: [numpy]
description: Build a sentiment classifier from scratch with bag-of-words features and logistic regression, avoid leakage when building the vocabulary, read what the model learned, and see where word counts fail.
objectives:
  - "Turn reviews into binary bag-of-words features and train a sentiment classifier"
  - "Build the vocabulary from training data only, and evaluate on held-out reviews"
  - "Interpret word weights, and explain the limits of bag-of-words models"
---
**Sentiment analysis** decides whether a text is positive or negative: product reviews, support tickets, survey comments. It is a classification problem, and you already have both halves of the solution: text vectors from the last lesson and logistic regression from Module 16.

## Words as features

For short texts, it is often enough to record whether each vocabulary word **appears** (1) or not (0), ignoring counts. Each word then gets a weight: positive words push the score up, negative words push it down.

```python run
import re
import numpy as np

texts = ["great coffee and friendly staff", "cold coffee and rude staff", "friendly and quick",
         "slow and rude", "great cake", "stale cake", "quick friendly service", "slow cold service"]
labels = np.array([1, 0, 1, 0, 1, 0, 1, 0])

def tokens(t):
    return [w for w in re.findall(r"[a-z']+", t.lower()) if w != "and"]

vocab = {w: i for i, w in enumerate(sorted({w for t in texts for w in tokens(t)}))}

def features(docs):
    X = np.zeros((len(docs), len(vocab)))
    for row, d in enumerate(docs):
        for w in tokens(d):
            if w in vocab:
                X[row, vocab[w]] = 1
    return X

X = features(texts)
w, b = np.zeros(len(vocab)), 0.0
for _ in range(300):
    p = 1 / (1 + np.exp(-(X @ w + b)))
    w -= 1.0 * X.T @ (p - labels) / len(labels)
    b -= 1.0 * np.mean(p - labels)

for review in ["friendly staff, great service", "rude and slow", "the cake was cold"]:
    prob = 1 / (1 + np.exp(-(features([review]) @ w + b)))[0]
    print(f"{review!r}: {prob:.2f} positive")
for word, weight in sorted(zip(vocab, w), key=lambda p: p[1]):
    print(f"{word:>9} {weight:+.2f}")
```

The weights are the model's explanation of itself: "friendly" and "great" carry positive weight, "rude" and "cold" negative. Words that appear equally in both classes ("coffee", "staff") stay near zero.

## Avoiding leakage

The vocabulary is part of the model, so it must be built from the **training** texts only. If test reviews contribute words to the vocabulary, information from the test set has leaked into training. At prediction time, words the model has never seen are simply ignored.

## Where counting words fails

Bag of words cannot see order, so it cannot see **negation**: "not good" contains "good", and "the coffee was not cold" contains "cold". It also misses sarcasm ("great, another delay") and words whose meaning depends on context. A common partial fix adds **bigrams** (pairs of neighbouring words, such as `not_cold`) as extra features. The real fix is a model that reads words in context, which is what the rest of this module builds towards.

## The review classifier

````exercise
title: Train a sentiment classifier
prompt: |
  `reviews.csv` has 48 short reviews labelled 1 (positive) or 0 (negative). Write:

  - `tokenize(text)`: lowercase tokens matching `[a-z']+`, without `STOP_WORDS`;
  - `build_vocab(texts)`: alphabetical indexes for the distinct tokens;
  - `features(texts, vocab)`: binary bag-of-words features (1 if the word appears), unknown words ignored;
  - `train(X, y, lr=1.0, epochs=500)`: logistic regression by gradient descent from zeros, returning `(w, b)`.

  Split with `order = np.random.default_rng(3).permutation(48)`, taking the first 12 as the test set. Build the vocabulary from the **training** reviews only, train, and print the test accuracy as a percentage.
files:
  reviews.csv: |
    label,text
    1,Lovely coffee and friendly staff
    1,The bread was fresh and the service was quick
    1,Great value and a warm welcome
    1,Comfortable seats and the train arrived on time
    1,Friendly staff made our stay wonderful
    1,Excellent breakfast with fresh juice
    1,Quiet room and a very comfortable bed
    1,Quick service and delicious cake
    1,The guide was helpful and the tour was great
    1,Clean station and clear signs
    1,Wonderful view from the window and tasty food
    1,The staff were kind and helpful
    1,Fast delivery and the pizza was still hot
    1,Great coffee and a relaxed atmosphere
    1,On time and the journey was smooth
    1,Delicious pastries and fair prices
    1,The room was spotless and the location perfect
    1,Helpful driver and a comfortable bus
    1,Excellent food and lovely music
    1,The app was easy and the tickets arrived quickly
    1,Friendly welcome and great breakfast
    1,Fresh bread every morning and kind staff
    1,Smooth check in and a clean room
    1,Tasty food and quick friendly service
    0,Cold coffee and rude staff
    0,The train was late and the seats were dirty
    0,Slow service and the bread was stale
    0,Noisy room and an uncomfortable bed
    0,The delivery was late and the food was cold
    0,Overpriced and the staff were unhelpful
    0,Dirty tables and a long wait
    0,The bus never arrived and nobody helped
    0,Stale pastries and bitter coffee
    0,The app crashed and the tickets never arrived
    0,Rude driver and a crowded bus
    0,The room smelled and the shower was broken
    0,Long queue and the cake was dry
    0,Terrible service and cold food
    0,The station was dirty and the signs were confusing
    0,Late again and the carriage was crowded
    0,Unfriendly staff and a slow check in
    0,The juice was warm and the breakfast was poor
    0,Broken heating and a noisy street
    0,Expensive tickets and a delayed train
    0,The pizza arrived cold and late
    0,Bitter coffee and a dirty cup
    0,Awful music and rude waiters
    0,The tour was boring and the guide was late
starter: |
  import csv
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "and", "was", "were", "an", "is", "every", "from", "with", "of", "to", "our", "in", "for", "still", "very", "again", "made", "nobody", "never"}

  with open("reviews.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))
  texts = [r["text"] for r in rows]
  y = np.array([int(r["label"]) for r in rows])
solution: |
  import csv
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "and", "was", "were", "an", "is", "every", "from", "with", "of", "to", "our", "in", "for", "still", "very", "again", "made", "nobody", "never"}

  with open("reviews.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))
  texts = [r["text"] for r in rows]
  y = np.array([int(r["label"]) for r in rows])

  def tokenize(text):
      return [t for t in re.findall(r"[a-z']+", text.lower()) if t not in STOP_WORDS]

  def build_vocab(texts):
      return {w: i for i, w in enumerate(sorted({t for text in texts for t in tokenize(text)}))}

  def features(texts, vocab):
      X = np.zeros((len(texts), len(vocab)))
      for row, text in enumerate(texts):
          for t in tokenize(text):
              if t in vocab:
                  X[row, vocab[t]] = 1
      return X

  def train(X, y, lr=1.0, epochs=500):
      w, b = np.zeros(X.shape[1]), 0.0
      for _ in range(epochs):
          p = 1 / (1 + np.exp(-(X @ w + b)))
          w -= lr * X.T @ (p - y) / len(y)
          b -= lr * np.mean(p - y)
      return w, b

  order = np.random.default_rng(3).permutation(48)
  test, train_idx = order[:12], order[12:]
  vocab = build_vocab([texts[i] for i in train_idx])
  w, b = train(features([texts[i] for i in train_idx], vocab), y[train_idx])
  pred = (features([texts[i] for i in test], vocab) @ w + b >= 0).astype(int)
  print(f"{(pred == y[test]).mean():.0%}")
tests: |
  import numpy as np
  order = np.random.default_rng(3).permutation(48)
  tr, te = order[12:], order[:12]
  v = build_vocab([texts[i] for i in tr])
  all_v = build_vocab(texts)
  check(len(v) < len(all_v), "Build the vocabulary from the training reviews only.")
  check(tokenize("The Coffee was GREAT, isn't it?") == ["coffee", "great", "isn't", "it"], "tokenize should lowercase, keep apostrophes and remove only the stop words.")
  Xf = features(["great great coffee", "zzz"], v)
  check(Xf[0, v["great"]] == 1 and Xf[1].sum() == 0, "features should be binary (1 even if a word repeats) and ignore unknown words.")
  w, b = train(features([texts[i] for i in tr], v), y[tr])
  acc = float(((features([texts[i] for i in te], v) @ w + b >= 0).astype(int) == y[te]).mean())
  check(acc >= 0.9, "Test accuracy should be at least 90% (got {:.0%}).".format(acc))
  check(output.strip() == f"{acc:.0%}", "Print the test accuracy as a percentage.")
hints:
  - "Split the indexes first, then build the vocabulary from `[texts[i] for i in train_idx]`."
  - "Binary features: set `X[row, vocab[t]] = 1` rather than adding."
  - "A probability of at least 0.5 is the same as a score of at least 0: `(X @ w + b >= 0)`."
````

````exercise
title: What did it learn?
prompt: |
  Write `top_words(w, vocab, k)` returning two lists: the `k` words with the most **negative** weights (most negative first) and the `k` words with the most **positive** weights (most positive first).

  Test it on the small model in the starter and print both lists for `k=2`:

  `['rude', 'cold'] ['great', 'friendly']`
starter: |
  import numpy as np

  vocab = {"cake": 0, "cold": 1, "friendly": 2, "great": 3, "rude": 4, "service": 5}
  w = np.array([0.1, -1.4, 1.6, 2.0, -1.9, 0.05])
solution: |
  import numpy as np

  vocab = {"cake": 0, "cold": 1, "friendly": 2, "great": 3, "rude": 4, "service": 5}
  w = np.array([0.1, -1.4, 1.6, 2.0, -1.9, 0.05])

  def top_words(w, vocab, k):
      words = {i: word for word, i in vocab.items()}
      order = np.argsort(w)
      negative = [words[i] for i in order[:k]]
      positive = [words[i] for i in order[::-1][:k]]
      return negative, positive

  neg, pos = top_words(w, vocab, 2)
  print(neg, pos)
tests: |
  import numpy as np
  check(top_words(w, vocab, 2) == (["rude", "cold"], ["great", "friendly"]), "top_words(w, vocab, 2) should be (['rude', 'cold'], ['great', 'friendly']).")
  v2 = {"a": 0, "b": 1, "c": 2}
  check(top_words(np.array([3.0, -1.0, 0.5]), v2, 1) == (["b"], ["a"]), "Use the vocabulary to turn indexes back into words.")
  check(output.strip() == "['rude', 'cold'] ['great', 'friendly']", "Print the two lists.")
hints:
  - "Invert the vocabulary: `{i: word for word, i in vocab.items()}`."
  - "`np.argsort(w)` lists indexes from the most negative weight to the most positive."
````

```quiz
- q: "Why must the vocabulary be built from the training reviews only?"
  options:
    - "It is faster"
    - "Using test reviews would leak information from the test set into the model"
    - "Test reviews have no words"
  answer: 1
  explain: "The vocabulary is part of the model; test data must stay unseen."
- q: "Why might a bag-of-words model call \"not bad at all\" negative?"
  options:
    - "It contains 'bad', and the model cannot see the negation in front of it"
    - "It is too short"
    - "It has no vocabulary"
  answer: 0
  explain: "Ignoring word order means ignoring negation, sarcasm and context."
- q: "In a trained sentiment model, a word with a large positive weight…"
  options:
    - "appears in every review"
    - "pushes reviews towards the positive class"
    - "is a stop word"
  answer: 1
  explain: "Weights show the direction and strength of each word's influence."
```

## Key ideas

- Binary bag-of-words features + logistic regression make a solid sentiment baseline.
- Build the vocabulary from training data only; ignore unknown words at prediction time.
- Word weights explain the model's behaviour.
- Word counts miss order, negation and context; bigrams help a little; contextual models help a lot.
