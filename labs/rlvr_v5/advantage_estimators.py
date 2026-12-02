"""One-batch arithmetic only. No clipped loss, optimizer, KL or model training."""
from math import isfinite, sqrt


def compare(rewards, greedy_reward, epsilon=0.0):
    values = [float(value) for value in rewards]
    if len(values) < 2 or not all(isfinite(value) for value in values):
        raise ValueError('At least two finite rewards are required')
    if not isfinite(greedy_reward) or not isfinite(epsilon) or epsilon < 0:
        raise ValueError('Finite greedy reward and nonnegative epsilon required')
    size = len(values)
    mean = sum(values) / size
    centered = [value - mean for value in values]
    std = sqrt(sum(value ** 2 for value in centered) / size)  # population convention
    denominator = std + epsilon
    return {
        'centered': centered,
        'rloo': [size / (size - 1) * value for value in centered],
        'grpo_population_std': ([value / denominator for value in centered]
                                if denominator else [0.0] * size),
        'remax_detached_greedy': [value - greedy_reward for value in values],
        'population_std': std,
        'zero_variance_policy': 'centered advantages are zero; no KL/entropy term here'}


def main():
    for rewards in ([1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 1]):
        for greedy in (0, 1):
            print('rewards', rewards, 'greedy reward', greedy, compare(rewards, greedy))
    print('Question: which equivalence fails after random group-std normalization?')


if __name__ == '__main__':
    main()
