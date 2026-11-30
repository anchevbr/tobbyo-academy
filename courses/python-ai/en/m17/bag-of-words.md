---
title: Bag of words and sentiment
status: published
packages: [numpy]
description: Teach a computer to tell happy reviews from unhappy ones. Turn each text into word features, train logistic regression on them, read what the model learned, avoid leakage, and see where counting words fails.
objectives:
  - "Explain sentiment analysis as a classification problem"
  - "Turn texts into binary bag-of-words features, and train logistic regression on them"
  - "Read a trained model's word weights to see what it learned"
  - "Explain why bag of words misses negation and context, and how word pairs help a little"
---
A café owner gets 500 online reviews a month. She cannot read them all, but she wants to know quickly: are people happy or not? Skim a few yourself, and you will notice that you do not need to read every word. Words like "delicious", "friendly" and "lovely" tell you a review is happy; words like "cold", "rude" and "dirty" tell you it is not.

Deciding whether a text is positive or negative is called **sentiment analysis**. Shops use it for reviews, companies for support messages, and researchers for surveys. It is a **classification** problem (Module 16), and you already have both halves of the solution: texts as rows of numbers, from the last lesson, and **logistic regression**, from Module 16.

## Words as features

For short texts, a simple and surprisingly good choice is to record, for each vocabulary word, whether it **appears** in the text (1) or not (0), ignoring how many times. These are called **binary** features. Then logistic regression gives each word its own **weight**: happy words get positive weights, which push the score up; unhappy words get negative weights, which push it down.

```python run
import re
import numpy as np

texts = ["great pizza and friendly staff", "cold pizza and rude staff", "friendly and quick",
         "slow and rude", "great cake", "stale cake", "quick friendly service", "slow cold service"]
labels = np.array([1, 0, 1, 0, 1, 0, 1, 0])

def tokens(text):
    return [w for w in re.findall(r"[a-z']+", text.lower()) if w != "and"]

vocab = {w: i for i, w in enumerate(sorted({w for t in texts for w in tokens(t)}))}

def features(docs):
    X = np.zeros((len(docs), len(vocab)))
    for row, doc in enumerate(docs):
        for w in tokens(doc):
            if w in vocab:
                X[row, vocab[w]] = 1
    return X

X = features(texts)
w, b = np.zeros(len(vocab)), 0.0
for _ in range(300):
    p = 1 / (1 + np.exp(-(X @ w + b)))
    w = w - 1.0 * X.T @ (p - labels) / len(labels)
    b = b - 1.0 * np.mean(p - labels)

for review in ["friendly staff, great service", "rude and slow", "the cake was cold"]:
    probability = 1 / (1 + np.exp(-(features([review]) @ w + b)))[0]
    print(f"{review!r}: {probability:.2f} positive")
print()
for word, weight in sorted(zip(vocab, w), key=lambda pair: pair[1]):
    print(f"{word:>9} {weight:+.2f}")
```

Step by step:

1. Each text becomes a row of 0s and 1s, one column per vocabulary word.
2. Logistic regression is trained exactly as in Module 16: score, sigmoid, `X.T @ (p − y) / n`, step downhill.
3. New reviews are turned into rows **with the same vocabulary**, and the model gives the probability that they are positive.

## Reading what the model learned

The weights are the model's explanation of itself. "great", "friendly" and "quick" have positive weights; "rude", "cold", "slow" and "stale" have negative ones. Words that appear equally in happy and unhappy reviews, such as "pizza", "cake" and "service", stay near zero: they say nothing about the mood.

This is a big advantage of simple models: you can **see** why they decide what they decide. If a sentiment model gave a big positive weight to a restaurant's name, you would know it had learned something silly from its data, and you could fix it.

## Avoiding leakage

The vocabulary is part of the model, so it must be built from the **training** texts only (Module 15). If the test reviews add words to the vocabulary, information from the test set has leaked into the model. When the model meets a word it has never seen, it simply ignores it.

## Where counting words fails

A bag of words cannot see the **order** of words, so it misses things any person understands at once:

- **Negation**: "not good" contains "good". "The pizza was not cold" contains "cold". The model sees the happy or unhappy word, not the "not" in front of it.
- **Sarcasm**: "Great, another hour of waiting." Contains "great"!
- **Context**: "This film was sick!" can be praise from a teenager.

A common partial fix adds **word pairs** (called **bigrams**) as extra tokens, such as `not_good` and `not_cold`. Then "not good" has its own feature, and the model can learn that it is unhappy:

```python
import re

def with_pairs(text):
    words = re.findall(r"[a-z']+", text.lower())
    return words + [a + "_" + b for a, b in zip(words, words[1:])]

print(with_pairs("The pizza was not cold"))
```

The real fix is a model that reads words **in context**, which is where the rest of this module is heading: embeddings, language models and attention.

## Common mistakes

**Building the vocabulary from all the data.** Build it from the training texts only.

**Using a different vocabulary for new texts.** New texts must be turned into features with the training vocabulary.

**Counting instead of marking presence.** For short texts, "appears or not" (1 or 0) usually works better than counts. Set `X[row, column] = 1` instead of adding.

**Trusting a bag of words with negation and sarcasm.** It cannot see word order.

## Your turn

```exercise
title: Present or not
prompt: |
  Write `features(texts, vocab)`, which returns a float array of shape `(len(texts), len(vocab))`: a 1 in a word's column if the word appears in the text (after lowercasing and finding tokens with `[a-z']+`), and 0 otherwise. A word that appears twice still gets just 1. Words not in `vocab` are ignored.

  Print `features(["Great, great pizza!", "rude staff"], vocab)`.
starter: |
  import re
  import numpy as np

  vocab = {"cold": 0, "great": 1, "pizza": 2, "rude": 3}

  def features(texts, vocab):
      return np.zeros((len(texts), len(vocab)))
solution: |
  import re
  import numpy as np

  vocab = {"cold": 0, "great": 1, "pizza": 2, "rude": 3}

  def features(texts, vocab):
      X = np.zeros((len(texts), len(vocab)))
      for row, text in enumerate(texts):
          for token in re.findall(r"[a-z']+", text.lower()):
              if token in vocab:
                  X[row, vocab[token]] = 1
      return X

  print(features(["Great, great pizza!", "rude staff"], vocab))
tests: |
  import numpy as np
  X = features(["Great, great pizza!", "rude staff"], vocab)
  check(np.shape(X) == (2, 4), "The result should have one row per text and one column per vocabulary word.")
  check(X[0].tolist() == [0, 1, 1, 0], "'Great, great pizza!' should give [0, 1, 1, 0]: 'great' is marked once, not counted twice.")
  check(X[1].tolist() == [0, 0, 0, 1], "'rude staff' should give [0, 0, 0, 1]: 'staff' is not in the vocabulary.")
  check(features([], vocab).shape == (0, 4), "No texts give an empty (0, 4) array.")
hints:
  - "Start with np.zeros((len(texts), len(vocab)))."
  - "For each token that is in vocab, set X[row, vocab[token]] = 1."
```

````exercise
title: Train a sentiment classifier
prompt: |
  `reviews.csv` has 48 short reviews of cafés, hotels and travel, labelled 1 (positive) or 0 (negative). Write:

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
  Write `top_words(w, vocab, k)`, which returns two lists: the `k` words with the most **negative** weights (most negative first) and the `k` words with the most **positive** weights (most positive first).

  Test it on the small trained model in the starter, and print both lists for `k=2`:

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

```exercise
title: Pairs of words
prompt: |
  Write `with_pairs(text)`, which returns the list of tokens (lowercased, found with `[a-z']+`) followed by every pair of neighbouring tokens joined by an underscore, such as `not_cold`.

  Print `with_pairs("The pizza was not cold")`:

  `['the', 'pizza', 'was', 'not', 'cold', 'the_pizza', 'pizza_was', 'was_not', 'not_cold']`
starter: |
  import re

  def with_pairs(text):
      return re.findall(r"[a-z']+", text.lower())
solution: |
  import re

  def with_pairs(text):
      words = re.findall(r"[a-z']+", text.lower())
      return words + [a + "_" + b for a, b in zip(words, words[1:])]

  print(with_pairs("The pizza was not cold"))
tests: |
  check(with_pairs("The pizza was not cold") == ["the", "pizza", "was", "not", "cold", "the_pizza", "pizza_was", "was_not", "not_cold"], "with_pairs should give the five words, then the four pairs.")
  check(with_pairs("Not good!") == ["not", "good", "not_good"], "with_pairs('Not good!') should be ['not', 'good', 'not_good'].")
  check(with_pairs("hello") == ["hello"], "A single word has no pairs.")
  check(with_pairs("") == [], "An empty text gives an empty list.")
hints:
  - "First find the words, as usual."
  - "zip(words, words[1:]) gives each pair of neighbours; join them with a + '_' + b."
```

```quiz
- q: "What kind of problem is sentiment analysis?"
  options:
    - "Regression: it predicts a number"
    - "Classification: it predicts a category, such as positive or negative"
    - "It is not machine learning"
  answer: 1
  explain: "Each text is put into a class, usually positive or negative."
- q: "Why must the vocabulary be built from the training reviews only?"
  options:
    - "It is faster"
    - "Using the test reviews would leak information from the test set into the model"
    - "Test reviews have no words"
  answer: 1
  explain: "The vocabulary is part of the model; the test data must stay unseen."
- q: "Why might a bag-of-words model call \"not bad at all\" negative?"
  options:
    - "It contains 'bad', and the model cannot see the 'not' in front of it"
    - "It is too short"
    - "It has no vocabulary"
  answer: 0
  explain: "Ignoring word order means ignoring negation, sarcasm and context."
- q: "In a trained sentiment model, a word with a large positive weight..."
  options:
    - "appears in every review"
    - "pushes reviews towards the positive class"
    - "is a stop word"
  answer: 1
  explain: "Each weight shows the direction and strength of a word's influence."
- q: "A word appears equally often in happy and unhappy reviews. What weight will it probably get?"
  options:
    - "A large positive weight"
    - "A weight close to zero"
    - "A large negative weight"
  answer: 1
  explain: "A word that does not help tell the classes apart ends up with little influence."
```

## Key ideas

- **Sentiment analysis** classifies texts as positive or negative.
- **Binary** bag-of-words features (1 if a word appears) with logistic regression make a solid, simple sentiment model.
- Each word's **weight** shows what the model learned: positive words push up, negative words push down, neutral words stay near zero.
- Build the vocabulary from the **training** texts only, and use it for every new text.
- A bag of words cannot see order, so it misses negation, sarcasm and context. Word **pairs** (bigrams) help a little; models that read in context help much more.

## New words

- **Sentiment analysis**: deciding whether a text expresses a positive or negative feeling.
- **Binary feature**: a feature that is 1 or 0, such as "this word appears".
- **Negation**: words like "not" and "never" that turn a meaning around.
- **Bigram**: a pair of neighbouring words, used as one token.
