"""PE2: column-vector 2D rotation, fixed frequencies and fixed base vectors."""
from math import cos, sin, pi


def rotate(vector, angle):
    x, y = vector
    return cos(angle) * x - sin(angle) * y, sin(angle) * x + cos(angle) * y


def dot(first, second):
    return sum(a * b for a, b in zip(first, second))


def main():
    query, key = (1, 2), (3, 4)
    m, n, theta = 1, 3, pi / 2
    rotated_query, cached_key = rotate(query, m * theta), rotate(key, n * theta)
    print('rotated Q,K:', rotated_query, cached_key)
    print('dot (analytic -11):', dot(rotated_query, cached_key))
    print('relative identity:', dot(query, rotate(key, (n - m) * theta)))
    print('common offset +7:', dot(rotate(query, (m + 7) * theta), rotate(key, (n + 7) * theta)))
    print('wrong: rotate an already rotated K again:', dot(rotated_query, rotate(cached_key, n * theta)))
    print('partial rotation example leaves suffix unchanged:', (*rotate((1, 2), theta), 3, 4))
    print('Adjacent pairs for dim4: [(0,1),(2,3)]; split-half: [(0,2),(1,3)].')
    print('No checkpoint conversion, model execution or long-context evaluation.')


if __name__ == '__main__':
    main()
