---
title: "Checkpoint: sensor data"
status: published
packages: [numpy]
description: "Module 13 checkpoint: load a week of readings from three temperature sensors, clean invalid values, find the faulty sensor, and summarise the week with vectorised NumPy."
objectives:
  - "Load a CSV file into a NumPy array, with missing values as NaN"
  - "Clean data with masks and summarise it with nan-aware functions"
  - "Use reshape and axis aggregations to move between hours, days and sensors"
---
Three temperature sensors on the roof of Café Kiln's bakery report every hour. After a week, someone suspects one of them is faulty. Your job: load the data, clean it, find the culprit and summarise the week, all without a single Python loop over the readings.

The file `sensors.csv` has a header and 168 rows (7 days × 24 hours): a timestamp, then one column per sensor. Missing readings are empty fields, the faulty sensor sometimes writes the error code `-999.0`, and there are a few impossible spikes.

NumPy reads such files directly. `np.genfromtxt` turns empty fields into `nan`:

```python
data = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=(1, 2, 3))
stamps = np.genfromtxt("sensors.csv", delimiter=",", skip_header=1, usecols=0, dtype=str)
```

Because the rows are hourly and complete, `data.reshape(7, 24, 3)` arranges them as days × hours × sensors.

## The analysis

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

```quiz
- q: "Why reshape the readings to (7, 24, 3)?"
  options:
    - "To save memory"
    - "So that days, hours and sensors are separate axes, and daily means are one aggregation over axis 1"
    - "Because genfromtxt requires it"
  answer: 1
  explain: "Choosing the right shape turns 'per day, per sensor' into a single nanmean."
- q: "Why replace invalid values with NaN rather than 0?"
  options:
    - "NaN is faster"
    - "Zero is a real temperature and would distort the averages; NaN marks the value as missing"
    - "NumPy cannot store 0"
  answer: 1
  explain: "Missing must stay distinguishable from a real value; nan-aware functions then ignore it."
```

## Module complete

You can now hold data in arrays and analyse it with vectorised operations, masks, reshaping and statistics. Next, you will work through the full journey of a dataset: loading, cleaning, exploring and presenting it honestly.
