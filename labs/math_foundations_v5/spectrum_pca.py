"""LA3: analytic 2D spectra/PCA/conditioning; no general SVD implementation."""
from math import sqrt


def main():
    # A=diag(3,1), rank-one truncation keeps the first component.
    singular_values = [3, 1]
    print('rank-one Frobenius / spectral error:', sqrt(singular_values[1]**2), singular_values[1])
    print('retained squared-singular-value ratio:', 3**2/(3**2+1))
    data = [[2, 0], [-2, 0], [0, 1], [0, -1]]
    covariance = [[sum(row[i]*row[j] for row in data)/len(data) for j in range(2)] for i in range(2)]
    print('centered covariance / PC1 variance ratio:', covariance, 2/(2+0.5))
    print('PC1 mean squared reconstruction error:', sum(row[1]**2 for row in data)/len(data))
    print('after feature2 scaled by 3: covariance diagonal:', [2, 0.5*3**2])
    vector, matrix = [1, -1], [[1, 2], [2, 1]]
    quadratic = sum(vector[i]*matrix[i][j]*vector[j] for i in range(2) for j in range(2))
    print('positive entries do not imply PSD:', quadratic)
    diagonal = [1, 1e-6]
    print('diagonal system kappa2:', max(diagonal)/min(diagonal))
    for rhs in [[1, 0], [1, 1e-6]]:
        print('rhs / solution:', rhs, [b/a for a, b in zip(diagonal, rhs)])


if __name__ == '__main__':
    main()
