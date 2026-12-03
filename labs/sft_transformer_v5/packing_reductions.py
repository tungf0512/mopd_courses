"""SF3: boundary masks and loss units, not a varlen kernel/DDP execution."""
from math import isfinite


def independent_visibility(segments):
    return [[segments[i] == segments[j] and j <= i for j in range(len(segments))]
            for i in range(len(segments))]


def loss_means(rows):
    if not rows or any(not row for row in rows):
        raise ValueError('Nonempty rows of supervised-token losses required.')
    if not all(isfinite(v) and v >= 0 for row in rows for v in row):
        raise ValueError('Finite nonnegative losses required.')
    count = sum(map(len, rows))
    token_mean = sum(map(sum, rows))/count
    example_mean = sum(sum(row)/len(row) for row in rows)/len(rows)
    microbatch_contributions = [sum(row)/count for row in rows]
    return token_mean, example_mean, microbatch_contributions


def main():
    segments = [0, 0, 0, 1, 1, 1]
    raw_targets = [0, 1, 1, 0, 1, 1]
    print('independent causal visibility:', independent_visibility(segments))
    print('reset positions:', [0, 1, 2, 0, 1, 2])
    print('explicit shifted target mask:', raw_targets[1:])
    print('token mean / example mean / loss-sum contributions:', loss_means([[2.0], [0.0]*3]))
    print('With one step after accumulation, sum the contributions at the same weights.')
    # A real backend must consume boundaries; position resets alone are not attention isolation.


if __name__ == '__main__':
    main()
