"""TF2: analytic VJP for one query; no autograd, kernels or neural training."""
from math import exp, isfinite, sqrt


def dot(a, b):
    if len(a) != len(b):
        raise ValueError('Dot-product dimensions must match.')
    return sum(x*y for x, y in zip(a, b))


def attention_vjp(query, keys, values, upstream, allowed):
    n, dk, dv = len(keys), len(query), len(upstream)
    if not n or not dk or not dv or len(values) != n or len(allowed) != n:
        raise ValueError('Nonempty, matching query/key/value/mask dimensions required.')
    if any(len(k) != dk for k in keys) or any(len(v) != dv for v in values):
        raise ValueError('Inconsistent feature dimensions.')
    if any(type(a) is not bool for a in allowed) or not any(allowed):
        raise ValueError('Use an explicit boolean mask with at least one allowed key.')
    if not all(isfinite(x) for row in [query, upstream, *keys, *values] for x in row):
        raise ValueError('Finite coordinates required.')
    scale = 1/sqrt(dk)
    scores = [dot(query, k)*scale for k in keys]
    anchor = max(s for s, keep in zip(scores, allowed) if keep)
    masses = [exp(s-anchor) if keep else 0.0 for s, keep in zip(scores, allowed)]
    p = [v/sum(masses) for v in masses]
    output = [sum(pj*v[c] for pj, v in zip(p, values)) for c in range(dv)]
    dp = [dot(upstream, v) for v in values]
    mean_dp = dot(p, dp)
    ds = [pj*(a-mean_dp) for pj, a in zip(p, dp)]
    dq = [sum(ds[j]*keys[j][c] for j in range(n))*scale for c in range(dk)]
    dkeys = [[dsj*q*scale for q in query] for dsj in ds]
    dvalues = [[pj*g for g in upstream] for pj in p]
    return {'p': p, 'output': output, 'dS': ds, 'dQ': dq, 'dK': dkeys, 'dV': dvalues}


def main():
    for values, allowed in [([[0.0], [2.0]], [True, True]),
                            ([[3.0], [3.0]], [True, True]),
                            ([[0.0], [2.0]], [False, True])]:
        print(attention_vjp([0.0], [[-1.0], [1.0]], values, [1.0], allowed))
    # Forbidden logits have zero derivatives in the fixed-mask mathematical function.


if __name__ == '__main__':
    main()
