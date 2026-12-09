"""Population expectations on two outcomes, not finite-sample estimates."""
from math import isclose

behavior, target = (.5, .5), (.8, .2)
contribution = (1., 3.)
for law in (behavior, target):
    if not isclose(sum(law), 1) or min(law) <= 0:
        raise ValueError("Positive normalized laws required")

k = [o/b for o, b in zip(target, behavior)]
mask = [float(.5 <= value <= 2) for value in k]
def expectation(values):
    return sum(b*x for b, x in zip(behavior, values))

ordinary = expectation([w*f for w, f in zip(k, contribution)])
weighted = expectation([w*m*f for w, m, f in zip(k, mask, contribution)])
kept_target_mass = expectation([w*m for w, m in zip(k, mask)])
kept_behavior_mass = expectation(mask)
print("original, masked IS:", ordinary, weighted)
print("target mass, behavior keep fraction:", kept_target_mass, kept_behavior_mass)
print("conditional target mean:", weighted/kept_target_mass)
print("mean using kept-count denominator:", weighted/kept_behavior_mass)

tis = expectation([min(w, 1)*f for w, f in zip(k, contribution)])
print("TIS with cap1:", tis)
print("discarded-contribution bound:", max(map(abs, contribution))*(1-kept_target_mass))

# Baseline score cancellation, evaluated at old p(A)=.8; k and mask fixed.
score = (1-target[0], -target[0])
print("unmasked score mean:", expectation([w*s for w, s in zip(k, score)]))
print("masked score mean:", expectation([w*m*s for w, m, s in zip(k, mask, score)]))
# Expected 0 and .16. A constant baseline can change the masked surrogate.
