---
title: Reading and writing text files
status: published
description: Make programs remember by writing text to files, adding to them, and reading them back, whole or line by line, with the right encoding and a plan for missing files.
objectives:
  - "Explain why programs need files to remember things"
  - "Write, append to and read text files with open()"
  - "Read a file line by line, and remove the newline at the end of each line"
  - "Choose the right mode, and know that w empties a file"
  - "Handle a missing file with FileNotFoundError"
---
Imagine a game that forgets your high score every time you close it. Or a notes app that loses everything when your phone restarts. Not very useful!

Everything your programs have done so far has been forgotten the moment they finished. All the variables, lists and dictionaries live in the computer's **memory**, which is wiped when the program stops. To remember things for later, a program must store them somewhere that lasts: in a **file**.

A file is like a notebook. A program can write in it, close it, and later (tomorrow, next year, or in a different program) open it and read what was written. Files hold settings, saved games, logs of what happened, reports, and data to share with other programs. In this module, you will learn to work with files, and with the formats that most real data comes in.

## Files on this page

On your own computer, files are kept in folders on the disk. On this page, every time you run a program, it gets its own **empty folder** to work in. Your program can create, read and change files there. When the run ends, the folder is cleared. And when an exercise needs a file to start with, it provides one, and you can open it below the exercise to see what is inside.

## Writing a file

To work with a file, you **open** it with the function `open()`, which gives you a **file object**. Then you write to it, and finally **close** it:

```python run
f = open("notes.txt", "w", encoding="utf-8")
f.write("Buy milk\n")
f.write("Call Grandma\n")
f.close()

f = open("notes.txt", encoding="utf-8")
print(f.read())
f.close()
```

Let us look at each part of `open("notes.txt", "w", encoding="utf-8")`:

- `"notes.txt"` is the **file name**. The part after the dot, `.txt`, is the **extension**: it hints at what kind of file it is (`.txt` means plain text).
- `"w"` is the **mode**: what you want to do with the file. `"w"` means **write**.
- `encoding="utf-8"` says how the characters are stored. More about that below.

Then `f.write(...)` writes a string into the file. Notice the `"\n"` at the end of each line. `print` adds a new line for you, but `write` does **not**: it writes exactly the characters you give it. Without the `"\n"`, everything would end up on one long line.

Finally, `f.close()` closes the file. Closing tells the computer "I am finished": it makes sure everything is really saved, and lets other programs use the file. In the next lesson, you will learn a way to close files automatically.

The second part opens the same file again, this time without a mode (which means **read**), and `f.read()` gives the whole file as one string.

## The three modes

| Mode | Meaning | If the file exists | If it does not exist |
|---|---|---|---|
| `"r"` | **read** (the default) | read it | `FileNotFoundError` |
| `"w"` | **write** | **empties it first!** | creates it |
| `"a"` | **append**: write at the end | keeps it, adds at the end | creates it |

Be very careful with `"w"`. Opening an existing file with `"w"` **wipes everything in it** straight away, before you even write a single character. It is the most common way to lose data by accident. When you want to add to a file, use `"a"`.

## Appending

**Append** means "add at the end". A diary, a log of temperatures or a list of high scores grows like this, one line at a time:

```python run
f = open("temps.log", "a", encoding="utf-8")
f.write("Mon 18\n")
f.close()

f = open("temps.log", "a", encoding="utf-8")
f.write("Tue 21\n")
f.close()

f = open("temps.log", encoding="utf-8")
print(f.read())
f.close()
```

Each time the file is opened with `"a"`, the new text goes after what was already there. Try changing the second `"a"` to `"w"` and run it again: now only Tuesday is left.

## Reading line by line

Most text files are made of lines, and you usually want to work on them one line at a time. A file object can be looped over with `for`, exactly like a list, and each round gives you the next line:

```python run
f = open("menu.txt", "w", encoding="utf-8")
f.write("espresso 2.20\ntea 1.80\njuice 3.50\n")
f.close()

f = open("menu.txt", encoding="utf-8")
for line in f:
    print(repr(line))
f.close()
```

`repr` shows each line the way you would type it in code, and it reveals something important: **every line still ends with `"\n"`**, the newline character. If you printed the lines normally, you would see an empty line between each one: one newline from the file, and another one added by `print`.

So almost always, the first thing you do with a line is remove the newline. `.strip()`, from Module 2, removes it, along with any spaces at the start and the end:

```python run
f = open("menu.txt", "w", encoding="utf-8")
f.write("espresso 2.20\ntea 1.80\njuice 3.50\n")
f.close()

f = open("menu.txt", encoding="utf-8")
for line in f:
    line = line.strip()
    print(f"[{line}]")
f.close()
```

Reading line by line has one more big advantage: Python only keeps **one line** in memory at a time. A log file with ten million lines can be processed this way without any problem.

### Other ways to read

| Method | Gives you | Good for |
|---|---|---|
| `for line in f:` | one line per round | most files, especially big ones |
| `f.read()` | the whole file as one string | small files you want in one piece |
| `f.readlines()` | a list of all the lines (with `"\n"`) | small files, when you need the lines in a list |

## Encodings: how letters become bytes

Inside a computer, a file is just a long row of numbers called **bytes**. An **encoding** is the rule that says which numbers stand for which characters. **UTF-8** is the encoding used almost everywhere today. It can store the letters of every language in the world, and emoji too: Español, 日本語, العربية, 😀.

If you leave out `encoding="utf-8"`, Python uses whatever the computer's default is, and on some computers that is an older encoding. Then accented letters like é or ñ can come out as nonsense like `Ã©`. Always writing `encoding="utf-8"` avoids this problem everywhere.

```python run
f = open("cafes.txt", "w", encoding="utf-8")
f.write("Café Olé, São Paulo ☕\n")
f.close()

f = open("cafes.txt", encoding="utf-8")
print(f.read())
f.close()
```

## When the file is not there

What happens if a program tries to read a file that does not exist?

```python run error
f = open("settings.txt", encoding="utf-8")
```

`FileNotFoundError: [Errno 2] No such file or directory: 'settings.txt'`. This is a perfectly normal situation: maybe the program is running for the first time, and nothing has been saved yet. Handle it with `try` and `except`, as you learned in Module 7, and use sensible defaults:

```python run
try:
    f = open("settings.txt", encoding="utf-8")
    theme = f.read().strip()
    f.close()
except FileNotFoundError:
    theme = "light"
    print("No settings saved yet: using the defaults.")

print(f"Theme: {theme}")
```

## Common mistakes

**Opening with `"w"` when you meant `"a"`.** `"w"` wipes the file. Use `"a"` to add to it.

**Forgetting the `"\n"` when writing.** `write` does not add a new line. Without `"\n"`, all your lines are glued together.

**Forgetting to remove the `"\n"` when reading.** Each line ends with a newline. Use `.strip()`.

**Forgetting to close the file.** What you wrote may not be saved yet. Close it, or use the `with` block from the next lesson.

**Leaving out `encoding="utf-8"`.** Accented letters and other scripts can come out garbled on some computers.

**Writing a number.** `f.write(42)` gives a `TypeError`: `write` only accepts strings. Use `f.write(str(42))` or an f-string.

## Your turn

```exercise
title: A shopping list file
prompt: |
  Write the three items of `items` into a file called `shopping.txt`, **one per line**. Then open the file again, read it back, and print it, so that the output is:

  `milk`, `bread`, `eggs` (on three lines).
starter: |
  items = ["milk", "bread", "eggs"]
solution: |
  items = ["milk", "bread", "eggs"]
  f = open("shopping.txt", "w", encoding="utf-8")
  for item in items:
      f.write(item + "\n")
  f.close()

  f = open("shopping.txt", encoding="utf-8")
  print(f.read().strip())
  f.close()
tests: |
  import os
  check(os.path.exists("shopping.txt"), "Create a file called shopping.txt.")
  with open("shopping.txt", encoding="utf-8") as fh:
      content = fh.read()
  check(content.splitlines() == ["milk", "bread", "eggs"], "shopping.txt should contain milk, bread and eggs, one per line.")
  check(output_lines == ["milk", "bread", "eggs"], "Read the file back and print it: milk / bread / eggs")
hints:
  - "Open the file with \"w\", and write each item followed by \"\\n\"."
  - "Close it, open it again for reading, and print f.read(). .strip() removes the last newline."
```

````exercise
title: Count the lines and words
prompt: |
  The file `poem.txt` is provided (open it below the exercise to see what is inside). Read it line by line and print:

  ```text
  Lines: 4
  Words: 28
  ```

  Count only the lines that are **not blank**, and count the words with `.split()`.
files:
  poem.txt: |
    The rain came down on the station roof,
    and the trains ran slowly home.

    One light stayed on in the waiting room,
    for the last who travel alone.
starter: |
  f = open("poem.txt", encoding="utf-8")
  f.close()
solution: |
  f = open("poem.txt", encoding="utf-8")
  lines = 0
  words = 0
  for line in f:
      line = line.strip()
      if line:
          lines += 1
          words += len(line.split())
  f.close()
  print(f"Lines: {lines}")
  print(f"Words: {words}")
tests: |
  check(output_lines == ["Lines: 4", "Words: 28"], "The output should be: Lines: 4 / Words: 28")
hints:
  - "Loop over the file, and strip each line first."
  - "Skip blank lines with if line: (an empty string is falsy)."
  - "len(line.split()) is the number of words in a line."
````

```exercise
title: A visitor book
prompt: |
  Write two functions:

  - `sign(name, message)` **appends** one line to `visitors.txt`, in the form `name: message`;
  - `read_book()` returns the list of lines in the file, without their newlines, or an **empty list** if the file does not exist yet.

  Then sign the book twice and print the result of `read_book()`:

  `['Mia: Lovely café!', 'Leo: Great cake.']`
starter: |
  def sign(name, message):
      pass

  def read_book():
      pass
solution: |
  def sign(name, message):
      """Add one line to the visitor book."""
      f = open("visitors.txt", "a", encoding="utf-8")
      f.write(f"{name}: {message}\n")
      f.close()

  def read_book():
      """Return the lines of the visitor book, or [] if there is none yet."""
      try:
          f = open("visitors.txt", encoding="utf-8")
      except FileNotFoundError:
          return []
      lines = [line.strip() for line in f]
      f.close()
      return lines

  sign("Mia", "Lovely café!")
  sign("Leo", "Great cake.")
  print(read_book())
tests: |
  import os
  check(output.strip() == "['Mia: Lovely café!', 'Leo: Great cake.']", "The program should print ['Mia: Lovely café!', 'Leo: Great cake.']")
  os.remove("visitors.txt")
  check(read_book() == [], "read_book() should return [] when visitors.txt does not exist.")
  sign("Omar", "Back again")
  sign("Ana", "Hello")
  check(read_book() == ["Omar: Back again", "Ana: Hello"], "sign should append, so earlier lines stay in the book.")
hints:
  - "sign: open the file with \"a\", write the line with \"\\n\" at the end, and close it."
  - "read_book: put the open in a try block, and return [] in except FileNotFoundError:."
  - "Then build the list with the lines stripped: [line.strip() for line in f]."
```

```quiz
- q: "What happens when you open an existing file with mode `\"w\"`?"
  options:
    - "New text is added at the end"
    - "Its contents are erased first"
    - "Python raises an error because the file exists"
    - "The file is opened read-only"
  answer: 1
  explain: "\"w\" empties the file straight away. Use \"a\" to add at the end."
- q: "A file is written with `\"w\"` (two lines), then opened with `\"a\"` and one more line is written. How many lines does it have?"
  options:
    - "1"
    - "2"
    - "3"
  answer: 2
  explain: "Append keeps the two lines and adds the third at the end."
- q: "Why does each line read from a file usually need `.strip()`?"
  options:
    - "To make it lowercase"
    - "Because each line still ends with the newline character \\n"
    - "Because Python adds spaces"
  answer: 1
  explain: "The newline is part of the line. strip() removes it, along with spaces at both ends."
- q: "Which error do you get when you open a file for reading that does not exist?"
  options:
    - "KeyError"
    - "FileNotFoundError"
    - "ValueError"
  answer: 1
  explain: "Handle it with try/except FileNotFoundError, for example by using defaults."
- q: "Why write `encoding=\"utf-8\"`?"
  options:
    - "It makes files smaller"
    - "So that every language's letters are stored and read correctly on every computer"
    - "It is needed only for numbers"
  answer: 1
  explain: "Without it, some computers use an older encoding, and accented letters can come out garbled."
```

## Key ideas

- Variables are forgotten when a program ends. **Files** let programs remember.
- `open(name, mode, encoding="utf-8")` gives a file object. Close it with `.close()` when you are done.
- Modes: `"r"` reads (the default), `"w"` **empties** and writes, `"a"` adds at the end.
- `write` does not add newlines: add `"\n"` yourself. Each line you read ends with `"\n"`: remove it with `.strip()`.
- `for line in f:` reads one line at a time, even for huge files.
- Always use `encoding="utf-8"`, and handle `FileNotFoundError` when a file may not exist yet.

## New words

- **File**: data stored on a disk, with a name, that lasts after the program ends.
- **File object**: what `open()` gives you; you read from it and write to it.
- **Mode**: what you want to do with a file: read (`"r"`), write (`"w"`) or append (`"a"`).
- **Append**: to add at the end, keeping what was already there.
- **Newline**: the character `"\n"` that ends a line of text.
- **Encoding**: the rule for turning characters into bytes; UTF-8 is the usual one.
- **FileNotFoundError**: the error when a file to be read does not exist.
