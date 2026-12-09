# mi-objectives
## Hợp nhất năng lực phải bắt đầu từ một vector mục tiêu

Giả sử có D domains, mỗi domain có prompt law μ_d, teacher q_d và một quy tắc tạo loss L_d(θ). Muốn nói student giữ được nhiều năng lực, cần nhìn vector các domain losses hoặc task scores, không chỉ một mixed scalar. Teacher-matching loss và task quality cũng là hai vector khác nhau: giảm KL tới teacher có thể kéo theo teacher errors hoặc thay đổi decoding mà accuracy không tăng. Trước khi chọn optimizer, ghi rõ đang minimize matching, maximize reward hay đặt constraints cho deployment.

Một scalarization đơn giản là L(θ)=sum_d w_dL_d(θ), với weights không âm tổng1. Nó định nghĩa một trade-off cụ thể, không phải một tiêu chí trung lập. Nếu muốn giữ task A trên một threshold và cải thiện B, bài toán constrained khác với đặt hai weights bằng nhau. Trong một family bị hạn chế, có thể không tồn tại θ đạt mọi teacher optimum; cần phân biệt infeasibility với optimizer chưa hội tụ hoặc query coverage thiếu.

## Pareto qua một scalar student có thể giải bằng tay

Lấy L_A(θ)=(θ−1)² và L_B(θ)=(θ+1)². Đây là hai loss giả lập chia sẻ một scalar parameter. A muốn θ=1, B muốn θ=−1. Weighted objective wL_A+(1−w)L_B có derivative2θ+2−4w, nên optimum θ*=2w−1. Với w=1/2, θ*=0 và losses bằng(1;1). Với w=3/4, θ*=1/2 và losses bằng(1/4;9/4). Một loss tốt hơn đi cùng loss kia xấu hơn.

$$\theta^*=2w-1,\qquad (L_A,L_B)=\big((\theta-1)^2,(\theta+1)^2\big).$$

Trong ví dụ này, mọi θ thuộc[−1;1] là Pareto-optimal: không có θ khác làm cả hai losses không tăng và ít nhất một giảm. θ ngoài interval bị một endpoint phù hợp dominate. Pareto không có nghĩa mọi task tốt tuyệt đối: θ=0 vẫn có cả hai losses dương. Nó chỉ nói không có lựa chọn khả thi tốt hơn theo partial order đã định. Nếu mở family thành hai parameters độc lập cho A/B, có thể đạt cả hai minima; frontier phụ thuộc feasible family.

## Weighted optimum và Pareto stationarity khác nhau

Nếu tìm được global minimizer của weighted sum với mọi w_d dương thì nó là Pareto-optimal: giả sử có một point dominate nó, weighted sum tại point ấy phải nhỏ hơn, mâu thuẫn. Nhưng một neural trainer thường chỉ có stationary point hoặc finite iterate, nên không tự được hưởng kết luận global này. Ngay cả weighted-sum minima cũng chưa bao phủ mọi Pareto point khi feasible loss set không convex.

Một finite example có ba feasible loss pairs(0;2), (1,2;1,2), (2;0). Cả ba đều nondominated. Pair giữa có weighted scalar1,2 với mọi weights tổng1; trong hai endpoints luôn có một pair cho scalar không quá1. Vì vậy không có positive linear weights nào chọn pair giữa làm minimum. Đây là một counterexample cụ thể cho việc chỉ sweep weights rồi tuyên bố đã tìm mọi compromise có thể có.

Ở một point trơn không ràng buộc, không có common strict descent direction khi zero nằm trong convex hull của các task gradients. Tại θ=0 của quadratic toy, gradients là−2 và+2, nên average bằng0 nhưng mỗi task vẫn muốn dịch theo một hướng khác. Điều kiện này là local first-order Pareto stationarity, chưa chứng minh global Pareto optimum trong một nonconvex neural family. [MR5](lesson:mr5) còn kiểm actual optimizer displacement thay vì chỉ raw gradient.

## Domain weights thực sự đến từ sampler và reduction

Nếu batch chọn domain d với probability ρ_d rồi nhân loss-domain mean bởi λ_d, expected objective là sum_d ρ_dλ_dL_d khi losses và sampling contract đã cố định. Muốn target weights w_d có thể dùng λ_d=w_d/ρ_d với ρ_d dương ở mọi target-positive domain; đây là đổi measure ở cấp domain. Nó có thể tăng variance khi ρ_d nhỏ. Không reweight được một domain chưa bao giờ được lấy mẫu nếu không có nguồn thông tin bổ sung.

Global token mean đặt thêm length/count effects. Trong fixed batch có một response A dài1000 và một response B dài100, mỗi token cùng weight, domain shares là10/11 và1/11. Equal-domain mean đặt mỗi bên1/2. Các shares này mô tả coefficients, chưa phải tỷ lệ gradient norm hay tỷ lệ tiến bộ. Với random lengths và random denominator, cần phân tích statistic thực tế, không thay expectation của ratio bằng ratio của expectations một cách tùy tiện. [PG5](lesson:pg-weighting) và [TM2](lesson:tm-selection-bias) ghi reductions sau masking.

## Scale của loss và curriculum là những decisions thật

Nhân L_A với100 rồi dùng equal coefficients trong quadratic toy cho optimum θ=99/101, rất gần task A. Đổi units mà không đổi weights đã đổi compromise. Chuẩn hóa loss theo initial magnitude hoặc gradient norm là một policy mới cần ghi, không tự tạo utility công bằng. Adam/momentum còn phụ thuộc lịch sử; scale một task không luôn tương đương đổi learning rate của một step. Hãy so vector domain metrics cạnh mixed loss.

Nếu curriculum thay ρ_d theo checkpoint, objective hiệu dụng có thể thay theo thời gian. Adaptive allocation dựa trên progress là một controller, cần log lag, measurement noise, minimum coverage và compute đã tiêu thụ. Một domain có loss thấp chưa có nghĩa đã học tốt nếu teacher sai hoặc metric không phản ánh skill cần giữ. [MR3](lesson:mr3) phân biệt token share, learning speed và stale feedback, không quy mọi imbalance thành conflict.

## Chốt một integration contract có thể kiểm tra

Ghi domain populations, teacher snapshots, loss definitions, units, sampler probabilities, multipliers, reductions và constraints trước khi training. Lưu vector task quality và teacher-matching metrics riêng. Chọn thresholds trên validation và giữ final test để xác nhận; nếu quality constraints không đạt, báo failed constraints thay vì chỉ đưa average đẹp nhất. Trong thí nghiệm nhỏ, sweep weights giúp nhìn trade-off nhưng cần báo các lựa chọn bị loại cùng chi phí tuning.

Ba câu hỏi cuối bài là: compromise đang được tối ưu có đúng nhu cầu không; compromise mong muốn có khả thi trong family và conditioning không; actual update có đang giảm objective đó không? Ba câu hỏi thuộc specification, feasibility và optimization. Thêm teachers chỉ thay nguồn supervision, chưa tự trả lời cả ba.

# mi-teacher-complementarity
## Teacher mạnh và teacher bổ sung là hai câu hỏi

Một benchmark rank mô tả performance dưới một task và decoding protocol. Khi xây teacher pool, còn phải hỏi teacher mới cung cấp thông tin nào chưa có ở teachers cũ. Hai checkpoints cùng cao điểm nhưng cùng sai một loại bài có thể trùng phần hữu ích. Một teacher điểm thấp hơn có thể đúng ở những cases pool hiện tại bỏ sót. Khả năng bổ sung là một đặc tính của joint outcomes trên cùng examples, không xác định được chỉ từ các marginal accuracy scores.

Với binary correctness indicators C_A,C_B trên cùng population, probability ít nhất một teacher đúng bằng E[C_A]+E[C_B]−E[C_AC_B]. Hạng cuối là overlap. Nếu chỉ có hai accuracy means thì chưa biết overlap, nên chưa biết oracle coverage. Từ union bounds, oracle coverage nằm giữa max hai accuracies và min(1,tổng hai accuracies); việc chọn teacher theo ground truth vẫn là một diagnostic cần oracle access, không phải deployable router miễn phí.

## Một bảng tám problems cho thấy complementarity

Trên problems1–8, teacher A đúng1–6; B cũng đúng1–6; C đúng1,2,7,8. Accuracy lần lượt là6/8,6/8,4/8. Pool A+B có oracle coverage6/8; pool A+C có8/8. Thêm B vào A không thêm correct case nào; thêm C tăng coverage2/8 dù C có accuracy thấp hơn B. Đây là một fixture cố định được tự thiết kế, không là kết quả benchmark hoặc khuyến nghị rằng teacher yếu hơn thường tốt hơn.

Overlap A,C bằng2/8, trong khi tích marginal accuracies là(6/8)×(4/8)=3/8. Covariance correctness bằng−1/8. Nếu giả định độc lập để ước tính union thì được1−(1/4)(1/2)=7/8, khác actual8/8. Với A,B, hai correctness vectors giống nhau, nên giả định độc lập lại overestimate coverage. Correlation cấu trúc errors có thể đổi kết luận ngay khi marginal scores được giữ cố định.

Trong binary-label fixture với correct labels đã biết, majority vote A+B+C trùng A vì A và B có cùng predictions; nó chỉ đạt6/8, không đạt oracle8/8. Oracle selection, voting và distillation là ba procedures khác nhau. Union coverage chỉ là upper bound cho procedure chọn một trong các teacher outputs đã thu trên chính pool đó bằng perfect verifier; nó không là upper bound phổ quát cho student có thể sinh response mới hoặc học từ nguồn khác.

## Từ outcome complementarity tới token supervision

Teacher có final answer đúng chưa chứng minh mọi token trên student prefix đáng tin. Teacher có thể đưa reasoning sai rồi tình cờ ra đúng, hoặc tốt khi tự sinh nhưng kém ở recovery prefix do student tạo. Vì vậy bổ sung outcome table bằng fixed-prefix probes: expected teacher signal, support, disagreement, verifier labels nếu có và transfer sau training. [MR4](lesson:mr4) tách teacher identity, eligibility và calibrated reliability.

KL hoặc JS disagreement đo khác biệt probability laws trên một event space, không đo trực tiếp truth. Hai teachers có thể khác style nhưng cùng đúng; cũng có thể đồng thuận trên cùng lỗi. Displacement từ shared reference là proxy về policy change, chưa phải probability correctness. Khi chọn teacher bằng một proxy, đánh giá proxy trên held-out states, ghi false-positive/false-negative eligibility và những rows bị loại. Không dùng chính proxy score làm success metric duy nhất cho student.

## Disagreement floor giúp đọc matching losses

Giữ một prefix và equal weights cho q₁=(0,9;0,1), q₂=(0,1;0,9). Arithmetic target là(1/2;1/2). Minimum của mean forward KL losses bằng0,9ln1,8+0,1ln0,2, khoảng0,368064 nat; KL tới arithmetic target tại optimum bằng0. Mean reverse KL đạt minimum ln(5/3), khoảng0,510826 nat, với geometric target cũng(1/2;1/2). Hai positive floors là disagreement constants của hai fixed-target objectives.

Không lấy positive loss floor này làm bằng chứng student thiếu capacity: target mixture ở đây hoàn toàn biểu diễn được. Cũng không so raw weighted-KL loss giữa hai pools có disagreement khác nhau rồi kết luận pool nào chuyển giao kém hơn. [KD3](lesson:kd-mixtures) suy exact decompositions. Nếu prefix population, router weights hoặc teachers thay theo student, constants tại một fixed prefix chưa là constants của toàn objective qua mọi derivative paths.

## Thêm teacher cần trả cả phần hóa đơn

Trong fixture tám problems, cho mọi teacher một query cost bằng1 trên mỗi problem để so complementarity thuần. Ở hệ thật, queries có prefix lengths, model sizes, logits payload và availability khác nhau. Teacher C làm coverage tăng chưa tự chứng minh cost hiệu quả hơn B. Báo marginal gain theo fixed protocol và các trục cost riêng: teacher forward tokens, scored positions, rollout tokens, wall-clock và verifier cost. [OD3](lesson:od-query-design) còn tính cả pilot/audit queries.

Một pool-selection study nên giữ initial student, data, target construction và training budget đủ kiểm soát; so A, A+B và A+C thay vì chỉ so một teacher với pool lớn nhất. Giữ một audit subset chưa dùng để chọn pool. Nếu query policy deterministic không bao giờ hỏi teacher C ở một state family thì không thể suy reliability của C trên family ấy từ selected observations. Có thể thêm exploration/audit probability dương, nhưng phải tính chi phí và assumptions của estimator.

## Protocol chọn pool và cách diễn giải kết quả

Lập correctness-overlap table theo problem IDs cùng outcome protocol, rồi xem thêm worst-group và recovery slices. Đặt oracle route chỉ trong analysis để ước lượng headroom; deployable routing cần tín hiệu có sẵn lúc inference hoặc collection. Không truyền ground-truth answer hay test oracle route vào student như thể là thông tin hợp lệ. Đo student sau distillation trên held-out tasks và novel combinations để xem potential complementarity đã chuyển thành hành vi nào.

Kết luận phù hợp có dạng: thêm teacher C cải thiện những cases đã định trong budget và protocol cụ thể. Nó chưa chứng minh mọi thêm teacher đều giúp, mọi disagreements đều hữu ích, hay student chắc chắn đạt oracle. Complementarity là lý do để thiết kế controlled experiment, không là guarantee cho capability integration.

# mi-conditioning-composition
## Teacher router biết gì và student nhìn thấy gì?

Một MOPD pipeline có thể route bằng domain label, expert identity, hidden answer hoặc effort level. Nhưng thông tin dùng chọn teacher không tự xuất hiện trong conditioning input của student. Nếu hai supervision targets đòi output khác nhau cho cùng student-visible input, student không thể xác định route chỉ bằng việc tăng số teacher queries. Trước khi gọi đây là capacity conflict, hãy liệt kê input của teacher, router, student và evaluator riêng.

Giả sử route Z nhận A/B mỗi bên1/2, nhưng student chỉ thấy cùng prompt x. Teacher A có q_A(Y=1)=0,9; teacher B có q_B(Y=1)=0,1. Nếu student phải dùng một conditional p(Y|x) cho cả hai routes, forward weighted-KL optimum là p(Y=1|x)=1/2. Nó không thể đồng thời bằng0,9 và0,1 tại cùng x. Nếu Z là một tag hợp lệ được cung cấp cả training lẫn deployment, family đủ rộng có thể đặt hai conditionals riêng và khớp cả hai.

## Phân biệt thiếu thông tin và chưa học dùng thông tin

Khi tag Z có sẵn nhưng student vẫn dùng cùng output cho cả hai values, có thể là optimization, capacity hoặc data problem. Khi tag hoàn toàn không có ở deployment và không suy ra được từ x, thì targets không nhận dạng được theo conditioning hiện có. Hai tình huống cần những thí nghiệm khác nhau. Thêm oracle tag vào test có thể cho upper bound của hệ được cấp thông tin ấy, chưa là performance của actual deployment contract.

Đối với effort conditioning, phải định nghĩa effort là visible control token, metadata của teacher collection hay chỉ một evaluation budget. Một teacher nghĩ lâu hơn chưa bắt buộc student có thể điều khiển effort tương tự nếu training input không chứa biến điều khiển. Chấm under multiple token budgets giúp phân biệt improved capability với việc model chỉ học responses dài hơn. Không xem teacher’s hidden reasoning/context như thông tin student đương nhiên truy cập được.

## Tách integration của skills và composition của skills

Integration có thể được đo bằng một student làm tốt các domains riêng lẻ: math prompts, code prompts và instruction prompts. Composition đặt nhiều yêu cầu trong cùng một example, như suy công thức, viết code thực hiện và tuân thủ schema trong một tool environment. Tăng điểm từng cột riêng chưa chứng minh mọi conjunction tốt hơn. Nếu scoring rule đòi cả hai skills thành công, cần đo joint event trên same examples.

Với events A=math step đúng, B=code step đúng trên cùng joint-task population, P(A∩B) nằm giữa max(0,P(A)+P(B)−1) và min(P(A),P(B)). Nếu hai marginals đều0,9 thì joint success có thể từ0,8 tới0,9; số0,81 cần thêm independence assumption. Nếu hai accuracies0,9 được đo trên hai bộ đề khác nhau, thậm chí chưa có hai marginals của cùng joint population để áp bounds này. Định nghĩa evaluation unit trước khi nhân các numbers.

## Zero training KL chưa xác định novel combinations

Dựng bốn visible inputs x=(u,v) với hai bits. Training chỉ có00 và11. Teacher target cho probability Y=1 lần lượt0,1 và0,9. Xét student family chứa p_first(Y=1|u,v)=0,1+0,8u và p_second(Y=1|u,v)=0,1+0,8v. Hai students khớp teacher hoàn toàn trên training inputs, nên có cùng zero conditional KL trên training distribution. Nhưng trên10, probabilities là0,9 và0,1; trên01 thì đảo lại.

Đây là một non-identifiability fixture: dữ liệu ở diagonal chưa xác định rule của off-diagonal combinations. Nó không chứng minh neural student không thể generalize; inductive bias hoặc thêm dữ liệu có thể chọn rule phù hợp. Nó chứng minh riêng một training matching metric chưa là certificate cho unseen combinations. Nếu evaluation ground truth là rule theo u thì student thứ nhất phù hợp, còn rule theo v cho kết luận ngược lại.

## On-policy coverage không tự thêm prompt combinations

On-policy rollout làm teacher chấm states do student ghé trong prompts đã lấy. Nếu prompt sampler không bao giờ cung cấp một domain combination, student-generated continuations chưa tự tạo đúng population đó. Ngược lại, cùng một prompt có thể tạo recovery states mới mà static demonstrations không có; đây là lợi ích khác của state collection. Ghi prompt coverage, prefix coverage và teacher access như ba axes riêng. [OD2](lesson:od-state-coverage) phân tích learner states/replay.

Một task kết hợp math và tools có thể cần teacher biết cả hai tại intermediate states. Routing cả prompt tới teacher math không bảo đảm teacher có reliable tool feedback; đổi teacher theo token có thể làm continuation thiếu nhất quán. [KD3](lesson:kd-mixtures) tách whole-response source selection và token mixing. Hãy kiểm scope của teacher labels ở intermediate boundaries, rồi so hard routing, pooled targets hoặc staged supervision trên cùng joint-task suite.

## Evaluation matrix cần có các ô tương tác

Tạo suite có single-skill cells, familiar combinations, held-out combinations và recovery states. Giữ data split theo templates hoặc problem families phù hợp để unseen combinations không chỉ là paraphrases của train. Đánh giá all-requirements success bên cạnh từng subscore; log failure attribution để biết skill nào đang chặn composition. Nếu verifier chỉ chấm final answer thì cần nói nó chưa kiểm đầy đủ intermediate reasoning hoặc execution semantics.

Giữ conditioning contract của test giống deployment: student không được cấp teacher identity, hidden rationale hoặc oracle route nếu deployment không có. Các privileged-input baselines có ích nhưng phải gắn nhãn riêng. So matched budgets và decoding, giữ no-update base/single-teacher/joint-training baselines cùng route information. Repeated responses trên cùng problem giúp đo sampling, còn nhiều independent training runs mới đo được training variability.

Sau bài, người học cần chỉ được: thông tin nào làm targets phân biệt được, vùng nào training loss đang kiểm soát, và phép đo nào xác nhận joint capability. Một student có thể tích hợp kỹ năng và còn extrapolate tốt, nhưng phải trình bày evidence của từng claim. “Nhiều teacher” là cấu trúc supervision; composition là hành vi cần đánh giá trong những tasks đã định.
