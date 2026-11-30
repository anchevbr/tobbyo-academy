---
title: math and random
status: published
description: Use the math module for roots, rounding, trigonometry and safe float comparison, statistics for averages, and random for simulations you can reproduce with a seed.
objectives:
  - "Use common functions from math and statistics"
  - "Generate random numbers, choices and shuffles"
  - "Make random results reproducible with a seed, and use simulation to estimate answers"
---
## math

The `math` module holds the mathematical functions that are not built into the language:

```python run
import math

print(math.sqrt(2))
print(math.floor(7.8), math.ceil(7.2))     # round down, round up
print(math.pi, math.e)
print(math.hypot(3, 4))                    # length of the diagonal: 5.0
print(math.log10(1000), math.log(math.e))
print(math.factorial(5), math.comb(5, 2))  # 120, and the ways to choose 2 of 5
print(math.isclose(0.1 + 0.2, 0.3))        # the safe way to compare floats
```

`math.isclose` is the tidy version of the `abs(a - b) < 1e-9` test from earlier modules.

Trigonometry uses **radians**: a full circle is `2 * math.pi`. Convert with `math.radians` and `math.degrees`:

```python run
import math
angle = math.radians(30)
print(round(math.sin(angle), 3), round(math.cos(angle), 3))
```

## statistics

For everyday statistics you do not need anything beyond the standard library:

```python run
import statistics as st

times = [12.1, 11.8, 12.4, 30.2, 12.0, 11.9]   # one very slow lap
print(st.mean(times))
print(st.median(times))     # the middle value: barely affected by the outlier
print(round(st.stdev(times), 2))
```

The mean is pulled up by the single slow lap; the median is not. Which one is "the typical lap time"? That depends on the question, and Part 3 returns to it.

## random

```python run
import random

print(random.random())            # a float from 0 up to (not including) 1
print(random.randint(1, 6))       # a die: 1 to 6, both included
print(random.choice(["tea", "coffee", "juice"]))
deck = list(range(1, 11))
random.shuffle(deck)              # shuffles the list in place
print(deck)
print(random.sample(range(1, 50), 6))   # 6 different numbers
```

Run it a few times: the results change.

## Reproducible randomness

Computers usually produce **pseudo-random** numbers: a deterministic sequence that looks random, starting from a **seed**. Fix the seed and you get the same sequence every time, which is essential for testing, and for scientific work that others must be able to repeat:

```python run
import random

random.seed(42)
print([random.randint(1, 6) for _ in range(5)])
random.seed(42)
print([random.randint(1, 6) for _ in range(5)])   # identical
```

Python's `random` is good for simulations and games, but not for passwords or security tokens: for those use the `secrets` module, which is designed to be unpredictable.

## Simulation

When a probability is hard to calculate, you can estimate it by simulating many trials. What is the chance that two dice add up to 7?

```python run
import random

random.seed(1)
trials = 100_000
sevens = sum(1 for _ in range(trials) if random.randint(1, 6) + random.randint(1, 6) == 7)
print(f"Simulated: {sevens / trials:.3f}   exact: {6 / 36:.3f}")
```

This technique is called the **Monte Carlo method**, after the casino, and it is used everywhere from physics to finance.

````exercise
title: Distance between cities
prompt: |
  The distance between two points on Earth, along its surface, can be computed from their latitude and longitude (in degrees) with the **haversine formula**:

  ```text
  a = sin²(Δlat / 2) + cos(lat1) · cos(lat2) · sin²(Δlon / 2)
  distance = 2 · R · asin(√a)
  ```

  where angles are in radians and R = 6371 km is the Earth's mean radius. Write `distance_km(lat1, lon1, lat2, lon2)` using the `math` module, and print the distance from Athens (37.9838, 23.7275) to Thessaloniki (40.6401, 22.9444), rounded to the nearest kilometre:

  `Athens to Thessaloniki: 303 km`
starter: |
  import math

  def distance_km(lat1, lon1, lat2, lon2):
      pass
solution: |
  import math

  def distance_km(lat1, lon1, lat2, lon2):
      p1, p2 = math.radians(lat1), math.radians(lat2)
      dlat = math.radians(lat2 - lat1)
      dlon = math.radians(lon2 - lon1)
      a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2
      return 2 * 6371 * math.asin(math.sqrt(a))

  print(f"Athens to Thessaloniki: {distance_km(37.9838, 23.7275, 40.6401, 22.9444):.0f} km")
tests: |
  import math
  check(output.strip() == "Athens to Thessaloniki: 303 km", "The program should print: Athens to Thessaloniki: 303 km")
  check(math.isclose(distance_km(0, 0, 0, 1), 111.19, abs_tol=0.01), "One degree of longitude at the equator is about 111.19 km.")
  check(distance_km(51.5, -0.12, 51.5, -0.12) == 0, "The distance from a point to itself is 0.")
hints:
  - "Convert the latitudes and the differences to radians with `math.radians`."
  - "sin² means `math.sin(x) ** 2`; the square root is `math.sqrt`, and asin is `math.asin`."
````

````exercise
title: Estimate pi
prompt: |
  Throw random darts at a 1-by-1 square: each dart is a point `(x, y)` with `x = random.random()` and `y = random.random()`. The fraction that lands inside the quarter circle `x² + y² ≤ 1` approaches π/4.

  Write `estimate_pi(darts, seed)` that sets the seed with `random.seed(seed)`, throws `darts` darts (generating `x` then `y` for each) and returns the estimate of π. Print `estimate_pi(200_000, 7)` rounded to 3 decimals.
starter: |
  import random

  def estimate_pi(darts, seed):
      pass
solution: |
  import random

  def estimate_pi(darts, seed):
      random.seed(seed)
      inside = 0
      for _ in range(darts):
          x = random.random()
          y = random.random()
          if x * x + y * y <= 1:
              inside += 1
      return 4 * inside / darts

  print(round(estimate_pi(200_000, 7), 3))
tests: |
  import random
  def reference(darts, seed):
      random.seed(seed)
      inside = 0
      for _ in range(darts):
          x = random.random(); y = random.random()
          inside += x * x + y * y <= 1
      return 4 * inside / darts
  check(abs(estimate_pi(1000, 3) - reference(1000, 3)) < 1e-12, "With the same seed, your estimate should match exactly: set the seed first, then generate x and then y for each dart.")
  check(abs(estimate_pi(200_000, 7) - 3.14159) < 0.02, "With 200,000 darts the estimate should be close to 3.14.")
  check(output.strip() == str(round(reference(200_000, 7), 3)), "Print the estimate for 200,000 darts and seed 7, rounded to 3 decimals.")
hints:
  - "Start with `random.seed(seed)`, then count the darts with `x * x + y * y <= 1`."
  - "The estimate is `4 * inside / darts`."
````

```quiz
- q: "What is `math.ceil(4.1)`?"
  options:
    - "`4`"
    - "`5`"
    - "`4.1`"
  answer: 1
  explain: "ceil rounds up to the next whole number; floor rounds down."
- q: "Why set a random seed?"
  options:
    - "To make the numbers more random"
    - "To get the same sequence again, so results can be reproduced and tested"
    - "Because random does not work without it"
  answer: 1
  explain: "A fixed seed makes a pseudo-random sequence repeatable."
- q: "Which module should generate a password reset token?"
  options:
    - "`random`"
    - "`secrets`"
    - "`math`"
  answer: 1
  explain: "random is predictable by design; secrets is for security."
```

## Key ideas

- `math`: `sqrt`, `floor`, `ceil`, `pi`, `hypot`, `log`, `comb`, `isclose`; trigonometry uses radians.
- `statistics`: `mean`, `median`, `stdev`; the median resists outliers.
- `random`: `random`, `randint`, `choice`, `shuffle`, `sample`; `seed` makes results repeatable.
- Monte Carlo simulation estimates what is hard to calculate. Use `secrets`, not `random`, for security.
