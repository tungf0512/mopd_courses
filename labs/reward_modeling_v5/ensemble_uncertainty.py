"""RM3: exact finite-mixture quantities, not a Bayesian posterior certification."""
from math import exp, isfinite, log, log1p


def sigmoid(x):
    if not isfinite(x):
        raise ValueError('Finite logit required.')
    e = exp(-abs(x))
    return 1/(1+e) if x >= 0 else e/(1+e)


def entropy(p):
    if not isfinite(p) or not 0 <= p <= 1:
        raise ValueError('Probability must be in [0,1].')
    return -(p*log(p) if p else 0)-((1-p)*log1p(-p) if p < 1 else 0)


def uncertainty(probabilities):
    p = tuple(probabilities)
    if not p:
        raise ValueError('At least one member required.')
    conditional = sum(map(entropy, p))/len(p)
    predictive = entropy(sum(p)/len(p))
    return predictive, conditional, predictive-conditional


def risk_coverage(confidence, correct, count):
    if len(confidence) != len(correct) or not 1 <= count <= len(correct):
        raise ValueError('Use matched nonempty vectors and a valid selected count.')
    if any(c not in (0, 1) for c in correct) or any(not 0 <= c <= 1 for c in confidence):
        raise ValueError('Binary correctness and probability confidence required.')
    selected = sorted(range(len(correct)), key=lambda i: confidence[i], reverse=True)[:count]
    return count/len(correct), sum(1-correct[i] for i in selected)/count


def main():
    for p in ([0.5, 0.5], [0.9, 0.1], [0.99, 0.99]):
        print('members / H_predictive, H_conditional, I:', p, uncertainty(p))
    print('probability mean / sigmoid mean:', (sigmoid(4)+sigmoid(0))/2, sigmoid(2))
    print('gauge-shifted models:', sigmoid(2-1), sigmoid(102-101))
    t = log(9)/log(4)
    print('temperature / calibrated probability:', t, sigmoid(log(9)/t))
    for n in (1, 2, 4):
        print('coverage/risk:', risk_coverage([0.99, 0.95, 0.6, 0.55], [0, 1, 1, 1], n))


if __name__ == '__main__':
    main()
