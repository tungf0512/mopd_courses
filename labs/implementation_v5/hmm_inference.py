"""CL3: discrete HMM, log-space forward/backward, Viterbi and one EM step.
Enumeration is an independent oracle only for tiny sequences, never the scalable algorithm.
"""
from itertools import product
import numpy as np


def validate(obs, initial, transition, emission):
    obs = np.asarray(obs, dtype=int)
    initial, transition, emission = (np.asarray(a, dtype=float) for a in (initial, transition, emission))
    k = len(initial)
    if obs.ndim != 1 or len(obs) == 0 or transition.shape != (k, k) or emission.shape[0] != k:
        raise ValueError('Incompatible HMM dimensions or empty sequence')
    for a in [initial, transition, emission]:
        if np.any(a < 0) or not np.isfinite(a).all() or not np.allclose(a.sum(axis=-1), 1.):
            raise ValueError('Initial vector and matrix rows must be stochastic')
    if np.any(obs < 0) or np.any(obs >= emission.shape[1]):
        raise ValueError('Observation outside emission vocabulary')
    return obs, initial, transition, emission


def forward_backward(obs, initial, transition, emission):
    obs, initial, transition, emission = validate(obs, initial, transition, emission)
    with np.errstate(divide='ignore'):
        logpi, loga, logb = np.log(initial), np.log(transition), np.log(emission)
    t, k = len(obs), len(initial)
    alpha, beta = np.empty((t, k)), np.zeros((t, k))
    alpha[0] = logpi + logb[:, obs[0]]
    for i in range(1, t):
        alpha[i] = np.logaddexp.reduce(alpha[i - 1, :, None] + loga, axis=0) + logb[:, obs[i]]
    log_likelihood = float(np.logaddexp.reduce(alpha[-1]))
    if not np.isfinite(log_likelihood):
        raise ValueError('Sequence impossible under this HMM')
    for i in range(t - 2, -1, -1):
        beta[i] = np.logaddexp.reduce(loga + logb[:, obs[i + 1]][None, :] + beta[i + 1][None, :], axis=1)
    posterior = np.exp(alpha + beta - log_likelihood)
    pairs = np.empty((t - 1, k, k))
    for i in range(t - 1):
        pairs[i] = np.exp(alpha[i, :, None] + loga + logb[:, obs[i + 1]][None, :] + beta[i + 1][None, :] - log_likelihood)
    return log_likelihood, posterior, pairs


def viterbi(obs, initial, transition, emission):
    obs, initial, transition, emission = validate(obs, initial, transition, emission)
    with np.errstate(divide='ignore'):
        loga, logb = np.log(transition), np.log(emission)
        scores = np.log(initial) + logb[:, obs[0]]
    back = []
    for observation in obs[1:]:
        candidates = scores[:, None] + loga
        parents = candidates.argmax(axis=0)
        scores = candidates[parents, np.arange(len(initial))] + logb[:, observation]
        back.append(parents)
    if not np.isfinite(scores.max()):
        raise ValueError('Sequence impossible under this HMM')
    path = [int(scores.argmax())]
    for parents in reversed(back):
        path.append(int(parents[path[-1]]))
    return np.array(path[::-1]), float(scores.max())


def baum_welch_step(obs, initial, transition, emission):
    obs = np.asarray(obs, dtype=int)
    _, gamma, xi = forward_backward(obs, initial, transition, emission)
    updated_a, updated_b = np.array(transition, dtype=float, copy=True), np.array(emission, dtype=float, copy=True)
    for state in range(len(initial)):
        transition_count = gamma[:-1, state].sum()
        if transition_count > 0:
            updated_a[state] = xi[:, state].sum(axis=0) / transition_count
        emission_count = gamma[:, state].sum()
        if emission_count > 0:
            updated_b[state] = np.array([gamma[obs == symbol, state].sum() for symbol in range(updated_b.shape[1])]) / emission_count
    return gamma[0].copy(), updated_a, updated_b


def enumerate_paths(obs, initial, transition, emission):
    paths = list(product(range(len(initial)), repeat=len(obs)))
    masses = []
    for path in paths:
        p = initial[path[0]] * emission[path[0], obs[0]]
        for t in range(1, len(obs)):
            p *= transition[path[t - 1], path[t]] * emission[path[t], obs[t]]
        masses.append(p)
    total = sum(masses)
    posterior = np.zeros((len(obs), len(initial)))
    for path, mass in zip(paths, masses):
        for t, state in enumerate(path):
            posterior[t, state] += mass / total
    return total, posterior, np.array(paths[int(np.argmax(masses))])


def main():
    initial = np.array([.6, .4])
    transition = np.array([[.7, .3], [.4, .6]])
    emission, obs = np.array([[.5, .5], [.1, .9]]), np.array([0, 1, 0])
    ll, posterior, pairs = forward_backward(obs, initial, transition, emission)
    path, score = viterbi(obs, initial, transition, emission)
    exact, exact_posterior, exact_path = enumerate_paths(obs, initial, transition, emission)
    np.testing.assert_allclose(np.exp(ll), exact)
    np.testing.assert_allclose(posterior, exact_posterior)
    np.testing.assert_array_equal(path, exact_path)
    print('likelihood / posteriors / Viterbi:', np.exp(ll), posterior, path)
    updated = baum_welch_step(obs, initial, transition, emission)
    next_ll, _, _ = forward_backward(obs, *updated)
    if next_ll < ll - 1e-10:
        raise AssertionError('Exact Baum-Welch step reduced likelihood')
    print('one Baum-Welch step log-likelihood:', ll, next_ll)
    # Here marginal modes AA differ from joint MAP BA, even with no information in observations.
    a = np.array([[.4, .6], [.99, .01]])
    b = np.ones((2, 1))
    _, marginal, _ = forward_backward([0, 0], initial, a, b)
    best, _ = viterbi([0, 0], initial, a, b)
    print('marginal modes / joint MAP:', marginal.argmax(axis=1), best)
    np.testing.assert_array_equal(marginal.argmax(axis=1), [0, 0])
    np.testing.assert_array_equal(best, [1, 0])


if __name__ == '__main__':
    main()
