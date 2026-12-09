"""Exact finite/probability fixtures, no Monte Carlo or actual model selection."""

for candidates in [1, 2, 4, 10]:
    expected_displayed_max = 60 - 20 * .5 ** candidates
    print("candidates", candidates, "E(selected validation)", expected_displayed_max)
# All true qualities50; independent estimates40/60. A fresh independent estimate
# of the selected index has expectation50, regardless of selected validation max.

tests, alpha = 20, .05
print("iid all-null any rejection", 1 - (1 - alpha) ** tests)
print("Bonferroni per-test alpha", alpha / tests)
print("iid all-null adjusted any rejection", 1 - (1 - alpha / tests) ** tests)
print("union-bound upper limit", alpha)
# About .6415 unadjusted, .04883 adjusted. Independence is needed for the product
# formulas; the union bound needs valid marginal error probabilities, not
# independence. This does not repair adaptively invalid p-values or wrong SEs.
