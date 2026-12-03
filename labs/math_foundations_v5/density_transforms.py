"""PB3: analytic transformations and supplied uniforms; no random sampler."""
from math import isfinite, log, sqrt


def square_uniform_density(y):
    if not isfinite(y) or not 0 < y < 1:
        raise ValueError('This interior formula expects 0<y<1.')
    # X uniform(-1,1), two inverse roots with absolute derivative 1/(2sqrt(y)).
    branch = 0.5/(2*sqrt(y))
    return branch+branch


def exponential_inverse_cdf(u, rate):
    if not isfinite(u) or not isfinite(rate) or not 0 < u < 1 or rate <= 0:
        raise ValueError('Interior uniform value and positive finite rate required.')
    return -log(1-u)/rate


def main():
    print('Uniform(0,1/2) density / mass / differential entropy:', 2, 2*0.5, -log(2))
    print('Y=2X+1, X uniform(0,1): density / full mass:', 0.5, 0.5*2)
    print('X squared, two inverse branches, density at 1/4:', square_uniform_density(0.25))
    print('P(X^2 <= 1/4):', sqrt(0.25))
    print('Exponential rate2 inverse CDF at u=1/2:', exponential_inverse_cdf(0.5, 2))
    scale = 3
    print('log-Jacobian for 1D positive scale:', log(scale))
    print('differential entropy shift under scale3:', log(scale))
    # Ordinary density at a single point is not a point probability. Endpoint values are immaterial here.


if __name__ == '__main__':
    main()
