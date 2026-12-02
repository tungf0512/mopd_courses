"""Two valid action tokens ending at a true terminal. No model or autograd here."""
from math import isfinite


def reward_with_kl(sampled_log_ratios, task_score, beta):
    if not sampled_log_ratios or not all(isfinite(k) for k in sampled_log_ratios):
        raise ValueError('Nonempty finite sampled log-ratios required')
    if not isfinite(task_score) or not isfinite(beta) or beta < 0:
        raise ValueError('Finite task score and nonnegative beta required')
    rewards = [-beta * k for k in sampled_log_ratios]
    rewards[-1] += task_score
    return rewards


def terminal_gae(rewards, values, gamma=1.0, lam=1.0):
    # All supplied entries are valid actions of one episode ending at a true terminal.
    if not rewards or len(rewards) != len(values):
        raise ValueError('Aligned nonempty rewards and values required')
    if not 0 <= gamma <= 1 or not 0 <= lam <= 1:
        raise ValueError('gamma and lambda must be in [0,1]')
    if not all(isfinite(v) for v in [*rewards, *values]):
        raise ValueError('Finite rewards and values required')
    advantages = [0.0] * len(rewards)
    next_advantage = next_value = 0.0
    for index in range(len(rewards) - 1, -1, -1):
        delta = rewards[index] + gamma * next_value - values[index]
        advantages[index] = delta + gamma * lam * next_advantage
        next_advantage, next_value = advantages[index], values[index]
    targets = [v + a for v, a in zip(values, advantages)]
    return advantages, targets


def actor_and_value_loss(ratios, advantages, predictions, targets, epsilon=0.2):
    n = len(ratios)
    if not n or any(len(row) != n for row in [advantages, predictions, targets]):
        raise ValueError('Aligned nonempty arrays required')
    if not isfinite(epsilon) or not 0 <= epsilon < 1:
        raise ValueError('epsilon must be in [0,1)')
    if not all(isfinite(v) for row in [ratios, advantages, predictions, targets] for v in row):
        raise ValueError('Finite scalar fixtures required')
    if any(r <= 0 for r in ratios):
        raise ValueError('Ratios must be positive')
    surrogate = [min(r * a, min(max(r, 1 - epsilon), 1 + epsilon) * a)
                 for r, a in zip(ratios, advantages)]
    return {'actor_loss': -sum(surrogate) / n,
            'half_mean_value_error': sum((v - t) ** 2 for v, t in zip(predictions, targets)) / (2 * n)}


def main():
    rewards, values = reward_with_kl([0.2, -0.1], 1.0, 0.5), [0.4, 0.6]
    for lam in (1.0, 0.8):
        advantages, targets = terminal_gae(rewards, values, lam=lam)
        print('lambda', lam, 'rewards', rewards, 'advantages', advantages, 'targets', targets)
        print(actor_and_value_loss([1.1, 0.9], advantages, values, targets))
    print('Ratios compare current actor with behavior, not reference. Targets are fixed scalar fixtures.')
    print('Padding, truncation and multi-episode batches require additional explicit masks/protocols.')


if __name__ == '__main__':
    main()
