# Rà soát Chương 5 · Train–Inference Mismatch và IcePop

Rà 26 bài hiện có quanh Chương 5: probability/IS, policy surrogates, sampling contracts, reduction, precision/cache/MoE và các nhánh U2/U3. Làm sâu 16 bài tại đúng ID; 10 bài giữ các dẫn xuất đã có và được nối với nhánh mới. [Quyết định theo từng bài](../curriculum_data/chapter_five_v5/audit_matrix.json)

## Ba bài nền tảng mới

| Bài | Mục tiêu và ví dụ |
|---|---|
| **TM1 · Laws và prefix ratios** | Tách behavior, proximal, current và teacher/reference. Tính k=1,2, r=1,1 và tích1,32; chỉ ra clip r khác clip kr. Cây hai bước cho action-only mean0,5 nhưng target mean0,75; prefix correction khôi phục0,75. Phân biệt actual sampler, support và per-chunk versions. |
| **TM2 · Selection, bias và reductions** | Trên cùng hai outcomes, tính full mean1,4 và masked-IS mean0,8. Tách keep fraction0,5 với retained target mass0,8; so ba denominators. Suy discarded-contribution bound và masked score expectation0,16, làm rõ baseline cancellation. Gắn ESS với observed concentration và coverage riêng. |
| **TM3 · Numerical/router audit** | Suy bound2δ cho log-prob từ bounded final-logit perturbation. Dựng router near-tie flip. Tách numerical parity/repeatability/distributional equality; kiểm batch/cache/version controls. So hai pairs cùng ratio2 nhưng binary-KL acceptance khác nhau. |

Các bài chèn ngay sau Chương 5, có 18 câu quiz, 9 prompts Learning Studio và 3 lab standard-library. Phần giảng giải mỗi bài khoảng 891–953 từ, không tính code/quiz/nguồn. Các ví dụ có laws và assumptions cụ thể; độ dài không được dùng như chứng nhận correctness.

## Những lỗi và đoạn nông được sửa

- **IcePop indicator và full multiplier:** Ring-1T Eq.2 định nghĩa M(k)=k trong accepted interval,0 ngoài interval. Bài cũ có chỗ gọi nó là binary gate. Đã tách ký hiệu indicator M và full weight w=kM, sửa formula, math breakdown, code, quiz và widget cùng một convention.
- **Actor so với auxiliary loss:** bỏ khẳng định mask bắt buộc nhân chung mọi OPD/GRPO/KL terms. Nêu rõ graph của Ring-1T Eq.1 và yêu cầu mô tả masks riêng theo recipe. Mask direct actor contribution chưa freeze probabilities qua shared parameters hoặc optimizer.
- **Normalization của ratio toy:** thay Gaussian log-ratios mean0 tùy ý bằng hai Bernoulli laws đã chuẩn hóa. Suy E_b[k]=1 nhưng E_b[log k]=−KL(b||old), và giới hạn của sqrt(T) variance scaling. Widget noise của U3 được ghi rõ giả định, không là effect size đo được của R3.
- **Filtering và metrics:** thêm finite bias/denominator/baseline examples; không coi keep rate hay ESS là coverage certificate. Bỏ các suy diễn rare token luôn có ratio outlier, small mask fraction luôn vô hại, hoặc có universal threshold5% cho collapse.
- **Systems:** tách engine/config, sampler transforms và checkpoint lag. Giải thích R3 replay expert mask cùng recomputed training gates, khác replay mọi activations. Bổ sung R2/R3 route source và replay-path scope.
- **Numerics:** chuyển các khẳng định tuyệt đối về mixed-precision layout sang recipe có per-operation/accumulator/communication/optimizer dtype cụ thể.

Có 47 guarded field edits và hai guarded widget-region edits. Hai code blocks cũ được viết lại; không tăng số lượng code chỉ bằng việc tách ví dụ. Các câu hỏi chỉ ghi nhớ số mô hình áp dụng được thay bằng câu hỏi về cơ chế.

## Các bài hiện có được làm sâu

| Vùng | Nội dung bổ sung |
|---|---|
| Chương5, U3/U2 | Correction/actor factors, normalized ratios, local/trajectory scope, route sources và geometric mean khác exact IS. |
| GR3, PG2/PG4/PG5 | Clip không giao hoán với multiplication; weighted mass, baseline cancellation và denominator sau selection. |
| KD4, SD8, F8 | Teacher score khác behavior score; raw engine score khác transformed sampler score; versions theo chunk và fixed-ID audit. |
| B5/N3, KV3, S3/OP3 | Router boundary, replay-path gradients, cache provenance, final-logit bounds, mixed-precision scope và empty-actor-step policy. |
| VR5 | Generated/scored/accepted tokens, weighted mass và held-out population chưa bị selection. |

F1/PB2/MC1/R14/PG1/SD1/IT8/KL1/KL3 và Chương6 giữ nội dung nền đã có. Bảng rà ghi lý do giữ và các prerequisite/measurement assumptions tương ứng; không nhân đôi các bài vừa được làm sâu ở Chương 1–4.

## Nguồn đối chiếu

- Full IcePop weight, frozen old/inference denominator, actor surrogate và vị trí reference KL: [Ring-1T §2.3.2, Eq.1–3](https://arxiv.org/html/2510.18855v1#S2.SS3.SSS2). [Blog gốc](https://ringtech.notion.site/icepop) dùng làm provenance.
- Behavior/training laws và correction motivation: [Yao et al.](https://fengyao.notion.site/off-policy-rl).
- Inference-mask replay với gate recomputation: [R3 §4.1](https://arxiv.org/html/2510.11370v1#S4.SS1).
- Token surrogate, staleness và R2/R3 route-source/path bias: [Formulation and Practices §2–3](https://arxiv.org/html/2512.01374v1).
- Binary event partition và hai directions của KPop: [Ring-2.6 §3.2.3](https://arxiv.org/html/2606.15079v1#S3.SS2.SSS3). [Blog KPop](https://ringtech.notion.site/kpop) cung cấp bối cảnh.
- Numerical batch invariance và scope của execution parity: [Thinking Machines](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/).
- Implementation được pin tại [AReaL13353cc](https://github.com/areal-project/AReaL/commit/13353cc6767b7e47d45eed5fd87a0a6e669a246c): detached binary-KL inputs, maximum hai directions, threshold boundary và probability clamp. Không coi mô tả mở đầu PR là final API; các config flags ban đầu đã được refactor trong commit.

Các finite-tree, selection, baseline, bounded-logit và router examples được tự suy để giảng dạy. Không tái lập training curves hay benchmarks. Các improvements trong papers giữ phạm vi model/backend/recipe của tác giả, không được biến thành guarantee.

## Build và giới hạn xác minh

Snapshot hiện có 244 mục điều hướng, 242 trang nội dung, 240 bài có quiz, 268 ví dụ Python nhúng, 28 GPU scripts và 142 lab Python độc lập. Stage `chapter_five_v5.py` chạy sau Chương 1–4 và trước progress registration; IDs cũ được giữ.

Đã build HTML và kiểm tĩnh JSON/catalogue, lesson links, heading IDs, quiz answer indices, Python sources/embedded examples vừa sửa và cú pháp inline JavaScript. Đồng bộ coverage CSV, review ledger, count expectations và manifest. Không chạy test suites, lab bodies, browser rendering hoặc model training. Chưa commit hoặc push đợt cập nhật này.
