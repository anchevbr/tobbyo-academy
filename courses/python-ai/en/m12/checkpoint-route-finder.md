---
title: "Checkpoint: route finder"
status: published
description: "Module 12 and Part 2 checkpoint: model a rail network as a graph, find the route with the fewest legs using breadth-first search, and the fastest route using Dijkstra's algorithm."
objectives:
  - "Represent a network as a graph with an adjacency dictionary"
  - "Implement breadth-first search with a queue"
  - "Implement Dijkstra's shortest-path algorithm with a priority queue"
---
Journey planners, satnavs, network routers and social networks all solve the same kind of problem: finding paths in a **graph**. A graph is a set of **nodes** (stations) connected by **edges** (track), where each edge can carry a **weight** (travel time). In Python, the natural representation is a dictionary of dictionaries:

```python run
graph = {
    "Athens": {"Thiva": 55, "Chalkida": 50},
    "Thiva": {"Athens": 55, "Levadia": 30},
    "Chalkida": {"Athens": 50},
    "Levadia": {"Thiva": 30},
}
print(graph["Athens"])            # neighbours of Athens, with minutes
print("Levadia" in graph["Thiva"])
```

## Fewest legs: breadth-first search

To find the route with the fewest legs, explore the network in rings: first every station one leg from the start, then every station two legs away, and so on. A **queue** does exactly that. Remember, for every station you reach, which station you came from; when you reach the goal, follow those links backwards to rebuild the path. The first time you reach the goal is guaranteed to be by a route with the fewest legs.

```text
queue ← [start];  came_from ← {start: None}
while the queue is not empty:
    station ← take from the front of the queue
    if station is the goal: rebuild the path and return it
    for each neighbour not yet in came_from:
        came_from[neighbour] ← station;  add neighbour to the back of the queue
```

## Fastest: Dijkstra's algorithm

Fewest legs is not the same as fastest. **Dijkstra's algorithm** (published by Edsger Dijkstra in 1959) finds the quickest route when every edge has a non-negative time. It is the same idea as breadth-first search, with the queue replaced by a **priority queue** ordered by the time taken so far: always continue from the station that can be reached soonest.

```text
heap ← [(0, start)];  best ← {start: 0};  came_from ← {start: None}
while the heap is not empty:
    (time, station) ← pop the smallest time
    if station is the goal: rebuild the path and return (time, path)
    if time > best[station]: skip it (an outdated entry)
    for each neighbour, minutes:
        new ← time + minutes
        if neighbour has no best time yet, or new < best[neighbour]:
            best[neighbour] ← new;  came_from[neighbour] ← station;  push (new, neighbour)
```

## The route finder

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
  Fewest legs: Athens → Chalkida → Lamia → Larissa → Thessaloniki (4 legs, 335 min)
  Fastest: Athens → Thiva → Levadia → Lamia → Larissa → Katerini → Thessaloniki (305 min)
  Athens to Chania: no rail route
  ```
files:
  network.json: |
    [
      ["Athens", "Thiva", 55], ["Thiva", "Levadia", 30], ["Levadia", "Lamia", 60],
      ["Lamia", "Larissa", 75], ["Larissa", "Katerini", 40], ["Katerini", "Thessaloniki", 45],
      ["Athens", "Chalkida", 50], ["Chalkida", "Lamia", 100], ["Lamia", "Volos", 70],
      ["Volos", "Larissa", 50], ["Larissa", "Thessaloniki", 110],
      ["Athens", "Corinth", 60], ["Corinth", "Patras", 80]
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

  route = fewest_legs(graph, "Athens", "Thessaloniki")
  print(f"Fewest legs: {' → '.join(route)} ({len(route) - 1} legs, {route_minutes(graph, route)} min)")
  minutes, route = fastest(graph, "Athens", "Thessaloniki")
  print(f"Fastest: {' → '.join(route)} ({minutes} min)")
  if fewest_legs(graph, "Athens", "Chania") is None:
      print("Athens to Chania: no rail route")
tests: |
  check(output_lines == ["Fewest legs: Athens → Chalkida → Lamia → Larissa → Thessaloniki (4 legs, 335 min)", "Fastest: Athens → Thiva → Levadia → Lamia → Larissa → Katerini → Thessaloniki (305 min)", "Athens to Chania: no rail route"], "The program should print the three lines exactly as shown.")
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

```quiz
- q: "Why does breadth-first search find the route with the fewest legs?"
  options:
    - "It tries random routes"
    - "It explores all stations 1 leg away, then 2 legs away, and so on, so the goal is first reached by a shortest route"
    - "It sorts the stations alphabetically"
  answer: 1
  explain: "The queue processes stations in order of distance in legs."
- q: "What changes when breadth-first search becomes Dijkstra's algorithm?"
  options:
    - "The queue becomes a priority queue ordered by the time so far"
    - "The graph becomes a list"
    - "Nothing"
  answer: 0
  explain: "Always continuing from the soonest-reachable station finds the quickest route."
```

## Part 2 complete

You have finished **Python for real work**. You can handle errors and test your code, work with files and data formats, use the standard library, design with classes, write idiomatic Python, and reason about algorithms and their cost. That is the toolkit of a professional Python developer.

Part 3, **Data and AI**, puts it to work. You will start with NumPy, the library underneath almost all data science in Python, and finish by building and training a neural network yourself.
