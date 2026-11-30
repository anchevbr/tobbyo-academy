---
title: "Checkpoint: next-word predictor"
status: published
packages: [numpy]
description: "Module 17 checkpoint: build a small language model from scratch, measure it against a simpler baseline with perplexity, let it write, and look honestly at what it gets wrong."
objectives:
  - "Train a bigram language model on a small collection of sentences"
  - "Compare it with a unigram baseline using perplexity on sentences it has never seen"
  - "Generate text greedily, and explain why fluent text can still be false"
---
Every AI chatbot is, deep down, a next-word predictor. In this checkpoint you will build your own, from scratch, train it on a tiny collection of sentences about pets, homes and school, and then test it like a scientist: on sentences it has never seen, against a simpler model, and by reading what it writes.

## The data

There are two files. `train.txt` has 30 sentences to learn from, one per line, such as "the cat sleeps in the sun". `test.txt` has 4 **new** sentences that the model never sees during training, such as "the dog sleeps in the garden". Every word in the test sentences appears somewhere in the training sentences, but the test sentences themselves are new combinations.

## Two models

You will build two language models and compare them:

- A **unigram** model (the baseline). It ignores the previous word completely: the probability of a word is just how common it is. "the" is very likely, "chess" is rare, whatever came before.
- A **bigram** model, as in the language models lesson: the probability of a word depends on the word before it.

Both use **add-one smoothing**, so no word ever gets a probability of 0, and both are measured with **perplexity** on the test sentences: the average surprise, as a "number of choices". If looking at the previous word helps, the bigram model should be less surprised, so its perplexity should be lower.

For the unigram model, counting includes the end marker `</s>` once per sentence (so the model also learns how often sentences end):

```text
P(word) = (count of word + 1) ÷ (total number of tokens + vocabulary size)
```

The **vocabulary size** for both models is the number of different words in the training sentences, plus 1 for `</s>`.

## Plan before you code

| Step | What to do | Lesson |
|---|---|---|
| 1. Read | load the lines of both files, and find the tokens of each line with `[a-z']+` | Text as data |
| 2. Count | bigram counts with `<s>` and `</s>`, and unigram counts with `</s>` | Language models |
| 3. Smooth | add-one probabilities for both models | Language models |
| 4. Measure | perplexity of both models on the test sentences | Language models |
| 5. Write | greedy generation: always pick the most likely next word | Language models |
| 6. Judge | read the generated sentences: are they true? | Using AI responsibly |

## Warm-up 1: the unigram baseline

```exercise
title: Unigram perplexity
prompt: |
  Write `unigram_counts(lines)`, which counts every word of every line, plus one `"</s>"` per line, in a `Counter`. Then write `unigram_perplexity(counts, lines, vocab_size)`: over every word of the given lines plus one `"</s>"` per line, `exp(−mean(log P(token)))`, where `P(token) = (counts[token] + 1) / (total + vocab_size)` and `total` is the sum of all the counts.

  For the tiny training lines in the starter (vocabulary size 7), print `unigram_perplexity(counts, ["the cat ran"], 7)` rounded to 2 decimals: `6.52`
starter: |
  import math
  from collections import Counter

  train = ["the cat sat", "the dog sat", "a cat ran"]

  def unigram_counts(lines):
      return Counter()

  def unigram_perplexity(counts, lines, vocab_size):
      return 0.0
solution: |
  import math
  from collections import Counter

  train = ["the cat sat", "the dog sat", "a cat ran"]

  def unigram_counts(lines):
      counts = Counter()
      for line in lines:
          for token in line.split() + ["</s>"]:
              counts[token] += 1
      return counts

  def unigram_perplexity(counts, lines, vocab_size):
      total = sum(counts.values())
      logs = []
      for line in lines:
          for token in line.split() + ["</s>"]:
              logs.append(math.log((counts[token] + 1) / (total + vocab_size)))
      return math.exp(-sum(logs) / len(logs))

  counts = unigram_counts(train)
  print(round(unigram_perplexity(counts, ["the cat ran"], 7), 2))
tests: |
  import math
  c = unigram_counts(train)
  check(c["</s>"] == 3 and c["the"] == 2 and c["cat"] == 2 and c["ran"] == 1, "Count every word, plus one </s> per line.")
  check(sum(c.values()) == 12, "There are 9 words and 3 end markers: 12 tokens.")
  check(abs(unigram_perplexity(c, ["the cat ran"], 7) - 6.52) < 0.01, "The perplexity of 'the cat ran' should be about 6.52.")
  check(abs(unigram_perplexity(c, ["zebra"], 7) - math.exp(-(math.log(1 / 19) + math.log(4 / 19)) / 2)) < 1e-9, "An unseen word gets probability 1 / (total + vocab_size).")
  check(output.strip() == "6.52", "Print the perplexity, rounded to 2 decimals.")
hints:
  - "unigram_counts: for each line, count line.split() + ['</s>']."
  - "total = sum(counts.values()); each token's probability is (counts[token] + 1) / (total + vocab_size)."
  - "Collect the logs, then math.exp(-sum(logs) / len(logs))."
```

## Warm-up 2: greedy writing

```exercise
title: Greedy generation
prompt: |
  Write `most_likely_next(counts, word)`, which returns the word that most often followed `word` (if several tie, the first in alphabetical order, where `"</s>"` comes before any letter). Then write `greedy(counts, start, max_words=12)`, which starts a list with `start`, then keeps adding `most_likely_next` of the last word, stopping at `"</s>"` (not added) or when the list has `max_words` words. It returns the words joined by spaces.

  Print `greedy(counts, "we")` for the starter's counts: `we eat lunch`
starter: |
  from collections import Counter

  counts = {
      "we": Counter({"eat": 2, "play": 2, "walk": 1}),
      "eat": Counter({"lunch": 2, "dinner": 1}),
      "lunch": Counter({"</s>": 2, "at": 1}),
      "play": Counter({"chess": 1}),
  }

  def most_likely_next(counts, word):
      return "</s>"

  def greedy(counts, start, max_words=12):
      return start
solution: |
  from collections import Counter

  counts = {
      "we": Counter({"eat": 2, "play": 2, "walk": 1}),
      "eat": Counter({"lunch": 2, "dinner": 1}),
      "lunch": Counter({"</s>": 2, "at": 1}),
      "play": Counter({"chess": 1}),
  }

  def most_likely_next(counts, word):
      following = counts[word]
      return min(following, key=lambda w: (-following[w], w))

  def greedy(counts, start, max_words=12):
      words = [start]
      while len(words) < max_words:
          nxt = most_likely_next(counts, words[-1])
          if nxt == "</s>":
              break
          words.append(nxt)
      return " ".join(words)

  print(greedy(counts, "we"))
tests: |
  from collections import Counter
  check(most_likely_next(counts, "we") == "eat", "'eat' and 'play' tie; 'eat' comes first alphabetically.")
  check(most_likely_next(counts, "lunch") == "</s>", "After 'lunch' the most likely is </s>.")
  check(greedy(counts, "we") == "we eat lunch", "greedy from 'we' should be 'we eat lunch'.")
  loop = {"go": Counter({"go": 1})}
  check(greedy(loop, "go", max_words=5) == "go go go go go", "Stop after max_words words.")
  check(output.strip() == "we eat lunch", "Print the greedy sentence.")
hints:
  - "min(following, key=lambda w: (-following[w], w)) gives the highest count, then the earliest word."
  - "Keep adding the most likely next word of words[-1], until '</s>' or until the list is long enough."
```

## The predictor

Now build the whole thing on the real files.

````exercise
title: Next-word predictor
checkpoint: true
xp: 60
prompt: |
  Write these functions, then run the full comparison:

  1. `read_lines(path)`: the non-empty lines of a file, as a list.
  2. `tokenize(line)`: the tokens of a line found with `[a-z']+` after lowercasing.
  3. `train_bigrams(lines)`: a dictionary from each word (and `<s>`) to a `Counter` of the words that follow it (and `</s>`).
  4. `bigram_perplexity(counts, lines, vocab_size)`: with add-one smoothing, `(count(a, b) + 1) / (count(a) + vocab_size)`.
  5. `unigram_perplexity(lines_train, lines_test, vocab_size)`: the unigram baseline from warm-up 1, trained on the training lines.
  6. `greedy(counts, start, max_words=12)`: as in warm-up 2.

  The vocabulary size is the number of different training tokens plus 1. Then print exactly:

  ```text
  Vocabulary: 64 tokens
  Bigram perplexity on test: 25.56
  Unigram perplexity on test: 38.48
  Greedy from "my": my brother likes the cat
  Greedy from "a": a bird sings in the cat
  ```
files:
  train.txt: |
    the cat sleeps in the sun
    the dog sleeps by the door
    the cat eats fish for lunch
    the dog eats meat for dinner
    a cat likes warm milk
    a dog likes long walks
    the sun is warm today
    the rain is cold today
    we walk the dog after school
    we feed the cat after school
    my sister reads a book in bed
    my brother reads a comic in bed
    the book is on the table
    the comic is on the chair
    we play football in the park
    we play chess at home
    the park is big and green
    the garden is small and green
    the dog runs in the park
    the cat hides in the garden
    a bird sings in the tree
    a bird sits on the roof
    the tree is tall and old
    the roof is red and old
    we eat lunch at school
    we eat dinner at home
    the soup is hot
    the milk is cold
    my sister likes the cat
    my brother likes the dog
  test.txt: |
    the dog sleeps in the garden
    a cat sits on the roof
    we play football after school
    my sister likes warm milk
starter: |
  import math
  import re
  from collections import Counter, defaultdict
solution: |
  import math
  import re
  from collections import Counter, defaultdict


  def read_lines(path):
      with open(path, encoding="utf-8") as f:
          return [line.strip() for line in f if line.strip()]


  def tokenize(line):
      return re.findall(r"[a-z']+", line.lower())


  def train_bigrams(lines):
      counts = defaultdict(Counter)
      for line in lines:
          words = ["<s>"] + tokenize(line) + ["</s>"]
          for a, b in zip(words, words[1:]):
              counts[a][b] += 1
      return counts


  def bigram_perplexity(counts, lines, vocab_size):
      logs = []
      for line in lines:
          words = ["<s>"] + tokenize(line) + ["</s>"]
          for a, b in zip(words, words[1:]):
              following = counts.get(a, Counter())
              logs.append(math.log((following[b] + 1) / (sum(following.values()) + vocab_size)))
      return math.exp(-sum(logs) / len(logs))


  def unigram_perplexity(lines_train, lines_test, vocab_size):
      counts = Counter()
      for line in lines_train:
          for token in tokenize(line) + ["</s>"]:
              counts[token] += 1
      total = sum(counts.values())
      logs = []
      for line in lines_test:
          for token in tokenize(line) + ["</s>"]:
              logs.append(math.log((counts[token] + 1) / (total + vocab_size)))
      return math.exp(-sum(logs) / len(logs))


  def most_likely_next(counts, word):
      following = counts[word]
      return min(following, key=lambda w: (-following[w], w))


  def greedy(counts, start, max_words=12):
      words = [start]
      while len(words) < max_words:
          nxt = most_likely_next(counts, words[-1])
          if nxt == "</s>":
              break
          words.append(nxt)
      return " ".join(words)


  train = read_lines("train.txt")
  test = read_lines("test.txt")
  counts = train_bigrams(train)
  vocab_size = len({token for line in train for token in tokenize(line)}) + 1

  print(f"Vocabulary: {vocab_size} tokens")
  print(f"Bigram perplexity on test: {bigram_perplexity(counts, test, vocab_size):.2f}")
  print(f"Unigram perplexity on test: {unigram_perplexity(train, test, vocab_size):.2f}")
  print(f'Greedy from "my": {greedy(counts, "my")}')
  print(f'Greedy from "a": {greedy(counts, "a")}')
tests: |
  import math
  from collections import Counter
  lines = read_lines("train.txt")
  check(len(lines) == 30 and lines[0] == "the cat sleeps in the sun", "read_lines should give the 30 non-empty training lines.")
  check(tokenize("The Cat's toy!") == ["the", "cat's", "toy"], "tokenize should lowercase and keep apostrophes.")
  c = train_bigrams(lines)
  check(c["<s>"]["the"] == 16 and c["the"]["cat"] == 5 and c["school"]["</s>"] == 3, "train_bigrams should count every pair, including <s> and </s>.")
  check(abs(bigram_perplexity(c, read_lines("test.txt"), 64) - 25.56) < 0.01, "The bigram perplexity on the test lines should be about 25.56.")
  check(abs(unigram_perplexity(lines, read_lines("test.txt"), 64) - 38.48) < 0.01, "The unigram perplexity should be about 38.48.")
  check(greedy(c, "my") == "my brother likes the cat", "Greedy from 'my' should be 'my brother likes the cat'.")
  check(output_lines == ["Vocabulary: 64 tokens", "Bigram perplexity on test: 25.56", "Unigram perplexity on test: 38.48", 'Greedy from "my": my brother likes the cat', 'Greedy from "a": a bird sings in the cat'], "Print the five report lines exactly.")
hints:
  - "read_lines: [line.strip() for line in f if line.strip()]."
  - "Reuse your code from the warm-ups and the language models lesson."
  - "The vocabulary size is len of the set of all training tokens, plus 1."
  - "For a word never seen as a previous word, counts.get(a, Counter()) gives an empty Counter."
````

## Check your work

Read the two greedy sentences out loud.

"my brother likes the cat" sounds perfectly reasonable. But look at the training data: it says "my brother likes the **dog**" and "my sister likes the cat". The model glued together two likely steps and produced a sentence that is fluent, plausible and **false**. Nothing in the model checks facts; it only knows which word tends to come next.

"a bird sings in the cat" is fluent nonsense: "sings in the" is a common path, and "cat" is the most common word after "the". Every step was likely; the whole was silly.

Real language models are vastly better, because they look at far more context and learn from billions of sentences. But the basic lesson is exactly the same, and it is the reason the very first lesson of this course asked: if AI can write it, how do you know it is right? Likely is not the same as true. Someone has to check, and now you know how.

```quiz
- q: "The bigram model has a lower perplexity on the test sentences than the unigram model. What does that tell you?"
  options:
    - "The bigram model is more surprised by real sentences"
    - "Looking at the previous word helps predict the next one"
    - "The unigram model has a bug"
  answer: 1
  explain: "Lower perplexity means less surprise: context helps."
- q: "Why must the perplexity be measured on sentences the model never saw?"
  options:
    - "Because the training sentences are too long"
    - "A model can be unsurprised by sentences it memorised; only new sentences show whether it generalises"
    - "Because perplexity cannot be computed on training data"
  answer: 1
  explain: "The same lesson as Module 15: test on unseen data."
- q: 'The model wrote "my brother likes the cat", but the data said "my brother likes the dog". What is the best description?'
  options:
    - "A fluent, plausible but false sentence, built from likely steps"
    - "A bug in the tokenizer"
    - "Proof that the data is wrong"
  answer: 0
  explain: "Language models produce likely text, not checked text."
- q: "Why does greedy generation often stop early or repeat itself?"
  options:
    - "It always takes the single most likely next word, so it follows the same common paths every time"
    - "It uses a high temperature"
    - "It has no vocabulary"
  answer: 0
  explain: "Sampling with a temperature gives more varied text, at the price of more nonsense."
- q: "Why does add-one smoothing matter for the test sentences?"
  options:
    - "Some test pairs never appeared in training; without smoothing their probability would be 0 and the perplexity infinite"
    - "It makes the model faster"
    - "It removes rare words"
  answer: 0
  explain: "Smoothing keeps every probability above zero."
```

## Module complete

You have followed language from raw text to the ideas behind today's AI: tokens, vectors of meaning, next-word prediction and attention, and you know how to use these tools responsibly. One module remains: the **capstone**, where you plan, build and evaluate a complete machine learning project of your own, and then prepare for the final exam.
