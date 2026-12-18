"""The same continuous model with PuLP 4 and HiGHS."""

from pulp import HiGHS, LpMaximize, LpProblem, value

model = LpProblem("Two_product_mix", LpMaximize)
x = model.add_variable("x", 0)
y = model.add_variable("y", 0)

model += 80 * x + 129 * y
model += 5 * x + 6 * y <= 100
model += x + 2 * y <= 30
model += x <= 6
model += y <= 12

result = model.solve(HiGHS(msg=False))
if result.status_str != "Optimal":
    raise RuntimeError(f"Solver status: {result.status_str}")
print({"x": value(x), "y": value(y), "z": 80 * value(x) + 129 * value(y)})
