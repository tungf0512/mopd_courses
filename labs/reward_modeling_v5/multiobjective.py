"""RM5: explicit trade-offs and units; no weights are recommended for real users."""
from math import isfinite


def scalarize(vector, weights):
    if not vector or len(vector) != len(weights):
        raise ValueError('Matched nonempty objective/weight vectors required.')
    if not all(isfinite(v) for v in (*vector, *weights)) or any(w < 0 for w in weights):
        raise ValueError('Finite coordinates and nonnegative weights required.')
    return sum(v*w for v, w in zip(vector, weights))


def dominates(a, b):
    if not a or len(a) != len(b) or not all(isfinite(v) for v in (*a, *b)):
        raise ValueError('Matched finite objective vectors required.')
    return all(x >= y for x, y in zip(a, b)) and any(x > y for x, y in zip(a, b))


def head_reductions(observed_losses):
    if not observed_losses or any(not row for row in observed_losses):
        raise ValueError('Each head must have at least one observed label loss.')
    if not all(isfinite(v) and v >= 0 for row in observed_losses for v in row):
        raise ValueError('Nonnegative finite losses required.')
    cell_mean = sum(map(sum, observed_losses))/sum(map(len, observed_losses))
    equal_head = sum(sum(row)/len(row) for row in observed_losses)/len(observed_losses)
    return cell_mean, equal_head


def main():
    a, b, c = [0.9, 0.4], [0.6, 0.9], [0.4, 0.3]
    print('A dominates C / A dominates B:', dominates(a, c), dominates(a, b))
    for w in ([0.8, 0.2], [0.2, 0.8]):
        print('weights / A / B:', w, scalarize(a, w), scalarize(b, w))
    print('weight threshold for A:', 0.5/0.8)
    scaled_a, scaled_b = [0.9, 4.0], [0.6, 9.0]
    print('rescale without weight correction:', scalarize(scaled_a, [0.8, 0.2]), scalarize(scaled_b, [0.8, 0.2]))
    print('rescale with correction:', scalarize(scaled_a, [0.8, 0.02]), scalarize(scaled_b, [0.8, 0.02]))
    print('cell mean / equal-head mean:', head_reductions([[0.0]*100, [1.0]*10]))
    print('pooled opposing preference:', (0.9+0.1)/2)


if __name__ == '__main__':
    main()
