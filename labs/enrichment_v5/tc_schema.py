"""Từ chuỗi token tới một lời gọi hợp lệ: ba cánh cửa, máy trạng thái, che token và cái giá của bảng mô tả."""
import json
from functools import lru_cache
from math import log
import random

# 1. Sáu đoạn chữ, ba cánh cửa: đọc được JSON, khớp schema, đúng ý người dùng
TOOLS = {
    "get_weather": {"city": str, "unit": ("c", "f")},
    "get_forecast": {"city": str, "day": int},
}
WANT = {"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 1}}   # "Mai Hà Nội có mưa không?"
CALLS = [
    '{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 1}',
    '{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": "mai"}}',
    '{"name": "get_forecast", "arguments": {"city": "Hà Nội"}}',
    '{"name": "check_rain", "arguments": {"city": "Hà Nội"}}',
    '{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 0}}',
    '{"name": "get_forecast", "arguments": {"city": "Hà Nội", "day": 1}}',
]

def gate(text):
    try:
        call = json.loads(text)
    except ValueError:
        return 0, "không đọc được JSON"
    spec = TOOLS.get(call["name"])
    if spec is None:
        return 1, "công cụ không có trong danh sách"
    args = call["arguments"]
    if set(args) != set(spec):
        return 1, "thiếu hoặc thừa tham số"
    for key, kind in spec.items():
        if (args[key] not in kind) if isinstance(kind, tuple) else type(args[key]) is not kind:
            return 1, f"sai kiểu ở {key}"
    return (3, "đúng ý") if call == WANT else (2, "hợp lệ nhưng sai ý")

print("Sáu lời gọi đi qua ba cánh cửa")
levels = []
for i, text in enumerate(CALLS, 1):
    level, why = gate(text)
    levels.append(level)
    print(f"  {i}. {why}")
count = [sum(v >= k for v in levels) for k in (1, 2, 3)]
print(f"  đọc được {count[0]}/6, khớp schema {count[1]}/6, đúng ý {count[2]}/6")

# 2. Máy trạng thái cho {"day":<một hay nhiều chữ số>}; token có thể dài nhiều ký tự
HEAD = '{"day":'
START, DIGIT, MORE, END = 0, len(HEAD), len(HEAD) + 1, len(HEAD) + 2

def step(state, ch):
    if state is None or state == END:
        return None
    if state < DIGIT:
        return state + 1 if ch == HEAD[state] else None
    if ch.isdigit():
        return MORE
    return END if state == MORE and ch == "}" else None

def walk(state, token):
    for ch in token:
        state = step(state, ch)
    return state

VOCAB = ["{", '{"', '"', "day", 'day"', '":', ":", "1", "2", "12", "}", "2}", "2,", '"2"', "mai"]
index = {s: [t for t in VOCAB if walk(s, t) is not None] for s in range(END)}
print("\nSau", HEAD, "được phép:", index[DIGIT])
print("Sau", HEAD + "1", "được phép:", index[MORE])
first = [t for t in VOCAB if step(MORE, t[0]) is not None]
print("Nếu chỉ xem ký tự đầu, lọt thêm:", [t for t in first if t not in index[MORE]])

@lru_cache(None)
def ways(text):
    return 1 if not text else sum(ways(text[len(t):]) for t in VOCAB if text.startswith(t))
print("Số cách cắt chuỗi", HEAD + "12}", "thành token:", ways(HEAD + "12}"))

# 3. Bốn token, hai bị che; rồi so với điều kiện hóa cả lời gọi
P = {"get_weather": .30, "get_forecast": .20, "check_rain": .40, "Mai": .10}
FUTURE = {"get_weather": .2, "get_forecast": .9}      # mô hình tự viết nốt phần sau mà hợp lệ
Z = sum(P[t] for t in FUTURE)
mask = {t: P[t] / Z for t in FUTURE}
joint = {t: P[t] * FUTURE[t] for t in FUTURE}
whole = sum(joint.values())
cond = {t: joint[t] / whole for t in FUTURE}
print(f"\nCòn lại sau khi che: Z = {Z:.2f}, -ln Z = {-log(Z):.3f} nat")
print("Che rồi chia lại     :", {t: round(v, 2) for t, v in mask.items()})
print("Vừa chọn vừa hợp lệ  :", {t: round(v, 2) for t, v in joint.items()}, "tổng", round(whole, 2))
print("Điều kiện hóa cả câu :", {t: round(v, 2) for t, v in cond.items()})
print(f"Ratio giả nếu lưu log-prob sau khi che rồi tính lại từ mô hình gốc: {P['get_weather'] / mask['get_weather']:.2f}")
print(f"KL(che || điều kiện) ở chỗ chọn công cụ: {sum(mask[t] * log(mask[t] / cond[t]) for t in mask):.3f} nat")
print(f"Viết tự do rồi bỏ câu hỏng: trung bình {1 / whole:.1f} lần viết cho một lời gọi hợp lệ")

rng, kept, tries = random.Random(5), [], 0
while len(kept) < 20000:
    tries += 1
    tool = rng.choices(list(P), P.values())[0]
    if tool in FUTURE and rng.random() < FUTURE[tool]:
        kept.append(tool)
print(f"Mô phỏng 20.000 lời gọi giữ lại: get_forecast {kept.count('get_forecast') / 20000:.3f}, số lần viết mỗi lời gọi {tries / 20000:.2f}")

# 4. Bảng mô tả công cụ chiếm chỗ ở mọi lượt
tools, each, window, turn, turns = 20, 150, 32000, 2000, 30
desc = tools * each
print(f"\n{tools} công cụ x {each} token = {desc} token mô tả, bằng {desc / window:.1%} cửa sổ {window}")
print(f"Số lượt trọn vẹn trước khi đầy: không mô tả {window // turn}, có mô tả {(window - desc) // turn}")
print(f"Đọc lại trong {turns} lượt nếu không có cache: {desc * turns} token mô tả")

assert count == [5, 2, 1]
assert abs(cond["get_forecast"] - .75) < 1e-12 and abs(mask["get_weather"] - .6) < 1e-12
assert abs(kept.count("get_forecast") / 20000 - .75) < .02
