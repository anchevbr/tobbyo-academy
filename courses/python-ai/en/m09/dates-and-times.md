---
title: Dates and times
status: published
description: Represent dates and times with datetime, calculate with timedelta, parse and format them, and handle time zones without being caught out.
objectives:
  - "Create dates and datetimes, and get today's date"
  - "Calculate durations and future dates with timedelta"
  - "Parse and format dates, and work with time-zone-aware datetimes"
---
Dates look simple and are not: months have different lengths, years may be leap years, clocks change for summer time, and "03/04/2026" means March in some countries and April in others. The `datetime` module handles the rules so you do not have to.

## Dates and datetimes

```python run
from datetime import date, datetime

launch = date(2026, 11, 29)
print(launch, launch.year, launch.month, launch.day)
print(launch.weekday())          # Monday is 0, Sunday is 6
print(launch.isoformat())

meeting = datetime(2026, 12, 3, 14, 30)
print(meeting, meeting.hour, meeting.minute)
print(date.today())              # today's date on this computer
```

A `date` is a calendar day; a `datetime` is a moment: a day plus a time.

## Calculating with timedelta

A `timedelta` is a duration. Adding one to a date gives another date, with the calendar rules applied for you:

```python run
from datetime import date, datetime, timedelta

start = date(2026, 2, 20)
print(start + timedelta(days=10))           # crosses the end of February correctly
print(date(2028, 2, 28) + timedelta(days=1))  # 2028 is a leap year

loan_due = date(2026, 12, 1)
returned = date(2026, 12, 9)
late = returned - loan_due                   # subtracting dates gives a timedelta
print(late, late.days)

shift = datetime(2026, 11, 29, 22, 0) - datetime(2026, 11, 29, 14, 30)
print(shift, shift.total_seconds() / 3600, "hours")
```

There is no `timedelta(months=1)`, because "one month later" is ambiguous (what is one month after 31 January?). For months, build the new date explicitly and decide what should happen at the end of a month.

## Formatting and parsing

`strftime` ("string format time") turns a date into text; `strptime` ("string parse time") reads text into a datetime. Both use the same codes:

```python run
from datetime import datetime

moment = datetime(2026, 11, 29, 9, 5)
print(moment.strftime("%d/%m/%Y %H:%M"))        # 29/11/2026 09:05
print(moment.strftime("%A %d %B %Y"))           # Sunday 29 November 2026

parsed = datetime.strptime("03/12/2026 14:30", "%d/%m/%Y %H:%M")
print(parsed)
print(datetime.fromisoformat("2026-11-28T09:14:03"))
```

| Code | Meaning | Example |
|---|---|---|
| `%Y` | year | 2026 |
| `%m` | month, two digits | 11 |
| `%d` | day, two digits | 29 |
| `%H` | hour, 24-hour clock | 09 |
| `%M` | minute | 05 |
| `%A`, `%B` | weekday and month names | Sunday, November |

Whenever you store or exchange dates, use the **ISO 8601** format, `2026-11-29` and `2026-11-29T09:05:00`. It is unambiguous, and it sorts correctly as plain text.

## Time zones

A datetime without time-zone information is **naive**: "09:00" but where? Once your data crosses borders, or summer time, use **aware** datetimes that carry their offset from UTC:

```python run
from datetime import datetime, timezone, timedelta

athens_winter = timezone(timedelta(hours=2))
departure = datetime(2026, 11, 29, 9, 0, tzinfo=athens_winter)
print(departure.isoformat())
print(departure.astimezone(timezone.utc))      # the same moment in UTC
```

A good rule for software: **store times in UTC, convert to local time only to display them.** On your own computer, the `zoneinfo` module knows the real rules for every place, including summer-time changes: `ZoneInfo("Europe/Athens")`.

````exercise
title: Days until the deadline
prompt: |
  Write `days_until(deadline, today)`, where both are ISO date strings such as `"2026-12-24"`. It returns a message:

  - `"N days left"` when the deadline is in the future (`"1 day left"` for one),
  - `"Due today"` on the day,
  - `"N days late"` afterwards (`"1 day late"` for one).

  Use `date.fromisoformat` and date subtraction.
starter: |
  from datetime import date

  def days_until(deadline, today):
      pass
solution: |
  from datetime import date

  def days_until(deadline, today):
      delta = (date.fromisoformat(deadline) - date.fromisoformat(today)).days
      if delta == 0:
          return "Due today"
      n = abs(delta)
      unit = "day" if n == 1 else "days"
      return f"{n} {unit} left" if delta > 0 else f"{n} {unit} late"
tests: |
  cases = [("2026-12-24", "2026-11-29", "25 days left"), ("2026-12-01", "2026-11-30", "1 day left"),
           ("2026-11-29", "2026-11-29", "Due today"), ("2026-11-28", "2026-11-29", "1 day late"),
           ("2026-02-27", "2026-03-02", "3 days late"), ("2028-03-01", "2028-02-28", "2 days left")]
  for deadline, today, want in cases:
      got = days_until(deadline, today)
      check(got == want, "days_until({!r}, {!r}) should be {!r}, got {!r}".format(deadline, today, want, got))
hints:
  - "`(date.fromisoformat(deadline) - date.fromisoformat(today)).days` is the number of days left (negative when late)."
  - "Use `abs()` for the number, and pick \"day\" or \"days\"."
````

````exercise
title: Shift hours
prompt: |
  `shifts.txt` lists work shifts as `name start end`, with times in ISO format. Some shifts cross midnight. Total the hours per person and print them in alphabetical order, with one decimal:

  ```text
  Eleni: 15.5 h
  Marco: 16.0 h
  ```
files:
  shifts.txt: |
    Eleni 2026-11-27T08:00 2026-11-27T16:30
    Marco 2026-11-27T22:00 2026-11-28T06:00
    Eleni 2026-11-28T09:00 2026-11-28T16:00
    Marco 2026-11-28T22:00 2026-11-29T06:00
starter: |
  from datetime import datetime
solution: |
  from datetime import datetime

  hours = {}
  with open("shifts.txt", encoding="utf-8") as f:
      for line in f:
          if not line.strip():
              continue
          name, start, end = line.split()
          length = datetime.fromisoformat(end) - datetime.fromisoformat(start)
          hours[name] = hours.get(name, 0) + length.total_seconds() / 3600
  for name in sorted(hours):
      print(f"{name}: {hours[name]:.1f} h")
tests: |
  check(output_lines == ["Eleni: 15.5 h", "Marco: 16.0 h"], "The output should be: Eleni: 15.5 h / Marco: 16.0 h")
  check("fromisoformat" in source or "strptime" in source, "Parse the times with datetime, rather than doing arithmetic on the text.")
hints:
  - "`datetime.fromisoformat(end) - datetime.fromisoformat(start)` is a timedelta, even across midnight."
  - "`.total_seconds() / 3600` converts it to hours."
````

```quiz
- q: "What is `date(2026, 1, 31) + timedelta(days=1)`?"
  options:
    - "`2026-01-32`"
    - "`2026-02-01`"
    - "An error"
  answer: 1
  explain: "timedelta arithmetic applies the calendar rules."
- q: "Which format is the safest for storing dates?"
  options:
    - "`03/04/2026`"
    - "`2026-04-03` (ISO 8601)"
    - "`April 3rd`"
  answer: 1
  explain: "ISO 8601 is unambiguous and sorts correctly as text."
- q: "What is a good rule for storing times in software?"
  options:
    - "Store local time without a zone"
    - "Store UTC, and convert to local time only for display"
    - "Store the time as text in the user's language"
  answer: 1
  explain: "UTC has no summer-time jumps; convert at the edges."
```

## Key ideas

- `date` for days, `datetime` for moments, `timedelta` for durations; subtracting gives a timedelta.
- `strftime` formats, `strptime` parses; prefer ISO 8601 (`fromisoformat`, `isoformat`).
- There is no "month" timedelta: decide month logic explicitly.
- Use aware datetimes across zones; store UTC, display local.
