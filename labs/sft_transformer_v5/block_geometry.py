"""TF3: norm cores, declared scalar-Jacobian surrogates and 2D rotary identities."""
from math import cos, isfinite, pi, sin, sqrt


def normalize(vector, centered, epsilon=0.0):
    if not vector or epsilon < 0 or not all(isfinite(v) for v in (*vector, epsilon)):
        raise ValueError('Nonempty finite vector and nonnegative epsilon required.')
    mean = sum(vector)/len(vector) if centered else 0
    shifted = [v-mean for v in vector]
    denominator = sqrt(sum(v*v for v in shifted)/len(vector)+epsilon)
    if denominator == 0:
        raise ValueError('Zero denominator needs a positive epsilon or another explicit policy.')
    return [v/denominator for v in shifted]


def rotate(vector, angle):
    if len(vector) != 2 or not all(isfinite(v) for v in (*vector, angle)):
        raise ValueError('Finite 2D vector and angle required.')
    x, y = vector
    return [cos(angle)*x-sin(angle)*y, sin(angle)*x+cos(angle)*y]


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def main():
    for x in ([1.0, 3.0], [4.0, 6.0]):
        print('x / LN core / RMS core:', x, normalize(x, True), normalize(x, False))
    jf, jn = -2.0, 0.5  # declared scalar derivative values, not a real LayerNorm network
    print('scalar pre/post Jacobian forms:', 1+jf*jn, jn*(1+jf))
    d, m = 12, 32
    print('ordinary width-4D / SwiGLU parameters:', 8*d*d, 3*d*m)
    for offset in (0, 1, 2, 4):
        print('offset / rotary dot:', offset, dot([1, 0], rotate([1, 0], offset*pi/2)))
    q, k, theta, m_pos, n_pos = [1, 2], [3, -1], 0.2, 2, 5
    print('two equivalent rotary dot expressions:',
          dot(rotate(q, m_pos*theta), rotate(k, n_pos*theta)), dot(q, rotate(k, (n_pos-m_pos)*theta)))


if __name__ == '__main__':
    main()
