---
title: Showing data clearly
status: published
packages: [numpy]
description: Pick the right chart for your message, draw bar charts and histograms in plain text, lay out clear tables, and learn the tricks that make charts mislead, so you never use them and always spot them.
objectives:
  - "Choose a chart that fits the message: bars, lines, histograms, scatter plots or a table"
  - "Draw sorted text bar charts, with bars that start at zero"
  - "Format clear tables with units, aligned numbers and sensible rounding"
  - "Spot misleading charts: cut-off axes, percentages without counts, cherry-picked periods and false precision"
---
You have cleaned a dataset and found something interesting. Now you have to **tell people**. Most people will not read a table of 500 numbers. But show them one good chart, and they understand in two seconds.

That power works both ways. A chart can make the truth obvious, but a chart can also **fool the eye**, like a magician's trick. Advertisers and politicians sometimes use these tricks on purpose. In this lesson you will learn to make charts that tell the truth clearly, and to spot the tricks when other people use them.

## Pick the chart for the message

Before drawing anything, say your message in one sentence. Then pick the chart that shows **that** message best:

| Your message is about... | Use a... | Example |
|---|---|---|
| comparing amounts between groups | **bar chart**, sorted, starting at zero | sales of each drink |
| change over time | **line chart** | temperature through the year |
| how values are spread out | **histogram** | how long deliveries take |
| whether two numbers move together | **scatter plot** (one dot per record) | hours of practice and test marks |
| a few exact numbers | a small **table**, or just a sentence | this month's three key figures |

**Pie charts** are hard to read with more than two or three slices: our eyes are bad at comparing angles. And **3D effects** make the front bars look bigger than the back ones. When in doubt, a sorted bar chart or a simple table is rarely wrong.

## Bar charts in plain text

You do not need a drawing library to show the shape of data. A bar made of characters, scaled so the biggest bar fills the width, works in any report or terminal:

```python run
import numpy as np

def bar_chart(labels, values, width=30, unit=""):
    values = np.asarray(values, dtype=float)
    scale = width / values.max()
    for label, value in sorted(zip(labels, values), key=lambda pair: -pair[1]):
        bar = "#" * round(value * scale)
        print(f"{label:<12}{bar:<{width}} {value:,.0f}{unit}")

bar_chart(["drinks", "bakery", "tea", "juice"], [1840, 1210, 330, 560], unit=" €")
```

Three good habits are built into this little function:

1. **Sorted** from the biggest to the smallest, so the ranking jumps out. (Unless the order means something, like days of the week or age groups: then keep that order.)
2. **Scaled from zero**: each bar's length is its value × the scale, so a bar twice as long really means twice as much.
3. **The exact value** is written next to each bar, so nobody has to guess from the length.

A histogram (Module 13) is a bar chart of counts per bin, and it is drawn the same way.

## How charts mislead

### A cut-off axis

This is the most common trick. A café's customer rating went from 61 to 63 (out of 100). Look at the same two numbers drawn twice:

```python run
values = [61, 63]
labels = ["Before", "After"]
for title, base in [("misleading: the bars start at 60", 60), ("honest: the bars start at 0", 0)]:
    print(title)
    for label, value in zip(labels, values):
        length = round((value - base) / (max(values) - base) * 30)
        print(f"  {label:<7}{'#' * length} {value}")
```

In the first chart, "After" looks **three times** as big as "Before". In the honest chart, they look almost the same, because they **are** almost the same: 63 is only about 3% more than 61.

What happened? A bar shows an amount by its **length**. If the bars start at 60 instead of 0, the "Before" bar is only 1 unit long (61 − 60) and the "After" bar 3 units long (63 − 60). The chart compares 1 with 3, instead of 61 with 63. So the rule is: **bars must start at zero**.

(Line charts are different: they show change over time by their **shape**, so a line chart may start its axis above zero, as long as the axis is clearly labelled.)

### Percentages without their base

"Complaints went up by 100%!" sounds terrible. But it might mean they went from 2 to 4. "75% of users love it!" might mean 3 of 4 people asked. A percentage without its **base** (the counts behind it) can make tiny numbers sound huge. Always show both: "75% (3 of 4 people)".

### Cherry-picked periods

Pick the right start and end dates, and almost anything can look like it is going up, or down. If house prices fell all year except in March, a chart of "February to March" shows a rise. Show the whole period, or explain why you chose the window.

### False precision

"The average customer spends €4.837261." The data cannot possibly be that exact, and the extra digits make it look more scientific than it is. Round to what is meaningful: €4.84, or even "about €5".

### Hiding how much data there is

A difference between two tiny groups is often just luck. "Class A's average is 3 marks higher!" means little if class A has 4 pupils. Say how many values each number rests on.

## Clear tables

When the exact numbers matter, a table is often better than a chart. Good tables follow a few rules: numbers aligned on the **right** (so the units line up under each other), the same number of decimals in each column, units in the header, and totals at the bottom:

```python run
rows = [("drinks", 412, 1840.2), ("bakery", 389, 1210.5), ("juice", 160, 560.0), ("tea", 165, 330.0)]
total = sum(revenue for name, orders, revenue in rows)

print(f"{'Category':<10}{'Orders':>8}{'Revenue (€)':>14}{'Share':>8}")
for name, orders, revenue in rows:
    print(f"{name:<10}{orders:>8}{revenue:>14,.2f}{revenue / total:>8.1%}")
print(f"{'Total':<10}{sum(r[1] for r in rows):>8}{total:>14,.2f}{1:>8.0%}")
```

The f-string formats from Module 2 do all the work: `<10` aligns left in 10 characters, `>8` aligns right, `,.2f` adds thousands commas and 2 decimals, and `.1%` turns 0.627 into `62.7%`.

## Say what it shows

A chart's title should say **what** the reader is looking at: what, where and when. "Revenue by category, Corner Café, 9 to 22 November" is clear. Many good reports go one step further and make the title the **message** itself: "Drinks bring in more than half the revenue". Label the units ("€", "minutes", "%"), and say where the data came from.

## Plotting libraries

On your own computer, the standard drawing library for Python is **matplotlib** (and pandas and seaborn use it underneath). A bar chart looks like this:

```text
import matplotlib.pyplot as plt

plt.bar(categories, revenue)
plt.ylabel("Revenue (€)")
plt.title("Revenue by category, 9 to 22 November")
plt.show()
```

The same rules apply whatever tool draws the chart: start bars at zero, label the axes with units, give the time period, and sort the bars unless their order means something.

## Common mistakes

**Bars that do not start at zero.** They exaggerate differences. Start bar charts at zero.

**A percentage without its count.** Write "75% (3 of 4)", not just "75%".

**Too many decimals.** Round to what the data can support.

**The wrong chart for the message.** Lines for time, bars for comparing groups, histograms for spread.

**No title, units or period.** A chart that does not say what it shows cannot be trusted or checked.

## Your turn

````exercise
title: A sorted bar chart
prompt: |
  Write `bar_lines(labels, values, width=20)`, which **returns** a list of lines for a horizontal bar chart:

  - bars sorted from the biggest value to the smallest (equal values keep their original order);
  - each line is the label, left-aligned in 10 characters, then the bar of `#` characters, then a space and the value with no decimals;
  - the biggest bar is exactly `width` characters long, and every other bar has the length `round(value / biggest * width)`;
  - bars start at zero: a value of 0 has an empty bar.

  For `bar_lines(["tea", "drinks", "juice"], [6, 20, 0], width=10)` the result is:

  ```text
  drinks    ########## 20
  tea       ### 6
  juice      0
  ```
starter: |
  def bar_lines(labels, values, width=20):
      pass
solution: |
  def bar_lines(labels, values, width=20):
      biggest = max(values)
      pairs = sorted(zip(labels, values), key=lambda pair: -pair[1])
      lines = []
      for label, value in pairs:
          length = round(value / biggest * width) if biggest else 0
          lines.append(f"{label:<10}{'#' * length} {value:.0f}")
      return lines
tests: |
  check(bar_lines(["tea", "drinks", "juice"], [6, 20, 0], width=10) == ["drinks    ########## 20", "tea       ### 6", "juice      0"], "The example should give exactly the three lines shown.")
  lines = bar_lines(["a", "b", "c", "d"], [30, 60, 15, 60])
  check([line.split()[0] for line in lines] == ["b", "d", "a", "c"], "Sort from biggest to smallest; equal values keep their original order.")
  check(lines[0].count("#") == 20 and lines[2].count("#") == 10 and lines[3].count("#") == 5, "Bars should be in proportion: 60 → 20, 30 → 10, 15 → 5 characters.")
  check(bar_lines(["x"], [7.6], width=4) == ["x         #### 8"], "Values are shown with no decimals.")
hints:
  - "Sort the (label, value) pairs with key=lambda pair: -pair[1]; Python's sort is stable."
  - "The bar length is round(value / biggest * width); the label is f\"{label:<10}\"."
````

```exercise
title: How much bigger does it look?
prompt: |
  A bar chart shows two values, `a` and `b`, with bars that start at `base` instead of 0. Write `looks_bigger(a, b, base)`, which returns how many times longer the bar for `b` **looks** than the bar for `a`: (b − base) ÷ (a − base), rounded to 2 decimals.

  Then write `really_bigger(a, b)`, which returns how many times bigger `b` **really** is: b ÷ a, rounded to 2 decimals.

  Print both for the rating example in the lesson, a = 61, b = 63 and base = 60: `3.0 1.03`
starter: |
  def looks_bigger(a, b, base):
      pass

  def really_bigger(a, b):
      pass
solution: |
  def looks_bigger(a, b, base):
      return round((b - base) / (a - base), 2)

  def really_bigger(a, b):
      return round(b / a, 2)

  print(looks_bigger(61, 63, 60), really_bigger(61, 63))
tests: |
  check(looks_bigger(61, 63, 60) == 3.0, "looks_bigger(61, 63, 60) should be 3.0.")
  check(really_bigger(61, 63) == 1.03, "really_bigger(61, 63) should be 1.03.")
  check(looks_bigger(40, 80, 0) == really_bigger(40, 80) == 2.0, "When the bars start at 0, the chart is honest: both give 2.0 for 40 and 80.")
  check(looks_bigger(102, 110, 100) == 5.0, "looks_bigger(102, 110, 100) should be 5.0.")
  check(output.strip() == "3.0 1.03", "Print looks_bigger(61, 63, 60) and really_bigger(61, 63).")
hints:
  - "With the bars starting at base, each bar's length is the value minus base."
  - "looks_bigger: round((b - base) / (a - base), 2). really_bigger: round(b / a, 2)."
```

````exercise
title: Percentages with their base
prompt: |
  Survey answers are stored as a dictionary of counts. Write `share_table(counts)`, which **returns** lines like `Very happy       46.7%  (28 of 60)`:

  - the answer, left-aligned in 16 characters;
  - the share with one decimal and a `%`, right-aligned in 6 characters;
  - two spaces, then the count and the total in brackets;
  - answers ordered from the most responses to the fewest.

  If the total is below 30, add one final line: `Note: only N responses; treat these percentages with caution.`
starter: |
  def share_table(counts):
      pass
solution: |
  def share_table(counts):
      total = sum(counts.values())
      lines = []
      for answer, n in sorted(counts.items(), key=lambda pair: -pair[1]):
          lines.append(f"{answer:<16}{n / total:>6.1%}  ({n} of {total})")
      if total < 30:
          lines.append(f"Note: only {total} responses; treat these percentages with caution.")
      return lines
tests: |
  lines = share_table({"Happy": 20, "Very happy": 28, "Unhappy": 12})
  check(lines == ["Very happy       46.7%  (28 of 60)", "Happy            33.3%  (20 of 60)", "Unhappy          20.0%  (12 of 60)"], "For 60 responses the table should be exactly as described, with no note.")
  small = share_table({"Yes": 3, "No": 2})
  check(small[:2] == ["Yes              60.0%  (3 of 5)", "No               40.0%  (2 of 5)"], "Small surveys use the same format.")
  check(small[-1] == "Note: only 5 responses; treat these percentages with caution.", "With fewer than 30 responses, add the caution note.")
hints:
  - "f\"{answer:<16}{n / total:>6.1%}  ({n} of {total})\" builds one line."
  - "Sort the items by count, biggest first, before building the lines."
````

````exercise
title: A tidy table
prompt: |
  Write `money_table(rows)`. Each row is a `(name, orders, revenue)` tuple. Return a list of lines:

  - a header line: `Item` left-aligned in 12 characters, `Orders` right-aligned in 8, `Revenue (€)` right-aligned in 13;
  - one line per row, **in the same order**: the name left-aligned in 12, the orders right-aligned in 8, the revenue right-aligned in 13 with a thousands comma and 2 decimals;
  - a last line for the totals, with `Total` as its name.

  For `[("drinks", 412, 1840.2), ("tea", 165, 330.0)]` the result is:

  ```text
  Item          Orders  Revenue (€)
  drinks           412     1,840.20
  tea              165       330.00
  Total            577     2,170.20
  ```
starter: |
  def money_table(rows):
      pass
solution: |
  def money_table(rows):
      lines = [f"{'Item':<12}{'Orders':>8}{'Revenue (€)':>13}"]
      for name, orders, revenue in rows:
          lines.append(f"{name:<12}{orders:>8}{revenue:>13,.2f}")
      total_orders = sum(orders for name, orders, revenue in rows)
      total_revenue = sum(revenue for name, orders, revenue in rows)
      lines.append(f"{'Total':<12}{total_orders:>8}{total_revenue:>13,.2f}")
      return lines
tests: |
  want = ["Item          Orders  Revenue (€)", "drinks           412     1,840.20", "tea              165       330.00", "Total            577     2,170.20"]
  check(money_table([("drinks", 412, 1840.2), ("tea", 165, 330.0)]) == want, "The example should give exactly the four lines shown.")
  one = money_table([("cake", 3, 12345.678)])
  check(one[1] == "cake               3    12,345.68" and one[2] == "Total              3    12,345.68", "Revenue should have a thousands comma and 2 decimals.")
  check(money_table([]) == ["Item          Orders  Revenue (€)", "Total              0         0.00"], "With no rows, the table has the header and a total of 0.")
hints:
  - "The header: f\"{'Item':<12}{'Orders':>8}{'Revenue (€)':>13}\""
  - "A row: f\"{name:<12}{orders:>8}{revenue:>13,.2f}\""
  - "Add up the orders and the revenue for the last line."
````

```quiz
- q: "Which chart shows how one number changes over twelve months most clearly?"
  options:
    - "A pie chart"
    - "A line chart"
    - "A 3D bar chart"
  answer: 1
  explain: "Lines show change over time. Pies are for a few shares of a whole, and 3D distorts."
- q: "Why must the bars of a bar chart start at zero?"
  options:
    - "It looks tidier"
    - "Bars show amounts by their length, so a cut-off axis exaggerates differences"
    - "Python requires it"
  answer: 1
  explain: "If the bars start at 60, values of 61 and 63 look like 1 and 3."
- q: "\"Complaints rose by 100%.\" What should a careful reader ask?"
  options:
    - "What colour was the chart?"
    - "From how many to how many, and over what period?"
    - "Nothing: 100% is clear"
  answer: 1
  explain: "Percentages need their counts and their context to mean anything."
- q: "Which is the best way to report an average spend?"
  options:
    - "€4.837261"
    - "€4.84, based on 412 orders"
    - "About €4.8372"
  answer: 1
  explain: "Round to what is meaningful, and say how many values the average rests on."
- q: "You want to show whether pupils who practise more get higher marks. Which chart fits?"
  options:
    - "A scatter plot, one dot per pupil"
    - "A pie chart"
    - "A table of names"
  answer: 0
  explain: "A scatter plot shows whether two numbers move together."
```

## Key ideas

- Say your message in one sentence first, then choose the chart: **bars** compare groups, **lines** show time, **histograms** show spread, **scatter plots** show relationships, **tables** give exact numbers.
- Sort bars (unless their order means something), start them at **zero**, and write the values next to them.
- Watch for the tricks: cut-off axes, percentages without counts, cherry-picked periods, false precision and hidden group sizes.
- Clear tables align numbers on the right, keep decimals consistent, put units in the headers and totals at the bottom.
- Titles say what, where and when; label the units and the source.

## New words

- **Bar chart**: bars whose lengths show amounts, one per group.
- **Line chart**: a line joining values over time.
- **Scatter plot**: one dot per record, placed by two numbers.
- **Axis**: the scale along the side or bottom of a chart.
- **Base** (of a percentage): the count the percentage is a share of.
- **matplotlib**: the standard Python library for drawing charts.
