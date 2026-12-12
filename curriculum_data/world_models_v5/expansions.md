# wm-intro
## State thật, observation và belief không phải một thứ
Trong MDP, state s phải chứa đủ thông tin để dự đoán phân phối bước tiếp khi biết action. Một ảnh o thường không đủ: cùng ảnh quả bóng ở giữa sân có thể ứng với bóng đang đi trái hoặc đi phải. Hai tình huống cần actions khác nhau dù pixel hiện tại giống nhau. Đó là partial observability, không đơn thuần là model quá nhỏ. Lịch sử Hₜ gồm observations, actions và các feedback mà agent được quan sát; belief bₜ(s)=P(sₜ=s|Hₜ) là phân phối về hidden state. [R12](lesson:rl-pomdp) giới thiệu belief update; W2 dùng một bộ nhớ học được để xấp xỉ thông tin ấy.

Encoder zₜ=e(Hₜ) không tự biến z thành Markov state. Muốn dùng transition p(zₜ₊₁|zₜ,aₜ), cần representation giữ thông tin liên quan tới tương lai cần dự đoán. Nếu encoder bỏ vận tốc, model có thể dự đoán một phân phối hai hướng thay vì một hướng chắc chắn. Phân phối này hợp lý dưới thông tin bị mất nhưng chưa đủ cho controller tránh bóng. Cần phân biệt bất định do observation thiếu, ngẫu nhiên thật của dynamics và thiếu dữ liệu học model; không gộp tất cả thành một nhãn “noise”.

## Một transition record có hợp đồng thời gian
Chốt convention: tại t, agent có Hₜ, chọn aₜ, sau đó nhận rₜ và oₜ₊₁. Một model đầy đủ cho mục đích đang xét có thể dự đoán joint law của next state, reward và termination, hoặc factorize chúng với dependencies được khai báo. Reward có thể phụ thuộc state sau transition; không mặc định mọi head chỉ nhìn state trước. Dữ liệu cần episode ID, timestamps, action thực thi, observation trước/sau, reward, terminal và timeout flags. Action phát ra nhưng chưa đến actuator không thể được coi là action đã gây ra observation tiếp theo.

Ví dụ hai cảm biến cập nhật ở 10 Hz và controller ở 20 Hz: một số observations bị lặp hoặc trễ. Model “next image” không ghi Δt có thể học lẫn các khoảng thời gian. Trong task hữu hạn, remaining time còn có thể là thông tin của state. Nối [O1](lesson:orl-intro) để phân biệt true terminal với collection timeout; reset observation không được dùng như continuation của episode cũ.

## Dự đoán conditional law khác chứng minh causal dynamics
Training loss thường là negative log-likelihood trên logged transitions. Gaussian head học mean và variance; MSE là trường hợp có giả định covariance cố định, không mặc định phù hợp mọi noise distribution. MSE-optimal point predictor là conditional mean: nếu bóng có thể đi trái hoặc phải, “quả bóng trung bình” có thể nằm ở giữa nơi không trajectory nào đi qua. Sample một tương lai hợp lệ và lấy average pixels là hai operations khác nhau.

Để dùng model cho actions mới, cần coverage và assumptions phù hợp. Logged policy chỉ chọn phanh khi thấy chướng ngại vật; model có thể quan sát quan hệ phanh–va chạm nhưng chưa tách tác dụng của phanh khỏi nguy hiểm vốn có. Nếu hidden variable ảnh hưởng cả action của người thu data và outcome mà không có trong Hₜ, conditional law học được chưa chắc là intervention law dưới policy mới. Một action chưa từng thử càng không được xác định chỉ nhờ likelihood cao ở các actions đã thấy. [O7](lesson:orl-policy-constraints) và [O8](lesson:orl-model-based) nối support constraints với model uncertainty.

## One-step validation và rollout validation trả lời khác nhau
Teacher-forced validation đưa observation/state thật vào mỗi bước. Open-loop validation chỉ cung cấp prefix rồi để model dùng predictions của chính nó. Hai phép đo phải ghi cùng action sequence, horizon, episode split và metric. Nếu lấy các frames liên tiếp của một episode chia ngẫu nhiên vào train/test, near-duplicate leakage có thể làm validation đẹp nhưng không đo generalization sang trajectory mới.

Giữ riêng reconstruction, reward/termination calibration, multi-step state error và return khi dùng planner trong môi trường thật. Pixel error có thể bị background chi phối; một lỗi nhỏ ở nút bấm lại quyết định task. Với stochastic dynamics, so một sample tương lai với một realized future chưa đủ chấm toàn distribution. Có thể dùng proper likelihood/score, coverage của prediction intervals và nhiều futures khi simulator cho phép, đồng thời kiểm representation có giữ các variables cần cho control không.

## Aleatoric và epistemic uncertainty qua một phép tính
Aleatoric uncertainty là ngẫu nhiên còn lại dưới thông tin đang điều kiện hóa; epistemic uncertainty gắn với điều model chưa biết hoặc chưa được data xác định. Thêm relevant data có thể giảm phần epistemic, nhưng không bảo đảm chữa sai hypothesis class. Phân biệt này phụ thuộc information set: một hidden variable được quan sát thêm có thể biến điều trước đó trông như noise thành một quantity có thể dự đoán.

Với ensemble members i có predictive means μᵢ và variances σᵢ², equal-weight mixture có variance bằng mean(σᵢ²)+Var(μᵢ). Đây là law of total variance theo mixture đã định nghĩa. Hai members có means 0 và 2, mỗi member variance 1, thì mean chung là 1 và variance chung là 1+1=2. Dùng một Gaussian chỉ có mean 1, variance 1 sẽ bỏ qua phần giữa-members trong mô hình này.

PETS kết hợp probabilistic ensemble với trajectory sampling để đưa uncertainty vào planning. Trong diễn giải thường dùng, within-model noise đại diện aleatoric uncertainty, disagreement gợi ý epistemic uncertainty. Nhưng ensemble không phải posterior Bayesian chính xác: chung data, bias hoặc normalization có thể làm tất cả cùng sai. Calibration cần được đánh giá trên coverage và rollout regions liên quan, không chỉ kiểm variance có lớn hơn 0.

## MPC cần cả terminal value lẫn thông tin mới
Một objective planning hữu hạn thường cộng H predicted rewards và tail value γᴴV(zᴴ). H ngắn giảm số transitions học được bị compose nhưng tăng phụ thuộc terminal value. Ví dụ action A cho reward 1 ngay rồi tới state có V=10; B cho reward 2 rồi tới V=0; với γ=0,9, scores một bước có tail là 10 và 2. Nếu bỏ tail, planner chọn B. Đây là ví dụ các giá trị được cho chính xác, chưa tính model/value error.

CEM tối ưu một phân phối candidates bằng nhóm elite, không bảo đảm global optimum. MPC chỉ thực thi action đầu rồi cập nhật belief bằng observation mới; đây là feedback correction. Nếu action đầu gây hậu quả không thể phục hồi, replan sau đó đã quá muộn. Khi so planners, giữ rõ số model calls, candidates, iterations, particles, horizon và tail estimator; một “simulation” trong MCTS không cùng chi phí với một trajectory trong CEM.

## Bản đồ phương pháp không chỉ có pixel reconstruction
PETS là ví dụ probabilistic dynamics + online MPC; MBPO dùng các model rollouts ngắn bổ sung replay cho một learner; Dreamer học actor/value trong latent imagination; MuZero học signals phục vụ search mà không cần image decoder. TD-MPC2 bổ sung một nhánh quan trọng: latent model không decoder, học consistency/reward/value và dùng một policy prior hỗ trợ MPC trong latent. Các lựa chọn representation, objective model và cách ra action là ba trục khác nhau; không xếp mọi phương pháp chỉ theo “có/không latent”.

Một learned world model có thể dùng cho control, representation learning hoặc synthetic data. LLM dự đoán văn bản và VLA xuất actions chưa tự đáp ứng cùng contract với action-conditioned simulator. Trước một claim “có world model”, hỏi: model nhận actions nào, có history/state nào, dự đoán feedback gì, được đánh giá dưới những interventions nào? Đó là tiêu chuẩn vận dụng, không là một bài kiểm tra ý thức hay hiểu biết chung của model.

# wm-dreamer
## Filtering dùng observation; imagination không được nhìn tương lai
Theo convention của phần này, hₜ=f(hₜ₋₁,zₜ₋₁,aₜ₋₁). Posterior q(zₜ|hₜ,oₜ) dùng observation thật để cập nhật state estimate; prior p(zₜ|hₜ) dự đoán trước khi có observation ấy. Khi robot tương tác thật, posterior không chỉ dùng lúc train: agent cũng cần observation mới để filtering trước khi chọn action. Trong imagination, chưa có future observation thật, nên rollout phải dùng prior. Nếu vô tình đưa encoder(oₜ₊₁) vào imagined step, phép đánh giá sẽ được giúp bằng thông tin không tồn tại khi triển khai.

Ở một sequence lấy giữa episode, h bắt đầu bằng 0 có thể chưa tóm được history trước đoạn. Burn-in prefix là một cách dựng memory trước vùng tính loss; cách reset, detach hidden state và masks phải ghi rõ. Ghép cuối episode A với đầu episode B như một transition làm model học dynamics giả. Trạng thái tất định có capacity hữu hạn, còn stochastic latent không tự phân biệt được mọi loại uncertainty; posterior tốt chưa chứng minh prior rollout tốt.

## Từ ELBO đến các losses có thể đọc được
Trong một latent model đơn giản, reconstruction/reward likelihood khuyến khích z giữ thông tin; KL(q||p) khuyến khích posterior phù hợp với prior dùng để dự đoán. Đây là hai lực có thể xung đột: encoder ghi nhớ mỗi frame rất chi tiết nhưng transition không dự đoán nổi; hoặc posterior gần prior nhờ bỏ hết thông tin hữu ích. PlaNet còn giới thiệu latent overshooting để ràng buộc multi-step predictions. Không đồng nhất mọi future-consistency loss với cùng một ELBO hoặc cùng stop-gradient rule.

Một dạng loss minh họa, chưa là toàn bộ DreamerV3, là E_q[−log p(oₜ|hₜ,zₜ)−log p(rₜ|hₜ,zₜ)]+β KL(qₜ||pₜ). Gaussian fixed variance dẫn tới scaled MSE; categorical target dẫn tới cross-entropy. Nếu thêm continuation head, cần xác định label đó có loại true terminal hay cả timeout. Reconstruction được dùng làm training signal; khi imagination để chọn action không cần giải mã từng ảnh.

## KL balancing là hợp đồng đạo hàm, không chỉ một scalar
Viết L_dyn=KL(sg(q)||p) và L_rep=KL(q||sg(p)), với sg là stop-gradient. Forward values bằng nhau khi q,p giống nhau, nhưng phần gradient về prior/posterior khác. Cộng αL_dyn+(1−α)L_rep không tương đương về gradient với chỉ KL(q||p), dù scalar forward có thể bằng nhau. Nếu networks dùng chung h hoặc parameters, phải theo cả graph; “detach phía q” không có nghĩa đóng băng mọi module từng tham gia tạo q.

Free bits/free nats đặt một floor lên KL penalty, không ép observed KL phải lớn hơn floor. Chẳng hạn K=[0,2;2,0] nats trên hai samples, floor 1: mean(max(1,K))=1,5, còn max(1,mean(K))=1,1. Hai objectives có gradients khác, nên vị trí clamp trước/sau batch reduction phải được nêu. Bernoulli q=0,8 và p=0,2 cho KL khoảng 0,8318 nats: ở dưới floor 1, nhánh penalty bị chặn có gradient 0, nhưng reconstruction/reward gradients vẫn có thể cập nhật representation.

## Actor của các đời Dreamer không dùng cùng gradient estimator
DreamerV1 nổi bật với analytic gradients qua differentiable imagined trajectories cho continuous control. Trong bản DreamerV3 arXiv v2 được đối chiếu, actor dùng REINFORCE cho cả discrete và continuous actions, với return advantage và scale được stop-gradient trong surrogate. DreamerV2 mô tả cả REINFORCE và dynamics/straight-through gradients, với lựa chọn theo action domain; không coi categorical latent và categorical action là cùng stochastic node. Latent categorical straight-through, actor gradient estimator và value-target detach là các decisions riêng. Không suy từ “mô hình khả vi” rằng mọi phiên bản luôn truyền toàn derivative của return qua dynamics tới actor.

Với graph nhỏ z=w a và loss L(z), freeze w vẫn cho gradient tới a qua phép nhân; detach z cắt nhánh đó. Trong dynamics-gradient actor update, ta giữ world-model/critic weights cố định nhưng cần derivatives theo inputs qua chúng. Với score-function update, dùng log π nhân detached advantage là graph khác. [F3](lesson:g1-grad), [BP3](lesson:bp-autograd) và [PG4](lesson:pg-kl-gradients) giúp đọc đúng estimator trước khi so forward values.

## Continuation, λ-return và critic tail
Gọi dₜ=γcₜ là effective discount, cₜ biểu diễn continuation theo task. Một recurrence minh họa là Gₜ^λ=rₜ+dₜ[(1−λ)Vₜ₊₁+λGₜ₊₁^λ], với bootstrap cuối đoạn G_H^λ=V_H. rₜ ở đây là reward sau action tại step t. Khi cₜ=0 ở true terminal, tương lai bị cắt; khi chỉ hết imagination window, vẫn cần tail value. Không nhầm window boundary với episode termination.

Ví dụ rewards [1,2], next values [0,5;1], γ=0,9, λ=0,5 và continuation đều 1: G₁=2+0,9×1=2,9; G₀=1+0,9×(0,5×0,5+0,5×2,9)=2,53. Nếu bước cuối là terminal thì G₁=2 và G₀=2,125. Critic tail sai ảnh hưởng ngay cả với short rollout; tăng horizon đổi trade-off giữa model error và bootstrap error, không có con số 15 tối ưu cho mọi task.

## Symlog, two-hot và return scaling làm những việc khác nhau
Symlog(x)=sign(x)log(1+|x|) là transform khả nghịch, inverse symexp(y)=sign(y)(exp(|y|)−1). Nó có slope 1 tại 0 nhưng không giữ nguyên mọi giá trị gần 0. Học mean ở transformed space rồi inverse không nói chung bằng mean ở raw space: transform không commute với expectation. Khi đọc reward/value head phải phân biệt head output là transformed scalar, logits trên support hay distribution trong raw units.

Ví dụ two-hot minh họa trên support đã biến đổi [0,1,2]: target 1,25 đặt weights 0,75 vào bin 1 và 0,25 vào bin 2. Cross-entropy dùng soft target đó; không round thành one-hot bin 1. Choice support, clipping ngoài support và quy tắc decode đổi objective. Ví dụ [0,1,2] ở đây chỉ minh họa interpolation. Bản V3 arXiv v2 mô tả symexp-spaced bin positions trong raw target units và decode bằng probability-weighted bin average; không thay bằng inverse của expected transformed value rồi gọi là cùng estimator. Trong recipe DreamerV3, KL balancing/free bits, distributional value/reward representations và return-range normalization phối hợp; symlog riêng lẻ không giải quyết mọi vấn đề thang đo hoặc reward sparsity.

## Đọc lab theo phạm vi thật, không theo tên paper
GPU snippet trong bài là minh họa Gaussian RSSM trên vector observations của Pendulum, dùng dynamics gradients theo tinh thần V1; không phải bản tái lập DreamerV3. Nó chưa có categorical latents, full continuation handling, full entropy recipe, target-critic machinery hoặc posterior burn-in. Reward được scale 0,1 và imagination dùng γ cố định. Vì Pendulum có collection time limit, không mang nguyên contract ấy sang task có true termination mà bỏ continuation model.

Một protocol có ý nghĩa đo return thật trên evaluation seeds tách biệt, baseline random/model-free cùng environment-step budget, compute và wall time. Tăng update-to-data ratio có thể giúp nhưng cũng có thể overfit model hoặc khuếch đại bias. Theo dõi prior/posterior predictive quality, KL theo sample, termination calibration và imagined/real return gap. Model loss giảm hoặc imagined return tăng chưa đủ chứng minh learner tốt lên trong môi trường thật.

# wm-muzero
## Learned dynamics trong cây, không phải bỏ mọi thông tin từ environment
MuZero nhận observations và rewards từ tương tác thật; khác AlphaZero ở việc dùng learned dynamics để mở rộng search tree. Trong paper, legal actions của board games vẫn được mask tại root từ environment; bên trong cây dùng learned model. Vì vậy “không biết luật” phải hiểu là không cần một exact transition simulator để search, không phải agent không có action interface, observed rewards hay root legality information. Atari và zero-sum board games còn có reward/discount/player conventions khác nhau.

Ký hiệu sᵏ trong tree là abstract latent ở imagined depth k, không mặc định là Markov state thật. Representation h dựng root từ history hiện có; dynamics g chuyển latent theo hypothetical action; prediction f cho policy prior và value. Model không bị buộc decode pixels, nhưng vẫn có thể sai ở action branches ít dữ liệu. Cùng một embedding đẹp hoặc low training loss chưa bảo đảm tree có counterfactual values đúng.

## Unroll loss: observed rewards, search policy và value target
Từ replay position t, unroll g theo recorded actions K bước. Ở mỗi depth, reward prediction so với observed reward tương ứng; policy prediction so với search target π; value prediction so với return target z. Một schematic loss là tổng trên k của ℓ_r(r̂ᵏ,r_target)+ℓ_v(v̂ᵏ,z_target)+ℓ_p(p̂ᵏ,π_target), cộng regularization nếu recipe có. Search targets là labels được tạo bởi một procedure, không phải optimal labels được cung cấp miễn phí.

Phải ghi zero-reward root convention, terminal/absorbing padding và gradient/reduction scales. A replay rollout được dùng làm supervised sequence không có nghĩa learned g được truy cập mọi real next state trong lúc search. Reward/value scalar regression hay categorical support, network revision tạo labels và target bootstrap là phần cần pin khi tái lập. Training trên π_search rồi thay search budget/evaluation temperature sẽ thay controller đem ra so sánh.

## Một backup tính tay trước khi nhìn cả cây
Xét single-agent task, γ=0,9. Một simulation qua hai edges có predicted rewards 1 và 2, leaf value 3. Return từ edge thứ hai là 2+0,9×3=4,7; return từ root là 1+0,9×4,7=5,23. Mỗi edge tăng N và cộng return tương ứng vào W; Q=W/N. Nếu root edge đã có N=2,W=8, sau simulation nó có N=3,W=13,23,Q=4,41. Không cập nhật Q bằng cách cộng nguyên leaf value vào mọi depth rồi bỏ rewards/discount.

Đây là convention một người chơi. Trong two-player zero-sum games, value có thể được lưu theo player-to-move; backup cần đổi perspective đúng lúc. Không gắn một dấu trừ ở mọi bước của mọi environment rồi gọi đó là MuZero. Trong task stochastic, một imagined branch đại diện outcome nào cũng phải rõ; xử lý chance outcomes cần assumptions hoặc method phù hợp, không mặc định deterministic latent tree là exact stochastic planner.

## Prior, visit counts và policy đem ra hành động
P(s,a) là prior từ network trước search, Q là average backup value, N là số lượt thăm. UCB bonus kết hợp prior và counts để chọn nhánh; bản c_puct cố định trong bài là simplification. Recipe MuZero còn có exploration coefficient phụ thuộc counts và normalization của Q. Ở N_total=0, cách khởi tạo, tie-break hoặc first-visit rule quyết định selection; không suy từ numerator √N=0 rằng prior luôn chọn first action.

Policy target thường dựa trên visit counts, còn action selection dùng temperature/schedule theo protocol. Ví dụ counts [1,3]: với temperature 1, probabilities là [0,25;0,75]; với temperature 0,5, chúng là [0,1;0,9] vì dùng N^(1/τ). Limit τ→0 tập trung ở count lớn nhất. Root Dirichlet noise chỉ thay exploration prior theo procedure; ngân sách hữu hạn không bảo đảm mọi action được thăm hay policy thật được cải thiện.

## Value equivalence phải nói tương đương đối với tập nào
Theo nguyên lý value equivalence, model equivalence được định nghĩa qua việc cho cùng Bellman updates trên các policies/functions đang xét. Một ví dụ finite: hai next states x,y đều có V₀=0. Model chuyển vào x hoặc y cho cùng one-step expected V₀. Nếu đổi sang V₁(x)=0,V₁(y)=10 thì hai models khác nhau rõ rệt. Tương đương đối với một function không đồng nghĩa cùng transition distribution hoặc cùng mọi future task.

MuZero lấy cảm hứng task-oriented modelling, nhưng approximate reward/value/policy losses không chứng nhận exact equivalence trên mọi policy/value function. Gộp hai states có cùng value dưới policy hiện tại có thể mất thông tin cần để phân biệt actions tốt dưới policy khác. Representation/task transfer cần đánh giá mới; cũng không thể khẳng định một latent không decoder tuyệt đối vô dụng cho mọi mục tiêu phụ khác.

## Search có thể sửa prior, cũng có thể khuếch đại model bias
Python ví dụ pUCT trong bài chỉ là root-bandit allocation: mỗi query nhận noisy value quanh true_v được tác giả đặt sẵn. Nó không có representation h, recurrent g, multi-depth expansion hoặc learned leaf value. Vì evaluator của toy liên hệ trực tiếp với true_v, tăng sampling có thể làm estimates hữu ích hơn trong setting ấy; không coi một seed/count pattern là guarantee cho MuZero.

Trong learned tree, planner tối ưu estimates. Nếu action A có real value 1, B có real value 0 nhưng model cho B value 2, search nhiều hơn có thể dồn nhiều visits vào B. Muốn tách nguồn gain, so policy không search, search với learned model và, nếu có, search với exact simulator; giữ environment interactions, model calls, seeds và checkpoint selection rõ. Đây là ablation theo thông tin được cung cấp, không phải ba algorithms luôn có thứ hạng cố định.

## Reanalyse và ít simulations vẫn cần target provenance
Reanalyse tạo lại targets cho replay với model/search procedure mới; nó không thu thêm observation về actions chưa từng thực thi. Version label gồm model checkpoint, search budget, root-noise policy và bootstrap procedure. Nếu tái tính labels trên evaluation set rồi chọn checkpoint theo kết quả ấy, comparison đã bị selection leakage. Kết quả mới không được mặc định tốt hơn chỉ vì timestamp mới hơn.

Gumbel MuZero thay cách sampling/allocation để tận dụng budget nhỏ; guarantees của toán tử không thay thế accuracy assumptions của model/value. Trong LLM tree search, text prefix và tool/environment state cũng là hai lớp khác nhau. Một transcript “đã mở cửa” không tự chuyển physical state; verifier hoặc tool feedback cần được kiểm chứng. Liên hệ search distillation hữu ích khi phân biệt rõ teacher search labels với evidence từ world thật.

# wm-dt
## Một Transformer có thể là policy mà chưa là world model
Decision Transformer chuẩn học π(aₜ|Hₜ,Gₜ), tức action distribution có điều kiện. Không cần học p(sₜ₊₁,rₜ|Hₜ,aₜ). Chính vì hai conditional laws khác nhau, một network xuất action tốt không tự cung cấp simulator để thử action phản thực tế. Cùng causal Transformer architecture có thể làm policy, dynamics predictor hoặc cả hai tùy target và factorization; không phân loại bằng tên kiến trúc.

Trajectory Transformer mô hình hóa chuỗi state/action/reward và dùng search phục vụ planning. Nếu dùng nó để đánh giá alternative futures, cần giữ action-conditioning, reward/return scoring và constraints đúng; maximum trajectory likelihood không tự là maximum task reward. Với [O9](lesson:orl-sequence-modeling), đọc phần conditional-control foundations trước; W4 bổ sung token/causality contract và cách đặt thí nghiệm so policy với model-based planning.

## Achieved RTG trong data khác desired budget khi deployment
Trong train, Gₜ là nhãn tính từ realized future rewards đã xảy ra trong trajectory. Nó không phải V(sₜ), cũng không phải expected return của action hiện tại. Trong rollout mới, G̃ₜ là desired remaining budget do người triển khai chọn. Hai biến được đặt ở cùng input position, nhưng nghĩa thống kê khác. Một dataset toàn returns 0 không cung cấp bằng chứng cho hành vi đạt return 10 chỉ nhờ thay input thành 10.

Với undiscounted sum, G̃ₜ₊₁=G̃ₜ−rₜ. Nếu dùng normalized target g=G̃/c thì gₜ₊₁=gₜ−rₜ/c. Ví dụ G̃=8,c=10,r=1 cho g_next=0,7, không phải −0,2. Nếu định nghĩa discounted target Gₜ=rₜ+γGₜ₊₁ với γ>0, recurrence tương ứng phải chia cho γ. Reward shift, clipping hoặc average-remaining-reward conditioning cũng cần update rule khác; không dùng chung một phép trừ tùy tiện.

## Causal mask phải được đọc cùng vị trí prediction head
Với tokens [G₀,s₀,a₀,G₁,s₁,a₁], action a₁ có thể được dự đoán từ hidden state tại token s₁. Causal attention ở đó nhìn G₀,s₀,a₀,G₁,s₁ nhưng không nhìn a₁. Chỉ thêm triangular mask không cứu được implementation lấy hidden state tại chính token a₁ rồi hồi quy a₁: token embedding chứa label đã lộ. Đây là lỗi label leakage dù training loss rất đẹp.

Padding mask, loss mask, timestep embeddings và crop policy phải khai báo riêng. Right-padding cộng causal mask có thể không cần chặn padded keys cho valid queries nằm trước pads; left-padding thì khác. Truncated history còn có thể quên cue cần cho POMDP; đây không phải failure chỉ do return target. Normalization statistics phải fit trên train và dùng lại khi deployment; target timestep/action interface không được lệch giữa code train và evaluate.

## Supervised objective vẫn có distribution weighting
Categorical actions dùng cross-entropy; deterministic continuous-action MSE học conditional mean khi hypothesis class đủ linh hoạt. Các weights phụ thuộc cách sample episodes, start positions, context lengths và valid-token reduction. Sample episode đều khác sample transition đều: episode dài có thể bị giảm trọng số trên mỗi transition trong cách thứ nhất. Cùng data nhưng đổi sampler có thể đổi conditional learner finite-capacity.

Nếu hai action modes trái/phải cùng xuất hiện ở cùng context và target, mean action ở giữa có thể không hợp lệ. Đây là vấn đề action distribution, không được chữa chỉ bằng gọi network là Transformer. Có thể dùng conditional distribution phù hợp hoặc richer context, rồi kiểm closed-loop behavior. Không có Bellman bootstrap giúp tránh một cơ chế instability cụ thể, nhưng vẫn có optimization failure, spurious conditioning và dataset shift.

## Một counterexample tách skill khỏi luck
Safe action luôn trả 0,5; lottery trả 1 với probability 0,1 và 0 với probability 0,9. Behavior chọn hai actions đều nhau. Trong subset observed G=1, chỉ lottery xuất hiện, nên một ideal conditional imitator ở G=1 chọn lottery. Khi triển khai lại, lottery vẫn có expected reward 0,1, thấp hơn safe. Mô hình khớp conditional data law vẫn có thể chọn action kém về expected control objective.

Đây là ví dụ một bước do bài xây dựng, không khẳng định mọi DT trong stochastic environment đều thất bại. Conditions về dynamics, support, desired-return labels và approximation error quyết định guarantees của RCSL. Thêm model size hoặc thêm trajectory trong cùng collection protocol không tự biến conditioning trên outcome thành causal intervention tạo success. Bài tập là đổi success probability lên 0,9 rồi giải thích vì sao preferred expected action đổi mà leakage logic không đổi.

## Stitching cần điều kiện, không phải đặc quyền vô điều kiện của Q-learning
Xét paths A→B rồi thất bại và C→B→goal. Dynamic programming có thể truyền value của đoạn B→goal về A nếu state B là đủ thông tin và relevant actions/transitions được quan sát. Nếu hai “B” chỉ giống ảnh nhưng khác velocity/key possession, ghép chúng không hợp lệ. Offline Q-learning cũng cần coverage, reward correctness và estimates ổn định; không gọi mọi value-based method là stitching oracle.

Sequence learner có thể generalize hoặc ghép được trong một số tasks, nhưng action-MLE không chứa một Bellman operation bắt buộc truyền đoạn suffix tốt cho mọi predecessor. Khi đánh giá, thiết kế split thiếu whole successful trajectory nhưng giữ các fragments cần thiết; so DT với BC, filtered BC và value-based baseline dưới cùng dữ liệu. Ghi target-return selection protocol để không dùng evaluation performance chọn target như một hyperparameter miễn phí.

## Một thí nghiệm extrapolation phải có khoảng trống thật
CartPole-v1 có report horizon 500; target 1.000 không thể cho return vượt task cap 500. Nếu train đã có trajectories đạt cap, failure vượt cap không kiểm được ability ngoại suy ngoài best training return. Cần task có feasible performance trên mức train tốt nhất, khóa dữ liệu và target sweep trước evaluation, rồi dùng nhiều independent evaluation seeds.

Báo achieved-return distribution, failure rates, conditioning sensitivity và amount of data ở từng target bin. Không đòi curve đơn điệu theo target; selection, stochasticity và approximation có thể phá quan hệ ấy. GPU snippet của bài dùng local window positions và data sampler đơn giản, không phải implementation đầy đủ mọi setting của paper. Worksheet mới kiểm units/visibility bằng tính tay, không tạo experimental evidence rằng một model đã được train thành công.

# wm-vla
## VLA là policy có grounding, không tự là simulator
Một VLA thường học action từ ảnh, language và có thể cả proprioception/history. World model cho control cần thêm khả năng dự đoán consequences của alternative actions. Robot policy không decode future images vẫn có thể điều khiển tốt; video predictor đẹp không có calibrated action interface vẫn chưa điều khiển được robot. Vì vậy W5 thuộc embodied AI nhưng không đồng nhất mọi VLA với Dreamer hoặc action-conditioned world model.

Robot state thật còn gồm joint positions/velocities, contacts và vật thể bị che. Một camera frame không nói hết các biến ấy. Chỉ dẫn “nhấc chiếc cốc” không xác định motor torques duy nhất; controller, embodiment và time scale là phần của task. Tách perception/goal semantics với low-level action contract trước khi so generalization của hai VLAs.

## Action contract: frame, units, representation và controller
Một vector 7 chiều có thể là translation delta, orientation delta và gripper command; không phải mọi dataset dùng cùng định nghĩa. Absolute pose, delta pose, velocity và torque là các spaces khác nhau. Nếu velocity 0,1 m/s giữ trong 0,05 s thì displacement lý tưởng là 0,005 m; hiểu nhầm thành delta 0,1 m làm lệnh lệch 20 lần. Normalization không sửa sai semantic unit.

Với translation vector, camera frame quay 90° quanh z so với world frame sẽ biến camera delta (1,0,0) thành world delta (0,1,0), theo rotation convention đã chọn. Deltas của orientation không cộng componentwise như tọa độ Euclid trong mọi representation: rotation composition và order cần đúng. Low-level controller theo position, velocity hoặc impedance còn tạo responses khác dù cùng high-level pose target. Metadata cần rate, frame, convention, robot limits và timestamp alignment.

## Lượng tử hóa và action distribution là hai trục khác nhau
Uniform bins trên [−1,1] có sai số half-bin khi decode về tâm và input chưa bị clip; đó chỉ là representation error. Nhiều VLA recipes dùng dataset quantiles để normalize/clip, nên bound trên normalized interval không bao gồm out-of-range action error. Ví dụ raw range [−0,1;0,1] m với 256 uniform bins cho half-bin 0,000390625 m; cùng token count trên rotation units không có cùng ý nghĩa khoảng cách vật lý.

Discrete versus continuous nói cách biểu diễn, còn single-mode versus multi-mode nói distribution family. Autoregressive categorical policy cũng có thể multi-modal; action chunk có thể được sinh bằng discrete tokens, regression, latent variable, diffusion hoặc flow. ACT là một recipe chunk policy có latent-variable training; Diffusion Policy kết hợp action diffusion với receding-horizon control. Không xếp “chunking” và “diffusion” thành hai lựa chọn loại trừ nhau.

## Vì sao conditional mean có thể sai mà MSE vẫn tối ưu
Ở cùng context, expert chọn action −1 hoặc +1 với xác suất 1/2 để vòng chướng ngại. Expected squared loss của scalar prediction u là [(u+1)²+(u−1)²]/2=u²+1, tối thiểu tại u=0. Nếu u=0 gây va chạm, tối ưu regression loss đã không trùng với constraint của control. Kết luận chỉ áp cho context và distribution của ví dụ; richer context có thể tách hai modes.

Model distribution có khả năng giữ modes là một hướng giải quyết, không bảo đảm mọi sample đều an toàn hoặc temporal consistency. Lấy mean của hai valid action sequences cũng có thể tạo sequence không hợp lệ; temporal ensembling cần đánh giá trong task tương ứng. Hỏi training target là motor action, pose target hay action latent trước khi suy luận hình học của phép average.

## Prediction horizon, execution horizon và observation horizon
Policy có thể nhìn O observations, dự đoán H actions nhưng chỉ thực thi E≤H actions trước khi lấy observation mới. Với controller 20 Hz, H=10,E=2: predicted horizon là 0,5 s, còn open-loop execution là 0,1 s, chưa tính inference/communication latency. Không suy từ H rằng robot luôn mù trong H steps. Nếu inference mất 80 ms và observation đã cũ 30 ms, độ trễ feedback còn lớn hơn con số E/rate.

Chunking có thể giảm effective decision horizon và số network calls, nhưng tăng E làm tăng exposure với disturbances chưa quan sát. Cần policy cho overlap, stale chunk discard và timestamp of executed actions. Controller rate khác policy inference rate; asynchronous execution không có nghĩa miễn phí. Tách failure do perception, action decoding, stale command và distribution shift khi xem success rate.

## Cross-embodiment data cần chuẩn hóa ý nghĩa và cách lấy mẫu
Open X-Embodiment chuẩn hóa format để gộp nhiều robot, nhưng chung record format không tự đồng nhất action units, cameras hoặc gripper conventions. Ghi dataset identity và normalization key; official OpenVLA inference có bước unnormalize theo dataset. Dùng statistics của robot khác có thể cho action đúng shape mà sai magnitude. Các entries của dataset cũng khác trajectory length, success distribution và environment coverage.

Một robot có 1.000 transitions, robot khác có 100. Sample transition đều cho robot đầu weight khoảng 10 lần; sample robot đều rồi transition bên trong cho source weights bằng nhau. Cả hai có thể hợp lý, nhưng phải khớp deployment objective. Train/test nên tách theo sessions, object instances, scenes hoặc embodiments cần kiểm, không chia frames cạnh nhau để gọi là held-out robot generalization. Visual augmentation không tự tạo feedback cho unseen contacts.

## Data aggregation và RL là thay đổi nguồn thông tin
Behavior cloning được train trên expert-state distribution, còn deployment đi vào learner-state distribution. DAgger query expert ở states learner thực sự ghé, nên bổ sung thông tin mới và không còn fixed-demo learning. Những states nguy hiểm hoặc robot không reset được có thể hạn chế query protocol; đây là access assumption, không phải một tùy chọn loss. Offline policy improvement cũng không được tự gán expert label cho states chưa có evidence.

RL post-training có thể dùng real robot, simulator hoặc learned model, nhưng mỗi nguồn có error contract riêng. Reward classifier có thể nhầm task success; simulator có dynamics gap; learned model có thể bị exploitation. Đánh giá bằng task outcome thật và time budget, đồng thời tách contact/constraint violations, interventions của operator và recovery policy. Không dùng return trong simulator làm bằng chứng trực tiếp về deployment robot.

## Đọc compute claims cùng quality và feedback latency
DeeR-VLA báo trade-off cho phần MLLM/LLM trên CALVIN; toy early-exit trong bài chỉ cho một mapping difficulty→exit do tác giả đặt. Confidence heuristic không được mặc định calibrated với control failure. Mean FLOPs, peak memory, p95 action latency, energy và task completion time là các metrics khác nhau. Một exit rẻ nhưng cần replan nhiều hơn có thể không tiết kiệm toàn episode.

Protocol nên giữ task suite, initialization seeds, perception inputs, controller rate và quality criterion. Report failures/assistance, không chỉ successful demos, cùng action-horizon và stale-observation statistics. Các cải tiến OFT/FAST hoặc flow policies thuộc recipes khác với OpenVLA gốc; tên chung VLA không cho phép gộp tokenization, checkpoint và latency claims từ nhiều versions thành một hệ duy nhất.

# wm-physlaw
## Phân biệt finding trong paper với một universal statement
PhyWorld kiểm tra những model families, training budgets và simulation splits cụ thể. Findings về ID/combinatorial/OOD và case-based behavior là evidence trong setting ấy; không là theorem rằng mọi future video model phải thất bại hoặc neural network chỉ có thể nearest-neighbor retrieval. Cả “không qua test” lẫn “qua test” đều phải đi cùng operational definition của physical competence.

Bài này dùng paper làm case study để học thiết kế phép thử. Widget curves và KNN/linear worksheets là constructions minh họa, không phải số đo trích từ bảng paper. Sora chỉ là động lực cho câu hỏi ban đầu; không gán kết quả từ controlled 2D model lên một commercial model khác khi chưa có comparison tương ứng. Nguồn training, conditioning và evaluation metrics cần được ghi theo từng model.

## Observation không luôn nhận dạng được hidden physics
Một ảnh quả bóng có thể không xác định mass, velocity hướng sâu hoặc external force. Nếu hai hidden worlds cho cùng observed prefix nhưng phản ứng khác khi có action mới, predictor chỉ dùng prefix ấy không thể chắc chắn chọn một future đúng cho cả hai. Đây là information limitation, khác model không fit đủ dữ liệu. Thêm history, proprioception, interventions hoặc distributional predictions có thể là cần thiết tùy task.

Ví dụ một vật đứng yên trong cả hai worlds vì chưa có force. World A có mass 1 kg, world B có mass 2 kg; cùng force 2 N tạo accelerations 2 và 1 m/s². Video prefix đứng yên không phân biệt được mass. Khi đánh giá action-conditioned model, cần hỏi force có được cung cấp và mass có nhận dạng được từ observations trước không. Không kết luận “vi phạm Newton” chỉ vì model không đoán đúng một latent parameter bị cố ý che mà không cho posterior uncertainty.

## Một metric vật lý cần system boundary và assumptions
Vận tốc không đổi chỉ áp khi net force bằng 0 trong inertial frame. Momentum toàn hệ bảo toàn khi external impulse bằng 0; momentum riêng một vật không cần giữ khi nó va chạm với vật khác. Kinetic energy bảo toàn cho elastic collision, không cho mọi collision. Một vật chịu gravity tăng kinetic energy khi rơi không vi phạm bảo toàn mechanical energy nếu potential energy giảm tương ứng.

Tính tay hai masses bằng nhau m=1, pre-collision velocities u=(2,0). Post velocities v=(0,2) có total momentum 2 và kinetic energy 2 như ban đầu. Candidate v=(1,1) vẫn có momentum 2 nhưng kinetic energy 1, nên không đúng với assumption perfectly elastic, trong khi có thể phù hợp một inelastic event. Kiểm một invariant riêng lẻ không đủ xác định toàn dynamics hoặc collision law.

## Tách physics error, measurement error và numerical error
Video metric thường phải track object positions rồi finite-difference để ước lượng velocity. Nếu position errors ở hai frames độc lập có variance σ_x² và frame interval Δt, velocity-error variance từ phép sai phân là 2σ_x²/Δt². Với σ_x=0,01 m, Δt=0,1 s, variance là 0,02 (m/s)². Tăng fps nhưng giữ nguyên localization noise có thể làm instantaneous velocity estimate nhiễu hơn, dù trajectory thật không đổi.

Tracker cần được kiểm trên ground-truth simulator videos để xác định noise floor và failure cases như occlusion. Numerical integrator cũng có discretization error; giảm time step và xem convergence giúp tách nó khỏi learned-model error. Thresholds phải xét units và scale: absolute error 0,1 có nghĩa khác trên vật đi 0,2 m và vật đi 100 m. Trường hợp denominator gần 0 cần normalization policy rõ, không ngầm chia relative error cho một số tùy ý.

## Thiết kế split theo yếu tố và giữ nguyên luật khi probe
Lập factor table gồm velocity, mass, shape, color, friction, camera và horizon. ID là sampling từ cùng joint distribution theo protocol. Held-out combination có thể giữ từng marginal trong range train nhưng đổi joint support; đó cũng là distribution shift, chỉ là một loại được tách riêng để hiểu nguyên nhân. Parameter extrapolation như train velocity [1,2], test 4 khác việc ghép màu/hình quen thuộc theo tổ hợp mới.

Dùng paired interventions: giữ physical state/actions như nhau, chỉ đổi color khi color được định nghĩa không ảnh hưởng dynamics; rồi giữ rendering và đổi mass/force có ảnh hưởng thật. Prediction bất biến với color là kiểm nuisance invariance. Prediction thay đổi đúng khi đổi force là kiểm sensitivity/equivariance phù hợp. Nếu color trong simulator quyết định friction, đòi invariance theo color lại sai; probe phải theo generative contract, không theo trực giác bề mặt.

## Stochastic prediction không được chấm bằng chọn sample đẹp nhất
Nếu state đã biết mà simulator deterministic, trajectory distance đo prediction error trực tiếp hơn. Nếu initial conditions bị che hoặc world stochastic, có thể có nhiều valid futures. Một sample không trùng realized future chưa tự là violation; nhưng distribution quá rộng cũng không được miễn penalty chỉ vì chứa một valid trajectory. Cần metric phù hợp với probabilistic forecasting và assumptions quan sát.

Phân biệt expected sample quality, probability of physical violation và best-of-K selection. Chọn video tốt nhất trong K samples rồi so với baseline một sample thay đổi compute/selection protocol. Ghi K, seeds, failures, tracker confidence và cách xử lý object biến mất. Conservation residual, state accuracy, visual realism và planning success là bốn phép đo liên quan nhưng không hoán đổi nhau.

## Planning utility là phép kiểm bổ sung, không được suy từ video
Đặt model vào một controller cố định, plan theo alternative actions và đánh giá task outcome trong simulator/robot thật là một cách kiểm control relevance. So với controller dùng exact simulator nếu có để tìm khoảng gap do learned model; so no-planning policy để tách lợi ích search. Giữ data, compute và selection budget, đồng thời xem model bị planner khai thác ở vùng nào.

Một model tuân thủ vài invariants vẫn có thể sai object identity hoặc timing làm planner thất bại. Một controller tốt trên task hẹp cũng không chứng minh model học mọi physical law. Bài vận dụng cuối: thiết kế một test card có hypothesis, observable/hidden variables, intervention, train/test ranges, unit-aware metric, uncertainty và failure criterion trước khi chạy. Worksheet cung cấp số để tính tay những khác biệt ấy; không tái lập PhyWorld hoặc chứng nhận model hiểu vật lý.
