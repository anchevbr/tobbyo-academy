---
title: Indexing and slicing
status: published
description: Pick out single characters from a string by their position, count from the end with negative positions, and cut out pieces of a string with slices.
objectives:
  - "Know that every character in a string has a position, and that positions start at 0"
  - "Get one character with an index, including negative indexes from the end"
  - "Cut out part of a string with a slice like text[2:5]"
  - "Understand why a slice stops just before the end position"
  - "Avoid and fix IndexError"
---
A string is not just a lump of text. It is a row of characters, one after another, like the carriages of a train or the seats in a row at the cinema. And just like seats, every character has a **number** that tells you where it is. In this lesson you will use those numbers to pick out single characters and whole pieces of a string.

## Positions start at 0

Look at the word `PYTHON`. It has six characters. You might number them 1 to 6, but Python numbers them **from 0**:

```text
 P   Y   T   H   O   N
 0   1   2   3   4   5
```

The first character is at position 0, the second at position 1, and the last one, the sixth, is at position 5.

Why start at 0? Think of the position as **how many steps from the start**. The first character is right at the start: 0 steps. The second character is 1 step along. Many lifts work the same way: in many countries, the floor you enter on is floor 0, the "ground floor", and floor 1 is one floor up. A tape measure starts at 0 too.

The position of a character is called its **index** (the plural is **indexes**, or **indices**).

## Getting one character: indexing

To get the character at a position, write the string (or a variable that holds it), then the index in **square brackets** `[ ]`:

```python run
word = "PYTHON"
print(word[0])    # the first character: P
print(word[1])    # the second: Y
print(word[5])    # the sixth and last: N
```

This is called **indexing**. Square brackets are different from round brackets: round brackets `( )` call a function, like `print(...)` or `len(...)`, while square brackets `[ ]` pick out a part of something.

Spaces and punctuation are characters too, so they have positions:

```python run
greeting = "Hi, Sam!"
print(greeting[2])    # the comma
print(greeting[3])    # a space (you cannot see it, but it is there)
print(greeting[4])    # S
```

```text
 H   i   ,       S   a   m   !
 0   1   2   3   4   5   6   7
```

## The last index is length minus 1

A string of 6 characters has the indexes 0, 1, 2, 3, 4 and 5. There is no index 6. Because we start counting at 0, **the last index is always the length minus 1**:

```python run
word = "PYTHON"
print(len(word))              # 6
print(word[len(word) - 1])    # the last character: N
```

If you ask for an index that does not exist, Python stops with an **IndexError**:

```python run error
word = "PYTHON"
print(word[6])
```

The message says `string index out of range`: "you asked for a position that is outside this string". It is like asking for seat number 7 in a row of 6 seats.

## Counting from the end: negative indexes

Often you want characters near the end: the last letter, the last two digits. You could work out `len(word) - 1`, but Python has a simpler way: **negative indexes** count from the end. `-1` is the last character, `-2` the one before it, and so on:

```text
 P   Y   T   H   O   N
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

```python run
word = "PYTHON"
print(word[-1])    # the last character: N
print(word[-2])    # the second-to-last: O
print(word[-6])    # the first character again: P
```

There is no `-0`, because `-0` is the same as `0`, the first character. That is why the negative positions start at `-1`.

## Cutting out a piece: slicing

Now you can take more than one character at a time. A **slice** cuts out a piece of a string, like cutting a slice from a loaf of bread. You write two positions inside the square brackets, separated by a colon `:`:

```python run
word = "PYTHON"
print(word[0:2])    # PY
print(word[2:5])    # THO
```

`word[2:5]` means: **start at index 2, and stop just before index 5.** So it takes the characters at 2, 3 and 4: `T`, `H`, `O`. The character at index 5 is **not** included.

This "stop just before" rule surprises everyone at first. Here is a way to picture it. Imagine the indexes are not on the letters, but on the **gaps between them**, like the marks on a ruler:

```text
  | P | Y | T | H | O | N |
  0   1   2   3   4   5   6
```

A slice `[2:5]` cuts the string at mark 2 and at mark 5, and gives you everything in between: `THO`. The marks go from 0 to 6, one more than the last letter's index.

This rule has two nice results:

- **The length of the slice is stop minus start.** `word[2:5]` has 5 − 2 = 3 characters.
- **Two slices that share a position fit together perfectly.** `word[0:3]` is `PYT` and `word[3:6]` is `HON`. Put them together and you get the whole word, with nothing missing and nothing repeated.

## Leaving out the start or the end

If you leave out the start, the slice begins at the very beginning. If you leave out the end, it goes to the very end:

```python run
word = "PYTHON"
print(word[:3])     # from the start, stop before 3: PYT
print(word[3:])     # from 3 to the end: HON
print(word[:])      # the whole string: PYTHON
```

Combined with negative indexes, this makes it easy to get the end of a string, however long it is:

```python run
phone = "0791234567"
print(phone[-4:])   # the last four digits: 4567
```

Banks and shops often show only the last four digits of a card or phone number, like `•••• 4567`. Now you know how they do it.

## Slicing real codes

Many everyday codes are made of parts: a ticket code, a flight number, a product number. Slicing lets you pull the parts apart. Here is a train ticket code: the station, the year and a number, separated by dashes:

```python run
code = "LON-2026-0457"
station = code[0:3]
year = code[4:8]
number = code[-4:]
print("Station:", station)
print("Year:", year)
print("Number:", number)
```

To find the right positions, write the code out with its indexes:

```text
 L  O  N  -  2  0  2  6  -  0  4  5  7
 0  1  2  3  4  5  6  7  8  9 10 11 12
```

The station is at 0, 1, 2, so the slice is `[0:3]`. The year is at 4, 5, 6, 7, so the slice is `[4:8]`.

## A slice never gives an error

Unlike a single index, a slice that goes too far does not cause an error. It simply stops at the end of the string:

```python run
word = "PYTHON"
print(word[4:100])   # ON: there is nothing after N, so it stops
print(word[10:20])   # an empty string: there is nothing there
```

## A step: every second character, or backwards

A slice can have a third number, the **step**: how many places to move each time. A step of 2 takes every second character. A step of -1 walks **backwards**, which reverses the string:

```python run
word = "PYTHON"
print(word[::2])     # every second character: PTO
print(word[::-1])    # backwards: NOHTYP
```

Reversing a string with `[::-1]` is a well-known Python trick. You can use it, for example, to check if a word is a **palindrome**, a word that reads the same backwards, like "level" or "racecar".

## Strings cannot be changed in place

You can **read** a character with `word[0]`, but you cannot **replace** it:

```python run error
word = "cat"
word[0] = "b"
```

The error says `'str' object does not support item assignment`. Strings in Python never change once they are made. We say strings are **immutable**. To get "bat", you build a new string from pieces and put it in the variable:

```python run
word = "cat"
word = "b" + word[1:]
print(word)
```

`word[1:]` is `"at"`, and `"b" + "at"` is the new string `"bat"`.

## Common mistakes

**Counting from 1.** The first character is `word[0]`, not `word[1]`. If your answer is "one letter off", check this first.

**Using the length as an index.** `word[len(word)]` is always an `IndexError`. The last index is `len(word) - 1`, or simply `-1`.

**Expecting the slice to include the end.** `word[0:3]` has 3 characters: indexes 0, 1 and 2. To include index 3, the slice must be `word[0:4]`.

**Round brackets instead of square ones.** `word(0)` tries to call the string like a function, which gives a `TypeError`. Use `word[0]`.

## Your turn

```exercise
title: Initials
prompt: |
  Create `first = "Ada"` and `last = "Lovelace"`. Using **indexing**, build a variable `initials` that holds `"A.L."` (each first letter followed by a full stop), and print it.
starter: |
  first = "Ada"
  last = "Lovelace"
solution: |
  first = "Ada"
  last = "Lovelace"
  initials = first[0] + "." + last[0] + "."
  print(initials)
tests: |
  check(defined("initials"), "Create a variable called initials.")
  check(initials == "A.L.", "initials should be \"A.L.\". It is {!r}.".format(initials))
  check(output.strip() == "A.L.", "Print the initials.")
  check("[0]" in source, "Use indexing, such as first[0], to get the first letter.")
hints:
  - "The first letter of a string is at index 0: first[0]"
  - "Join the pieces with +: a letter, a full stop, a letter, a full stop."
  - "initials = first[0] + \".\" + last[0] + \".\""
```

````exercise
title: Split the ticket code
prompt: |
  A flight ticket code is `"MAD-2026-1188"`: the airport (Madrid), the year and a ticket number.

  Use slices to print the three parts on three lines:

  ```text
  MAD
  2026
  1188
  ```

  Use a negative slice for the last part, so it works for codes of any length.
starter: |
  code = "MAD-2026-1188"
  print(code[0:3])
solution: |
  code = "MAD-2026-1188"
  print(code[0:3])
  print(code[4:8])
  print(code[-4:])
tests: |
  check(output_lines == ["MAD", "2026", "1188"], "Print the three parts on three lines.")
  check("[-4:]" in source, "Get the last four characters with code[-4:].")
  check("1188" not in source.split("\n", 1)[1] and "2026" not in source.split("\n", 1)[1], "Use slices instead of typing the parts.")
hints:
  - "Write out the indexes: M is 0, the first dash is 3, the year starts at 4."
  - "The year is at indexes 4, 5, 6 and 7, so the slice is code[4:8]."
  - "The last four characters: code[-4:]"
````

````exercise
title: First and last letters
prompt: |
  For the word stored in `animal`, print its first letter, its last letter, and its first three letters:

  ```text
  e
  t
  ele
  ```

  (That is for `animal = "elephant"`.) Use `[0]`, `[-1]` and a slice, so that it works for any word.
starter: |
  animal = "elephant"
solution: |
  animal = "elephant"
  print(animal[0])
  print(animal[-1])
  print(animal[:3])
tests: |
  check(output_lines == [animal[0], animal[-1], animal[:3]], "Print the first letter, the last letter, and the first three letters.")
  check("[-1]" in source, "Use animal[-1] for the last letter.")
hints:
  - "The first letter is animal[0]."
  - "The last letter is animal[-1], whatever the length of the word."
  - "The first three letters: animal[:3]"
````

```exercise
title: Fix the typo
prompt: |
  The variable `word` holds `"dag"`, but it should be `"dog"`. Strings cannot be changed in place, so build a **new** string from pieces of the old one (keep the `d` and the `g`, and put an `o` between them), store it back in `word`, and print it.
starter: |
  word = "dag"
  word[1] = "o"
  print(word)
solution: |
  word = "dag"
  word = word[0] + "o" + word[2]
  print(word)
tests: |
  check(word == "dog", "word should become \"dog\". It is {!r}.".format(word))
  check(output.strip() == "dog", "Print the corrected word.")
  check("[0]" in source or "[:1]" in source, "Reuse the first letter with word[0].")
hints:
  - "Run the starter: the TypeError says that a string cannot be changed in place."
  - "Make a new string: the first letter, then \"o\", then the last letter."
  - "word = word[0] + \"o\" + word[2]"
```

```quiz
- q: "If `s = \"rocket\"`, what is `s[1]`?"
  options:
    - "`r`"
    - "`o`"
    - "`c`"
  answer: 1
  explain: "Positions start at 0, so s[0] is r and s[1] is o."
- q: "If `name = \"Python\"`, what does `print(name[1:4])` show?"
  options:
    - "`Pyt`"
    - "`yth`"
    - "`ytho`"
  answer: 1
  explain: "The slice starts at index 1 (y) and stops just before index 4, so it takes indexes 1, 2 and 3: y, t, h."
- q: "What is `\"hello\"[-1]`?"
  options:
    - "`h`"
    - "`o`"
    - "An error"
  answer: 1
  explain: "Negative indexes count from the end: -1 is the last character."
- q: "A string has 8 characters. What is the index of its last character?"
  options:
    - "`8`"
    - "`7`"
    - "`9`"
  answer: 1
  explain: "Indexes start at 0, so 8 characters have the indexes 0 to 7. The last index is the length minus 1."
- q: "What does `\"PYTHON\"[3:]` give?"
  options:
    - "`PYT`"
    - "`HON`"
    - "`THON`"
  answer: 1
  explain: "Leaving out the end takes everything from index 3 to the end: H, O, N."
- q: "What does `\"stressed\"[::-1]` give?"
  options:
    - "`stressed`"
    - "`desserts`"
    - "An error"
  answer: 1
  explain: "A step of -1 walks backwards through the string, which reverses it."
```

## Key ideas

- Every character in a string has an **index**, its position. Indexes start at **0**.
- `text[0]` is the first character; `text[-1]` is the last. The last positive index is `len(text) - 1`.
- An index that is too big gives an **IndexError**.
- A **slice** `text[start:stop]` takes the characters from `start` up to, **but not including**, `stop`. Its length is `stop - start`.
- Leave out `start` to begin at the start, or `stop` to go to the end. `text[-4:]` is the last four characters.
- A third number is the **step**: `text[::-1]` reverses a string.
- Strings are **immutable**: build a new string instead of changing a character.

## New words

- **Index**: the position of a character in a string, counted from 0.
- **Indexing**: getting one character with square brackets, like `word[0]`.
- **Slice**: a piece cut out of a string with `[start:stop]`.
- **Step**: the third number in a slice; how many positions to move each time.
- **IndexError**: Python's error when you ask for a position that does not exist.
- **Immutable**: cannot be changed after it is made. Strings are immutable.
- **Palindrome**: a word that reads the same forwards and backwards, like "level".
