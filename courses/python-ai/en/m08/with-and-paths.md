---
title: with blocks and file paths
status: published
description: Let a with block close files for you, even when errors happen, and work with folders and file names using pathlib - joining paths, reading their parts, making folders and finding files.
objectives:
  - "Explain why files must be closed, and what can go wrong if they are not"
  - "Open files with with, so they are closed automatically"
  - "Explain what a path is, and build paths with pathlib.Path and /"
  - "Read the parts of a path: name, stem, suffix and parent"
  - "Create folders, check that files exist, and find files with glob"
---
Have you ever seen a door that closes by itself? You walk through, and behind you it swings shut, every single time. Nobody has to remember. Even if you are in a hurry, carrying a pile of boxes, or something unexpected happens, the door still closes.

In the last lesson, you had to remember to call `f.close()` after working with a file. Forgetting is easy, and sometimes an error happens **before** the `close()` line is reached. In this lesson, you will learn Python's self-closing door: the **`with`** block. You will also learn how programs find their way around folders, with **paths**.

## Why closing matters

When you write to a file, Python does not always put every character on the disk straight away. To be fast, it collects the text in memory first, and writes it in bigger pieces. Closing the file makes sure that everything really is saved. A file that is never closed may lose its last part, and on some computers other programs cannot use a file while it is still open.

Now look at this:

```python run error
f = open("report.txt", "w", encoding="utf-8")
f.write("Total: ")
f.write(100)
f.close()
```

`f.write(100)` raises a `TypeError` (write needs a string). The program stops at that line, so `f.close()` is **never reached**, and the file is left open. In a long-running program, files left open like this can pile up and cause trouble.

You could protect it with `try` and `finally` from Module 7, since `finally` always runs:

```python run
f = open("report.txt", "w", encoding="utf-8")
try:
    f.write("Total: 100\n")
finally:
    f.close()
print(f.closed)
```

It works, but it is long, and you have to remember it every time. Python has a better way.

## with: the self-closing file

```python run
with open("report.txt", "w", encoding="utf-8") as f:
    f.write("Total: 100\n")
    f.write("Items: 3\n")

print(f.closed)

with open("report.txt", encoding="utf-8") as f:
    print(f.read())
```

`with open(...) as f:` opens the file and calls it `f`, just like `f = open(...)`. The indented block is where you use the file. As soon as the block ends, Python **closes the file automatically**. `f.closed` is `True` afterwards.

And it still closes the file if an error happens inside the block: the door closes even if you trip on the way through. That is why `with` is the standard way to work with files in Python. From now on, every file in this course is opened with `with`.

Read the shape of it like a sentence: "**with** this file open, **as** `f`, do these things."

You can open two files in the same `with`, separated by a comma. Here a program reads one file and writes a capitalised copy to another:

```python run
with open("names.txt", "w", encoding="utf-8") as f:
    f.write("mia\nleo\npriya\n")

with open("names.txt", encoding="utf-8") as source, open("names_upper.txt", "w", encoding="utf-8") as target:
    for line in source:
        target.write(line.upper())

with open("names_upper.txt", encoding="utf-8") as f:
    print(f.read())
```

## Paths: addresses for files

Files on a computer are organised in **folders** (also called **directories**), and folders can contain other folders, like boxes inside boxes. To find a file, you need its **path**: the list of folders to go through, then the file name, like an address.

```text
school/
    maths/
        homework.txt
        test.txt
    art/
        drawing.png
```

The path of the homework is `school/maths/homework.txt`: "go into school, then into maths, and there is homework.txt". The folders and the file name are separated by slashes.

There is a small complication: Windows computers separate the parts with a backslash, `school\maths\homework.txt`, while Mac and Linux computers use a forward slash. Python's **pathlib** module takes care of this for you, so the same program works everywhere.

## pathlib.Path

`pathlib` contains a type called `Path`. You import it like this (you will learn all about `import` in the next module):

```python run
from pathlib import Path

homework = Path("school") / "maths" / "homework.txt"
print(homework)
print(homework.name)
print(homework.stem)
print(homework.suffix)
print(homework.parent)
```

The `/` operator **joins** parts of a path, just like the slashes in the address. (It is not division here: `Path` gives `/` a new job.) Then a path can tell you about its parts:

| Part | Meaning | Here |
|---|---|---|
| `.name` | the last part: the file name | `homework.txt` |
| `.stem` | the file name without the extension | `homework` |
| `.suffix` | the extension, with its dot | `.txt` |
| `.parent` | the folder that contains it | `school/maths` |

### Making folders and checking files

```python run
from pathlib import Path

folder = Path("reports") / "2026"
folder.mkdir(parents=True, exist_ok=True)

report = folder / "november.txt"
print(report.exists())
report.write_text("Sales: 1200\n", encoding="utf-8")
print(report.exists())
print(report.read_text(encoding="utf-8"))
```

- `.mkdir()` makes a folder. `parents=True` also makes any folders above it that are missing (here, `reports`), and `exist_ok=True` means "no error if it is already there".
- `.exists()` tells you whether a file or folder exists. Handy before reading.
- `.write_text(...)` and `.read_text(...)` write or read a whole file in **one** step, with the opening and closing done for you. They are perfect for small files.

### Finding files: glob

Often a program has to work on **many** files in a folder, like one file per day. `.glob()` finds every file whose name matches a **pattern**, where `*` means "anything":

```python run
from pathlib import Path

data = Path("data")
data.mkdir(exist_ok=True)
for day in ["mon", "tue", "wed"]:
    (data / f"{day}.csv").write_text("12\n", encoding="utf-8")
(data / "notes.txt").write_text("not a csv\n", encoding="utf-8")

for path in sorted(data.glob("*.csv")):
    print(path.name)
```

`"*.csv"` matches every name that ends with `.csv`: `mon.csv`, `tue.csv` and `wed.csv`, but not `notes.txt`. `sorted()` puts them in alphabetical order, because the order glob finds them in can differ from computer to computer. A pattern like `"day*.txt"` would match `day1.txt`, `day2.txt` and so on.

## Relative and absolute paths

A path like `reports/2026/november.txt` is **relative**: it starts from the folder the program is running in, the **current folder**. On this page, that is the run's own empty folder. On your computer, it is usually the folder where your program file is. An **absolute** path starts from the very top of the disk, like `/home/mia/reports/2026/november.txt` or `C:\Users\Mia\reports`. Relative paths are usually better in programs, because they still work when the whole project is moved to another computer.

## Common mistakes

**Opening files without `with`.** If you forget `close()`, or an error happens first, the file may not be saved properly. Use `with`.

**Using the file after the `with` block.** Once the block ends, the file is closed: reading it then gives `ValueError: I/O operation on closed file`. Do all your reading and writing inside the block.

**Building paths with `+` and slashes.** `"reports" + "/" + name` breaks on some computers. Use `Path("reports") / name`.

**Forgetting that `.mkdir()` fails if the folder exists.** Add `exist_ok=True`, and `parents=True` if the folders above it might be missing.

**Expecting glob to return files in order.** Use `sorted()` if the order matters.

## Your turn

```exercise
title: Use with
prompt: |
  Rewrite this program so that **both** files are opened with `with` blocks, and there is no `close()` anywhere. It should still write the three lines to `log.txt`, then read them back and print them.
starter: |
  f = open("log.txt", "w", encoding="utf-8")
  f.write("start\n")
  f.write("working\n")
  f.write("done\n")
  f.close()

  f = open("log.txt", encoding="utf-8")
  print(f.read().strip())
  f.close()
solution: |
  with open("log.txt", "w", encoding="utf-8") as f:
      f.write("start\n")
      f.write("working\n")
      f.write("done\n")

  with open("log.txt", encoding="utf-8") as f:
      print(f.read().strip())
tests: |
  check(output_lines == ["start", "working", "done"], "The program should print start, working and done.")
  check(source.count("with open(") >= 2, "Open both files with with open(...) as f:.")
  check(".close()" not in source, "With with blocks, you do not need close().")
hints:
  - "with open(\"log.txt\", \"w\", encoding=\"utf-8\") as f: then indent the three writes."
  - "Do the same for reading, with the print inside the block."
```

```exercise
title: The parts of a path
prompt: |
  Build the path `photos/2026/beach.jpg` with `Path` and `/`, store it in `photo`, and print its name, stem, suffix and parent folder, one per line:

  `beach.jpg`, `beach`, `.jpg` and `photos/2026`
starter: |
  from pathlib import Path
solution: |
  from pathlib import Path

  photo = Path("photos") / "2026" / "beach.jpg"
  print(photo.name)
  print(photo.stem)
  print(photo.suffix)
  print(photo.parent)
tests: |
  from pathlib import Path
  check(defined("photo") and isinstance(photo, Path) and photo == Path("photos/2026/beach.jpg"), "photo should be Path(\"photos\") / \"2026\" / \"beach.jpg\".")
  check(output_lines == ["beach.jpg", "beach", ".jpg", str(Path("photos/2026"))], "Print the name, stem, suffix and parent, one per line.")
hints:
  - "photo = Path(\"photos\") / \"2026\" / \"beach.jpg\""
  - "Use .name, .stem, .suffix and .parent."
```

```exercise
title: Total the daily files
prompt: |
  The folder `sales/` contains one file per day, each holding a single number: the day's takings. There is also a `README.txt` that is not a sales file.

  Use `pathlib` to find every `.txt` file in `sales/` whose name starts with `day`, read each one with `read_text`, and print the total with two decimals:

  `Total takings: €1033.40`
files:
  sales/day1.txt: "312.50\n"
  sales/day2.txt: "287.10\n"
  sales/day3.txt: "433.80\n"
  sales/README.txt: "One file per day. Amounts in euros.\n"
starter: |
  from pathlib import Path
solution: |
  from pathlib import Path

  total = 0
  for path in Path("sales").glob("day*.txt"):
      total += float(path.read_text(encoding="utf-8"))
  print(f"Total takings: €{total:.2f}")
tests: |
  check(output.strip() == "Total takings: €1033.40", "The program should print: Total takings: €1033.40")
  check("glob(" in source or "iterdir(" in source, "Find the files with Path.glob (or iterdir), rather than writing their names yourself.")
  import io, contextlib
  from pathlib import Path
  Path("sales/day4.txt").write_text("100\n", encoding="utf-8")
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      exec(source, {"__name__": "__main__"})
  check("1133.40" in buf.getvalue(), "Your program should include every day file: with a new day4.txt of 100, it should print 1133.40.")
hints:
  - "Path(\"sales\").glob(\"day*.txt\") matches day1.txt, day2.txt and so on, but not README.txt."
  - "float(path.read_text(encoding=\"utf-8\")) reads and converts one file."
```

```exercise
title: Safe save
prompt: |
  Write `save_report(folder, name, lines)`. It creates `folder` if needed (including any folders above it), writes the lines to `folder/name`, one line of text per item, using a `with` block, and returns the `Path` of the file.

  Then call `save_report("out/2026", "summary.txt", ["orders: 12", "revenue: 340"])` and print the file's contents.
starter: |
  from pathlib import Path

  def save_report(folder, name, lines):
      pass
solution: |
  from pathlib import Path

  def save_report(folder, name, lines):
      """Write lines to folder/name, creating the folder if needed; return the path."""
      folder = Path(folder)
      folder.mkdir(parents=True, exist_ok=True)
      path = folder / name
      with open(path, "w", encoding="utf-8") as f:
          for line in lines:
              f.write(line + "\n")
      return path

  p = save_report("out/2026", "summary.txt", ["orders: 12", "revenue: 340"])
  print(p.read_text(encoding="utf-8").strip())
tests: |
  from pathlib import Path
  check(output_lines == ["orders: 12", "revenue: 340"], "The program should print the two lines of the report.")
  p = save_report("deep/a/b", "x.txt", ["one"])
  check(isinstance(p, Path) and p == Path("deep/a/b/x.txt"), "save_report should return the Path of the file it wrote.")
  check(Path("deep/a/b/x.txt").read_text(encoding="utf-8") == "one\n", "Each item should be written as a line ending with \\n.")
  save_report("deep/a/b", "x.txt", ["two"])
  check(Path("deep/a/b/x.txt").read_text(encoding="utf-8") == "two\n", "Saving again to an existing folder should work, and replace the file.")
  check("with open(" in source, "Write the file with a with block.")
hints:
  - "folder = Path(folder), then folder.mkdir(parents=True, exist_ok=True)"
  - "path = folder / name; with open(path, \"w\", encoding=\"utf-8\") as f: write each line with \"\\n\"."
  - "return path at the end."
```

```quiz
- q: "Why is `with open(...) as f:` the recommended way to work with a file?"
  options:
    - "It reads the file faster"
    - "It closes the file automatically, even if an error happens"
    - "It creates a backup of the file"
    - "It is the only way to open a file for writing"
  answer: 1
  explain: "When the block ends, for any reason, the file is closed."
- q: "What does this print? `p = Path(\"data\") / \"2026\" / \"report.csv\"`, then `print(p.name, p.suffix)`"
  options:
    - "`report.csv .csv`"
    - "`report csv`"
    - "`data/2026/report.csv csv`"
    - "`report .csv`"
  answer: 0
  explain: "name is the last part with its extension; suffix is the extension, with the dot."
- q: "Which files does `Path(\"logs\").glob(\"*.log\")` find?"
  options:
    - "Every file in logs"
    - "Every file in logs whose name ends with .log"
    - "Only a file called *.log"
  answer: 1
  explain: "* matches any characters, so the pattern matches every name ending in .log."
- q: "What do `parents=True, exist_ok=True` do in `folder.mkdir(parents=True, exist_ok=True)`?"
  options:
    - "Delete the folder first"
    - "Also make missing folders above it, and give no error if it already exists"
    - "Make the folder read-only"
  answer: 1
  explain: "Together they make mkdir safe to call whether or not the folders already exist."
- q: "What happens if you read from `f` after its `with` block has ended?"
  options:
    - "It works normally"
    - "A ValueError, because the file is closed"
    - "It reads the file again from the start"
  answer: 1
  explain: "The with block closed the file. Do all the reading inside the block."
```

## Key ideas

- Files must be closed, or what you wrote may not be saved. An error can stop a program before `close()`.
- **`with open(...) as f:`** closes the file automatically when the block ends, even after an error. Always use it.
- A **path** is the address of a file: the folders to go through, then the file name.
- `Path("a") / "b" / "c.txt"` builds a path that works on every computer.
- `.name`, `.stem`, `.suffix` and `.parent` give the parts of a path.
- `.mkdir(parents=True, exist_ok=True)`, `.exists()`, `.read_text()`, `.write_text()` and `.glob("*.txt")` cover most everyday file work.

## New words

- **with block**: a block that sets something up and always cleans it up at the end, such as closing a file.
- **Folder (directory)**: a container for files and other folders.
- **Path**: the address of a file or folder, made of folder names and a file name.
- **pathlib**: Python's module for working with paths; `Path` is its main type.
- **Extension**: the end of a file name after the dot, like `.txt` or `.csv`, which hints at the kind of file.
- **glob**: finding files whose names match a pattern, where `*` means "anything".
- **Relative / absolute path**: a path that starts from the current folder / from the top of the disk.
