"""TK3: fixed-vocabulary finite DP; no tokenizer/LM training or text marginalizer."""
from math import isclose, isfinite, log


def unigram_dp(text, piece_probabilities):
    q = piece_probabilities
    if not q or '' in q or any(not isfinite(v) or v <= 0 for v in q.values()):
        raise ValueError('Nonempty pieces and finite positive weights required.')
    if not isclose(sum(q.values()), 1.0, abs_tol=1e-12):
        raise ValueError('The declared piece probabilities must sum to one.')
    evidence, best, paths = [0.0]*(len(text)+1), [0.0]*(len(text)+1), [None]*(len(text)+1)
    evidence[0], best[0], paths[0] = 1.0, 1.0, []
    for end in range(1, len(text)+1):
        for piece, probability in q.items():
            start = end-len(piece)
            if start < 0 or text[start:end] != piece:
                continue
            evidence[end] += evidence[start]*probability
            candidate = best[start]*probability
            if candidate > best[end]:
                best[end], paths[end] = candidate, paths[start]+[piece]
    if evidence[-1] == 0:
        raise ValueError('No supported segmentation for this input.')
    return evidence[-1], best[-1], paths[-1]


def bits_per_byte(nll_nats, byte_count):
    if not isfinite(nll_nats) or nll_nats < 0 or type(byte_count) is not int or byte_count <= 0:
        raise ValueError('Finite nonnegative NLL and positive byte count required.')
    return nll_nats/(byte_count*log(2))


def main():
    evidence, best, path = unigram_dp('ab', {'a': 0.45, 'b': 0.45, 'ab': 0.10})
    print('evidence / Viterbi weight / path / posterior:', evidence, best, path, best/evidence)
    print('canonical path NLL / marginal toy text NLL:', -log(0.3), -log(0.3+0.2))
    print('canonical scoring bits/byte:', bits_per_byte(10.0, 20))
    # Direct products are for tiny fixtures only; long-string implementations need stable log-space DP.


if __name__ == '__main__':
    main()
