# orl-policy-constraints
## Vì sao cần một bài riêng về policy constraints?
O2 có BC/TD3+BC, nhưng likelihood regularization và action-support restriction là hai lựa chọn khác nhau. BC cố fit conditional behavior law theo loss/model family; TD3+BC thêm một soft action-distance penalty; batch-constrained methods hạn chế candidate actions cho backup hoặc policy improvement. Chúng có thể dùng cùng dataset mà giải các optimization problems khác nhau.

Mục tiêu của bài là hiểu feasible policy set trước khi đọc tên BCQ, BEAR hoặc một divergence. Hãy hỏi constraint đặt tại states nào, so với behavior nào, hard hay soft, và có được enforced khi deployment không. Một sampler train trên data actions không tự biến policy neural thành một lookup table chỉ trả observed actions.

## Một finite example tách support khỏi density
Tại một state, behavior probabilities là (.9,.1,0), fitted Q=(0,1,100). Nếu maximize trên mọi actions, learner chọn action thứ ba vì số 100 chưa có bằng chứng. Nếu permitted set là hai actions đầu, greedy choice là action thứ hai, score 1. Nếu bắt chước density của behavior đúng hoàn toàn, expected score chỉ .1.

Đây là lý do một support restriction có thể cho cải thiện so behavior mà không phải fit đúng mọi tần suất cũ. Nhưng diễn giải “cải thiện return” còn cần Q ở permitted actions đủ đúng và assumptions về transitions/occupancy. Khi r=0, γ=.9, next-state backups trong toy là .9 với restricted max so 90 với full max; đây là arithmetic của supplied scores, không là measured environment performance.

## Restricted Bellman operator giải một control problem hẹp hơn
Với permitted action set A_D(s) nonempty ở mọi relevant state, define `T_D Q(s,a)=r(s,a)+γ E_P[max_{a′∈A_D(s′)}Q(s′,a′)]`. Nếu γ<1, rewards bounded và exact operator trên proper function space, max là nonexpansive nên T_D là γ-contraction theo sup norm. Fixed point là optimum của restricted control problem theo specified sets.

Điều này không chứng minh learned empirical operator gần true operator. Dataset có thể thiếu transition outcomes dù action được phép, và fitted Q class có approximation error. Mở rộng permitted sets giảm restriction bias nhưng có thể tăng estimation/coverage error; thu hẹp sets quá mạnh có thể loại action tốt. Một convergence statement cho exact restricted operator khác một guarantee cho neural BCQ/BEAR training.

## KL direction có thể quyết định có cấm unseen mass không
Lấy behavior β=(1,0), candidate policy π=(.5,.5). `KL(β||π)=log 2` hữu hạn dù π gán nửa mass cho unseen action. Ngược lại `KL(π||β)=∞` vì target policy có positive mass nơi β bằng 0. Finite reverse direction theo convention ấy có thể enforce absolute continuity trong ideal exact-law formulation; không tự enforce empirical-neighborhood coverage của finite data.

Nêu luôn thứ tự distributions thay vì chỉ nói forward/reverse, vì conventions giữa papers có thể khác. Với estimated Gaussian behavior có density dương trên toàn real action space, formal support là toàn không gian; finite KL không nói mọi region đều có nhiều data. Model misspecification và tiny tail density làm “gần behavior” theo một measure khác với “được evidence phủ tốt”.

## BCQ: sinh candidates gần data rồi cải thiện có giới hạn
Continuous-control BCQ trong paper dùng conditional generative model cho actions và bounded perturbation để tìm candidates có Q cao. Critic/target construction còn có twin-Q và candidate selection details. Đây là cách approximate một batch-constrained decision rule, không là enumerate đúng population support hoặc một proof mọi generated candidate có trong original dataset.

Generative model có thể bỏ modes, sinh interpolations không tốt hoặc sai ở unseen states. Perturbation bound là khoảng cách theo action coordinates, không là performance bound. Với data actions −1,+1, một generator/mean hoặc perturbation có thể cho midpoint 0: geometry và task semantics cần được kiểm riêng. Kích thước candidate set còn thay optimization/search compute và probability khám phá rare modes.

## BEAR: distribution-constrained backups và MMD surrogate
BEAR nghiên cứu hạn chế policy distribution để kiểm bootstrapping error và concentrability; practical method dùng sample-based MMD constraint với behavior samples. MMD là một discrepancy xác định bởi kernel. Nó cần kernel/bandwidth, sample estimator, threshold và actor update protocol; không nên gọi một small finite-sample MMD là exact support-membership test.

Để thấy giới hạn, lấy β=δ₀ và π=(1−ε)δ₀+εδ_L với L rất xa. Với RBF kernel chuẩn hóa k(x,x)=1, squared population MMD là `2ε²(1−k(0,L))`. Khi k gần 0 và ε=.01, MMD² gần .0002: discrepancy nhỏ vẫn cho một ít action mass rất xa data. Độ nguy hiểm của mass ấy tùy task/horizon; constraint không tự là safety certificate.

## Behavior estimation và state weighting không thể bị bỏ qua
Behavior policy có thể không được log dưới dạng action probabilities; fitting một density model thêm estimation error. Trong discrete actions, zero empirical counts không nhất thiết là zero population probability; trong continuous actions, exact point masses thường là model hóa không phù hợp. Nêu data support notion và uncertainty, thay vì dùng từ OOD như một binary label tự biết.

Một constraint averaged dưới dataset states có thể bỏ lỡ states policy mới gặp. Bounded action discrepancy tại observed states không tự khống chế future state occupancy nếu dynamics nhạy hoặc coverage thiếu. Nếu task partially observed, conditioning chỉ trên observation có thể trộn behaviors có hidden information. O1 và R12 giúp kiểm hai lớp assumptions này trước khi chọn distance metric.

## Average constraint không phải per-state constraint
Giả sử dataset state frequencies là (.99,.01), local discrepancy scores là (0,10). Average dưới data chỉ .1; rare state vẫn có discrepancy 10. Nếu learned policy occupancy chuyển thành (.5,.5), cùng local scores có mean 5. Đây là supplied weighting example, không phải một dynamics construction, nhưng nó cho thấy cần assumption nào để chuyển average-data claim sang target occupancy.

Một thuật toán có thể dùng statewise thresholds, worst-case bounds hoặc average penalties, mỗi cách có cost/feasible set khác. Đừng đọc một scalar validation KL/MMD nhỏ thành mọi state đều gần behavior. Counts, rare-state slices và density-ratio assumptions cần được report để người đọc biết guarantee hoặc diagnostic đang xét population nào.

## Ghép constraints với pessimism và đánh giá
Policy constraint, critic conservatism và model uncertainty penalty có thể kết hợp, nhưng mỗi thứ đổi objective/feasible set/cost. Không suy “càng nhiều constraints càng chắc”: overly restrictive policy có thể không cải thiện, còn finite penalties có thể vẫn cho violations. So BC, constrained improvement và unconstrained baseline ở cùng data/evaluation budget để hiểu tradeoff.

Lab tính support/density choices, hai KL directions và finite MMD example. Bài vận dụng là viết constraint card: reference law, action/state support definition, estimator, enforcement, budget và failure case. Ghi rõ đâu là exact finite algebra, đâu là learned approximation cần empirical evidence. Đó là nền để đọc BCQ/BEAR theo đúng method thay vì coi chúng chỉ là “thêm BC loss”.

# orl-model-based
## Learned model đổi nguồn kinh nghiệm dùng để tối ưu
Model-based offline RL học dynamics/reward từ fixed data rồi dùng model để planning hoặc tạo synthetic transitions. Training chưa thu thêm real interactions, nên vẫn có thể thuộc offline protocol. Synthetic rollouts là computations dựa trên assumptions của learned model, không phải independent observations từ environment. Chúng có thể mở rộng policy search đồng thời mở thêm cơ hội khai thác model error.

[R15](lesson:rl-model-based) giải model/critic/planning roles. Ở đây câu hỏi riêng là: model được tin ở regions nào khi không có online feedback sửa sai? Một low prediction loss trên held-out behavior transitions chưa chứng minh model chính xác dưới policy khác. Chọn validation splits và evaluate policy return là measurements liên quan nhưng khác nhau.

## Model exploitation có thể xảy ra ngay với một bước
Hai actions A,B dẫn tới good state có terminal value 10 hoặc bad state value 0. True good probabilities là (.6,.1), model predicts (.6,.9). Expected true values là (6,1), model values là (6,9). Planning chính xác trong model chọn B, dù A tốt hơn trong environment thật.

Đây là finite example với supplied true/model laws, không phải output của một trained ensemble. Nó cho thấy optimizer mạnh hơn có thể khai thác một model sai tốt hơn. Giảm planning residual trong cùng model không xác nhận dynamics đúng. Đổi reward penalty hoặc rollout horizon phải được đánh giá bằng task/data evidence phù hợp, không bằng model return đơn độc.

## Một error bound phải liên quan tới value của policy
Sai số có ích cho control là chênh lệch `E_P[V(s′)]−E_model[V(s′)]` trên states/actions policy dùng. Small mean-state error không đủ khi V nonlinear; predicting mean next state khác integrating V qua stochastic dynamics. Với V bounded trong một range có span S, absolute expectation difference không quá `S·TV(P,P_hat)` theo convention TV bằng nửa L1.

Trong toy span 10, actual TV errors của A,B là (0,.8). Nếu oracle cung cấp valid upper bounds ấy, subtracting 10×error khỏi model values cho (6,1), là lower estimates đúng trong example. Nếu chỉ có proxy errors (.05,.05), penalized values thành (5.5,8.5), vẫn chọn B. Một uncertainty score chỉ trở thành error bound khi có assumptions/calibration/support evidence tương ứng.

## MOPO và MOReL là hai cách xây pessimistic surrogate
MOPO nghiên cứu policy optimization trong learned MDP với uncertainty-related reward penalty; theory liên hệ dynamics discrepancy, value-function class và performance difference. Practical ensemble-based uncertainty là một implementation choice cần kiểm, không tự thỏa mọi premise của theorem. Penalty coefficient và rollout region quyết định conservative surrogate mà planner tối ưu.

MOReL xây pessimistic MDP với known/unknown regions, dùng một unknown detector và unfavorable absorbing behavior để hạn chế model exploitation. Unknown threshold/detector có errors; “known” là nhãn theo model/procedure, không là ground truth coverage oracle. Hai cách đều hỏi cách sử dụng model với limits, chứ không làm biến mất missing information của fixed data.

## Ensemble agreement không xác nhận model đúng
Hai models đều dự đoán good probability .9 cho B cho disagreement bằng 0, trong khi true probability có thể .1. Shared architecture, training corpus hoặc optimization có thể cho shared bias. Disagreement đo variation giữa members theo procedure; nó chưa là confidence interval bao phủ true dynamics.

Held-out likelihood, residual distribution, calibration checks và OOD slices giúp đánh giá model trong các populations đã đo. Nếu evaluation population vẫn gần behavior law, report limitation cho learned-policy rollouts ngoài vùng ấy. Trường hợp không đủ data để validate một region là evidence gap, không là một lý do tự set uncertainty bằng 0.

## Rollout horizon điều khiển error accumulation và compute
Nếu tại mỗi step có một uniform bound ε cho conditional transition-TV error trên matched histories, coupling/union argument cho probability path mismatch tới H steps không quá min(1,Hε). Đây là bound theo supplied assumptions, không là một estimated error rate từ ensemble disagreement. Horizon dài có thể làm trajectory law xa dù one-step errors nhỏ.

Short model rollouts từ dataset states có thể giảm exposure tới extrapolated states nhưng cũng đổi planning/training distribution và compute. Số simulated transitions không thay số unique real transitions trong report. Ghi seed-state law, rollout length, model update cadence, uncertainty penalty và ratio real/synthetic samples đi vào critic/actor losses.

## Reward model error, termination và representation cũng thuộc model contract
Một dynamics predictor đúng state nhưng reward scorer sai vẫn có thể tạo policy xấu. Termination prediction sai có thể sinh bootstrap qua một true terminal hoặc kết thúc sớm trước delayed reward. Partial observability còn yêu cầu history/belief representation phù hợp; low observation reconstruction loss chưa chứng minh learned latent đủ cho control.

Nếu model được dùng để tạo synthetic data, preserve episode boundaries và provenance để không trộn simulated labels thành logged environment evidence. Reward transforms, discount và simulator clocks cần khớp task. Kiến thức ở O1 về time limits và confounding vẫn áp dụng; thêm một world model không tự biến observations thành Markov state hoặc remove hidden behavior information.

## Prediction MSE và control-relevant error có thể xếp models khác nhau
Trong một deterministic next-state toy, true state là (x,z)=(1,0) và terminal value V(x,z)=x. Model A predicts (1,10), model B predicts (0,0). Squared Euclidean errors là 100 và 1, nhưng value expectation errors là 0 và 1. Metric dự đoán tổng thể thích B, trong khi control-relevant value ở đây chính xác hơn dưới A.

Điều đó không khuyên bỏ prediction validation: nó yêu cầu nói error metric liên hệ tới function class/value task nào. Nếu V chưa biết hoặc latent representation học cùng policy, việc xác nhận relation ấy khó hơn toy. Coordinate normalization và uncertainty-score units cũng có thể đổi rankings/penalty strength; ghi chúng trong model card thay vì chỉ report một scalar validation MSE.

## Chọn checkpoint và offline-to-online theo evidence nào?
So model-free baseline với model-based variant ở cùng allowed information, data và resource budgets. Nếu model fitting/search tốn thêm compute, ghi riêng; nếu có online validation rollouts thì tính chúng vào selection protocol. Model return cao chỉ là surrogate score. OPE dùng model có thể hữu ích nhưng cũng thừa hưởng bias; cần đánh giá assumptions thay vì coi hai scores từ cùng model là independent corroboration.

Khi cho phép thêm real data để fine-tune, báo online interaction budget và kiểm model recalibration/replay policy theo stage mới. Lab chỉ tính finite transition expectations, total variation và penalties cho hai actions, cùng một horizon bound. Bài vận dụng là uncertainty card có target law, bound/proxy distinction, learned-policy coverage và một shared-bias counterexample; không có measured model accuracy được suy ra từ toy.

# orl-sequence-modeling
## Offline control có thể được viết thành conditional supervised learning
Một hướng khác học action distribution có điều kiện vào desired outcome, thay vì dùng Bellman max/TD critic để trực tiếp cải thiện policy. **Decision Transformer (DT)** dùng trajectory context với returns-to-go, states và actions. **RvS** nghiên cứu policies conditioned on goals/rewards, cho thấy cần tách giá trị của conditioning khỏi lựa chọn Transformer architecture trong các settings của paper.

Nói “supervised loss” không có nghĩa bài toán decision-making biến mất. Training data có thể chứa suboptimal trajectories; lúc inference ta hỏi behavior dưới một desired outcome. Việc conditional distribution học được tạo policy có return cao trong real environment còn phụ thuộc data, stochasticity, realizability và generalization. Một model có likelihood tốt chưa tự có optimal control guarantee.

## Return-to-go là target attribute khi train và desired budget khi chạy
Với undiscounted episodic task, `G_t=Σ_{k=t}^{T−1}r_k`. DT conditioning dùng actual future return từ completed training trajectory như outcome label. Khi deployment, ta cung cấp desired G, chọn action, observe reward r rồi cập nhật desired residual bằng `G_next=G−r`. Đó là requested target, không phải việc nhìn thấy future rewards ở runtime.

Toy rewards (1,2,3) cho training RTGs (6,5,3). Nếu initial desired budget 8, sau rewards 1 và 2 ta còn 7 và 5. Requested sequence (8,7,5) không trùng achieved training targets chỉ vì cùng rewards. Với discounted RTG và γ>0, update phải là `(G−r)/γ`; với average-return hoặc normalized return, rule khác. Ghi units, discount và reward scaling trước khi áp công thức.

## Causal inputs và action target không được tự lộ đáp án
Một trajectory serialization kiểu DT có triples (G_t,s_t,a_t). Khi predict a_t, allowed inputs là current G_t,s_t và past tokens theo mask; current action target không được trở thành input ở cùng prediction path. Padding, timesteps, episode resets và truncated context đều cần masks phù hợp. Causal attention theo token order vẫn cần chọn đúng output positions/head.

Dùng future return làm conditioning label trong offline training không tự là dataset leakage: nó định nghĩa hindsight-conditioned objective. Nhưng đưa future state/action vào causal action predictor, random-split gần như cùng trajectory vào train/test, hoặc dùng test rewards để chọn target-return hyperparameter làm evaluation question đổi. [F8](lesson:g1-sampling) và SF1/SF2 giúp kiểm shifting/masking/reduction.

## Desired high return không phải một causal intervention bảo đảm thành công
Bandit có safe reward .5 chắc chắn, lottery cho 1 với probability .1 và 0 với probability .9. Behavior chọn mỗi action nửa thời gian. Conditional action law khi achieved return bằng 1 chỉ chứa lottery, vì safe không bao giờ cho 1. Policy fit hoàn hảo conditional ấy rồi request G=1 sẽ chọn lottery, expected return .1 thấp hơn safe .5.

Lỗi không nằm ở việc neural model chưa đủ lớn: conditioning vào một future outcome đã chọn lucky trajectories. `P_data(a|s,G=1)` là observational/hindsight conditional, không là oracle action maximizing `E[G|do(a),s]`. Trong deterministic hoặc appropriately controlled settings nó có thể rất hữu ích; counterexample chỉ loại một universal implication từ high target token sang high expected return.

## Conditioning, model capacity và objective weighting cần ablations riêng
RvS cung cấp một useful comparator: outcome-conditioned policy không nhất thiết cần sequence Transformer để có gains trên các suites được nghiên cứu. So với BC, filtered BC và return/goal-conditioned MLP giúp biết gain đến từ desired-outcome information, data selection, history hoặc architecture. Không gộp cả bốn thay đổi vào một headline rồi gán hoàn toàn cho attention.

Uniform-over-trajectories khác uniform-over-timesteps, và token/step mean khác per-trajectory mean khi lengths khác nhau. Context length, reward normalization và target-return selection đổi effective objective. Một short chunk có thể mất information về task/history; một large model có thể memorize parent trajectories. Fit/evaluation split nên giữ relevant episodes/collection units tách biệt và report actual data budget.

## Stitching khác Bellman propagation dù outputs có thể cùng tốt
Dynamic programming có thể propagate downstream action values về earlier states mà không cần observed high-return label cho toàn route. Return-conditioned regression có thể thiếu data ở combination (early state, requested high G), ngay cả khi từng transition tốt có trong dataset. Generalization hoặc architecture có thể giúp recombine; không có kết luận universal rằng DT không thể stitching hoặc luôn stitching như IQL.

Một stitched-route comparison cần Markov/state assumptions rõ và matched data access. Nếu history tạo hidden goals, “cùng state” trong embedding chưa chắc là cùng decision problem. Hãy quan sát which contexts/requested outcomes thực sự có support trong training và đâu là extrapolation. Đây là conditional-input coverage issue bên cạnh state/action coverage của O1/O7.

## Evaluation phải giữ target-return policy trong protocol
Requested G có thể là hyperparameter, controller hoặc function của observed history. Chọn nó bằng held-out validation budget rồi freeze trước final evaluation. Asking arbitrarily larger G có thể đẩy input ra khỏi training support; không phải càng cao càng tốt. Report environment interactions, decoding/action policy, horizon và achieved-return distribution cùng requested targets.

Nếu cho online data để refine target policy, đó là offline-to-online procedure có thêm information access. Với LLM analogies, success-conditioned SFT có nét giống return conditioning, nhưng verifier labels, token targets và inference control khác: không chuyển DT theorem hay stochastic counterexample thành kết luận mọi RLVR method có một ceiling cố định. Task, data và optimization law mới quyết định claim.

## Normalized targets phải cập nhật theo cùng units
Nếu model conditioning dùng g=G/10 với undiscounted return, initial raw desired G=8 trở thành g=.8. Sau raw reward 1, correct normalized residual là .7, tức g−r/10. Trừ trực tiếp raw reward vào normalized target cho −.2, một input khác hẳn. Clamp target hoặc tự đổi scale trong rollout là một policy intervention cần ghi rõ, không phải numerical fix trung tính.

Nếu target là average remaining reward G/n, recurrence lại khác: sau observed reward r và n>1, new target là (n·g−r)/(n−1). Ví dụ raw budget8 trong4 steps cho mean target2; nhận reward1 thì remaining mean7/3, không phải2−1. Với final step không còn một remaining-average target để chia. Desired-return interface vì vậy cần loại statistic, horizon clock và normalization, không chỉ một field tên return.

## Bài vận dụng và worksheet
Lab dựng RTGs, residual budgets và exact conditional probabilities của bandit, rồi liệt kê một causal action prefix. Nó không train Transformer, generate environment rollouts hoặc đo D4RL scores. Hãy kiểm từng value bằng tay và viết một failure case mới khi targets bị normalize sai hoặc current action lọt vào predictor inputs.

Cuối bài, viết comparison card gồm BC, filtered BC, outcome-conditioned MLP, DT và một value-based baseline phù hợp. Chốt dataset family, conditioning schema, history length, trainable capacity, compute/search budgets và independent evaluator. Mục tiêu không phải chọn một winner từ tên algorithm, mà biết experiment nào tách được các explanations cho một gain quan sát được.
