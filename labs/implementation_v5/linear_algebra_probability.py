"""B1/F1/M1: geometry, likelihood, posterior and Monte Carlo, all CPU."""
import numpy as np


def project_onto_columns(A, b):
    # lstsq remains defined if columns are dependent; no explicit inverse.
    coeff = np.linalg.lstsq(A, b, rcond=None)[0]
    return coeff, A @ coeff


def main():
    A = np.array([[1.0], [2.0]])
    b = np.array([2.0, 0.0])
    coeff, projection = project_onto_columns(A, b)
    residual = b - projection
    print('coefficient / projection / residual:', coeff, projection, residual)
    np.testing.assert_allclose(A.T @ residual, 0.0, atol=1e-12)
    singular = np.array([[1.0, 2.0], [2.0, 4.0]])
    print('rank / null vector:', np.linalg.matrix_rank(singular), singular @ np.array([-2.0, 1.0]))
    outcomes = np.array([1, 1, 1, 1, 0])
    successes, failures = outcomes.sum(), len(outcomes) - outcomes.sum()
    alpha, beta = 2 + successes, 2 + failures
    print('MLE:', outcomes.mean(), 'posterior Beta:', alpha, beta, 'posterior mean:', alpha / (alpha + beta))
    rng = np.random.default_rng(7)
    draws = rng.beta(alpha, beta, size=20_000)
    se = draws.std(ddof=1) / np.sqrt(len(draws))
    print('MC posterior mean / MC standard error:', draws.mean(), se)
    print('posterior SD (parameter uncertainty), distinct from MC SE:', draws.std(ddof=1))


if __name__ == '__main__':
    main()
