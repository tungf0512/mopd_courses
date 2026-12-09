"""Normalized binary laws, exact expected local gradients, no stochastic simulation.

Two prefixes share one student Bernoulli logit at p(A)=.5. Teacher and mixture
weights are frozen. Advantages are detached coefficients in the score surrogate.
"""
from math import log

prefixes = [(.6, .9), (.4, .01)]  # (prefix mass, teacher P(A))
for c in [None, 1.0]:
    expected_ascent = 0.0
    mean_gap = 0.0
    for mass, teacher_a in prefixes:
        for p, q, score in [(.5, teacher_a, .5), (.5, 1 - teacher_a, -.5)]:
            a = log(q / p)
            coefficient = a if c is None else min(c, max(-c, a))
            mean_gap += mass * p * coefficient
            expected_ascent += mass * p * coefficient * score
    print("threshold", c, "mean coefficient", mean_gap, "local ascent", expected_ascent)
# Unclipped ascent about -.12993; c=1 ascent about +.06986.
# Per-event signs survive clipping, but relative pressures and total direction change.
# This is a constrained shared-parameter toy, not measured Kimi training or full
# trajectory gradient. It gives no threshold recommendation or task-quality claim.
