# Rà soát Chương 6 · Multi-Teacher On-Policy Distillation

Rà 31 bài hiện có: Chương6, KD1–KD5, MR3–MR14, OD1–OD3, TM1/TM2, RM5/PG5/A2/U7 và các case studies7–10. Mở rộng 20 bài tại đúng ID; sửa scope trong summaries của ba case studies; tám bài giữ nội dung nền đã có. [Bảng quyết định từng bài](../curriculum_data/chapter_six_v5/audit_matrix.json)

## Ba bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **MI1 · Objectives và Pareto** | Giải shared-scalar quadratic optimum θ*=2w−1, phân biệt compromise với việc đạt mọi minima. Suy scope positive-weight global optimum; dựng finite Pareto point không được linear sweep chọn. Nối sampler, multipliers, units và reduction với effective domain weights. |
| **MI2 · Teacher complementarity** | Bảng tám problems có A/B cùng6/8, C4/8 nhưng bổ sung hai cases. Tính oracle AB6/8, AC8/8, covariance−1/8 và majority ABC6/8. Phân biệt teacher quality, overlap, deployable routing và actual transfer. Tính positive forward/reverse disagreement floors. |
| **MI3 · Conditioning và composition** | Tách thông tin của router/teacher/student. Hidden route dẫn tới target compromise nếu student không thấy tag. Hai students có zero KL trên train00/11 nhưng khác10/01. Joint-success bounds, prompt/prefix coverage và held-out combinations được định nghĩa riêng. |

Các bài chèn ngay sau Chương6, có 18 câu quiz, 9 prompts Learning Studio và 3 lab standard-library. Phần giảng giải mỗi bài có khoảng919–950 từ, không tính code/quiz/nguồn. Độ dài là một chỉ dấu biên tập; các ví dụ có distributions, feasible families và assumptions cụ thể để người học tự kiểm tra.

## Chương chính và các bài hiện có được làm sâu

Chương6 có integration contract, các vai trò của domain sampler/loss weights, pooling taxonomy, local/sequence gradient scope, teacher complementarity và joint-task evaluation. Self teacher được tách thành initialization frozen, previous snapshot, parameter EMA và live student. Bernoulli-logit EMA example cho anchor probabilities0,8 →0,5 →1/3 khi actor ở0,2; đây là toy theo parameter, không phải averaging output probabilities của neural models.

Widget cũ chỉ tính arithmetic mixture nhưng gọi đó là target chung của MOPD. Đã thay bằng so sánh arithmetic/geometric pooling tại fixed prefix, ghi rõ hai objectives và giới hạn của hình. Khi mọi weights bằng0, hiển thị trạng thái chưa có normalized target; bỏ epsilon fallback tạo vector0 rồi chia bar cho0. Widget không chạy student training hoặc đo teacher correctness.

| Vùng hiện có | Phần bổ sung |
|---|---|
| KD1/KD3/KD4/KD5 | Temperature/scale, disagreement constants, Self/EMA contracts và feasibility/conditioning. |
| MR3/MR4/MR5/MR6 | Domain allocation, error overlap, Pareto stationarity và common-reference delta algebra. |
| MR8/MR9 | BWT/FWT so với peak forgetting; normalized oracle gap và cases denominator không hợp lệ. |
| MR10/MR11/MR12 | Controlled pool/recipe contrasts, text-only pool analysis và privileged input của teachers. |
| OD2/OD3 | Prompt-combination coverage và marginal teacher gain theo cost/query audit. |
| RM5/PG5/A2/U7 | Utility khác teacher-matching vector, reduction khác progress, feedback controller và preservation scope. |

Có 35 guarded field edits và một guarded widget-region edit. Phần tóm tắt Nemotron/DeepSeek/Kimi được sửa để không biến phase drift, causal convergence, restart-bias toy hoặc top-k ablation thành quy luật phổ quát. Phần thân các case study được giữ; không ghi nhận đã tái lập reports. KD2, MR7/MR13/MR14, OD1, TM1/TM2 và MiMo giữ các dẫn xuất/assumptions đang có; Table7 MiMo được đối chiếu lại từ primary report.

## Nguồn và phạm vi suy luận

- [Ma et al., MOPD §3](https://arxiv.org/html/2606.30406v1): hard-routed pipeline, local objective và hai implementations. Khóa học phân biệt fixed-prefix gradient với full sequence occupancy derivative; không lấy một immediate sampled-token expression làm universal exact sequence derivative.
- [MiMo-V2-Flash §4.4/Table7](https://arxiv.org/html/2601.02780v2): giữ số liệu per-task đúng phạm vi tác giả báo cáo; không suy “bảo toàn mọi peak” từ prose khi bảng vẫn có regressions.
- [Open-MOPD §3–4](https://arxiv.org/html/2608.19098v1): token disagreement test, domain budget, allocation và refresh là những hypotheses/ablations cụ thể, không là universal bottleneck diagnosis.
- [TrustMOPD §3](https://arxiv.org/html/2609.23697v1): displacement proxy/calibration, frozen weights và idealized utility-contrast assumptions. Proxy magnitude không được đổi tên thành calibrated correctness probability.
- [Sener & Koltun, §3](https://proceedings.neurips.cc/paper_files/paper/2018/file/432aca3a1e345e339f35a30c8f65edce-Paper.pdf): Pareto definitions và distinction giữa Pareto stationarity với optimality. Các quadratic/finite counterexamples được tự suy.
- [Dietterich, introduction](https://web.engr.oregonstate.edu/~tgd/publications/mcs-ensembles.pdf): accuracy/error diversity trong classification ensembles. Khóa học không chuyển ensemble-vote claims thành guarantee cho distillation.
- [Lake & Baroni, SCAN](https://arxiv.org/abs/1711.00350): bối cảnh đánh giá compositional generalization. Bit-context và joint-success fixtures là ví dụ tự suy, không tái lập SCAN.
- [GEM §2](https://arxiv.org/html/1706.08840v6#S2): BWT/FWT qua task-performance matrix. Peak forgetting được định nghĩa riêng và ghi mốc rõ.
- [RL’s Razor](https://arxiv.org/html/2509.04259v1): motivation và phạm vi RL/SFT–KL/forgetting; không diễn giải thành mọi on-policy/LoRA recipe đều giữ mọi skills.

Các analytic fixtures chỉ kiểm cơ chế dưới laws/constraints đã chỉ rõ. Oracle trên frozen teacher outputs chỉ upper-bound selection từ đúng outputs đó, không upper-bound mọi student generation. Phần chưa được thực thi hoặc empirical reports không được gắn nhãn là kết quả tái lập.

## Build và giới hạn xác minh

Snapshot hiện có 247 mục điều hướng, 245 trang nội dung, 243 bài có quiz, 271 ví dụ Python nhúng, 28 GPU scripts và 145 lab Python độc lập. Stage `chapter_six_v5.py` chạy sau Chương1–5 và trước progress registration; IDs cũ giữ nguyên.

Đã build HTML và kiểm tĩnh catalogue/JSON, lesson links, heading IDs, quiz indices cùng cú pháp Python/inline JavaScript. Coverage CSV, review ledger, count expectations và manifest được đồng bộ. Không chạy test suites, lab bodies, browser rendering hoặc model training. Chưa commit hoặc push thay đổi của đợt này.
