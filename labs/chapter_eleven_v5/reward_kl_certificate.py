"""Fixed-context Gibbs optimum and exact-arithmetic gap identity illustrated in floats.

Standard-library finite fixture; no model, optimizer, grid search or benchmarks.
"""
from math import exp, log, inf


def kl(p, q):
    total = 0.0
    for pv, qv in zip(p, q):
        if pv == 0:
            continue  # 0 log(0/q) = 0 on its limiting convention.
        if qv == 0:
            return inf
        total += pv * log(pv / qv)
    return total


q, reward, beta = [.5, .5], [1.0, 0.0], 1.0
log_weights = [log(qv) + rv / beta for qv, rv in zip(q, reward)]
offset = max(log_weights)
scaled = [exp(value - offset) for value in log_weights]
z_scaled = sum(scaled)
p_star = [value / z_scaled for value in scaled]
log_z = offset + log(z_scaled)
optimal_value = beta * log_z

for p in [q, [.8, .2], p_star, [1.0, 0.0]]:
    objective = sum(pv * rv for pv, rv in zip(p, reward)) - beta * kl(p, q)
    gap = optimal_value - objective
    certificate = beta * kl(p, p_star)
    print(p, "J", objective, "gap", gap, "beta*KL(p||p*)", certificate)
# p* about [.731059,.268941], J* about .620115.
# Equality is algebraic under the given finite-support assumptions; printed
# arithmetic may differ by rounding. It is not an LLM optimizer convergence proof.
