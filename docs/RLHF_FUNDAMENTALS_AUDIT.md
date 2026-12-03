# Rà soát và bổ sung nền tảng RLHF — 02/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Snapshot: `v5-rlhf-foundations-2026-12-02`. Baseline là bản RLVR/video đã commit trước đó:137 mục điều hướng,135 trang nội dung,133 bài có quiz. Đã bổ sung nội dung và build lại HTML; **không chạy test suite, browser tests, lab scripts hoặc training** theo yêu cầu.

## Kết quả rà soát

Bản trước đã có SFT/LoRA ở B4, nhập môn reward/Bradley–Terry/Goodhart ở B6, policy gradient/PPO ở R3–R4, GAE/masks ở R10, DPO ở S6, KL ở Chương4 và evaluation ở A6/MR9. VR1–VR6 cũng đã phân biệt nguồn reward và tối ưu, recipe và verifier. Vì vậy các nội dung này không bị coi là hoàn toàn vắng mặt.

Khoảng trống chính là chuỗi kiến thức nối **dữ liệu người chấm → reward model → objective → vòng cập nhật policy → phép đo độc lập**. Các mảnh hiện có chưa đủ để người mới tự thiết kế annotation protocol, fit một pairwise likelihood có giới hạn rõ, tính một batch token RLHF từ đầu đến cuối hoặc kiểm định AI feedback. Bảng audit có bằng chứng theo ID/heading và giới hạn ở [audit matrix](../curriculum_data/rlhf_v5/audit_matrix.json).

| Bài mới | Nội dung được bổ sung | Bằng chứng người học cần tạo |
|---|---|---|
| HF1 — Dữ liệu preference | Rubric, demonstrations/comparisons, chosen-but-wrong, tie/abstain, ranking dependence, majority cycle, active selection | Schema/rubric, split theo họ bài và ví dụ bất đồng có giải thích |
| HF2 — Reward model | Bradley–Terry/BCE, gradient, numerical stability, MLE, offset/scale, calibration, neural indexing/split | Tính8 wins/2 losses, accuracy/NLL/Brier, thiết kế held-out RM audit |
| HF3 — KL-regularized RLHF | Dẫn xuất optimum hữu hạn, reference/behavior/actor, support, sequence/sample KL, scale/β | Suyπ* và tính hai-completion objective có assumptions |
| HF4 — Một batch PPO cho LLM | Rollout/log-probs, token KL reward, TD/GAE, targets, actor/critic losses, EOS/padding/truncation | Bảng tensor/timestep và các phép tính khớp cùng một batch |
| HF5 — Selection và optimization | Best-of-N, rejection SFT, DPO/PPO, offline/iterative data, selection bias, cost | Phân biệt oracle existence với scorer thật; thiết kế ablation có accounting |
| HF6 — AI feedback | RLAIF, Constitutional AI hai giai đoạn, human/AI signal scope, rubric trade-off, judge/injection audit | Protocol AI labels và human audit; phân tích nguyên tắc xung đột |
| HF7 — Evaluation và giới hạn | Ba tầng data/RM/policy, population/estimand, ties/denominators, macro/micro, dependence, overoptimization | Capstone có holdout, uncertainty, cost, retention và failure cases |

Mỗi bài có prerequisite/mục tiêu, phần giải thích, ví dụ tính tay, lab standard-library CPU, nguồn gốc, bốn quiz có giải thích và ba prompt Learning Studio. Tổng mới: **7 bài,7 lab,28 quiz,21 prompt**. Nội dung giải thích mỗi bài khoảng **1.034–1.395 đơn vị whitespace**, không tính code, quiz, heading, mục tiêu, tóm tắt và danh sách nguồn. Độ dài chỉ là dấu hiệu chống bài quá ngắn, không chứng nhận độ đúng hay khả năng tiếp thu.

Các ví dụ gồm Condorcet cycle ba người; likelihood8/10 với gap ln4; predictors có cùng accuracy nhưng khác NLL/Brier; nghiệm[1/4,3/4] của objective hữu hạn; batch KL reward→GAE→loss; scorer chọn sai trong nhóm có đáp án đúng; rubric đổi quyết định ởα=0,7; ba cách tính score trên60 wins/20 losses/20 ties. Các phép tính được suy/đọc ở mức tác giả; lab chưa được thực thi.

## Sửa nội dung liên quan

Có **38 chỉnh sửa có guard giá trị cũ** trong4 bài hiện có, ghi ở [related corrections](../curriculum_data/rlhf_v5/related_corrections.json):

- **B6:** reward model fit xác suất preference, không bảo đảm mọi chosen luôn được xếp trên mọi rejected; tách nguồn feedback khỏi outcome/process granularity; qualify Goodhart và synthetic gold scorer; trọng số format0,2 không phải bảo đảm chống hack.
- **S6:** closed-form optimum có assumptions về lớp policy/support, không chứng minh neural DPO hữu hạn đạt nghiệm; offline/online là protocol dữ liệu; không khẳng định online luôn tốt hơn; tách target margin của SimPO khỏi score của từng candidate; sửa quiz/tóm tắt tương ứng.
- **R4:** bốn vai trò actor/reference/reward/critic không nhất thiết là bốn transformer vật lý độc lập; phân biệt behavior trong frozen batch với reference; clipping không là hard bound; shared surrogate không chứng minh mọi pipeline PPO/GRPO/OPD giống nhau.
- **A6:** tránh training scorer làm bằng chứng duy nhất, đồng thời bỏ lệnh cấm quá rộng rằng mọi phép đo dùng lại cùng model đều vô hiệu; order consistency không đồng nghĩa factual validity.

Giữ các ID bài cũ để tiếp tục dùng dữ liệu tiến độ/ghi chú theo ID. Các bài HF được chèn trước GRPO trong catalogue và đăng ký trước khi tính `LEARNING_IDS`; không đổi cơ chế tiến độ. Roadmap, Foundations, B6/S6/R4/KL/A6 và Resources có đường dẫn vào nhánh mới.

## Video và nguồn đối chiếu

Tái sử dụng các video đã đối chiếu qua course/source chính thức của Nathan Lambert: HF1→Lecture8; HF2/HF5→Lecture2; HF3→Lecture10; HF4→Lecture4; HF6→Lecture7; HF7→Lecture9/12. Ghi chú đính chính có liên quan được giữ. Tổng toàn khóa hiện có36 bài gắn video với41 vị trí bài giảng, ngoài Q&A và thư viện tra cứu. Không có video IDs hoặc timestamps tự đoán; chưa xem toàn bộ video hay xác nhận playback. [Video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md) · [Mapping HF mới](../curriculum_data/rlhf_v5/video_mapping.json).

Nguồn chính gồm InstructGPT, Learning to Summarize from Human Feedback, DPO, PPO/GAE, Constitutional AI, RLAIF, RewardBench, MT-Bench và công trình về giới hạn RLHF/overoptimization. [Source review](../curriculum_data/rlhf_v5/source_review.json) ghi đoạn đã đối chiếu, nội dung hỗ trợ và giới hạn. Ví dụ số và các dẫn xuất hữu hạn là phần giảng dạy tự xây dựng; không sao chép benchmark results thành thành tích của repo.

## Inventory và kiểm tra đã thực hiện

- **144 mục điều hướng,142 trang nội dung,140 bài có quiz**.
- **168 code examples** nhúng,28 GPU scripts; toàn repo có42 standalone Python labs.
- [Inventory](../curriculum_data/rlhf_v5/inventory.json), CSV coverage/review và review ledger đã đồng bộ; số lượng kỳ vọng trong tests đã cập nhật nhưng không chạy.
- Nguồn: ba file Markdown trong `curriculum_data/rlhf_v5/`; lab ở `labs/rlhf_v5/`; stage build ở `source_and_tests/rlhf_curriculum_v5.py` sau stage RLVR/video.

Đã build [HTML v5](../latest/mopd-course-research-edition-v5-learning-science.html), parse cú pháp Python/JSON, kiểm cú pháp inline JavaScript và kiểm diff whitespace. Đây là kiểm tra source/build/cú pháp, không xác nhận runtime rendering hoặc kết quả lab/training. Xem [release status](../curriculum_data/rlhf_v5/release_status.json). Các kết quả PASS của snapshot cũ không áp dụng tự động cho bản này. Lộ trình mới phủ các nền tảng được audit; không tuyên bố bao quát mọi nghiên cứu RLHF hoặc chứng minh alignment toàn diện.
