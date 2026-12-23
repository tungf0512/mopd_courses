"""MOPD trên một GPU: định tuyến theo teacher_id, chiều KL, tỉ phần token và mốc so sánh ngớ ngẩn."""
from math import exp, log, sqrt

def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]
def kl(p, q): return sum(a * log(a / b) for a, b in zip(p, q))
def generalized(p, q, beta):                     # quy ước trong notebook: beta = 1 là reverse KL, 0 là forward KL
    return kl(p, q) if beta == 1 else kl(q, p)

student = softmax([1.0, 0.5, 0.0, -1.0])
teachers = {"grounded": softmax([3.0, 0.0, -1.0, -1.0]), "tools": softmax([-1.0, 0.0, 0.5, 3.0])}
for name, q in teachers.items():
    print(f"teacher {name:9}: reverse KL {generalized(student, q, 1):.3f}, forward KL {generalized(student, q, 0):.3f}")

# Loss trung bình theo token: miền có câu trả lời dài chiếm phần lớn gradient
lengths = {"grounded": 60, "tools": 15}
def shares(mix):
    total = sum(mix[d] * lengths[d] for d in mix)
    return {d: round(mix[d] * lengths[d] / total, 2) for d in mix}
print("đề chia 50/50, phần token:", shares({"grounded": 0.5, "tools": 0.5}))
need = {d: (1 / lengths[d]) / sum(1 / v for v in lengths.values()) for d in lengths}
print("muốn token chia đều, tỉ lệ đề phải là:", {d: round(v, 2) for d, v in need.items()}, "->", shares(need))

# Huấn luyện chính xác một student có bit miền: gradient reverse KL theo logit
def train(mix, by_token=True, steps=400, lr=0.5, shared=0.7):
    base = [1.0, 0.5, 0.0, -1.0]; common = [0.0] * 4; own = {d: [0.0] * 4 for d in teachers}
    for _ in range(steps):
        total = [0.0] * 4
        for d, q in teachers.items():
            p = softmax([b + c + o for b, c, o in zip(base, common, own[d])])
            score = [log(a / b) for a, b in zip(p, q)]; mean = sum(a * s for a, s in zip(p, score))
            g = [a * (s - mean) for a, s in zip(p, score)]
            w = shares(mix)[d] if by_token else mix[d]
            total = [t + shared * w * v for t, v in zip(total, g)]
            own[d] = [o - lr * (1 - shared) * w * v for o, v in zip(own[d], g)]
        common = [c - lr * t for c, t in zip(common, total)]
    return {d: round(kl(softmax([b + c + o for b, c, o in zip(base, common, own[d])]), q), 3) for d, q in teachers.items()}
print("KL còn lại sau 40 bước, đề 50/50 :", train({"grounded": 0.5, "tools": 0.5}, steps=40))
print("KL còn lại sau 40 bước, cân token:", train(need, steps=40))

# Đọc bảng: chênh lệch có vượt nhiễu và vượt mốc ngớ ngẩn không?
def se(p, n): return sqrt(p * (1 - p) / n)
print("SVAMP 1.000 đề, SmolLM2-135M (trả lời thẳng):")
for name, acc in (("chưa huấn luyện", 0.0100), ("OPD", 0.0107), ("MOPD", 0.0110), ("SDPO", 0.0253), ("luôn trả lời 4", 0.0390)):
    print(f"  {name:16} {acc:.2%} ± {1.96 * se(acc, 1000):.2%}")
print("số học, 534 đề: OPD 10,17%% và MOPD 11,36%%, chênh %.2f điểm, sai số chuẩn của hiệu %.2f điểm" % (1.19, 100 * sqrt(se(0.1017, 534) ** 2 + se(0.1136, 534) ** 2)))
print("ngân sách notebook LFM3:", 80 * 4, "rollout, tối đa", 80 * 4 * 96, "token student")

assert shares({"grounded": 0.5, "tools": 0.5})["grounded"] == 0.8 and shares(need)["grounded"] == 0.5
assert train(need, steps=40)["tools"] < train({"grounded": 0.5, "tools": 0.5}, steps=40)["tools"]
