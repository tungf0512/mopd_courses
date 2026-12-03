# Rà soát nền tảng PPO và GRPO — 03/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Snapshot: `v5-ppo-grpo-foundations-2026-12-03`. Baseline: commit `bbeb6b4`, 149 mục điều hướng, 147 trang nội dung và 145 bài có quiz. Đợt này bổ sung nội dung và build HTML; **không chạy test suite, browser, lab, DDP hoặc training** theo yêu cầu.

## Kết quả rà soát

PPO/GRPO đã có phần nhập môn rộng: R3 có score-function/reward-to-go; R4 có four-case clipping và visualization; R10 có actor–critic/GAE với hai masks; HF3/HF4 tách reference/behavior/actor và tính một batch RLHF; VR4 có RLOO/ReMax/group centering; VR5/U1 có normalization, length và dynamic sampling. Vì vậy các chủ đề này được đánh dấu đã có hoặc có một phần, không bị coi là vắng mặt chỉ vì thiếu một từ khóa.

Khoảng trống là các dẫn xuất và phản ví dụ nối công thức với gradient/thao tác thật. Đã thêm **PG1–PG5** trước bài GRPO trong điều hướng, giữ các ID cũ và dẫn từ roadmap/R3/R4/GRPO/F2/HF4/VR4/VR5/U1/FW3. [Audit matrix](../curriculum_data/ppo_grpo_v5/audit_matrix.json) ghi bằng chứng và phần cần bổ sung.

| Bài mới | Nền tảng được làm rõ | Bằng chứng người học cần tạo |
|---|---|---|
| PG1 — Return và local surrogate | Performance difference, old/new occupancy, first-order tangency và support | Suy telescoping identity và cây có surrogate tăng 0,25→0,30 nhưng return giảm 0,25→0,18 |
| PG2 — Clipping và vòng cập nhật | Ratio/log-ratio derivatives, plateau, baseline sau clip, epoch/minibatch/step và metrics | Tính plateau với KL không có hard bound; phân biệt outside fraction với flat fraction |
| PG3 — Group statistics | Variance-optimal baseline, self-inclusion/LOO, random std, constant/singleton groups | Suy b*, liệt kê chín ordered pairs và so hai gradient vectors không tỷ lệ |
| PG4 — KL value và KL gradient | k1/k2/k3, đúng sampling/support, frozen-sample backward và importance graph | Tính direct-k3 gradient −0,3 khác exact reverse-KL −0,3466 trong fixture |
| PG5 — Trọng số loss | Sequence-score, actual length/baseline, prompt weights, rank và accumulation denominators | Tính 3/16 khác 1/4; dựng global token mean thay mean local means |

Mỗi bài có mục tiêu/prerequisite, giải thích, phép suy, ví dụ tính tay, một lab standard-library, nguồn, 4 câu quiz có giải thích và 3 prompt Learning Studio. Tổng thêm **5 bài, 5 lab, 20 câu quiz, 15 prompt**. Nội dung giảng dạy mỗi bài khoảng **1.012–1.179 đơn vị whitespace**, không tính code/quiz/headings/objectives/summary/references. Độ dài là một chỉ báo phát hiện bài quá ngắn, không chứng nhận correctness hay hiệu quả giáo dục.

## Chỉnh nội dung liên quan

Đã áp **64 chỉnh sửa có guard old/new** trong R3, R4, GRPO, F2 và Dr. GRPO. Đây là số leaf/object edits, gồm diễn giải, quiz, code và URLs, không phải 64 lỗi toán độc lập. [Related corrections](../curriculum_data/ppo_grpo_v5/related_corrections.json).

- Bỏ cách định nghĩa toàn bộ GRPO/OPD/MOPD chỉ bằng việc thay advantage trong cùng một loss. Actor term chung chưa xác định sampling, KL, masks, reduction hoặc toàn pipeline.
- Sửa lời khẳng định PPO bắt buộc critic cùng kích thước policy. Chi phí và lợi ích của critic cần được so trong recipe/budget cụ thể.
- Sửa “single update nên clip không bao giờ kích hoạt” thành một kết luận có điều kiện về **actor=old trước một full-batch step**. Ratio bằng 1 vẫn có gradient; một epoch có thể gồm nhiều optimizer steps.
- Phân biệt lower bound của unclipped surrogate trên cùng batch với một bảo đảm về true return hoặc hard KL constraint. Baseline invariance cơ bản chưa đi qua min/clip tùy ý.
- Code PPO nhập môn đóng băng old denominator và advantage rõ ràng. Ví dụ GRPO cũ chỉ gán bằng selected log-probs để minh họa thời điểm trước step, không giả làm một lịch optimizer đã được mô phỏng.
- Nêu conditions của k3 value expectation và phân biệt với direct backward. K2 không nói chung unbiased; variance/nonnegativity/gradient là các tính chất riêng.
- Đặt claims Dr. GRPO về length/std và quality trong setup nguồn; một length curve hoặc inverse std chưa đủ kết luận nguyên nhân/hành vi mọi model. Constant groups cần xử lý 0/0 và vẫn có thể có auxiliary gradient.

## Nguồn và phạm vi xác minh

Đã đọc các đoạn liên quan của [TRPO](https://arxiv.org/pdf/1502.05477), [PPO §2–5](https://arxiv.org/pdf/1707.06347v2), [DeepSeekMath §4](https://arxiv.org/html/2402.03300v3), [Dr. GRPO §3](https://arxiv.org/html/2503.20783v2), [OpenAI Spinning Up](https://spinningup.openai.com/en/latest/algorithms/ppo.html) và [PyTorch 2.15 DDP design](https://docs.pytorch.org/docs/2.15/notes/ddp.html). [Source review](../curriculum_data/ppo_grpo_v5/source_review.json) ghi đoạn đọc, điều nguồn hỗ trợ và giới hạn.

Các cây, bandits, group enumeration và gradients nhỏ là phần giảng dạy tự suy; không gán thành benchmark hay output đã đo. Blog KL được dẫn trong tài liệu cũ không truy cập được qua công cụ ở lượt này; phần mới dùng DeepSeekMath Eq.4 cho dạng k3 và tự suy các graph identities, không tuyên bố đã đọc được blog.

Tái sử dụng metadata video Nathan Lambert đã ghim: Lecture 4 cho PG2/PG3 và Lecture 0 cho nền xác suất/KL của PG4. Không nói video đã giảng toàn bộ phản ví dụ mới, không thêm timestamps suy đoán hoặc xác nhận playback. Hiện toàn khóa có **41 bài gắn video, 46 vị trí bài giảng**, ngoài Q&A đính chính và resources. [Video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md).

## Artifact và trạng thái

- [PG1–PG2](../curriculum_data/ppo_grpo_v5/surrogates_clipping.md), [PG3–PG4](../curriculum_data/ppo_grpo_v5/groups_kl.md), [PG5](../curriculum_data/ppo_grpo_v5/weighting_contracts.md), [5 lab](../labs/ppo_grpo_v5/).
- [Inventory](../curriculum_data/ppo_grpo_v5/inventory.json): **154 mục điều hướng, 152 trang nội dung, 150 bài có quiz**; 178 code examples nhúng, 28 GPU scripts và 52 standalone Python labs toàn repo.
- CSV coverage/review, review ledger, manifest và số lượng kỳ vọng trong tests đã đồng bộ; tests không chạy. Các IDs cũ giữ nguyên; inventory tiến độ được tính sau khi đăng ký PG1–PG5.
- Build stage `source_and_tests/ppo_grpo_curriculum_v5.py` chạy sau distillation foundations, trước `LEARNING_IDS`; authoring transform và browser registration có guards. Build chỉ nhúng code/payload, không thực thi lab hoặc inline JavaScript.

Đã build HTML, parse Python/JSON, kiểm cú pháp inline JavaScript và diff whitespace. Đây là kiểm tra source/build/cú pháp, chưa xác nhận runtime rendering, lab outputs, distributed reduction runtime hoặc training quality. [Release status](../curriculum_data/ppo_grpo_v5/release_status.json) ghi scope và hash; các báo cáo PASS cũ chỉ thuộc snapshots gốc.
