"""RM1: scalar-head arithmetic; no transformer or autograd is executed."""
from math import exp, isfinite, log1p


def last_valid(values, mask):
    if len(values) != len(mask) or any(v not in (0, 1) for v in mask):
        raise ValueError('Use equal-length values and a binary attention mask.')
    indices = [i for i, keep in enumerate(mask) if keep]
    if not indices or any(not isfinite(v) for v in values):
        raise ValueError('Require finite hidden values and at least one valid token.')
    return values[indices[-1]]


def head_pair(w, bias, h_w, h_l):
    if not all(isfinite(v) for v in (w, bias, h_w, h_l)):
        raise ValueError('Finite scalar coordinates required.')
    scores = (w*h_w+bias, w*h_l+bias)
    gap = scores[0]-scores[1]
    coefficient = 1/(1+exp(gap)) if gap <= 0 else exp(-gap)/(1+exp(-gap))
    loss = max(-gap, 0)+log1p(exp(-abs(gap)))
    return scores, loss, -coefficient*(h_w-h_l), 0.0


def centering(midpoints, alpha):
    if not midpoints or alpha < 0 or not all(isfinite(v) for v in (*midpoints, alpha)):
        raise ValueError('Nonempty finite midpoints and nonnegative alpha required.')
    pair_sum_penalty = sum(4*alpha*m*m for m in midpoints)/len(midpoints)
    global_mean_penalty = alpha*(sum(midpoints)/len(midpoints))**2
    return pair_sum_penalty, global_mean_penalty


def main():
    print('right padded:', last_valid([2, 3, 99, 99], [1, 1, 0, 0]))
    print('left padded:', last_valid([99, 99, 2, 3], [0, 0, 1, 1]))
    print('scores/loss/dw/db:', head_pair(0, 7, 2, 1))
    print('pair-sum versus global-mean penalties:', centering([1, -1], 0.1))
    # Fixed hidden states isolate indexing/head math; no full-model invariance is claimed.


if __name__ == '__main__':
    main()
