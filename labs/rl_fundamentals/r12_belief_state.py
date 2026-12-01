"""Bayesian filtering: same current observation, different prior/history."""
import numpy as np


def update_belief(belief, transition, likelihood):
    predicted = np.asarray(belief) @ transition  # T[s, s_next]
    unnormalized = predicted * likelihood
    evidence = unnormalized.sum()
    if evidence <= 0:
        raise ValueError('Impossible observation under this model')
    return unnormalized / evidence


transition = np.eye(2)  # static hidden state: left/right
likelihood = np.array([0.8, 0.2])  # observation says left with 80% reliability
one = update_belief([0.5, 0.5], transition, likelihood)
two = update_belief(one, transition, likelihood)
other_history = update_belief([0.1, 0.9], transition, likelihood)
assert np.allclose(one, [0.8, 0.2])
assert np.isclose(two[0], 16 / 17)
assert not np.allclose(one, other_history)
assert np.isclose(two.sum(), 1)
try:
    update_belief(one, transition, np.zeros(2))
except ValueError:
    pass
else:
    raise AssertionError('An impossible observation must not silently produce NaNs')
print('one observation', one, 'two', two, 'different history', other_history)
