"""Selection and DPO-margin fixtures, not model training or oracle deployment."""
from math import isfinite


def select_by_score(candidates):
    if not candidates or any(not isfinite(c['score']) for c in candidates):
        raise ValueError('Nonempty candidates with finite scores required')
    # First candidate wins ties. Independent audit labels are NOT used for selection.
    return max(range(len(candidates)), key=lambda i: (candidates[i]['score'], -i))


def independent_any_success(probability, attempts):
    if not 0 <= probability <= 1 or not isinstance(attempts, int) or isinstance(attempts, bool) or attempts < 1:
        raise ValueError('Probability and positive integer attempts required')
    return 1 - (1 - probability) ** attempts


def dpo_margin(policy_logs, reference_logs, beta):
    if len(policy_logs) != 2 or len(reference_logs) != 2:
        raise ValueError('Chosen/rejected log-probability pairs required')
    if any(not isfinite(v) or v > 0 for v in [*policy_logs, *reference_logs]):
        raise ValueError('Finite nonpositive sequence log-probabilities required')
    if not isfinite(beta) or beta <= 0:
        raise ValueError('Finite beta>0 required')
    return beta * ((policy_logs[0] - reference_logs[0]) - (policy_logs[1] - reference_logs[1]))


def main():
    candidates = [{'score': score, 'audit_correct': correct, 'tokens': tokens}
                  for score, correct, tokens in zip([3, 2, 1, 0], [0, 1, 0, 0], [10, 12, 8, 9])]
    chosen = select_by_score(candidates)
    print('selected index', chosen, 'independent audit correctness', candidates[chosen]['audit_correct'])
    print('oracle existence only', any(c['audit_correct'] for c in candidates))
    print('generated tokens', sum(c['tokens'] for c in candidates), 'scorer calls', len(candidates))
    print('four iid attempts at p=.2', independent_any_success(0.2, 4))
    for policy_logs in ([-2.0, -4.0], [-3.0, -6.0]):
        print('policy logs', policy_logs, 'DPO margin', dpo_margin(policy_logs, [-3.0, -2.0], 0.1))
    print('A better training margin is not a substitute for evaluating generated policy outputs.')


if __name__ == '__main__':
    main()
