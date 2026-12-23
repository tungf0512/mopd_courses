# Tương tác để học qua dự đoán và thay đổi tham số

Snapshot ngày **12/12/2026** bổ sung **282 khối tương tác**, dùng **65 mô hình minh họa**, phủ **270 trang nội dung**. Mỗi trang có ít nhất một khối; O1–O9 có tổng cộng 21 khối. Welcome và glossary không được tính là trang nội dung.

Mở `latest/mopd-course-research-edition-v5-learning-science.html`, chọn bài, rồi dùng các nút **Thử để hiểu** ở đầu trang. Các khối được đặt trong phần đọc, trước summary và quiz. Giữ nguyên toàn bộ lời giảng, ví dụ Python, câu quiz, studio prompts và IDs tiến độ có trước đợt này; bộ đếm vẫn có **268 bài có quiz**.

## Cách dùng khi học

1. Đọc bối cảnh và công thức. Chỉ thay một tham số mỗi lần để thấy quan hệ trong mô hình đã cho.
2. Nhập một dự đoán số; chấp nhận dấu phẩy thập phân. “Kiểm tra dự đoán” phản hồi cùng giá trị đúng và cho mở lời giải.
3. Chọn **Bước tiếp** để đi qua phép tính, hoặc **Xem hết các bước**. Có thể xem lời giải ngay khi chưa nhập dự đoán.
4. **Ghim cấu hình A**, đổi tham số rồi đối chiếu A/hiện tại/thay đổi trong bảng. Biểu đồ đi kèm giúp đọc các giá trị.
5. Dùng tình huống đặt sẵn, **Đặt lại** hoặc **Ẩn kết quả để đoán lại**. Kết thúc bằng lời giải thích của chính mình về kết quả và trường hợp biên.

Các tương tác không tăng điểm quiz hoặc đánh dấu hoàn thành. Cấu hình được giữ trong bộ nhớ của phiên trang đang mở khi chuyển bài; reload sẽ đưa chúng về mặc định. Không cần API key, GPU, package mới hoặc gọi model. Fonts/KaTeX của phần website có trước vẫn theo cơ chế hiện hành; phần tương tác mới dùng native HTML/CSS/JavaScript và plain-text formulas.

## Những gì có thể thử

| Nhóm | Ví dụ thao tác và điều cần hiểu |
|---|---|
| Xác suất và thống kê | Đổi base rate trong Bayes; tăng n để so standard error; sửa expectation bằng importance weights; confidence và Brier score |
| Information Theory | Phân biệt H/CE/KL; giữ marginals nhưng đổi dependence; đổi đơn vị của biến liên tục; local ratio và prefix law |
| Linear Algebra | Quay vector để đọc projection/residual; thay spectrum và rank của truncated SVD |
| Gradient và optimization | Freeze so với detach; curvature/learning rate; EMA khi gradient đổi dấu; Adam bias correction; norm sau LayerNorm |
| Transformer và hệ thống | Attention mask rỗng/causal; relative phase RoPE; KV heads/context/bytes; token budget so với batch size; overflow softmax |
| Tokenization và SFT | Unicode normalization/bytes; từng bước BPE merge; attention mask khác loss mask; token mean khác mean-of-means; đếm LoRA parameters |
| Mid-training | Example shares khác token shares; adaptation/retention quadratic trade-off; long-context attention accounting |
| RL | Return, TD boundary, GAE, baseline cancellation, Double-Q selection/evaluation, shaping boundary, average reward và expected-cost constraint |
| PPO/GRPO | Đổi dấu advantage qua clip boundaries; zero-spread group; group mean/LOO và std conventions |
| RLHF và preference learning | Reward-score offset; DPO relative margin; IPO finite target; SimPO mean score/margin; KTO utility với anchor cố định |
| Distillation | Bernoulli KL gradients; arithmetic/geometric teacher pooling; routing theo domain; projection/capacity và query-cost accounting |
| Decoding và đánh giá | Greedy so với joint path; one-token speculative correction; conditional-IID pass@k; non-inferiority bound; factorial interaction |
| Diffusion | Reveal positions từng bước theo lịch AR/masked cố định; phân biệt lịch lộ tokens với model sinh đã train |

Một mô hình nền tảng được tái sử dụng khi nhiều bài cần cùng khái niệm. Các bài paper-specific có lời nối và giới hạn rõ: toy calculation không tái hiện toàn bộ thuật toán/paper được đặt tên trong bài.

## Phần Offline RL

| Bài | Số khối | Nội dung |
|---|---:|---|
| O1 | 2 | Hai worlds cùng khớp logged data; termination so với collection timeout |
| O2 | 3 | Hindsight return filtering; conditional-loss weighting; norm với scale cố định |
| O3 | 2 | CQL penalty gradient; Boltzmann probabilities từ Q-scores |
| O4 | 2 | Expectile/mean/quantile; lottery để phân biệt realized return và expected quality |
| O5 | 3 | Nonnormal transient growth; giới hạn LayerNorm; discrete-time gradient stability |
| O6 | 2 | Resampling đổi conditional outcomes; importance weights và concentration proxy |
| O7 | 2 | Positive-support Bernoulli KL; thiếu coverage ở unseen action |
| O8 | 2 | Model exploitation với uncertainty proxy/oracle; shared-data ambiguity dù ensemble đồng ý |
| O9 | 3 | Return conditioning; normalized desired RTG update; attention/loss-mask contract qua toy packing |

O7 không thay exact zero support bằng epsilon rồi gọi là cùng hard constraint. O8 “oracle” dùng true model error do ví dụ cung cấp. Toy packing của O9 không phải complete Decision Transformer implementation.

## Nguồn và cách kiểm tra

Các phép tính finite được suy trực tiếp từ assumptions hiển thị. Đã đối chiếu lại clipped objective với [Spinning Up PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html), asymmetric squared loss với [IQL §4.1](https://arxiv.org/html/2110.06169v1), log-sum-exp term với [CQL](https://arxiv.org/html/2006.04779v3), và logistic pair objective với [DPO §4, Eq. 7](https://arxiv.org/html/2305.18290v3). Các bài vẫn giữ nguồn tham khảo có trước. Đây là đợt bổ sung tương tác, không phải một literature/implementation audit mới cho mọi paper.

Đã build HTML, parse Python authoring, kiểm cú pháp inline JavaScript, so catalogue Python với runtime browser trên đủ 272 entries, và kiểm việc bỏ `conceptlab` trả lại nguyên bản mọi blocks cũ. Tất cả 270 trang được map, interaction IDs duy nhất và nằm trước summary/quiz; số từ lời giảng không tăng nhờ các widget.

Đã rà **1.509 cấu hình tính toán finite**, gồm defaults, presets và các biên tham số, cùng **24 mốc số học** và các identity checks: entropy/KL, gradient quadratic, PPO hai dấu, zero-spread group, expectile, matrix power, resampling, RTG, speculative correction, BPE, Unicode, model-error penalty. Đây là kiểm phép tính nhỏ; không chạy Python worksheets hoặc huấn luyện.

Preview có mục tiêu trên **6 trang O1/O4/O9/S3/F6/GRPO**, ở desktop 1366×1000 nền tối và mobile 390×844 nền sáng. Đã thao tác nhập số thập phân, xem lời giải, step, preset, slider/select, ghim A, quay lại bài, jump button, input lỗi, ẩn/đặt lại và reset bằng bàn phím. Không thấy page error hoặc tràn ngang trong những mẫu đã xem. Không phải kiểm render toàn khóa, screen-reader audit hoặc xác minh CDN/KaTeX.

**Không chạy bộ pytest, embedded/standalone Python labs, GPU/model training, tái lập benchmark hoặc kiểm tra GitHub Pages.** Tương tác chưa được đánh giá thực nghiệm về learning/retention gains.

## Nguồn biên soạn

- `curriculum_data/interactive_labs_v5/models.json`: title, question, assumptions, formula, controls và presets cho từng mô hình.
- `curriculum_data/interactive_labs_v5/assignments.json`: mapping đủ trang, lời nối, insertion index và guard của block gốc tại vị trí chèn.
- `curriculum_data/interactive_labs_v5/coverage.csv`: một dòng mỗi trang, số khối và model keys; `inventory.json` tổng hợp số lượng.
- `source_and_tests/interactive_labs_v5.js`: pure calculations, giao diện, prediction feedback, trace và session state.
- `source_and_tests/interactive_labs_v5.css`: styles được giới hạn trong `.clab` và `.clab-jump`, hỗ trợ hai themes và màn hình nhỏ.
- `source_and_tests/interactive_labs_v5.py`: authoring/runtime registration sau framework maps, trước `LEARNING_IDS`.
- `source_review.json`, `validation_notes.json`, `release_status.json`: nguồn, phạm vi kiểm tra và checksum snapshot.

Khi sửa lời giảng ở insertion boundary, cập nhật guard sau khi kiểm lại placement. Khi thêm model mới, phải bổ sung pure calculation, metadata và mapping tương ứng; unknown model hoặc stale guard sẽ báo lỗi. Build không thực thi các phép tính tương tác hoặc Python labs.

## Cập nhật 22/12/2026

14 bài mới có thêm 14 khối, tổng cộng 298 khối trên 284 trang. Mọi khối có thanh kéo nay có thêm phần **Quét một tham số**. Chi tiết ở [ENRICHMENT_V5.md](ENRICHMENT_V5.md).

57 bài thêm ngày 23/12/2026 có thêm 57 khối, tổng cộng 355 khối trên 341 trang, vẫn dùng 66 mô hình.
