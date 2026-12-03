# ĐÀI QUAN SÁT MOPD — TRỌN BỘ (v0–v5)

**Bắt đầu:** mở `latest/mopd-course-research-edition-v5-learning-science.html` trong trình duyệt.

**Phát triển local:** xem [hướng dẫn cài dependencies, build và test v5](docs/LOCAL_DEVELOPMENT.md).

Bản v5 hiện có **208 trang nội dung**, bộ đếm **206 bài có quiz**, gồm RL/RLHF/distillation, Transformer/SFT, Tokenization/Embedding, ba nền tảng toán học, Optimization/Backpropagation/Normalization và **AT1–AT3, PE1–PE2, KV1–KV3 về Attention/Positional Encoding/KV Cache**. Xem [rà soát mới nhất](docs/ATTENTION_POSITION_CACHE_FUNDAMENTALS_AUDIT.md).

Đợt Attention/Positional Encoding/KV Cache thêm **8 bài, 8 lab CPU, 32 quiz, 24 prompt**, cùng 27 field/object edits có guard trong F6/F7/S2/P3. Nội dung nối operator/head/mask/online softmax với positional geometry và cache lifecycle/layout/validity. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt Linear Algebra/Probability/Calculus trước đó thêm **9 bài, 9 lab CPU, 36 quiz, 27 prompt** và 38 field/object edits có guard trong B1/F1/F3/M2. Nội dung nối spaces/projection/SVD với events/moments/densities và limits/curvature/expectation derivatives. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt Tokenization/Embedding trước đó thêm **6 bài, 6 lab CPU, 24 quiz và 18 prompt**, cùng 12 field/object edits có guard trong B2. Nội dung nối Unicode/pipeline, BPE/WordPiece/Unigram với lookup gradients, representation objectives và sentence retrieval. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt SFT/Transformer trước đó thêm **7 bài, 7 lab CPU, 28 câu quiz và 21 prompt Learning Studio**, cùng 23 field/object edits có guard trong B4/F6/F7/F8/N5/FW3. Nội dung nối architecture/backward/block geometry với conditional MLE, chat spans, packing/reductions và LoRA/QLoRA. Video Nathan Lambert vẫn gắn vào 43 bài phù hợp. [Bản đồ video](docs/NATHAN_LAMBERT_VIDEO_GUIDE.md). Bản này đã build và kiểm cú pháp; **không chạy bộ test/lab theo yêu cầu**.

Đợt [nền tảng PPO/GRPO](docs/PPO_GRPO_FUNDAMENTALS_AUDIT.md) trước đó thêm 5 bài, 5 lab, 20 câu quiz, 15 prompt và 64 chỉnh sửa có guard, từ performance difference/clipping tới group statistics, KL graph và loss weighting.

Đợt trước đã [bổ sung nền tảng distillation](docs/DISTILLATION_FUNDAMENTALS_AUDIT.md): 5 bài, 5 lab, 20 câu quiz, 15 prompt và 75 chỉnh sửa có guard, từ soft targets/temperature tới teacher pooling, scoring contract và capacity/transfer.

Đợt trước đã [bổ sung HF1–HF7](docs/RLHF_FUNDAMENTALS_AUDIT.md) với 7 lab CPU, 28 câu quiz và sửa 38 mục nội dung/quiz trong 4 bài liên quan. [Đợt RLVR/video](docs/RLVR_RLHF_UPDATE.md).

Ở snapshot trước, đã [rà soát toàn bộ nội dung v5](docs/COURSE_CONTENT_REVIEW.md), mở rộng 69 bài và bổ sung kiểm tra độ đầy đủ, công thức, ví dụ Python.

Đã [triển khai kế hoạch cải thiện nội dung](docs/V5_IMPLEMENTATION_UPDATE.md): thêm B7/CL1–CL3, mở rộng 42 trang, 12 lab mới và các bài tập/source walkthrough/project. **Bản cập nhật này không chạy bộ test theo yêu cầu.** [Kế hoạch](docs/CONTENT_IMPROVEMENT_PLAN.md) · [Backlog 16 đầu việc](curriculum_data/MOPD_v5_Improvement_Backlog.csv).

Thư mục:

- `latest/` — website phiên bản mới nhất, có Learning Science v5.
- `versions/` — bản gốc và các phiên bản Research Edition v1–v4 để đối chiếu.
- `docs/` — README các phiên bản và Learning Science research notes.
- `curriculum_data/` — các CSV về mức bao phủ bài học.
- `labs/` — ví dụ và lab Python (MOPD, RLCR, v2 examples).
- `previews/` — hình kiểm tra giao diện qua các phiên bản.
- `source_and_tests/` — script xây và test của v5 (dành cho người chỉnh sửa).
- `MANIFEST_SHA256.txt` — checksum các file đi kèm.

**Lưu ý:** Một số tài nguyên của HTML (ví dụ Google Fonts / KaTeX CDN) cần Internet; đăng nhập/đồng bộ chỉ hoạt động khi có backend phù hợp. Các kết quả lab minh họa không thay thế việc tái lập kết quả các papers.

Bản gốc và từng phiên bản được giữ tách biệt, không ghi đè. Các zip lịch sử không được lồng vào vì nội dung đã được giải nén thành các thư mục tương ứng.
