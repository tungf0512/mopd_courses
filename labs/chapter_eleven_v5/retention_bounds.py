"""Known-Normal estimator/planning fixtures, NOT inference from actual model runs.

Assumed marginal Normal laws and known SEs make the z bounds meaningful here.
No test suite, resampling, model evaluation or empirical standard-error estimation.
"""
from statistics import NormalDist
from math import ceil

alpha = .05
domains = [("math", 2.0, .45, 2.0),
           ("code", -.4, .6, 2.0),
           ("IF", .2, 1.2, 2.0)]  # name, estimate, assumed known SE, margin
critical = NormalDist().inv_cdf(1 - alpha / len(domains))
passes = []
for name, estimate, se, margin in domains:
    lower = estimate - critical * se
    passes.append(lower > -margin)
    print(name, "simultaneous lower", lower, "noninferior", passes[-1])
print("point average", sum(row[1] for row in domains) / len(domains))  # .6
print("all pass this bound protocol", all(passes))  # False

# One-sided noninferiority planning with KNOWN independent paired-unit SD.
sigma, expected_delta, margin, desired_power = 4.0, 0.0, 1.0, .8
z_alpha = NormalDist().inv_cdf(1 - alpha)
z_power = NormalDist().inv_cdf(desired_power)
required_units = ceil(((z_alpha + z_power) * sigma / (expected_delta + margin)) ** 2)
print("known-Normal planned independent units", required_units)  # 99
# Prompt pairs do not substitute for training-run units; unknown variance,
# clustering, rare events or adaptive selection require a suitable analysis.
