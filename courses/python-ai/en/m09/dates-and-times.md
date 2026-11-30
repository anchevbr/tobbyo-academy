---
title: Dates and times
status: published
description: Work with calendars and clocks using the datetime module - make dates and times, add and subtract days with timedelta, count the days between dates, and read and write dates in the safe ISO format.
objectives:
  - "Make dates, times and datetimes, and read their parts"
  - "Add and subtract days and hours with timedelta, letting Python handle the calendar"
  - "Find the number of days or hours between two dates or times"
  - "Read and write dates in the ISO format, and format them for people with strftime"
  - "Explain why ISO dates and UTC are the safe choices for storing times"
---
How many days are left until your birthday? What day of the week will the 1st of January be next year? If a library book is borrowed today for three weeks, when is it due back?

These questions sound easy, but calendars are full of traps. Months have 28, 29, 30 or 31 days. Leap years add a 29th of February, except in some years (you worked out the rule in Module 3). Hours roll over at 24, minutes at 60. Doing this arithmetic yourself is a classic source of bugs.

The good news: you never have to. Python's **datetime** module knows all the rules of the calendar and the clock. In this lesson, you will learn to let it do the work.

## Dates

A **date** is a day on the calendar: a year, a month and a day.

```python run
from datetime import date

birthday = date(2026, 12, 25)
print(birthday)
print(birthday.year, birthday.month, birthday.day)
print(birthday.weekday())
print(date.today())
```

`date(2026, 12, 25)` makes the 25th of December 2026. Notice the order: **year, month, day**, from the biggest unit to the smallest. When printed, it shows as `2026-12-25`, in the same order.

`.weekday()` gives the day of the week as a number: 0 for Monday, 1 for Tuesday, up to 6 for Sunday. And `date.today()` gives today's date, from the computer's clock.

## Adding and subtracting: timedelta

A **timedelta** is a **length of time**: a number of days, hours, minutes or seconds. ("Delta" is a word mathematicians use for "difference".) Add one to a date, and Python moves forward on the calendar, following all its rules:

```python run
from datetime import date, timedelta

borrowed = date(2026, 11, 20)
due = borrowed + timedelta(weeks=3)
print(due)

print(date(2026, 1, 31) + timedelta(days=1))
print(date(2026, 2, 27) + timedelta(days=2))
print(date(2028, 2, 27) + timedelta(days=2))
print(date(2026, 12, 31) + timedelta(days=1))
```

Look at what Python did by itself: the day after the 31st of January is the 1st of **February**. Two days after the 27th of February 2026 is the 1st of **March**, because 2026 is not a leap year; but in 2028, which is a leap year, it is the **29th of February**. And the day after New Year's Eve is in the next **year**. You did not have to write a single `if` about months or leap years.

## How many days between?

Subtract one date from another, and you get a **timedelta**. Its `.days` is the number of days between them:

```python run
from datetime import date

today = date(2026, 11, 30)
birthday = date(2026, 12, 25)
gap = birthday - today
print(gap)
print(gap.days)
```

25 days to go. If the second date is earlier than the first, the number of days is **negative**, which is a neat way to tell whether a deadline has passed.

Here is a classic question: how many days old are you? (Using a made-up birthday.)

```python run
from datetime import date

born = date(2014, 6, 15)
today = date(2026, 11, 30)
age_days = (today - born).days
print(f"{age_days} days old")
print(f"About {age_days // 365} years")
```

`// 365` gives a rough number of years. (To get the exact age, you would compare the month and day as well, because of leap years.)

## Times and datetimes

A **datetime** is a date **and** a time together: a moment, like "the 3rd of December 2026 at 14:30".

```python run
from datetime import datetime, timedelta

start = datetime(2026, 12, 3, 14, 30)
print(start)
print(start.hour, start.minute)

end = start + timedelta(hours=2, minutes=45)
print(end)

late_shift = datetime(2026, 12, 3, 22, 0)
print(late_shift + timedelta(hours=8))
```

The arguments go from the biggest unit to the smallest: year, month, day, hour, minute (and seconds, if you need them). Adding 8 hours to 22:00 moves to 06:00 on the **next day**: the datetime handles midnight for you too.

The difference between two datetimes is again a timedelta. To get the length in hours or minutes, use `.total_seconds()` and divide:

```python run
from datetime import datetime

start = datetime(2026, 12, 3, 22, 0)
end = datetime(2026, 12, 4, 6, 30)
length = end - start
print(length)
print(length.total_seconds() / 3600, "hours")
print(length.total_seconds() / 60, "minutes")
```

There are 3,600 seconds in an hour (60 minutes × 60 seconds), so dividing the seconds by 3,600 gives hours: 8.5.

## The ISO format: dates as text

Dates are often stored in files as text. But "03/04/2026" is a trap: in the United States it means the 4th of March, while in most of the world it means the 3rd of April! To avoid this, there is an international standard called **ISO 8601**: year, month, day, with hyphens, and the time after a `T`:

```text
2026-04-03
2026-04-03T14:30:00
```

There is only one way to read it, anywhere in the world. And it has a lovely bonus: ISO dates sort correctly as plain text, because the biggest unit comes first.

Python reads and writes ISO dates directly:

```python run
from datetime import date, datetime

d = date.fromisoformat("2026-12-25")
t = datetime.fromisoformat("2026-12-03T14:30")
print(d.weekday())
print(t.hour)
print(d.isoformat())
```

`fromisoformat` turns text into a date or datetime; `isoformat()` turns it back into text. Use this format whenever you store dates in files, CSV or JSON.

## Dates for people: strftime

For people, you often want something friendlier, like "Friday 25 December 2026". The method **`strftime`** ("string format time") builds text from a date, using codes that start with `%`:

```python run
from datetime import date

d = date(2026, 12, 25)
print(d.strftime("%A %d %B %Y"))
print(d.strftime("%d/%m/%Y"))
print(d.strftime("%a %d %b"))
```

| Code | Means | Example |
|---|---|---|
| `%Y` | year, 4 digits | 2026 |
| `%m` | month, 2 digits | 12 |
| `%d` | day, 2 digits | 25 |
| `%B` / `%b` | month name / short name | December / Dec |
| `%A` / `%a` | weekday name / short name | Friday / Fri |
| `%H:%M` | hour and minute, 24-hour clock | 14:30 |

`%d` always gives two digits, like `03`. For "3 December" without the zero, you can use the date's `.day` in an f-string instead: `f"{d.day} {d.strftime('%B')}"`.

## Time zones, briefly

When it is noon in London, it is evening in Tokyo and early morning in New York. A time on its own, like "14:30", does not say **where** it is 14:30. For programs used around the world, the safe rule is: **store times in UTC** (Coordinated Universal Time, the world's reference clock), and convert to each person's local time only when you show it. Python can do this with the `zoneinfo` module, but for this course, plain dates and times are enough.

## Common mistakes

**Doing calendar arithmetic yourself.** Adding 1 to the day number breaks at the end of a month. Use `timedelta`.

**The wrong order of arguments.** It is `date(year, month, day)`, not day first.

**Storing dates like `03/04/2026`.** It means different dates in different countries. Store ISO dates: `2026-04-03`.

**Forgetting `.days` or `.total_seconds()`.** The difference between dates is a timedelta, not a number.

**Comparing a date with text.** `date(2026, 12, 25) == "2026-12-25"` is `False`. Convert the text with `fromisoformat` first.

## Your turn

```exercise
title: When is it due?
prompt: |
  Write `due_date(borrowed, weeks)`, where `borrowed` is an ISO date string like `"2026-11-20"`. It returns the date when the book is due back, `weeks` weeks later, as an ISO string.

  - `due_date("2026-11-20", 3)` → `"2026-12-11"`
  - `due_date("2026-12-20", 2)` → `"2027-01-03"`
starter: |
  from datetime import date, timedelta

  def due_date(borrowed, weeks):
      pass
solution: |
  from datetime import date, timedelta

  def due_date(borrowed, weeks):
      """Return the ISO date weeks weeks after the ISO date borrowed."""
      start = date.fromisoformat(borrowed)
      return (start + timedelta(weeks=weeks)).isoformat()
tests: |
  for args, want in [(("2026-11-20", 3), "2026-12-11"), (("2026-12-20", 2), "2027-01-03"), (("2028-02-15", 2), "2028-02-29"), (("2026-02-15", 2), "2026-03-01"), (("2026-01-01", 0), "2026-01-01")]:
      check(due_date(*args) == want, "due_date{} should be {!r}, but it is {!r}.".format(args, want, due_date(*args)))
hints:
  - "date.fromisoformat(borrowed) turns the text into a date."
  - "Add timedelta(weeks=weeks), then turn it back into text with .isoformat()."
```

```exercise
title: Days until the deadline
prompt: |
  Write `days_until(deadline, today)`, where both are ISO date strings such as `"2026-12-24"`. It returns a message:

  - `"N days left"` when the deadline is in the future (`"1 day left"` for one);
  - `"Due today"` on the day;
  - `"N days late"` afterwards (`"1 day late"` for one).

  Use `date.fromisoformat` and subtract the dates.
starter: |
  from datetime import date

  def days_until(deadline, today):
      pass
solution: |
  from datetime import date

  def days_until(deadline, today):
      """Return how many days are left until deadline, or how late it is."""
      delta = (date.fromisoformat(deadline) - date.fromisoformat(today)).days
      if delta == 0:
          return "Due today"
      n = abs(delta)
      unit = "day" if n == 1 else "days"
      if delta > 0:
          return f"{n} {unit} left"
      return f"{n} {unit} late"
tests: |
  cases = [("2026-12-24", "2026-11-29", "25 days left"), ("2026-12-01", "2026-11-30", "1 day left"),
           ("2026-11-29", "2026-11-29", "Due today"), ("2026-11-28", "2026-11-29", "1 day late"),
           ("2026-02-27", "2026-03-02", "3 days late"), ("2028-03-01", "2028-02-28", "2 days left")]
  for deadline, today, want in cases:
      got = days_until(deadline, today)
      check(got == want, "days_until({!r}, {!r}) should be {!r}, but it is {!r}.".format(deadline, today, want, got))
hints:
  - "(date.fromisoformat(deadline) - date.fromisoformat(today)).days is the number of days left (negative when late)."
  - "Use abs() for the number, and choose \"day\" or \"days\"."
```

```exercise
title: Which day of the week?
prompt: |
  Write `weekday_name(iso)`, which returns the name of the day of the week for an ISO date, like `"Friday"`. Use `strftime("%A")`.

  Then print the weekday of the 1st of January 2027: `Friday`
starter: |
  from datetime import date

  def weekday_name(iso):
      pass
solution: |
  from datetime import date

  def weekday_name(iso):
      """Return the weekday name of an ISO date."""
      return date.fromisoformat(iso).strftime("%A")

  print(weekday_name("2027-01-01"))
tests: |
  for iso, want in [("2027-01-01", "Friday"), ("2026-12-25", "Friday"), ("2026-11-30", "Monday"), ("2000-01-01", "Saturday")]:
      check(weekday_name(iso) == want, "weekday_name({!r}) should be {!r}, but it is {!r}.".format(iso, want, weekday_name(iso)))
  check(output.strip() == "Friday", "Print the weekday of 2027-01-01: Friday")
hints:
  - "date.fromisoformat(iso) makes the date."
  - ".strftime(\"%A\") gives the full weekday name."
```

````exercise
title: Shift hours
prompt: |
  `shifts.txt` lists work shifts as `name start end`, with the times in ISO format. Some shifts go past midnight. Add up the hours for each person, and print them in alphabetical order, with one decimal:

  ```text
  Max: 16.0 h
  Nina: 15.5 h
  ```
files:
  shifts.txt: |
    Nina 2026-11-27T08:00 2026-11-27T16:30
    Max 2026-11-27T22:00 2026-11-28T06:00
    Nina 2026-11-28T09:00 2026-11-28T16:00
    Max 2026-11-28T22:00 2026-11-29T06:00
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
  check(output_lines == ["Max: 16.0 h", "Nina: 15.5 h"], "The output should be: Max: 16.0 h / Nina: 15.5 h")
  check("fromisoformat" in source or "strptime" in source, "Read the times with datetime, rather than calculating with the text.")
hints:
  - "datetime.fromisoformat(end) - datetime.fromisoformat(start) is a timedelta, even across midnight."
  - ".total_seconds() / 3600 turns it into hours."
````

```quiz
- q: "What does `print(date(2026, 2, 27) + timedelta(days=2))` show?"
  options:
    - "`2026-02-29`"
    - "`2026-03-01`"
    - "An error"
  answer: 1
  explain: "2026 is not a leap year, so February has 28 days, and two days after the 27th is the 1st of March."
- q: "What do you get when you subtract one date from another?"
  options:
    - "A number"
    - "A timedelta, whose .days is the number of days"
    - "A new date"
  answer: 1
  explain: "The difference between two dates is a length of time: a timedelta."
- q: "Which format is the safest for storing dates?"
  options:
    - "`03/04/2026`"
    - "`2026-04-03` (ISO 8601)"
    - "`April 3rd`"
  answer: 1
  explain: "ISO dates mean the same everywhere, and they sort correctly as text."
- q: "A shift starts at 22:00 and lasts 8 hours. What does adding `timedelta(hours=8)` give?"
  options:
    - "30:00 on the same day"
    - "06:00 on the next day"
    - "An error"
  answer: 1
  explain: "datetime arithmetic rolls over midnight onto the next day."
- q: "What is a good rule for storing times in programs used around the world?"
  options:
    - "Store local time without a zone"
    - "Store UTC, and convert to local time only when showing it"
    - "Store times as text like 2pm"
  answer: 1
  explain: "UTC is the same everywhere; each person sees it converted to their own time zone."
```

## Key ideas

- The **datetime** module knows the rules of the calendar and the clock. Never do date arithmetic by hand.
- `date(year, month, day)` is a day; `datetime(year, month, day, hour, minute)` is a moment.
- A **timedelta** is a length of time. Adding one moves along the calendar; subtracting dates gives one.
- `.days` and `.total_seconds()` turn a timedelta into a number.
- Store dates as **ISO** text (`2026-12-25`) with `isoformat()` and `fromisoformat()`; show them to people with `strftime`.
- For programs used around the world, store times in **UTC**.

## New words

- **datetime**: Python's module for dates and times; also its type for a date with a time.
- **timedelta**: a length of time, such as 3 days or 2 hours.
- **ISO 8601**: the international standard for writing dates and times, year first: `2026-12-25T14:30`.
- **strftime**: a method that turns a date into text, using codes like `%Y` and `%B`.
- **UTC (Coordinated Universal Time)**: the world's reference clock, the same everywhere.
- **Time zone**: a region of the world that uses the same local time.
