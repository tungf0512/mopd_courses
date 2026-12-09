"""Enumerate nine known deterministic type-to-effort policies; no model or selector."""
from itertools import product

types = ["easy", "hard"]
mass = {"easy": .75, "hard": .25}
efforts = ["low", "high", "max"]
cost = {"low": 1, "high": 3, "max": 6}
quality = {"easy": {"low": .8, "high": .9, "max": .92},
           "hard": {"low": .2, "high": .8, "max": .85}}
budget = 1.5
feasible = []
for assignment in product(efforts, repeat=2):
    policy = dict(zip(types, assignment))
    expected_cost = sum(mass[t] * cost[policy[t]] for t in types)
    expected_quality = sum(mass[t] * quality[t][policy[t]] for t in types)
    if expected_cost <= budget:
        feasible.append((expected_quality, expected_cost, policy))
print("best known deterministic mapping", max(feasible, key=lambda row: row[0]))
# easy:low, hard:high; quality .8, expected cost1.5, hard-request cost3.
print("override A", .9 * 1 + .1 * -1, "override B", .7)  # .8 vs .7
# A violates budget with probability .1 but wins this reward comparison.
# Known task type, costs and success rates are assumptions, not fitted outcomes.
