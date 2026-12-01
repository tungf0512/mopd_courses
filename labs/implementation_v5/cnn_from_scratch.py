"""N2: NCHW cross-correlation, input/weight gradients and max pooling.
CPU and float64 oracle. No torchvision or downloaded dataset.
"""
import numpy as np
import torch
import torch.nn.functional as F


def conv2d(x, weight, stride=1, padding=0):
    n, channels, height, width = x.shape
    outputs, wc, kh, kw = weight.shape
    if channels != wc or stride < 1 or padding < 0:
        raise ValueError('Invalid channel count, stride or padding')
    oh, ow = (height + 2 * padding - kh) // stride + 1, (width + 2 * padding - kw) // stride + 1
    if min(oh, ow) <= 0:
        raise ValueError('Kernel exceeds padded image')
    xp = np.pad(x, ((0, 0), (0, 0), (padding, padding), (padding, padding)))
    out = np.zeros((n, outputs, oh, ow), dtype=np.result_type(x, weight))
    for batch in range(n):
        for channel in range(outputs):
            for i in range(oh):
                for j in range(ow):
                    window = xp[batch, :, i * stride:i * stride + kh, j * stride:j * stride + kw]
                    out[batch, channel, i, j] = np.sum(window * weight[channel])
    return out


def conv2d_backward(x, weight, dout, stride=1, padding=0):
    xp = np.pad(x, ((0, 0), (0, 0), (padding, padding), (padding, padding)))
    dxp, dw = np.zeros_like(xp), np.zeros_like(weight)
    kh, kw = weight.shape[-2:]
    expected = conv2d(x, weight, stride, padding).shape
    if dout.shape != expected:
        raise ValueError('Upstream gradient has wrong shape')
    for n in range(dout.shape[0]):
        for c in range(dout.shape[1]):
            for i in range(dout.shape[2]):
                for j in range(dout.shape[3]):
                    si, sj = i * stride, j * stride
                    g = dout[n, c, i, j]
                    dw[c] += g * xp[n, :, si:si + kh, sj:sj + kw]
                    dxp[n, :, si:si + kh, sj:sj + kw] += g * weight[c]
    dx = dxp if padding == 0 else dxp[:, :, padding:-padding, padding:-padding]
    return dx, dw


def maxpool2d(x, kernel=2, stride=2):
    n, c, h, w = x.shape
    oh, ow = (h - kernel) // stride + 1, (w - kernel) // stride + 1
    out = np.empty((n, c, oh, ow), dtype=x.dtype)
    indices = np.empty((n, c, oh, ow), dtype=np.int64)
    for i in range(oh):
        for j in range(ow):
            flat = x[:, :, i * stride:i * stride + kernel, j * stride:j * stride + kernel].reshape(n, c, -1)
            # Ties route to the first flattened maximum: declare the subgradient convention.
            indices[:, :, i, j] = flat.argmax(axis=-1)
            out[:, :, i, j] = np.take_along_axis(flat, indices[:, :, i, j, None], axis=-1)[..., 0]
    return out, indices


def maxpool2d_backward(dout, indices, shape, kernel=2, stride=2):
    dx = np.zeros(shape, dtype=dout.dtype)
    for n in range(shape[0]):
        for c in range(shape[1]):
            for i in range(dout.shape[2]):
                for j in range(dout.shape[3]):
                    di, dj = divmod(int(indices[n, c, i, j]), kernel)
                    dx[n, c, i * stride + di, j * stride + dj] += dout[n, c, i, j]
    return dx


def main():
    rng = np.random.default_rng(3)
    x, w = rng.normal(size=(2, 2, 5, 6)), rng.normal(size=(3, 2, 3, 2))
    for stride, padding in [(1, 0), (1, 1), (2, 1)]:
        y = conv2d(x, w, stride, padding)
        dy = rng.normal(size=y.shape)
        dx, dw = conv2d_backward(x, w, dy, stride, padding)
        tx, tw = torch.tensor(x, requires_grad=True), torch.tensor(w, requires_grad=True)
        ty = F.conv2d(tx, tw, stride=stride, padding=padding)
        ty.backward(torch.tensor(dy))
        np.testing.assert_allclose(y, ty.detach().numpy(), atol=1e-10)
        np.testing.assert_allclose(dx, tx.grad.numpy(), atol=1e-10)
        np.testing.assert_allclose(dw, tw.grad.numpy(), atol=1e-10)
        print('shape / stride / padding:', y.shape, stride, padding)
    pool, indices = maxpool2d(x)
    dy = rng.normal(size=pool.shape)
    tx = torch.tensor(x, requires_grad=True)
    expected = F.max_pool2d(tx, 2, 2)
    expected.backward(torch.tensor(dy))
    np.testing.assert_allclose(pool, expected.detach().numpy())
    np.testing.assert_allclose(maxpool2d_backward(dy, indices, x.shape), tx.grad.numpy())
    print('Pooling oracle included; compare conventions explicitly when maxima tie.')


if __name__ == '__main__':
    main()
