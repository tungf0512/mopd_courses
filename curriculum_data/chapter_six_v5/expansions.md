# mopd
## Viết integration contract trước khi chọn công thức

Một MOPD run cần định nghĩa domain populations, teacher pool, routing unit, target construction và student-visible inputs. Gọi μ_d là prompt law của domain d, L_d là objective sau khi đã chọn prefix/action estimator và reduction. Mixed loss sum_d w_dL_d chỉ trả lời trade-off đã định; nó chưa nói mọi domain cùng tăng. Với sampled domains có probabilitiesρ_d và multipliersλ_d, coefficients hiệu dụng làρ_dλ_d trong contract fixed-domain-mean tương ứng. Global token mean còn có length/count effects.

[MI1](lesson:mi-objectives) giải một quadratic family có task A muốnθ=1, task B muốnθ=−1. Equal weighting choθ=0 và losses(1;1), là một compromise khả thi chứ không phải khớp cả hai teachers. Cùng một mixed loss đi xuống chưa xác định giữ được skill nào. Ghi matching loss, task score, worst-domain và các regression constraints riêng trước khi đặt tên phương pháp là capability integration.

## Pooling không phải một định nghĩa chung của MOPD

Hard prompt routing chọn một teacher cho prompt. Weighted forward losses tại fixed prefix tương ứng arithmetic target; weighted reverse losses tương ứng geometric target khi common support và normalization hợp lệ. Chọn teacher một lần cho response lại tạo sequence mixture có posterior teacher weights theo prefix, khác fixed-weight token mixing. Widget phía trên so hai fixed-prefix targets, không mô phỏng hard routing hay training student.

Nếu weights router hoặc prefix distribution phụ thuộcθ, các constants của fixed-prefix decomposition có thể góp vào full derivative. Không lấy identity giữa local losses rồi bỏ terms của outer objective một cách tự động. [KD3](lesson:kd-mixtures) suy các decompositions; [OD1](lesson:od-sequence-gradients) tính exact local và full-sequence gradients trên cây hữu hạn. Tên MOPD chưa xác định estimator, backward graph hoặc teacher access.

## Same-origin teachers và self anchor có những điều kiện gì?

Common lineage/tokenizer giúp thiết lập event alignment và reuse hệ thống, nhưng cùng checkpoint khởi đầu chưa upper-bound khoảng cách giữa teachers sau những RL runs khác nhau. Cần đo target drift trên same student prefixes. “Teacher Self” cũng cần nêu là initialization frozen, previous checkpoint, EMA hay live student. Tên gọi không xác định lực neo hoặc lịch bảo tồn.

Trong toy Bernoulli theo logit z, anchor ban đầu có q₀(A)=0,8 nên z₀=ln4. Giả sử actor đổi sang p(A)=0,2, z=−ln4 và được giữ tại đó. Frozen anchor vẫn có q₀(A)=0,8. Một parameter EMA với rate1/2 cho logit anchor lần lượt0 rồi−ln2, probabilities1/2 rồi1/3, và lâu dần tiến0,2. EMA vì thế bám lịch sử gần đây, không giữ nguyên initialization mãi. Đây là EMA trên logit của toy, không là phép lấy trung bình probabilities của neural model.

Nếu live teacher là chính current student với cùng inputs/mode và identical scoring, teacher/student log-ratio bằng0; local matching signal cũng bằng0 tại point ấy. Muốn bảo tồn một behavior cũ cần một reference khác hoặc objective/conditioning khác. Nếu preservation queries chỉ nằm trên domain mới, KL thấp ở đó chưa bảo đảm old-domain skill được giữ. [MR8](lesson:mr8) tách retention matrix, replay coverage và actual deployment evaluation.

## Teacher tốt hơn ở đâu, và bổ sung gì cho pool?

[MI2](lesson:mi-teacher-complementarity) dùng tám problems: A và B cùng đúng sáu problems đầu; C chỉ đúng bốn nhưng có hai cases mới. Pool A+B có oracle coverage6/8, A+C có8/8, trong khi majority A+B+C vẫn chỉ6/8 trong binary fixture. Marginal teacher accuracy, complementarity, oracle routing và student transfer là các quantities khác nhau.

Oracle chọn đúng một teacher output đã thu là analysis baseline, không là universal student ceiling. Student có thể tạo outputs mới; ngược lại, oracle route có thể dùng ground truth mà deployment không có. Chọn teacher nên kiểm cả fixed-prefix supervision, label reliability, error overlap và transfer sau learning dưới budget rõ ràng. Disagreement hoặc confidence riêng nó chưa đo correctness.

## Integration từng domain chưa xác nhận composition

[MI3](lesson:mi-conditioning-composition) dựng hai students cùng zero training KL trên contexts00/11 nhưng dự đoán ngược nhau ở10/01. On-policy rollouts trên prompts đã lấy không tự cấp coverage cho mọi prompt combination. Nếu claim là cùng giải math, viết code và tuân thủ schema trong một task, phải có joint-task evaluation; không nhân các accuracies từ những populations khác nhau để suy success của conjunction.

Một recipe hoàn chỉnh lưu domain/tag inputs, snapshots và teacher access, budgets theo domain, masks/reduction cùng vector evaluation. Khóa pool/routing/weights bằng validation; test chỉ dùng xác nhận sau khi khóa decisions. Báo những domain regress và những constraints chưa đạt. MOPD là một cách tổ chức supervision để thử tích hợp năng lực, còn mức tích hợp thực sự là câu hỏi cần evidence theo protocol.

# kd-distributions
## Temperature của mỗi teacher còn làm đổi compromise

Khi các teachers dùng temperatures khác nhau, distributions đưa vào weighted loss đã thay đổi, không chỉ numerical gradient scale. Equal coefficients cho các target đó chưa mô tả equal influence lên student: target entropy, student state và loss gradient còn khác. Ghi teacher logits/probabilities đang ở temperature nào, rollout behavior law và multiplier của mỗi component.

Với multi-domain losses, scale một teacher term lên100 có thể đổi weighted optimum trong shared family, như quadratic example ở [MI1](lesson:mi-objectives). Nếu dùng τ² loss scaling, giữ nó trong integration contract thay vì chỉ ghi “cùng KL”.

# kd-mixtures
## Positive matching floor có thể đến từ teacher disagreement

Với q₁=(0,9;0,1), q₂=(0,1;0,9), equal-weight arithmetic và geometric targets đều(1/2;1/2). Tuy nhiên minimum mean forward KL bằng khoảng0,368064 nat, còn minimum mean reverse KL bằng khoảng0,510826. KL tới target pooled tại optimum lại bằng0. Hai positive constants phản ánh disagreement trong fixed-prefix loss decomposition; chưa chứng minh capacity thiếu.

[MI2](lesson:mi-teacher-complementarity) tính fixture và nối với teacher error overlap. Không so raw matching loss giữa hai pools như cùng discrepancy metric nếu disagreement constants khác nhau; ngoài ra changing weights/prefix occupancy có derivative paths riêng.

# kd-contracts
## EMA teacher không phải probability mixture hay fixed initialization

Trong scalar-logit toy, initialization z₀=ln4 ứng với probability0,8; actor chuyển sang−ln4 ứng với0,2. Parameter EMA rate1/2 cho logits0 rồi−ln2, tức probabilities0,5 rồi1/3. Frozen initialization vẫn là0,8; live student teacher ở cùng state lại cho local matching signal0. Bốn contracts này không thay thế nhau chỉ bằng tên Self teacher.

Ở model thật, parameter averaging còn đi qua nonlinear network nên không đồng nhất averaging output probabilities. Lưu teacher checkpoint/EMA update rule, eval mode, context, optimizer step và version gắn từng cache row. Xác nhận preservation trên domains cần giữ như [MR8](lesson:mr8), không chỉ trên query prompts mới.

# kd-capacity
## Cần tách feasibility khỏi lựa chọn compromise

Một shared-scalar family có L_A=(θ−1)²,L_B=(θ+1)² không đạt cả hai minima. Điều đó không có nghĩa model bất kỳ không thể tích hợp A/B; mở family thành hai independent parameters giải được cả hai. Nếu teacher route dựa vào hidden tag còn student input không có tag ấy, lại là thiếu conditioning information chứ không chỉ width.

[MI1](lesson:mi-objectives) giải frontier trong family cụ thể; [MI3](lesson:mi-conditioning-composition) cho hai students khớp training laws nhưng khác ở novel combinations. Zero observed KL và teacher-pool availability chưa đủ xác định các behavior chưa được coverage.

# mr3
## Domain allocation là một controller với target rõ ràng

Nếu chọn domain vớiρ_d và nhân domain-mean loss bởiλ_d, coefficients hiệu dụng làρ_dλ_d trong fixed-contract expectation. Muốn target weightsw_d có thể chọnλ_d=w_d/ρ_d khi có coverage; ratios lớn có thể tăng variance. Equal sampling chưa bằng equal-token budget khi lengths khác nhau, và equal coefficients chưa bằng equal learning progress.

Progress-based allocation cần ghi metric, lag, minimum domain quota và feedback noise. Một domain có KL plateau có thể do disagreement floor, target error hoặc family constraint; không mặc định là đã học xong. [MI1](lesson:mi-objectives) tách specification/feasibility/optimization, [MI2](lesson:mi-teacher-complementarity) giải disagreement constants.

# mr4
## Chọn thêm teacher phải đo joint outcomes

Teacher A và B cùng đạt6/8 nhưng sai cùng hai problems; teacher C đạt4/8 và đúng hai problems A sai. Pool A+C có oracle coverage8/8 trong khi A+B vẫn6/8. Các accuracy means không đủ chọn pool vì thiếu error overlap. [MI2](lesson:mi-teacher-complementarity) tính covariance và so voting với oracle selection.

Đây chưa là deployable reliability estimator hoặc evidence student chắc đạt oracle. Giữ ground-truth oracle ở analysis, kiểm eligibility proxy trên held-out student states và tính query/verifier budget. Teacher agreement trên một lỗi cũng không tạo correctness chỉ nhờ normalized weights.

# mr5
## Gradient cancellation khác việc mọi task đã được giải

Tạiθ=0 với L_A=(θ−1)²,L_B=(θ+1)², gradients là−2 và+2. Equal mixed gradient bằng0 nhưng cả losses vẫn bằng1. Đây là Pareto stationary compromise trong family toy, không phải mọi teacher targets đã khớp. Trong nonconvex family, zero trong convex hull gradients còn chưa chứng minh global Pareto optimality.

[MI1](lesson:mi-objectives) tách weighted global optimum và local first-order condition, cùng finite example có Pareto point không được linear weight sweep chọn. Khi evaluate update projection, vẫn đo held-out task quality và actual displacement sau optimizer; cơ chế optimization và mục tiêu utility là các decisions riêng.

# mr6
## Common reference giúp giải algebra, chưa xác nhận task transfer

Ở fixed prefix, nếu q_k=softmax(z₀+d_k), fixed weightsw_k tổng1 và common support, normalized geometric pool bằng softmax(z₀+sum_k w_kd_k). Các teacher log-normalizers là constants theo action nên triệt tiêu khi normalize. Identity này phụ thuộc common reference và đúng pooling objective; không suy mọi delta-target method tương đương endpoint averaging trong cả training loop.

Nếu references khác hoặc weights trainable, cần viết lại target và derivative paths. Độ lớn d_k không tự là usefulness hoặc correctness. [MI2](lesson:mi-teacher-complementarity) đo phần bổ sung bằng joint outcomes, [MI3](lesson:mi-conditioning-composition) kiểm information contract và novel combinations.

# mr8
## Preservation threshold cần population và anchor cụ thể

Frozen initialization, previous snapshot, parameter EMA và live actor đều có lịch sử khác nhau. EMA có thể bám actor mới và xa initialization sau nhiều updates; live identical student matching không tạo local restoring signal. Phải chọn domains/states cần giữ, reference schedule và regression thresholds trước khi gọi một teacher là preservation anchor.

Retention trên old tasks cũng khác composition trên tasks ghép skills. [MI3](lesson:mi-conditioning-composition) tách single-skill cells với held-out combinations. Báo ma trận checkpoint×domain cùng joint-task suites khi claim cả hai, thay vì cho một mean score gánh hai nghĩa.

## Backward transfer khác peak-to-final forgetting

Với D>1, higher-is-better scores và R_{t,d} là performance task d sau phase t, backward transfer có thể định nghĩa BWT=mean_{d<D}(R_{D,d}−R_{d,d}). Peak forgetting dùng max_{d≤t≤D}R_{t,d}−R_{D,d}; hai metrics dùng mốc khác nhau. Nếu score ngay sau học là70, sau đó90 và cuối80, BWT của task ấy là+10 nhưng peak forgetting vẫn10. Hai statements không mâu thuẫn.

Với baseline chưa học R_{0,d}, forward transfer theo một convention là mean_{d=2..D}(R_{d−1,d}−R_{0,d}), đánh giá task trước khi phase của nó bắt đầu. Ghi order, input protocol và baseline cho đúng convention; D=1 không có các averages dùng denominatorD−1. Không dùng epsilon để biến undefined metric thành score có vẻ hợp lệ. Các numbers này cần task evaluation thật; toy analytic probabilities vẫn phải gắn nhãn riêng.

[GEM §2](https://arxiv.org/html/1706.08840v6#S2) là nguồn cho convention BWT/FWT qua task-performance matrix. Peak forgetting trong bài này được định nghĩa riêng; luôn ghi mốc để không tráo hai metrics.

# mr9
## Oracle gap cần denominator và quyền truy cập đúng

Nếu báo normalized gain G_d=(S_d−B_d)/(O_d−B_d), phải định nghĩa base B, oracle O và student S cùng protocol; formula chỉ dùng theo intended positive-gap convention khi O_d>B_d. O_d=B_d tạo denominator0, không nên thêm epsilon để tạo một tỷ lệ có vẻ so sánh được. O thấp hơn base cũng cần báo raw values và xem lại interpretation.

G_d có thể vượt1 khi student vượt oracle baseline đã định; teacher-output oracle không là universal student ceiling. Ghi oracle dùng domain label, per-example ground truth hay teacher-generated candidate pool nào. [MI2](lesson:mi-teacher-complementarity) giới hạn đúng upper bound cho selection trong frozen candidate pool; accuracy trên novel student outputs là procedure khác.

# mr10
## Pool quality và integration recipe cần hai contrasts

So A với A+B có thể đổi cả teacher diversity, query compute và student update count. Muốn kiểm complementarity, dùng A+B so A+C với matched budget và fixed initial student; muốn kiểm target recipe, giữ cùng pool và labels. Nếu cả pool lẫn allocation thay, một win đơn lẻ chưa nhận dạng component tạo lợi ích.

[MI1](lesson:mi-objectives) đặt utility/constraints, [MI2](lesson:mi-teacher-complementarity) đặt error-overlap hypothesis và [MI3](lesson:mi-conditioning-composition) đặt held-out joint-task test. Chọn primary contrast trước rồi ghi các outcomes có thể bác bỏ hypothesis, gồm domain regressions và zero transfer.

# mr11
## Black-box complementarity cũng phải đo trước khi chọn pool

Text-only teacher vẫn có thể cung cấp demonstrations hoặc sampled labels, nhưng cần fixed prompt/decoder/verifier protocol để so error overlap. Best-of-pool oracle dùng ground truth chỉ là analysis baseline; deployment selection phải có tín hiệu hợp lệ và phải tính verifier cost. Không lấy output correctness của teacher làm thay thế reliability của mọi continuation trên student prefixes.

Nếu muốn so log-ratio objective với text-only imitation, teacher access đã khác: báo query cost và target definition riêng. [MI2](lesson:mi-teacher-complementarity) tách potential pool coverage với transfer, [OD3](lesson:od-query-design) ghi pilot/audit queries trong budget.

# mr12
## Router input và student input là hai contracts

Nếu teacher pool được tạo bằng domain soft prompts, router có thể biết domain identity hoặc privileged context mà student không thấy. Cùng visible prompt nhưng hai hidden routes yêu cầu hai targets đối nghịch thì một untagged conditional chưa nhận dạng được cả hai. Tag cấp cả training/deployment tạo bài toán khác với tag chỉ dùng trong teacher construction.

[MI3](lesson:mi-conditioning-composition) dựng hidden-route và novel-combination fixtures. Khi evaluate prompt-derived teachers, ghi context nào bị bỏ, skill nào cần preservation và composite-task cells nào được giữ ngoài training. Context advantage không tự thành compute-free hoặc information-free transfer.

# od-state-coverage
## Prompt combinations và prefix recovery là hai axes coverage

Student rollouts có thể tạo recovery prefixes chưa thấy trong expert demonstrations. Nhưng nếu prompt sampler chỉ có contexts00/11 thì continuations ở các prompts ấy chưa tự cấp coverage cho prompt combinations10/01. Hai student conditionals có thể khớp mọi queried target trên diagonal và khác nhau trên off-diagonal.

[MI3](lesson:mi-conditioning-composition) cho exact zero-training-KL fixture. Giữ cả recovery-state probes và held-out prompt-combination suite để tách cải thiện state recovery khỏi compositional extrapolation. Nếu thay prompt curriculum, ghi phần thay đó khi quy kết hiệu quả cho on-policy collection.

# od-query-design
## Marginal teacher gain cần denominator là chi phí nào?

Một teacher thêm vào có thể tăng oracle coverage nhưng tăng forward input tokens, model size hoặc verifier calls nhiều hơn teacher khác. Pool A+C thắng A+B về union correct cases chưa tự chứng minh tốt hơn theo cost. Giữ matched budgets hoặc báo cost–quality frontier với từng trục riêng.

Pool selection dùng một pilot set cũng tiêu queries; final audit cần rows chưa dùng để chọn pool. Nếu adaptive querying không phủ một state family, không suy marginal usefulness ở family ấy từ subset đã hỏi. [MI2](lesson:mi-teacher-complementarity) đặt error-overlap analysis cạnh transfer sau learning.

# rm-multiobjective
## Teacher objectives và deployment utility chưa là cùng một vector

Các teachers có thể tối ưu rewards khác units hoặc rubrics, trong khi student được chấm bằng deployment utility khác. Equal weights trên teacher KL losses chưa là equal importance của human criteria. Cần ghi loss/reward scales và vector task outcomes, rồi đặt constraints cho những skill bắt buộc.

[MI1](lesson:mi-objectives) giải shared-parameter compromise và chỉ ra positive weighted-sum global optimum có Pareto scope nào. Không suy một stationary point của mixed training loss là best feasible deployment policy hoặc mọi Pareto point đều nhận được bằng linear-weight sweep.

# pg-weighting
## Domain coefficients khác domain progress

Fixed batch có một response A1000 tokens và B100 tokens cho token shares10/11 và1/11 khi global-token averaging. Equal-domain averaging cho1/2 mỗi bên. Hai số này là weights trong một reduction, chưa là phần trăm actual update norm hoặc knowledge gain. Teacher entropy, per-token gradient và optimizer state còn khác.

Trong MOPD, ghi domain sampler probabilities, loss multipliers, actual valid tokens và masks để tính coefficients hiệu dụng. [MI1](lesson:mi-objectives) nối các coefficients với weighted objective, [MR3](lesson:mr3) đo progress/staleness thay vì suy trực tiếp từ counts.

# g6-sampler
## Adaptive domain allocation cần tách measure và controller

Nếu weights sampling được cập nhật theo validation progress, log metric smoothing, refresh interval, lag và minimum coverage cho từng domain. Một positive mismatch floor có thể chỉ là teacher disagreement, nên dùng raw KL plateau để cấp budget mãi có thể theo đuổi quantity không bằng task improvement.

[MI1](lesson:mi-objectives) định nghĩa domain objective, [MI2](lesson:mi-teacher-complementarity) phân biệt disagreement floor với transfer. Giữ audit set chưa dùng điều khiển sampler và tính cả rejected/filtered queries trước khi báo compute advantage.

# u-razor
## KL diagnostic cần đúng preservation claim

KL nhỏ trên một prompt/state population chỉ trực tiếp ràng buộc laws ở population ấy. Nếu muốn nói giữ old-domain skill hoặc novel combination, cần measurements trên đúng suite. Teacher Self là frozen/EMA/live cũng đổi ý nghĩa của diagnostic; moving anchor không tự giữ initialization như cũ.

[MR8](lesson:mr8) ghi retention matrix, [MI3](lesson:mi-conditioning-composition) thêm joint-task coverage. Tương quan KL–forgetting trong một study có thể gợi diagnostic, nhưng không dùng nó thay mọi old-task evaluation hoặc chứng nhận mọi capability được bảo tồn.
