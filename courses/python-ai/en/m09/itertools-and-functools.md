---
title: itertools and functools
status: published
description: List every pair, order and combination with itertools, connect them to the maths of counting, keep running totals with accumulate, and make slow functions fast by remembering their answers with functools.cache.
objectives:
  - "Generate combinations, permutations and products with itertools, and count them with maths"
  - "Explain the difference between combinations and permutations"
  - "Keep a running total with accumulate"
  - "Make a slow recursive function fast with functools.cache"
  - "Combine a list into one value with functools.reduce"
---
Four friends, Mia, Leo, Priya and Omar, want to play a game for two players. Every pair should play each other once. Which games are there, and how many?

You could work it out with the nested loops of Module 4, being careful not to count "Mia against Leo" and "Leo against Mia" twice. Or you could use **itertools**, a module full of tools for going through collections in clever ways: every pair, every order, every combination. Its friend, **functools**, has tools for working with functions. Both connect to a part of maths called **combinatorics**: the maths of counting possibilities.

## combinations: choosing groups

A **combination** is a group where the **order does not matter**: "Mia and Leo" is the same pair as "Leo and Mia".

```python run
from itertools import combinations

friends = ["Mia", "Leo", "Priya", "Omar"]
games = list(combinations(friends, 2))
for a, b in games:
    print(f"{a} v {b}")
print(len(games), "games")
```

`combinations(friends, 2)` gives every group of 2 friends, each group once. There are 6 games.

**In maths**, this is "4 choose 2". Each of the 4 friends could play each of the other 3, which makes 4 × 3 = 12, but that counts every game twice (Mia v Leo and Leo v Mia), so we halve it: 12 ÷ 2 = **6**. Python has this count in the math module:

```python run
import math

print(math.comb(4, 2))
print(math.comb(49, 6))
```

The second line answers a famous question: in a lottery where you choose 6 numbers from 49, how many different tickets are possible? Nearly 14 million! That is why winning is so unlikely.

## permutations: orders

A **permutation** is an arrangement where the **order matters**. Four runners are in a race: in how many ways can the gold and silver medals be given? "Mia gold, Leo silver" is not the same as "Leo gold, Mia silver".

```python run
from itertools import permutations

runners = ["Mia", "Leo", "Priya", "Omar"]
podiums = list(permutations(runners, 2))
print(podiums[:4])
print(len(podiums))
```

Now there are 12: any of 4 runners can win gold, and then any of the 3 others can win silver: 4 × 3 = 12. And `permutations(runners)` without a number gives every order of all four runners: 4 × 3 × 2 × 1 = 4! = 24, the factorial from Module 6.

| Question | Order matters? | Tool | Count for 4 people, groups of 2 |
|---|---|---|---|
| Which pairs play each other? | no | `combinations` | 6 |
| Who gets gold and who silver? | yes | `permutations` | 12 |

A quick test: if swapping two items gives something **different**, order matters, so use permutations.

## product: every choice of every kind

In Module 4, you listed outfits with nested loops: every shirt with every pair of trousers. **`product`** does the same in one call, for any number of lists:

```python run
from itertools import product

shirts = ["red", "blue", "green"]
trousers = ["jeans", "shorts"]
outfits = list(product(shirts, trousers))
for shirt, legs in outfits:
    print(shirt, legs)
print(len(outfits), "outfits")
```

3 × 2 = 6 outfits, exactly as the counting rule says. Add three pairs of shoes, and there would be 3 × 2 × 3 = 18.

Be careful: these numbers grow **very fast**. 20 things have more than 2 million million million orders. If you ask for `list(permutations(...))` of a big collection, the program may never finish. Count first with `math.comb`, `math.perm` or `math.factorial` before you list.

## accumulate: running totals

**`accumulate`** gives a running total: the total so far, after each item. A bank account starts with €20, then a payment of €5, then €12, then a deposit of €30, then a payment of €40:

```python run
from itertools import accumulate

changes = [20, -5, -12, 30, -40]
balances = list(accumulate(changes))
print(balances)
```

The balance after each step: 20, 15, 3, 33, and then -7: the account is overdrawn at the end. It is the running total pattern from Module 4, as one tool.

## functools.cache: remember the answers

Remember the Fibonacci function from the lesson on recursion? It was beautiful, but slow, because it calculates the same values again and again. `fib(30)` makes more than a million calls. Try `fib(35)` and you will wait a long time.

Imagine doing your maths homework, and the same sum comes up ten times. You would work it out once, write the answer down on a notepad, and then just look it up the other nine times. That idea is called **memoisation** (from "memo", a note), and **`functools.cache`** does it for any function:

```python run
from functools import cache

@cache
def fib(n):
    """Return the nth Fibonacci number."""
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(35))
print(fib(100))
```

The line `@cache` above the `def` is called a **decorator**: it wraps extra behaviour around the function (you will learn how decorators work in Module 11). Now, the first time `fib(20)` is worked out, its answer is stored. Every later call with 20 just looks it up. `fib(100)` is now instant, instead of taking longer than the age of the universe!

Only put `@cache` on **pure** functions, whose answer depends only on their arguments. A function that reads a file or the clock would give back old, stored answers when the real answer had changed.

## functools.reduce: combine everything into one

**`reduce`** combines all the items of a list into one value, two at a time, using a function you give it:

```python run
from functools import reduce

numbers = [1, 2, 3, 4]
print(reduce(lambda a, b: a * b, numbers))
```

It works like this: first `1 * 2` is 2; then `2 * 3` is 6; then `6 * 4` is 24. Each answer is combined with the next item. Multiplying 1 to 4 together gives 4! = 24.

`reduce` is powerful, but often there is a clearer way: `sum` for adding, `max` for the biggest, `math.prod` for multiplying. Use `reduce` when no such helper exists.

## Common mistakes

**Mixing up combinations and permutations.** Ask: does swapping two items give something different? If yes, order matters: permutations.

**Listing a huge number of possibilities.** They grow incredibly fast. Count them with `math.comb` or `math.perm` first.

**Using an itertools result twice.** Most itertools tools give their items only once, like a queue that empties as you read it. If you need them again, turn them into a list first: `games = list(combinations(...))`.

**`@cache` on a function that is not pure.** It would remember old answers. Use it only when the same arguments always give the same result.

## Your turn

````exercise
title: Fair fixtures
prompt: |
  Four teams each play every other team once. Use `itertools.combinations` to print every fixture as `Home v Away`, in the order `combinations` makes them, and then `6 fixtures`.

  ```text
  Lions v Tigers
  Lions v Bears
  ...
  6 fixtures
  ```
starter: |
  from itertools import combinations

  teams = ["Lions", "Tigers", "Bears", "Wolves"]
solution: |
  from itertools import combinations

  teams = ["Lions", "Tigers", "Bears", "Wolves"]
  fixtures = list(combinations(teams, 2))
  for home, away in fixtures:
      print(f"{home} v {away}")
  print(f"{len(fixtures)} fixtures")
tests: |
  from itertools import combinations
  want = [f"{a} v {b}" for a, b in combinations(["Lions", "Tigers", "Bears", "Wolves"], 2)] + ["6 fixtures"]
  check(output_lines == want, "Print each pair from combinations(teams, 2) as 'Home v Away', then '6 fixtures'.")
  check("combinations(" in source, "Use itertools.combinations.")
hints:
  - "combinations(teams, 2) gives every pair once."
  - "Unpack each pair: for home, away in fixtures:"
````

```exercise
title: Count before you list
prompt: |
  Write `count_ways(n, k, order_matters)`, which returns how many ways there are to pick `k` things from `n`: with `math.perm` when the order matters, and with `math.comb` when it does not.

  Then print the number of ways to give gold, silver and bronze medals to 8 runners (`336`), and the number of ways to choose a team of 3 from 8 players (`56`).
starter: |
  import math

  def count_ways(n, k, order_matters):
      pass
solution: |
  import math

  def count_ways(n, k, order_matters):
      """Return how many ways there are to pick k things from n."""
      if order_matters:
          return math.perm(n, k)
      return math.comb(n, k)

  print(count_ways(8, 3, True))
  print(count_ways(8, 3, False))
tests: |
  check(count_ways(4, 2, False) == 6 and count_ways(4, 2, True) == 12, "Pairs from 4: 6 without order, 12 with order.")
  check(count_ways(49, 6, False) == 13983816, "count_ways(49, 6, False) should be 13983816.")
  check(output_lines == ["336", "56"], "Print 336, then 56.")
hints:
  - "Medals: the order matters (gold is not silver), so math.perm(8, 3)."
  - "A team: the order does not matter, so math.comb(8, 3)."
```

```exercise
title: Climbing stairs
prompt: |
  You can climb a staircase 1 or 2 steps at a time. `ways(n)` is the number of different ways to climb `n` steps: `ways(1) = 1`, `ways(2) = 2`, and in general `ways(n) = ways(n - 1) + ways(n - 2)`, because your last move was either 1 step or 2.

  The starter is correct but very slow. Make it fast with `functools.cache`, then print `ways(80)`. Without the cache, it would not finish within the time limit.
starter: |
  def ways(n):
      if n <= 2:
          return n
      return ways(n - 1) + ways(n - 2)
solution: |
  from functools import cache

  @cache
  def ways(n):
      """Return the number of ways to climb n steps, 1 or 2 at a time."""
      if n <= 2:
          return n
      return ways(n - 1) + ways(n - 2)

  print(ways(80))
tests: |
  check(ways(1) == 1 and ways(2) == 2 and ways(3) == 3 and ways(10) == 89, "ways should give 1, 2, 3 ... 89 for 1, 2, 3 ... 10 steps.")
  check(output.strip() == "37889062373143906", "Print ways(80): 37889062373143906")
  check("cache" in source, "Use functools.cache (or lru_cache).")
hints:
  - "from functools import cache, then put @cache on the line above def ways(n):"
  - "Then print(ways(80))."
```

```exercise
title: Bank balance
prompt: |
  Write `first_overdrawn(changes)`, which takes a list of money changes (deposits are positive, payments negative), starting from €0, and returns the **number** of the first change (counting from 1) after which the balance is below zero, or `None` if it never goes below zero. Use `itertools.accumulate`.

  - `first_overdrawn([20, -5, -12, 30, -40])` → `5`
  - `first_overdrawn([10, -10, 5])` → `None`
starter: |
  from itertools import accumulate

  def first_overdrawn(changes):
      pass
solution: |
  from itertools import accumulate

  def first_overdrawn(changes):
      """Return the number of the first change that makes the balance negative, or None."""
      for number, balance in enumerate(accumulate(changes), start=1):
          if balance < 0:
              return number
      return None
tests: |
  check(first_overdrawn([20, -5, -12, 30, -40]) == 5, "first_overdrawn([20, -5, -12, 30, -40]) should be 5.")
  check(first_overdrawn([10, -10, 5]) is None, "A balance of exactly 0 is not overdrawn: the answer is None.")
  check(first_overdrawn([-1]) == 1, "first_overdrawn([-1]) should be 1.")
  check(first_overdrawn([]) is None, "With no changes, the answer is None.")
  check("accumulate(" in source, "Use itertools.accumulate.")
hints:
  - "accumulate(changes) gives the balance after each change."
  - "enumerate(..., start=1) numbers them from 1; return the first number whose balance is below 0."
```

```quiz
- q: "What does `print(list(itertools.combinations(\"ABC\", 2)))` show?"
  options:
    - "`[('A', 'B'), ('A', 'C'), ('B', 'C')]`"
    - "`[('A', 'B'), ('B', 'A'), ('A', 'C'), ('C', 'A'), ('B', 'C'), ('C', 'B')]`"
    - "`['AB', 'AC', 'BC']`"
  answer: 0
  explain: "combinations gives each pair once, as tuples, in order."
- q: "What does `print(reduce(lambda a, b: a * b, [1, 2, 3, 4]))` show?"
  options:
    - "`10`"
    - "`24`"
    - "`[1, 2, 6, 24]`"
  answer: 1
  explain: "reduce multiplies step by step: 1 × 2 = 2, × 3 = 6, × 4 = 24."
- q: "8 runners: how do you count the ways to give gold, silver and bronze?"
  options:
    - "`math.comb(8, 3)`"
    - "`math.perm(8, 3)`"
    - "`8 * 3`"
  answer: 1
  explain: "The order matters (gold is not bronze), so it is a permutation: 8 × 7 × 6 = 336."
- q: "When is it safe to put `@cache` on a function?"
  options:
    - "Always"
    - "When its result depends only on its arguments"
    - "Only for functions without arguments"
  answer: 1
  explain: "A cached function that reads changing data would give back old answers."
- q: "What does `list(accumulate([5, 5, 5]))` give?"
  options:
    - "`[5, 5, 5]`"
    - "`[5, 10, 15]`"
    - "`15`"
  answer: 1
  explain: "accumulate gives the running total after each item."
```

## Key ideas

- **itertools** goes through collections in clever ways; **functools** works with functions.
- `combinations(items, k)`: groups where order does not matter. `permutations(items, k)`: arrangements where it does. `product(a, b)`: every choice from each.
- Count with `math.comb`, `math.perm` and `math.factorial` before listing: the numbers grow very fast.
- `accumulate` gives running totals.
- `@cache` remembers a pure function's answers (**memoisation**), and can make slow recursion fast.
- `reduce` combines a list into one value, two items at a time.

## New words

- **Combinatorics**: the maths of counting possibilities.
- **Combination**: a group chosen from a collection, where the order does not matter.
- **Permutation**: an arrangement, where the order matters.
- **Memoisation**: remembering a function's answers so they never have to be worked out twice.
- **Decorator**: a line starting with `@` above a function, which adds extra behaviour to it.
