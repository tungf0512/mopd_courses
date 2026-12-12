"""HF3: exact two-completion laws and score gradients, not PPO execution."""
from math import fsum, log


if __name__ == '__main__':
    policy, reference, rewards = [.4, .6], [.5, .5], [0., log(3.)]
    beta_nats = 1.
    kl_nats = fsum(p * log(p / q) for p, q in zip(policy, reference, strict=True))
    kl_bits, beta_bits = kl_nats / log(2.), beta_nats * log(2.)
    print('KL nats / bits:', kl_nats, kl_bits)
    print('same penalty with coefficients:', beta_nats * kl_nats, beta_bits * kl_bits)
    # d log pi(y)/d z for the Bernoulli logit z of completion B.
    score = [-policy[1], 1 - policy[1]]
    shaped = [r - beta_nats * log(p / q)
              for r, p, q in zip(rewards, policy, reference, strict=True)]
    full_grad = fsum(p * (value - beta_nats) * g
                    for p, value, g in zip(policy, shaped, score, strict=True))
    score_grad = fsum(p * value * g for p, value, g in zip(policy, shaped, score, strict=True))
    print('full objective / score-form gradient at supplied current policy:', full_grad, score_grad)
    print('constant-terminal-offset case:', [1. - .1, 1. - .1])
    print('per-token fee for lengths 2/5:', [1. - .1 * n for n in (2, 5)])
    print('Frozen rollout rewards only match this gradient locally under stated assumptions.')
