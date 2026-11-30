---
title: itertools and functools
status: published
description: Combine, slice and group sequences with itertools, generate combinations and permutations, and use functools for caching, reduction and partial functions.
objectives:
  - "Use itertools to chain, slice, group and combine sequences"
  - "Generate combinations, permutations and products"
  - "Speed up repeated calculations with functools.cache"
---
These two modules are toolkits for working with sequences and functions. Many problems that need nested loops and careful index work become one clear line with the right tool.

## Chaining, slicing, accumulating

```python run
from itertools import chain, islice, accumulate, count

morning = ["espresso", "croissant"]
afternoon = ["tea", "cake"]
print(list(chain(morning, afternoon)))          # one sequence after another

numbers = count(start=10, step=5)                # 10, 15, 20, ... forever
print(list(islice(numbers, 4)))                  # take just the first 4

daily = [120, 95, 140, 110]
print(list(accumulate(daily)))                   # running totals
```

`count` never ends, which is fine because `islice` takes only what it needs. Many `itertools` functions produce values one at a time, on demand, instead of building a whole list in memory. You will learn how that works in Module 11.

## groupby

`groupby` groups **consecutive** items that share a key. It only groups neighbours, so sort by the same key first:

```python run
from itertools import groupby

sales = [("Mon", "espresso"), ("Tue", "tea"), ("Mon", "cake"), ("Tue", "espresso"), ("Mon", "tea")]
sales.sort(key=lambda s: s[0])
for day, rows in groupby(sales, key=lambda s: s[0]):
    print(day, [item for _, item in rows])
```

## Combinations, permutations, products

```python run
from itertools import combinations, permutations, product

players = ["Ada", "Alan", "Grace", "Linus"]
print(list(combinations(players, 2)))       # every pair, order does not matter
print(len(list(permutations(players, 2))))  # ordered pairs: 12
print(list(product(["S", "M", "L"], ["red", "blue"])))   # every size with every colour
```

These grow very fast: there are over 3.6 million orderings of just 10 items. Counting before generating (`math.comb`, `math.perm`) can save you from a program that never finishes.

## functools.cache: remember answers

In Module 6, the recursive Fibonacci function was painfully slow because it recomputed the same values again and again. `functools.cache` remembers every result a function has returned, a technique called **memoisation**:

```python run
from functools import cache
import time

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

start = time.perf_counter()
print(fib(200))
print(f"{(time.perf_counter() - start) * 1000:.2f} ms")
```

The `@cache` line is a **decorator**: it wraps the function in extra behaviour. You will write your own decorators in Module 11. Only cache **pure** functions: if the result depends on anything other than the arguments, a cached answer may be stale.

## reduce and partial

`reduce` combines a sequence into one value by applying a two-argument function repeatedly. `partial` makes a new function with some arguments filled in:

```python run
from functools import reduce, partial

print(reduce(lambda a, b: a * b, [1, 2, 3, 4, 5]))     # 120

def price_with_vat(net, rate):
    return round(net * (1 + rate), 2)

greek_price = partial(price_with_vat, rate=0.24)
print(greek_price(10), greek_price(2.5))
```

For sums, products and joins, the built-ins (`sum`, `math.prod`, `"".join`) are clearer than `reduce`; keep `reduce` for combinations that have no built-in.

````exercise
title: Climbing stairs
prompt: |
  You can climb a staircase 1 or 2 steps at a time. `ways(n)` is the number of different ways to climb `n` steps: `ways(1) = 1`, `ways(2) = 2`, and in general `ways(n) = ways(n - 1) + ways(n - 2)`, because your last move was either 1 step or 2.

  Write `ways` recursively and make it fast with `functools.cache`, then print `ways(80)`. Without the cache it would not finish within the time limit.
starter: |
  def ways(n):
      if n <= 2:
          return n
      return ways(n - 1) + ways(n - 2)
solution: |
  from functools import cache

  @cache
  def ways(n):
      if n <= 2:
          return n
      return ways(n - 1) + ways(n - 2)

  print(ways(80))
tests: |
  check(ways(1) == 1 and ways(2) == 2 and ways(3) == 3 and ways(10) == 89, "ways should give 1, 2, 3 … 89 for 1, 2, 3 … 10 steps.")
  check(output.strip() == "37889062373143906", "Print ways(80): 37889062373143906")
  check("cache" in source, "Use functools.cache (or lru_cache).")
hints:
  - "`from functools import cache`, then put `@cache` on the line above `def ways(n):`."
  - "Then `print(ways(80))`."
````

````exercise
title: Fair fixtures
prompt: |
  Four teams each play every other team once. Use `itertools.combinations` to print every fixture as `Home v Away`, in the order `combinations` produces, then `6 fixtures`.

  ```text
  Athens v Patras
  Athens v Volos
  ...
  6 fixtures
  ```
starter: |
  from itertools import combinations

  teams = ["Athens", "Patras", "Volos", "Larissa"]
solution: |
  from itertools import combinations

  teams = ["Athens", "Patras", "Volos", "Larissa"]
  fixtures = list(combinations(teams, 2))
  for home, away in fixtures:
      print(f"{home} v {away}")
  print(f"{len(fixtures)} fixtures")
tests: |
  from itertools import combinations
  want = [f"{a} v {b}" for a, b in combinations(["Athens", "Patras", "Volos", "Larissa"], 2)] + ["6 fixtures"]
  check(output_lines == want, "Print each pair from combinations(teams, 2) as 'Home v Away', then '6 fixtures'.")
  check("combinations(" in source, "Use itertools.combinations.")
hints:
  - "`combinations(teams, 2)` gives every pair once."
  - "Unpack each pair: `for home, away in fixtures:`."
````

```quiz
- q: "Why must data usually be sorted before `groupby`?"
  options:
    - "groupby only works on numbers"
    - "groupby groups only consecutive items with the same key"
    - "It is faster"
  answer: 1
  explain: "Unsorted data produces several separate groups for the same key."
- q: "How many items does `combinations([1, 2, 3, 4], 2)` produce?"
  options:
    - "6"
    - "12"
    - "16"
  answer: 0
  explain: "Pairs where order does not matter: 4 choose 2 = 6. Ordered pairs (permutations) would be 12."
- q: "When is it safe to put `@cache` on a function?"
  options:
    - "Always"
    - "When its result depends only on its arguments"
    - "Only for functions without arguments"
  answer: 1
  explain: "Caching a function that reads changing data would return stale answers."
```

## Key ideas

- `chain`, `islice`, `accumulate`, `count`: combine, slice, total and generate sequences lazily.
- `groupby` groups neighbours: sort by the same key first.
- `combinations`, `permutations`, `product` generate arrangements; they grow very fast.
- `functools.cache` memoises pure functions; `partial` pre-fills arguments; `reduce` folds a sequence.
