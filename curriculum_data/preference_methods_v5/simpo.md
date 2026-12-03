# simpo-objective
## SimPO đổi cả reward score lẫn margin

SimPO giữ dữ liệu pairs cùng prompt nhưng không dùng reference log-probs trong objective cơ bản. Hai thiết kế chính là average completion log-prob làm score và target margin trong logistic loss. [S6](lesson:sys-dpo) mới giới thiệu chúng ngắn; [DP3](lesson:dpo-contracts) đã cảnh báo sum/mean khác nhau. Bài này suy công thức và gradient trước khi nói đến hiệu quả thực nghiệm hoặc lựa chọn hyperparameters.

Cho response y có T action tokens được chấm, đặt aθ(y)=logπθ(y|x)/T, tức mean các selected token log-probs dưới history đúng. Đây là một score, không phải probability chuẩn hóa trên toàn bộ responses. exp(aθ) là geometric mean của conditional token probabilities; actual joint sequence probability vẫn là exp(Taθ). Nói score liên hệ likelihood ranking không có nghĩa ancestral sampling, beam-search heuristic và human preference đều tối ưu cùng một đại lượng.

## Công thức cơ bản và hai đơn vị margin

Với observed winner W và loser L, đặt d=aθ(W)−aθ(L), reward gap βd và shifted margin m=βd−γ, β>0, γ≥0. Standard sigmoid SimPO loss là softplus(−m). Reference không xuất hiện trong bốn score terms như DPO; chỉ cần hai actor scores theo đúng sum/length contract. Điều này bỏ một nhánh scoring trong objective, không bỏ chi phí labels, tokenization, model initialization hoặc evaluation.

$$L_{\rm SimPO}=\operatorname{softplus}(-m),\quad m=\beta\left[\frac{\log\pi_\theta(W|x)}{T_W}-\frac{\log\pi_\theta(L|x)}{T_L}\right]-\gamma$$

Có thể viết m=β(d−γ′), với γ′=γ/β. Paper nói margin trong reward units γ; source SimPO đi kèm bài dùng field gamma_beta_ratio cho γ′ trong nhánh đã đọc. Nếu đặt γ=0,5 vào field thực sự mong γ/β, objective sẽ khác khi β≠1. Phải map bằng công thức và source version, không chuyển một con số tên margin giữa implementations rồi coi tương đương.

Ví dụ mean log-probs aW=−1, aL=−1,4, β=2 và γ=0,6 cho d=0,4, m=0,2, loss≈0,5981. Khi d=γ/β=0,3, margin bằng 0 và loss bằng ln2. Đây không phải hard constraint đảm bảo d≥0,3; và tại đó logistic gradient vẫn khác 0. SimPO không dừng learning signal chính xác ở target gap như squared IPO tại h=c.

## Tự suy gradient theo token scores

Vì dL/dm=−σ(−m), ta được ∇L=−βσ(−m)[∇logπ(W)/TW−∇logπ(L)/TL]. Đạo hàm theo mỗi chosen-token log-prob riêng là −βσ(−m)/TW, còn mỗi rejected-token là +βσ(−m)/TL. Tính các partials này giúp đọc reduction; chúng chưa là đảm bảo mọi chosen-token probabilities tăng sau một shared-parameter update.

$$\nabla_\theta L=-\beta\sigma(-m)\left[\frac{\nabla_\theta\log\pi_\theta(W|x)}{T_W}-\frac{\nabla_\theta\log\pi_\theta(L|x)}{T_L}\right]$$

Trong ví dụ trên, βσ(−0,2)≈0,9003. Nếu TW=2 và TL=4, partial magnitudes là khoảng 0,4502 và 0,2251 trên mỗi token tương ứng. Tăng γ tại fixed actor làm m nhỏ hơn và coefficient lớn hơn; model có thể nhận tín hiệu mạnh hơn cho cùng pair. Điều đó chưa nói một γ lớn luôn cải thiện validation quality hoặc tránh forgetting. Một mislabeled pair cũng có thể được weighting mạnh hơn khi nó đang bị model phản đối.

## Margin-shifted surrogate không tự là calibrated choice probability

Trong training ta sắp observed winner trước rồi dùng σ(score gap−γ). Nếu diễn giải cùng công thức với cùng positive γ như probabilities của cả hai orientations tùy ý, hai số không tự cộng bằng 1: tại d=0, cả hai đều σ(−γ)<1/2. Để xây một choice model có home-advantage/orientation, cần đặc tả sự kiện và dấu bias đúng; không chỉ gọi mọi shifted sigmoid là xác suất preference khách quan.

Ở bài này, σ(m) được đọc như quantity của margin-based training surrogate. Nó không phải measured human-generation win rate. Raw reward gap dương nhưng nhỏ hơn γ có thể được strict score-ranking metric tính đúng thứ tự, trong khi shifted margin còn âm. Source SimPO đã ghim log rewards/accuracies theo chosen reward lớn hơn rejected reward, không yêu cầu vượt γ; vì vậy metric ấy và shifted-margin success là hai definitions khác nhau.

## Reference-free khác uniform reference đã xác định

Xóa reference terms khỏi DPO rồi lấy sequence sums chưa tạo SimPO: còn actual-length means và γ. Tương tự, score mean theo length không tự là log-prob của một uniform-reference policy trên mọi chuỗi có độ dài biến đổi. Nếu muốn trình bày như một objective khác trong một event space hữu hạn, phải nêu distribution/normalizer; không kéo nguyên reward-to-policy theorem của DP1 sang một score tùy ý.

SimPO cơ bản cũng không có explicit KL penalty tới initialization. Có thể đo KL/retention để đánh giá drift hoặc thêm một objective phụ, nhưng đó là lựa chọn khác với nói reference-free đồng nghĩa policy không thể quên. Initialization vẫn chứa prior capabilities; learning rate, số epochs, data và optimizer đều ảnh hưởng. Paper báo kết quả trong setups của họ; bài này không gán universal superiority hoặc một mức tiết kiệm memory cố định cho mọi trainer.

## Loss bão hòa nhưng không có finite zero target

Với hard-label sigmoid branch và model family cho phép rejected score xuống rất thấp, loss có thể tiếp tục giảm khi m tăng mà không có một finite m làm loss bằng 0. γ chọn mức tách pair mong muốn trong surrogate, không biến logistic objective thành regression tới đúng gap γ. Hinge branch hoặc label smoothing có hành vi khác, cần ghi rõ thay vì gọi mọi branch hỗ trợ bởi cùng trainer là cùng SimPO formula.

Source pin có các tùy chọn smoothing/hinge và cộng SFT loss khi weight dương. Đó là code paths đã đọc, không phải defaults hoặc hiệu quả đã chạy trên máy này. Lab tính standard sigmoid loss, gradient coefficients và mapping γ/γ′ bằng arithmetic. Bài tập là giữ d cố định rồi đổi β/γ theo hai cách: giữ raw γ hoặc giữ γ′. Giải thích vì sao hai sweeps là hai interventions khác nhau và metrics nào cần ngoài train pair accuracy.

# simpo-contracts
## Mean token likelihood là một lựa chọn về events và weights

[SP1](lesson:simpo-objective) đã định nghĩa score mean theo completion tokens. Điều này làm SimPO khác sequence-ratio DPO không chỉ ở việc bỏ reference. Bài này tính hai hệ quả dễ bỏ sót: ranking mean khác ranking whole-response probability, và shared-prefix contributions không tự khử khi lengths khác nhau. Sau đó nối score contract tới source và thiết kế so sánh công bằng.

Chọn rõ tokens thuộc completion: role/template tokens nào nằm trong conditioning, EOS thật có được chấm không, PAD bị mask thế nào và truncation có thay event người chấm đã thấy không. Một source có thể shift causal labels bên trong hoặc bên ngoài loss; double shift vẫn là lỗi dù reduction cuối cùng chia đúng length. Các nền này đã có ở [DP3](lesson:dpo-contracts); SimPO còn cần denominator bằng đúng số actions dùng trong numerator.

## Ranking probability của chuỗi khác ranking average log-prob

Cho W có hai selected probabilities 0,4 và 0,9, L có một selected probability 0,5. Có thể dựng cây hợp lệ: root chọn nhánh W với probability 0,4, nhánh L terminal với 0,5 và nhánh khác 0,1; nhánh W đi tới terminal ở bước sau với 0,9. W có joint probability 0,36 nhỏ hơn L là 0,5, nhưng geometric mean của W là 0,6 cao hơn L là 0,5. Mean score rank W cao, sequence probability rank L cao. Đây là hai tiêu chí, không là numerical error hoặc bằng chứng output nào thật sự tốt hơn.

Nếu dùng EOS làm terminal token, L là EOS-only và W gồm một token rồi EOS; có thể mở rộng cây cho responses dài hơn mà vẫn giữ hiện tượng. Các events và conditional rows phải hợp lệ, không chọn các whole-response probabilities rời nhau có tổng vượt 1. Geometric mean có thể hữu ích để giảm một dạng length effect, nhưng nó chưa cho distribution chuẩn hóa trên complete strings. Temperature/top-p, EOS và decoding strategy còn quyết định outputs policy thực sự sinh. Đừng từ một training ranking metric suy model sampling đúng theo normalized mean-score weights.

## Shared prefix không tự biến mất sau length normalization

Giả sử hai responses có cùng first completion token H. Gọi h là log-prob của H, a là tổng score chosen suffix, b là tổng score rejected suffix. Nếu chosen dài 3 và rejected dài 2, mean-score gap là (h+a)/3−(h+b)/2=a/3−b/2−h/6. Với summed scores, h khử; với hai denominators khác nhau, hệ số của h không bằng 0.

$$d=\frac{h+a}{3}-\frac{h+b}{2}=\frac{a}{3}-\frac{b}{2}-\frac{h}{6}$$

Ví dụ h=−1,a=−3,b=−2 cho d=1/6. Đổi riêng h thành −2 trong phép khảo sát score-coordinate, d thành 1/3 dù cả hai sequence log-probs cùng giảm. Với γ=0 để cô lập normalization và β>0, logistic loss giảm. Đây là một cơ chế weighting của score, không dự đoán toàn neural optimizer sẽ luôn giảm likelihood của shared prefix. Các scores có liên hệ qua normalized model và nhiều pairs khác.

Một hệ quả triển khai: không copy một optimization “bỏ mọi common-prefix score vì nó luôn cancel” từ summed pair differences sang SimPO mean scores mà chưa suy lại. KV/prefix sharing có thể tái dùng forward cho histories chung, nhưng contribution của shared token vẫn phải được weight đúng ở từng response. Xóa prefix khỏi input còn làm suffix conditional probabilities đổi, là một lỗi khác.

## Length normalization chưa loại hết length-related shortcuts

Chia score theo actual length đổi per-token weights và sequence ranking, nhưng label-length correlation, verbosity preference của judge và khả năng dừng EOS vẫn còn. Một pair longer-chosen có thể là nhãn hợp lý vì cần giải thích đủ, hoặc một shortcut dataset. Không thể phân biệt chỉ bằng average length hoặc một length-controlled benchmark duy nhất; cần error review theo task/rubric và các length strata phù hợp.

Truncation cũng có thể cắt mất chỗ giải thích làm chosen được thích hơn rồi vẫn giữ label gốc. Empty completion không được chia length 0; EOS-only, budget cutoff và invalid formatting cần protocol rõ. Nếu dùng count token có log-ratio khác 0 thay cho count valid actions, đó là một normalization khác, nhất là khi actor gần reference trong một hệ thống khác. Trong source SimPO pin của bài, average score dùng mask labels, không phải heuristic đếm score khác 0.

## Đối chiếu branch source đã ghim

Source của authors gọi get_batch_logps với average_log_prob=True trong đường forward đã đọc, shift causal labels, gather log-softmax và divide valid-mask count. Hàm loss dùng β[(chosen mean−rejected mean)−gamma_beta_ratio]. Metric strict rewards/accuracies so reward gap lớn hơn 0; nó không tự so với γ. Ghi rõ cả formula lẫn source revision để người khác phân biệt nguyên nhân khi hai con số khác nhau.

Nếu sft_weight dương, source cộng thêm chosen language-model cross-entropy. Nếu dùng smoothing hoặc hinge branch, curvature/optimum cũng đổi. Một ablation gọi tên “SimPO” nhưng bật các extras khác baseline phải báo chúng, không quy mọi difference cho việc bỏ reference. Đợt nội dung này chỉ đọc source và viết lab hữu hạn, không chạy trainer hoặc xác nhận mọi dependency của upstream.

## So sánh với DPO/IPO bằng cùng đơn vị

Reference-dependent methods có chi phí q forwards hoặc cache; SimPO cơ bản không cần nhánh ấy. Tuy nhiên memory/throughput tổng còn phụ thuộc caching, adapters, lengths, batching, optimizer và hardware. Báo realized valid tokens, pair count, teacher/judge/data cost và số optimizer steps. Nếu một phương án được sinh thêm candidates hoặc có reward model mạnh hơn để tạo labels, đó là data intervention cần tính riêng khỏi objective.

Đánh giá nên có pair fit trên holdout, generation dưới cùng decoding protocol, task/retention checks và judge audit độc lập theo HF7/DP5. Có thể đo likelihood và KL tới initialization như diagnostics, dù reference không nằm trong training loss. Low measured KL hoặc giảm train loss chưa tự chứng minh không quên hoặc hết reward hacking.

## Artifact cần nộp

Lab tính length-rank reversal, shared-prefix coefficient và valid-mask scores trên selected-probability fixtures; nó không tokenize hoặc train LLM. Hãy viết bảng numerator/denominator/EOS cho hai responses khác length, rồi chỉ ra token nào có contributions chung nhưng weights khác. Bài tập cuối là thiết kế ablation tách reference removal, mean scoring, γ, SFT auxiliary và data source, ghi các yếu tố buộc phải thay theo. Đây là cách biến tên thuật toán thành một protocol có thể đọc lại.
