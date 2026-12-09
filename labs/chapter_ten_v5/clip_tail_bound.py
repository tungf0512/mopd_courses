"""Exact finite softmax-logit ascent and triangle bound; no autodiff or training."""
from math import log, sqrt

p, q, c = [.5, .3, .2], [.05, .45, .5], 1.0
a = [log(y / x) for x, y in zip(p, q)]
clipped = [min(c, max(-c, value)) for value in a]


def expected_logit_ascent(coefficients):
    mean = sum(prob * value for prob, value in zip(p, coefficients))
    return [prob * (value - mean) for prob, value in zip(p, coefficients)]


raw = expected_logit_ascent(a)
bounded = expected_logit_ascent(clipped)
difference = [new - old for new, old in zip(bounded, raw)]
norm_difference = sqrt(sum(value * value for value in difference))
bound = 0.0
for i, (prob, value) in enumerate(zip(p, a)):
    score = [(1.0 if j == i else 0.0) - p[j] for j in range(len(p))]
    score_norm = sqrt(sum(v * v for v in score))
    bound += prob * max(abs(value) - c, 0) * score_norm
print("raw", raw, "clipped", bounded, "difference", difference)
print("bias norm", norm_difference, "triangle bound", bound)
# Difference about [.32565, -.19539, -.13026]. Only one event clips here, so
# the triangle bound is tight up to rounding. Network-parameter Jacobians and
# additional ratios/reductions are absent; do not reuse this as an optimizer bound.

binary_gap = [log(1.6), log(.4)]
for baseline in [0.0, .4]:
    gradient = sum(.5 * min(.6, max(-.6, gap - baseline)) * score
                   for gap, score in zip(binary_gap, [.5, -.5]))
    print("baseline inside clip", baseline, "ascent", gradient)
# About .26750 vs .16750. The corresponding UNCLIPPED ascent is log(4)/4
# for both baselines. State-only baseline cancellation does not survive an
# arbitrary move inside a nonlinear clamp.
