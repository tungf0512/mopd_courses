"""One fixed-prefix, one-logit score-gradient example; no training is run.

Teacher matching and raw outcome return can point in opposite directions.
These probabilities and rewards are synthetic, not MiMo or GLM hyperparameters.
"""
from math import log

p = (.5, .5)
q = (.8, .2)
reward = (0., 1.)
score = (1-p[0], -p[0])  # Derivative of log p(action) w.r.t. A's logit.
reward_mean = sum(prob*r for prob, r in zip(p, reward))
opd = [log(t)-log(s) for t, s in zip(q, p)]
orm = [r-reward_mean for r in reward]
g_opd = sum(prob*a*s for prob, a, s in zip(p, opd, score))
g_orm = sum(prob*a*s for prob, a, s in zip(p, orm, score))
print("matching and raw-reward ascent derivatives:", g_opd, g_orm)
for alpha in [0., 1., 2.]:
    print("alpha, combined ascent direction:", alpha, g_opd+alpha*g_orm)
print("zero-direction alpha:", -g_opd/g_orm)
# Group standardization, clipping, masks or a different reward scale change this oracle.
