"""Enumerate joint-action expectations; no learning loop or agent execution."""
from itertools import product

p = .5
raw_rows, cf_rows = [], []
for a, b in product([0, 1], repeat=2):
    probability = (p if a else 1-p) * (p if b else 1-p)
    reward = a * b
    raw = reward * ((a-p) + (b-p))
    counterfactual = (reward-p*b) * (a-p) + (reward-p*a) * (b-p)
    raw_rows.append((probability, raw))
    cf_rows.append((probability, counterfactual))


def moments(rows):
    mean = sum(probability * value for probability, value in rows)
    variance = sum(probability * (value-mean)**2 for probability, value in rows)
    return mean, variance


print("raw", moments(raw_rows))  # mean.25, variance3/16
print("perfect-Q counterfactual", moments(cf_rows))  # mean.25, variance1/32

leaked = sum((p if a else 1-p) * ((a-a) * (a-p)) for a in [0, 1])
print("sequential echo baseline", leaked, "true gradient", p*(1-p))  # 0,.25

behavior, target = .25, .5
joint_is_return = behavior**2 * (target/behavior)**2
one_agent_only = behavior**2 * (target/behavior)
print("target return", target**2, "joint IS", joint_is_return,
      "one-agent ratio", one_agent_only)  # .25,.25,.125
# Perfect critic, fixed simultaneous independent action law and complete support
# are assumptions. They do not prove practical COMA/Avalon variance or quality.
