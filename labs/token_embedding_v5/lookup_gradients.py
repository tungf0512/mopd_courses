"""EM1: gather/scatter and dense head gradients, without model/autograd execution."""
from math import exp, isfinite


def scatter_gradient(ids, upstream, vocab_size):
    if len(ids) != len(upstream) or not upstream or not upstream[0]:
        raise ValueError('Matching nonempty ID/gradient rows required.')
    width = len(upstream[0])
    if any(type(i) is not int or not 0 <= i < vocab_size for i in ids):
        raise ValueError('IDs outside the declared vocabulary.')
    if any(len(row) != width or not all(isfinite(v) for v in row) for row in upstream):
        raise ValueError('Consistent finite gradient rows required.')
    result = [[0.0]*width for _ in range(vocab_size)]
    for i, row in zip(ids, upstream):
        result[i] = [a+b for a, b in zip(result[i], row)]
    return result


def head_gradients(logits, hidden, target):
    if not logits or not 0 <= target < len(logits) or not hidden:
        raise ValueError('Valid nonempty head dimensions and target required.')
    if not all(isfinite(v) for v in (*logits, *hidden)):
        raise ValueError('Finite inputs required.')
    anchor = max(logits)
    masses = [exp(z-anchor) for z in logits]
    p = [m/sum(masses) for m in masses]
    return p, [[(pj-(j == target))*h for h in hidden] for j, pj in enumerate(p)]


def main():
    print('repeated-ID scatter:', scatter_gradient([2, 2], [[1, 0], [0, 2]], 3))
    print('full softmax head probabilities/row gradients:', head_gradients([0, 0, 0], [1, 2], 1))
    table, ids, order = [[1, 0], [0, 1], [2, 3]], [2, 0, 2], [2, 0, 1]
    inverse = {old: new for new, old in enumerate(order)}
    reordered = [table[old] for old in order]
    print('same lookup after consistent ID permutation:', [table[i] for i in ids], [reordered[inverse[i]] for i in ids])
    print('old token probability before/after a zero-logit row is appended:', 1/3, 1/4)
    # Output-head mapping, labels and special IDs must also follow a real vocabulary permutation.


if __name__ == '__main__':
    main()
