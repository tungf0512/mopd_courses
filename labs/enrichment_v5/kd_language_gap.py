"""Chưng cất một kỹ năng hẹp: đọc bảng kết quả, lọc dữ liệu thầy và canh kỹ năng hàng xóm."""
import unicodedata

base, teacher = {"Lào": 5.5, "Thái": 46.7}, {"Lào": 47.5, "Thái": 49.9}
runs = {                                          # số trong bài của Together AI, chrF++
    "SFT bản dịch người": (945, 0, 44.7, 5.3),
    "thầy, chỉ Lào": (965, 0, 41.8, 44.3),
    "thầy, Lào + Thái": (965, 989, 41.9, 47.4),
    "thầy, 4 lần Lào + Thái": (3834, 989, 44.3, 47.8),
}
def closed(s, lang): return (s - base[lang]) / (teacher[lang] - base[lang])
print("lần chạy                  Lào    đóng khoảng cách   Thái   đổi so với gốc")
for name, (_, _, lo, th) in runs.items():
    print(f"{name:24} {lo:5.1f} {closed(lo, 'Lào'):14.0%} {th:12.1f} {th - base['Thái']:+12.1f}")
best_one = max(runs, key=lambda r: runs[r][2])
kept = [r for r in runs if runs[r][3] >= base["Thái"] - 1.0]
best_two = max(kept, key=lambda r: runs[r][2])
print("chọn theo Lào thôi:", best_one, "| chọn khi buộc giữ tiếng Thái:", best_two)
print("tỉ lệ so với thầy %.0f%%, khác với tỉ lệ đóng khoảng cách %.0f%%" % (100 * 44.3 / 47.5, 100 * closed(44.3, "Lào")))

# Bộ lọc: ít nhất 70% chữ cái đúng hệ chữ, và không chép lại câu gốc
def share(text, low, high):
    letters = [c for c in text if unicodedata.category(c)[0] in "LM"]
    return sum(low <= ord(c) <= high for c in letters) / len(letters) if letters else 0.0
lao = lambda t: share(t, 0x0E80, 0x0EFF)
thai = lambda t: share(t, 0x0E00, 0x0E7F)
samples = {"đúng chữ Lào": "ສະບາຍດີ", "nhầm sang chữ Thái": "สวัสดี", "chép tiếng Anh": "Hello there", "trộn": "ສະບາຍດີ hello my friend"}
for name, t in samples.items():
    print(f"{name:20} Lào {lao(t):4.0%}, Thái {thai(t):4.0%} -> {'giữ' if lao(t) >= 0.7 else 'bỏ'}")

# Chi phí dữ liệu thầy theo giá trong bài: 2 đô / triệu token vào, 10 đô / triệu token ra
def price(n, tokens_in, tokens_out): return n * (tokens_in * 2 + tokens_out * 10) / 1e6
print(f"4.000 bản dịch, 175 token ra, giả sử 60 token vào: khoảng {price(4000, 60, 175):.2f} đô (bài báo cáo 7,46 đô)")

# Vì sao không OPD: xác suất của thầy nằm trên bộ token khác
student_vocab, teacher_vocab = ["ສະ", "ບາຍ", "ດີ"], ["ສະບາຍ", "ດີ"]
print("cùng một chữ, student cắt", len(student_vocab), "token, teacher cắt", len(teacher_vocab), "token; ghép lại giống nhau:", "".join(student_vocab) == "".join(teacher_vocab))

assert best_one == "SFT bản dịch người" and best_two == "thầy, 4 lần Lào + Thái"
assert abs(closed(44.3, "Lào") - 0.924) < 0.001 and lao(samples["đúng chữ Lào"]) == 1 and lao(samples["nhầm sang chữ Thái"]) == 0
