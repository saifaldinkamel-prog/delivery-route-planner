# Delivery Route Planner

Pick today's customers and get the shortest round trip from the warehouse and back.
It solves the Travelling Salesman Problem exactly with dynamic programming (Held-Karp).

![Best route for seven customers](docs/screenshot.png)

## Features

- Choose up to 12 customers from the list or directly on the map
- See the best route on the map, with every leg, the total distance and the driving time
- Switch between the map and the full distance table
- Compare the work done by dynamic programming with brute force for the same input

## Run it

You need Python 3. There is nothing to install.

```
python server.py
```

The app opens at http://127.0.0.1:8000. On Windows you can also double-click `start.bat`.

## How it works

`dp[mask][last]` is the shortest distance that starts at the warehouse, visits every place in `mask` and ends at `last`.
Each state is extended with one unvisited place. A `parent` table remembers the choices, so the route can be rebuilt.

| | Dynamic programming | Brute force |
|---|---|---|
| Time | O(n² · 2ⁿ) | O(n!) |
| 13 places | about 1.4 million steps | about 479 million routes |

The DP tables use O(n · 2ⁿ) memory. The answers matched brute force on 300 random problems with 2 to 8 places.

## Project structure

| File | Purpose |
|---|---|
| `tsp.py` | The algorithm: `build_table` and `find_best_route` |
| `planner.py` | Checks the input, builds the distance matrix and formats the result |
| `analysis.py` | Timing and complexity numbers |
| `data.py` | Places and road distances |
| `server.py` | Small web server and JSON API |
| `web/` | The interface, in plain HTML, CSS and JavaScript |

The distances are sample data: the straight distance on the map multiplied by a road factor.

## About

Team project for the Algorithms course (CS312x) at MSA University.
