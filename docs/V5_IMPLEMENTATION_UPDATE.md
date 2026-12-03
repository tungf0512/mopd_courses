# Triển khai kế hoạch cải thiện nội dung v5

Snapshot: `v5-practice-2026-12-01`.

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

**Đã triển khai nội dung của 16 đầu việc**, bắt đầu từ P0. Theo yêu cầu người dùng, lần cập nhật này **không chạy pytest, browser tests, lab scripts hoặc upstream training**. Đã build lại HTML và đọc/kiểm cấu trúc nguồn; không gán kết quả PASS của snapshot trước sang bản mới.

## Phần đã bổ sung

- Bốn bài đầy đủ: **B7 Giải tích đa biến**, **CL1 K-means**, **CL2 GMM/EM**, **CL3 HMM**. Mỗi bài có prerequisite, mục tiêu, dẫn xuất/ví dụ, bài tự giải, reference code, nguồn, bốn quiz có giải thích và ba prompt Learning Studio.
- Mở rộng **42 trang hiện có**: diagnostic/lộ trình; hình học/xác suất; CNN/Transformer; tokenizer/nanochat; PPO/GRPO/GAE; scaling/framework; đánh giá, phỏng vấn và research artifacts.
- **12 lab reference mới trên CPU**, trong đó CNN/Transformer/PPO có bản faded được nhúng trực tiếp trước lời giải; có bài độc lập theo đặc tả và các kiểm tra để người học chủ động chạy sau.
- **8 đề phỏng vấn cơ chế**, có đáp án, follow-up thay giả định, trọng tâm theo vai trò và rubric bằng evidence.
- Hai chuỗi đọc source nanochat/verl, cùng so sánh phạm vi slime/Miles/LLaMA-Factory; **5 repo được ghim full SHA**. Phạm vi đọc source/tài liệu được ghi riêng, không nhận đã đọc/chạy mọi đường config.
- Ba project starter: tokenizer/mask audit; PPO–GRPO controlled comparison; teacher routing/retention. Có protocol, write-up template và script tạo TOY artifacts khi người học chủ động chạy.

## P0: từ công thức tới implementation

B7 nối partial/total derivative, Jacobian/JVP/VJP, softmax–cross-entropy, Hessian và policy-dependent expectations. B1/F1/M1 có bài xuyên suốt projection/posterior/Monte Carlo. N2 có cross-correlation forward/backward, pooling và oracle thư viện; F6/F7/N5 có mini-GPT, RoPE/GQA, causal/cache/checkpoint contracts.

Worksheet PPO/GRPO dùng một batch tính được bằng tay, giữ rõ masks/reduction/std convention, old/current/reference, gradient và một SGD update. GAE có tách bootstrap/trace. Source walkthrough chỉ rõ khác biệt giữa population std/singleton policy của worksheet và hàm upstream được đọc, không làm hai kết quả “khớp” bằng cách che defaults.

## P1/P2: nối nền tảng với source và nghiên cứu

CL1–CL3 bổ sung hình học clustering, latent inference và sequence inference, có phản ví dụ/giới hạn cụ thể. S5 phân biệt model/data/iso-compute sweep, fit/held-out configurations, synthetic provenance và tùy chọn diagnostic plot; chưa có plot/run mới được tạo. FW3 map một nhánh trainer cụ thể theo sample/weight version; CPU fixture không được gọi là framework integration.

HS/LS có protocol dùng AI rồi tự giải biến thể độc lập. TN có ngân hàng đề cơ chế; D5/MR9/MR10 có template gắn claim với evidence, alternatives và giới hạn. Việc chia sẻ công khai là lựa chọn người học; bản cập nhật không đăng hoặc gửi nội dung ra bên ngoài.

## Inventory sau build

| Thành phần | Số lượng từ inventory nguồn |
|---|---:|
| Mục điều hướng | 131 |
| Trang nội dung | 129 |
| Bài có quiz, tính tiến độ | 127 |
| Ví dụ Python nhúng | 155 |
| GPU scripts nhúng | 28 |
| Standalone lab scripts toàn repo | 29 |

Tất cả 127 bài có quiz giữ ngưỡng cảnh báo độ đầy đủ; ít nhất 804 đơn vị từ giải thích sau khi bỏ code/quiz/nguồn/objectives/summary theo phép đếm hiện có. Bốn bài mới có hơn 1.000 đơn vị mỗi bài. Số chữ là inventory, không phải chứng nhận tính đúng hoặc hiệu quả học tập.

Bộ đếm vẫn được khởi tạo sau khi đăng ký mọi bài, cùng tập ID cho tử/mẫu, gồm HS/LS và bốn bài mới. IDs cũ không đổi; lưu tiến độ/vị trí vẫn theo lesson ID. Đây là mô tả thay đổi nguồn, chưa phải kết quả browser regression của snapshot mới.

## Trạng thái kiểm tra

| Việc | Trạng thái lần cập nhật này |
|---|---|
| Đọc lại nội dung/dẫn xuất và các đoạn primary source được ghi | Đã thực hiện ở phạm vi tĩnh |
| Kiểm cấu trúc Markdown/JSON, inventory và cú pháp nguồn | Thực hiện trong quy trình build/soạn nội dung |
| Build HTML latest | Đã tạo lại |
| Pytest / browser / real-CDN rendering | **Không chạy theo yêu cầu** |
| Thực thi lab mới, optional plots, project toy outputs | **Không chạy theo yêu cầu** |
| Huấn luyện GPU / benchmark papers / upstream framework integration | **Không chạy** |

Các phép kiểm/đối chiếu đã viết trong lab là bài thực hành và công cụ cho lần chạy sau, không phải số đo đã được thực hiện. Báo cáo test cũ thuộc snapshot trước có 125 trang; không dùng nó làm xác nhận cho bản 129 trang. Không cam kết tuyệt đối không còn sai sót khoa học hoặc runtime.

## Nơi chỉnh sửa và sử dụng

- [Kế hoạch gốc và cập nhật trạng thái](CONTENT_IMPROVEMENT_PLAN.md).
- [Backlog 16 đầu việc và evidence](../curriculum_data/MOPD_v5_Improvement_Backlog.csv).
- [Hướng dẫn thực hành/rubric](practice_v5/PRACTICE_GUIDE.md).
- [Source walkthroughs và SHA](practice_v5/SOURCE_WALKTHROUGHS.md).
- [Project protocols/templates](practice_v5/RESEARCH_PROJECTS.md).
- [Reference labs và các bản faded](../labs/implementation_v5/README.md).

Nguồn nội dung mới: `curriculum_data/implementation_v5/*.md`, interview bank/source pins và `source_and_tests/practical_curriculum_v5.py`. Builder áp lớp thực hành sau course-wide review nhưng trước inventory tiến độ; các trang v0–v4 giữ nguyên. Các expectations về inventory trong tests đã được cập nhật để dành cho lần chạy sau, chưa được thực thi.

Lịch sử commit và GitHub Actions ghi nhận việc xuất bản. Trạng thái không chạy test/lab của snapshot này được giữ nguyên.
