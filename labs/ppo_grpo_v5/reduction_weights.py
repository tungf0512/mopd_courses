"""Loss denominators and a length-dependent baseline counterexample; no DDP/training."""
from math import isfinite


def reductions(valid_token_rows, fixed_budget):
    if not valid_token_rows or any(not row for row in valid_token_rows):
        raise ValueError('Each response must have at least one valid action')
    if not isinstance(fixed_budget, int) or fixed_budget <= 0 or any(len(row) > fixed_budget for row in valid_token_rows):
        raise ValueError('Positive fixed budget covering each response required')
    if any(not isfinite(v) for row in valid_token_rows for v in row):
        raise ValueError('Finite already-masked valid-token terms required')
    total = sum(sum(row) for row in valid_token_rows)
    size = len(valid_token_rows)
    return {'response_mean': sum(sum(row) / len(row) for row in valid_token_rows) / size,
            'global_token_mean': total / sum(map(len, valid_token_rows)),
            'sequence_sum_mean': total / size,
            'fixed_budget_mean': total / (size * fixed_budget)}


def length_baseline_gradient(p, baseline, normalize_length):
    if not isfinite(p) or not 0 < p < 1 or not isfinite(baseline):
        raise ValueError('Interior probability and finite baseline required')
    # One categorical draw selects complete response A or B.
    rows = [(p, 1.0, 1, 1 - p), (1 - p, 0.0, 2, -p)]
    return sum(probability * (reward - baseline) * score / (length if normalize_length else 1)
               for probability, reward, length, score in rows)


def main():
    print('same valid-token fixture:', reductions([[2.0], [0.0, 0.0, 0.0]], 4))
    numerators, denominators = [2.0, 0.0], [1, 3]
    print('wrong equal mean of rank means:', sum(s / d for s, d in zip(numerators, denominators)) / 2)
    print('global mean:', sum(numerators) / sum(denominators))
    print('local objectives if gradient reducer averages over W=2 ranks:',
          [2 * s / sum(denominators) for s in numerators])
    for baseline in [0.0, 0.5]:
        print('baseline:', baseline,
              'sequence-score gradient:', length_baseline_gradient(0.5, baseline, False),
              'length-normalized gradient:', length_baseline_gradient(0.5, baseline, True))
    print('Counts and masks are fixed inputs here. No framework reduction or optimizer is executed.')


if __name__ == '__main__':
    main()
