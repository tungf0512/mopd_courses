"""SF4: rank-one VJP/merge arithmetic; no PEFT, optimizer or quantization is run."""
from math import isfinite


def rank_one_forward_vjp(base, a, b, x, upstream, scale):
    if not base or len(a) != len(x) or len(b) != len(base) or len(upstream) != len(b):
        raise ValueError('Matching input/output dimensions required.')
    if any(len(row) != len(x) for row in base):
        raise ValueError('Base matrix rows must match input width.')
    if not all(isfinite(v) for row in [*base, a, b, x, upstream, [scale]] for v in row):
        raise ValueError('Finite scalar entries required.')
    ax = sum(ai*xi for ai, xi in zip(a, x))
    bx = [sum(wi*xi for wi, xi in zip(row, x)) for row in base]
    output = [yi+scale*bi*ax for yi, bi in zip(bx, b)]
    db = [scale*ui*ax for ui in upstream]
    bt_u = sum(bi*ui for bi, ui in zip(b, upstream))
    da = [scale*bt_u*xi for xi in x]
    merged = [[w+scale*bi*aj for w, aj in zip(row, a)] for row, bi in zip(base, b)]
    merged_output = [sum(wi*xi for wi, xi in zip(row, x)) for row in merged]
    return output, da, db, merged_output


def main():
    print('initial output / dA / dB / merged output:', rank_one_forward_vjp([[1]], [3], [0], [2], [1], 1))
    print('nonzero adapter and merge:', rank_one_forward_vjp([[1, 0], [0, 1]], [1, 2], [0.1, -0.2], [2, 1], [1, 1], 2))
    d, k, rank = 8, 12, 2
    print('base weights / adapter parameters:', d*k, rank*(d+k))
    for c in (1.0, 10.0):
        print('same product, different factors:', [v*c for v in [1, 2]], [v/c for v in [3, 4]])
    # This is real-number linear-map reasoning, not a bitwise merge guarantee for quantized serving.


if __name__ == '__main__':
    main()
