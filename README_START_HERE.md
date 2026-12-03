# ĐÀI QUAN SÁT MOPD — TRỌN BỘ (v0–v5)

**Bắt đầu:** mở `latest/mopd-course-research-edition-v5-learning-science.html` trong trình duyệt.

**Phát triển local:** xem [hướng dẫn cài dependencies, build và test v5](docs/LOCAL_DEVELOPMENT.md).

Bản v5 hiện có **157 trang nội dung**, bộ đếm **155 bài có quiz**, gồm R5–R14, **VR1–VR6 về RLVR**, **HF1–HF7 về RLHF**, **KD1–KD5 về distillation/OPD/MOPD**, **PG1–PG5 về PPO/GRPO** và **DP1–DP5 về nền tảng DPO**. Xem [rà soát DPO mới nhất](docs/DPO_FUNDAMENTALS_AUDIT.md).

Đợt DPO thêm **5 bài, 5 lab CPU, 20 câu quiz và 15 prompt Learning Studio**, cùng 21 chỉnh sửa có guard trong S6 và 3 chỉnh sửa widget β. Nội dung nối objective với gradient/β, pair scoring/reference, offline identifiability và label noise/evaluation. Video Nathan Lambert hiện được gắn vào 43 bài phù hợp. [Bản đồ video](docs/NATHAN_LAMBERT_VIDEO_GUIDE.md). Bản này đã build và kiểm cú pháp; **không chạy bộ test/lab theo yêu cầu**.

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
