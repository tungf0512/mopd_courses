# g1-prob
## Tích phân bớt một nguồn randomness: law of total variance
Cho prompt type X=A/B với xác suất bằng nhau; success Y|A~Bernoulli(.2), Y|B~Bernoulli(.8). Overall E[Y]=.5 và Var(Y)=.25. Law of total variance cho `Var(Y)=E[Var(Y|X)]+Var(E[Y|X])=.16+.09`. Hai phần mô tả noise trong một prompt type và variability giữa types. Không phải mọi uncertainty đều biến mất bằng cách decode nhiều lần cùng prompt.
Nếu biết chính xác conditional mean m(X), estimator average m(X) trên N independent prompts có variance .09/N, thay vì .25/N khi mỗi prompt chỉ lấy một Y. Đây là conditional-expectation/Rao–Blackwell idea dưới finite-moment assumptions; obtaining m chính xác có thể đắt hoặc không khả thi. Ước lượng m bằng critic còn sai không tự giữ unbiasedness hoặc variance bound này. Expected SARSA ở R8 cũng tích phân một nguồn randomness cụ thể, không loại mọi noise của RL.
## Chọn đại lượng trước khi chọn số mẫu
Một estimator có thể unbiased nhưng có MSE lớn vì variance; một estimator có bias nhỏ có thể có MSE thấp hơn trong budget hữu hạn. Với finite second moment, MSE=variance+bias² theo đúng sampling design. Báo rõ target expectation, unit, conditional laws và cost để không so “nhiều samples” từ các nguồn khác nhau. Mean rewards, probability of rare failure và quantiles là các estimands khác; SE của mean không tự thành uncertainty của tail risk.

# g1-info
## MLE còn bị giới hạn bởi model family và estimand
Giả sử population thật Bernoulli(.7) nhưng family chỉ cho q∈[0,.6]. Expected NLL là `−.7logq−.3log(1−q)`; derivative `(q−.7)/(q(1−q))` âm ở interior q<.6, nên optimum trong family là boundary .6. Thêm data không tự tạo parameter q=.7 ngoài family. Đây là projection theo forward log-loss/KL trong toy, khác lỗi optimizer chưa tìm được nghiệm hoặc sampling error của finite dataset.
MLE trên empirical frequencies, population optimum và held-out performance là ba câu hỏi. Dùng training entropy làm constant trong gradient không biến nó thành cùng constant khi đổi population, tokenizer hoặc masks. Khi dataset chỉ quan sát một phần events, likelihood fit cao chưa xác định mọi conditional probabilities ở vùng không có dữ liệu. [ST1](lesson:st-likelihood) và [KD4](lesson:kd-capacity) giữ tách statistical inference khỏi capacity.
## Classification đúng chưa đủ probability đúng
Hai predictors luôn chọn class phổ biến có thể có cùng accuracy nhưng confidence khác nhau. Log-loss chấm cả probability gán cho events xảy ra, nên rất tự tin ở event sai có thể bị phạt mạnh. Để so, dùng cùng outcomes và scoring unit; không suy calibration hoặc reasoning quality chỉ từ argmax accuracy. Nếu target là teacher distribution đang học hoặc được detach, derivative contract cần ghi riêng như RF1.

# g1-grad
## Với action space nhỏ, có thể cộng trực tiếp thay vì sample
Cho categorical finite actions, fixed rewards f(a), fixed-support differentiable probabilities: `∇J=Σ_a f(a)∇pθ(a)`. Nếu biết mọi f(a), tính tổng exact loại được action-sampling variance. Với external verifier và vocabulary/sequence space lớn, việc chấm mọi action/continuation có thể bất khả thi; đó là lý do dùng sampling, critic hoặc conditional integration. Không có yêu cầu f khả vi theo discrete action để tính tổng hữu hạn này.
Straight-through cần một backward rule, không chỉ tên kỹ thuật. Toy A~Bernoulli(p), forward f(A)=A²=A nên dE[f]/dp=1. Nếu backward giả vờ dA/dp=1, gradient sample thành 2 A, expectation 2 p; tại p=.8 cho 1.6 thay vì 1. Với p=σθ, cùng rule qua p cho .256 thay vì true .16. Dùng extension f(a)=a lại có derivative khác dù forward trên{0,1} giống nhau. Vì vậy surrogate backward có thể bias và phụ thuộc cách mở rộng giữa discrete points.
## Variance reduction cần chỉ rõ lớp estimator
Baseline, Rao–Blackwellization, clipping và relaxed gradients không phải cùng một phép biến đổi. Conditional expectation có variance theorem dưới assumptions; clipped weights đổi expectation; straight-through thay derivative; baseline cần cancellation condition. Chọn bias/variance/cost trade-off có thể hợp lý, nhưng phải đặt tên đúng objective và oracle khi đối chiếu.

# g1-optim
## Accumulate trước hay clip trước là hai updates khác
Hai microbatches cùng size có scalar gradients 2 và−1. Mean gradient là .5; clip norm tại 1 sau aggregation vẫn cho .5. Nếu clip từng gradient trước rồi mean, nhận(1−1)/2=0. Không thể coi hai orders là cách implementation tương đương. Khi microbatch token counts khác nhau, mean của means còn đổi objective trừ khi weights đã hiệu chỉnh theo intended denominator.
Với Adam, đổi order còn ảnh hưởng moment buffers những bước sau. Ghi unscale, aggregate, clip, step và scheduler clocks; một skipped nonfinite step có thể hoặc không advance clock tùy contract. Không dùng raw-gradient clipping để suy hard bound cho actual parameter displacement của mọi optimizer. [OP3](lesson:opt-training-step) đào sâu training-step accounting.
## Units của loss và geometry của parameters đều có vai trò
Multiply toàn bộ scalar loss bởi c>0 giữ minimizers trong cùng unconstrained problem nhưng scale raw gradients. Với plain SGD, adjusting LR có thể giữ step trong điều kiện tương ứng; khi còn clipping, decay, epsilon, separate auxiliary losses hoặc optimizer history, không mặc định tương đương. Reparameterize một coordinate cũng đổi Euclidean GD trajectory. So recipes phải giữ objective units và actual update, không chỉ cùng con số learning rate.

# g1-backprop
## Frozen parameter không có nghĩa chặn mọi gradient qua operation
Đặt y=wx, L=y²/2, w=2 được giữ cố định, x=3 là output của một mạng trainable. Gradient theo x là w·y=12 dù không update w. Bọc toàn operation trong no-gradient context sẽ mất đường về mạng tạo x; chỉ loại w khỏi optimization hoặc tắt yêu cầu gradient cho w không có cùng tác dụng. Phân biệt frozen parameters, detached tensor và không ghi graph trước khi dùng teacher/backbone/adapters.
Trường hợp ngược: cùng một Parameter xuất hiện hai lần cần cộng contributions, không update hai lần như hai objects độc lập. Gradient accumulation qua microbatches cũng cộng vào buffer; reset buffer là operation trên state của trainer, không đổi định nghĩa chain rule. Hãy vẽ graph/ownership để biết gradient nào được mong đợi bằng 0, không có, hay chưa được tính.
## Initialization và normalization không thay hợp đồng dữ liệu
Ngay cả derivative đúng vẫn có thể đang học target lệch một vị trí, normalization trên wrong axis hoặc padding được coi là observations thật. Một local gradient check chỉ đối chiếu hàm đã viết. Nối kiểm graph với task-level specification: inputs, labels, axes, masks, mode và fixed quantities. [BP3](lesson:bp-autograd) giải graph recording; [SF3](lesson:sft-packing) giải packed-document boundaries.

# g1-attn
## Convex combination chỉ đúng ở một ranh giới của operator
Trước attention dropout/output projection, một row với valid nonempty key set có weights không âm tổng 1, nên head output nằm trong convex hull của value vectors. Với scalar values 2 và 10, output phải trong[2,10]. Đây là một sanity condition cho operator đang xét, không cho entire Transformer residual stream. Projection nhân−2 có thể cho output trong[−20,−4]; dropout rescaling có thể làm realized row-sum khác 1.
Hai value vectors giống nhau cho cùng weighted average dù heatmap thay đổi. Ngược lại key với weight nhỏ nhưng value norm lớn vẫn có thể ảnh hưởng đáng kể. Muốn suy causal influence cần nêu intervention lên score/value/input và các paths giữ cố định; heatmap không tự là contribution decomposition của logits cuối.
## Empty visibility là một case cần định nghĩa
Nếu mọi key của một query đều bị mask bằng−∞, softmax theo công thức có 0/0; không có PMF normalized trên empty set. Backend có thể đưa policy riêng, nhưng không được lấy đó làm định nghĩa toán chung. Padding query thường cần loại khỏi loss/output theo specification. Đừng đợi NaN rồi nhân 0: invalid operation đã xảy ra và có thể ảnh hưởng backward. [TF2](lesson:tf-attention-backward) và [AT3](lesson:at-streaming) giữ numerical contracts.

# g1-block
## Causality là tính chất của toàn graph, không riêng attention mask
Một attention sublayer có mask đúng vẫn có thể nằm trong model leakage nếu operation khác gộp future positions. LayerNorm(D) tại mỗi token khác LayerNorm(T,D) chuẩn hóa cả thời gian. Statistics của dạng sau có thể đổi representation cũ khi append token mới. Khi đó KV caching cũ cũng không còn equivalent với full recomputation theo cùng graph, dù attention mask trông đúng.
Với finite causal decoder ở eval, specification nên nêu position convention, normalization axes, dropout/mode và visibility của mọi sublayer. RoPE relative identity cần giữ base Q/K đúng; nó không chứng minh model dùng context dài tốt hoặc checkpoint conventions hoán đổi trực tiếp. [TF3](lesson:tf-block-geometry), [PE2](lesson:pe-rotary) và [KV1](lesson:kv-lifecycle) giải từng boundary.
## Parameter count, cache payload và latency trả lời ba câu hỏi
GQA giảm stored KV heads trong representation đã nêu; số query heads và một phần query–key work vẫn còn. SwiGLU width được chọn theo parameter budget không tạo theorem hơn mọi FFN. Một architecture recipe cần quality/runtime measurements theo same task/config. Khi đọc benchmark, report weights/cache/activations/temporary allocations và actual device/kernel workload riêng, tránh biến một algebraic payload ratio thành measured end-to-end speedup.

# g1-sampling
## Stopping cũng tạo ra một distribution của outputs
Cho next token từ prompt là EOS hoặc x, mỗi loại probability .5; sau x, EOS có probability .5. Nếu cap 1 newtoken, sampler có thể trả text“x” do chạm cap với probability .5. Nhưng probability của complete token path[x,EOS] dưới base model là .25. Event “API trả prefix x khi bị cap” và event “model tự kết thúc đúng x” khác nhau; không tự gắn EOS vào log rồi coi likelihood giữ nguyên.
Tương tự, stop-string removal có thể làm nhiều raw paths hiển thị cùng text. Ghi raw token IDs, completion reason, stop consumption/visibility và probability law trước khi so log-likelihood, pass@k hoặc restart behavior. [SD5](lesson:sd-constraints) và [TK3](lesson:tk-unigram) nối event mapping với tokenizer/stopping state; đây là probability accounting, không chỉ string formatting.
## Train target không nhất thiết bằng token được nhìn thấy
Một input block lengthT không tự cho T supervised targets nếu tự shift trong block rồi mất target cuối; external next token, BOS/EOS và packing convention quyết định count. Document visibility mask và loss mask cũng khác. Đọc denominator theo valid targets thực, rồi mới so token NLL/PPL giữa recipes. Teacher forcing là conditioning theo observed data prefix, không đòi prefix ấy là lời giải đúng theo một task verifier.

# rl-basics
## Task specification phải nói cả horizon và information
MDP state là sufficient information cho transition/reward law, không đơn thuần là những gì actor nhìn thấy. Với pure text generation và fixed prompt/context/reward convention, full prefix có thể là state. Với tool servers, hidden permissions, user state hoặc truncated history, observed prefix chưa tự là Markov state; dùng history/belief hoặc model POMDP như R12. Thời hạn nội tại cũng cần remaining time nếu cùng physical position nhưng tương lai còn khác.
Ví dụ từ một vị trí có hai actions: nhận 1 ngay rồi kết thúc, hoặc nhận 0 rồi bước sau nhận 2. Discounted returns là 1 và 2 γ. Đổi γ từ .9 xuống .4 làm optimal choice đảo, dù dynamics/rewards không đổi. Discount là một phần objective, không chỉ variance knob. [R16](lesson:rl-average-reward) đưa objective reward rate cho continuing tasks; không thu được nó bằng cách thếγ=1 vào mọi infinite return.
## Reward signal và learning data không loại trừ nhau
RL có thể dùng demonstrations, offline logs, learned rewards hoặc supervised auxiliaries. Điều phân biệt task RL là sequential decision objective và action-dependent data/returns trong setting đã khai báo. Một reward cao là utility theo scorer/task, chưa nhất thiết là đúng ý định người dùng. [R17](lesson:rl-constraints-risk) tách reward, expected constraints và tail risk.

# rl-value
## Value phụ thuộc policy, horizon và reward convention
Trong finite-horizon task, nên viết V_tπ(s) nếu còn bao nhiêu bước ảnh hưởng tương lai. Một action đi tới reward 2 sau hai bước có thể tốt lúc còn thời gian và vô ích khi sắp hết hạn. Dùng V(s) stationary mà bỏ time tạo state aliasing, không phải critic chỉ “hơi noisy”. Với fixed policy discounted finite MDP, Vπ thỏa linear system; optimal V* dùng nonlinear max, nên đừng thay policy giữa một phép evaluation mà vẫn gọi cùng target.
Qπ cố định first action rồi theoπ; Q* giả định optimal continuation. Advantage Aπ=Qπ−Vπ có expectation 0 khi action lấy theo chínhπ tại state đó. Một group-relative score hoặc teacher log-ratio không tự bằng task Aπ; chúng cần derivation và centering/sampling assumptions riêng. R2 là vocabulary để đọc objectives, không cho phép thay mọi coefficient thành một object toán học duy nhất.
## Khi value estimate nhỏ sai vẫn làm decision đổi
Hai actions có Q thật 1 và 1.01; estimates 1.02 và 1.00 có absolute errors rất nhỏ nhưng greedy choice sai. Ngược lại large common offset có thể giữ action ordering nhưng làm bootstrap/advantages sai nếu conventions không triệt tiêu. Theo dõi value error, action gap và held-out return riêng. R6 nối norm bounds tới greedy-policy guarantees dưới explicit assumptions.

# rl-pg
## Discount ngoài score là một phần của objective
Cho hai independent Bernoulli actions với separate logits z₀,z₁, p₀=p₁=.5, rewards r₀=a₀,r₁=2 a₁ vàγ=.5. J=E[r₀+γr₁]=1, gradients theo(z₀,z₁)là(.25,.25). Reward-to-go ở bước 1 là G₁=2 a₁; nếu nhân score₁ với G₁ mà bỏγ¹ thì thành .5 cho coordinate thứ hai. Đây là gradient của weighting khác, không phải một variance-only approximation.
Một cách viết đúng là Σ_t γ^t G_t score_t; cách khác lấy discounted occupancy với normalization hằng số theo definition. Hai cách phải map distribution/weighting. Lab cuối bài enumerate 4 joint outcomes, không train policy hoặc đo learning performance. Vớiγ=1, outer factor bằng 1 nhưng vẫn cần causal reward dependencies và masks đúng.
## Score identity không làm mất mọi parameter dependence
Environment factors không chứa actor parameters thì derivative của chúng bằng 0; chúng vẫn quyết định trajectories được sample. Nếu policy và learned environment/reward cùng share parameters và objective đạo hàm qua các modules ấy, còn direct paths. Một designed detached actor surrogate có thể hợp lý, nhưng không được gọi là full derivative chỉ từ log-prob sum. RF1/RF2 giữ graph, fixed rewards và causal action set rõ ràng.

# rl-ppo
## Cận của từng term khác bảo đảm của policy mới
Với same fixed A và r, min(rA,clip(r)A)≤rA là một pointwise inequality của surrogate terms. Nó không nói surrogate≤true deployment return, càng không nói optimizer cải thiện true return. Practical trust-region methods còn phải xử lý occupancy mismatch, estimation error và approximate optimization. Average KL trên visited states có thể nhỏ dù một rare state đổi policy lớn.
Phân biệt reference KL dùng để định nghĩa regularized reward/objective với behavior-to-current KL diagnostic của update. Một number “KL=.01” thiếu direction, state weighting và normalization thì chưa mô tả được constraint hay drift. Khi clip-active fraction cao, nguyên nhân có thể là large update, behavior log-prob mismatch, wrong transform hoặc reused/stale data; một scalar diagnostic chưa xác định nguyên nhân.
## Một diagnostic có thể đi kèm bất kỳ reward change nào
Policy mới có thể đổi unvisited actions/states qua shared parameters trong khi sampled terms đang plateau. Viết expected return claim bằng task reward và evaluation protocol, rồi dùng ratio/KL/clip statistics để chẩn đoán update. Dùng [PG1](lesson:pg-surrogate), [PG2](lesson:pg-clipping) và R14 trước khi gọi một clipped training curve là bằng chứng policy improvement.

# rl-bandits
## Cumulative regret khác best-arm recommendation
Một strategy có thể trả giá exploration lớn để xác định best arm chính xác ở cuối budget; strategy khác kiếm reward tốt sớm nhưng vẫn không phân biệt hai arms gần nhau. Cumulative pseudo-regret, simple regret của recommendation cuối và probability chọn sai arm là different objectives. Chọn metric/horizon trước khi so UCB/Thompson/ε-greedy; không đổi “best” giữa các metrics sau khi xem kết quả.
Uniform exploration với fixedε trong stationary two-arm toy có unique best arm và gapΔ sẽ tiếp tục trả exploration cost. Khi exploitation đã luôn chọn đúng, chọn uniform-random arm với probabilityε gây expected regret εΔ/2 mỗi bước. Vì vậy cumulative regret tăng tuyến tính trong regime ấy. Đây không phải theorem mọi decayingε có regret tốt; decay quá nhanh có thể bỏ sót arm tốt.
## Tracking và convergence cần clocks khác nhau
Sample-average update Q_n=Q_(n−1)+(R_n−Q_(n−1))/n dùng mọi history với weights bằng nhau. Constant-stepα tạo geometric weights và giữ ảnh hưởng initialization `(1−α)^nQ₀`; nó có thể phản ứng nhanh hơn khi mean đổi nhưng không cùng consistency claim stationary. Report reward law, count clock, prior và metric thay vì so một mean estimate đơn lẻ.

# rl-dp
## Từ value error tới greedy-policy error cần thêm một bước
Cho discounted finite MDP và `||V−V*||∞≤ε`. Nếuπ greedy theo r+γPV, chênh one-step action values do value error tối đaγε mỗi phía; optimality gap khi dùngπ trong Bellman backup củaV* không quá 2 γε. Resolvent/contraction tiếp tục cho `||V*−Vπ||∞≤2γε/(1−γ)`. Đây là worst-case bound của expected discounted reward, không là accuracy/safety guarantee ở metrics khác.
Nếu biết optimality residualδ=`||T*V−V||∞`, thayε≤δ/(1−γ)cho bound 2 γδ/(1−γ)². Cận có thể rất lỏng khiγgần 1. Nó cũng đòi exact/certified residual theo true operator; một residual nhỏ theo learned model chỉ cấp bound cho model MDP. [R15](lesson:rl-model-based) giữ model error và planning error riêng.
## Sampling backup không cùng phép đo residual exact
Một sampled transition cho unbiased Bellman-target component dưới đúng law, nhưng absolute/max trên noisy estimates không tự là unbiased norm estimate. Asynchronous sweeps cũng cần cập nhật đủ states và conditions để chuyển contraction argument thành convergence. Lưu operator, coverage và returned iterate khi đặt stopping rule; không chọn tolerance chỉ vì decimals trông nhỏ.

# rl-td
## Bootstrapping là semi-gradient update, không mặc định Bellman-error descent
Với V_w(s)=w và self-loop reward 1, γ=.9, TD residual là 1−.1 w. TD semi-gradient update cộngα(1−.1 w), giữ target cố định tại update. Nếu lấy full gradient descent của `.5[1+.9w−w]²`, step lại cộng `.1α(1−.1w)`. Cùng zero residual nhưng dynamics/scale khác. Với shared features và stochastic transitions, khác biệt còn sâu hơn scalar factor này.
Muốn tối ưu mean squared expected Bellman residual bằng sample gradients còn gặp product-of-expectations/double-sampling issue; squared sampled TD error là một objective khác. Do đó không chứng minh TD convergence bằng lời “mỗi step giảm supervised loss”. R9 có finite expected-update counterexample cho linear off-policy bootstrapping.
## Boundary conditions vẫn cần giữ khi đổi backup length
n-step/λ targets, true terminal và external truncation có bootstraps khác nhau. Nếu finite task dùngγ=1 và every episode terminates, còn cần integrability của returns cho expectation/variance claims; “chắc chắn kết thúc” chưa tự cho expected length/reward moments hữu hạn. Đây là điều kiện của estimator, không chỉ một cờ done.

# rl-control
## ε giảm về0 chưa chứng minh mọi state được thăm vô hạn
Trong một episodic toy, đến một nhánh cần hai uniform exploration actions liên tiếp, mỗi action có probabilityε_t/2 ở episode t. Xác suất thăm nhánh làε_t²/4. Chọnε_t=1/t làmΣε_tphân kỳ nhưngΣε_t²/4 hữu hạn. Số lần thăm nhánh có finite expectation nên không thể có infinite visits với probability dương trong toy law ấy. Đây là lý do GLIE là điều kiện về visitation và greediness, không chỉ dòng codeε→0.
Với learning rates, điều kiệnΣα_n=∞,Σα_n²<∞được áp theo số lần update của state–action entry đang xét. Một global counter không tự đáp ứng mọi entry nếu visitation rất lệch. Fixedαcó thể hữu ích tracking nhưng không cùng asymptotic convergence statement.
## Off-policy tabular control có cấu trúc riêng
Q-learning backup dùng max của Q tại sampled next-state; khi transition law đúng và đủ coverage, không cần nhân action-ratio chỉ để “biến target greedy”. Điều đó không cho phép mọi off-policy method bỏ ratios: evaluating a specified stochasticπ, multi-step returns và function approximation là các bài toán khác. Phải suy target theo đúng conditional expectation trước khi sao recipe giữa R8, PPO và OPE.

# rl-dqn
## Một ví dụ divergence có thể tính bằng expected update
Xét linear value V_w(s₀)=w,V_w(s₁)=2 w, reward 0,γ=.9. Target action advance luôn tới s₁. Behavior chọn advance probability .1 và reset-to-s₀ probability .9 tại cả hai states, nên stationary state probabilities(.9,.1). Action importance ratio là 10 cho advance và 0 cho reset. Expected semi-gradient TD increment là `α[.9×1×(.9×2−1)+.1×2×(.9×2−2)]w=.68αw`.
True target values đều 0 nhưng full expected update cho w_new=(1+.68 α)w; vớiα>0 vàw≠0, magnitude tăng. Ratios đã sửa action expectation mà shared feature/bootstrapping/off-policy state weighting vẫn gây vấn đề. Đây là independent two-state linear fixture, không phải DQN/Atari run hoặc Baird seven-state reproduction.
## Target network là stabilization design, không phải convergence theorem chung
Nếu chuyển target-policy stationary weighting sang s₁, cùng coefficient thành−.4; geometry của weighting đã khác. Thêm target network, replay hoặc Huber đổi dynamics và cần phân tích/đo riêng, không xóa mọi deadly-triad setting bằng tên kỹ thuật. Theo dõi true/model/operator targets và policy returns; training TD self-consistency thấp có thể đi cùng values sai.

# rl-actor-critic
## Tách baseline variance khỏi bias do bootstrap bằng conditional expectation
Một baseline state-only có thể rất sai vẫn giữ expectation của MC score term dưới cancellation assumptions. Nhưng one-step coefficient `r+γV̂(s′)−V̂(s)` còn dùng V̂(s′) phụ thuộc action thông qua next-state. Sai số ấy không còn chỉ là action-independent offset. Khi nói critic “chỉ giảm variance”, cần chỉ rõ đang dùng nó như baseline hay trong bootstrap.
Ví dụ hai actions dẫn chắc chắn tới states u,v, immediate reward 0, true future values cùng 1. Critic cho V̂(u)=2,V̂(v)=0 tạo artificial preference giữa actions qua one-step targets 2 γvà 0. Một common initial baseline không xóa chênh lệch này. Với complete-terminal MC returns, future labels thật không dùng sai số critic ở u/v theo cùng cách.
## Time scale và shared parameters là assumptions của thuật toán
Actor đổi nhanh làm target value policy của critic di chuyển; critic update nhiều hơn có thể hữu ích nhưng không tự biến estimation error thành 0. Nếu shared trunk, critic regression gradient còn có thể đổi actor distribution dù actor-score loss của một token bằng 0. Log target-policy snapshot, loss weights, actual action masks và held-out critic diagnostics thay vì coi actor/critic là hai networks độc lập theo tên.

# rl-continuous
## Squashing và action scaling đổi density theo Jacobian
Đặt u có densityp_u, a=c+d·tanh(u), d>0. Tại interior, `logp_a(a)=logp_u(u)−logd−log(1−tanh²u)` mỗi dimension; nhiều dimensions cộng log absolute Jacobian. Hằng logd có thể không đổi một fixed-αactor gradient theoθ, nhưng đổi entropy value và automatic-temperature target interpretation. Nếu d được học hoặc thay objective, dependence phải đọc lại.
Clipping a trực tiếp vào bounds khác invertible tanh transform: clipping có thể tạo point masses tại boundaries, không còn density-only formula trên toàn law. Không dùng change-of-variables formula của một bijection để score clipped Gaussian mà bỏ boundary atoms. Differential entropy còn phụ thuộc units; report action transform và entropy convention khi so SAC recipes.
## Critic pessimism và exploration là choices riêng
Minimum của hai critics không mặc định là confidence lower bound đã calibrated. Action noise của DDPG/TD3, stochastic policy của SAC và uncertainty của learned dynamics có roles khác nhau. Nếu actor khai thác một action vùng data coverage thấp, cần đánh giá model/critic error và replay law; chỉ giảm action noise không chứng minh value estimates đã đúng.

# rl-pomdp
## Memory state cần một điều kiện đủ, không chỉ đủ nhiều tokens
Một summary có cùng text cho hai histories nhưng optimal actions khác nhau chưa là sufficient information state cho task. Với belief đúng, likelihood mới update posterior; với learned recurrent hidden state, equivalence ấy là hypothesis cần kiểm qua paired histories và downstream decisions. Thêm context length có thể giữ cues tốt hơn nhưng không bảo đảm retrieval/processing thật dùng cue đó.
Trong POMDP với known model, belief update marginalizes hidden states trước khi planning. Với unknown model parameters, uncertainty về parameters có thể cần thêm vào augmented belief; policy entropy không tự mã hóa posterior ấy. Active sensing cũng cần cost/benefit theo reward tương lai: giảm entropy ở biến không ảnh hưởng quyết định có thể không đáng một tool call.
## Privileged critic phải theo information-set contract
Actor không thấy hidden state nhưng critic có thể được cấp thông tin train-time. Baseline cần conditional cancellation theo actor's action law, không được dùng descendant chứa sampled action rồi gọi “chỉ là privileged information”. RF2 có echo counterexample. Evaluation phải giữ deployment permissions/observations, tránh accidental leakage làm performance tăng mà task information đã đổi.

# rl-shaping
## Potential normalization và constraints là hai vấn đề khác
Giữ optimal ordering nhờ telescoping là statement về returns dưới cùng start/boundary conventions. Nó không chứng minh shaped gradients có cùng variance, same optimization path hoặc sample efficiency tốt hơn. Nếu learned potential refresh giữa rollout/target steps, cần versioned values để biết tổng đang telescope theo một function hay nhiều snapshots khác nhau.
Một expected-cost constraint không tương đương “thêm một penalty đủ lớn” mà không chỉ rõ multiplier và feasible policies. Ví dụ chỉ có safe reward 1/cost 0 và risky reward 3/cost .5; budget .1 cho phép episode-start mixture risky probability .2 và reward 1.4. Fixed penalty thường chọn một endpoint, không tự chọn đúng feasible mixture. [R17](lesson:rl-constraints-risk) giải Lagrangian, chance/pathwise constraints và tail-risk definitions.
## Tách reward rate khỏi tổng reward
Một continuing system có thể tối ưu reward/time thay vì discounted sum hoặc reward/episode. Thay per-token costs, stopping rule hoặc observation duration có thể đổi objective. [R16](lesson:rl-average-reward) dựng gain/differential value; đừng gọi mọi length normalization là một baseline vô hại. Report original reward, shaping và cost vector để thấy algorithm đang tối ưu cái gì.

# rl-evaluation
## Direct method và doubly robust cần assumptions khác nhau
Trong one-step finite-action setting tại một context, đặt m(a)là estimated mean reward và mπ=Σπ(a)m(a). DR observation là `mπ+(π(A)/μ(A))·(R−m(A))`. Nếu μ là true behavior, support đủ, reward law đúng và nuisance functions fixed/independent với evaluation samples, expectation residual correction bằngΣπ(r−m), nên tổng bằng target value dù m sai.
Nếu m bằng true conditional mean reward, residual conditional mean 0 nên estimator đúng với finite well-defined weights dù propensity model sai. Nếu cả hai sai, không có lời hứa. One-step derivation không tự là sequential DR formula: histories, per-decision ratios và nuisance dependencies phải được xử lý như Jiang–Li. Cross-fitting/held-out estimation giúp tách fitting và evaluation, không tạo coverage cho action chưa thấy.
## Một phép tính exact để thấy “double” không có nghĩa không thể sai
Cho μ=(.8,.2),π=(.5,.5),true mean rewards(0,2),model m=(.3,1.2). Direct value mπ=.75; true-propensity correction bằng .25 nên DR expectation 1 đúng. Dùng wrong μ̂=(.5,.5)cho expectation .67. Dùng exact reward model với wrong propensities lại cho 1 trong toy. Đây là finite expectation identity, không phải finite-sample confidence guarantee hoặc measured superiority của DR trên mọi tasks. Lab cuối bài liệt kê cases; vẫn cần đúng behavior logging, support và uncertainty units.
