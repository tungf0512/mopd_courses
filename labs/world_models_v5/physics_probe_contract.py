"""W6: independent mechanics/measurement examples, not PhyWorld reproduction."""
from math import fsum


def invariants(masses, velocities):
    momentum = fsum(m * v for m, v in zip(masses, velocities, strict=True))
    kinetic = fsum(.5 * m * v * v for m, v in zip(masses, velocities, strict=True))
    return momentum, kinetic


if __name__ == '__main__':
    print('momentum / kinetic energy before:', invariants([1., 1.], [2., 0.]))
    print('elastic candidate:', invariants([1., 1.], [0., 2.]))
    print('inelastic candidate:', invariants([1., 1.], [1., 1.]))
    force = 2.
    print('same static prefix, hidden masses 1 or 2 -> accelerations:', force / 1., force / 2.)
    sigma_x, dt = .01, .1
    print('velocity measurement-error variance:', 2 * sigma_x ** 2 / dt ** 2)
    print('units: (m/s)^2; independent position errors assumed')
    print('One invariant or one attractive sample does not identify complete dynamics.')
