---
title: math and random
status: published
description: Use the math module for square roots, pi, rounding up and down and more, and the random module for dice, shuffles and simulations, with seeds that make chance repeatable.
objectives:
  - "Use math.sqrt, math.pi, math.floor, math.ceil, math.hypot and math.isclose"
  - "Explain how floor and ceil round, including for negative numbers"
  - "Use random.random, randint, choice, shuffle and sample"
  - "Explain why computer randomness can be repeated with random.seed"
  - "Run a simulation to estimate a probability, and even the number pi"
---
A simple calculator can add, subtract, multiply and divide. A scientific calculator has extra buttons: square root, π, powers and more. Python's **math** module is that scientific calculator.

And for games, there are dice, coins and shuffled cards: things that happen **by chance**. Python's **random** module is a box full of dice and cards that never runs out. In this lesson you will use both, and then put them together to do something surprising: work out the number π by throwing imaginary darts.

## The math module

```python run
import math

print(math.sqrt(144))
print(math.pi)
print(math.factorial(5))
print(math.gcd(12, 18))
```

You have met most of these ideas already. `sqrt` is the square root: the number that, multiplied by itself, gives 144 (12 × 12 = 144). `math.pi` is π, the number that relates a circle's size to its width (more about it below). `factorial(5)` is 5! = 120, from the lesson on recursion. `gcd` is the greatest common divisor, from the last lesson.

### Rounding down and up: floor and ceil

You know `round()`, which goes to the **nearest** whole number. Sometimes you need to always go **down**, or always go **up**:

- `math.floor(x)` rounds **down**: to the whole number at or below x. Think of the floor, below you.
- `math.ceil(x)` rounds **up**: to the whole number at or above x. "Ceil" is short for ceiling, above you.

```python run
import math

print(math.floor(3.7), math.ceil(3.2))
print(math.floor(-2.5), math.ceil(2.1))
```

Careful with negative numbers. "Down" means **towards the left on the number line**, so `floor(-2.5)` is **-3**, not -2:

```text
  -3      -2.5     -2       ...      2      2.1      3
   |<-- floor --|                              |-- ceil -->|
```

`ceil` is perfect when a part only partly used still counts as a whole. 23 children are going on a trip, and each car takes 4. How many cars are needed? 23 ÷ 4 = 5.75. You cannot take 0.75 of a car, and 5 cars are not enough, so you need **6**:

```python run
import math

children = 23
per_car = 4
print(children / per_car)
print(math.ceil(children / per_car))
```

### More useful tools

| Function | What it does | Example |
|---|---|---|
| `math.sqrt(x)` | square root | `math.sqrt(25)` is 5.0 |
| `math.floor(x)` / `math.ceil(x)` | round down / up | `math.ceil(5.75)` is 6 |
| `math.hypot(a, b)` | the long side of a right-angled triangle | `math.hypot(3, 4)` is 5.0 |
| `math.isclose(a, b)` | are two decimals (almost) equal? | `math.isclose(0.1 + 0.2, 0.3)` is `True` |
| `math.factorial(n)` | n! | `math.factorial(4)` is 24 |
| `math.gcd(a, b)` | greatest common divisor | `math.gcd(12, 18)` is 6 |

`math.hypot` is Pythagoras from Module 5 in one call, and `math.isclose` solves the decimal problem from Module 3, where `0.1 + 0.2 == 0.3` is `False`.

## Circles and π

Measure around the outside of any circle (its **circumference**), and divide by the distance across it (its **diameter**). For a plate, a coin or a bicycle wheel, the answer is always the same: about 3.14159. This special number is called **π** (the Greek letter "pi", used by mathematicians all over the world).

With π, you can work out everything about a circle from its **radius** r (half the diameter):

- circumference = 2 × π × r
- area = π × r × r

Here is a question to answer with maths: which gives you more pizza, **one** pizza 30 cm across, or **two** pizzas 20 cm across each?

```python run
import math

def pizza_area(diameter):
    """Return the area of a round pizza, in square centimetres."""
    r = diameter / 2
    return math.pi * r * r

one_big = pizza_area(30)
two_small = 2 * pizza_area(20)
print(f"One 30 cm pizza:  {one_big:.0f} cm²")
print(f"Two 20 cm pizzas: {two_small:.0f} cm²")
```

Most people guess the two pizzas, because 20 + 20 = 40 is more than 30. But the area grows with the radius **squared**: the big pizza has 707 cm², the two small ones only 628 cm² together. Maths beats guessing!

## The random module

```python run
import random

print(random.random())
print(random.randint(1, 6))
print(random.choice(["rock", "paper", "scissors"]))
```

Run it a few times: the answers change every time.

| Function | What it gives | Example use |
|---|---|---|
| `random.random()` | a decimal from 0 up to (not including) 1 | a chance, like 0.73 |
| `random.randint(a, b)` | a whole number from a to b, **both included** | rolling a die: `randint(1, 6)` |
| `random.choice(items)` | one item, picked at random | a random question from a list |
| `random.shuffle(items)` | mixes up a list **in place** | shuffling a deck of cards |
| `random.sample(items, k)` | k different items | drawing 3 winners from a list of names |

Notice that `randint(1, 6)` **includes** 6, unlike `range(1, 6)`, which stops at 5. This difference catches many people.

```python run
import random

cards = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
random.shuffle(cards)
print(cards)
print(random.sample(["Mia", "Leo", "Priya", "Omar", "Zara"], 2))
```

## Is it really random?

A computer cannot really toss a coin. It follows exact instructions, so it **calculates** its random numbers with a clever recipe that makes them look random. These are called **pseudo-random** numbers ("pseudo" means "pretend"). The recipe starts from a number called the **seed**. Normally Python picks a different seed each time, from the clock, so you get different numbers every run.

But if you set the seed yourself with `random.seed()`, the recipe starts from the same place, and gives **exactly the same "random" numbers** every time:

```python run
import random

random.seed(42)
print([random.randint(1, 6) for _ in range(5)])

random.seed(42)
print([random.randint(1, 6) for _ in range(5)])
```

The two lists are identical. Why would you want that? Because it makes programs **repeatable**. If a game has a bug that only happens with certain dice rolls, a fixed seed lets you get the same rolls again and again while you find it. Scientists set the seed so that others can repeat their simulation and check the results. And the checks in this course use seeds, so that everyone's program can be tested against the same answers.

## Simulations: chance in action

A **simulation** uses random numbers to imitate something from real life, many times over. Let us check a fact from probability: a fair die shows each number 1 time in 6. Roll it 6,000 times, and each number should come up **about** 1,000 times:

```python run
import random

random.seed(1)
counts = {n: 0 for n in range(1, 7)}
for _ in range(6000):
    counts[random.randint(1, 6)] += 1

for face, count in counts.items():
    print(f"{face}: {count}")
```

Not exactly 1,000 each, but close. The more times you roll, the closer the shares get to 1 in 6. This is called the **law of large numbers**, and it is why casinos always win in the long run.

### Throwing darts to find π

Here is a beautiful idea. Draw a square, 1 by 1, and inside it a quarter of a circle with radius 1. Now throw lots of darts at the square, completely at random.

**In words.** Some darts land inside the quarter circle, some outside. The share that lands inside is the share of the square that the quarter circle covers.

**In numbers.** The square's area is 1 × 1 = 1. The quarter circle's area is a quarter of π × 1 × 1, which is π ÷ 4, about 0.785. So about 78.5% of the darts should land inside. And if we know the share, we can turn it around: **π ≈ 4 × the share inside**.

**In Python.** A dart is a random point (x, y), with x and y each from 0 to 1. It is inside the quarter circle when its distance from the corner, by Pythagoras, is at most 1: x² + y² ≤ 1.

```python run
import random

random.seed(7)
darts = 100000
inside = 0
for _ in range(darts):
    x = random.random()
    y = random.random()
    if x * x + y * y <= 1:
        inside += 1

print(4 * inside / darts)
```

About 3.14, from nothing but random darts! This kind of simulation is called a **Monte Carlo method**, after a famous casino, and scientists use it for problems far too hard to solve with a formula.

## Common mistakes

**Forgetting that `randint` includes the end.** `randint(1, 6)` can give 6; `range(1, 6)` stops at 5.

**`floor` with negative numbers.** `math.floor(-2.5)` is -3: down means towards the left.

**Expecting `shuffle` to return the list.** It mixes the list in place and returns `None`, like `sort`.

**Using `==` to compare decimal results.** Use `math.isclose(a, b)` or round first.

**Naming your file `random.py` or `math.py`.** It hides the real module.

## Your turn

```exercise
title: Cars for the trip
prompt: |
  Write `cars_needed(children, seats)`, which returns how many cars are needed to take all the children, when each car has `seats` seats for children. Use `math.ceil`.

  - `cars_needed(23, 4)` → `6`
  - `cars_needed(24, 4)` → `6`
  - `cars_needed(25, 4)` → `7`
starter: |
  import math

  def cars_needed(children, seats):
      pass
solution: |
  import math

  def cars_needed(children, seats):
      """Return how many cars are needed for all the children."""
      return math.ceil(children / seats)
tests: |
  for args, want in [((23, 4), 6), ((24, 4), 6), ((25, 4), 7), ((1, 4), 1), ((0, 4), 0), ((30, 7), 5)]:
      check(cars_needed(*args) == want, "cars_needed{} should be {}, but it is {}.".format(args, want, cars_needed(*args)))
  check("ceil(" in source, "Use math.ceil.")
hints:
  - "children / seats can be a decimal, like 5.75."
  - "math.ceil rounds it up to the next whole number."
```

```exercise
title: Pizza maths
prompt: |
  Write `pizza_area(diameter)`, which returns the area of a round pizza (π × r × r, where r is half the diameter). Then print which is bigger, one 30 cm pizza or two 20 cm pizzas, with the areas rounded to whole numbers:

  `One 30 cm: 707 cm², two 20 cm: 628 cm²` and `The big pizza wins!`
starter: |
  import math

  def pizza_area(diameter):
      pass
solution: |
  import math

  def pizza_area(diameter):
      """Return the area of a round pizza, in square centimetres."""
      r = diameter / 2
      return math.pi * r * r

  big = pizza_area(30)
  small = 2 * pizza_area(20)
  print(f"One 30 cm: {big:.0f} cm², two 20 cm: {small:.0f} cm²")
  if big > small:
      print("The big pizza wins!")
  else:
      print("The two small pizzas win!")
tests: |
  import math
  check(math.isclose(pizza_area(2), math.pi) and math.isclose(pizza_area(30), math.pi * 225), "pizza_area should return π × r × r, with r = diameter / 2.")
  check(output_lines == ["One 30 cm: 707 cm², two 20 cm: 628 cm²", "The big pizza wins!"], "The output should be: One 30 cm: 707 cm², two 20 cm: 628 cm² / The big pizza wins!")
hints:
  - "r = diameter / 2, then return math.pi * r * r."
  - "Compare pizza_area(30) with 2 * pizza_area(20)."
```

```exercise
title: How often is it seven?
prompt: |
  Write `count_sevens(rolls, seed)`. It sets the seed with `random.seed(seed)`, then rolls **two** dice `rolls` times (each die with `random.randint(1, 6)`, the first die then the second), and returns how many times the two dice add up to 7.

  Then print `count_sevens(3600, 42)`. Probability says a 7 comes up about 1 time in 6, so the answer should be close to 600.
starter: |
  import random

  def count_sevens(rolls, seed):
      pass
solution: |
  import random

  def count_sevens(rolls, seed):
      """Roll two dice rolls times, and return how often they add up to 7."""
      random.seed(seed)
      sevens = 0
      for _ in range(rolls):
          if random.randint(1, 6) + random.randint(1, 6) == 7:
              sevens += 1
      return sevens

  print(count_sevens(3600, 42))
tests: |
  import random
  def reference(n, seed):
      random.seed(seed)
      k = 0
      for _ in range(n):
          if random.randint(1, 6) + random.randint(1, 6) == 7:
              k += 1
      return k
  check(count_sevens(3600, 42) == reference(3600, 42), "count_sevens(3600, 42) should be {}. Set the seed first, then roll the first die and the second die each time.".format(reference(3600, 42)))
  check(count_sevens(100, 1) == reference(100, 1), "It should work for other seeds too.")
  check(output.strip() == str(reference(3600, 42)), "Print count_sevens(3600, 42).")
hints:
  - "random.seed(seed) first, so the rolls are repeatable."
  - "In each round, add two calls to random.randint(1, 6) and compare with 7."
```

```exercise
title: Estimate pi
prompt: |
  Throw random darts at a 1-by-1 square: each dart is a point `(x, y)` with `x = random.random()` and `y = random.random()`. The share that lands inside the quarter circle `x² + y² ≤ 1` gets close to π/4.

  Write `estimate_pi(darts, seed)`, which sets the seed with `random.seed(seed)`, throws `darts` darts (making `x` then `y` for each), and returns the estimate of π. Print `estimate_pi(200_000, 7)` rounded to 3 decimals.

  (`200_000` is just 200000: Python lets you put underscores in long numbers to make them easier to read.)
starter: |
  import random

  def estimate_pi(darts, seed):
      pass
solution: |
  import random

  def estimate_pi(darts, seed):
      """Estimate pi by throwing random darts at a square."""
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
  import random, math
  def reference(n, seed):
      random.seed(seed)
      inside = 0
      for _ in range(n):
          x = random.random()
          y = random.random()
          if x * x + y * y <= 1:
              inside += 1
      return 4 * inside / n
  check(math.isclose(estimate_pi(1000, 3), reference(1000, 3)), "estimate_pi should set the seed, then make x and then y for each dart.")
  check(output.strip() == str(round(reference(200_000, 7), 3)), "Print round(estimate_pi(200_000, 7), 3).")
  check(abs(estimate_pi(20_000, 1) - math.pi) < 0.05, "With many darts, the estimate should be close to pi.")
hints:
  - "Count the darts with x * x + y * y <= 1."
  - "The estimate is 4 * inside / darts."
```

```quiz
- q: "What does `print(math.floor(-2.5), math.ceil(2.1))` show?"
  options:
    - "`-2 3`"
    - "`-3 3`"
    - "`-3 2`"
  answer: 1
  explain: "floor goes down, towards the left on the number line: -3. ceil goes up: 3."
- q: "Why would you call `random.seed(42)` at the start of a simulation?"
  options:
    - "To make the numbers more random"
    - "So that the same random numbers come out every run, and results can be repeated and checked"
    - "To make the program faster"
  answer: 1
  explain: "A fixed seed makes the pseudo-random numbers the same every time."
- q: "Which values can `random.randint(1, 6)` give?"
  options:
    - "1 to 5"
    - "1 to 6"
    - "0 to 6"
  answer: 1
  explain: "randint includes both ends, unlike range."
- q: "Which has more pizza: one pizza 40 cm across, or two pizzas 20 cm across?"
  options:
    - "One 40 cm pizza"
    - "Two 20 cm pizzas"
    - "They are the same"
  answer: 0
  explain: "The big one: π × 20 × 20 = 400π. The two small ones: 2 × π × 10 × 10 = 200π. The big one has twice as much."
- q: "In the darts simulation, why is π about 4 times the share of darts inside?"
  options:
    - "Because the quarter circle covers π/4 of the square"
    - "Because there are 4 darts"
    - "Because random numbers go up to 4"
  answer: 0
  explain: "The quarter circle's area is π/4 and the square's is 1, so the share inside is about π/4."
```

## Key ideas

- **math** is Python's scientific calculator: `sqrt`, `pi`, `floor`, `ceil`, `hypot`, `isclose`, `factorial`, `gcd`.
- `floor` rounds down (towards the left, even for negatives), `ceil` rounds up.
- **random** gives chance: `random()`, `randint(a, b)` (both ends included), `choice`, `shuffle`, `sample`.
- Computer randomness is **pseudo-random**: it comes from a recipe that starts at a **seed**. `random.seed(n)` makes it repeatable.
- A **simulation** repeats a random experiment many times; the more times, the closer the results get to the true probabilities.

## New words

- **Square root**: the number that, multiplied by itself, gives the original number.
- **Floor / ceiling**: rounding down / rounding up to a whole number.
- **π (pi)**: the number, about 3.14159, that you get when you divide any circle's circumference by its diameter.
- **Radius / diameter / circumference**: half the width of a circle / the full width / the distance around it.
- **Pseudo-random**: numbers made by a recipe that look random, but can be repeated.
- **Seed**: the starting number of the pseudo-random recipe.
- **Simulation**: imitating a real situation with a program, often with random numbers.
- **Law of large numbers**: the more times a random experiment is repeated, the closer the results get to the true probabilities.
