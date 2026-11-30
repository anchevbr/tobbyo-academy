---
title: "Checkpoint: log analyser"
status: published
description: "Module 8 checkpoint: read a web server's log, skip broken lines, sum up the traffic, errors and slow requests, and write the results as a JSON report."
objectives:
  - "Read a real-world text format line by line, and skip broken lines safely"
  - "Count and group data with dictionaries, and sort it"
  - "Write a JSON report for other programs, and a short summary for people"
---
Every time someone visits a website, the computer that serves it, the **web server**, writes one line in a file called a **log**: when the request arrived, what was asked for, how it ended, and how long it took. A busy website writes millions of lines a day. When a site is slow or broken, the log is the first place engineers look. In this checkpoint, you will write the tool they use to make sense of it.

This checkpoint uses the whole of Module 8, and much more: reading a file line by line, splitting lines into fields, skipping bad lines, counting and grouping with dictionaries, sorting with a key, and writing JSON.

## The log format

Each line of the log looks like this:

```text
2026-11-28T09:14:03 GET /en/academy/ 200 48ms
```

It has five fields, separated by spaces:

| Field | Example | Meaning |
|---|---|---|
| time | `2026-11-28T09:14:03` | the date, a `T`, then the time: 9:14 and 3 seconds |
| method | `GET` | what kind of request: `GET` asks for a page, `POST` sends data |
| path | `/en/academy/` | which page was asked for |
| status | `200` | how the request ended, as a three-digit code |
| duration | `48ms` | how long it took, in milliseconds (thousandths of a second) |

The **status code** says how a request ended. They are grouped by their first digit:

| Group | Meaning | Example |
|---|---|---|
| `2xx` | success | 200 OK, 201 Created |
| `3xx` | the page has moved: look somewhere else | 301 Moved, 304 Not Modified |
| `4xx` | the visitor asked for something wrong | 404 Not Found |
| `5xx` | the server itself failed | 500 Internal Server Error |

A neat trick for the group: `code // 100` gives the first digit. 404 // 100 is 4, so the group is `"4xx"`.

The hour of a request is inside the time field. Remember slicing from Module 2: in `"2026-11-28T09:14:03"`, the hour is at positions 11 and 12, so `time[11:13]` is `"09"`.

## Broken lines

Real logs are messy. A line may be cut off when the server crashes, or contain nonsense. The analyser must **skip** those lines and count them, without stopping. A line is valid only if:

1. it has exactly **5** fields;
2. the status is exactly **3 digits**;
3. the duration is a whole number followed by `ms`, like `48ms`.

Blank lines are simply ignored: they are neither valid nor broken.

A good plan is to put all these checks in one function, `parse(line)`, which returns the five fields (with the status and duration as numbers) for a valid line, and `None` for a broken one. Then the main loop stays simple: "parse the line; if it is `None`, count it as broken; otherwise, use it".

## Warm-up: read one line

```exercise
title: Parse one log line
prompt: |
  Write `parse(line)`. For a valid log line, it returns a tuple of five values: the time, the method, the path, the status as an `int`, and the duration in milliseconds as an `int`. For a broken line, it returns `None`.

  - `parse("2026-11-28T09:14:03 GET /en/ 200 48ms")` → `("2026-11-28T09:14:03", "GET", "/en/", 200, 48)`
  - `parse("this line was cut off")` → `None` (not 5 fields)
  - `parse("2026-11-28T10:30:00 GET /en/ 200 fastms")` → `None` (the duration is not a number)
starter: |
  def parse(line):
      pass
solution: |
  def parse(line):
      """Return (time, method, path, status, ms) for a valid log line, or None."""
      fields = line.split()
      if len(fields) != 5:
          return None
      time, method, path, code, duration = fields
      if not (len(code) == 3 and code.isdigit()):
          return None
      if not (duration.endswith("ms") and duration[:-2].isdigit()):
          return None
      return time, method, path, int(code), int(duration[:-2])
tests: |
  check(parse("2026-11-28T09:14:03 GET /en/ 200 48ms") == ("2026-11-28T09:14:03", "GET", "/en/", 200, 48), "A valid line should give ('2026-11-28T09:14:03', 'GET', '/en/', 200, 48).")
  check(parse("2026-11-28T09:14:03 GET /en/ 200 48ms\n") == ("2026-11-28T09:14:03", "GET", "/en/", 200, 48), "A line with a newline at the end should work too.")
  for bad in ["this line was cut off", "2026-11-28T10:30:00 GET /en/ 200 fastms", "2026-11-28T10:30:00 GET /en/ 20 48ms", "2026-11-28T10:30:00 GET /en/ 2000 48ms", "2026-11-28T10:30:00 GET /en/ abc 48ms", "2026-11-28T10:30:00 GET /en/ 200 48", "a b c d e f", ""]:
      check(parse(bad) is None, "parse({!r}) should return None.".format(bad))
hints:
  - "fields = line.split() handles the spaces and the newline. Check len(fields) == 5 first."
  - "The status must be 3 characters long and all digits: len(code) == 3 and code.isdigit()."
  - "The duration must end with ms, and the part before it, duration[:-2], must be all digits."
```

## The analyser

````exercise
title: Analyse the access log
checkpoint: true
prompt: |
  Read `access.log` and write `summary.json` with exactly these keys:

  - `"requests"`: the number of valid lines;
  - `"malformed"`: the number of lines skipped. A line is valid only if it has exactly 5 fields separated by whitespace, the status is 3 digits, and the duration is a whole number followed by `ms`. Blank lines are ignored entirely (neither valid nor malformed);
  - `"status"`: counts for `"2xx"`, `"3xx"`, `"4xx"` and `"5xx"` (all four keys, even when 0);
  - `"top_paths"`: the 3 most requested paths as `[path, count]` pairs, most requested first, ties in alphabetical order of path;
  - `"slowest"`: `{"path": ..., "ms": ...}` for the request with the longest duration (the first one, if there is a tie);
  - `"errors_by_hour"`: for `5xx` responses only, the number per hour, with the two-digit hour as the key, such as `{"09": 1}`.

  Then print a short summary. Its first line must be `Requests: N (M malformed lines skipped)`; the rest is up to you.
files:
  access.log: |
    2026-11-28T09:14:03 GET /en/ 200 31ms
    2026-11-28T09:14:05 GET /en/academy/ 200 48ms
    2026-11-28T09:15:40 GET /favicon.ico 200 2ms
    2026-11-28T09:16:12 POST /api/enquiries 201 140ms
    2026-11-28T09:16:59 GET /en/old-page/ 301 3ms
    2026-11-28T09:20:31 GET /en/academy/python-ai/ 200 912ms
    2026-11-28T09:21:02 GET /wp-login.php 404 4ms
    this line was cut off by a crash
    2026-11-28T09:40:18 POST /api/enquiries 500 2310ms

    2026-11-28T10:02:47 GET /en/ 200 27ms
    2026-11-28T10:03:15 GET /en/academy/ 200 51ms
    2026-11-28T10:03:16 GET /en/academy/ 200 44ms
    2026-11-28T10:10:09 GET /.env 404 3ms
    2026-11-28T10:12:33 GET /en/ 200 29ms
    2026-11-28T10:30:00 GET /en/contact/ 200 fastms
    2026-11-28T10:31:47 POST /api/enquiries 503 15ms
    2026-11-28T10:44:20 GET /en/ 200 30ms
    2026-11-28T11:05:58 GET /en/academy/ 200 47ms
    2026-11-28T11:06:30 GET /en/ 304 5ms
    2026-11-28T11:07:01 GET /en/products/ 200 38ms
    2026-11-28T11:07:44 GET /robots.txt 404 2ms
    2026-11-28T11:09:13 GET /en/ 200 25ms
starter: |
  import json

  with open("access.log", encoding="utf-8") as f:
      for line in f:
          fields = line.split()
solution: |
  import json

  requests = malformed = 0
  status = {"2xx": 0, "3xx": 0, "4xx": 0, "5xx": 0}
  paths = {}
  slowest = None
  errors_by_hour = {}

  def parse(line):
      """Return (time, method, path, status, ms) or None if the line is malformed."""
      fields = line.split()
      if len(fields) != 5:
          return None
      time, method, path, code, duration = fields
      if not (len(code) == 3 and code.isdigit()):
          return None
      if not (duration.endswith("ms") and duration[:-2].isdigit()):
          return None
      return time, method, path, int(code), int(duration[:-2])

  with open("access.log", encoding="utf-8") as f:
      for line in f:
          if not line.strip():
              continue
          record = parse(line)
          if record is None:
              malformed += 1
              continue
          time, method, path, code, ms = record
          requests += 1
          status[f"{code // 100}xx"] += 1
          paths[path] = paths.get(path, 0) + 1
          if slowest is None or ms > slowest["ms"]:
              slowest = {"path": path, "ms": ms}
          if code >= 500:
              hour = time[11:13]
              errors_by_hour[hour] = errors_by_hour.get(hour, 0) + 1

  top_paths = sorted(paths.items(), key=lambda pair: (-pair[1], pair[0]))[:3]
  summary = {
      "requests": requests,
      "malformed": malformed,
      "status": status,
      "top_paths": [[p, n] for p, n in top_paths],
      "slowest": slowest,
      "errors_by_hour": errors_by_hour,
  }
  with open("summary.json", "w", encoding="utf-8") as f:
      json.dump(summary, f, indent=2)

  print(f"Requests: {requests} ({malformed} malformed lines skipped)")
  print("  ".join(f"{k}: {v}" for k, v in status.items()))
  print("Top paths:", ", ".join(f"{p} ({n})" for p, n in top_paths))
  print(f"Slowest: {slowest['path']} ({slowest['ms']} ms)")
tests: |
  import json
  try:
      with open("summary.json", encoding="utf-8") as f:
          s = json.load(f)
  except FileNotFoundError:
      s = None
  check(isinstance(s, dict), "Write the report to summary.json with json.dump.")
  check(set(s) == {"requests", "malformed", "status", "top_paths", "slowest", "errors_by_hour"}, "summary.json should have exactly the keys requests, malformed, status, top_paths, slowest, errors_by_hour.")
  check(s["requests"] == 20, "There are 20 valid requests (got {}).".format(s["requests"]))
  check(s["malformed"] == 2, "There are 2 malformed lines: the cut-off line and the one with 'fastms'. Blank lines do not count (got {}).".format(s["malformed"]))
  check(s["status"] == {"2xx": 13, "3xx": 2, "4xx": 3, "5xx": 2}, "status should be {{'2xx': 13, '3xx': 2, '4xx': 3, '5xx': 2}}, got {}".format(s["status"]))
  check(s["top_paths"] == [["/en/", 6], ["/en/academy/", 4], ["/api/enquiries", 3]], "top_paths should be [['/en/', 6], ['/en/academy/', 4], ['/api/enquiries', 3]], got {}".format(s["top_paths"]))
  check(s["slowest"] == {"path": "/api/enquiries", "ms": 2310}, "The slowest request is the failed enquiry: 2310 ms.")
  check(s["errors_by_hour"] == {"09": 1, "10": 1}, "errors_by_hour should be {{'09': 1, '10': 1}}, got {}".format(s["errors_by_hour"]))
  check(output_lines[0] == "Requests: 20 (2 malformed lines skipped)", "The first printed line should be: Requests: 20 (2 malformed lines skipped)")
hints:
  - "Write a `parse(line)` function that returns the five fields (with status and duration as int) or None for a malformed line."
  - "Skip blank lines before parsing: `if not line.strip(): continue`."
  - "The status class is `f\"{code // 100}xx\"`."
  - "Top paths: `sorted(paths.items(), key=lambda pair: (-pair[1], pair[0]))[:3]`."
  - "The hour is `time[11:13]` in a timestamp like 2026-11-28T09:14:03."
````

```quiz
- q: "What does a 404 status code mean?"
  options:
    - "The server crashed"
    - "The page that was asked for was not found: the visitor's mistake"
    - "The request succeeded"
  answer: 1
  explain: "4xx codes mean the request was wrong; 404 is Not Found. 5xx codes mean the server failed."
- q: "What is `503 // 100`, and which group is that?"
  options:
    - "5, the 5xx group"
    - "5.03, the 5xx group"
    - "3, the 3xx group"
  answer: 0
  explain: "Whole-number division by 100 gives the first digit of a three-digit code."
- q: "Why does `parse` return `None` for a broken line, instead of raising an error?"
  options:
    - "So that the main loop can simply count it and carry on"
    - "Because None is faster"
    - "Because broken lines cannot be read"
  answer: 0
  explain: "One broken line should not stop the analysis of thousands of good ones."
- q: "Why write the report as JSON as well as printing it?"
  options:
    - "JSON is shorter"
    - "Other programs, like dashboards and alarms, can read JSON reliably; printed text is for people"
    - "print cannot show numbers"
  answer: 1
  explain: "A structured format lets the next program use your results."
```

## Module complete

Your programs can now remember. They can read and write text files, turn lines into data, and work with CSV and JSON, the formats that most real data comes in. And they can survive the messy, broken data of the real world, which is where most programs live.

Next, you will open a treasure chest that comes with every copy of Python: the **standard library**, hundreds of ready-made modules for maths, chance, dates and times, counting, and much more.
