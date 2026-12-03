"""Finite reward-to-policy map and its inverse; no model fitting or training."""
from math import exp, isclose, isfinite, log


def distribution(values):
    if not values or any(not isfinite(v) or v <= 0 for v in values) or not isclose(sum(values), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError('Positive normalized finite probabilities required')


def optimum(reference, rewards, beta):
    distribution(reference)
    if len(reference) != len(rewards) or any(not isfinite(r) for r in rewards) or not isfinite(beta) or beta <= 0:
        raise ValueError('Aligned finite rewards and beta>0 required')
    scores = [log(q) + r / beta for q, r in zip(reference, rewards)]
    if not all(isfinite(s) for s in scores):
        raise ValueError('Score overflow; fixture requires a finite numerical range')
    maximum = max(scores)
    log_z = maximum + log(sum(exp(s - maximum) for s in scores))
    log_policy = [s - log_z for s in scores]
    policy = [exp(s) for s in log_policy]
    implicit = [beta * (lp - log(q)) for lp, q in zip(log_policy, reference)]
    kl = sum(p * (lp - log(q)) for p, lp, q in zip(policy, log_policy, reference))
    expected_reward = sum(p * r for p, r in zip(policy, rewards))
    return {'policy': policy, 'log_policy': log_policy, 'log_partition': log_z,
            'implicit_rewards': implicit, 'raw_rewards_reconstructed': [r + beta * log_z for r in implicit],
            'expected_reward': expected_reward, 'kl_to_reference': kl,
            'objective': expected_reward - beta * kl, 'beta_log_partition': beta * log_z}


def main():
    reference, rewards = [0.8, 0.2], [0.0, log(4)]
    result = optimum(reference, rewards, 1.0)
    print('reference:', reference, 'raw rewards:', rewards)
    print(result)
    print('BT probability B beats A:', 4 / 5, 'generation probability B:', result['policy'][1])
    print('same reward class, offset +5:', optimum(reference, [r + 5 for r in rewards], 1.0)['policy'])
    print('uniform reference, same raw reward:', optimum([0.5, 0.5], rewards, 1.0)['policy'])
    print('Exact finite sums up to floating-point arithmetic; no reward network or policy is trained.')


if __name__ == '__main__':
    main()
