"""Enumerate independent finite groups; analytic score gradients, no sampling/training."""
from itertools import product
from math import isclose, isfinite, sqrt


def probability_vector(values):
    if not values or any(not isfinite(v) or v <= 0 for v in values) or not isclose(sum(values), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError('Strictly positive normalized finite probabilities required')


def group_coefficients(rewards, convention):
    n = len(rewards)
    if n < 2 or any(not isfinite(r) for r in rewards):
        raise ValueError('At least two finite rewards required for the group fixture')
    mean = sum(rewards) / n
    centered = [r - mean for r in rewards]
    if convention == 'centered':
        return centered
    if convention == 'loo':
        return [n * c / (n - 1) for c in centered]
    if convention not in ['population_std', 'sample_std']:
        raise ValueError('Unknown convention')
    divisor = n if convention == 'population_std' else n - 1
    std = sqrt(sum(c * c for c in centered) / divisor)
    return [c / std for c in centered] if std > 0 else [0.0] * n


def expected_group_gradient(probabilities, rewards, size, convention):
    probability_vector(probabilities)
    if len(rewards) != len(probabilities) or not isinstance(size, int) or not 2 <= size <= 6:
        raise ValueError('Aligned rewards and a small group size 2..6 required')
    gradient = [0.0] * len(probabilities)
    for actions in product(range(len(probabilities)), repeat=size):
        probability = 1.0
        for action in actions:
            probability *= probabilities[action]
        coefficients = group_coefficients([rewards[a] for a in actions], convention)
        for action, coefficient in zip(actions, coefficients):
            for j, p in enumerate(probabilities):
                gradient[j] += probability * coefficient * (float(action == j) - p) / size
    return gradient


def bernoulli_baseline(p, baseline):
    if not isfinite(p) or not 0 < p < 1 or not isfinite(baseline):
        raise ValueError('Interior probability and finite baseline required')
    sample_gradients = [(1 - baseline) * (1 - p), -baseline * -p]
    mean = p * sample_gradients[0] + (1 - p) * sample_gradients[1]
    variance = p * (sample_gradients[0] - mean) ** 2 + (1 - p) * (sample_gradients[1] - mean) ** 2
    return {'sample_gradients': sample_gradients, 'mean': mean, 'variance': variance}


def main():
    p, rewards = [1 / 3] * 3, [0.0, 1.0, 10.0]
    average_reward = sum(a * b for a, b in zip(p, rewards))
    print('raw reward logits gradient:', [a * (r - average_reward) for a, r in zip(p, rewards)])
    for convention in ['centered', 'loo', 'population_std', 'sample_std']:
        print(convention, expected_group_gradient(p, rewards, 2, convention))
    for baseline in [0.0, 0.2, 0.8]:
        print('Bernoulli p=.2 baseline:', baseline, bernoulli_baseline(0.2, baseline))
    for success in [0.5, 0.01]:
        print('G=4 probability of mixed binary rewards:', 1 - success ** 4 - (1 - success) ** 4)
    print('IID and fixed-prompt assumptions are explicit; no correlated sampler or critic is simulated.')


if __name__ == '__main__':
    main()
