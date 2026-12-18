"""A reconstruction with editable sample stock and farming rates."""

import json
from math import ceil
from pathlib import Path


def plan(config, attempts=10, doses=2, safety_percent=125, after_gathering=False):
    recipes = config["recipes"]
    materials = config["materials"]
    counts = [attempts, doses, safety_percent]
    counts += [r[key] for r in recipes for key in ("players", "ready")]
    counts += [m["stock"] for m in materials]
    if any(not isinstance(n, int) or isinstance(n, bool) or n < 0 for n in counts):
        raise ValueError("Counts and percentages must be nonnegative whole numbers.")
    if not 1 <= attempts <= 30 or doses not in (1, 2) or not 100 <= safety_percent <= 200:
        raise ValueError("Use 1-30 attempts, 1-2 doses, and a 100-200% safety factor.")
    if any(r["players"] > 25 or r["ready"] > 100_000 for r in recipes):
        raise ValueError("Use up to 25 players per group and 100,000 finished potions.")
    if any(m["stock"] < 0 or (m["rate"] is not None and m["rate"] <= 0) for m in materials):
        raise ValueError("Use nonnegative stock and positive herb farming rates.")
    if any(m["stock"] > 100_000 or (m["rate"] is not None and m["rate"] > 1_000) for m in materials):
        raise ValueError("Use at most 100,000 stock units and 1,000 gathered units/hour.")

    targets = [ceil(r["players"] * attempts * doses * safety_percent / 100) for r in recipes]
    needs = [max(0, target - r["ready"]) for target, r in zip(targets, recipes)]
    required = {m["id"]: 0 for m in materials}
    for recipe, needed in zip(recipes, needs):
        for material in ("tea", "vial", recipe["herb"]):
            required[material] += needed

    gathering = []
    for material in materials:
        shortage = max(0, required[material["id"]] - material["stock"])
        minutes = 60 * shortage / material["rate"] if material["rate"] else 0
        gathering.append({**material, "required": required[material["id"]],
                          "shortage": shortage, "minutes": minutes})
    priority = sorted((m for m in gathering if m["rate"] and m["shortage"]),
                      key=lambda m: (-m["minutes"], m["name"]))

    available = {m["id"]: m["stock"] + (m["shortage"] if after_gathering else 0)
                 for m in gathering}
    crafted = [0] * len(recipes)
    while available["tea"] > 0 and available["vial"] > 0:
        candidates = [j for j, r in enumerate(recipes)
                      if crafted[j] < needs[j] and available[r["herb"]] > 0]
        if not candidates:
            break
        j = min(candidates, key=lambda j: (recipes[j]["ready"] + crafted[j]) / targets[j])
        crafted[j] += 1
        for material in ("tea", "vial", recipes[j]["herb"]):
            available[material] -= 1

    production = [{"name": r["name"], "target": target, "needed": needed,
                   "craft": made, "finished": r["ready"] + made,
                   "unfilled": needed - made}
                  for r, target, needed, made in zip(recipes, targets, needs, crafted)]
    return {"gathering": gathering, "priority": priority,
            "production": production, "leftovers": available}


if __name__ == "__main__":
    config = json.loads(Path(__file__).with_name("guild-planning.json").read_text())
    for after_gathering in (False, True):
        result = plan(config, after_gathering=after_gathering)
        print("\nAfter gathering/purchases" if after_gathering else "\nCurrent sample stock")
        if not after_gathering:
            for material in result["priority"]:
                print(f"  Gather {material['shortage']} {material['name']}: {material['minutes']:.1f} min")
            vials = next(m for m in result["gathering"] if m["id"] == "vial")
            print(f"  Buy {vials['shortage']} Crystal Vials")
        for product in result["production"]:
            print(f"  Craft {product['craft']} {product['name']}; "
                  f"finished {product['finished']}/{product['target']}")
