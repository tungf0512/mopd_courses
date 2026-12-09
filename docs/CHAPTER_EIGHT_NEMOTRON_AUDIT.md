# Rà soát Chương 8 · Nemotron-Cascade 2

Làm sâu toàn bộ bài chính Chương8 và nối lại 25 bài nền tảng/liên quan đã được rà trong các chương trước. Trong phạm vi 26 bài này, mở rộng tại chỗ 15 bài; 11 bài giữ phần dẫn xuất hiện có và ghi lý do trong [bảng quyết định](../curriculum_data/chapter_eight_v5/audit_matrix.json). Phạm vi liên quan này không có nghĩa đã rà lại từng bài của toàn khóa học.

## Hai bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **NE1 · Efficiency accounting** | Steps, unique prompts, generated/accepted/retained responses/tokens, teacher/scorer costs, compute, device-hours và wall-clock. Phản ví dụ30updates sinh3,84triệu tokens so100updates sinh.64triệu. First observed hit, persistence rule, unfinished/right-censored runs, vector targets và marginal/end-to-end/amortized teacher costs. |
| **NE2 · Rollout scheduling** | Dependency graphs, critical path, barriers, resource assumptions và tail amplification. Cùng jobs có makespan10/18giây; iid tail probability khác shared shock; mixed/bucketed batches18/10giây. Async staleness, completion mix80/20, timeout/drop populations và trace schema. |

Mỗi bài có mục tiêu học, ví dụ có giả định, summary, nguồn đọc, 6 quiz có giải thích, 3 Learning Studio prompts và một lab standard library. Bài chính thêm một lab fixed-prefix về teacher gap và bounded-ratio dropping. Tổng cộng **12 quiz mới, 6 studio prompts và 3 lab**; không chạy các lab trong đợt này.

## Những điểm sửa trong bài hiện có

- **Comparator chính xác:** Table3 có MOPD52=85,5/71,0; RLHF100=81,7/68,6; RLHF160=80,7/71,2. So với160, Hard+4,8 nhưng Creative−.2, không phải thắng cả hai. Cả hai MOPD scores ở52; bỏ nhãn51steps không có cơ sở.
- **Stage path và teacher archive:** mô tả đúng intermediate placement; không suy periodic schedule hoặc checkpoint “từ tương lai”. §4.4 nêu RLHF teacher còn main-stage path đặt RLHF sau MOPD; teacher creation DAG/hash/timestamps cần một manifest riêng, không được tự điền.
- **SFT math teacher:** ghi provenance và restoration role; bỏ suy luận tác giả tránh mọi RL toán hoặc RL toán luôn làm hại reasoning.
- **Objective:** thêm selected-token log-prob gap, detached advantage/ratio, per-response valid-token mean và zero contribution ngoài ratio interval; phân biệt ratio dropping với clamping, local correction với whole-trajectory occupancy.
- **Efficiency/retention:** bỏ bảo đảm chống quên/reset trọng số, causal entropy/length claims và phép quy đổi few steps thành ít compute/thời gian. Ghi G4×128/G1×512 và warm-up trong đúng MOPD scope. Sửa summary U6 để giữ scaling fit trong empirical scope.
- **Hình pipeline:** giữ đường chính và thêm chú thích teacher archive; không dùng hình để cam kết perfect restoration hoặc một full execution DAG.

## Nguồn và giới hạn

Đối chiếu [Nemotron-Cascade 2 v1](https://arxiv.org/html/2603.19220v1), cùng bối cảnh đo hiệu quả trong [MLPerf Training Benchmark](https://arxiv.org/abs/1910.01500) và tail latency ở [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/). [Source review](../curriculum_data/chapter_eight_v5/source_review.json) ghi chính xác các phần đã đọc. Các finite fixtures là ví dụ tự xây, không nhận là measurements của reports.

Snapshot sau cập nhật có **251 mục điều hướng, 249 trang nội dung, 247 bài có quiz, 277 ví dụ Python nhúng, 28 GPU scripts và 151 lab Python độc lập**. HTML được build từ chuỗi authoring stages; kiểm tĩnh guards, lesson IDs/links, heading IDs, answer indices, Python AST và inline JavaScript syntax. Cập nhật ledger, coverage, expected inventory counts và manifest.

**Không chạy bộ test, lab, browser rendering hay model training. Chưa tái lập empirical results, chưa kiểm upstream implementation và chưa commit/push.** [Trạng thái snapshot](../curriculum_data/chapter_eight_v5/release_status.json).
