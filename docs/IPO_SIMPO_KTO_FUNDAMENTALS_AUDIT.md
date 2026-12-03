# Rà soát nền tảng IPO, SimPO và KTO — 03/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Snapshot: `v5-preference-methods-2026-12-03`. Baseline: commit `4870313`, 159 mục điều hướng, 157 trang nội dung và 155 bài có quiz. Đợt này bổ sung nội dung và build HTML; **không chạy test suite, browser, lab hoặc trainer** theo yêu cầu.

## Kết quả rà soát

S6 đã giới thiệu ba phương pháp; DP1–DP5 có derivation DPO, score contracts, coverage/noise; HF1–HF7 có loại nhãn, KL và evaluation. Các nền này được tái sử dụng. Phần còn thiếu là objective/estimator riêng của từng phương pháp và dẫn xuất nối tới source implementation. Đã thêm **IP1–IP2, SP1–SP2, KT1–KT2**, ngay sau S6, giữ nguyên IDs cũ. [Ma trận khoảng trống và bằng chứng](../curriculum_data/preference_methods_v5/audit_matrix.json).

| Bài mới | Nội dung nền tảng | Bằng chứng người học cần tạo |
|---|---|---|
| IP1 — Population objective | Identity-Ψ, expected wins gμ, opponent μ khác reference q, finite optimum và coverage | Suy π∝q exp(gμ/τ); tính p(A≻B)=0,8 nhưng π(A)≈0,5744; giải cycle |
| IP2 — Sampled estimator | Iid/symmetry, target 1/(2τ), gradient đổi chiều, noisy/conflicting pairs, score convention | Hoàn thành bình phương; tính h*=0,3/risk=0,16; giải triangle compromise |
| SP1 — Score và margin | Mean log-probability, β/γ/γ′, base logistic gradient, reference-free và shifted-score interpretation | Tính margin 0,2; giải vì sao đạt target vẫn có gradient; map source ratio |
| SP2 — Length/source contract | Rank reversal, shared-prefix weighting, masks/EOS và raw metric khác shifted margin | Dựng cây probability hợp lệ có geometric rank khác joint rank; suy hệ số shared score −1/6 |
| KT1 — Utility và labels | Binary rubric khác pair ranking, reference/point, bounded utility, stop-gradient và BCE comparison | Suy hai class losses/derivatives; giải saturation cả hai extremes; nêu pairs cả hai tốt/xấu |
| KT2 — Point và data weights | Biased mismatched-output proxy, clamp/rank/count conventions, sampling và class weights | Tính exact KL≈0,1927 nhưng proxy=0; phân biệt reductions; suy weighted masses |

Mỗi bài có prerequisites/mục tiêu, giải thích, dẫn xuất, ví dụ tính tay, một lab standard-library, nguồn primary, **4 câu quiz có lời giải và 3 prompt Learning Studio**. Tổng thêm **6 bài, 6 lab CPU, 24 quiz và 18 prompt**. Số đơn vị whitespace nội dung giảng dạy từng bài được ghi trong [inventory](../curriculum_data/preference_methods_v5/inventory.json), không tính code/quiz/headings/objectives/summary/references. Đây là chỉ báo bài ngắn, không là chứng nhận correctness hay learning effectiveness.

## Các phân biệt được chuẩn hóa

- IPO có finite squared gap target từ một population/estimator derivation; không coi target là win probability, không suy mọi neural run hết overfit hoặc convex theo weights. Paper sequence gaps và TRL mean-score convention được ghi riêng.
- SimPO cơ bản dùng softplus của shifted mean-score gap. γ là shift, γ/β là tham số ratio ở source đã ghim; đạt margin không cho zero gradient như IPO. Mean scores có thể đổi ranking và làm shared summands không khử. Shifted sigmoid được đọc như training surrogate, không như human win rate đã hiệu chuẩn cho cả hai orientations.
- Standard KTO cần reference q, dù không cần paired supervision. Utility không phải BCE; reference point được detached. Point từ mismatched outputs là biased batch surrogate, không là exact prompt-conditional KL. Weights tương tác với sampler và không tự sửa selection bias.
- Prospect theory là nguồn cảm hứng thiết kế của KTO; không khẳng định mọi người có cùng utility hoặc λ undesirable phải luôn lớn hơn λ desirable.

Có **6 chỉnh sửa fields có guard old/new trong S6** để nối lộ trình và làm rõ mô tả cũ; đây là số field edits, không phải sáu lỗi toán độc lập. Crosslinks từ roadmap/resources, DP1–DP4, HF1/HF3/HF5/HF7 nối tới các bài mới. [Corrections](../curriculum_data/preference_methods_v5/related_corrections.json).

## Nguồn và phạm vi đối chiếu

Đã đọc phần liên quan trong [IPO §5.1–5.3, Eq.8–17](https://arxiv.org/html/2310.12036v2), [SimPO §2 và Appendix E–F](https://arxiv.org/html/2405.14734v3), [KTO §4.1–4.2](https://arxiv.org/html/2402.01306v5). Các ví dụ hữu hạn và algebra mới được tự xây dựng từ objectives, không sao chép benchmark thành thành tích repo. [Source review](../curriculum_data/preference_methods_v5/source_review.json).

Source implementation được ghim theo passages đã đọc:

- [Authors SimPO `1b3e8f3`](https://github.com/princeton-nlp/SimPO/tree/1b3e8f3528a23bce3da514a2dce8ea7490d4bc75): base/smoothing/hinge branches, mean scores/masks, optional SFT và raw strict accuracy.
- [Authors HALOs `4831988`](https://github.com/ContextualAI/HALOs/tree/4831988636b4cbc1c30c0bce78df568cf0f8103b): sequence rewards, detached KTO point và denominator đếm nonzero rewards ở branch đã đọc.
- [TRL `1e5490f`](https://github.com/huggingface/trl/tree/1e5490f9ba4ed754e1625aaad276f0d3ead3d349): IPO completion means/target; KTO mismatched stream, local mean → gather means → clamp, detached point và class utilities. Không gán cùng denominator/reduction cho mọi framework hoặc release.

[Source pins và line ranges](../curriculum_data/preference_methods_v5/source_pins.json). Source upstream chỉ đọc như text, không import Python hoặc chạy trainer. Pin DPO lịch sử vẫn giữ nguyên. Không lock mọi dependencies hoặc chứng nhận runtime/GPU compatibility. Không thêm mapping video mới; toàn khóa vẫn có 15 video Nathan Lambert, 43 bài gắn video với 48 vị trí bài giảng, ngoài Q&A/resources.

## Artifact và kiểm tra tĩnh

- [IPO](../curriculum_data/preference_methods_v5/ipo.md), [SimPO](../curriculum_data/preference_methods_v5/simpo.md), [KTO](../curriculum_data/preference_methods_v5/kto.md), [6 lab](../labs/preference_methods_v5/).
- Inventory mới: **165 mục điều hướng, 163 trang nội dung, 161 bài có quiz; 189 code examples, 28 GPU scripts và 63 standalone labs** toàn repo. CSV coverage/review, ledger, manifest và count expectations trong test source đã đồng bộ; tests không chạy.
- Stage `source_and_tests/preference_methods_v5.py` chạy sau DPO foundations, trước `LEARNING_IDS`. Code chỉ được nhúng khi build; authoring/browser registration có old-value guards cho corrections.

Đã build HTML, parse Python/JSON, kiểm cú pháp inline JavaScript và diff whitespace. Phạm vi này không xác nhận runtime rendering, quiz interactions, lab output hoặc trainer behavior. Không thực thi inline JavaScript, browser, test suite, lab, training hoặc video playback trong đợt này. [Release status và HTML hash](../curriculum_data/preference_methods_v5/release_status.json); các báo cáo PASS cũ giữ đúng snapshot gốc.
