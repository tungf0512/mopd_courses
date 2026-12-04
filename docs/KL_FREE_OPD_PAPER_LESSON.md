# KD6 · Paper study: KL-free OPD

Bổ sung một bài sau MOPD, ID `paper-kl-free-opd`, giữ nguyên các ID cũ và cơ chế đếm quiz. Bài có 6.964 instructional words theo bộ đếm authoring của repo, 14 câu quiz có giải thích, 3 Learning Studio prompts và một lab standard-library. Word count là chỉ báo độ sâu, không là chứng nhận tính đúng.

Nội dung gồm fixed-prefix reverse-KL derivative/stop-gradient, BinaryOPD, ví dụ score vectors, một liên hệ tự suy với TV/subgradient, occupancy derivative, ratio-one surrogate, microbatch denominator, high-disagreement ablations, repeated-feedback explanation, C-MOPD consensus/veto, benchmark interpretation và thiết kế nghiên cứu tiếp theo. Crosslinks từ OPD, MOPD, KD2/KD3, KL và resources.

Nguồn chính là PDF người học cung cấp (28 trang, header anonymous/under-review ICLR2027). Các phần đọc và hash được ghi trong `curriculum_data/kl_free_opd_v5/source_review.json`; đã xem hình trang 3, 5 và 24 để đọc công thức/bảng. Bản công khai [arXiv:2609.33791](https://arxiv.org/abs/2609.33791) được xác nhận theo tiêu đề và abstract, không mặc định cùng revision với PDF. Code upstream chỉ được liên kết, chưa audit hoặc chạy.

Các bảng kết quả là số tác giả báo cáo; bài không nói BinaryOPD luôn thắng, Avg@8 là pass@8, sparse rewards tự giảm FLOPs, hay C-MOPD bảo đảm không quên. TV identity là phần giải thích toán bổ sung của bài học tại prefix cố định, không gán cho tác giả và không dùng như convergence theorem.

Snapshot mới: 228 mục điều hướng, 226 trang nội dung, 224 bài có quiz, 252 embedded Python examples, 28 GPU scripts, 126 standalone labs. Đã build HTML, AST-parse ba source files, kiểm cú pháp inline JS bằng `node --check`, kiểm IDs/lesson links/quiz indices trong catalogue authoring và kiểm whitespace diff. Chưa chạy test, lab, browser rendering, optimizer/model hoặc tái lập thực nghiệm. Các báo cáo PASS lịch sử chỉ áp dụng snapshot gốc.

## Bổ sung chiều sâu theo phản hồi người học

Đổi từ phần tổng thuật ngắn sang một bài có lộ trình ba lượt, glossary tại chỗ, full-vocab vs sampled feedback, dẫn xuất expected score từng action, probability tangent, stop-gradient failure, sequence toy hai bước với occupancy derivative khác0, pseudocode rollout/score/update, microbatch example2/8 tokens, sáu-position ablation walkthrough, constant reward/baseline identity, variance/support explanation và scalar feedback trace.

C-MOPD có worked example từ xác suất student/ba teachers, so routed reward với AvgBinary/AvgLogRatio, đổi domain teacher, strict threshold formula và hai cực epsilon. Có thêm appendix F/two-teacher results, hypothesis-to-evidence map, năm bài bắt lỗi có lời giải và hướng chẩn đoán training. Mười bốn quiz phủ các phép tính và phạm vi kết luận; lab mở rộng thêm grouping,softmax tangent,microbatch token weights. Ba studio prompts được giữ để tương thích giao diện.

Bản arXiv HTML v1 đã đọc thêm có nội dung/thứ tự phụ lục khác PDF đính kèm. Bài giữ số trang và bảng theo PDF, không trộn hai bản. TV identity, occupancy toy và các numerical teaching fixtures được ghi rõ là phần tự suy bổ sung, không gán thành kết quả thực nghiệm của tác giả.
