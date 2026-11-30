---
title: Language models, from n-grams to transformers
status: published
packages: [numpy]
description: A language model predicts the next word. Build one by counting pairs of words, generate text, control randomness with temperature, measure it with perplexity, and see how large language models grew from it.
objectives:
  - "Explain a language model as next-word prediction with probabilities"
  - "Build a bigram model by counting pairs of words, and generate text from it"
  - "Explain how temperature changes generated text, and measure a model with perplexity"
  - "Describe how large language models are trained, and why fluent text is not always true"
---
Let us play a game. I start a sentence, and you finish it:

- "Once upon a ..."
- "Happy birthday to ..."
- "Twinkle, twinkle, little ..."

You probably answered "time", "you" and "star" without thinking. Your brain has read so much text that it knows which words usually come next. Your phone's keyboard does the same when it suggests the next word as you type.

A **language model** is a program that plays this game. Given the text so far, it gives a **probability** for every possible next word (or token). That is all it does. Phone keyboards, speech recognition and the large language models behind AI chatbots are all, deep down, next-word predictors. To write a whole answer, a chatbot predicts one word, adds it to the text, predicts the next one, and repeats, thousands of times.

In this lesson you will build a small language model from scratch, and then see how the giant ones grew from the same idea.

## Counting pairs: the bigram model

The simplest useful language model only looks at the **previous** word. Read lots of text, and count how often each word is followed by each other word. A pair of neighbouring words is called a **bigram**. We add `<s>` at the start of every sentence and `</s>` at the end, so the model also learns how sentences start and stop:

```python run
from collections import Counter, defaultdict

sentences = [
    "the bus is late",
    "the bus is on time",
    "the train is late",
    "the train is on time",
    "the soup is hot",
]
counts = defaultdict(Counter)
for s in sentences:
    words = ["<s>"] + s.split() + ["</s>"]
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1

print(dict(counts["the"]))
print(dict(counts["is"]))
```

`defaultdict(Counter)` is a dictionary that makes a new empty `Counter` (Module 9) the first time a word is used as a key. `zip(words, words[1:])` pairs each word with the next one.

After "the", the text had "bus" twice, "train" twice and "soup" once. To turn counts into probabilities, divide by the total:

- in words: the probability of a next word is how often it followed, divided by how often anything followed;
- in numbers: after "the", 5 words followed, so P(bus) = 2 ÷ 5 = 0.4, P(train) = 0.4, P(soup) = 1 ÷ 5 = 0.2;
- in Python: `counts["the"]["bus"] / sum(counts["the"].values())`.

This is a **conditional probability**: the probability of the next word **given** the previous word, written P(bus | the).

## Generating text

To make the model write, start at `<s>`, **pick** a next word using the probabilities, then pick the word after that, and so on, until it picks `</s>`. Picking at random, but following the probabilities, is called **sampling**: a word with probability 0.4 is picked about 40% of the time.

```python run
import numpy as np
from collections import Counter, defaultdict

sentences = ["the bus is late", "the bus is on time", "the train is late",
             "the train is on time", "the soup is hot"]
counts = defaultdict(Counter)
for s in sentences:
    words = ["<s>"] + s.split() + ["</s>"]
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1

def generate(rng, max_words=12):
    word, out = "<s>", []
    while len(out) < max_words:
        options = list(counts[word])
        p = np.array([counts[word][o] for o in options], dtype=float)
        word = options[rng.choice(len(options), p=p / p.sum())]
        if word == "</s>":
            break
        out.append(word)
    return " ".join(out)

rng = np.random.default_rng(1)
for _ in range(5):
    print(generate(rng))
```

`rng.choice(n, p=...)` picks a number from 0 to n − 1, using the probabilities `p`. Run it, and you might see "the soup is late" or "the train is hot". Every **pair** of words in those sentences appeared somewhere in the text, but the whole sentence never did, and it is nonsense. That is a tiny version of something very important, which we will come back to at the end of this lesson.

## Temperature: how adventurous?

When AI tools generate text, they usually have a setting called **temperature**. It changes the probabilities before sampling: raise each probability to the power 1 ÷ temperature, then make them add up to 1 again.

```python run
import numpy as np

p = np.array([0.5, 0.3, 0.2])
for temperature in [0.5, 1.0, 2.0]:
    q = p ** (1 / temperature)
    print(f"temperature {temperature}: {np.round(q / q.sum(), 2)}")
```

- A **low** temperature (below 1) makes the likely words **even more likely**: 0.5 becomes 0.66. The text becomes safe, predictable and often repetitive. Near 0, the model always picks the most likely word: this is called **greedy** generation.
- A temperature of **1** leaves the probabilities as they are.
- A **high** temperature (above 1) **flattens** the probabilities: 0.5 becomes 0.42 and 0.2 becomes 0.26. Unlikely words get more chances, so the text becomes more surprising, more creative, and more often nonsense.

So for a factual answer, people choose a low temperature; for brainstorming or a poem, a higher one.

## Measuring a language model: perplexity

How do we know whether one language model is better than another? A good model gives **high probabilities to real text it has never seen**. The usual measure is called **perplexity**. Roughly, it says **how many words the model is choosing between**, on average, at each step. Lower is better: a perplexity of 2 means the model is usually choosing between about 2 words, so it is rarely surprised; a perplexity of 500 means it is very confused.

```text
perplexity = exp( −mean of log P(each word | the word before it) )
```

You met `log` and surprise in the log loss (Module 16): a word the model thought unlikely gives a big "surprise". Perplexity is the average surprise, turned back into "number of choices" by `exp`.

There is one problem: a pair the model never saw has a probability of exactly 0, and log(0) is minus infinity. One rare word pair in the test text would make the perplexity infinite! So real models **smooth** their probabilities. The simplest way is **add-one smoothing**: pretend every possible pair was seen one more time than it really was:

```text
P(b | a) = (count of a followed by b + 1) ÷ (count of a followed by anything + vocabulary size)
```

Now no pair has probability 0, and seen pairs still get much higher probabilities than unseen ones.

## From counting to neural networks

Looking at more previous words helps: a **trigram** model looks at the two previous words, a 4-gram model at three. But it quickly stops working: most long sequences of words never appear at all, even in enormous amounts of text, so there is nothing to count.

**Neural language models** solve this with the tools of this module and the last one:

- tokens become **embeddings**, so similar contexts ("the bus is" and "the train is") share what they learn;
- a **neural network** computes the probabilities of the next token from a long stretch of previous text, instead of counting.

The breakthrough came with the **transformer**, described in a 2017 research paper called "Attention Is All You Need". Transformers can be trained on very long texts and huge amounts of data. The next lesson explains their central idea, **attention**. Today's **large language models** (often called **LLMs**) are transformers trained in stages:

1. **Pre-training**: next-token prediction on an enormous collection of text. To predict text well, the model has to pick up grammar, facts, styles and patterns of reasoning along the way.
2. **Fine-tuning**: more training on examples of helpful conversations and instructions, often with people (or other AIs) rating which answers are better.
3. **Generation**: exactly the loop you wrote above: predict, pick, add, repeat, with a temperature setting.

## Fluent is not the same as true

Here is the most important idea in this lesson. A language model is trained to produce **likely** text: text that sounds like the text it learned from. It is not trained to check whether what it writes is **true**. So it can produce confident, fluent, completely false statements: invented book titles, wrong numbers, references to studies that do not exist, or code that looks perfect and has a bug. This is often called **hallucination**.

Your bigram model's "the soup is late" is a tiny version of the same thing: every step looked likely, and the result sounds like a sentence, but it does not make sense. Big models are far better, but the basic risk is the same. That is why, as you saw in the very first lesson of this course, people who can **read and check** what an AI writes, including its code, are so important. The next lesson but one is all about using AI responsibly.

## Common mistakes

**Thinking a language model looks up facts.** It predicts likely next words. Some assistants also search documents (Module 17's embeddings lesson), but the model itself does not check facts.

**Forgetting the start and end markers.** Without `<s>` and `</s>`, the model cannot learn how sentences begin and end.

**Dividing by zero for unseen words, or taking log(0).** Use smoothing.

**Choosing a high temperature for facts.** Low temperatures are safer for factual answers.

## Your turn

```exercise
title: Count the pairs
prompt: |
  Write `count_pairs(sentences)`, which returns a dictionary mapping each word (including `<s>`) to a `Counter` of the words that follow it (including `</s>`). Add `<s>` before and `</s>` after the words of every sentence, and count every neighbouring pair with `zip`.

  Print `count_pairs(sentences)["is"]` for the starter's sentences: `Counter({'late': 2, 'on': 2, 'hot': 1})`
starter: |
  from collections import Counter, defaultdict

  sentences = ["the bus is late", "the bus is on time", "the train is late",
               "the train is on time", "the soup is hot"]

  def count_pairs(sentences):
      return {}
solution: |
  from collections import Counter, defaultdict

  sentences = ["the bus is late", "the bus is on time", "the train is late",
               "the train is on time", "the soup is hot"]

  def count_pairs(sentences):
      counts = defaultdict(Counter)
      for s in sentences:
          words = ["<s>"] + s.split() + ["</s>"]
          for a, b in zip(words, words[1:]):
              counts[a][b] += 1
      return counts

  print(count_pairs(sentences)["is"])
tests: |
  c = count_pairs(sentences)
  check(c["is"] == {"late": 2, "on": 2, "hot": 1}, "After 'is' come late (2), on (2) and hot (1).")
  check(c["<s>"] == {"the": 5}, "Every sentence starts with 'the', so <s> is followed by 'the' 5 times.")
  check(c["time"]["</s>"] == 2 and c["late"]["</s>"] == 2, "The end marker </s> should be counted after the last word.")
  check(count_pairs(["a b"])["a"] == {"b": 1}, "count_pairs should work for any sentences.")
  check(output.strip() == "Counter({'late': 2, 'on': 2, 'hot': 1})", "Print the counter for 'is'.")
hints:
  - "counts = defaultdict(Counter) makes an empty Counter for each new word."
  - "words = [\"<s>\"] + s.split() + [\"</s>\"], then for a, b in zip(words, words[1:]): counts[a][b] += 1."
```

```exercise
title: Next-word probabilities
prompt: |
  Write `next_word_probs(counts, word)`, which returns a dictionary from each word that followed `word` to its probability (its count divided by the total), and `most_likely_next(counts, word)`, which returns the word with the highest probability (the first one in alphabetical order if tied).

  Print `next_word_probs(counts, "the")` and `most_likely_next(counts, "is")`: `{'bus': 0.4, 'train': 0.4, 'soup': 0.2}` and `late`
starter: |
  from collections import Counter

  counts = {
      "<s>": Counter({"the": 5}),
      "the": Counter({"bus": 2, "train": 2, "soup": 1}),
      "is": Counter({"late": 2, "on": 2, "hot": 1}),
  }

  def next_word_probs(counts, word):
      return {}

  def most_likely_next(counts, word):
      return ""
solution: |
  from collections import Counter

  counts = {
      "<s>": Counter({"the": 5}),
      "the": Counter({"bus": 2, "train": 2, "soup": 1}),
      "is": Counter({"late": 2, "on": 2, "hot": 1}),
  }

  def next_word_probs(counts, word):
      total = sum(counts[word].values())
      return {following: n / total for following, n in counts[word].items()}

  def most_likely_next(counts, word):
      probs = next_word_probs(counts, word)
      return min(probs, key=lambda w: (-probs[w], w))

  print(next_word_probs(counts, "the"))
  print(most_likely_next(counts, "is"))
tests: |
  check(next_word_probs(counts, "the") == {"bus": 0.4, "train": 0.4, "soup": 0.2}, "After 'the': bus 0.4, train 0.4, soup 0.2.")
  check(abs(sum(next_word_probs(counts, "is").values()) - 1) < 1e-12, "The probabilities should add up to 1.")
  check(most_likely_next(counts, "is") == "late", "'late' and 'on' tie at 0.4; 'late' comes first alphabetically.")
  check(most_likely_next(counts, "<s>") == "the", "After <s>, the most likely word is 'the'.")
  check(output_lines == ["{'bus': 0.4, 'train': 0.4, 'soup': 0.2}", "late"], "Print the probabilities, then the most likely word.")
hints:
  - "total = sum(counts[word].values()); divide each count by it."
  - "Sort by (-probability, word): min(probs, key=lambda w: (-probs[w], w)) gives the highest probability, then the earliest word."
```

```exercise
title: Turn up the temperature
prompt: |
  Write `apply_temperature(probs, temperature)`, which takes an array of probabilities and returns new probabilities: each raised to the power `1 / temperature`, then divided by their total so they add up to 1.

  Print `apply_temperature(np.array([0.5, 0.3, 0.2]), 0.5)` and the same with `2.0`, both rounded to 2 decimals: `[0.66 0.24 0.11]` and `[0.42 0.32 0.26]`
starter: |
  import numpy as np

  def apply_temperature(probs, temperature):
      return probs
solution: |
  import numpy as np

  def apply_temperature(probs, temperature):
      q = probs ** (1 / temperature)
      return q / q.sum()

  p = np.array([0.5, 0.3, 0.2])
  print(apply_temperature(p, 0.5).round(2))
  print(apply_temperature(p, 2.0).round(2))
tests: |
  import numpy as np
  p = np.array([0.5, 0.3, 0.2])
  check(np.allclose(apply_temperature(p, 1.0), p), "A temperature of 1 leaves the probabilities unchanged.")
  low = apply_temperature(p, 0.5)
  high = apply_temperature(p, 2.0)
  check(abs(low.sum() - 1) < 1e-12 and abs(high.sum() - 1) < 1e-12, "The new probabilities should add up to 1.")
  check(low[0] > 0.6 and high[0] < 0.45, "A low temperature sharpens (the top word gets more likely); a high temperature flattens.")
  check(apply_temperature(p, 0.01).argmax() == 0 and apply_temperature(p, 0.01)[0] > 0.99, "Near 0, almost all the probability goes to the most likely word.")
  check(output_lines == ["[0.66 0.24 0.11]", "[0.42 0.32 0.26]"], "Print the two results.")
hints:
  - "q = probs ** (1 / temperature)"
  - "Then return q / q.sum()."
```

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
      "the train to the beach is late",
      "the train to the city is on time",
      "the bus to the beach is on time",
      "the soup is hot",
      "the soup is late",
      "the bus is late",
  ]
  test = ["the train is on time", "the soup to the city is hot"]
solution: |
  import math
  from collections import Counter, defaultdict

  train = [
      "the train to the beach is late",
      "the train to the city is on time",
      "the bus to the beach is on time",
      "the soup is hot",
      "the soup is late",
      "the bus is late",
  ]
  test = ["the train is on time", "the soup to the city is hot"]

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
  check(perplexity(c, ["the train to the beach is late"], V) < perplexity(c, ["late is beach the to train the"], V), "Real word order should get a lower perplexity than scrambled words.")
  check(output.strip() == str(round(want, 2)), "Print the test perplexity rounded to 2 decimals.")
hints:
  - "Add `<s>` and `</s>` to each sentence, then count consecutive pairs with zip."
  - "`counts.get(a, Counter())` handles words that never appeared."
  - "Collect the log probabilities of every test bigram, then `math.exp(-mean)`."
````

```quiz
- q: "At its core, what does a language model do?"
  options:
    - "Checks whether sentences are true"
    - "Gives the probability of each possible next token, given the text so far"
    - "Translates words into pictures"
  answer: 1
  explain: "Everything else, including writing whole answers, is built on next-token prediction."
- q: "After 'the', a model saw 'dog' 3 times and 'cat' once. What is P(dog | the)?"
  options:
    - "`0.75`"
    - "`0.25`"
    - "`3`"
  answer: 0
  explain: "3 out of the 4 words that followed 'the': 3 ÷ 4 = 0.75."
- q: "When generating text, what does a higher temperature do?"
  options:
    - "Always picks the most likely word"
    - "Flattens the probabilities, giving unlikely words more chances: more varied, less reliable text"
    - "Makes the model run faster"
  answer: 1
  explain: "Low temperatures are safe and repetitive; high temperatures are surprising and more often wrong."
- q: "Model A has a perplexity of 40 on new text, model B 120. Which is better?"
  options:
    - "Model A: it is less surprised by real text"
    - "Model B: a bigger number is better"
    - "They cannot be compared"
  answer: 0
  explain: "Lower perplexity means the model gives higher probabilities to real text."
- q: "Why do language models sometimes write confident statements that are false?"
  options:
    - "They are trained to produce likely-sounding text, not to check facts"
    - "They are designed to lie"
    - "Only small models do this"
  answer: 0
  explain: "Fluent is not the same as true. Always check facts, numbers, sources and code."
- q: "Why is smoothing needed for perplexity?"
  options:
    - "To make the model faster"
    - "An unseen pair would have probability 0, and log(0) would make the perplexity infinite"
    - "To remove rare words"
  answer: 1
  explain: "Add-one smoothing gives every pair a small probability."
```

## Key ideas

- A **language model** gives the probability of each possible next token. Generating text means predicting, picking, adding and repeating.
- A **bigram** model counts which word follows which: P(next | previous) = count of the pair ÷ count of the previous word.
- **Sampling** picks words by their probabilities; **temperature** sharpens (low) or flattens (high) them; **greedy** generation always picks the top word.
- **Perplexity** measures how surprised a model is by new text: lower is better. **Smoothing** avoids probabilities of zero.
- **Large language models** are transformers: pre-trained on huge amounts of text to predict the next token, then fine-tuned to be helpful.
- Language models produce likely text, not checked text: **fluent is not the same as true**.

## New words

- **Language model**: a model that gives probabilities for the next token.
- **Bigram / trigram**: a pair / a group of three neighbouring words.
- **Conditional probability**: the probability of something given something else, such as P(next word | previous word).
- **Sampling**: picking at random, following the probabilities.
- **Temperature**: a setting that makes generation more predictable (low) or more varied (high).
- **Greedy generation**: always picking the most likely next token.
- **Perplexity**: a measure of how surprised a language model is by text; lower is better.
- **Smoothing**: giving unseen events a small probability instead of zero.
- **Large language model (LLM)**: a very large neural language model, usually a transformer.
- **Hallucination**: when a model produces confident but false information.
