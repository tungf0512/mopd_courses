# Bài thực hành Giai đoạn 1

Dùng Python standard library để tính lại các ví dụ của bốn bài. Mỗi file có thể chạy độc lập sau khi đã thử tính tay.

| Bài | File | Kết quả để đối chiếu |
|---|---|---|
| MC1 | [monte_carlo_design.py](monte_carlo_design.py) | Population mean 0,8. Control variate giữ mean 3,5 và giảm phương sai từ 3,25 xuống 1. |
| ST1 | [beta_prediction.py](beta_prediction.py) | Predictive một head 4/5, hai heads 2/3 khi dùng chung bias. |
| LM1 | [corpus_accounting.py](corpus_accounting.py) | Mix tài liệu 1:1 thành target-token mix 1:4. Targets 1,2,4,5 trong ví dụ hai documents. |
| LM2 | [likelihood_scoring.py](likelihood_scoring.py) | Overlap chấm positions 1–5 đúng một lần. Corpus PPL exp(1,8). |
