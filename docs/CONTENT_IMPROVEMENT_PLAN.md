# Kế hoạch cải thiện nội dung v5 từ post “How to Get into AI”

Ngày lập: 01/12/2026. Trạng thái: **đã triển khai nội dung của 16 đầu việc**, P0 trước; xem [báo cáo triển khai](V5_IMPLEMENTATION_UPDATE.md). Theo yêu cầu triển khai sau đó của người dùng, không chạy bộ test/lab. Các tiêu chí execution trong kế hoạch gốc dưới đây được giữ để người học/chủ repo chủ động thực hiện sau, không được báo là đã PASS. Điểm xuất phát là bản v5 sau rà soát toàn khóa: 125 trang nội dung, 123 bài có quiz.

Mục tiêu tiếp theo là giúp người học **giải thích được → tự suy ra → tự cài đặt → kiểm tra/sửa lỗi → dùng vào một vấn đề mới**. Mỗi đề xuất dưới đây gắn với bài hiện có và một sản phẩm có thể đánh giá; độ dài bài và khả năng nhớ code là điều kiện hỗ trợ, không đủ để kết luận đã hiểu.

## 1. Đối chiếu post với nội dung hiện tại

Đối chiếu bằng dữ liệu `LESSONS` thực tế được render từ HTML v5, bao gồm các sửa đổi và phần mở rộng đã tích hợp, không chỉ dựa vào tên chương.

| Gợi ý trong post | V5 hiện có | Cải thiện đề xuất |
|---|---|---|
| Học chắc đại số tuyến tính, xác suất, giải tích | B1, F1–F5, M1–M4 đã có nhiều nội dung. Giải tích xuất hiện rải rác trong backprop/optimization. | Củng cố hình học trong B1; thêm B7 làm cầu nối giải tích đa biến tới gradient và RL. |
| Đọc CNN/Transformer đến mức tự viết và hiểu từng dòng | N2 có CNN dùng `nn.Conv2d`; F6/F7 có attention/RoPE; N5 có mini-GPT hoàn chỉnh trong GPU lab. | Thêm bài tập tensor nhỏ, code khuyết, tự viết từ khung trống, so với implementation tham chiếu và debug lỗi chủ ý. |
| Đừng bỏ K-means, HMM, EM | Chưa có bài giảng riêng về ba chủ đề này. Markov chain ở M3 và POMDP ở R12 không thay thế bài HMM. | Thêm ba bài ngắn gọn nhưng đầy đủ trong nhánh ML cổ điển: CL1 K-means, CL2 GMM/EM, CL3 HMM. |
| Đọc nanochat từ tokenizer trở lên | B2 có BPE toy, N5 có GPT ký tự; chưa có lộ trình nanochat. | Thêm một chuỗi lab đọc source nối B2 → F6/F7/N5 → S2 → SFT/RL, cố định commit. |
| Hiểu PPO/GRPO và lý do DeepSeek chọn GRPO | R3/R4/R10 và Chương 2 đã có lý thuyết, ví dụ, các cảnh báo đã được sửa. | Thêm bài đối chiếu trọn một batch: công thức, tensor, log-prob, masks, advantage, KL và optimizer step. |
| Dùng các dự án RL mã nguồn mở | FW3 hiện đi sâu TRL/vLLM; verl được giới thiệu; chưa có walkthrough Miles/slime. | Đi sâu một framework trước, sau đó đọc so sánh kiến trúc; không biến khóa học thành danh sách lệnh cài bốn framework. |
| Phỏng vấn về tokenizer, Transformer, scaling | Có B2, N5, S1/S5 và resources/puzzles. | Tạo ngân hàng đề giải thích–cài đặt–debug–thay giả định, có rubric và đáp án từng bước. |
| Chọn vấn đề quan trọng, làm open source và chia sẻ | D5/MR9/MR10 đã có thiết kế nghiên cứu, đánh giá và mini-paper. | Bổ sung sản phẩm repo có thể tái lập, contribution nhỏ và bản nháp bài viết gắn với bằng chứng. |

Hai điểm cần diễn giải có điều kiện: nhận xét “ít hỏi LeetCode” là kinh nghiệm của tác giả post, không đại diện mọi công ty/vị trí. Viết code hoặc công thức từ trí nhớ là bài truy hồi; đánh giá hiểu biết còn cần giải thích, sửa lỗi và chuyển giao sang dữ liệu/giả định mới. Các cuộc thi khoa học có thể là lựa chọn thực hành cho người mới; portfolio kỹ thuật và các mốc năng lực trong khóa không phụ thuộc tuổi hoặc việc tham gia thi.

## 2. Phạm vi đề xuất

**Thêm bốn bài kiến thức**, dùng ID dự kiến chưa xuất hiện trong v5:

| Bài mới | Nội dung cốt lõi | Bằng chứng hoàn thành |
|---|---|---|
| B7 — Giải tích đa biến cho ML (`b-calculus`) | Partial/total derivative, gradient, chain rule, Jacobian/Hessian, JVP/VJP; vector/matrix shapes; điều kiện cần khi đổi đạo hàm với kỳ vọng. | Suy ra gradient logistic và softmax–cross-entropy, so tay/NumPy/autograd, giải thích khi finite differences không thích hợp. |
| CL1 — K-means (`cl-kmeans`) | Objective, assignment/update, metric/feature scale, khởi tạo và empty clusters. | Cài Lloyd bằng NumPy; tính một vòng tay; kiểm objective với đúng quy tắc cập nhật; phân biệt clustering với learned MoE routing. |
| CL2 — Latent Variables, GMM & EM (`cl-em`) | Biến ẩn, posterior responsibilities, E/M steps, Jensen/ELBO, local optima và covariance degeneracy. | Tính và cài một E/M step; nêu đúng điều kiện monotonicity, phân biệt likelihood với objective khi regularize. |
| CL3 — HMM (`cl-hmm`) | Transition/emission, filtering, forward–backward, Viterbi, ổn định số; Baum–Welch nối với EM. | So inference với enumeration trên chuỗi nhỏ; phân biệt marginal argmax với joint best path, Markov chain/HMM/POMDP. |

**Nâng cấp bài hiện có** về toán, CNN, Transformer, tokenizer, PPO/GRPO, scaling laws, framework và nghiên cứu. **Thêm hai chuỗi lab**, nanochat và RL-framework source walkthrough, gắn vào các bài liên quan; chưa cần tạo hai chương lý thuyết trùng lặp.

B7 thuộc đường học nền tảng. CL1–CL3 là nhánh ML nền tảng được khuyến nghị khi muốn học AI toàn diện; không đặt cả ba làm điều kiện chặn đường học nhanh tới MOPD.

## 3. Nâng cấp cụ thể theo cụm bài

### A. Toán: trực giác, phép tính nhỏ, rồi mới tổng quát

B1 bổ sung hình chiếu, least squares, basis/rank/null space qua ma trận 2×2; sau đó mới nối SVD/condition number tới attention và LoRA. F1/M1 giữ phần xác suất đã có, thêm một bài xuyên suốt về cùng dữ liệu nhìn dưới góc likelihood, posterior, Monte Carlo và uncertainty. B7 cung cấp nền giải tích cho F3/F4/F5, thay vì để người mới gặp Jacobian/Hessian lần đầu trong một dẫn xuất dài.

Tham khảo trực giác hình học từ [MIT 18.06 của Gilbert Strang](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/), rồi viết ví dụ và lời giải riêng của khóa. Mỗi biểu thức mới phải chỉ rõ shape, đại lượng cố định, biến đang lấy đạo hàm và giả định.

### B. CNN/Transformer: từ đọc lời giải sang tự xây và đối chiếu

N2 thêm convolution trên tensor nhỏ bằng vòng lặp, gradient theo input/kernel, padding/stride và pooling. Phân biệt phép cross-correlation thường gọi là convolution trong thư viện; khi nói về tính equivariance phải nêu điều kiện boundary/stride. Đối chiếu output và gradients với PyTorch thay vì chỉ chạy ra accuracy.

F6/F7/N5 cung cấp ba phiên bản bài tập: có giải thích đầy đủ, điền chỗ trống, và khung trống có đặc tả/tests. Người học phải chú giải Q/K/V, head reshape, causal mask, residual/norm, shifted labels và weight tying; sau đó mở rộng sang RoPE/GQA/KV cache. CNN và Transformer có thể học song song sau nền toán, không dùng CNN làm prerequisite giả cho attention.

Bộ kiểm tra có ý nghĩa: không nhìn token tương lai, output khớp attention tham chiếu, overfit một batch nhỏ, checkpoint round-trip, full-prefix/cached logits khớp trong tolerance khi cùng position IDs/masks và eval mode. Thêm lỗi chủ ý về mask, nhãn, padding, detach và broadcasting để chẩn đoán.

Dùng ghi chú và tài nguyên public của [CS231n](https://cs231n.stanford.edu/) và [CS224n](https://web.stanford.edu/class/cs224n/) làm nguồn đối chiếu. Không ghi “mọi video phiên bản mới đều miễn phí”: các trang chính thức hiện phân biệt video cho sinh viên với bản public của năm trước.

### C. Tokenizer → nanochat → một pipeline LLM đọc được

Chuỗi đọc source đề xuất: `scripts/tok_train.py` / `nanochat/tokenizer.py` → `nanochat/dataloader.py` → `nanochat/gpt.py` → `scripts/base_train.py` → `nanochat/engine.py` / evaluation → SFT/RL. Các đường dẫn được đối chiếu trong [repo nanochat](https://github.com/karpathy/nanochat); lúc viết lab phải chốt SHA, không dạy theo nhánh master đang thay đổi.

Mỗi chặng nộp một sơ đồ input/output, shape/dtype, loss mask và một phép kiểm tra. B2 thêm tiếng Việt có dấu, whitespace, emoji, byte round-trip, special tokens và chat template. Nối tokenizer tới đơn vị loss, số token, tốc độ và cách so bits/byte; không so token-level loss giữa hai tokenizer như thể cùng đơn vị.

Giữ rõ ba tầng: mini-GPT của khóa để tự viết; nanochat để đọc pipeline thật; framework RL để hiểu orchestration. Repo nanochat có ví dụ CPU/MPS, nhưng bài nâng cấp vẫn cần kiểm tra cấu hình nhỏ trên máy này; không hứa tái lập chất lượng hoặc chi phí marketing của upstream.

### D. PPO → GRPO: giải thích quyết định thiết kế bằng phép tính

R3/R4/R10/Chương 2 có một worksheet chung: policy gradient → baseline → critic/GAE → clipped surrogate → group-relative advantage. Dùng cùng một batch nhỏ và lập bảng ánh xạ từng ký hiệu sang tensor, old/current/reference policy, masks, denominator, stop-gradient và dấu loss.

Bài “vì sao GRPO?” lấy [DeepSeekMath](https://arxiv.org/html/2402.03300v3) làm ngữ cảnh lịch sử cụ thể. Người học phải phân tích chi phí critic và group rollouts, khả năng so các đáp án cùng prompt, nhóm reward đồng hạng, bias từ cách dùng group baseline/normalization và tín hiệu token/sequence. Đối chiếu với U8–U19 về các trường hợp critic hữu ích; tránh suy thành GRPO luôn tốt hơn PPO hoặc critic luôn thừa.

Sản phẩm: suy công thức không nhìn tài liệu, tính một batch tay, code một update và sửa một implementation lỗi. Tests bao gồm bốn trường hợp clipping, padding, reward đồng hạng, `G=1` với quy tắc xử lý được nêu rõ, gradient và KL placement. Đo trên toy rồi mới sang LLM; không lấy toy win-rate làm bằng chứng cho model lớn.

### E. Framework và scaling: theo luồng dữ liệu, khóa phép so sánh

FW3 chọn **verl** làm walkthrough đầu vì cần nối được cả PPO và GRPO. Theo một sample từ rollout → reward → advantage → actor update → đồng bộ trọng số; gắn token IDs, masks, log-probs và weight version với công thức ở phần D. [verl chính thức](https://github.com/verl-project/verl) có hai thuật toán và tài liệu luồng PPO/GRPO; bản cài và recipe phải cùng commit phù hợp.

Sau đó dùng [slime](https://github.com/THUDM/slime) và [Miles](https://github.com/radixark/miles) để so trainer/rollout/data buffer và đồng bộ, có nêu Miles phát triển từ slime. [LLaMA-Factory](https://github.com/hiyouga/LlamaFactory) phù hợp làm đối chiếu SFT/LoRA và hỗ trợ PPO theo bảng phương pháp upstream; không coi mọi framework có cùng backend hoặc thuật toán mặc định. Không yêu cầu cài cả bốn để qua bài.

S5 thêm bài phân biệt model-size sweep, data-size sweep và iso-compute, một cấu hình để dự đoán ngoài tập fit, residual plot và uncertainty. Lab hiện thay đổi cỡ model với cùng số bước chưa tự xác minh compute-optimal law. Giữ nguồn gốc token count/compute, không dựng kết quả rồi gọi là thực nghiệm.

### F. Phỏng vấn, AI hỗ trợ học và sản phẩm nghiên cứu

TN/M4/B2/N5/S5/R4/Chương 2 thêm đề theo vai trò: giải thích tokenizer; cài attention; debug label shift; lập ngân sách train; giải thích PPO/GRPO và phản biện một kết quả benchmark. Mỗi đề có follow-up đổi shape, dữ liệu hoặc assumption để phân biệt hiểu cơ chế với nhớ lời giải. Giữ kỹ năng Python/thuật toán cơ bản cần cho công việc, không biến nhận xét LeetCode trong post thành quy luật tuyển dụng.

HS/LS thêm protocol dùng AI: tự thử → xin gợi ý → kiểm bằng nguồn/code → đóng trợ lý và giải thích lại → làm bài biến thể. Ghi mức trợ giúp trong bài nộp. Đánh giá lời giải và kết quả độc lập; không dùng lời AI tự nhận đúng hoặc confidence của người học làm đáp án.

D5/MR9/MR10 thêm ba project mẫu: audit tokenizer/mask; PPO–GRPO có kiểm soát; teacher routing/retention. Một project tốt phải có vấn đề cụ thể, baseline, đối chứng bác bỏ giả thuyết, config/seed/data provenance, tests, kết quả có thể tái lập và giới hạn. Đề xuất contribution từ regression test hoặc tài liệu nhỏ trước khi đổi thuật toán lớn. “Build in public” trở thành bản nháp technical write-up có evidence; việc đăng công khai là lựa chọn của người học, không phải điều kiện nhận định năng lực.

## 4. Thứ tự triển khai và đầu ra mỗi đợt

| Đợt | Việc làm | Điều kiện kết thúc |
|---|---|---|
| 1 — Nền tảng và mẫu bài | P01–P03, P14 và chuẩn P16; pilot một bài Transformer và một worksheet PPO/GRPO. | Diagnostic/rubric dùng được; B7 có lời giải/test; pilot đủ vòng explain–derive–implement–debug–transfer. |
| 2 — Đường học cốt lõi LLM/RL | Hoàn tất P04–P07; bổ sung bài scaling P11. | CNN/Transformer và một batch PPO/GRPO chạy kiểm chứng CPU; nanochat source map cố định SHA; bài scaling tách rõ dữ liệu đo và bài phân tích. |
| 3 — Mở rộng và kết nối source | P08–P10 và P12–P13. | Bốn bài mới đều đầy đủ; classical inference có oracle; walkthrough framework có CPU trace và trạng thái GPU trung thực; bộ đề có rubric. |
| 4 — Research/portfolio | P15 và kiểm tra tích hợp P16. | Một project mẫu được chạy lại độc lập ở phần CPU, có bản nháp write-up và hồ sơ evidence; build/navigation/progress không hồi quy. |

Các đợt là thứ tự xây nội dung, không phải lịch học cứng. P14 và P16 áp dụng ngay từ đầu, tiếp tục trong mọi đợt. Sau pilot mới chốt effort theo thời gian viết/kiểm và thời lượng thực tế của người học; không ước lượng thời gian khóa học từ số bài hoặc số chữ.

## 5. Tiêu chí chất lượng và giới hạn máy

Mỗi outcome phải có hoạt động và bằng chứng đánh giá tương ứng. Với bài kiến thức mới, giữ chuẩn đầy đủ đang có của v5 và ngưỡng cảnh báo độ dài, đồng thời phải có prerequisite, ví dụ đủ bước, assumptions, lỗi thường gặp, bài tự giải, lời giải và nguồn. Chú giải từng dòng không chỉ dịch cú pháp; phải giải thích vai trò của dòng đó trong thuật toán và hậu quả khi thay đổi nó.

Bài lab chia cấu hình CPU tối thiểu, MPS khi backend hỗ trợ và CUDA mở rộng. Dùng dữ liệu synthetic/local nhỏ cho correctness; tải dataset và training nặng là đường thực hành riêng. Framework/công cụ có environment riêng để không làm hỏng `.venv` đang chạy suite. Pin version/SHA và ghi rõ backend, precision, seed, elapsed time/memory khi đã đo. Những phần GPU chưa chạy chỉ được đánh dấu review tĩnh hoặc chưa kiểm chứng.

Sau mỗi đợt thay nội dung: kiểm công thức, source support, numerical/gradient oracles và ví dụ chạy được; sau khi thêm bài kiểm cả build, CSV coverage, quiz, desktop/mobile, KaTeX, progress HS/LS và migration dữ liệu cũ. Không hardcode trước tổng bài mới vào bản hiện tại. Nếu bốn bài mới đều có quiz và không đổi cấu trúc khác, inventory dự kiến là 127 bài có quiz/129 trang nội dung; chỉ cập nhật bằng inventory thực tế lúc triển khai.

Rubric người học đánh giá riêng correctness, assumptions, implementation, diagnosis và transfer. Kết quả quiz và tick tiến độ tiếp tục thể hiện việc đã làm, không tự nâng thành chứng nhận mastery. Có bài delayed retrieval với số liệu/shape khác; khoảng giãn và mức đạt do thiết kế pilot quyết định, không gán một ngưỡng phổ quát.

## 6. Backlog để triển khai tiếp

[Backlog 16 đầu việc](../curriculum_data/MOPD_v5_Improvement_Backlog.csv) ghi priority P0/P1/P2, ID bài hiện có, phần còn thiếu, thay đổi, bằng chứng nghiệm thu, phần cứng, dependencies và effort tương đối S/M/L. Đây là effort so sánh giữa đầu việc, không phải cam kết số ngày.

Kế hoạch gốc đã được triển khai thành nội dung, reference code, bài tập và tài liệu; HTML và metadata đã build/cập nhật. Không cài thêm framework upstream hoặc chạy training/test suite. Backlog có evidence paths và trạng thái execution riêng cho từng đầu việc.
