---
title: Text as data
status: published
packages: [numpy]
description: Turn text into numbers a model can use, by normalising, tokenising and building a vocabulary, then represent documents as count vectors and see how modern models split text into subword tokens.
objectives:
  - "Normalise and tokenise text with string methods and regular expressions"
  - "Build a vocabulary and a document-term matrix of counts"
  - "Explain word, character and subword tokens, and why language models use subwords"
---
Models work with numbers, and text is not numbers. Every language system, from a spam filter to a large language model, begins by turning text into numbers. This module goes from that first step all the way to the ideas behind today's language models.

## Normalising and tokenising

A **token** is a unit of text the model treats as one symbol: usually a word, part of a word, or a character. The simplest tokeniser lowercases the text and extracts runs of letters with a **regular expression**:

```python run
import re

text = "The 8:15 to Patras was late again! Isn't it always late?"
print(text.lower().split())                         # punctuation sticks to words
print(re.findall(r"[a-z']+", text.lower()))         # runs of letters (and apostrophes)
```

`re.findall(pattern, text)` returns every match of the pattern. Here `[a-z']+` means "one or more characters from a to z, or an apostrophe". Regular expressions are a small language of their own for matching text; Python's `re` module documentation is the reference.

Choices made here matter later: keep numbers or drop them? Split "isn't" or not? Keep capitals ("Apple" the company versus "apple" the fruit)? There is no universal answer; it depends on the task.

## A vocabulary

To turn tokens into numbers, give every distinct token an index. That mapping is the **vocabulary**:

```python run
import re

docs = ["The coffee was great", "Great bread, great coffee", "The bread was stale"]
tokens = [re.findall(r"[a-z']+", d.lower()) for d in docs]
vocab = {word: i for i, word in enumerate(sorted({w for t in tokens for w in t}))}
print(vocab)
print([[vocab[w] for w in t] for t in tokens])
```

Words the model never saw during training are **out of vocabulary**. Simple systems map them to a special `<unk>` (unknown) token.

## Documents as vectors: the document-term matrix

Count how often each vocabulary word appears in each document, and every document becomes a vector of the same length. Stacking them gives a **document-term matrix**: one row per document, one column per word.

```python run
import re
import numpy as np

docs = ["The coffee was great", "Great bread, great coffee", "The bread was stale"]
tokens = [re.findall(r"[a-z']+", d.lower()) for d in docs]
vocab = {w: i for i, w in enumerate(sorted({w for t in tokens for w in t}))}

M = np.zeros((len(docs), len(vocab)), dtype=int)
for row, toks in enumerate(tokens):
    for w in toks:
        M[row, vocab[w]] += 1

print("      " + " ".join(f"{w[:5]:>5}" for w in vocab))
for d, row in zip(docs, M):
    print(f"doc {docs.index(d)} " + " ".join(f"{v:>5}" for v in row))
```

This representation throws away word order ("dog bites man" and "man bites dog" get the same vector), which is why it is called a **bag of words**. Surprisingly often, it is still enough. The next lesson uses it to detect sentiment.

## Characters, words and subwords

Word vocabularies have problems: they grow huge (every name, typo and new word needs an entry), and unseen words become `<unk>`. Character tokens never meet an unknown token, but make sequences very long.

Modern language models use **subword** tokens: frequent words stay whole, rarer words are split into frequent pieces. A popular method, **byte-pair encoding** (BPE), starts from characters and repeatedly merges the most frequent adjacent pair into a new token. Here is its first few steps on a tiny corpus:

```python run
from collections import Counter

words = ["low", "lower", "lowest", "slow", "slower", "newest", "widest"]
corpus = [list(w) + ["_"] for w in words]          # "_" marks the end of a word

for step in range(5):
    pairs = Counter((a, b) for w in corpus for a, b in zip(w, w[1:]))
    (a, b), count = pairs.most_common(1)[0]
    merged = []
    for w in corpus:
        out, i = [], 0
        while i < len(w):
            if i + 1 < len(w) and w[i] == a and w[i + 1] == b:
                out.append(a + b); i += 2
            else:
                out.append(w[i]); i += 1
        merged.append(out)
    corpus = merged
    print(f"merge {step + 1}: {a!r} + {b!r} (seen {count} times)")
print(corpus)
```

After many thousands of merges on a large corpus, common words are single tokens and rare words split into meaningful pieces such as `slow` + `er`. This is why AI services often count usage and limits in **tokens** rather than words.

````exercise
title: A tokeniser and a vocabulary
prompt: |
  Write:

  - `tokenize(text)`: lowercase the text and return the list of tokens matching `[a-z']+`, without tokens in `STOP_WORDS`;
  - `build_vocab(docs)`: a dictionary from each distinct token in the documents to an index, assigned in **alphabetical** order from 0;
  - `vectorize(docs, vocab)`: the document-term matrix as a NumPy integer array of shape `(len(docs), len(vocab))`, ignoring tokens not in `vocab`.

  Print the vocabulary size and the matrix for the starter's reviews.
starter: |
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "was", "and", "is", "it"}
  reviews = ["The coffee was great and the bread was fresh",
             "Slow service, cold coffee",
             "Great service! The coffee is great"]
solution: |
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "was", "and", "is", "it"}
  reviews = ["The coffee was great and the bread was fresh",
             "Slow service, cold coffee",
             "Great service! The coffee is great"]

  def tokenize(text):
      return [t for t in re.findall(r"[a-z']+", text.lower()) if t not in STOP_WORDS]

  def build_vocab(docs):
      words = sorted({t for d in docs for t in tokenize(d)})
      return {w: i for i, w in enumerate(words)}

  def vectorize(docs, vocab):
      M = np.zeros((len(docs), len(vocab)), dtype=int)
      for row, d in enumerate(docs):
          for t in tokenize(d):
              if t in vocab:
                  M[row, vocab[t]] += 1
      return M

  vocab = build_vocab(reviews)
  print(len(vocab))
  print(vectorize(reviews, vocab))
tests: |
  import numpy as np
  check(tokenize("The coffee WAS great, isn't it?") == ["coffee", "great", "isn't"], "tokenize should lowercase, keep apostrophes and drop stop words.")
  v = build_vocab(reviews)
  check(v == {"bread": 0, "coffee": 1, "cold": 2, "fresh": 3, "great": 4, "service": 5, "slow": 6}, "The vocabulary should be the 7 distinct non-stop words, indexed alphabetically.")
  M = vectorize(reviews, v)
  check(isinstance(M, np.ndarray) and M.shape == (3, 7) and M.dtype.kind in "iu", "vectorize should return a (3, 7) integer array.")
  check(M[2].tolist() == [0, 1, 0, 0, 2, 1, 0], "The third review has coffee once, great twice and service once.")
  check(vectorize(["unknown words only"], v).sum() == 0, "Words not in the vocabulary are ignored.")
hints:
  - "`re.findall(r\"[a-z']+\", text.lower())`, then filter out stop words."
  - "Collect all tokens in a set, sort them, and enumerate to assign indexes."
  - "For each document row, add 1 at `vocab[token]` for each known token."
````

```quiz
- q: "What does a bag-of-words representation lose?"
  options:
    - "Which words appear"
    - "The order of the words"
    - "How often words appear"
  answer: 1
  explain: "It keeps counts but discards order, so 'dog bites man' equals 'man bites dog'."
- q: "Why do modern language models use subword tokens?"
  options:
    - "They are easier to type"
    - "They keep the vocabulary manageable and can represent any word, even ones never seen before, from known pieces"
    - "Words are illegal in models"
  answer: 1
  explain: "Frequent words stay whole; rare words split into frequent pieces."
- q: "What does `re.findall(r\"[0-9]+\", \"Platform 3, 12:05\")` return?"
  options:
    - "`['3', '12', '05']`"
    - "`['Platform']`"
    - "`[3, 12, 5]`"
  answer: 0
  explain: "It returns every run of digits, as strings."
```

## Key ideas

- Normalise and tokenise text first; the choices depend on the task.
- A vocabulary maps tokens to indexes; unseen tokens are out of vocabulary.
- A document-term matrix turns each document into a vector of counts (a bag of words).
- Subword tokenisation (such as BPE) is how modern language models split text.
