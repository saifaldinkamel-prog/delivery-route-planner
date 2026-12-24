from data import PLACES, DISTANCES_KM, WAREHOUSE
from analysis import solve_and_measure

MAX_CUSTOMERS = 12
AVERAGE_SPEED_KMH = 30


def check_customers(customer_ids):
    valid_ids = [place["id"] for place in PLACES if place["id"] != WAREHOUSE]
    chosen = []
    for customer in customer_ids:
        if customer not in valid_ids:
            raise ValueError(f"Unknown customer: {customer}")
        if customer not in chosen:
            chosen.append(customer)
    if len(chosen) == 0:
        raise ValueError("Choose at least one customer.")
    if len(chosen) > MAX_CUSTOMERS:
        raise ValueError(f"Choose at most {MAX_CUSTOMERS} customers.")
    return chosen


def build_distance_matrix(stops):
    matrix = []
    for a in stops:
        row = []
        for b in stops:
            row.append(DISTANCES_KM[a][b])
        matrix.append(row)
    return matrix


def plan_route(customer_ids):
    customers = check_customers(customer_ids)
    stops = [WAREHOUSE] + customers
    matrix = build_distance_matrix(stops)

    total_km, order, analysis = solve_and_measure(matrix)

    route = []
    for index in order:
        route.append(stops[index])

    legs = []
    for i in range(len(route) - 1):
        a = route[i]
        b = route[i + 1]
        legs.append({"from": a, "to": b, "km": DISTANCES_KM[a][b]})

    return {
        "route": route,
        "legs": legs,
        "total_km": round(total_km, 1),
        "minutes": round(total_km / AVERAGE_SPEED_KMH * 60),
        "analysis": analysis,
    }
