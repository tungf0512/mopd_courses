"""Local Bernoulli geometry and exact moving-anchor tilt; no optimizer run."""
from math import exp, log, sqrt


def binary_kl(first, second):
    if not 0 < first < 1 or not 0 < second < 1:
        raise ValueError("Interior Bernoulli probabilities required")
    return first * log(first / second) + (1-first) * log((1-first)/(1-second))


u = .25
fisher_u = 1 / (u * (1-u))
fisher_z = u * (1-u)
gradient_u, gradient_z = 1, u * (1-u)  # J(u)=u
natural_u = gradient_u / fisher_u
natural_z = gradient_z / fisher_z
print("F_u, F_z:", fisher_u, fisher_z)
print("same local probability direction:", natural_u, natural_z * u * (1-u))

# A finite probability-coordinate step may depart from its quadratic prediction.
delta = .001
step_u = sqrt(2 * delta / fisher_u)
if not 0 < u + step_u < 1:
    raise ValueError("Quadratic proposal left the simplex")
print("predicted KL, actual old||new:", delta, binary_kl(u, u+step_u))


def tilt(q, reward_gap, beta=1):
    if not 0 < q < 1 or beta <= 0:
        raise ValueError("Interior anchor and positive beta required")
    # Stable sigmoid of tilted log odds; reward_gap is r(A)-r(B).
    odds_log = log(q) - log(1-q) + reward_gap / beta
    if odds_log >= 0:
        return 1 / (1 + exp(-odds_log))
    odds = exp(odds_log)
    return odds / (1 + odds)


first = tilt(.5, log(3))
print("fixed anchor optimum:", first)  # 3/4
print("moving anchor next optimum:", tilt(first, log(3)))  # 9/10
# Rerunning the fixed-anchor objective still gives 3/4, not 9/10.
