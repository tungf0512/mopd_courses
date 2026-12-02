"""Finite expectations for KL values and different computational graphs; no autodiff."""
from math import expm1, isclose, isfinite, log


def positive_probabilities(values):
    if not values or any(not isfinite(v) or v <= 0 for v in values) or not isclose(sum(values), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError('Strictly positive normalized finite distributions required')


def value_and_gradients(actor, reference, behavior):
    for values in [actor, reference, behavior]:
        positive_probabilities(values)
    if len({len(actor), len(reference), len(behavior)}) != 1:
        raise ValueError('Aligned event spaces required')
    ell = [log(p) - log(q) for p, q in zip(actor, reference)]
    k3 = [expm1(-v) + v for v in ell]
    dk3 = [1 - q / p for p, q in zip(actor, reference)]
    weights = [p / mu for p, mu in zip(actor, behavior)]
    def expectation(values, distribution):
        return sum(p * v for p, v in zip(distribution, values))
    def score_gradient(coefficients, distribution):
        return [sum(distribution[i] * coefficients[i] * (float(i == j) - actor[j])
                    for i in range(len(actor))) for j in range(len(actor))]
    return {
        'kl_actor_reference': expectation(ell, actor),
        'k1_value_under_actor': expectation(ell, actor),
        'k2_value_under_actor': expectation([v * v / 2 for v in ell], actor),
        'k3_value_under_actor': expectation(k3, actor),
        'k3_value_under_behavior': expectation(k3, behavior),
        'importance_weighted_k3_value': expectation([w * k for w, k in zip(weights, k3)], behavior),
        'exact_reverse_kl_logits_gradient': score_gradient(ell, actor),
        'direct_k1_on_frozen_behavior': score_gradient([1.0] * len(actor), behavior),
        'direct_k3_on_frozen_behavior': score_gradient(dk3, behavior),
        'weighted_k3_both_paths': score_gradient([w * (k + d) for w, k, d in zip(weights, k3, dk3)], behavior),
        'weighted_k3_weight_detached': score_gradient([w * d for w, d in zip(weights, dk3)], behavior),
        'weighted_k3_integrand_detached': score_gradient([w * k for w, k in zip(weights, k3)], behavior),
    }


def main():
    for actor, behavior in [([0.5, 0.5], [0.5, 0.5]), ([0.6, 0.4], [0.5, 0.5])]:
        print('actor / frozen behavior:', actor, behavior)
        for name, value in value_and_gradients(actor, [0.8, 0.2], behavior).items():
            print(name, value)
    print('Every prefix is fixed. Action reweighting here does not correct sequence occupancy.')
    print('These are analytic finite expectations, not measured autograd or training outputs.')


if __name__ == '__main__':
    main()
