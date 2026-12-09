# Rà soát Chương 9 · DeepSeek-V4

Làm sâu toàn bộ bài Chương9 và các dependency về OPD, cache, precision, scheduling, agent và evaluation. Phạm vi gồm **28 bài hiện có**, mở rộng tại chỗ **15 bài**; 13 bài giữ các dẫn xuất sẵn có và được nối bằng các bài mới. Đây là review trong ngữ cảnh Chương9, không nhận đã rà lại toàn khóa học. [Quyết định từng bài](../curriculum_data/chapter_nine_v5/audit_matrix.json).

## Hai bài nền tảng mới

| Bài | Nội dung |
|---|---|
| **DS1 · Full-vocabulary trong bộ nhớ hữu hạn** | Conditional action sum và outer prefix randomness; hidden/logits/head accounting; reconstruction/cache dependencies; stable log-normalizers và tile-merge derivation; backward-memory caveat, bandwidth/overlap và teacher-locality/update contracts. Fixture2GiB logits/64MiB hidden/1GiB head;6→3head loads dưới assumptions rõ. |
| **DS2 · Recovery correctness** | Prefix identity, distributional correctness và seeded/bitwise replay; accepted-restart law, failure/selection assumptions; WAL durability, RNG/model/decoder state, KV/log offsets; optimizer/data-cursor consistency; tool operation IDs, commit ambiguity và retained-sandbox fast-forward so với state reconstruction. |

Mỗi bài có mục tiêu, nguồn, ví dụ, summary, **6 quiz**, **3 Learning Studio prompts** và một lab standard library. Main lesson thay simulation lognormal bằng exact finite calculation dùng `Fraction`; tổng thêm **3 lab độc lập**, **12 quiz** và **6 studio prompts**. Embedded Python tăng2 vì code block cũ được thay tại chỗ, không thêm một block trùng.

## Các sửa chính xác quan trọng

- **Full-vocabulary:** exact action sum tại sampled prefix không xóa outer sampling noise, không phải whole-sequence gradient guarantee và không yêu cầu persistent full-logit materialization.
- **Precision:** report dùng FP4 cho expert weights/indexer QK paths đã nêu; không mọi operation. FP4→FP8 lossless là conditional representation claim về giá trị đã quantize, không đảo FP32→FP4 loss; QAT backward dùng STE.
- **Teacher scheduling:** pool hơn10 teachers không chứng minh mọi sample chạy tất cả; cached features phải ghép đúng head/version/tensor boundary. Head grouping không tự cho speedup tương ứng và phải giữ sample mapping/update semantics.
- **Length selection:** bỏ statement fresh randomness luôn sai. Independent discard/resample có accepted lawP×acceptance; constant acceptance giữ original law. Finite lengths2/6 với survival.8^L cho short mass≈.7094, mean≈3.1623 so4; đây là toy, không là đo DeepSeek hay model effect size.
- **WAL/replay:** committed prefix, RNG/decoder/model state, cache/log offset và durability boundary khác nhau. Cached tool replies không tự bảo đảm một external effect đúng một lần hoặc tái tạo sandbox đã mất.
- **Diagrams:** sửa cả teacher-infrastructure cards và WAL caption để giữ đúng memory/precision/state scope, bỏ suy future tokens đã tồn tại trước khi lấy mẫu.

## Nguồn và kiểm tra

Nguồn chính: [DeepSeek-V4 v1](https://arxiv.org/html/2606.19348v1). Nền systems: [PostgreSQL18 WAL](https://www.postgresql.org/docs/18/wal-intro.html), [AWS idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) và abstract [FlashAttention v2](https://arxiv.org/abs/2205.14135v2) cho IO-aware tiling. [Source review](../curriculum_data/chapter_nine_v5/source_review.json) ghi phạm vi đã đọc và phân biệt các derivations độc lập với report implementation.

Snapshot có **253 mục điều hướng, 251 trang nội dung, 249 bài có quiz, 279 ví dụ Python nhúng, 28 GPU scripts và 154 lab Python độc lập**. Build HTML từ authoring stages, kiểm tĩnh guarded edits, IDs/links/headings/answer indices, Python AST, inline JavaScript syntax và metadata/ledger/coverage/digests. Inventory expectations được cập nhật, giữ nguyên các stages Chương1–8 ngoài release-supersession metadata.

**Không chạy test suite, lab, browser rendering, training hoặc fault-injection/benchmark. Chưa commit/push.** [Trạng thái snapshot](../curriculum_data/chapter_nine_v5/release_status.json).
