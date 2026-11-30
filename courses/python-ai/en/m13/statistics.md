---
title: Statistics with NumPy
status: published
packages: [numpy]
description: Describe data with a few honest numbers. The mean and the median, spread and standard deviation, percentiles and histograms, z-scores for unusual values, correlation, and random numbers for simulations.
objectives:
  - "Choose between the mean and the median, and explain why outliers matter"
  - "Work out the standard deviation by hand, and say what it means"
  - "Use percentiles and histograms to describe how data is spread out"
  - "Spot unusual values with z-scores, measure correlation, and simulate with random numbers"
---
Your class just got its maths test back. Someone asks: "How did the class do?" You could read out all thirty marks, but nobody would remember them. Instead, you say something like: "Most people got around 70, nearly everyone was between 60 and 80, and one person got 100."

That is **statistics**: describing a lot of numbers with a few well-chosen ones. Two questions come up again and again:

1. **What is typical?** Where is the middle of the data?
2. **How spread out is it?** Are the numbers all close together, or all over the place?

NumPy can answer both in one line each. But the numbers only help if you know what they mean, and when they can mislead you. So in this lesson, we work out each one by hand first.

## The mean: sharing equally

Five friends have 3, 4, 5, 4 and 6 sweets. If they put all their sweets in a pile and shared them out equally, how many would each friend get? That is the **mean** (also called the **average**):

- in words: add everything up, then divide by how many there are;
- in numbers: (3 + 4 + 5 + 4 + 6) ÷ 5 = 22 ÷ 5 = 4.4;
- in Python:

```python run
import numpy as np

sweets = np.array([3, 4, 5, 4, 6])
print(sweets.sum() / sweets.size)
print(sweets.mean())
print(np.mean(sweets))
```

`sweets.mean()` and `np.mean(sweets)` do the same thing. Notice that nobody actually has 4.4 sweets. The mean is a "fair share", not necessarily a value in the data.

## The median: the one in the middle

Ask your class to line up from shortest to tallest. The person standing in the **middle** of the line has the **median** height: half the class is shorter, half is taller.

```python run
import numpy as np

heights = np.array([142, 150, 138, 155, 147])
print(np.sort(heights))
print(np.median(heights))
```

Sorted, the heights are 138, 142, **147**, 150, 155, so the median is 147. With an **even** number of values there is no single middle one, so the median is halfway between the two middle values: for 138, 142, 150, 155 it is (142 + 150) ÷ 2 = 146.

### When the mean misleads

Why have two kinds of "typical"? Watch what happens when someone very unusual joins the group. Five friends get 5, 6, 8, 10 and 11 euros of pocket money a week. Then a new friend joins who gets 1,000 euros a week:

```python run
import numpy as np

pocket = np.array([5, 6, 8, 10, 11])
print(pocket.mean(), np.median(pocket))

with_rich_friend = np.append(pocket, 1000)
print(round(with_rich_friend.mean(), 2), np.median(with_rich_friend))
```

Before, the mean and the median were both 8. After, the mean jumped to over 173 euros, even though five of the six friends get 11 euros or less! The median only moved from 8 to 9. One extreme value, called an **outlier**, can drag the mean a long way, but it hardly moves the median.

That is why news reports about money often use the median: "the median house price", "the median income". When data has a few huge values, the median describes a typical person much better.

## Spread: are the numbers close together?

Two classes both have a mean mark of 70:

```python run
import numpy as np

class_a = np.array([68, 70, 72, 70, 70])
class_b = np.array([40, 100, 55, 85, 70])
print(class_a.mean(), class_b.mean())
print(class_a.min(), class_a.max(), class_b.min(), class_b.max())
```

The same mean, but very different classes! In class A, everyone got about 70. In class B, the marks are all over the place. The mean alone hides this. We need a number for **spread**.

The simplest is the **range**: the biggest value minus the smallest. Class A's range is 72 − 68 = 4; class B's is 100 − 40 = 60. But the range only looks at the two most extreme values, so a single outlier can make it huge.

### The standard deviation

The most used measure of spread is the **standard deviation** (often shortened to **std**). It answers: **how far from the mean is a typical value?** Let us work it out by hand for Leo, whose walks to school took 5, 9, 5 and 9 minutes:

1. Find the mean: (5 + 9 + 5 + 9) ÷ 4 = **7**.
2. Find how far each value is from the mean: −2, +2, −2, +2.
3. **Square** each distance, so the minus signs disappear: 4, 4, 4, 4.
4. Take the mean of the squares: 16 ÷ 4 = 4. This is called the **variance**.
5. Take the **square root**, to get back to minutes: √4 = **2**.

So the standard deviation is 2 minutes: a typical walk is about 2 minutes away from the 7-minute average. In Python:

```python run
import numpy as np

walks = np.array([5, 9, 5, 9])
distances = walks - walks.mean()
print(distances)
print(distances ** 2)
print((distances ** 2).mean())
print(np.sqrt((distances ** 2).mean()))
print(walks.std())
```

`walks.std()` does all five steps at once. Why square and then take the square root, instead of just averaging the distances? Because the distances below the mean are negative and would cancel out the ones above: −2 + 2 − 2 + 2 = 0, which would say "no spread at all". Squaring makes every distance count.

Now the two classes:

```python run
import numpy as np

class_a = np.array([68, 70, 72, 70, 70])
class_b = np.array([40, 100, 55, 85, 70])
print(round(class_a.std(), 2), round(class_b.std(), 2))
```

Class A's standard deviation is about 1.3 marks, class B's about 21. Now the numbers tell the real story.

## Percentiles: "90% arrive within..."

A delivery company says: "90% of our deliveries arrive within 44 minutes." That number is a **percentile**. The 90th percentile is the value that 90% of the data is below. The median is just the 50th percentile.

```python run
import numpy as np

minutes = np.array([18, 25, 31, 22, 27, 35, 41, 19, 24, 29, 33, 52, 26, 28, 30,
                    23, 21, 38, 44, 27, 25, 61, 32, 29, 26, 24, 36, 47, 28, 22])
print(np.percentile(minutes, 50))
print(np.percentile(minutes, 90))
print(np.percentile(minutes, [25, 50, 75]))
```

The 25th, 50th and 75th percentiles are called the **quartiles**, because they cut the data into four equal quarters. The middle half of all deliveries took between the first and the third quartile.

Percentiles are honest about the slow cases. "The average delivery takes 31 minutes" sounds good, but if you are the customer waiting, you care more about "1 in 10 deliveries takes more than 44 minutes".

## Histograms: counting in buckets

A **histogram** sorts values into **bins** (buckets) and counts how many land in each. It shows the **shape** of the data at a glance:

```python run
import numpy as np

minutes = np.array([18, 25, 31, 22, 27, 35, 41, 19, 24, 29, 33, 52, 26, 28, 30,
                    23, 21, 38, 44, 27, 25, 61, 32, 29, 26, 24, 36, 47, 28, 22])
counts, edges = np.histogram(minutes, bins=[0, 20, 30, 40, 50, 70])
for count, low, high in zip(counts, edges[:-1], edges[1:]):
    print(f"{int(low):>2} to {int(high):>2} min  {'#' * count} {count}")
```

`np.histogram` gives back two arrays: the **counts**, and the bin **edges**. Each bin includes its lower edge and not its upper edge (except the last bin, which includes both). Most deliveries took 20 to 30 minutes, with a long "tail" of slow ones on the right. You will draw real charts like this in the next module.

## z-scores: how unusual is this value?

Leo's mark in a test is 85. Is that good? It depends on everyone else! If the class average was 84 and marks were very spread out, 85 is ordinary. If the average was 60 and nearly everyone got between 55 and 65, 85 is amazing.

A **z-score** measures this. It says how many standard deviations a value is above (+) or below (−) the mean:

- in words: subtract the mean, then divide by the standard deviation;
- in numbers: with a mean of 60 and a standard deviation of 5, a mark of 85 has z = (85 − 60) ÷ 5 = **5**: five standard deviations above the mean, which is extraordinary;
- in Python, for a whole array at once:

```python run
import numpy as np

marks = np.array([58, 62, 60, 55, 65, 85, 59, 61])
z = (marks - marks.mean()) / marks.std()
print(np.round(z, 1))
print(np.where(np.abs(z) > 2)[0])
```

For most real data, nearly all values have a z-score between −2 and +2. A value with a z-score beyond about ±2 or ±3 is unusual, and worth a closer look. Here, only position 5 (the 85) stands out.

Remember: an outlier is a **question**, not something to delete automatically. It might be a typing mistake, a broken sensor, or the most interesting thing in your data.

Turning every value into its z-score is called **standardising**. It puts different things on the same scale, so you can compare a maths mark with a music mark, or a height with a weight. Machine learning does this all the time, as you will see in Module 15.

## Correlation: do two things move together?

On hotter days, does a café sell more iced drinks? The **correlation coefficient** measures how closely two quantities follow a straight-line pattern together. It is always between −1 and +1:

| Value | Meaning | Example |
|---|---|---|
| close to +1 | when one goes up, the other goes up | temperature and iced drinks sold |
| close to 0 | no straight-line pattern | shoe size and favourite colour |
| close to −1 | when one goes up, the other goes down | temperature and hot drinks sold |

```python run
import numpy as np

temperature = np.array([14, 17, 19, 22, 25, 28, 31])
iced_drinks = np.array([20, 26, 31, 38, 45, 52, 61])
hot_drinks = np.array([95, 88, 80, 70, 61, 50, 44])
print(np.corrcoef(temperature, iced_drinks)[0, 1].round(3))
print(np.corrcoef(temperature, hot_drinks)[0, 1].round(3))
```

`np.corrcoef` gives back a small table of every pair's correlation; `[0, 1]` picks the one between the first and the second array.

Now the most important sentence in all of statistics: **correlation is not causation**. Ice cream sales and sunburn go up together, but ice cream does not cause sunburn. Both are caused by a third thing: sunny weather. Whenever two things move together, ask whether something else might be behind both.

## Random numbers and simulation

Sometimes it is easier to **simulate** something than to work it out. NumPy makes random numbers with a **random number generator**:

```python run
import numpy as np

rng = np.random.default_rng(42)
rolls = rng.integers(1, 7, size=10)       # ten dice rolls: 1 to 6
print(rolls)
print(rng.choice(["heads", "tails"], size=5))
heights = rng.normal(170, 8, size=1000)   # 1,000 heights: mean 170, std 8
print(round(heights.mean(), 1), round(heights.std(), 1))
```

The number in `default_rng(42)` is a **seed**. The same seed always gives the same "random" numbers, so you (and anyone checking your work) can repeat a simulation exactly. Change the seed to get different numbers.

`rng.normal(170, 8, size=1000)` draws from the famous **bell curve** (the **normal distribution**): most values near the mean, fewer and fewer further away. Notice the mean and std of the 1,000 heights come out close to 170 and 8, but not exactly: that is **sampling variation**, and it shrinks as the sample grows. You saw the same idea with dice in Module 9.

## Missing values

Real data often has gaps, marked with `np.nan` (from the last lesson but one). Every statistic in this lesson has a nan-aware version that skips them: `np.nanmean`, `np.nanmedian`, `np.nanstd`, `np.nanpercentile`, `np.nanmin` and `np.nanmax`.

## Common mistakes

**Using the mean when there are outliers.** One huge value drags the mean. Check the median too.

**Reporting a typical value without the spread.** "The mean is 70" says nothing about whether everyone got 70 or the marks went from 40 to 100. Give the standard deviation, or percentiles.

**Deleting outliers without asking why.** They may be errors, or the most important values in the data.

**Thinking correlation means one thing causes the other.** Look for a third thing behind both.

**Forgetting the seed.** Without it, a simulation gives different numbers every time, and nobody can check your results.

## Your turn

```exercise
title: Summarise delivery times
prompt: |
  `minutes` holds 30 delivery times. Compute, rounding where shown:

  - `mean` (1 decimal), `median` (a float), and `std` (2 decimals);
  - `p90`: the 90th percentile (1 decimal);
  - `late_share`: the fraction of deliveries that took more than 45 minutes (3 decimals);
  - `counts`: the histogram counts with the bins `[0, 20, 30, 45, 120]`.

  Print `median` and `p90`: `28.0 44.3`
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
  counts, edges = np.histogram(minutes, bins=[0, 20, 30, 45, 120])
  print(median, p90)
tests: |
  import numpy as np
  check(defined("mean") and mean == 30.8, "mean should be 30.8.")
  check(defined("median") and median == 28.0, "median should be 28.0.")
  check(defined("std") and std == 9.79, "std should be 9.79.")
  check(defined("p90") and p90 == 44.3, "p90 should be 44.3.")
  check(defined("late_share") and late_share == 0.1, "late_share should be 0.1: 3 of the 30 deliveries took more than 45 minutes.")
  check(defined("counts") and list(np.asarray(counts)) == [2, 16, 9, 3], "counts should be [2, 16, 9, 3].")
  check(output.strip() == "28.0 44.3", "Print median and p90: 28.0 44.3")
hints:
  - "minutes.mean(), np.median(minutes), minutes.std() and np.percentile(minutes, 90)."
  - "(minutes > 45) is a mask; its .mean() is the fraction of True values."
  - "counts, edges = np.histogram(minutes, bins=[0, 20, 30, 45, 120])"
```

````exercise
title: Which class is more consistent?
prompt: |
  Two classes took the same test. For each class, compute the mean and the standard deviation. Then set `consistent` to `"A"` or `"B"`: the class whose marks are **less** spread out, worked out by comparing the standard deviations (not typed in by hand).

  Print one line per class, with both numbers rounded to 1 decimal, then the answer:

  ```text
  A: mean 71.0, std 4.3
  B: mean 71.0, std 14.7
  A
  ```
starter: |
  import numpy as np

  class_a = np.array([65, 72, 70, 78, 68, 75, 66, 74])
  class_b = np.array([50, 92, 61, 88, 70, 85, 55, 67])
solution: |
  import numpy as np

  class_a = np.array([65, 72, 70, 78, 68, 75, 66, 74])
  class_b = np.array([50, 92, 61, 88, 70, 85, 55, 67])
  print(f"A: mean {class_a.mean():.1f}, std {class_a.std():.1f}")
  print(f"B: mean {class_b.mean():.1f}, std {class_b.std():.1f}")
  consistent = "A" if class_a.std() < class_b.std() else "B"
  print(consistent)
tests: |
  import numpy as np
  check(output_lines == ["A: mean 71.0, std 4.3", "B: mean 71.0, std 14.7", "A"], "Print the two summary lines, then A.")
  check(defined("consistent") and consistent == "A", "consistent should be 'A'.")
  check(".std()" in source and "if" in source, "Work out consistent by comparing the two standard deviations.")
hints:
  - "class_a.mean() and class_a.std() give the two numbers; {value:.1f} rounds to 1 decimal in an f-string."
  - "consistent = \"A\" if class_a.std() < class_b.std() else \"B\""
````

```exercise
title: Standardise the scores
prompt: |
  `scores` holds the marks of 5 students (rows) in 3 exams (columns). The exams were not equally hard, so we compare students using z-scores **within each exam**. Without loops, compute:

  - `exam_means`: the mean of each exam (column);
  - `exam_stds`: the standard deviation of each exam;
  - `z`: every score as (score − its exam's mean) ÷ its exam's standard deviation, using broadcasting;
  - `best`: for each student, the position (0, 1 or 2) of the exam where their **z-score** is highest.

  Print `best`.
starter: |
  import numpy as np

  scores = np.array([[72, 85, 60],
                     [88, 79, 71],
                     [65, 92, 58],
                     [90, 70, 85],
                     [55, 60, 66]])
solution: |
  import numpy as np

  scores = np.array([[72, 85, 60],
                     [88, 79, 71],
                     [65, 92, 58],
                     [90, 70, 85],
                     [55, 60, 66]])
  exam_means = scores.mean(axis=0)
  exam_stds = scores.std(axis=0)
  z = (scores - exam_means) / exam_stds
  best = z.argmax(axis=1)
  print(best)
tests: |
  import numpy as np
  m = scores.mean(axis=0)
  s = scores.std(axis=0)
  zz = (scores - m) / s
  check(defined("exam_means") and np.allclose(exam_means, m), "exam_means should be the mean of each column: axis=0.")
  check(defined("exam_stds") and np.allclose(exam_stds, s), "exam_stds should be the standard deviation of each column.")
  check(defined("z") and np.shape(z) == (5, 3) and np.allclose(z, zz), "z should have shape (5, 3): (scores - exam_means) / exam_stds.")
  check(np.allclose(np.asarray(z).mean(axis=0), 0), "Each column of z should have a mean of 0.")
  check(defined("best") and np.array_equal(best, zz.argmax(axis=1)), "best should be the column of each row's biggest z-score: z.argmax(axis=1).")
  check("for " not in source, "Use array operations, not loops.")
hints:
  - "scores.mean(axis=0) and scores.std(axis=0) give one value per exam (column)."
  - "(scores - exam_means) / exam_stds broadcasts the rows of three values over every student."
  - "z.argmax(axis=1) gives each row's best column."
```

```exercise
title: Weather and visitors
prompt: |
  `rain_mm` and `visitors` were recorded over 12 days at an outdoor market. Compute:

  - `r`: the correlation coefficient between rain and visitors, rounded to 3 decimals;
  - `unusual_day`: the position of the day whose visitor count is furthest from the mean, measured in standard deviations (the biggest **absolute** z-score), as an int.

  Print both: `-0.969 7`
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
  unusual_day = int(np.abs(z).argmax())
  print(r, unusual_day)
tests: |
  check(defined("r") and r == -0.969, "r should be -0.969: more rain, fewer visitors.")
  check(defined("unusual_day") and unusual_day == 7, "Day 7 (300 visitors, the rainiest day) is furthest from the mean.")
  check(output.strip() == "-0.969 7", "Print r and unusual_day: -0.969 7")
hints:
  - "np.corrcoef(rain_mm, visitors)[0, 1] is the correlation between the two."
  - "z = (visitors - visitors.mean()) / visitors.std(); np.abs(z).argmax() finds the most unusual day."
```

```exercise
title: Roll the dice
prompt: |
  Simulate 6,000 rolls of a fair six-sided die with `rng = np.random.default_rng(7)` and `rng.integers`. Then compute:

  - `mean_roll`: the mean of all the rolls (a fair die should give close to 3.5);
  - `sixes`: how many rolls were a 6 (it should be close to 1,000);
  - `counts`: how many times each face from 1 to 6 came up, as an array of 6 numbers, using `np.bincount(rolls, minlength=7)[1:]`.

  Print `mean_roll` rounded to 2 decimals and `sixes`.
starter: |
  import numpy as np
solution: |
  import numpy as np

  rng = np.random.default_rng(7)
  rolls = rng.integers(1, 7, size=6000)
  mean_roll = rolls.mean()
  sixes = int((rolls == 6).sum())
  counts = np.bincount(rolls, minlength=7)[1:]
  print(round(float(mean_roll), 2), sixes)
tests: |
  import numpy as np
  check(defined("rolls") and np.shape(rolls) == (6000,), "rolls should hold 6,000 dice rolls.")
  check(rolls.min() == 1 and rolls.max() == 6, "Every roll should be from 1 to 6: rng.integers(1, 7, ...) (7 is not included).")
  check(defined("mean_roll") and 3.4 < float(mean_roll) < 3.6 and np.isclose(mean_roll, rolls.mean()), "mean_roll should be the mean of the rolls, close to 3.5.")
  check(defined("sixes") and sixes == int((rolls == 6).sum()) and 850 < sixes < 1150, "sixes should count the 6s: close to 1,000.")
  check(defined("counts") and np.shape(counts) == (6,) and counts.sum() == 6000 and counts[5] == sixes, "counts should hold how many times each face came up, 6 numbers adding up to 6,000.")
  check("default_rng(7)" in source.replace(" ", ""), "Use rng = np.random.default_rng(7), so the simulation can be repeated.")
  check(output.strip() == "{} {}".format(round(float(rolls.mean()), 2), int((rolls == 6).sum())), "Print mean_roll rounded to 2 decimals, then sixes.")
hints:
  - "rng = np.random.default_rng(7), then rolls = rng.integers(1, 7, size=6000)."
  - "(rolls == 6).sum() counts the sixes."
  - "np.bincount counts how many times each whole number appears; [1:] drops the count for 0."
```

```quiz
- q: "Five friends have 2, 2, 3, 5 and 13 stickers. What are the mean and the median?"
  options:
    - "Mean 5, median 3"
    - "Mean 3, median 5"
    - "Mean 5, median 2"
  answer: 0
  explain: "Mean: 25 ÷ 5 = 5. Median: the middle of 2, 2, 3, 5, 13 is 3. The 13 pulls the mean up."
- q: "Which is hardly moved by one very large value?"
  options:
    - "The mean"
    - "The median"
    - "The range"
  answer: 1
  explain: "The median only cares about the middle position. One huge value moves the mean and the range a lot."
- q: "What does the standard deviation tell you?"
  options:
    - "The middle value"
    - "How far from the mean a typical value is: how spread out the data is"
    - "How many values there are"
  answer: 1
  explain: "A small standard deviation means the values are close together; a big one means they are spread out."
- q: "What is the standard deviation of 4, 8, 4, 8?"
  options:
    - "`0`"
    - "`2.0`"
    - "`4.0`"
  answer: 1
  explain: "The mean is 6. Every value is 2 away from it, so the squares are all 4, their mean is 4, and √4 = 2."
- q: "A value has a z-score of −3. What does that mean?"
  options:
    - "It is 3 below zero"
    - "It is 3 standard deviations below the mean: very unusual"
    - "It is the third smallest value"
  answer: 1
  explain: "A z-score counts standard deviations from the mean. Beyond about ±2 or ±3 is unusual."
- q: "Ice cream sales and sunburn go up and down together. What is the best conclusion?"
  options:
    - "Ice cream causes sunburn"
    - "Sunburn makes people buy ice cream"
    - "They are correlated, probably because sunny weather causes both"
  answer: 2
  explain: "Correlation is not causation. Look for a third thing behind both."
```

## Key ideas

- The **mean** shares everything out equally; the **median** is the middle value. Outliers drag the mean, but hardly move the median.
- **Spread** matters as much as the middle. The **standard deviation** is how far a typical value is from the mean: distances, squared, averaged, square-rooted.
- **Percentiles** say what share of the data is below a value; quartiles cut it into quarters. **Histograms** count values in bins to show the shape of the data.
- A **z-score**, (value − mean) ÷ std, says how unusual a value is. Outliers are questions, not mistakes to delete.
- **Correlation** (from −1 to +1) measures how two things move together. Correlation is not causation.
- `np.random.default_rng(seed)` makes repeatable random numbers for simulations.

## New words

- **Statistics**: describing and understanding data with numbers.
- **Mean**: the sum divided by the count; the "fair share".
- **Median**: the middle value when the data is sorted.
- **Outlier**: a value far away from the others.
- **Range**: the biggest value minus the smallest.
- **Variance**: the mean of the squared distances from the mean.
- **Standard deviation**: the square root of the variance; a typical distance from the mean.
- **Percentile**: the value below which a given percentage of the data lies.
- **Histogram**: counts of values in bins, showing the shape of the data.
- **z-score**: how many standard deviations a value is from the mean.
- **Correlation coefficient**: a number from −1 to +1 for how closely two quantities move together.
- **Seed**: a starting number that makes random numbers repeatable.
