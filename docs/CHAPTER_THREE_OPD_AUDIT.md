# Rà soát Chương 3 · On-Policy Distillation

Rà 32 bài hiện có, gồm Chương 3–6, KD1–KD6, các bài F3/IT8/SF1/SD8/PG4/Chương 2/HF5/VR3 và MR1–MR14. Phạm vi đặt trọng tâm vào nền toán, trạng thái học, teacher feedback, triển khai và bằng chứng transfer của OPD. MR15 về collective multi-agent rewards nằm ngoài đợt này. [Bảng rà từng bài](../curriculum_data/chapter_three_v5/audit_matrix.json)

## Ba bài nền tảng mới

| Bài | Mục tiêu học và ví dụ |
|---|---|
| **OD1 · Sequence gradients** | Tính bốn joint probabilities, sequence KL và ba tọa độ derivative theo logits. Đối chiếu local/frozen-prefix update với reward-to-go score estimator. Theo dõi direct, occupancy và sampling paths. |
| **OD2 · Learner states và replay** | Theo learner error states, toy error-cost bound, dataset aggregation và label snapshots. Tính fresh/replay shares và so sampling mixtures theo response với theo action. Kiểm recovery và privileged information. |
| **OD3 · Teacher queries** | Chọn estimator theo quyền teacher access. Dựng hai teacher tails có cùng top-1 nhưng KL khác nhau. Suy mean/variance của query selection trên frozen rows và đọc teacher cost theo forward, tokens và labels. |

Các bài được chèn ngay sau Chương 3. Tổng cộng có 18 câu quiz, 9 prompts Learning Studio và 3 lab standard-library.

## Những phần được làm sâu trong bài hiện có

| Vùng | Nội dung |
|---|---|
| Chương 3 | Worksheet Bernoulli tính reverse KL, log-ratio và exact score direction. Giải thích graph của sampled score surrogate. Theo một response qua rollout, teacher scoring, shifting, masks, snapshots và reduction. |
| KD1–KD5 | Hard sampled labels so với soft targets, temperature, immediate/future gradients, mixture units, sentinel checks ở target và prefix, capacity so với thiếu thông tin đầu vào. |
| Chương 4–6 | Selected log-ratio so với KL expectation, tích local ratios trên chuỗi, supervision so với mismatch weight và một ví dụ outcome objective xung đột với teacher matching. |
| MR1–MR6 | Dataset aggregation và state mixture, exact gradient oracle, teacher compute accounting, query propensities, actual optimizer displacement và target shifts. |
| MR7–MR14 | Common event space, recovery retention, teacher/data/evaluation randomness, controlled experiments, sampled teacher targets, privileged context, top-k information và pairwise weighting. |
| SF1/IT8/SD8 | Student prefix với teacher action label, occupancy derivative và actual law của teacher-mixed rollout. |

26 bài được mở rộng tại đúng ID. Có 14 chỉnh sửa theo giá trị cũ ở các đoạn giải thích, tóm tắt và quiz. Sơ đồ OPD có ba nhãn được sửa để khớp sampled-token branch đang minh họa. Glossary runtime đã có hiệu chỉnh từ đợt distillation trước.

Các bài giữ nội dung hiện có gồm KD6 chuyên BinaryOPD/C-MOPD, các nền gradient và KL đã được mở rộng ở hai chương trước, và các bài thiết kế dữ liệu/feedback đã có protocol riêng. Bảng rà ghi quyết định theo từng ID.

## Nguồn và phạm vi suy luận

- Student-generated states, data-source mixtures và frozen sampler trong GKD. [Agarwal et al., §3](https://arxiv.org/html/2306.13649v3)
- Sequence reverse KL, single-step/long-term decomposition, teacher-mixed sampling và length normalization. [Gu et al., MiniLLM §2](https://arxiv.org/html/2306.08543v6)
- Interactive imitation, expert-state error compounding, learner states và dataset aggregation dưới assumptions của reduction. [Ross et al., DAgger](https://proceedings.mlr.press/v15/ross11a.html)
- Một implementation dùng immediate-token sampled supervision và tái sử dụng hạ tầng RL. [Thinking Machines Lab](https://thinkingmachines.ai/blog/on-policy-distillation/)
- Sequence-level imitation từ teacher outputs. [Kim & Rush](https://aclanthology.org/D16-1139/)

Các fixture gradient, replay, hidden-answer và query-selection được tự suy để giảng dạy. Chúng đi kèm finite distributions, conditioning và các assumptions cần thiết. Các bài research-track giữ phạm vi nghiên cứu gốc và thêm ví dụ nền, không được diễn giải là đã tái lập các nghiên cứu đó.

## Bản build

Snapshot v5 sau đợt này có 238 mục điều hướng, 236 trang nội dung, 234 bài có quiz, 262 ví dụ Python nhúng, 28 GPU scripts và 136 lab Python độc lập.

Đã build HTML, kiểm catalogue/CSV/ledger, IDs, lesson links, indices của quiz và cú pháp Python/JavaScript. Chưa chạy bộ test, lab bodies, browser rendering hoặc model training. Các đợt Chương 1 và Chương 2 vẫn nằm trong pipeline build hiện tại.
