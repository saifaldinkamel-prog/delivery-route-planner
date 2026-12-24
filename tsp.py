INF = float("inf")


def build_table(dist):
    n = len(dist)
    all_masks = 1 << n
    dp = [[INF] * n for _ in range(all_masks)]
    parent = [[-1] * n for _ in range(all_masks)]
    dp[1][0] = 0

    for mask in range(all_masks):
        if mask & 1 == 0:
            continue
        for last in range(n):
            if dp[mask][last] == INF:
                continue
            for next_city in range(n):
                if mask & (1 << next_city):
                    continue
                new_mask = mask | (1 << next_city)
                new_cost = dp[mask][last] + dist[last][next_city]
                if new_cost < dp[new_mask][next_city]:
                    dp[new_mask][next_city] = new_cost
                    parent[new_mask][next_city] = last

    return dp, parent


def find_best_route(dist, dp, parent):
    n = len(dist)
    full_mask = (1 << n) - 1

    best_cost = INF
    last = 0
    for city in range(1, n):
        cost = dp[full_mask][city] + dist[city][0]
        if cost < best_cost:
            best_cost = cost
            last = city

    route = []
    mask = full_mask
    while last != 0:
        route.append(last)
        previous = parent[mask][last]
        mask = mask - (1 << last)
        last = previous

    route.append(0)
    route.reverse()
    route.append(0)
    return best_cost, route
