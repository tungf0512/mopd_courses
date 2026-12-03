"""SD3: exact finite truncation with index tie order, plus a sqrt-temperature toy."""
from fractions import Fraction as F
from math import sqrt


def normalize(weights):
    total = sum(weights)
    if not weights or any(w < 0 for w in weights) or total <= 0:
        raise ValueError('Nonnegative toy weights with positive mass required')
    return [w / total for w in weights]


def keep(probabilities, indices):
    selected = set(indices)
    return normalize([p if i in selected else F(0) for i, p in enumerate(probabilities)])


def top_k(probabilities, count):
    if not 1 <= count <= len(probabilities):
        raise ValueError('This recipe uses 1<=k<=vocabulary size')
    order = sorted(range(len(probabilities)), key=lambda i: (-probabilities[i], i))
    return keep(probabilities, order[:count])


def top_p(probabilities, threshold):
    if not F(0) < threshold <= F(1):
        raise ValueError('This recipe uses 0<p<=1')
    probabilities = normalize(probabilities)
    order = sorted(range(len(probabilities)), key=lambda i: (-probabilities[i], i))
    selected, cumulative = [], F(0)
    for index in order:
        selected.append(index)
        cumulative += probabilities[index]
        if cumulative >= threshold:
            break
    return keep(probabilities, selected)


def main():
    base = [F(3, 5), F(3, 10), F(1, 10)]
    threshold = F(13, 20)
    print('top-k2 then top-p.65:', top_p(top_k(base, 2), threshold))
    print('top-p.65 then top-k2:', top_k(top_p(base, threshold), 2))
    relative_threshold = F(3, 10) * max(base)
    print('min-p .3:', keep(base, [i for i, p in enumerate(base) if p >= relative_threshold]))
    other = [F(4, 5), F(3, 20), F(1, 20)]
    warmed = normalize([sqrt(p) for p in other])
    print('base nucleus .75:', top_p(other, F(3, 4)))
    print('temperature2 before nucleus .75:', top_p(warmed, F(3, 4)))
    print('No API order or universal quality ranking is inferred from these toys.')


if __name__ == '__main__':
    main()
