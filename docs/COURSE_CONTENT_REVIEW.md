# Rà soát toàn bộ nội dung MOPD v5 — 01/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Đã đọc toàn bộ **125 trang nội dung**, gồm **123 bài có quiz** và hai trang định hướng/tài nguyên. Đã bổ sung hoặc viết lại **69 bài**, sửa diễn giải, ví dụ, code, quiz, nguồn và glossary. Bản v0–v4 không bị thay đổi.

## Độ đầy đủ và khả năng tự học

Trước rà soát, 67 bài có dưới 800 đơn vị từ giải thích; ngắn nhất là MR8 với 158. Các phần bổ sung tập trung vào cơ chế, phép tính có đủ bước, giả định, phản ví dụ, cách kiểm chứng và giới hạn áp dụng. MR2 có thêm cây quyết định hai bước để phân biệt immediate log-ratio với gradient của KL toàn sequence; bài tổng kết được viết lại để nối sampling, feedback, objective, estimator và optimizer.

Sau rà soát, 123/123 bài kiến thức có ít nhất **804 đơn vị từ giải thích**, nguồn HTTPS trực tiếp và quiz có giải thích. Phép đếm dùng khoảng trắng sau khi bỏ HTML, không phải đếm từ theo ngôn ngữ học tiếng Việt; không cộng code, quiz, tiêu đề, learning objectives, tóm tắt hoặc danh mục nguồn. Ngưỡng 800 chỉ là hàng rào phát hiện bài bị rút quá ngắn. Việc đọc và kiểm chứng nội dung vẫn cần thực hiện khi sửa bài.

[Bảng kiểm kê 125 trang trước/sau](../curriculum_data/MOPD_v5_Content_Review.csv) ghi số lượng giải thích, bài được mở rộng và số vị trí chỉnh sửa. Các số này không phải điểm chất lượng hoặc số lỗi khoa học độc lập.

## Những sửa đổi khoa học tiêu biểu

| Chủ đề | Nội dung đã làm rõ/sửa |
|---|---|
| Policy gradient và OPD | Tách categorical ở prefix cố định khỏi objective sequence có occupancy phụ thuộc policy; thêm reward-to-go và kiểm tra bằng sai phân hữu hạn. |
| PPO/GRPO | Clipped surrogate không bảo đảm ratio nằm trong dải; phân biệt baseline độc lập, trung bình nhóm chứa chính mẫu và leave-one-out. Nhóm reward đồng hạng vẫn có thể có gradient từ KL/regularizer. |
| Precision | FP16 có subnormal: 10⁻⁶ vẫn biểu diễn khác 0; tách underflow, độ phân giải và update bị nuốt khi cộng. BF16 vẫn có giới hạn. |
| Pipeline | Tách overhead `(p−1)/m` khỏi tỷ lệ thời gian nhàn rỗi `(p−1)/(m+p−1)` trong mô hình lịch đơn giản; sửa cả biểu đồ tương tác. |
| Offline RL | CQL không cho cận dưới từng action trong mọi triển khai neural; nêu điều kiện fixed-policy, μ=π và phân biệt phân tích CQL-H. BC không phải trần hiệu năng phổ quát. |
| RL evaluation | Sửa estimator pass@k, miền hợp lệ, giả định lấy mẫu; phân biệt reward variance, gradient variance, confidence interval và độ biến thiên giữa training seeds. |
| Ví dụ mới | UCB dùng counts/lượt thời gian nhất quán; GAE timeout ghi rõ λ và hai loại mask; mô hình vật lý/KNN và ví dụ diversity nêu đủ giả định. |
| MOPD/retention | Hạng LoRA thấp không chặn norm/KL; có self teacher không tự bảo đảm giữ năng lực; đồng bộ số forgetting trong MR8 với code. |
| Nghiên cứu mới | Kimi effort conditioning; Open-MOPD theo đúng protocol; TEMPO +31,6% là mức tăng tương đối của Score do tác giả báo cáo. KPop/TEMPO đã đọc được nguồn primary trực tiếp. |
| Nguồn và glossary | Bổ sung URL trực tiếp cho bốn case study; bỏ link Notion trả 404 và provenance không có bằng chứng; sửa 19 định nghĩa glossary và hai prompt ôn tập. |

## Kiểm chứng nguồn và đọc chéo

Áp dụng quy trình claim–source verification với ngữ cảnh đọc chéo độc lập. Hồ sơ gồm 181 đối chiếu claim/nguồn hoặc phép tính chọn lọc, cùng các sửa đổi sau đọc chéo. `REJECTED`/`PARTIAL` ghi nhận mệnh đề ban đầu không được hỗ trợ đầy đủ; chúng không có nghĩa là giữ nguyên mệnh đề ấy trong bài đã sửa. `CONFIRMED` xác nhận nguồn nói điều được gán cho nó trong phạm vi đã nêu, không chứng nhận kết quả đã được tái lập.

- [Nhật ký 125 trang](../curriculum_data/content_review/review_ledger.json).
- [Đối chiếu claim và phạm vi](../curriculum_data/content_review/source_verification.json), [trích đoạn nguồn](../curriculum_data/content_review/source_excerpts.json).
- [Giải quyết truy cập primary KPop/TEMPO](../curriculum_data/content_review/source_access_resolutions.json).
- [Sửa đổi sau đọc chéo](../curriculum_data/content_review/cross_review_resolutions.json).

Các claim được chọn kiểm tra không bao trùm mọi câu và mọi nguồn tham khảo. Hai GPU lab chưa có training logs nên các dải kết quả cũ không được trình bày như kết quả đã đo. Toàn văn nguồn Gumbel MuZero và một PDF Markov vẫn có giới hạn truy cập ở lượt đọc; các bảo đảm quá rộng đã được thu hẹp, và không dùng việc có URL để giả nhận đã xác minh định lý.

## Kiểm tra kỹ thuật

Các kiểm tra được ghi riêng trong báo cáo local `test-results/v5/REPORT.md`:

- Render 125 trang trên desktop/mobile, không lỗi JavaScript hoặc tràn ngang trong luồng kiểm thử.
- Kiểm tra toàn bộ công thức bằng KaTeX thật; kiểm tra cú pháp tất cả Python code và GPU scripts nhúng.
- Chạy 143 ví dụ Python độc lập bằng CPU và 17 script lab; có kiểm tra số học hồi quy cho lỗi đã phát hiện.
- Kiểm tra build tái tạo đúng byte, quiz, ghi chú/persistence, xuất JSON và tiến độ 123 bài có HS/LS.

Website, toy code và lập luận đã được rà soát trong phạm vi trên. Chưa chạy huấn luyện B300/8 GPU, chưa tái lập benchmark của các paper và chưa kiểm thử backend đăng nhập/đồng bộ. Không coi test xanh hoặc số chữ là cam kết tuyệt đối không còn sai sót khoa học.

## Chỉnh sửa và build tiếp

Builder áp `review_content_v5.py` sau khi đăng ký toàn bộ bài. Nội dung đã duyệt nằm trong `curriculum_data/content_review/`: `corrections.json`, `expansions.json`, `replacement_lessons.json`, `runtime_corrections.json`, `glossary_corrections.json`. Các thay thế kiểm tra giá trị cũ để dừng khi nguồn thay đổi ngoài dự kiến; không âm thầm bỏ qua correction bị lệch.

Chạy lại builder rồi chạy suite theo [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md). Khi sửa nội dung, cập nhật cả hồ sơ rà soát và ví dụ/quiz/prompt liên quan để tránh mâu thuẫn giữa phần giảng và phần luyện tập.
