---
title: String methods
status: published
description: Use string methods to change case, remove spaces, replace text, find and count letters, check how a string starts or ends, and search with in.
objectives:
  - "Call a method with a dot, as in name.upper()"
  - "Tidy text with strip(), lower(), upper() and title()"
  - "Change text with replace(), and search it with find(), count(), startswith(), endswith() and in"
  - "Chain methods, as in text.strip().lower()"
  - "Remember that methods give back a new string, and store it"
---
When people type text into a program, it is often messy. Names come in with extra spaces, emails in capital letters, answers as "YES", "yes" or " Yes ". Before a program can use text like this, it has to tidy it up.

Strings come with a toolbox of actions for exactly these jobs. These actions are called **methods**.

## What is a method?

A **method** is a function that belongs to a value. You call it by writing the value, a **dot**, the method's name and round brackets:

```python run
name = "mia"
print(name.upper())
```

Read `name.upper()` as "name, make yourself uppercase". The dot connects the value to its method. You can think of it as the value's own toolbox: every string carries the same set of tools with it, and the dot opens the toolbox.

Compare this with functions like `len()`. With a function, the value goes inside the brackets: `len(name)`. With a method, the value comes **before the dot**: `name.upper()`. Both are calls, and both need the round brackets.

## Changing case

Four methods change capital and small letters:

```python run
text = "the Lion king"
print(text.upper())        # THE LION KING
print(text.lower())        # the lion king
print(text.title())        # The Lion King
print(text.capitalize())   # The lion king
```

- `upper()` makes every letter a capital (uppercase) letter.
- `lower()` makes every letter a small (lowercase) letter.
- `title()` makes the first letter of every word a capital, like a book title.
- `capitalize()` makes only the very first letter a capital, like the start of a sentence.

`lower()` is especially useful for **comparing** answers. If a quiz asks "What is the capital of France?", the player might type "Paris", "paris" or "PARIS". After `.lower()`, all three become `"paris"`, so the program can treat them the same.

## Removing extra spaces: strip()

When people type, extra spaces sneak in at the start or at the end. You cannot see them, but they are there, and they matter: `"Sam"` and `"Sam "` are different strings!

**strip()** removes all spaces (and tabs and new lines) at both ends of a string. It never touches the spaces in the middle:

```python run
raw = "   Sam Lee   "
print("[" + raw + "]")
print("[" + raw.strip() + "]")
print(len(raw), len(raw.strip()))
```

The square brackets in the output are just there so you can see where the spaces are. After `strip()`, the string is 7 characters instead of 13.

There are also `lstrip()`, which removes spaces only on the left, and `rstrip()`, only on the right. You will use plain `strip()` most of the time.

## Replacing text: replace()

**replace()** swaps every copy of one piece of text for another. You give it two strings: what to find, and what to put instead:

```python run
sentence = "I like cats. Cats are great."
print(sentence.replace("cats", "dogs"))
print("2026-11-30".replace("-", "/"))
print("Hello world".replace(" ", ""))
```

- The first line swaps "cats" for "dogs". But look: "Cats" with a capital C is **not** replaced, because the search is case-sensitive.
- The second line changes the dashes in a date to slashes.
- The third line replaces every space with the empty string, which removes the spaces completely.

## Finding and counting: find() and count()

**count()** tells you how many times a piece of text appears:

```python run
word = "banana"
print(word.count("a"))     # 3
print(word.count("an"))    # 2
print(word.count("z"))     # 0
```

**find()** tells you **where** a piece of text first appears: its index. If the text is not there, `find()` gives `-1`:

```python run
word = "banana"
print(word.find("n"))      # 2: the first n is at index 2
print(word.find("nan"))    # 2: "nan" starts at index 2
print(word.find("z"))      # -1: not found
```

Why `-1` for "not found"? Because a real index is always 0 or more, so `-1` can never be mistaken for a real position.

`find()` and slicing work well together. For example, you can cut an email address at the `@` sign:

```python run
email = "ken@example.com"
at = email.find("@")
print("User:", email[:at])
print("Website:", email[at + 1:])
```

`find("@")` gives 3. The part before the `@` is `email[:3]`, and the part after it starts one position later, at `at + 1`.

## Starts and ends: startswith() and endswith()

**startswith()** and **endswith()** answer a yes-or-no question. They give `True` or `False`:

```python run
filename = "holiday_photo.jpg"
print(filename.endswith(".jpg"))       # True: it is a JPG picture
print(filename.endswith(".png"))       # False
print(filename.startswith("holiday"))  # True
```

A photo app uses checks like these to decide which files are pictures. You will learn to make decisions with `True` and `False` in the next module.

## Is it in there? The in operator

To ask whether one string appears anywhere inside another, use the word `in`. It is not a method, so there is no dot and no brackets. It also gives `True` or `False`:

```python run
email = "ken@example.com"
print("@" in email)           # True
print("example" in email)     # True
print("Example" in email)     # False: capital letters matter
```

A sign-up form might use `"@" in email` as a first quick check that an email address looks real.

## Chaining methods

Each method gives back a **new string**. So you can call another method on that new string straight away, by adding another dot. This is called **chaining**:

```python run
answer = "   YeS  "
clean = answer.strip().lower()
print("[" + clean + "]")
```

Python works from left to right:

1. `answer.strip()` gives `"YeS"` (no spaces).
2. `.lower()` is called on that, and gives `"yes"`.

Chaining `strip()` and `lower()` is one of the most common lines in real programs: it turns whatever a person typed into a tidy, standard form.

## Methods give back a new string

Here is the most important thing in this lesson. Remember from the last lesson that strings are **immutable**: they never change. So a method like `upper()` does **not** change the string you call it on. It makes a **new** string and gives it back. If you do not store the new string, it is lost:

```python run
name = "grace"
name.upper()            # makes "GRACE"... and throws it away
print(name)             # still grace
name = name.upper()     # keep the new string in the variable
print(name)             # GRACE
```

This is exactly like `score + 10` in the lesson on changing variables: working something out is not the same as storing it. To keep the result, assign it: `name = name.upper()`.

## A tidy-up example

Let us put several methods together. A café's ordering screen gets this messy input:

```python run
raw_name = "   lucy  BROWN "
raw_drink = " Hot CHOCOLATE"
name = raw_name.strip().title()
drink = raw_drink.strip().lower()
print("Order for", name + ":", drink)
```

The name is cleaned up and given capital letters: `Lucy Brown`. The drink is cleaned up and made lowercase: `hot chocolate`.

## Common mistakes

**Forgetting the brackets.** `name.upper` without `()` does not call the method. Python shows something strange like `<built-in method upper of str object at 0x...>`, which means "this is the method itself, you did not call it".

```python run
name = "mia"
print(name.upper)     # forgot the brackets
print(name.upper())   # correct
```

**Forgetting to store the result.** `name.strip()` on its own line does nothing useful. Write `name = name.strip()`.

**Forgetting that searches are case-sensitive.** `"Cat".find("c")` is `-1`. Use `.lower()` first if case should not matter.

**Reading `-1` from `find()` as a position.** `-1` means "not found". If you slice with it by mistake, you get the wrong piece of text without any error.

## Your turn

````exercise
title: Tidy a ticket code
prompt: |
  A ticket code was typed with extra spaces and small letters: `raw = "  lon-2026-0457 "`.

  1. Make a tidy version in a variable `code`, with no spaces at the ends and all capital letters: `"LON-2026-0457"`.
  2. Print the first three characters of `code`, then the last four, on two lines:

  ```text
  LON
  0457
  ```
starter: |
  raw = "  lon-2026-0457 "
solution: |
  raw = "  lon-2026-0457 "
  code = raw.strip().upper()
  print(code[:3])
  print(code[-4:])
tests: |
  check(defined("code"), "Create a variable called code.")
  check(code == "LON-2026-0457", "code should be \"LON-2026-0457\": strip the spaces and use upper(). It is {!r}.".format(code))
  check(output_lines == ["LON", "0457"], "Print the first three characters, then the last four.")
hints:
  - "Chain two methods: raw.strip().upper()"
  - "The first three characters: code[:3]. The last four: code[-4:]."
  - "code = raw.strip().upper()"
````

```exercise
title: Clean up a name
prompt: |
  A sign-up form received `raw = "   bEN  CARTER "`. Store a clean version in `name`: no spaces at the ends, and each word starting with a capital letter (`"Ben  Carter"` keeps the two spaces in the middle, which is fine). Print `name`.

  Hint: one method removes the outside spaces, and another one gives each word a capital letter.
starter: |
  raw = "   bEN  CARTER "
  name = raw
  print(name)
solution: |
  raw = "   bEN  CARTER "
  name = raw.strip().title()
  print(name)
tests: |
  check(name == "Ben  Carter", "name should be \"Ben  Carter\". It is {!r}.".format(name))
  check(output.strip() == "Ben  Carter", "Print the clean name.")
hints:
  - "strip() removes the spaces at both ends."
  - "title() gives every word a capital first letter and makes the other letters small."
  - "name = raw.strip().title()"
```

````exercise
title: Letters in a word
prompt: |
  For `word = "mississippi"`, print how many times `s` appears, then the index of the first `p`, then whether the word contains `"sip"`:

  ```text
  4
  8
  True
  ```

  Use `count()`, `find()` and `in`.
starter: |
  word = "mississippi"
solution: |
  word = "mississippi"
  print(word.count("s"))
  print(word.find("p"))
  print("sip" in word)
tests: |
  check(output_lines == ["4", "8", "True"], "Print the three lines shown.")
  check(".count(" in source and ".find(" in source and " in word" in source, "Use count(), find() and in.")
hints:
  - "word.count(\"s\") counts the letter s."
  - "word.find(\"p\") gives the index of the first p. Indexes start at 0."
  - "\"sip\" in word gives True or False."
````

```exercise
title: Polite robot
prompt: |
  A robot's message is `message = "Give me the ball now"`. Use `replace()` twice to make it polite, so the program prints:

  `Please give me the ball soon`

  Replace `"Give"` with `"Please give"` and `"now"` with `"soon"`. Store the result back in `message` and print it.
starter: |
  message = "Give me the ball now"
  message.replace("Give", "Please give")
  print(message)
solution: |
  message = "Give me the ball now"
  message = message.replace("Give", "Please give")
  message = message.replace("now", "soon")
  print(message)
tests: |
  check(message == "Please give me the ball soon", "message should be \"Please give me the ball soon\". It is {!r}.".format(message))
  check(source.count(".replace(") >= 2, "Use replace() twice.")
hints:
  - "Run the starter: nothing changes, because the new string is not stored."
  - "Store it: message = message.replace(\"Give\", \"Please give\")"
  - "Then a second line for \"now\" and \"soon\"."
```

```quiz
- q: "What does `\"  Hello World  \".strip().lower()` give?"
  options:
    - "`\"  hello world  \"`"
    - "`\"hello world\"`"
    - "`\"helloworld\"`"
  answer: 1
  explain: "strip() removes the spaces at the ends (not the one in the middle), then lower() makes the letters small."
- q: "What does `print(\"banana\".count(\"a\"), \"banana\".find(\"n\"))` show?"
  options:
    - "`3 2`"
    - "`3 3`"
    - "`2 2`"
  answer: 0
  explain: "There are three a's. The first n is at index 2 (b is 0, a is 1, n is 2)."
- q: "What does `\"data\".find(\"z\")` give?"
  options:
    - "`0`"
    - "`-1`"
    - "An error"
  answer: 1
  explain: "find() gives -1 when the text is not found."
- q: "After `s = \"hi\"` and `s.upper()`, what is `s`?"
  options:
    - "`\"HI\"`"
    - "`\"hi\"`"
    - "An error"
  answer: 1
  explain: "Methods give back a new string; they never change the old one. Write s = s.upper() to keep the result."
- q: "What does `\"@\" in \"sam@example.com\"` give?"
  options:
    - "`True`"
    - "`False`"
    - "`3`"
  answer: 0
  explain: "in checks whether the text appears anywhere inside the string, and answers True or False."
- q: "What does `\"photo.png\".endswith(\".jpg\")` give?"
  options:
    - "`True`"
    - "`False`"
  answer: 1
  explain: "The string ends with .png, not .jpg, so the answer is False."
```

## Key ideas

- A **method** is a function that belongs to a value. Call it with a dot: `text.upper()`.
- Case: `upper()`, `lower()`, `title()`, `capitalize()`. Use `lower()` to compare answers without caring about capitals.
- `strip()` removes spaces at both ends. `replace(old, new)` swaps text.
- `count(x)` counts; `find(x)` gives the first index, or `-1` if not found.
- `startswith(x)`, `endswith(x)` and `x in text` answer `True` or `False`.
- Methods can be **chained**: `text.strip().lower()`.
- Methods return a **new** string. Store it: `name = name.strip()`.

## New words

- **Method**: a function that belongs to a value, called with a dot, like `name.upper()`.
- **Uppercase / lowercase**: capital letters / small letters.
- **Chaining**: calling one method on the result of another, like `text.strip().lower()`.
- **True / False**: the two answers to a yes-or-no question in Python.
- **in**: an operator that checks whether one string appears inside another.
