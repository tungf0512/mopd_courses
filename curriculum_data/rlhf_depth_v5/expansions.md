# hf-data
## Bốn đối tượng cần tách: mục tiêu, người chấm, labels và policy
Một sản phẩm có mục tiêu sử dụng; người chấm chỉ quan sát một phần output/context và diễn giải mục tiêu qua rubric. Label là kết quả của interaction đó, reward model dự đoán label, policy tối ưu một feedback objective. Sai số có thể xuất hiện ở từng phép chuyển: rubric bỏ sót correctness, người chấm không đủ evidence, scorer học shortcut, hoặc optimizer tìm responses chưa được audit. Đừng quy mọi failure về “PPO chưa hội tụ”; cũng đừng gọi label agreement cao là bằng chứng cả pipeline đo đúng utility.

Feedback có thể là demonstration, pair comparison, scalar rating, critique, correction hoặc process label. Chúng khác information content và likelihood. Một critique chỉ ra sai ở bước chia không tự là preference probability; một successful trace không gán nhãn từng step đều đúng. [RM2](lesson:rm-observations) và [RM6](lesson:rm-process) đào sâu supervision models. HF1 cần giữ feedback type từ schema tới report, thay vì ép mọi records thành chosen/rejected rồi mất ý nghĩa ban đầu.

## Pair distribution khác prompt distribution của người dùng
Viết distribution của label là P(z|x,yA,yB,u,c), với u mô tả người/nhóm chấm và c là protocol/context họ được thấy. Dataset còn có prompt sampling d(x), candidate generator g(yA,yB|x) và annotator assignment. Khi thay actor, candidates đổi dù prompts chưa đổi; scorer có thể gặp vùng chưa có labels. Khi đổi nhóm người chấm, preference law cũng có thể đổi mà không ai nhập sai.

Ví dụ traffic mục tiêu có hai nhóm prompts đều nhau. Nếu acquisition lấy 90% nhóm dễ và 10% nhóm khó, mean pair accuracy trên acquired data không tự là traffic accuracy. Nếu selection chỉ phụ thuộc observed pair inputs, conditional label law có thể vẫn giữ, nhưng aggregate weighting đã đổi. Nếu selection còn phụ thuộc realized verdict hoặc bỏ abstentions có hệ thống, ngay conditional label distribution của records được giữ cũng có thể khác. Có acquisition probabilities không đủ sửa thiếu support: nhóm có xác suất chọn bằng 0 không được khôi phục bằng một weight hữu hạn.

## Phân biệt bất đồng giữa người với sự dao động trong cùng người
Một tỷ lệ A được chọn 0,5 có thể do mỗi người tung đồng xu, hoặc hai nhóm ổn định trái sở thích với nhau. Hai data-generating processes cho cùng aggregate target nhưng gợi ý interventions khác: làm rõ rubric/evidence ở trường hợp đầu, hoặc giữ group/criterion conditioning ở trường hợp sau. Repeated labels cần IDs phù hợp để tách within-rater variation với between-rater disagreement; khi cần công bố dữ liệu, không phải vì thế mà giữ thông tin nhận dạng cá nhân không cần thiết.

Đổi group mixture cũng đổi aggregate. Nếu group U thích A với probability 0,9, V thích A với 0,2, thì mixture 50/50 cho 0,55, còn mixture 20/80 cho 0,34. Không có “ground-truth universal preference” xuất hiện chỉ nhờ lấy nhiều labels hơn dưới một mixture chưa được chọn rõ. Randomized assignment giúp tách một số presentation effects khỏi candidate identity; nó không lựa chọn thay người thiết kế population cần phục vụ.

## Cặp tương đối cần quality floor độc lập khi task đòi hỏi
A thắng B không kéo theo A đạt một minimum quality. Nếu A sai một phép tính còn B sai cả lập luận, preference A có thể đúng theo rubric tương đối nhưng vẫn không nên dùng A làm demonstration đúng. Một dataset có thể lưu cả comparison và absolute criterion checks, cho phép tách ranking objective khỏi acceptance rule. “Cả hai kém” không tự đồng nghĩa tie: một người vẫn có thể phân biệt cái ít kém hơn.

Annotator không thấy source document cũng có thể ưu tiên summary viết hay nhưng bỏ mất fact quan trọng. Với tasks factual, ghi evidence mà người chấm được cung cấp và cách xử lý trường hợp không xác minh được. Reference answer là một nguồn evidence có thể sai, không nhất thiết là response duy nhất hợp lệ. Calibration items cần phù hợp với task; không dùng agreement với một style chuẩn duy nhất để loại mọi lập luận đúng khác phong cách.

## Provenance phải theo được descendants của cùng một nguồn
Split theo prompt không đủ nếu hai prompts là paraphrases của cùng problem, hoặc candidate revisions từ một original answer đi vào cả train và test. Lưu family/parent IDs, generator version, transformations và annotation batch để chọn split unit phù hợp. Repeated labels giúp đo reliability nhưng không tạo thêm nhiều independent prompts. Candidate A/B phải được map về stable IDs trước khi aggregate, không dùng chữ “A” trên giao diện như model identity cố định.

Artifact nên có ba lớp counts: prompts/families được query, candidate groups được tạo và judgments thực nhận, kèm tie/abstain/invalid/missing reasons. Giữ riêng data cho learning và audit. Nếu thu thêm labels theo model disagreement, tiếp tục giữ một sample từ deployment population cho đánh giá. Các worksheet là phép tính trên group mixtures và selection weights giả định; chúng không thay một study tuyển người chấm.

# hf-reward
## Reward estimation khác việc dùng reward để ra quyết định
HF2 học likelihood trên pairs, còn scorer sau đó có thể được dùng để chọn argmax trong hàng trăm candidates hoặc làm reward cho gradient optimization. Đây là thay đổi distribution của inputs và mức selection pressure. Một error hiếm trên audit pairs có thể được tối ưu khai thác thường xuyên; accuracy 95% không nói errors nằm ở đâu hoặc magnitude của score error. [RM4](lesson:rm-overoptimization) phân tích selected-distribution stress; ở đây cần hiểu vì sao validation pair loss chỉ là một tầng bằng chứng.

Đọc score contract trước khi fit: r(x,y) có bao gồm prompt, assistant prefix và EOS nào; có nhìn tool observations hay chỉ response; head lấy từ token nào? Training và optimization phải dùng cùng tokenizer/template/truncation conventions. Hai strings nhìn giống nhau chưa chắc cùng scored token sequence. Length shortcut, padding bug và criterion misspecification là các diagnoses khác nhau; đổi một temperature calibration không chữa cả ba.

## Một scalar hữu hạn chưa chắc được xác định từ comparisons
Với tabular scores cho một prompt, chỉ observe A>B và C>D thì cộng c1 vào A/B và c2 vào C/D không đổi observed gaps. Tập nhãn chưa nối hai components, nên cross-component ranking không được xác định bởi các pairs ấy. Neural parameter sharing có thể chọn một extrapolation nhờ inductive bias, không có nghĩa đã quan sát được comparison A với C. [DP4](lesson:dpo-coverage) nối cùng vấn đề với preference-policy losses.

Nếu một cặp chỉ có A thắng và không regularize, logistic loss −logσ(d) giảm khi d tăng, nhưng không đạt minimum tại finite d. Ngược lại, khi cả directions có labels, nghiệm còn phụ thuộc frequencies/noise model. Regularization hoặc early stopping có thể tạo finite estimator mà không biến nó thành identified true utility. Bias/scale priors và finite dataset phải được tách khi giải thích score confidence.

## Label noise có mô hình cụ thể, không là một núm “noise” chung
Xét một latent binary preference với P(A thắng)=p và mỗi label bị flip độc lập với xác suất ε, giống nhau cho hai directions. Khi đó p_observed=ε+(1−2ε)p. Với p=0,8 và ε=0,1, tỷ lệ quan sát là 0,74. Nếu ε biết và nhỏ hơn 0,5 có thể đảo công thức trong model này; nếu ε=0,5, labels không còn thông tin về p. Nếu ε không biết, một observed proportion nói chung không nhận dạng đồng thời p và ε.

Đây là symmetric-flip example, không mô tả mọi human disagreement. Rater groups có priorities khác nhau, context thiếu evidence, position bias và candidate-dependent errors không được thay bằng cùng một ε tùy ý. Khi thay rubric hoặc labeler, likelihood target có thể thay thật. Một soft target từ repeated labels là estimate của protocol đã sampling; nó không tự là xác suất correctness hoặc một universal latent preference.

## Calibration gắn với event, population và operating regime
P(A>B)=0,8 là pair event có điều kiện, không phải probability A đúng hoặc “80% aligned”. Calibration trên random pairs có thể không giữ sau best-of-N hoặc policy optimization. Một temperature fit trên validation sửa score-gap confidence theo model calibration đã chọn; positive temperature không đổi ranking của một fixed pair, nên không thể tự sửa các ranking sai đó.

Trong scalar BT với cùng d(x,y), nhân tất cả scores với a>0 giữ argmax candidate nhưng đổi pair probabilities; giữ nguyên β trong policy objective lại đổi exponential tilt. Vì vậy “ranking không đổi” không nói controller/trainer bất biến. Khi so ensembles, cần align event/gauge và phân biệt uncertainty về model với intrinsic disagreement. [RM3](lesson:rm-uncertainty) phát triển các phép đo ấy; không average raw scores từ unrelated scales rồi coi đó là calibrated uncertainty.

## Một audit nối dữ liệu, likelihood và downstream policy
Lập bảng theo prompt family, candidate source/checkpoint, length, rater group và feedback version. Đo accuracy và proper probabilistic losses khi có target phù hợp; giữ soft labels/ties theo đúng semantics. Thêm controlled pairs mà length/style thay nhưng nội dung giữ, và các pairs cần evidence chuyên môn. Không chọn hard cases từ test rồi train lại mà tiếp tục gọi cùng set là confirmation holdout.

Sau model selection, đo generator với scorer frozen theo mức optimization budget sẽ dùng. Dùng independent task/human checks cho output được chọn hoặc rollout được tối ưu, không chỉ lại dùng proxy score. Nếu scorer được update theo actor, label/model versions cần đi theo checkpoints. Worksheet mới chỉ tính noise transformation, disconnected-score invariance và selection exposure; không fit neural reward model hoặc chứng nhận calibration ngoài fixture.

# hf-objective
## Objective theo completion chưa là toàn objective hội thoại nhiều lượt
HF3 đang xét x từ prompt law cố định và y là một completed response. KL regularizer so hai response laws với cùng x. Khi response làm thay đổi câu hỏi tiếp theo của người dùng, tương lai conversation distribution phụ thuộc policy. Tối ưu single-turn feedback trên logged prompts chưa tự tối ưu long-run conversation utility; cần định nghĩa horizon, user/environment transition law và credit assignment cho multi-turn task.

Tương tự, tool output là observation của environment, không phải assistant action chỉ vì cùng nằm trong token transcript. Có thể biểu diễn cả session thành trajectory nhưng phải factorize đúng policy decisions và environment feedback. [R12](lesson:rl-pomdp), [RM6](lesson:rm-process) và [A5](lesson:g6-agent) mở rộng khung ấy. Closed-form q exp(r/β) trong bài là finite-response distribution result, không thay một soft Bellman solution cho mọi interactive environment.

## KL direction, prefix law và đơn vị không được bỏ qua
Objective dùng KL(π||q). Chain rule lấy expectation trên prefixes do π tạo, rồi trên next-token actions theo π; dùng prefixes từ behavior khác không tự đo cùng full sequence KL. Một token log-ratio k sampled âm có thể hợp lệ; mean không âm chỉ là population statement với đúng law/support. Model softmax, temperature-adjusted sampler và top-p conditional law là những distributions khác nhau nếu protocol không làm chúng khớp.

Đổi log base cũng đổi β units. KL_bits=KL_nats/ln2, nên cùng penalty cần β_bits=β_nats ln2. Với β_nats=1, coefficient theo bits khoảng 0,6931. Giữ coefficient bằng 1 nhưng đổi log sang base 2 đã tăng regularization strength. Sum/mean theo tokens/response còn là thay weighting khác, không được gộp với chỉ đổi đơn vị log.

## Đạo hàm KL reward và vì sao một surrogate giữ reward cố định
Với finite response law trơn, r và q cố định, derivative theo θ của J là Eπ[(r−β log(π/q)−β)∇logπ]. Hạng −β có expectation score bằng 0 vì tổng π bằng 1. Do đó có thể viết gradient bằng Eπ[(r−β log(π/q))∇logπ] ở đúng policy đang lấy expectation. Đây là score-function identity, không cho phép backprop tùy ý qua mọi stored reward trong một PPO loss.

Nếu batch sinh ở π_old và shaped rewards dùng logπ_old−logq, giữ chúng cố định có thể tạo matching first-order score gradient tại π=π_old trong ideal assumptions; reuse nhiều epochs với clipped ratios là surrogate procedure, chưa là exact optimization của current J. Direct differentiable KL loss là graph khác. Vô tình thêm cả full penalty trong reward lẫn full penalty trong loss có thể double-count. [PG4](lesson:pg-kl-gradients) phân tích estimator/gradient contracts chi tiết.

## Prompt offset khác phí theo từng token
Cộng c(x) một lần vào terminal reward của mọi completion cùng prompt chỉ đổi J bởi hằng số, không đổi ideal response-law optimum. Nhưng trừ c ở mỗi generated token làm tổng reward thành R−cT nếu γ=1 và length T thay đổi. Hai responses có cùng task reward 1, lengths 2 và 5, với c=0,1 sẽ có rewards 0,8 và 0,5. Đó là một length preference mới, không phải harmless reward centering.

Ngay cả terminal offset cũng có thể ảnh hưởng finite-estimator variance, critic fitting hoặc clipping/normalization trong practical trainer. Ideal argmax invariance không đồng nghĩa mọi stochastic optimizer trajectory giống nhau. Nếu γ<1 và terminal position thay đổi, discount của terminal offset còn phụ thuộc length; phải suy lại theo objective đã chốt. Không mang proof contextual bandit sang arbitrary discounted token rewards mà bỏ assumptions.

## KL neo, SFT replay và retention là những cơ chế khác nhau
Reference KL regularizes output laws trên prompts/prefixes được đưa vào objective. SFT/pretraining replay thêm supervised likelihood terms trên một data distribution khác. Hai regularizers không hoán đổi: giữ gần SFT trên instruction prompts chưa tự giữ mọi knowledge/skill được đo trên miền khác. InstructGPT báo PPO-ptx trong một recipe cụ thể để giảm một số regressions; không suy một universal mixing weight hoặc retention certificate.

Reference cũng có thể thay theo schedule, khi đó objective neo thay theo stage. Nếu reward scale, reference, prompt mixture hoặc β được cập nhật, ghi chúng trong experiment manifest. Một mean KL nhỏ chưa chứng minh no-regression hoặc low rare-event risk; [KL1](lesson:kl-partitions), [SY1](lesson:sy-retention-evidence) và [RM5](lesson:rm-multiobjective) nối event decomposition với independent constraints/evaluation.

# hf-ppo
## Value tại prefix nào và reward được chấm trên response nào?
Critic Vₜ dự đoán future shaped return từ prefix trước action aₜ dưới policy/reward contract đang xét. Reward model thường chấm completed response, không phải cùng prediction task với prefix critic. Copy RM head thành critic có thể là initialization choice; không biến sequence preference score thành correct Vₜ ở mọi prefix. Actor, critic, RM và reference có thể share một phần architecture nhưng vẫn là targets/versions khác nhau.

Token IDs, log-probs và masks cần giữ consistent giữa generation và training. Forced stop token, policy-chosen EOS, padding và tool-return text có semantics khác nhau. Với truncated answer, scorer có thể nhận một partial response nếu protocol quy định vậy; không âm thầm gắn nó cùng score semantics của complete answer. Logged task score, length penalty và sampled KL components phải tách để đọc objective thực tế.

## Bootstrap mask khác mask nối advantage recursion
Xét đoạn thu thập dừng do collection timeout trước khi underlying task kết thúc. Reward cuối là 1, next-state value hợp lệ là 4, γ=0,9: TD target có bootstrap là 4,6. Tuy nhiên nếu buffer tiếp theo là episode/reset khác, GAE trace không được đi xuyên sang advantage của episode đó. Vì vậy có thể cần một bootstrap flag bằng 1 nhưng trace-continuation flag bằng 0 tại cùng segment boundary.

Nếu task định nghĩa budget exhaustion là terminal thật thì bootstrap target có thể chỉ là 1. Cần ghi task semantics trước khi chọn masks, không tìm một flag “done” rồi dùng cho mọi phép toán. Với batch padded, invalid positions không đóng góp loss hoặc recursion, và final observation phải là observation trước reset. Worksheet dùng hai flags riêng để thấy một off-by-one/mask bug có thể tồn tại dù shapes đều hợp lệ.

## Baseline độc lập action và việc dùng chính sample trong batch mean
Score-function baseline b(s) không phụ thuộc current action giữ full expected gradient khi assumptions đúng. Nhưng empirical mean chứa chính sample hiện tại không là baseline độc lập action ấy. Với B IID samples của cùng bandit và baseline là full batch reward mean, expected average gradient bằng (1−1/B) lần gradient gốc; cross-sample terms triệt tiêu còn self term làm giảm hệ số. B=1 cho zero signal, dù underlying policy gradient chưa chắc bằng 0.

Leave-one-out mean của các samples khác tránh self term trong setting IID này. Không suy từ đó LOO luôn variance thấp hơn hoặc mọi distributed/group sampler đều IID. Advantage whitening bằng random standard deviation, mixed prompts, clipping và variable lengths tạo estimator contracts khác. [PG3](lesson:pg-group-statistics) và [PG5](lesson:pg-weighting) nối chi tiết; cần kiểm intended objective trước khi so tên normalization.

## Reduction phải giữ đúng denominator qua accumulation/distributed steps
Hai responses có valid lengths 2 và 8, mean token losses 0,5 và 1. Token mean toàn batch là (2×0,5+8×1)/10=0,9; mean của hai sequence means là 0,75. Cả hai có thể là objective được chọn, nhưng không được coi là cùng reduction. Local mean trên hai devices có valid-token counts khác nhau rồi average ngang nhau thường không ra global token mean.

Để gradient accumulation khớp một intended token mean, cần scale contribution theo tổng valid-token denominator của update và cách framework average gradients. Clipping gradient ở từng microbatch rồi cộng khác clipping tổng gradient. Nếu actor loss và value loss normalize theo units khác nhau, coefficient chung cũng đổi nghĩa. Bài này chỉ đưa algebra/reduction contracts, không khẳng định một API/version framework cụ thể tự xử lý đúng mọi case.

## Một update cần diagnostic theo đúng cặp distributions
Old/current ratio, approximate KL tới old, penalty tới reference, RM task score và entropy là metrics khác nhau. Ratio/clip fraction trên sampled actions không kiểm mọi action ở unseen prefixes. Fresh rollouts giúp giảm staleness nhưng không tự sửa reward misspecification; nhiều PPO epochs có thể tốt hoặc xấu tùy update/data budget. Ghi actor version tạo batch và policy version tính current log-probs.

Một trace đáng đọc gồm response IDs/masks, selected-action log-probs, reward components, old values, bootstrap/trace flags, advantages/targets và global loss denominators. Tách logging estimator khỏi optimization term để không double-count KL hoặc gọi một value statistic là gradient. Chưa cần LLM lớn để kiểm bằng tay trace này; worksheets hữu hạn không tạo training evidence hoặc xác nhận distributed runtime.

# hf-selection
## Lọc một lần có thể đổi cả prompt population
Với prompt law d(x), sampling policy π và acceptance probability a(x,y), đặt Z_a(x)=Eπ[a(x,y)]. Nếu generate một lần mỗi prompt rồi chỉ giữ accepted rows, retained prompt law tỷ lệ d(x)Z_a(x), không còn d(x) nói chung. Hai prompt groups ban đầu đều nhau, acceptance 0,9 và 0,1 sẽ thành 90/10 trong retained data, dù không cố ý đổi source weights.

Nếu thay bằng resample đến khi có một accepted answer cho mỗi prompt, prompt law có thể được giữ nhưng expected generation calls khác: 1/Z_a(x) theo geometric law với IID retries và Z_a>0. Hai groups trên cần kỳ vọng khoảng 1,11 và 10 calls. Retry cap K tạo failure probability (1−Z_a)^K; bỏ silently các prompts hết cap lại đổi population. Accounting phải gồm prompts không được giữ, không chỉ token counts của winners.

## Threshold filtering, best-of-N và exact rejection sampling khác nhau
Một threshold accept/reject định nghĩa một conditional law; argmax trong N candidates tạo order-statistic law; weighted resampling hữu hạn lại có normalization/data dependence riêng. Tên “rejection sampling fine-tuning” trong một recipe không tự có nghĩa nó sample chính xác từ exponential-tilted reward objective. Phải viết actual acceptance/selection probability trước khi gán lý thuyết của một procedure khác.

Trong một ideal finite case, proposal q và bounded reward r cho phép đặt a(y)=exp((r(y)−M)/β), với M≥max r và β>0. Accepted law là q(y)exp(r/β)/Z; average acceptance là Z exp(−M/β). Đây là exact rejection construction cho objective HF3 khi assumptions đúng. q=[1/2,1/2], r=[0,ln3], β=1, M=ln3 cho acceptance [1/3,1], overall 2/3 và accepted probability B=3/4. Hard threshold hoặc deterministic top-1 không tự cho cùng law.

## Best-of-N tăng exposure với lỗi hiếm của scorer
Giả sử mỗi candidate độc lập có xác suất ε là một exploit sai task nhưng luôn được scorer cho điểm cao hơn mọi valid output. Khi chọn top score, probability selected exploit là 1−(1−ε)^N. Với ε=0,01 và N=100, số này khoảng 0,634; đây là counterexample có assumptions được tác giả đặt, không phải measured error rate của một reward model.

Probability “có ít nhất một đáp án đúng” và probability “bộ chọn thực chọn đúng” vẫn khác nhau. Prefix sharing, repeated sampling hoặc prompts có difficulties khác nhau còn phá một công thức IID gộp p chung. Đo selected outputs ở N sẽ dùng, cùng cost/latency và independent task quality. [RM4](lesson:rm-overoptimization) có regret/stress analysis; không dùng pair accuracy đơn lẻ để extrapolate selection quality khi N lớn.

## Data checkpoint, optimization checkpoint và deployed controller
Có thể sinh candidates bằng checkpoint A, chọn bằng scorer B rồi fine-tune checkpoint C. Mỗi thay đổi tạo một data/weight intervention khác. Đưa outcome labels từ policy hiện tại vào vòng tiếp theo là thêm feedback access; giữ DPO loss không làm protocol đó giống fixed-dataset comparison. Đồng thời có thể dùng best-of-N sau một policy đã train RL; đó là composition với inference selection, không phải raw policy sample.

Khi so algorithms, báo cùng prompt families, sampling settings và training data nếu claim về loss. Nếu thay data acquisition hoặc thêm judge queries, report như yếu tố có budget riêng. Gold-selection upper analysis dùng labels chỉ để phân tích candidates; không gọi nó là selector sẵn có ở deployment. Candidate groups và rank ties cần được lưu để truy lại selected distribution.

## Replay của good responses không giống reward-weighted gradient
SFT trên accepted responses tăng likelihood của retained examples theo sampler/reduction. Nó không tự có negative signal cho mọi rejected response, baseline/advantage hay same-policy score-function expectation của RL. Hard filtering loại những rows có thể chứa useful failure information; criteria correctness, style và actual selection probability nên được phân tách.

Một ablation có thể so raw SFT, filtered SFT, preference loss và rollout-based optimization, rồi thêm inference selection như một trục riêng. Không thay tất cả rồi gán gain cho một tên method. Theo dõi prompt coverage và failure cases sau mỗi filtering stage; distribution được “làm sạch” theo proxy có thể kém đại diện hơn cho mục tiêu thật. Worksheet mới tính prompt reweighting và exact-law example, không train hoặc sinh candidates thật.

# hf-ai-feedback
## Hard verdict, soft label và probability của câu trả lời judge
AI labeler có thể trả text verdict, score rubric hoặc token probabilities. Một chuỗi “tôi chắc 90%” không tự là calibrated label probability. Ngay cả API log-prob của token “A” cũng phải đọc trong vocabulary/prefix cụ thể. Nếu next-token masses là A=0,30, B=0,20, khác=0,50, thì conditional probability A trong event {A,B} là 0,60, chưa là unconditional probability judge tạo verdict hợp lệ hoặc A thật sự tốt hơn.

Schema chỉ nhận A/B có thể truncate, renormalize hoặc retry các outputs khác; mỗi lựa chọn đổi procedure. Rationale-first chấm verdict sau explanation khác label-first probability query vì conditioning prefix đã đổi. Nếu một verdict cần nhiều tokens, xác suất cả sequence không bằng một token log-prob chọn tùy ý. Lưu representation/protocol của soft target, không gọi mọi scalar do judge sinh là confidence có cùng meaning.

## Position symmetrization phải map về candidate identity
Cho p_first(AB)=0,8 và p_first(BA)=0,7. Sau mapping về identity A, hai estimates là 0,8 và 0,3, mean là 0,55. Lấy trung bình raw first-position probabilities thành 0,75 đo một quantity khác. Với hard labels, hai order có thể disagree; tie/abstain/invalid cần rule riêng thay vì suy chúng luôn chia nửa điểm.

Symmetrization có thể giảm một presentation effect nhưng không cung cấp missing evidence về factual correctness hoặc task utility. “A” là position name trong một prompt, không phải stable model ID. Khi judge cũng được dùng làm training feedback, giữ randomization seeds và canonical candidate mapping để có thể audit sự chuyển nghĩa qua pipeline.

## Nhiều judges không tự tạo nhiều nguồn bằng chứng độc lập
Ba judges có accuracy 0,9, independent binary errors và same correct label sẽ cho majority accuracy 0,9³+3×0,9²×0,1=0,972. Nếu chúng luôn mắc đúng cùng errors, majority vẫn chỉ 0,9. Đây là hai constructions để đọc correlation, không là claim accuracy của bất kỳ LLM nào. Cùng base model, pretraining corpus hoặc rubric có thể tạo shared blind spots.

Tính pairwise agreement không xác định accuracy nếu không có independent criterion. Judge rationale cũng là generated evidence cần kiểm, không là ground truth về cơ chế nội tại. Có thể thêm reference facts, executable checks hoặc chuyên môn người chấm khi task phù hợp, nhưng đánh giá coverage và validity của nguồn ấy. Một verifier học được và một deterministic checker cũng có scope khác; tên AI feedback chưa cho biết feedback có thể được kiểm chứng ra sao.

## Constitution định hướng labels, không thay một formal task specification
Supervised critique/revision và AI preference/RL là stages khác nhau trong Constitutional AI gốc; paper còn phối hợp human helpfulness feedback với AI harmlessness feedback. Khi áp dụng một principle mới, cần ghi điều gì được đổi trong rubric, labels và weights, không mang empirical findings của recipe cũ sang như một guarantee.

Ví dụ hai criteria helpfulness/safety ở bài cho thấy weighted sum đổi winner khi α qua 0,7. Nếu task có minimum requirement cho một criterion, constraint/gating khác weighted compensation: helpfulness cao không nhất thiết được bù cho violation. Một prose principle có exceptions/ambiguous cases cần explicit adjudication/abstain policy. [RM5](lesson:rm-multiobjective) trình bày units và constraints; thêm nhiều nguyên tắc chưa tự có một aggregation rule nhất quán.

## Feedback lineage và evaluation chống vòng tròn
Một closed loop có thể dùng cùng model để generate, judge và train student rồi dùng lại nó chấm student. Score tăng chứng minh student thích nghi với loop ấy, chưa tách task improvement khỏi judge-specific imitation. Giữ train/selection/audit roles và candidate ancestry; held-out human evidence hoặc independent criterion có ý nghĩa hơn chỉ đổi tên judge nếu errors còn cùng nguồn.

Audit phải report cả invalid outputs, retries, judge abstentions, query cost và tasks bị loại do không chấm được. Confidence-based filtering làm đổi retained label/population distribution; tiếng nói tự tin không tự là higher-quality supervision. Worksheet chỉ tính conditional probabilities, AB/BA mapping và independent/correlated majority examples; không gọi AI API hoặc xác nhận một constitution có hiệu lực trên deployment.

# hf-evaluation
## Win rate luôn có opponent, population và controller đi kèm
A thắng 60% trước một strong baseline và B thắng 90% trước một weak baseline không đủ xếp B tốt hơn A. Pair win probability phụ thuộc đối thủ, prompt/rater mixtures, sampling và selection. Nếu muốn một tournament rating, cần graph các comparisons, model/rating assumptions và uncertainty tương ứng; scalar BT/Elo representation không tự mô tả mọi population có cyclic preferences.

Controller được chấm cũng phải cố định: raw policy sample, greedy output, best-of-N selection hay agent có tools là các systems khác nhau. Max tokens, retries, timeout và partial-output policy ảnh hưởng both quality/cost. Một model nhỏ dùng nhiều candidates không được so như cùng inference budget với model chỉ được một sample rồi gọi kết quả là riêng tác dụng parameter update.

## Missing judgments không được biến mất khỏi denominator
Giả sử trong 120 attempted comparisons có 100 rated, gồm 60 wins, 20 losses, 20 ties. Tie-half numerator trên rated rows là 70 và score 0,70. Nếu 20 missing/abstain cases có unknown score trong [0,1], score trên toàn attempted set nằm trong [70/120,90/120]=[0,5833;0,75]. Đây là worst-case identification interval trên fixture, không phải population confidence interval.

Nếu luôn ghi mọi missing là tie, ta đã gán giá trị 0,5 cho unknown outcomes chứ chưa đo chúng. Nếu missingness phụ thuộc task difficulty hoặc policy lỗi format, complete-case metric có thể lạc quan hoặc bi quan. Báo coverage cùng conditional quality; chỉ dùng weighting/imputation khi assumptions và support được giải thích. Không dùng sự thuận tiện parsing làm lý do âm thầm thay estimand.

## Judge error có thể làm một improvement khó nhìn thấy
Với true binary preference probability p và judge flip error ε độc lập, đối xứng, observed probability là ε+(1−2ε)p. Ví dụ p=0,75, ε=0,2 cho observed 0,65. Noise làm kéo về 0,5 trong model này, nên “judge không phát hiện khác biệt” chưa chứng minh policies tương đương. Nếu judge error phụ thuộc model identity/style, hướng bias còn có thể khác.

Không đảo công thức với một accuracy đo ở domain khác rồi gọi đó là corrected human preference chắc chắn. Human judgments cũng có uncertainty/disagreement và scope. Cần giữ một audit đủ phù hợp về task và rater expertise, report calibration/validity riêng với order consistency. [HF2](lesson:hf-reward) suy label-noise example; [RM3](lesson:rm-uncertainty) nối confidence/coverage với quyết định.

## Không thấy failure chưa có nghĩa failure probability bằng 0
Trong ideal setting với n IID trials, binary failure labels đúng và same unknown failure probability p, P(0 failures)=(1−p)^n. Giải (1−p_upper)^n=0,05 cho upper endpoint một-sided 95% binomial interval khi observe zero failures: p_upper=1−0,05^(1/n). Với n=100, khoảng 0,0295. Đó không phải posterior probability “95% chắc p nhỏ hơn endpoint” nếu chưa đặt Bayesian model.

Các trials gần trùng prompts, chung session hoặc labels sai không thỏa ngay IID/measurement assumptions ấy. Và zero failure trên test distribution không chứng minh zero failure ngoài support. Đưa explicit examples để người học đọc limits của evidence; không tự tạo safety certificate từ 100 cases hoặc áp bound này cho mọi benchmark score liên tục.

## Paired prompts, training seeds và selection là các tầng khác nhau
So policies trên cùng prompts giúp giữ cặp trong analysis, nhưng mỗi policy có thể sinh nhiều outputs và mỗi output có nhiều ratings. Count nào là sampling unit phụ thuộc estimand: average preference của model instance, generalization sang prompt mới hay average qua independent training runs. Nhiều ratings trên cùng 10 prompts không biến thành 1.000 independent prompts; nhiều evaluation samples của một checkpoint không đo được training-seed variability.

Khóa checkpoint/target/judge selection trước final confirmation. Length-controlled score có thể hữu ích cho một câu hỏi, nhưng length là một phần hành vi policy; control bằng một regression giả định không mặc định ước lượng cùng total deployment effect. Báo raw task outcome, lengths/costs và adjusted metric với assumptions riêng. Giữ exploratory slices tách khỏi predeclared claims, cùng margins có ý nghĩa khi muốn nói no-regression hoặc practical equivalence.

## Từ một aggregate score tới quyết định có thể review
Một report nên giữ rubric/rater population, data/label lineage, deployed controller, independent quality metrics, coverage, uncertainty và cost. Thêm worst-group/task-specific regressions, retention và failure categories để đọc trade-offs bị mean che. Khi criterion absolute quan trọng, “được thích hơn baseline kém” không đủ xác nhận threshold ấy; cùng lúc score chỉ đo một phần của product outcome.

Kết luận tốt nói rõ điều được observed, assumptions cần để generalize, và một follow-up test có thể bác bỏ claim. Với toy analysis của khóa học, chỉ báo algebra trên supplied laws; với model experiment chưa chạy, ghi là planned protocol. Worksheet mới tính missing-label bounds, noisy-judge attenuation và zero-failure endpoint; không thay human study, bootstrap phù hợp hoặc một experiment thật.
