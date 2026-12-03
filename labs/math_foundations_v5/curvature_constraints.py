"""CA2: declared quadratic/constraint examples; no iterative training."""


def quadratic(x, diagonal):
    if not x or len(x) != len(diagonal):
        raise ValueError('Compatible nonempty coordinates required.')
    return sum(h*v*v for h, v in zip(diagonal, x))/2


def main():
    x, diagonal = [1, 1], [1, 4]
    gradient = [h*v for h, v in zip(diagonal, x)]
    for step in [0.25, 1]:
        updated = [v-step*g for v, g in zip(x, gradient)]
        displacement = [a-b for a, b in zip(updated, x)]
        first = sum(g*d for g, d in zip(gradient, displacement))
        second = quadratic(displacement, diagonal)
        print('eta / point / loss / exact Taylor pieces:', step, updated, quadratic(updated, diagonal), quadratic(x, diagonal), first, second)
    print('x^4 and -x^4 at0 both have gradient0/Hessian0, values at1/10:', 0.1**4, -0.1**4)
    point = [0.5, 0.5]
    constrained_gradient, tangent = [1, 1], [1, -1]
    print('min x^2+y^2 subject x+y1: point / loss / feasible directional derivative:', point, sum(v*v for v in point), sum(a*b for a, b in zip(constrained_gradient, tangent)))
    scales = [2, 1]
    print('x=Cz: x-space update per eta from z-space GD:', [-c*c*g for c, g in zip(scales, gradient)])


if __name__ == '__main__':
    main()
