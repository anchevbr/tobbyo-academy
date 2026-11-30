---
title: Showing data clearly
status: published
packages: [numpy]
description: Present findings honestly, choosing the right chart, starting bars at zero, labelling units, showing the base behind percentages, rounding sensibly and avoiding the classic ways charts mislead.
objectives:
  - "Choose a chart type that fits the message"
  - "Recognise and avoid misleading presentations"
  - "Build clear text charts and tables in Python"
---
An analysis is only as good as the way it is communicated. The same numbers can inform or mislead, depending on how they are shown. This lesson is about presenting data so that a busy reader takes away the truth.

## Pick the chart for the message

| Message | Chart |
|---|---|
| compare amounts across categories | bar chart (sorted, starting at zero) |
| show change over time | line chart |
| show how values are distributed | histogram |
| show the relationship between two numbers | scatter plot |
| show a few exact numbers | a small table, or just a sentence |

Pie charts are hard to read with more than two or three slices, and 3D effects distort the size of everything. When in doubt, a sorted bar chart or a simple table is rarely wrong.

## Text charts

You do not need a plotting library to show the shape of data. A bar made of characters, scaled to the largest value, is often enough in a report or a terminal:

```python run
import numpy as np

def bar_chart(labels, values, width=30, unit=""):
    values = np.asarray(values, dtype=float)
    scale = width / values.max()
    for label, v in sorted(zip(labels, values), key=lambda p: -p[1]):
        print(f"{label:<12}{'█' * round(v * scale):<{width}} {v:,.0f}{unit}")

bar_chart(["coffee", "bakery", "tea", "drinks"], [1840, 1210, 330, 560], unit=" €")
```

Sorted bars make the ranking obvious, and the exact value next to each bar means nobody has to guess from the length.

## How charts mislead

**Truncated axes.** A bar chart whose axis starts at 95 instead of 0 makes 96 look twice as big as 98's difference from 95. The same trick happens in text:

```python run
import numpy as np

values = np.array([96.0, 98.0])
for name, base in [("misleading (starts at 95)", 95), ("honest (starts at 0)", 0)]:
    print(name)
    for label, v in zip(["Before", "After"], values):
        print(f"  {label:<7}{'█' * round((v - base) / (values.max() - base) * 30)} {v}")
```

The two values differ by about 2%. The first chart makes it look like a doubling. Bars encode amounts by their **length**, so they must start at zero. (Line charts of values over time may start elsewhere, as long as the axis is clearly labelled.)

**Percentages without the base.** "Complaints doubled!" may mean from 2 to 4. Always show the counts behind a percentage, especially for small groups.

**Cherry-picked windows.** Choosing the start and end dates that tell the story you want. Show the whole period, or explain why you chose the window.

**False precision.** "Average spend: €4.837261" suggests an accuracy the data does not have. Round to what is meaningful, usually 2 or 3 significant figures.

**Hidden uncertainty.** A difference between two small samples may be noise. Say how many observations each number rests on.

## Tables

A good table aligns numbers on the right, uses the same number of decimals within a column, puts units in the header and totals at the bottom:

```python run
rows = [("coffee", 412, 1840.2), ("bakery", 389, 1210.5), ("drinks", 160, 560.0), ("tea", 165, 330.0)]
print(f"{'Category':<10}{'Orders':>8}{'Revenue (€)':>14}{'Share':>8}")
total = sum(r[2] for r in rows)
for name, orders, revenue in rows:
    print(f"{name:<10}{orders:>8}{revenue:>14,.2f}{revenue / total:>8.1%}")
print(f"{'Total':<10}{sum(r[1] for r in rows):>8}{total:>14,.2f}{1:>8.0%}")
```

## Plotting libraries

On your own computer, the standard plotting library is **matplotlib** (pandas and seaborn build on it):

```python
import matplotlib.pyplot as plt

plt.bar(categories, revenue)
plt.ylabel("Revenue (€)")
plt.title("Revenue by category, 9–22 November 2026")
plt.show()
```

The same rules apply: start bars at zero, label the axes with units, give the time period in the title, and sort categories by value unless their order means something.

````exercise
title: A sorted bar chart
prompt: |
  Write `bar_lines(labels, values, width=20)` that **returns** a list of lines for a horizontal bar chart:

  - bars sorted from the largest value to the smallest (ties keep their original order);
  - each line is the label left-aligned in 10 characters, then the bar of `█` characters, then a space and the value with no decimals;
  - the largest bar is exactly `width` characters long, and every other bar has length `round(value / largest * width)`;
  - bars start at zero: a value of 0 has an empty bar.

  For `bar_lines(["tea", "coffee", "juice"], [6, 20, 0], width=10)` the result is:

  ```text
  coffee    ██████████ 20
  tea       ███ 6
  juice      0
  ```
starter: |
  def bar_lines(labels, values, width=20):
      pass
solution: |
  def bar_lines(labels, values, width=20):
      largest = max(values)
      pairs = sorted(zip(labels, values), key=lambda p: -p[1])
      lines = []
      for label, v in pairs:
          length = round(v / largest * width) if largest else 0
          lines.append(f"{label:<10}{'█' * length} {v:.0f}")
      return lines
tests: |
  check(bar_lines(["tea", "coffee", "juice"], [6, 20, 0], width=10) == ["coffee    ██████████ 20", "tea       ███ 6", "juice      0"], "The example should give exactly the three lines shown.")
  lines = bar_lines(["a", "b", "c", "d"], [30, 60, 15, 60])
  check([l.split()[0] for l in lines] == ["b", "d", "a", "c"], "Sort from largest to smallest; equal values keep their original order.")
  check(lines[0].count("█") == 20 and lines[2].count("█") == 10 and lines[3].count("█") == 5, "Bars should be proportional: 60 → 20, 30 → 10, 15 → 5 characters.")
  check(bar_lines(["x"], [7.6], width=4) == ["x         ████ 8"], "Values are shown with no decimals.")
hints:
  - "Sort the (label, value) pairs with `key=lambda p: -p[1]`; Python's sort is stable."
  - "Bar length: `round(value / largest * width)`; the label is `f\"{label:<10}\"`."
````

````exercise
title: Percentages with their base
prompt: |
  Survey answers are stored as a dictionary of counts. Write `share_table(counts)` that **returns** lines like `Very satisfied   46.7%  (28 of 60)`:

  - the answer left-aligned in 16 characters;
  - the share with one decimal and a `%`, right-aligned in 6 characters;
  - two spaces, then the count and the total in brackets;
  - answers ordered from the most to the fewest responses.

  If the total is below 30, add a final line: `Note: only N responses; treat these percentages with caution.`
starter: |
  def share_table(counts):
      pass
solution: |
  def share_table(counts):
      total = sum(counts.values())
      lines = []
      for answer, n in sorted(counts.items(), key=lambda p: -p[1]):
          lines.append(f"{answer:<16}{n / total:>6.1%}  ({n} of {total})")
      if total < 30:
          lines.append(f"Note: only {total} responses; treat these percentages with caution.")
      return lines
tests: |
  lines = share_table({"Satisfied": 20, "Very satisfied": 28, "Unsatisfied": 12})
  check(lines == ["Very satisfied   46.7%  (28 of 60)", "Satisfied        33.3%  (20 of 60)", "Unsatisfied      20.0%  (12 of 60)"], "For 60 responses the table should be exactly as described, with no note.")
  small = share_table({"Yes": 3, "No": 2})
  check(small[:2] == ["Yes              60.0%  (3 of 5)", "No               40.0%  (2 of 5)"], "Small surveys use the same format.")
  check(small[-1] == "Note: only 5 responses; treat these percentages with caution.", "With fewer than 30 responses, add the caution note.")
hints:
  - "`f\"{answer:<16}{n / total:>6.1%}  ({n} of {total})\"` builds one line."
  - "Sort the items by count, largest first, before building the lines."
````

```quiz
- q: "Why must a bar chart's axis start at zero?"
  options:
    - "It looks tidier"
    - "Bars show amounts by their length, so a cut-off axis exaggerates differences"
    - "Charting software requires it"
  answer: 1
  explain: "Truncating the axis makes small differences look large."
- q: "\"Complaints rose by 100%.\" What should a careful reader ask?"
  options:
    - "Which colour was the chart?"
    - "From how many to how many, and over what period?"
    - "Nothing, 100% is clear"
  answer: 1
  explain: "Percentages need their base and context to mean anything."
- q: "Which is best for showing how one number changes over twelve months?"
  options:
    - "A pie chart"
    - "A line chart"
    - "A 3D bar chart"
  answer: 1
  explain: "Lines show change over time; pies are for few-part shares; 3D distorts."
```

## Key ideas

- Match the chart to the message: bars compare, lines show time, histograms show distributions, scatter shows relationships.
- Bars start at zero; label units and periods; sort categories by value.
- Show the base behind percentages, round sensibly, mention sample sizes and uncertainty.
- Clear tables and text charts are often all a report needs.
