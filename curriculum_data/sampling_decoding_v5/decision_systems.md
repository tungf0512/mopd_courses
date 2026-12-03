# sd-decisions
## Có candidates rồi vẫn còn một bài toán quyết định
Sinh nhiều responses và chọn một response để trả là hai giai đoạn. Candidate generator tạo samples hoặc search hypotheses; decision rule dùng scores, votes hay utility để chọn. Thay decision rule có thể đổi chất lượng đầu ra mà không thay model weights. Muốn đánh giá, phải biết cả distribution tạo candidates lẫn quy tắc chọn và tổng budget đã tiêu thụ.

Các lựa chọn thường gặp là sequence MAP, answer voting, best-of-N theo reward/verifier và minimum Bayes risk. Chúng tối ưu các đại lượng khác nhau. Một sequence có likelihood lớn nhất không bắt buộc chứa đáp án có tổng probability mass lớn nhất. Một reward cao cũng chưa bảo đảm sample đúng nếu reward proxy có lỗi; [RM4](lesson:rm-overoptimization) giải áp lực selection lên proxy.

## Tổng mass của đáp án khác mass của một đường suy luận
Giả sử có ba reasoning paths r1,r2,r3 với probabilities0,4;0,35;0,25. Path r1 trả đáp án A, hai paths còn lại đều trả B. Sequence mode là r1, nhưng answer mass của B là0,6, cao hơn0,4 của A. Một answer extractor gộp các paths theo final answer đang marginalize qua paths, thay vì chọn path riêng lẻ có score cao nhất.

Với independent samples từ cùng q, empirical answer counts ước lượng distribution của answers dưới q và extractor đã chọn. Nếu sampling có temperature/top-p, distribution ấy không mặc nhiên là answer distribution dưới base π. Nếu parser bỏ các invalid outputs hoặc ép chuẩn hóa đặc biệt, population voting cũng đổi. Chuẩn hóa đáp án như 1/2 và0,5 có thể cần thiết, nhưng phải định nghĩa trước và kiểm trường hợp không tương đương semantic.

## Self-consistency có điều kiện thành công
Plurality vote chọn answer có nhiều votes nhất; nó không nhất thiết đạt hơn50% khi có nhiều classes. Khi samples độc lập, extractor cố định và correct answer là unique modal answer, nhiều samples giúp empirical mode tiến tới modal answer ấy. Nếu một wrong answer mới là mode, tăng số samples sẽ làm vote ổn định hơn quanh đáp án sai. Không có bảo đảm từ việc reasoning paths trông đa dạng hoặc temperature lớn hơn0.

Các samples có thể chia sẻ systematic error dù PRNG draws độc lập. Nếu hệ thống còn reuse cùng random state hoặc tạo candidates bằng dependent search, giả định thống kê lại khác. Tie-breaking, abstention khi không có consensus và cách xử lý answer không parse được cần được ghi rõ. Những chi tiết ấy là một phần của algorithm, không chỉ bước làm đẹp text sau khi chấm.

## Best-of-N và oracle pass@N là hai câu hỏi
Best-of-N sinh N candidates rồi chọn score cao nhất theo reward model hoặc verifier. Nếu có một oracle nhận biết đúng/sai hoàn hảo và chọn đúng mỗi khi có ít nhất một sample đúng, success rate bằng probability có sample đúng. Với independent identical trials có success probability s, oracle pass@N=1−(1−s)^N. Chẳng hạn s=0,2,N=5 cho0,67232.

Một practical selector có thể bỏ qua sample đúng hoặc thích sample sai, nên selected accuracy không tự bằng oracle pass@N. Oracle metric là thông tin về candidate coverage và một upper bound cho selector chỉ được chọn trong cùng candidates, với cùng correctness definition. Nó chưa là accuracy của hệ thống deploy. Chi phí N candidates, verifier calls và tokens cần được báo cùng nhau; so N khác nhau mà giấu budget dễ gây hiểu sai.

## Minimum Bayes risk đặt utility vào trung tâm
Cho distribution tham chiếu q(r|x), chọn output a để maximize expected utility Σ_r q(r|x)u(a,r), tương đương minimize expected loss nếu u là negative loss. Không gian actions a có thể là candidate set hữu hạn; reference r dùng để tính utility không bắt buộc là cùng một tập. Utility có thể đo semantic agreement hoặc task-specific similarity, nhưng chỉ hữu ích trong phạm vi nó đại diện mục tiêu thật.

Toy có ba possible references A,B,C với probabilities0,4;0,35;0,25. Đặt self-utility bằng1, u(B,C)=u(C,B)=0,9, còn similarity giữa A và hai cái kia bằng0. Expected utilities là U(A)=0,4;U(B)=0,35+0,9×0,25=0,575;U(C)=0,25+0,9×0,35=0,565. MAP chọn A, expected-utility rule chọn B. Không có mâu thuẫn: objectives khác nhau.

## Sampling approximation và trọng số đúng
Nếu references r_j được sample độc lập từ q, mean_j u(a,r_j) ước lượng expectation dưới q. Không nhân lại q(r_j) vào từng sample rồi gọi đó cùng Monte Carlo estimator; samples đã xuất hiện với tần suất theo q. Nếu deduplicate và đếm mỗi unique response một lần, cũng đã đổi empirical weights trừ khi giữ multiplicities hoặc weight đúng.

Candidate search và reference estimation có thể dùng budgets riêng. Dùng beam candidates làm một approximation cho expectation cần nói rõ weighting; beam list không tự là independent samples từ q. Nếu references lấy từ một proposal khác mà muốn expectation dưới π, cần assumptions/support phù hợp như [SD8](lesson:sd-protocol). Một finite candidate set hoặc learned utility có thể bỏ lỡ action tốt, nên MBR không là universal quality guarantee.

## Thiết kế một phép so sánh có thể hiểu được
Để so voting, best-of-N và expected utility, giữ candidate generator, prompt/template và budget protocol rõ; ghi extractor, reward/utility, tie/abstention và failure policies. Khi policy hoặc reward được tune, tách dev khỏi final evaluation. Tổng requests và wall time không luôn tỉ lệ đúng N vì batching, early stopping và response lengths khác nhau.

Lab dùng probabilities và utility matrix được cung cấp để tính answer mass, oracle coverage và expected utility. Nó không gọi reward model, sample hàng nghìn responses hoặc đánh giá reasoning benchmark; reference chưa chạy trong cập nhật này. Sau bài, hãy giải thích hệ thống đang chọn modal path, modal answer hay maximum expected utility trước khi diễn giải một con số tăng accuracy là do model đã học thêm kiến thức.

# sd-speculation
## Đặt lại ký hiệu trước khi lấy tỉ số
Bài dùng P là proposal/draft distribution và Q là target distribution tại cùng prefix h. Đây là quy ước của bài; một paper có thể dùng p cho target và q cho draft. P phải là distribution thực sự đã sinh draft token sau các rules của nó. Q là distribution mà ta muốn giữ, có thể là base sampling hoặc một target decoder có temperature/constraints đã khai báo.

Speculative sampling không chỉ hỏi draft token có nằm trong top-k của target hay không. Nó kết hợp xác suất proposal và target để sửa đúng lượng mass chấp nhận. So argmax để verify là một algorithm cho greedy target khi thỏa contract riêng, không thay thế ratio rule cho target sampling tổng quát. Exactness và speed là hai câu hỏi độc lập.

## Chứng minh accept/reject cho một token
Sample X từ P, rồi accept với probability a(X)=min(1,Q(X)/P(X)). Chỉ cần tính ratio tại token thật sự được proposal sample, nơi P(X)>0. Mass được accept tại token i là P_i a_i=min(P_i,Q_i). Tổng acceptance α=Σ_i min(P_i,Q_i)=1−TV(P,Q), với total variation TV bằng một nửa L1 distance giữa hai normalized distributions.

Nếu reject, sample token mới từ residual R_i=[Q_i−P_i]_+/(1−α), khi α<1. Probability rejection là1−α, nên mass residual đóng góp tại i đúng bằng[Q_i−P_i]_+. Tổng mass cuối là min(P_i,Q_i)+[Q_i−P_i]_+=Q_i. Đó là chứng minh một bước, không dựa vào giả thiết draft thường đúng về nghĩa hoặc model nhỏ luôn gần model lớn.

$$P_i\min(1,Q_i/P_i)+(1-\alpha)R_i=\min(P_i,Q_i)+[Q_i-P_i]_+=Q_i$$

Nếu α=1, distributions trùng nhau và rejection có probability0; không cần normalize residual zero vector. Target có thể có mass ở nơi proposal bằng0: nơi ấy không được proposal sample nhưng có thể xuất hiện qua residual. Vì vậy implementation phải có đủ thông tin để tạo residual đúng, không bỏ những coordinates ấy chỉ vì draft không chọn chúng.

## Một bảng số hữu hạn thay cho mô phỏng
Chọn P=(0,6;0,3;0,1),Q=(0,2;0,3;0,5). Acceptance theo ba tokens là1/3,1,1. Accepted masses là0,2;0,3;0,1, tổngα=0,6. Residual dương chỉ còn token thứ ba với mass chưa normalize0,4; khi reject, luôn chọn token ấy. Mass kết quả là0,2;0,3;0,1+0,4=0,5, đúng Q.

Nếu khi reject lại sample trực tiếp từ Q thay vì residual, token đầu nhận thêm0,4×0,2=0,08 ngoài accepted mass0,2 và distribution sẽ sai. Nếu dùng base-model P trong ratio trong khi draft thực sự sample từ top-p(P), cũng đang sửa một proposal không hề tạo sample. Ví dụ đơn giản làm rõ vì sao score contract phải đi cùng algorithm.

## Từ một bước sang cả chunk
Draft lần lượt đề xuất γ tokens theo chính các prefixes của nó. Target có thể score các positions ấy trong một causal forward có đủ inputs/cache đúng, vì distributions theo draft prefixes đều xác định khi biết draft chunk. Verification đi từ trái sang phải: accept prefix liên tiếp, dừng ở rejection đầu tiên và sample correction từ residual tại đúng prefix ấy.

Nếu mọi draft tokens được accept, thuật toán có thể sample thêm một bonus token từ target distribution sau accepted chunk, khi distribution ấy đã được tính. Correction hoặc bonus vừa được sample chưa tự có target K/V nếu chưa forward token đó. Không được giữ target state cho rejected suffix hoặc tiếp tục dùng các target scores có conditioning prefix đã sai. [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) theo processed tokens và rollback.

Với exact arithmetic và đúng conditional P/Q ở mỗi accepted prefix, áp lập luận một bước lặp lại giữ target autoregressive distribution. Điều đó không đòi speculative run tạo cùng token sequence với một ordinary run có cùng seed: hai samplers có thể consume random numbers khác nhau. Finite precision, vocabulary mapping, constraints, RNG và cache mutations vẫn là hợp đồng implementation phải giữ.

## Tokens mỗi round chưa là speedup
Trong toy không có EOS/cap và conditional acceptance xác suất cố định α qua từng vị trí còn sống, số tokens mỗi round là accepted-prefix length cộng một correction hoặc bonus. Kỳ vọng là1+α+...+α^γ, bằng(1−α^(γ+1))/(1−α) khiα≠1 vàγ+1 khiα=1. Với history-dependent acceptances, phải dùng survival probabilities thực, không gán một global mean vào công thức như một identity luôn đúng.

Ví dụ α=0,5,γ=2 cho1,75 tokens/round. Nếu hai draft steps tốn0,4 đơn vị tổng, verify tốn1,5 và overhead0,1, round cost bằng2 đơn vị. So baseline một token tốn1 đơn vị, speed ratio toy là1,75/2=0,875: hệ thống chậm hơn dù mỗi round ra nhiều hơn một token. Verify cost không mặc nhiên bằng một ordinary single-token forward ở mọi workload.

## Exactness có điều kiện và protocol giới hạn
EOS hoặc token budget có thể dừng round trước khi dùng hết draft/bonus; measured tokens per round vì vậy khác toy không giới hạn. Prefix constraints, repetition counts và parser states cần rollback cùng K/V. Nếu window cache đã overwrite state trước rejection, crop length không tự phục hồi state cũ. Batch scheduling cũng quyết định memory/latency, không chỉ acceptance rate.

Lab kiểm bằng phép cộng mass hữu tỉ, không Monte Carlo, cùng expected-token/cost formulas cho các assumptions đã nêu. Reference chưa thực thi trong cập nhật này và không đo speculative engine. Sau bài, hãy nêu rõ target nào được bảo toàn và dữ liệu nào cần cho residual trước khi gọi một optimization là lossless; sau đó mới đặt câu hỏi nó nhanh hơn trên workload nào.

# sd-protocol
## Cần ghi phân phối nào để hiểu một rollout?
Một trajectory có thể được gán nhiều scores hợp lệ cho các mục đích khác nhau. Base log-prob logπ dùng logits chưa có decoder transforms. Behavior log-prob logq mô tả distribution thật đã sinh actions. Search score có thể cộng length penalties hoặc rewards. Reward model lại trả một đại lượng khác. Đặt tên chung logprob cho cả bốn mà không ghi semantics sẽ làm việc tái lập và học từ rollout sai nghĩa.

Với top-k giữ support S và mass Z_S dướiπ, q_i=π_i/Z_S cho token được giữ. Vì vậy logq_i=logπ_i−log Z_S, không chỉ mask vài entries rồi giữ base log-probs như cũ. Ví dụ π=(0,6;0,3;0,1),top-2 cho logq(A)=log(2/3), trong khi base logπ(A)=log0,6. Phần chênh là−log0,9.

## Đối chiếu theo cùng history và version
Một token log-prob chỉ có nghĩa với prefix, model weights/adapters, tokenizer/template, position/mask và transformations tương ứng. Recompute trên text đã postprocess có thể tạo IDs hoặc boundaries khác. Dùng model đã update để làm denominator của old rollout cũng không tự còn là old behavior policy. Với prefix-dependent penalties hoặc grammar, history state là một phần của distribution cần tái hiện.

Logits fields trong APIs có thể là raw logits, processed scores, log-softmax hoặc beam scores tùy contract. Không suy nội dung từ tên trường scores hay chỉ vì tensor có shape vocabulary. Tài liệu Transformers được dẫn cho biết có distinction giữa generation outputs và transition-score normalization; khi đọc một engine khác, cần xác nhận lại version/source và flags. Bài không khẳng định mọi provider có trả đủ behavior probabilities để sửa phân phối offline.

## Importance sampling cần support ở cấp trajectory
Muốn tính E_π[f] từ samples q, điều kiện cơ bản là π không có mass ngoài support q trên outcome space đang xét. Khi hợp lệ, weight làπ(y)/q(y), hay tích các conditional ratios trên trajectory với cùng protocol. Log weight là tổng log-ratios để tránh underflow của các tích dài. Weights lớn có thể gây variance rất cao ngay cả khi điều kiện support đúng.

Nếu q là top-2 củaπ=(0,6;0,3;0,1), q không sample token C nhưngπ(C)=0,1. Chọn f=1[token=C], mọi sample từ q cho f=0; không reweight finite retained samples nào có thể tạo expectation0,1 bị thiếu. Đây là vấn đề support, không phải thiếu thêm vài samples. Chọn target cũng là truncated policy là một objective khác có thể hợp lệ nếu được ghi rõ; [PG4](lesson:pg-kl-gradients) và [KD2](lesson:kd-estimators) theo gradient/objective scope.

## Greedy, beam và transformed policies trong RL
Greedy với fixed ties là một deterministic behavior policy, thường có support rất hẹp. Beam list cũng không phải một tập independent samples từ baseπ. Cần nêu rõ đang tối ưu raw model, deployment sampler hay một surrogate có correction riêng. Không thể mặc định mọi rollout có model logits đi kèm đều cho một unbiased on-policy estimator của base objective.

Các framework có thể chủ động dùng approximations hoặc corrections vì budget và training stability. Đánh giá chúng cần đọc actual behavior/update distributions, support và reduction, thay vì chỉ so cùng temperature trong config. Một q khácπ không tự là bug; bug là diễn giải nó như một distribution khác mà không có lập luận hoặc protocol phù hợp.

## Reproducibility có nhiều mức
Distributional equivalence nói thuật toán định nghĩa cùng luật xác suất. Repeatability có thể nói cùng seed và execution setup cho cùng sample. Batch invariance nói output numerical của request không đổi khi batch composition đổi trong phạm vi được xét. Ba tính chất không đồng nhất. Greedy với fixed logits/tie rule là deterministic, nhưng execution có thể đổi logits hoặc tie outcomes; temperature0 vì thế chưa bảo đảm mọi service trả cùng text.

Source Thinking Machines phân tích batch-dependent reductions trong một setting inference cụ thể; nó không chứng minh đó là nguyên nhân duy nhất của mọi backend. Seed còn phụ thuộc PRNG và số draws đã tiêu thụ; hardware, dtype, kernels và scheduling có thể ảnh hưởng artifact. Nếu sampler/trainer logits giống nhau nhưng sampling transforms khác, behavior policy vẫn có thể khác base/trainer policy; không suy KL bằng0 chỉ từ numeric kernel parity.

## Evaluation phải gắn với decoder và budget
Report accuracy hoặc pass@1 cùng sampling rule, stopping policy, max new tokens và sample count. Pass@1 có thể được đo dưới stochastic sampling, không có định nghĩa bắt buộc phải greedy. Với n generated candidates trong một fixed protocol, c correct và k≤n, estimator1−C(n−c,k)/C(n,k) là tỷ lệ các subsets sizek có ít nhất một correct candidate. Diễn giải thành performance của independent fresh samples còn cần sampling/evaluation assumptions phù hợp.

Oracle pass@k, majority-vote accuracy và verifier-selected accuracy trả lời những câu hỏi khác nhau như [SD6](lesson:sd-decisions). Báo invalid rate, truncation/EOS reasons, output lengths, latency và total tokens giúp nhận ra tăng điểm do đổi budget hoặc lọc cases. Tuning decoder trên final test rồi báo một con số duy nhất có thể gây selection bias; chọn trên dev và giữ protocol final cố định.

## Một record tối thiểu có ích
Lưu IDs của prompt và sampled continuation, template/tokenizer/model identifiers, decoder order/parameters, stop reason, seed/RNG policy và score semantics. Khi có beam hoặc speculative decoding, thêm parent/accepted-prefix records cần thiết để hiểu state, cùng distinction processed versus sampled tokens. Artifact toy dùng IDs tổng hợp để tập trung vào semantics của record.

Lab chỉ tính normalized probabilities, finite support counterexample và combinatorial coverage trên dữ liệu cung cấp trước. Không chạy training, sample mô hình hoặc đo benchmark; reference chưa thực thi trong cập nhật này. Sau bài, hãy tự nêu policy nào là denominator và outcome nào đang được chấm trước khi dùng một log-prob hoặc pass@k để kết luận về chất lượng model.
