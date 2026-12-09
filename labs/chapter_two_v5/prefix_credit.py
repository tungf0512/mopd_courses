"""Binary outcomes after an action intervention at a fixed prefix."""
from math import sqrt


def action_values(probability_a, success_a, success_b):
    """Return V, the two advantages, and the gradient in the logit of A."""
    value = probability_a * success_a + (1 - probability_a) * success_b
    logit_gradient = probability_a * (1 - probability_a) * (success_a - success_b)
    return value, (success_a - value, success_b - value), logit_gradient


def branch_difference(successes_a, trials_a, successes_b, trials_b):
    """Simple independent Bernoulli plug-in SE, not a small-sample CI."""
    a, b = successes_a / trials_a, successes_b / trials_b
    se = sqrt(a * (1 - a) / trials_a + b * (1 - b) / trials_b)
    return a - b, se


if __name__ == "__main__":
    print("V, advantages and logit gradient:", action_values(.5, .8, .2))
    print("branch contrast and plug-in SE:", branch_difference(8, 10, 2, 10))
    # A failed, B succeeded in a single observed group.
    print("group-centered outcomes:", (-.5, +.5))
