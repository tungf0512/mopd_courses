"""Known conditional laws on four contexts; no sampled-model evaluation."""
from math import log


def binary_kl(p, q):
    if not 0 < p < 1 or not 0 < q < 1:
        raise ValueError("Interior probabilities required")
    return p*log(p/q)+(1-p)*log((1-p)/(1-q))


def first_rule(u, v):
    return .1+.8*u


def second_rule(u, v):
    return .1+.8*v


training = [(0, 0), (1, 1)]
held_out = [(1, 0), (0, 1)]
for name, model in [("first", first_rule), ("second", second_rule)]:
    training_kl = sum(binary_kl(first_rule(u, v), model(u, v)) for u, v in training)/2
    print(name, "training KL:", training_kl)
    print(name, "held-out Y=1 probabilities:", [model(u, v) for u, v in held_out])

# Hidden route Z selects qA=.9 or qB=.1, but student sees identical x.
pooled = .5
floor = .5*binary_kl(.9, pooled)+.5*binary_kl(.1, pooled)
print("hidden-route untagged forward floor:", floor)
print("visible-route target probabilities:", {"A": .9, "B": .1})

success_a = success_b = .9  # Marginals on the SAME joint-task population.
print("joint-success bounds:", max(0., success_a+success_b-1), min(success_a, success_b))
print("independence-only product:", success_a*success_b)
