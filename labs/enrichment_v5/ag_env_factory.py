"""Biến một pull request thành đề RL: ba điều kiện, test chập chờn, và chi phí thật."""
import random

# Một "kho mã" tí hon: bản lỗi, bản vá thật, và vài bản vá sai
def broken(xs): return sum(xs) / len(xs)                 # sập khi rỗng
def golden(xs): return sum(xs) / len(xs) if xs else 0.0
def lazy(xs): return 0.0                                  # chỉ cứu ca rỗng, phá phần còn lại
tests = {"trung bình thường": lambda f: f([1, 2, 3]) == 2, "một phần tử": lambda f: f([5]) == 5, "danh sách rỗng": lambda f: f([]) == 0}
def run(f, names=tests):
    out = {}
    for name in names:
        try: out[name] = bool(tests[name](f))
        except Exception: out[name] = False
    return out

before, after = run(broken), run(golden)
fail_to_pass = [t for t in tests if not before[t] and after[t]]
pass_to_pass = [t for t in tests if before[t] and after[t]]
valid = bool(fail_to_pass) and all(after.values()) and all(after[t] for t in tests if before[t])
print("hỏng trước, đạt sau:", fail_to_pass, "| phải giữ:", pass_to_pass, "| đề hợp lệ:", valid)
def reward(patch): return int(all(run(patch, fail_to_pass + pass_to_pass).values()))
only_target = int(all(run(lazy, fail_to_pass).values()))
print(f"bản vá lười: chỉ chấm test mục tiêu {only_target}, chấm đủ cả hai nhóm {reward(lazy)}; bản vá thật {reward(golden)}")

print("phễu SWE-rebench: 450.000 PR -> 21.336 đề, giữ %.1f%%; từ 3.468 kho, trung bình %.1f đề mỗi kho" % (21336 / 450000 * 100, 21336 / 3468))

# Test chập chờn: vẫn lọt qua khâu kiểm một lần
def false_valid(flake):                                    # test không liên quan, trượt ngẫu nhiên với tỉ lệ flake
    return flake * (1 - flake)                             # trượt ở lần "trước", đạt ở lần "sau"
print("test chập chờn lọt làm test mục tiêu:", {f: round(false_valid(f), 3) for f in (0.02, 0.1, 0.3)})
def repeated(flake, k): return (flake ** k) * ((1 - flake) ** k)
print("chạy lặp 3 lần mỗi phía:", {f: round(repeated(f, 3), 5) for f in (0.02, 0.1, 0.3)})
rng = random.Random(0)
suite, flake = 40, 0.01
ok = sum(all(rng.random() > flake for _ in range(suite)) for _ in range(20000)) / 20000
print(f"bản vá đúng, 40 test, mỗi test chập chờn 1%: chỉ được chấm đạt {ok:.2f} (công thức {0.99 ** 40:.2f})")

# Chi phí trên một rollout có ích
def cost(build, tasks, epochs, rollouts, run_cost, useful):
    n = tasks * epochs * rollouts
    return (build + n * run_cost) / (n * useful)
print("website giả lập 20.000 đô, 50 việc, 8 rollout, chạy 0,02 đô:")
for epochs, useful in ((1, 0.2), (10, 0.2), (10, 0.7)):
    print(f"  {epochs:2} lượt, {useful:.0%} nhóm có tín hiệu: {cost(20000, 50, epochs, 8, 0.02, useful):.2f} đô mỗi rollout có ích")

assert valid and fail_to_pass == ["danh sách rỗng"] and only_target == 1 and reward(lazy) == 0 and reward(golden) == 1
assert abs(ok - 0.99 ** 40) < 0.02 and repeated(0.1, 3) < false_valid(0.1) / 50
