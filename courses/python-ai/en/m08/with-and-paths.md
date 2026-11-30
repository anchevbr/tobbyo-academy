---
title: with blocks and file paths
status: published
description: Let with close files for you, even when errors happen, and work with folders and file names portably using pathlib.
objectives:
  - "Open files with a with block so they are always closed"
  - "Build and inspect paths with pathlib.Path"
  - "Create folders, list files and find files by pattern"
---
In the last lesson every `open` was paired with a `close`. That works, until an error happens between the two and `close` is never reached. Python has a better way.

## with

```python run
with open("greeting.txt", "w", encoding="utf-8") as f:
    f.write("Hello from inside a with block\n")

with open("greeting.txt", encoding="utf-8") as f:
    print(f.read())
print("Closed?", f.closed)
```

`with open(...) as f:` opens the file, runs the indented block, and then **always** closes the file, whether the block finishes normally, returns early, or raises an exception. From now on, use `with` for every file.

Objects that work with `with` are called **context managers**. Files are the most common one; you will meet others (locks, database connections, timers) in larger programs.

## Paths

A **path** says where a file is. `notes.txt` is a **relative** path: relative to the current folder. `/home/ada/notes.txt` is an **absolute** path from the top of the file system. Windows writes paths with `\` and macOS and Linux with `/`, which is one reason to let Python build paths for you.

The `pathlib` module represents paths as objects:

```python run
from pathlib import Path

report = Path("reports") / "2026" / "november.txt"   # / joins path parts
print(report)
print(report.name, report.stem, report.suffix)
print(report.parent)
print(report.exists())
```

`Path` objects can also read and write whole files in one step, which is handy for small files:

```python run
from pathlib import Path

folder = Path("reports")
folder.mkdir(exist_ok=True)                  # no error if it already exists
(folder / "monday.txt").write_text("12 orders\n", encoding="utf-8")
(folder / "tuesday.txt").write_text("17 orders\n", encoding="utf-8")
(folder / "notes.md").write_text("Remember the bread order\n", encoding="utf-8")

for path in sorted(folder.iterdir()):
    print(path.name, "→", path.read_text(encoding="utf-8").strip())
```

## Finding files by pattern

`glob` finds files whose names match a pattern, where `*` stands for any characters:

```python run
from pathlib import Path

data = Path("data")
data.mkdir(exist_ok=True)
for name in ["sales_jan.csv", "sales_feb.csv", "staff.csv", "readme.txt"]:
    (data / name).write_text("x\n", encoding="utf-8")

print(sorted(p.name for p in data.glob("*.csv")))
print(sorted(p.name for p in data.glob("sales_*.csv")))
```

`Path.glob("**/*.csv")` searches sub-folders too. You will also see older code that uses the `os` and `os.path` modules for the same jobs (`os.path.join`, `os.listdir`); `pathlib` is the modern, clearer choice.

````exercise
title: Total the daily files
prompt: |
  The folder `sales/` contains one file per day, each holding a single number: the day's takings. There is also a `README.txt` that is not a sales file.

  Use `pathlib` to find every `.txt` file in `sales/` whose name starts with `day`, read each with `read_text`, and print the total with two decimals:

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
  check("glob(" in source or "iterdir(" in source, "Find the files with Path.glob (or iterdir), rather than listing their names yourself.")
  import io, contextlib
  from pathlib import Path
  Path("sales/day4.txt").write_text("100\n", encoding="utf-8")
  with contextlib.redirect_stdout(io.StringIO()) as buf:
      exec(source, {"__name__": "__main__"})
  check("1133.40" in buf.getvalue(), "Your program should include every day file: with a new day4.txt of 100 it should print 1133.40.")
hints:
  - "`Path(\"sales\").glob(\"day*.txt\")` matches day1.txt, day2.txt… but not README.txt."
  - "`float(path.read_text(encoding=\"utf-8\"))` reads and converts one file."
````

````exercise
title: Safe save
prompt: |
  Write `save_report(folder, name, lines)`. It creates `folder` if needed (including any parent folders), writes the lines to `folder/name` with one line per line of text, using a `with` block, and returns the `Path` of the file.

  Then call `save_report("out/2026", "summary.txt", ["orders: 12", "revenue: 340"])` and print the file's contents.
starter: |
  from pathlib import Path

  def save_report(folder, name, lines):
      pass
solution: |
  from pathlib import Path

  def save_report(folder, name, lines):
      folder = Path(folder)
      folder.mkdir(parents=True, exist_ok=True)
      path = folder / name
      with open(path, "w", encoding="utf-8") as f:
          for line in lines:
              f.write(line + "\n")
      return path

  p = save_report("out/2026", "summary.txt", ["orders: 12", "revenue: 340"])
  print(p.read_text(encoding="utf-8"))
tests: |
  from pathlib import Path
  check(output_lines == ["orders: 12", "revenue: 340"], "The program should print the two lines of the report.")
  p = save_report("a/b/c", "x.txt", ["one", "two"])
  check(isinstance(p, Path) and str(p).replace("\\\\", "/") == "a/b/c/x.txt", "save_report should return the Path of the file, a/b/c/x.txt.")
  check(Path("a/b/c/x.txt").read_text(encoding="utf-8") == "one\ntwo\n", "The file should contain one line per item, each ending with a newline.")
  save_report("a/b/c", "x.txt", ["three"])
  check(Path("a/b/c/x.txt").read_text(encoding="utf-8") == "three\n", "Saving again should replace the file's contents.")
  check("with open" in source, "Write the file with a with block.")
hints:
  - "`Path(folder).mkdir(parents=True, exist_ok=True)` creates every missing folder."
  - "`with open(path, \"w\", encoding=\"utf-8\") as f:` then write each line plus \"\\n\"."
````

```quiz
- q: "What does a `with open(...) as f:` block guarantee?"
  options:
    - "That the file exists"
    - "That the file is closed when the block ends, even if an error happens"
    - "That the file is read-only"
  answer: 1
  explain: "with closes the file however the block is left."
- q: "What is `Path(\"photos\") / \"2026\" / \"beach.jpg\"`?"
  options:
    - "A division error"
    - "A path to photos/2026/beach.jpg, with the right separator for the system"
    - "The string \"photos2026beach.jpg\""
  answer: 1
  explain: "pathlib overloads / to join path parts portably."
- q: "What is `Path(\"report.final.pdf\").suffix`?"
  options:
    - "`\".final.pdf\"`"
    - "`\".pdf\"`"
    - "`\"report\"`"
  answer: 1
  explain: "suffix is the last extension; stem is the name without it (report.final)."
```

## Key ideas

- Use `with open(...) as f:` so files are always closed.
- `pathlib.Path` builds paths with `/`, and has `name`, `stem`, `suffix`, `parent`, `exists()`.
- `read_text` / `write_text` for small files; `mkdir(parents=True, exist_ok=True)` for folders.
- `iterdir()` lists a folder; `glob("*.csv")` finds files by pattern.
