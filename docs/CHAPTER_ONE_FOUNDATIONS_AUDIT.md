# Rà soát Chương 1 và Giai đoạn 1 của v5

Chương đầu được hiểu là bài số 1 **Nền tảng: Ngôn ngữ của Post-training** và tuyến **Giai đoạn 1 · Toán · DL · Transformer**. Phạm vi rà soát gồm 81 bài hiện có, tính cả nhánh toán, ML/DL, tokenizer, SFT và thực hành nối trực tiếp từ N1–N6, FW1–FW3 đến B7 và CL1–CL3. Các bài hệ thống, RL và post-training nằm ngoài tuyến này được dùng làm liên kết khi cần.

Tiêu chí cho mỗi vùng là có giải thích cơ chế, giả định, một ví dụ có thể tự tính, và đường nối sang mục tiêu học tiếp. Độ dài chỉ dùng để phát hiện bài cần xem kỹ. Bảng kê ghi phạm vi, quyết định và mục được bổ sung cho từng bài. [Bảng rà soát 81 bài](../curriculum_data/chapter_one_v5/audit_matrix.json)

| Vùng | Cập nhật |
|---|---|
| Bài số 1 | Theo một prompt qua SFT, outcome-GRPO và OPD. Tách student rollout, teacher feedback, reference và vai trò của KL. Đo retention trên cùng bộ đánh giá và ngân sách giải mã. |
| Xác suất, thống kê và thông tin | MC1 thêm phân tầng, paired evaluation, control variates và conditional means. ST1 thêm MLE/MAP, Beta–Bernoulli, posterior predictive, đổi tọa độ và prior scaling. F1, F2 và PB2 thêm ví dụ nối. Giữ các nhánh PB và IT chuyên sâu có sẵn. |
| Gradient, optimization và backprop | F3 tính variance và baseline qua Bernoulli toy. F4 tính ổn định từng hướng trên quadratic. F5 tính gradient hai nhánh, detach và finite differences. Các bài OP/BP/NM đã có dẫn xuất và ví dụ theo từng contract. |
| Attention, Transformer và decoding | F6 tính hậu quả của mask sau softmax. F7 đếm projection weights và cache payload. TF1 so visibility giữa causal decoder và encoder. F8/SD8 phân biệt model likelihood với behavior law. Các bài AT/PE/TF/SD hiện có tiếp tục dẫn từ phần tương ứng. |
| Pretraining và đánh giá base LM | LM1 thêm provenance, dedup, contamination, mixture theo valid targets và boundaries. LM2 thêm scoring windows, aggregation, comparability và units. Hai bài đi sau nhánh F8. |
| ML/DL và workflow thực hành | N1–N6, FW1–FW3 thêm ví dụ threshold theo chi phí, inductive bias, expert capacity, diffusion conditional targets, mini-GPT masking, inference budget, split, termination và rollout records. |
| Nền tảng bổ sung | B3/B4/B5/B6 và SF2 thêm ví dụ về điểm gộp, loss masks, routing consistency, verifier errors và duplicate lineage. Giữ lớp giải tích, đại số tuyến tính và ML cổ điển với các dẫn xuất, finite fixtures và prerequisites hiện có. |

## Bài mới

| Bài | Kỹ năng tự kiểm |
|---|---|
| MC1 | Lấy số mẫu cân bằng rồi trả về đúng population weights. Tính variance của hiệu paired và hệ số control variate. |
| ST1 | Suy posterior từ likelihood, tách MAP và predictive. Tính phụ thuộc giữa hai observations mới khi chúng dùng chung tham số chưa biết. |
| LM1 | Đổi tỷ trọng tài liệu sang tỷ trọng target tokens. Khai báo split theo lineage và attention ở biên document. |
| LM2 | Chấm mỗi target đúng một lần qua overlap. Tính corpus PPL từ tổng NLL và tổng số targets, rồi kiểm đơn vị khi đổi tokenizer. |

Các bài mới có tổng cộng 16 câu quiz, 12 lời nhắc Learning Studio và 4 lab Python standard library. 26 bài hiện có được mở rộng trực tiếp. Bản build áp dụng 34 chỉnh sửa có kiểm tra giá trị cũ cho đoạn giải thích, tóm tắt hoặc quiz. Các ID cũ vẫn dùng cho tiến độ và ghi chú.

## Nguồn đã đối chiếu

- Monte Carlo: phân tầng, common random numbers và control variates. [Art Owen, chương 8](https://artowen.su.domains/mc/Ch-var-basic.pdf)
- Bayesian inference: cập nhật Beta–binomial và Gaussian prior. [MIT 18.05, bài Conjugate priors](https://openlearninglibrary.mit.edu/asset-v1%3AMITx%2B18.05r_10%2B2022_Summer%2Btype%40asset%2Bblock/pdf_mit18_05_s22_1805-statistics.pdf#page=55)
- Corpus: công bố của nhóm xây dựng Dolma và nghiên cứu về trùng lặp trong tập huấn luyện. [Dolma](https://aclanthology.org/2024.acl-long.840/), [Lee et al.](https://arxiv.org/abs/2107.06499)
- Scoring: cửa sổ hữu hạn, stride và overlap. [Hugging Face Transformers v5.19.0](https://huggingface.co/docs/transformers/v5.19.0/perplexity)
- Các sửa phạm vi kết luận trong bài cũ dựa trên công bố gốc và các bài chuyên sâu của khóa. [DeepSeekMath](https://arxiv.org/abs/2402.03300), [DDIM](https://arxiv.org/abs/2010.02502), [Flow Matching](https://arxiv.org/abs/2210.02747), [Deep Double Descent](https://arxiv.org/abs/1912.02292)

Đã build HTML và kiểm catalogue, liên kết, chỉ số đáp án cùng cú pháp nguồn mới. Bản v5 hiện có 230 trang nội dung và 228 bài tính tiến độ. Lần cập nhật này chưa chạy suite, lab, browser rendering hoặc model. Số liệu trong các ví dụ là phép tính minh họa hữu hạn.
