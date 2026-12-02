"""Exact finite-policy KL objective. No language model or optimizer is executed."""
from math import exp, inf, isclose, isfinite, log


def distribution(values):
    if not values or any(not isfinite(p) or p < 0 for p in values):
        raise ValueError('Finite nonnegative probabilities required')
    if not isclose(sum(values), 1.0, rel_tol=0.0, abs_tol=1e-12):
        raise ValueError('Probabilities must sum to one')


def optimum(reference, rewards, beta):
    distribution(reference)
    if len(reference) != len(rewards) or any(not isfinite(r) for r in rewards):
        raise ValueError('One finite reward per reference action required')
    if not isfinite(beta) or beta <= 0:
        raise ValueError('Finite beta>0 required')
    weights = [log(q) + r / beta if q else -inf for q, r in zip(reference, rewards)]
    maximum = max(weights)
    if not isfinite(maximum):
        raise ValueError('Reward/beta exceeds this numeric implementation range')
    normalized = [exp(w - maximum) for w in weights]
    total = sum(normalized)
    return [w / total for w in normalized]


def evaluate(policy, reference, rewards, beta):
    distribution(policy)
    distribution(reference)
    if len(policy) != len(reference) or len(policy) != len(rewards):
        raise ValueError('Aligned policy/reference/rewards required')
    if not isfinite(beta) or beta <= 0 or any(not isfinite(r) for r in rewards):
        raise ValueError('Finite rewards and beta>0 required')
    expected_reward = sum(p * r for p, r in zip(policy, rewards))
    kl = sum(p * (log(p) - log(q)) if q else inf for p, q in zip(policy, reference) if p)
    return dict(expected_reward=expected_reward, kl_to_reference=kl,
                objective=expected_reward - beta * kl)


def main():
    q, rewards = [0.5, 0.5], [0.0, log(3)]
    for beta in (1.0, 2.0):
        policy = optimum(q, rewards, beta)
        print('beta', beta, 'optimum', policy, evaluate(policy, q, rewards, beta))
    print('joint reward/beta scale', optimum(q, [2 * r for r in rewards], 2.0))
    print('prompt offset', optimum(q, [r + 7 for r in rewards], 1.0))
    print('zero reference support', optimum([1.0, 0.0], [0.0, 100.0], 1.0))
    print('This is a finite-distribution derivation, not a claim of neural training convergence.')


if __name__ == '__main__':
    main()
