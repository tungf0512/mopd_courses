"""Mặt nạ loss cho quỹ đạo có tool, và lỗi token hóa lại."""
from math import exp, log

# (vai, số token, log-prob trung bình của model trên các token đó)
trace = [("đề bài", 60, -1.0), ("gọi tool", 25, -0.4), ("kết quả tool", 300, -2.5),
         ("gọi tool", 20, -0.5), ("kết quả tool", 180, -2.0), ("trả lời", 15, -0.2)]
trained = {"gọi tool", "trả lời"}
own = sum(n for role, n, _ in trace if role in trained)
tool = sum(n for role, n, _ in trace if role == "kết quả tool")
print("token model viết", own, "· token tool", tool, "· phần của tool nếu quên mặt nạ %.1f%%" % (100 * tool / (own + tool)))
good = sum(n * lp for role, n, lp in trace if role in trained) / own
bad = sum(n * lp for role, n, lp in trace if role != "đề bài") / (own + tool)
print("log-prob trung bình đúng %.3f, khi lẫn token tool %.3f" % (good, bad))


def encode(text, vocab):
    """Tokenizer tham lam: luôn lấy mảnh dài nhất."""
    out = []
    while text:
        piece = next(p for p in sorted(vocab, key=len, reverse=True) if text.startswith(p))
        out.append(piece)
        text = text[len(piece):]
    return out


vocab = {"a", "b", "c", "ab", "bc"}
sampled = ["a", "bc"]
again = encode("".join(sampled), vocab)
print("model sinh", sampled, "· giải mã rồi mã hóa lại", again)

# Ratio PPO khi trọng số CHƯA đổi: phải bằng 1.
logp = {("a",): log(0.3), ("a", "bc"): log(0.5), ("ab",): log(0.1), ("ab", "c"): log(0.6)}
seq = lambda t: sum(logp[tuple(t[: i + 1])] for i in range(len(t)))
print("ratio giả do token hóa lại %.2f" % exp(seq(again) - seq(sampled)))

assert (own, tool) == (60, 480) and round(tool / (own + tool), 3) == 0.889
assert again == ["ab", "c"] and round(exp(seq(again) - seq(sampled)), 2) == 0.4
