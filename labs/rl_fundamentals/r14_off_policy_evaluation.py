"""Exact finite-sample enumeration validates IS/PDIS and demonstrates support checks."""
import itertools
import numpy as np

mu = np.array([0.5, 0.5])
pi = np.array([0.2, 0.8])
gamma = 0.9
expected_is = expected_pdis = direct = 0.0
for a0, a1 in itertools.product(range(2), repeat=2):
    prob_mu = mu[a0] * mu[a1]
    prob_pi = pi[a0] * pi[a1]
    r0, r1 = float(a0), float(a1)
    rho0, rho1 = pi[a0] / mu[a0], pi[a1] / mu[a1]
    g = r0 + gamma * r1
    expected_is += prob_mu * rho0 * rho1 * g
    expected_pdis += prob_mu * (rho0 * r0 + gamma * rho0 * rho1 * r1)
    direct += prob_pi * g
assert np.allclose([expected_is, expected_pdis, direct], [1.52, 1.52, 1.52])
weights = np.array([0.1, 0.1, 2.8])
ess = weights.sum()**2 / np.square(weights).sum()
assert 1 <= ess <= len(weights)
unsupported_mu = np.array([1.0, 0.0])
assert np.any((pi > 0) & (unsupported_mu == 0))  # reject OPE: no overlap
print('exact IS / PDIS / target value', expected_is, expected_pdis, direct, 'ESS', ess)
