"""Eight synthetic binary problems; every gold label is1.

Correctness vectors are also predictions in this deliberately simple fixture.
Oracle coverage refers only to choosing among these supplied outputs.
"""
from math import log

A = [1, 1, 1, 1, 1, 1, 0, 0]
B = A.copy()
C = [1, 1, 0, 0, 0, 0, 1, 1]


def mean(values):
    return sum(values)/len(values)


def oracle_coverage(first, second):
    if len(first) != len(second):
        raise ValueError("Match problem IDs and evaluation protocol")
    return mean([int(a or b) for a, b in zip(first, second)])


print("accuracies A/B/C:", mean(A), mean(B), mean(C))
print("oracle coverage AB/AC:", oracle_coverage(A, B), oracle_coverage(A, C))
overlap = mean([a*c for a, c in zip(A, C)])
print("AC overlap, correctness covariance:", overlap, overlap-mean(A)*mean(C))
print("binary majority ABC:", mean([int(a+b+c >= 2) for a, b, c in zip(A, B, C)]))

q1, q2 = (.9, .1), (.1, .9)
target = (.5, .5)
def kl(p, q):
    return sum(a*(log(a)-log(b)) for a, b in zip(p, q))

print("mean forward floor:", .5*kl(q1, target)+.5*kl(q2, target))
print("mean reverse floor:", .5*kl(target, q1)+.5*kl(target, q2))
# Exact values .9ln1.8+.1ln.2 and ln(5/3); not capacity error in this family.
