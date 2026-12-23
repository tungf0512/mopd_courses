"""Bốn cách giữ tải cân bằng: capacity, loss phụ, bias không loss, expert chọn token."""
from math import ceil, exp
import random

load, tokens, N = [5, 2, 1, 0], 8, 4
print("capacity factor -> (capacity, token bị bỏ, chỗ trống)")
table = {}
for cf in (1.0, 1.5, 2.0, 2.5):
    cap = ceil(cf * tokens / N)
    dropped = sum(max(0, l - cap) for l in load)
    table[cf] = (cap, dropped, sum(cap - min(l, cap) for l in load))
    print(f"  {cf}: {table[cf]}")

f, P = [l / tokens for l in load], [0.4, 0.3, 0.2, 0.1]
aux = lambda f, P: len(f) * sum(a * b for a, b in zip(f, P))
print("loss phụ N·Σ f·P: hiện tại %.3f, khi đều nhau %.3f" % (aux(f, P), aux([0.25] * 4, [0.25] * 4)))
print("nhưng f=(1,0,0,0) với P đều cũng cho %.3f" % aux([1, 0, 0, 0], [0.25] * 4))

# Bias không loss: router có thiên vị cố định, bias chỉ tham gia lúc chọn top-1
prefer = [0.8, 0.3, 0.0, -0.4]
def run(rate, batches=400, size=256, seed=0):
    rng, bias, trace = random.Random(seed), [0.0] * N, []
    for _ in range(batches):
        count = [0] * N
        for _ in range(size):
            s = [1 / (1 + exp(-(prefer[i] + rng.gauss(0, 1)))) for i in range(N)]
            count[max(range(N), key=lambda i: s[i] + bias[i])] += 1
        mean = size / N
        trace.append(max(count) / mean - 1)                    # MaxVio
        bias = [b + rate * ((c < mean) - (c > mean)) for b, c in zip(bias, count)]
    return trace, bias
for rate in (0.0, 0.0001, 0.001, 0.01, 0.1):
    trace, bias = run(rate)
    late = sum(trace[-50:]) / 50
    print(f"tốc độ bias {rate}: MaxVio đầu {trace[0]:.2f} -> cuối {late:.2f}, bias", [round(b, 3) for b in bias])

# Expert chọn token: tải luôn đều, nhưng có token không ai chọn
rng = random.Random(3)
S = [[prefer[i] + rng.gauss(0, 1) for i in range(N)] for _ in range(tokens)]
picks = [sorted(range(tokens), key=lambda t: -S[t][i])[:2] for i in range(N)]
seen = [sum(t in p for p in picks) for t in range(tokens)]
print("expert chọn: tải", [len(p) for p in picks], "| số expert nhận mỗi token", seen)

assert table[1.0] == (2, 3, 3) and table[2.0][1] == 1 and table[2.5][1] == 0
assert abs(aux([0.25] * 4, [0.25] * 4) - 1) < 1e-12 and abs(aux([1, 0, 0, 0], [0.25] * 4) - 1) < 1e-12
assert sum(run(0.01)[0][-50:]) / 50 < 0.25 < run(0.0)[0][0]
assert min(seen) == 0
