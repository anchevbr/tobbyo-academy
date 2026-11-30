---
title: Embeddings and similarity
status: published
packages: [numpy]
description: Give every word a list of numbers that places it on a map of meaning. Measure similarity with the cosine, learn vectors from the company words keep, do word arithmetic, and search by meaning.
objectives:
  - "Explain an embedding as a point on a map of meaning"
  - "Work out cosine similarity by hand and in NumPy, and explain why it uses angles"
  - "Learn simple word vectors from the words that appear together"
  - "Average word vectors into sentence vectors, and use them for semantic search"
---
Imagine laying out pictures of animals on a big table, so that similar animals are close together. Cats go near dogs, both near rabbits. Sharks go next to fish, far away from the cats. Eagles go near owls. You could even give each picture a position: how far along the table, and how far up. Two numbers for each animal, and the numbers **mean** something: animals with close numbers are similar.

That is the idea of an **embedding**: give every word a list of numbers, a **vector**, that places it on a map of meaning, so that words with similar meanings end up close together.

## The problem with a bag of words

In the bag of words from the last two lessons, every word has its own column, and every column is completely separate. To the model, "pizza" and "pasta" are as different as "pizza" and "bus". But any person knows pizza and pasta are related: both are food, both are Italian, both come with tomato sauce. If a model learns that people love the pasta at a restaurant, it learns nothing at all about the pizza.

Embeddings fix this. If "pizza" and "pasta" have similar vectors, whatever the model learns about one carries over to the other.

## A toy map of meaning

Real embeddings have hundreds or thousands of numbers per word, and nobody chooses what each number means. But to see the idea, here are tiny vectors with just three numbers, which we label ourselves: how much the word is about **food**, about **drinks**, and about **travel**:

```python run
import numpy as np

pizza = np.array([0.9, 0.1, 0.0])
pasta = np.array([0.8, 0.2, 0.1])
bus = np.array([0.0, 0.1, 0.95])

print("pizza to pasta:", np.linalg.norm(pizza - pasta).round(2))
print("pizza to bus:  ", np.linalg.norm(pizza - bus).round(2))
```

Measured with the straight-line distance from Module 16, pizza is much closer to pasta than to bus. The numbers capture meaning.

## Similarity as an angle

For embeddings, people usually measure similarity a little differently: not by distance, but by the **angle** between the two vectors. Picture each vector as an arrow from the centre of the map. Two arrows pointing in the **same direction** mean similar things, however long they are; arrows at a **right angle** have nothing to do with each other; arrows pointing in **opposite** directions are opposites.

The **cosine similarity** turns that angle into a number:

| Angle between the arrows | Cosine similarity | Meaning |
|---|---|---|
| 0° (same direction) | 1 | very similar |
| 90° (a right angle) | 0 | unrelated |
| 180° (opposite) | −1 | opposite |

Why angles and not distance? Because the **length** of a word's vector often reflects things like how common the word is, not what it means. The **direction** is what carries the meaning.

The cosine is worked out from the dot product (Module 13):

- in words: the dot product of the two vectors, divided by both their lengths;
- in numbers: for a = (3, 4) and b = (4, 3), the dot product is 3 × 4 + 4 × 3 = 24, both lengths are √(9 + 16) = 5, so the cosine is 24 ÷ (5 × 5) = **0.96**: very similar;
- in Python:

```python run
import numpy as np

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

print(cosine(np.array([3.0, 4.0]), np.array([4.0, 3.0])))
print(cosine(np.array([3.0, 4.0]), np.array([6.0, 8.0])))      # same direction, twice as long
print(cosine(np.array([2.0, 0.0]), np.array([0.0, 5.0])))      # a right angle
print(cosine(np.array([1.0, 2.0]), np.array([-1.0, -2.0])))    # opposite directions
```

`np.linalg.norm` gives a vector's length (Module 16). Notice the second line: (6, 8) is twice as long as (3, 4), but points the same way, so the cosine is exactly 1.

## Learning vectors from the company words keep

So where do real embedding vectors come from? Nobody types them in. They come from a simple and powerful observation: **words that appear in similar places have similar meanings**. A language scientist, J. R. Firth, put it like this in 1957: "You shall know a word by the company it keeps."

Think about it: "coffee" and "tea" both appear next to "drink", "cup", "hot", "milk" and "morning". "Train" and "bus" both appear next to "station", "ticket" and "late". So a word's **company** describes its meaning.

Let us build vectors this way. For every pair of words, count how often they appear in the same sentence. Each word's row of counts is then a vector describing its company:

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

unit = C / np.linalg.norm(C, axis=1, keepdims=True)   # every row scaled to length 1
similarity = unit @ unit.T                              # every cosine similarity at once

for word in ["coffee", "train", "croissant", "morning"]:
    order = np.argsort(-similarity[index[word]])
    nearest = [vocab[i] for i in order if vocab[i] != word][:3]
    print(f"{word:<10} -> {nearest}")
```

Nobody told the program that coffee and tea are drinks, or that trains and buses are transport. It found that out from the company they keep. A neat trick makes the last step fast: if every row is first scaled to length 1, the cosine of two rows is just their dot product, so `unit @ unit.T` works out every pair's similarity in one matrix multiplication.

With millions of sentences, and with neural networks that squeeze this kind of information into a few hundred numbers per word (famous methods such as **word2vec**, and the embedding layers inside every modern language model), the same idea produces remarkably rich vectors.

## Word arithmetic

Good embeddings have a famous surprise: you can do **arithmetic** with meanings. Here are toy vectors where we decide the meaning of each number ourselves: [dog-ness, cat-ness, young-ness]:

```python run
import numpy as np

vectors = {
    "dog": np.array([1.0, 0.0, 0.0]),
    "puppy": np.array([1.0, 0.0, 1.0]),
    "cat": np.array([0.0, 1.0, 0.0]),
    "kitten": np.array([0.0, 1.0, 1.0]),
}
result = vectors["puppy"] - vectors["dog"] + vectors["cat"]
print(result)
```

"puppy − dog" leaves just the "young" part; adding "cat" gives a young cat: exactly the vector for "kitten". In real embeddings learned from text, nobody labels the numbers, and yet similar sums often land near the right word: the famous example is "king − man + woman" landing near "queen". It shows that directions in the map can stand for ideas such as "young" or "female".

## From words to sentences: searching by meaning

A simple way to get a vector for a whole sentence is to take the **average** of its word vectors. Then you can compare a question's vector with the vectors of many documents, and find the documents closest in **meaning**, even when they share no words with the question. That is called **semantic search** ("semantic" means "about meaning").

Many AI assistants use exactly this to look things up: they turn your question into a vector, find the most similar passages in a collection of documents, and read those before they answer. This is called **retrieval-augmented generation**: generation helped by looking things up first.

## The darker side

Embeddings learn from the text they are given, and that includes its unfairness. If a lot of text mentions certain jobs mostly alongside one gender, the vectors will learn that link, and a system built on them may quietly repeat it, for example when ranking job applications. Careful engineers measure these effects and correct them (Module 14's lessons on honest data apply here too).

## Common mistakes

**Comparing vectors by length.** Use the cosine, which depends on the direction only.

**Forgetting that the vectors come from data.** Embeddings copy the patterns, and the prejudices, of their training text.

**Expecting toy vectors to behave like real ones.** Real embeddings have hundreds of numbers, and no single number has a simple meaning.

**Including the word itself in "most similar".** Every word is most similar to itself; leave it out.

## Your turn

```exercise
title: Cosine similarity
prompt: |
  Write `cosine(a, b)`: the dot product of the two vectors divided by the product of their lengths, as a float. Work out the lengths with `np.sqrt` and a sum of squares, **not** with `np.linalg.norm`.

  Print `cosine` for (3, 4) and (4, 3), and for (1, 0) and (0, 7): `0.96 0.0`
starter: |
  import numpy as np

  def cosine(a, b):
      return 0.0
solution: |
  import numpy as np

  def cosine(a, b):
      length_a = np.sqrt(np.sum(a ** 2))
      length_b = np.sqrt(np.sum(b ** 2))
      return float(a @ b / (length_a * length_b))

  print(round(cosine(np.array([3.0, 4.0]), np.array([4.0, 3.0])), 2), round(cosine(np.array([1.0, 0.0]), np.array([0.0, 7.0])), 2))
tests: |
  import numpy as np
  check(abs(cosine(np.array([3.0, 4.0]), np.array([4.0, 3.0])) - 0.96) < 1e-12, "cosine((3, 4), (4, 3)) should be 24 / 25 = 0.96.")
  check(abs(cosine(np.array([2.0, 1.0]), np.array([6.0, 3.0])) - 1) < 1e-12, "Vectors pointing the same way have a cosine of 1, whatever their lengths.")
  check(abs(cosine(np.array([1.0, 2.0]), np.array([-2.0, -4.0])) + 1) < 1e-12, "Opposite vectors have a cosine of -1.")
  check(abs(cosine(np.array([1.0, 0.0, 0.0]), np.array([0.0, 0.0, 3.0]))) < 1e-12, "Vectors at a right angle have a cosine of 0.")
  check("norm" not in source, "Work out the lengths yourself, with np.sqrt and np.sum.")
  check(output.strip() == "0.96 0.0", "Print the two cosines.")
hints:
  - "A vector's length is np.sqrt(np.sum(a ** 2))."
  - "Then divide the dot product a @ b by the two lengths multiplied together."
```

````exercise
title: Nearest words
prompt: |
  Write `cosine(a, b)` (you may use `np.linalg.norm` now) and `most_similar(word, vectors, k)`, where `vectors` is a dictionary from words to NumPy vectors. `most_similar` returns the `k` other words with the highest cosine similarity to `word`, most similar first, as a list of words.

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

```exercise
title: Word arithmetic
prompt: |
  Write `analogy(a, b, c, vectors)`, which answers "a is to b as c is to ...?": it works out `vectors[b] − vectors[a] + vectors[c]`, and returns the word in `vectors` whose vector has the highest cosine similarity to that result, **leaving out** the three input words.

  With the starter's toy vectors, print `analogy("dog", "puppy", "cat", vectors)` and `analogy("cow", "calf", "horse", vectors)`: `kitten foal`
starter: |
  import numpy as np

  # [dog, cat, cow, horse, young]
  vectors = {
      "dog": np.array([1.0, 0, 0, 0, 0]), "puppy": np.array([1.0, 0, 0, 0, 1]),
      "cat": np.array([0, 1.0, 0, 0, 0]), "kitten": np.array([0, 1.0, 0, 0, 1]),
      "cow": np.array([0, 0, 1.0, 0, 0]), "calf": np.array([0, 0, 1.0, 0, 1]),
      "horse": np.array([0, 0, 0, 1.0, 0]), "foal": np.array([0, 0, 0, 1.0, 1]),
  }

  def cosine(a, b):
      return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

  def analogy(a, b, c, vectors):
      return ""
solution: |
  import numpy as np

  # [dog, cat, cow, horse, young]
  vectors = {
      "dog": np.array([1.0, 0, 0, 0, 0]), "puppy": np.array([1.0, 0, 0, 0, 1]),
      "cat": np.array([0, 1.0, 0, 0, 0]), "kitten": np.array([0, 1.0, 0, 0, 1]),
      "cow": np.array([0, 0, 1.0, 0, 0]), "calf": np.array([0, 0, 1.0, 0, 1]),
      "horse": np.array([0, 0, 0, 1.0, 0]), "foal": np.array([0, 0, 0, 1.0, 1]),
  }

  def cosine(a, b):
      return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

  def analogy(a, b, c, vectors):
      target = vectors[b] - vectors[a] + vectors[c]
      candidates = [w for w in vectors if w not in (a, b, c)]
      return max(candidates, key=lambda w: cosine(target, vectors[w]))

  print(analogy("dog", "puppy", "cat", vectors), analogy("cow", "calf", "horse", vectors))
tests: |
  check(analogy("dog", "puppy", "cat", vectors) == "kitten", "dog is to puppy as cat is to kitten.")
  check(analogy("cow", "calf", "horse", vectors) == "foal", "cow is to calf as horse is to foal.")
  check(analogy("puppy", "dog", "kitten", vectors) == "cat", "puppy is to dog as kitten is to cat (going the other way).")
  check(output.strip() == "kitten foal", "Print the two answers.")
hints:
  - "target = vectors[b] - vectors[a] + vectors[c]"
  - "Leave out a, b and c, then use max with a key that is the cosine to the target."
```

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
- q: "\"Happy\" and \"cheerful\" mean nearly the same. In a good embedding, what would you expect of their vectors?"
  options:
    - "Exactly the same numbers"
    - "Arrows pointing in nearly the same direction, with a high cosine similarity"
    - "The same length, but any direction"
  answer: 1
  explain: "Similar meanings sit close together on the map: small angle, high cosine."
- q: "What is the cosine similarity of (2, 0) and (5, 0)?"
  options:
    - "`0.4`"
    - "`1.0`"
    - "`0.0`"
  answer: 1
  explain: "They point in exactly the same direction; the lengths do not matter."
- q: "Where do real word embeddings come from?"
  options:
    - "People type in the numbers for every word"
    - "They are learned from huge amounts of text, from the company each word keeps"
    - "They come from a dictionary"
  answer: 1
  explain: "Words that appear in similar places get similar vectors."
- q: "What does semantic search do?"
  options:
    - "Finds documents that contain exactly the same words as the question"
    - "Finds documents whose vectors are closest in meaning to the question's vector"
    - "Sorts documents alphabetically"
  answer: 1
  explain: "It can find the right document even when it shares no words with the question."
- q: "Why might an embedding link some jobs more closely with one gender?"
  options:
    - "Because embeddings are random"
    - "Because they learn the patterns of their training text, including its stereotypes"
    - "Because gender is one of the labelled dimensions"
  answer: 1
  explain: "Embeddings copy what is in the data, good and bad, so it must be measured and corrected."
```

## Key ideas

- An **embedding** gives each word a vector that places it on a map of meaning: similar words sit close together.
- **Cosine similarity**, the dot product divided by both lengths, measures the angle between vectors: 1 is the same direction, 0 unrelated, −1 opposite.
- Embeddings are learned from the **company words keep**: words that appear in similar places get similar vectors.
- Directions can stand for ideas, so word arithmetic sometimes works: puppy − dog + cat ≈ kitten.
- Averaging word vectors gives sentence vectors, which power **semantic search** and help AI assistants look things up.
- Embeddings copy the patterns of their data, including stereotypes.

## New words

- **Embedding**: a vector that represents a word (or a sentence, picture or product) so that similar things are close.
- **Vector**: a list of numbers, pictured as an arrow or a point.
- **Cosine similarity**: a measure of how closely two vectors point the same way, from −1 to 1.
- **Co-occurrence**: two words appearing in the same sentence or nearby.
- **Semantic search**: searching by meaning instead of by exact words.
- **Retrieval-augmented generation**: an AI assistant looking up relevant documents before it answers.
