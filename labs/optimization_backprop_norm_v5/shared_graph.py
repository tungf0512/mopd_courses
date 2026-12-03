"""BP1: analytic graph accumulators and VJP seeds, not a general AD engine."""


def shared_graph(x, stop_linear_branch=False):
    u = x*x
    loss = u*u+3*u
    upstream_u = 2*u+(0 if stop_linear_branch else 3)
    return {'u': u, 'loss': loss, 'upstream_u': upstream_u, 'gradient_x': upstream_u*2*x}


def vjp(matrix, cotangent):
    if not matrix or len(matrix) != len(cotangent) or not matrix[0]:
        raise ValueError('Compatible Jacobian/output cotangent required.')
    width = len(matrix[0])
    if any(len(row) != width for row in matrix):
        raise ValueError('Rectangular Jacobian required.')
    return [sum(matrix[i][j]*cotangent[i] for i in range(len(matrix))) for j in range(width)]


def main():
    print('all paths:', shared_graph(2))
    print('same forward, stopped linear branch:', shared_graph(2, True))
    a = 2
    print('two recurrent steps h_t=a*h_previous: full derivative / truncated last-step derivative:', 2*a, a)
    jacobian = [[3, 2], [4, 1]]
    for upstream in [[2, -1], [1, 1]]:
        print('output cotangent / VJP:', upstream, vjp(jacobian, upstream))
    direction, upstream = [1, -1], [2, -1]
    jvp = [sum(a*b for a, b in zip(row, direction)) for row in jacobian]
    reverse = vjp(jacobian, upstream)
    print('adjoint scalar products:', sum(a*b for a, b in zip(upstream, jvp)), sum(a*b for a, b in zip(direction, reverse)))


if __name__ == '__main__':
    main()
