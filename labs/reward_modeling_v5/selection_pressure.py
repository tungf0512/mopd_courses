"""RM4: analytic best-of-N rare-error amplification; no sampling/training run."""
from math import isfinite


def rare_exploit(epsilon, candidates):
    if not isfinite(epsilon) or not 0 <= epsilon <= 1:
        raise ValueError('epsilon is the generator probability of an exploit.')
    if not isinstance(candidates, int) or isinstance(candidates, bool) or candidates < 1:
        raise ValueError('Positive integer candidate count required.')
    all_good = (1-epsilon)**candidates
    return {'exploit_selected': 1-all_good, 'target_mean': all_good, 'proxy_mean': 2-all_good}


def selection_regret(target, proxy):
    if not target or len(target) != len(proxy) or not all(isfinite(v) for v in (*target, *proxy)):
        raise ValueError('Matched nonempty finite target/proxy vectors required.')
    selected = max(range(len(proxy)), key=lambda i: proxy[i])
    delta = max(abs(a-b) for a, b in zip(target, proxy))
    return {'selected': selected, 'regret': max(target)-target[selected], 'uniform_2delta_bound': 2*delta}


def main():
    print('generator proxy MSE:', 0.01*2**2)
    for n in (1, 2, 10, 100):
        print('N / selection:', n, rare_exploit(0.01, n))
    print('bounded-error finite set:', selection_regret([1.0, 0.8], [0.8, 0.9]))
    members = [[1.0, 2.0], [1.0, 2.0], [1.0, 2.0]]
    for i in range(2):
        mean = sum(row[i] for row in members)/len(members)
        std = (sum((row[i]-mean)**2 for row in members)/len(members))**0.5
        print('common-mode candidate / mean / std:', i, mean, std)
    # Zero ensemble std does not stop a shared proxy error from winning argmax.


if __name__ == '__main__':
    main()
