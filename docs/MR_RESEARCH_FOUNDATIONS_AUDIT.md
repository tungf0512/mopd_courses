# Rà soát MR1–MR15 · Nền tảng và chiều sâu nghiên cứu

Đã đọc lại và làm sâu **toàn bộ 15 bài MR1–MR15** tại các ID hiện có. Thêm hai bài nền tảng **RF1–RF2** ngay sau MR15, trước khi đăng ký bộ đếm tiến độ. Phạm vi này là research track; các dependencies được liên kết để đọc tiếp, không nhận đã rà mới toàn khóa học trong đợt này. [Bảng rà từng bài](../curriculum_data/mr_research_v5/audit_matrix.json).

## Nội dung bổ sung trong 15 bài

| Bài | Điểm làm sâu |
|---|---|
| MR1 | Conditional hazards, lỗi tích lũy và recovery; expert-state disagreement khác terminal failure; assumptions của interactive imitation/DAgger. |
| MR2 | Local student/router/teacher derivatives và outer occupancy; cùng forward nhưng gradient khác khi detach. |
| MR3 | Headroom denominator và uncertainty; allocation coefficients khác parameter displacement; clocks và budget axes. |
| MR4 | MT-SDPO teacher plumbing; TrustMOPD v4 calibration, fixed candidate support, detached weights và geometric target; answer eligibility khác prefix teaching utility. |
| MR5 | Smoothness bound cho finite steps, tangent-direction counterexample, projection metric và final optimizer displacement. |
| MR6 | Duplicate-teacher counterexample; mean/sum delta thay temperature; logit composition khác parameter merging. |
| MR7 | Canonical token path khác decoded-text event; tokenizer normalization, preimage mass, alignment và bridge contracts. |
| MR8 | Evaluator drift khác model forgetting; no-update controls, replay state/label provenance và retention evidence. |
| MR9 | Primary budget/estimand, paired covariance, cluster units, teacher eligibility và search history. |
| MR10 | Mechanism/falsifier, implementation failure khác hypothesis failure, evidence ladder và informative negative results. |
| MR11 | Zero observed samples không có nghĩa zero probability; binomial upper bound, log-estimation bias và sample-only API contracts. |
| MR12 | Frozen parameters khác fixed features; privileged context visibility, two-stage teacher snapshot và target refresh. |
| MR13 | Ba normalization graphs cho outside-support gradients; generalized sparse-reverse toy khác paper restricted JSD; causal scope và recall trade-off. |
| MR14 | Relative logits từ full softmax, factorized pair objective/gradient, detached CSD surrogate/scale và weak-bridge counterexample. |
| MR15 | Causal shared-policy scores, action/observation masks, baseline leakage, finite-group GKPO identities và đúng comparator của source-reported results. |

Mỗi bài hiện có thêm **2 câu quiz** và **3 Learning Studio prompts được viết riêng**. Hai bài RF có prerequisites, objectives, worked examples, summary, nguồn, 6 quiz và 3 studio prompts mỗi bài. Tổng cộng **42 câu quiz mới**, **45 studio prompts cập nhật trong MR1–MR15**, **6 studio prompts cho RF1–RF2**, và **5 lab Python mới**.

## Hai bài nền tảng mới

- **RF1 · Moving objectives:** product/chain rule qua router và teacher, outer occupancy, snapshots và bilevel dependence, gradient surrogate khác scalar loss, exact factorized-pair example. Cùng loss2 có router gradient−.5 hoặc0 theo graph; pair value.74 có gradient(.76,−.72,−.04) dưới fixed weights.
- **RF2 · Collective credit:** joint likelihood của shared actors theo causal order, global return/credit variance, COMA-style baseline và descendant leakage, actor/critic detach, observation masks và joint importance sampling. Bernoulli toy có gradient.25, raw variance3/16 và perfect-Q counterfactual variance1/32; đây là finite derivations, không là measurements của COMA/Avalon.

Labs ở [thư mục MR research](../labs/mr_research_v5/) chỉ dùng standard library: `moving_objectives.py`, `collective_credit.py`, `support_gradients.py`, `csd_graph.py`, `gkpo_finite_group.py`. Build nhúng source vào bài, không chạy code.

## Độ chính xác và nguồn

Đã pin các phiên bản nguồn dùng cho nội dung mới; [source-review ledger](../curriculum_data/mr_research_v5/source_review.json) phân biệt abstract/metadata với selected full-text sections đã đọc. Riêng CSD đọc Eq7–8, Algorithm1 và Appendix Code1; TrustMOPD v4 đọc method/aggregation/protocol sections; PromptSD đọc teacher-construction và frozen two-phase protocol; Avalon đọc methodology, matched-token/derived-latency results và safety summary. Không nhận đã audit toàn bộ upstream code, reproduce training hay xác nhận current release availability.

Sửa **26 fields có old-value guards** và **6 đoạn nhãn/chú thích visualization**. Các sửa đáng chú ý: bỏ lời hứa paired bootstrap luôn giảm variance; giới hạn causal interpretation của matched support interventions; phân biệt random whole-response teacher choice với token mixture; ghi rõ derived latency và subset của extended-solo comparison. Safety reporting của Avalon dùng đúng run-level scope và range trong §5.3.1. Các kết quả empirical vẫn được gắn nhãn do nguồn báo cáo.

## Trạng thái bản cập nhật

Snapshot có **260 mục điều hướng, 258 trang nội dung, 256 bài có quiz, 289 ví dụ Python nhúng, 28 GPU scripts và 166 lab Python độc lập**. Đã build HTML và kiểm tĩnh authoring catalogue: IDs/links/headings, quiz answer keys, studio/CSV/ledger consistency, unchanged lessons, serialized payload và order trước progress registration, Python syntax và inline JavaScript syntax. Counts dự kiến trong test files được cập nhật theo catalogue.

**Không chạy test suite, lab, browser rendering, model training hoặc inference. Chưa commit/push.** Vì chưa render trong browser, giao diện và công thức chưa được xác nhận bằng kiểm tra hiển thị. [Release status](../curriculum_data/mr_research_v5/release_status.json).
