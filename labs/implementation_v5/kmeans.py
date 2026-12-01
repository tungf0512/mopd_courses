"""CL1: exact Lloyd steps with deterministic tie breaking and keep-empty policy."""
import numpy as np


def assign(x, centers):
    distances = ((x[:, None, :] - centers[None, :, :]) ** 2).sum(axis=-1)
    return distances.argmin(axis=1), distances.min(axis=1).sum()


def lloyd(x, initial_centers, iterations=20):
    x, centers = np.asarray(x, dtype=float), np.array(initial_centers, dtype=float, copy=True)
    if x.ndim != 2 or centers.ndim != 2 or x.shape[1] != centers.shape[1] or len(x) == 0:
        raise ValueError('Use nonempty [N,D] points and [K,D] centers')
    if len(centers) == 0 or not np.isfinite(x).all() or not np.isfinite(centers).all():
        raise ValueError('Centers and data must be finite and nonempty')
    labels, objective = assign(x, centers)
    history = [float(objective)]
    for _ in range(iterations):
        updated = centers.copy()
        for k in range(len(centers)):
            members = x[labels == k]
            if len(members):
                updated[k] = members.mean(axis=0)
            # Empty cluster retains its old center: fixed-assignment cost is unchanged.
        labels, objective = assign(x, updated)
        history.append(float(objective))
        if np.allclose(updated, centers, rtol=0, atol=1e-12):
            centers = updated
            break
        centers = updated
    return centers, labels, np.array(history)


def main():
    x, initial = np.array([[0.], [2.], [8.], [10.]]), np.array([[0.], [8.]])
    centers, labels, history = lloyd(x, initial)
    print('centers / labels / objective:', centers.ravel(), labels, history)
    np.testing.assert_allclose(centers.ravel(), [1., 9.])
    np.testing.assert_allclose(history[:2], [8., 4.])
    if np.any(np.diff(history) > 1e-10):
        raise AssertionError('Exact Lloyd objective unexpectedly increased')
    _, _, empty_history = lloyd(x, np.array([[0.], [8.], [100.]]))
    print('keep-empty policy objectives:', empty_history)
    print('Scale a feature by 100: its squared-distance contribution grows by 10000.')


if __name__ == '__main__':
    main()
