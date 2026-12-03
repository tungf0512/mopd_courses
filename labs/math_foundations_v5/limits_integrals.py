"""CA1: finite approximation fixtures with analytic reference identities."""
from math import exp, log1p


def midpoint_square(n):
    if type(n) is not int or n <= 0:
        raise ValueError('Positive integer bin count required.')
    return sum(((i+0.5)/n)**2 for i in range(n))/n


def softplus(x):
    return max(x, 0)+log1p(exp(-abs(x)))


def main():
    a = 3.0
    for h in [0.1, 0.01]:
        change = (a+h)**2-a*a
        print('h / square quotient / linear prediction / exact remainder:', h, change/h, 2*a*h, h*h)
    for h in [0.1, 0.01]:
        print('abs at0: left / right slopes:', (abs(0)-abs(-h))/h, (abs(h)-abs(0))/h)
    print('midpoint x^2 integral, n2 / analytic:', midpoint_square(2), 1/3)
    print('signed integral x on[-1,1] / absolute area:', 0, 1)
    print('FTC and chain rule d/dx integral(0,x^2) t dt at x2:', 2*2**3)
    print('stable softplus at large positive/negative logits:', softplus(1000), softplus(-1000))
    # Tables at finitely many h are approximations, not proofs of the defining limits.


if __name__ == '__main__':
    main()
