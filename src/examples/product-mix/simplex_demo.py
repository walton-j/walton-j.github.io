"""Primal simplex for this feasible, nonnegative-RHS product-mix model."""

from fractions import Fraction

A = [[5, 6], [1, 2], [1, 0], [0, 1]]
B = [100, 30, 6, 12]


def simplex(profit=(80, 129)):
    rows = [[Fraction(v) for v in row + [int(i == j) for j in range(4)] + [B[i]]]
            for i, row in enumerate(A)]
    objective = [Fraction(v) for v in [-profit[0], -profit[1], 0, 0, 0, 0, 0]]
    basis = [2, 3, 4, 5]
    history = []

    for _ in range(20):
        point = [Fraction(0), Fraction(0)]
        for row, variable in zip(rows, basis):
            if variable < 2:
                point[variable] = row[-1]
        history.append({"point": point, "value": objective[-1],
                        "basis": basis.copy(), "rows": [r.copy() for r in rows],
                        "objective": objective.copy()})
        entering = min(range(6), key=lambda j: objective[j])
        if objective[entering] >= 0:
            return history
        eligible = [i for i in range(4) if rows[i][entering] > 0]
        if not eligible:
            raise ValueError("The objective is unbounded.")
        leaving = min(eligible, key=lambda i: rows[i][-1] / rows[i][entering])

        pivot = rows[leaving][entering]
        rows[leaving] = [v / pivot for v in rows[leaving]]
        for i in range(4):
            if i != leaving:
                factor = rows[i][entering]
                rows[i] = [a - factor * b for a, b in zip(rows[i], rows[leaving])]
        factor = objective[entering]
        objective = [a - factor * b for a, b in zip(objective, rows[leaving])]
        basis[leaving] = entering

    raise RuntimeError("Pivot limit reached.")


if __name__ == "__main__":
    for iteration, step in enumerate(simplex()):
        x, y = step["point"]
        print(f"Step {iteration}: x={x}, y={y}, z={step['value']}")
        for row in step["rows"]:
            print("  ", " ".join(f"{str(v):>7}" for v in row))
        print(" z ", " ".join(f"{str(v):>7}" for v in step["objective"]))
