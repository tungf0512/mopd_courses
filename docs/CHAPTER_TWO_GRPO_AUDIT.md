# Rà soát Chương 2 · GRPO

Đợt này rà bài số 2 **GRPO** cùng 36 bài nối trực tiếp đến phần RL, PPO, RLVR, curriculum và credit assignment. Phạm vi gồm R1–R14, PG1–PG5, VR1–VR6 và C1, U1–U6, A1–A4. Các nhánh Offline RL, World Models, distillation và critic chuyên sâu được dẫn qua các bài liên quan. [Bảng rà từng bài](../curriculum_data/chapter_two_v5/audit_matrix.json)

| Vùng kiến thức | Nội dung làm sâu hoặc đã có trong v5 |
|---|---|
| Nền tảng RL | Thêm action/observation masks, Q theo continuation, reward-to-go, behavior drift, termination/truncation, Double DQN, GAE, belief và shaping. R5/R6/R8/R11 đã có toy examples và giả định cho bandit, DP, control và continuous policies. |
| GRPO và PPO | Bài GRPO có worksheet đi từ hai rewards đến năm ratio terms, plateau, hai reductions và gradient coefficients. PG1–PG5 thêm counterexamples cho occupancy, nhóm phụ thuộc, KL graph, clip metrics và prompt weighting. |
| RLVR | VR4–VR6 thêm đối chiếu group estimators, retry composition và selector evaluation. VR1–VR3 đã có task/reward contract, verifier audit, cold start, leakage và provenance. C1 làm rõ finite-k coverage, saturation và phạm vi kết luận. |
| Biến thể và ổn định | U1–U6 thêm ablation hai trục, ví dụ GSPO/CISPO, replay theo checkpoint, raw/behavior entropy, reward controls và giới hạn khi fit scaling curves. |
| Curriculum và credit | A1, A2, A4 thêm ảnh hưởng của label noise, nhóm phụ thuộc, cost of quotas và branch comparisons theo prefix. A3 đã có phần phân biệt entropy proxy với causal credit. |

## Ba bài mới sau GRPO

| Bài | Vấn đề và phép tính chính |
|---|---|
| **GR1 · Nhóm GRPO** | Tách mixed-group rate khỏi expected standardized score. Suy tổng binomial, so G dưới cùng số draws, rồi đổi cơ chế retry hoặc thêm shared mode để quan sát group distribution. |
| **GR2 · Credit theo prefix** | So hai action tại cùng history và continuation. Đối chiếu Q, V, advantages và một nhóm observed outcomes có dấu ngược. Thiết kế branch audit và tách local validity, terminal return, baseline và shaping. |
| **GR3 · Kiểm tra một update** | Nối rollout, reward, group và learner logs. Tính behavior/old/current ratios, phân biệt outside và plateau, đọc ESS, rồi cô lập lỗi version, masks, clipping và denominator. |

Ba bài có 12 câu quiz, 9 prompts Learning Studio và 3 lab Python standard library. 29 bài hiện có được mở rộng tại đúng ID. Có 39 chỉnh sửa đoạn giải thích, quiz hoặc tóm tắt với đối chiếu giá trị cũ. Snapshot v5 có 235 mục điều hướng, 233 trang nội dung và 231 bài có quiz.

## Nguồn chính

- Objective, outcome/process supervision, đồng hồ old/reference và Maj@K so với Pass@K. [DeepSeekMath §4 và §5.2](https://arxiv.org/html/2402.03300v3)
- Clipped policy surrogate và phương sai của advantage estimation. [PPO](https://arxiv.org/abs/1707.06347), [GAE](https://arxiv.org/abs/1506.02438)
- Dynamic sampling, loss theo token và xử lý overlong rollouts. [DAPO §3](https://arxiv.org/html/2503.14476v2)
- Geometric mean và clip theo sequence, cùng phép so trên MoE. [GSPO §4–5](https://arxiv.org/html/2507.18071v1)
- CISPO dùng importance weight đã clip và detach trong surrogate. [MiniMax-M1 §3.1](https://arxiv.org/html/2506.13585v1)
- Step supervision từ continuation và phạm vi kết luận finite-k. [Math-Shepherd](https://arxiv.org/abs/2312.08935), [Limit-of-RLVR §4](https://arxiv.org/html/2504.13837v1)

Đã build HTML, đối chiếu danh mục và liên kết, kiểm chỉ số đáp án và cú pháp Python/JavaScript. Lần cập nhật này chưa chạy suite, lab, browser rendering hoặc model training. Các ví dụ số học là fixtures giảng dạy, không phải benchmark tái lập.
