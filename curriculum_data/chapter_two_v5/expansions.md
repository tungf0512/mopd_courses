# grpo
## Worked example: một nhóm GRPO từ reward tới backward

Cùng một prompt có hai responses A và B. A có hai action tokens, reward 1. B có ba action tokens, reward 0. Dùng population std, mean=0,5 và std=0,5, nên A_i là +1 và −1. Bỏ KL để nhìn actor term. Giữ masks, old log-probs và advantages cố định. Đặt clip range [0,8; 1,2]. Ở lần learner score này, ratios của A là [1,3;0,9], của B là [0,7;1,1;1,0].

- A có advantage +1. Raw products là [1,3;0,9], clipped products [1,2;0,9]. Lấy min cho [1,2;0,9]. Token đầu ở plateau, token hai còn gradient.
- B có advantage −1. Raw products là [−0,7;−1,1;−1,0], clipped products [−0,8;−1,1;−1,0]. Lấy min cho [−0,8;−1,1;−1,0]. Token đầu cũng ở plateau, lần này do ratio đã xuống dưới biên.
- Mean từng response rồi mean group cho ((2,1/2)+(−2,9/3))/2=1/24. Nếu dùng mean của cả năm valid tokens, surrogate bằng −0,8/5=−0,16. Khi minimize thì đổi dấu scalar đã chọn. Hai giá trị có thể khác dấu vì weighting khác nhau, không tự cho biết task quality đi lên hay xuống.

Với response mean, gradient của token A thứ hai theo current log-prob là +0,9/(2×2)=0,225 ở dạng maximize. Hai tokens B còn active góp −1,1/(2×3) và −1/(2×3). Đây là các hệ số trước score gradients theo parameters. Vì weights được chia sẻ, không đọc ra ảnh hưởng cuối cùng lên từng probability chỉ bằng dấu ba số. Nếu cả batch tại actor=old trước step, ratios bằng 1 và những plateau ở ví dụ này chưa xuất hiện. Trong toy trên ta đang soi một lần scoring sau khi actor đã khác old.

## Tự chọn thuật toán bằng một câu hỏi có thể kiểm chứng

Nếu dễ có nhiều responses và verifier đáng tin, bắt đầu với một objective group-relative đã khai báo đủ G, std, eps, masks, KL và reduction. Nếu rollouts dài, ít groups mixed, hoặc các prefixes cần phân biệt credit, thử đối chiếu một learned critic hoặc prefix estimates trên cùng rollout budget. Nếu intended goal là học từ distributions của teacher trên chính student prefixes, chuyển sang [OPD](lesson:opd) và đổi rõ nguồn supervision. Nên giữ riêng các budget gồm generated tokens, checker calls, optimizer steps và wall time để hiểu vì sao hai methods có thể cho kết quả khác nhau.

Ba bài nối theo thứ tự [GR1](lesson:gr-group-design) về group size và sampling, [GR2](lesson:gr-credit-design) về prefix credit, và [GR3](lesson:gr-update-audit) về truy vết update. Dùng chúng để giải ba câu hỏi: vì sao batch có nhiều nhóm mà gradient vẫn yếu, vì sao response thắng có thể chứa action kém, và làm sao tách rollout mismatch khỏi lỗi group reducer.

# rl-basics
## Một token thuộc policy và một observation thuộc môi trường

Một agent nhận đề, sinh action gọi máy tính, thấy kết quả rồi sinh đáp án. State theo policy gồm cả lịch sử gồm câu hỏi, call, tool result và tokens đã sinh. Action probabilities chỉ xuất hiện ở những vị trí agent tự quyết định. Tool result có thể ảnh hưởng các action tiếp theo vì đi vào history, song không được nhân policy score như một token do agent sample. Đánh dấu observation mask và action mask trên cùng trace để đọc return.

Nếu tool bị timeout bên ngoài task, hỏi protocol đang coi đó là terminal failure hay truncation. Với terminal failure, người huấn luyện có thể đặt reward 0 theo định nghĩa task. Với external time limit, bootstrapping có thể phù hợp khi giá trị được định nghĩa cho phần còn lại. Hai choices tạo bài toán khác. Xem [R7](lesson:rl-td), [R10](lesson:rl-actor-critic) và [GR2](lesson:gr-credit-design).

# rl-value
## Cùng action, đổi continuation thì Q đổi

Một bước chọn A dẫn tới một prefix dễ tiếp tục. Với continuation policy π, xác suất terminal success sau A là 0,8 và sau B là 0,2, nên V=0,5 nếu π chọn A,B đều. Với continuation policy yếu hơn, cùng history có q_A=0,4 và q_B=0,3. V lúc này là 0,35 nếu vẫn giữ probabilities bước đầu. Advantage của A thu hẹp từ 0,3 còn 0,05. Đây là ví dụ Q của cùng action thay vì hai nhãn action “đúng” và “sai” cố định.

Giữ policy continuation cùng checkpoint khi đo các nhánh. Nếu A được chấm bằng model đắt hơn còn B dùng model thường, chênh lệch chưa nói riêng về action. Một critic học từ rollouts của nhiều versions cần contract về policy mà value đang xấp xỉ. [GR2](lesson:gr-credit-design) dựng phép đo nhánh và self-check.

# rl-pg
## Reward quá khứ triệt tiêu trong kỳ vọng như thế nào?

Tại thời điểm t, cho history H_t và mọi rewards đã biết trước action a_t. Gọi C(H_t) là tổng reward quá khứ. Điều kiện theo H_t, E[C(H_t)∇logπ(a_t|H_t)|H_t]=C(H_t)∇sum_a π(a|H_t)=0. Vì thế bỏ rewards quá khứ khỏi coefficient của action t giữ cùng kỳ vọng. Nếu có γ, viết rõ discount ngoài score hay trong return từ t để khớp objective ban đầu.

Một score label do process verifier xem cả suffix không còn là một con số đã biết trước a_t dù nó gắn với tên bước trước t. Bỏ label ấy theo timestamp trong log có thể đổi gradient. Phải xem dependency của reward khi dùng causal masking hoặc reward-to-go. [CA3](lesson:ca-expectations) giải điều kiện đổi expectation với gradient và [GR2](lesson:gr-credit-design) nối sang branch evaluation.

# rl-ppo
## Một rollout, hai learner steps

Giả sử policy tại lúc sinh và old policy đều gán 0,4 cho action đã chọn. Trước optimizer step đầu, actor còn đúng old, ratio bằng 1. Sau khi cập nhật bằng cả minibatch, actor cho 0,52, nên ratio ở lần score tiếp theo là 1,30. Với advantage +1 và ε=0,2, token đó ở plateau của clipped surrogate. Lấy 0,52 làm old mới dù batch vẫn do 0,4 sinh sẽ xóa dấu vết drift trong ratio. Muốn refresh old, xác định lại data collection protocol.

Gradient accumulation giữ actor cố định khi cộng gradients qua microbatches, còn hai optimizer steps thật sẽ áp update ở hai parameter points khác nhau. Khi ghi log, tách số rollouts, optimizer steps và số lần reuse. [GR3](lesson:gr-update-audit) thêm một bảng để phân biệt drift do optimizer với chênh lệch behavior từ engine sinh.

# rl-td
## Hai masks cho cùng transition bị cắt

Một episode bị cắt do giới hạn thu thập sau transition reward 1, V(s)=2 và V(final observation)=5, γ=0,9. Nếu objective tiếp tục qua time limit, δ=1+0,9×5−2=3,5. Nếu đây là terminal của nhiệm vụ, δ=1−2=−1. Trong cả hai trường hợp, nếu row tiếp theo của buffer là episode đã reset, trace không chạy sang episode mới. Bootstrap mask và trace-continuation mask trả lời hai câu hỏi.

Muốn kiểm, tạo buffer hai episodes và đặt TD error ở row đầu episode mới rất lớn. Advantage của episode cũ phải không đổi khi bạn thay row mới. Thử tiếp thay final observation value trước reset để thấy chỉ trường hợp cho phép bootstrap bị ảnh hưởng. [R10](lesson:rl-actor-critic) áp vào GAE với chuỗi δ hữu hạn.

# rl-dqn
## Tách lỗi bootstrap khỏi maximization bias

Cho online Q ở next state là [3;2] và target Q [1;4]. DQN dùng max target Q là 4. Double DQN lấy argmax từ online Q, chọn action đầu, rồi chấm bằng target Q là 1. Với reward 1, γ=0,9, targets lần lượt 4,6 và 1,9 trên nonterminal transition. Với terminal thật, cả hai dùng target reward 1. Nếu next observation thuộc episode mới vì auto-reset, chênh lệch có thể do state sai chứ không chỉ do selection/evaluation bias.

Khi loss chỉ cập nhật online Q cho action đã lấy, target thường được detach. Replay làm phân phối transitions trong batch khác policy rollout hiện tại. Cần đọc coverage trong replay và tần suất sync target. Không dùng training TD error thấp làm bằng chứng greedy policy tốt. [R14](lesson:rl-evaluation) tách data law, policy được chấm và metric.

# rl-actor-critic
## Sai ở critic có thể lan dài qua GAE ra sao?

Giả sử ba TD residuals trên cùng episode là [0;0;1], γ=0,9, λ=0,8 và trace cùng đoạn không bị cắt. Từ cuối đi ngược cho advantages [0,5184;0,72;1]. Nếu residual cuối đổi từ 1 thành 2, cả ba advantages tăng gấp đôi trong toy này. Nếu row cuối thực ra là episode mới, contribution đó phải bị cắt ở boundary. Đây là đặc tính recurrence, không phản ánh causal importance của mỗi action.

Khi đánh giá critic, tách return targets đã thu dưới behavior, prediction error theo prefix depth và effect lên actor. Critic có error nhỏ trung bình có thể sai có hệ thống gần điểm quyết định hoặc phần state bị timeout. Hãy xem paired prefix branches dưới same continuation của [GR2](lesson:gr-credit-design), sau đó so variance, compute và quality với group baseline trên cùng budget.

# rl-pomdp
## Đủ thông tin cho critic khác đủ thông tin cho actor

Một trạng thái ẩn là bài toán đơn giản hay khó, nhưng observation đầu đều là cùng ký hiệu ?. Prior hai trạng thái bằng nhau. Sau một quan sát “tín hiệu cao” xuất hiện với xác suất 0,8 trong trạng thái khó và 0,2 trong trạng thái đơn giản, belief về trạng thái khó thành 0,8. Nếu policy chỉ nhìn observation hiện tại mà bỏ tín hiệu nhận ở bước trước, nó không xây được belief giống policy giữ history.

Trong training có thể để critic dùng nhãn khó/dễ đã biết mà actor triển khai không thấy. Với baseline ở score update, kiểm conditional dependence: critic signal cần được giữ cố định cho phép tính actor, và thông tin đặc quyền không được tiết lộ chính sampled action theo cách làm hỏng expected-zero baseline. [U9](lesson:u-pvf) mở rộng điều kiện và cách so với critic từ observation thường.

# rl-shaping
## Potential tại terminal có thể phá phép triệt tiêu

Cho γ=1 và hai trajectories từ cùng s₀. Nếu terminal potentials lần lượt 3 và 0, tổng F trên hai trajectories lệch đúng 3, dù potential chỉ phụ thuộc states. Một task reward terminal khác nhau sẽ bị trộn thêm chênh lệch này. Chọn cùng terminal potential, thường bằng 0, là một cách giữ chênh lệch returns giữa các hành động trong toy này. Với γ<1 và bất đồng độ dài, một terminal potential hằng số khác 0 vẫn nhân γ^T và có thể tạo khác biệt.

Để đánh giá process shaping, log cả original task reward và added shaping components. Giữ verifier độc lập để thấy một policy có đang tối ưu bonus dễ đo hơn task không. [GR2](lesson:gr-credit-design) theo ví dụ một PRM thích bước B nhưng continuation thành công thường hơn sau A.

# rl-evaluation
## Cùng score, khác đơn vị sai số

Nếu hai policies trả lời cùng 50 prompts và mỗi prompt có 8 draws, 400 responses không biến thành 400 prompts độc lập. Tính prompt-level difference sau khi áp metric theo từng prompt. Resampling ở prompt level giữ tất cả draws và cả hai policies của cùng prompt đi chung nếu mục tiêu là suy ra prompts mới. Nếu câu hỏi chỉ là variability trên đúng benchmark đã khóa, cố định prompts và thiết kế replication quanh decoder randomness hoặc training seeds theo câu hỏi.

Với OPE, ESS của weights là một chỉ dấu tập trung, không thể khôi phục branches behavior không ghé. Report support/missing actions, horizon, weight transform và unit của ESS. So một tail diagnostic với Monte Carlo confidence interval chưa đủ nếu logging policy thiếu probabilities hoặc dùng history sai. [MC1](lesson:mc-design) và [GR3](lesson:gr-update-audit) nối hai nguồn bất định này.

# pg-surrogate
## Phân biệt thay action và thay nơi ghé

Behavior chọn nhánh B ở bước một với xác suất 0,1. Target chọn B với 0,4. Ở bước hai sau B, behavior và target cùng conditional action law. Ratio của action bước hai là 1. Prefix B dưới target vẫn được ghé gấp 4 lần behavior. Nếu statistic chỉ xuất hiện sau B, reweight bằng action ratio 1 sẽ giữ kỳ vọng theo behavior occupancy. Với cùng dynamics và support, prefix ratio 4 phản ánh đúng thay đổi mass của nhánh toy.

Bài tập là ghi ba cột prefix ratio, local action ratio và trajectory ratio, rồi chọn cột phù hợp với quantity cần đo. PPO dùng fixed rollout occupancy trong local surrogate và lý giải sai số theo distribution shift. Còn một OPE estimator muốn định lượng expected return của target cần weights phù hợp với cả history. [GR3](lesson:gr-update-audit) dùng cùng tách vai trò khi kiểm train–inference.

# pg-clipping
## Tách tỉ lệ ngoài biên khỏi tỉ lệ ở plateau

Với ratios [1,4;1,4;0,7;0,7], advantages [+1;−1;+1;−1] và clip [0,8;1,2], cả bốn samples ngoài interval. Chỉ mẫu thứ nhất và thứ tư ở plateau: upper bound với advantage dương, lower bound với advantage âm. Nếu metric log “outside” cho 100% và “plateau” cho 50%, hai con số có thể cùng đúng. Ghi denominator và weighting khi một response dài có nhiều ratios ngoài interval.

Thử thêm hai tokens mask=0. Chúng không tham gia vào statistic trên valid actions hoặc actor loss. Nếu aux/KL tính trên mask khác, ghi riêng numerator. Đổi clip bounds, clipping on weights và token dropping là các can thiệp khác nhau. [U2](lesson:u-gspo) so hai biến thể, [GR3](lesson:gr-update-audit) dựng bảng kiểm.

# pg-group-statistics
## Trung bình leave-one-out có thể nhìn thấy chính action qua phụ thuộc

Với G=2 iid Bernoulli và rewards là action, baseline của sample thứ nhất là reward thứ hai. E[score_1 reward_2]=0 vì độc lập. Nếu dùng shared draw khiến A₂=A₁, leave-one-out advantage bằng 0 dù expected raw gradient theo logit là p(1−p). Mỗi draw riêng lẻ vẫn Bernoulli đúng p. Điều hỏng là joint law dùng trong proof, không phải marginal distribution của một response.

Beam, shared prefix, sampler chọn một winner để sinh các variants và retry dựa trên kết quả có thể tạo dependency khác nhau. Tự solve proof ở cấp group rồi đo actual mixed rates và valid-label rates. [GR1](lesson:gr-group-design) bổ sung exact expectation cho binary group và so compute khi tăng G.

# pg-kl-gradients
## Cùng một số k3, khác phép vi phân trong code

Giữ fixed sampled action. Viết δ=log q(a)−log p(a), k3=exp(δ)−1−δ. Nếu q và action đều được giữ cố định, derivative của k3 theo log p là 1−exp(δ). Với p(a)=0,25 và q(a)=0,50, k3=1−ln2≈0,307 và derivative bằng −1. Nếu detach cả k3 trước khi cộng vào loss, scalar value vẫn 0,307 nhưng direct derivative bằng 0. Nếu đưa nó vào detached reward, gradient có thể đi qua score term theo recipe, chứ không chạy qua k3.

Muốn kiểm analytic KL gradient, dùng vocabulary nhỏ để cộng cả hai actions và lấy derivative đúng graph. So sample estimator với kỳ vọng dưới đúng sampling law rồi mới so với finite difference của exact sum. Đổi sample refresh, ratio hoặc KL mask có thể đổi gradient target. [IT4](lesson:it-relative-entropy) nhắc support và [GR3](lesson:gr-update-audit) nhắc policy versions.

# pg-weighting
## Hai prompt có số responses hữu hiệu khác nhau

Giả sử prompt A giữ lại 2 responses với sequence losses [1;1], prompt B giữ lại 4 responses với [3;3;3;3]. Mean theo prompt cho (1+3)/2=2. Mean theo responses cho (2+12)/6=7/3. Khi chỉ thay quota ở prompt B, mean response ngầm đổi mức ảnh hưởng của B. Nếu drop một response vì checker ERROR sau khi đã tính group advantages, nhóm được tối ưu có thể giữ stats của một member không còn trong loss. Chọn policy xử lý lỗi và nơi tạo stats từ đầu.

Thể hiện reduction bằng ba cấp: per-action numerator, per-response denominator nếu dùng, rồi per-prompt hoặc global denominator. Đối chiếu trước và sau split qua devices khi weights còn cố định. [GR1](lesson:gr-group-design) tách quota khỏi retained prompt population.

# vr-estimators
## Cùng một nhóm, so raw mean, leave-one-out và std

Với rewards [1,0,0,0], mean=1/4. Centered advantages là [3/4,−1/4,−1/4,−1/4]. LOO cho [1,−1/3,−1/3,−1/3]. Std population √3/4 cho [√3,−1/√3,−1/√3,−1/√3]. Với đúng nhóm này, các vectors proportional, nhưng hệ số để chuyển normalized sang raw phụ thuộc mỗi nhóm. Một group [1,1,0,0] có std 1/2, nên scale khác group có một success.

Khi clip bắt đầu hoạt động, việc hệ số cùng nhân positive constant có thể giữ sign/plateau của từng term trong fixed batch, nhưng KL, gradient-norm clipping và optimizer state làm thay actual update. Đặt cùng budget và tách từng thay đổi của reward/advantage/reduction nếu muốn quy kết tác động. [GR1](lesson:gr-group-design) đi từ hai nhóm cụ thể tới binomial expectation.

# vr-systems
## Khi retry có điều kiện đổi composition và chi phí

Hai prompt classes có cùng tỷ trọng nguồn. Với q_accept lần lượt 0,875 và 0,3438, sampling đề mới ở mỗi attempt rồi chỉ giữ mixed groups cho accepted mix khoảng 71,8% và 28,2%. Nếu mỗi prompt đã có quota và được retry đến khi thành công, mix có thể giữ 50/50 nhưng class khó tốn khoảng 2,91 group attempts cho một slot, trước chi phí token/length. Có retry cap thì report dropped prompts theo class và số groups còn thiếu.

Tách counter generated tokens, completed outputs, verifier-valid outputs và optimized tokens. Không dùng accepted count làm chi phí rollout. Nếu truncation khác theo class, per-group cost còn thay đổi. [GR1](lesson:gr-group-design) suy cơ chế giữ nhóm và [GR3](lesson:gr-update-audit) nối log qua các tầng update.

# vr-evaluation
## Phân biệt chênh lệch nhiều lần thử với đổi selector

Cho mỗi prompt sinh bốn responses và giữ cả bốn outcomes. Một run có [0,0,1,0] ở prompt toy. Oracle pass@4 bằng 1 trên prompt đó. Accuracy của selector là reward của index nó chọn, có thể bằng 0. Để so hai selectors, giữ cố định candidate pool và tính paired differences. Để so policies sinh candidates, giữ selector, budgets và decoding rule theo cùng contract. Nếu thay cả generator và selector, kết quả hợp lệ cho pipeline mới nhưng chưa tách tác động từng phần.

Báo number of prompts, sampling seeds, inference tokens, verifier calls và failure policy. Với checkpoint được chọn dựa vào dev, giữ final evaluation set riêng. [MC1](lesson:mc-design) cung cấp cách ghi paired units, [GR3](lesson:gr-update-audit) dùng independent quality để đọc dashboard training.

# u-drgrpo
## Thiết kế ablation để không đổi đồng thời hai trục

Dựng bốn recipe: có/không chia std, và response-length mean/fixed denominator. Giữ prompt sampler, frozen rollout batch, masks, clip bounds và rewards giống nhau ở lần đối chiếu. So group weights và gradient contribution theo response length trên cùng batch. Một so sánh baseline với “đổi cả hai” chỉ giúp đo hiệu ứng gộp. Muốn biết thay đổi nào gây length drift, cần hai comparison riêng và một run kết hợp để thấy interaction.

Ở [GR1](lesson:gr-group-design), bỏ scale theo std có thể đổi expected gradient theo prompt dù không có length effects. Ở [PG5](lesson:pg-weighting), bỏ response length normalization cũng thay contribution ngay cả khi rewards giữ nguyên. Report cùng training/rollout budget và response-length slices khi diễn giải kết quả end-to-end.

# u-gspo
## Một completion có ratio lớn và nhỏ ở hai token

Cho token ratios [2;0,5], advantage dương và upper clip 1,2 để minh họa. Product ratio của chuỗi bằng 1, geometric mean của GSPO cũng bằng 1 trong toy này. GSPO không ở plateau cho cả chuỗi tại điểm này. GRPO cắt lợi ích của token ratio 2, nhưng token ratio 0,5 còn derivative. Nếu cả hai ratios là 1,1, full trajectory ratio bằng 1,21 trong khi geometric mean bằng 1,1. Geometric mean là score cho surrogate GSPO, không phải full trajectory change-of-measure factor.

Ở CISPO, lấy clipped importance factor làm detached multiplier của log-prob, nên upper cap thay scale chứ không tạo PPO plateau tại cùng case. Gradient còn tùy nonzero advantage, masks và normalization. Đối chiếu graph của ba phương pháp trên cùng batch nhỏ trước khi so “số token được dùng”. [GSPO](https://arxiv.org/html/2507.18071v1), [MiniMax-M1](https://arxiv.org/html/2506.13585v1)

# u-mismatch
## Cô lập version drift khỏi engine drift

Lấy đúng một response và ba lần score: log-prob đã ghi khi sinh, old checkpoint chạy qua learner, current checkpoint chạy qua learner. Giữ prompt, history, token ID và mask. Chênh log(old)−log(behavior) gồm engine/sampler difference khi checkpoints thật sự giống. Chênh log(current)−log(old) cho learner drift nếu cùng scoring rule. Nếu rollout checkpoint khác old, cột đầu còn chứa lag, vậy cần replay lại đúng rollout checkpoint trong learner để tách hai nguồn.

Bắt đầu bằng no-update run nhỏ với decoding contract giống nhau. Chỉ khi đã xác nhận aligned logits mới thử thay kernel, dtype hoặc replay routing. Với truncated samplers, giữ log-prob sau transforms nếu objective cần behavior ratios. [GR3](lesson:gr-update-audit) có ví dụ ratio và ESS qua các bảng.

# g6-difficulty
## Difficulty proxy phụ thuộc label noise và số lần thử

Một prompt thật sự luôn thất bại nhưng verifier gán nhầm pass với probability 0,1 độc lập qua samples. Với G=4, mixed-rate theo nhãn là 0,3438 dù tỷ lệ mixed theo task truth là 0. Ngược lại, một prompt p=0,1 có thể có nhiều all-fail groups chỉ vì số draws ít. Xem accuracy của checker theo difficulty strata trước khi dùng mixed-rate làm curriculum feedback.

Nếu gộp phân bố outcomes qua prompt variants có một shared mode, iid assumptions phải kiểm lại. [GR1](lesson:gr-group-design) cho hai setups cùng pass@1 0,5 nhưng mixed rates 0,875 và 0,5888. Dùng labels all-pass/all-fail làm số đo có uncertainty, giữ counts đầu vào và retries theo prompt family.

# g6-sampler
## Đo chi phí của quota và chi phí của lọc

Giữ 100 successful groups từ các đề dễ khác với 100 groups từ các đề khó nếu expected retries khác nhau. Báo cả attempts, generated tokens, checker calls và accepted prompts để so throughput. Nếu dùng curriculum động, export sampling weights tại từng checkpoint, strata size và rule cập nhật proxy. Khi logging chỉ ghi prompts đã giữ, không thể reconstruct acceptance mechanism từ accepted dataset một mình.

Một comparison kiểm curriculum nên dùng chung init, data pool và compute budget, có một arm uniform và một arm điều chỉnh quota. Báo score theo difficulty buckets đo bằng một protocol evaluation đã khóa. [GR1](lesson:gr-group-design) tách cơ chế fresh-prompt sampling và retry cùng prompt.

# g6-credit
## Process label và đối chứng theo action

Một trace đúng có thể chọn một bước cồng kềnh rồi được bước sau cứu. Trace sai cũng có thể chứa một bước hợp lý trước khi sai ở suffix. Để biết bước A hay B hữu ích tại một prefix, cố định history, ép từng lựa chọn rồi chạy cùng continuation policy. [GR2](lesson:gr-credit-design) tính một ví dụ có Q(A)=0,8 và Q(B)=0,2 dù hai outcomes của một group có dấu ngược.

Nếu mục tiêu là chọn lời giải bằng PRM, measure ranking action theo local-validity hoặc eventual-return label phải được phân biệt. Nếu mục tiêu là cập nhật actor, bonus cho bước đúng có thể đổi objective so với terminal reward. Đo độc lập accuracy cuối, cấu trúc lời giải và token cost để thấy trade-offs thay vì suy từ PRM train loss.

# u-entropy
## Entropy giảm có thể là cải thiện hoặc mất coverage

Cho một prefix có probability đáp án đúng tăng từ 0,5 lên 0,9 trong một toy hai outcome, entropy giảm nhưng success tăng. Ở prefix khác, nếu probability 0,9 gán cho đáp án sai, entropy cũng giảm nhưng quality đi hướng khác. Dashboard chỉ thấy mean entropy không phân biệt hai tình huống. Ghép metric với sampled reward, independent accuracy, distinct answer counts và length/truncation trên cùng slices.

Đo entropy của raw logits và của behavior sau temperature/top-p thành hai cột riêng nếu cần chẩn đoán. Trước khi gọi “collapse”, kiểm phân bố prefixes, decoder config và việc mean bị dominated bởi responses dài. [IT9](lesson:it-measurement) suy measure và reduction, [GR3](lesson:gr-update-audit) ghép theo batch provenance.

# rlvr
## Pass@k bão hòa có thể che một chênh lệch lớn ở pass@1

Trong toy iid cùng prompt, nếu pass@1 tăng từ 0,1 lên 0,2 thì pass@10 tăng từ 1−0,9¹⁰≈0,651 lên 1−0,8¹⁰≈0,893. Nhưng pass@100 của cả hai đã rất gần 1. So riêng tại k=100 sẽ làm chênh lệch trông gần 0 dù một draw đã tốt gấp đôi theo tỷ lệ. Một prompt có zero successes sau 8 draws cũng có thể có p=0,1 với xác suất 0,9⁸≈0,43. Cần báo đường cong, counts và uncertainty theo prompt.

Để đọc capability claim, giữ decoder, timeout, token budget và verifier cùng semantics cho hai checkpoints. Pair prompts rồi so slices như in-distribution, composition mới và task family thay đổi. Chênh lệch trong finite-budget coverage là thứ ta trực tiếp quan sát. Nguyên nhân có thể là reweighting, exploration, search hoặc việc học từ feedback, cần các đối chứng khác nhau để phân biệt.

# u-spurious
## Tách giám sát có thông tin khỏi nhiễu cùng tỷ lệ positive

Giả sử true reward nhị phân, action A đúng còn B sai. Reward được shuffling độc lập có cùng mean nhưng expected reward-score covariance bằng 0 trong toy bandit. Vì vậy train improvement dưới noisy recipe cần kiểm correlation còn sót, sampling, normalization, clipping và training distribution. Không đọc kết quả từ tỷ lệ positive reward một mình.

Đối chứng cho một recipe có checker nhiễu có thể là cùng prompts, budget và initial weights với oracle reward, checker đang dùng, và label shuffle theo protocol được ghi trước. Báo confidence intervals theo training seeds và quan sát score của một checker độc lập. Synthetic shuffle không đại diện mọi reward noise, đặc biệt khi false positives tập trung ở một dạng output mà policy học cách sinh.

# u-scalerl
## Fit đường cong trên một phân đoạn chưa thấy plateau

Giả sử hai fits cho prediction gần nhau trên compute đã đo, nhưng một fit dự đoán bão hòa tại 70 và fit kia tại 85. Nếu không có điểm gần hai plateau, tail predictions có thể đều tương thích với noise. So holdout ở budget gần dải đã quan sát, report prediction intervals và thử nhiều initializations của fit. Giá trị asymptote là parameter estimate dưới một curve family.

So runs theo generated tokens, learner update count hoặc FLOPs chỉ khi biết trục compute đang trả lời câu hỏi nào. Overlong outputs có thể làm một run tốn nhiều tokens dù optimizer step count giống nhau. Theo dõi task score và cost cùng lúc trước khi diễn giải cả epsilon clip hay precision setting làm “nâng trần”. [GR3](lesson:gr-update-audit) ghép accounting với dashboard.
