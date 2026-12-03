# Rà soát nền tảng DPO — 03/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Snapshot: `v5-dpo-foundations-2026-12-03`. Baseline: commit `0804f06`, 154 mục điều hướng, 152 trang nội dung và 150 bài có quiz. Đợt này bổ sung nội dung/build HTML; **không chạy test suite, browser, lab, trainer hoặc GPU training** theo yêu cầu.

## Kết quả rà soát

S6 đã có closed-form optimum, Bradley–Terry substitution, bốn log-probs, widget, GPU LoRA lab và overview IPO/SimPO/KTO. HF2 có reward identifiability/soft labels; HF3 đã suy finite KL objective; HF1/HF7 có data/evaluation; HF5 đã nêu offline/iterative và chosen likelihood có thể giảm. Vì vậy các chủ đề này được đánh dấu đã có hoặc có một phần, không coi là vắng mặt chỉ do thiếu một từ khóa.

Khoảng trống chính là phép suy nối các mảnh và các điều kiện làm implementation/logs có nghĩa. Đã thêm **DP1–DP5** trước S6 trong điều hướng, giữ các ID cũ và liên kết từ roadmap/S6/HF1–HF3/HF5/HF7/B4/B6/FW3. [Audit matrix](../curriculum_data/dpo_v5/audit_matrix.json) ghi bằng chứng và phần cần bổ sung.

| Bài mới | Phần nền tảng được làm đầy đủ hơn | Bằng chứng người học cần tạo |
|---|---|---|
| DP1 — Reward ↔ Policy ↔ Preference | Objective decomposition, inverse map, reward class, reference và same-prompt cancellation | Tính ví dụ generation B=0,5 nhưng BT preference B>A=0,8; giải thích ba đại lượng khác nhau |
| DP2 — Gradient và β | Logistic coefficient/curvature, actor=reference, β=0, fixed-gap so với optimum | Suy −βσ(−m)(∇a−∇b) và nonmonotonic coefficient theo β |
| DP3 — Pair scoring contract | Shifting/masks/EOS, shared prefix, sum/mean, truncation, adapters/cache | Tính margin 0,1ln(16/7), sum-to-mean sign flip và reference provenance |
| DP4 — Offline identifiability | Comparison components, unseen mass, support/coverage và separability | Tính family [2t,t,1−3t] có cùng pair loss nhưng utility ngoài dataset khác |
| DP5 — Noise và evaluation | Repeated-pair odds theo β/q, smoothing/noise/corrected risk, cycles và strict accuracy | Suy noisy rate 0,74, corrected-risk identity, cycle inconsistency và evaluation ba tầng |

Mỗi bài có mục tiêu/prerequisites, giải thích, dẫn xuất, ví dụ tính tay, một lab standard-library, nguồn, 4 câu quiz có giải thích và 3 prompt Learning Studio. Tổng thêm **5 bài, 5 lab, 20 câu quiz, 15 prompt**. Mỗi bài có khoảng **1.005–1.169 đơn vị whitespace** nội dung giảng dạy, không tính code/quiz/headings/objectives/summary/references. Độ dài chỉ là một chỉ báo phát hiện bài ngắn, không chứng nhận correctness hoặc hiệu quả học.

## Chỉnh bài S6 và visualization

Có **21 chỉnh sửa lesson fields có guard old/new** trong S6, cộng **3 chỉnh sửa có guard ở widget DPO**. Đây là số leaf/object/text edits, không phải 24 lỗi toán độc lập. [Related corrections](../curriculum_data/dpo_v5/related_corrections.json) · [Visual corrections](../curriculum_data/dpo_v5/visual_corrections.json).

- Sửa cách nói “một bước tối ưu, ổn định như supervised learning” thành single-stage preference objective có thể cần nhiều updates, với assumptions/chi phí dữ liệu còn nguyên vai trò.
- Phân biệt KL penalty với hard KL radius; β tại fixed checkpoint không tự có cùng cách đọc với β trong optimum reward cố định. Widget giờ ghi rõ **giữ log-ratio gap cố định**, hiển thị coefficient và không giả làm một training/KL experiment.
- Giữ implicit reward theo reference/β đúng vai trò đại diện reward class, không gọi nó là calibrated human utility. Margin/strict pair accuracy khác generation probability và human win rate.
- Nêu điều kiện của adapter reference: adapter mới trên base và retrain pretrained adapter có thể đi qua các source branches khác nhau. Không khẳng định tắt mọi adapter luôn khôi phục đúng SFT reference.
- GPU snippet khai báo standard sigmoid/reverse-KL/sequence-sum/dropout conventions và pin TRL source đã đọc. Hyperparameters là minh họa; chưa có learning curve, memory, throughput hoặc quality outcome được đo.
- Mốc loss ln2 cần actor/reference khớp scoring; metric strict-margin accuracy ở pin có thể bằng 0 khi mọi pair tie, trong khi predicted preference probability là 0,5. Không dùng đây làm baseline human win rate.

## Nguồn và implementation pin

Đã đọc phần liên quan trong [DPO §3–5 và Appendix A.1–A.2](https://arxiv.org/html/2305.18290v3), [IPO §3.2/§4](https://arxiv.org/html/2310.12036v2), [Robust DPO §2–3](https://arxiv.org/html/2403.00409v2), [TRL docs](https://huggingface.co/docs/trl/dpo_trainer) và source TRL tại commit [`eff0e0507d1a9b0030818e14152ab3dda17dc9cb`](https://github.com/huggingface/trl/tree/eff0e0507d1a9b0030818e14152ab3dda17dc9cb). [Source review](../curriculum_data/dpo_v5/source_review.json) · [Source pin/ranges](../curriculum_data/dpo_v5/source_pins.json).

Gradient mới được tự đạo hàm từ standard loss rồi đối chiếu main-text gradient của paper; ví dụ policy family, noisy-label algebra và số liệu toy là phần giảng dạy tự xây dựng. Không sao chép benchmark thành thành tích repo. Source upstream chỉ được đọc như text, không import hoặc train; pin TRL chưa là lockfile mọi dependency hay chứng nhận GPU runtime.

Tái sử dụng Nathan Lambert Lecture 6 cho DP1/DP2 như nền chung của DPO; không gán toàn bộ các phản ví dụ/source branches mới cho nội dung video. Hiện toàn khóa có **43 bài gắn video, 48 vị trí bài giảng**, ngoài Q&A đính chính/resources. Chưa xác nhận playback hoặc xem đầy đủ từng video. [Video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md).

## Artifact và trạng thái

- [DP1–DP2](../curriculum_data/dpo_v5/objective_gradients.md), [DP3–DP4](../curriculum_data/dpo_v5/contracts_coverage.md), [DP5](../curriculum_data/dpo_v5/noise_evaluation.md), [5 lab](../labs/dpo_v5/).
- [Inventory](../curriculum_data/dpo_v5/inventory.json): **159 mục điều hướng, 157 trang nội dung, 155 bài có quiz**; 183 code examples nhúng, 28 GPU scripts và 57 standalone Python labs toàn repo.
- CSV coverage/review, review ledger, manifest và số lượng kỳ vọng trong tests đã đồng bộ; tests không chạy. Bộ đếm được tính sau khi đăng ký DP1–DP5, IDs cũ giữ nguyên.
- Build stage `source_and_tests/dpo_curriculum_v5.py` chạy sau PPO/GRPO foundations, trước `LEARNING_IDS`; lesson corrections có guards ở authoring/browser registration, visual corrections có guards khi build. Code được nhúng, không thực thi lab/inline JavaScript lúc build.

Đã build HTML, parse Python/JSON, kiểm cú pháp inline JavaScript và diff whitespace. Đây là kiểm tra source/build/cú pháp, chưa xác nhận runtime rendering, interaction của widget, lab output hoặc trainer behavior trên máy. [Release status](../curriculum_data/dpo_v5/release_status.json) ghi scope/hash; các báo cáo PASS cũ giữ nguyên snapshot gốc.
