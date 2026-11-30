---
title: "Averages and spread: statistics"
status: published
description: Describe a list of numbers with the statistics module - the mean, the median and the mode, how one extreme value can fool the mean, and how standard deviation measures how spread out the numbers are.
objectives:
  - "Work out the mean, the median and the mode, by hand and with the statistics module"
  - "Explain how an outlier changes the mean but hardly changes the median"
  - "Measure how spread out numbers are, with the range and the standard deviation"
  - "Calculate a standard deviation step by step for a small list"
  - "Choose the right average for a question"
---
Two basketball players both score 15 points per game, on average. Should the coach be equally happy with both? Look at their last five games:

```text
Player A: 15, 15, 14, 16, 15
Player B:  0, 30,  5, 25, 15
```

Player A scores about 15 every single game: you can count on them. Player B is sometimes brilliant and sometimes scores nothing. The **average** is the same, but the players are completely different. One number is not enough to describe a list of numbers.

**Statistics** is the part of maths that describes data with a few well-chosen numbers. In this lesson you will learn the most important ones, and Python's **statistics** module, which calculates them for you. They are also the first tools of data science: in Part 3, machine learning starts by measuring data in exactly these ways.

## Three kinds of average

There is more than one way to say what is "typical" in a list of numbers.

### The mean

The **mean** is the average you already know: add everything up, and divide by how many there are. It is what each value would be if everything were shared out equally.

```python run
import statistics

scores = [72, 45, 90, 38, 65, 81, 72]
print(statistics.mean(scores))
print(sum(scores) / len(scores))
```

Both lines give the same answer, about 66.1.

### The median

The **median** is the **middle** value, once the numbers are sorted. Half of the values are below it, and half above.

**In words.** Line up seven children by height. The median height is the height of the child in the middle, the fourth one.

**In numbers.** Sort the scores: 38, 45, 65, **72**, 72, 81, 90. There are 7 values, so the middle one is the 4th: **72**.

When there is an **even** number of values, there are two middle values, and the median is halfway between them. For 2, 4, 6, 8, the middle two are 4 and 6, so the median is 5.

**In Python:**

```python run
import statistics

print(statistics.median([72, 45, 90, 38, 65, 81, 72]))
print(statistics.median([2, 4, 6, 8]))
```

### The mode

The **mode** is the value that appears **most often**. A shoe shop wants to know which size is sold most, so it can order more of that size. The mean shoe size, maybe 38.6, is useless: nobody sells size 38.6 shoes! The mode is the right answer here.

```python run
import statistics

sizes = [38, 40, 38, 42, 39, 38, 40]
print(statistics.mode(sizes))

colours = ["blue", "red", "blue", "green"]
print(statistics.mode(colours))
```

The mode is the only one of the three that also works for things that are not numbers, like colours. If two values are equally common, `statistics.multimode()` gives all of them in a list.

## When the mean lies: outliers

Eight friends compare their weekly pocket money, in euros. Seven of them get between €4 and €7. The eighth one's family is very rich, and she gets €500 a week:

```python run
import statistics

money = [5, 6, 4, 5, 7, 5, 6, 500]
print(f"Mean:   €{statistics.mean(money):.2f}")
print(f"Median: €{statistics.median(money):.2f}")
```

The mean says the "average" friend gets €67.25 a week! That describes **nobody** in the group. The median, €5.50, is much more honest. One extreme value, far away from the others, is called an **outlier**. It pulls the mean towards it, a lot. The median hardly notices it, because it only looks at the middle of the sorted list.

That is why news reports about money, like house prices or salaries, often use the **median**: a few very rich people would make the mean misleading.

| Average | What it is | Good for | Watch out |
|---|---|---|---|
| **mean** | total ÷ count | sharing out equally, most everyday averages | pulled by outliers |
| **median** | the middle value | data with outliers: prices, incomes | ignores how big the extremes are |
| **mode** | the most common value | the most popular choice, sizes, colours | may not be unique |

## How spread out?

Back to the basketball players. Both have a mean of 15. To tell them apart, we need to measure how **spread out** their scores are.

### The range

The simplest measure is the **range**: the biggest value minus the smallest.

```python run
a = [15, 15, 14, 16, 15]
b = [0, 30, 5, 25, 15]
print(max(a) - min(a))
print(max(b) - min(b))
```

Player A's range is 2; player B's is 30. The range is easy, but it only looks at the two most extreme values, and one outlier changes it completely.

### Standard deviation

The **standard deviation** measures how far the values are from the mean, **typically**. A small standard deviation means the values are close together, like player A. A big one means they are spread out, like player B.

Let us work one out by hand, with a small list: 2, 4, 4, 4, 5, 5, 7, 9.

1. **The mean:** (2 + 4 + 4 + 4 + 5 + 5 + 7 + 9) ÷ 8 = 40 ÷ 8 = **5**.
2. **How far is each value from the mean?** −3, −1, −1, −1, 0, 0, 2, 4.
3. **Square each distance**, so that negatives do not cancel out the positives: 9, 1, 1, 1, 0, 0, 4, 16.
4. **The mean of the squares:** (9 + 1 + 1 + 1 + 0 + 0 + 4 + 16) ÷ 8 = 32 ÷ 8 = **4**. This is called the **variance**.
5. **Take the square root**, to get back to the same units as the data: √4 = **2**.

So the standard deviation is 2: the values are typically about 2 away from their mean of 5. Python agrees:

```python run
import statistics

print(statistics.pstdev([2, 4, 4, 4, 5, 5, 7, 9]))
```

`pstdev` stands for "population standard deviation": the one to use when you have **all** the data, as here. (There is also `statistics.stdev`, which divides by one less than the count. Scientists use it when their data is only a small sample of something bigger. You do not need to worry about the difference yet.)

Now the two players:

```python run
import statistics

a = [15, 15, 14, 16, 15]
b = [0, 30, 5, 25, 15]
for name, scores in [("A", a), ("B", b)]:
    print(f"Player {name}: mean {statistics.mean(scores)}, standard deviation {statistics.pstdev(scores):.1f}")
```

Same mean, 15. But player A's standard deviation is about 0.6, and player B's about 11.4. Now the numbers tell the same story as our eyes: player A is far more **consistent**.

## Common mistakes

**The mean of an empty list.** `statistics.mean([])` raises a `StatisticsError`: there is no average of nothing. Check that the list is not empty.

**Forgetting to sort for the median by hand.** The median is the middle of the **sorted** list. (`statistics.median` sorts for you.)

**Using the mean with outliers.** One extreme value can make it describe nobody. Look at the median too.

**Thinking one number is enough.** Always ask about the spread as well as the average.

## Your turn

```exercise
title: Mean, median and mode
prompt: |
  Use the `statistics` module to print the mean (with one decimal), the median and the mode of the scores:

  `Mean: 66.1`, `Median: 72`, `Mode: 72`
starter: |
  import statistics

  scores = [72, 45, 90, 38, 65, 81, 72]
solution: |
  import statistics

  scores = [72, 45, 90, 38, 65, 81, 72]
  print(f"Mean: {statistics.mean(scores):.1f}")
  print(f"Median: {statistics.median(scores)}")
  print(f"Mode: {statistics.mode(scores)}")
tests: |
  check(output_lines == ["Mean: 66.1", "Median: 72", "Mode: 72"], "The output should be: Mean: 66.1 / Median: 72 / Mode: 72")
  check("statistics.median" in source and "statistics.mode" in source, "Use statistics.median and statistics.mode.")
hints:
  - "statistics.mean(scores), statistics.median(scores) and statistics.mode(scores)."
  - "Format the mean with one decimal: {...:.1f}."
```

```exercise
title: The median by hand
prompt: |
  Write `my_median(values)` **without** the statistics module. Sort a copy of the values; if the count is odd, return the middle value; if it is even, return the mean of the two middle values.

  - `my_median([3, 1, 2])` → `2`
  - `my_median([2, 4, 6, 8])` → `5.0`
starter: |
  def my_median(values):
      pass
solution: |
  def my_median(values):
      """Return the median of a non-empty list of numbers."""
      ordered = sorted(values)
      n = len(ordered)
      middle = n // 2
      if n % 2 == 1:
          return ordered[middle]
      return (ordered[middle - 1] + ordered[middle]) / 2
tests: |
  import statistics
  for vals in [[3, 1, 2], [2, 4, 6, 8], [5], [10, 1], [72, 45, 90, 38, 65, 81, 72], [7, 7, 7, 1]]:
      check(my_median(vals) == statistics.median(vals), "my_median({}) should be {}, but it is {}.".format(vals, statistics.median(vals), my_median(vals)))
  v = [3, 1, 2]
  my_median(v)
  check(v == [3, 1, 2], "Do not change the list you are given: sort a copy with sorted().")
  check("statistics" not in source, "Work it out yourself, without the statistics module.")
hints:
  - "ordered = sorted(values) makes a sorted copy."
  - "With n values, the middle index is n // 2. For an even n, the two middle values are at n // 2 - 1 and n // 2."
```

````exercise
title: The outlier
prompt: |
  The starter has the weekly pocket money of eight friends, including one outlier. Print the mean and the median, both with two decimals, first **with** all eight, then **without** the outlier (the biggest value):

  ```text
  With: mean €67.25, median €5.50
  Without: mean €5.43, median €5.00
  ```

  Notice how much the mean changes, and how little the median does.
starter: |
  import statistics

  money = [5, 6, 4, 5, 7, 5, 6, 500]
solution: |
  import statistics

  money = [5, 6, 4, 5, 7, 5, 6, 500]
  without = [m for m in money if m != max(money)]
  print(f"With: mean €{statistics.mean(money):.2f}, median €{statistics.median(money):.2f}")
  print(f"Without: mean €{statistics.mean(without):.2f}, median €{statistics.median(without):.2f}")
tests: |
  check(output_lines == ["With: mean €67.25, median €5.50", "Without: mean €5.43, median €5.00"], "The output should be:\nWith: mean €67.25, median €5.50\nWithout: mean €5.43, median €5.00")
hints:
  - "Make a list without the biggest value, for example with a comprehension that leaves out max(money)."
  - "Use statistics.mean and statistics.median on both lists, with :.2f."
````

```exercise
title: Who is more consistent?
prompt: |
  Write `more_consistent(a, b)`, which takes two lists of scores and returns `"A"` if the first list has the smaller standard deviation (use `statistics.pstdev`), `"B"` if the second has, and `"same"` if they are equal.

  Then print the answer for the two basketball players from the lesson: `A`
starter: |
  import statistics

  def more_consistent(a, b):
      pass
solution: |
  import statistics

  def more_consistent(a, b):
      """Return "A", "B" or "same": whose scores are less spread out."""
      spread_a = statistics.pstdev(a)
      spread_b = statistics.pstdev(b)
      if spread_a < spread_b:
          return "A"
      if spread_b < spread_a:
          return "B"
      return "same"

  print(more_consistent([15, 15, 14, 16, 15], [0, 30, 5, 25, 15]))
tests: |
  check(more_consistent([15, 15, 14, 16, 15], [0, 30, 5, 25, 15]) == "A", "Player A is more consistent.")
  check(more_consistent([1, 9], [5, 5]) == "B", "more_consistent([1, 9], [5, 5]) should be 'B'.")
  check(more_consistent([1, 2, 3], [11, 12, 13]) == "same", "[1, 2, 3] and [11, 12, 13] are equally spread out: 'same'.")
  check(output.strip() == "A", "Print the answer for the two players: A")
  check("pstdev" in source, "Use statistics.pstdev.")
hints:
  - "Work out statistics.pstdev for each list."
  - "The smaller standard deviation means more consistent."
```

```quiz
- q: "What is the median of 7, 1, 5, 3, 9?"
  options:
    - "5"
    - "3"
    - "5.0, the mean"
  answer: 0
  explain: "Sorted: 1, 3, 5, 7, 9. The middle value is 5."
- q: "One person in a group earns a million euros a year, and the rest earn €30,000. Which average describes a typical person best?"
  options:
    - "The mean"
    - "The median"
  answer: 1
  explain: "The outlier pulls the mean up a lot; the median stays with the typical values."
- q: "What is the mode of red, blue, red, green, red, blue?"
  options:
    - "red"
    - "blue"
    - "green"
  answer: 0
  explain: "red appears three times, more than any other colour."
- q: "Two classes both have a mean score of 70. Class X has a standard deviation of 3, class Y of 20. What does that tell you?"
  options:
    - "Class X's scores are all close to 70; class Y's are much more spread out"
    - "Class Y did better"
    - "Nothing"
  answer: 0
  explain: "The standard deviation measures how far the values typically are from the mean."
- q: "What is the range of 4, 9, 2, 7?"
  options:
    - "7"
    - "5.5"
    - "9"
  answer: 0
  explain: "The range is the biggest minus the smallest: 9 − 2 = 7."
```

## Key ideas

- **Statistics** describes data with a few numbers. One average is never the whole story.
- The **mean** is total ÷ count; the **median** is the middle of the sorted values; the **mode** is the most common value.
- An **outlier** pulls the mean a lot, but hardly moves the median.
- The **range** (max − min) and the **standard deviation** measure how **spread out** the values are.
- Standard deviation: distances from the mean, squared, averaged (the **variance**), then square-rooted.
- `statistics.mean`, `median`, `mode`, `multimode` and `pstdev` do the work for you.

## New words

- **Statistics**: the maths of describing and understanding data.
- **Mean**: the total divided by the number of values.
- **Median**: the middle value of the sorted list (or the mean of the two middle values).
- **Mode**: the value that appears most often.
- **Outlier**: a value far away from all the others.
- **Range**: the biggest value minus the smallest.
- **Variance**: the mean of the squared distances from the mean.
- **Standard deviation**: the square root of the variance; how far values typically are from the mean.
