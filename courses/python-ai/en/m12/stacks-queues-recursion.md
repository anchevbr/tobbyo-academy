---
title: Stacks, queues and recursion
status: published
description: Use stacks (last in, first out), queues (first in, first out) and priority queues (most important first), see how recursion runs on the call stack, and replace recursion with a stack of your own.
objectives:
  - "Use a list as a stack, and a deque as a queue, and know why pop(0) is slow"
  - "Use heapq as a priority queue, and find the top k items"
  - "Trace a recursive function on the call stack"
  - "Rewrite recursion with an explicit stack, and tell depth-first from breadth-first"
---
Think about three ways of waiting your turn.

- **A pile of plates** in a canteen. Clean plates go on **top**, and you take a plate from the **top**. The plate that went on last comes off first.
- **The queue at a bus stop.** People join at the **back** and get on at the **front**. The person who arrived first gets on first.
- **A hospital emergency room.** People are not seen in the order they arrive. The most **urgent** patient is seen first, even if they came in last.

These are three of the most useful structures in all of computing: the **stack**, the **queue** and the **priority queue**. They all hold items and give them back one at a time. The only difference between them is **which item comes out next**. Small as that sounds, it decides how undo buttons, printers, web servers, route finders and Python itself work.

## Stacks: last in, first out

A **stack** is the pile of plates: you add to the top (**push**) and take from the top (**pop**). Because the last item in is the first item out, it is called **LIFO**: **L**ast **I**n, **F**irst **O**ut.

A Python list is a perfect stack: `append` puts an item on the end (the top), and `pop()` takes it off again. Both are O(1), because nothing else has to move:

```python run
stack = []
for c in "abc":
    stack.append(c)
print(stack)
print(stack.pop())
print(stack.pop())
print(stack)
```

`"c"` went on last, so it came off first, then `"b"`. Only `"a"` is left.

The **undo** button in a text editor is a stack. Every action you do is pushed on; undo pops the most recent one:

```python run
history = []
for action in ["type 'Hel'", "type 'lo'", "make it bold"]:
    history.append(action)

print("undo:", history.pop())
print("undo:", history.pop())
print("still done:", history)
```

The **back** button in a web browser works the same way, with the pages you visited.

### Matching brackets

Here is a classic stack job. In `f(a[1], {b: 2})`, every opening bracket must be closed by the **matching** closing bracket, in the right order. How can a program check that?

Read the text from left to right. When you see an opening bracket, push it. When you see a closing bracket, pop the top of the stack: it must be the matching opening bracket. At the end, the stack must be empty (nothing left open).

| Character | Action | Stack afterwards |
|---|---|---|
| `(` | push | `(` |
| `[` | push | `( [` |
| `]` | pop `[`: matches | `(` |
| `{` | push | `( {` |
| `}` | pop `{`: matches | `(` |
| `)` | pop `(`: matches | empty: balanced! |

Why does a stack work so well here? Because the bracket that must be closed **next** is always the one that was opened **last**: exactly what the top of the stack holds. Python itself does this check every time it reads your code.

## Queues: first in, first out

A **queue** is the bus stop: items join at the back and leave from the front, so the first item in is the first item out. That is called **FIFO**: **F**irst **I**n, **F**irst **O**ut. Printers use queues for the pages people send, and websites use them for the jobs waiting to be done.

You could use a list, adding with `append` and removing with `pop(0)`. But removing from the **front** of a list is slow: every other item has to move along one place to fill the gap, like everyone in a real queue taking a step forward. That makes `pop(0)` O(n).

Python's `collections` module has a better tool: the **deque** (said "deck", short for "double-ended queue"). It can add and remove at **both** ends in O(1):

```python run
from collections import deque

queue = deque(["Mia", "Leo"])
queue.append("Ava")            # joins at the back
print(queue)
print(queue.popleft())         # leaves from the front
print(queue.popleft())
print(len(queue), queue)
```

A deque can also **rotate**: move items from the front to the back, as if the queue were a circle. This is handy for taking turns:

```python run
from collections import deque

players = deque(["Mia", "Leo", "Ava"])
for turn in range(5):
    player = players.popleft()
    print("turn", turn + 1, ":", player)
    players.append(player)      # back to the end of the line
```

## Priority queues: most important first

In the emergency room, the next patient is not the oldest arrival but the most urgent. A **priority queue** always gives back the item with the **smallest** priority number first (priority 1 = most urgent).

Python's `heapq` module turns an ordinary list into a priority queue. It keeps the list arranged in a special shape called a **heap**, where the smallest item is always at the front. Adding (`heappush`) and removing the smallest (`heappop`) both take about log₂ n steps, which is very fast:

```python run
import heapq

patients = []
heapq.heappush(patients, (3, "sprained ankle"))
heapq.heappush(patients, (1, "cannot breathe"))
heapq.heappush(patients, (2, "deep cut"))

while patients:
    priority, problem = heapq.heappop(patients)
    print(priority, problem)
```

Tuples are compared item by item, so `(1, ...)` comes before `(2, ...)`. That is why we put the priority **first** in each tuple.

`heapq` can also find the k biggest or smallest items without sorting everything:

```python run
import heapq

scores = [72, 45, 90, 38, 66, 88, 51]
print(heapq.nlargest(3, scores))
print(heapq.nsmallest(2, scores))
```

You will use a priority queue in this module's checkpoint, to find the fastest route between stations.

## Recursion and the call stack

Here is a surprise: you have been using a stack all along without knowing it. When a function calls another function, Python has to remember **where to come back to** and what the first function's variables were. It keeps these notes on a stack, called the **call stack**. Each call pushes a note (called a **frame**); each `return` pops one.

This is how **recursion** (Module 6) works. Each recursive call is a new frame on the call stack. Let us trace a function that counts the digits of a number:

```python run
def digits(n):
    if n < 10:              # base case: one digit
        return 1
    return 1 + digits(n // 10)

print(digits(40571))
```

`n // 10` drops the last digit: 40571 → 4057 → 405 → 40 → 4. Here is the call stack as it grows and shrinks:

| Step | What happens | Call stack (top on the right) |
|---|---|---|
| 1 | `digits(40571)` calls `digits(4057)` | 40571, 4057 |
| 2 | `digits(4057)` calls `digits(405)` | 40571, 4057, 405 |
| 3 | `digits(405)` calls `digits(40)` | 40571, 4057, 405, 40 |
| 4 | `digits(40)` calls `digits(4)` | 40571, 4057, 405, 40, 4 |
| 5 | `digits(4)`: base case, returns 1 | 40571, 4057, 405, 40 |
| 6 | `digits(40)` returns 1 + 1 = 2 | 40571, 4057, 405 |
| 7 | `digits(405)` returns 1 + 2 = 3 | 40571, 4057 |
| 8 | `digits(4057)` returns 1 + 3 = 4 | 40571 |
| 9 | `digits(40571)` returns 1 + 4 = 5 | empty |

The calls pile up like plates, and the answers come back in reverse order, last call first. This also explains two things you may have seen:

- The traceback of an error inside a recursive function repeats the same line many times: it is printing the call stack, one frame per line.
- Python stops with a `RecursionError` after about 1,000 frames, to protect your computer's memory. A recursion with no base case piles up plates until the limit.

## Replacing recursion with your own stack

Any recursive function can be rewritten with an explicit stack of your own, which avoids the depth limit. Here, folders contain files and other folders, and we want the total number of files:

```python run
root = {"name": "/", "files": 2, "children": [
    {"name": "photos", "files": 5, "children": [
        {"name": "holiday", "files": 3, "children": []},
    ]},
    {"name": "music", "files": 4, "children": []},
]}

def count_recursive(folder):
    return folder["files"] + sum(count_recursive(child) for child in folder["children"])

def count_with_stack(start):
    total = 0
    stack = [start]
    while stack:
        folder = stack.pop()
        total += folder["files"]
        stack.extend(folder["children"])
    return total

print(count_recursive(root), count_with_stack(root))
```

Both give 14. The stack version keeps a "to do" list of folders still to open: take one off the top, count its files, and push its sub-folders on.

### Depth first or breadth first?

Now a tiny change with a big effect. Print the order in which the folders are visited, first with a **stack**, then with a **queue**:

```python run
from collections import deque

root = {"name": "/", "children": [
    {"name": "photos", "children": [{"name": "holiday", "children": []}]},
    {"name": "music", "children": [{"name": "rock", "children": []}]},
]}

stack = [root]
order = []
while stack:
    folder = stack.pop()
    order.append(folder["name"])
    stack.extend(reversed(folder["children"]))
print("stack:", order)

queue = deque([root])
order = []
while queue:
    folder = queue.popleft()
    order.append(folder["name"])
    queue.extend(folder["children"])
print("queue:", order)
```

With a stack, the search dives **deep** into `photos` and `holiday` before it looks at `music`: this is called **depth-first search**. With a queue, it visits everything one level down before going further: `photos` and `music` first, then their sub-folders. That is **breadth-first search** (breadth means width). One word, stack or queue, changes the whole search. In the next lesson, breadth-first search will find the shortest routes in a map.

## Common mistakes

**Using `pop(0)` on a long list as a queue.** Every item has to move. Use `deque` and `popleft()`.

**Popping an empty stack or queue.** `[].pop()` raises an `IndexError`. Check with `while stack:` or `if queue:` first.

**Getting the order wrong when popping two items.** For `a - b`, the top of the stack is `b`, the **second** number. Pop `b` first, then `a`.

**Putting the priority second in a heap tuple.** `(task, 1)` would compare the task names first. Put the priority first: `(1, task)`.

**A recursion with no base case.** It piles up frames until `RecursionError`.

## Your turn

```exercise
title: Matching brackets
prompt: |
  Write `balanced(text)`. It returns `True` if every bracket in `text` is closed by the matching bracket, in the right order, and `False` otherwise. Handle `()`, `[]` and `{}`, and ignore all other characters. Use a list as a stack, as in the lesson.

  `balanced("f(a[1], {b: 2})")` is `True`. `balanced("f(a[1)]")` is `False` (the `[` is closed by a `)`). `balanced("((x)")` is `False` (one bracket is never closed).
starter: |
  def balanced(text):
      return text.count("(") == text.count(")")
solution: |
  def balanced(text):
      partner = {")": "(", "]": "[", "}": "{"}
      stack = []
      for ch in text:
          if ch in "([{":
              stack.append(ch)
          elif ch in partner:
              if not stack or stack.pop() != partner[ch]:
                  return False
      return not stack
tests: |
  cases = [("f(a[1], {b: 2})", True), ("f(a[1)]", False), ("((x)", False), ("", True), ("no brackets", True), (")(", False), ("[{()}]", True), ("[(])", False), ("}", False)]
  for text, want in cases:
      check(balanced(text) == want, "balanced({!r}) should be {}.".format(text, want))
hints:
  - "Keep a dictionary from each closing bracket to its opening partner: {')': '(', ']': '[', '}': '{'}."
  - "Push opening brackets. For a closing bracket: if the stack is empty, or the popped bracket is not its partner, return False."
  - "At the end, the text is balanced only if the stack is empty: return not stack."
```

````exercise
title: Reverse Polish calculator
prompt: |
  In **reverse Polish notation**, the operator comes **after** its two numbers, so no brackets are ever needed: `3 4 + 2 *` means (3 + 4) × 2 = 14. Some calculators work like this, and it is easy to work out with a stack:

  - for a number, push it;
  - for an operator, pop two numbers, apply the operator, and push the result.

  ```text
  3 4 + 2 *
  push 3       [3]
  push 4       [3, 4]
  +            pop 4 and 3, push 7       [7]
  push 2       [7, 2]
  *            pop 2 and 7, push 14      [14]
  ```

  Write `rpn(expression)` for the operators `+ - * /`, returning the result as a float. Raise `ValueError` if there are not enough numbers for an operator, or if more than one number is left at the end.
starter: |
  def rpn(expression):
      pass
solution: |
  def rpn(expression):
      stack = []
      for token in expression.split():
          if token in ("+", "-", "*", "/"):
              if len(stack) < 2:
                  raise ValueError(f"not enough numbers for {token}")
              b = stack.pop()
              a = stack.pop()
              if token == "+":
                  stack.append(a + b)
              elif token == "-":
                  stack.append(a - b)
              elif token == "*":
                  stack.append(a * b)
              else:
                  stack.append(a / b)
          else:
              stack.append(float(token))
      if len(stack) != 1:
          raise ValueError("the expression does not end with exactly one number")
      return stack[0]
tests: |
  check(rpn("3 4 + 2 *") == 14.0, "3 4 + 2 * should be 14.0.")
  check(rpn("10 2 8 * + 3 -") == 23.0, "10 2 8 * + 3 - should be 23.0.")
  check(rpn("7 2 /") == 3.5 and rpn("7 2 -") == 5.0, "Order matters: 7 2 / is 3.5, and 7 2 - is 5.0.")
  check(rpn("42") == 42.0, "A single number is its own result.")
  for bad in ["1 +", "1 2", "+"]:
      try:
          rpn(bad)
          raised = False
      except ValueError:
          raised = True
      check(raised, "rpn({!r}) should raise ValueError.".format(bad))
hints:
  - "Split the expression on spaces. For a number, push float(token)."
  - "For an operator, pop b first (the top), then a, and push a + b, a - b, a * b or a / b."
  - "At the end, exactly one number must remain on the stack."
````

```exercise
title: Hot potato
prompt: |
  Children stand in a circle and pass a "hot potato". The first child in the list starts holding it. The potato is passed `passes` times around the circle, and whoever holds it then is out. The game goes on, starting with the next child, until only one child is left: the winner.

  Write `hot_potato(names, passes)` using a `deque`. It returns the list of names in the order they leave the game, with the winner last.

  To pass the potato once, move the child at the front to the back: `circle.append(circle.popleft())`. After `passes` passes, the child at the front is out.

  `hot_potato(["Mia", "Leo", "Ava", "Sam", "Zara"], 3)` is `['Sam', 'Ava', 'Zara', 'Leo', 'Mia']`.
starter: |
  from collections import deque

  def hot_potato(names, passes):
      return list(names)
solution: |
  from collections import deque

  def hot_potato(names, passes):
      circle = deque(names)
      order = []
      while len(circle) > 1:
          for _ in range(passes):
              circle.append(circle.popleft())
          order.append(circle.popleft())
      if circle:
          order.append(circle.popleft())
      return order
tests: |
  check(hot_potato(["Mia", "Leo", "Ava", "Sam", "Zara"], 3) == ["Sam", "Ava", "Zara", "Leo", "Mia"], "hot_potato(['Mia', 'Leo', 'Ava', 'Sam', 'Zara'], 3) should be ['Sam', 'Ava', 'Zara', 'Leo', 'Mia'].")
  check(hot_potato(["A", "B", "C"], 1) == ["B", "A", "C"], "hot_potato(['A', 'B', 'C'], 1) should be ['B', 'A', 'C'].")
  check(hot_potato(["Solo"], 5) == ["Solo"], "One child is the winner straight away.")
  check(hot_potato([], 2) == [], "No children: an empty list.")
  check("deque" in source, "Use a deque for the circle.")
hints:
  - "circle = deque(names). While more than one child is left: pass the potato passes times, then popleft() the child who is out."
  - "One pass: circle.append(circle.popleft())."
  - "Do not forget to add the last child, the winner, at the end."
```

```exercise
title: Top three orders
prompt: |
  Use `heapq` to write `top_orders(orders, k)`. Orders arrive as `(customer, amount)` pairs. It returns the `k` biggest orders as `(amount, customer)` tuples, biggest first. Do not sort the whole list: use `heapq.nlargest`.
starter: |
  import heapq

  def top_orders(orders, k):
      pass
solution: |
  import heapq

  def top_orders(orders, k):
      flipped = [(amount, customer) for customer, amount in orders]
      return heapq.nlargest(k, flipped)
tests: |
  orders = [("Mia", 42.5), ("Leo", 12.0), ("Ava", 99.9), ("Sam", 42.5), ("Tom", 7.25)]
  check(top_orders(orders, 3) == [(99.9, "Ava"), (42.5, "Sam"), (42.5, "Mia")], "The top three should be Ava's 99.9, then the two 42.5 orders.")
  check(top_orders(orders, 0) == [] and top_orders([], 3) == [], "k = 0, or no orders, gives [].")
  check(len(top_orders(orders, 10)) == 5, "Asking for more orders than there are returns them all.")
  check("heapq" in source and "sorted(" not in source and ".sort(" not in source, "Use heapq instead of sorting.")
hints:
  - "Flip each pair to (amount, customer), so the amount is compared first."
  - "heapq.nlargest(k, items) gives the k biggest items, biggest first."
```

```exercise
title: Digit sum, recursively
prompt: |
  Write a **recursive** function `digit_sum(n)` that adds up the digits of a whole number `n` (0 or more), without turning it into a string. `digit_sum(40571)` is 4 + 0 + 5 + 7 + 1 = `17`.

  - Base case: a number below 10 is its own digit sum.
  - Otherwise: the last digit is `n % 10`, and the rest of the number is `n // 10`.
starter: |
  def digit_sum(n):
      return n
solution: |
  def digit_sum(n):
      if n < 10:
          return n
      return n % 10 + digit_sum(n // 10)
tests: |
  for n, want in [(0, 0), (7, 7), (10, 1), (99, 18), (40571, 17), (1000000, 1)]:
      check(digit_sum(n) == want, "digit_sum({}) should be {}.".format(n, want))
  body = source.split("def digit_sum")[1] if "def digit_sum" in source else ""
  check("digit_sum(" in body, "digit_sum should call itself.")
  check("str(" not in source, "Do not turn the number into a string.")
hints:
  - "if n < 10: return n"
  - "return n % 10 + digit_sum(n // 10)"
```

````quiz
- q: |
    What does this print?

    ```python
    stack = []
    for c in "xyz":
        stack.append(c)
    print(stack.pop() + stack.pop())
    ```
  options:
    - "`xy`"
    - "`zy`"
    - "`yz`"
  answer: 1
  explain: "A stack is last in, first out: z comes off first, then y."
- q: "Which structure gives back the item that arrived first?"
  options:
    - "A stack"
    - "A queue"
    - "A heap"
  answer: 1
  explain: "A queue is first in, first out, like a line at a bus stop."
- q: "Why use `deque.popleft()` instead of `list.pop(0)` for a queue?"
  options:
    - "popleft is O(1); pop(0) is O(n), because every other item has to move"
    - "Lists cannot be used as queues at all"
    - "pop(0) removes the last item"
  answer: 0
  explain: "Removing from the front of a list shifts every remaining item along."
- q: "Which item does `heapq.heappop` give back?"
  options:
    - "The item added first"
    - "The smallest item"
    - "A random item"
  answer: 1
  explain: "A heap always keeps its smallest item at the front."
- q: "What does `digits(305)` return, if `digits(n)` returns 1 when n < 10 and otherwise `1 + digits(n // 10)`?"
  options:
    - "`3`"
    - "`8`"
    - "`305`"
  answer: 0
  explain: "305 → 30 → 3: two recursive calls plus the base case, so 1 + 1 + 1 = 3."
- q: "A search keeps its 'to do' list in a queue instead of a stack. What kind of search is it?"
  options:
    - "Depth-first: it dives deep first"
    - "Breadth-first: it visits everything one level away before going further"
    - "Binary search"
  answer: 1
  explain: "A queue visits places in the order they were found, level by level."
````

## Key ideas

- A **stack** is last in, first out (LIFO). Use a list: `append` and `pop()`. Undo, back buttons and bracket matching use stacks.
- A **queue** is first in, first out (FIFO). Use a `deque`: `append` and `popleft()`, both O(1). Avoid `list.pop(0)`, which is O(n).
- A **priority queue** gives back the smallest item first. Use `heapq.heappush` and `heappop`; put the priority first in each tuple.
- Python runs function calls on the **call stack**. Recursion piles up frames until the base case, then the answers come back in reverse order.
- Recursion can be replaced with your own stack. Searching with a stack goes **depth first**; with a queue, **breadth first**.

## New words

- **Stack**: a collection where the last item added is the first one taken out (LIFO).
- **Queue**: a collection where the first item added is the first one taken out (FIFO).
- **deque**: Python's double-ended queue, fast at both ends.
- **Priority queue**: a collection that always gives back its most important (smallest) item first.
- **Heap**: the arrangement `heapq` uses to keep the smallest item at the front.
- **Call stack**: the stack where Python keeps one frame for each function call that has not finished yet.
- **Depth-first / breadth-first search**: exploring deep first (with a stack), or level by level (with a queue).
