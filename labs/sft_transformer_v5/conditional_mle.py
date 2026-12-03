"""SF1: supervised CE, explicit target shift and a context-gradient fixture."""
from math import exp, isfinite, log, log1p


def ce_gradient(logits, target):
    if not logits or type(target) is not int or not 0 <= target < len(logits):
        raise ValueError('Nonempty logits and a valid target index required.')
    if not all(isfinite(z) for z in logits):
        raise ValueError('Finite logits required.')
    anchor = max(logits)
    masses = [exp(z-anchor) for z in logits]
    denominator = sum(masses)
    p = [v/denominator for v in masses]
    loss = anchor+log(denominator)-logits[target]
    return loss, [pj-(j == target) for j, pj in enumerate(p)]


def shifted_targets(ids, raw_mask):
    if len(ids) != len(raw_mask) or len(ids) < 2 or any(v not in (0, 1) for v in raw_mask):
        raise ValueError('Matched sequence/mask with at least two tokens required.')
    return ids[:-1], ids[1:], raw_mask[1:]


def context_gradient(context, weight):
    if not all(isfinite(v) for v in (context, weight)):
        raise ValueError('Finite scalar coordinates required.')
    z = weight*context
    coefficient = 1/(1+exp(z)) if z <= 0 else exp(-z)/(1+exp(-z))
    loss = max(-z, 0)+log1p(exp(-abs(z)))
    return loss, -weight*coefficient


def main():
    print('CE and logit derivative:', ce_gradient([0, log(2), 0], 1))
    print('inputs / targets / target mask:', shifted_targets([0, 1, 2, 3], [0, 0, 1, 1]))
    print('no direct prompt loss, but answer depends on context:', context_gradient(1, 1))
    # Token IDs are observed constants; this does not differentiate through discrete sampling.


if __name__ == '__main__':
    main()
