"""Known numerical examples: softmax shifts, router flip and binary-KL masks."""
from math import exp, log, log1p


def softmax(logits):
    maximum = max(logits)
    weights = [exp(x-maximum) for x in logits]
    return [v/sum(weights) for v in weights]


def binary_kl(u, v):
    # Interior only, deliberately no numerical smoothing of the exact criterion.
    if not 0 < u < 1 or not 0 < v < 1:
        raise ValueError("Interior probabilities required for this fixture")
    return u*(log(u)-log(v)) + (1-u)*(log1p(-u)-log1p(-v))


for old, behavior in [(.002, .001), (.8, .4)]:
    forward, reverse = binary_kl(old, behavior), binary_kl(behavior, old)
    ratio_keep = .5 <= old/behavior <= 2
    binary_keep = max(forward, reverse) <= .01
    print("ratio, both KLs, two masks:", old/behavior, forward, reverse, ratio_keep, binary_keep)

logits, perturbation = [0., -2., -8.], [.01, -.01, .005]
p = softmax(logits)
q = softmax([z+e for z, e in zip(logits, perturbation)])
gap = max(abs(log(a)-log(b)) for a, b in zip(p, q))
print("observed max log-prob gap, 2*delta bound:", gap, 2*max(map(abs, perturbation)))

router = [0., -.001]
shifted = [-.001, 0.]
experts = [10., -10.]
first = max(range(2), key=router.__getitem__)
second = max(range(2), key=shifted.__getitem__)
print("selected experts:", first, second)
print("routed scalar outputs:", experts[first], experts[second])
# This router example is not a measured final-vocabulary logit change.
