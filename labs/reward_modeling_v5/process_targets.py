"""RM6: step reductions, event bounds and continuation values on finite fixtures."""
from math import exp, isfinite, log


def probabilities(values):
    values = tuple(values)
    if not values or any(not isfinite(v) or not 0 <= v <= 1 for v in values):
        raise ValueError('Nonempty finite probabilities in [0,1] required.')
    return values


def reductions(scores):
    p = probabilities(scores)
    log_product = sum(log(v) for v in p) if all(v > 0 for v in p) else float('-inf')
    return {'mean': sum(p)/len(p), 'minimum': min(p),
            'product': exp(log_product), 'log_product': log_product}


def marginal_intersection_bounds(marginals):
    p = probabilities(marginals)
    return max(0, sum(p)-(len(p)-1)), min(p)


def continuation_value(success_probability):
    p, = probabilities([success_probability])
    return p*1+(1-p)*0  # binary terminal reward, no other rewards/discount


def main():
    for p in ([0.99, 0.51], [0.7, 0.7], [0.9]*3, [0.8]):
        print('step scores / reductions:', p, reductions(p))
    print('intersection bounds for two 0.9 marginals:', marginal_intersection_bounds([0.9, 0.9]))
    print('same valid prefix, two continuation policies:', continuation_value(0.9), continuation_value(0.2))
    print('dense unit score can change with step count:', sum([1]*2), sum([1]*4))
    # Bounds concern actual marginals of common-universe events, not arbitrary uncalibrated PRM scores.


if __name__ == '__main__':
    main()
