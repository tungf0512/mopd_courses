# Hướng dẫn thực hành: từ lời giải tới năng lực độc lập

Áp dụng cho bản nâng cấp v5. Trong lượt cập nhật nội dung này không chạy test suite hoặc lab; các phép kiểm dưới đây là hoạt động dành cho lần thực hành của người học.

## Bắt đầu bằng bằng chứng

Mở sáu câu diagnostic ở LT. Tự làm trước khi xem đáp án, lưu bài nháp và mức trợ giúp. Nếu thiếu chain rule thì học B7 trước khi cố đọc dẫn xuất RL; nếu sai mask nhưng toán vững, tập trung F6/F7/F8 và lab tensor, không bắt đầu lại mọi chương. K-means/EM/HMM mở rộng nền tảng, không phải điều kiện bắt buộc của đường học nhanh MOPD.

| Năng lực | Sản phẩm cần thấy | Chẩn đoán khi thiếu |
|---|---|---|
| Giải thích | Cơ chế bằng lời riêng, một ví dụ, một giả định và trường hợp không áp dụng | Quay về hình học/câu chuyện lấy mẫu thay vì học thêm ký hiệu. |
| Suy ra | Các bước từ định nghĩa tới công thức, shape và reduction | Làm bài nhỏ bằng tay, đối chiếu từng phép biến đổi. |
| Cài đặt | Code thỏa hợp đồng trên input mới, không chỉ copy reference | Dùng bản faded rồi khung trống, ghi dependency và state. |
| Chẩn đoán | Minimal failure case, nguyên nhân, cách sửa và cách bảo vệ | Đặt các chiều khác nhau, thay masks/boundaries có chủ đích. |
| Chuyển giao | Giải biến thể chưa thấy và nêu kết luận còn đúng/sai | Đổi một assumption, dự đoán trước rồi mới đối chiếu. |

Rubric cho từng dòng:0 chưa có bằng chứng;1 làm khi xem lời giải;2 làm độc lập và giải thích được;3 làm được biến thể kèm giới hạn. Đây là mô tả hoạt động của khóa, không phải thang đo đã hiệu chuẩn; không cộng thành một chứng nhận mastery. Quiz/tiến độ tiếp tục chỉ ghi nhận việc đã làm.

## Thực hành theo vòng

1. Chọn đơn vị kiến thức nhỏ, viết prediction và lời giải trước khi mở reference.
2. Dùng hint đủ để đi tiếp nếu cần, ghi dấu hỗ trợ; không biến việc đọc đáp án thành tự giải.
3. Đối chiếu bằng một phép tính tay, source primary hoặc oracle khác cách tổ chức với code của mình.
4. Ghi lỗi thuộc definition/assumption/algebra/axis/gradient/state/protocol; sửa đúng lỗi đó.
5. Sau khoảng giãn phù hợp, giải lại bằng số liệu/shape mới khi đóng reference/trợ lý. Không có lịch ôn tối ưu phổ quát cho mọi người.

## Dùng AI để học

Yêu cầu AI gợi ý bước tiếp, giải thích điều kiện hoặc đề xuất counterexample; bạn vẫn phải hiểu vì sao nó có thể đúng. Với dẫn xuất, đánh dấu biến cố định và chỗ đổi đạo hàm/kỳ vọng. Với code, yêu cầu shape/dtype/device/mask/state, sau đó tự viết một case làm đáp án sai. Câu “đã kiểm chứng” từ AI không thay execution log hoặc primary source.

Bài phản biện: “PPO clip khiến mọi ratio sau update nằm trong dải”. Đây là câu cố ý sai. Hãy dùng bốn case ở R4 và một ratio1,3 để giải thích clipping chặn lợi ích ở surrogate, rồi làm lại case A âm/ratio0,7 khi đóng tài liệu. Cần tính được min và hướng gradient, không chỉ nhớ khẩu hiệu.

## Các bài debug có đặc tả

| Triệu chứng/đoạn sai | Điều kiện của đề | Hướng giải đúng |
|---|---|---|
| Forward CNN đúng, dw sai khi cửa sổ overlap | Shared kernel, arbitrary dout | Cộng dồn mọi contribution bằng `+=`; so kernel gradient với autograd. |
| Prefix logits đổi khi sửa future token | Eval, không dropout, giữ prefix/config | Kiểm mask query/key và hướng cấm, không chỉ shape. |
| Cached chunk lệch full prefix | Cùng weights, positions và precision | Tạo rectangular mask với absolute query offset; giữ K/V cache đúng layer/head. |
| Loss giảm rất nhanh với targets giống inputs | CE thủ công, model không tự shift | Shift labels đúng một lần; attention không được thấy future targets. |
| Thêm padding làm loss đổi | Objective khai báo mean valid tokens hoặc mean mỗi response | Loại padding ở tử và mẫu theo đúng reduction, không `.mean()` trên cả padded rectangle. |
| Ratio luôn1 và gradient mất | `old_logp` lấy trực tiếp từ graph hiện tại | Lưu/freeze old log-probs đúng mốc; phân biệt chúng với behavior và reference. |
| Standard deviation của singleton thành NaN | Một nhánh dùng sample std | Chọn và công bố singleton policy; không cộng epsilon vào một NaN rồi tưởng đã sửa. |

## Đọc source và làm project

Theo [source walkthroughs](SOURCE_WALKTHROUGHS.md), ghi SHA, function, input/output, mask và câu hỏi chưa hiểu. Đi theo một sample thay vì đọc mọi file theo alphabet. Dùng [project protocols](RESEARCH_PROJECTS.md) để chuyển failure case thành giả thuyết có thể bác bỏ và artifact nhỏ có provenance.

Các reference và bản faded nằm tại `labs/implementation_v5/`. CPU correctness, training diagnostic, upstream integration và task-quality evaluation là bốn tầng riêng; đừng dùng việc hoàn thành một tầng để nhận đã hoàn thành các tầng còn lại.

## IPO, SimPO và KTO

Sau DP1–DP5, học IP1–IP2/SP1–SP2/KT1–KT2 để so objectives và loại supervision. Sáu [lab hữu hạn](../../labs/preference_methods_v5/) cho phép tự tính population optimum, sampled target, length/shared-prefix effects, utility saturation và biased point/reduction. Hãy dự đoán trước khi chạy ở buổi thực hành; đợt cập nhật nội dung chưa thực thi các labs. [Nguồn, phạm vi và audit](../IPO_SIMPO_KTO_FUNDAMENTALS_AUDIT.md).

## Reward Modeling

Sau HF2, học RM1–RM6 để nối scorer implementation với loại nhãn và downstream decisions. Sáu [lab hữu hạn](../../labs/reward_modeling_v5/) có head/pooling, PL/ties, ensemble entropy, rare-exploit selection, criterion units và process reductions. Hãy tự suy trước khi thực hành; đợt cập nhật này chưa chạy các labs. [Audit, nguồn và giới hạn](../REWARD_MODELING_FUNDAMENTALS_AUDIT.md).

## SFT và Transformer

Sau F6/F7 học TF1–TF3 để theo architectures, attention VJP và block geometry; sau B4/F8 học SF1–SF4 để suy supervised targets, chat spans, packing/counts và PEFT contracts. Bảy [lab hữu hạn](../../labs/sft_transformer_v5/) chỉ là code tham chiếu, chưa chạy trong đợt cập nhật. FW3 giữ GPU recipe có template/model/source pin riêng, chưa có runtime/quality outcome. [Audit và giới hạn](../SFT_TRANSFORMER_FUNDAMENTALS_AUDIT.md).

## Tokenization và Embedding

Sau B2, học TK1–TK3 để theo text units/pipeline, BPE/WordPiece và segmentation probabilities; EM1–EM3 nối lookup gradients với representation objectives, geometry và sentence retrieval. Sáu [lab hữu hạn](../../labs/token_embedding_v5/) có ví dụ tiếng Việt, merge ranks, sum/max DP, repeated-ID gradients, metric reversal và retrieval denominators. Tự dự đoán trước khi thực hành; các labs chưa chạy trong đợt cập nhật. [Audit và giới hạn](../TOKENIZATION_EMBEDDING_FUNDAMENTALS_AUDIT.md).

## Linear Algebra, Probability và Calculus

LA1–LA3 mở rộng B1 từ spaces/rank/systems tới projection, SVD/PCA và conditioning. PB1–PB3 mở rộng F1 từ events/conditioning tới moments/estimators/densities. Nếu chưa học giải tích, bắt đầu CA1 trước B7; CA2/CA3 nối multivariate derivatives với curvature/constraints và derivative của expectation. Chín [lab hữu hạn](../../labs/math_foundations_v5/) chỉ là reference chưa chạy trong đợt cập nhật. Tự suy null direction, base-rate posterior, moving-boundary derivative và assumptions của mỗi đáp số trước khi xem code. [Audit/nguồn/giới hạn](../MATH_FOUNDATIONS_AUDIT.md).

## Optimization, Backpropagation và Normalization

Sau F4 học OP1–OP3 để theo optimizer state/conventions, coupled/decoupled decay và effective-step denominators/order/clocks. Sau F5 học BP1–BP3 cho graph/tensor/autograd, rồi NM1–NM3 cho statistics/axes/VJP và initialization geometry. Chín [lab hữu hạn](../../labs/optimization_backprop_norm_v5/) dùng arithmetic và analytic records, chưa chạy trong đợt cập nhật. Tự suy shared-gradient44, frozen-layer dx24, unequal-count mean5 và LN epsilon VJP trước khi xem reference. [Audit/nguồn/giới hạn](../OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md).
