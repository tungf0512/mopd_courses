# dpo-noise-evaluation
## Preference label là một quan sát có protocol

DPO học từ observed preference, không nhận trực tiếp một thang reward khách quan. [HF1](lesson:hf-data) đã có rubric/disagreement, [HF2](lesson:hf-reward) có soft labels và Bradley–Terry, [HF7](lesson:hf-evaluation) có human/judge evaluation. Bài này nối các nền ấy vào DPO: repeated pairs chọn margin nào, label smoothing khác noise correction ra sao và một chỉ số pair accuracy còn thiếu điều gì để nói policy tốt hơn.

Giữ thứ tự candidates A/B và đặt z=1 khi A được chọn, z=0 khi B được chọn. DPO margin m là reference-adjusted gap của [DP1](lesson:dpo-objective). Khi có cả hai loại nhãn, loss chung là softplus(m)−z m; không vừa đảo winner/loser vừa đảo z thêm lần nữa. Nếu protocol lưu winner-first, mỗi row dùng softplus(−m) với m tính theo đúng winner của row đó.

## Repeated comparisons và optimum hữu hạn

Xét cùng pair được chấm bốn lần: A thắng ba, thua một. Nếu cùng một predicted probability, loss mean là −0,75logσ(m)−0,25logσ(−m). Derivative bằng σ(m)−0,75, nên optimum m*=ln3. Đây là fitting một tỷ lệ preference trong sample; nó không nói A đúng 75% về mặt task truth hoặc bốn ratings đại diện chính xác cho toàn bộ người dùng.

Với q uniform trên hai candidates, m=βlog(πA/πB). β=1 cho optimum πA=0,75; β=0,5 cho πA=0,90 vì odds là 3²; β=2 cho πA=√3/(1+√3)≈0,634. Cùng likelihood fit σ(m)=0,75 nhưng generation probabilities khác theo β. Nếu reference không uniform, còn phải nhân reference odds trước normalization. Đừng đồng nhất fitted preference rate với xác suất policy sinh chosen.

$$m^*=\log\frac{t}{1-t},\qquad\frac{\pi_A}{\pi_B}=\frac{q_A}{q_B}\left(\frac{t}{1-t}\right)^{1/\beta},\quad 0<t<1$$

Nếu t=1 hoặc 0, unconstrained logistic optimum đi về margin vô hạn theo hướng tương ứng; DP4 đã phân tích separability. Nếu dùng t=1/2 để mô tả tie theo soft-label convention, optimum m=0 tương ứng πA/qA=πB/qB, không tự có πA=πB khi q lệch. Tie do từng rater thấy ngang nhau khác một mixture rater chia đôi sở thích; abstain do thiếu thông tin cũng chưa phải tie.

## Soft-label BCE và smoothing chọn một target

Với target t trong [0,1], loss Lt(m)=−t logσ(m)−(1−t)logσ(−m), derivative σ(m)−t. Nếu winner-first hard label được smoothing bằng ε theo convention t=1−ε, optimum finite là log[(1−ε)/ε] khi 0<ε<1/2. Đây là một định nghĩa objective có thể hữu ích về regularization; nó không tự ước lượng tỷ lệ label sai hoặc khôi phục clean preference probability.

Nếu đã aggregate n independent repeated labels của cùng pair thành empirical t, weighted soft-label BCE với weight n cho cùng summed log-likelihood của các binary rows, khi scoring/margins giống nhau. Mean mọi aggregated pairs không weight n sẽ chọn weighting khác. Nếu các rows là nhiều expansions từ cùng ranking hoặc cùng một rater, giả định independence cho uncertainty cũng cần xét lại; [HF1](lesson:hf-data) đã chỉ ra đơn vị prompt/ranking.

## Một noise channel khác với smoothing

Giả sử clean label bị flip độc lập với cùng xác suất ε ở cả hai hướng, 0≤ε<1/2, conditional trên pair. Nếu true preference probability là p, observed probability là ε+(1−2ε)p. Với p=0,8 và ε=0,1, observed rate là 0,74. Fit standard BCE vào observed rate sẽ nhắm 0,74 ở population, không tự biết p=0,8. Biết đúng ε có thể viết likelihood qua noise channel hoặc suy p=(pobs−ε)/(1−2ε); ε chưa biết thì không tự nhận dạng được cả hai từ chỉ một observed rate.

Một correction khác là corrected loss cho observed winner, Lcorr=[(1−ε)L+(m)−εL−(m)]/(1−2ε), trong đó L+=softplus(−m), L−=softplus(m). Đổi observed label thì đổi vai hai terms. Lấy expectation theo flips với đúng ε khôi phục clean loss của label gốc: nhân hai cases và cộng lại sẽ triệt tiêu cross terms. Đây là construction của robust loss dưới assumptions noise cụ thể, khác positive weighted average của smoothing.

$$L_{\rm corr}^{(+)}(m)=\frac{(1-\varepsilon)\operatorname{softplus}(-m)-\varepsilon\operatorname{softplus}(m)}{1-2\varepsilon}$$

Corrected loss của một observed sample có thể âm; nonnegativity từng mẫu không phải điều kiện của unbiased risk correction này. Khi ε gần 1/2, denominator nhỏ và việc suy ngược nhạy/nhiễu hơn. Nhãn bất đồng do rubric/persona khác nhau, dependent flips hoặc asymmetric errors không tự thỏa symmetric-noise model. Đừng gọi mọi disagreement là annotation error để áp một ε chung rồi tuyên bố đã khử noise. Paper Robust DPO còn có assumptions riêng cho performance bounds, không là bảo đảm mọi LLM được sửa tốt hơn.

Ví dụ tự tính m=2, ε=0,1 cho L+≈0,1269 và L−≈2,1269; corrected loss của observed winner khoảng −0,1231. Nếu clean label là A thắng, expectation qua hai flip cases với probabilities 0,9/0,1 vẫn khôi phục clean loss khoảng 0,1269. Một negative training term riêng vì thế không chứng minh preference quality đã vượt một mốc nào.

## Đọc loss branch thay vì chỉ đọc tên tham số

Ở source TRL pin `eff0e0507d1a9b0030818e14152ab3dda17dc9cb`, branch `sigmoid` dùng standard negative log-sigmoid; branch `robust` dùng corrected difference có denominator 1−2ε. Tham số mang tên `label_smoothing` được diễn giải theo branch đó, không mặc định mọi giá trị của nó đều tạo soft-label BCE trong standard branch. Một trainer hỗ trợ nhiều losses không làm tất cả chúng là cùng DPO objective. Hãy ghi loss type, reference, β, labels và reduction trước khi so output.

## Scalar scores và cyclic preferences

Bradley–Terry scalar scores có log-odds A/B cộng B/C bằng log-odds A/C. Nếu population preferences cho A thắng B, B thắng C và C thắng A đều với probability 0,8, ba score gaps yêu cầu cộng thành 3ln4, trong khi hiệu scalar quanh vòng phải cộng bằng 0. Không tồn tại một score vector fit chính xác cả ba probabilities ấy. Model có thể tìm compromise; sự không khớp chưa tự là bug optimizer.

Cyclic/heterogeneous preferences có thể gợi ý cần condition theo user/rubric, giữ các dimensions riêng hoặc định nghĩa một aggregation target khác. Không suy mọi người có một latent utility giống nhau chỉ vì dataset đã collapse thành chosen/rejected. DPO loss vẫn tính được trên dữ liệu ấy, nhưng diễn giải “khôi phục reward tối ưu duy nhất” cần assumptions khác, không còn tự đi theo derivation Bradley–Terry chuẩn.

## Đánh giá ba tầng và artifact cuối

Pair likelihood, margin và pair accuracy đánh giá fit trên comparisons được chọn. Generation evaluation kiểm outputs policy thật sự sinh theo decoding protocol. Retention/task checks đo những năng lực hoặc failure modes ngoài rubric preference. Giữ prompt/source families của evaluation độc lập khỏi training/acquisition/hyperparameter choice; báo ties/abstains, judge order effects và subgroup metrics theo HF7. Reusing training judge làm sole evaluator không tạo kiểm định độc lập.

Source TRL pin ở trên tính `rewards/accuracies` bằng tỷ lệ implicit reward chosen lớn hơn rejected theo dấu lớn hơn nghiêm ngặt. Nếu mọi margins đúng bằng 0 ở actor=reference, metric ấy bằng 0 trong khi predicted preference probability của mỗi pair là 0,5 và loss là ln2. Đó là ba định nghĩa khác nhau, không phải bằng chứng model tệ hơn random theo một human-generation win rate. Luôn đọc cách xử lý ties trước khi so logs.

Lab tính repeated-pair optimum, smooth/noise/corrected loss và cyclic log-odds trên fixtures; không gọi người chấm, AI judge hoặc train model. Bài tập là viết hai data-generating stories có cùng tỷ lệ observed 0,74 nhưng clean probabilities khác, rồi nói dữ liệu bổ sung nào phân biệt được chúng. Cuối cùng thiết kế một comparison có pair holdout, generation holdout, reference/β cố định, accounting và error review. Mục tiêu là tách điều loss fit được khỏi điều quality thực sự được xác minh.
