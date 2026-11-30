---
title: Statistics with NumPy
status: published
packages: [numpy]
description: Summarise data with mean, median, spread and percentiles, count with histograms, measure correlation, generate reproducible random data, and spot outliers with z-scores.
objectives:
  - "Describe the centre and spread of data with NumPy"
  - "Bin data with histograms and measure correlation"
  - "Generate reproducible random data and detect outliers with z-scores"
---
Statistics is the language for describing data honestly: what is typical, how much things vary, how two things move together. NumPy computes all the everyday measures directly on arrays.

## Centre and spread

```python run
import numpy as np

waits = np.array([3, 4, 4, 5, 5, 5, 6, 7, 8, 31])     # minutes; one very long wait
print("mean   ", waits.mean())
print("median ", np.median(waits))
print("std    ", waits.std().round(2))
print("min/max", waits.min(), waits.max())
print("p25, p75, p90:", np.percentile(waits, [25, 75, 90]))
```

- The **mean** is pulled up by the one long wait; the **median** (the middle value) is not. Report the median when outliers or skew are likely, and say which you used.
- The **standard deviation** measures typical distance from the mean; the **variance** (`var`) is its square.
- **Percentiles** describe the distribution: 90% of waits were at most the 90th percentile. Service targets are often written this way ("90% of calls answered within 5 minutes").

## Counting with histograms

A histogram counts how many values fall into each **bin**:

```python run
import numpy as np

waits = np.array([3, 4, 4, 5, 5, 5, 6, 7, 8, 31, 2, 6, 7, 9, 12])
counts, edges = np.histogram(waits, bins=[0, 5, 10, 15, 60])
for c, lo, hi in zip(counts, edges[:-1], edges[1:]):
    print(f"{lo:>2}–{hi:<2} min  {'█' * c} {c}")
```

Each bin includes its lower edge and excludes its upper edge (except the last bin, which includes both).

## Reproducible random data

For simulations and machine learning you will generate random numbers constantly. NumPy's modern interface is a **generator** created with a seed:

```python run
import numpy as np

rng = np.random.default_rng(42)
print(rng.integers(1, 7, size=10))             # dice rolls (7 excluded)
heights = rng.normal(loc=170, scale=8, size=1000)   # mean 170, std 8
print(heights.mean().round(1), heights.std().round(1))
print(rng.choice(["a", "b", "c"], size=5))
print(rng.permutation(5))                      # a shuffled 0..4
```

The same seed always gives the same numbers, so your results can be repeated. With 1,000 samples, the mean and standard deviation come out close to, but not exactly, 170 and 8: that is sampling variation, and it shrinks as the sample grows.

## Correlation

The **correlation coefficient** measures how strongly two quantities move together along a straight line, from −1 (perfectly opposite) through 0 (no linear relation) to +1 (perfectly together):

```python run
import numpy as np

temperature = np.array([14, 17, 19, 22, 25, 28, 31])
iced_drinks = np.array([20, 26, 31, 38, 45, 52, 61])
hot_drinks = np.array([95, 88, 80, 70, 61, 50, 44])
print(np.corrcoef(temperature, iced_drinks)[0, 1].round(3))
print(np.corrcoef(temperature, hot_drinks)[0, 1].round(3))
```

`np.corrcoef` returns a matrix of every pairwise correlation; `[0, 1]` picks the one between the two inputs. Remember the most important sentence in statistics: **correlation is not causation**. Ice cream sales and swimming accidents rise together because both rise in summer, not because one causes the other.

## Outliers with z-scores

A **z-score** says how many standard deviations a value is from the mean. Values beyond about 3 are unusual, if the data is roughly bell-shaped:

```python run
import numpy as np

rng = np.random.default_rng(7)
latency = rng.normal(120, 10, size=200)        # response times in ms
latency[[17, 140]] = [190, 45]                 # two odd values
z = (latency - latency.mean()) / latency.std()
print(np.where(np.abs(z) > 3)[0])              # positions of the outliers
```

An outlier is a question, not an automatic deletion: it may be an error, or the most interesting value in the data.

````exercise
title: Summarise delivery times
prompt: |
  `minutes` holds 30 delivery times. Compute, rounding where shown:

  - `mean` (1 decimal), `median`, `std` (2 decimals);
  - `p90`: the 90th percentile (1 decimal);
  - `late_share`: the fraction of deliveries over 45 minutes (a float, 3 decimals);
  - `counts`: the histogram counts with bins `[0, 20, 30, 45, 120]`.

  Print `median` and `p90`.
starter: |
  import numpy as np

  minutes = np.array([18, 25, 31, 22, 27, 35, 41, 19, 24, 29, 33, 52, 26, 28, 30,
                      23, 21, 38, 44, 27, 25, 61, 32, 29, 26, 24, 36, 47, 28, 22])
solution: |
  import numpy as np

  minutes = np.array([18, 25, 31, 22, 27, 35, 41, 19, 24, 29, 33, 52, 26, 28, 30,
                      23, 21, 38, 44, 27, 25, 61, 32, 29, 26, 24, 36, 47, 28, 22])
  mean = round(float(minutes.mean()), 1)
  median = float(np.median(minutes))
  std = round(float(minutes.std()), 2)
  p90 = round(float(np.percentile(minutes, 90)), 1)
  late_share = round(float((minutes > 45).mean()), 3)
  counts, _ = np.histogram(minutes, bins=[0, 20, 30, 45, 120])
  print(median, p90)
tests: |
  import numpy as np
  m = minutes
  check(mean == round(float(m.mean()), 1), "mean should be {}.".format(round(float(m.mean()), 1)))
  check(median == float(np.median(m)), "median should be {}.".format(float(np.median(m))))
  check(std == round(float(m.std()), 2), "std should be {}.".format(round(float(m.std()), 2)))
  check(p90 == round(float(np.percentile(m, 90)), 1), "p90 should be {}.".format(round(float(np.percentile(m, 90)), 1)))
  check(late_share == round(float((m > 45).mean()), 3), "late_share should be the fraction over 45 minutes: {}.".format(round(float((m > 45).mean()), 3)))
  check(list(np.asarray(counts)) == list(np.histogram(m, bins=[0, 20, 30, 45, 120])[0]), "counts should come from np.histogram with the given bins.")
  check(output.split() == [str(float(np.median(m))), str(round(float(np.percentile(m, 90)), 1))], "Print median and p90.")
hints:
  - "`np.median`, `np.percentile(minutes, 90)`, and the array methods `.mean()` and `.std()`."
  - "The fraction over 45 minutes is the mean of a boolean mask: `(minutes > 45).mean()`."
  - "`np.histogram` returns (counts, edges)."
````

````exercise
title: Weather and footfall
prompt: |
  `rain_mm` and `visitors` were recorded over 12 days at an outdoor market. Compute `r`, the correlation coefficient between them (3 decimals), and `strongest_day`, the index of the day whose visitor count is furthest from the mean in standard deviations (largest absolute z-score). Print both.
starter: |
  import numpy as np

  rain_mm = np.array([0, 2, 0, 12, 5, 0, 1, 20, 8, 0, 3, 15])
  visitors = np.array([820, 760, 905, 410, 640, 870, 790, 300, 560, 950, 720, 380])
solution: |
  import numpy as np

  rain_mm = np.array([0, 2, 0, 12, 5, 0, 1, 20, 8, 0, 3, 15])
  visitors = np.array([820, 760, 905, 410, 640, 870, 790, 300, 560, 950, 720, 380])
  r = round(float(np.corrcoef(rain_mm, visitors)[0, 1]), 3)
  z = (visitors - visitors.mean()) / visitors.std()
  strongest_day = int(np.abs(z).argmax())
  print(r, strongest_day)
tests: |
  import numpy as np
  want_r = round(float(np.corrcoef(rain_mm, visitors)[0, 1]), 3)
  check(r == want_r, "r should be {} (strongly negative: rain keeps visitors away).".format(want_r))
  z = (visitors - visitors.mean()) / visitors.std()
  check(strongest_day == int(np.abs(z).argmax()), "strongest_day should be the index of the largest absolute z-score.")
  check(output.split() == [str(want_r), str(int(np.abs(z).argmax()))], "Print r and strongest_day.")
hints:
  - "`np.corrcoef(a, b)[0, 1]` is the correlation between a and b."
  - "z-scores: `(x - x.mean()) / x.std()`; then `np.abs(z).argmax()`."
````

```quiz
- q: "House prices in a town include a few mansions. Which better describes a typical price?"
  options:
    - "The mean"
    - "The median"
  answer: 1
  explain: "The median is not pulled up by a few extreme values."
- q: "A correlation of −0.9 between two quantities means…"
  options:
    - "One causes the other to fall"
    - "They move strongly in opposite directions, along a roughly straight line"
    - "They are unrelated"
  answer: 1
  explain: "Correlation measures association, not causation."
- q: "Why create random data with a seed, as in `np.random.default_rng(42)`?"
  options:
    - "It makes the data more random"
    - "So the same numbers come out every time and results can be reproduced"
    - "NumPy requires it"
  answer: 1
  explain: "Reproducibility is essential in data analysis and machine learning."
```

## Key ideas

- Centre: `mean`, `median`; spread: `std`, `var`, `percentile`.
- `np.histogram` counts values in bins; `np.corrcoef` measures linear association.
- `np.random.default_rng(seed)` generates reproducible random data.
- z-scores flag unusual values; investigate outliers rather than deleting them blindly.
