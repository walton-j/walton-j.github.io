using JuMP
import HiGHS

model = Model(HiGHS.Optimizer)
set_silent(model)

@variable(model, x >= 0)
@variable(model, y >= 0)
@objective(model, Max, 80x + 129y)
@constraint(model, 5x + 6y <= 100)
@constraint(model, x + 2y <= 30)
@constraint(model, x <= 6)
@constraint(model, y <= 12)

optimize!(model)
is_solved_and_feasible(model) || error("The model was not solved to optimality.")
println((x = value(x), y = value(y), z = objective_value(model)))
