---
title: "Checkpoint: sensor data"
status: published
packages: [numpy]
description: "Module 13 checkpoint: load a week of readings from three temperature sensors, clean the impossible values, find the faulty sensor, and summarise the week with vectorised NumPy."
objectives:
  - "Load a CSV file into a NumPy array, with missing values as NaN"
  - "Clean data with masks, and summarise it with nan-aware functions"
  - "Use a three-dimensional shape to move between hours, days and sensors"
  - "Answer real questions about data without a single loop"
---
A school has put three temperature sensors on its roof, called `s1`, `s2` and `s3`. They measure the temperature every hour, day and night. After one week, the science teacher thinks one of the sensors is faulty: its numbers look odd. Your job is to be the data detective. Load the readings, clean out the impossible values, find the faulty sensor, and summarise the week, all with NumPy and without a single loop over the readings.

## The data

The file `sensors.csv` has a header line and then 168 rows: 7 days × 24 hours. Each row has a timestamp and one reading per sensor:

```text
timestamp,s1,s2,s3
2026-11-23T00:00,8.4,8.7,9.0
2026-11-23T01:00,7.9,8.7,7.3
...
2026-11-23T13:00,18.2,18.7,-999.0
...
2026-11-24T06:00,,9.9,9.0
```

Three kinds of problems are hiding in it:

- **Empty fields**: a reading that never arrived (`,,`).
- **Error codes**: when a sensor fails, it writes `-999.0`. That is not a temperature, it is a sensor saying "I am broken".
- **Impossible spikes**: a few readings such as `88.5` °C. The school roof is not that hot!

Your rule for "impossible": anything below −40 °C or above 60 °C. Those values become `np.nan`, so they are treated as missing, not as real temperatures.

## Loading a CSV file with NumPy

In Module 8 you read CSV files with the `csv` module, row by row. NumPy can load a whole file of numbers in one line, with `np.genfromtxt`. It turns empty fields into `nan` automatically:

```text
data = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=(1, 2, 3))
stamps = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=0, dtype=str)
```

- `delimiter=","` says the values are separated by commas.
- `skip_header=1` skips the first line, the column names.
- `usecols=(1, 2, 3)` takes only columns 1, 2 and 3: the three sensors, as floats.
- The second line loads column 0, the timestamps, as text (`dtype=str`).

## Days, hours and sensors

`data` has shape (168, 3): 168 hours, 3 sensors. But the questions are about **days**. Because the rows are in order, hour after hour, with exactly 24 per day, we can reshape:

```text
data.reshape(7, 24, 3)
```

Think of a notebook with **7 pages**, one per day. Each page is a table with **24 rows** (the hours) and **3 columns** (the sensors). Now "the average of each sensor on each day" means squashing the 24 hours on every page into one number: the mean along **axis 1**, the hours. The result has shape (7, 3): one row per day, one column per sensor.

| Shape | Axis 0 | Axis 1 | Axis 2 |
|---|---|---|---|
| (7, 24, 3) | days | hours | sensors |

The axis you name disappears, as always: `axis=1` removes the hours and leaves days × sensors.

## Warm-up 1: load and clean

```exercise
title: Load and clean a small file
prompt: |
  `mini.csv` holds four hours of readings from two sensors. Load the two sensor columns with `np.genfromtxt`, then:

  - `data`: a `(4, 2)` float array, with every value below −40 or above 60 replaced by `np.nan`;
  - `missing`: the number of NaN values per sensor (an array of 2 counts);
  - `means`: the mean of each sensor, ignoring NaN, rounded to 2 decimals.

  Print `missing` and `means`: `[1 1]` then `[7.93 8.13]`
files:
  mini.csv: |
    timestamp,s1,s2
    2026-11-23T00:00,8.4,8.7
    2026-11-23T01:00,,8.5
    2026-11-23T02:00,7.9,-999.0
    2026-11-23T03:00,7.5,7.2
starter: |
  import numpy as np
solution: |
  import numpy as np

  data = np.genfromtxt("mini.csv", delimiter=",", skip_header=1, usecols=(1, 2))
  data[(data < -40) | (data > 60)] = np.nan
  missing = np.isnan(data).sum(axis=0)
  means = np.round(np.nanmean(data, axis=0), 2)
  print(missing)
  print(means)
tests: |
  import numpy as np
  check(defined("data") and isinstance(data, np.ndarray) and data.shape == (4, 2), "data should be a (4, 2) array: load columns 1 and 2.")
  check(np.isnan(data[1, 0]) and np.isnan(data[2, 1]) and np.isnan(data).sum() == 2, "data should have NaN for the empty field and for -999.0, and nowhere else.")
  check(defined("missing") and list(np.asarray(missing)) == [1, 1], "missing should be [1, 1].")
  check(defined("means") and np.allclose(means, [7.93, 8.13]), "means should be [7.93, 8.13].")
  check(output_lines == ["[1 1]", "[7.93 8.13]"], "Print missing, then means.")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "np.genfromtxt(\"mini.csv\", delimiter=\",\", skip_header=1, usecols=(1, 2)) loads the two sensors; the empty field becomes nan."
  - "data[(data < -40) | (data > 60)] = np.nan marks the impossible values."
  - "np.isnan(data).sum(axis=0) counts per column; np.nanmean(data, axis=0) averages per column, skipping NaN."
```

## Warm-up 2: from hours to days

```exercise
title: From hours to days
prompt: |
  `readings` holds 2 days × 4 readings a day × 2 sensors, in order: shape `(8, 2)`. One reading is missing (NaN). Without loops:

  - `by_day`: `readings` reshaped to `(2, 4, 2)`: days, readings, sensors;
  - `daily`: the mean of each sensor on each day, ignoring NaN, shape `(2, 2)`;
  - `warmest_day`: the position (0 or 1) of the day whose mean over both sensors' daily means is highest.

  Print `daily`.
starter: |
  import numpy as np

  readings = np.array([
      [10.0, 11.0], [14.0, 15.0], [18.0, np.nan], [12.0, 13.0],
      [12.0, 12.0], [16.0, 17.0], [20.0, 21.0], [14.0, 14.0],
  ])
solution: |
  import numpy as np

  readings = np.array([
      [10.0, 11.0], [14.0, 15.0], [18.0, np.nan], [12.0, 13.0],
      [12.0, 12.0], [16.0, 17.0], [20.0, 21.0], [14.0, 14.0],
  ])
  by_day = readings.reshape(2, 4, 2)
  daily = np.nanmean(by_day, axis=1)
  warmest_day = int(daily.mean(axis=1).argmax())
  print(daily)
tests: |
  import numpy as np
  check(defined("by_day") and np.shape(by_day) == (2, 4, 2), "by_day should have shape (2, 4, 2).")
  check(defined("daily") and np.shape(daily) == (2, 2) and np.allclose(daily, [[13.5, 13.0], [15.5, 16.0]]), "daily should be [[13.5, 13.0], [15.5, 16.0]]: the mean over the readings (axis 1), skipping NaN.")
  check(defined("warmest_day") and warmest_day == 1, "The second day (position 1) is the warmest.")
  check("for " not in source, "Use reshape and nanmean, not loops.")
hints:
  - "by_day = readings.reshape(2, 4, 2)"
  - "np.nanmean(by_day, axis=1) squashes the 4 readings of each day."
  - "daily.mean(axis=1) gives one number per day; .argmax() picks the warmest."
```

## The analysis

Now the real file. Work step by step, printing as you go, and check each step against what you expect before moving on.

````exercise
title: Find the faulty sensor
checkpoint: true
prompt: |
  Without looping over the readings, compute:

  - `data`: the readings as a `(168, 3)` float array, with every value below −40 or above 60 replaced by `np.nan`;
  - `invalid`: the number of NaN values per sensor (an array of 3 counts);
  - `faulty`: the name of the sensor with the most invalid values, such as `"s1"`;
  - `daily`: the mean of each sensor for each day, shape `(7, 3)`, ignoring NaN;
  - `warmest_day`: the date (`YYYY-MM-DD`) of the day whose mean over all three sensors' daily means is highest;
  - `hottest_hour`: the timestamp of the hour with the highest mean across the three sensors (ignoring NaN).

  Then print:

  ```text
  Valid readings: 483 of 504
  Faulty sensor: s3 (17 invalid readings)
  Warmest day: 2026-11-26 (15.6 °C)
  Hottest hour: 2026-11-26T14:00 (21.4 °C)
  ```
files:
  sensors.csv: |
    timestamp,s1,s2,s3
    2026-11-23T00:00,8.4,8.7,9.0
    2026-11-23T01:00,7.9,8.7,7.3
    2026-11-23T02:00,6.4,7.6,6.6
    2026-11-23T03:00,7.6,7.5,5.1
    2026-11-23T04:00,7.5,7.2,6.8
    2026-11-23T05:00,7.7,8.6,7.8
    2026-11-23T06:00,8.6,8.7,8.8
    2026-11-23T07:00,10.1,9.6,10.1
    2026-11-23T08:00,11.3,12.3,11.1
    2026-11-23T09:00,12.9,13.1,12.7
    2026-11-23T10:00,14.8,14.9,14.9
    2026-11-23T11:00,16.2,17.1,15.7
    2026-11-23T12:00,17.2,18.0,15.7
    2026-11-23T13:00,18.2,18.7,-999.0
    2026-11-23T14:00,18.9,19.5,17.9
    2026-11-23T15:00,18.8,19.0,19.6
    2026-11-23T16:00,18.6,19.4,19.6
    2026-11-23T17:00,18.4,18.9,18.5
    2026-11-23T18:00,17.2,17.8,17.6
    2026-11-23T19:00,15.5,16.2,16.9
    2026-11-23T20:00,14.4,13.4,13.7
    2026-11-23T21:00,13.3,13.5,13.0
    2026-11-23T22:00,11.4,11.8,11.4
    2026-11-23T23:00,9.9,10.2,9.2
    2026-11-24T00:00,9.8,10.2,10.6
    2026-11-24T01:00,9.3,9.0,8.1
    2026-11-24T02:00,7.7,8.4,7.4
    2026-11-24T03:00,8.3,7.5,7.8
    2026-11-24T04:00,7.5,7.7,8.4
    2026-11-24T05:00,8.7,9.1,8.0
    2026-11-24T06:00,,9.9,9.0
    2026-11-24T07:00,,11.2,10.9
    2026-11-24T08:00,12.6,12.6,11.2
    2026-11-24T09:00,14.3,14.3,13.1
    2026-11-24T10:00,15.0,15.7,14.6
    2026-11-24T11:00,17.1,17.2,16.3
    2026-11-24T12:00,17.8,18.4,17.8
    2026-11-24T13:00,18.8,19.7,19.9
    2026-11-24T14:00,19.8,19.7,19.9
    2026-11-24T15:00,20.2,20.4,19.6
    2026-11-24T16:00,19.7,20.2,-999.0
    2026-11-24T17:00,18.7,19.3,19.3
    2026-11-24T18:00,17.7,18.2,18.1
    2026-11-24T19:00,17.4,17.2,17.1
    2026-11-24T20:00,15.6,16.0,16.0
    2026-11-24T21:00,14.1,13.7,13.0
    2026-11-24T22:00,13.1,12.6,-999.0
    2026-11-24T23:00,10.5,11.1,-999.0
    2026-11-25T00:00,11.4,10.4,10.2
    2026-11-25T01:00,10.7,9.5,9.4
    2026-11-25T02:00,9.5,8.5,88.5
    2026-11-25T03:00,8.9,8.5,88.5
    2026-11-25T04:00,8.5,8.5,8.9
    2026-11-25T05:00,9.8,9.5,9.6
    2026-11-25T06:00,10.2,10.4,-999.0
    2026-11-25T07:00,11.6,11.7,10.1
    2026-11-25T08:00,12.9,13.5,11.9
    2026-11-25T09:00,14.7,14.8,15.3
    2026-11-25T10:00,16.7,16.2,16.3
    2026-11-25T11:00,17.4,17.6,17.9
    2026-11-25T12:00,18.4,18.7,18.5
    2026-11-25T13:00,19.4,20.0,19.3
    2026-11-25T14:00,20.0,20.6,20.3
    2026-11-25T15:00,20.0,21.5,-999.0
    2026-11-25T16:00,20.0,21.3,19.3
    2026-11-25T17:00,20.3,20.7,18.9
    2026-11-25T18:00,18.6,20.0,18.7
    2026-11-25T19:00,17.7,17.4,17.8
    2026-11-25T20:00,15.7,16.7,16.9
    2026-11-25T21:00,14.7,15.2,14.6
    2026-11-25T22:00,12.4,13.5,-999.0
    2026-11-25T23:00,11.3,12.8,12.4
    2026-11-26T00:00,12.1,12.5,10.5
    2026-11-26T01:00,10.0,10.9,9.4
    2026-11-26T02:00,10.1,10.2,9.1
    2026-11-26T03:00,9.6,9.3,9.1
    2026-11-26T04:00,9.5,9.5,10.6
    2026-11-26T05:00,9.9,71.2,9.8
    2026-11-26T06:00,11.7,11.4,11.7
    2026-11-26T07:00,12.3,12.2,11.9
    2026-11-26T08:00,14.5,14.1,13.9
    2026-11-26T09:00,15.1,15.8,15.6
    2026-11-26T10:00,17.0,17.6,17.1
    2026-11-26T11:00,18.6,18.7,18.7
    2026-11-26T12:00,19.8,19.8,19.0
    2026-11-26T13:00,20.1,20.9,21.3
    2026-11-26T14:00,20.9,21.6,21.6
    2026-11-26T15:00,21.3,21.2,20.8
    2026-11-26T16:00,20.9,21.8,21.3
    2026-11-26T17:00,20.9,21.8,19.8
    2026-11-26T18:00,19.9,20.3,19.5
    2026-11-26T19:00,17.6,18.1,17.5
    2026-11-26T20:00,16.2,17.3,17.2
    2026-11-26T21:00,14.9,15.0,17.0
    2026-11-26T22:00,13.9,13.4,14.5
    2026-11-26T23:00,,13.0,12.6
    2026-11-27T00:00,9.1,9.6,8.5
    2026-11-27T01:00,8.4,8.3,8.3
    2026-11-27T02:00,7.3,7.2,8.2
    2026-11-27T03:00,7.1,7.3,7.2
    2026-11-27T04:00,6.9,8.1,7.6
    2026-11-27T05:00,8.3,8.6,7.1
    2026-11-27T06:00,9.6,9.8,8.5
    2026-11-27T07:00,10.4,11.4,9.2
    2026-11-27T08:00,12.5,12.1,12.9
    2026-11-27T09:00,13.6,14.0,13.6
    2026-11-27T10:00,15.0,15.3,-999.0
    2026-11-27T11:00,16.7,16.6,16.2
    2026-11-27T12:00,17.9,17.9,16.7
    2026-11-27T13:00,19.2,19.4,18.6
    2026-11-27T14:00,19.0,19.2,18.7
    2026-11-27T15:00,18.6,20.3,18.7
    2026-11-27T16:00,19.3,20.2,19.1
    2026-11-27T17:00,18.5,19.0,18.6
    2026-11-27T18:00,17.7,18.1,17.4
    2026-11-27T19:00,17.2,16.2,15.8
    2026-11-27T20:00,14.6,16.3,14.3
    2026-11-27T21:00,13.8,14.2,13.3
    2026-11-27T22:00,12.3,12.3,12.5
    2026-11-27T23:00,10.7,10.8,9.3
    2026-11-28T00:00,8.5,8.5,88.5
    2026-11-28T01:00,6.9,7.1,6.8
    2026-11-28T02:00,6.2,6.9,-999.0
    2026-11-28T03:00,6.7,6.2,5.7
    2026-11-28T04:00,6.8,7.0,7.5
    2026-11-28T05:00,7.7,7.1,7.1
    2026-11-28T06:00,8.1,8.7,7.3
    2026-11-28T07:00,9.9,9.6,8.0
    2026-11-28T08:00,10.6,11.2,10.4
    2026-11-28T09:00,11.9,13.8,13.0
    2026-11-28T10:00,13.0,14.5,13.8
    2026-11-28T11:00,14.9,15.7,13.7
    2026-11-28T12:00,16.9,16.9,15.5
    2026-11-28T13:00,16.9,17.4,17.4
    2026-11-28T14:00,17.9,18.8,18.5
    2026-11-28T15:00,19.1,19.2,18.2
    2026-11-28T16:00,18.4,18.4,18.0
    2026-11-28T17:00,18.2,18.5,17.9
    2026-11-28T18:00,16.1,16.8,17.1
    2026-11-28T19:00,14.3,14.9,14.7
    2026-11-28T20:00,14.5,13.9,13.9
    2026-11-28T21:00,11.7,12.2,11.5
    2026-11-28T22:00,10.8,10.9,9.9
    2026-11-28T23:00,9.4,9.9,9.5
    2026-11-29T00:00,6.9,7.2,6.2
    2026-11-29T01:00,6.9,6.6,6.2
    2026-11-29T02:00,6.3,6.1,5.7
    2026-11-29T03:00,5.7,5.5,5.8
    2026-11-29T04:00,5.7,5.6,-999.0
    2026-11-29T05:00,6.4,6.6,6.3
    2026-11-29T06:00,6.8,7.9,7.0
    2026-11-29T07:00,8.4,8.6,-999.0
    2026-11-29T08:00,9.9,9.9,9.3
    2026-11-29T09:00,11.2,11.7,10.6
    2026-11-29T10:00,13.4,13.5,13.2
    2026-11-29T11:00,13.9,14.6,-999.0
    2026-11-29T12:00,15.6,15.9,14.8
    2026-11-29T13:00,15.8,16.9,17.0
    2026-11-29T14:00,17.5,17.2,-999.0
    2026-11-29T15:00,17.8,17.7,15.4
    2026-11-29T16:00,17.5,17.4,16.5
    2026-11-29T17:00,17.9,17.6,15.8
    2026-11-29T18:00,16.1,15.8,15.9
    2026-11-29T19:00,14.1,15.0,15.2
    2026-11-29T20:00,14.1,13.5,-999.0
    2026-11-29T21:00,11.1,11.4,11.7
    2026-11-29T22:00,10.3,9.7,9.1
    2026-11-29T23:00,8.8,8.6,7.6
starter: |
  import numpy as np
solution: |
  import numpy as np

  data = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=(1, 2, 3))
  stamps = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=0, dtype=str)
  data[(data < -40) | (data > 60)] = np.nan

  invalid = np.isnan(data).sum(axis=0)
  names = np.array(["s1", "s2", "s3"])
  faulty = str(names[invalid.argmax()])

  daily = np.nanmean(data.reshape(7, 24, 3), axis=1)
  day_means = daily.mean(axis=1)
  warmest = int(day_means.argmax())
  warmest_day = stamps[warmest * 24][:10]

  hourly = np.nanmean(data, axis=1)
  hottest = int(np.nanargmax(hourly))
  hottest_hour = str(stamps[hottest])

  valid = int((~np.isnan(data)).sum())
  print(f"Valid readings: {valid} of {data.size}")
  print(f"Faulty sensor: {faulty} ({invalid.max()} invalid readings)")
  print(f"Warmest day: {warmest_day} ({day_means[warmest]:.1f} °C)")
  print(f"Hottest hour: {hottest_hour} ({hourly[hottest]:.1f} °C)")
tests: |
  import numpy as np
  ref = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=(1, 2, 3))
  ref[(ref < -40) | (ref > 60)] = np.nan
  check(isinstance(data, np.ndarray) and data.shape == (168, 3), "data should be a (168, 3) array.")
  check(np.array_equal(np.isnan(data), np.isnan(ref)) and np.allclose(data[~np.isnan(ref)], ref[~np.isnan(ref)]), "data should have NaN exactly where readings are missing or outside -40..60.")
  check(list(np.asarray(invalid)) == [3, 1, 17], "invalid should be [3, 1, 17].")
  check(faulty == "s3", "The faulty sensor is s3.")
  check(np.shape(daily) == (7, 3) and np.allclose(daily, np.nanmean(ref.reshape(7, 24, 3), axis=1)), "daily should be the (7, 3) nan-aware daily means.")
  check(warmest_day == "2026-11-26", "The warmest day is 2026-11-26.")
  check(hottest_hour == "2026-11-26T14:00", "The hottest hour is 2026-11-26T14:00.")
  check(output_lines == ["Valid readings: 483 of 504", "Faulty sensor: s3 (17 invalid readings)", "Warmest day: 2026-11-26 (15.6 °C)", "Hottest hour: 2026-11-26T14:00 (21.4 °C)"], "Print the four summary lines exactly as shown.")
  check("for " not in source, "Use array operations rather than loops.")
hints:
  - "Load with `np.genfromtxt` as shown above; then replace invalid values with a mask."
  - "`np.isnan(data).sum(axis=0)` counts NaN per sensor; `argmax` finds the worst."
  - "`np.nanmean(data.reshape(7, 24, 3), axis=1)` averages over the 24 hours of each day."
  - "Hourly means across sensors: `np.nanmean(data, axis=1)`; `np.nanargmax` finds the hottest hour."
  - "The first timestamp of day d is `stamps[d * 24]`; its first 10 characters are the date."
````

## Check your work

Your program should find that **s3** is the faulty sensor, with 17 invalid readings: error codes and impossible spikes, mostly. Look back at the data and you will see why the teacher was suspicious.

Then ask yourself a few detective questions:

- Why did we mark bad readings as NaN instead of deleting the rows? Because deleting a row would also throw away the **good** readings from the other two sensors at that hour, and the reshape to (7, 24, 3) would no longer work.
- Why NaN and not 0? Because 0 °C is a real temperature, and it would pull every average down.
- Is "the warmest day" a fair summary? Each daily mean averages day **and** night. A day with a warm afternoon and a cold night might have a lower mean than a mild day and a mild night. Statistics always summarise, and every summary leaves something out.

```quiz
- q: "Why reshape the readings to (7, 24, 3)?"
  options:
    - "To save memory"
    - "So that days, hours and sensors are separate axes, and each day's mean is one nanmean over axis 1"
    - "Because genfromtxt needs it"
  answer: 1
  explain: "The right shape turns 'per day, per sensor' into one call: np.nanmean(..., axis=1)."
- q: "Why replace impossible values with NaN instead of 0?"
  options:
    - "NaN is faster"
    - "Zero is a real temperature and would spoil the averages; NaN marks the value as missing"
    - "NumPy cannot store 0"
  answer: 1
  explain: "Missing must stay different from a real value. The nan-aware functions then skip it."
- q: "What does `np.genfromtxt` do with an empty field in a CSV file of numbers?"
  options:
    - "It stops with an error"
    - "It puts nan there"
    - "It puts 0 there"
  answer: 1
  explain: "Empty fields become nan, so missing readings are marked as missing automatically."
- q: "An array has shape (7, 24, 3). What is the shape of `np.nanmean(a, axis=1)`?"
  options:
    - "`(7, 3)`"
    - "`(24, 3)`"
    - "`(7, 24)`"
  answer: 0
  explain: "The axis you name disappears: axis 1, the hours, goes, leaving 7 days × 3 sensors."
- q: "Why count NaN values per sensor to find the faulty one?"
  options:
    - "Because a faulty sensor produces more missing or impossible readings than the others"
    - "Because NaN means the sensor is too hot"
    - "Because the faulty sensor always has the highest mean"
  answer: 0
  explain: "After cleaning, every error code and impossible spike is a NaN, so the counts show which sensor misbehaves most."
```

## Module complete

You can now hold data in NumPy arrays and question it with vectorised maths, slices, masks, reshaping and statistics, even pictures. Next, in Module 14, you will follow a whole dataset on its journey: loading it, cleaning it, exploring it, and presenting what you find honestly.
