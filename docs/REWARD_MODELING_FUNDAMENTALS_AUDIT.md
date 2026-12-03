# Rà soát nền tảng Reward Modeling — 03/12/2026

> Hồ sơ đợt RM1–RM6. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-reward-modeling-2026-12-03`. Baseline: commit `6dc6009`, 165 mục điều hướng, 163 trang nội dung và 161 bài có quiz. Đợt này bổ sung nội dung và build HTML; **không chạy test suite, browser, lab hoặc trainer** theo yêu cầu.

## Phạm vi và khoảng trống

B6 đã có preference RM, Goodhart, overoptimization và một best-of-N simulation. HF1/HF2/HF7 đã có data/rubric, Bradley–Terry loss/gradient, MLE, calibration cơ bản và evaluation; DP1–DP5 có reward identifiability/noise/coverage; A4/VR2 đã có process credit và verifier contracts. Các chủ đề này không bị coi là vắng mặt chỉ vì chưa có chương riêng.

Phần thiếu chủ yếu là phép suy và contracts nối từ observation tới scorer rồi tới quyết định. Đã thêm **RM1–RM6**, sau HF2 và trước HF3, giữ nguyên IDs cũ. [Ma trận prior coverage → gap → learner evidence](../curriculum_data/reward_modeling_v5/audit_matrix.json).

| Bài mới | Kiến thức được làm đầy đủ hơn | Bằng chứng người học cần tạo |
|---|---|---|
| RM1 — Neural scorer | Scalar head, sigmoid location, pooling/masks/EOS, head/backbone gradient, centering/scale và source contract | Chọn last-valid index cho left/right padding; suy gradient w/b; phân biệt pair-sum penalty với global-mean penalty |
| RM2 — Observation likelihood | PL ranking, composite pair loss, explicit ties/soft targets, rating units và weighting | Tính PL=1/3 khác composite=3/10; suy PL gradient; Davidson [1/4,1/4,1/2] |
| RM3 — Uncertainty | Group calibration, temperature route, ensemble gauges/probability mixtures, entropy decomposition, active audit và selective risk | Giải vì sao raw-score spread không là pair disagreement; tính I=0 hoặc ≈0,3681 và risk/coverage counterexample |
| RM4 — Optimization pressure | Selected distribution, rare-error amplification, fixed-set regret, pass@N/selection, ensemble/KL limits | Suy 1−(1−ε)^N; chứng minh regret≤2δ từ uniform error; lập stress protocol theo N/checkpoints |
| RM5 — Multi-objective | Rubric heads, Pareto/scalarization, scales/anchors/gating, missing labels, user mixtures và constraints | Suy ngưỡng w=0,625; dựng unit-rescaling reversal; so observed-cell/equal-head means |
| RM6 — Outcome/process | Preference/correctness/local validity/value targets, causal boundaries, missing/neutral labels, joint-event aggregation và dense reward | Suy chain rule và marginal bounds; tính product/min/mean rank reversal; phân biệt local PRM với critic Vπ |

Mỗi bài có mục tiêu/prerequisites, giải thích theo bước, công thức/dẫn xuất, ví dụ tính tay, một lab standard-library, sources, **4 quiz có lời giải và 3 prompt Learning Studio**. Tổng thêm **6 bài, 6 lab CPU, 24 quiz và 18 prompt**. Teaching-word counts từng bài có trong [inventory](../curriculum_data/reward_modeling_v5/inventory.json), loại code/quiz/headings/objectives/summary/references; độ dài là chỉ báo bài ngắn, không là chứng nhận correctness hoặc hiệu quả học.

## Đồng bộ các bài liên quan

Có **9 chỉnh sửa fields có guard old/new** trong B6, HF2 và A4, cùng crosslinks từ roadmap/resources, HF1/HF3/HF5/HF7, KT1, VR2 và FW3. Đây là số field edits, không phải chín lỗi toán độc lập. [Corrections](../curriculum_data/reward_modeling_v5/related_corrections.json).

- B6 phân biệt controls giảm rủi ro với hard quality guarantees: KL/ensembles/verifiers không tự loại mọi reward hacking.
- HF2 giữ phần nhập môn và nối tới RM1–RM6 cho những derivations/contracts mới.
- A4 bỏ khẳng định bao quát rằng một loại outcome verifier luôn khó hack hơn process model; scope empirical PRM comparison theo nghiên cứu MATH/budget đã đọc. Local validity, continuation value và process-score reductions được tách rõ ở RM6.

Không thêm GPU training recipe hoặc sửa pin/lab GPU lịch sử. Không thêm video mapping mới: toàn khóa vẫn có 15 video Nathan Lambert, 43 bài gắn video và 48 placements, ngoài Q&A/resources.

## Primary sources và source pin

Đã đọc phần liên quan của [InstructGPT §3.5](https://arxiv.org/html/2203.02155v1), [Christiano et al. §2.2](https://arxiv.org/html/1706.03741v4), [PL Eq.1–2 trong Nguyen & Zhang](https://ojs.aaai.org/index.php/AAAI/article/download/26114/25886), [Newman §6 về Davidson ties](https://www.jmlr.org/papers/volume24/22-1086/22-1086.pdf), [Guo et al. về calibration/temperature](https://arxiv.org/html/1706.04599v2) và [Deep Ensembles §2](https://arxiv.org/html/1612.01474v3).

Các phần downstream dựa vào framing/phạm vi của [Gao et al. về proxy/gold overoptimization](https://arxiv.org/html/2210.10760v1), [ArmoRM §3.1–3.2](https://arxiv.org/html/2406.12845v1) và [Let’s Verify Step by Step §2.5–2.6/Appendix E–F](https://arxiv.org/html/2305.20050v1). Probability-tree/entropy/regret/units/event-bounds examples là derivations tự xây từ assumptions được khai báo, không là benchmark hoặc model outputs đã đo. Không gán kết quả calibration classification của Guo et al. thành bằng chứng mọi RM đã calibrate.

Đã đọc [RewardTrainer tại TRL `1e5490f`](https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/reward_trainer.py): chosen-then-rejected collator, masks/right padding, `num_labels=1`, nhánh EOS/template/filtering, scalar logits, optional margin và pair-sum centering. Pooling/position handling thuộc model class, chưa được xác minh chỉ từ trainer. Các passages chỉ đọc như text, không import upstream Python. [Pin/ranges](../curriculum_data/reward_modeling_v5/source_pins.json) · [Source review/limits](../curriculum_data/reward_modeling_v5/source_review.json).

## Artifact và kiểm tra tĩnh

- [RM1–RM2](../curriculum_data/reward_modeling_v5/scorer_observations.md), [RM3–RM4](../curriculum_data/reward_modeling_v5/uncertainty_optimization.md), [RM5–RM6](../curriculum_data/reward_modeling_v5/objectives_process.md), [6 lab](../labs/reward_modeling_v5/).
- Inventory mới: **171 mục điều hướng, 169 trang nội dung, 167 bài có quiz; 195 Python code examples, 28 GPU scripts và 69 standalone labs** toàn repo. CSV/ledger/manifest và count expectations trong test source được đồng bộ; tests không chạy.
- Stage `source_and_tests/reward_modeling_v5.py` chạy sau IPO/SimPO/KTO, trước `LEARNING_IDS`; authoring/browser registration có guards cho corrections. Build nhúng lab source, không thực thi code đó.

Đã build HTML, parse Python/JSON, kiểm cú pháp inline JavaScript và diff whitespace. Phạm vi này không xác nhận runtime rendering/interactions, lab outputs, neural training, source compatibility, calibration/quality thực hoặc video playback. [Release status và HTML hash](../curriculum_data/reward_modeling_v5/release_status.json); các báo cáo PASS cũ giữ đúng snapshot gốc.
