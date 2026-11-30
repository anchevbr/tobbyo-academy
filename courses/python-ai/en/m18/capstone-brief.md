---
title: "Capstone: the brief"
status: published
packages: [numpy]
description: "The capstone project brief: predict which train departures will run late, so passengers can be warned in time. Understand the request, the data and the goal, and explore the data first."
objectives:
  - "Turn a real-world request into a precise machine learning task with a clear goal"
  - "Understand a dataset, and the simplest possible models, before building anything"
  - "Plan the work: features, split, baseline, model, decision, review and documentation"
---
An arch made of stones has one special stone at the very top, in the middle. It is put in last, and it holds all the other stones together. It is called the **capstone**. The capstone of this course is a project that holds together almost everything you have learned: reading files, lists and dictionaries, functions, NumPy, cleaning and exploring data, training a model, testing it honestly and using it responsibly.

In earlier checkpoints you were told exactly what to build. Now it is closer to real work: you get a **request** from people who are not programmers, some **data**, and a **goal**. You will still be guided step by step, but you will also be asked to think like the person in charge. This first lesson is about understanding the problem. You will not train any model yet, and that is on purpose: the most common mistake in real projects is to start building before you understand the problem.

The project runs over five lessons:

| Lesson | What you do |
|---|---|
| The brief (this one) | understand the request, the data and the goal; explore the data |
| Features and a split | turn each departure into numbers and divide the data into three piles |
| Build and evaluate | train a model, choose when to warn, and test it once, honestly |
| Review and reflect | study the mistakes, compare with a bigger model, and find the best possible result |
| Fairness and the model card | check every train line and write the model's "label" |

## The request

Tobbyo Rail (a made-up train company) wants to send passengers a message on their phone when their train is likely to leave **more than five minutes late**. Then a passenger can wait a little longer at home, instead of standing on a cold platform.

The operations team writes to you:

> "Missing a late train is worse than a false warning, but if we cry wolf all the time, people will ignore the warnings. We want to warn about at least 80% of late departures, with as few false warnings as possible."

"Cry wolf" comes from an old story. A shepherd boy shouts "Wolf!" again and again for fun, and the villagers run to help every time. When a real wolf comes, he shouts again, but nobody believes him any more. Warnings that are often wrong stop being useful.

So the team wants two things that pull in opposite directions:

- **Catch the late trains.** Out of all the trains that really are late, warn about at least 80%. In Module 16 this was called **recall**: the share of the real late trains that you found.
- **Do not cry wolf.** Out of all the warnings you send, as many as possible should be right. That is **precision**: the share of your warnings that were correct.

Here is a small example with numbers. Imagine 10 trains were late last week, and your system sent 20 warnings, 8 of them for trains that really were late.

```text
recall    = late trains you warned about ÷ all late trains = 8 ÷ 10 = 0.8   (80%: the goal is met)
precision = correct warnings ÷ all warnings               = 8 ÷ 20 = 0.4   (40%: 12 warnings were false alarms)
```

The goal, in the language of machine learning, is: this is a **classification** task (late or not late). Reach a recall of at least 0.8, and among all the ways of doing that, choose the one with the best precision.

## The data

The file `departures.csv` holds 720 past departures from September to November 2026. Here are its first three lines:

```text
date,hour,line,rain_mm,load,prev_delay_min,late
2026-09-01,5,X7,0.5,0.26,0,0
2026-09-01,8,X7,0.0,0.69,0,0
```

| Column | What it means | Example |
|---|---|---|
| `date` | the day of the departure | `2026-09-01` |
| `hour` | the hour it was meant to leave, from 5 (5 am) to 23 (11 pm) | `8` means 8:00 to 8:59 |
| `line` | which line: `IC52`, `R14`, `S3` or `X7` | like a bus number |
| `rain_mm` | how much rain fell in the hour before, in millimetres | `0.0` means dry |
| `load` | how full the train was expected to be | `0.69` means 69% full; above 1 means more people than seats and standing room |
| `prev_delay_min` | how late the previous train on the same line was, in minutes | `0` means it was on time |
| `late` | the answer we want to predict: 1 if more than 5 minutes late, 0 if not | `0` |

Let us read one line out loud, the way you would explain it to a friend:

```text
2026-09-01,18,X7,0.0,1.14,0,1
```

"On 1 September 2026, the 18:00 X7 train. It was dry. It was 114% full, so it was overcrowded. The train before it was on time. And it **was** late."

The first six columns are things we know **before** the train leaves. The last column, `late`, is only known afterwards. The whole project is about guessing the last column from the first six.

### Made-up data, on purpose

The data is **synthetic**: it was made by a computer program, not recorded from real trains. The program follows a hidden rule ("crowded trains, rain at busy times and late trains before make lateness more likely") and then rolls dice, so that, just like in real life, some trains are late for no visible reason.

Synthetic data is a gift for learning. In real life you never know the true rule, and you only have the data you have. Here, in the review lesson, we will be able to peek at the hidden rule, like a teacher's answer key, and ask: "How close did our model get to the best possible?" We can also make brand-new departures whenever we want, to test the model on trains it has truly never seen.

## The two lazy models

Before building anything clever, look at the two laziest possible "models". They tell you what "good" has to beat.

**Never warn.** Say "on time" for every train. 196 of the 720 departures were late, which is 27%. So "never warn" is right about the other 73%. 73% accuracy sounds good! But its recall is 0: it never warns about a single late train. This is why accuracy alone can fool you when one answer is much more common than the other.

**Always warn.** Send a warning for every train. Now the recall is perfect, 1.0, because every late train got a warning. But the precision is only 0.27: almost three warnings out of four are false alarms. This is the boy who cried wolf.

A good model must do much better than both: catch most late trains (recall at least 0.8) while crying wolf much less often than "always warn" does (precision well above 0.27).

## The goal, written down

Before you start, write down what "done" means. These are the **success criteria**:

1. A clear **baseline** to beat: the lazy models above.
2. A model whose decision rule is chosen on one part of the data (the **validation** set) to reach recall 0.8.
3. An honest result on another part (the **test** set), measured only once, on trains never used for training or for choosing.
4. A check that the model works for **every line**, not just on average.
5. A short **model card**: a document that says what the model is for, how good it is and where it is weak.

## The plan

| Step | What | Course module it comes from |
|---|---|---|
| 1. Explore | late rates by line, hour, weather and crowding | Working with data (14) |
| 2. Features | turn each departure into a row of numbers | NumPy (13) and Machine learning foundations (15) |
| 3. Split | three piles: training, validation and test | Machine learning foundations (15) |
| 4. Model | baseline, then logistic regression | Classification and neural networks (16) |
| 5. Decide | choose when to warn; test once; check each line | Classification and neural networks (16) |
| 6. Review | errors, a bigger model, the best possible result | all of the above |
| 7. Document | a model card with honest limits | Language and modern AI (17) |

## Exercises

The first two exercises are warm-ups on a few departures. The third and fourth explore the full file.

````exercise
title: Read a departure
prompt: |
  Write `parse(line)`, which takes one line of the CSV file (without the newline) and returns a dictionary with the seven columns, each with the right type: `date` and `line` stay text, `hour`, `prev_delay_min` and `late` become `int`, and `rain_mm` and `load` become `float`.

  Then print a sentence for the starter's line, in exactly this form:

  ```text
  18:00 X7: 114% full, rain 0.0 mm, late
  ```

  (Write `on time` instead of `late` when `late` is 0. The load is shown as a whole percentage.)
starter: |
  COLUMNS = ["date", "hour", "line", "rain_mm", "load", "prev_delay_min", "late"]
  text = "2026-09-01,18,X7,0.0,1.14,0,1"

  def parse(line):
      return {}
solution: |
  COLUMNS = ["date", "hour", "line", "rain_mm", "load", "prev_delay_min", "late"]
  text = "2026-09-01,18,X7,0.0,1.14,0,1"

  def parse(line):
      date, hour, train_line, rain, load, prev, late = line.split(",")
      return {
          "date": date,
          "hour": int(hour),
          "line": train_line,
          "rain_mm": float(rain),
          "load": float(load),
          "prev_delay_min": int(prev),
          "late": int(late),
      }

  d = parse(text)
  status = "late" if d["late"] == 1 else "on time"
  print(f"{d['hour']}:00 {d['line']}: {d['load']:.0%} full, rain {d['rain_mm']} mm, {status}")
tests: |
  d = parse("2026-09-01,18,X7,0.0,1.14,0,1")
  check(set(d) == {"date", "hour", "line", "rain_mm", "load", "prev_delay_min", "late"}, "The dictionary needs the seven column names as keys.")
  check(d["hour"] == 18 and isinstance(d["hour"], int), "hour should be the whole number 18.")
  check(d["load"] == 1.14 and isinstance(d["load"], float), "load should be the decimal number 1.14.")
  check(d["late"] == 1 and isinstance(d["late"], int) and d["prev_delay_min"] == 0, "late and prev_delay_min should be whole numbers.")
  e = parse("2026-10-17,11,IC52,11.9,0.64,15,1")
  check(e["rain_mm"] == 11.9 and e["prev_delay_min"] == 15 and e["line"] == "IC52" and e["date"] == "2026-10-17", "parse should work for any line of the file.")
  check(output.strip() == "18:00 X7: 114% full, rain 0.0 mm, late", "Print the sentence exactly as in the example.")
hints:
  - "line.split(',') gives a list of seven pieces of text. You can unpack them into seven names at once."
  - "Convert each piece with int(...) or float(...)."
  - "The format :.0% turns 1.14 into 114%."
````

````exercise
title: Two lazy models
prompt: |
  Write `evaluate(pred, truth)`, which takes two lists of 0s and 1s of the same length (the warnings, and what really happened) and returns a dictionary with `accuracy`, `precision` and `recall`, each rounded to 2 decimals. If there are no warnings at all, the precision is 0.0.

  Then evaluate the two lazy models on the 20 departures in the starter, and print:

  ```text
  never warn: accuracy 0.75, precision 0.00, recall 0.00
  always warn: accuracy 0.25, precision 0.25, recall 1.00
  ```
starter: |
  truth = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0]

  def evaluate(pred, truth):
      return {"accuracy": 0.0, "precision": 0.0, "recall": 0.0}
solution: |
  truth = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0]

  def evaluate(pred, truth):
      tp = sum(1 for p, t in zip(pred, truth) if p == 1 and t == 1)
      fp = sum(1 for p, t in zip(pred, truth) if p == 1 and t == 0)
      fn = sum(1 for p, t in zip(pred, truth) if p == 0 and t == 1)
      correct = sum(1 for p, t in zip(pred, truth) if p == t)
      return {
          "accuracy": round(correct / len(truth), 2),
          "precision": round(tp / (tp + fp), 2) if tp + fp > 0 else 0.0,
          "recall": round(tp / (tp + fn), 2) if tp + fn > 0 else 0.0,
      }

  for name, pred in [("never warn", [0] * len(truth)), ("always warn", [1] * len(truth))]:
      m = evaluate(pred, truth)
      print(f"{name}: accuracy {m['accuracy']:.2f}, precision {m['precision']:.2f}, recall {m['recall']:.2f}")
tests: |
  check(evaluate([0] * 20, truth) == {"accuracy": 0.75, "precision": 0.0, "recall": 0.0}, "Never warning: accuracy 0.75, and precision and recall 0.0.")
  check(evaluate([1] * 20, truth) == {"accuracy": 0.25, "precision": 0.25, "recall": 1.0}, "Always warning: accuracy 0.25, precision 0.25 and recall 1.0.")
  check(evaluate([1, 1, 0, 0], [1, 0, 1, 0]) == {"accuracy": 0.5, "precision": 0.5, "recall": 0.5}, "For pred [1, 1, 0, 0] and truth [1, 0, 1, 0], everything should be 0.5.")
  check(evaluate([1, 0, 0], [1, 1, 1]) == {"accuracy": 0.33, "precision": 1.0, "recall": 0.33}, "One warning, correct, out of three late trains: precision 1.0 and recall 0.33.")
  check(output_lines == ["never warn: accuracy 0.75, precision 0.00, recall 0.00", "always warn: accuracy 0.25, precision 0.25, recall 1.00"], "Print the two lines exactly as in the example.")
hints:
  - "Count three things with zip(pred, truth): warned and late (tp), warned but on time (fp), not warned but late (fn)."
  - "precision = tp / (tp + fp) and recall = tp / (tp + fn). Check that the bottom is not 0 before dividing."
  - "[0] * 20 makes a list of twenty 0s."
````

````exercise
title: Explore the departures
prompt: |
  Load `departures.csv` and compute:

  - `n_rows` and `late_rate` (the share of late departures, rounded to 3 decimals);
  - `by_line`: a dictionary from each line to its late rate (3 decimals), with the keys in alphabetical order;
  - `rain_peak_rate` and `dry_offpeak_rate`: the late rate for departures with rain (`rain_mm > 0`) at peak hours (7, 8, 9, 17, 18 and 19), and for dry departures outside those hours (3 decimals).

  Print a short summary like this one:

  ```text
  720 departures, 27.2% late
    IC52: 28.6%
    R14: 25.0%
    S3: 17.4%
    X7: 36.5%
  rain at peak hours: 60.6% late; dry off-peak: 22.3%
  ```

  Which line would you watch most closely?
files:
  departures.csv: |
    date,hour,line,rain_mm,load,prev_delay_min,late
    2026-09-01,5,X7,0.5,0.26,0,0
    2026-09-01,8,X7,0.0,0.69,0,0
    2026-09-01,15,IC52,0.0,0.29,0,0
    2026-09-01,16,IC52,0.0,0.50,1,0
    2026-09-01,17,IC52,0.0,0.71,1,0
    2026-09-01,17,S3,0.0,1.09,0,0
    2026-09-01,18,X7,0.0,1.14,0,1
    2026-09-01,19,IC52,0.0,0.65,0,0
    2026-09-01,21,IC52,0.0,0.68,8,0
    2026-09-02,9,R14,0.0,0.99,0,0
    2026-09-02,10,X7,0.0,0.67,3,0
    2026-09-02,17,X7,3.3,0.69,0,0
    2026-09-02,20,R14,0.0,0.65,0,0
    2026-09-02,20,X7,0.0,0.62,0,0
    2026-09-02,22,IC52,0.0,0.48,0,0
    2026-09-02,22,S3,3.2,0.65,0,0
    2026-09-02,23,X7,0.0,0.61,8,0
    2026-09-03,13,R14,0.6,0.53,0,1
    2026-09-03,19,R14,0.0,0.89,0,1
    2026-09-03,21,IC52,1.1,0.59,0,0
    2026-09-03,22,IC52,0.0,0.62,0,0
    2026-09-04,7,X7,0.0,1.33,0,0
    2026-09-04,8,X7,0.0,1.19,0,0
    2026-09-04,9,X7,4.4,1.15,0,1
    2026-09-04,12,IC52,0.0,1.02,0,0
    2026-09-04,13,IC52,0.0,0.37,0,1
    2026-09-04,14,IC52,3.1,0.61,1,1
    2026-09-04,17,X7,0.0,0.94,0,0
    2026-09-04,22,IC52,0.0,0.44,2,0
    2026-09-04,22,S3,0.0,0.44,0,0
    2026-09-04,23,IC52,0.0,0.56,0,1
    2026-09-04,23,IC52,0.0,0.49,2,0
    2026-09-04,23,IC52,0.0,0.36,0,1
    2026-09-05,6,X7,0.0,0.14,0,0
    2026-09-05,6,X7,0.0,0.66,4,0
    2026-09-05,9,X7,0.0,1.05,4,1
    2026-09-05,10,X7,0.0,0.53,10,0
    2026-09-05,14,X7,0.0,0.67,1,0
    2026-09-05,16,X7,0.0,0.77,5,0
    2026-09-05,17,X7,0.0,0.90,0,1
    2026-09-05,17,R14,1.6,0.95,0,1
    2026-09-05,17,R14,1.0,0.94,0,0
    2026-09-05,21,IC52,0.0,0.91,2,0
    2026-09-06,7,S3,0.0,1.13,3,0
    2026-09-06,7,X7,0.0,0.82,0,0
    2026-09-06,8,R14,0.0,0.89,0,1
    2026-09-06,9,S3,0.0,1.18,0,0
    2026-09-06,11,IC52,0.0,0.51,0,0
    2026-09-06,13,R14,0.0,0.39,0,0
    2026-09-06,15,S3,0.0,0.49,0,0
    2026-09-06,17,S3,0.0,0.75,0,0
    2026-09-06,20,S3,0.0,0.61,0,0
    2026-09-06,22,IC52,0.0,0.37,0,0
    2026-09-06,23,X7,0.0,0.70,1,0
    2026-09-07,5,X7,0.0,0.78,1,0
    2026-09-07,6,IC52,0.0,0.38,0,0
    2026-09-07,10,S3,4.8,0.38,0,0
    2026-09-07,11,S3,0.0,0.51,0,0
    2026-09-07,12,S3,0.0,0.37,0,0
    2026-09-07,17,R14,0.0,1.14,0,0
    2026-09-07,19,IC52,0.0,0.53,1,0
    2026-09-08,5,R14,0.6,0.51,0,0
    2026-09-08,8,S3,1.2,1.07,0,1
    2026-09-08,9,X7,0.0,0.89,0,0
    2026-09-08,10,IC52,0.0,0.68,0,1
    2026-09-08,19,R14,0.0,0.77,0,0
    2026-09-08,21,R14,0.0,0.27,7,1
    2026-09-08,22,X7,0.0,0.34,3,0
    2026-09-08,22,IC52,0.6,0.40,7,0
    2026-09-09,9,X7,0.0,0.69,0,0
    2026-09-09,11,S3,0.0,0.62,0,0
    2026-09-09,14,S3,1.7,0.39,0,0
    2026-09-09,16,S3,0.0,0.72,4,0
    2026-09-09,17,IC52,2.7,0.84,0,1
    2026-09-09,17,X7,0.0,0.63,2,0
    2026-09-09,23,S3,0.0,0.48,5,0
    2026-09-10,5,R14,0.0,0.42,16,0
    2026-09-10,5,R14,0.0,0.45,4,1
    2026-09-10,5,X7,0.0,0.51,3,0
    2026-09-10,8,X7,0.0,0.92,1,0
    2026-09-10,11,X7,0.0,0.67,5,0
    2026-09-10,14,IC52,0.0,0.59,0,1
    2026-09-10,16,IC52,0.0,0.34,9,0
    2026-09-10,17,S3,0.0,0.93,0,1
    2026-09-10,18,X7,0.0,0.83,0,1
    2026-09-10,19,IC52,3.8,0.88,0,0
    2026-09-10,20,S3,0.0,0.52,4,0
    2026-09-10,21,R14,0.0,0.40,11,0
    2026-09-10,22,IC52,0.0,0.61,2,0
    2026-09-11,9,R14,1.3,0.87,0,1
    2026-09-11,9,R14,0.0,0.80,5,0
    2026-09-11,11,R14,0.0,0.86,0,0
    2026-09-11,11,S3,1.2,0.53,4,0
    2026-09-11,12,IC52,0.0,0.60,2,1
    2026-09-11,16,IC52,0.0,0.68,0,1
    2026-09-11,17,X7,0.3,0.64,1,1
    2026-09-11,18,S3,2.0,0.98,0,1
    2026-09-11,18,IC52,0.0,1.11,0,0
    2026-09-12,5,X7,0.0,0.76,1,1
    2026-09-12,9,IC52,0.0,0.95,0,0
    2026-09-12,10,X7,0.0,0.52,10,0
    2026-09-12,11,IC52,0.0,0.40,0,0
    2026-09-12,23,S3,1.6,0.51,12,0
    2026-09-12,23,S3,0.0,0.32,8,0
    2026-09-13,5,IC52,0.0,0.28,9,0
    2026-09-13,6,IC52,0.0,0.49,7,0
    2026-09-13,8,IC52,0.7,0.93,0,1
    2026-09-13,13,R14,0.0,0.39,1,0
    2026-09-13,13,X7,0.2,0.53,11,0
    2026-09-13,17,X7,1.4,0.86,1,1
    2026-09-13,17,X7,0.5,0.93,4,1
    2026-09-13,19,X7,0.0,1.05,2,1
    2026-09-13,20,R14,4.5,0.42,0,0
    2026-09-14,6,R14,0.0,0.56,0,0
    2026-09-14,6,IC52,0.0,0.66,2,1
    2026-09-14,14,R14,3.5,0.48,0,1
    2026-09-14,14,S3,1.4,0.77,0,0
    2026-09-14,16,R14,0.8,0.66,0,0
    2026-09-14,17,IC52,0.0,0.48,1,0
    2026-09-14,18,X7,0.0,0.94,0,0
    2026-09-14,19,R14,0.0,0.94,0,0
    2026-09-14,20,IC52,0.0,0.55,0,0
    2026-09-14,20,R14,0.0,0.62,6,1
    2026-09-14,22,IC52,5.1,0.68,0,0
    2026-09-15,5,R14,0.0,0.53,0,1
    2026-09-15,11,R14,0.0,0.48,0,0
    2026-09-15,12,S3,0.3,0.32,5,0
    2026-09-15,12,R14,0.0,0.61,1,0
    2026-09-15,13,R14,0.0,0.50,0,0
    2026-09-15,14,R14,0.0,0.33,0,0
    2026-09-15,17,S3,0.1,0.69,0,1
    2026-09-15,17,S3,0.0,1.02,8,0
    2026-09-15,22,IC52,1.9,0.87,0,0
    2026-09-16,9,R14,0.5,1.01,0,0
    2026-09-16,14,IC52,0.0,0.20,0,0
    2026-09-16,20,S3,0.6,0.53,5,0
    2026-09-16,21,R14,0.0,0.57,0,0
    2026-09-17,7,IC52,0.0,0.97,0,0
    2026-09-17,18,IC52,2.5,0.78,0,1
    2026-09-17,19,IC52,0.0,0.55,0,0
    2026-09-17,20,R14,0.0,0.46,0,0
    2026-09-17,21,R14,0.0,0.43,0,0
    2026-09-17,22,R14,0.0,0.38,0,0
    2026-09-18,5,X7,0.0,0.65,4,1
    2026-09-18,9,IC52,0.0,0.92,0,0
    2026-09-18,10,S3,0.0,0.54,6,0
    2026-09-18,12,IC52,2.2,0.62,1,1
    2026-09-18,12,S3,0.0,0.27,0,0
    2026-09-18,13,R14,0.8,0.77,10,1
    2026-09-18,13,X7,0.0,0.34,0,1
    2026-09-18,15,IC52,0.0,0.77,1,0
    2026-09-18,15,X7,0.0,0.75,0,0
    2026-09-18,17,IC52,0.0,0.84,6,0
    2026-09-18,18,S3,0.0,0.81,0,0
    2026-09-18,18,S3,5.0,0.78,0,1
    2026-09-18,19,IC52,0.0,0.75,6,0
    2026-09-18,20,R14,0.0,0.80,0,1
    2026-09-18,20,X7,0.0,0.69,0,1
    2026-09-18,20,S3,0.0,0.37,2,0
    2026-09-18,23,IC52,0.0,0.93,0,1
    2026-09-19,5,S3,0.0,0.48,0,0
    2026-09-19,8,R14,0.0,1.09,3,0
    2026-09-19,9,X7,0.0,0.83,10,1
    2026-09-19,12,X7,0.0,0.59,0,1
    2026-09-19,13,S3,0.0,0.72,9,0
    2026-09-19,14,R14,0.0,0.52,0,0
    2026-09-19,15,R14,0.0,0.31,0,0
    2026-09-19,19,X7,0.0,1.22,0,1
    2026-09-19,19,R14,0.7,1.07,0,0
    2026-09-19,20,S3,0.0,0.79,7,0
    2026-09-19,20,S3,0.0,0.72,12,0
    2026-09-19,21,S3,1.2,0.33,0,0
    2026-09-19,23,S3,0.0,0.17,0,0
    2026-09-20,5,IC52,0.0,0.47,1,0
    2026-09-20,19,X7,0.0,0.82,7,0
    2026-09-20,19,R14,0.0,0.53,0,0
    2026-09-21,5,X7,0.0,0.48,0,0
    2026-09-21,6,R14,0.0,0.80,0,1
    2026-09-21,7,R14,0.0,0.99,0,1
    2026-09-21,8,R14,0.0,1.19,15,1
    2026-09-21,13,IC52,0.3,0.46,0,0
    2026-09-21,14,X7,0.8,0.48,2,0
    2026-09-21,16,R14,11.4,0.78,0,0
    2026-09-21,18,S3,0.0,0.90,0,0
    2026-09-21,22,X7,0.0,0.58,4,1
    2026-09-21,23,R14,3.5,0.61,0,0
    2026-09-21,23,R14,0.0,0.33,4,0
    2026-09-22,7,R14,0.0,0.51,0,1
    2026-09-22,8,X7,0.0,0.98,4,1
    2026-09-22,9,S3,0.0,0.98,9,0
    2026-09-22,10,S3,0.0,0.16,1,0
    2026-09-22,10,IC52,0.0,0.55,0,0
    2026-09-22,13,IC52,0.0,0.71,0,0
    2026-09-22,15,X7,0.0,0.36,0,0
    2026-09-22,16,IC52,0.0,0.34,0,0
    2026-09-22,17,X7,0.0,0.74,7,1
    2026-09-22,21,R14,0.0,0.08,10,0
    2026-09-22,22,R14,1.3,0.43,5,0
    2026-09-22,22,S3,0.0,0.60,0,0
    2026-09-22,23,X7,0.7,0.69,1,0
    2026-09-23,12,R14,0.0,0.21,0,0
    2026-09-23,17,X7,0.0,0.85,0,0
    2026-09-24,5,S3,1.2,0.48,19,1
    2026-09-24,9,R14,0.0,0.69,2,0
    2026-09-24,11,X7,0.0,0.66,0,1
    2026-09-24,11,X7,0.0,0.34,0,0
    2026-09-24,17,S3,0.0,1.10,2,0
    2026-09-24,17,IC52,0.0,0.51,3,0
    2026-09-25,10,R14,1.9,0.85,0,0
    2026-09-25,10,X7,0.5,0.64,0,0
    2026-09-25,11,X7,0.0,0.74,0,0
    2026-09-25,12,S3,0.0,0.60,1,0
    2026-09-25,17,R14,1.7,0.99,0,0
    2026-09-25,21,IC52,2.1,0.43,0,1
    2026-09-26,5,S3,0.0,0.23,0,0
    2026-09-26,6,IC52,2.2,0.41,1,0
    2026-09-26,6,IC52,0.0,0.58,0,0
    2026-09-26,9,X7,5.8,0.67,1,1
    2026-09-26,9,S3,0.0,0.86,0,0
    2026-09-26,11,S3,1.5,0.37,1,0
    2026-09-26,13,X7,2.1,0.52,0,0
    2026-09-26,15,X7,0.0,0.26,7,0
    2026-09-26,17,IC52,0.7,0.86,0,1
    2026-09-26,19,IC52,0.0,1.02,0,1
    2026-09-26,21,R14,0.0,0.74,0,0
    2026-09-27,5,R14,0.0,0.52,0,0
    2026-09-27,5,S3,3.4,0.63,3,0
    2026-09-27,6,X7,0.0,0.55,3,0
    2026-09-27,7,IC52,0.0,0.83,3,0
    2026-09-27,10,S3,0.0,0.69,0,0
    2026-09-27,11,R14,0.0,0.58,0,0
    2026-09-27,15,S3,0.0,0.74,2,0
    2026-09-27,16,R14,0.0,0.53,0,0
    2026-09-27,18,X7,4.1,1.04,0,1
    2026-09-27,20,R14,4.3,0.60,0,0
    2026-09-28,5,R14,0.0,0.80,0,0
    2026-09-28,9,X7,0.0,0.97,3,0
    2026-09-28,9,S3,0.0,0.90,6,0
    2026-09-28,10,R14,3.2,0.52,0,0
    2026-09-28,13,X7,1.4,0.70,8,1
    2026-09-28,15,S3,1.9,0.30,5,0
    2026-09-28,15,S3,1.4,0.41,0,0
    2026-09-28,16,X7,0.0,0.52,2,0
    2026-09-28,19,X7,0.0,0.73,0,0
    2026-09-29,6,X7,0.0,0.75,0,0
    2026-09-29,6,R14,0.0,0.34,2,0
    2026-09-29,7,X7,0.2,0.99,3,1
    2026-09-29,8,S3,0.0,0.84,2,0
    2026-09-29,11,S3,0.0,0.75,5,0
    2026-09-29,11,X7,0.6,0.14,0,0
    2026-09-29,12,X7,0.0,0.90,0,0
    2026-09-29,13,X7,1.8,0.42,1,0
    2026-09-29,16,IC52,0.0,0.49,4,0
    2026-09-29,23,X7,0.0,0.56,0,1
    2026-09-30,9,IC52,0.0,1.03,0,0
    2026-09-30,17,IC52,2.6,0.43,11,0
    2026-09-30,18,IC52,1.7,0.87,2,1
    2026-09-30,21,IC52,0.6,0.63,6,1
    2026-09-30,21,IC52,1.2,0.62,1,0
    2026-10-01,6,S3,0.0,0.27,0,0
    2026-10-01,7,X7,0.9,0.71,3,0
    2026-10-01,9,IC52,0.0,0.60,2,0
    2026-10-01,10,IC52,4.0,0.56,0,0
    2026-10-01,14,IC52,2.3,0.28,6,0
    2026-10-01,14,IC52,0.0,0.56,0,0
    2026-10-01,19,S3,0.5,0.70,1,1
    2026-10-01,21,X7,0.0,0.69,0,0
    2026-10-01,23,IC52,4.2,0.72,0,0
    2026-10-02,19,IC52,0.0,0.63,1,0
    2026-10-02,19,R14,0.0,0.62,0,0
    2026-10-02,22,S3,4.6,0.47,1,0
    2026-10-03,9,S3,0.0,0.89,2,0
    2026-10-03,9,X7,0.0,0.82,0,0
    2026-10-03,10,IC52,0.0,0.26,2,0
    2026-10-03,11,S3,0.0,0.71,0,0
    2026-10-03,12,IC52,0.0,0.72,2,0
    2026-10-03,13,IC52,6.9,0.59,0,0
    2026-10-03,16,R14,0.0,0.44,0,0
    2026-10-03,17,IC52,1.9,0.63,15,1
    2026-10-03,18,R14,0.0,0.66,0,0
    2026-10-03,20,S3,0.0,0.41,0,0
    2026-10-03,21,X7,0.0,0.67,0,0
    2026-10-03,22,S3,2.3,0.36,2,0
    2026-10-04,6,R14,0.0,0.57,2,0
    2026-10-04,9,R14,2.9,0.98,1,1
    2026-10-04,15,IC52,0.0,0.45,8,0
    2026-10-04,16,IC52,0.0,0.47,0,0
    2026-10-04,21,S3,0.0,0.78,0,1
    2026-10-05,5,S3,0.0,0.73,0,0
    2026-10-05,17,S3,0.0,0.58,0,0
    2026-10-05,17,S3,0.0,0.72,0,0
    2026-10-05,18,X7,0.0,0.85,0,1
    2026-10-05,19,IC52,0.0,1.04,0,0
    2026-10-05,22,X7,0.0,0.71,0,0
    2026-10-05,22,X7,0.0,0.07,0,1
    2026-10-05,23,R14,0.0,0.57,4,0
    2026-10-06,9,X7,2.9,0.99,0,1
    2026-10-06,9,X7,0.0,0.95,0,1
    2026-10-06,10,S3,0.0,0.60,6,0
    2026-10-06,17,S3,0.0,1.15,0,1
    2026-10-07,6,R14,0.0,0.63,3,0
    2026-10-07,10,S3,0.0,0.65,7,1
    2026-10-07,11,S3,2.2,0.71,4,0
    2026-10-07,14,R14,5.4,0.51,0,0
    2026-10-07,15,R14,0.0,0.46,0,0
    2026-10-07,16,IC52,0.3,0.45,0,0
    2026-10-07,19,X7,0.0,0.90,0,0
    2026-10-07,20,R14,0.0,0.85,0,0
    2026-10-07,23,X7,0.0,0.95,2,0
    2026-10-08,6,IC52,7.8,0.69,2,1
    2026-10-08,8,IC52,0.0,0.94,0,1
    2026-10-08,10,IC52,3.2,0.62,0,1
    2026-10-08,11,IC52,0.0,0.59,0,0
    2026-10-08,15,R14,0.0,0.39,3,0
    2026-10-08,16,S3,0.0,0.29,20,0
    2026-10-08,18,R14,0.0,0.98,2,1
    2026-10-08,19,X7,0.0,0.63,0,0
    2026-10-09,7,R14,0.0,0.96,1,1
    2026-10-09,7,IC52,6.4,0.86,0,1
    2026-10-09,9,IC52,0.0,0.94,1,1
    2026-10-09,14,S3,0.0,0.73,6,0
    2026-10-09,16,S3,1.6,0.75,0,0
    2026-10-10,7,R14,0.0,0.84,0,0
    2026-10-10,7,IC52,0.0,0.76,0,1
    2026-10-10,8,X7,4.7,0.54,0,0
    2026-10-10,13,X7,0.0,0.07,0,0
    2026-10-10,16,IC52,0.0,0.39,0,0
    2026-10-10,18,S3,0.3,0.59,1,0
    2026-10-10,18,S3,2.2,0.52,0,0
    2026-10-10,20,R14,0.0,0.46,0,0
    2026-10-11,13,X7,3.0,0.64,0,0
    2026-10-11,14,IC52,0.3,0.35,0,0
    2026-10-11,19,S3,0.0,0.74,1,0
    2026-10-11,21,S3,0.5,0.59,0,0
    2026-10-12,10,S3,1.2,0.56,0,0
    2026-10-12,11,X7,0.6,0.77,0,0
    2026-10-12,14,R14,0.0,0.84,0,0
    2026-10-12,14,IC52,0.0,0.35,0,0
    2026-10-12,18,X7,0.0,0.73,0,0
    2026-10-12,20,IC52,0.0,0.48,0,1
    2026-10-13,5,S3,1.4,0.27,5,0
    2026-10-13,8,X7,0.0,1.10,0,0
    2026-10-13,12,X7,0.0,0.65,0,1
    2026-10-13,17,IC52,0.0,0.76,2,0
    2026-10-14,6,R14,1.0,0.38,2,1
    2026-10-14,8,R14,0.0,0.79,0,0
    2026-10-14,12,IC52,0.0,0.55,4,1
    2026-10-14,13,X7,0.0,0.35,5,0
    2026-10-14,14,R14,0.0,0.53,0,0
    2026-10-14,15,R14,0.0,0.80,1,1
    2026-10-14,19,R14,0.0,0.90,0,0
    2026-10-14,20,X7,0.0,0.69,0,1
    2026-10-14,23,X7,3.6,0.77,0,1
    2026-10-15,7,IC52,0.0,0.66,2,0
    2026-10-15,9,IC52,0.0,0.75,2,1
    2026-10-15,16,IC52,0.0,0.66,0,0
    2026-10-15,20,R14,0.0,0.71,0,0
    2026-10-15,21,S3,0.0,0.58,6,0
    2026-10-16,7,X7,0.0,0.64,0,0
    2026-10-16,7,S3,1.8,0.83,0,0
    2026-10-16,13,S3,0.0,0.26,0,0
    2026-10-16,14,X7,0.1,0.73,0,1
    2026-10-16,15,X7,0.0,0.79,1,1
    2026-10-16,15,R14,0.9,0.19,0,0
    2026-10-16,17,X7,0.8,1.06,0,1
    2026-10-16,20,S3,1.0,0.44,0,0
    2026-10-16,22,S3,0.0,0.65,0,0
    2026-10-17,5,X7,0.0,0.72,7,0
    2026-10-17,5,X7,1.2,0.69,1,0
    2026-10-17,11,X7,1.6,0.45,0,0
    2026-10-17,11,IC52,11.9,0.64,15,1
    2026-10-17,11,R14,0.5,0.50,10,1
    2026-10-17,16,S3,0.0,0.71,0,0
    2026-10-17,19,R14,0.0,0.81,0,1
    2026-10-17,21,R14,0.0,0.78,0,0
    2026-10-17,23,X7,0.0,0.51,1,0
    2026-10-17,23,X7,0.0,0.53,0,0
    2026-10-18,8,S3,0.0,1.08,0,1
    2026-10-18,9,X7,0.0,1.15,0,0
    2026-10-18,9,IC52,0.0,0.61,5,0
    2026-10-18,12,IC52,0.0,0.80,0,0
    2026-10-18,15,X7,0.0,0.72,0,0
    2026-10-18,16,X7,0.0,1.06,15,1
    2026-10-18,17,R14,0.0,0.61,2,0
    2026-10-18,18,X7,0.0,0.88,2,0
    2026-10-18,19,R14,0.0,0.63,8,0
    2026-10-18,21,R14,2.8,0.29,1,0
    2026-10-18,21,IC52,0.0,0.85,8,0
    2026-10-19,9,X7,0.0,0.58,10,0
    2026-10-19,10,X7,0.0,0.59,0,1
    2026-10-19,11,IC52,0.0,0.39,1,0
    2026-10-19,11,IC52,0.0,0.50,8,1
    2026-10-19,12,X7,0.0,0.46,0,0
    2026-10-19,15,R14,1.3,0.49,4,1
    2026-10-19,19,IC52,6.0,0.72,0,1
    2026-10-19,20,R14,0.0,0.75,1,0
    2026-10-20,12,S3,0.0,0.58,0,0
    2026-10-20,12,IC52,0.0,0.78,2,1
    2026-10-20,13,S3,0.0,0.44,1,0
    2026-10-20,18,S3,2.8,0.86,3,1
    2026-10-20,19,IC52,0.0,1.12,8,0
    2026-10-20,20,X7,0.0,0.71,0,0
    2026-10-20,21,X7,0.0,0.42,0,0
    2026-10-20,21,X7,0.6,0.59,10,0
    2026-10-20,21,S3,0.0,0.46,6,0
    2026-10-21,7,S3,0.0,0.78,0,1
    2026-10-21,10,S3,0.0,0.38,7,0
    2026-10-21,10,IC52,0.2,0.60,1,0
    2026-10-21,14,S3,2.2,0.48,16,0
    2026-10-21,15,S3,0.0,0.68,6,1
    2026-10-21,15,R14,0.0,0.57,0,1
    2026-10-21,18,IC52,2.3,0.84,0,0
    2026-10-21,20,X7,0.0,0.58,0,1
    2026-10-21,20,IC52,0.0,0.56,5,1
    2026-10-21,21,IC52,0.0,0.45,3,0
    2026-10-22,7,X7,0.0,0.44,3,0
    2026-10-22,14,IC52,0.3,0.50,0,1
    2026-10-22,14,R14,0.0,0.32,0,0
    2026-10-22,14,R14,0.0,0.50,2,0
    2026-10-22,15,R14,2.9,0.45,3,0
    2026-10-22,16,R14,2.5,0.79,4,0
    2026-10-22,19,R14,0.0,0.88,0,0
    2026-10-22,19,S3,0.0,0.73,2,0
    2026-10-22,20,IC52,0.0,0.52,1,0
    2026-10-22,21,IC52,0.0,0.76,0,0
    2026-10-23,6,R14,0.6,0.45,2,0
    2026-10-23,7,R14,0.0,0.99,0,1
    2026-10-23,12,R14,0.0,0.61,0,1
    2026-10-23,12,R14,0.0,0.41,0,1
    2026-10-23,15,S3,0.0,0.60,0,0
    2026-10-23,17,S3,5.3,0.75,0,1
    2026-10-23,19,R14,0.0,1.07,0,1
    2026-10-23,20,IC52,0.0,0.83,0,0
    2026-10-23,20,S3,0.0,0.27,0,0
    2026-10-23,22,IC52,0.0,0.44,5,0
    2026-10-24,5,X7,0.9,0.43,1,0
    2026-10-24,6,R14,0.7,0.69,0,1
    2026-10-24,8,S3,0.8,1.12,6,0
    2026-10-24,10,X7,2.0,0.35,1,1
    2026-10-24,11,R14,0.0,0.75,0,0
    2026-10-24,15,X7,0.9,0.69,0,0
    2026-10-24,15,IC52,1.4,0.63,2,0
    2026-10-24,21,R14,0.1,0.76,0,0
    2026-10-24,21,S3,0.0,1.00,0,1
    2026-10-24,22,IC52,1.2,0.48,0,0
    2026-10-25,11,R14,0.5,0.43,1,1
    2026-10-25,12,R14,0.5,0.68,26,1
    2026-10-25,14,X7,17.7,0.58,1,0
    2026-10-25,16,R14,0.0,0.55,0,0
    2026-10-25,21,IC52,0.0,0.69,4,0
    2026-10-25,22,IC52,0.0,0.39,0,0
    2026-10-25,23,S3,0.0,0.68,0,0
    2026-10-25,23,S3,4.9,0.66,0,0
    2026-10-26,16,R14,0.0,0.70,4,1
    2026-10-26,16,S3,0.0,0.89,0,0
    2026-10-26,16,X7,0.0,0.53,0,1
    2026-10-26,21,X7,0.0,0.46,0,0
    2026-10-27,7,R14,0.0,0.73,0,1
    2026-10-27,7,S3,0.0,0.75,0,0
    2026-10-27,9,S3,0.0,0.94,0,0
    2026-10-27,9,IC52,0.0,1.15,0,1
    2026-10-27,13,X7,0.8,0.87,0,0
    2026-10-27,14,X7,0.0,0.69,2,0
    2026-10-27,18,R14,0.0,0.59,0,0
    2026-10-27,20,R14,0.0,0.38,0,0
    2026-10-27,23,IC52,0.0,0.48,0,0
    2026-10-28,5,IC52,0.0,0.35,0,0
    2026-10-28,6,X7,0.0,0.71,0,0
    2026-10-28,7,R14,1.2,0.78,2,0
    2026-10-28,8,IC52,1.9,0.88,0,0
    2026-10-28,15,X7,0.0,0.30,4,1
    2026-10-28,16,R14,3.4,0.84,1,1
    2026-10-28,17,X7,0.9,1.14,1,0
    2026-10-28,18,IC52,0.0,1.06,8,1
    2026-10-28,21,IC52,1.8,0.68,0,0
    2026-10-28,23,S3,0.0,0.38,8,0
    2026-10-29,9,IC52,0.0,1.09,8,0
    2026-10-29,12,X7,0.0,0.50,1,1
    2026-10-29,17,S3,0.0,0.76,1,0
    2026-10-29,20,X7,7.0,0.46,2,0
    2026-10-29,20,IC52,0.0,0.66,0,1
    2026-10-29,22,IC52,0.0,0.34,0,0
    2026-10-29,22,X7,0.0,0.59,0,1
    2026-10-29,23,S3,1.2,0.56,6,0
    2026-10-30,5,R14,0.0,0.66,2,0
    2026-10-30,6,R14,0.0,0.63,0,0
    2026-10-30,9,S3,3.4,0.62,0,0
    2026-10-30,11,X7,0.0,0.43,12,1
    2026-10-30,15,IC52,0.0,0.81,0,1
    2026-10-30,15,X7,0.0,0.54,0,0
    2026-10-30,15,X7,0.0,0.49,2,0
    2026-10-30,17,R14,0.0,0.84,0,0
    2026-10-30,22,X7,0.8,0.55,3,0
    2026-10-30,23,S3,0.0,0.39,3,1
    2026-10-31,8,X7,0.0,0.67,2,0
    2026-10-31,9,IC52,2.9,0.94,3,1
    2026-10-31,12,S3,0.0,0.75,7,0
    2026-10-31,15,IC52,2.5,0.80,0,0
    2026-10-31,17,X7,0.0,0.80,0,1
    2026-10-31,19,S3,2.0,1.05,0,1
    2026-10-31,20,S3,1.4,0.59,2,0
    2026-10-31,22,IC52,0.0,0.26,3,0
    2026-11-01,5,X7,1.7,0.35,5,1
    2026-11-01,6,IC52,0.0,0.62,0,0
    2026-11-01,11,IC52,0.0,0.72,0,0
    2026-11-01,16,S3,0.0,0.66,3,0
    2026-11-01,19,S3,2.1,0.66,8,0
    2026-11-02,11,X7,0.0,0.47,0,0
    2026-11-02,12,IC52,0.0,0.50,2,0
    2026-11-02,14,X7,0.0,0.45,0,1
    2026-11-02,15,R14,4.1,0.92,0,0
    2026-11-02,18,X7,0.0,0.66,1,1
    2026-11-02,21,S3,0.0,0.63,0,0
    2026-11-02,22,R14,0.0,0.81,0,1
    2026-11-03,5,X7,1.8,0.38,0,0
    2026-11-03,6,S3,0.0,0.27,0,0
    2026-11-03,8,IC52,0.0,0.93,0,0
    2026-11-03,10,S3,1.2,0.65,0,0
    2026-11-03,11,R14,0.1,0.50,0,0
    2026-11-03,16,R14,0.0,0.69,0,0
    2026-11-03,17,S3,0.0,0.82,4,1
    2026-11-03,23,S3,0.0,0.39,0,0
    2026-11-04,7,S3,0.0,1.12,1,0
    2026-11-04,12,X7,4.4,0.45,1,0
    2026-11-04,12,S3,0.0,0.39,0,0
    2026-11-04,12,IC52,2.5,0.54,0,0
    2026-11-04,13,X7,0.0,0.34,0,0
    2026-11-04,14,IC52,0.0,0.77,0,0
    2026-11-04,15,R14,0.0,0.44,2,0
    2026-11-04,15,X7,0.0,0.71,2,0
    2026-11-04,18,IC52,0.0,0.62,0,0
    2026-11-05,5,IC52,0.0,0.68,0,0
    2026-11-05,5,X7,2.4,0.43,5,1
    2026-11-05,7,X7,1.1,0.87,20,1
    2026-11-05,7,R14,0.4,1.01,1,0
    2026-11-05,8,R14,0.0,0.87,3,1
    2026-11-05,11,R14,0.0,0.51,0,0
    2026-11-05,13,S3,0.0,0.52,0,0
    2026-11-05,13,X7,0.0,0.62,0,0
    2026-11-05,13,IC52,0.0,0.38,0,0
    2026-11-05,17,X7,6.7,0.67,0,1
    2026-11-05,17,X7,0.0,0.91,0,0
    2026-11-05,21,IC52,0.0,0.56,11,1
    2026-11-05,21,R14,0.0,0.59,0,0
    2026-11-06,8,S3,2.5,0.72,9,1
    2026-11-06,8,IC52,3.9,0.90,0,1
    2026-11-06,10,X7,0.0,0.62,3,1
    2026-11-06,15,X7,0.0,0.32,4,0
    2026-11-06,19,IC52,0.0,0.50,0,0
    2026-11-06,21,S3,0.0,0.53,1,0
    2026-11-06,22,X7,2.2,0.54,0,1
    2026-11-06,22,IC52,0.0,0.28,7,0
    2026-11-07,6,X7,0.0,0.62,22,0
    2026-11-07,8,R14,0.0,1.13,0,0
    2026-11-07,12,R14,0.0,0.83,0,0
    2026-11-07,12,R14,3.8,0.57,1,0
    2026-11-07,12,R14,0.0,0.70,5,0
    2026-11-07,13,IC52,1.1,0.85,4,1
    2026-11-07,14,S3,0.0,0.72,13,1
    2026-11-07,14,S3,0.0,0.48,0,0
    2026-11-07,20,S3,1.7,0.36,0,0
    2026-11-08,5,S3,0.0,0.53,0,0
    2026-11-08,5,X7,0.0,0.47,8,0
    2026-11-08,8,X7,0.0,1.17,1,0
    2026-11-08,10,S3,4.3,0.79,0,0
    2026-11-08,10,R14,0.5,0.25,0,0
    2026-11-08,10,R14,0.5,0.74,0,0
    2026-11-08,11,IC52,0.0,0.79,0,0
    2026-11-08,14,IC52,0.0,0.72,0,0
    2026-11-08,14,IC52,0.0,0.58,1,0
    2026-11-08,14,IC52,0.0,0.62,0,0
    2026-11-08,16,IC52,0.0,0.65,5,0
    2026-11-08,17,X7,1.2,1.01,1,0
    2026-11-08,20,R14,0.0,0.38,0,0
    2026-11-09,5,IC52,0.0,0.41,3,1
    2026-11-09,6,S3,0.0,0.68,22,1
    2026-11-09,7,S3,0.0,1.04,0,0
    2026-11-09,7,X7,1.1,0.80,0,1
    2026-11-09,9,R14,0.0,0.70,5,1
    2026-11-09,12,R14,0.0,0.67,0,0
    2026-11-09,12,IC52,0.0,0.71,0,0
    2026-11-09,14,S3,1.4,0.63,2,0
    2026-11-09,14,R14,0.0,0.85,3,0
    2026-11-09,23,S3,0.0,0.77,0,0
    2026-11-10,7,S3,0.0,0.72,2,1
    2026-11-10,7,X7,7.6,0.82,2,1
    2026-11-10,9,R14,0.0,0.78,0,0
    2026-11-10,12,IC52,0.0,0.28,0,0
    2026-11-10,13,IC52,0.0,0.75,3,1
    2026-11-10,13,IC52,0.2,0.92,0,0
    2026-11-10,16,S3,1.3,0.44,1,0
    2026-11-10,17,R14,1.1,0.77,0,0
    2026-11-10,18,R14,0.0,0.91,6,0
    2026-11-10,21,R14,1.6,0.55,3,0
    2026-11-10,23,R14,0.8,0.28,0,0
    2026-11-10,23,S3,0.0,0.76,4,0
    2026-11-11,5,R14,0.6,0.45,0,0
    2026-11-11,6,R14,0.2,0.44,5,0
    2026-11-11,9,X7,0.0,0.88,0,0
    2026-11-11,10,X7,0.0,0.28,1,0
    2026-11-11,13,IC52,0.0,0.26,2,0
    2026-11-11,15,X7,3.8,0.31,10,1
    2026-11-11,17,S3,0.0,1.05,0,1
    2026-11-11,18,X7,0.0,0.65,3,0
    2026-11-11,18,R14,0.0,0.92,3,0
    2026-11-11,18,R14,0.0,0.77,0,0
    2026-11-11,18,R14,0.0,0.85,0,0
    2026-11-11,19,X7,1.8,0.90,0,1
    2026-11-11,19,IC52,0.0,0.61,0,0
    2026-11-11,19,IC52,0.0,0.51,3,0
    2026-11-11,21,S3,1.1,0.76,10,0
    2026-11-11,22,R14,2.1,0.63,3,0
    2026-11-11,23,R14,0.0,0.66,9,0
    2026-11-12,9,S3,0.8,0.79,1,0
    2026-11-12,10,X7,0.0,0.49,0,0
    2026-11-12,10,R14,0.0,0.47,0,0
    2026-11-12,11,S3,4.1,0.50,1,0
    2026-11-12,18,S3,2.8,0.96,0,0
    2026-11-12,19,X7,0.0,0.73,0,0
    2026-11-12,20,IC52,0.0,0.69,1,0
    2026-11-13,5,R14,0.7,0.42,1,0
    2026-11-13,5,X7,1.9,0.52,4,1
    2026-11-13,8,X7,0.0,0.78,3,0
    2026-11-13,16,S3,0.0,0.31,10,0
    2026-11-13,17,R14,0.0,0.68,0,0
    2026-11-13,19,IC52,0.0,0.96,3,1
    2026-11-13,20,X7,0.0,0.54,16,1
    2026-11-13,20,S3,5.4,0.74,1,1
    2026-11-13,21,X7,0.5,0.83,1,1
    2026-11-14,7,S3,0.0,0.77,0,0
    2026-11-14,9,S3,0.0,1.16,0,0
    2026-11-14,9,R14,0.0,0.82,3,0
    2026-11-14,13,X7,0.0,0.58,12,1
    2026-11-14,14,X7,0.0,0.48,2,0
    2026-11-14,14,IC52,0.0,0.41,3,1
    2026-11-14,17,S3,0.0,1.09,4,1
    2026-11-15,5,X7,0.0,0.44,0,0
    2026-11-15,8,X7,0.0,1.36,0,0
    2026-11-15,8,S3,0.0,0.83,0,0
    2026-11-15,9,IC52,0.0,0.62,1,0
    2026-11-15,10,S3,1.1,0.59,2,0
    2026-11-15,12,S3,0.0,0.57,0,0
    2026-11-15,13,IC52,0.0,0.46,1,0
    2026-11-15,15,R14,0.0,0.43,0,0
    2026-11-15,17,R14,0.0,0.72,1,0
    2026-11-16,5,X7,0.0,0.74,1,0
    2026-11-16,6,R14,0.0,0.73,0,1
    2026-11-16,7,X7,9.3,1.24,0,1
    2026-11-16,12,X7,0.0,0.68,0,1
    2026-11-16,12,IC52,0.0,0.60,0,0
    2026-11-16,14,S3,0.0,0.82,13,1
    2026-11-16,15,S3,0.0,0.55,0,0
    2026-11-16,22,S3,0.7,0.49,1,0
    2026-11-17,5,IC52,0.0,0.78,0,1
    2026-11-17,6,S3,0.6,0.59,2,0
    2026-11-17,8,IC52,0.0,1.14,0,0
    2026-11-17,11,R14,0.0,0.56,0,1
    2026-11-17,15,IC52,2.6,0.51,0,0
    2026-11-17,17,S3,0.0,0.77,0,0
    2026-11-17,23,R14,0.0,0.55,0,0
    2026-11-18,9,S3,0.4,1.20,0,1
    2026-11-18,16,IC52,0.0,0.71,0,1
    2026-11-18,17,IC52,0.0,0.96,0,0
    2026-11-18,17,R14,0.0,0.81,8,0
    2026-11-18,20,IC52,0.0,0.33,0,0
    2026-11-18,20,X7,0.2,0.42,3,1
    2026-11-19,5,R14,0.1,0.55,0,0
    2026-11-19,8,IC52,0.0,0.83,0,0
    2026-11-19,8,X7,0.0,0.88,0,1
    2026-11-19,9,IC52,0.0,1.13,0,0
    2026-11-19,10,R14,4.4,0.49,0,0
    2026-11-19,10,X7,0.0,0.55,0,0
    2026-11-19,12,S3,0.0,0.74,0,0
    2026-11-19,15,IC52,0.0,0.40,0,0
    2026-11-19,16,X7,0.0,0.57,6,1
    2026-11-19,17,R14,0.0,0.76,0,0
    2026-11-19,18,IC52,0.0,0.70,0,0
    2026-11-19,18,IC52,4.2,1.18,1,1
    2026-11-19,20,IC52,0.0,0.49,0,1
    2026-11-19,22,IC52,2.3,0.73,0,0
    2026-11-19,22,R14,0.0,0.65,2,1
    2026-11-19,22,R14,0.4,0.69,3,1
    2026-11-20,8,S3,0.0,1.18,20,1
    2026-11-20,10,R14,0.0,0.50,0,1
    2026-11-20,12,R14,0.0,0.56,3,0
    2026-11-20,18,R14,0.0,0.97,24,1
    2026-11-20,20,IC52,0.0,0.17,0,0
    2026-11-20,21,S3,0.0,0.54,0,0
    2026-11-20,21,X7,0.0,0.63,0,0
    2026-11-20,23,IC52,0.0,0.60,12,1
    2026-11-20,23,R14,0.0,0.36,2,0
    2026-11-21,6,IC52,0.3,0.85,0,1
    2026-11-21,6,R14,2.7,0.54,8,0
    2026-11-21,8,S3,1.7,1.04,0,0
    2026-11-21,12,X7,3.7,0.60,1,0
    2026-11-21,13,IC52,2.9,0.64,3,0
    2026-11-21,14,S3,0.0,0.67,0,0
    2026-11-21,17,R14,0.0,0.87,0,0
    2026-11-22,5,S3,0.0,0.49,1,0
    2026-11-22,8,S3,0.0,0.72,0,0
    2026-11-22,9,S3,2.5,0.91,0,0
    2026-11-22,10,X7,7.4,0.56,0,0
    2026-11-22,13,S3,0.0,0.66,2,0
    2026-11-22,13,X7,0.0,0.74,9,0
    2026-11-22,15,IC52,0.0,0.68,4,0
    2026-11-22,19,X7,1.4,0.59,9,1
    2026-11-22,20,R14,0.0,0.45,0,0
    2026-11-23,6,R14,0.0,0.57,3,0
    2026-11-23,7,R14,0.0,0.88,3,0
    2026-11-23,8,X7,0.0,0.90,0,1
    2026-11-23,9,X7,0.0,0.89,0,1
    2026-11-23,11,IC52,0.0,0.38,0,0
    2026-11-23,12,X7,0.6,0.62,0,0
    2026-11-23,15,X7,0.0,0.52,10,1
    2026-11-23,16,X7,0.0,0.27,1,0
    2026-11-23,16,X7,0.0,0.43,2,0
    2026-11-23,17,R14,0.0,0.67,0,0
    2026-11-23,20,X7,1.8,0.39,0,0
    2026-11-23,22,S3,0.0,0.66,0,0
    2026-11-23,22,X7,0.0,0.21,0,0
starter: |
  import csv
  import numpy as np
solution: |
  import csv
  import numpy as np

  with open("departures.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))

  late = np.array([int(r["late"]) for r in rows])
  line = np.array([r["line"] for r in rows])
  hour = np.array([int(r["hour"]) for r in rows])
  rain = np.array([float(r["rain_mm"]) for r in rows])
  peak = np.isin(hour, [7, 8, 9, 17, 18, 19])

  n_rows = len(rows)
  late_rate = round(float(late.mean()), 3)
  by_line = {str(l): round(float(late[line == l].mean()), 3) for l in sorted(set(line))}
  rain_peak_rate = round(float(late[(rain > 0) & peak].mean()), 3)
  dry_offpeak_rate = round(float(late[(rain == 0) & ~peak].mean()), 3)

  print(f"{n_rows} departures, {late_rate:.1%} late")
  for l, r in by_line.items():
      print(f"  {l}: {r:.1%}")
  print(f"rain at peak hours: {rain_peak_rate:.1%} late; dry off-peak: {dry_offpeak_rate:.1%}")
tests: |
  import csv, numpy as np
  with open("departures.csv", encoding="utf-8", newline="") as f:
      R = list(csv.DictReader(f))
  L = np.array([int(r["late"]) for r in R]); Ln = np.array([r["line"] for r in R])
  H = np.array([int(r["hour"]) for r in R]); Rn = np.array([float(r["rain_mm"]) for r in R]); P = np.isin(H, [7, 8, 9, 17, 18, 19])
  check(n_rows == 720 and late_rate == round(float(L.mean()), 3), "There are 720 departures; late_rate should be {}.".format(round(float(L.mean()), 3)))
  want = {l: round(float(L[Ln == l].mean()), 3) for l in sorted(set(Ln))}
  check(by_line == want and list(by_line) == sorted(want), "by_line should be {}".format(want))
  check(rain_peak_rate == round(float(L[(Rn > 0) & P].mean()), 3) and dry_offpeak_rate == round(float(L[(Rn == 0) & ~P].mean()), 3), "Check the masks for rain at peak hours and dry off-peak departures.")
  check(rain_peak_rate > dry_offpeak_rate, "Rain at peak hours should show a higher late rate than dry off-peak departures.")
  check(len(output_lines) == 6 and output_lines[0] == "720 departures, 27.2% late", "Print the summary: the total, one line per train line, and the rain line.")
hints:
  - "Build NumPy columns for late, line, hour and rain, then use masks, as in Module 14."
  - "`np.isin(hour, [7, 8, 9, 17, 18, 19])` gives True at the peak hours."
  - "Combine masks with & (and) and flip one with ~ (not). Put each comparison in brackets."
````

The X7 line is late more than a third of the time, while S3 is late about one time in six. And look at the rain line: when it rains at a busy hour, 61% of trains are late, almost three times as many as on a dry, quiet hour. Remember that number: it will matter when we build the features.

````exercise
title: Late by time of day
prompt: |
  Write `time_of_day(hour)`, which returns one of five names:

  | Hours | Name |
  |---|---|
  | 5 to 6 | `early` |
  | 7 to 9 | `morning peak` |
  | 10 to 16 | `daytime` |
  | 17 to 19 | `evening peak` |
  | 20 to 23 | `late evening` |

  Then compute `rates`, a dictionary from each name (in the order of the table) to the late rate of its departures, rounded to 3 decimals. Print a small bar chart with one `#` for every full 5% (so the number of `#` is `int(rate * 20)`), with the name padded to 13 characters:

  ```text
  early         25% #####
  morning peak  38% #######
  daytime       23% ####
  evening peak  36% #######
  late evening  21% ####
  ```
files:
  departures.csv: |
    date,hour,line,rain_mm,load,prev_delay_min,late
    2026-09-01,5,X7,0.5,0.26,0,0
    2026-09-01,8,X7,0.0,0.69,0,0
    2026-09-01,15,IC52,0.0,0.29,0,0
    2026-09-01,16,IC52,0.0,0.50,1,0
    2026-09-01,17,IC52,0.0,0.71,1,0
    2026-09-01,17,S3,0.0,1.09,0,0
    2026-09-01,18,X7,0.0,1.14,0,1
    2026-09-01,19,IC52,0.0,0.65,0,0
    2026-09-01,21,IC52,0.0,0.68,8,0
    2026-09-02,9,R14,0.0,0.99,0,0
    2026-09-02,10,X7,0.0,0.67,3,0
    2026-09-02,17,X7,3.3,0.69,0,0
    2026-09-02,20,R14,0.0,0.65,0,0
    2026-09-02,20,X7,0.0,0.62,0,0
    2026-09-02,22,IC52,0.0,0.48,0,0
    2026-09-02,22,S3,3.2,0.65,0,0
    2026-09-02,23,X7,0.0,0.61,8,0
    2026-09-03,13,R14,0.6,0.53,0,1
    2026-09-03,19,R14,0.0,0.89,0,1
    2026-09-03,21,IC52,1.1,0.59,0,0
    2026-09-03,22,IC52,0.0,0.62,0,0
    2026-09-04,7,X7,0.0,1.33,0,0
    2026-09-04,8,X7,0.0,1.19,0,0
    2026-09-04,9,X7,4.4,1.15,0,1
    2026-09-04,12,IC52,0.0,1.02,0,0
    2026-09-04,13,IC52,0.0,0.37,0,1
    2026-09-04,14,IC52,3.1,0.61,1,1
    2026-09-04,17,X7,0.0,0.94,0,0
    2026-09-04,22,IC52,0.0,0.44,2,0
    2026-09-04,22,S3,0.0,0.44,0,0
    2026-09-04,23,IC52,0.0,0.56,0,1
    2026-09-04,23,IC52,0.0,0.49,2,0
    2026-09-04,23,IC52,0.0,0.36,0,1
    2026-09-05,6,X7,0.0,0.14,0,0
    2026-09-05,6,X7,0.0,0.66,4,0
    2026-09-05,9,X7,0.0,1.05,4,1
    2026-09-05,10,X7,0.0,0.53,10,0
    2026-09-05,14,X7,0.0,0.67,1,0
    2026-09-05,16,X7,0.0,0.77,5,0
    2026-09-05,17,X7,0.0,0.90,0,1
    2026-09-05,17,R14,1.6,0.95,0,1
    2026-09-05,17,R14,1.0,0.94,0,0
    2026-09-05,21,IC52,0.0,0.91,2,0
    2026-09-06,7,S3,0.0,1.13,3,0
    2026-09-06,7,X7,0.0,0.82,0,0
    2026-09-06,8,R14,0.0,0.89,0,1
    2026-09-06,9,S3,0.0,1.18,0,0
    2026-09-06,11,IC52,0.0,0.51,0,0
    2026-09-06,13,R14,0.0,0.39,0,0
    2026-09-06,15,S3,0.0,0.49,0,0
    2026-09-06,17,S3,0.0,0.75,0,0
    2026-09-06,20,S3,0.0,0.61,0,0
    2026-09-06,22,IC52,0.0,0.37,0,0
    2026-09-06,23,X7,0.0,0.70,1,0
    2026-09-07,5,X7,0.0,0.78,1,0
    2026-09-07,6,IC52,0.0,0.38,0,0
    2026-09-07,10,S3,4.8,0.38,0,0
    2026-09-07,11,S3,0.0,0.51,0,0
    2026-09-07,12,S3,0.0,0.37,0,0
    2026-09-07,17,R14,0.0,1.14,0,0
    2026-09-07,19,IC52,0.0,0.53,1,0
    2026-09-08,5,R14,0.6,0.51,0,0
    2026-09-08,8,S3,1.2,1.07,0,1
    2026-09-08,9,X7,0.0,0.89,0,0
    2026-09-08,10,IC52,0.0,0.68,0,1
    2026-09-08,19,R14,0.0,0.77,0,0
    2026-09-08,21,R14,0.0,0.27,7,1
    2026-09-08,22,X7,0.0,0.34,3,0
    2026-09-08,22,IC52,0.6,0.40,7,0
    2026-09-09,9,X7,0.0,0.69,0,0
    2026-09-09,11,S3,0.0,0.62,0,0
    2026-09-09,14,S3,1.7,0.39,0,0
    2026-09-09,16,S3,0.0,0.72,4,0
    2026-09-09,17,IC52,2.7,0.84,0,1
    2026-09-09,17,X7,0.0,0.63,2,0
    2026-09-09,23,S3,0.0,0.48,5,0
    2026-09-10,5,R14,0.0,0.42,16,0
    2026-09-10,5,R14,0.0,0.45,4,1
    2026-09-10,5,X7,0.0,0.51,3,0
    2026-09-10,8,X7,0.0,0.92,1,0
    2026-09-10,11,X7,0.0,0.67,5,0
    2026-09-10,14,IC52,0.0,0.59,0,1
    2026-09-10,16,IC52,0.0,0.34,9,0
    2026-09-10,17,S3,0.0,0.93,0,1
    2026-09-10,18,X7,0.0,0.83,0,1
    2026-09-10,19,IC52,3.8,0.88,0,0
    2026-09-10,20,S3,0.0,0.52,4,0
    2026-09-10,21,R14,0.0,0.40,11,0
    2026-09-10,22,IC52,0.0,0.61,2,0
    2026-09-11,9,R14,1.3,0.87,0,1
    2026-09-11,9,R14,0.0,0.80,5,0
    2026-09-11,11,R14,0.0,0.86,0,0
    2026-09-11,11,S3,1.2,0.53,4,0
    2026-09-11,12,IC52,0.0,0.60,2,1
    2026-09-11,16,IC52,0.0,0.68,0,1
    2026-09-11,17,X7,0.3,0.64,1,1
    2026-09-11,18,S3,2.0,0.98,0,1
    2026-09-11,18,IC52,0.0,1.11,0,0
    2026-09-12,5,X7,0.0,0.76,1,1
    2026-09-12,9,IC52,0.0,0.95,0,0
    2026-09-12,10,X7,0.0,0.52,10,0
    2026-09-12,11,IC52,0.0,0.40,0,0
    2026-09-12,23,S3,1.6,0.51,12,0
    2026-09-12,23,S3,0.0,0.32,8,0
    2026-09-13,5,IC52,0.0,0.28,9,0
    2026-09-13,6,IC52,0.0,0.49,7,0
    2026-09-13,8,IC52,0.7,0.93,0,1
    2026-09-13,13,R14,0.0,0.39,1,0
    2026-09-13,13,X7,0.2,0.53,11,0
    2026-09-13,17,X7,1.4,0.86,1,1
    2026-09-13,17,X7,0.5,0.93,4,1
    2026-09-13,19,X7,0.0,1.05,2,1
    2026-09-13,20,R14,4.5,0.42,0,0
    2026-09-14,6,R14,0.0,0.56,0,0
    2026-09-14,6,IC52,0.0,0.66,2,1
    2026-09-14,14,R14,3.5,0.48,0,1
    2026-09-14,14,S3,1.4,0.77,0,0
    2026-09-14,16,R14,0.8,0.66,0,0
    2026-09-14,17,IC52,0.0,0.48,1,0
    2026-09-14,18,X7,0.0,0.94,0,0
    2026-09-14,19,R14,0.0,0.94,0,0
    2026-09-14,20,IC52,0.0,0.55,0,0
    2026-09-14,20,R14,0.0,0.62,6,1
    2026-09-14,22,IC52,5.1,0.68,0,0
    2026-09-15,5,R14,0.0,0.53,0,1
    2026-09-15,11,R14,0.0,0.48,0,0
    2026-09-15,12,S3,0.3,0.32,5,0
    2026-09-15,12,R14,0.0,0.61,1,0
    2026-09-15,13,R14,0.0,0.50,0,0
    2026-09-15,14,R14,0.0,0.33,0,0
    2026-09-15,17,S3,0.1,0.69,0,1
    2026-09-15,17,S3,0.0,1.02,8,0
    2026-09-15,22,IC52,1.9,0.87,0,0
    2026-09-16,9,R14,0.5,1.01,0,0
    2026-09-16,14,IC52,0.0,0.20,0,0
    2026-09-16,20,S3,0.6,0.53,5,0
    2026-09-16,21,R14,0.0,0.57,0,0
    2026-09-17,7,IC52,0.0,0.97,0,0
    2026-09-17,18,IC52,2.5,0.78,0,1
    2026-09-17,19,IC52,0.0,0.55,0,0
    2026-09-17,20,R14,0.0,0.46,0,0
    2026-09-17,21,R14,0.0,0.43,0,0
    2026-09-17,22,R14,0.0,0.38,0,0
    2026-09-18,5,X7,0.0,0.65,4,1
    2026-09-18,9,IC52,0.0,0.92,0,0
    2026-09-18,10,S3,0.0,0.54,6,0
    2026-09-18,12,IC52,2.2,0.62,1,1
    2026-09-18,12,S3,0.0,0.27,0,0
    2026-09-18,13,R14,0.8,0.77,10,1
    2026-09-18,13,X7,0.0,0.34,0,1
    2026-09-18,15,IC52,0.0,0.77,1,0
    2026-09-18,15,X7,0.0,0.75,0,0
    2026-09-18,17,IC52,0.0,0.84,6,0
    2026-09-18,18,S3,0.0,0.81,0,0
    2026-09-18,18,S3,5.0,0.78,0,1
    2026-09-18,19,IC52,0.0,0.75,6,0
    2026-09-18,20,R14,0.0,0.80,0,1
    2026-09-18,20,X7,0.0,0.69,0,1
    2026-09-18,20,S3,0.0,0.37,2,0
    2026-09-18,23,IC52,0.0,0.93,0,1
    2026-09-19,5,S3,0.0,0.48,0,0
    2026-09-19,8,R14,0.0,1.09,3,0
    2026-09-19,9,X7,0.0,0.83,10,1
    2026-09-19,12,X7,0.0,0.59,0,1
    2026-09-19,13,S3,0.0,0.72,9,0
    2026-09-19,14,R14,0.0,0.52,0,0
    2026-09-19,15,R14,0.0,0.31,0,0
    2026-09-19,19,X7,0.0,1.22,0,1
    2026-09-19,19,R14,0.7,1.07,0,0
    2026-09-19,20,S3,0.0,0.79,7,0
    2026-09-19,20,S3,0.0,0.72,12,0
    2026-09-19,21,S3,1.2,0.33,0,0
    2026-09-19,23,S3,0.0,0.17,0,0
    2026-09-20,5,IC52,0.0,0.47,1,0
    2026-09-20,19,X7,0.0,0.82,7,0
    2026-09-20,19,R14,0.0,0.53,0,0
    2026-09-21,5,X7,0.0,0.48,0,0
    2026-09-21,6,R14,0.0,0.80,0,1
    2026-09-21,7,R14,0.0,0.99,0,1
    2026-09-21,8,R14,0.0,1.19,15,1
    2026-09-21,13,IC52,0.3,0.46,0,0
    2026-09-21,14,X7,0.8,0.48,2,0
    2026-09-21,16,R14,11.4,0.78,0,0
    2026-09-21,18,S3,0.0,0.90,0,0
    2026-09-21,22,X7,0.0,0.58,4,1
    2026-09-21,23,R14,3.5,0.61,0,0
    2026-09-21,23,R14,0.0,0.33,4,0
    2026-09-22,7,R14,0.0,0.51,0,1
    2026-09-22,8,X7,0.0,0.98,4,1
    2026-09-22,9,S3,0.0,0.98,9,0
    2026-09-22,10,S3,0.0,0.16,1,0
    2026-09-22,10,IC52,0.0,0.55,0,0
    2026-09-22,13,IC52,0.0,0.71,0,0
    2026-09-22,15,X7,0.0,0.36,0,0
    2026-09-22,16,IC52,0.0,0.34,0,0
    2026-09-22,17,X7,0.0,0.74,7,1
    2026-09-22,21,R14,0.0,0.08,10,0
    2026-09-22,22,R14,1.3,0.43,5,0
    2026-09-22,22,S3,0.0,0.60,0,0
    2026-09-22,23,X7,0.7,0.69,1,0
    2026-09-23,12,R14,0.0,0.21,0,0
    2026-09-23,17,X7,0.0,0.85,0,0
    2026-09-24,5,S3,1.2,0.48,19,1
    2026-09-24,9,R14,0.0,0.69,2,0
    2026-09-24,11,X7,0.0,0.66,0,1
    2026-09-24,11,X7,0.0,0.34,0,0
    2026-09-24,17,S3,0.0,1.10,2,0
    2026-09-24,17,IC52,0.0,0.51,3,0
    2026-09-25,10,R14,1.9,0.85,0,0
    2026-09-25,10,X7,0.5,0.64,0,0
    2026-09-25,11,X7,0.0,0.74,0,0
    2026-09-25,12,S3,0.0,0.60,1,0
    2026-09-25,17,R14,1.7,0.99,0,0
    2026-09-25,21,IC52,2.1,0.43,0,1
    2026-09-26,5,S3,0.0,0.23,0,0
    2026-09-26,6,IC52,2.2,0.41,1,0
    2026-09-26,6,IC52,0.0,0.58,0,0
    2026-09-26,9,X7,5.8,0.67,1,1
    2026-09-26,9,S3,0.0,0.86,0,0
    2026-09-26,11,S3,1.5,0.37,1,0
    2026-09-26,13,X7,2.1,0.52,0,0
    2026-09-26,15,X7,0.0,0.26,7,0
    2026-09-26,17,IC52,0.7,0.86,0,1
    2026-09-26,19,IC52,0.0,1.02,0,1
    2026-09-26,21,R14,0.0,0.74,0,0
    2026-09-27,5,R14,0.0,0.52,0,0
    2026-09-27,5,S3,3.4,0.63,3,0
    2026-09-27,6,X7,0.0,0.55,3,0
    2026-09-27,7,IC52,0.0,0.83,3,0
    2026-09-27,10,S3,0.0,0.69,0,0
    2026-09-27,11,R14,0.0,0.58,0,0
    2026-09-27,15,S3,0.0,0.74,2,0
    2026-09-27,16,R14,0.0,0.53,0,0
    2026-09-27,18,X7,4.1,1.04,0,1
    2026-09-27,20,R14,4.3,0.60,0,0
    2026-09-28,5,R14,0.0,0.80,0,0
    2026-09-28,9,X7,0.0,0.97,3,0
    2026-09-28,9,S3,0.0,0.90,6,0
    2026-09-28,10,R14,3.2,0.52,0,0
    2026-09-28,13,X7,1.4,0.70,8,1
    2026-09-28,15,S3,1.9,0.30,5,0
    2026-09-28,15,S3,1.4,0.41,0,0
    2026-09-28,16,X7,0.0,0.52,2,0
    2026-09-28,19,X7,0.0,0.73,0,0
    2026-09-29,6,X7,0.0,0.75,0,0
    2026-09-29,6,R14,0.0,0.34,2,0
    2026-09-29,7,X7,0.2,0.99,3,1
    2026-09-29,8,S3,0.0,0.84,2,0
    2026-09-29,11,S3,0.0,0.75,5,0
    2026-09-29,11,X7,0.6,0.14,0,0
    2026-09-29,12,X7,0.0,0.90,0,0
    2026-09-29,13,X7,1.8,0.42,1,0
    2026-09-29,16,IC52,0.0,0.49,4,0
    2026-09-29,23,X7,0.0,0.56,0,1
    2026-09-30,9,IC52,0.0,1.03,0,0
    2026-09-30,17,IC52,2.6,0.43,11,0
    2026-09-30,18,IC52,1.7,0.87,2,1
    2026-09-30,21,IC52,0.6,0.63,6,1
    2026-09-30,21,IC52,1.2,0.62,1,0
    2026-10-01,6,S3,0.0,0.27,0,0
    2026-10-01,7,X7,0.9,0.71,3,0
    2026-10-01,9,IC52,0.0,0.60,2,0
    2026-10-01,10,IC52,4.0,0.56,0,0
    2026-10-01,14,IC52,2.3,0.28,6,0
    2026-10-01,14,IC52,0.0,0.56,0,0
    2026-10-01,19,S3,0.5,0.70,1,1
    2026-10-01,21,X7,0.0,0.69,0,0
    2026-10-01,23,IC52,4.2,0.72,0,0
    2026-10-02,19,IC52,0.0,0.63,1,0
    2026-10-02,19,R14,0.0,0.62,0,0
    2026-10-02,22,S3,4.6,0.47,1,0
    2026-10-03,9,S3,0.0,0.89,2,0
    2026-10-03,9,X7,0.0,0.82,0,0
    2026-10-03,10,IC52,0.0,0.26,2,0
    2026-10-03,11,S3,0.0,0.71,0,0
    2026-10-03,12,IC52,0.0,0.72,2,0
    2026-10-03,13,IC52,6.9,0.59,0,0
    2026-10-03,16,R14,0.0,0.44,0,0
    2026-10-03,17,IC52,1.9,0.63,15,1
    2026-10-03,18,R14,0.0,0.66,0,0
    2026-10-03,20,S3,0.0,0.41,0,0
    2026-10-03,21,X7,0.0,0.67,0,0
    2026-10-03,22,S3,2.3,0.36,2,0
    2026-10-04,6,R14,0.0,0.57,2,0
    2026-10-04,9,R14,2.9,0.98,1,1
    2026-10-04,15,IC52,0.0,0.45,8,0
    2026-10-04,16,IC52,0.0,0.47,0,0
    2026-10-04,21,S3,0.0,0.78,0,1
    2026-10-05,5,S3,0.0,0.73,0,0
    2026-10-05,17,S3,0.0,0.58,0,0
    2026-10-05,17,S3,0.0,0.72,0,0
    2026-10-05,18,X7,0.0,0.85,0,1
    2026-10-05,19,IC52,0.0,1.04,0,0
    2026-10-05,22,X7,0.0,0.71,0,0
    2026-10-05,22,X7,0.0,0.07,0,1
    2026-10-05,23,R14,0.0,0.57,4,0
    2026-10-06,9,X7,2.9,0.99,0,1
    2026-10-06,9,X7,0.0,0.95,0,1
    2026-10-06,10,S3,0.0,0.60,6,0
    2026-10-06,17,S3,0.0,1.15,0,1
    2026-10-07,6,R14,0.0,0.63,3,0
    2026-10-07,10,S3,0.0,0.65,7,1
    2026-10-07,11,S3,2.2,0.71,4,0
    2026-10-07,14,R14,5.4,0.51,0,0
    2026-10-07,15,R14,0.0,0.46,0,0
    2026-10-07,16,IC52,0.3,0.45,0,0
    2026-10-07,19,X7,0.0,0.90,0,0
    2026-10-07,20,R14,0.0,0.85,0,0
    2026-10-07,23,X7,0.0,0.95,2,0
    2026-10-08,6,IC52,7.8,0.69,2,1
    2026-10-08,8,IC52,0.0,0.94,0,1
    2026-10-08,10,IC52,3.2,0.62,0,1
    2026-10-08,11,IC52,0.0,0.59,0,0
    2026-10-08,15,R14,0.0,0.39,3,0
    2026-10-08,16,S3,0.0,0.29,20,0
    2026-10-08,18,R14,0.0,0.98,2,1
    2026-10-08,19,X7,0.0,0.63,0,0
    2026-10-09,7,R14,0.0,0.96,1,1
    2026-10-09,7,IC52,6.4,0.86,0,1
    2026-10-09,9,IC52,0.0,0.94,1,1
    2026-10-09,14,S3,0.0,0.73,6,0
    2026-10-09,16,S3,1.6,0.75,0,0
    2026-10-10,7,R14,0.0,0.84,0,0
    2026-10-10,7,IC52,0.0,0.76,0,1
    2026-10-10,8,X7,4.7,0.54,0,0
    2026-10-10,13,X7,0.0,0.07,0,0
    2026-10-10,16,IC52,0.0,0.39,0,0
    2026-10-10,18,S3,0.3,0.59,1,0
    2026-10-10,18,S3,2.2,0.52,0,0
    2026-10-10,20,R14,0.0,0.46,0,0
    2026-10-11,13,X7,3.0,0.64,0,0
    2026-10-11,14,IC52,0.3,0.35,0,0
    2026-10-11,19,S3,0.0,0.74,1,0
    2026-10-11,21,S3,0.5,0.59,0,0
    2026-10-12,10,S3,1.2,0.56,0,0
    2026-10-12,11,X7,0.6,0.77,0,0
    2026-10-12,14,R14,0.0,0.84,0,0
    2026-10-12,14,IC52,0.0,0.35,0,0
    2026-10-12,18,X7,0.0,0.73,0,0
    2026-10-12,20,IC52,0.0,0.48,0,1
    2026-10-13,5,S3,1.4,0.27,5,0
    2026-10-13,8,X7,0.0,1.10,0,0
    2026-10-13,12,X7,0.0,0.65,0,1
    2026-10-13,17,IC52,0.0,0.76,2,0
    2026-10-14,6,R14,1.0,0.38,2,1
    2026-10-14,8,R14,0.0,0.79,0,0
    2026-10-14,12,IC52,0.0,0.55,4,1
    2026-10-14,13,X7,0.0,0.35,5,0
    2026-10-14,14,R14,0.0,0.53,0,0
    2026-10-14,15,R14,0.0,0.80,1,1
    2026-10-14,19,R14,0.0,0.90,0,0
    2026-10-14,20,X7,0.0,0.69,0,1
    2026-10-14,23,X7,3.6,0.77,0,1
    2026-10-15,7,IC52,0.0,0.66,2,0
    2026-10-15,9,IC52,0.0,0.75,2,1
    2026-10-15,16,IC52,0.0,0.66,0,0
    2026-10-15,20,R14,0.0,0.71,0,0
    2026-10-15,21,S3,0.0,0.58,6,0
    2026-10-16,7,X7,0.0,0.64,0,0
    2026-10-16,7,S3,1.8,0.83,0,0
    2026-10-16,13,S3,0.0,0.26,0,0
    2026-10-16,14,X7,0.1,0.73,0,1
    2026-10-16,15,X7,0.0,0.79,1,1
    2026-10-16,15,R14,0.9,0.19,0,0
    2026-10-16,17,X7,0.8,1.06,0,1
    2026-10-16,20,S3,1.0,0.44,0,0
    2026-10-16,22,S3,0.0,0.65,0,0
    2026-10-17,5,X7,0.0,0.72,7,0
    2026-10-17,5,X7,1.2,0.69,1,0
    2026-10-17,11,X7,1.6,0.45,0,0
    2026-10-17,11,IC52,11.9,0.64,15,1
    2026-10-17,11,R14,0.5,0.50,10,1
    2026-10-17,16,S3,0.0,0.71,0,0
    2026-10-17,19,R14,0.0,0.81,0,1
    2026-10-17,21,R14,0.0,0.78,0,0
    2026-10-17,23,X7,0.0,0.51,1,0
    2026-10-17,23,X7,0.0,0.53,0,0
    2026-10-18,8,S3,0.0,1.08,0,1
    2026-10-18,9,X7,0.0,1.15,0,0
    2026-10-18,9,IC52,0.0,0.61,5,0
    2026-10-18,12,IC52,0.0,0.80,0,0
    2026-10-18,15,X7,0.0,0.72,0,0
    2026-10-18,16,X7,0.0,1.06,15,1
    2026-10-18,17,R14,0.0,0.61,2,0
    2026-10-18,18,X7,0.0,0.88,2,0
    2026-10-18,19,R14,0.0,0.63,8,0
    2026-10-18,21,R14,2.8,0.29,1,0
    2026-10-18,21,IC52,0.0,0.85,8,0
    2026-10-19,9,X7,0.0,0.58,10,0
    2026-10-19,10,X7,0.0,0.59,0,1
    2026-10-19,11,IC52,0.0,0.39,1,0
    2026-10-19,11,IC52,0.0,0.50,8,1
    2026-10-19,12,X7,0.0,0.46,0,0
    2026-10-19,15,R14,1.3,0.49,4,1
    2026-10-19,19,IC52,6.0,0.72,0,1
    2026-10-19,20,R14,0.0,0.75,1,0
    2026-10-20,12,S3,0.0,0.58,0,0
    2026-10-20,12,IC52,0.0,0.78,2,1
    2026-10-20,13,S3,0.0,0.44,1,0
    2026-10-20,18,S3,2.8,0.86,3,1
    2026-10-20,19,IC52,0.0,1.12,8,0
    2026-10-20,20,X7,0.0,0.71,0,0
    2026-10-20,21,X7,0.0,0.42,0,0
    2026-10-20,21,X7,0.6,0.59,10,0
    2026-10-20,21,S3,0.0,0.46,6,0
    2026-10-21,7,S3,0.0,0.78,0,1
    2026-10-21,10,S3,0.0,0.38,7,0
    2026-10-21,10,IC52,0.2,0.60,1,0
    2026-10-21,14,S3,2.2,0.48,16,0
    2026-10-21,15,S3,0.0,0.68,6,1
    2026-10-21,15,R14,0.0,0.57,0,1
    2026-10-21,18,IC52,2.3,0.84,0,0
    2026-10-21,20,X7,0.0,0.58,0,1
    2026-10-21,20,IC52,0.0,0.56,5,1
    2026-10-21,21,IC52,0.0,0.45,3,0
    2026-10-22,7,X7,0.0,0.44,3,0
    2026-10-22,14,IC52,0.3,0.50,0,1
    2026-10-22,14,R14,0.0,0.32,0,0
    2026-10-22,14,R14,0.0,0.50,2,0
    2026-10-22,15,R14,2.9,0.45,3,0
    2026-10-22,16,R14,2.5,0.79,4,0
    2026-10-22,19,R14,0.0,0.88,0,0
    2026-10-22,19,S3,0.0,0.73,2,0
    2026-10-22,20,IC52,0.0,0.52,1,0
    2026-10-22,21,IC52,0.0,0.76,0,0
    2026-10-23,6,R14,0.6,0.45,2,0
    2026-10-23,7,R14,0.0,0.99,0,1
    2026-10-23,12,R14,0.0,0.61,0,1
    2026-10-23,12,R14,0.0,0.41,0,1
    2026-10-23,15,S3,0.0,0.60,0,0
    2026-10-23,17,S3,5.3,0.75,0,1
    2026-10-23,19,R14,0.0,1.07,0,1
    2026-10-23,20,IC52,0.0,0.83,0,0
    2026-10-23,20,S3,0.0,0.27,0,0
    2026-10-23,22,IC52,0.0,0.44,5,0
    2026-10-24,5,X7,0.9,0.43,1,0
    2026-10-24,6,R14,0.7,0.69,0,1
    2026-10-24,8,S3,0.8,1.12,6,0
    2026-10-24,10,X7,2.0,0.35,1,1
    2026-10-24,11,R14,0.0,0.75,0,0
    2026-10-24,15,X7,0.9,0.69,0,0
    2026-10-24,15,IC52,1.4,0.63,2,0
    2026-10-24,21,R14,0.1,0.76,0,0
    2026-10-24,21,S3,0.0,1.00,0,1
    2026-10-24,22,IC52,1.2,0.48,0,0
    2026-10-25,11,R14,0.5,0.43,1,1
    2026-10-25,12,R14,0.5,0.68,26,1
    2026-10-25,14,X7,17.7,0.58,1,0
    2026-10-25,16,R14,0.0,0.55,0,0
    2026-10-25,21,IC52,0.0,0.69,4,0
    2026-10-25,22,IC52,0.0,0.39,0,0
    2026-10-25,23,S3,0.0,0.68,0,0
    2026-10-25,23,S3,4.9,0.66,0,0
    2026-10-26,16,R14,0.0,0.70,4,1
    2026-10-26,16,S3,0.0,0.89,0,0
    2026-10-26,16,X7,0.0,0.53,0,1
    2026-10-26,21,X7,0.0,0.46,0,0
    2026-10-27,7,R14,0.0,0.73,0,1
    2026-10-27,7,S3,0.0,0.75,0,0
    2026-10-27,9,S3,0.0,0.94,0,0
    2026-10-27,9,IC52,0.0,1.15,0,1
    2026-10-27,13,X7,0.8,0.87,0,0
    2026-10-27,14,X7,0.0,0.69,2,0
    2026-10-27,18,R14,0.0,0.59,0,0
    2026-10-27,20,R14,0.0,0.38,0,0
    2026-10-27,23,IC52,0.0,0.48,0,0
    2026-10-28,5,IC52,0.0,0.35,0,0
    2026-10-28,6,X7,0.0,0.71,0,0
    2026-10-28,7,R14,1.2,0.78,2,0
    2026-10-28,8,IC52,1.9,0.88,0,0
    2026-10-28,15,X7,0.0,0.30,4,1
    2026-10-28,16,R14,3.4,0.84,1,1
    2026-10-28,17,X7,0.9,1.14,1,0
    2026-10-28,18,IC52,0.0,1.06,8,1
    2026-10-28,21,IC52,1.8,0.68,0,0
    2026-10-28,23,S3,0.0,0.38,8,0
    2026-10-29,9,IC52,0.0,1.09,8,0
    2026-10-29,12,X7,0.0,0.50,1,1
    2026-10-29,17,S3,0.0,0.76,1,0
    2026-10-29,20,X7,7.0,0.46,2,0
    2026-10-29,20,IC52,0.0,0.66,0,1
    2026-10-29,22,IC52,0.0,0.34,0,0
    2026-10-29,22,X7,0.0,0.59,0,1
    2026-10-29,23,S3,1.2,0.56,6,0
    2026-10-30,5,R14,0.0,0.66,2,0
    2026-10-30,6,R14,0.0,0.63,0,0
    2026-10-30,9,S3,3.4,0.62,0,0
    2026-10-30,11,X7,0.0,0.43,12,1
    2026-10-30,15,IC52,0.0,0.81,0,1
    2026-10-30,15,X7,0.0,0.54,0,0
    2026-10-30,15,X7,0.0,0.49,2,0
    2026-10-30,17,R14,0.0,0.84,0,0
    2026-10-30,22,X7,0.8,0.55,3,0
    2026-10-30,23,S3,0.0,0.39,3,1
    2026-10-31,8,X7,0.0,0.67,2,0
    2026-10-31,9,IC52,2.9,0.94,3,1
    2026-10-31,12,S3,0.0,0.75,7,0
    2026-10-31,15,IC52,2.5,0.80,0,0
    2026-10-31,17,X7,0.0,0.80,0,1
    2026-10-31,19,S3,2.0,1.05,0,1
    2026-10-31,20,S3,1.4,0.59,2,0
    2026-10-31,22,IC52,0.0,0.26,3,0
    2026-11-01,5,X7,1.7,0.35,5,1
    2026-11-01,6,IC52,0.0,0.62,0,0
    2026-11-01,11,IC52,0.0,0.72,0,0
    2026-11-01,16,S3,0.0,0.66,3,0
    2026-11-01,19,S3,2.1,0.66,8,0
    2026-11-02,11,X7,0.0,0.47,0,0
    2026-11-02,12,IC52,0.0,0.50,2,0
    2026-11-02,14,X7,0.0,0.45,0,1
    2026-11-02,15,R14,4.1,0.92,0,0
    2026-11-02,18,X7,0.0,0.66,1,1
    2026-11-02,21,S3,0.0,0.63,0,0
    2026-11-02,22,R14,0.0,0.81,0,1
    2026-11-03,5,X7,1.8,0.38,0,0
    2026-11-03,6,S3,0.0,0.27,0,0
    2026-11-03,8,IC52,0.0,0.93,0,0
    2026-11-03,10,S3,1.2,0.65,0,0
    2026-11-03,11,R14,0.1,0.50,0,0
    2026-11-03,16,R14,0.0,0.69,0,0
    2026-11-03,17,S3,0.0,0.82,4,1
    2026-11-03,23,S3,0.0,0.39,0,0
    2026-11-04,7,S3,0.0,1.12,1,0
    2026-11-04,12,X7,4.4,0.45,1,0
    2026-11-04,12,S3,0.0,0.39,0,0
    2026-11-04,12,IC52,2.5,0.54,0,0
    2026-11-04,13,X7,0.0,0.34,0,0
    2026-11-04,14,IC52,0.0,0.77,0,0
    2026-11-04,15,R14,0.0,0.44,2,0
    2026-11-04,15,X7,0.0,0.71,2,0
    2026-11-04,18,IC52,0.0,0.62,0,0
    2026-11-05,5,IC52,0.0,0.68,0,0
    2026-11-05,5,X7,2.4,0.43,5,1
    2026-11-05,7,X7,1.1,0.87,20,1
    2026-11-05,7,R14,0.4,1.01,1,0
    2026-11-05,8,R14,0.0,0.87,3,1
    2026-11-05,11,R14,0.0,0.51,0,0
    2026-11-05,13,S3,0.0,0.52,0,0
    2026-11-05,13,X7,0.0,0.62,0,0
    2026-11-05,13,IC52,0.0,0.38,0,0
    2026-11-05,17,X7,6.7,0.67,0,1
    2026-11-05,17,X7,0.0,0.91,0,0
    2026-11-05,21,IC52,0.0,0.56,11,1
    2026-11-05,21,R14,0.0,0.59,0,0
    2026-11-06,8,S3,2.5,0.72,9,1
    2026-11-06,8,IC52,3.9,0.90,0,1
    2026-11-06,10,X7,0.0,0.62,3,1
    2026-11-06,15,X7,0.0,0.32,4,0
    2026-11-06,19,IC52,0.0,0.50,0,0
    2026-11-06,21,S3,0.0,0.53,1,0
    2026-11-06,22,X7,2.2,0.54,0,1
    2026-11-06,22,IC52,0.0,0.28,7,0
    2026-11-07,6,X7,0.0,0.62,22,0
    2026-11-07,8,R14,0.0,1.13,0,0
    2026-11-07,12,R14,0.0,0.83,0,0
    2026-11-07,12,R14,3.8,0.57,1,0
    2026-11-07,12,R14,0.0,0.70,5,0
    2026-11-07,13,IC52,1.1,0.85,4,1
    2026-11-07,14,S3,0.0,0.72,13,1
    2026-11-07,14,S3,0.0,0.48,0,0
    2026-11-07,20,S3,1.7,0.36,0,0
    2026-11-08,5,S3,0.0,0.53,0,0
    2026-11-08,5,X7,0.0,0.47,8,0
    2026-11-08,8,X7,0.0,1.17,1,0
    2026-11-08,10,S3,4.3,0.79,0,0
    2026-11-08,10,R14,0.5,0.25,0,0
    2026-11-08,10,R14,0.5,0.74,0,0
    2026-11-08,11,IC52,0.0,0.79,0,0
    2026-11-08,14,IC52,0.0,0.72,0,0
    2026-11-08,14,IC52,0.0,0.58,1,0
    2026-11-08,14,IC52,0.0,0.62,0,0
    2026-11-08,16,IC52,0.0,0.65,5,0
    2026-11-08,17,X7,1.2,1.01,1,0
    2026-11-08,20,R14,0.0,0.38,0,0
    2026-11-09,5,IC52,0.0,0.41,3,1
    2026-11-09,6,S3,0.0,0.68,22,1
    2026-11-09,7,S3,0.0,1.04,0,0
    2026-11-09,7,X7,1.1,0.80,0,1
    2026-11-09,9,R14,0.0,0.70,5,1
    2026-11-09,12,R14,0.0,0.67,0,0
    2026-11-09,12,IC52,0.0,0.71,0,0
    2026-11-09,14,S3,1.4,0.63,2,0
    2026-11-09,14,R14,0.0,0.85,3,0
    2026-11-09,23,S3,0.0,0.77,0,0
    2026-11-10,7,S3,0.0,0.72,2,1
    2026-11-10,7,X7,7.6,0.82,2,1
    2026-11-10,9,R14,0.0,0.78,0,0
    2026-11-10,12,IC52,0.0,0.28,0,0
    2026-11-10,13,IC52,0.0,0.75,3,1
    2026-11-10,13,IC52,0.2,0.92,0,0
    2026-11-10,16,S3,1.3,0.44,1,0
    2026-11-10,17,R14,1.1,0.77,0,0
    2026-11-10,18,R14,0.0,0.91,6,0
    2026-11-10,21,R14,1.6,0.55,3,0
    2026-11-10,23,R14,0.8,0.28,0,0
    2026-11-10,23,S3,0.0,0.76,4,0
    2026-11-11,5,R14,0.6,0.45,0,0
    2026-11-11,6,R14,0.2,0.44,5,0
    2026-11-11,9,X7,0.0,0.88,0,0
    2026-11-11,10,X7,0.0,0.28,1,0
    2026-11-11,13,IC52,0.0,0.26,2,0
    2026-11-11,15,X7,3.8,0.31,10,1
    2026-11-11,17,S3,0.0,1.05,0,1
    2026-11-11,18,X7,0.0,0.65,3,0
    2026-11-11,18,R14,0.0,0.92,3,0
    2026-11-11,18,R14,0.0,0.77,0,0
    2026-11-11,18,R14,0.0,0.85,0,0
    2026-11-11,19,X7,1.8,0.90,0,1
    2026-11-11,19,IC52,0.0,0.61,0,0
    2026-11-11,19,IC52,0.0,0.51,3,0
    2026-11-11,21,S3,1.1,0.76,10,0
    2026-11-11,22,R14,2.1,0.63,3,0
    2026-11-11,23,R14,0.0,0.66,9,0
    2026-11-12,9,S3,0.8,0.79,1,0
    2026-11-12,10,X7,0.0,0.49,0,0
    2026-11-12,10,R14,0.0,0.47,0,0
    2026-11-12,11,S3,4.1,0.50,1,0
    2026-11-12,18,S3,2.8,0.96,0,0
    2026-11-12,19,X7,0.0,0.73,0,0
    2026-11-12,20,IC52,0.0,0.69,1,0
    2026-11-13,5,R14,0.7,0.42,1,0
    2026-11-13,5,X7,1.9,0.52,4,1
    2026-11-13,8,X7,0.0,0.78,3,0
    2026-11-13,16,S3,0.0,0.31,10,0
    2026-11-13,17,R14,0.0,0.68,0,0
    2026-11-13,19,IC52,0.0,0.96,3,1
    2026-11-13,20,X7,0.0,0.54,16,1
    2026-11-13,20,S3,5.4,0.74,1,1
    2026-11-13,21,X7,0.5,0.83,1,1
    2026-11-14,7,S3,0.0,0.77,0,0
    2026-11-14,9,S3,0.0,1.16,0,0
    2026-11-14,9,R14,0.0,0.82,3,0
    2026-11-14,13,X7,0.0,0.58,12,1
    2026-11-14,14,X7,0.0,0.48,2,0
    2026-11-14,14,IC52,0.0,0.41,3,1
    2026-11-14,17,S3,0.0,1.09,4,1
    2026-11-15,5,X7,0.0,0.44,0,0
    2026-11-15,8,X7,0.0,1.36,0,0
    2026-11-15,8,S3,0.0,0.83,0,0
    2026-11-15,9,IC52,0.0,0.62,1,0
    2026-11-15,10,S3,1.1,0.59,2,0
    2026-11-15,12,S3,0.0,0.57,0,0
    2026-11-15,13,IC52,0.0,0.46,1,0
    2026-11-15,15,R14,0.0,0.43,0,0
    2026-11-15,17,R14,0.0,0.72,1,0
    2026-11-16,5,X7,0.0,0.74,1,0
    2026-11-16,6,R14,0.0,0.73,0,1
    2026-11-16,7,X7,9.3,1.24,0,1
    2026-11-16,12,X7,0.0,0.68,0,1
    2026-11-16,12,IC52,0.0,0.60,0,0
    2026-11-16,14,S3,0.0,0.82,13,1
    2026-11-16,15,S3,0.0,0.55,0,0
    2026-11-16,22,S3,0.7,0.49,1,0
    2026-11-17,5,IC52,0.0,0.78,0,1
    2026-11-17,6,S3,0.6,0.59,2,0
    2026-11-17,8,IC52,0.0,1.14,0,0
    2026-11-17,11,R14,0.0,0.56,0,1
    2026-11-17,15,IC52,2.6,0.51,0,0
    2026-11-17,17,S3,0.0,0.77,0,0
    2026-11-17,23,R14,0.0,0.55,0,0
    2026-11-18,9,S3,0.4,1.20,0,1
    2026-11-18,16,IC52,0.0,0.71,0,1
    2026-11-18,17,IC52,0.0,0.96,0,0
    2026-11-18,17,R14,0.0,0.81,8,0
    2026-11-18,20,IC52,0.0,0.33,0,0
    2026-11-18,20,X7,0.2,0.42,3,1
    2026-11-19,5,R14,0.1,0.55,0,0
    2026-11-19,8,IC52,0.0,0.83,0,0
    2026-11-19,8,X7,0.0,0.88,0,1
    2026-11-19,9,IC52,0.0,1.13,0,0
    2026-11-19,10,R14,4.4,0.49,0,0
    2026-11-19,10,X7,0.0,0.55,0,0
    2026-11-19,12,S3,0.0,0.74,0,0
    2026-11-19,15,IC52,0.0,0.40,0,0
    2026-11-19,16,X7,0.0,0.57,6,1
    2026-11-19,17,R14,0.0,0.76,0,0
    2026-11-19,18,IC52,0.0,0.70,0,0
    2026-11-19,18,IC52,4.2,1.18,1,1
    2026-11-19,20,IC52,0.0,0.49,0,1
    2026-11-19,22,IC52,2.3,0.73,0,0
    2026-11-19,22,R14,0.0,0.65,2,1
    2026-11-19,22,R14,0.4,0.69,3,1
    2026-11-20,8,S3,0.0,1.18,20,1
    2026-11-20,10,R14,0.0,0.50,0,1
    2026-11-20,12,R14,0.0,0.56,3,0
    2026-11-20,18,R14,0.0,0.97,24,1
    2026-11-20,20,IC52,0.0,0.17,0,0
    2026-11-20,21,S3,0.0,0.54,0,0
    2026-11-20,21,X7,0.0,0.63,0,0
    2026-11-20,23,IC52,0.0,0.60,12,1
    2026-11-20,23,R14,0.0,0.36,2,0
    2026-11-21,6,IC52,0.3,0.85,0,1
    2026-11-21,6,R14,2.7,0.54,8,0
    2026-11-21,8,S3,1.7,1.04,0,0
    2026-11-21,12,X7,3.7,0.60,1,0
    2026-11-21,13,IC52,2.9,0.64,3,0
    2026-11-21,14,S3,0.0,0.67,0,0
    2026-11-21,17,R14,0.0,0.87,0,0
    2026-11-22,5,S3,0.0,0.49,1,0
    2026-11-22,8,S3,0.0,0.72,0,0
    2026-11-22,9,S3,2.5,0.91,0,0
    2026-11-22,10,X7,7.4,0.56,0,0
    2026-11-22,13,S3,0.0,0.66,2,0
    2026-11-22,13,X7,0.0,0.74,9,0
    2026-11-22,15,IC52,0.0,0.68,4,0
    2026-11-22,19,X7,1.4,0.59,9,1
    2026-11-22,20,R14,0.0,0.45,0,0
    2026-11-23,6,R14,0.0,0.57,3,0
    2026-11-23,7,R14,0.0,0.88,3,0
    2026-11-23,8,X7,0.0,0.90,0,1
    2026-11-23,9,X7,0.0,0.89,0,1
    2026-11-23,11,IC52,0.0,0.38,0,0
    2026-11-23,12,X7,0.6,0.62,0,0
    2026-11-23,15,X7,0.0,0.52,10,1
    2026-11-23,16,X7,0.0,0.27,1,0
    2026-11-23,16,X7,0.0,0.43,2,0
    2026-11-23,17,R14,0.0,0.67,0,0
    2026-11-23,20,X7,1.8,0.39,0,0
    2026-11-23,22,S3,0.0,0.66,0,0
    2026-11-23,22,X7,0.0,0.21,0,0
starter: |
  import csv

  NAMES = ["early", "morning peak", "daytime", "evening peak", "late evening"]

  def time_of_day(hour):
      return "early"
solution: |
  import csv

  NAMES = ["early", "morning peak", "daytime", "evening peak", "late evening"]

  def time_of_day(hour):
      if hour <= 6:
          return "early"
      if hour <= 9:
          return "morning peak"
      if hour <= 16:
          return "daytime"
      if hour <= 19:
          return "evening peak"
      return "late evening"

  with open("departures.csv", encoding="utf-8", newline="") as f:
      rows = list(csv.DictReader(f))

  counts = {name: [0, 0] for name in NAMES}
  for r in rows:
      name = time_of_day(int(r["hour"]))
      counts[name][0] += int(r["late"])
      counts[name][1] += 1

  rates = {name: round(late / total, 3) for name, (late, total) in counts.items()}
  for name, rate in rates.items():
      print(f"{name:<13} {rate:.0%} {'#' * int(rate * 20)}")
tests: |
  check([time_of_day(h) for h in (5, 6, 7, 9, 10, 16, 17, 19, 20, 23)] == ["early", "early", "morning peak", "morning peak", "daytime", "daytime", "evening peak", "evening peak", "late evening", "late evening"], "Check the edges: 6 is early, 7 and 9 are morning peak, 16 is daytime, 17 and 19 evening peak, 20 late evening.")
  check(defined("rates") and list(rates) == ["early", "morning peak", "daytime", "evening peak", "late evening"], "rates should have the five names as keys, in the order of the table.")
  check(rates == {"early": 0.254, "morning peak": 0.375, "daytime": 0.226, "evening peak": 0.36, "late evening": 0.213}, "The late rates should be 0.254, 0.375, 0.226, 0.36 and 0.213.")
  check(output_lines == ["early         25% #####", "morning peak  38% #######", "daytime       23% ####", "evening peak  36% #######", "late evening  21% ####"], "Print the five bars exactly as in the example.")
hints:
  - "Check the hours from small to large: if hour <= 6, if hour <= 9, and so on."
  - "Keep two counts per name: how many were late, and how many there were in total."
  - "f'{name:<13}' pads the name with spaces to 13 characters; '#' * 4 gives '####'."
````

The bars make the pattern easy to see: the two peaks, morning and evening, are clearly worse than the rest of the day. A chart like this, even a text one, is often the fastest way to explain data to people who do not read code.

## Common mistakes

- **Starting with the model.** It is tempting to jump straight to training. But without exploring, you will not know that rain matters mostly at peak hours, or that "73% accurate" is what doing nothing gets you.
- **Trusting accuracy alone.** When most answers are "no", a model that always says "no" looks accurate. Always compare with the lazy models.
- **Forgetting what is known when.** A feature must be known **before** the moment of the prediction. The column `late` is the answer, so it can never be used as an input. In real projects this mistake hides in sneakier forms, such as a "delay at arrival" column that is only filled in afterwards.
- **Mixing up precision and recall.** Recall looks at the real late trains ("how many did we catch?"). Precision looks at the warnings ("how many were right?").

## Quiz

```quiz
- q: "The operations team wants to warn about at least 80% of the trains that are really late. Which measure is that?"
  options:
    - "Precision"
    - "Recall"
    - "Accuracy"
  answer: 1
  explain: "Recall is the share of the real late departures that got a warning."
- q: "A model that always says \"on time\" is right 73% of the time. Why is that not a good result?"
  options:
    - "Because it never warns about a single late train, so its recall is 0"
    - "Because accuracy must be measured on the training set"
    - "Because 73% is below 50%"
  answer: 0
  explain: "When one answer is much more common, doing nothing already scores high accuracy. Compare with the lazy models."
- q: "A system sends a warning for every train. What happens?"
  options:
    - "Recall is 1.0, but precision is only the share of late trains, so most warnings are false alarms"
    - "Precision is 1.0, but recall is 0"
    - "Both precision and recall are 1.0"
  answer: 0
  explain: "Warning about everything catches every late train, but it is the boy who cried wolf."
- q: "Last month there were 40 late trains. The system sent 50 warnings, and 30 of them were for late trains. What are the recall and the precision?"
  options:
    - "Recall 0.75, precision 0.6"
    - "Recall 0.6, precision 0.75"
    - "Recall 0.8, precision 0.3"
  answer: 0
  explain: "Recall = 30 ÷ 40 = 0.75 (late trains caught). Precision = 30 ÷ 50 = 0.6 (warnings that were right)."
- q: "Why is synthetic data useful for this project?"
  options:
    - "Because it has no randomness, so a perfect model is possible"
    - "Because we know the hidden rule that made it, and we can make new departures to test on"
    - "Because real data cannot be used for machine learning"
  answer: 1
  explain: "Synthetic data still has chance in it, but its rule is known, so we can compare our model with the best possible."
- q: "Which column could never be used as an input to the model?"
  options:
    - "`rain_mm`"
    - "`prev_delay_min`"
    - "`late`"
  answer: 2
  explain: "`late` is the answer. It is only known after the train leaves, so it is what we predict, not what we predict from."
```

## Key ideas

- A capstone ties everything together. Start by understanding the request, not by writing a model.
- Turn the request into a measurable goal: classification, recall at least 0.8, then the best precision.
- Read the data column by column and ask what is known before the prediction is needed.
- The lazy models ("never warn" and "always warn") are the baselines every real model must beat.
- Explore first: late rates by line and time of day, and the big effect of rain at busy hours.

## New words

- **Capstone**: the final stone at the top of an arch; here, a final project that uses the whole course.
- **Brief**: the description of a task: what is wanted, with what data, and how success is measured.
- **Success criteria**: the written-down conditions that decide whether the work is done.
- **Synthetic data**: data made by a program that follows a rule plus chance, instead of being recorded from the real world.
- **Baseline**: the simplest possible solution, used as the bar that a real model must clear.
