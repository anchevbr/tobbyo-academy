---
title: Text as data
status: published
packages: [numpy]
description: Computers only work with numbers, so every language system starts by turning text into numbers. Split text into tokens, build a vocabulary, encode and decode, count words, and meet subword tokens.
objectives:
  - "Explain why text must become numbers, and normalise and tokenise text"
  - "Use simple regular expressions with re.findall to find words and numbers"
  - "Build a vocabulary, and encode text as numbers and back, with an unknown token"
  - "Build a document-term matrix, and explain why AI models use subword tokens"
---
When you were little, you might have played with a secret code: A is 1, B is 2, C is 3, and so on. "HI" becomes 8, 9. Anyone with the code can turn the numbers back into the message.

Computers need something like that for every piece of text, because computers only work with **numbers**. A neural network cannot read the word "pizza"; it can only multiply and add numbers. So every language system, from a spam filter to the AI assistants that chat with you, begins with the same step: **turning text into numbers**. This module goes from that first step all the way to the ideas behind today's language models.

## Letters are already numbers

Inside the computer, every character already has a number. Python can show you, with `ord` (the character's number) and `chr` (the character for a number):

```python run
print(ord("A"), ord("B"), ord("a"), ord("!"))
print(chr(72) + chr(105))
print([ord(c) for c in "pizza"])
```

These numbers come from a worldwide standard called **Unicode**, which gives a number to every character in every writing system, and even to emoji. But a list of character numbers is not very useful for understanding meaning: the number for "p" tells you nothing about pizza. We need bigger pieces.

## Tokens

A **token** is a piece of text that a model treats as one unit: usually a word, part of a word, or a single character. Splitting text into tokens is called **tokenising**. The simplest way is `split()`:

```python run
text = "The 8:15 bus was late again! Isn't it always late?"
print(text.split())
```

That nearly works, but punctuation sticks to the words: `"again!"` and `"late?"` are not the same token as `"again"` and `"late"`. And `"The"` with a capital is different from `"the"`. So first we **normalise** the text, making it more uniform, for example by turning everything into small letters with `.lower()`. Then we need a smarter way to pick out just the words.

## Regular expressions: patterns for text

A **regular expression** (often shortened to **regex**) is a small pattern that describes the text you are looking for. Python's `re` module can find every piece of text that matches a pattern with `re.findall(pattern, text)`:

```python run
import re

text = "The 8:15 bus was late again! Isn't it always late?"
print(re.findall(r"[a-z']+", text.lower()))
print(re.findall(r"[0-9]+", text))
```

Here is how to read the patterns:

| Pattern piece | Means |
|---|---|
| `[a-z]` | any one small letter from a to z |
| `[a-z']` | any one small letter, **or** an apostrophe |
| `[0-9]` | any one digit |
| `+` | "one or more of the thing before me" |

So `[a-z']+` means "one or more letters or apostrophes in a row": a word, like `isn't`. And `[0-9]+` means "one or more digits in a row": a number. Everything else, such as spaces and punctuation, just separates the matches. (The `r` before the quotes makes a **raw string**, which stops Python from treating backslashes specially; it is a good habit for every regex.)

Regular expressions are a whole little language of their own. You only need these few pieces for this module.

Every choice here changes what a model can learn later. Keep numbers or drop them? Split `isn't` into `is` and `n't`? Keep capitals, so that "Apple" the company is different from "apple" the fruit? There is no single right answer: it depends on the task.

## A vocabulary

Now give every different token its own number. The list of all the tokens a model knows, each with its number, is called the **vocabulary**:

```python run
import re

docs = ["The pizza was great", "Great pasta, great pizza", "The pasta was cold"]
tokens = [re.findall(r"[a-z']+", d.lower()) for d in docs]
words = sorted({w for t in tokens for w in t})
vocab = {word: i for i, word in enumerate(words)}
print(vocab)
print([[vocab[w] for w in t] for t in tokens])
```

Step by step: tokenise each document, collect every different token in a set (Module 5), sort them so the numbering is always the same, and number them with `enumerate`. Then each document becomes a list of numbers. That is our secret code!

What about a word the model has never seen, such as "soup"? It is **out of vocabulary**. A common solution is a special token, `<unk>` (for "unknown"), which stands for every unknown word.

## Encoding and decoding

Turning text into numbers is called **encoding**; turning numbers back into text is called **decoding**. Every AI chatbot does both: it encodes your message into numbers, its network works with the numbers, and it decodes its answer back into text.

```python run
import re

vocab = {"<unk>": 0, "cold": 1, "great": 2, "pasta": 3, "pizza": 4, "the": 5, "was": 6}
words_by_number = {i: w for w, i in vocab.items()}

def encode(text):
    return [vocab.get(w, vocab["<unk>"]) for w in re.findall(r"[a-z']+", text.lower())]

def decode(numbers):
    return " ".join(words_by_number[n] for n in numbers)

numbers = encode("The soup was great")
print(numbers)
print(decode(numbers))
```

`vocab.get(w, 0)` gives the word's number, or 0 (`<unk>`) if it is not in the vocabulary. Decoding shows the problem: "soup" came back as `<unk>`. Information was lost.

## Documents as rows of counts

To use a whole document as the input to a model like logistic regression, we need **one row of numbers of the same length** for every document. Here is a simple way: one column per vocabulary word, counting how many times the word appears in the document. Stack the rows, and you get a **document-term matrix**:

```python run
import re
import numpy as np

docs = ["The pizza was great", "Great pasta, great pizza", "The pasta was cold"]
tokens = [re.findall(r"[a-z']+", d.lower()) for d in docs]
vocab = {w: i for i, w in enumerate(sorted({w for t in tokens for w in t}))}

M = np.zeros((len(docs), len(vocab)), dtype=int)
for row, words in enumerate(tokens):
    for w in words:
        M[row, vocab[w]] += 1

print("        " + "".join(f"{w:>7}" for w in vocab))
for n, row in enumerate(M):
    print(f"doc {n}   " + "".join(f"{v:>7}" for v in row))
```

Document 1 has a 2 in the "great" column, because "great" appears twice. This kind of representation is called a **bag of words**: imagine cutting the text into words and shaking them in a bag. You know which words are in the bag and how many of each, but the order is gone. "The dog chased the cat" and "the cat chased the dog" become exactly the same row! Surprisingly often, it still works well enough. The next lesson uses it to tell happy reviews from unhappy ones.

## Characters, words and pieces of words

Which tokens are best? Each choice has a problem:

- **Words**: the vocabulary becomes enormous (every name, typo and new word needs its own entry), and unseen words become `<unk>`.
- **Characters**: never unknown, and the vocabulary is tiny, but texts become very long sequences, and single letters carry little meaning.

Modern language models choose something in between: **subword** tokens. Common words stay whole, and rarer words are split into common pieces: "unhappiness" might become `un` + `happi` + `ness`. A popular method, **byte-pair encoding** (BPE), starts from single characters and repeatedly glues together the pair of neighbouring tokens that appears most often. Here are its first steps on a tiny set of words:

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
                out.append(a + b)
                i += 2
            else:
                out.append(w[i])
                i += 1
        merged.append(out)
    corpus = merged
    print(f"merge {step + 1}: {a!r} + {b!r} (seen {count} times)")
print(corpus)
```

`zip(w, w[1:])` pairs each token with the next one, as in Module 11, and `Counter` finds the most common pair. After a few merges, `low` and `est` have become single tokens. After tens of thousands of merges on a huge amount of text, common words are single tokens and rare words are split into sensible pieces. This is why AI services count your usage in **tokens**, not in words: a token is roughly three quarters of an English word, on average.

## Common mistakes

**Forgetting to normalise.** "Great", "great" and "GREAT!" become three different tokens.

**Using `split()` and keeping punctuation.** Use a regular expression such as `[a-z']+` to keep only the words.

**Building the vocabulary in a different order each time.** Sort the words first, so the numbers are always the same.

**Crashing on unknown words.** `vocab[w]` raises a `KeyError` for a new word; use `vocab.get(w, unknown_number)`.

## Your turn

```exercise
title: A secret code
prompt: |
  Write `encode(text, vocab)`, which lowercases `text`, finds its tokens with the pattern `[a-z']+`, and returns the list of their numbers, using `vocab["<unk>"]` for any token that is not in `vocab`. Then write `decode(numbers, vocab)`, which turns a list of numbers back into the tokens, joined by single spaces.

  Print `encode("The cat ate my homework!", vocab)` and the decoded result: `[1, 4, 2, 0, 0]` and `the cat ate <unk> <unk>`
starter: |
  import re

  vocab = {"<unk>": 0, "the": 1, "ate": 2, "dog": 3, "cat": 4, "fish": 5}

  def encode(text, vocab):
      return []

  def decode(numbers, vocab):
      return ""
solution: |
  import re

  vocab = {"<unk>": 0, "the": 1, "ate": 2, "dog": 3, "cat": 4, "fish": 5}

  def encode(text, vocab):
      return [vocab.get(token, vocab["<unk>"]) for token in re.findall(r"[a-z']+", text.lower())]

  def decode(numbers, vocab):
      words = {number: word for word, number in vocab.items()}
      return " ".join(words[n] for n in numbers)

  numbers = encode("The cat ate my homework!", vocab)
  print(numbers)
  print(decode(numbers, vocab))
tests: |
  check(encode("The cat ate my homework!", vocab) == [1, 4, 2, 0, 0], "encode should give [1, 4, 2, 0, 0].")
  check(encode("DOG, fish.", vocab) == [3, 5], "encode should ignore capitals and punctuation.")
  check(encode("", vocab) == [], "An empty text gives an empty list.")
  check(decode([1, 3, 2, 1, 5], vocab) == "the dog ate the fish", "decode([1, 3, 2, 1, 5]) should be 'the dog ate the fish'.")
  check(output_lines == ["[1, 4, 2, 0, 0]", "the cat ate <unk> <unk>"], "Print the numbers, then the decoded text.")
hints:
  - "re.findall(r\"[a-z']+\", text.lower()) gives the tokens."
  - "vocab.get(token, vocab[\"<unk>\"]) gives the number, or the unknown number."
  - "For decode, turn the dictionary round first: {number: word for word, number in vocab.items()}."
```

```exercise
title: Words and numbers
prompt: |
  Write `words_and_numbers(text)`, which returns a tuple of two lists: the words (runs of small letters and apostrophes, after lowercasing) and the **numbers** (runs of digits, turned into ints with `int`), both found with `re.findall`.

  Print the result for `"Platform 3, train 12:05 to the zoo! Don't be late."`:

  `(['platform', 'train', 'to', 'the', 'zoo', "don't", 'be', 'late'], [3, 12, 5])`
starter: |
  import re

  def words_and_numbers(text):
      return ([], [])
solution: |
  import re

  def words_and_numbers(text):
      words = re.findall(r"[a-z']+", text.lower())
      numbers = [int(n) for n in re.findall(r"[0-9]+", text)]
      return (words, numbers)

  print(words_and_numbers("Platform 3, train 12:05 to the zoo! Don't be late."))
tests: |
  got = words_and_numbers("Platform 3, train 12:05 to the zoo! Don't be late.")
  check(got[0] == ["platform", "train", "to", "the", "zoo", "don't", "be", "late"], "The words should be found, lowercased, with apostrophes kept.")
  check(got[1] == [3, 12, 5], "The numbers should be [3, 12, 5], as ints.")
  check(words_and_numbers("") == ([], []), "An empty text gives two empty lists.")
  check(words_and_numbers("100 cats") == (["cats"], [100]), "words_and_numbers('100 cats') should be (['cats'], [100]).")
hints:
  - "Words: re.findall(r\"[a-z']+\", text.lower())."
  - "Numbers: re.findall(r\"[0-9]+\", text) gives strings; turn each into an int."
```

```exercise
title: A tokeniser and a vocabulary
prompt: |
  Write:

  - `tokenize(text)`: lowercase the text, and return the list of tokens matching `[a-z']+`, leaving out the words in `STOP_WORDS` (very common words that carry little meaning);
  - `build_vocab(docs)`: a dictionary from each different token in the documents to a number, given in **alphabetical** order from 0;
  - `vectorize(docs, vocab)`: the document-term matrix as a NumPy int array of shape `(len(docs), len(vocab))`, ignoring tokens that are not in `vocab`.

  Print the vocabulary size and the matrix for the starter's reviews.
starter: |
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "was", "and", "is", "it"}
  reviews = ["The pizza was great and the bread was fresh",
             "Slow service, cold pizza",
             "Great service! The pizza is great"]
solution: |
  import re
  import numpy as np

  STOP_WORDS = {"the", "a", "was", "and", "is", "it"}
  reviews = ["The pizza was great and the bread was fresh",
             "Slow service, cold pizza",
             "Great service! The pizza is great"]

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
  check(tokenize("The pizza WAS great!") == ["pizza", "great"], "tokenize should lowercase, keep words only, and drop stop words.")
  v = build_vocab(reviews)
  check(v == {"bread": 0, "cold": 1, "fresh": 2, "great": 3, "pizza": 4, "service": 5, "slow": 6}, "build_vocab should number the 7 words alphabetically.")
  M = vectorize(reviews, v)
  check(np.shape(M) == (3, 7) and M.dtype.kind in "iu", "The matrix should be a (3, 7) int array.")
  check(M[2].tolist() == [0, 0, 0, 2, 1, 1, 0], "The third review has 'great' twice, 'pizza' once and 'service' once.")
  check(vectorize(["unknown words only"], v).sum() == 0, "Tokens not in the vocabulary are ignored.")
hints:
  - "re.findall(r\"[a-z']+\", text.lower()), then leave out the stop words."
  - "Collect all the tokens in a set, sort them, and enumerate them to give the numbers."
  - "For each document row, add 1 at vocab[token] for every known token."
```

```exercise
title: The most common pair
prompt: |
  Byte-pair encoding starts by finding the pair of neighbouring tokens that appears most often. Write `most_common_pair(corpus)`. `corpus` is a list of words, each a list of tokens. It returns `((a, b), count)`: the most common neighbouring pair, and how many times it appears, using `zip` and a `Counter`.

  Print the result for the starter's words, each split into letters: `(('l', 'o'), 4)`
starter: |
  from collections import Counter

  words = ["low", "lower", "slow", "loud", "cold"]
  corpus = [list(w) for w in words]

  def most_common_pair(corpus):
      return (("", ""), 0)
solution: |
  from collections import Counter

  words = ["low", "lower", "slow", "loud", "cold"]
  corpus = [list(w) for w in words]

  def most_common_pair(corpus):
      pairs = Counter((a, b) for word in corpus for a, b in zip(word, word[1:]))
      return pairs.most_common(1)[0]

  print(most_common_pair(corpus))
tests: |
  check(most_common_pair(corpus) == (("l", "o"), 4), "'l' then 'o' appears 4 times: in low, lower, slow and loud.")
  check(most_common_pair([["a", "b", "a", "b"]]) == (("a", "b"), 2), "In 'abab', the pair ('a', 'b') appears twice.")
  check(most_common_pair([["lo", "w"], ["lo", "w", "er"]]) == (("lo", "w"), 2), "Tokens can be longer than one letter.")
  check(output.strip() == "(('l', 'o'), 4)", "Print the most common pair and its count.")
hints:
  - "zip(word, word[1:]) gives each pair of neighbouring tokens in one word."
  - "Counter(... for word in corpus for a, b in zip(word, word[1:])) counts them all."
  - "pairs.most_common(1)[0] is the winner and its count."
```

```quiz
- q: "Why must text be turned into numbers before a model can use it?"
  options:
    - "Because text takes up too much memory"
    - "Because models can only do maths with numbers, such as multiplying and adding"
    - "Because numbers are easier to read"
  answer: 1
  explain: "Every language system starts by encoding text as numbers."
- q: "What does `re.findall(r\"[0-9]+\", \"Platform 3, 12:05\")` give?"
  options:
    - "`['3', '12', '05']`"
    - "`['Platform']`"
    - "`[3, 12, 5]`"
  answer: 0
  explain: "It gives every run of digits, as strings. Turn them into ints yourself if you need numbers."
- q: "In a bag of words, why do 'the dog chased the cat' and 'the cat chased the dog' get exactly the same row?"
  options:
    - "Because the counts only say which words appear and how often, not in what order"
    - "Because 'dog' and 'cat' have the same number"
    - "Because the sentences are too short"
  answer: 0
  explain: "Shaking the words in a bag keeps the counts and loses the order."
- q: "What is a vocabulary in a language model?"
  options:
    - "A dictionary of definitions"
    - "The list of tokens the model knows, each with its own number"
    - "The training text"
  answer: 1
  explain: "Encoding turns tokens into those numbers, and decoding turns them back."
- q: "Why do modern language models use subword tokens?"
  options:
    - "They are easier to type"
    - "They keep the vocabulary a manageable size and can build any word, even a new one, from known pieces"
    - "Whole words are not allowed"
  answer: 1
  explain: "Common words stay whole; rare words are split into common pieces."
```

## Key ideas

- Models only work with numbers, so text must be **encoded** as numbers, and answers **decoded** back.
- **Tokens** are the units of text: words, pieces of words or characters. **Normalise** (for example, lowercase) and **tokenise** first.
- **Regular expressions** describe text patterns: `re.findall(r"[a-z']+", text)` finds words, `[0-9]+` finds numbers.
- A **vocabulary** gives each token a number; unknown tokens become `<unk>`.
- A **document-term matrix** counts each vocabulary word in each document. It is a **bag of words**: order is lost.
- Modern models use **subword** tokens, built by methods such as byte-pair encoding.

## New words

- **Token**: a piece of text a model treats as one unit.
- **Tokenise**: to split text into tokens.
- **Normalise**: to make text more uniform, for example by lowercasing it.
- **Regular expression** (regex): a pattern that describes text, used with the `re` module.
- **Vocabulary**: the tokens a model knows, each with a number.
- **Encode / decode**: to turn text into numbers / numbers back into text.
- **Unicode**: the worldwide standard that gives every character a number.
- **Document-term matrix**: a table with one row per document and one column per word, holding counts.
- **Bag of words**: representing a text by its word counts, without the order.
- **Subword**: a piece of a word used as a token, such as "ness" in "happiness".
