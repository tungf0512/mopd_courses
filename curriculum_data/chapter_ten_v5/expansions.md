# kimi
## Effort experts được tạo bằng budget curriculum
§4.1.2 nêu baseline b0(x) từ cold-start model và threshold τb0(x). Vượt threshold thì task reward bị override bằng−1; max variant được train với budget lớn có cap, sau đó anneal τ để có high/low, điều chỉnh theo domain với human guidance. Đây là reported training recipe, không phải numerical τ schedule đã biết cho mọi domain hoặc một proof effort tối ưu.
General tasks đếm thinking tokens, agent tasks đếm cumulative output tokens gồm reasoning và tool-call arguments. Effort e là input conditioning trong Eq.15; cần student-visible serialization contract ở train/deployment. Học p(y|x,e) chưa tự học một router chọn e để tối đa quality dưới latency/compute constraints. [KC1](lesson:kc-effort-budgets) cho finite allocation và counterexample reward override vẫn có budget violations.
## Viết một rollout-to-loss record cho Eq.15
Record cần domain/effort, student input và prefix IDs, teacher checkpoint/input, actual sampled action, student-scoring version, behavior log-prob/version, threshold c, actor mask và reduction. Eq.15 cung cấp detached clipped teacher gap; nó chưa tự xác định toàn PPO-style surrogate, every importance factor, denominator hoặc policy-lag handling. Teacher target distribution, rollout behavior và current training policy là các vai trò khác nhau.
Tại fixed prefix có action~student p và teacher q cùng support, unclipped E_p[log q/p]=−KL(p||q). Với clipping, expected coefficient không còn identity ấy nói chung. Nếu actual behavior khác p, phải viết expectation dưới đúng law trước khi nói unbiased value/gradient. [KD2](lesson:kd-estimators), [PG4](lesson:pg-kl-gradients) và [TM1](lesson:tm-policy-laws) giữ scope local, backward và occupancy riêng.
## Scalar saturation không giữ nguyên total gradient
Với c>0, clip giữ dấu từng finite log-gap nhưng đổi relative magnitudes. Hai prefixes cùng student logit, weights.6/.4, teachers q(A)=.9/.01 cho raw expected ascent≈−.12993 nhưng c=1 cho≈+.06986. Main code là exact normalized-law fixture, không là sampling experiment hoặc Kimi threshold recommendation. Không gọi clipping là chỉ “giảm learning rate” khi gradient direction cũng có thể đổi.
[KC2](lesson:kc-clipped-signals) dẫn xuất bias bound có score-gradient norm factor. Cần log clipping/excess theo positive/negative tails và domain×effort; clipped fraction không đo đủ missing gradient contribution. Threshold c cũng chưa tự chặn norm của Transformer gradient hoặc optimizer displacement vì Jacobian, other factors và optimizer states còn tham gia.
## Partial rollout: collection boundary khác eligible training record
Report §4.1.2 giữ active N×K trajectories, pause collection khi fraction λ hoàn tất, rồi ưu tiên resume pending jobs ở iteration sau. Prompt group được dispatch khi đủ K responses complete. Vì thế không tự suy mọi unfinished fragment được train ngay bằng final outcome reward, hoặc centered group statistics được tính từ singleton đang có trước.
Một long response qua nhiều policy versions có composite behavior law và stale prefixes; per-token regularization là reported stability design, không guarantee arbitrary lag. [KC3](lesson:kc-partial-rollouts) có completion table, unequal chunk-denominator counterexample và artificial-pause bootstrap toy; [DS2](lesson:ds-recovery) giữ request/environment/consumption identity. Dense teacher gap có thể sẵn sàng trước terminal reward, nhưng information availability chưa xác định actual update schedule.
## Cache và quantization không phải chi tiết ngoài objective
§5.3 mô tả co-located training/rollout, external CPU KV pool, aligned KDA/MLA state lifecycles và auto-throttling; đây là cách hỗ trợ pending trajectories dài. State cache vẫn phải khớp prefix, weights và numerical path theo validity contract. Cùng quantization scheme giữa rollout/training trong §4.1.4 xử lý precision alignment được report, không tự chứng minh mọi kernel/decoder/lag source đều biến mất.
Các observations về speed/utilization thuộc settings của report. Khi tái thiết kế, chốt cache lifetime, paused sandbox boundary, model-version transitions và counts cho unfinished samples; không đổi these systems decisions mà vẫn gọi data law và optimizer exposure giữ nguyên. [NE1](lesson:ne-efficiency), [NE2](lesson:ne-scheduling) và [KV3](lesson:kv-validity) đặt các measurements cần dùng.
## Top-k comparison cần cùng question và đủ specification
Report ghi không thấy clear advantage từ top-k objective về convergence/final performance trong setting đó. Không đủ chi tiết ở paragraph này để tự điền k, tail treatment, numerical threshold, matched-compute arms hoặc uncertainty. Top-k cũng chưa tự là “chính xác hơn”: renormalized subset, unnormalized partial sum và tail bucket có different objectives của [KL1](lesson:kl-partitions).
Muốn kiểm sampled-token, clipped sampled-token, top-k và full-vocabulary, khóa teacher pool, same start, prompt/effort distribution, loss reductions và selected budget estimand. Report generated/scored tokens, teacher cost, clipping/support diagnostics và held-out quality×actual cost. Không dùng Kimi và DeepSeek như hai controlled arms chỉ khác estimator. [CS1](lesson:cs-ablation-design) và [MR9](lesson:mr9) hướng dẫn evidence contract.

# n-reason
## Effort control cần một decision policy riêng
Conditional model p(y|x,e) có thể đáp ứng requested effort, còn controller chọn e(x) hoặc decide tiếp tục sau partial history là một policy khác. Known effort label không phải calibrated difficulty estimate, và dài hơn chưa chứng minh correct hơn. Đo quality/actual tokens theo same prompts trước khi claim controllability hoặc automatic allocation.
[KC1](lesson:kc-effort-budgets) có75%easy/25%hard fixture: adaptive low/high đạt quality.8 ở expected cost1.5 dưới assumptions đã cho. Nó không chứng minh một deployed router biết type hoặc mọi request dưới cap1.5. Selector errors/cost và parallel trials vẫn cần tính như [SD6](lesson:sd-decisions).

# mi-objectives
## Domain×effort tạo thêm các constraint cells
Một student phục vụ3domains×3efforts cần quality/cost vector theo cells, không chỉ weighted loss chung. Sampler có thể dùngρ(d,e), không nhất thiết factor thànhρ(d)ρ(e); effort cũng có thể phụ thuộc problem. Per-token mean, response mean và variable lengths còn đổi effective weighting của [PG5](lesson:pg-weighting).
Threshold reward override, linear token penalty và hard request-budget constraint có optima khác. [KC1](lesson:kc-effort-budgets) cho policy được reward ưu tiên dù10%budget violations và phân biệt expected-cost cap với per-request cap. Lưới teacher chưa là Pareto frontier hay guarantee mọi cell được giữ.

# mi-conditioning-composition
## Effort label là information contract, không là controller
Nếu cùngx gặp teacherlow/teachermax nhưng student không thấy effort, một policy duy nhất không thể chỉ dựa vào hidden label để chọn hai conditional laws. Nếu student thấye trong template, vẫn phải kiểm effort-control behavior trên held-out prompts và đúng deployment serializer. Requested mode chưa là hard guarantee actual tokens hoặc success.
[KC1](lesson:kc-effort-budgets) tách conditional policy với budget allocator. Giữ effort generalization và skill-composition evaluation riêng: làm đúng toán ởmax chưa xác nhận agent+tool+budgetconjunction, và performance cao ở từng domain chưa xác nhận mọi joint constraint.

# mr3
## Effort grid đổi cả sampling budget và teacher cost
Lấy cùng số prompt/response ởlow/high/max chưa giữ scored/generated tokens hoặc elapsed time ngang nhau. Budget baselineb0 vàτ có units theo domain; tool calls/observations/scorer work cần counts riêng. ρ(d,e), response lengths và reduction order định nghĩa objective exposure trước khi gọi một allocation cân bằng.
[KC1](lesson:kc-effort-budgets) cung cấp constrained allocation fixture; [KC2](lesson:kc-clipped-signals) cho score-weighted tail bound khi đặt clipping threshold. Giảm cost/step nhưng cần nhiều steps tới target còn là question khác của [NE1](lesson:ne-efficiency).

# mr9
## Đọc effort results bằng actual cost và eligibility
Report requested effort cùng thinking/output token definitions, tool/scorer costs, latency và violation/completion rates. Effort labels giữa systems không tự cùng budget. Dùng same prompts cho paired comparisons và ghi selection/controller inputs nếu claim adaptive allocation; đừng so một oracle router với một fixedmode rồi bỏ oracle-access assumption.
Partial rollout experiments cần pending/eligible-group counts và behavior age; clipped-signal experiments cần thresholds, support và raw-tail diagnostics. [KC1](lesson:kc-effort-budgets), [KC2](lesson:kc-clipped-signals) và [KC3](lesson:kc-partial-rollouts) đưa finite oracles để xây protocol, không nhận là replicated model evidence.

# mr10
## Một hypothesis hẹp từ domain×effort distillation
Có thể hỏi clipped teacher gap có cải thiện worst-cell quality dưới fixed teacher-token budget hay chỉ đổi pressure giữa effort experts. Khóa visible effort, teacher/prompt versions,ρ(d,e), reduction và controller/evaluation access. So raw/clipped signals trên fixed batch để đọc bias/direction trước, rồi full on-policy arms cho task outcome và cost-to-target.
Nếu thử partial rollout, tách systems effect củaλ với changes ở data age/order/unfinished population. [KC2](lesson:kc-clipped-signals) có shared-parameter sign-flip counterexample; [KC3](lesson:kc-partial-rollouts) chỉ rõ group eligibility và chunk weights để tránh một experiment đổi nhiều mechanisms rồi gán hết tác dụng cho clipping.

# pg-weighting
## Chia một response thành chunks chưa tạo thêm independent samples
Contributions(2,0,0,0) có pooled token mean.5. Chunk lengths1/3 rồi average equally chunk means cho1, không phải.5. Giữ total numerator/valid-token denominator khi mục tiêu là token mean; nếu mục tiêu response/prompt mean, giữ hierarchy ấy thay vì cho mỗi chunk một weight ngang response.
[KC3](lesson:kc-partial-rollouts) nối denominator với completed-group eligibility và actor/tool masks. Domain×effort cell lengths còn có thể đổi token shares dù prompt draws balanced; scheduler grouping hoặc paused fragments không được âm thầm đổi mixture weights.

# kd-estimators
## Clipped log-gap không còn original local KL gradient
Ở fixed prefix, action~p và frozenq, g=E_p[log(q/p)∇logp] là negative local reverse-KL gradient theo conditions đã ghi. Thay coefficient bằng clipped detacheda_c cho g_c; mean clipped gap chưa là−KL và g_c nói chung đổi direction, không chỉ magnitude.
[KC2](lesson:kc-clipped-signals) có normalized3-action vector oracle và bound E[(|a|−c)_+||score||]. Main [Chương10](lesson:kimi) thêm two-prefix shared-parameter sign flip; không áp identity này nguyên xi khi actual behavior khácp, masks/ratios/reductions đổi hoặc prefix occupancy cần derivative riêng.

# kd-contracts
## Effort và chunk provenance nằm trong scoring record
Teacher selected bởi(d,e) chưa đủ: lưu student-visible effort serialization, teacher input, sampled action/prefix, teacher checkpoint và denominator/student version. Output dài hay thinking mode khác có thể đổi masks/budget counts; teacher cache key cần matching conditioning và numerical contract.
Khi request qua nhiều iterations, behavior versions có thể theo chunks, còn teacher target có snapshot riêng. [KC3](lesson:kc-partial-rollouts) phân biệt scoring availability với completed-group dispatch; local teacher gap chưa cấp final task reward hoặc latest-policy provenance cho cả response.

# ne-efficiency
## Expected budget khác cap trên từng request
Toy workload75%easy/25%hard, chọn lowcost1 choeasy vàhighcost3 chohard cho expectedcost1.5. Một phần requests vẫn dùng3. Nếu product yêu cầu every-requestcap1.5, mapping ấy infeasible dù mean đạt. Token budget, deadline và monetary cap có thể tạo different feasible sets.
[KC1](lesson:kc-effort-budgets) định nghĩa quality–cost frontier và budget-override reward. Report actual cost cùng requested effort; partial-rollout iterations và clipped coefficients chưa cho savings nếu pending/resume, teacher scoring và target quality không được tính đủ.

# ne-scheduling
## Fraction-completed barrier chưa xác định trainer eligibility
Kimi mô tả pause collection khi fractionλ củaN×K trajectories hoàn tất, rồi resume pending jobs iteration sau; prompt dispatch khi đủKresponses complete. Completed-response count, complete-group count và records available cho optimizer có thể khác. Nếu một slowresponse giữ group lại, early sibling chưa tự thành valid singleton GRPO sample.
[KC3](lesson:kc-partial-rollouts) cho P completion1/3 vàQ2/2, cùng chunk-weighting và return-boundary oracles. Changingλ có thể đổi data age/order và unfinished-at-cap population; report chúng cạnh utilization thay vì coi barrier change chỉ là pure speedup.

# g6-credit
## Artificial pause chưa là terminal outcome
Terminal success chưa biết khi trace bị pause: gán0cho chunk là thay label nếu objective còn eventual success. Có thể chờ completed records hoặc dùng value/bootstrap theo contract khác; local teacher log-gap có thể available sớm nhưng chưa là true future task advantage.
[KC3](lesson:kc-partial-rollouts) có reward0,pause,remainingvalue1,γ.9: continuation target.9 so mislabelledterminal0. Tool observation mask, discount clock và critic/value labels cần ghi riêng; không suy Kimi OPD có critic chỉ từ việc dùng partial rollout.

# g6-agent
## Effort budget phải đếm đúng actions trong agent loop
Thinking-only budget khác cumulative model output qua nhiều tool rounds. Tool-call arguments do policy sinh là output tokens, tool observations là conditioning; wall-clock/tool fees còn là axes khác. Effort label ở request start không tự hạn chế total tool calls hoặc guarantee agent kết thúc trước deadline.
[KC1](lesson:kc-effort-budgets) giữ token/constraint semantics và [KC3](lesson:kc-partial-rollouts) tách paused request, finished group và actual update. State/prefix/environment resume vẫn cần contracts của [DS2](lesson:ds-recovery), nhất là khi model versions đổi giữa iterations.

# g6-eval
## Matrix domain×effort cần metrics cho compliance
Đo same prompts ởrequestedlow/high/max, report success, generated thinking/output tokens, tool calls, latency, completion và budget violations. Quality trung bình cao chưa nói effort label được tuân theo hoặc worst-domain giữ chất lượng. Nhóm teacher grid là sources cho training, chưa là nine independent deployment benchmarks tự có comparability.
[KC1](lesson:kc-effort-budgets) tách requested mode với actual budget; [KC3](lesson:kc-partial-rollouts) thêm eligible/pending groups khi evaluatingtraining systems. Nếu judge có verbosity/budget rule, audit nó riêng với task correctness để không nhầm shorter output với better outcome.

# vr-evaluation
## So inference budgets trước khi đọc frontier gains
Effortmax của modelA vàmodelB có thể dùng different token counts, tool calls và selector work. Report both requested mode và measuredcost, cùng success/timeout/violation rates; oraclepass@k chưa là accuracy của response được chọn. Budget penalty trongtraining cũng chưa tự làm deployed requests giữ cap.
[KC1](lesson:kc-effort-budgets) có known-table allocation oracle và expectedcap/per-requestcap counterexample. Dùng same prompt population/decoding/scorer protocol, giữ uncertainty và teacher/controller access rõ trước khi claim effort integration hoặc compute-optimal behavior.

# tm-policy-laws
## Một partial response có thể là composite behavior policy
Response prefix từversionv1, suffix từv2 có joint law∏conditionals theo đúng versions ở mỗi segment; chấm lại bằngcurrentv3 không sửa lịch sử generation. Local ratio tại cùng prefix chưa tự đổi prefix occupancy hoặc selection do unfinished jobs. Pinning whole request và allowing version transitions là hai designs khác.
[KC3](lesson:kc-partial-rollouts) yêu cầu per-chunk action/log-prob/version offsets và eligible-group metadata. Per-token regularization trong report là stability rationale, không proof mọi stale trajectory trở thành exacton-policy latest checkpoint hoặc mọi model cache còn valid sau weight sync.
