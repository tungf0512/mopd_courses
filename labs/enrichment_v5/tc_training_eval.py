"""Dạy và chấm việc gọi công cụ: lọc dữ liệu, năm kiểu lỗi, hai cách chấm, lời gọi song song và ngưỡng gọi."""
from math import log

# 1. 200 yêu cầu đồ chơi: 120 cần công cụ, 80 không nên gọi (50 trò chuyện, 30 thiếu thông tin)
need, chat, vague = 120, 50, 30
missed, extra_chat, extra_vague = 20, 3, 9
wrong_tool, wrong_args, invented = 2, 4, 1
called = need - missed
right_calls = called - wrong_tool - wrong_args - invented
quiet = chat + vague - extra_chat - extra_vague
print("Trong 120 yêu cầu cần gọi:", {"quên gọi": missed, "sai công cụ": wrong_tool, "sai tham số": wrong_args, "bịa công cụ": invented, "đúng": right_calls})
print(f"Trong 80 yêu cầu không nên gọi: gọi thừa {extra_chat + extra_vague}, trong đó {extra_vague} lần vì thiếu thông tin mà vẫn đoán bừa")
print(f"Đúng trên các lời gọi đáng gọi: {right_calls / called:.0%}")
print(f"Đúng trên cả 200 yêu cầu: {right_calls + quiet}/200 = {(right_calls + quiet) / 200:.1%}")
print(f"Biết hỏi lại khi thiếu thông tin: {vague - extra_vague}/{vague} = {(vague - extra_vague) / vague:.0%}")

# 2. Lọc 1.000 vết tổng hợp: 700 đúng, 300 sai
good, bad = 700, 300
print("\nLọc 1.000 vết gọi công cụ")
for name, lose_good, lose_bad in (("định dạng", 0, 100), ("chạy thật", 0, 120), ("đọc lại ý nghĩa", 35, 60)):
    good, bad = good - lose_good, bad - lose_bad
    print(f"  sau bước {name:16}: giữ {good + bad}, đúng {good / (good + bad):.1%}")

# 3. Token nào nằm trong loss, và một token quyết định bị chìm
call, result, answer = 30, 200, 40
print(f"\nVết có {call + result + answer} token, chấm {call + answer}; quên che thì công cụ chiếm {result / (call + result + answer):.1%} loss")
def mean_loss(p_first, p_rest=.98, n=call + answer):
    return (-log(p_first) - (n - 1) * log(p_rest)) / n
for p in (.3, .9):
    print(f"  xác suất mở lời gọi {p:.1f}: loss của token ấy {-log(p):.3f}, loss trung bình 70 token {mean_loss(p):.3f}")

# 4. Một trăm lời gọi, hai cách chấm. Công cụ thật (đồ chơi): orders(khách, trạng thái, giới hạn)
def world(rows):
    def orders(customer, status="mọi", limit=10):
        found = [r for r in rows if r[0] == customer.strip().lower() and status in ("mọi", r[1])]
        return tuple(found[:limit])
    def refunds(customer):
        return tuple(r for r in rows if r[0] == customer.strip().lower() and r[1] == "hoàn")
    return {"orders": orders, "refunds": refunds}
A = world([("lan", "đã trả", 120), ("lan", "đã trả", 80), ("minh", "chờ", 45), ("minh", "hoàn", 60)])
B = world([("lan", "đã trả", 120), ("lan", "chờ", 30), ("minh", "chờ", 45), ("minh", "hoàn", 60), ("minh", "đã trả", 10)])

def run(tools, c):
    try:
        return tools[c[0]](**c[1])
    except (KeyError, TypeError):
        return "lỗi"
paid = ("orders", {"customer": "Lan", "status": "đã trả"})
wait = ("orders", {"customer": "Minh", "status": "chờ"})
back = ("refunds", {"customer": "Minh"})
pairs = [(paid, paid)] * 30 + [(wait, wait)] * 30 + [(back, back)] * 28
pairs += [  # năm lời gọi viết khác mà cùng ý
    (paid, ("orders", {"customer": "lan", "status": "đã trả"})),
    (paid, ("orders", {"customer": "Lan ", "status": "đã trả"})),
    (paid, ("orders", {"customer": "Lan", "status": "đã trả", "limit": 10})),
    (wait, ("orders", {"customer": "Minh", "status": "chờ", "limit": 10})),
    (back, ("refunds", {"customer": "minh"})),
]
pairs += [  # hai lời gọi sai tham số nhưng gặp may trên dữ liệu A
    (paid, ("orders", {"customer": "Lan"})),
    (paid, ("orders", {"customer": "Lan", "status": "mọi", "limit": 2})),
]
pairs += [  # năm lời gọi hỏng thật: hai sai công cụ, hai sai tham số, một công cụ bịa
    (wait, ("refunds", {"customer": "Minh"})), (paid, ("refunds", {"customer": "Lan"})),
    (paid, ("orders", {"customer": "Minh", "status": "đã trả"})), (wait, ("orders", {"customer": "Lan", "status": "chờ"})),
    (back, ("list_refunds", {"customer": "Minh"})),
]
tree = [g == c for g, c in pairs]
one = [run(A, g) == run(A, c) for g, c in pairs]
two = [o and run(B, g) == run(B, c) for o, (g, c) in zip(one, pairs)]
print(f"\n{len(pairs)} lời gọi: khớp cây cú pháp {sum(tree)}, chạy ra đúng trên dữ liệu A {sum(one)}, đúng trên cả A và B {sum(two)}")
print(f"  khác đáp án về cú pháp {tree.count(False)}, trong đó chạy ra đúng {sum(o and not t for o, t in zip(one, tree))}, mà {sum(o and not w for o, w in zip(one, two))} là nhờ may")

# 5. Nhiều lời gọi: độ dài đường phụ thuộc dài nhất, và chấm kiểu phải đúng hết
DEPS = {"tìm mã khách": [], "đơn hàng": ["tìm mã khách"], "điểm thưởng": ["tìm mã khách"], "tỉ giá": [], "gửi thư": ["đơn hàng", "điểm thưởng", "tỉ giá"]}
def level(name):
    return 1 + max((level(d) for d in DEPS[name]), default=0)
print(f"\nNăm lời gọi: từng cái một cần {len(DEPS)} lượt, xếp theo phụ thuộc cần {max(map(level, DEPS))} lượt", {k: level(k) for k in DEPS})
print(f"Mỗi lời gọi đúng 95%, phải đúng cả năm: {.95 ** 5:.1%}")

# 6. Khi nào nên gọi: so giá của gọi thừa và quên gọi
def threshold(extra, miss):
    return extra / (extra + miss)
print(f"\nNgưỡng gọi: tra thời tiết (thừa 1, quên 4) {threshold(1, 4):.2f}; chuyển tiền (thừa 19, quên 1) {threshold(19, 1):.2f}")
print(f"Mỗi lượt gọi thừa 5%, sau 10 lượt có ít nhất một lần gọi thừa: {1 - .95 ** 10:.1%}")

assert (sum(tree), sum(one), sum(two)) == (88, 95, 93)
assert right_calls == sum(two) and right_calls + quiet == 161
