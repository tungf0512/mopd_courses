"""B7: scalar/vector gradients; CPU, no dataset or network required.
Educational checks are provided for the learner; execution is optional.
"""
import numpy as np
import torch


def softmax(z):
    z = np.asarray(z, dtype=np.float64)
    e = np.exp(z - np.max(z, axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def cross_entropy(z, target):
    z = np.asarray(z, dtype=np.float64)
    m = z.max()
    return float(m + np.log(np.exp(z - m).sum()) - z[target])


def finite_difference(f, x, step=1e-5):
    x = np.array(x, dtype=np.float64, copy=True)
    out = np.empty_like(x)
    for index in np.ndindex(x.shape):
        plus, minus = x.copy(), x.copy()
        plus[index] += step
        minus[index] -= step
        out[index] = (f(plus) - f(minus)) / (2 * step)
    return out


def logistic_loss_and_grad(w, x, y):
    z = float(x @ w)
    loss = float(np.logaddexp(0.0, z) - y * z)
    p = np.exp(-np.logaddexp(0.0, -z))
    return loss, (p - y) * x


def vector_function(x):
    return np.array([x[0] * x[1], x[0] ** 2 + x[1]])


def jacobian(x):
    return np.array([[x[1], x[0]], [2 * x[0], 1.0]])


def main():
    z, target = np.array([0.0, np.log(2.0), 0.0]), 1
    p = softmax(z)
    analytic = p - np.eye(3)[target]
    numeric = finite_difference(lambda zz: cross_entropy(zz, target), z)
    tz = torch.tensor(z, dtype=torch.float64, requires_grad=True)
    torch.nn.functional.cross_entropy(tz[None], torch.tensor([target])).backward()
    print('softmax:', p, 'CE:', cross_entropy(z, target))
    print('analytic / finite-difference / autograd:', analytic, numeric, tz.grad.numpy())
    np.testing.assert_allclose(analytic, numeric, atol=1e-8)
    np.testing.assert_allclose(analytic, tz.grad.numpy(), atol=1e-12)

    x, w, y = np.array([1.0, 2.0]), np.array([0.0, 0.0]), 1.0
    loss, grad = logistic_loss_and_grad(w, x, y)
    np.testing.assert_allclose(grad, finite_difference(lambda ww: logistic_loss_and_grad(ww, x, y)[0], w), atol=1e-8)
    print('logistic loss / gradient:', loss, grad)

    point, direction, cotangent = np.array([2.0, 3.0]), np.array([1.0, -1.0]), np.array([2.0, -1.0])
    J = jacobian(point)
    jvp, vjp = J @ direction, J.T @ cotangent
    print('J:', J, 'JVP:', jvp, 'VJP:', vjp)
    np.testing.assert_allclose(cotangent @ jvp, direction @ vjp)
    # Gradients can vanish at saddles: zero gradient is not a minimum certificate.
    H = np.diag([2.0, -2.0])
    print('Hessian eigenvalues for x^2-y^2:', np.linalg.eigvalsh(H))


if __name__ == '__main__':
    main()
