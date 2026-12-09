# summary
## Chọn phương pháp bắt đầu từ feedback có thật
Nếu có demonstrations/text targets, SFT tối ưu likelihood trên prefixes/labels đã chọn; cần audit tokenizer, shifting/masks và data coverage. Nếu có preference pairs, DPO/IPO/SimPO tạo những objectives khác nhau với assumptions/reference/length contracts riêng; labels desirable/undesirable của KTO lại có interface khác. Không biến một bảng rankings thành scalar ground-truth reward chỉ bằng đổi tên cột. Xem HF1–HF7 và các nhánh DP/IP/SP/KT theo đúng feedback.
Nếu có task reward và khả năng rollout, viết RL objective rồi chọn estimator: PPO/value baselines, group-relative alternatives hoặc estimator khác theo sampling/variance/cost constraints. RLVR nói về verifiable reward setup, chưa quyết định duy nhất PPO hay GRPO. Nếu có teacher probabilities/samples ở đúng learner states, OPD là một candidate; nhiều teachers còn cần routing, visible conditioning và budget. [KD4](lesson:kd-contracts), [MI1](lesson:mi-objectives) và [MR11](lesson:mr11) giúp phát hiện objective nào khả thi với interface hiện có.
Đây là decision map có điều kiện, không là ranking tên thuật toán. Khi chỉ có text từ black-box teacher, selected-token log-ratio tới teacher chưa quan sát được; khi có pair labels nhưng no online feedback, một online-RL comparison cần thêm collection/access contract. Trước khi chọn recipe, viết task/population, available feedback, candidate baseline, intended objective và phép đo có thể phân biệt failure hypotheses.
## Nghiệm reward–KL có một gap certificate
Trong finite-context example đã cho, đặt Z=Σ_a q(a)exp(R(a)/β), với β>0,q normalized và dương trên actions đang xét, rewards hữu hạn. Vì log p*(a)=log q(a)+R(a)/β−logZ, thay vào KL(p||p*) và rearrange cho identity dưới. Nó kiểm mọi candidate distribution p trong simplex theo support assumptions, thay vì chỉ kiểm một grid hữu hạn gần nghiệm.
$$J(p)=\mathbb E_p[R]-\beta D_{\rm KL}(p\Vert q)=\beta\log Z-\beta D_{\rm KL}(p\Vert p^*). $$
KL không âm nên J(p)≤βlogZ, equality chỉ khi p=p*. Gap J*−J(p)=βKL(p||p*) là mathematical certificate trong bài toán này. Code dùng stable log-sum-exp và zero-mass convention, không chạy optimizer hoặc nhận đã chứng minh hội tụ một LLM. Nếu student family không chứa p*, optimum restricted family liên quan tới minimizing KL(p||p*) trong family khi minimum tồn tại; không tự đạt simplex optimum.
Nếu q(a)=0, candidate có positive mass ở action ấy nhận reverse-KL vô hạn; dùng reference support restricted hoặc explicitly đổi reference là decisions khác. Thêm hằng số vào mọi rewards không đổi p*, nhưng scale reward mà giữ β làm đổi trade-off. Reward-unit/β calibration, evaluator validity và state occupancy đều phải quay lại contract thực trước khi lấy closed-form result làm recipe.
## Hai loại evidence cho “giữ năng lực”
Ma trận checkpoint×domain giúp đo regression/forgetting, nhưng point score không tự chứng minh preservation trong population. Chọn domain-specific marginsδ, comparator và uncertainty unit trước khi claim noninferiority; “không significant” chưa là equivalence. [SY1](lesson:sy-retention-evidence) có averagegain+.6 nhưng một domain chưa qua lower-bound criterion, và ví dụ small statistically detectable decline vẫn noninferior theo margin đã chọn.
Preserve benchmark suite cũng chưa preserve unseen skills hoặc novel combinations. [MI3](lesson:mi-conditioning-composition) giữ distinction integration/composition, còn [MR8](lesson:mr8) giữ same-start recovery. Nếu constraints xung đột trong student family, báo feasible trade-off/task vector; đừng âm thầm đổi tolerance sau khi đã thấy nơi model yếu.
## Best checkpoint là kết quả của cả quá trình lựa chọn
Nếu teacher, LR, reward weight và checkpoint được chọn từ cùng validation, reported best score còn chứa selected noise. [SY2](lesson:sy-selection-validity) generalize toy40/60: mọi true qualities đều50 nhưng expected displayed max của4candidates là58.75. Điều đó không cấm tuning; nó đòi separate confirmation và search history đúng scope.
Khóa final evaluation trước khi dùng nó để đổi recipe; báo campaign costs, failed/unfinished runs và selection rules cạnh marginal selected-run cost. Repeated peeking vào ordinary intervals không tự giữ fixed-time coverage; no gradient qua test chưa làm test independent. [NE1](lesson:ne-efficiency) về target clocks và [CS2](lesson:cs-benchmark-evidence) về comparators được dùng cùng statistical claim card.
## Một capstone nhỏ có đủ chain of evidence
Chọn một failure mode: teacher label sai state, loss reduction đổi domain weights, clipped signal đổi gradient direction hoặc partial rollout sai group eligibility. Bắt đầu bằng source map và finite counterexample giữ đúng mechanism. Sau đó chọn một controlled baseline, held-out population, budget axis, retention margins và falsifier; nếu cần model runs, thêm independent units/design phù hợp. Fixed-replay diagnostic và full on-policy experiment trả lời hai questions khác.
Artifact cần có claim sentence, data/teacher/evaluator provenance, objective/graph, config/revision, planned versus executed commands, observed counts/raw outcomes khi có, selection log và limitations. Negative/inconclusive result có thể hữu ích nếu đã isolate được question; syntax-only pass chỉ là syntax evidence. [MR10](lesson:mr10), [CS1](lesson:cs-ablation-design) và [D5](lesson:g7-capstone) biến roadmap này thành các projects có thể bắt đầu nhỏ.
## Transfer sau khóa học phải được kiểm bằng thay giả định
Tự giải lại một fixture không nhìn nguồn, rồi đổi support, sampling policy, mask, denominator, teacher access hoặc budget để xem kết luận nào còn đúng. Một derivation đúng ở fixed prefix chưa là sequence theorem; exact finite optimum chưa là training convergence; copied source statement chưa là empirical reproduction. Ghi rõ cấp evidence của từng product bạn tạo ra.
Sau một khoảng giãn, thử một unseen variant và một counterexample do người khác đặt. Có thể nhận feedback từ AI nhưng kiểm lại assumptions/algebra bằng independent solution hoặc source; agreement giữa hai lời giải dùng cùng sai assumption chưa là confirmation. HS/LS hỗ trợ retrieval/transfer workflow, không biến quiz completion hay self-rated confidence thành chứng nhận research mastery.

# mr8
## Retention point score và evidence margin khác nhau
ĐặtΔ_d=new−baseline và tolerated lossδ_d trước evaluation. Với valid lower boundL_d, ruleL_d>−δ_d hỗ trợ noninferiority dưới protocol ấy; estimateΔ_d gần0 chưa đủ nếu interval rộng. Một mean trên domains có thể tăng trong khi một domain chưa đủ evidence giữ năng lực, và failed criterion chưa chứng minh regression vượt margin.
[SY1](lesson:sy-retention-evidence) phân biệt superiority, noninferiority, equivalence và simultaneous task-vector bounds. Giữ checkpoint/population/budget anchors đã chọn ở bài này; không đổi margin sau khi nhìn nơi curve xuống hoặc dùng preservation trên suite hữu hạn thay composition ngoài suite.

# mr9
## Chốt family và selection scope trước confidence claims
Ordinary interval cho một fixed procedure/time chưa tự bảo vệ score được chọn từ nhiều checkpoints, metrics hoặc slices. Lưu development/validation/test usage, chọn experimental unit đúng tầng và nói đang claim một domain, simultaneous intervals hay một all-pass retention statement.
[SY1](lesson:sy-retention-evidence) đặt margins/uncertainty units; [SY2](lesson:sy-selection-validity) giải winner selection, finite-family error control và repeated peeking. Correction không sửa invalid SE, pseudoreplication hoặc contamination; báo exploratory evidence như exploratory thay vì chỉ thêm một nhãn“significant”.

# mr10
## Protocol có thể dẫn tới ba kết luận hợp lệ
Trước study, ghi practical gain threshold, retention margins, primary cost axis và những outcomes sẽ phân biệt hypothesis với alternative. Kết quả có thể support improvement/retention, show a specific failure, hoặc inconclusive vì evidence chưa đủ. Inconclusive không đồng nghĩa equivalence hay algorithm chắc chắn kém.
Lưu trial/selection log và reserve confirmation theo [SY2](lesson:sy-selection-validity). [SY1](lesson:sy-retention-evidence) cho numerical noninferiority card; [Chương11](lesson:summary) nối objective/estimator correctness với claim-level evidence để manuscript không vượt quá experimental design.

# g7-capstone
## Nộp claim card cùng selection ledger
Ngoài config/logs, nộp comparator/population, metric units, intended practical gain/retention margins, uncertainty unit, family/selection protocol và interpretation của failed/unfinished runs. Một winning seed hoặc chosen checkpoint không thay distribution của training procedure. Search costs còn gồm các trials/teachers/evaluations đã dùng để chọn, không chỉ selected run.
[SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) cung cấp finite fixtures để tập reasoning trước khi có GPU runs. Nếu product mới chỉ là algebra/source audit, ghi đúng cấp evidence; không sinh fake model results để điền một report template. Hãy đưa một unseen variant và một falsifier vào capstone để kiểm transfer độc lập.

# cs-benchmark-evidence
## Selected rows và “không giảm đáng kể” cần claim khác
Mean gap, paired sampling uncertainty và selection over candidates/checkpoints là những layers riêng. A non-significant difference chưa xác nhận practical retention: cần tolerance margin và analysis đủ informative. Simultaneous per-domain intervals cũng không tự tương đương một global all-pass test.
[SY1](lesson:sy-retention-evidence) nêu các claim forms; [SY2](lesson:sy-selection-validity) mở rộng winner’s-curse toy từ2candidates thànhM và đặt independent confirmation. Rounded aggregate tables vẫn chưa cung cấp underlying SEs hoặc run variance để tự điền intervals cho authors.

# cs-ablation-design
## Factorial fit chưa giải post-selection inference
Chọn interaction hoặc task slice lớn nhất sau khi xem nhiều outcomes làm claim khác một preplanned factorial contrast. Replication/design đúng vẫn cần ghi primary estimand, practical effect threshold, retention constraints và selection history. Một4cell local toy có exact effect không tạo model-generalization uncertainty.
[SY2](lesson:sy-selection-validity) tách exploration với independent confirmation và finite-family claims. [SY1](lesson:sy-retention-evidence) đặt success rule có margin; budget-matched component comparisons ở bài này vẫn là prerequisite để không tráo total recipe effect thành component mechanism.

# mi-objectives
## Optimization weights chưa là statistical preservation evidence
Scalar objective có thể đặt một compromise theo weights nhưng claim “mọi domain giữ được” là một vector condition cần population/comparator/margins và measurements riêng. Positive average gain có thể đồng thời chứa harm hoặc inconclusive evidence ở một domain. Training loss trọng số nhỏ không tự là tolerance margin hợp lý cho task metric.
[SY1](lesson:sy-retention-evidence) có three-domain bounds và phân biệt simultaneous intervals với all-pass testing. Nếu utility trade-off cho phép một loss nhỏ, báo rõ tolerance; không gọi noninferiority là equality hoặc dùng Pareto stationarity làm empirical retention certificate.

# mi-conditioning-composition
## In-scope retention chưa là transport sang unseen conjunctions
Valid evidence trên từng domain×effort cell còn có population và information contract. Nó chưa xác nhận skills kết hợp trên unseen prompts hoặc router/deployment có same conditioning. Nếu new suite hỏi composition, chốt new estimand/cost/margins thay vì reuse một mean retention certificate.
[SY1](lesson:sy-retention-evidence) giữ scope của preservation claims; [SY2](lesson:sy-selection-validity) nhắc family-split/test access để novel combinations không được tune lặp rồi gọi là untouched transfer evidence. Data coverage và statistical error là hai questions cần giữ riêng.

# ne-efficiency
## Cost-to-target có selection và uncertainty unit
Nếu target score được chọn sau khi xem các curves, method thắng có thể hưởng selected metric/threshold. Predeclare target/cost clocks, persistence rule và treatment của unfinished runs; fixed-time CI hoặc two-hit confirmation chưa tự có sequential coverage.
[SY2](lesson:sy-selection-validity) nối repeated looks và total search budget, còn [SY1](lesson:sy-retention-evidence) thêm practical quality/retention thresholds. Một fast selected run không thay campaign cost hoặc reliability qua training runs; timing, task evidence và selection history cần report cùng nhau.

# kc-effort-budgets
## Allocation frontier cũng có thể bị chọn theo noise
Nếu estimate quality/cost cho nhiều controllers rồi report best validation frontier, displayed optimum còn chứa selected noise. Known-table toy của bài không có estimation uncertainty; deployment controller phải được fit/validate và confirm dưới observable input/cost contracts riêng.
[SY2](lesson:sy-selection-validity) tách candidate search với independent final evaluation. [SY1](lesson:sy-retention-evidence) giúp đặt domain-specific retention/violation margins nếu requirement là giữ quality khi giảm compute. Requested effort hoặc mean budget đúng chưa là enough evidence mọi constraint cells pass.

# hf-evaluation
## Non-significant preference change chưa là practical equivalence
Nếu Δ là difference của một preference metric đã chốt, noninferiority/equivalence cần margins đúng units và uncertainty phản ánh paired prompts/annotators. Không dùng failure-to-rejectΔ=0 làm bằng chứng no regression; weak/noisy judge có thể làm both policies khó phân biệt dù task quality khác.
[SY1](lesson:sy-retention-evidence) giải claim forms; [SY2](lesson:sy-selection-validity) giữ checkpoint/judge/rubric selection khỏi final confirmation. Những statistical contracts này không sửa validity của preference labels hoặc tự chứng nhận alignment toàn diện.

# learning-science
## Chấm transfer theo evidence product
Tự giải một ví dụ không nhìn nguồn rồi đổi một assumption: support, mask, behavior law, teacher interface hoặc denominator. Viết rõ theorem/claim nào mất điều kiện và đưa một counterexample. Đối chiếu independent algebra/source trước khi tự chấm chỉ vì lời giải nghe hợp lý.
[Chương11](lesson:summary) có reward–KL gap certificate; [SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) yêu cầu phân biệt mathematical toy, source statement, exploratory measurement và confirmatory evidence. Delayed retry trên unseen variant hữu ích hơn việc chỉ lặp lại đúng numbers vừa xem; đây là learning design, chưa phải hiệu quả đã đo trên website.

# learning-science-lab
## Evaluation của learning intervention cũng có selection
Nếu chọn những quiz/learners/timepoints có gain lớn rồi report, measured learning effect bị selection tương tự chọn benchmark rows. Khóa primary outcome, population, delayed-transfer task và assignment/analysis protocol trước study; giữ learner/task clustering và attrition/completion counts khi phù hợp.
[SY2](lesson:sy-selection-validity) cung cấp general selection logic, không cấp sẵn statistical validity cho một website A/B test. Một immediate quiz score tăng chưa xác nhận delayed transfer; independent products và uncertainty units phải theo question. Không gán learning efficacy cho nội dung mới chỉ vì HTML build hay syntax checks pass.
