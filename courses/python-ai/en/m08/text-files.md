---
title: Reading and writing text files
status: published
description: Write text to files, append to them, read them back whole or line by line, and handle encodings and missing files.
objectives:
  - "Write, append to and read text files with open()"
  - "Process a file line by line, removing the newline characters"
  - "Handle a missing file and choose the right encoding"
---
Everything your programs have done so far disappeared when they finished. Files let programs remember: settings, logs, reports, data to share with other programs. Text files are the simplest kind, and the most common.

In this course every run starts in its own empty folder. Programs can create, read and delete files there freely; when the run ends, the folder is cleared. Exercises that need input files provide them, and you can open each one to see what is inside.

## Writing a file

```python run
f = open("notes.txt", "w", encoding="utf-8")
f.write("First line\n")
f.write("Second line\n")
f.close()

f = open("notes.txt", encoding="utf-8")
print(f.read())
f.close()
```

`open(name, mode)` returns a **file object**. The mode says what you want to do:

| Mode | Meaning |
|---|---|
| `"r"` | read (the default); the file must exist |
| `"w"` | write; **creates** the file, or **empties** it if it exists |
| `"a"` | append: write at the end, keeping what is there |

Unlike `print`, `write` does not add a new line for you: you add `"\n"` yourself. And `"w"` really does wipe the file first. It is the most common way to lose data by accident.

Always say `encoding="utf-8"`. Text is stored as bytes, and the encoding is the rule for turning characters into bytes. UTF-8 handles every language (Ελληνικά, 日本語, emoji); without it, some systems pick an older encoding and accented letters come out garbled.

## Appending

```python run
for day, temp in [("Mon", 18), ("Tue", 21), ("Wed", 19)]:
    f = open("temps.log", "a", encoding="utf-8")
    f.write(f"{day} {temp}\n")
    f.close()

f = open("temps.log", encoding="utf-8")
print(f.read())
f.close()
```

## Reading line by line

A file object can be looped over, one line at a time. This works even for files far larger than memory, because only one line is held at once:

```python run
f = open("menu.txt", "w", encoding="utf-8")
f.write("espresso 2.20\ncroissant 1.80\njuice 3.50\n")
f.close()

f = open("menu.txt", encoding="utf-8")
for line in f:
    print(repr(line))
f.close()
```

`repr` reveals that every line still ends with `"\n"`. Remove it with `.rstrip("\n")`, or `.strip()` to remove all surrounding whitespace:

```python run
f = open("menu.txt", "w", encoding="utf-8")
f.write("espresso 2.20\ncroissant 1.80\n\njuice 3.50\n")
f.close()

prices = {}
f = open("menu.txt", encoding="utf-8")
for line in f:
    line = line.strip()
    if not line:            # skip blank lines
        continue
    item, price = line.split()
    prices[item] = float(price)
f.close()
print(prices)
```

Other ways to read: `f.read()` gives the whole file as one string, and `f.readlines()` gives a list of lines.

## When the file is not there

Opening a missing file for reading raises `FileNotFoundError`, which you can handle like any other exception:

```python run
try:
    f = open("settings.txt", encoding="utf-8")
    settings = f.read()
    f.close()
except FileNotFoundError:
    settings = "theme=light"
    print("No settings file yet: using the defaults.")
print(settings)
```

````exercise
title: Count the words
prompt: |
  The file `poem.txt` is provided (open it below to see its contents). Read it and print three lines:

  ```text
  Lines: 4
  Words: 30
  Longest line: 1
  ```

  Count only non-blank lines. The longest line is the number of the line with the most characters, counting from 1 (among all lines, after stripping).
files:
  poem.txt: |
    Built to be built on, the rails ran east,
    past the kiln where the bread is baked,

    and every station kept a light on
    for the last train, however late.
starter: |
  f = open("poem.txt", encoding="utf-8")
  f.close()
solution: |
  f = open("poem.txt", encoding="utf-8")
  lines = [line.strip() for line in f]
  f.close()
  text_lines = [line for line in lines if line]
  words = sum(len(line.split()) for line in text_lines)
  longest = max(range(len(lines)), key=lambda i: len(lines[i])) + 1
  print(f"Lines: {len(text_lines)}")
  print(f"Words: {words}")
  print(f"Longest line: {longest}")
tests: |
  check(len(output_lines) == 3, "Print exactly three lines: Lines, Words and Longest line.")
  check(output_lines[0] == "Lines: 4", "There are 4 non-blank lines.")
  check(output_lines[1] == "Words: 30", "There are 30 words (split each line on whitespace).")
  check(output_lines[2] == "Longest line: 1", "Line 1 is the longest (41 characters).")
hints:
  - "Read all the lines into a list first, stripping each one."
  - "Count words with `len(line.split())`."
  - "For the longest line, find the position with the largest `len(...)`, then add 1."
````

```exercise
title: A visitor book
prompt: |
  Write `sign(name, message)`, which **appends** one line to `visitors.txt` in the form `name: message`, and `read_book()`, which returns the list of lines in the file without their newlines, or an empty list if the file does not exist yet.

  Then sign the book twice and print the result of `read_book()`:

  `['Ada: Lovely café!', 'Alan: Great bread.']`
starter: |
  def sign(name, message):
      pass

  def read_book():
      pass
solution: |
  def sign(name, message):
      f = open("visitors.txt", "a", encoding="utf-8")
      f.write(f"{name}: {message}\n")
      f.close()

  def read_book():
      try:
          f = open("visitors.txt", encoding="utf-8")
      except FileNotFoundError:
          return []
      lines = [line.rstrip("\n") for line in f]
      f.close()
      return lines

  sign("Ada", "Lovely café!")
  sign("Alan", "Great bread.")
  print(read_book())
tests: |
  check(output.strip() == "['Ada: Lovely café!', 'Alan: Great bread.']", "The program should print ['Ada: Lovely café!', 'Alan: Great bread.']")
  import os
  os.remove("visitors.txt")
  check(read_book() == [], "read_book() should return [] when the file does not exist.")
  sign("Zoe", "Ελληνικά και emoji 😊")
  check(read_book() == ["Zoe: Ελληνικά και emoji 😊"], "sign should append one line, and read_book should return it without the newline (use utf-8).")
  sign("Sam", "Again")
  check(len(read_book()) == 2, "sign should append, not overwrite: use mode \"a\".")
hints:
  - "Append with `open(\"visitors.txt\", \"a\", encoding=\"utf-8\")` and write the line with \"\\n\" at the end."
  - "In read_book, catch FileNotFoundError and return []."
```

```quiz
- q: "What happens to an existing file when you open it with mode `\"w\"`?"
  options:
    - "New text is added at the end"
    - "It is emptied first"
    - "An error is raised"
  answer: 1
  explain: "\"w\" creates or truncates the file. Use \"a\" to add to the end."
- q: "Why do lines read from a file usually need `.strip()`?"
  options:
    - "Because they end with a newline character"
    - "Because files add spaces"
    - "They do not"
  answer: 0
  explain: "Every line except possibly the last ends with \\n."
- q: "Why specify `encoding=\"utf-8\"`?"
  options:
    - "It makes files smaller"
    - "So characters from any language are stored and read back correctly on every system"
    - "Python refuses to open files without it"
  answer: 1
  explain: "UTF-8 can represent every character; relying on a system default can garble non-English text."
```

## Key ideas

- `open(name, mode, encoding="utf-8")`: `"r"` read, `"w"` write (empties first), `"a"` append.
- `write` does not add newlines; lines you read keep theirs, so strip them.
- Loop over a file object to read it line by line.
- Handle `FileNotFoundError` when a file may not exist yet.
