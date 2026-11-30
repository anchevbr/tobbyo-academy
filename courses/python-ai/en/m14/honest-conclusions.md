---
title: Honest conclusions
status: published
packages: [numpy]
description: Learn the traps between data and conclusions. Biased samples, small samples and luck, a third factor behind a correlation, and averages that hide groups. Use simulation to ask whether a difference could be chance.
objectives:
  - "Ask who is in the data, and spot biased samples and survivorship bias"
  - "Show with a simulation why small samples are unreliable"
  - "Explain correlation versus causation, with third factors and reversed causes"
  - "Recognise when an overall average hides the story inside the groups, and test whether a difference could be luck"
---
A sports magazine stands outside a football stadium and asks 500 fans: "What is the best sport in the world?" Football wins by a mile. The magazine prints the headline: **"Football is the world's favourite sport!"**

Every number in their survey might be counted perfectly. Their spreadsheet has no errors. And yet the conclusion is nonsense, because of **who** they asked. People leaving a football match were always going to say football.

Data can be correct and the conclusion still wrong. Between the numbers and the conclusion there are traps, and clever, honest people fall into them all the time. In this lesson you will learn the most common ones, so you can avoid them in your own work and spot them in the news.

## Trap 1: who is in the data?

The football survey has a **biased sample**: the people asked were not like the people the conclusion is about. A **sample** is the group you actually collected data from. A **population** is the bigger group you want to say something about. A conclusion about the population is only fair if the sample is like the population.

Some everyday examples:

- An online survey about how much time people spend online. People who are online a lot are much more likely to see it and answer.
- A school asks pupils at the after-school maths club whether the school should have more maths. Guess what they say.
- A phone app asks its happiest users for a rating, but only shows the question to people who have used it for months. The unhappy ones already left.

The last one has a famous cousin called **survivorship bias**. During the Second World War, engineers studied the bullet holes in planes that came **back** from missions, and planned to add armour where the holes were. A statistician named Abraham Wald pointed out the problem: they were only looking at the planes that **survived**. Planes hit in other places, such as the engines, never came back to be counted. The armour was needed where the returning planes had **no** holes.

So the first question about any dataset is: **who or what is in it, and who or what is missing?**

## Trap 2: small samples and luck

Flip a fair coin 10 times. You might easily get 7 heads. Does that mean the coin prefers heads? Of course not: with few flips, luck has a big effect. Flip it 1,000 times, and the share of heads will be very close to one half.

Let us see this with a simulation. We repeat the experiment 200 times for each size, and look at how much the share of heads jumps around:

```python run
import numpy as np

rng = np.random.default_rng(3)
for flips in [10, 100, 1000]:
    shares = np.array([rng.integers(0, 2, size=flips).mean() for _ in range(200)])
    print(f"{flips:>5} flips: share of heads from {shares.min():.2f} to {shares.max():.2f}, std {shares.std():.3f}")
```

With 10 flips, the share of heads went all the way from 0% to 90%! With 1,000 flips, it always stayed close to 50%. The **standard deviation** (from Module 13) shows it as one number: the spread shrinks as the sample grows.

This is why "how many?" matters so much. "The new menu increased sales by 20%" means a lot if it is based on 3 months of sales, and almost nothing if it is based on one afternoon.

## Trap 3: correlation is not causation

You met this sentence in Module 13. It is so important that it deserves its own section. When two things go up and down together, there are at least four possible explanations:

1. **A causes B.** More practice leads to better marks.
2. **B causes A** (the cause is **reversed**). Hospitals are full of sick people. Hospitals do not make people sick: sick people go to hospitals.
3. **A third thing causes both** (a **confounder**). Pupils who eat breakfast get better marks. Maybe breakfast helps. Or maybe pupils with calm, regular routines both eat breakfast and sleep well, and the sleep is what helps.
4. **Pure coincidence.** Look at enough pairs of numbers and some will move together by chance. In one famous example, the number of films a certain actor made each year rose and fell along with the number of swimming-pool accidents. Nobody thinks one causes the other.

How do scientists find out what really causes what? The best way is an **experiment**: split people into two groups **at random**, change one thing for one group only, and compare. Because the groups were chosen at random, any other differences between them are just luck, and with big enough groups, luck evens out. That is how new medicines are tested.

Without an experiment, a careful report says "linked to" or "goes together with", not "causes".

## Trap 4: averages that hide groups

Two basketball players practised shooting for a week. Their coach wrote down every shot:

| Player | Near shots | Far shots | All shots |
|---|---|---|---|
| Mia | 9 of 10 (90%) | 30 of 90 (33%) | 39 of 100 (39%) |
| Leo | 80 of 90 (89%) | 3 of 10 (30%) | 83 of 100 (83%) |

Who is the better shooter? Overall, Leo scored 83% and Mia only 39%. It looks like no contest.

But look at the columns. From **near**, Mia is better (90% against 89%). From **far**, Mia is better again (33% against 30%). Mia is better at **both** kinds of shot, and yet worse overall! How?

Because they took **different mixes** of shots. Leo took mostly near shots, which are easy. Mia took mostly far shots, which are hard. The overall average mixes together "how good are you" with "which shots did you choose".

```python run
shots = {
    "Mia": {"near": (9, 10), "far": (30, 90)},
    "Leo": {"near": (80, 90), "far": (3, 10)},
}
for player, kinds in shots.items():
    scored = sum(s for s, t in kinds.values())
    taken = sum(t for s, t in kinds.values())
    parts = ", ".join(f"{kind} {s / t:.0%}" for kind, (s, t) in kinds.items())
    print(f"{player}: {parts}, overall {scored / taken:.0%}")
```

This surprise has a name: **Simpson's paradox**. It happens in real life too: with schools, hospitals, and medicines. The lesson: when groups are mixed differently, an overall average can point the wrong way. Look inside the groups.

## Could it be luck? A shuffling test

Class A did a new kind of homework; class B did the usual kind. In the test, class A's 5 pupils scored a total of 369 marks, and class B's 5 pupils scored 351: 18 marks more for class A. Does the new homework help, or could that be luck?

Here is a clever way to find out, using only a simulation. **Imagine the homework made no difference at all.** Then the labels "A" and "B" would not matter: any 5 of the 10 marks could just as well have been class A. So:

1. Put all 10 marks in one pile.
2. Shuffle them and deal them into two new groups of 5.
3. See whether the first group beats the second by 18 marks or more.
4. Repeat thousands of times, and count how often that happens.

If big differences come up often just by shuffling, then 18 marks could easily be luck. If they almost never come up, luck is a poor explanation, and the homework probably did make a difference.

```python run
import numpy as np

class_a = np.array([72, 75, 70, 78, 74])
class_b = np.array([68, 71, 69, 73, 70])
observed = class_a.sum() - class_b.sum()
print("observed difference:", observed)

rng = np.random.default_rng(5)
pile = np.concatenate([class_a, class_b])
as_big = 0
for _ in range(1000):
    shuffled = rng.permutation(pile)
    if shuffled[:5].sum() - shuffled[5:].sum() >= observed:
        as_big += 1
print("share of shuffles at least as big:", as_big / 1000)
```

(Because both classes have 5 pupils, comparing their totals is the same as comparing their averages, and whole numbers are easier to compare exactly.) Only a few percent of the shuffles produce a difference this big, so luck alone would rarely do it. Scientists use exactly this idea, called a **permutation test**, along with other methods. But notice what it does **not** tell you: whether the classes were different to begin with. If class A was already the stronger class, the homework might have nothing to do with it. That is Trap 3 again, and why random experiments matter.

## A checklist for honest conclusions

Before you write "the data shows...", ask yourself:

1. **Who or what is in the data, and who is missing?**
2. **How many?** Is the sample big enough that luck evens out?
3. **Could it be luck?** Would shuffling or a bigger sample make the difference disappear?
4. **Is there a third factor,** or could the cause be the other way round?
5. **Are groups mixed differently?** Look inside the groups, not only at the overall average.
6. **What did I do to the data?** Say what you cleaned, dropped and filled.
7. **What do I know, and what am I guessing?** Keep the two apart in your words: "the data shows" versus "one possible reason is".

## Common mistakes

**Trusting a sample without asking who is in it.** A perfect count of the wrong people gives a wrong answer.

**Believing small samples.** With few values, luck can make anything look true.

**Writing "causes" when the data only shows "goes together with".** Look for confounders and reversed causes.

**Looking only at the overall average.** If groups are mixed differently, look inside each group.

**Hiding the uncertainty.** An honest report says how sure it is, and why.

## Your turn

```exercise
title: Small samples jump around
prompt: |
  Write `heads_spread(flips, repeats, seed)`. It makes a generator with `np.random.default_rng(seed)`, then repeats an experiment `repeats` times: flip a coin `flips` times with `rng.integers(0, 2, size=flips)` (1 is heads) and record the **share** of heads. It returns the standard deviation of those shares, rounded to 3 decimals.

  Then print `heads_spread(10, 500, 1)` and `heads_spread(1000, 500, 1)`. The first should be much bigger than the second.
starter: |
  import numpy as np

  def heads_spread(flips, repeats, seed):
      return 0
solution: |
  import numpy as np

  def heads_spread(flips, repeats, seed):
      rng = np.random.default_rng(seed)
      shares = np.array([rng.integers(0, 2, size=flips).mean() for _ in range(repeats)])
      return round(float(shares.std()), 3)

  print(heads_spread(10, 500, 1))
  print(heads_spread(1000, 500, 1))
tests: |
  import numpy as np
  small = heads_spread(10, 500, 1)
  big = heads_spread(1000, 500, 1)
  check(0.12 < small < 0.19, "With 10 flips, the spread should be about 0.16 (yours is {}).".format(small))
  check(0.01 < big < 0.02, "With 1,000 flips, the spread should be about 0.016 (yours is {}).".format(big))
  check(heads_spread(10, 500, 1) == small, "The same seed should give the same answer every time.")
  check(len(output_lines) == 2 and float(output_lines[0]) == small and float(output_lines[1]) == big, "Print the two spreads.")
hints:
  - "rng = np.random.default_rng(seed) at the start of the function."
  - "One experiment: rng.integers(0, 2, size=flips).mean() is the share of heads."
  - "Collect repeats of them in an array, then round(float(shares.std()), 3)."
```

```exercise
title: Look inside the groups
prompt: |
  `shots` holds each player's (scored, taken) shots of each kind. Write `rates(kinds)`, which takes one player's dictionary and returns a dictionary with the success rate of each kind **and** an `"overall"` rate, each rounded to 2 decimals.

  Then set `better_overall` to the player with the higher overall rate, and `better_every_kind` to the player who has the higher rate for **every** kind of shot. Print both: `Leo Mia`
starter: |
  shots = {
      "Mia": {"near": (9, 10), "far": (30, 90)},
      "Leo": {"near": (80, 90), "far": (3, 10)},
  }

  def rates(kinds):
      return {}
solution: |
  shots = {
      "Mia": {"near": (9, 10), "far": (30, 90)},
      "Leo": {"near": (80, 90), "far": (3, 10)},
  }

  def rates(kinds):
      result = {kind: round(scored / taken, 2) for kind, (scored, taken) in kinds.items()}
      scored = sum(s for s, t in kinds.values())
      taken = sum(t for s, t in kinds.values())
      result["overall"] = round(scored / taken, 2)
      return result

  mia = rates(shots["Mia"])
  leo = rates(shots["Leo"])
  better_overall = "Mia" if mia["overall"] > leo["overall"] else "Leo"
  mia_wins_all = all(mia[kind] > leo[kind] for kind in shots["Mia"])
  better_every_kind = "Mia" if mia_wins_all else "Leo"
  print(better_overall, better_every_kind)
tests: |
  check(rates(shots["Mia"]) == {"near": 0.9, "far": 0.33, "overall": 0.39}, "rates for Mia should be {'near': 0.9, 'far': 0.33, 'overall': 0.39}.")
  check(rates(shots["Leo"]) == {"near": 0.89, "far": 0.3, "overall": 0.83}, "rates for Leo should be {'near': 0.89, 'far': 0.3, 'overall': 0.83}.")
  check(rates({"free": (3, 4)}) == {"free": 0.75, "overall": 0.75}, "rates should work for any kinds of shot.")
  check(defined("better_overall") and better_overall == "Leo" and defined("better_every_kind") and better_every_kind == "Mia", "Leo is better overall, but Mia is better at every kind of shot.")
  check(output.strip() == "Leo Mia", "Print better_overall and better_every_kind: Leo Mia")
hints:
  - "One kind's rate is scored / taken. A dictionary comprehension over kinds.items() gives them all."
  - "The overall rate is (all scored) / (all taken), not the average of the rates."
  - "all(mia[kind] > leo[kind] for kind in shots[\"Mia\"]) checks every kind."
```

```exercise
title: Could it be luck?
prompt: |
  Write `shuffle_test(group_a, group_b, shuffles, seed)` for two groups of the **same size**. It returns the share of shuffles in which the first group's total beats the second group's total by **at least** as much as the real difference, `sum(group_a) - sum(group_b)`:

  - make `rng = np.random.default_rng(seed)` and one pile with `np.concatenate`;
  - for each shuffle, `rng.permutation(pile)`, then compare the total of the first half with the total of the second half;
  - return the number of shuffles that were at least as big, divided by `shuffles`.

  Print `shuffle_test(class_a, class_b, 2000, 1)`: `0.036`
starter: |
  import numpy as np

  class_a = np.array([72, 75, 70, 78, 74])
  class_b = np.array([68, 71, 69, 73, 70])

  def shuffle_test(group_a, group_b, shuffles, seed):
      return 0.0
solution: |
  import numpy as np

  class_a = np.array([72, 75, 70, 78, 74])
  class_b = np.array([68, 71, 69, 73, 70])

  def shuffle_test(group_a, group_b, shuffles, seed):
      rng = np.random.default_rng(seed)
      observed = group_a.sum() - group_b.sum()
      pile = np.concatenate([group_a, group_b])
      half = len(group_a)
      as_big = 0
      for _ in range(shuffles):
          shuffled = rng.permutation(pile)
          if shuffled[:half].sum() - shuffled[half:].sum() >= observed:
              as_big += 1
      return as_big / shuffles

  print(shuffle_test(class_a, class_b, 2000, 1))
tests: |
  import numpy as np
  share = shuffle_test(class_a, class_b, 2000, 1)
  check(abs(share - 0.036) < 0.0005, "shuffle_test(class_a, class_b, 2000, 1) should be 0.036 (yours is {}).".format(share))
  same = shuffle_test(np.array([5, 6, 7]), np.array([5, 6, 7]), 500, 2)
  check(0.3 < same < 0.8, "When the two groups are the same, shuffles beat the (zero) difference often (yours is {}).".format(same))
  far = shuffle_test(np.array([90, 91, 92, 93]), np.array([10, 11, 12, 13]), 500, 3)
  check(far < 0.05, "When one group is far ahead, shuffles almost never match it (yours is {}).".format(far))
  check(output.strip() == "0.036", "Print shuffle_test(class_a, class_b, 2000, 1).")
hints:
  - "observed = group_a.sum() - group_b.sum(); pile = np.concatenate([group_a, group_b]); half = len(group_a)."
  - "In the loop: shuffled = rng.permutation(pile); compare shuffled[:half].sum() - shuffled[half:].sum() with observed."
  - "Count the shuffles that are >= observed, and divide by shuffles."
```

```quiz
- q: "A survey about reading habits is handed out only at a library. What is the main problem?"
  options:
    - "The sample is too big"
    - "It is a biased sample: people at a library read more than most people"
    - "Libraries do not allow surveys"
  answer: 1
  explain: "A conclusion about everyone needs a sample that is like everyone."
- q: "You flip a coin 10 times and get 7 heads. What is the best conclusion?"
  options:
    - "The coin prefers heads"
    - "With so few flips, 7 heads can easily happen by luck"
    - "The next flip will be tails"
  answer: 1
  explain: "Small samples jump around a lot. Many more flips would be needed before suspecting the coin."
- q: "Shops that sell more umbrellas also sell more hot soup. What can you conclude?"
  options:
    - "Umbrellas make people hungry for soup"
    - "They go together, probably because a third thing, cold rainy weather, causes both"
    - "Soup makes people buy umbrellas"
  answer: 1
  explain: "Correlation is not causation. Look for a third factor."
- q: "A player is better than another at both near and far shots, but worse overall. How is that possible?"
  options:
    - "It is impossible: there must be a mistake"
    - "They took a different mix of shots: more of the hard kind"
    - "The overall rate is always wrong"
  answer: 1
  explain: "Simpson's paradox: an overall average mixes skill with the mix of groups."
- q: "In a shuffling test, the observed difference is beaten by 40% of the shuffles. What does that suggest?"
  options:
    - "The difference is very unlikely to be luck"
    - "A difference this big comes up often by chance, so it could easily be luck"
    - "The data must be wrong"
  answer: 1
  explain: "If random shuffles produce such differences often, luck is a good explanation."
- q: "What is the best way to find out whether something really causes an effect?"
  options:
    - "Find two things that go up together"
    - "A random experiment: split into groups at random, change one thing for one group, compare"
    - "Ask a big group of people what they think"
  answer: 1
  explain: "Random groups make other differences a matter of luck, which evens out in big groups."
```

## Key ideas

- Correct numbers can still lead to wrong conclusions. Always ask **who or what is in the data**: watch for **biased samples** and **survivorship bias**.
- **Small samples** jump around because of luck; bigger samples are steadier. Say how many values a number rests on.
- **Correlation is not causation**: the cause can be reversed, a **confounder** can cause both, or it can be coincidence. Random **experiments** are the best way to find causes.
- An overall average can hide the story inside groups (**Simpson's paradox**). Look inside the groups.
- A **shuffling test** asks how often luck alone would produce a difference as big as the one you found.
- Keep what the data shows separate from what you guess.

## New words

- **Sample**: the group you actually collected data from.
- **Population**: the bigger group you want to draw conclusions about.
- **Biased sample**: a sample that is not like the population.
- **Survivorship bias**: looking only at the things that "survived" some test, and missing the ones that did not.
- **Confounder**: a third factor that causes two things to move together.
- **Experiment**: a test where groups are chosen at random and only one thing is changed.
- **Simpson's paradox**: when a pattern in every group reverses when the groups are combined.
- **Permutation test**: checking whether a difference could be luck by shuffling the group labels many times.
