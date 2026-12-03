"""LA1: supplied finite systems and coordinates, not a general linear solver."""
from math import isfinite


def matvec(matrix, vector):
    if not matrix or not vector or any(len(row) != len(vector) for row in matrix):
        raise ValueError('Nonempty compatible matrix/vector required.')
    if not all(isfinite(x) for row in matrix for x in row) or not all(isfinite(x) for x in vector):
        raise ValueError('Finite coordinates required.')
    return [sum(a*b for a, b in zip(row, vector)) for row in matrix]


def main():
    a, b = [[1, 2, 0], [0, 0, 1]], [3, 4]
    print('null direction:', matvec(a, [-2, 1, 0]))
    for t in [-1, 0, 1]:
        x = [3-2*t, t, 4]
        print('parameter / prediction / target:', x, matvec(a, x), b)
    basis = [[1, 0], [2, 1]]
    print('coordinates [3,1] -> vector:', matvec(basis, [3, 1]))
    stretch, rotation, x = [[1, 0], [0, 2]], [[0, -1], [1, 0]], [1, 0]
    print('A after R / R after A:', matvec(stretch, matvec(rotation, x)), matvec(rotation, matvec(stretch, x)))
    print('inconsistent system second row minus twice first: 0 =', 3-2*1)


if __name__ == '__main__':
    main()
