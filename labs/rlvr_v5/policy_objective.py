"""Exact two-action analysis, not LLM training. Standard library only."""
from math import exp, isfinite


def analysis(logit, baseline=0.0):
    if not isfinite(logit) or not isfinite(baseline):
        raise ValueError('Finite inputs required')
    # Stable sigmoid; p is the probability of the correct action.
    p = 1 / (1 + exp(-logit)) if logit >= 0 else exp(logit) / (1 + exp(logit))
    rows = [(p, 1.0, 1 - p), (1 - p, 0.0, -p)]
    gradient = sum(prob * (reward - baseline) * score for prob, reward, score in rows)
    return {'reward': p, 'gradient': gradient, 'analytic_gradient': p * (1 - p)}


def independent_success(p, k):
    if not 0 <= p <= 1 or not isinstance(k, int) or isinstance(k, bool) or k < 1:
        raise ValueError('Require probability p and positive integer k')
    return 1 - (1 - p) ** k


def main():
    from math import log
    z = log(0.2 / 0.8)
    for baseline in (0.0, 0.5, 1.0):
        print('fixed baseline', baseline, analysis(z, baseline))
    print('four independent attempts', independent_success(0.2, 4))
    print('Interpretation: exact finite enumeration; no model trained or sampled.')


if __name__ == '__main__':
    main()
