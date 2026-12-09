"""Arithmetic on hypothetical forecasts; no learner data or mastery classifier."""
from math import isfinite


def summarize(probabilities, outcomes):
    if len(probabilities) != len(outcomes) or not probabilities:
        raise ValueError("Matched nonempty forecasts/outcomes required")
    if not all(isfinite(p) and 0 <= p <= 1 for p in probabilities):
        raise ValueError("Forecasts must be finite probabilities")
    if not all(y in (0, 1) for y in outcomes):
        raise ValueError("Define and score the binary criterion first")
    n = len(outcomes)
    confidence = sum(probabilities) / n
    success = sum(outcomes) / n
    brier = sum((p-y)**2 for p, y in zip(probabilities, outcomes)) / n
    exact_bins = []
    for p in sorted(set(probabilities)):
        ys = [y for forecast, y in zip(probabilities, outcomes) if forecast == p]
        exact_bins.append((p, len(ys), sum(ys)/len(ys)))
    return dict(mean_confidence=confidence, observed_success=success,
                signed_gap=confidence-success, binary_brier=brier,
                exact_probability_bins=exact_bins)


y = [1, 0, 1, 0]
for p in ([.8, .8, .6, .6], [.5]*4, [.9, .9, .1, .1]):
    print(summarize(p, y))
# Brier scores.30/.25/.41. Last two have mean confidence=success=.5,
# but the last has two miscalibrated empirical bins. Four cases do not estimate
# stable calibration; exact-value bins are a toy, not a general binning recipe.
# This does not measure learning gains, infer mastery or score free-text answers.
