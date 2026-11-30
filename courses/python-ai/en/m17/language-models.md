---
title: Language models, from n-grams to transformers
status: published
packages: [numpy]
description: "See a language model as a next-token predictor: build a bigram model from counts, generate text with temperature, measure it with perplexity, and see how transformers extend the idea."
objectives:
  - "Define a language model as a probability distribution over the next token"
  - "Train a bigram model, generate text with temperature, and evaluate it with perplexity"
  - "Explain how modern large language models extend next-token prediction, and why they can be fluent but wrong"
---
A **language model** answers one question: given the text so far, how likely is each possible next token? That is all. Autocomplete on a phone, speech recognition and the large language models behind AI assistants are all, at their core, next-token predictors. Generating text is just predicting a token, adding it to the text, and repeating.

## Counting pairs: the bigram model

The simplest useful language model looks only at the previous word. Count, in a body of text, how often each word follows each other word, and turn the counts into probabilities. `<s>` and `</s>` mark the start and end of a sentence:

```python run
from collections import Counter, defaultdict

sentences = [
    "the train to patras is late",
    "the train to volos is on time",
    "the bus to patras is on time",
    "the coffee is hot",
    "the coffee is late",
]
counts = defaultdict(Counter)
for s in sentences:
    words = ["<s>"] + s.split() + ["</s>"]
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1

model = {a: {b: n / sum(c.values()) for b, n in c.items()} for a, c in counts.items()}
print(model["the"])
print(model["is"])
```

After "the", the model expects "train" or "coffee" (2 in 5 each) or "bus" (1 in 5). This is a **conditional probability**: P(next word | previous word).

## Generating text

To generate, start at `<s>`, sample the next word from the model's distribution, and repeat until `</s>`:

```python run
import numpy as np
from collections import Counter, defaultdict

sentences = ["the train to patras is late", "the train to volos is on time", "the bus to patras is on time",
             "the coffee is hot", "the coffee is late"]
counts = defaultdict(Counter)
for s in sentences:
    words = ["<s>"] + s.split() + ["</s>"]
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1

def generate(rng, temperature=1.0, max_words=12):
    word, out = "<s>", []
    while len(out) < max_words:
        options = list(counts[word])
        p = np.array([counts[word][o] for o in options], dtype=float)
        p = p ** (1 / temperature)           # temperature reshapes the distribution
        word = options[rng.choice(len(options), p=p / p.sum())]
        if word == "</s>":
            break
        out.append(word)
    return " ".join(out)

rng = np.random.default_rng(1)
for t in [0.3, 1.0, 3.0]:
    print(f"temperature {t}:", [generate(rng, t) for _ in range(3)])
```

The model can produce sentences such as "the coffee is on time", in which every pair of words appeared somewhere in the text, although the whole sentence never did. **Temperature** controls the randomness: low values make the most likely word win almost every time (repetitive), high values flatten the distribution (more varied, and more nonsense). AI assistants expose the same setting.

## Measuring a language model: perplexity

A good language model assigns **high probability to real text it has not seen**. The standard measure is **perplexity**: the exponential of the average negative log-probability per token. Roughly, it is the number of words the model is "choosing between" at each step; lower is better.

```text
perplexity = exp( −mean over tokens of log P(token | previous token) )
```

Unseen pairs would have probability 0 (and infinite perplexity), so real models **smooth** their estimates. The simplest method, add-one smoothing, pretends every pair was seen once more than it was.

## From n-grams to neural networks

Looking at more previous words (trigrams, 4-grams…) helps, but quickly fails: most long word sequences never appear even in huge amounts of text. Neural language models solve this with the tools of this module: tokens become **embeddings**, so similar contexts share what they learn, and a neural network computes the next-token probabilities from the whole context.

**Transformers**, introduced in a 2017 research paper titled "Attention Is All You Need", made it practical to train such networks on very long contexts and very large amounts of text; the next lesson explains their central idea, attention. Today's large language models (LLMs) are transformers trained in stages:

1. **Pre-training**: next-token prediction on a very large collection of text. The model learns grammar, facts, styles and reasoning patterns as a by-product of predicting text well.
2. **Fine-tuning**: further training on examples of helpful conversations and instructions, often combined with human (or AI) feedback about which answers are better.
3. **Generation**: exactly the loop above, one token at a time, with a temperature setting.

## Fluent is not the same as true

Because a language model is trained to produce **likely** text, it can produce confident, fluent statements that are false: invented references, wrong numbers, plausible-sounding details. This is often called **hallucination**. The bigram model's "the coffee is on time" is a tiny version of the same thing. Treat model output as a draft to verify, especially for facts, figures, code and anything with consequences.

````exercise
title: Train and evaluate a bigram model
prompt: |
  Write:

  - `train_bigrams(sentences)`: a dictionary mapping each word (including `<s>`) to a `Counter` of the words that follow it (including `</s>`);
  - `probability(counts, a, b, vocab_size)`: the add-one smoothed probability `(count(a, b) + 1) / (count(a) + vocab_size)`, where `count(a)` is the total number of times anything followed `a`;
  - `perplexity(counts, sentences, vocab_size)`: over all the bigrams of the given sentences (with `<s>` and `</s>` added), `exp(−mean(log probability))`.

  The vocabulary size is the number of distinct words in the training sentences plus 1 for `</s>`. Print the perplexity of the two test sentences, rounded to 2 decimals.
starter: |
  import math
  from collections import Counter, defaultdict

  train = [
      "the train to patras is late",
      "the train to volos is on time",
      "the bus to patras is on time",
      "the coffee is hot",
      "the coffee is late",
      "the bus is late",
  ]
  test = ["the train is on time", "the coffee to volos is hot"]
solution: |
  import math
  from collections import Counter, defaultdict

  train = [
      "the train to patras is late",
      "the train to volos is on time",
      "the bus to patras is on time",
      "the coffee is hot",
      "the coffee is late",
      "the bus is late",
  ]
  test = ["the train is on time", "the coffee to volos is hot"]

  def bigrams(sentence):
      words = ["<s>"] + sentence.split() + ["</s>"]
      return list(zip(words, words[1:]))

  def train_bigrams(sentences):
      counts = defaultdict(Counter)
      for s in sentences:
          for a, b in bigrams(s):
              counts[a][b] += 1
      return counts

  def probability(counts, a, b, vocab_size):
      following = counts.get(a, Counter())
      return (following[b] + 1) / (sum(following.values()) + vocab_size)

  def perplexity(counts, sentences, vocab_size):
      logs = [math.log(probability(counts, a, b, vocab_size)) for s in sentences for a, b in bigrams(s)]
      return math.exp(-sum(logs) / len(logs))

  counts = train_bigrams(train)
  V = len({w for s in train for w in s.split()}) + 1
  print(round(perplexity(counts, test, V), 2))
tests: |
  import math
  c = train_bigrams(train)
  check(c["<s>"]["the"] == 6 and c["is"]["late"] == 3 and c["time"]["</s>"] == 2, "train_bigrams should count every pair, including <s> → the and time → </s>.")
  V = len({w for s in train for w in s.split()}) + 1
  check(V == 13, "The vocabulary size here is 12 words plus </s> = 13.")
  check(abs(probability(c, "is", "late", V) - (3 + 1) / (6 + 13)) < 1e-12, "P(late | is) with add-one smoothing is (3 + 1) / (6 + 13).")
  check(abs(probability(c, "zebra", "is", V) - 1 / 13) < 1e-12, "For a word never seen, the smoothed probability is 1 / vocab_size.")
  pp = perplexity(c, test, V)
  logs = []
  for s in test:
      w = ["<s>"] + s.split() + ["</s>"]
      for a, b in zip(w, w[1:]):
          f = c.get(a, {})
          logs.append(math.log((f.get(b, 0) + 1) / (sum(f.values()) + V)))
  want = math.exp(-sum(logs) / len(logs))
  check(abs(pp - want) < 1e-9, "perplexity should be exp(−mean log probability) over all test bigrams: {:.2f}.".format(want))
  check(perplexity(c, ["the train to patras is late"], V) < perplexity(c, ["late is patras to train the"], V), "Real word order should get a lower perplexity than scrambled words.")
  check(output.strip() == str(round(want, 2)), "Print the test perplexity rounded to 2 decimals.")
hints:
  - "Add `<s>` and `</s>` to each sentence, then count consecutive pairs with zip."
  - "`counts.get(a, Counter())` handles words that never appeared."
  - "Collect the log probabilities of every test bigram, then `math.exp(-mean)`."
````

```quiz
- q: "What does a language model predict?"
  options:
    - "Whether a sentence is true"
    - "The probability of each possible next token, given the text so far"
    - "The meaning of a sentence"
  answer: 1
  explain: "Everything else, including generation, is built on next-token prediction."
- q: "What does a high temperature do when generating text?"
  options:
    - "Always picks the most likely word"
    - "Flattens the distribution, making less likely words more likely: more varied, less reliable"
    - "Makes the model run faster"
  answer: 1
  explain: "Low temperature is predictable and repetitive; high temperature is varied and riskier."
- q: "Why can a large language model state something false with confidence?"
  options:
    - "It is trained to produce likely text, not to check facts"
    - "It is lying on purpose"
    - "It cannot produce false statements"
  answer: 0
  explain: "Fluent, probable text is not necessarily true; verify important claims."
```

## Key ideas

- A language model gives probabilities for the next token; generation samples one token at a time.
- A bigram model counts word pairs; temperature controls randomness; perplexity measures quality on unseen text.
- Neural models with embeddings and transformers generalise to long contexts; LLMs are pre-trained on next-token prediction, then fine-tuned.
- Fluent output can be wrong: verify facts.
