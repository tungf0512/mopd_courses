# Dạy một mô hình tí hon làm toán

Dự án đi cùng khóa học MOPD. Bạn tự viết phần cốt lõi của một GPT rất nhỏ, SFT, GRPO, chưng cất từ hai teacher và một bản báo cáo. Mọi thứ chạy trên CPU, chặng lâu nhất khoảng một phút.

Hướng dẫn từng chặng: <https://tungf0512.github.io/mopd_courses/latest/mopd-course-research-edition-v5-learning-science.html#/du-an>

## Bắt đầu

Cần Python 3.10 trở lên.

    pip install torch numpy
    python run.py 1 --solution

Lệnh thứ hai chạy thử chặng 1 bằng lời giải, để biết máy đã sẵn sàng.

## Làm từng chặng

1. Mở file của chặng trong `student/`, viết vào chỗ ghi `VIẾT Ở ĐÂY`.
2. `python check.py 2` kiểm tra chặng 2 và nói rõ bạn vướng ở đâu.
3. `python run.py 2` cho mô hình học thật. Kết quả lưu ở `runs/`.

| Chặng | File | Bạn viết |
|---|---|---|
| 1 | `step1_losses.py` | softmax, cross-entropy, KL |
| 2 | `step2_model.py` | attention, một khối Transformer, dịch nhãn |
| 3 | `step3_sft.py` | mask của SFT |
| 4 | `step4_grpo.py` | phần thưởng, advantage theo nhóm, phép cắt |
| 5 | `step5_distill.py` | định tuyến hai teacher, loss chưng cất |
| 6 | `step6_report.py` | khoảng tin cậy, đếm đề bị quên |

Bỏ qua chặng nào cũng được: `run.py` tự dùng lời giải trong `solution/` và mô hình có sẵn trong `checkpoints/`.

Xem hết sáu chặng bằng lời giải, khoảng hai phút:

    python run.py all --solution

`checkpoints/teacher_minus.pt` là teacher trừ làm sẵn. Muốn tự tạo lại: `python run.py teacher --solution`.
