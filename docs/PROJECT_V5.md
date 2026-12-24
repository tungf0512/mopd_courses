# Dự án xuyên khóa

Người học tự viết phần cốt lõi của một GPT tí hon, rồi dạy nó cộng và trừ. Trang hướng dẫn nằm ở `#/du-an` và `#/du-an/1` đến `#/du-an/6`.

## Các file

| Chỗ | Là gì |
|---|---|
| `project/solution/step*.py` | Lời giải. Đoạn người học phải viết được đánh dấu ngay trong file. |
| `project/student/step*.py` | Khung bài làm, sinh ra từ lời giải. Đừng sửa tay. |
| `project/check.py` | Kiểm tra từng chặng, nói bằng lời chỗ sai |
| `project/run.py` | Huấn luyện thật, lưu vào `project/runs/` (không đưa vào git) |
| `project/checkpoints/` | Mô hình có sẵn để ai kẹt vẫn đi tiếp |
| `curriculum_data/project_v5/0.md` đến `6.md` | Trang tổng quan và sáu trang hướng dẫn |
| `latest/mopd-du-an.zip` | Gói người học tải về |

## Sau khi sửa

```bash
python source_and_tests/project_tool.py
python project/check.py --solution
python project/run.py all --solution
python source_and_tests/build_learning_science_v5.py
```

Lệnh đầu sinh lại khung bài làm và gói zip. Lệnh thứ ba mất khoảng hai phút trên CPU. Nếu con số thay đổi quá một điểm phần trăm, hãy sửa bảng trong `0.md`; `test_run_v5.py` sẽ báo nếu bạn quên.

## Giới hạn

- Đây là mô hình đồ chơi. Nếu chỉ cần nó biết cộng và trừ, huấn luyện thẳng 1200 bước trên đủ loại đề cho kết quả tốt hơn. Dự án đi đường vòng để người học thấy từng kỹ thuật làm được gì.
- Các con số lấy từ seed 0. Seed 1 mới được thử ở chặng GRPO.
