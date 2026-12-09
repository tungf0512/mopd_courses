# foundations
## Theo một prompt qua SFT, GRPO và OPD

Cho prompt “2+3=?” và tại prefix ngay trước đáp án, policy sinh token “5” với xác suất 0,4 và một token khác với 0,6. Khoá ví dụ vào cùng tokenizer và cùng prefix. Với [SFT](lesson:sft-objective), dataset đã cho target “5”, nên loss tại vị trí này là −ln(0,4)≈0,916 nat. Student có thể chưa từng tự generate “5” trong batch ấy, nhưng target vẫn cung cấp gradient. SFT xác định prefix từ dữ liệu quan sát trong lần tính loss.

Với [GRPO](lesson:grpo), student sinh một nhóm đáp án, verifier chỉ ra đáp án nào đúng và advantage so tương đối trong nhóm theo công thức đã chọn. Nếu bốn đáp án có rewards (1,0,0,1), mean bằng 0,5. Khi chỉ center reward, advantages là (+0,5;−0,5;−0,5;+0,5). Chia tiếp cho độ lệch chuẩn hoặc dùng cách xử lý zero-variance sẽ tùy biến thể. Dấu hiệu khác biệt ở đây là feedback chấm mỗi rollout theo task, không chỉ ra nhiều xác suất mà policy nên gán cho alternatives tại từng prefix.

Với [OPD](lesson:opd), student cũng sinh đáp án nhưng teacher đọc prefix student đã tạo. Nếu sampled token “5” có xác suất teacher 0,8, log-ratio teacher/student tại đó là ln2. Tại prefix khác có thể nhận tín hiệu âm. Teacher là nguồn supervision và reference trong một số objective là policy dùng làm neo. Hai vai trò có thể do cùng checkpoint đảm nhiệm theo recipe, nhưng được phân biệt khi viết loss. [KD2](lesson:kd-estimators) giải giả định để một sampled score diễn giải được là fixed-prefix KL gradient.

Khi thấy bảng “toán +3, code −2”, hãy ghi rõ điểm theo từng domain, chênh lệch trên cùng test items và decoding budget. Chưa có đủ bằng chứng để quy giảm điểm cho xung đột cập nhật chỉ từ hai averages. Một giả thuyết có thể kiểm là bỏ một teacher hoặc thay cách routing rồi theo dõi khả năng giữ code với cùng student, data budget và đánh giá paired. Đọc [B3](lesson:b-general) trước khi gọi kết quả đó là quên.

## Lộ trình theo kiến thức tiên quyết

Bắt đầu với [B1](lesson:b-linalg) và [B7](lesson:b-calculus) để đọc tensor, dot product và chain rule. Đến [F1](lesson:g1-prob)–[F3](lesson:g1-grad), dùng [MC1](lesson:mc-design) và [ST1](lesson:st-likelihood) để tách sampling uncertainty khỏi inference. F4–F5 trả lời gradient đi từ đâu và optimizer dùng nó thế nào. Đọc [B2](lesson:b-token) trước F6–F8 để nối văn bản với token IDs. Đi qua [LM1](lesson:lm-corpus) và [LM2](lesson:lm-likelihood-eval) rồi mới chuyển sang RL, SFT, GRPO hoặc OPD. Phần [N1](lesson:n-ml)–[N6](lesson:n-reason) cung cấp thực hành và các nhánh kiến trúc khi cần.

# g1-prob
## Cùng accuracy, hai nguồn bất định

Một benchmark giữ cố định 50 đề và decoder chạy ngẫu nhiên tám lần mỗi đề. Số 400 là lượng generations, không phải số đề độc lập. Nếu muốn suy kết quả trên đề mới từ population, hãy ghép tám draws thành score của mỗi đề rồi dùng prompt làm đơn vị so. Nếu chỉ muốn hỏi accuracy kỳ vọng của decoder trên đúng danh sách 50 đề, giữ danh sách cố định và ước lượng nhiễu có điều kiện qua các lần sinh. Với cùng point estimate, hai câu hỏi dẫn tới cách tính uncertainty khác nhau.

Giả sử kết quả là 0/25 đối với một sự kiện hiếm. Standard error plug-in từ tỷ lệ 0 bằng 0, trong khi với µ=0,1 xác suất quan sát 0 vẫn là 0,9^25≈0,072. Sample không chứa sự kiện hiếm chưa chứng minh probability bằng 0. Tự nêu unit, fixed-N design và cách tính khoảng phù hợp trước khi đọc con số. [MC1](lesson:mc-design) dựng paired differences, stratification và control variates.

# g1-info
## Cùng log-loss nhưng khác câu hỏi thống kê

Đồng xu thấy 3 heads có MLE tại biên θ=1. Dùng nghiệm ấy làm dự đoán cho lần tiếp theo gán probability 0 cho tails. Nếu tails xuất hiện, held-out log-loss vô hạn. Thêm prior Beta(1,1) rồi tích phân qua posterior Beta(4,1), ta được probability tails là 0,2 và log-loss nếu tails xảy ra là ln5. MAP trong tọa độ θ vẫn ở 1. Ví dụ phân biệt rõ tối ưu một điểm với xây predictive distribution. [ST1](lesson:st-likelihood) suy các bước và liên hệ MAP với regularization.

Với một language model có vocabulary đầy đủ, NLL đo conditional prediction tại các prefix quan sát. Dùng joint factorization trên chuỗi không cần giả định tokens độc lập. Nếu chỉ báo mean loss trên một slice hoặc trên các prefixes do model tự generate, bạn đã đổi outer distribution. Viết rõ phần nào của NLL là model distribution và phần nào là averaging measure. [LM2](lesson:lm-likelihood-eval) minh họa phép đo khi có cửa sổ hữu hạn.

# g1-grad
## Baseline giảm phương sai khi nào và có thể gây lệch ra sao?

Cho action A∼Bernoulli(p), score theo logit là A−p, reward f(A)=A. Tại p=0,2, estimator f(A)(A−p) có giá trị 0,8 với xác suất 0,2 và 0 với xác suất 0,8. Kỳ vọng là 0,16, variance 0,1024. Với baseline b=0,8 cố định, các giá trị của (f−b)(A−p) đều bằng 0,16. Đây là một toy hai action, nên có thể kiểm chính xác thay vì suy từ một run.

Một baseline vô tình dùng chính reward của action đang chấm sẽ bằng f(A), làm estimator luôn 0 và lệch. Nếu dùng mean của nhóm n samples có cả sample đang chấm, trong toy i.i.d. cùng state, expected score bị nhân 1−1/n khi không có thay đổi khác. Baseline leave-one-out chỉ dùng n−1 samples còn lại, độc lập với current action theo giả định này, nên giữ expectation. Đọc [PG3](lesson:pg-group-statistics) khi thêm chia standard deviation, mixture groups hoặc dependence.

# g1-optim
## Cùng gradient norm, khác độ cong và giới hạn bước

Xét L(x,y)=(100x²+y²)/2. Gradient ở (0,01;1) là (1;1). Một bước GD có hệ số giữ lại theo hai tọa độ là 1−100η và 1−η. Với η=0,01, hướng x bị triệt tiêu trong một bước, còn y giảm chậm theo 0,99. Với η=0,025, hệ số x bằng −1,5, nên thành phần này tăng biên độ qua các bước dù ban đầu nhỏ. Global gradient clipping đổi độ dài bước khi được kích hoạt, nhưng không tự tạo cùng contraction trên hai hướng.

Một diagonal preconditioner diag(1/100,1) sẽ scale hai hướng khác nhau. Với η=1 nó giải đúng quadratic toy trong một bước. Đây là tính chất do đã cho curvature chính xác, không phải tính chất mặc định của Adam. Khi đọc update thật, ghi gradient norm, update norm, state optimizer và schedule clock. Dùng [CA2](lesson:ca-curvature), [OP1](lesson:opt-dynamics) và [OP2](lesson:opt-adaptive) để phân biệt local geometry với heuristic adaptive moments.

# g1-backprop
## Tính một gradient mà cả hai nhánh đều có vai trò

Đặt v=wx, y=v+v², L=y²/2. Với w=2, x=1, ta có v=2, y=6. Upstream dL/dy=6. Đường trực tiếp góp 6 vào dL/dv, đường qua v² góp 6×(2v)=24, tổng bằng 30. Vì dv/dw=x=1 nên dL/dw=30. Nếu detach v trong nhánh bình phương, forward vẫn cho y=6, nhưng gradient theo w chỉ còn 6.

Residual có direct path như trong toy, song một nhánh có Jacobian âm có thể triệt tiêu một phần gradient của đường trực tiếp. Khi debug một block, lần theo shared inputs và nhìn norm của actual backward contributions trước khi thay initialization. Nếu finite-difference bằng cách tính lại detached branch ở mọi perturbation, phép kiểm khi ấy đang đạo hàm forward function đầy đủ, không phải surrogate đã giữ nhánh ấy cố định. [BP1](lesson:bp-graph) và [BP3](lesson:bp-autograd) theo các đường này từ graph sang autograd.

# g1-attn
## Mask làm đổi cả mẫu số và cách đọc ảnh hưởng

Dùng scores (0;ln3) và scalar values (2;10). Không mask, softmax cho (1/4;3/4), output=8. Mask key thứ hai trước softmax, output=2. Nếu softmax đủ rồi nhân weight thứ hai với 0 mà không normalize lại, output chỉ còn 0,5. Phép toán sau đã đổi cả độ lớn đầu ra. Với padding hoặc cached chunks, liệt kê allowed key positions cho từng query trước khi so hai implementations.

Ảnh hưởng của một key đi qua cả score và value. Tại một hàng, với v_j cố định và softmax weight w_j, đạo hàm output theo scalar score z_j là w_j(v_j−output). Nếu tất cả values cùng bằng 2, đổi scores không đổi output dù attention heatmap đổi hẳn. Ngoài phạm vi toy còn có projections, residual stream và nhiều lớp. [TF2](lesson:tf-attention-backward) suy derivative đầy đủ. [KV1](lesson:kv-lifecycle) nối phép kiểm causal này sang prefill và decode.

# g1-block
## Theo shape và parameter budget của một block

Cho residual width 128, 8 query heads có head dimension 16, và 2 KV heads. Bỏ bias, Q projection có 128×128 weights, K và V mỗi cái 128×32, output projection 128×128. Tổng attention projections là 40.960 weights. MHA với 8 KV heads và cùng width có 65.536. Nếu SwiGLU hidden width 352, ba projections chứa 3×128×352=135.168 weights. Norm scales và embedding/head còn phải tính riêng. Số weights attention giảm không nói số query heads giảm.

Tại decode với cùng số lớp và context, stored K,V payload đổi theo KV heads, nên toy GQA giữ 1/4 payload của MHA trong cùng dtype và layout lý tưởng. Query-key scores vẫn có 8 query heads. Latency còn tùy kernel, batching và memory traffic, nên không đọc “tốc độ gấp bốn” từ tỷ số payload. [AT2](lesson:at-heads), [KV2](lesson:kv-layout) và [S1](lesson:sys-accounting) dùng ba cách đếm khác nhau cho các câu hỏi tương ứng.

# g1-sampling
## Một model, ba câu hỏi về token tiếp theo

Cho cùng prefix và distribution gốc (0,6;0,3;0,1), target quan sát là token thứ ba. Để chấm base LM, loss là −ln(0,1)≈2,303. Với top-k=2 khi sinh, behavior policy thành (2/3;1/3;0), và target thứ ba sẽ không xuất hiện ở draw đó. Với greedy, policy triển khai theo tie rule là point mass ở token đầu. Ba phép đo đọc cùng logits nhưng có vai trò khác nhau.

Nếu rollout chỉ lưu log-prob gốc mà learner cần log-prob behavior, ratio về sau có thể sai ngay trên token đã sinh. Nếu score corpus held-out bằng distribution đã truncate, target probability có thể bằng 0 và PPL trở nên vô hạn. Lưu riêng base log-prob, behavior log-prob, rule, order và active support theo protocol. [LM1](lesson:lm-corpus) theo dữ liệu tới loss. [LM2](lesson:lm-likelihood-eval) theo targets tới phép đo. [SD8](lesson:sd-protocol) giữ contract khi mang rollout sang RL.

# n-ml
## Từ xác suất dự đoán đến quyết định có chi phí

Giả sử spam có xác suất posterior 0,7. Nếu chặn nhầm thư thường tốn 10 và để lọt spam tốn 1, expected cost của chặn là 0,3×10=3, còn để lọt là 0,7. Threshold tối ưu với hai chi phí cố định là 10/(10+1)≈0,909. Thay threshold không huấn luyện lại classifier, nhưng thay decision rule và precision/recall. Dùng probability đã được đánh giá calibration và cost từ task, không chọn threshold từ test.

Với model tăng recall khi đổi threshold, accuracy có thể giảm vì class thường gặp bị chặn nhiều hơn. Báo confusion matrix, prevalence và mục tiêu quyết định trên đúng validation distribution. Nếu base rate đổi khi triển khai, kết quả dựa trên một cutoff cố định có thể thay đổi dù ranking score vẫn hữu ích. [B3](lesson:b-general) cung cấp cách chia và báo slices, [IT3](lesson:it-logloss) phân biệt log-loss của probability model với task decision.

# n-dl
## So inductive bias trên một phép tính có shape

Một ảnh một channel 8×8, convolution 3×3 stride 1 không padding cho 6×6 outputs mỗi filter. Một filter dùng 9 weights tại cả 36 vị trí. Fully connected map từ toàn ảnh xuống 36 outputs dùng 64×36=2.304 weights nếu bỏ bias. Hai lớp khác nhau cả số tham số lẫn kết nối. Conv chia sẻ quy tắc cục bộ theo vị trí, nên dịch pattern trong vùng hợp lệ dịch response tương ứng. Boundaries, padding, stride và pooling quyết định phần nào của tính chất này còn đúng.

RNN chia sẻ transition qua thời gian nhưng mỗi state cần state trước. Dense self-attention trộn positions qua content-dependent weights và có thể xử lý các query positions song song trong một forward. So sánh cần gắn sequence length, memory budget, task và cách chạy. Với tác vụ streaming hoặc context rất dài, architectural trade-offs khác bài toán cần direct interaction giữa nhiều positions. [TF1](lesson:tf-architectures) giải chi tiết cách attention đưa các kết nối ấy vào tensor.

# n-moe
## Dispatch, capacity và combine trên bốn tokens

Cho top-1 assignments E0,E0,E0,E1, capacity cố định 2 mỗi expert cho batch toy. Nếu router giữ hai token đầu của mỗi expert và drop overflow, token thứ ba không nhận routed expert output, mặc dù total capacity là 4 slots. Expert E1 còn một slot trống vì constraint đặt ở từng expert. Với recipe dùng shared residual, định nghĩa rõ phần output còn lại cho token bị drop. Với dropless dispatch, vẫn phải xử lý ba tokens ở E0 và đo latency do expert tải cao nhất.

Ở top-2, nếu một token có selected weights 0,6 và 0,2, nhân với expert outputs 2 và 10 cho 3,2 khi giữ raw weights. Normalize trong tập đã chọn cho output 4. Cả hai đều có thể viết hợp lệ, nhưng là hai routing contracts khác nhau. Lưu cả weights trước/sau selection, tie break, drop rate và số lượt gửi theo expert trước khi so train engine với rollout engine.

# n-diff
## Một bước nhiễu Gaussian với các đại lượng có thể kiểm

Đặt x₀=2, alpha-bar=0,75 và noise ε=−1. Từ forward marginal, x_t=√0,75×2+√0,25×(−1)=√3−0,5≈1,232. Nếu biết đúng ε của lần lấy mẫu, giải ra x₀ bằng (x_t−√(1−alpha-bar)ε)/√alpha-bar=2. Mạng chỉ thấy x_t và t. Với squared loss, optimal noise predictor tại input ấy là conditional mean E[ε|x_t,t] dưới data/noise law, không thể mặc định khôi phục đúng noise của từng sample. Condition nhiều dữ liệu khác nhau có thể tạo cùng x_t và posterior khác về x₀.

Với flow matching theo path x_t=(1−t)x_data+t x_noise, conditional path velocity là x_noise−x_data. Network dạy bằng MSE học averaged conditional velocity dưới coupling đã chọn. Mỗi đường nối endpoint thẳng, nhưng marginal learned field rồi tích phân qua các states khác có thể cong hoặc khó giải số. So sampler với cùng số lượt đánh giá mạng và cùng quality criterion trước khi kết luận số bước cần thiết.

# n-llm
## Chẩn đoán mini-GPT từ batch tới likelihood

Với tokens [BOS,a,b,EOS,PAD], theo teacher forcing, các logits ở BOS,a,b dự đoán a,b,EOS. Transition EOS→PAD thường bị loại bằng target mask. Kiểm ba indices còn lại và total NLL trước khi xem loss bình quân. Nếu vocabulary 32 và logits uniform, mean NLL kỳ vọng đúng ln32≈3,466 cho bất kỳ target hợp lệ nào. Nếu thấy khoảng nửa giá trị đó trong batch test, kiểm xem có vô tình chia cho cả padded slots hay shift hai lần.

Đối chiếu một cặp near-duplicate giữa train/validation trước khi diễn giải loss giảm. Copy cùng document sang hai splits có thể cho validation dễ dù code của training loop đúng. Sau khi xác nhận train loss và gradient trên một batch toy, chạy qua pipeline đánh giá tách riêng theo [LM2](lesson:lm-likelihood-eval). [LM1](lesson:lm-corpus) giải provenance, token mixes và xử lý biên document cho batch thật.

# n-reason
## Cùng model, cùng token budget, khác cách chọn đáp án

Cho ngân sách 400 generated tokens mỗi prompt. Recipe tuần tự sinh một câu dài tối đa 400, recipe song song sinh bốn câu tối đa 100 rồi vote. Tình huống có bốn answers [A,B,B,C], đáp án đúng là C. Oracle pass@4 đạt 1 trên prompt này, plurality vote trả B và sai. Thêm samples có thể tăng cơ hội chứa đáp án đúng, nhưng accuracy của selector còn phụ thuộc phân bố answers, extractor, ties và correlation. Báo both generated tokens và selector cost nếu verifier cũng là model.

Trong nghiên cứu, giữ prompt, benchmark và evaluation protocol cố định. So cùng checkpoint để hỏi lợi ích của inference compute. So các checkpoints tại cùng budget để hỏi lợi ích của training. Một bước giải thích dài hơn là dữ liệu đầu ra có thể quan sát, còn mức độ nó phản ánh quá trình gây ra đáp án cần một thiết kế can thiệp khác. [SD6](lesson:sd-decisions) tách answer mass, oracle và quality đã chọn.

# b-general
## Khi điểm tổng tăng nhưng mọi nhóm cùng giảm

Giả sử model A đạt 0,9 ở nhóm dễ và 0,6 ở nhóm khó. Test có 50% mỗi nhóm nên score gộp 0,75. Model B đạt 0,88 và 0,58, song tập đo B có 90% dễ nên báo 0,85. Trên cùng mix 50/50, B chỉ đạt 0,73. Đổi mix che được việc xuống điểm ở cả hai nhóm. Báo từng slice và chuẩn hóa mixture weights trước khi nói update cải thiện khả năng tổng quát hóa.

Định nghĩa population, đơn vị independence và cách split theo cách mô hình được dùng. Nếu nhiều rows cùng user, document family hoặc template, random row split có thể cho train/test quá giống. Split theo nhóm hoặc thời gian nếu deployment đánh giá người dùng hoặc thời kỳ mới. Giữ test khỏi quá trình chọn features, hyperparameters, prompt template và decoder. [MC1](lesson:mc-design) cho paired uncertainty, [LM1](lesson:lm-corpus) cho duplicate lineage và benchmark contamination.

# b-sft
## Diễn giải hai loss masks trên cùng cuộc hội thoại

Với sequence [BOS,user,u,assistant,a,EOS], recipe completion-only có thể chọn targets a,EOS. Recipe full sequence còn tính user,u,assistant. Nếu probabilities của a và EOS lần lượt 1/2 và 1/4, completion-only mean NLL là (ln2+ln4)/2≈1,040 nat. Không thể lấy hai NLL này chia cho toàn bộ targets rồi gọi là full sequence. Muốn full-sequence mean cần thêm log-probs của đúng targets mới được chọn và đổi denominator. Markers, stop token và global shift thuộc contract của model.

Mask direct loss trên u vẫn để a đọc u, nên gradients có đường qua representations của prompt. Để xác định khả năng làm trợ lý, held-out assistant NLL có thể giúp chẩn đoán, nhưng cần generation metrics trên prompts tách theo template lineage. So LoRA/full training với cùng budget và báo cả target task lẫn retention slices. [SF2](lesson:sft-data) và [SF3](lesson:sft-packing) cụ thể hóa spans và boundary masks.

# b-moe
## Đọc router theo hai cấp phân phối

Router cho weights để chọn expert bên trong một layer. LM head cho probabilities của token output sau toàn model. Trong top-2 routing, một expert vượt expert khác một điểm rất nhỏ có thể đổi selected experts, rồi làm token logits đổi. Sự thay đổi tùy actual expert outputs và combine rule. Tỷ lệ experts đổi route là một diagnostic nội bộ, không đủ để suy importance ratio ở cấp token hoặc lý do policy drift.

Để so rollout và train, cố định token history và weights version, rồi ghi route IDs, router dtype, logits và log-prob của token được chọn. Nếu token log-probs khác nhưng routes giống nhau, còn các nguồn mismatch như KV/cache layout, mask hoặc decoding transforms. Nếu chỉ thấy routing mismatch ở near-tie, đo độ nhạy trên data thật trước khi chỉnh threshold. [N3](lesson:n-moe) giải dispatch, [SD8](lesson:sd-protocol) giữ các phân phối đúng vai trò.

# b-reward
## Sai số bộ chấm ảnh hưởng việc chọn model như thế nào?

Hai policy tạo 60% và 50% lời giải đúng theo một oracle giữ riêng. Giả sử verifier có true-positive rate 0,9 và false-positive rate 0,1 trên outputs của cả hai. Verifier báo pass cho A với 0,6×0,9+0,4×0,1=0,58, cho B với 0,5×0,9+0,5×0,1=0,50. Nếu B sinh loại outputs khai thác lỗi chấm và false-positive rate của nó là 0,4, score của B thành 0,65 dù accuracy thật vẫn 0,50. Tỷ lệ lỗi chấm có thể đổi theo policy.

Lấy một sample outputs từ mỗi policy để chấm độc lập, lấy thêm examples mà verifier rất tự tin hoặc vừa thay reward. Báo tỷ lệ sai theo policy và failure type, theo dõi reward và task quality cùng lúc. [VR2](lesson:vr-verifiers) dựng contract của verifier, [RM4](lesson:rm-overoptimization) phân tích khi đẩy scorer đến ngoài miền nó được fit.

# pb-moments
## Cùng expectation qua conditioning, khác biến thiên

Cho X fair bit, Y=X+E với E độc lập, mean 0 và variance 1. E[Y]=1/2, Var(Y)=1/4+1=5/4. Thay Y bằng E[Y|X]=X trong Monte Carlo giữ mean 1/2 và variance giảm xuống 1/4. Tỷ lệ variance 5 lần trong fixture đến từ biết conditional mean chính xác. Một model xấp xỉ E[Y|X] có thể thêm bias nếu dùng trực tiếp để thay Y.

Trong policy gradient, baseline dạng state value lại có một identity khác: action-independent value nhân score có kỳ vọng 0 theo đúng action sampling distribution. Nó có thể sai về value mà vẫn giữ identity, nhưng variance effect thay đổi. [MC1](lesson:mc-design) và [F3](lesson:g1-grad) phân biệt hai cách dùng conditioning này.

# tf-architectures
## Một phép đổi mask đổi nhiệm vụ mà model nhìn thấy

Cho input IDs [BOS, a, b] và task dự đoán token b bằng row tại a. Trong causal decoder, row a có thể nhìn BOS và a. Nếu chuyển sang full bidirectional mask không đổi targets, row a nhìn thấy b và loss có thể thấp nhờ nhìn nhãn. Encoder masked-token prediction tránh đường ấy bằng thay đổi input và target protocol. Encoder–decoder dịch máy để decoder nhìn toàn source qua cross-attention, nhưng vẫn cấm future target tokens trong decoder self-attention.

Tự đánh dấu sources, targets và allowed edge cho từng phép attention. Kiểm rằng thay b trong input causal giữ logits ở a như cũ khi eval deterministic. Với encoder–decoder, thay source token có thể đổi cả output đầu tiên vì toàn source được phép nhìn. Hai can thiệp trả lời hai hợp đồng thông tin khác nhau.

# sft-data
## Dedupe ở cấp dữ liệu hội thoại

Hai rows có cùng user prompt và câu trả lời khác nhau vì được chấm lại. Nếu mục tiêu là đo theo prompt mới, giữ cả hai trong cùng split. Nếu deploy hỗ trợ conversations nhiều lượt, group theo conversation ID hoặc template lineage trước khi split theo câu hỏi thực nghiệm. Ghi hash của message list đã normalize và chat template version, để phân biệt duplicate ở text gốc với examples trùng sau khi serialize và trim.

Pretraining dedup thường bắt toàn document hoặc substrings, còn SFT có thêm role spans và quality labels. Khi giữ một hàng trong cặp trùng prompt, không mặc định giữ completion dài nhất. Xem đúng rubric, diversity của valid responses và đường lây nhiễm sang eval. [LM1](lesson:lm-corpus) cho cùng tư duy provenance ở cấp base corpus.

# sd-protocol
## Một record scoring và một record rollout

Scoring một held-out target cần model log-prob và context window của target thật. Rollout record cần behavior log-prob theo sampling transforms, checkpoint đã sinh, prefix và stopping rule. Ví dụ cùng model có p=(0,6;0,3;0,1), top-k=2 cho behavior=(2/3;1/3;0). Lấy log(0,6) làm log-prob của hành động đầu dưới behavior gây mismatch, còn dùng log(2/3) làm model log-prob để báo base-model perplexity cũng đổi metric.

Chọn một token có ID và prefix giống nhau, lưu hai con số cùng tên distribution. Trước khi dùng IS, đối chiếu cả support theo các histories đã tạo. [LM2](lesson:lm-likelihood-eval) mô tả scoring contract riêng cho base LM và giữ overlap tokens chỉ làm context.

# fw-mldl
## Kiểm một pipeline khi chuyển từ notebook sang framework

Nếu train values [0,2] và held-out value [10], fit centering trên train cho mean=1 và transform held-out thành 9. Fit trước trên cả ba values cho mean=4 và transform held-out thành 6, nghĩa là validation đã góp vào feature transform. Trong cross-validation, preprocessing có fitted state phải được fit lại trong từng training fold của pipeline. Với categorical lookup hoặc text vocabulary tự học, cùng nguyên tắc áp dụng nếu muốn đo trên records chưa thấy.

Đọc estimator contract từ dữ liệu đầu vào: có cần fit, labels có kiểu gì, score đang trả logits hay probability, state nào chỉ dùng lúc train. Khi thay một bước tự viết bằng library, giữ split, target và metric cố định rồi so intermediate arrays trên vài rows. Hai pipelines có cùng accuracy có thể khác do threshold hoặc ordering của columns. Dùng một row dễ tính để bắt lỗi trước khi tăng batch.

# fw-rl
## Một bước time limit có thể làm đổi target

Một transition cho reward 1, gamma=0,9, estimated value của final observation bằng 5. Nếu kết thúc nhiệm vụ thật, target one-step theo convention terminal là 1. Nếu chỉ ngắt ở time limit bên ngoài MDP và value cần tiếp tục, target là 1+0,9×5=5,5. Giữ riêng termination và truncation. Trong wrapper auto-reset, next observation trả về sau reset có thể thuộc episode mới. Muốn bootstrap tại truncation, lấy final observation đúng episode theo hợp đồng wrapper.

Trước khi chạy trainer, lưu một trajectory nhỏ gồm observation, action, reward, flags và điều mà wrapper đổi. Đối chiếu manual return với code. Metric đánh giá đọc trên môi trường, seeds và policy mode đã khai báo, không dùng episode length làm proxy chung cho return. [R10](lesson:rl-actor-critic) giải ranh giới GAE, còn [R14](lesson:rl-evaluation) theo return và protocol so sánh.

# fw-post
## Một record theo từ generation đến một optimizer step

Lấy một token đã giữ trong response. Trong record gửi learner ghi prompt ID, response ID, group, token ID, logical position, behavior checkpoint, behavior log-prob, completion mask và reward source. Nếu engine sinh dùng p_behavior(a)=0,25 và current train policy cho p_current(a)=0,30 tại cùng history, ratio là 1,2. Nếu hai log-probs thuộc hai token sau một shift khác nhau, ra 1,2 vẫn không phải tỷ số có ý nghĩa. Kiểm equality của behavior/current khi weights, masks và sampling laws giống nhau trước khi suy về clipping.

Mỗi lớp giữ một số state khác nhau: serving engine giữ cache/weights, trainer giữ optimizer/gradient state, reward function giữ contract chấm câu trả lời. Sau rollout, giữ log-prob behavior cố định trong các bước learner dùng lại batch. Khi debug, chọn một example nhận reward xác định, xem từ render đến prompt, EOS, reward và denominator. Nhờ vậy có thể tách lỗi đồng bộ weights khỏi lỗi metric hay lỗi mask.
