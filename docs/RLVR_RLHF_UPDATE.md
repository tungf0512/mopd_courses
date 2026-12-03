# Bổ sung RLVR và video RLHF — 02/12/2026

Snapshot: `v5-rlvr-2026-12-02`. Đã cập nhật source và build lại HTML v5. Không chạy pytest, browser tests, lab scripts hoặc training theo yêu cầu người dùng.

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

## 1. Rà soát và bổ sung RLVR

Trước đợt này, C1 tập trung vào pass@k và tranh luận về năng lực; GRPO, B6, U1/U5/U8 và A1–A6 đã có nhiều thành phần liên quan. Tuy nhiên, người mới chưa có một chuỗi bài đi từ định nghĩa đến thí nghiệm RLVR có thể kiểm tra. Đã thêm sáu bài có prerequisite, ví dụ tính tay, giả định, failure cases, lab, nguồn, bốn câu quiz có giải thích và ba prompt Learning Studio mỗi bài.

| Bài mới | Khoảng trống được bổ sung | Bằng chứng người học cần tạo |
|---|---|---|
| VR1 — Mục tiêu và feedback | RLVR/RLHF/RLAIF; nguồn reward khác optimizer; terminal reward; SFT/search | Objective và gradient policy hai lựa chọn; phản ví dụ checker |
| VR2 — Thiết kế verifier | Contract; exact/tolerance; PASS/FAIL/INVALID/ERROR; math/code/proof; audit | Bộ chấm hữu tỉ có grammar giới hạn và kế hoạch audit độc lập |
| VR3 — Dữ liệu và recipe | R1-Zero/R1/Tülu 3; cold start; rejection sampling; family split; provenance; retention | Đồ thị checkpoint/dữ liệu và ablation có accounting |
| VR4 — Estimator | RLOO/ReMax/GRPO/PPO; baseline independence/detach; std conventions | Tính advantages, nêu giả định và giới hạn tương đương |
| VR5 — Rollout và ổn định | Dynamic sampling; bốn can thiệp DAPO; reduction/masks; truncation; chi phí | Phân phối sau filtering, bảng chi phí và stop conditions |
| VR6 — Evaluation và capstone | Verifier precision/recall/base rates; pass@k/selector; budget; uncertainty; leakage | Hồ sơ đánh giá có holdout, audit, retention và failure cases |

Sáu bài có 1.081–1.408 đơn vị nội dung giải thích theo bộ đếm whitespace hiện tại, không tính code, quiz, heading, mục tiêu, tóm tắt hay danh sách nguồn. Con số này chỉ giúp phát hiện bài quá ngắn; nó không phải chứng nhận độ đúng hoặc chất lượng giảng dạy. Các ví dụ số đã được đọc và suy tính ở mức tác giả; lab chưa thực thi.

C1 được giữ làm bài nâng cao sau VR1–VR6 và có link quay về lộ trình cơ bản. Roadmap cũng dẫn tới nhánh mới. Đã thu hẹp hai mục tiêu và một phần diễn giải U8: RLOO tỷ lệ với group centering **trước chuẩn hóa theo std** trong setting đã nêu; advantage không phải khác biệt duy nhất giữa toàn bộ các pipeline.

Phạm vi đã phủ một lộ trình nền tảng và thực hành RLVR liền mạch. Đây không phải tuyên bố bao quát mọi công trình frontier hoặc tái lập kết quả model lớn. Các mô tả recipe dùng phiên bản nguồn cụ thể và tránh biến phát hiện của một thí nghiệm thành định luật phổ quát.

## 2. Video Nathan Lambert cho phần RLHF

Gắn 14 bài giảng chính và một Q&A đính chính từ [khóa học chính thức của Nathan Lambert](https://rlhfbook.com/course). Có33 vị trí gắn bài giảng vào29 bài phù hợp, ngoài các link Q&A đính chính và thư viện tra cứu ở Resources. Mỗi vị trí có lý do xem, câu hỏi tự kiểm tra, link YouTube trực tiếp và slides của tác giả. Không yêu cầu xem mọi video để tăng tiến độ.

Các nhóm chính: overview → Foundations; SFT/reward/preferences → B4/B6; policy gradients/implementation → F3/R3/R4/GRPO/FW3; DPO → S6; reasoning → N6/VR1/VR3/C1; synthetic data/OPD → OPD/MR1/MR2; regularization → KL/MR8; tools → A5/U18/VR2; evaluation → A6/MR9/VR6. Lecture13 được đặt ở B4 như phần mở rộng tùy chọn về mục tiêu hành vi. [Bản đồ đầy đủ](NATHAN_LAMBERT_VIDEO_GUIDE.md).

Nguồn đã đối chiếu là trang course của tác giả và repository `natolambert/rlhf-book` tại commit `16032332a01bf2eaf9d5cee61ba1344cae68f8cc`. Đã đọc các phần slides đính chính liên quan tới KL, Bradley–Terry và sampled KL trong OPD. Chưa xem toàn bộ từng video hoặc xác nhận playback/quyền truy cập theo tài khoản/khu vực. Không tự tạo timestamps; không coi mapping theo chủ đề là transcript review.

## Artifact và trạng thái

- [Nội dung VR1–VR3](../curriculum_data/rlvr_v5/lessons.md), [VR4–VR6](../curriculum_data/rlvr_v5/advanced_lessons.md).
- [Mapping video và nguồn ghim](../curriculum_data/rlvr_v5/nathan_lambert_videos.json), [inventory](../curriculum_data/rlvr_v5/inventory.json), [trạng thái snapshot](../curriculum_data/rlvr_v5/release_status.json).
- [Bảng nguồn → nội dung, đoạn đã đối chiếu và giới hạn](../curriculum_data/rlvr_v5/source_review.json).
- [Sáu lab CPU](../labs/rlvr_v5/), chỉ dùng standard library; verifier lab không thực thi code do model sinh.
- [HTML v5](../latest/mopd-course-research-edition-v5-learning-science.html):137 mục điều hướng,135 trang nội dung,133 bài có quiz,161 code examples và28 GPU scripts; toàn repo có35 lab Python độc lập.

Đã đồng bộ CSV coverage/review, review ledger và số lượng kỳ vọng trong test hiện có. Giữ các ID bài cũ để tiếp tục dùng tiến độ/ghi chú theo ID; các bài mới được đăng ký trước khi tính inventory tiến độ. Kiểm tra đã thực hiện: build HTML, Python AST parse, `node --check` và `git diff --check`. Đây là kiểm tra source/build/cú pháp; không xác nhận runtime rendering, kết quả lab hoặc chất lượng huấn luyện. Kết quả PASS của snapshot cũ không áp dụng tự động cho bản này.
