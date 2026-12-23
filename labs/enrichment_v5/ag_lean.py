"""Một trợ lý chứng minh tí hon: trạng thái là các mục tiêu, hành động là tactic, luật chơi do kernel giữ."""
from heapq import heappop, heappush

# Mục tiêu: ("pos", biểu thức). Biểu thức: "x", "sin x", ("*", a, b), ("+", a, b), ("sq", a)
HYP = {("pos", "x"), ("lt_pi", "x")}
def tactic(goal, name):
    """Trả về danh sách mục tiêu con, hoặc None nếu tactic không áp dụng được."""
    kind, e = goal
    if name == "exact h" and goal in HYP: return []
    if name == "sin_pos" and goal == ("pos", "sin x"): return [("pos", "x"), ("lt_pi", "x")]
    if name in ("mul_pos", "add_pos") and isinstance(e, tuple) and e[0] == ("*" if name == "mul_pos" else "+"):
        return [(kind, e[1]), (kind, e[2])]
    if name == "sq_pos" and isinstance(e, tuple) and e[0] == "sq": return [(kind, e[1])]
    return None
NAMES = ("exact h", "mul_pos", "add_pos", "sin_pos", "sq_pos")

def check(goal, script):
    """Kernel: chạy lại từng bước; chỉ đạt khi không còn mục tiêu nào."""
    goals = [goal]
    for name in script:
        if not goals: return False
        result = tactic(goals[0], name)
        if result is None: return False
        goals = result + goals[1:]
    return not goals

theorem = ("pos", ("*", "x", "sin x"))
proof = ["mul_pos", "exact h", "sin_pos", "exact h", "exact h"]
print("0 < x·sin x:", check(theorem, proof), "| bỏ bước cuối:", check(theorem, proof[:-1]))
goals = [theorem]
for name in proof:
    goals = tactic(goals[0], name) + goals[1:]; print(f"  {name:8} -> còn {len(goals)} mục tiêu", goals)

def search(goal, prior, budget=2000):
    """Tìm theo tổng chi phí -1 mỗi bước, thử tactic theo thứ tự policy ưa thích."""
    heap, seen, tried, order = [(0, 0, (goal,), ())], set(), 0, 0
    while heap and tried < budget:
        cost, _, goals, script = heappop(heap)
        if not goals: return list(script), tried
        if goals in seen: continue
        seen.add(goals)
        for name in sorted(NAMES, key=lambda n: -prior.get(n, 0)):
            tried += 1; result = tactic(goals[0], name)
            if result is not None:
                order += 1; heappush(heap, (cost + 1, order, tuple(result) + goals[1:], script + (name,)))
    return None, tried
big = ("pos", ("+", ("*", "x", ("sq", "sin x")), ("*", ("sq", "x"), "x")))
script, tried = search(big, {})
print("0 < x·sin²x + x²·x:", script, "| số tactic đã thử", tried, "| phần thưởng", -len(script))
print("mục tiêu sai 0 < -x:", search(("pos", "-x"), {})[0])

# Điểm yếu của bộ chấm: chỉ hỏi "có lỗi không" thì tiên đề tự khai cũng qua
def naive(text): return "error" not in text
def strict(text): return naive(text) and "axiom" not in text and "sorry" not in text and "theorem goal" in text
for text in ("theorem goal := by simp", "axiom goal : False", "theorem goal := by sorry"):
    print(f"{text!r:32} chấm lỏng {naive(text)}, chấm chặt {strict(text)}")

# pass@k thật so với "mọi đề khó như nhau"
real = {1: 0.619, 32: 0.824, 8192: 0.889}
print("DeepSeek-Prover-V2 trên miniF2F:", real, "| nếu mọi đề có p = 0,619 thì pass@32 =", round(1 - (1 - 0.619) ** 32, 6))
assert check(theorem, proof) and not check(theorem, proof[:-1]) and check(big, script)
assert search(("pos", "-x"), {})[0] is None and naive("axiom goal : False") and not strict("axiom goal : False")
