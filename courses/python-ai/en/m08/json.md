---
title: JSON data
status: published
description: Read and write JSON, the format that apps and websites use to exchange data, turn it into Python dictionaries and lists, explore nested data safely, and save and load a program's state.
objectives:
  - "Explain what JSON is, and how its types match Python's"
  - "Turn JSON text into Python data with json.loads and json.load"
  - "Turn Python data into JSON with json.dumps and json.dump"
  - "Explore nested JSON step by step, and use get for fields that may be missing"
  - "Save and load a program's state, and handle a missing or broken file"
---
When the weather app on a phone shows today's forecast, the numbers come from a computer far away, called a **server**. The app asks the server: "What is the weather in Tokyo?" And the server answers with data like this:

```text
{
  "city": "Tokyo",
  "temperature": 21.5,
  "sunny": true,
  "forecast": [22, 24, 19]
}
```

This is **JSON**, short for **JavaScript Object Notation**. It started in the JavaScript language of web pages, but today almost every program and website in the world uses it to send data to each other. When apps talk to servers, when programs save their settings, and when websites share data, the answer is very often JSON.

Look at it again: it looks almost exactly like a Python dictionary, with a list inside it. That is why JSON is so easy to use from Python.

## JSON and Python side by side

JSON has a small number of types, and each one becomes a Python type you already know:

| JSON | Example | Python |
|---|---|---|
| object | `{"city": "Tokyo"}` | dictionary |
| array | `[22, 24, 19]` | list |
| string | `"Tokyo"` | str |
| number | `21`, `21.5` | int, float |
| `true` / `false` | `true` | `True` / `False` |
| `null` | `null` | `None` |

There are a few differences in how JSON is written, and they matter, because JSON is strict:

- Strings **must** use double quotes: `"Tokyo"`. Single quotes, `'Tokyo'`, are not allowed.
- `true`, `false` and `null` are written in small letters, unlike Python's `True`, `False` and `None`.
- No comma is allowed after the last item: `[1, 2, 3,]` is broken JSON.
- Object keys are always strings.

## From JSON text to Python: loads

The **json** module turns JSON text into Python data. `json.loads()` ("load string") reads a string:

```python run
import json

text = '{"city": "Tokyo", "temperature": 21.5, "sunny": true, "forecast": [22, 24, 19], "warning": null}'
weather = json.loads(text)

print(type(weather).__name__)
print(weather["city"])
print(weather["sunny"])
print(weather["warning"])
print(max(weather["forecast"]))
```

After `json.loads`, `weather` is a normal Python dictionary. JSON's `true` became `True`, `null` became `None`, and the array became a list, so `max` works on it. Unlike CSV, **JSON keeps the types**: numbers are numbers, not strings.

## From Python to JSON text: dumps

`json.dumps()` ("dump string") goes the other way, turning Python data into JSON text:

```python run
import json

player = {"name": "Ava", "level": 3, "items": ["sword", "map"], "online": True, "team": None}
text = json.dumps(player)
print(text)
print(type(text).__name__)
```

Look at the output: double quotes everywhere, `true` and `null` in small letters. The result is a **string**, ready to be saved in a file or sent across the internet.

For people to read, add `indent`, which puts each item on its own line:

```python run
import json

player = {"name": "Ava", "level": 3, "items": ["sword", "map"]}
print(json.dumps(player, indent=2))
```

## Files: load and dump

To read and write JSON **files**, use the versions without the "s": `json.load(f)` reads from a file object, and `json.dump(data, f)` writes to one. (A way to remember: the "s" in `loads` and `dumps` stands for "string".)

```python run
import json

settings = {"theme": "dark", "volume": 7, "language": "English"}

with open("settings.json", "w", encoding="utf-8") as f:
    json.dump(settings, f, indent=2)

with open("settings.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(loaded)
print(loaded == settings)
```

The dictionary was saved to a file and read back, exactly the same. This is the easiest way to make a program **remember** its state between runs: settings, a saved game, a high-score table.

## Nested JSON

Real JSON is often **nested**: objects inside arrays inside objects, sometimes many levels deep. Here is a small timetable from a station:

```python run
import json

text = """
{
  "station": "Central",
  "departures": [
    {"to": "Paris", "time": "08:15", "platform": 3},
    {"to": "Berlin", "time": "09:00", "platform": 5, "delay": {"minutes": 12, "reason": "signals"}},
    {"to": "Rome", "time": "09:40", "platform": 2}
  ]
}
"""
data = json.loads(text)

print(data["station"])
print(len(data["departures"]))
print(data["departures"][1]["to"])
print(data["departures"][1]["delay"]["minutes"])
```

Read a path like `data["departures"][1]["delay"]["minutes"]` one step at a time, from left to right, exactly like nested data in Module 5:

1. `data["departures"]`: the list of departures.
2. `[1]`: the second departure, the one to Berlin.
3. `["delay"]`: its delay, which is another dictionary.
4. `["minutes"]`: 12.

When you are not sure what is inside, **print each step**, or print the whole thing with `json.dumps(data, indent=2)`, and look at its shape before writing code.

### Fields that may be missing

Only the Berlin train has a `"delay"`. If you loop over all the departures and write `d["delay"]`, the Paris train gives a `KeyError`. Use `.get()` with a default, from Module 5:

```python run
import json

data = json.loads('{"departures": [{"to": "Paris", "time": "08:15"}, {"to": "Berlin", "time": "09:00", "delay": {"minutes": 12}}]}')

for d in data["departures"]:
    minutes = d.get("delay", {}).get("minutes", 0)
    print(f"{d['time']} to {d['to']}: {minutes} min late")
```

`d.get("delay", {})` gives the delay dictionary if there is one, and an **empty dictionary** if not. Then `.get("minutes", 0)` gives the minutes, or 0. Chaining two `get`s like this is a very common way to read data that may be incomplete.

## Broken JSON

Because JSON is strict, a file can be **broken**: a missing bracket, a comma too many, single quotes. Reading it raises a **json.JSONDecodeError**:

```python run error
import json

json.loads("{'name': 'Ava'}")
```

Single quotes are not allowed in JSON. When your program reads a file that might be missing or broken, for example a saved game, catch both problems and fall back to a sensible default:

```python run
import json

def load_settings(path):
    """Return the settings saved in path, or the defaults if there are none."""
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {"theme": "light", "volume": 5}

print(load_settings("settings.json"))
```

## Common mistakes

**Mixing up `load` and `loads`.** `load` reads a file object; `loads` reads a string. The same for `dump` and `dumps`.

**Writing JSON by hand with single quotes or a trailing comma.** Let `json.dumps` write it for you; it always produces valid JSON.

**Expecting `true` and `null` in Python.** After loading, they are `True` and `None`.

**`KeyError` on a field that only some items have.** Use `.get()` with a default.

**Not looking at the data first.** Print it with `indent=2` and study its shape before writing the code.

## Your turn

```exercise
title: Read a weather report
prompt: |
  The string `text` holds a weather report in JSON. Turn it into Python data with `json.loads`, and print:

  `Tokyo: 21.5 °C, sunny` and `Warmest day ahead: 24`

  (Print `sunny` when `"sunny"` is true, and `cloudy` when it is false.)
starter: |
  import json

  text = '{"city": "Tokyo", "temperature": 21.5, "sunny": true, "forecast": [22, 24, 19]}'
solution: |
  import json

  text = '{"city": "Tokyo", "temperature": 21.5, "sunny": true, "forecast": [22, 24, 19]}'
  weather = json.loads(text)
  sky = "sunny" if weather["sunny"] else "cloudy"
  print(f"{weather['city']}: {weather['temperature']} °C, {sky}")
  print(f"Warmest day ahead: {max(weather['forecast'])}")
tests: |
  check(output_lines == ["Tokyo: 21.5 °C, sunny", "Warmest day ahead: 24"], "The output should be: Tokyo: 21.5 °C, sunny / Warmest day ahead: 24")
  check("json.loads" in source, "Use json.loads to read the string.")
hints:
  - "weather = json.loads(text) gives a dictionary."
  - "weather[\"sunny\"] is True or False, so a conditional expression can choose the word."
  - "max(weather[\"forecast\"]) is the warmest day."
```

````exercise
title: Delayed trains
prompt: |
  `departures.json` holds a list of departures. Some have a `delay` object with `minutes`; others have no delay at all. Print the departures that are delayed by **10 minutes or more**, as `HH:MM to Destination (+N min)`, in the order of the file, and finally `N delayed of M`.

  ```text
  09:00 to Berlin (+12 min)
  11:30 to Madrid (+25 min)
  2 delayed of 5
  ```
files:
  departures.json: |
    {"station": "Central", "departures": [
      {"to": "Paris", "time": "08:15"},
      {"to": "Berlin", "time": "09:00", "delay": {"minutes": 12, "reason": "signals"}},
      {"to": "Rome", "time": "09:40", "delay": {"minutes": 4}},
      {"to": "Madrid", "time": "11:30", "delay": {"minutes": 25}},
      {"to": "Vienna", "time": "12:05"}
    ]}
starter: |
  import json
solution: |
  import json

  with open("departures.json", encoding="utf-8") as f:
      data = json.load(f)

  delayed = 0
  for d in data["departures"]:
      minutes = d.get("delay", {}).get("minutes", 0)
      if minutes >= 10:
          delayed += 1
          print(f"{d['time']} to {d['to']} (+{minutes} min)")
  print(f"{delayed} delayed of {len(data['departures'])}")
tests: |
  check(output_lines == ["09:00 to Berlin (+12 min)", "11:30 to Madrid (+25 min)", "2 delayed of 5"], "The output should list Berlin and Madrid, then: 2 delayed of 5")
  check("json.load" in source, "Read the file with json.load.")
hints:
  - "json.load(f) gives a dictionary; the list is under \"departures\"."
  - "d.get(\"delay\", {}).get(\"minutes\", 0) is 0 when there is no delay."
````

```exercise
title: High scores
prompt: |
  Write `add_score(path, name, score)`. It loads the list of high scores from the JSON file at `path` (an empty list if the file does not exist), adds `{"name": name, "score": score}`, sorts the list from the highest score to the lowest, keeps only the **top 3**, saves it back with `json.dump`, and returns the list.

  Then add four scores and print the result:

  `[{'name': 'Zara', 'score': 950}, {'name': 'Leo', 'score': 800}, {'name': 'Mia', 'score': 720}]`
starter: |
  import json

  def add_score(path, name, score):
      pass
solution: |
  import json

  def add_score(path, name, score):
      """Add a score to the top-3 table saved in path, and return the table."""
      try:
          with open(path, encoding="utf-8") as f:
              scores = json.load(f)
      except FileNotFoundError:
          scores = []
      scores.append({"name": name, "score": score})
      scores.sort(key=lambda s: s["score"], reverse=True)
      scores = scores[:3]
      with open(path, "w", encoding="utf-8") as f:
          json.dump(scores, f)
      return scores

  add_score("scores.json", "Mia", 720)
  add_score("scores.json", "Leo", 800)
  add_score("scores.json", "Sam", 450)
  print(add_score("scores.json", "Zara", 950))
tests: |
  import json, os
  want = [{"name": "Zara", "score": 950}, {"name": "Leo", "score": 800}, {"name": "Mia", "score": 720}]
  check(output.strip() == str(want), "The program should print " + str(want))
  with open("scores.json", encoding="utf-8") as f:
      check(json.load(f) == want, "scores.json should hold the top 3 scores.")
  check(add_score("other.json", "Ken", 10) == [{"name": "Ken", "score": 10}], "A new file should start with an empty list.")
hints:
  - "Load the list in a try block; use [] when the file is not found."
  - "Append the new score, sort with key=lambda s: s[\"score\"], reverse=True, and keep scores[:3]."
  - "Save with json.dump(scores, f), and return the list."
```

```exercise
title: Save and resume progress
prompt: |
  Write two functions for a small learning app:

  - `load_progress(path)` returns the dictionary stored in the JSON file at `path`, or `{"completed": [], "xp": 0}` if the file does not exist **or** does not contain valid JSON.
  - `complete(path, lesson, xp)` loads the progress, adds `lesson` to `completed` (only once, even if it is called again) and adds `xp` to the total the first time only, saves it back with `json.dump`, and returns the new dictionary.

  The provided `progress.json` is broken on purpose.
files:
  progress.json: "{\"completed\": [\"m01\",], \"xp\": 30"
starter: |
  import json
solution: |
  import json

  def load_progress(path):
      """Return the saved progress, or a fresh start if there is none or it is broken."""
      try:
          with open(path, encoding="utf-8") as f:
              return json.load(f)
      except (FileNotFoundError, json.JSONDecodeError):
          return {"completed": [], "xp": 0}

  def complete(path, lesson, xp):
      """Record a completed lesson and its XP (once), save, and return the progress."""
      progress = load_progress(path)
      if lesson not in progress["completed"]:
          progress["completed"].append(lesson)
          progress["xp"] += xp
      with open(path, "w", encoding="utf-8") as f:
          json.dump(progress, f)
      return progress
tests: |
  import json, os
  check(load_progress("progress.json") == {"completed": [], "xp": 0}, "Broken JSON should give the default progress.")
  check(load_progress("missing.json") == {"completed": [], "xp": 0}, "A missing file should give the default progress.")
  p = complete("new.json", "m01/welcome", 10)
  check(p == {"completed": ["m01/welcome"], "xp": 10}, "complete should record the lesson and add the XP.")
  p = complete("new.json", "m01/welcome", 10)
  check(p["xp"] == 10 and p["completed"] == ["m01/welcome"], "Completing the same lesson again should not add it or its XP twice.")
  p = complete("new.json", "m01/first-program", 20)
  with open("new.json", encoding="utf-8") as f:
      saved = json.load(f)
  check(saved == {"completed": ["m01/welcome", "m01/first-program"], "xp": 30}, "The file should hold both lessons and 30 XP.")
hints:
  - "load_progress: catch (FileNotFoundError, json.JSONDecodeError) and return the default dictionary."
  - "complete: only change anything if lesson not in progress[\"completed\"]; then save with json.dump."
```

```quiz
- q: "What does this print? `data = json.loads('{\"a\": [1, 2], \"b\": null}')` then `print(data[\"b\"], len(data[\"a\"]))`"
  options:
    - "`null 2`"
    - "`None 2`"
    - "`None 1`"
    - "An error"
  answer: 1
  explain: "JSON's null becomes Python's None, and the array [1, 2] becomes a list of 2 items."
- q: "What does `print(json.dumps({\"b\": 1, \"a\": [True, None]}))` show?"
  options:
    - "`{'b': 1, 'a': [True, None]}`"
    - "`{\"b\": 1, \"a\": [true, null]}`"
    - "`{\"a\": [true, null], \"b\": 1}`"
  answer: 1
  explain: "dumps writes JSON: double quotes, true and null, keeping the order of the keys."
- q: "Which is valid JSON?"
  options:
    - "`{'a': 1}`"
    - "`{\"a\": 1}`"
    - "`{\"a\": 1,}`"
  answer: 1
  explain: "JSON needs double quotes, and does not allow a comma after the last item."
- q: "What is the difference between `json.load` and `json.loads`?"
  options:
    - "load reads from a file object; loads reads from a string"
    - "loads is faster"
    - "There is no difference"
  answer: 0
  explain: "The s in loads and dumps stands for string."
- q: "Only some departures have a `delay`. What is the safe way to read its minutes?"
  options:
    - "`d[\"delay\"][\"minutes\"]`"
    - "`d.get(\"delay\", {}).get(\"minutes\", 0)`"
    - "`d.delay.minutes`"
  answer: 1
  explain: "get with defaults gives 0 when there is no delay, instead of a KeyError."
```

## Key ideas

- **JSON** is the most common format for exchanging data between programs and websites.
- JSON objects become dictionaries, arrays become lists, `true`/`false` become `True`/`False`, and `null` becomes `None`. Unlike CSV, JSON keeps the types.
- `json.loads(text)` and `json.load(f)` read JSON; `json.dumps(data)` and `json.dump(data, f)` write it. `indent=2` makes it readable.
- Read nested JSON one step at a time, and print it first to see its shape.
- Use `.get(key, default)` for fields that may be missing.
- A missing or broken file raises `FileNotFoundError` or `json.JSONDecodeError`: catch them and use defaults.

## New words

- **JSON (JavaScript Object Notation)**: a text format for data, made of objects, arrays, strings, numbers, `true`, `false` and `null`.
- **Server**: a computer that other programs connect to over the internet to get or send data.
- **Object / array (in JSON)**: what Python calls a dictionary / a list.
- **null**: JSON's word for "no value"; Python's `None`.
- **JSONDecodeError**: the error when text is not valid JSON.
- **Serialise**: to turn data into text (or bytes) so it can be saved or sent; `json.dumps` serialises to JSON.
