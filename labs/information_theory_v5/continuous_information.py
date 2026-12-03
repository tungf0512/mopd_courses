"""IT7: analytic density/bin/Gaussian values; no distributions API or sampling."""
from math import e, log, pi


def gaussian_entropy(std):
    if std <= 0:
        raise ValueError('Positive standard deviation required')
    return .5 * log(2 * pi * e * std**2)


def gaussian_kl(mean_p, std_p, mean_q, std_q):
    if min(std_p, std_q) <= 0:
        raise ValueError('Nonsingular one-dimensional Gaussians required')
    return log(std_q / std_p) + (std_p**2 + (mean_p - mean_q)**2) / (2 * std_q**2) - .5


def main():
    width, resolution = .5, .125
    differential = log(width)
    discrete = log(4)
    print('uniform differential entropy,bin entropy,precision relation:',
          differential, discrete, differential - log(resolution))
    print('KL N(0,1)||N(1,4):', gaussian_kl(0, 1, 1, 2))
    print('reverse:', gaussian_kl(1, 2, 0, 1))
    print('both coordinates scale5:', gaussian_kl(0, 5, 5, 10))
    print('entropy shift for scale5:', gaussian_entropy(5) - gaussian_entropy(1), log(5))
    print('A Dirac and a Gaussian cannot be compared by pretending both are finite PMFs.')


if __name__ == '__main__':
    main()
