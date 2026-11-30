---
title: Embeddings and similarity
status: published
packages: [numpy]
description: Represent words as dense vectors whose geometry captures meaning, measure similarity with cosine, learn simple embeddings from co-occurrence, and build a small semantic search.
objectives:
  - "Explain why dense vectors capture meaning better than one-hot vectors"
  - "Compute cosine similarity and find nearest neighbours"
  - "Derive word vectors from co-occurrence and use averaged vectors for semantic search"
---
In a bag of words, "coffee" and "tea" are as different as "coffee" and "train": separate columns with nothing in common. Yet any person knows coffee and tea are related. **Embeddings** give words (and sentences, images, products…) vectors whose **positions** reflect meaning, so related things end up close together. They power semantic search, recommendations and every modern language model.

## Similarity as an angle

The standard way to compare embedding vectors is **cosine similarity**: the cosine of the angle between them. It is 1 when they point the same way, 0 when unrelated (perpendicular), and −1 when opposite, regardless of their lengths:

```python run
import numpy as np

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

# toy 3-dimensional vectors: [drink-ness, food-ness, transport-ness]
coffee = np.array([0.9, 0.2, 0.0])
tea = np.array([0.8, 0.3, 0.1])
train = np.array([0.0, 0.1, 0.95])
print(round(cosine(coffee, tea), 3), round(cosine(coffee, train), 3))
```

Real embeddings have hundreds or thousands of dimensions, and the dimensions are not labelled like these toy ones; meaning is spread across all of them. The geometry still works the same way.

## Learning vectors from context

Where do the vectors come from? From a simple, powerful observation: **words that appear in similar contexts tend to have similar meanings**. The linguist J. R. Firth put it as "You shall know a word by the company it keeps."

Count, for every pair of words, how often they appear in the same sentence. Each word's row of counts is then a vector describing its company:

```python run
import numpy as np

corpus = """we drink coffee in the morning at the cafe
we drink tea in the afternoon at the cafe
she orders coffee with milk and a croissant
he orders tea with milk and a biscuit
the barista makes coffee and tea all day
i like hot coffee and hot tea in winter
the train leaves the station at eight
the bus leaves the station at nine
we take the train to the city every day
we take the bus to the city on sunday
the train was late because of the snow
the bus was late because of the traffic
a ticket for the train costs ten euros
a ticket for the bus costs two euros
she eats a croissant with butter
he eats a biscuit with jam
fresh bread and a croissant for breakfast
fresh bread and a biscuit with tea""".splitlines()
stop = set("we in the at she with and a he all i to every on was because of for".split())
sentences = [[w for w in s.split() if w not in stop] for s in corpus]
vocab = sorted({w for s in sentences for w in s})
index = {w: i for i, w in enumerate(vocab)}

C = np.zeros((len(vocab), len(vocab)))
for s in sentences:
    for w in s:
        for u in s:
            if u != w:
                C[index[w], index[u]] += 1

unit = C / np.linalg.norm(C, axis=1, keepdims=True)   # scale each row to length 1
similarity = unit @ unit.T                              # all cosine similarities at once

for word in ["coffee", "train", "croissant", "morning"]:
    order = np.argsort(-similarity[index[word]])
    nearest = [vocab[i] for i in order if vocab[i] != word][:3]
    print(f"{word:<10} → {nearest}")
```

Nobody told the program that coffee and tea are drinks or that trains and buses are transport; it found that out from the company they keep. With millions of sentences, and with neural networks that compress such statistics into a few hundred dimensions (methods such as word2vec, and the embedding layers of modern language models), the same principle produces remarkably rich vectors.

## Sentences and semantic search

A simple sentence embedding is the **average** of its word vectors. Comparing a query's vector with the vectors of many documents finds the documents that are closest in **meaning**, even when they share no words with the query. That is **semantic search**, and it is how many AI assistants look up relevant documents before answering, a technique called retrieval-augmented generation.

Embeddings also have a darker side: they absorb the associations in the text they are learned from, including stereotypes. Vectors learned from text in which certain jobs are mostly mentioned alongside one gender will reflect that. Systems built on them can repeat it unless it is measured and corrected.

````exercise
title: Nearest words
prompt: |
  Write `cosine(a, b)` and `most_similar(word, vectors, k)`, where `vectors` is a dictionary from words to NumPy vectors. `most_similar` returns the `k` other words with the highest cosine similarity to `word`, most similar first, as a list of words.

  Print `most_similar("espresso", vectors, 2)` for the toy vectors in the starter.
starter: |
  import numpy as np

  vectors = {
      "espresso": np.array([0.9, 0.1, 0.0, 0.3]),
      "latte": np.array([0.8, 0.2, 0.0, 0.5]),
      "tea": np.array([0.7, 0.1, 0.1, 0.1]),
      "croissant": np.array([0.1, 0.9, 0.0, 0.2]),
      "train": np.array([0.0, 0.0, 0.9, 0.1]),
      "bus": np.array([0.0, 0.1, 0.8, 0.0]),
  }
solution: |
  import numpy as np

  vectors = {
      "espresso": np.array([0.9, 0.1, 0.0, 0.3]),
      "latte": np.array([0.8, 0.2, 0.0, 0.5]),
      "tea": np.array([0.7, 0.1, 0.1, 0.1]),
      "croissant": np.array([0.1, 0.9, 0.0, 0.2]),
      "train": np.array([0.0, 0.0, 0.9, 0.1]),
      "bus": np.array([0.0, 0.1, 0.8, 0.0]),
  }

  def cosine(a, b):
      return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

  def most_similar(word, vectors, k):
      target = vectors[word]
      others = [w for w in vectors if w != word]
      return sorted(others, key=lambda w: -cosine(target, vectors[w]))[:k]

  print(most_similar("espresso", vectors, 2))
tests: |
  import numpy as np
  check(abs(cosine(np.array([1.0, 0.0]), np.array([0.0, 2.0]))) < 1e-12 and abs(cosine(np.array([1.0, 1.0]), np.array([3.0, 3.0])) - 1) < 1e-12, "cosine should be 0 for perpendicular vectors and 1 for vectors pointing the same way, whatever their lengths.")
  check(most_similar("espresso", vectors, 2) == ["tea", "latte"], "The two nearest to espresso should be tea and latte, in that order.")
  check(most_similar("train", vectors, 1) == ["bus"], "The nearest to train should be bus.")
  check("espresso" not in most_similar("espresso", vectors, 5), "Do not include the word itself.")
hints:
  - "cosine: `a @ b / (np.linalg.norm(a) * np.linalg.norm(b))`."
  - "Sort the other words by their similarity, highest first, and take the first k."
````

````exercise
title: Semantic search
prompt: |
  Using the toy word vectors in the starter, write:

  - `embed(text)`: the average of the vectors of the words in `text` (lowercased, split on spaces) that have a vector; a zero vector if none do;
  - `search(query, documents)`: the documents sorted by cosine similarity to the query's embedding, most similar first (documents with a zero vector go last).

  Print the best match for the query `"when does my bus leave"`. It shares no word with the right answer.
starter: |
  import numpy as np

  # dimensions: [drinks, food, transport, time, money]
  WORDS = {
      "coffee": [0.9, 0.1, 0, 0, 0], "tea": [0.8, 0.1, 0, 0, 0], "cake": [0.1, 0.9, 0, 0, 0],
      "breakfast": [0.4, 0.8, 0, 0.3, 0], "train": [0, 0, 0.9, 0, 0], "bus": [0, 0, 0.9, 0, 0],
      "leave": [0, 0, 0.5, 0.6, 0], "departure": [0, 0, 0.6, 0.7, 0], "times": [0, 0, 0, 0.9, 0],
      "when": [0, 0, 0, 0.8, 0], "price": [0, 0, 0, 0, 0.9], "tickets": [0, 0, 0.5, 0, 0.6],
      "refunds": [0, 0, 0.2, 0, 0.9], "served": [0.2, 0.3, 0, 0.3, 0],
  }
  WORDS = {w: np.array(v, dtype=float) for w, v in WORDS.items()}

  documents = [
      "Breakfast is served until eleven",
      "Ticket prices and refunds",
      "Departure times for every train",
      "Our coffee and tea",
  ]
solution: |
  import numpy as np

  # dimensions: [drinks, food, transport, time, money]
  WORDS = {
      "coffee": [0.9, 0.1, 0, 0, 0], "tea": [0.8, 0.1, 0, 0, 0], "cake": [0.1, 0.9, 0, 0, 0],
      "breakfast": [0.4, 0.8, 0, 0.3, 0], "train": [0, 0, 0.9, 0, 0], "bus": [0, 0, 0.9, 0, 0],
      "leave": [0, 0, 0.5, 0.6, 0], "departure": [0, 0, 0.6, 0.7, 0], "times": [0, 0, 0, 0.9, 0],
      "when": [0, 0, 0, 0.8, 0], "price": [0, 0, 0, 0, 0.9], "tickets": [0, 0, 0.5, 0, 0.6],
      "refunds": [0, 0, 0.2, 0, 0.9], "served": [0.2, 0.3, 0, 0.3, 0],
  }
  WORDS = {w: np.array(v, dtype=float) for w, v in WORDS.items()}

  documents = [
      "Breakfast is served until eleven",
      "Ticket prices and refunds",
      "Departure times for every train",
      "Our coffee and tea",
  ]

  def embed(text):
      found = [WORDS[w] for w in text.lower().split() if w in WORDS]
      return np.mean(found, axis=0) if found else np.zeros(5)

  def search(query, documents):
      q = embed(query)
      def score(doc):
          d = embed(doc)
          if not d.any() or not q.any():
              return -2.0
          return float(q @ d / (np.linalg.norm(q) * np.linalg.norm(d)))
      return sorted(documents, key=lambda doc: -score(doc))

  print(search("when does my bus leave", documents)[0])
tests: |
  import numpy as np
  check(np.allclose(embed("coffee and tea"), (WORDS["coffee"] + WORDS["tea"]) / 2), "embed should average the vectors of the known words.")
  check(not embed("nothing known here").any(), "embed should return a zero vector when no word is known.")
  r = search("when does my bus leave", documents)
  check(r[0] == "Departure times for every train", "The best match should be 'Departure times for every train'.")
  check(search("price of tickets", documents)[0] == "Ticket prices and refunds", "'price of tickets' should find 'Ticket prices and refunds'.")
  check(search("cake", documents + ["Unrelated words entirely"])[-1] == "Unrelated words entirely", "Documents with no known words should come last.")
  check(output.strip() == "Departure times for every train", "Print the best match.")
hints:
  - "embed: collect the vectors of the known words and use `np.mean(found, axis=0)`."
  - "search: score each document by cosine similarity with the query; give zero vectors a very low score."
````

```quiz
- q: "What does a cosine similarity of 0 between two embeddings mean?"
  options:
    - "They are identical"
    - "They point in unrelated (perpendicular) directions"
    - "One of them is longer"
  answer: 1
  explain: "Cosine measures direction only: 1 same direction, 0 perpendicular, −1 opposite."
- q: "How can a program learn that 'tea' is similar to 'coffee' without being told?"
  options:
    - "From a dictionary"
    - "From the contexts the words appear in: similar contexts give similar vectors"
    - "From their spelling"
  answer: 1
  explain: "Co-occurrence statistics, compressed by models, place words with similar company close together."
- q: "Why can semantic search find a document that shares no words with the query?"
  options:
    - "It guesses randomly"
    - "It compares meanings as vectors, not exact words"
    - "It translates the query"
  answer: 1
  explain: "Related words have nearby vectors, so related texts have nearby averages."
```

## Key ideas

- Embeddings are dense vectors whose geometry reflects meaning; compare them with cosine similarity.
- Words with similar contexts get similar vectors: meaning from co-occurrence.
- Averaged word vectors give simple sentence embeddings for semantic search.
- Embeddings inherit the associations, and biases, of their training text.
