---
title: Looping over text
status: published
description: Go through a string one character at a time with a for loop, test and count characters, build new strings, and split a sentence into words.
objectives:
  - "Loop over every character of a string with for"
  - "Count characters that pass a test, such as vowels, digits or capitals"
  - "Build a new string, character by character, from an empty string"
  - "Split a sentence into words with .split() and loop over the words"
---
When you spell a word out loud, you say it one letter at a time: "P, Y, T, H, O, N". When a teacher checks your spelling, they look at each letter in turn. When you count how many times the letter "e" appears in a sentence, you go along the sentence, letter by letter, and add one each time you see an "e".

All of these are loops over **text**. In the last lesson, `for` went through a range of numbers. In this lesson, it goes through the characters of a string.

## A for loop over a string

Put a string after `in`, and the `for` loop gives you its characters, one per round, from left to right:

```python run
for letter in "Python":
    print(letter)
```

| Round | `letter` |
|---|---|
| 1 | `"P"` |
| 2 | `"y"` |
| 3 | `"t"` |
| 4 | `"h"` |
| 5 | `"o"` |
| 6 | `"n"` |

There are 6 characters, so there are 6 rounds. You do not need `range` or `len` or indexes: Python handles all of that.

Every character counts, including spaces and punctuation:

```python run
for ch in "Hi, Leo!":
    print(f"[{ch}]")
```

The square brackets in the output show each character clearly, so you can see the space between the comma and the L. `ch` is a short name programmers often use for "character".

### With positions

Sometimes you also want to know **where** each character is. You can loop over the positions with `range(len(word))`, and use each position as an index, like in Module 2:

```python run
word = "cat"
for i in range(len(word)):
    print(f"Position {i}: {word[i]}")
```

`len(word)` is 3, so `range(3)` gives the positions 0, 1 and 2. When you do not need the position, the simple `for ch in word:` is clearer.

## Counting characters

To count characters that pass a test, use a **counter**: start at 0, and add 1 every time the test is true. How many vowels are in a sentence?

```python run
sentence = "The quick brown fox"
vowels = 0

for ch in sentence.lower():
    if ch in "aeiou":
        vowels += 1

print(f"Vowels: {vowels}")
```

Step by step:

1. `vowels` starts at 0, **before** the loop.
2. `sentence.lower()` makes every letter small, so that capital vowels are counted too.
3. Each round, `ch in "aeiou"` asks: is this character one of the five vowels? (You met `in` with strings in Module 2.)
4. If yes, the counter goes up by 1. If not, nothing happens.
5. After the loop, `vowels` holds the answer: 5 (e, u, i, o, o).

This pattern, a counter that starts at 0 with an `if` inside the loop, will come up again and again.

### Testing characters

Strings have methods that test what kind of characters they hold. Used on a single character, they tell you what that character is:

| Method | `True` when the character is... | Example |
|---|---|---|
| `.isdigit()` | a digit, 0 to 9 | `"7".isdigit()` |
| `.isalpha()` | a letter | `"k".isalpha()` |
| `.isupper()` | a capital letter | `"K".isupper()` |
| `.islower()` | a small letter | `"k".islower()` |
| `.isspace()` | a space (or another kind of blank) | `" ".isspace()` |

Here they are, counting different kinds of characters in a password:

```python run
password = "Sun2026garden"
digits = 0
capitals = 0

for ch in password:
    if ch.isdigit():
        digits += 1
    if ch.isupper():
        capitals += 1

print(f"Length: {len(password)}")
print(f"Digits: {digits}")
print(f"Capitals: {capitals}")
```

Notice the two **separate** `if` statements: a character is tested for both things. (No character is a digit and a capital at the same time, so here `elif` would work too.)

## Building a new string

A loop can also **build** a new string. Start with an empty string `""`, and add characters to it, one round at a time. This program removes the vowels from a message:

```python run
message = "hello world"
result = ""

for ch in message:
    if ch not in "aeiou":
        result += ch

print(result)
```

`not in` is the opposite of `in`: `ch not in "aeiou"` is `True` when the character is **not** a vowel. Each consonant and space is added to the end of `result`. The vowels are simply skipped.

| Round | `ch` | Added? | `result` after |
|---|---|---|---|
| 1 | `"h"` | yes | `"h"` |
| 2 | `"e"` | no | `"h"` |
| 3 | `"l"` | yes | `"hl"` |
| 4 | `"l"` | yes | `"hll"` |
| 5 | `"o"` | no | `"hll"` |
| ... | ... | ... | ... |

At the end, `result` is `"hll wrld"`.

### Reversing a word

Where you add the new character makes a big difference. `result += ch` puts it at the **end**. `result = ch + result` puts it at the **front**, which reverses the word:

```python run
word = "stressed"
backwards = ""

for ch in word:
    backwards = ch + backwards

print(backwards)
```

Follow the first rounds: `"s"`, then `"t" + "s"` is `"ts"`, then `"r" + "ts"` is `"rts"`... Each new letter goes in front of the ones before. "stressed" backwards is "desserts"!

(In Module 2 you learned a shortcut: `word[::-1]` also reverses a string. The loop shows **how** reversing works, one character at a time.)

A word that is the same forwards and backwards is called a **palindrome**: "level", "radar", "racecar". Numbers can be palindromes too, like 12321. Now you can check for them:

```python run
word = "level"
backwards = ""
for ch in word:
    backwards = ch + backwards

if backwards == word:
    print(f"{word} is a palindrome!")
else:
    print(f"{word} is not a palindrome.")
```

## Words instead of characters: split

Often you care about **words**, not single characters. The string method **`.split()`** cuts a sentence into words, at the spaces:

```python run
sentence = "the cat sat on the mat"
print(sentence.split())
```

The result is shown in square brackets: it is a **list** of words. You will learn everything about lists in Module 5. For now, the important thing is that a `for` loop can go through a list too, one word per round:

```python run
sentence = "the cat sat on the mat"
for word in sentence.split():
    print(f"{word} has {len(word)} letters")
```

`.split()` is clever about spaces: several spaces in a row, or spaces at the start or end, never produce empty words. So it is a good way to count the words in a sentence:

```python run
sentence = "  I   like   to  read  "
count = 0
for word in sentence.split():
    count += 1
print(f"Words: {count}")
```

And you can count a particular word, like how many times "the" appears:

```python run
sentence = "The dog chased the ball into the garden"
count = 0
for word in sentence.lower().split():
    if word == "the":
        count += 1
print(count)
```

`.lower()` first, so that "The" at the start is counted too. Then `.split()` gives the words. The answer is 3.

## Common mistakes

**Setting the counter inside the loop.** If `count = 0` is inside the loop, it goes back to 0 in every round. Set counters and new strings **before** the loop.

**Printing inside the loop.** If the final `print` is indented, it prints once per round instead of once at the end.

**Forgetting about capitals.** `"E" in "aeiou"` is `False`. Use `.lower()` on the text first if capitals should count.

**Replacing step by step instead of looping.** To change every `a` to `e` and every `e` to `i`, you cannot just use `.replace()` twice: after the first replace, the second would also change the new e's. A loop looks at each original character exactly once.

**Expecting `.split()` to split letters.** `.split()` cuts at spaces, into words. To go through letters, loop over the string itself.

## Your turn

```exercise
title: Count the vowels
prompt: |
  Ask for a sentence with `input("Sentence: ")`. Count the vowels (a, e, i, o, u), including capital ones, and print, for example, `Vowels: 5`.
stdin: ["The quick brown fox"]
starter: |
  sentence = input("Sentence: ")
solution: |
  sentence = input("Sentence: ")
  vowels = 0
  for ch in sentence.lower():
      if ch in "aeiou":
          vowels += 1
  print(f"Vowels: {vowels}")
tests: |
  def last(s):
      return run_again([s]).strip().splitlines()[-1].strip()
  for s in ["The quick brown fox", "AEIOU", "rhythm", "Programming is fun", ""]:
      want = "Vowels: {}".format(sum(c in "aeiou" for c in s.lower()))
      check(last(s) == want, "For {!r} the program should print: {}\nIt printed: {}".format(s, want, last(s)))
  check("for" in source, "Use a for loop over the sentence.")
hints:
  - "Start a counter at 0 before the loop."
  - "Loop over sentence.lower(), so capitals count too."
  - "if ch in \"aeiou\": then add 1 to the counter."
```

````exercise
title: Password strength
prompt: |
  Ask for a password with `input("Password: ")`. Count its digits and its capital letters with a loop. Print the two counts, then `Strong` if the password is at least 10 characters long **and** has at least one digit **and** at least one capital letter. Otherwise print `Weak`. For `Sun2026garden`:

  ```text
  Password: Sun2026garden
  Digits: 4
  Capitals: 1
  Strong
  ```
stdin: ["Sun2026garden"]
starter: |
  password = input("Password: ")
  digits = 0
  capitals = 0
solution: |
  password = input("Password: ")
  digits = 0
  capitals = 0
  for ch in password:
      if ch.isdigit():
          digits += 1
      if ch.isupper():
          capitals += 1
  print(f"Digits: {digits}")
  print(f"Capitals: {capitals}")
  if len(password) >= 10 and digits >= 1 and capitals >= 1:
      print("Strong")
  else:
      print("Weak")
tests: |
  def res(p):
      return [l.strip() for l in run_again([p]).strip().splitlines()][1:]
  check(res("Sun2026garden") == ["Digits: 4", "Capitals: 1", "Strong"], "For Sun2026garden: Digits: 4 / Capitals: 1 / Strong")
  check(res("sunny2026garden") == ["Digits: 4", "Capitals: 0", "Weak"], "Without a capital letter the password is Weak.")
  check(res("SunnyGarden") == ["Digits: 0", "Capitals: 2", "Weak"], "Without a digit the password is Weak.")
  check(res("Sun26") == ["Digits: 2", "Capitals: 1", "Weak"], "A password shorter than 10 characters is Weak.")
  check(res("ABCDEFGHI9") == ["Digits: 1", "Capitals: 9", "Strong"], "ABCDEFGHI9 is 10 characters, with a digit and capitals: Strong.")
hints:
  - "Loop over the password: for ch in password:"
  - "Two separate ifs: ch.isdigit() adds to digits, ch.isupper() adds to capitals."
  - "After the loop: if len(password) >= 10 and digits >= 1 and capitals >= 1:"
````

````exercise
title: Words and lengths
prompt: |
  Ask for a sentence with `input("Sentence: ")`. Use `.split()` and a loop to print each word with its length in brackets, one per line, then the number of words. For `the cat sat`:

  ```text
  Sentence: the cat sat
  the (3)
  cat (3)
  sat (3)
  Words: 3
  ```
stdin: ["the cat sat"]
starter: |
  sentence = input("Sentence: ")
solution: |
  sentence = input("Sentence: ")
  count = 0
  for word in sentence.split():
      print(f"{word} ({len(word)})")
      count += 1
  print(f"Words: {count}")
tests: |
  def res(s):
      return [l.strip() for l in run_again([s]).strip().splitlines()][1:]
  def want(s):
      ws = s.split()
      return ["{} ({})".format(w, len(w)) for w in ws] + ["Words: {}".format(len(ws))]
  for s in ["the cat sat", "Learning Python is fun", "  lots   of   spaces  ", "hello"]:
      check(res(s) == want(s), "For {!r} the program should print:\n{}\nIt printed:\n{}".format(s, "\n".join(want(s)), "\n".join(res(s))))
  check(".split()" in source, "Use .split() to get the words.")
hints:
  - "Loop over the words: for word in sentence.split():"
  - "Inside: print the word and len(word), and add 1 to a counter."
  - "Print the number of words after the loop."
````

```exercise
title: Secret code
prompt: |
  A secret code moves every vowel to the next vowel: `a→e`, `e→i`, `i→o`, `o→u`, `u→a`. Every other character stays as it is.

  Ask for a lowercase message with `input("Message: ")`, build the coded version with a loop, and print it. `hello world` becomes `hillu wurld`.
stdin: ["hello world"]
starter: |
  message = input("Message: ")
  coded = ""
solution: |
  message = input("Message: ")
  coded = ""
  for ch in message:
      if ch == "a":
          coded += "e"
      elif ch == "e":
          coded += "i"
      elif ch == "i":
          coded += "o"
      elif ch == "o":
          coded += "u"
      elif ch == "u":
          coded += "a"
      else:
          coded += ch
  print(coded)
tests: |
  def code(m):
      return run_again([m]).strip().splitlines()[-1]
  check(code("hello world") == "hillu wurld", "hello world should become hillu wurld.")
  check(code("aeiou") == "eioua", "aeiou should become eioua.")
  check(code("python is fun!") == "pythun os fan!", "python is fun! should become pythun os fan!")
hints:
  - "Loop over the message, and for each character add the right replacement to coded."
  - "Use if, elif and else: one branch for each vowel, and else for every other character."
  - "Do not use replace() five times in a row: after a→e, the next step would turn the new e into i."
```

```quiz
- q: "How many rounds does `for ch in \"Hi there\":` do?"
  options:
    - "2"
    - "7"
    - "8"
  answer: 2
  explain: "The string has 8 characters, including the space, and the loop does one round per character."
- q: "What does this print? `count = 0`, then `for word in \"the cat sat on the mat\".split():` with `if word == \"the\": count += 1`, then `print(count)`"
  options:
    - "`1`"
    - "`2`"
    - "`3`"
    - "`6`"
  answer: 1
  explain: "split() gives the six words, and \"the\" appears twice."
- q: "Which line builds the word backwards?"
  options:
    - "`result += ch`"
    - "`result = ch + result`"
    - "`result = result - ch`"
  answer: 1
  explain: "Putting each new character in front of the others reverses the order."
- q: "What is `\"7\".isdigit()` and `\"7\".isalpha()`?"
  options:
    - "`True` and `True`"
    - "`True` and `False`"
    - "`False` and `True`"
  answer: 1
  explain: "7 is a digit, not a letter."
- q: "Why must `count = 0` come before the loop, not inside it?"
  options:
    - "Python requires all variables at the top"
    - "Inside the loop it would go back to 0 in every round"
    - "It does not matter"
  answer: 1
  explain: "Anything inside the block runs every round, so the counter would be reset each time."
```

## Key ideas

- `for ch in text:` goes through the characters of a string, one per round, from left to right.
- To **count**: a counter starts at 0 before the loop, and an `if` inside adds 1.
- `.isdigit()`, `.isalpha()`, `.isupper()`, `.islower()` and `.isspace()` test what kind of character you have.
- To **build** a string: start with `""` and add to it. `result += ch` adds at the end; `result = ch + result` adds at the front.
- `.split()` cuts a sentence into words, and a `for` loop can go through them.

## New words

- **Character**: one letter, digit, space or symbol in a string.
- **Counter**: a variable that starts at 0 and goes up by 1 each time something happens.
- **`not in`**: the opposite of `in`; `True` when something is not inside a string.
- **Palindrome**: a word or number that is the same forwards and backwards, like "level" or 121.
- **`.split()`**: a string method that cuts a sentence into a list of words at the spaces.
