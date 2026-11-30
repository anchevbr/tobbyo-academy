---
title: "Checkpoint: route finder"
status: published
description: "Module 12 and Part 2 checkpoint: store a rail network as a weighted graph, find the route with the fewest legs with breadth-first search, and the fastest route with Dijkstra's algorithm."
objectives:
  - "Store a network as a weighted graph, a dictionary of dictionaries"
  - "Find the route with the fewest legs with breadth-first search"
  - "Find the fastest route with Dijkstra's algorithm and a priority queue"
  - "Bring together the data structures and algorithms of Part 2 in one program"
---
When you ask a journey planner how to get somewhere, it answers in a blink, even though the network might have thousands of stations. It can show you the route with the **fewest changes**, or the **fastest** route, and they are not always the same. In this checkpoint you will build a small journey planner for an imaginary railway, Tobbyo Rail, using the graphs, queues and priority queues from this module.

## The network

Tobbyo Rail has twelve stations on the map below, joined by tracks. The number on each track is the journey time in minutes. Island Pier has no track at all yet (it is still waiting for its bridge).

```text
                     55          30            60
          Central -------- Market ---- Riverside ------+
          |     \                                      |
       60 |      \ 50            100                   |
          |    Old Town ------------------------- Hillview
     University                                   |      \ 70
          |                                    75 |     Castle
       80 |                                       |      / 50
       Airport                                 Northgate
                                                |       \
                                             40 |        \ 110
                                             Lakeside --- Harbour
                                                     45

          Island Pier (no tracks)
```

The tracks arrive in a file, `network.json`, as a list of `[station, station, minutes]` triples. Trains run both ways on every track, so this is an **undirected, weighted** graph. As in the last lesson, you will store it as a dictionary of dictionaries:

```python run
graph = {
    "Central": {"Market": 55, "Old Town": 50, "University": 60},
    "Market": {"Central": 55, "Riverside": 30},
}
print(graph["Central"]["Market"], "minutes from Central to Market")
print(list(graph["Central"]))
```

## Fewest legs: breadth-first search

A **leg** is one ride between two neighbouring stations. To find the route with the fewest legs, you already know the answer: **breadth-first search** from the last lesson, which explores the network in rings, ignoring the minutes. The first time it reaches the goal, it has used the fewest possible legs.

Look at the map: from Central to Harbour, the route through Old Town needs only 4 legs: Central → Old Town → Hillview → Northgate → Harbour. But add up its minutes: 50 + 100 + 75 + 110 = **335**. Is there a faster way, even if it has more legs?

## Fastest: Dijkstra's algorithm

In 1956, a Dutch computer scientist, **Edsger Dijkstra**, worked out a method for finding the fastest route in about twenty minutes, while having a coffee. It is still used in route planners today.

Picture it like this. You start at Central with a stopwatch. Imagine sending out explorers along every track at once, and always paying attention to the explorer who has arrived **soonest**. The first time an explorer reaches a station, they have reached it by the fastest possible route, because every other explorer is still on the way and would arrive later.

In code, that means BFS with **one change**: the queue becomes a **priority queue** (a heap), ordered by the time taken so far. Instead of "take the station found first", it is "take the station reached soonest".

```text
heap = [(0, start)]           best = {start: 0}           came_from = {start: None}
while the heap is not empty:
    take the (time, station) with the smallest time
    if station is the goal: rebuild the path and return (time, path)
    if time is worse than best[station]: skip it, it is an old entry
    for each neighbour and its minutes:
        new_time = time + minutes
        if the neighbour has no best time yet, or new_time is better:
            best[neighbour] = new_time
            came_from[neighbour] = station
            push (new_time, neighbour) onto the heap
```

Let us trace it on a tiny network, going from A to D:

```text
A --5-- B --5-- C --1-- D
 \_____________/
       20
```

| Take from the heap | Neighbours checked | best afterwards | Heap afterwards |
|---|---|---|---|
| (0, A) | B: 0 + 5 = 5, new. C: 0 + 20 = 20, new | A 0, B 5, C 20 | (5, B), (20, C) |
| (5, B) | A: 10, worse than 0. C: 5 + 5 = **10**, better than 20! | C becomes 10 | (10, C), (20, C) |
| (10, C) | B: 15, worse. A: 30, worse. D: 10 + 1 = 11, new | D 11 | (11, D), (20, C) |
| (11, D) | D is the goal: done | | |

The answer is 11 minutes, A → B → C → D, even though the direct track from A to C looked shorter on the map: two short legs beat one long one. Notice the old entry `(20, C)` left in the heap: if it were ever taken out, its time (20) would be worse than the best known time for C (10), so the algorithm would skip it.

Dijkstra's algorithm needs one rule: no track can have a **negative** time. With real minutes and kilometres, that is always true.

## Warm-up 1: the weighted graph

```exercise
title: Build the weighted graph
prompt: |
  Write two functions:

  - `build_graph(edges)`: `edges` is a list of `[a, b, minutes]` triples. Return an undirected weighted graph: a dictionary mapping each station to a dictionary of its neighbours and their minutes.
  - `route_minutes(graph, path)`: the total minutes along a path, a list of stations. A path of one station takes 0 minutes.

  With the edges below, `route_minutes(graph, ["A", "B", "C", "D"])` is `11`.
starter: |
  edges = [["A", "B", 5], ["B", "C", 5], ["A", "C", 20], ["C", "D", 1]]

  def build_graph(edges):
      pass

  def route_minutes(graph, path):
      pass
solution: |
  edges = [["A", "B", 5], ["B", "C", 5], ["A", "C", 20], ["C", "D", 1]]

  def build_graph(edges):
      graph = {}
      for a, b, minutes in edges:
          graph.setdefault(a, {})[b] = minutes
          graph.setdefault(b, {})[a] = minutes
      return graph

  def route_minutes(graph, path):
      total = 0
      for a, b in zip(path, path[1:]):
          total += graph[a][b]
      return total
tests: |
  g = build_graph(edges)
  check(g == {"A": {"B": 5, "C": 20}, "B": {"A": 5, "C": 5}, "C": {"B": 5, "A": 20, "D": 1}, "D": {"C": 1}}, "build_graph should add each track in both directions, with its minutes.")
  check(build_graph([]) == {}, "No edges: an empty dictionary.")
  check(route_minutes(g, ["A", "B", "C", "D"]) == 11, "route_minutes(graph, ['A', 'B', 'C', 'D']) should be 11.")
  check(route_minutes(g, ["A", "C"]) == 20 and route_minutes(g, ["D", "C", "B"]) == 6, "route_minutes should work for any path, in either direction.")
  check(route_minutes(g, ["A"]) == 0, "A path of one station takes 0 minutes.")
hints:
  - "graph.setdefault(a, {})[b] = minutes, and the same with a and b swapped."
  - "zip(path, path[1:]) gives each leg as a pair: (A, B), (B, C), (C, D)."
```

## Warm-up 2: fastest times

Before tracking whole routes, find just the fastest **time** to every station.

```exercise
title: Fastest times from one station
prompt: |
  Write `fastest_times(graph, start)` using Dijkstra's algorithm with `heapq`. It returns a dictionary from every station you can reach to the fewest minutes it takes to get there from `start`.

  For the network in the starter, `fastest_times(graph, "A")` is `{'A': 0, 'B': 5, 'C': 10, 'D': 11}`, in any order.
starter: |
  import heapq

  graph = {"A": {"B": 5, "C": 20}, "B": {"A": 5, "C": 5}, "C": {"B": 5, "A": 20, "D": 1}, "D": {"C": 1}}

  def fastest_times(graph, start):
      pass
solution: |
  import heapq

  graph = {"A": {"B": 5, "C": 20}, "B": {"A": 5, "C": 5}, "C": {"B": 5, "A": 20, "D": 1}, "D": {"C": 1}}

  def fastest_times(graph, start):
      best = {start: 0}
      heap = [(0, start)]
      while heap:
          time, station = heapq.heappop(heap)
          if time > best[station]:
              continue
          for neighbour, minutes in graph[station].items():
              new_time = time + minutes
              if neighbour not in best or new_time < best[neighbour]:
                  best[neighbour] = new_time
                  heapq.heappush(heap, (new_time, neighbour))
      return best
tests: |
  check(fastest_times(graph, "A") == {"A": 0, "B": 5, "C": 10, "D": 11}, "fastest_times(graph, 'A') should be {'A': 0, 'B': 5, 'C': 10, 'D': 11}.")
  check(fastest_times(graph, "D") == {"D": 0, "C": 1, "B": 6, "A": 11}, "fastest_times(graph, 'D') should be {'D': 0, 'C': 1, 'B': 6, 'A': 11}.")
  check(fastest_times({"X": {}}, "X") == {"X": 0}, "A station with no tracks: {'X': 0}.")
  two_ways = {"S": {"A": 1, "B": 10}, "A": {"S": 1, "B": 2}, "B": {"S": 10, "A": 2}}
  check(fastest_times(two_ways, "S")["B"] == 3, "When a longer route is faster, use it: S to B is 3 minutes via A.")
  check("heapq" in source, "Use heapq as the priority queue.")
hints:
  - "best = {start: 0}; heap = [(0, start)]."
  - "Pop the smallest (time, station). If time > best[station], it is an old entry: continue."
  - "For each neighbour: new_time = time + minutes. If it is new, or faster, update best and push (new_time, neighbour)."
```

## The route finder

Now put it all together. The main exercise asks for both searches, with whole routes. Use a `came_from` dictionary in both, and a small helper function that follows the breadcrumbs back and reverses the path: both searches can share it.

````exercise
title: Tobbyo Rail route finder
checkpoint: true
xp: 60
prompt: |
  `network.json` lists the track as `[station, station, minutes]` triples. Write:

  - `build_graph(edges)`: an undirected graph as a dict of dicts (track runs both ways);
  - `fewest_legs(graph, start, goal)`: the list of stations on a route with the fewest legs, using breadth-first search with a `deque`;
  - `fastest(graph, start, goal)`: a tuple `(minutes, path)` for the quickest route, using Dijkstra's algorithm with `heapq`;
  - `route_minutes(graph, path)`: the total minutes along a path.

  Both search functions return `None` if there is no route or a station is not in the graph; a route from a station to itself is `[start]` (0 minutes).

  Then print:

  ```text
  Fewest legs: Central → Old Town → Hillview → Northgate → Harbour (4 legs, 335 min)
  Fastest: Central → Market → Riverside → Hillview → Northgate → Lakeside → Harbour (305 min)
  Central to Island Pier: no rail route
  ```
files:
  network.json: |
    [
      ["Central", "Market", 55], ["Market", "Riverside", 30], ["Riverside", "Hillview", 60],
      ["Hillview", "Northgate", 75], ["Northgate", "Lakeside", 40], ["Lakeside", "Harbour", 45],
      ["Central", "Old Town", 50], ["Old Town", "Hillview", 100], ["Hillview", "Castle", 70],
      ["Castle", "Northgate", 50], ["Northgate", "Harbour", 110],
      ["Central", "University", 60], ["University", "Airport", 80]
    ]
starter: |
  import heapq
  import json
  from collections import deque


  def build_graph(edges):
      pass


  def fewest_legs(graph, start, goal):
      pass


  def fastest(graph, start, goal):
      pass


  def route_minutes(graph, path):
      pass
solution: |
  import heapq
  import json
  from collections import deque


  def build_graph(edges):
      graph = {}
      for a, b, minutes in edges:
          graph.setdefault(a, {})[b] = minutes
          graph.setdefault(b, {})[a] = minutes
      return graph


  def _path(came_from, goal):
      path = []
      while goal is not None:
          path.append(goal)
          goal = came_from[goal]
      return path[::-1]


  def fewest_legs(graph, start, goal):
      if start not in graph or goal not in graph:
          return None
      came_from = {start: None}
      queue = deque([start])
      while queue:
          station = queue.popleft()
          if station == goal:
              return _path(came_from, goal)
          for nxt in graph[station]:
              if nxt not in came_from:
                  came_from[nxt] = station
                  queue.append(nxt)
      return None


  def fastest(graph, start, goal):
      if start not in graph or goal not in graph:
          return None
      best = {start: 0}
      came_from = {start: None}
      heap = [(0, start)]
      while heap:
          time, station = heapq.heappop(heap)
          if station == goal:
              return time, _path(came_from, goal)
          if time > best[station]:
              continue
          for nxt, minutes in graph[station].items():
              new = time + minutes
              if nxt not in best or new < best[nxt]:
                  best[nxt] = new
                  came_from[nxt] = station
                  heapq.heappush(heap, (new, nxt))
      return None


  def route_minutes(graph, path):
      return sum(graph[a][b] for a, b in zip(path, path[1:]))


  with open("network.json", encoding="utf-8") as f:
      graph = build_graph(json.load(f))

  route = fewest_legs(graph, "Central", "Harbour")
  print(f"Fewest legs: {' → '.join(route)} ({len(route) - 1} legs, {route_minutes(graph, route)} min)")
  minutes, route = fastest(graph, "Central", "Harbour")
  print(f"Fastest: {' → '.join(route)} ({minutes} min)")
  if fewest_legs(graph, "Central", "Island Pier") is None:
      print("Central to Island Pier: no rail route")
tests: |
  check(output_lines == ["Fewest legs: Central → Old Town → Hillview → Northgate → Harbour (4 legs, 335 min)", "Fastest: Central → Market → Riverside → Hillview → Northgate → Lakeside → Harbour (305 min)", "Central to Island Pier: no rail route"], "The program should print the three lines exactly as shown.")
  g = build_graph([["A", "B", 5], ["B", "C", 5], ["A", "C", 20], ["C", "D", 1], ["E", "F", 2]])
  check(g["B"]["A"] == 5 and g["A"]["C"] == 20, "build_graph should add every edge in both directions.")
  check(fewest_legs(g, "A", "C") == ["A", "C"], "Fewest legs from A to C is the direct edge.")
  check(fastest(g, "A", "C") == (10, ["A", "B", "C"]), "Fastest from A to C is via B: (10, ['A', 'B', 'C']).")
  check(fastest(g, "A", "D") == (11, ["A", "B", "C", "D"]), "Fastest from A to D: (11, ['A', 'B', 'C', 'D']).")
  check(fewest_legs(g, "A", "A") == ["A"] and fastest(g, "A", "A") == (0, ["A"]), "A route from a station to itself is [start], 0 minutes.")
  check(fewest_legs(g, "A", "E") is None and fastest(g, "A", "F") is None, "Unconnected stations: None.")
  check(fewest_legs(g, "A", "Z") is None and fastest(g, "Z", "A") is None, "Stations not in the graph: None.")
  check(route_minutes(g, ["A", "B", "C", "D"]) == 11 and route_minutes(g, ["A"]) == 0, "route_minutes adds up the legs of a path.")
  import random
  random.seed(4)
  nodes = [f"n{i}" for i in range(400)]
  edges = [[nodes[i], nodes[i + 1], random.randint(1, 9)] for i in range(399)] + [[random.choice(nodes), random.choice(nodes), random.randint(1, 50)] for _ in range(1200)]
  big = build_graph(edges)
  r = fastest(big, "n0", "n399")
  check(r is not None and r[0] == route_minutes(big, r[1]) and r[1][0] == "n0" and r[1][-1] == "n399", "fastest should work on a larger network and return a consistent (minutes, path).")
hints:
  - "build_graph: `graph.setdefault(a, {})[b] = minutes`, and the same the other way round."
  - "Write a helper that rebuilds a path by following came_from from the goal back to the start, then reverses it."
  - "fewest_legs: a deque, `popleft()`, and add each unseen neighbour to came_from and the queue."
  - "fastest: a heap of (time, station) pairs; skip entries whose time is worse than the best known; push a neighbour whenever you find a quicker way to it."
  - "route_minutes: `sum(graph[a][b] for a, b in zip(path, path[1:]))`."
````

## Check your work

The program prints:

- the **fewest legs**: 4 legs through Old Town, taking 335 minutes;
- the **fastest** route: 6 legs through Market and Riverside, taking 305 minutes. More legs, but half an hour quicker.

Check the second answer by hand, with the map: 55 + 30 + 60 + 75 + 40 + 45 = 305. Then compare a few other routes to convince yourself that nothing is faster. For example, through Castle: Hillview → Castle → Northgate is 70 + 50 = 120 minutes, against 75 for the direct track, so it does not help.

Then think about speed. Both searches look at every station and track at most a few times. BFS takes about (stations + tracks) steps; Dijkstra's algorithm adds a log₂ for the heap. That is why real journey planners can search networks with many thousands of stations in a blink.

```quiz
- q: "Why does breadth-first search find the route with the fewest legs?"
  options:
    - "It tries random routes"
    - "It explores every station 1 leg away, then 2 legs away, and so on, so it first reaches the goal by a route with the fewest legs"
    - "It sorts the stations alphabetically"
  answer: 1
  explain: "The queue handles stations in order of how many legs away they are."
- q: "What is the one big change that turns breadth-first search into Dijkstra's algorithm?"
  options:
    - "The queue becomes a priority queue, ordered by the time so far"
    - "The graph becomes a list"
    - "The visited set is removed"
  answer: 0
  explain: "Always continuing from the station reached soonest finds the fastest route."
- q: "In the tiny network, why is A → B → C → D (11 minutes) better than A → C → D?"
  options:
    - "It has fewer legs"
    - "A → C → D takes 20 + 1 = 21 minutes, which is slower"
    - "Because B comes before C in the alphabet"
  answer: 1
  explain: "Two short legs (5 + 5) beat one long leg (20)."
- q: "Dijkstra's algorithm pops `(20, 'C')`, but `best['C']` is already 10. What does it do?"
  options:
    - "It changes best['C'] back to 20"
    - "It skips that entry, because a faster way to C is already known"
    - "It stops the search"
  answer: 1
  explain: "Old, slower entries can stay in the heap. They are simply ignored when they come out."
- q: "Which networks can Dijkstra's algorithm NOT handle correctly?"
  options:
    - "Networks with more than 100 stations"
    - "Networks with tracks of negative time"
    - "Networks where trains run both ways"
  answer: 1
  explain: "It assumes that going further never makes the time smaller."
```

## Part 2 complete

Congratulations: you have finished **Part 2, Python for real work**! Think back to where it started. You can now read error messages and test your code, work with text files, CSV and JSON, use the standard library, design programs with classes, write Pythonic code with generators, decorators and type hints, and think about algorithms: searching, sorting, Big O, stacks, queues and graphs. That is the toolkit of a real Python developer.

Part 3, **Data and AI**, puts it all to work. You will start with **NumPy**, the library underneath almost all data science in Python, and you will finish by building and training a small neural network yourself.
