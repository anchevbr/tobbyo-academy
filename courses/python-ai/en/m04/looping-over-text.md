---
title: Looping over text
status: published
description: Visit each character of a string with for, count and filter characters, build new strings, and use enumerate to get positions.
objectives:
  - "Loop over the characters of a string"
  - "Build a new string character by character"
  - "Use enumerate() to get each position as well"
---
A string is a sequence of characters, so a `for` loop can visit them one at a time. This is how spell-checkers, password rules and text-cleaning tools work under the surface.

## One character at a time

```python run
for ch in "Kiln":
    print(ch)
```

## Counting characters

Combine a loop with an `if` and a counter:

```python run
text = "Built to be built on, and ready for what comes next."
vowels = 0
for ch in text.lower():
    if ch in "aeiou":
        vowels += 1
print(f"{vowels} vowels")
```

`ch in "aeiou"` is true when the character is one of those five letters. Lowering the text first means capitals are counted too.

## Building a new string

Strings cannot change, but you can build a new one, starting from the empty string and adding to it:

```python run
word = "encyclopedia"
no_vowels = ""
for ch in word:
    if ch not in "aeiou":
        no_vowels += ch
print(no_vowels)
```

Reversing works the same way, adding each character to the **front**:

```python run
reversed_word = ""
for ch in "stressed":
    reversed_word = ch + reversed_word
print(reversed_word)
```

## Positions with enumerate

Sometimes you need to know where you are as well as what you are looking at. `enumerate()` gives you both, the position and the character:

```python run
for i, ch in enumerate("ROBOT"):
    print(i, ch)
```

```python run
code = "TB-29X-7Q"
for i, ch in enumerate(code):
    if ch.isdigit():
        print(f"Digit {ch} at position {i}")
```

Useful character tests: `ch.isdigit()`, `ch.isalpha()` (a letter), `ch.isupper()`, `ch.islower()` and `ch.isspace()`.

````exercise
title: Password strength
prompt: |
  Read a password and count its digits and its upper-case letters with a loop. Print the two counts, then `Strong` if it is at least 10 characters long **and** has at least one digit and one upper-case letter, otherwise `Weak`. For `Kiln2026oven`:

  ```text
  Digits: 4
  Upper case: 1
  Strong
  ```
stdin: ["Kiln2026oven"]
starter: |
  password = input("Password: ")
  digits = 0
  upper = 0
solution: |
  password = input("Password: ")
  digits = 0
  upper = 0
  for ch in password:
      if ch.isdigit():
          digits += 1
      elif ch.isupper():
          upper += 1
  print(f"Digits: {digits}")
  print(f"Upper case: {upper}")
  if len(password) >= 10 and digits > 0 and upper > 0:
      print("Strong")
  else:
      print("Weak")
tests: |
  def res(p):
      return [l.rstrip() for l in run_again([p]).strip().splitlines()][1:]
  check(res("Kiln2026oven") == ["Digits: 4", "Upper case: 1", "Strong"], "For Kiln2026oven: Digits: 4 / Upper case: 1 / Strong")
  check(res("kiln2026oven") == ["Digits: 4", "Upper case: 0", "Weak"], "Without a capital letter the password is Weak.")
  check(res("KilnOvenHot") == ["Digits: 0", "Upper case: 3", "Weak"], "Without a digit the password is Weak.")
  check(res("Kiln26") == ["Digits: 2", "Upper case: 1", "Weak"], "A password shorter than 10 characters is Weak.")
  check(res("ABCDEFGHI1") == ["Digits: 1", "Upper case: 9", "Strong"], "Exactly 10 characters is long enough.")
  check("for" in source, "Count with a for loop over the password.")
hints:
  - "`for ch in password:` then `if ch.isdigit():` and `elif ch.isupper():`."
  - "After the loop, combine the three rules with `and`."
````

```exercise
title: Secret code
prompt: |
  A simple "Caesar" code replaces every letter with the one after it in the alphabet. Here, to keep it short, only the vowels move: `a→e`, `e→i`, `i→o`, `o→u`, `u→a`. Every other character stays as it is.

  Read a lowercase message, build the coded version with a loop, and print it. `hello world` becomes `hillu wurld`.
stdin: ["hello world"]
starter: |
  message = input("Message: ")
  coded = ""
solution: |
  message = input("Message: ")
  coded = ""
  for ch in message:
      if ch == "a":
          coded += "e"
      elif ch == "e":
          coded += "i"
      elif ch == "i":
          coded += "o"
      elif ch == "o":
          coded += "u"
      elif ch == "u":
          coded += "a"
      else:
          coded += ch
  print(coded)
tests: |
  def code(m):
      return run_again([m]).strip().splitlines()[-1]
  check(code("hello world") == "hillu wurld", "hello world should become hillu wurld.")
  check(code("aeiou") == "eioua", "aeiou should become eioua.")
  check(code("python is fun!") == "pythun os fan!", "python is fun! should become pythun os fan!")
hints:
  - "Loop over the message, and for each character add the right replacement to `coded`."
  - "Do not use `replace()` five times in a row: after `a→e`, the next step would turn the new e into i."
```

```quiz
- q: "What does this print?\n\n```python\nn = 0\nfor ch in \"banana\":\n    if ch == \"a\":\n        n += 1\nprint(n)\n```"
  options:
    - "2"
    - "3"
    - "6"
  answer: 1
  explain: "There are three a's in banana."
- q: "What does `enumerate(\"hi\")` give on its first iteration?"
  options:
    - "`h`"
    - "`0, h`"
    - "`1, h`"
  answer: 1
  explain: "enumerate gives pairs of (position, item), starting at position 0."
- q: "Why does building a string with `result += ch` work, if strings never change?"
  options:
    - "Because += changes the string in place"
    - "Because each += creates a new string and puts the name on it"
    - "It does not work"
  answer: 1
  explain: "result + ch is a new string; the assignment moves the name result to it."
```

## Key ideas

- `for ch in text:` visits every character.
- Count or filter with an `if` inside the loop; build new strings with `+=`.
- `enumerate()` gives the position as well as the character.
- Character tests: `isdigit`, `isalpha`, `isupper`, `islower`, `isspace`.
