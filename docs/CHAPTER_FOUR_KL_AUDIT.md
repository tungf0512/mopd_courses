# Rà soát Chương 4 · Forward và Reverse KL

Đợt này rà 35 bài hiện có gắn với KL, từ Chương 4 và IT1–IT9 tới các nhánh distillation, PPO/GRPO và preference optimization. Mở rộng 18 bài tại đúng ID, giữ các dẫn xuất chuyên sâu đã có trong 17 bài còn lại. [Quyết định theo từng bài](../curriculum_data/chapter_four_v5/audit_matrix.json)

## Ba bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **KL1 · Partition, tail và event bounds** | Suy exact decomposition thành group KL và weighted within-group KL. Hai fixture bốn outcomes minh họa equality và discrepancy bị che. Tách top-k renormalization với tail bucket, binary event bounds và absolute/relative risk. |
| **KL2 · Fisher và trust geometry** | Suy local quadratic KL, categorical Fisher và logit gauge. Tính natural direction của Bernoulli ở hai hệ tọa độ. Phân biệt local step, finite acceptance, moving-old và fixed-reference tilt. |
| **KL3 · Measurement audit** | Rare-event fixture có true KL khoảng 0,99209 nat nhưng hơn 90% batches100 draws chỉ thấy k1 âm. Suy support condition và bias counterexample cho k3. Phân biệt hard/empirical/numerical zeros, clipping và outer sampling. |

Các bài được chèn ngay sau Chương 4, có 18 câu quiz, 9 prompts Learning Studio và 3 lab Python standard-library. Phần giảng giải của từng bài có khoảng 897–1.028 từ theo bộ đếm hiện có, không tính code/quiz/nguồn. Độ dài là một chỉ dấu biên tập; các phép suy luận và assumptions mới là cơ sở đánh giá nội dung.

## Bài cũ được làm sâu và sửa cách diễn giải

Chương 4 có worksheet Bernoulli tính hai loss values và student-logit derivatives, dẫn xuất forward Gaussian projection bằng moment matching, và constrained point-mass example làm rõ support. Các nhánh được nối với KL1–KL3 để đọc từ trực giác tới phép tính, gradient và measurement.

Widget cũ dùng đường cong vẽ sẵn, chưa chuẩn hóa, nhưng mô tả như kết quả fit và suy sang chất lượng văn bản. Đã ghi rõ phạm vi minh họa trong bài và ngay tại widget; sửa các notes, labels, câu giải thích và quiz liên quan. Widget vẫn là hình minh họa hình dạng, không có KL optimizer. Xóa attribution không có nguồn cho hình này tới MiniLM. Có 23 guarded field edits và 3 guarded widget-text edits, đối chiếu đúng giá trị ở snapshot trước.

| Vùng bài hiện có | Phần bổ sung |
|---|---|
| F2, PB3, IT4/IT5/IT6/IT9 | Target-entropy constants, directional Gaussian KL, support hai chiều của k3, local/finite distinction, moving-anchor fixture và rare-event measurement. |
| HF3, PG1/PG2/PG4 | Fixed-event risk bounds, average so với maximum-state KL, rare action vắng trong clipped batch và support counterexample của estimator. |
| KD1/KD2/KD3/KD5 | Temperature gradient scale, exact bucket/tail identity, common-weight joint convexity và constrained-family support. |
| MR7, MR13, U4 | Common event space qua tokenizer, sparse measurement scope và hai students cùng entropy nhưng KL/task direction khác nhau. |

DP1/IP1/KT2 đã có objective, reference và estimator-specific counterexamples. IT1/IT2/IT3/IT7/IT8 đã có foundations tương ứng. Các bài OD1/OD3, Chương 3/6, KD6, MR2/MR6/MR14 và OP1 giữ nội dung vừa được làm sâu ở các đợt trước. Bảng rà ghi lý do giữ cho từng ID; việc không thêm đoạn mới không được hiểu là bảo đảm đã kiểm nghiệm mọi kết luận thực nghiệm trong bài.

## Nguồn và phạm vi kiểm tra toán

- Conditional divergence, chain rule, common-map data processing và binary-event inequality: [MIT 6.441, Chương 2](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf).
- Joint convexity của KL: [MIT 6.441, Chương 4, §4.1](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/62759bed38f742cf4ed72f344ba40a3e_MIT6_441S16_chapter_4.pdf).
- Local linear/quadratic update, Fisher-vector products và acceptance bằng nonlinear line search: [Schulman et al., TRPO §7 và Appendix C](https://arxiv.org/html/1502.05477v5).
- Tài liệu đọc tiếp về [f-divergences của Polyanskiy–Wu](https://people.lids.mit.edu/yp/homepage/data/LN_fdiv.pdf) và [k1/k2/k3 của Schulman](https://joschu.net/blog/kl-approx.html). Bản truy cập nguồn đợt này chỉ lấy được phần mở đầu của tài liệu f-divergences; trang Schulman không truy cập trực tiếp được. Không ghi nhận hai nguồn này là đã đọc toàn văn trong đợt này.

Các finite fixtures, Gaussian moment calculation, Bernoulli derivatives, categorical Fisher, support correction của k3 và rare-event probabilities được tự suy trong bài. Chúng không phải kết quả chạy model hoặc tái lập paper. TRPO giữ rõ phân biệt giữa lý thuyết maximum-state và practical average-state constraint; không gắn improvement guarantee của lý thuyết cho mọi practical update.

## Build và giới hạn xác minh

Snapshot hiện có 241 mục điều hướng, 239 trang nội dung, 237 bài có quiz, 265 ví dụ Python nhúng, 28 GPU scripts và 139 lab Python độc lập. Stage `chapter_four_v5.py` chạy sau Chương 1–3 và trước progress registration; các IDs cũ được giữ.

Đã build HTML và kiểm tĩnh catalogue, lesson links, heading IDs, quiz answer indices cùng cú pháp Python/inline JavaScript. Đã đồng bộ CSV coverage, review ledger, số lượng dự kiến trong test và manifest. Không chạy bộ test, lab bodies, browser rendering hay model training. Chưa commit hoặc push các thay đổi của đợt này.
