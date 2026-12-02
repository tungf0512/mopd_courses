"""Exact finite-tree arithmetic, not a PPO training run or test harness."""
from math import isfinite


def tree(x, u):
    if any(not isfinite(v) or not 0 < v < 1 for v in (x, u)):
        raise ValueError('Interior probabilities required for this support-complete fixture')
    # Old policy has Go=Success=1/2. Its return is 1/4.
    trajectories = [('Stop', 1 - x, 0.0, -0.25),
                    ('Go,Success', x * u, 1.0, 0.25 + 0.5),
                    ('Go,Fail', x * (1 - u), 0.0, 0.25 - 0.5)]
    actual = sum(prob * reward for _, prob, reward, _ in trajectories)
    exact_gain = sum(prob * advantage_sum for _, prob, _, advantage_sum in trajectories)
    root_term = x * 0.25 + (1 - x) * -0.25
    old_occupancy_second_term = 0.5 * (u * 0.5 + (1 - u) * -0.5)
    surrogate = 0.25 + root_term + old_occupancy_second_term
    return {'trajectories': trajectories, 'old_return': 0.25, 'new_return': actual,
            'performance_difference_gain': exact_gain, 'surrogate_return': surrogate,
            'new_minus_surrogate': actual - surrogate,
            'cross_term': (x - 0.5) * (u - 0.5)}


def main():
    for x, u in [(0.5, 0.5), (0.8, 0.8), (0.9, 0.2)]:
        print('Go / Success probabilities:', x, u)
        print(tree(x, u))
    print('Action reweighting at the second state does not reweight the chance of reaching it.')
    print('All quantities are exact finite sums up to floating-point arithmetic; no policy is fitted.')


if __name__ == '__main__':
    main()
