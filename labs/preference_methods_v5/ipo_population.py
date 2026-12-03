"""IP1: exact finite-distribution arithmetic, not a model-training experiment."""
from math import exp, isclose, isfinite, log


def distribution(values):
    values = tuple(values)
    if not values or any(not isfinite(v) or v <= 0 for v in values):
        raise ValueError('Use finite, strictly positive probabilities.')
    if not isclose(sum(values), 1.0, abs_tol=1e-12):
        raise ValueError('Probabilities must sum to one.')
    return values


def ipo_optimum(preferences, opponent, reference, tau):
    mu, q = distribution(opponent), distribution(reference)
    n = len(mu)
    if len(q) != n or len(preferences) != n or any(len(row) != n for row in preferences):
        raise ValueError('Matrix and distributions must have the same dimension.')
    if not isfinite(tau) or tau <= 0:
        raise ValueError('tau must be positive and finite.')
    for i, row in enumerate(preferences):
        for j, p in enumerate(row):
            if not isfinite(p) or not 0 <= p <= 1:
                raise ValueError('Invalid preference probability.')
            if not isclose(p + preferences[j][i], 1.0, abs_tol=1e-12):
                raise ValueError('Use complementary preferences and half-probability self ties.')
    wins = [sum(mu[j] * preferences[i][j] for j in range(n)) for i in range(n)]
    logits = [log(qi) + gi / tau for qi, gi in zip(q, wins)]
    anchor = max(logits)
    masses = [exp(v - anchor) for v in logits]
    policy = [v / sum(masses) for v in masses]
    kl = sum(p * log(p / qi) for p, qi in zip(policy, q) if p > 0)
    objective = sum(p * g for p, g in zip(policy, wins)) - tau * kl
    return wins, policy, objective


def main():
    for p in (0.8, 1.0):
        print('pair rate', p, ipo_optimum([[0.5, p], [1-p, 0.5]], [0.5]*2, [0.5]*2, 1.0))
    cycle = [[0.5, 0.8, 0.2], [0.2, 0.5, 0.8], [0.8, 0.2, 0.5]]
    print('uniform opponents', ipo_optimum(cycle, [1/3]*3, [1/3]*3, 1.0))
    print('changed opponents', ipo_optimum(cycle, [0.6, 0.3, 0.1], [1/3]*3, 1.0))


if __name__ == '__main__':
    main()
