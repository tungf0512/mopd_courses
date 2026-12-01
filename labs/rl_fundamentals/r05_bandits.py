"""Bernoulli bandits: UCB/Thompson mechanics, not a benchmark comparison."""
import numpy as np


def ucb_scores(means, counts, t, c=2.0):
    scores = np.full(len(means), np.inf)
    seen = counts > 0
    scores[seen] = means[seen] + c * np.sqrt(np.log(t) / counts[seen])
    return scores


def simulate(method, seed=7, steps=1500):
    rng = np.random.default_rng(seed)
    mu = np.array([0.2, 0.5, 0.75])
    counts, sums = np.zeros(3, dtype=int), np.zeros(3)
    regret = 0.0
    for t in range(1, steps + 1):
        means = sums / np.maximum(counts, 1)
        if method == 'ucb':
            action = int(np.argmax(ucb_scores(means, counts, t)))
        elif method == 'thompson':
            action = int(np.argmax(rng.beta(1 + sums, 1 + counts - sums)))
        else:
            raise ValueError(method)
        reward = float(rng.random() < mu[action])
        counts[action] += 1
        sums[action] += reward
        regret += mu.max() - mu[action]  # expected pseudo-regret, not sampled reward gap
    assert counts.sum() == steps and regret >= 0
    return counts, regret


scores = ucb_scores(np.array([0.5, 0.5]), np.array([100, 4]), 105)
assert scores[1] > scores[0]
assert np.isinf(ucb_scores(np.zeros(1), np.zeros(1), 1)[0])
for method in ['ucb', 'thompson']:
    print(method, simulate(method))
