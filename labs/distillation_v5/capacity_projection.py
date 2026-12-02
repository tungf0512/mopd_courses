"""Exact projections into p(u)=[u/2,u/2,1-u]. This is not neural model training."""
from math import isclose, isfinite, log, sqrt


def probabilities(values):
    if not values or any(not isfinite(p) or p <= 0 for p in values) or not isclose(sum(values), 1.0, abs_tol=1e-12):
        raise ValueError('Positive normalized probabilities required for this finite-KL fixture')


def projections(teacher):
    if len(teacher) != 3:
        raise ValueError('The illustrative family has three actions')
    probabilities(teacher)
    combined = teacher[0] + teacher[1]
    forward = [combined / 2, combined / 2, teacher[2]]
    geometric = sqrt(teacher[0] * teacher[1])
    normalizer = 2 * geometric + teacher[2]
    reverse = [geometric / normalizer, geometric / normalizer, teacher[2] / normalizer]
    return {'forward_projection': forward, 'reverse_projection': reverse}


def kl(p, q):
    probabilities(p)
    probabilities(q)
    if len(p) != len(q):
        raise ValueError('Common event space required')
    return sum(a * log(a / b) for a, b in zip(p, q))


def main():
    teacher = [0.8, 0.1, 0.1]
    print('teacher', teacher)
    for name, student in projections(teacher).items():
        print(name, student, 'KL(q||p)', kl(teacher, student), 'KL(p||q)', kl(student, teacher))
        print('if C is correct: sampled success probability', student[2],
              'greedy success with first-index tie break', int(max(range(3), key=lambda i: student[i]) == 2))
    print('A constrained family can have a nonzero matching floor even with exact targets.')
    print('Task quality, decoding and teacher matching are distinct quantities.')


if __name__ == '__main__':
    main()
