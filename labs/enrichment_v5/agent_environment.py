"""Môi trường nhiều lượt nhỏ nhất: sửa câu SQL, chấm trên các cơ sở dữ liệu ẩn."""
import sqlite3

BASE = [("Ada", "paid"), ("Ada", "paid"), ("Dev", "paid"), ("Dev", "pending")]
HIDDEN = {
    "gốc": BASE,
    "rỗng": [],
    "đổi người": [("Mira", "paid"), ("Mira", "paid"), ("Ada", "paid")],
    "trả ba lần": [("Lan", "paid")] * 3 + [("Ada", "pending")] * 2,
}
GOLD = "SELECT name FROM orders WHERE status='paid' GROUP BY name HAVING COUNT(*)>=2"


def run(rows, sql, budget=200_000):
    """Mỗi lần chạy có một database mới. Truy vấn quá dài bị ngắt."""
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE orders(name TEXT, status TEXT)")
    db.executemany("INSERT INTO orders VALUES(?,?)", rows)
    db.execute("PRAGMA query_only=ON")
    steps = [0]

    def tick():
        steps[0] += 1000
        return steps[0] > budget

    db.set_progress_handler(tick, 1000)
    try:
        return sorted(db.execute(sql).fetchall()), None
    except sqlite3.Error as error:
        return None, str(error)
    finally:
        db.close()


class SqlEnv:
    """Quan sát chỉ gồm dòng dữ liệu hoặc lỗi. Không bao giờ báo khớp hay chưa."""

    def __init__(self, max_turns=5):
        self.max_turns = max_turns

    def reset(self):
        self.turn, self.done = 0, False
        return "Khách nào có ít nhất hai đơn đã trả tiền? Bảng orders(name, status)."

    def step(self, kind, sql):
        assert not self.done, "episode đã kết thúc"
        self.turn += 1
        if kind == "submit":
            self.done = True
            return "", grade(sql)[0], True
        rows, error = run(BASE, sql)
        self.done = self.turn >= self.max_turns
        return error or str(rows), 0.0, self.done


def grade(sql):
    passed = [run(rows, sql) == run(rows, GOLD) for rows in HIDDEN.values()]
    return float(all(passed)), passed


env = SqlEnv()
print(env.reset())
for action in [("run", "SELECT nme FROM orders"), ("run", "SELECT name FROM orders WHERE status='paid'"), ("submit", GOLD)]:
    print(action[0], "->", env.step(*action))

tries = {
    "gian lận": "SELECT 'Ada'",
    "lỗi thật: = 2": GOLD.replace(">=2", "=2"),
    "viết kiểu CTE": "WITH c AS (SELECT name, COUNT(*) n FROM orders WHERE status='paid' GROUP BY name) SELECT name FROM c WHERE n>=2",
}
for name, sql in tries.items():
    print(f"{name:15} điểm {grade(sql)[0]} · từng database {grade(sql)[1]}")
loop = "WITH RECURSIVE t(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM t) SELECT COUNT(*) FROM t"
print("vòng lặp vô hạn:", run(BASE, loop))

assert grade(tries["gian lận"]) == (0.0, [True, False, False, False])
assert grade(tries["lỗi thật: = 2"])[1] == [True, True, True, False]
assert grade(tries["viết kiểu CTE"])[0] == 1.0
assert run(BASE, loop)[1] == "interrupted"
assert run(BASE, "DROP TABLE orders")[1] and run(BASE, GOLD)[0] == [("Ada",)]
