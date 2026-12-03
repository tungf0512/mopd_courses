"""NM1: channel/group statistics and running buffers; no BatchNorm API execution."""
from math import isfinite, sqrt


def stats(values):
    if not values or not all(isfinite(v) for v in values):
        raise ValueError('Nonempty finite observations required.')
    mean = sum(values)/len(values)
    variance = sum((v-mean)**2 for v in values)/len(values)
    return mean, variance


def normalize(values, epsilon=0):
    mean, variance = stats(values)
    if epsilon < 0 or variance+epsilon <= 0:
        raise ValueError('Positive denominator required.')
    return [(v-mean)/sqrt(variance+epsilon) for v in values]


def main():
    values, alpha = [1, 3], 0.1
    mean, variance = stats(values)
    unbiased = variance*len(values)/(len(values)-1)
    running_mean = (1-alpha)*0+alpha*mean
    running_variance = (1-alpha)*1+alpha*unbiased
    print('mean / forward variance / unbiased variance:', mean, variance, unbiased)
    print('updated running mean / variance:', running_mean, running_variance)
    print('train / eval with these fixed buffers:', normalize(values), [(x-running_mean)/sqrt(running_variance) for x in values])
    first, second = [0, 2], [4, 6]
    print('one group / two groups:', normalize(first+second), normalize(first)+normalize(second))
    print('within / between / global variance:', 1, 4, stats(first+second)[1])
    print('row-wise LN toy:', [normalize(row) for row in [[1, 3], [2, 6]]])


if __name__ == '__main__':
    main()
