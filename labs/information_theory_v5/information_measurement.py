"""IT9: enumerate all n2 fair-coin samples and analytic records,no Monte Carlo."""
from math import exp, log, log2


def entropy(probabilities, logarithm=log):
    return -sum(p * logarithm(p) for p in probabilities if p > 0)


def log_softmax(logits):
    maximum = max(logits)
    normalizer = maximum + log(sum(exp(x - maximum) for x in logits))
    return [x - normalizer for x in logits]


def main():
    sample_pairs = [(a, b) for a in [0, 1] for b in [0, 1]]
    plugin_values = []
    for pair in sample_pairs:
        probability = pair.count(1) / 2
        plugin_values.append(entropy([probability, 1 - probability], log2))
    print('all pair plug-in entropies / exact expectation bits:', plugin_values, sum(plugin_values) / 4)
    members = [[1, 0], [0, 1]]
    mean_conditional = sum(entropy(p) for p in members) / 2
    print('mean conditional entropy / mixture entropy:', mean_conditional, entropy([.5, .5]))
    print('stable log-softmax for [0,-1000]:', log_softmax([0, -1000]))
    batch, time, vocabulary, total_kl = 2, 3, 4, 6
    print('sum / batchmean / elementmean / all-valid-token mean:', total_kl,
          total_kl / batch, total_kl / (batch * time * vocabulary), total_kl / (batch * time))
    p = [.8, .2]
    for direction in [[1, 0], [0, 1]]:
        expected_logp = sum(x * log(x) for x in p)
        expected_direction = sum(x * d for x, d in zip(p, direction))
        covariance = sum(x * (log(x) - expected_logp) * (d - expected_direction)
                         for x, d in zip(p, direction))
        print('logit direction / first-order entropy rate:', direction, -covariance)
    print('No sampler,KLDivLoss call,autograd or optimizer is executed.')


if __name__ == '__main__':
    main()
