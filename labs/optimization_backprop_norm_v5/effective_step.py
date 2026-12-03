"""OP3: arithmetic for denominators/clipping/scaling, not AMP or DDP execution."""
from math import isfinite, sqrt


def clip(vector, threshold):
    if not vector or threshold <= 0 or not all(isfinite(x) for x in (*vector, threshold)):
        raise ValueError('Finite vector and positive threshold required.')
    norm = sqrt(sum(x*x for x in vector))
    factor = min(1, threshold/norm) if norm else 1
    return [factor*x for x in vector]


def main():
    counts, means = [1, 3], [2, 6]
    total = sum(counts)
    print('global-count mean / mean of local means:', sum(n*g for n, g in zip(counts, means))/total, sum(means)/len(means))
    g1, g2 = [3, 0], [0, 4]
    mean = [(a+b)/2 for a, b in zip(g1, g2)]
    micro_clipped = [(a+b)/2 for a, b in zip(clip(g1, 1), clip(g2, 1))]
    print('clip after mean / mean after micro clips:', clip(mean, 1), micro_clipped)
    gradient, scale = [3, 4], 8
    print('unscale then clip:', clip(gradient, 1))
    print('clip scaled then unscale:', [x/scale for x in clip([scale*g for g in gradient], 1)])
    ranks = 2
    local_numerators = [n*g for n, g in zip(counts, means)]
    print('DDP average of corrected local numerators:', sum(ranks*s/total for s in local_numerators)/ranks)
    print('8 microsteps with accumulation4: micro clock / update clock:', 8, 8//4)


if __name__ == '__main__':
    main()
