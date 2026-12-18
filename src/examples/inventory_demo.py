"""Seven-day replenishment with FIFO use and a fixed shelf life."""

from functools import lru_cache


def inventory_plan(shelf_life=3, waste_cost=100, demand=(2, 1, 3, 2, 4, 1, 2)):
    capacity, pack_size = 12, 4
    if shelf_life not in range(2, 6) or waste_cost < 0 or any(d < 0 for d in demand):
        raise ValueError("Use shelf life 2-5, nonnegative costs, and nonnegative demand.")

    def step(stock, packs, needed):
        inventory = list(stock) + [packs * pack_size]
        if sum(inventory) > capacity:
            return None
        missing = needed
        for age in range(shelf_life):
            used = min(inventory[age], missing)
            inventory[age] -= used
            missing -= used
        expired, remaining = inventory[0], tuple(inventory[1:])
        cost = packs * pack_size * 100 + (150 if packs else 0)
        cost += expired * waste_cost + missing * 600 + sum(remaining) * 15
        return remaining, cost, expired, missing

    @lru_cache(None)
    def solve(day, stock):
        if day == len(demand):
            return 0, ()
        best = None
        for packs in range(4):
            result = step(stock, packs, demand[day])
            if result is None:
                continue
            remaining, cost, expired, missing = result
            future_cost, future_orders = solve(day + 1, remaining)
            candidate = (cost + future_cost, (packs,) + future_orders)
            if best is None or candidate < best:
                best = candidate
        return best

    def replay(orders):
        stock = (0,) * (shelf_life - 1)
        rows = []
        for day, (packs, needed) in enumerate(zip(orders, demand), 1):
            stock, cost, expired, missing = step(stock, packs, needed)
            rows.append({"day": day, "demand": needed, "packs": packs,
                         "remaining": sum(stock), "expired": expired,
                         "missing": missing, "cost_cents": cost})
        return rows

    initial = (0,) * (shelf_life - 1)
    cost, orders = solve(0, initial)
    stock, baseline_orders = initial, []
    for needed in demand:
        packs = int(sum(stock) + pack_size <= capacity)
        stock = step(stock, packs, needed)[0]
        baseline_orders.append(packs)
    return {"cost_cents": cost, "optimized": replay(orders),
            "daily_pack": replay(baseline_orders)}


if __name__ == "__main__":
    plan = inventory_plan()
    for policy in ("optimized", "daily_pack"):
        rows = plan[policy]
        cost = sum(row["cost_cents"] for row in rows) / 100
        waste = sum(row["expired"] for row in rows)
        print(f"{policy}: ${cost:.2f}, {waste} units expired")
        for row in rows:
            print(row)
