"""O7: exact finite support/KL choices and a population MMD example."""
from math import exp, inf, log


def kl(left, right):
    result = 0.0
    for p, q in zip(left, right):
        if p == 0:
            continue
        if q == 0:
            return inf
        result += p * log(p / q)
    return result


def main():
    behavior, values = [0.9, 0.1, 0], [0, 1, 100]
    permitted = [i for i, mass in enumerate(behavior) if mass > 0]
    restricted = max(permitted, key=lambda i: values[i])
    unrestricted = max(range(3), key=lambda i: values[i])
    print("Restricted / unrestricted actions:", restricted, unrestricted)
    print("gamma=.9 backup values:", 0.9 * values[restricted], 0.9 * values[unrestricted])
    print("KL(behavior||policy), KL(policy||behavior):",
          kl([1, 0], [0.5, 0.5]), kl([0.5, 0.5], [1, 0]))
    epsilon, distance = 0.01, 100
    rbf = exp(-(distance ** 2) / 2)
    print("Population MMD squared:", 2 * epsilon ** 2 * (1 - rbf))
    print("Small MMD still allows .01 mass at a far-away action.")


if __name__ == "__main__":
    main()
