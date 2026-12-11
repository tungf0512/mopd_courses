"""Enumerate four outcomes; analytic expected gradients, not policy training."""
from itertools import product

p0, p1, gamma = .5, .5, .5
objective = 0.0
correct, missing_outer_discount = [0.0, 0.0], [0.0, 0.0]
for a0, a1 in product([0, 1], repeat=2):
    probability = (p0 if a0 else 1-p0)*(p1 if a1 else 1-p1)
    r0, r1 = a0, 2*a1
    score0, score1 = a0-p0, a1-p1
    g0, g1 = r0+gamma*r1, r1
    objective += probability*g0
    correct[0] += probability*g0*score0
    correct[1] += probability*gamma*g1*score1
    missing_outer_discount[0] += probability*g0*score0
    missing_outer_discount[1] += probability*g1*score1
print("objective", objective, "correct", correct,
      "missing gamma^t", missing_outer_discount)  #1,[.25,.25],[.25,.5]
print("direct derivative", [p0*(1-p0), gamma*2*p1*(1-p1)])
