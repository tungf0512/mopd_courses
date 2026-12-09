# Rà soát HS và LS · Học cách học cho AI research

Làm sâu **hai bài HS/LS tại IDs hiện có**, không thêm trang mới hoặc đổi mã bài. Nội dung mới được đặt trước quiz; summary được đưa về cuối phần học để tránh tóm tắt xuất hiện trước các ví dụ bổ sung. [Bảng rà theo bài](../curriculum_data/study_foundations_v5/audit_matrix.json).

## HS · Giải thích, suy luận và kiểm chứng

- Tách kiến thức khái niệm, thao tác và điều kiện áp dụng; bắt đầu bằng task/evidence product cụ thể.
- Làm rõ self-explanation phải giải thích quan hệ và tạo dự đoán; Feynman/First Principles/Synthetic Mastery không được coi là những protocol đã được website kiểm định riêng.
- Thêm claim ledger: definition, assumption, derivation, approximation và empirical observation. Phân biệt counterexample bác universal claim với positive example chỉ xác nhận một case.
- Worked PPO cases cho A dương/âm, clipped surrogate khác hard policy constraint; concept maps cần cạnh có nghĩa, synthesis cần hypothesis/baseline/falsifier.
- Thêm AI-assistance/source provenance, planning–monitoring–adaptation và learning record. Tách unassisted competence, hinted/reference-supported work và tool-assisted task performance.
- Làm rõ Studio/review local storage khác progress/quiz synchronization khi backend khả dụng; không hứa notes tự đồng bộ giữa thiết bị.

## LS · Thiết kế luyện tập và diễn giải kết quả

- Bổ sung encoding, retrieval cues, tổ chức kiến thức và surface/structural variation, cùng giới hạn của mô tả chức năng về memory.
- Làm sâu cognitive load, worked-example fading và expertise reversal theo task/prior knowledge. Không phân loại năng lực chỉ từ menu mode hoặc chức danh.
- Tách desirable difficulty khỏi overload; phân biệt spacing và interleaving; feedback phải có bước sửa và retry; ICAP interactive cần đóng góp đáp lại nhau.
- Thêm calibration với binary criterion, Brier score, average confidence gap và conditional bins. Ví dụ tự xây cho scores **.30/.25/.41** cho thấy mean confidence bằng accuracy vẫn có thể che bin miscalibration. Không coi đây là psychometric tool đã validated.
- Bổ sung assessment triangle: target competence, observations và interpretation; task/rubric validity khác scoring consistency. Các đề đã lộ đáp án là practice, không được gọi là unseen assessment.
- Làm rõ education-study proposal: assignment/analysis units, intention-to-treat question, attrition/missingness, time/exposure contracts, bundle effects và component effects.

## Ví dụ, quiz và nguồn

Thêm **14 câu quiz** (HS +6, LS +8), cập nhật **6 Learning Studio prompts**. HS hiện có10quiz, LS có13quiz. Thay worksheet KL cũ bằng code standard library xử lý đúng zero-source mass và uncovered positive mass; thêm calibration worksheet. Hai source files nằm ở [labs/study_foundations_v5](../labs/study_foundations_v5/); embedded Python tăng1 vì một block được thay tại chỗ.

Đối chiếu selected passages/abstracts của self-explanation meta-analysis, learning/performance review, memory và assessment reports, expertise reversal, transfer meta-analysis, EEF metacognition guidance, PNAS AI-tutoring field experiment và JMA binary forecast verification. [Source-review ledger](../curriculum_data/study_foundations_v5/source_review.json) ghi rõ phần đã đọc, nguồn truy cập thất bại và các finite examples tự xây. Classroom/high-school results không được suy thành effect size của khóa học RL hoặc mọi AI tutors.

## Trạng thái xác minh

Snapshot giữ **260 mục điều hướng, 258 trang nội dung và 256 bài có quiz**; có **290 ví dụ Python nhúng, 28 GPU scripts và 168 lab Python độc lập**. Đã build HTML và kiểm tĩnh authoring data, old-value guards, IDs/links/headings, answer keys, studio/coverage/review ledger, summary order, serialized payload, source syntax và inline JavaScript syntax.

**Không chạy test suite, lab, browser rendering, training/inference hoặc education experiment. Chưa commit/push.** Build/kiểm tĩnh không chứng minh learning efficacy và chưa xác nhận giao diện bằng browser. [Release status](../curriculum_data/study_foundations_v5/release_status.json).
