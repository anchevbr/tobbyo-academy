---
title: Working with strings
status: published
description: Pick out characters and slices, use string methods such as upper, strip, replace and find, and test for text with in.
objectives:
  - "Read single characters and slices using positions"
  - "Clean and transform text with string methods"
  - "Check whether text contains, starts or ends with something"
---
A string is an ordered sequence of characters, and every character has a position, called its **index**. Python counts from 0.

## Indexing

```python run
word = "PYTHON"
print(word[0])    # the first character
print(word[3])
print(word[-1])   # negative indexes count from the end
print(word[-2])
```

```text
 P   Y   T   H   O   N
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

Asking for `word[6]` is an `IndexError`: the last index is always `len(word) - 1`.

## Slicing

A **slice** `text[start:stop]` takes the characters from `start` up to, **but not including**, `stop`. Leave out `start` to begin at the beginning, or `stop` to run to the end.

```python run
code = "ATH-2026-0457"
print(code[0:3])   # characters 0, 1, 2
print(code[4:8])
print(code[-4:])   # the last four
print(code[:3])
print(code[::-1])  # a third number is the step; -1 walks backwards
```

The "up to but not including" rule seems odd at first, but it means `text[:n]` and `text[n:]` split a string cleanly in two, and `stop - start` is the length of the slice.

## Methods

A **method** is a function that belongs to a value. You call it with a dot: `value.method()`. Strings have dozens; these are the ones you will use every day.

```python run
raw = "   ada LOVELACE  "
print("[" + raw.strip() + "]")     # remove spaces at both ends
print(raw.strip().title())         # Ada Lovelace
print(raw.upper(), raw.lower())
print("banana".replace("a", "o"))
print("banana".count("a"))
print("banana".find("n"))          # index of the first match, or -1
```

Methods can be chained, as in `raw.strip().title()`: each method returns a new string, and the next method works on that.

## Strings never change

Strings are **immutable**: no method changes the original string. They all return a new one. To keep the result, assign it:

```python run
name = "grace"
name.upper()          # creates "GRACE"... and throws it away
print(name)
name = name.upper()   # keep the new string
print(name)
```

## Searching with in

```python run
email = "website@tobbyo.com"
print("@" in email)
print(email.endswith(".com"))
print(email.startswith("www"))
print("Tobbyo" in email)   # case matters
```

```exercise
title: Initials
prompt: |
  Given `first = "ada"` and `last = "lovelace"`, build a string `initials` with the upper-case first letter of each name followed by a dot, like this:

  `A.L.`

  Print it.
starter: |
  first = "ada"
  last = "lovelace"
solution: |
  first = "ada"
  last = "lovelace"
  initials = first[0].upper() + "." + last[0].upper() + "."
  print(initials)
tests: |
  check(defined("initials"), "Create a variable called initials.")
  check(initials == "A.L.", "initials should be \"A.L.\". It is {!r}.".format(initials))
  check(output.strip() == "A.L.", "Print the initials.")
  check("[0]" in source, "Use indexing, such as first[0], to get the first letter.")
hints:
  - "`first[0]` is the first letter of `first`."
  - "`.upper()` turns a letter into a capital."
```

```exercise
title: Tidy a ticket code
prompt: |
  Ticket codes arrive messy: `raw = "  ath-2026-0457 "`. Make a variable `code` with the spaces removed and the letters in capitals, then print two lines: the city part (the first three characters) and the ticket number (the last four).

  The output should be:

  `ATH`
  `0457`
starter: |
  raw = "  ath-2026-0457 "
solution: |
  raw = "  ath-2026-0457 "
  code = raw.strip().upper()
  print(code[:3])
  print(code[-4:])
tests: |
  check(defined("code"), "Create a variable called code.")
  check(code == "ATH-2026-0457", "code should be \"ATH-2026-0457\": strip the spaces and use upper().")
  check(output_lines == ["ATH", "0457"], "Print the first three characters, then the last four.")
hints:
  - "Chain the methods: `raw.strip().upper()`."
  - "`code[:3]` is the start; `code[-4:]` is the end."
```

```quiz
- q: "If `s = \"rocket\"`, what is `s[1:4]`?"
  options:
    - "`\"roc\"`"
    - "`\"ock\"`"
    - "`\"ocke\"`"
  answer: 1
  explain: "Index 1 is o; the slice stops before index 4, so it takes o, c, k."
- q: "After `s = \"hi\"` and `s.upper()`, what is `s`?"
  options:
    - "`\"HI\"`"
    - "`\"hi\"`"
    - "An error"
  answer: 1
  explain: "Strings are immutable. upper() returns a new string, which was not saved."
- q: "What does `\"data\".find(\"z\")` return?"
  options:
    - "`-1`"
    - "`0`"
    - "An error"
  answer: 0
  explain: "find() returns -1 when the text is not found. (index() would raise an error instead.)"
```

## Key ideas

- Positions start at 0; negative positions count from the end.
- `s[start:stop]` slices up to but not including `stop`.
- Methods such as `strip`, `upper`, `lower`, `title`, `replace`, `find` and `count` return new strings; strings never change in place.
- `in`, `startswith` and `endswith` test for text.
