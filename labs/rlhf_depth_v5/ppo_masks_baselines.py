"""HF4: masks, denominators and exact IID batch-baseline expectation; no autograd."""
from itertools import product
from math import fsum


def expected_gradients(p):
    raw = centered = loo = 0.
    for actions in product((0, 1), repeat=2):
        probability = 1.
        for a in actions:
            probability *= p if a else 1 - p
        rewards = list(actions)
        mean = fsum(rewards) / 2
        scores = [a - p for a in actions]
        raw += probability * fsum(r * s for r, s in zip(rewards, scores, strict=True)) / 2
        centered += probability * fsum((r - mean) * s for r, s in zip(rewards, scores, strict=True)) / 2
        loo += probability * fsum((rewards[i] - rewards[1 - i]) * scores[i] for i in (0, 1)) / 2
    return raw, centered, loo


if __name__ == '__main__':
    reward, gamma, next_value, value = 1., .9, 4., .5
    bootstrap, trace = 1., 0.  # timeout segment boundary, next buffer row resets
    target = reward + gamma * bootstrap * next_value
    delta = target - value
    unrelated_next_advantage = 100.
    advantage = delta + gamma * .95 * trace * unrelated_next_advantage
    print('target / delta / advantage without cross-episode spill:', target, delta, advantage)
    print('true terminal target:', reward)
    print('raw / self-centered / leave-one-out expected gradients, B=2,p=.5:', expected_gradients(.5))
    print('token mean / sequence mean:', (2 * .5 + 8 * 1.) / 10, (.5 + 1.) / 2)
    print('The IID bandit identity is not a universal claim about group-normalized PPO.')
