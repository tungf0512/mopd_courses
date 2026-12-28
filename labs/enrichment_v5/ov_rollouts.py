"""OV2: ai viết tiền tố, hỏi teacher ở câu nào, học ở token nào. Mọi số liệu là đồ chơi tự đặt."""
from math import log

# --- Một batch nhỏ: ba đề, mỗi đề bốn câu. Mỗi câu ghi (độ dài, đúng hay sai). Đề nào cũng dài 100 token.
PROMPT = 100
BATCH = {
    'A': [(300, 1), (400, 1), (300, 1), (400, 1)],
    'B': [(400, 1), (500, 1), (500, 0), (900, 0)],
    'C': [(900, 0), (1000, 0), (800, 0), (900, 0)],
}

# Độ giống giữa vector ẩn của câu sai và của câu đúng, đo ở năm mốc 0%, 25%, 50%, 75%, 100% của câu.
ALIGN = {'B3': [.9, .9, .5, .9, .9], 'B4': [.9, .9, .7, .6, .5]}


def departure(s):
    """Diện tích lệch kéo dài (PDA): mức giống cao nhất đã đạt trừ mức hiện tại, lấy diện tích hình thang."""
    best, d = 0, []
    for x in s:
        best = max(best, x)
        d.append(best - x)
    return d, sum((a + b) / 2 for a, b in zip(d, d[1:])) / (len(d) - 1)


print('1) SR-OPD chọn câu nào của đề B?')
cost = {'B3': PROMPT + 500, 'B4': PROMPT + 900}
cmin = min(cost.values())
score = {}
for name, s in ALIGN.items():
    d, area = departure(s)
    score[name] = area * cmin / cost[name]
    print(f'   {name}: lệch lớn nhất {max(d):.2f}, diện tích {area:.3f}, giá {cost[name]} token, điểm {score[name]:.4f}')
pick = max(score, key=score.get)
print('   câu được gửi:', pick)
area4 = departure(ALIGN['B4'])[1]
print(f'   nếu B4 dài 1.000 token: điểm {area4 * 600 / 1100:.4f}, B3 thắng')

print('\n2) Hóa đơn token đầu vào của teacher, sau một và hai lượt qua batch')
full = sum(PROMPT + n for g in BATCH.values() for n, _ in g)
answer = sum(n for g in BATCH.values() for n, _ in g)
sr = cost[pick]
rows = [('OPD thường', full, full, answer), ('Semi-OPD', full, 0, answer),
        ('SR-OPD', sr, sr, sr - PROMPT), ('DIAL-OPD giữ 40%', full, full, round(.4 * answer))]
for name, first, later, loss in rows:
    print(f'   {name:17s} lượt 1: {first:6d}   hai lượt: {first + later:6d}   token vào loss mỗi lượt: {loss}')
print(f'   SR-OPD so với OPD: {sr / full:.1%}')
for p in (.5, .8, .95):
    print(f'   đề có xác suất đúng {p}: nhóm bốn câu vừa đúng vừa sai với xác suất {1 - p**4 - (1 - p)**4:.3f}')

print('\n3) DIAL-OPD: sáu token, giữ hai')
TOK = {'A': (.08, .8), 'B': (1e-4, .002), 'C': (.6, .3), 'D': (.9, .85), 'E': (.004, .00002), 'F': (.5, 1e-6)}


def dial(p, q, beta):
    r = log(q / p)
    mean = (q - p) / r            # trung bình logarit của p và q
    return mean ** beta * abs(r)


for t, (p, q) in TOK.items():
    print(f'   {t}: student {p:g}, teacher {q:g}, r = {log(q / p):+.3f}, |q-p| = {abs(q - p):.5f}, '
          + ', '.join(f'điểm(beta={b:g}) = {dial(p, q, b):.4f}' for b in (0, 1, 2)))
for b in (0, .5, 1, 1.2, 1.3, 2):
    keep = sorted(sorted(TOK, key=lambda t: -dial(*TOK[t], b))[:2])
    print(f'   beta = {b:g}: giữ', ' và '.join(keep))
print(f'   ví dụ trong bài báo: r(0,08; 0,8) = {log(10):.3f} và r(0,0001; 0,001) = {log(10):.3f}')

print('\n4) Chọn theo điểm rồi chia cho số token giữ lại thì có ước lượng đúng trung bình không?')
r = {t: log(q / p) for t, (p, q) in TOK.items()}
allmean = sum(r.values()) / 6
kept = (r['A'] + r['F']) / 2
pairs = [(a, b) for i, a in enumerate(TOK) for b in list(TOK)[i + 1:]]
rand = sum((r[a] + r[b]) / 2 for a, b in pairs) / len(pairs)
print(f'   trung bình r của cả sáu token:            {allmean:+.3f}')
print(f'   trung bình r của hai token DIAL giữ:      {kept:+.3f}')
print(f'   chọn hai token ngẫu nhiên, trung bình qua {len(pairs)} cặp: {rand:+.3f}')

print('\n5) Đổi điểm phần trăm ra số đề (AIME25 có 30 đề)')
for x in (13.33, 26.67):
    print(f'   {x}% của 30 đề = {x * 30 / 100:.0f} đề')
