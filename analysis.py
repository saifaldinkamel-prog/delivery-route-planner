import math
import time

from tsp import build_table, find_best_route


def solve_and_measure(dist):
    start = time.perf_counter()
    dp, parent = build_table(dist)
    cost, route = find_best_route(dist, dp, parent)
    elapsed_ms = (time.perf_counter() - start) * 1000

    n = len(dist)
    analysis = {
        "cities": n,
        "time_ms": round(elapsed_ms, 2),
        "dp_states": (2 ** n) * n,
        "dp_steps": (2 ** n) * n * n,
        "brute_force_routes": math.factorial(n - 1),
    }
    return cost, route, analysis
