"""OP2: finite scalar Adam/decay state with an explicit None-skip policy."""
from math import isfinite, sqrt


def adam_step(theta, gradient, state, lr=0.1, beta1=0.5, beta2=0.5, eps=1e-8, decay=0, coupled=False):
    if gradient is None:
        return theta, state  # Declared toy policy matching the documented skip distinction.
    if not all(isfinite(x) for x in (theta, gradient, lr, beta1, beta2, eps, decay)):
        raise ValueError('Finite coordinates required.')
    if not 0 <= beta1 < 1 or not 0 <= beta2 < 1 or eps < 0 or lr < 0:
        raise ValueError('Valid decay rates, epsilon and LR required.')
    m, v, count = state
    effective = gradient+decay*theta if coupled else gradient
    m = beta1*m+(1-beta1)*effective
    v = beta2*v+(1-beta2)*effective**2
    count += 1
    corrected_m, corrected_v = m/(1-beta1**count), v/(1-beta2**count)
    denominator = sqrt(corrected_v)+eps
    if denominator == 0:
        raise ValueError('Toy epsilon0 requires a positive second moment.')
    base = theta if coupled else theta*(1-lr*decay)
    return base-lr*corrected_m/denominator, (m, v, count)


def main():
    theta, state = adam_step(1, 1, (0, 0, 0), eps=0)
    print('first step:', theta, state)
    print('next zero grad:', adam_step(theta, 0, state, eps=0))
    print('next None grad under declared skip policy:', adam_step(theta, None, state, eps=0))
    print('zero data gradient, coupled L2:', adam_step(1, 0, (0, 0, 0), decay=0.1, coupled=True))
    print('zero data gradient, decoupled decay:', adam_step(1, 0, (0, 0, 0), decay=0.1))
    print('decay exposure one/two steps:', 0.99, 0.99**2)


if __name__ == '__main__':
    main()
