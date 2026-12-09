"""Fixed-prefix binary fixture illustrating the Nemotron Eq.2–4 signal contract.

Natural logs, shared support, frozen behavior and teacher, detached advantage
and multiplier. No sequence-occupancy correction, optimizer, or model execution.
"""
from math import log

behavior = [.8, .2]
student = [.5, .5]
teacher = [.8, .2]
# d log p(action) / d z for Bernoulli p(A)=sigmoid(z) at p(A)=.5.
score_derivative = [.5, -.5]
full_ascent, masked_ascent = 0.0, 0.0
for b, p, q, score in zip(behavior, student, teacher, score_derivative):
    advantage = log(q) - log(p)
    ratio = p / b
    weight = ratio if .5 <= ratio <= 2 else 0.0
    full_ascent += b * ratio * advantage * score
    masked_ascent += b * weight * advantage * score
    print("advantage, ratio, multiplier", round(advantage, 6), ratio, weight)
print("full local ascent", round(full_ascent, 6))  # .346574
print("masked local ascent", round(masked_ascent, 6))  # .117501
# B's ratio is 2.5: contribution is dropped, not clamped to 2.0.
# Printed values are expected fixed-prefix ascent coefficients, not benchmark
# results or full trajectory gradients. Stop-gradient is represented by holding
# advantage/weight fixed when multiplying the explicit score derivative.
