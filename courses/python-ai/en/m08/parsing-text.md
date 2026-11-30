---
title: Turning lines into data
status: published
description: Read files where each line is a record, split the lines into fields, clean and convert them, skip blank lines and comments, report bad lines by number, and write the results to a new file.
objectives:
  - "Explain records, fields and separators"
  - "Split a line into fields, clean them and convert them to the right types"
  - "Skip blank lines and comments, and split only at the first separator when needed"
  - "Find and report bad lines by their line number, without stopping"
  - "Build lists and dictionaries from a file, and write a report to a new file"
---
A sports club keeps its members in a notebook. Each line is one member, and the secretary always writes the details in the same order, with a semicolon between them:

```text
Mia;12;swimming
Leo;11;football
Priya;13;swimming
```

When you read it, you understand it at once: Mia is 12 and does swimming. A program does not understand anything by itself, though. To a program, `"Mia;12;swimming"` is just 15 characters in a row. You have to tell it how to cut the line into pieces, what each piece means, and what type each piece should be.

That is what this lesson is about: turning lines of text into **data** that a program can calculate with. Almost every program that reads files does this, and it is the perfect preparation for the CSV and JSON formats in the next lessons.

## Records, fields and separators

Some words that data people use:

- A **record** is one complete item of data: here, one member, on one line.
- A **field** is one piece of a record: the name, the age, or the sport.
- A **separator** (or **delimiter**) is the character between the fields: here, a semicolon. Commas, tabs, colons and vertical bars `|` are common too.

## Splitting a line

You already know the tool: `.split()` with the separator as its argument cuts a string into a list of fields. Remember to strip the newline first:

```python run
line = "Mia;12;swimming\n"
fields = line.strip().split(";")
print(fields)

name, age, sport = fields
age = int(age)
print(f"{name} is {age} and does {sport}.")
```

Step by step:

1. `.strip()` removes the newline at the end.
2. `.split(";")` cuts at every semicolon: `["Mia", "12", "swimming"]`.
3. Unpacking puts each field into its own variable.
4. Every field is still a **string**, even `"12"`. Fields that are numbers must be **converted**, here with `int()`.

## From a file to a list of records

Now let us do it for a whole file. We go through it line by line, split each line, and collect the records as dictionaries, as in Module 5:

```python run
with open("members.txt", "w", encoding="utf-8") as f:
    f.write("Mia;12;swimming\nLeo;11;football\nPriya;13;swimming\n")

members = []
with open("members.txt", encoding="utf-8") as f:
    for line in f:
        name, age, sport = line.strip().split(";")
        members.append({"name": name, "age": int(age), "sport": sport})

print(members)
print(f"Average age: {sum(m['age'] for m in members) / len(members):.1f}")
```

Now the data is in a list of dictionaries, and all the patterns from Module 5 work on it: counting, totals, grouping and sorting.

## Cleaning the fields

Files written by people are messy. There may be spaces around the separators, different capitals, or empty lines:

```python run
line = "  Leo ;  11; Football  "
name, age, sport = [field.strip() for field in line.split(";")]
print([name, age, sport.lower()])
```

The comprehension strips **every** field. Then `.lower()` makes the sport easy to compare: "Football", "football" and "FOOTBALL" all become the same.

## Blank lines and comments

Many files contain lines that are not data at all: empty lines to make the file easier to read, and **comments**, often starting with `#`, to explain things to people. Skip them with `continue`:

```python run
with open("members.txt", "w", encoding="utf-8") as f:
    f.write("# name;age;sport\nMia;12;swimming\n\nLeo;11;football\n")

with open("members.txt", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        print(line.split(";"))
```

`not line` is true for an empty string, so blank lines are skipped. The comment at the top is skipped too.

## Splitting only once

A settings file often has lines like `name = value`. What if the value itself contains the separator, like a message with an `=` in it?

```python run
line = "welcome = Hello! 2 + 2 = 4"
print(line.split("="))
print(line.split("=", 1))
```

`.split("=")` cuts at **every** `=`, giving three pieces. `.split("=", 1)` cuts only at the **first** one, giving exactly two: the key, and everything after it. The second argument says how many cuts to make at most.

## Bad lines

Sooner or later, a file will contain a line that is wrong: a missing field, or a word where a number should be. One bad line should not stop the program from reading the other thousand. Use `try`/`except` from Module 7 to catch it, and report **which line** it was, so that a person can fix the file. `enumerate(f, start=1)` numbers the lines as people count them:

```python run
with open("members.txt", "w", encoding="utf-8") as f:
    f.write("Mia;12;swimming\nLeo;eleven;football\nPriya;13\nOmar;10;chess\n")

members = []
with open("members.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        try:
            name, age, sport = line.strip().split(";")
            members.append({"name": name, "age": int(age), "sport": sport})
        except ValueError:
            print(f"Line {number} skipped: {line.strip()}")

print(f"{len(members)} members read.")
```

Two different problems, both caught by `except ValueError`:

- Line 2: `int("eleven")` raises a `ValueError`.
- Line 3: the line has only **two** fields, so unpacking into **three** variables raises a `ValueError` too ("not enough values to unpack").

The good lines are kept, and the messages say exactly what to fix.

## Writing the results

After processing the data, programs often write a **report** to a new file. Use `"w"` mode, and f-strings for neat lines:

```python run
members = [{"name": "Mia", "age": 12}, {"name": "Leo", "age": 11}, {"name": "Priya", "age": 13}]

with open("report.txt", "w", encoding="utf-8") as f:
    f.write("Members by age\n")
    f.write("==============\n")
    for m in sorted(members, key=lambda m: m["age"]):
        f.write(f"{m['name']:<8}{m['age']:>3}\n")

with open("report.txt", encoding="utf-8") as f:
    print(f.read())
```

The pattern of this whole lesson is one of the most common in all of programming: **read** the data, **process** it, **write** the results. It is input, process, output from Module 1, with files.

## Common mistakes

**Splitting with the wrong separator.** If the file uses semicolons, `.split(",")` gives one big field. Look at the file first.

**Forgetting to strip.** The last field still has the newline: `"swimming\n"` is not equal to `"swimming"`.

**Forgetting to convert.** Every field is a string. `"12" + 1` is a `TypeError`, and `"9" > "10"` is `True`, because strings compare letter by letter.

**Stopping at the first bad line.** Catch the error, report the line number, and carry on.

**Splitting a value that contains the separator.** Use `.split(sep, 1)` to cut only at the first one.

## Your turn

````exercise
title: Read the settings
prompt: |
  The file `settings.txt` has one setting per line, as `name = value`. It also has blank lines and comments that start with `#`. Read it into a dictionary called `settings` (with the spaces around names and values removed), and print the settings in alphabetical order, as `name: value`:

  ```text
  language: English
  theme: dark
  welcome: Hello! 2 + 2 = 4
  ```

  Careful: one value contains an `=`.
files:
  settings.txt: |
    # Game settings
    theme = dark

    language = English
    welcome = Hello! 2 + 2 = 4
starter: |
  settings = {}
solution: |
  settings = {}
  with open("settings.txt", encoding="utf-8") as f:
      for line in f:
          line = line.strip()
          if not line or line.startswith("#"):
              continue
          name, value = line.split("=", 1)
          settings[name.strip()] = value.strip()

  for name in sorted(settings):
      print(f"{name}: {settings[name]}")
tests: |
  check(settings == {"theme": "dark", "language": "English", "welcome": "Hello! 2 + 2 = 4"}, "settings should be {'theme': 'dark', 'language': 'English', 'welcome': 'Hello! 2 + 2 = 4'}.")
  check(output_lines == ["language: English", "theme: dark", "welcome: Hello! 2 + 2 = 4"], "Print the settings in alphabetical order, as name: value.")
hints:
  - "Strip each line, and skip it with continue if it is empty or starts with #."
  - "Split only at the first =: name, value = line.split(\"=\", 1)"
  - "Strip both parts before storing them: settings[name.strip()] = value.strip()"
````

````exercise
title: Club members
prompt: |
  The file `members.txt` has one member per line: `name;age;sport`. Some lines are broken. Read the file, and:

  - for each bad line (wrong number of fields, or an age that is not a whole number), print `Line N skipped`, with its line number counted from 1;
  - count the members per sport (in small letters), and print each sport and its count in alphabetical order;
  - finally print the average age of the good members, with one decimal.

  ```text
  Line 3 skipped
  Line 5 skipped
  chess: 1
  football: 1
  swimming: 2
  Average age: 11.5
  ```
files:
  members.txt: |
    Mia;12;swimming
    Leo;11;Football
    Priya;thirteen;swimming
    Omar;10;chess
    Zara;12
    Ken;13;Swimming
starter: |
  counts = {}
  ages = []
solution: |
  counts = {}
  ages = []
  with open("members.txt", encoding="utf-8") as f:
      for number, line in enumerate(f, start=1):
          try:
              name, age, sport = line.strip().split(";")
              age = int(age)
          except ValueError:
              print(f"Line {number} skipped")
              continue
          sport = sport.strip().lower()
          counts[sport] = counts.get(sport, 0) + 1
          ages.append(age)

  for sport in sorted(counts):
      print(f"{sport}: {counts[sport]}")
  print(f"Average age: {sum(ages) / len(ages):.1f}")
tests: |
  want = ["Line 3 skipped", "Line 5 skipped", "chess: 1", "football: 1", "swimming: 2", "Average age: 11.5"]
  check(output_lines == want, "The output should be:\n" + "\n".join(want) + "\nYour program printed:\n" + "\n".join(output_lines))
hints:
  - "Number the lines: for number, line in enumerate(f, start=1):"
  - "Put the split and int() in a try block; both problems raise ValueError."
  - "Count with counts[sport] = counts.get(sport, 0) + 1, after making the sport lowercase."
````

````exercise
title: Write a weather report
prompt: |
  The file `temps.txt` has one city per line, as `city,temperature`. Write a file called `report.txt` with the cities sorted from **warmest to coldest**, one per line, with the city left-aligned in 10 characters and the temperature with one decimal:

  ```text
  Cairo     31.0
  Rome      24.5
  Paris     18.0
  Toronto   12.3
  ```

  Then read `report.txt` back and print it.
files:
  temps.txt: |
    Paris,18
    Cairo,31
    Toronto,12.3
    Rome,24.5
starter: |
  cities = []
solution: |
  cities = []
  with open("temps.txt", encoding="utf-8") as f:
      for line in f:
          city, temp = line.strip().split(",")
          cities.append((city, float(temp)))

  cities.sort(key=lambda c: c[1], reverse=True)

  with open("report.txt", "w", encoding="utf-8") as f:
      for city, temp in cities:
          f.write(f"{city:<10}{temp:.1f}\n")

  with open("report.txt", encoding="utf-8") as f:
      print(f.read().strip())
tests: |
  from pathlib import Path
  want = ["Cairo     31.0", "Rome      24.5", "Paris     18.0", "Toronto   12.3"]
  check(Path("report.txt").exists(), "Write a file called report.txt.")
  got = [l.rstrip() for l in Path("report.txt").read_text(encoding="utf-8").splitlines()]
  check(got == want, "report.txt should contain:\n" + "\n".join(want) + "\nIt contains:\n" + "\n".join(got))
  check(output_lines == want, "Read report.txt back and print it.")
hints:
  - "Split each line at the comma, and convert the temperature with float()."
  - "Sort the (city, temperature) pairs by temperature, warmest first: key=lambda c: c[1], reverse=True"
  - "Write each line with f\"{city:<10}{temp:.1f}\\n\"."
````

```quiz
- q: "In the line `Mia;12;swimming`, what are the fields and what is the separator?"
  options:
    - "Fields: Mia, 12, swimming. Separator: ;"
    - "Fields: ;. Separator: Mia"
    - "The whole line is one field"
  answer: 0
  explain: "The semicolons separate the three fields of the record."
- q: "What does `\"a=b=c\".split(\"=\", 1)` give?"
  options:
    - "`[\"a\", \"b\", \"c\"]`"
    - "`[\"a\", \"b=c\"]`"
    - "`[\"a=b\", \"c\"]`"
  answer: 1
  explain: "The 1 means \"cut at most once\", at the first separator."
- q: "After `name, age = \"Leo;11\".split(\";\")`, what type is `age`?"
  options:
    - "int"
    - "str"
    - "float"
  answer: 1
  explain: "Every field from split is a string. Convert it with int() before calculating."
- q: "Why use `enumerate(f, start=1)` when reading a file?"
  options:
    - "To read faster"
    - "To get line numbers as people count them, for messages about bad lines"
    - "To skip the first line"
  answer: 1
  explain: "A message like \"Line 5 skipped\" tells a person exactly where to look."
- q: "Unpacking `\"Zara;12\".split(\";\")` into three variables raises which error?"
  options:
    - "IndexError"
    - "ValueError"
    - "KeyError"
  answer: 1
  explain: "There are two values but three variables: ValueError, not enough values to unpack."
```

## Key ideas

- A **record** is one item of data (often one line); its **fields** are separated by a **separator**.
- Strip the line, split it at the separator, strip each field, and **convert** numbers.
- Skip blank lines and comments with `continue`.
- `.split(sep, 1)` cuts only at the first separator, for values that contain it.
- Catch bad lines with `try`/`except ValueError`, report them with their line number from `enumerate(f, start=1)`, and carry on.
- Read, process, write: build lists and dictionaries from a file, then write a report to a new file.

## New words

- **Record**: one complete item of data, such as one member on one line.
- **Field**: one piece of a record, such as the name or the age.
- **Separator (delimiter)**: the character between the fields, such as `;` or `,`.
- **Comment line**: a line in a data file meant for people, often starting with `#`, which programs skip.
- **Parsing**: turning text into structured data that a program can use.
