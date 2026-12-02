"""Metrics on labeled synthetic fixtures; no model, selector oracle, or API calls."""
from math import comb


def ratio_or_none(numerator, denominator):
    return numerator / denominator if denominator else None


def verifier_metrics(tp, fp, fn, tn):
    counts = (tp, fp, fn, tn)
    if any(not isinstance(x, int) or isinstance(x, bool) or x < 0 for x in counts):
        raise ValueError('Confusion counts must be nonnegative integers')
    return {'precision': ratio_or_none(tp, tp + fp),
            'recall': ratio_or_none(tp, tp + fn),
            'false_positive_rate': ratio_or_none(fp, fp + tn)}


def pass_at_k(n, c, k):
    if any(not isinstance(x, int) or isinstance(x, bool) for x in (n, c, k)):
        raise ValueError('Integer sample counts required')
    if not 0 <= c <= n or not 1 <= k <= n:
        raise ValueError('Require 0<=c<=n and 1<=k<=n')
    return 1.0 if n - c < k else 1 - comb(n - c, k) / comb(n, k)


def report(labels_by_problem, selected_indices, k):
    if not labels_by_problem or len(labels_by_problem) != len(selected_indices):
        raise ValueError('Need labels and one selector decision per problem')
    values, chosen = [], []
    for labels, index in zip(labels_by_problem, selected_indices):
        if any(value not in (0, 1) for value in labels):
            raise ValueError('Binary independent audit labels required')
        if not isinstance(index, int) or isinstance(index, bool) or not 0 <= index < len(labels):
            raise ValueError('Invalid selected index')
        values.append(pass_at_k(len(labels), sum(labels), k))
        chosen.append(labels[index])
    return {'mean_pass_at_k': sum(values) / len(values),
            'selected_accuracy': sum(chosen) / len(chosen)}


def main():
    print('verifier audit', verifier_metrics(90, 45, 10, 855))
    labels = [[1, 0, 0, 0], [0, 0, 0, 0]]
    for k in (1, 2, 4):
        print('k', k, report(labels, [3, 3], k))
    print('Selector decisions are fixtures, not chosen using gold labels.')
    print('No confidence intervals or training-seed claims follow from these two toy problems.')


if __name__ == '__main__':
    main()
