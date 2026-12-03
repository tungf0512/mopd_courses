# Lab nền tảng Tokenization và Embedding

TK1–TK3 và EM1–EM3 nhúng source của sáu file này. Chỉ dùng Python standard library và các fixtures hữu hạn; không cần model weights hoặc dependencies mới. **Các labs chưa được thực thi trong đợt cập nhật theo yêu cầu người dùng.**

| Bài | File | Bằng chứng cần tự tạo |
|---|---|---|
| TK1 | `unicode_pipeline.py` | Code points/bytes/code units, normalization và incremental decoding |
| TK2 | `bpe_ranks.py` | Weighted counts, non-overlapping merge và rank/longest-prefix counterexample |
| TK3 | `segmentation_evidence.py` | Fixed-q sum/max DP, posterior, complete-path likelihood và BPB |
| EM1 | `lookup_gradients.py` | Repeated-ID scatter-add, dense head gradients, permutation và support expansion |
| EM2 | `objective_geometry.py` | SGNS scalar optimum/derivative, metric reversal và compensated basis transform |
| EM3 | `sentence_retrieval.py` | Masked mean, contrastive score partials, normalized metric identity và retrieval denominators |

Hãy dự đoán và tự tính trước khi mở code tham chiếu. Input guards không thay thế việc xác minh runtime. BPE lab dùng tiny symbolic strings; TK1 không là UAX29 grapheme segmenter; TK3 dùng direct products cho short fixtures, không là full SentencePiece trainer. Embedding labs nhận finite vectors/analytic formulas, không train hoặc đánh giá neural embeddings. [Audit, nguồn và giới hạn](../../docs/TOKENIZATION_EMBEDDING_FUNDAMENTALS_AUDIT.md).
