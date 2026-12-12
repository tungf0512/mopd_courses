# orl-intro
## Dữ liệu cố định là một protocol, không phải tên của mọi thuật toán
Phân biệt **off-policy** với **offline**. Off-policy mô tả việc dùng dữ liệu của policy khác với policy được đánh giá/cải thiện; một online learner có replay buffer vẫn có thể off-policy. Offline đặt giới hạn thông tin: training procedure chỉ dùng dataset đã chốt. Một benchmark có thể cho rollout để báo cáo kết quả cuối, nhưng nếu dùng các rollout ấy để chọn hyperparameters, chúng đã tham gia selection và cần được tính vào protocol.

SFT và fixed-pair DPO thường là offline-data training theo nghĩa không lấy thêm samples trong bước tối ưu ấy. Điều đó chưa biến chúng thành các thuật toán offline Bellman control như CQL/IQL. Reward-model exploitation có nét chung là optimization khai thác prediction error, nhưng một reward scorer khác một bootstrapped Q-function. Giữ đúng analogy giúp chuyển kiến thức mà không chuyển nhầm định lý.

## Bài toán không nhận dạng được khi thiếu coverage
Xét bandit một state: dataset chỉ chứa action A, reward luôn 0. Hai worlds đều sinh đúng dataset này: world thứ nhất cho reward B bằng +1, world thứ hai cho B bằng −1. Không có phép tối ưu trên các rows đã quan sát giúp phân biệt hai worlds. Policy chọn B có thể tốt hoặc xấu tùy world; chọn A bỏ lỡ cơ hội trong world đầu nhưng tránh rủi ro trong world sau.

Đây là thiếu thông tin, không phải learning rate chưa đúng. Priors, smoothness, learned models hoặc domain knowledge có thể thêm assumptions để suy ngoài data, nhưng phải gọi tên chúng. Một optimistic Q ngoài support không tự có bằng chứng; một pessimistic Q cũng chưa là true value. Coverage theo empirical rows, theo population behavior và theo target-policy occupancy là ba objects khác nhau.

Với normalized discounted occupancy `dπ(s,a)=(1−γ)Σ_t γ^t Prπ(s_t=s,a_t=a)`, một density ratio `dπ/dD` chỉ hữu hạn khi target mass được reference law phủ. Dataset có nhiều rows vẫn có thể thiếu đúng một nhánh mà policy muốn dùng. Trong continuous spaces, không dùng việc một exact action chưa lặp lại làm định nghĩa duy nhất của OOD: cần population density, neighborhoods, representation hoặc uncertainty assumptions được khai báo.

## Dataset audit phải hiểu episodes và thông tin của behavior
Lưu observation/state semantics, action units/bounds, rewards, next observations, episode IDs, termination, truncation, collection-policy versions và preprocessing. Nếu logger dùng hidden information không có trong observation được lưu, conditional observed outcome theo action có thể chưa phản ánh intervention theo action. Khi ấy chỉ gọi logged observation là Markov state hoặc chỉ thêm importance weights không tự giải quyết confounding.

Một mixed-policy dataset không nhất thiết do một stationary policy duy nhất sinh ra. Ta có thể định nghĩa empirical conditional action frequencies ở states được quan sát, nhưng stitching qua histories chỉ hợp lệ khi state representation và dynamics assumptions đủ cho task. Các trajectory đi qua “cùng observation” nhưng khác hidden context không mặc định ghép được như cùng state. [R12](lesson:rl-pomdp) cung cấp cầu nối về information states.

## Termination và truncation tạo các Bellman targets khác nhau
Target một bước thường là `y=r+γ·b·V(s′)`, với bootstrap indicator b theo task semantics. True terminal của episodic task cho b=0. Một collection time limit có thể cho b=1 nếu task thực là continuing và next observation hợp lệ. Nếu horizon chính là một phần nhiệm vụ finite-horizon, time remaining cần nằm trong state/value index; không áp một quy tắc bootstrap cho mọi timeout.

Toy r=1, γ=.9, V(s′)=10: terminal target là 1; continuing timeout target là 10. Nhầm flag tạo chênh lệch 9 trước cả khi xét algorithm. Với auto-reset environments, next observation sau reset khác final observation của episode vừa kết thúc. Dataset bị concatenate mà không giữ boundaries có thể tạo một transition không tồn tại. Lab chỉ minh họa hai targets và hai indistinguishable worlds bằng constants.

## Coverage thiếu, prediction error và instability không đồng nhất
Một tabular Q chưa được cập nhật ở action B có thể giữ một số sai cố định; backups lan số đó về observed actions rồi hội tụ tới một fixed point sai. Đây chưa là numerical divergence. Ngược lại bootstrapping với function approximation có thể làm iterations tăng không giới hạn ngay cả khi nhìn thấy nhiều transitions. O5 và [R9](lesson:rl-dqn) giúp tách hai cơ chế.

Training TD loss thấp cũng chưa đảm bảo optimal policy đúng: nó đo residual trên training distribution và targets do procedure tạo. [R14](lesson:rl-evaluation) bàn direct method, importance sampling và doubly robust evaluation; coverage, nuisance estimation và selection còn có assumptions riêng. Không dùng model-based OPE hoặc ensemble agreement như một oracle khi chúng học từ cùng lỗ hổng dữ liệu.

## Evaluation và offline-to-online phải ghi thành các comparisons riêng
Split theo independent episodes, người dùng, collection runs hoặc document families phù hợp; random-split transitions có thể cho gần như cùng trajectory vào train/validation. Fit normalization trên training split. Chốt reward transforms, environment/dataset versions, initial-state law, horizon và metric. D4RL normalized scores là relative scale của benchmark; 100 không là trần toán học của mọi policy và không nên average các versions/tasks tùy ý.

Giữ baseline BC, behavior performance khi biết, và một method có complexity phù hợp. Chọn checkpoint bằng một protocol đã khai báo: OPE, held-out task signal hoặc simulator validation budget. Sau khi thêm online interaction để fine-tune, câu hỏi đã thành offline-to-online: báo offline data, online transitions, evaluation rollouts, update-to-data ratio và reset/retain optimizer/replay policy. Return curve nên tính chi phí adaptation chứ không chỉ score cuối.

## Bản đồ đọc tiếp và bài vận dụng
[O7](lesson:orl-policy-constraints) tách support restrictions khỏi density regularization; [O8](lesson:orl-model-based) hỏi learned dynamics được dùng ngoài data với evidence nào; [O9](lesson:orl-sequence-modeling) xem return-conditioned supervised learning. Các nhánh này bổ sung O2–O6, không tạo một phương pháp thắng trên mọi dataset.

Hãy viết một offline experiment card cho bandit hai worlds: logged fields, behavior support, estimand, assumptions, comparator, selection và allowed evaluation access. Gạch riêng claim suy ra từ data và claim chỉ có dưới prior. Một card tốt có thể kết luận “chưa đủ thông tin” mà vẫn hữu ích: nó chỉ ra cần thêm measurement hay đổi objective nào, thay vì che missing support bằng một score training đẹp.

# orl-bc
## BC học conditional action law nào?
Với Gaussian policy có fixed covariance, negative log-likelihood liên hệ với squared prediction error; một deterministic MSE actor đủ capacity học conditional mean. Với categorical hoặc mixture policy, nghiệm và inductive bias khác. Vì vậy “BC học trung bình” chỉ nên đọc theo loss/family, không là định luật mọi generative policy. State weighting và action-coordinate reduction cũng là một phần objective.

Ví dụ actions −1 và +1 đều hợp lệ, midpoint 0 không hợp lệ: mean regression có thể tạo action ngoài empirical support dù toàn bộ labels trong support. Một stochastic bimodal model có thể biểu diễn hai modes, nhưng không tự biết mode nào tốt hoặc states nào sẽ gặp khi triển khai. Tách approximation error, label noise, multimodality và occupancy shift trước khi đổi algorithm.

## AWR từ một optimization problem có điều kiện
Tại một fixed state, giữ behavior β và fitted score Q cố định. Tối đa `Σ_a π(a)Q(a)−T·KL(π||β)` với T>0 cho `π*(a)=β(a)exp(Q(a)/T)/Z`. Thêm một state-dependent baseline vào Q không đổi normalized conditional solution. Đó là một policy-improvement subproblem, không phải chứng minh weighted regression với neural actor tìm global return optimum của MDP.

Với β=(.8,.2), Q=(0,2), T=1, target odds của action thứ hai so thứ nhất là `.2e²/.8`. Probability action thứ hai xấp xỉ .649, khác cả behavior .2 lẫn hard-greedy 1. Nếu neural actor bị hạn chế hoặc loss dùng weights chưa normalize theo state, fitting có thể khác conditional solution lý tưởng và các states được reweight khác nhau.

Khi tính actor gradient, advantage weights từ critic/value được coi là targets cố định cho bước regression. Đạo hàm qua critic weights tạo một computation khác. Clip exponential weights có thể cần cho numerical/optimization behavior nhưng đổi objective. Hệ số T là temperature; trong công thức `exp(βA)` của O4, β là inverse temperature, không phải behavior policy β(a|s). Luôn gắn ký hiệu với vai trò.

## Đọc TD3+BC theo đúng code chính chủ
Trong implementation TD3_BC được đối chiếu, actor lấy `Q1(s,π(s))`, rồi tính `λ=α/mean(abs(Q1(s,π(s)))).detach()`. Denominator dùng **actor actions**, không phải `Q(s,a_data)`. Actor loss là `−λ mean Q1(s,π(s)) + MSE(π(s),a_data)`. Critic update vẫn có twin targets, clipped target noise và terminal mask theo TD3; đây là soft regularization, không là hard action-support constraint.

Freeze critic parameters khi cập nhật actor vẫn phải giữ đường đạo hàm từ Q về action rồi về actor. Detach λ không có nghĩa detach toàn Q. Chẳng hạn tại một scalar action x>0, Q(x)=x: nếu λ=α/x và đạo hàm qua cả ratio, λQ=α có derivative 0; nếu giữ λ cố định ở x₀, derivative của λQ theo x tại x₀ là α/x₀. Cùng forward value có thể có gradient khác.

## Scale normalization có một miền bất biến cụ thể
Nếu Q được nhân c>0, denominator khác 0, ε=0 và các đại lượng khác giữ nguyên, λ giảm c lần nên actor RL-gradient scale có thể triệt tiêu. Nếu cộng constant offset b vào Q, denominator `mean|Q+b|` đổi nhưng action gradient của Q không đổi; relative RL/BC force có thể đổi. Vì thế đây không là bất biến với mọi reward transforms, critic shifts hoặc task horizons.

Toy Q(x)=x tại x=1, α=2.5: detached RL-gradient magnitude là 2.5. Với Q(x)=x+9, magnitude thành .25. Hai critics có cùng action ranking và cùng derivative, nhưng batch normalization coefficient khác. Một ε ở denominator còn thay cả exact multiplicative invariance gần zero; nếu implementation thêm ε, ghi rõ đó là numerical policy của implementation ấy.

State normalization cũng cần contract: mean/std fit trên training observations, epsilon, constant features và cùng transform khi deployment. Action scaling đổi MSE units. Nếu mean reduction chạy trên cả batch và d action coordinates, nó khác sum-over-coordinates rồi batch mean một hệ số d. Không đổi action dimension/reduction mà mặc định cùng α giữ nguyên tradeoff.

## Return filtering có thể chọn may mắn thay vì action tốt
Bandit có safe reward .5 chắc chắn; lottery cho 1 với probability .1 và 0 với probability .9, expected reward .1. Dataset có cả hai actions. Nếu chỉ giữ episodes return 1, filtered BC sẽ chỉ thấy lottery, dù safe có expected return cao hơn. Đây là counterexample về outcome selection, không phản đối mọi filtering strategy.

Muốn đánh giá filter, tách reward correctness, stochastic dynamics, coverage và repeated-parent dependence. Một trajectory thất bại có thể chứa đoạn phục hồi tốt; gắn cùng episodic return cho mọi step là heuristic credit assignment. [O6](lesson:orl-data) phân tích khi reweight theo realized outcomes còn làm conditional transition/reward law đổi.

## DAgger cần thêm information access
DAgger thu learner-state visits và nhận expert actions ở chính những states ấy. Nó không còn strictly fixed-dataset learning. Các bounds theo horizon cần assumptions về per-step loss, regret, expert feedback và policy selection/mixing của analysis; không phải mọi learner dùng một vòng DAgger đều tự có linear regret hoặc task success guarantee.

OPD chia sẻ ý tưởng hỏi teacher trên student prefixes, nhưng token-distribution targets, policy-gradient objectives và môi trường có thể khác imitation-label protocol của DAgger. Đọc analogy như motivation, rồi kiểm theorem assumptions của đúng method. Hãy thiết kế hai comparisons riêng: offline BC dưới fixed data và imitation với thêm expert-query budget; báo số queries và chất lượng labels cùng return.

# orl-cql
## Conservative penalty là cross-entropy trên Boltzmann scores
Ở finite action set và fixed state, đặt empirical behavior weights b_a có tổng 1. Penalty `C(Q)=logΣ_a exp(Q_a)−Σ_a b_aQ_a` bằng `H(b)+KL(b||softmax(Q))`. Vì vậy gradient là softmax(Q)−b: nó không đọc một nhãn OOD có sẵn, mà so phân phối Boltzmann của scores với empirical action frequencies.

Nếu một observed action được đánh giá rất cao so tần suất của nó, penalty cũng có thể kéo nó xuống; action data không được bảo đảm tăng ở mọi bước. Cộng cùng constant vào mọi Q không đổi C(Q), nên penalty đơn độc không xác định absolute value scale. Bellman term, targets và parameterization cùng quyết định giá trị cuối. Entropy constant không biến CQL thành behavior cloning của actor.

## Một objective có thể không có finite minimizer cho unseen scores
Lấy b=(.5,.5,0), Q=(0,0,−K). Khi K tăng, penalty là `log(2+exp(−K))`, tiến về log 2. Gradient theo Q của action thứ ba vẫn dương ở mọi finite K, nên minimizing penalty tiếp tục kéo score ấy xuống. Nếu Bellman error chỉ supervise hai data actions và mỗi action có coordinate độc lập, coordinate OOD có thể không có finite optimum.

Một finite-step optimizer có thể báo Q ngoài data khoảng −4 hoặc −6; đó là điểm sau số steps và learning rate cụ thể, không là nghiệm analytic hoặc calibration certificate. Neural parameter sharing, regularizers và practical clipping đổi geometry nữa. Dùng toy để hiểu gradient directions; không suy CQL luôn hội tụ tới một tabular conservative fixed point trong mọi objective variant.

## Semi-gradient target và actor movement phải được tách
Trong fitted evaluation, target thường là `y=r+γ b Eπ[Q_target(s′,a′)]` được giữ cố định cho bước critic. Đạo hàm qua target tạo residual-gradient problem khác; [R7](lesson:rl-td) bàn thêm double-sampling và estimation. Nếu actor cũng đổi mỗi vòng, policy được đánh giá đã khác fixed π của một theorem.

Một proof cho expected value lower bound không tự chuyển thành pointwise bound, confidence interval hay deployment safety. CQL-H, fixed-μ evaluation, SAC-style entropy terms và adaptive Lagrange coefficient là các choices liên quan nhưng không đồng nhất. Khi báo result, ghi variant, action proposals, target/reduction, reward scale, actor update và selection protocol thay vì chỉ ghi “CQL, α=...”.

## Action liên tục cần một base measure và proposal law
Với continuous actions, log-sum-exp trở thành một log-integral theo measure đã chọn. Trên bounded action domain, `Z=∫ exp(Q(a)/T) da`. Nếu sample a_k từ density q có support đủ, một estimator cho Z là `K⁻¹Σ_k exp(Q(a_k)/T)/q(a_k)`. Density correction và sample-count normalization là thành phần của estimator, không phải tùy chọn trình bày.

Toy Q(a)=0 trên interval dài 2, proposal uniform q=.5 và T=1: mỗi importance contribution bằng 2, nên Z=2 và log Z=log 2. Nếu chỉ dùng mean exp(Q), ta được 1 và log 1=0. Chênh lệch constant có thể không đổi fixed-α critic gradient, nhưng có thể đổi target gap trong một adaptive Lagrangian objective. Khi Q không constant, bỏ proposal correction còn có thể đổi cả gradient theo parameters.

Log của một unbiased Z estimator không tự unbiased cho log Z; Jensen cho hướng bias khi integrability conditions giữ. Với nhiều proposal distributions, phải giải thích mixture density hoặc weighting rule thật, cùng support và variance. Không gọi một handful candidate actions là exact integral trên mọi actions hoặc dùng theorem exact operator để bảo đảm một finite-sample approximation tùy ý.

## α, temperature và reward scale có các units riêng
TD squared error scale khác regularizer tuyến tính theo Q. Nếu scale Q và targets c lần, TD term scale c²; để một temperature-form penalty đồng thời scale c lần phải đổi cả T tương ứng. Fixed-temperature logsumexp không đơn giản homogeneous theo Q. Vì thế không có quy tắc universal giữ α khi đổi rewards, action units hoặc number of proposals.

Lagrangian implementation còn cần target gap, multiplier sign, projection và update timescale. “Constraint satisfied” trên noisy minibatches không chứng minh target-policy return hoặc safety. α lớn có thể làm critic/policy thay rất nhiều; density-shaped penalty không mặc định biến actor thành chính behavior policy. Chọn α bằng protocol có held-out evidence, không bằng việc training gap nhìn nhỏ nhất.

## Cal-QL và chuyển tiếp online: nêu đúng claim
Cal-QL nghiên cứu calibrated conservative initialization để giảm các vấn đề lúc online fine-tuning trong setting của tác giả. Nó không hứa return không bao giờ tụt khi đổi dataset, collector hoặc optimizer. Cần so online learning curves ở matched interaction budget, với policy-init, replay mixing và evaluation access rõ như O1.

Bài vận dụng: dựng một report gồm Bellman fit trên held-out rows, conservative gap, Q scale, action proposals và task/OPE evidence độc lập với tuning. Chỉ ra một trường hợp penalty giảm nhưng policy quality chưa được xác định. Lab chỉ tính discrete gradients, shift invariance, limiting penalty và constant-Q integral; không chạy CQL training hoặc tái lập kết quả benchmark.

# orl-iql
## Ba losses, ba paths đạo hàm và một thứ tự tính
Viết tách `L_V=E_D[ρτ(Q_target(s,a)−V(s))]`, `L_Q=E_D[(Q(s,a)−stopgrad(r+γ b V(s′)))²]` và `L_π=E_D[w(s,a)(−logπ(a|s))]`. Trong bước V, Q dùng như fixed target; trong bước Q, bootstrap target được giữ cố định; trong bước actor, fitted advantages/weights được detach. Mạng nào có target copy, dùng twin critics ra sao và thứ tự updates phải được đọc theo implementation.

Các equations lý tưởng không đòi chính xác chỉ hai physical networks trong mọi implementation: có Q/V/actor và có thể có twin Q hoặc target Q copies. Khả năng value fitting không query sampled actor actions không có nghĩa bỏ bootstrapping. V(s′) vẫn là learned prediction, state s′ vẫn cần coverage và masks đúng. Policy extraction không tự có hard constraint trên empirical action set.

## Vì sao thứ tự mean và expectile quan trọng trong stochastic dynamics
Hãy xét một state với hai actions. Safe cho reward .5 chắc chắn. Lottery cho reward 1 với probability .1, reward 0 với probability .9. True expected Q là (.5,.1), nên upper expectile theo hai action values có xu hướng ưu tiên safe. Nếu thay bằng upper expectile trực tiếp của realized rewards của lottery, τ=.9 cho nghiệm .5: `.9·.1·(1−m)=.1·.9·m`.

τ=.99 còn cho lottery expectile `(.99·.1)/(.99·.1+.01·.9)=11/12≈.9167`, dù expected return vẫn .1. Lấy max/upper statistic trước khi average transition noise đã biến risk-neutral action quality thành preference cho lucky outcomes. IQL tách Q TD fitting bằng squared error khỏi expectile theo action-values để tránh đánh đồng hai expectations trong derivation; practical approximation/error vẫn cần kiểm.

## High expectile không là immune-to-outliers estimator
Ở một fixed finite set với positive masses, scalar expectile nằm trong min/max của values và tiến về max khi τ→1. Điều đó không áp một global box constraint lên neural V(s) ở mọi unseen state; population law không bounded cũng không có finite maximum để tiến tới. Expectile dùng squared residuals nên một outlier lớn vẫn có influence đáng kể.

Với hai equally likely values 0 và M, τ=.8 cho expectile .8M. Tăng M từ 2 lên 200 kéo estimate từ 1.6 lên 160, không có cơ chế tự biết outlier ấy là lỗi. “Không trực tiếp lấy max” khác “không bị noise chi phối”. Chọn τ xét critic accuracy, counts, reward noise và task metrics, không chỉ muốn V cao hơn.

## τ và actor temperature điều khiển hai việc khác nhau
τ thay statistic của conditional Q law mà V cố khớp; actor coefficient κ trong `w=exp(κ(Q−V))` thay concentration của regression weights. Với action Q values 0 và 2, actor odds ratio e² khi κ=1 không đổi nếu trừ cùng V tại state đó. Nhưng baseline V ảnh hưởng unnormalized weight mass giữa states, và clamp có thể làm relative action weights đổi.

Ví dụ V=1.6, κ=1, cap=1: ideal weights là (e⁻¹·⁶,e⁰·⁴); sau cap thành (e⁻¹·⁶,1), nên ratio từ e² xuống e¹·⁶. Với V=0 và cùng cap, weights của cả hai actions thành 1, mất preference. Đó là một clipped practical objective, không còn conditional exponential tilt giữ nguyên mọi tính chất của ideal solution.

τ=.5 cũng chưa khiến toàn algorithm thành BC: V có mean-style statistic nhưng actor vẫn advantage-weighted khi κ>0 và critic vẫn bootstraps. Ngược lại κ=0 cho uniform regression weights, nhưng value training có thể vẫn dùng high expectile. Cần một ablation tách hai knobs nếu muốn biết gain đến từ value learning hay extraction.

## Support bị thiếu không được chữa bằng in-sample labels
Nếu dataset tại mỗi state có một action do deterministic logger, action comparison cần generalization hoặc assumptions bổ sung. Trong continuous observations, gần như mọi state vector có thể unique; “max trong những actions đã thấy tại đúng state” là một idealized conditional-distribution statement, không phải algorithm literally nhóm hàng theo exact state rồi chọn max.

Một learned Gaussian actor có positive density ngoài regions được quan sát; even mean action có thể nằm giữa modes. IQL cũng có thể gặp OOD states qua occupancy của policy mới. Vì vậy đánh giá state/action distances, held-out Q residuals và actual task return vẫn hữu ích, nhưng mỗi metric cần scope; không một metric nào tự certify coverage hoặc safe deployment.

## Stitching và offline-to-online cần protocol thật
Dynamic programming có thể truyền giá trị qua shared Markov states để tận dụng các fragments, ngay cả khi không có một logged trajectory thực hiện toàn best route. State aliasing hoặc hidden behavior information có thể làm cách ghép ấy sai. Nếu AntMaze gains được paper report, đó là empirical evidence của benchmark/recipe, không là proof mọi IQL run đều stitch được mọi route.

Để chuyển online, ghi initial actor/critic/V, replay source proportions, collection policy, bootstrap masks và update budget. Một method có empirical fine-tuning tốt vẫn có thể chịu distribution shift hoặc reward scaling khác. Lab minh họa expectile, transition-noise counterexample và clipping arithmetic bằng finite laws, không estimate IQL accuracy trên D4RL hay một environment mới.

# orl-seem
## Từ một TD update tới một linearized error system
Cho dữ liệu inputs X và bootstrap inputs X*, đặt δ=r+γQ(X*)−Q(X). Với squared loss chia hai và semi-gradient update, `Δθ≈η Φ(X)ᵀδ` theo quy ước rows là gradient features. Khi linearize với X* và features tạm giữ cố định, `Δδ≈η(γ K(X*,X)−K(X,X))δ`. Factor batch/reduction có thể được hấp thụ vào learning rate theo convention.

Cross-kernel K(X*,X) nhìn chung không đối xứng, dù K(X,X) là Gram matrix đối xứng positive-semidefinite. Vì thế spectrum của generator A có thể complex. Dùng **phần thực lớn nhất của eigenvalues** khi nói continuous-time local growth, thay vì giả định “trị riêng lớn nhất” có một natural real ordering cho mọi A. Đây là phép tuyến tính hóa để học cơ chế; full SEEM theory còn có assumptions riêng.

## Kiểm discrete-time stability trước khi diễn giải dấu
Với frozen A và iteration `δ_next=(I+ηA)δ`, asymptotic stability của mọi initial errors cần spectral radius của update matrix nhỏ hơn 1. Dấu âm của real parts của A chỉ hỗ trợ small-step/continuous-time reasoning, không đủ cho learning rate tùy ý. Một eigenvalue A=−3 và η=1 tạo multiplier −2, nên error oscillates và tăng magnitude mặc dù generator âm.

Ngược lại một scalar error update multiplier 1 với zero forcing giữ nguyên error, chưa tự divergent. Trong toy q-update `q_next=q+η(r+(s−1)q)`, s=1 và r=1 tạo tăng tuyến tính vì có constant forcing; với r=0 thì q giữ nguyên. Equality/boundary cases cần được đọc theo đúng state variable và forcing, không gắn mọi zero eigenvalue thành exploding Q.

## Nonnormal systems có thể tăng tạm thời mà vẫn ổn định
Lấy `A=((-1,10),(0,-1))`, η=.1, nên M=I+ηA có diagonal .9 và off-diagonal 1. Hai eigenvalues đều .9, nhưng δ₀=(0,1) cho δ₁=(1,.9), norm từ 1 lên √1.81. Với n≥1, `δ_n=(n·.9^(n−1),.9^n)` cuối cùng vẫn tiến về 0.

Một đoạn Q/TD-error curve tăng không tự chứng minh asymptotic divergence; cũng không nên bỏ qua transient amplification vì nó có thể đẩy nonlinear system ra khỏi local region. Hãy phân biệt spectral diagnostic, norm growth trong finite window và task performance. Lab tính matrix multiplier và first-step norm bằng supplied constants, không fit NTK hoặc đo SEEM trên neural critic.

## Đọc SEEM theorem theo đúng setting của nguồn
SEEM paper phân tích Q-iteration trong một setting không có policy constraints và EMA target networks ở phần lý thuyết chính. Các assumptions về stabilized policy actions, normalized kernel direction và small SGD steps giúp nối local system tới kết luận của analysis. Adam/SGD growth-rate statements còn phụ thuộc architecture/parameter-dynamics assumptions; không chuyển thành dự đoán crashing step cho một arbitrary PPO critic.

SEEM là một mechanism/diagnostic contribution trong lịch sử nghiên cứu deadly triad, không phải tuyên bố trước đó chưa từng có lý thuyết về off-policy divergence. [R9](lesson:rl-dqn) có finite linear counterexample; [R7](lesson:rl-td) phân biệt semi-gradient và residual gradients. Một positive estimated score trong finite batch cũng có estimation error; một nonpositive score không chứng nhận mọi nguồn instability đã được loại.

## LayerNorm chuẩn hóa một vector, không chặn toàn model mãi mãi
Với z_i=(x_i−mean(x))/√(variance(x)+ε), dùng cùng population variance qua d coordinates, `||z||²=d·variance/(variance+ε)≤d`. Nếu thêm learned affine parameters g,b, có `||g⊙z+b||≤||g||∞√d+||b||`. Bound này có điều kiện trên g,b; các parameters ấy và downstream head không tự bị chặn trong training.

Bởi vậy normalized hidden activations chưa chứng minh Q bounded, gradients bounded hoặc SEEM luôn âm. Jacobian còn phụ thuộc variance/ε và affine scales. LayerNorm thay representation/update geometry, có thể giúp theo experiments của nguồn, nhưng không tạo missing transition evidence hoặc bảo đảm critic không bias. Đọc [NM1–NM3](lesson:nm-statistics) để nối axes, state và normalization derivatives.

## Một diagnosis card thay cho một universal cure
Ghi Q/target/TD-error scale, norms, action/state coverage, feature/kernel diagnostics nếu khả thi, target-update cadence và learning rate. So controls giữ data, reward transforms và optimizer/reduction cố định; kiểm LayerNorm placement/affine policy và target-network behavior. Return và calibration trên held-out tasks là measurements riêng với “không NaN”.

Nếu thấy training ổn định hơn, report evidence cho setting ấy. Nếu muốn liên hệ sang LLM PPO, nêu critic target/value loss, shared backbone và token/sequence reductions trước; chưa có từ khóa NTK nào cho phép bỏ qua chúng. Bài vận dụng là phân loại ba curves: wrong fixed point, transient growth, asymptotic instability; ghi phép đo nào có thể phân biệt và phép đo nào chưa đủ.

# orl-data
## Từ joint resampling law tới prioritized behavior
Cho data law p(s,a,r,s′), reweight bằng w(s,a)>0 rồi normalize: `q(s,a,r,s′)=p(s,a,r,s′)w(s,a)/E_p[w]`. Conditional action law thành `β_w(a|s)=β(a|s)w(s,a)/E_β[w|s]`. Nhưng state marginal cũng đổi theo E[w|s]; không tự bằng occupancy sinh khi deploy β_w trong original MDP. Dataset resampling và policy rollout là hai sampling processes khác nhau.

Nếu w phụ thuộc realized reward, next state hoặc cả trajectory outcome, conditional law q(r,s′|s,a) còn có thể khác p(r,s′|s,a). Resampling vẫn chỉ lấy observed rows, nhưng một critic fit dưới q có thể học outcome-selected targets. Đây là lý do phải phân tích sampler nào đi vào loss nào; câu “không sinh row mới” không đủ để kết luận giữ original Bellman operator.

## Một conditional-outcome counterexample
Một action cho reward +1 hoặc −1 với probabilities .5/.5, nên expected reward bằng 0. Nếu gán weight 9 cho outcome +1 và 1 cho outcome −1, resampled conditional reward có probabilities .9/.1 và mean .8. Không action mới nào được tạo, nhưng reward statistic mà uniform MSE fit trên prioritized rows thấy đã đổi.

Nếu dùng importance correction p/q đúng vào loss ấy, expectation quay về original p, đồng thời mất đúng tác dụng tilt mà ta đang chủ đích muốn ở các losses khác. Một multi-loss pipeline có thể dùng uniform critic data và prioritized actor data; đó là một design cần kiểm, không phải quy tắc universal mọi offline algorithm đều phải dùng cùng sampler policy.

## Vì sao monotonic true-advantage priorities có thể cải thiện behavior
Tại fixed state, A=Aβ(s,a) có Eβ[A]=0. Nếu w(A) không âm, nondecreasing và Eβ[w]>0, prioritized policy có `E_βw[A]=Eβ[wA]/Eβ[w]=Covβ(w(A),A)/Eβ[w]≥0`. Covariance không âm vì với independent A,A′, `2Cov=E[(w(A)−w(A′))(A−A′)]≥0`.

Kết hợp performance-difference identity trong original Markov task cho weak policy improvement khi các assumptions/integrability và conditional policy định nghĩa được ở states cần xét. Strict improvement còn cần positive mass ở states/actions tạo positive expected advantage, không chỉ một unreachable state có action values khác nhau. Điều này nói về ideal prioritized behavior, chưa nói một constrained neural learner nhất thiết fit được policy ấy hoặc đạt return cao hơn.

Toy equally likely actions có true advantages −1,+1, weights 1,3. New policy probabilities (.25,.75), expected old-policy advantage .5. Nếu estimated advantages bị đảo, weights 3,1 cho expected true advantage −.5. Confidence vào estimated ordering là một assumption có thể sai; normalized training returns cao không tự xác nhận ordering ấy.

## ReD, ODPR và tên OPER phải được gắn với phiên bản
ReD là Return-based Data Rebalance trong paper 2022. Bài ODPR ở arXiv:2306.05412v3 mô tả decoupled prioritized resampling và các variants A/R. Metadata/abstract v4 dùng tên OPER và liên kết repository sail-sg/OPER, trong khi HTML body còn có các headings ODPR. Khóa học ghi version/scope khi tham chiếu, không tự coi mọi tên/file là cùng một released implementation.

Trong phần method được đối chiếu, priority theo true advantage là theoretical construction; fitted value/one-step TD và episodic return là practical proxies. Một TD score sample không phải exact expected advantage. Discount, termination, reward normalization và fitted-value policy cần nhất quán; nếu công thức in một chỗ lược γ, phải kiểm convention/code thay vì chép nó như identity cho mọi task.

Trong Eq.8 của v3, ODPR-R dùng priority proportional với `(G−Gmin)/(Gmax−Gmin)+p_base`; toy trước đó của bài dùng shifted return mũ β để minh họa concentration, không chép đúng source recipe. Rescaling return mà giữ một unnormalized floor có thể đổi probabilities. Nếu Gmax=Gmin, implementation phải có equal-return fallback được khai báo thay vì chia zero.

## Uniform trajectories, uniform transitions và priority floors
Hai trajectories lengths 1 và 9: uniform-over-transitions cho tổng trajectory masses (.1,.9); uniform-over-trajectories rồi uniform step trong mỗi trajectory cho masses (.5,.5). Với return weights khác nhau, effective objective tiếp tục đổi. Báo đơn vị lấy mẫu, episodic versus return-to-go score, finite-budget draw law và per-loss reduction.

Positive floors giữ theoretical row support nhưng vẫn có thể cho rare rows gần như không bao giờ được sampled trong một run hữu hạn. Zero weights/filtering có thể xóa support. Weight ESS `(Σw)²/Σw²` là concentration statistic theo các units đã chọn, không là số independent trajectories hoặc chứng nhận task coverage. Repeating một episode nhiều lần không thêm independent evidence từ environment.

## Một data-ablation card nối sang LLM đúng phạm vi
Giữ dataset split, model init, budgets và evaluator; thay priority law hoặc per-loss sampler có chủ đích. Report actual consumed source/trajectory shares, discarded mass, diversity, conditional outcome distortions, ESS convention và held-out task metrics. Để attribution rõ, không cùng lúc thay filter, actor loss, critic targets và reward extraction mà gọi gain là riêng của rebalancing.

Trong LLM, prompt mixing, reward filtering và token/example reductions cũng thay distributions. Nhưng theorem về behavior policy trong an MDP không tự bảo đảm SFT/domain transfer tốt hơn. [MT2](lesson:mt-data-mixtures) và [PG5](lesson:pg-weighting) nối accounting; [TM2](lesson:tm-selection-bias) nối selection. Lab chỉ tính finite sampling laws và true/estimated-advantage counterexample; không resample dataset thật hoặc chạy ODPR/OPER training.
