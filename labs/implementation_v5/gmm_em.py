"""CL2: univariate Gaussian-mixture EM in log space; no hidden variance floor.
This small demonstration refuses a degenerate variance instead of silently changing
an unconstrained likelihood into a different optimization problem.
"""
import numpy as np


def expectation(x, weights, means, variances):
    x = np.asarray(x, dtype=float)
    if np.any(variances <= 0) or np.any(weights <= 0) or not np.isclose(weights.sum(), 1):
        raise ValueError('Strictly positive variances/weights summing to one required')
    log_joint = np.log(weights)[None, :] - .5 * (
        np.log(2 * np.pi * variances)[None, :] + (x[:, None] - means[None, :]) ** 2 / variances[None, :])
    log_normalizer = np.logaddexp.reduce(log_joint, axis=1)
    return np.exp(log_joint - log_normalizer[:, None]), float(log_normalizer.sum())


def maximization(x, responsibilities, fixed_variances=None):
    counts = responsibilities.sum(axis=0)
    if np.any(counts <= 0):
        raise ValueError('Component with no effective observations')
    weights = counts / counts.sum()
    means = (responsibilities * x[:, None]).sum(axis=0) / counts
    variances = (responsibilities * (x[:, None] - means[None, :]) ** 2).sum(axis=0) / counts
    if fixed_variances is not None:
        variances = np.array(fixed_variances, dtype=float, copy=True)
    if np.any(variances <= 0):
        raise ValueError('Degenerate component: use an explicitly constrained/modelled alternative')
    return weights, means, variances


def main():
    x = np.array([-2., -1., 1., 2.])
    weights, means, variances = np.array([.5, .5]), np.array([-1., 1.]), np.ones(2)
    history = []
    for _ in range(15):
        responsibilities, log_likelihood = expectation(x, weights, means, variances)
        history.append(log_likelihood)
        weights, means, variances = maximization(x, responsibilities)
    _, final_likelihood = expectation(x, weights, means, variances)
    history.append(final_likelihood)
    print('weights / means / variances:', weights, means, variances)
    print('unregularized log-likelihood:', history)
    if np.any(np.diff(history) < -1e-9):
        raise AssertionError('Exact EM likelihood unexpectedly decreased')
    # Symmetric one-observation calculation with variance fixed at one.
    r, _ = expectation(np.array([0.]), np.array([.5, .5]), np.array([-1., 1.]), np.ones(2))
    np.testing.assert_allclose(r, [[.5, .5]])
    print('Responsibility for x=0 with symmetric components:', r)


if __name__ == '__main__':
    main()
