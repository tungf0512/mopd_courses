"""Finite-group GKPO algebra from reported formula; no finance/model experiment."""
from math import exp, isfinite


def advantage(values, beta):
    if not isfinite(beta) or beta <= 0 or not values or not all(isfinite(x) for x in values):
        raise ValueError("Finite nonempty log-return fixture and positive beta required")
    logits = [beta*x for x in values]
    peak = max(logits)
    weights = [exp(x-peak) for x in logits]
    return [(len(values)*w/sum(weights)-1)/beta for w in weights]


returns = [-3.0, 0.0, 2.0]
for beta in [.2582, .01, .00001]:
    a = advantage(returns, beta)
    print("beta", beta, "advantages", a, "mean", sum(a)/len(a),
          "bounds", (-1/beta, (len(returns)-1)/beta))
print("centered limit", [x-sum(returns)/len(returns) for x in returns])
print("constant shift", advantage([x+10 for x in returns], .2582))
print("singleton", advantage([2.0], .2582))  # [0.0]
# Finite positive exponentials yield strict bounds for K>1 in exact arithmetic;
# underflow may numerically reach an endpoint. All -infinity input is undefined
# here, rather than silently repaired with epsilon or labeled a valid group.
