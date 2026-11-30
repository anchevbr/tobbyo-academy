---
title: Text and strings
status: published
description: Store text in variables, use special characters like new lines and tabs, write strings over several lines, join and repeat text, measure length with len(), and turn numbers into text with str().
objectives:
  - "Store and combine text in variables"
  - "Use escape sequences such as \\n, \\t and \\\" inside strings"
  - "Write strings that span several lines with triple quotes"
  - "Measure a string with len(), and know that spaces count"
  - "Turn a number into text with str()"
---
Text is everywhere in programs: names, messages, addresses, passwords, the words in a game. In Module 1 you learned that a piece of text is called a **string**, and that it goes inside quotation marks. In this lesson you will learn to do much more with strings.

## Strings in variables

A variable can hold a string just like it holds a number:

```python run
first_name = "Grace"
last_name = "Hopper"
print(first_name)
print(last_name)
```

> **Who was Grace Hopper?** Grace Hopper was an American computer scientist and one of the first programmers. In the 1950s she helped create programming languages that use English words, which was a new idea at the time. Python follows the same idea.

You can join strings in variables with `+`, exactly as in Module 1. Remember that `+` does not add spaces by itself:

```python run
first_name = "Grace"
last_name = "Hopper"
full_name = first_name + " " + last_name
print(full_name)
```

And you can repeat a string with `*`:

```python run
cheer = "Go! "
print(cheer * 3)
```

## The empty string

A string with nothing inside the quotes, `""`, is called the **empty string**. It is a real string, just with no characters in it. It is like an empty box, or a page with nothing written on it yet:

```python run
nickname = ""
print("Nickname:", nickname)
print("End")
```

The empty string is useful as a starting point. You can begin with an empty string and add to it with `+=`, the same way you begin a counter at 0:

```python run
word = ""
word += "rain"
word += "bow"
print(word)
```

## Special characters: escape sequences

Some characters are hard to type inside a string. How do you put a new line inside one string? Or a quotation mark, when quotation marks already mark the start and end of the string?

Python uses the backslash `\` for this. A backslash followed by a letter makes a special character. These pairs are called **escape sequences**, because they "escape" from the normal meaning of the letter.

| Escape | Means |
|---|---|
| `\n` | a new line |
| `\t` | a tab: a wide space, used to line things up |
| `\"` | a double quote inside a string |
| `\'` | a single quote inside a string |
| `\\` | one real backslash |

Try them:

```python run
print("Line one\nLine two\nLine three")
print("Name\tAge")
print("Mia\t12")
print("She said \"Hello!\" and waved.")
print("It\'s raining.")
print("A backslash looks like this: \\")
```

The first `print` shows three lines, even though it is one `print`: each `\n` starts a new line. The tab `\t` moves the next text along to the next column, which lines up the names and ages.

Notice that `\n` is written with two characters, a backslash and an n, but it is **one** character in the string: the new-line character.

The backslash is not the same as the forward slash `/` that you use for division. On most keyboards, the backslash is near the Enter key.

## Strings over several lines

For longer text, like a poem or a menu, typing `\n` again and again is tiring. Python has another way: start and end the string with **three** quotation marks, `"""`. Then you can press Enter inside the string, and the new lines become part of it:

```python run
poem = """Roses are red,
the sky is blue,
Python is easy,
and fun to use too."""
print(poem)
```

These are called **triple-quoted strings**, or **multi-line strings**. Inside them, you can also use `"` and `'` freely, without backslashes.

## How long is a string? len()

The function `len()` gives the **length** of a string: how many characters it contains.

```python run
print(len("cat"))
print(len("Python"))
print(len(""))
```

Every character counts, including **spaces** and punctuation:

```python run
print(len("to be"))        # t, o, space, b, e: 5
print(len("Hi!"))          # 3
print(len("   "))          # three spaces: 3
```

Why would you need the length of a string? Here are some real examples:

- A website checks that a password is at least 8 characters long.
- A message app only allows 160 characters in a text message.
- A form checks that a postcode has the right number of characters.
- A program draws a line under a title that is exactly as long as the title.

```python run
title = "Weekly report"
print(title)
print("-" * len(title))
```

The line of dashes is exactly as long as the title, because `len(title)` is 13 and `"-" * 13` makes 13 dashes. Change the title and run again: the line follows.

## Turning numbers into text: str()

In Module 1 you saw that `+` cannot join a string and a number:

```python run error
age = 12
print("I am " + age + " years old")
```

This is a `TypeError`. The fix is to turn the number into a string with **str()**:

```python run
age = 12
print("I am " + str(age) + " years old")
```

`str(12)` makes the string `"12"`, the characters 1 and 2. Now `+` is joining three strings, which works.

`str()` turns any value into text:

```python run
print(str(3.5) + " kg")
print(len(str(2 ** 100)))   # how many digits does 2 to the power of 100 have?
```

The second line is a neat trick. `2 ** 100` is a huge number. `str()` turns it into a string of digits, and `len()` counts them: 31.

In a later lesson you will meet **f-strings**, an even easier way to put numbers inside text.

## Common mistakes

**Forgetting the space when joining.** `"Hello" + name` gives `HelloMia`. Write `"Hello " + name`, with a space inside the first string.

**Mixing up `\` and `/`.** A new line is `\n`, with a backslash. `/n` is just a slash and the letter n.

**Joining a number without `str()`.** `"Score: " + 10` is a `TypeError`. Use `"Score: " + str(10)`, or `print("Score:", 10)` with a comma.

**Thinking spaces do not count.** `len(" hi ")` is 4: two letters and two spaces.

## Your turn

```exercise
title: Name badge
prompt: |
  Create the variables `first = "Grace"` and `last = "Hopper"`. Then build a variable `badge` that holds:

  `*** Grace Hopper ***`

  using `+` (and `*` for the stars if you like). Print `badge`, and on the next line print its length with `len()`.
starter: |
  first = "Grace"
  last = "Hopper"
solution: |
  first = "Grace"
  last = "Hopper"
  badge = "*" * 3 + " " + first + " " + last + " " + "*" * 3
  print(badge)
  print(len(badge))
tests: |
  check(defined("badge"), "Create a variable called badge.")
  check(badge == "*** Grace Hopper ***", "badge should be: *** Grace Hopper ***  (check the spaces). It is: " + str(badge))
  check(output_lines == ["*** Grace Hopper ***", "20"], "Print the badge, then its length.")
  check("first" in source.split("badge", 1)[1] and "last" in source.split("badge", 1)[1], "Build the badge from the variables first and last.")
hints:
  - "You need spaces between the stars and the names: \"*** \" + first + \" \" + last + \" ***\""
  - "len(badge) counts every character, including the spaces."
  - "print(badge) and then print(len(badge))"
```

````exercise
title: A framed title
prompt: |
  Print this framed title, exactly as shown:

  ```text
  ==========
    Python
  ==========
  ```

  The middle line has **two spaces** before the word. Build the two lines of equals signs with `"=" * 10` instead of typing ten signs.
starter: |
  print("Python")
solution: |
  print("=" * 10)
  print("  Python")
  print("=" * 10)
tests: |
  check(output_lines == ["==========", "  Python", "=========="], "The output should be the three lines shown.")
  check("*" in source and "==========" not in source, "Build the lines with \"=\" * 10 rather than typing ten signs.")
hints:
  - "Three print lines: equals signs, the title, equals signs."
  - "The title line is print(\"  Python\"), with two spaces inside the quotes."
  - "print(\"=\" * 10)"
````

````exercise
title: A postcard in one print
prompt: |
  Use **one** `print` with `\n` to print this postcard on three lines:

  ```text
  Greetings from Sydney!
  The beach is great.
  See you soon, Noah
  ```
starter: |
  print("Greetings from Sydney!")
solution: |
  print("Greetings from Sydney!\nThe beach is great.\nSee you soon, Noah")
tests: |
  check(output_lines == ["Greetings from Sydney!", "The beach is great.", "See you soon, Noah"], "Print the three lines shown.")
  check(source.count("print") == 1, "Use only one print.")
  check("\\n" in source, "Use \\n to start each new line.")
hints:
  - "\\n inside a string starts a new line."
  - "Put all three lines in one string, with \\n between them."
  - "print(\"Greetings from Sydney!\\nThe beach is great.\\nSee you soon, Noah\")"
````

````exercise
title: Underline a title
prompt: |
  Store a title in the variable `title`, and print it with a line of dashes underneath that is **exactly as long as the title**. Use `len()`, so the line always fits, whatever the title is. For the title `"Holiday plans"` the output is:

  ```text
  Holiday plans
  -------------
  ```
starter: |
  title = "Holiday plans"
  print(title)
solution: |
  title = "Holiday plans"
  print(title)
  print("-" * len(title))
tests: |
  check(output_lines == [title, "-" * len(title)], "Print the title, then a line of dashes as long as the title.")
  check("len(" in source, "Use len(title) to work out how many dashes you need.")
hints:
  - "The number of dashes is the number of characters in the title."
  - "\"-\" * len(title) makes the right number of dashes."
  - "print(\"-\" * len(title))"
````

```quiz
- q: "What does `print(\"a\\nb\")` show?"
  options:
    - "`a\\nb` on one line"
    - "`a` and `b` on two separate lines"
    - "`anb`"
  answer: 1
  explain: "\\n is the new-line character. It starts a new line in the output."
- q: "What is `len(\"to be\")`?"
  options:
    - "`4`"
    - "`5`"
    - "`2`"
  answer: 1
  explain: "Every character counts, including the space: t, o, space, b, e."
- q: "Why does `\"Total: \" + 5` cause an error?"
  options:
    - "Because + can only join a string with another string, and 5 is a number"
    - "Because Total needs a capital letter"
    - "Because 5 is too small"
  answer: 0
  explain: "+ joins strings with strings. Turn the number into text first with str(5), or use a comma in print."
- q: "What is `len(\"\")`?"
  options:
    - "`0`"
    - "`1`"
    - "`2`"
  answer: 0
  explain: "\"\" is the empty string: it has no characters at all."
- q: "Which line prints `It's sunny`?"
  options:
    - "`print('It's sunny')`"
    - "`print(\"It's sunny\")`"
    - "`print(It's sunny)`"
  answer: 1
  explain: "Double quotes outside let you use an apostrophe inside. With single quotes outside, the apostrophe would end the string early (unless you write \\')."
- q: "What does `str(25) + str(5)` give?"
  options:
    - "`30`"
    - "`\"255\"`"
    - "An error"
  answer: 1
  explain: "str() turns both numbers into strings, and + joins strings: \"25\" followed by \"5\" is \"255\"."
```

## Key ideas

- Variables can hold strings. Join them with `+` (add your own spaces) and repeat them with `*`.
- `""` is the **empty string**: a string with no characters.
- **Escape sequences** start with a backslash: `\n` new line, `\t` tab, `\"` and `\'` quotes, `\\` a backslash.
- Triple quotes `"""..."""` make strings that span several lines.
- `len(text)` counts the characters, including spaces.
- `str(value)` turns a number (or anything) into text.

## New words

- **Empty string**: `""`, a string with no characters in it.
- **Escape sequence**: a backslash and a character that together mean a special character, like `\n`.
- **Tab**: a wide space that moves text to the next column.
- **Triple-quoted string**: a string between `"""` and `"""` that can span several lines.
- **Length**: the number of characters in a string, found with `len()`.
