"""Finite teaching fixtures; no framework, sampler or model training.

Reward inputs are log-probabilities for the SAME sampled event and prefix.
This illustrates the paper's reward rule, not its full Verl implementation.
"""
import math


def binary_reward(log_teacher, log_student):
    if not all(math.isfinite(v) for v in (log_teacher, log_student)):
        raise ValueError('Require finite log-probabilities')
    return (log_teacher > log_student) - (log_teacher < log_student)


def consensus_reward(log_ratios, domain, epsilon):
    if not log_ratios or not 0 <= domain < len(log_ratios):
        raise ValueError('Require teachers and a valid domain index')
    if not math.isfinite(epsilon) or epsilon < 0:
        raise ValueError('epsilon must be finite and nonnegative')
    if not all(math.isfinite(v) for v in log_ratios):
        raise ValueError('Require finite log-ratios')
    if all(v > 0 for v in log_ratios):
        return 1
    if all(v < 0 for v in log_ratios):
        return -1
    others = [v for i, v in enumerate(log_ratios) if i != domain]
    if log_ratios[domain] > 0 and all(v > -epsilon for v in others):
        return 1
    if log_ratios[domain] < 0 and all(v < epsilon for v in others):
        return -1
    return 0


def score_direction(probabilities, rewards):
    """Exact expected r*grad_logits(log p), with fixed rewards and prefix."""
    if len(probabilities) != len(rewards) or not probabilities:
        raise ValueError('Require matched nonempty vectors')
    if not all(math.isfinite(p) and p > 0 for p in probabilities):
        raise ValueError('Require strictly positive finite PMF')
    if not math.isclose(sum(probabilities), 1, rel_tol=0, abs_tol=1e-12):
        raise ValueError('PMF must sum to one')
    if not all(math.isfinite(r) for r in rewards):
        raise ValueError('Rewards must be finite')
    mean = sum(p*r for p, r in zip(probabilities, rewards))
    return [p*(r-mean) for p, r in zip(probabilities, rewards)]


def masked_reward_mean(rewards, response_mask):
    """Mean over valid response tokens INCLUDING those whose reward is zero.

    Illustrates only the denominator; this is not a differentiable policy loss.
    """
    if len(rewards) != len(response_mask) or any(m not in (0, 1) for m in response_mask):
        raise ValueError('Require matching binary mask')
    if not all(math.isfinite(r) for r in rewards):
        raise ValueError('Rewards must be finite')
    count = sum(response_mask)
    if count == 0:
        raise ValueError('Empty response: handle explicitly')
    return sum(r*m for r, m in zip(rewards, response_mask))/count




def disagreement_groups(log_ratios, epsilon):
    """Classify token POSITIONS (not a vocabulary distribution) into A/B/C."""
    if not math.isfinite(epsilon) or epsilon < 0:
        raise ValueError('epsilon must be finite and nonnegative')
    if not all(math.isfinite(v) for v in log_ratios):
        raise ValueError('Require finite log-ratios')
    return ['A' if v > epsilon else 'C' if v < -epsilon else 'B'
            for v in log_ratios]


def probability_tangent(probabilities, logit_direction):
    """Softmax Jacobian times a logit direction; not a finite optimizer step."""
    # Same algebra as a score expectation; inputs here are logit displacements.
    return score_direction(probabilities, logit_direction)


def microbatch_token_weights(valid_counts, sequence_counts):
    """Per-token weights from sequence-weighted microbatch token means.

    Assumes these microbatches cover the configured local minibatch exactly.
    No distributed reduction, epsilon denominator, or framework is simulated.
    """
    if not valid_counts or len(valid_counts) != len(sequence_counts):
        raise ValueError('Require paired nonempty microbatch counts')
    if not all(isinstance(n, int) and not isinstance(n, bool) and n > 0
               for n in [*valid_counts, *sequence_counts]):
        raise ValueError('Require positive integer counts')
    total_sequences = sum(sequence_counts)
    return [n_seq/(total_sequences*n_tokens)
            for n_tokens, n_seq in zip(valid_counts, sequence_counts)]


if __name__ == '__main__':
    p, q = [.6, .3, .1], [.2, .3, .5]
    log_ratios = [math.log(t)-math.log(s) for s, t in zip(p, q)]
    rewards = [binary_reward(math.log(t), math.log(s)) for s, t in zip(p, q)]
    print('log ratios:', log_ratios)
    print('binary rewards:', rewards)
    print('binary direction:', score_direction(p, rewards))
    print('KL direction:', score_direction(p, log_ratios))
    for case in ([.9, -.2, .1], [.9, -1., .1], [-.9, .2, -.1], [-.9, 1., -.1]):
        print('consensus:', case, consensus_reward(case, domain=0, epsilon=.8))
    print('valid-token mean:', masked_reward_mean([1, 0, 0, 0], [1, 1, 1, 1]))

    print('probability tangent:', probability_tangent(p, score_direction(p, rewards)))
    print('groups:', disagreement_groups([1.2, .9, .1, -.1, -.9, -1.2], .8))
    print('microbatch token weights:', microbatch_token_weights([2, 8], [1, 1]))
