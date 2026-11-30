---
title: Graphs and breadth-first search
status: published
description: Describe networks of friends, stations and web pages as graphs, store them as dictionaries, find everything you can reach, and find the fewest steps between two places with breadth-first search.
objectives:
  - "Describe a network as a graph of nodes and edges, with or without weights and directions"
  - "Store a graph as a dictionary of neighbours, built from a list of edges"
  - "Find every node you can reach, using a visited set to avoid going round in circles"
  - "Find the fewest steps between two nodes with breadth-first search, and rebuild the path"
---
Look at a map of a city's underground trains. It does not show streets, buildings or real distances. It only shows **stations**, drawn as dots, and the **lines** that connect them. That is all you need to plan a journey: which stations are joined to which.

Now think about your friends. You are friends with Leo, Leo is friends with Ava, Ava is friends with Sam. You could draw that as dots for people and lines for friendships, and it would look a lot like the train map.

Both pictures are the same kind of thing: a **graph**. In this lesson you will learn how computers store graphs, and how to answer two of the most useful questions about them: **where can I get to?** and **what is the fewest number of steps to get there?** Satnavs, journey planners, social networks, the internet and even video game characters finding their way all use exactly these ideas.

## Nodes and edges

A graph has two parts:

- **Nodes** (also called **vertices**): the dots. Stations, people, web pages, cities.
- **Edges**: the lines between two nodes. Tracks, friendships, links, roads.

Two nodes joined by an edge are **neighbours**. Here is a small metro network:

```text
   Park ---- Zoo ---- Museum
    |                   |
  Library ---------- Station ---- Beach
```

Park's neighbours are Zoo and Library. Station's neighbours are Museum, Library and Beach. Beach has only one neighbour.

Graphs come in a few flavours:

| Kind | Meaning | Example |
|---|---|---|
| **undirected** | every edge works both ways | friendships, train tracks |
| **directed** | an edge goes one way only | one-way streets, "follows" on social media, links between web pages |
| **weighted** | every edge has a number, its **weight** | travel time in minutes, distance in km, ticket price |

A friendship is undirected: if Mia is Leo's friend, Leo is Mia's friend. A web page linking to another is directed: the other page does not have to link back.

## Storing a graph in Python

The most common way to store a graph is a dictionary that maps each node to its **neighbours**. This is called an **adjacency list** ("adjacent" means "next to"):

```python run
metro = {
    "Park": ["Zoo", "Library"],
    "Zoo": ["Park", "Museum"],
    "Museum": ["Zoo", "Station"],
    "Library": ["Park", "Station"],
    "Station": ["Museum", "Library", "Beach"],
    "Beach": ["Station"],
}

print(metro["Station"])               # the neighbours of Station
print("Zoo" in metro["Park"])         # is there an edge from Park to Zoo?
print(len(metro["Station"]))          # how many neighbours Station has
```

Notice that every edge appears **twice**: Park lists Zoo, and Zoo lists Park. That is what makes this graph undirected. In a directed graph, an edge would appear only in the list of the node it starts from.

Graphs usually arrive as a list of edges, for example from a file. To turn the list into a dictionary, add each edge in **both** directions:

```python run
edges = [("Park", "Zoo"), ("Zoo", "Museum"), ("Park", "Library"),
         ("Library", "Station"), ("Museum", "Station"), ("Station", "Beach")]

graph = {}
for a, b in edges:
    graph.setdefault(a, []).append(b)
    graph.setdefault(b, []).append(a)

print(graph)
```

`setdefault(a, [])` gives back the list for `a`, creating an empty one first if `a` is new (you met it in Module 5).

For a **weighted** graph, each node maps to a dictionary of neighbours **and** their weights, such as minutes of travel:

```python run
times = {
    "Park": {"Zoo": 4, "Library": 3},
    "Zoo": {"Park": 4, "Museum": 6},
}
print(times["Park"]["Zoo"], "minutes from Park to Zoo")
```

You will use this kind of graph in the checkpoint.

## Where can I get to?

The first big question: starting from one node, which nodes can I reach by following edges? Imagine exploring a building with many rooms. You need to remember two things:

1. A **to-do list** of rooms you know about but have not explored yet.
2. A list of rooms you have already **visited**, so you never explore the same room twice.

The second one is essential. Graphs often have **cycles**: paths that come back to where they started, like Park → Zoo → Museum → Station → Library → Park. Without a visited set, the program would go round that loop forever.

```python run
metro = {
    "Park": ["Zoo", "Library"],
    "Zoo": ["Park", "Museum"],
    "Museum": ["Zoo", "Station"],
    "Library": ["Park", "Station"],
    "Station": ["Museum", "Library", "Beach"],
    "Beach": ["Station"],
    "Airport": ["Harbour"],
    "Harbour": ["Airport"],
}

def reachable(graph, start):
    visited = {start}
    to_do = [start]
    while to_do:
        node = to_do.pop()
        for neighbour in graph[node]:
            if neighbour not in visited:
                visited.add(neighbour)
                to_do.append(neighbour)
    return visited

print(sorted(reachable(metro, "Park")))
print(sorted(reachable(metro, "Airport")))
```

From Park you can reach six stations, but not Airport or Harbour: those two are joined only to each other, like a separate island. The parts of a graph that are joined up are called its **connected components**. This graph has two.

The to-do list here is a stack (`pop()` takes the last item), so this is the **depth-first search** from the last lesson. For "can I get there at all?", depth first or breadth first does not matter. For "what is the **shortest** way?", it matters a lot.

## Breadth-first search: ripples in a pond

Drop a stone into a pond. Ripples spread out in rings: first a small ring close to the stone, then a bigger ring, then a bigger one. Every point in the first ring is 1 step from the stone, every point in the second ring is 2 steps away, and so on.

**Breadth-first search** (often called **BFS**) explores a graph exactly like that. Starting from one node, it first visits **all** nodes 1 edge away, then all nodes 2 edges away, then 3, and so on. A **queue** makes this happen automatically: nodes found earlier are explored earlier, so the near rings are always finished before the far ones.

Let us use it to work out how many steps away every station is from Park:

```python run
from collections import deque

metro = {
    "Park": ["Zoo", "Library"],
    "Zoo": ["Park", "Museum"],
    "Museum": ["Zoo", "Station"],
    "Library": ["Park", "Station"],
    "Station": ["Museum", "Library", "Beach"],
    "Beach": ["Station"],
}

def steps_from(graph, start):
    steps = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbour in graph[node]:
            if neighbour not in steps:
                steps[neighbour] = steps[node] + 1
                queue.append(neighbour)
    return steps

print(steps_from(metro, "Park"))
```

The `steps` dictionary does two jobs at once: it records how far away each node is, **and** it works as the visited set (if a node is in `steps`, we have already found it). Let us trace it:

| Take from the queue | Its neighbours that are new | steps afterwards | Queue afterwards |
|---|---|---|---|
| (start) | | Park 0 | Park |
| Park | Zoo, Library | Zoo 1, Library 1 | Zoo, Library |
| Zoo | Museum | Museum 2 | Library, Museum |
| Library | Station | Station 2 | Museum, Station |
| Museum | (none: Zoo and Station are known) | | Station |
| Station | Beach | Beach 3 | Beach |
| Beach | (none) | | empty: finished |

### Why BFS finds the fewest steps

The first time BFS reaches a node, it has come by a route with the **fewest possible steps**. Why? Because it finishes the whole ring of nodes 1 step away before it looks at anything 2 steps away, and the whole 2-step ring before the 3-step ring. So if a node could be reached in 2 steps, it is found while BFS is working on the 2-step ring, before any 3-step route is even tried.

This only works because of the **queue**. With a stack, the search would dive deep down one path first, and might reach a node by a long, winding route before it finds the short one.

## Finding the path itself

Knowing that Beach is 3 steps from Park is useful, but a journey planner must say **which** stations to go through. The trick: whenever BFS finds a new node, write down the node it **came from**. That gives a trail of breadcrumbs. At the end, start at the goal and follow the breadcrumbs back to the start, then turn the list around:

```python run
from collections import deque

metro = {
    "Park": ["Zoo", "Library"],
    "Zoo": ["Park", "Museum"],
    "Museum": ["Zoo", "Station"],
    "Library": ["Park", "Station"],
    "Station": ["Museum", "Library", "Beach"],
    "Beach": ["Station"],
}

def shortest_path(graph, start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            path = []
            while node is not None:        # follow the breadcrumbs back
                path.append(node)
                node = came_from[node]
            return path[::-1]              # start first
        for neighbour in graph[node]:
            if neighbour not in came_from:
                came_from[neighbour] = node
                queue.append(neighbour)
    return None                            # the goal cannot be reached

print(shortest_path(metro, "Park", "Beach"))
print(shortest_path(metro, "Zoo", "Library"))
```

For Park to Beach, the breadcrumbs say: Beach came from Station, Station came from Library, Library came from Park, and Park came from `None` (it is the start). Reversed, that is Park → Library → Station → Beach.

`came_from` also works as the visited set, and the search stops as soon as it takes the goal out of the queue.

## How fast is BFS?

Every node goes into the queue at most once, and every edge is looked at once from each end. So BFS takes about **(number of nodes + number of edges)** steps. For a graph with a million stations and a few million tracks, that is a few million steps: a fraction of a second.

## Fewest steps is not always fastest

BFS counts **edges**. It does not look at weights. In a train network, a route with 2 legs of 90 minutes each takes 180 minutes, while a route with 4 legs of 20 minutes each takes only 80. BFS would choose the 2-leg route.

To find the **fastest** route, the search must always continue from the place it can reach **soonest**, not from the place it found first. That means swapping the queue for a **priority queue** (the `heapq` from the last lesson), ordered by the time so far. This famous method is called **Dijkstra's algorithm**, and you will build it in the checkpoint.

## Common mistakes

**Forgetting the visited set.** In a graph with a cycle, the search goes round and round forever. Mark each node as visited when you first **find** it.

**Adding each edge only one way.** For an undirected graph, `a` must list `b` **and** `b` must list `a`.

**Using a stack for shortest paths.** Depth-first search can find a long route first. Fewest steps needs a queue.

**Forgetting to reverse the path.** Following `came_from` gives the path from the goal back to the start.

**Assuming every node can be reached.** Return `None` (or leave the node out) when there is no path.

## Your turn

```exercise
title: Build the graph
prompt: |
  Write `build_graph(edges)`. `edges` is a list of `(a, b)` pairs, and each pair is an edge that works in both directions. Return a dictionary that maps every node to the list of its neighbours.

  Then print the neighbours of `"Station"` and how many neighbours `"Park"` has:

  `['Library', 'Museum', 'Beach']` and `2`
starter: |
  edges = [("Park", "Zoo"), ("Zoo", "Museum"), ("Park", "Library"),
           ("Library", "Station"), ("Museum", "Station"), ("Station", "Beach")]

  def build_graph(edges):
      pass
solution: |
  edges = [("Park", "Zoo"), ("Zoo", "Museum"), ("Park", "Library"),
           ("Library", "Station"), ("Museum", "Station"), ("Station", "Beach")]

  def build_graph(edges):
      graph = {}
      for a, b in edges:
          graph.setdefault(a, []).append(b)
          graph.setdefault(b, []).append(a)
      return graph

  graph = build_graph(edges)
  print(graph["Station"])
  print(len(graph["Park"]))
tests: |
  g = build_graph(edges)
  check(sorted(g) == ["Beach", "Library", "Museum", "Park", "Station", "Zoo"], "Every node should be a key in the graph.")
  check(sorted(g["Station"]) == ["Beach", "Library", "Museum"] and sorted(g["Beach"]) == ["Station"], "Each edge should be added in both directions.")
  check(build_graph([]) == {}, "No edges: an empty dictionary.")
  g2 = build_graph([("A", "B")])
  check(sorted(g2["A"]) == ["B"] and sorted(g2["B"]) == ["A"], "build_graph([('A', 'B')]) should give A → [B] and B → [A].")
  check(output_lines == ["['Library', 'Museum', 'Beach']", "2"], "Print the neighbours of Station, then how many neighbours Park has.")
hints:
  - "Start with graph = {}. For each pair a, b: add b to a's list and a to b's list."
  - "graph.setdefault(a, []).append(b) creates the list if it is missing."
```

```exercise
title: Who can I reach?
prompt: |
  Write `reachable(graph, start)`. It returns the **set** of every node you can reach from `start` by following edges, including `start` itself. Use a to-do list and a visited set, so the search never goes round a cycle forever.

  In the network below, from `"Mia"` you can reach Mia, Leo, Ava and Sam, but not Zara or Ben.
starter: |
  friends = {
      "Mia": ["Leo"],
      "Leo": ["Mia", "Ava", "Sam"],
      "Ava": ["Leo", "Sam"],
      "Sam": ["Leo", "Ava"],
      "Zara": ["Ben"],
      "Ben": ["Zara"],
  }

  def reachable(graph, start):
      return {start}
solution: |
  friends = {
      "Mia": ["Leo"],
      "Leo": ["Mia", "Ava", "Sam"],
      "Ava": ["Leo", "Sam"],
      "Sam": ["Leo", "Ava"],
      "Zara": ["Ben"],
      "Ben": ["Zara"],
  }

  def reachable(graph, start):
      visited = {start}
      to_do = [start]
      while to_do:
          node = to_do.pop()
          for neighbour in graph[node]:
              if neighbour not in visited:
                  visited.add(neighbour)
                  to_do.append(neighbour)
      return visited
tests: |
  check(reachable(friends, "Mia") == {"Mia", "Leo", "Ava", "Sam"}, "From Mia you should reach Mia, Leo, Ava and Sam.")
  check(reachable(friends, "Ben") == {"Ben", "Zara"}, "From Ben you should reach only Ben and Zara.")
  check(reachable({"A": []}, "A") == {"A"}, "A node with no edges reaches only itself.")
  ring = {i: [(i + 1) % 1000, (i - 1) % 1000] for i in range(1000)}
  check(reachable(ring, 0) == set(range(1000)), "In a ring of 1,000 nodes (full of cycles), every node should be reached, without looping forever.")
hints:
  - "Start with visited = {start} and to_do = [start]."
  - "While to_do is not empty: take a node, and for each neighbour not yet visited, add it to visited and to to_do."
```

```exercise
title: Friends of friends
prompt: |
  In a social network, your friends are 1 step away, their friends are 2 steps away, and so on. Write `steps_from(graph, start)` using **breadth-first search** with a `deque`. It returns a dictionary from every reachable person to their number of steps from `start` (`start` itself is 0).

  `steps_from(friends, "Mia")` is `{'Mia': 0, 'Leo': 1, 'Ava': 2, 'Sam': 2, 'Tom': 3}`, in any order.
starter: |
  from collections import deque

  friends = {
      "Mia": ["Leo"],
      "Leo": ["Mia", "Ava", "Sam"],
      "Ava": ["Leo", "Sam"],
      "Sam": ["Leo", "Ava", "Tom"],
      "Tom": ["Sam"],
  }

  def steps_from(graph, start):
      pass
solution: |
  from collections import deque

  friends = {
      "Mia": ["Leo"],
      "Leo": ["Mia", "Ava", "Sam"],
      "Ava": ["Leo", "Sam"],
      "Sam": ["Leo", "Ava", "Tom"],
      "Tom": ["Sam"],
  }

  def steps_from(graph, start):
      steps = {start: 0}
      queue = deque([start])
      while queue:
          person = queue.popleft()
          for friend in graph[person]:
              if friend not in steps:
                  steps[friend] = steps[person] + 1
                  queue.append(friend)
      return steps
tests: |
  check(steps_from(friends, "Mia") == {"Mia": 0, "Leo": 1, "Ava": 2, "Sam": 2, "Tom": 3}, "steps_from(friends, 'Mia') should be {'Mia': 0, 'Leo': 1, 'Ava': 2, 'Sam': 2, 'Tom': 3}.")
  check(steps_from(friends, "Tom") == {"Tom": 0, "Sam": 1, "Leo": 2, "Ava": 2, "Mia": 3}, "steps_from(friends, 'Tom') should be {'Tom': 0, 'Sam': 1, 'Leo': 2, 'Ava': 2, 'Mia': 3}.")
  tricky = {"S": ["A", "B"], "A": ["S", "C"], "C": ["A", "D"], "D": ["C", "B"], "B": ["S", "D"]}
  check(steps_from(tricky, "S")["D"] == 2, "Breadth first finds the fewest steps: S to D is 2 (via B), not 3 (via A and C).")
  check("deque" in source and "popleft" in source, "Use a deque with popleft(), for breadth-first search.")
hints:
  - "steps = {start: 0} and queue = deque([start])."
  - "Take a person with popleft(). Each friend not yet in steps is 1 step further: steps[friend] = steps[person] + 1."
  - "steps also works as the visited set."
```

```exercise
title: Shortest path
prompt: |
  Write `shortest_path(graph, start, goal)`. It returns a list of nodes from `start` to `goal` with the **fewest** edges, using breadth-first search and a `came_from` dictionary to rebuild the path. It returns `None` if the goal cannot be reached, and `[start]` if `start` and `goal` are the same.

  In the metro below, `shortest_path(metro, "Park", "Beach")` is `['Park', 'Library', 'Station', 'Beach']`.
starter: |
  from collections import deque

  metro = {
      "Park": ["Zoo", "Library"],
      "Zoo": ["Park", "Museum"],
      "Museum": ["Zoo", "Station"],
      "Library": ["Park", "Station"],
      "Station": ["Museum", "Library", "Beach"],
      "Beach": ["Station"],
      "Airport": [],
  }

  def shortest_path(graph, start, goal):
      pass
solution: |
  from collections import deque

  metro = {
      "Park": ["Zoo", "Library"],
      "Zoo": ["Park", "Museum"],
      "Museum": ["Zoo", "Station"],
      "Library": ["Park", "Station"],
      "Station": ["Museum", "Library", "Beach"],
      "Beach": ["Station"],
      "Airport": [],
  }

  def shortest_path(graph, start, goal):
      came_from = {start: None}
      queue = deque([start])
      while queue:
          node = queue.popleft()
          if node == goal:
              path = []
              while node is not None:
                  path.append(node)
                  node = came_from[node]
              return path[::-1]
          for neighbour in graph[node]:
              if neighbour not in came_from:
                  came_from[neighbour] = node
                  queue.append(neighbour)
      return None
tests: |
  check(shortest_path(metro, "Park", "Beach") == ["Park", "Library", "Station", "Beach"], "Park to Beach should be ['Park', 'Library', 'Station', 'Beach'].")
  check(shortest_path(metro, "Beach", "Park") == ["Beach", "Station", "Library", "Park"], "Beach to Park should be ['Beach', 'Station', 'Library', 'Park'].")
  check(shortest_path(metro, "Zoo", "Zoo") == ["Zoo"], "From a station to itself: ['Zoo'].")
  check(shortest_path(metro, "Park", "Airport") is None, "Airport cannot be reached: None.")
  line = {i: [j for j in (i - 1, i + 1) if 0 <= j < 500] for i in range(500)}
  line[0].append(499)
  line[499].append(0)
  path = shortest_path(line, 0, 498)
  check(path == [0, 499, 498], "In a big ring, the shortest way from 0 to 498 is [0, 499, 498].")
hints:
  - "came_from = {start: None}; queue = deque([start])."
  - "When you take the goal out of the queue, follow came_from back to None, then reverse the list with [::-1]."
  - "For each neighbour not yet in came_from: came_from[neighbour] = node, and add it to the queue."
```

```quiz
- q: "In a graph of train stations, what are the edges?"
  options:
    - "The stations"
    - "The tracks that join two stations"
    - "The trains"
  answer: 1
  explain: "Nodes are the dots (stations); edges are the lines between them (tracks)."
- q: "Which of these is best described by a **directed** graph?"
  options:
    - "Friendships"
    - "One-way streets"
    - "Two-way train tracks"
  answer: 1
  explain: "In a directed graph, an edge goes one way only."
- q: "Why does a graph search need a visited set?"
  options:
    - "To make the search sorted"
    - "So it never explores the same node twice, and never loops forever round a cycle"
    - "To store the weights"
  answer: 1
  explain: "Graphs often contain cycles. Without a visited set, the search could go round one forever."
- q: "Which method finds the route with the fewest stops in a network where every connection counts the same?"
  options:
    - "Breadth-first search, with a queue"
    - "Depth-first search, with a stack"
    - "Binary search"
  answer: 0
  explain: "BFS explores in rings: all nodes 1 step away, then 2 steps, and so on, so the first route it finds has the fewest steps."
- q: "After BFS, `came_from` is `{'A': None, 'B': 'A', 'C': 'B'}`. What is the path from A to C?"
  options:
    - "`['C', 'B', 'A']`"
    - "`['A', 'B', 'C']`"
    - "`['A', 'C']`"
  answer: 1
  explain: "Follow the breadcrumbs from C back: C, B, A. Then reverse: A, B, C."
- q: "Why might the route with the fewest legs not be the fastest?"
  options:
    - "Because BFS makes mistakes"
    - "Because BFS counts edges and ignores their weights, such as minutes"
    - "Because trains are slow"
  answer: 1
  explain: "Two long legs can take longer than four short ones. For the fastest route, use Dijkstra's algorithm."
```

## Key ideas

- A **graph** is made of **nodes** joined by **edges**. Edges can work both ways (undirected) or one way (directed), and can carry **weights**.
- Store a graph as a dictionary from each node to its neighbours (an **adjacency list**); for weights, a dictionary of dictionaries.
- Searching needs a to-do list and a **visited** set. Mark nodes when you first find them.
- **Breadth-first search** uses a queue and explores in rings, so it finds the **fewest steps**. A `came_from` dictionary lets you rebuild the path.
- BFS takes about (nodes + edges) steps.
- For the fastest route with weights, use a priority queue: **Dijkstra's algorithm**.

## New words

- **Graph**: a set of nodes joined by edges.
- **Node** (or **vertex**): one of the points of a graph.
- **Edge**: a connection between two nodes.
- **Neighbour**: a node joined to another by an edge.
- **Weight**: a number on an edge, such as minutes or kilometres.
- **Directed / undirected**: edges that go one way only / both ways.
- **Adjacency list**: storing a graph as a dictionary from each node to its neighbours.
- **Cycle**: a path that comes back to where it started.
- **Connected component**: a group of nodes that are all joined up to each other.
- **Breadth-first search (BFS)**: exploring a graph in rings, nearest first, using a queue.
