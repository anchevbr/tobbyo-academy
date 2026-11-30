---
title: Stacks, queues and recursion
status: published
description: Use stacks for undo and bracket matching, queues for first-come-first-served processing, priority queues with heapq, and see how recursion relates to the call stack.
objectives:
  - "Use a list as a stack and a deque as a queue"
  - "Use heapq as a priority queue"
  - "Explain how the call stack makes recursion work, and replace recursion with an explicit stack"
---
Three simple structures sit underneath a huge amount of software: the stack, the queue and the priority queue. They differ only in **which item comes out next**.

## Stacks: last in, first out

A **stack** is like a pile of plates: you add to the top and take from the top. A Python list does this perfectly with `append` and `pop`, both O(1):

```python run
history = []
for action in ["type 'Hel'", "type 'lo'", "bold"]:
    history.append(action)
print("undo:", history.pop())
print("undo:", history.pop())
print("left:", history)
```

Undo, the browser's back button, and checking that brackets match all use stacks:

```python run
def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

for t in ["f(a[1], {b: 2})", "f(a[1)]", "((x)"]:
    print(t, balanced(t))
```

## Queues: first in, first out

A **queue** serves items in arrival order, like people at a ticket desk. Use `collections.deque`, which adds and removes at either end in O(1):

```python run
from collections import deque

desk = deque()
for person in ["Ada", "Alan", "Grace"]:
    desk.append(person)                 # join at the back
while desk:
    print("serving", desk.popleft())    # leave from the front
```

Print queues, message queues between services, and breadth-first search (in the next lesson's checkpoint) all work this way.

## Priority queues: most important first

Sometimes the next item should be the most urgent, not the oldest. A **priority queue** always gives you the smallest item first. Python's `heapq` module keeps a list arranged as a **heap**, so that pushing and popping are O(log n):

```python run
import heapq

tasks = []
heapq.heappush(tasks, (3, "update docs"))
heapq.heappush(tasks, (1, "fix the outage"))
heapq.heappush(tasks, (2, "reply to the client"))
while tasks:
    priority, task = heapq.heappop(tasks)
    print(priority, task)
```

Tuples compare by their first item, so `(priority, task)` pairs come out lowest priority number first. `heapq.nsmallest(k, items)` and `nlargest` find the top k items efficiently.

## Recursion and the call stack

When a function calls another, Python must remember where to return to and what the local variables were. It keeps this on the **call stack**: each call pushes a frame, each return pops one. Recursion is simply many frames of the same function on that stack, which is why the traceback of a recursive error repeats the same line, and why Python stops at about 1,000 nested calls.

Any recursive algorithm can be rewritten with an explicit stack, which avoids the depth limit:

```python run
folders = {"name": "/", "files": 2, "children": [
    {"name": "src", "files": 5, "children": [{"name": "tests", "files": 3, "children": []}]},
    {"name": "docs", "files": 4, "children": []},
]}

def count_recursive(folder):
    return folder["files"] + sum(count_recursive(c) for c in folder["children"])

def count_with_stack(root):
    total, stack = 0, [root]
    while stack:
        folder = stack.pop()
        total += folder["files"]
        stack.extend(folder["children"])
    return total

print(count_recursive(folders), count_with_stack(folders))
```

Replace the stack with a queue and you visit the folders level by level instead of diving deep first. That one-word difference, stack or queue, is the difference between **depth-first** and **breadth-first** search.

````exercise
title: Reverse Polish calculator
prompt: |
  In **reverse Polish notation** the operator comes after its two operands, so no brackets are needed: `3 4 + 2 *` means (3 + 4) × 2 = 14. It is evaluated with a stack: push numbers; on an operator, pop two numbers, apply it, push the result.

  Write `rpn(expression)` for the operators `+ - * /`, returning the result as a float. Raise `ValueError` if there are not enough numbers for an operator, or if more than one number is left at the end.
starter: |
  def rpn(expression):
      pass
solution: |
  def rpn(expression):
      ops = {"+": lambda a, b: a + b, "-": lambda a, b: a - b,
             "*": lambda a, b: a * b, "/": lambda a, b: a / b}
      stack = []
      for token in expression.split():
          if token in ops:
              if len(stack) < 2:
                  raise ValueError(f"not enough numbers for {token}")
              b = stack.pop()
              a = stack.pop()
              stack.append(ops[token](a, b))
          else:
              stack.append(float(token))
      if len(stack) != 1:
          raise ValueError("the expression does not reduce to one number")
      return stack[0]
tests: |
  check(rpn("3 4 + 2 *") == 14.0, "3 4 + 2 * should be 14.0.")
  check(rpn("10 2 8 * + 3 -") == 23.0, "10 2 8 * + 3 - should be 23.0.")
  check(rpn("7 2 /") == 3.5 and rpn("7 2 -") == 5.0, "Order matters: 7 2 / is 3.5 and 7 2 - is 5.0.")
  check(rpn("42") == 42.0, "A single number is its own result.")
  for bad in ["1 +", "1 2", "+"]:
      try:
          rpn(bad); raised = False
      except ValueError:
          raised = True
      check(raised, "rpn({!r}) should raise ValueError.".format(bad))
hints:
  - "Split on spaces. For a number, push `float(token)`; for an operator, pop b first, then a, and push `a op b`."
  - "At the end exactly one number must remain."
````

````exercise
title: Top three orders
prompt: |
  Use `heapq` to write `top_orders(orders, k)` returning the `k` largest orders by amount, largest first, as `(amount, customer)` tuples. Orders arrive as `(customer, amount)` pairs. Do not sort the whole list: use `heapq.nlargest` (or a heap of size k).
starter: |
  import heapq

  def top_orders(orders, k):
      pass
solution: |
  import heapq

  def top_orders(orders, k):
      return heapq.nlargest(k, ((amount, customer) for customer, amount in orders))
tests: |
  orders = [("Ada", 42.5), ("Alan", 12.0), ("Grace", 99.9), ("Linus", 42.5), ("Tim", 7.25)]
  check(top_orders(orders, 3) == [(99.9, "Grace"), (42.5, "Linus"), (42.5, "Ada")], "The top three should be Grace 99.9, then the two 42.5 orders.")
  check(top_orders(orders, 0) == [] and top_orders([], 3) == [], "k = 0 or no orders gives [].")
  check(len(top_orders(orders, 10)) == 5, "Asking for more orders than exist returns them all.")
  check("heapq" in source and "sorted(" not in source and ".sort(" not in source, "Use heapq rather than sorting.")
hints:
  - "Flip each pair to `(amount, customer)` so the amount is compared first."
  - "`heapq.nlargest(k, iterable)` returns the k largest items, largest first."
````

```quiz
- q: "Which structure gives back the most recently added item first?"
  options:
    - "A queue"
    - "A stack"
    - "A priority queue"
  answer: 1
  explain: "Stacks are last in, first out."
- q: "Why use `deque.popleft()` rather than `list.pop(0)` for a queue?"
  options:
    - "popleft is O(1); pop(0) is O(n) because the other items move"
    - "lists cannot be queues"
    - "pop(0) removes the last item"
  answer: 0
  explain: "Removing from the front of a list shifts every remaining item."
- q: "What decides the order in which `heapq.heappop` returns items?"
  options:
    - "Insertion order"
    - "The smallest item comes out first"
    - "Random order"
  answer: 1
  explain: "heapq keeps the smallest item at the front of the heap."
```

## Key ideas

- Stack (list `append`/`pop`): last in, first out; undo, brackets, depth-first search.
- Queue (`deque` `append`/`popleft`): first in, first out; breadth-first search, job queues.
- Priority queue (`heapq`): smallest first, O(log n) per push or pop.
- Recursion runs on the call stack; an explicit stack can replace it.
