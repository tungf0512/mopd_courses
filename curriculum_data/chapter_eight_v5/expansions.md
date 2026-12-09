# nemotron
## Đọc thứ tự stages và nguồn teacher như hai đồ thị khác nhau
§4.1 mô tả đường chính IF-RL → Multi-domain RL → MOPD → RLHF → Long-context → Code → SWE. §4.4 đồng thời nêu teacher RLHF. Một teacher đã tối ưu RLHF không bắt buộc là checkpoint được tạo bởi đúng node RLHF nằm sau MOPD trong hình đường chính: teacher có thể đến từ một run/checkpoint đã sẵn có. Report không cung cấp ở đây một execution DAG đầy đủ có hashes và timestamps để tái dựng mọi nhánh. Vì thế giữ hai statements đúng nguồn, không tự vẽ teacher “từ tương lai” hoặc khẳng định authors lặp toàn cascade định kỳ.
Để tái lập, thêm teacher manifest gồm checkpoint hash, ancestor/init, domain, selection split, thời điểm có sẵn, prompt source và inference interface. Same SFT lineage giúp tương thích tokenizer/vocabulary theo report; nó không bảo đảm teacher tốt trên mọi student prefix. Chọn checkpoint bằng validation rồi đánh giá trên held-out test; “best benchmark teacher” không đồng nghĩa teacher có teaching utility cao nhất, như [CS2](lesson:cs-benchmark-evidence) và [MI2](lesson:mi-teacher-complementarity) phân biệt.
## Viết rõ sampled-token objective trước khi nói “neo KL”
Ở prefix s_t=(x,y_<t), report §4.4 định nghĩa a_t=log q_d(y_t|s_t)−log p_train(y_t|s_t). Student inference engine sinh response; domain teacher score cùng selected token và prefix. Đây là selected-token log-probability gap, không cần truy xuất một vector teacher targets ra ngoài engine. Dù vậy teacher vẫn thực hiện forward/scoring; interface nhỏ hơn chưa tự cho một cost bằng không.
$$a_t=\log q_d(y_t\mid s_t)-\log p_{\rm train}(y_t\mid s_t),\qquad r_t={p_{\rm train}(y_t\mid s_t)\over p_{\rm inf}(y_t\mid s_t)}. $$
$$w_t=\operatorname{sg}(r_t)\,\mathbf1[0.5\leq r_t\leq2],\qquad L=-\mathbb E\left[{1\over|V(y)|}\sum_{t\in V(y)}w_t\operatorname{sg}(a_t)\log p_{\rm train}(y_t\mid s_t)\right]. $$
V(y) là tập response positions hợp lệ; không tạo một mean nếu tập rỗng. Stop-gradient trên cả advantage và multiplier quyết định backward contract của surrogate. Token có r=2,5 bị loại contribution theo công thức, không được giữ với weight 2 như ratio clamp. [TM1](lesson:tm-policy-laws) nhắc local ratio chưa sửa toàn prefix occupancy; [TM2](lesson:tm-selection-bias) giải thích bias và denominator sau filtering.
Tại fixed prefix có p_inf=p_train=p, full support và không mask, E_p[a]=−KL(p||q_d). Một token có a>0 không chứng minh đáp án đúng; sample mean advantage hoặc surrogate loss đang giảm cũng chưa là full-sequence KL đang giảm. Khi behavior khác train hoặc token bị lọc, phải viết expectation tương ứng trước khi gọi một plotted statistic là KL. Không có hard constraint KL≤δ trong surrogate trên và không có guarantee mọi năng lực được giữ.
## Hyperparameters cần gắn với đúng experiment
§4.4 nêu mặc định 128 prompts × G=4, tức 512 responses/update; một cấu hình thử sau dùng 512 prompts × G=1 với final results tương tự và optimization hơi ổn định hơn theo report. Hai cấu hình có cùng response count nhưng số prompt draws khác; số unique prompt IDs còn phụ thuộc sampling/reuse. Teacher cost còn phụ thuộc lengths và prefixes. Với OPD, G=1 vẫn có token gap tới teacher; không gặp định lý “mọi centered within-group outcome advantages bằng 0” của một group-reward estimator.
Report dùng LR 2×10⁻⁶, warm-up từ 2×10⁻⁷ trong 30 optimization steps và ratio interval [0,5;2,0]. Warm-up có thể chiếm phần lớn một run vài chục updates. Khi so curves, ghi LR clock, successful/skipped steps, batch/reuse và mask rates. Những con số này là reported recipe, không phải khuyến nghị hyperparameters tối ưu cho model khác; [GR1](lesson:gr-group-design) và [OP3](lesson:opt-training-step) giúp kiểm đúng đơn vị.
## Đọc Table 3 bằng hai outcomes riêng
Initial có Hard Prompt 71,5 và Creative Writing 40,6. MOPD ở step 52 đạt 85,5/71,0; gains là +14,0/+30,4 điểm. RLHF ở step 100 đạt 81,7/68,6, ở step 160 đạt 80,7/71,2. So MOPD52 với RLHF160 cho gaps +4,8/−0,2. Vì vậy “vượt cả hai metrics” là sai ở comparator160, còn comparator100 cho một statement khác. Không lấy score100 cho một cột và160 cho cột kia rồi gọi đó là một checkpoint chung.
Table mô tả observations ở các evaluation checkpoints, không đưa paired item outcomes hay run-level uncertainty tại đây. Gap−0,2 không tự cho statistical significance và cũng không được sửa thành tie theo ý người đọc. AIME25 curve là math-only setting, dùng avg@64 theo Figure3; đừng đồng nhất nó với một single deterministic solve hoặc multi-domain Table3. Ghi metric/evaluation budget khi so bài toán khác.
## Một recovery protocol có thể phản chứng
Bắt đầu arms từ cùng pre-recovery checkpoint và lập matrix checkpoint×domain. So no-update, prompt replay/SFT-style matching và OPD nếu câu hỏi là tác dụng recovery recipe; thêm fixed-budget multi-domain RL nếu câu hỏi là lựa chọn vận hành. Chọn target gồm một task vector: ví dụ synthetic math≥90 và IF≥80 tại cùng checkpoint, thay vì average hai percentages khác benchmark. Teacher scores là anchors để so, chưa là achievable joint target trong student family.
Muốn kiểm giả thuyết “entropy/length gây math regression”, trước tiên giữ evaluator và test-time budget cố định, log entropy ở fixed-prefix probes riêng với entropy trên changing on-policy states, và stratify response lengths. Sau đó thiết kế interventions cùng budget cùng start, kiểm independent math accuracy và retention. Entropy thấp có thể đến từ policy tốt hơn hoặc mất alternative paths; correlation với length chưa isolate cơ chế. [U4](lesson:u-entropy), [MR8](lesson:mr8) và [CS1](lesson:cs-ablation-design) cung cấp các distinctions cần dùng.
## Từ step curve tới một efficiency card
Bài này giữ các reported scores và steps nhưng không suy ra speedup theo giờ GPU: cần actual generated/retained lengths, teacher passes, verifier latency, retries, hardware và timing boundaries. Sparse outcome so dense teacher gap còn khác supervision access, nên một experiment chỉ so hai recipes chưa isolate effect của signal density. [NE1](lesson:ne-efficiency) có phản ví dụ 30 updates tiêu nhiều tokens/thời gian hơn 100 updates và cách ghi teacher creation costs.
Việc gộp các domains có thời lượng gần nhau là một lựa chọn systems hợp lý để thử, chưa loại hết stragglers. [NE2](lesson:ne-scheduling) cho hai lịch cùng jobs nhưng batch xong ở 10 hoặc18 giây tùy barrier placement, và cho thấy asynchronous completions có thể thay domain mix. Báo learning outcomes cùng scheduling trace trước khi biến utilization thành evidence của model quality.

# sys-accounting
## Accounting của RL cần thêm teacher và environment
6ND là mô hình xấp xỉ cho dense-model training theo một convention; không tự tính toàn vòng RL. Tách student prefill/decode, teacher/reference/reward scoring, actor backward, verifier/tools và synchronization. Một sampled-token teacher interface tiết kiệm output transfer nhưng teacher vẫn phải score prefixes; ít target scalars không đồng nghĩa ít forward FLOPs theo cùng tỷ lệ.
Trong finite fixture, 30×128×1×1.000 sinh 3,84 triệu response tokens, còn 100×32×1×200 sinh .64 triệu. Update count nhỏ hơn nhưng generation lớn hơn sáu lần. [NE1](lesson:ne-efficiency) nối sổ này với unique prompts, trainer exposure, GPU-hours và cost-to-target; giữ separate counts cho prompts, accepted responses và filtered tokens. Nếu stages overlap, cộng FLOPs được nhưng cộng stage durations chưa cho wall-clock.

# sys-parallel
## Model parallelism và rollout scheduling chia những việc khác nhau
Tensor/pipeline/data/expert parallelism tổ chức một model computation. Rollout scheduling quyết định job nào bắt đầu, stage nào đợi, resource pool nào phục vụ và khi nào update được tiêu thụ. Tăng model-parallel degree có thể giảm latency mỗi response nhưng thêm communication; tăng concurrent jobs có thể làm queue hoặc memory contention lớn hơn. Vì vậy số workers và số shards không thay nhau trong budget.
Với jobs(generation,verification)=(9,1),(1,9), hai worker pools đủ rộng hoàn thành ở10 giây nếu verify ngay từng response, còn global generation barrier cho18. Không rút hai numbers thành hardware recommendation: [NE2](lesson:ne-scheduling) khai báo dependency/resource assumptions. Trong model thật cần timeline có queue/service/sync times và peak memory; measured idle time mới chỉ đúng bottleneck của cấu hình đang đo.

# opt-training-step
## Đếm successful updates không thay consumed-work clock
Nếu AMP bỏ một optimizer update sau khi phát hiện nonfinite gradients, rollout/scoring vừa thực hiện vẫn đã tiêu cost. Log attempted updates, successful updates, consumed samples/tokens và lịch LR theo clock được thiết kế. Khi resume, counters, scaler và optimizer states cần đồng nhất; “30 steps” phải ghi là clock nào.
Trong short recovery run có warm-up30 steps, phần lớn update trajectory có thể ở warm-up. So cùng steps nhưng LR/reuse/batch khác chưa giữ optimization exposure hoặc compute ngang nhau. [NE1](lesson:ne-efficiency) định nghĩa target theo cumulative cost; [Chương8](lesson:nemotron) gắn reported batch/warm-up với đúng MOPD setting. Đây là cách đọc configuration, không phải yêu cầu mọi scheduler phải step sau mọi attempted update.

# gr-group-design
## G=1 vẫn có thể học nếu tín hiệu đến từ teacher
Với reward advantage r_i−mean_group(r), group một response cho advantage0 nếu không có tín hiệu khác. Nhưng OPD dùng log q_teacher(y_t|s_t)−log p_student(y_t|s_t), nên G=1 chưa xóa token signal. Phải nhìn estimator, không áp một tính chất của centered group reward cho mọi algorithm có chữ rollout.
128 prompts×G4 và512 prompts×G1 cùng512 responses nhưng prompt coverage, per-prompt correlation và scheduling khác. Teacher-forcing cost còn phụ thuộc prompt/response lengths; fixed response count chưa là fixed token budget. [Chương8](lesson:nemotron) ghi đúng hai configurations report đã nêu; [NE1](lesson:ne-efficiency) cung cấp cost axes để so riêng sample diversity, optimizer updates và teacher work.

# icepop
## Đọc riêng công thức correction của từng case
Nemotron §4.4 dùng current training policy so với inference behavior trong ratio, detached ratio trong interval [.5,2] và zero contribution ngoài interval. Ring-1T contract được giải thích ở bài này có proximal/old-training numerator và có thể cần thêm PPO actor-movement ratio. Không đổi tên hai numerators thành một “old” chỉ vì đều được gọi IcePop-style.
Ví dụ behavior .8/.2, train .5/.5 cho ratios .625/2.5; token thứ hai bị drop theo interval này. Main Chapter8 lab giữ fixed prefix để tính khác biệt local ascent, không suy ra full trajectory correction. Đồng bộ weights/decoder parity, checkpoint lag và completion filtering cần audit riêng bằng [TM1](lesson:tm-policy-laws), [TM2](lesson:tm-selection-bias), [NE2](lesson:ne-scheduling).

# mopd
## Intermediate MOPD là một intervention có giới hạn
Chèn MOPD giữa cascade là update student bằng nhiều teacher signals, không phải trung bình/reset trọng số về teacher checkpoints. Nếu student family không thể đồng thời khớp các teachers hoặc states chưa được phủ, việc phục hồi một capability có thể làm domain khác giảm. Sau intervention vẫn phải đo task vector; những stages phía sau vẫn có thể gây drift trở lại.
[Chương8](lesson:nemotron) cho một reported intermediate placement, không chứng minh lịch lặp MOPD định kỳ là optimal. Tách main-stage path với teacher archive để biết checkpoint nào thực sự có sẵn ở mỗi decision. [MR8](lesson:mr8) đặt recovery contrast và [NE1](lesson:ne-efficiency) phân biệt chi phí marginal với tổng chi phí tạo teachers khi chọn vị trí intervention.

# vr-systems
## Completion throughput có thể đổi training distribution
Hai dedicated workers liên tục, Fast1giây/job và Slow4giây/job, tạo8 và2 completions trong(0,8] giây. Equal-weight completions cho mix80/20 trong toy, chưa phải intended50/50. Fixed quotas/buffering và shared queues sẽ có contracts khác; ghi counts trước khi chọn correction. Retry/drop theo latency còn có thể đổi difficulty và response-length distribution ngay trong domain.
Đếm submitted, completed, accepted, retained và consumed jobs/tokens riêng, kèm policy version. Một job bị timeout vẫn tốn resources; loại nó khỏi metric denominator đổi estimand. [NE2](lesson:ne-scheduling) tách asynchronous staleness với selection và đưa finite schedules; [NE1](lesson:ne-efficiency) đo cost-to-quality thay vì đồng nhất utilization cao với hiệu quả học tốt.

# vr-evaluation
## Timeout policy cũng là một phần benchmark
Nếu deployment phải trả lời trong10 giây, success-within10s có thể là outcome đúng. Chấm unfinished là failure trong outcome đó khác success conditional on completion khi bỏ chúng khỏi mẫu số. Giữ cả submitted count và timeout count, cùng tool/verifier limits; đừng so completed-only score của modelA với full-suite score củaB.
Efficiency theo time-to-target cần metric, evaluation schedule, stopping rule và treatment của runs chưa đạt. Một checkpoint vượt ngưỡng một lần chưa là persistent recovery, và reaching math/IF targets ở hai checkpoints khác nhau chưa là joint success. [NE1](lesson:ne-efficiency) có first-hit/right-censoring fixture; [NE2](lesson:ne-scheduling) nối latency policy với evaluation population.

# u-entropy
## Dùng entropy để chẩn đoán drift phải giữ probe law
Mean token entropy trên rollouts ở phaseA vàB có thể khác vì policy đã đến các prefixes khác hoặc response lengths thay đổi. Giữ thêm fixed-prefix probe suite, cùng tokenizer/mode/temperature convention và position weighting. So entropy có điều kiện trên cùng probes để đọc policy change, rồi dùng actual rollouts để đo deployment visitation; hai phép đo trả lời hai questions.
Nếu math accuracy giảm cùng entropy và reasoning length, đó là một correlation cần kiểm. Can thiệp length budget, sampler hoặc regularizer còn đổi compute và behavior law; cần arms cùng start và báo những variables đã thay. [Chương8](lesson:nemotron) giữ observations trong scope report; [CS1](lesson:cs-ablation-design) giúp thiết kế mechanism contrast thay vì gọi entropy thấp là nguyên nhân chắc chắn.

# u-scalerl
## Fit scaling curve trên đúng cost axis
Một optimizer step của OPD có teacher scoring; một GRPO step có thể sinh nhiều responses và chạy verifier khác. Đổi từ steps sang FLOPs bằng một hằng số duy nhất chỉ hợp lệ khi cost/step thực sự không đổi theo configurations đang so. Nếu lengths, group sizes hoặc filters thay, cần cumulative measured/estimated cost từng interval và nêu estimation uncertainty.
Run không đạt target trước budget cap vẫn là evidence về phạm vi đã thử; bỏ nó khỏi plot hoặc chỉ average successful runs có thể làm scaling story quá lạc quan. [NE1](lesson:ne-efficiency) phân biệt right-censored time-to-target và final score dưới fixed budget. Đường fit empirical không thay measurements ngoài range hoặc tự bảo đảm plateau bất biến khi teacher/data đổi.

# mr3
## Đặt budget axis trước khi gọi recipe tối ưu
“Tốt nhất trong50 updates”, “tốt nhất trong10 triệu generated tokens” và “nhanh nhất tới target” có thể chọn ba recipes khác nhau. Đối với MOPD, cộng teacher inference vào marginal cost; nếu claim end-to-end, báo teacher creation/selection cùng shared-cost convention. Không nhân mọi token count với một unit cost khi prefill/decode/backward có rates khác.
[NE1](lesson:ne-efficiency) cho amortization example C_T=900,C_S=100: một student có cost1.000, chín students có200/student theo convention ấy. Điều này chưa chứng minh quality bằng nhau hoặc toàn pipeline nhanh hơn. [NE2](lesson:ne-scheduling) bổ sung critical-path accounting để phân biệt tổng work với elapsed time khi stages overlap.

# mr8
## Đạt lại ngưỡng cần cùng checkpoint và cùng evaluation contract
Synthetic recovery curve costs0/10/20/30, scores70/81/79/83, target80 có first observed hit10 nhưng chưa có two-hit confirmation tới30. Một spike có thể do measurement noise hoặc transient quality; lựa chọn persistence rule cần đặt trước, không chọn sau khi nhìn curve đẹp. Rule này cũng chưa tạo confidence interval; vẫn cần evaluation/training uncertainty đúng tầng.
Nếu yêu cầu math≥90 và IF≥80, kiểm cả hai tại cùng checkpoint, cùng decoding budgets và population. Teachers là comparison anchors, không bảo đảm joint targets khả thi. [NE1](lesson:ne-efficiency) giải thích censored runs và cost clocks; main [Chương8](lesson:nemotron) dùng vector outcome để tránh mô tả recovery bằng một average giấu regression.

# mr9
## Efficiency evidence card cần ghi cả unfinished runs
Khóa target, evaluation cadence, start/stop boundaries, hardware, teacher access, costs và selection protocol trước khi report time-to-quality. Một run chưa đạt target tới cap là unfinished/right-censored, không là “thời gian bằng cap” và cũng không được im lặng loại khỏi average successes. Ghi đủ run-level observations nếu muốn suy luận về variation của training times.
Table3 của Nemotron có MOPD52 so RLHF100 và160; chọn comparator nhất quán và đọc Hard/Creative riêng. Aggregate numbers chưa cho paired uncertainty, còn step counts chưa cho wall-clock. [CS2](lesson:cs-benchmark-evidence) xử lý comparator/rounding và [NE1](lesson:ne-efficiency) xử lý cost-to-target. Không diễn giải một displayed−.2 gap thành significance hay tự đổi thành tie.

# mr10
## Biến claim dense signal thành câu hỏi có thể kiểm
Đề xuất nghiên cứu hẹp: từ cùng post-specialization checkpoint, dense teacher supervision có giảm cost-to-recovery so outcome-only supervision dưới một declared budget không? Khóa held-out targets, teacher pool, prompt population, timing boundaries và reporting cho runs chưa đạt. Teacher access/objective/reward quality khác nhau là các thành phần recipe cần mô tả, chưa được isolate chỉ bằng tên OPD/GRPO.
Làm fixed-prefix/replay diagnostic cho signal statistics trước, rồi full on-policy runs cho total recipe effect. Nếu thử scheduler, tách fixed-workload systems comparison với quality effect khi completion order thay training data. [CS1](lesson:cs-ablation-design), [NE1](lesson:ne-efficiency) và [NE2](lesson:ne-scheduling) giúp chuyển ý tưởng thành budget, dependency và evidence contracts cụ thể.
