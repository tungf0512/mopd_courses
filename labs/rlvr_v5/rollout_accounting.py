"""Analytic mixed-group probability and synthetic accounting. No rollout workers."""
from math import isfinite


def mixed_probability(p, group_size):
    if not isfinite(p) or not 0 <= p <= 1:
        raise ValueError('p must be a probability')
    if not isinstance(group_size, int) or isinstance(group_size, bool) or group_size < 2:
        raise ValueError('group_size must be an integer >=2')
    return max(0.0, 1 - p ** group_size - (1 - p) ** group_size)


def loss_reductions(token_losses):
    if not token_losses or any(not response for response in token_losses):
        raise ValueError('Each response needs at least one valid action token')
    if not all(isfinite(value) for response in token_losses for value in response):
        raise ValueError('Finite token losses required')
    response_mean = sum(sum(row) / len(row) for row in token_losses) / len(token_losses)
    token_mean = sum(map(sum, token_losses)) / sum(map(len, token_losses))
    return {'response_mean': response_mean, 'token_mean': token_mean}


def accounting(groups):
    # A group is retained iff it has both binary outcomes. All groups incur cost.
    generated = kept = checker_calls = accepted_groups = 0
    for group in groups:
        rewards, lengths = group['rewards'], group['lengths']
        if not rewards or len(rewards) != len(lengths) or any(r not in (0, 1) for r in rewards):
            raise ValueError('Aligned nonempty binary outcomes required')
        if any(not isinstance(n, int) or isinstance(n, bool) or n < 0 for n in lengths):
            raise ValueError('Token counts must be nonnegative integers')
        generated += sum(lengths)
        checker_calls += len(rewards)
        if 0 < sum(rewards) < len(rewards):
            kept += sum(lengths)
            accepted_groups += 1
    return dict(generated_tokens=generated, accepted_tokens=kept,
                checker_calls=checker_calls, accepted_groups=accepted_groups)


def main():
    for p in (0.0, 0.1, 0.5, 1.0):
        q = mixed_probability(p, 4)
        print(p, 'acceptance', q, 'expected groups for this fixed p', 1 / q if q else None)
    print(loss_reductions([[2, 2], [1, 1, 1, 1, 1, 1]]))
    print(accounting([{'rewards': [0, 0], 'lengths': [10, 12]},
                      {'rewards': [1, 0], 'lengths': [8, 11]}]))
    print('A real resampling loop also needs max_attempts and explicit partial-batch handling.')


if __name__ == '__main__':
    main()
