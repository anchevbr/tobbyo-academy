---
title: JSON data
status: published
description: Convert Python data to JSON and back, save and load JSON files, navigate nested data from web APIs, and handle invalid JSON.
objectives:
  - "Convert between Python values and JSON text"
  - "Save and load structured data as JSON files"
  - "Navigate nested JSON safely"
---
**JSON** (JavaScript Object Notation) is the language web services speak. When an app fetches the weather, a payment status or a list of trains, the answer almost always arrives as JSON. It also suits configuration files and saved state: this course stores your progress in your browser as JSON.

JSON looks almost exactly like Python's dictionaries and lists:

```text
{"name": "Ada", "scores": [92, 88], "member": true, "nickname": null}
```

## Python ↔ JSON

The `json` module converts in both directions:

```python run
import json

student = {"name": "Ada", "scores": [92, 88], "member": True, "nickname": None}
text = json.dumps(student)          # Python → JSON string ("dump string")
print(text)
back = json.loads(text)             # JSON string → Python ("load string")
print(back["scores"][0], back == student)
```

| Python | JSON |
|---|---|
| `dict` | object `{...}` |
| `list`, `tuple` | array `[...]` |
| `str` | string (always double quotes) |
| `int`, `float` | number |
| `True`, `False` | `true`, `false` |
| `None` | `null` |

Note what JSON does **not** have: tuples come back as lists, dictionary keys are always strings, and sets, dates and your own objects cannot be converted without help.

```python run
import json
print(json.loads(json.dumps({1: (2, 3)})))
```

## Readable output

`indent` formats JSON for humans, and `ensure_ascii=False` keeps non-English letters readable instead of escaping them:

```python run
import json
order = {"customer": "Ελένη", "items": [{"name": "espresso", "qty": 2}], "paid": False}
print(json.dumps(order, indent=2, ensure_ascii=False))
```

## Files

`json.dump` and `json.load` (without the "s") write to and read from files:

```python run
import json

settings = {"theme": "dark", "font_size": 16, "favourites": ["m03", "m07"]}
with open("settings.json", "w", encoding="utf-8") as f:
    json.dump(settings, f, indent=2)

with open("settings.json", encoding="utf-8") as f:
    loaded = json.load(f)
loaded["font_size"] += 2
print(loaded)
```

## Nested data

API responses are often deeply nested. Walk down one level at a time, and use `get` when a field might be missing:

```python run
import json

response = json.loads('''
{"station": "Athens", "departures": [
  {"to": "Patras", "time": "08:15", "platform": 3},
  {"to": "Thessaloniki", "time": "09:00", "delay": {"minutes": 12}},
  {"to": "Volos", "time": "09:40", "platform": 1}
]}
''')
for d in response["departures"]:
    delay = d.get("delay", {}).get("minutes", 0)
    platform = d.get("platform", "tba")
    print(f'{d["time"]} {d["to"]:<13} platform {platform:<4} delay {delay} min')
```

## Invalid JSON

JSON is strict: double quotes only, no trailing commas, no comments. Invalid text raises `json.JSONDecodeError` (a kind of `ValueError`), with the position of the problem:

```python run
import json
try:
    json.loads("{'name': 'Ada',}")
except json.JSONDecodeError as err:
    print("Invalid JSON:", err)
```

````exercise
title: Delayed trains
prompt: |
  `departures.json` holds a list of departures. Some have a `delay` object with `minutes`; others have no delay field at all. Print the departures delayed by **10 minutes or more**, as `HH:MM to Destination (+N min)`, in the order of the file, and finally `N delayed of M`.

  ```text
  09:00 to Thessaloniki (+12 min)
  11:30 to Kalamata (+25 min)
  2 delayed of 5
  ```
files:
  departures.json: |
    {"station": "Athens", "departures": [
      {"to": "Patras", "time": "08:15"},
      {"to": "Thessaloniki", "time": "09:00", "delay": {"minutes": 12, "reason": "signals"}},
      {"to": "Volos", "time": "09:40", "delay": {"minutes": 4}},
      {"to": "Kalamata", "time": "11:30", "delay": {"minutes": 25}},
      {"to": "Chalkida", "time": "12:05"}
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
  check(output_lines == ["09:00 to Thessaloniki (+12 min)", "11:30 to Kalamata (+25 min)", "2 delayed of 5"], "The output should list Thessaloniki and Kalamata, then: 2 delayed of 5")
  check("json.load" in source, "Read the file with json.load.")
hints:
  - "`json.load(f)` gives a dictionary; the list is under `\"departures\"`."
  - "`d.get(\"delay\", {}).get(\"minutes\", 0)` is 0 when there is no delay."
````

````exercise
title: Save and resume progress
prompt: |
  Write two functions for a small learning app:

  - `load_progress(path)` returns the dictionary stored in the JSON file at `path`, or `{"completed": [], "xp": 0}` if the file does not exist **or** does not contain valid JSON.
  - `complete(path, lesson, xp)` loads the progress, adds `lesson` to `completed` (only once, even if called again) and adds `xp` to the total the first time only, saves it back with `json.dump`, and returns the new dictionary.

  The provided `progress.json` is corrupted on purpose.
files:
  progress.json: "{\"completed\": [\"m01\",], \"xp\": 30"
starter: |
  import json
solution: |
  import json

  def load_progress(path):
      try:
          with open(path, encoding="utf-8") as f:
              return json.load(f)
      except (FileNotFoundError, json.JSONDecodeError):
          return {"completed": [], "xp": 0}

  def complete(path, lesson, xp):
      progress = load_progress(path)
      if lesson not in progress["completed"]:
          progress["completed"].append(lesson)
          progress["xp"] += xp
      with open(path, "w", encoding="utf-8") as f:
          json.dump(progress, f)
      return progress
tests: |
  import json, os
  check(load_progress("progress.json") == {"completed": [], "xp": 0}, "Corrupted JSON should give the default progress.")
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
  - "Catch both `FileNotFoundError` and `json.JSONDecodeError` in load_progress: `except (FileNotFoundError, json.JSONDecodeError):`."
  - "In complete, only change anything if `lesson not in progress[\"completed\"]`; then save with `json.dump`."
````

```quiz
- q: "What does `json.loads('[1, true, null]')` return?"
  options:
    - "`[1, True, None]`"
    - "`[1, \"true\", \"null\"]`"
    - "An error"
  answer: 0
  explain: "true and null become Python's True and None."
- q: "You save `{\"point\": (2, 3)}` as JSON and load it back. What is the point?"
  options:
    - "`(2, 3)`"
    - "`[2, 3]`"
    - "An error"
  answer: 1
  explain: "JSON has arrays, not tuples, so tuples come back as lists."
- q: "Which is valid JSON?"
  options:
    - "`{'a': 1}`"
    - "`{\"a\": 1,}`"
    - "`{\"a\": 1}`"
  answer: 2
  explain: "JSON requires double quotes and forbids trailing commas."
```

## Key ideas

- `json.dumps` / `json.loads` convert to and from strings; `json.dump` / `json.load` use files.
- Objects ↔ dicts, arrays ↔ lists, `true`/`false`/`null` ↔ `True`/`False`/`None`.
- Use `indent=2` (and `ensure_ascii=False`) for readable files.
- Navigate nested data with `get` defaults; catch `json.JSONDecodeError` for bad input.
