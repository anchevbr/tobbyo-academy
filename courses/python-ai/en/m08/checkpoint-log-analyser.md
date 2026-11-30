---
title: "Checkpoint: log analyser"
status: published
description: "Module 8 checkpoint: parse a web server log, skip malformed lines, summarise traffic, errors and slow requests, and write the results as a JSON report."
objectives:
  - "Parse a real-world text format line by line, robustly"
  - "Aggregate data with dictionaries and sorting"
  - "Produce a machine-readable JSON report and a human-readable summary"
---
Every web server writes a **log**: one line per request, recording when it arrived, what was asked for, how it ended and how long it took. When a site is slow or failing, the log is the first place engineers look. You will write the tool they use.

The log you will analyse comes from a fictional small website. Each line looks like this:

```text
2026-11-28T09:14:03 GET /en/academy/ 200 48ms
```

the time, the HTTP method, the path, the **status code** and the **duration**. Status codes are grouped by their first digit: `2xx` success, `3xx` redirect, `4xx` client error (such as 404 Not Found), `5xx` server error.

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
    - "The requested page was not found: a client error"
    - "The request succeeded"
  answer: 1
  explain: "4xx codes are client errors; 404 is Not Found. 5xx are server errors."
- q: "Why write the report as JSON as well as printing it?"
  options:
    - "JSON is shorter"
    - "Other programs (dashboards, alerts) can read JSON reliably; printed text is for people"
    - "print cannot show numbers"
  answer: 1
  explain: "A structured format lets the next tool in the chain use your results."
```

## Module complete

You can now read and write text, CSV and JSON files, and build robust tools that turn messy real-world data into clean summaries. Next, you will explore the treasure chest that comes with every Python installation: the **standard library**.
