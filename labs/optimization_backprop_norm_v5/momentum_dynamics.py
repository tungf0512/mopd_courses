"""OP1: declared scalar conventions, not a PyTorch/Nesterov parity implementation."""
from math import isfinite


def trajectory(theta, steps, learning_rate, beta, lookahead=False):
    if type(steps) is not int or steps < 1 or not 0 <= beta < 1 or learning_rate <= 0:
        raise ValueError('Positive steps/LR and beta in [0,1) required.')
    if not all(isfinite(v) for v in (theta, learning_rate, beta)):
        raise ValueError('Finite coordinates required.')
    velocity, records = 0.0, []
    for step in range(1, steps+1):
        point = theta-learning_rate*beta*velocity if lookahead else theta
        gradient = point  # L(theta)=theta**2/2
        velocity = beta*velocity+gradient
        theta -= learning_rate*velocity
        records.append((step, gradient, velocity, theta, theta*theta/2))
    return records


def main():
    print('step / gradient / buffer / theta / loss, heavy-ball:', trajectory(1, 2, 0.1, 0.9))
    print('declared look-ahead convention:', trajectory(1, 2, 0.1, 0.9, True))
    beta, step_curvature = 0.9, 0.1
    print('characteristic polynomial coefficients:', [1, -(1+beta-step_curvature), beta])
    print('constant-gradient long-run buffer gain:', 1/(1-beta))
    print('Newton on -x^2/2 at x1: point before/after, loss before/after:', 1, 0, -0.5, 0)


if __name__ == '__main__':
    main()
