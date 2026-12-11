"""MT2: exact finite accounting, without sampling or training.

Fixed source lengths; all consumed tokens have equal weight unless stated.
"""


def normalize(values):
    if not values or any(x < 0 for x in values) or sum(values) <= 0:
        raise ValueError("Need nonnegative weights with positive total")
    total = sum(values)
    return [x / total for x in values]


def main():
    lengths = [1000, 100]
    document_probabilities = [0.5, 0.5]
    token_shares = normalize([q * length for q, length in
                              zip(document_probabilities, lengths)])
    target = [0.5, 0.5]
    inverse_length_sampler = normalize([weight / length for weight, length in
                                        zip(target, lengths)])
    print("Equal document sampler -> token shares:", token_shares)
    print("Equal token shares -> document sampler:", inverse_length_sampler)

    q = [0.8, 0.2]
    domain_losses = [2, 6]
    importance = [weight / prob for weight, prob in zip(target, q)]
    uncorrected = sum(prob * loss for prob, loss in zip(q, domain_losses))
    corrected = sum(prob * weight * loss for prob, weight, loss in
                    zip(q, importance, domain_losses))
    print("Uncorrected / corrected expectation:", uncorrected, corrected)
    print("Importance weights:", importance)

    unique_pool_tokens = [500, 100]
    consumed_budget = 600
    exposure = [consumed_budget * share / pool for share, pool in
                zip(target, unique_pool_tokens)]
    print("Effective exposure ratios:", exposure, "(not information gain)")
    print("Expected: token shares 10/11,1/11; sampler 1/11,10/11;")
    print("losses 2.8 / 4; exposure ratios 0.6 / 3.")


if __name__ == "__main__":
    main()
