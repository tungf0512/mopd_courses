"""SP2: length normalization, masks, and shared-score cancellation."""
from math import exp, isfinite, log


def completion_scores(logps, valid):
    logps, valid = tuple(logps), tuple(valid)
    if len(logps) != len(valid) or any(type(v) is not bool for v in valid):
        raise ValueError('Give equal-sized score and boolean-mask vectors.')
    values = [s for s, keep in zip(logps, valid) if keep]
    if not values or any(not isfinite(s) or s > 0 for s in values):
        raise ValueError('Require at least one finite valid log-probability <= 0.')
    return sum(values), sum(values)/len(values), len(values)


def shared_prefix_gap(shared, chosen_rest, rejected_rest):
    # Same shared summand; complete response lengths are 3 and 2.
    return (shared+chosen_rest)/3 - (shared+rejected_rest)/2


def main():
    w = completion_scores([log(0.4), log(0.9)], [True, True])
    l = completion_scores([log(0.5)], [True])
    print('sum, mean, count:', w, l)
    print('joint probabilities:', exp(w[0]), exp(l[0]))
    print('geometric per-token probabilities:', exp(w[1]), exp(l[1]))
    for h in (-1.0, -2.0):
        print('shared summand, mean gap:', h, shared_prefix_gap(h, -3.0, -2.0))
    print('masked score:', completion_scores([-9.0, -1.0, -2.0, -8.0], [False, True, True, False]))
    # Supply causally shifted completion log-probs; no tokenizer/model is emulated here.
    # Keep shared tokens in conditioning history even if their summed gradient cancels elsewhere.


if __name__ == '__main__':
    main()
