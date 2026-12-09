"""Finite law accounting on a two-step tree; no sampled model or optimizer."""
from math import isclose, log


def pmf(values):
    if any(not 0 < v <= 1 for v in values) or not isclose(sum(values), 1):
        raise ValueError("This fixture requires normalized positive PMFs")
    return values


behavior_root = pmf((.5, .5))
old_root = pmf((.75, .25))
second = pmf((.5, .5))  # Both laws use this same conditional at either branch.
local_mean = full_mean = target_mean = 0.0
for branch in range(2):
    for action in range(2):
        b_joint = behavior_root[branch] * second[action]
        old_joint = old_root[branch] * second[action]
        f = float(branch == 0)
        k1 = old_root[branch] / behavior_root[branch]
        k2 = 1.0
        local_mean += b_joint * k2 * f
        full_mean += b_joint * k1 * k2 * f
        target_mean += old_joint * f
print("action-only, prefix+action, target:", local_mean, full_mean, target_mean)
# Predict .5, .75, .75. Local correction does not change branch visitation.

b, old, current = .5, .6, .66
k, r = old/b, current/old
print("k, r, k*r, direct:", k, r, k*r, current/b)
print("log identity residual:", log(k) + log(r) - log(current/b))

base = pmf((.6, .3, .1))
behavior_top2 = (2/3, 1/3, 0)
observed_weight_mean = sum(base[i] for i, prob in enumerate(behavior_top2) if prob > 0)
print("E_behavior[target/behavior] on covered outcomes:", observed_weight_mean)
print("Missing target event mass:", base[2])
