"""LA2: projection, minimum-norm and ridge fixtures, without numerical solvers."""
from math import isfinite


def dot(a, b):
    if not a or len(a) != len(b) or not all(isfinite(v) for v in (*a, *b)):
        raise ValueError('Compatible finite nonempty vectors required.')
    return sum(x*y for x, y in zip(a, b))


def project_line(a, b):
    square = dot(a, a)
    if square == 0:
        raise ValueError('A nonzero spanning vector is required.')
    coefficient = dot(a, b)/square
    prediction = [coefficient*x for x in a]
    residual = [x-y for x, y in zip(b, prediction)]
    return coefficient, prediction, residual


def main():
    a, b = [1, 2], [2, 0]
    coefficient, prediction, residual = project_line(a, b)
    print('coefficient / prediction / residual:', coefficient, prediction, residual)
    print('orthogonality / squared norms:', dot(a, residual), dot(b, b), dot(prediction, prediction), dot(residual, residual))
    print('projected prediction again:', project_line(a, prediction)[1])
    for t in [0, 1, 2]:
        x = [t, 2-t]
        print('A=[1,1], b=2: coefficients / prediction / norm squared:', x, sum(x), dot(x, x))
    for regularization in [0, 2]:
        x = [2/(2+regularization)]*2
        print('ridge lambda / coefficients / prediction:', regularization, x, sum(x))
    # lambda=0 here selects the symmetric minimum-norm fit, not every unregularized solution.


if __name__ == '__main__':
    main()
