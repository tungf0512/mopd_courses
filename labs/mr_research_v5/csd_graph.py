"""Pair-loss/gauge fixtures, not CSD paper implementation or task experiments."""
from math import exp

errors = [0.0, 0.0, 1.0]
uniform_pair_loss = .5 * sum((x-y)**2 for x in errors for y in errors) / 9
mean = sum(errors) / 3
variance = sum((x-mean)**2 for x in errors) / 3
print("uniform pair value / variance", uniform_pair_loss, variance)  # 2/9 each
for bridge in [1.0, .01, .0001]:
    graph_loss = (errors[0]-errors[1])**2 + bridge*(errors[1]-errors[2])**2
    print("positive weak bridge", bridge, "graph loss", graph_loss)
# Connected graph has only a common-offset zero-loss ambiguity, but as the bridge
# weight shrinks, this nonconstant error has arbitrarily small graph loss.
weights = [exp(x) for x in errors]
print("student PMF with zero teacher logits", [x/sum(weights) for x in weights])
# Teacher remains uniform; shrinking graph weight does not repair probabilities.
