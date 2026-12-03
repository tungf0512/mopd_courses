"""EM3: supplied-vector pooling/contrastive/retrieval quantities; no sentence model."""
from math import exp, isfinite, log, sqrt


def masked_mean(rows, mask):
    if not rows or len(rows) != len(mask) or not rows[0] or any(v not in (0, 1) for v in mask):
        raise ValueError('Matching nonempty rows/binary mask required.')
    d = len(rows[0])
    if any(len(row) != d or not all(isfinite(v) for v in row) for row in rows) or sum(mask) == 0:
        raise ValueError('Finite equal-width rows and at least one valid position required.')
    return [sum(row[c]*m for row, m in zip(rows, mask))/sum(mask) for c in range(d)]


def normalize(vector):
    if not vector or not all(isfinite(v) for v in vector):
        raise ValueError('Finite nonempty vector required.')
    norm = sqrt(sum(v*v for v in vector))
    if not norm:
        raise ValueError('A zero vector cannot be L2-normalized.')
    return [v/norm for v in vector]


def contrastive(scores, positive, temperature):
    if not scores or not 0 <= positive < len(scores) or temperature <= 0:
        raise ValueError('Scores, valid positive index and positive temperature required.')
    if not all(isfinite(v) for v in (*scores, temperature)):
        raise ValueError('Finite score coordinates required.')
    logits = [s/temperature for s in scores]; anchor = max(logits)
    masses = [exp(z-anchor) for z in logits]; total = sum(masses)
    return anchor+log(total)-logits[positive], [(m/total-(j == positive))/temperature for j, m in enumerate(masses)]


def retrieval(ranked_ids, relevant, k):
    relevant = set(relevant)
    if not relevant or type(k) is not int or k <= 0 or len(ranked_ids) != len(set(ranked_ids)):
        raise ValueError('Nonempty relevance labels, positive k and unique ranked IDs required.')
    ranks = [i+1 for i, id in enumerate(ranked_ids) if id in relevant]
    hits = len(set(ranked_ids[:k]) & relevant)
    return {'reciprocal_rank': 1/ranks[0] if ranks else 0.0, 'recall_at_k': hits/len(relevant), 'hit_at_k': int(hits > 0)}


def main():
    print('masked pooling:', masked_mean([[2, 0], [0, 2], [100, 100]], [1, 1, 0]))
    a, b = normalize([1, 0]), normalize([2, 2])
    dot = sum(x*y for x, y in zip(a, b))
    print('unit-vector distance / 2-2cos:', sum((x-y)**2 for x, y in zip(a, b)), 2-2*dot)
    print('contrastive loss/score derivatives:', contrastive([1, 0], 0, 1))
    print('retrieval with three relevant items:', retrieval(['x', 'a', 'y', 'b', 'c'], {'a', 'b', 'c'}, 2))
    print('MRR of first relevant ranks 2 and 1:', (1/2+1)/2)


if __name__ == '__main__':
    main()
