---
title: Text and strings
status: published
description: Create strings with different quotes, use escape characters and multi-line strings, and join and repeat text.
objectives:
  - "Create strings that contain quotation marks and new lines"
  - "Join strings with + and repeat them with *"
  - "Measure a string with len()"
---
Most programs handle more text than numbers: names, messages, addresses, files, web pages. In Python, text is a **string** (`str`), a sequence of characters.

## Quotes and escapes

You already know that strings use `"..."` or `'...'`. What if the text itself contains a quote? Either use the other kind of quote outside, or **escape** the inner one with a backslash:

```python run
print("It's a fine day.")
print('She said "hello".')
print("She said \"hello\" and it's fine.")
```

The backslash starts an **escape sequence**: a special code for a character that is hard to type.

```python run
print("Line one\nLine two")      # \n is a new line
print("Name:\tAda")              # \t is a tab
print("A backslash: \\")         # \\ is one backslash
```

## Multi-line strings

Three quotes, `"""` or `'''`, make a string that can span several lines exactly as typed:

```python run
poster = """TOBBYO CINEMA
Tonight: The Rail at Dawn
Doors open 19:30"""
print(poster)
```

## Joining and repeating

`+` joins (concatenates) strings; `*` repeats one:

```python run
first = "Ada"
last = "Lovelace"
full = first + " " + last
print(full)
print("=" * 20)
print("ha" * 3)
```

`+` only joins strings with strings. `"Age: " + 36` is an error, because Python will not guess whether you want text or arithmetic. You will see how to combine text and numbers neatly in two lessons.

## Length

`len()` counts the characters in a string, including spaces and punctuation:

```python run
message = "Built to be built on."
print(len(message))
print(len(""))   # the empty string has length 0
```

```exercise
title: Name badge
prompt: |
  Using the variables `first` and `last`, build a variable `badge` that holds the full name with a space between, surrounded by `*** ` and ` ***`. Print it, then print its length on the next line.

  With the given names the output is:

  `*** Grace Hopper ***`
  `20`
starter: |
  first = "Grace"
  last = "Hopper"
solution: |
  first = "Grace"
  last = "Hopper"
  badge = "*** " + first + " " + last + " ***"
  print(badge)
  print(len(badge))
tests: |
  check(defined("badge"), "Create a variable called badge.")
  check(badge == "*** Grace Hopper ***", "badge should be: *** Grace Hopper ***  (check the spaces).")
  check(output_lines == ["*** Grace Hopper ***", "20"], "Print the badge, then its length.")
hints:
  - "Join five pieces with +: the opening stars, first, a space, last, and the closing stars."
  - "Use `len(badge)` for the second line."
```

````exercise
title: A framed title
prompt: |
  Print this three-line frame around the word `Python`, using `*` to build the top and bottom lines (each is 10 `=` signs).

  ```text
  ==========
    Python
  ==========
  ```

  The middle line has two spaces before the word.
starter: |
  word = "Python"
solution: |
  word = "Python"
  print("=" * 10)
  print("  " + word)
  print("=" * 10)
tests: |
  check(output_lines == ["==========", "  Python", "=========="], "The output should be the three lines shown.")
  check("*" in source and "==========" not in source, "Build the lines with \"=\" * 10 rather than typing ten signs.")
hints:
  - "`\"=\" * 10` makes ten equals signs."
  - "The middle line is `\"  \" + word`."
````

```quiz
- q: "What does `print(\"a\\nb\")` show?"
  options:
    - "`a\\nb`"
    - "`a` and `b` on two lines"
    - "`anb`"
  answer: 1
  explain: "\\n inside a string is the escape sequence for a new line."
- q: "What is `len(\"to be\")`?"
  options:
    - "`4`"
    - "`5`"
    - "`2`"
  answer: 1
  explain: "len counts every character, including the space: t, o, space, b, e."
- q: "Why does `\"Total: \" + 5` cause an error?"
  options:
    - "Because + cannot join a string and a number"
    - "Because strings cannot contain colons"
    - "It does not; it prints Total: 5"
  answer: 0
  explain: "Python does not guess whether you meant text or arithmetic. Convert the number with str(5), or use an f-string."
```

## Key ideas

- Strings are text. Escape special characters with a backslash: `\n`, `\t`, `\"`, `\\`.
- Triple quotes make multi-line strings.
- `+` joins strings, `*` repeats them, `len()` counts characters.
