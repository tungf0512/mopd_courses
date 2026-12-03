"""BP2: finite affine/broadcast/reduction/softmax VJPs in row-batch convention."""


def affine_vjp(x, weights, upstream):
    n, d, k = len(x), len(x[0]), len(weights)
    if len(upstream) != n or any(len(row) != d for row in x+weights) or any(len(row) != k for row in upstream):
        raise ValueError('X[N,D],W[K,D],G[N,K] required.')
    dx = [[sum(upstream[i][j]*weights[j][c] for j in range(k)) for c in range(d)] for i in range(n)]
    dw = [[sum(upstream[i][j]*x[i][c] for i in range(n)) for c in range(d)] for j in range(k)]
    db = [sum(row[j] for row in upstream) for j in range(k)]
    return {'dx': dx, 'dw': dw, 'db': db}


def main():
    x, weights = [[1, 2], [3, 4]], [[2, -1]]
    print('half squared-error sum:', affine_vjp(x, weights, [[-1], [1]]))
    print('sum of predictions:', affine_vjp(x, weights, [[1], [1]]))
    print('broadcast a[2,1]+b[1,3],sum loss: gradients:', [[3], [3]], [[2, 2, 2]])
    print('same broadcast,mean loss: gradients:', [[0.5], [0.5]], [[1/3]*3])
    p, upstream = [0.25, 0.5, 0.25], [1, 0, 0]
    center = sum(a*b for a, b in zip(p, upstream))
    dz = [a*(b-center) for a, b in zip(p, upstream)]
    print('softmax VJP / sum:', dz, sum(dz))
    print('symmetric A(a,b,c), L=A12+A21: shared b derivative:', 1+1)


if __name__ == '__main__':
    main()
