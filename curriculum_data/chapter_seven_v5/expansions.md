# mimo
## Đọc technical report theo ba tầng evidence

Trước hết, tách statement tác giả công bố, quantity có thể tính từ statement ấy, và hypothesis về cơ chế. MiMo §4.4 công bố local teacher-gap signal cộng outcome advantage; Table7 cho các before/best-teacher/after scores. GLM-5 §3.5 công bố cross-stage teacher-gap distillation, prompts theo corresponding training sets, group size1 và batch size1024. Những facts này mô tả recipes, chưa là một causal experiment giữa hai labs.

Trong MiMo Figure6 còn có các curves ORM-only, MOPD without outcome rewards và MOPD kết hợp. Không nên bỏ qua available ablation rồi nói chỉ có hai final scores. Nhưng một plot ba arms chưa tự cung cấp full factorial interaction, per-run uncertainty hoặc mọi hyperparameter cần tái lập. [CS1](lesson:cs-ablation-design) tách các conditional contrasts, cell còn thiếu và budget estimand.

## Hai local signals có thể kéo ngược hướng

Giữ một prefix, student p=(0,5;0,5), teacher q=(0,8;0,2) và outcome reward R=(0;1). Logit z điều khiển probability của action A. Teacher-gap coefficients là log1,6 và log0,4; exact expected score derivative của negative reverse KL theo z bằng ln4/4≈0,346574. Raw expected outcome-reward derivative bằng−1/4 vì task muốn action B. Đây là two-action fixture với laws/reward đã biết, không là số liệu của MiMo hoặc GLM.

Với blended coefficient A_OPD+αA_outcome, local ascent direction bằng ln4/4−α/4. α=0 cho+0,346574; α=1 cho+0,096574; α=2 cho−0,153426. Direction đổi dấu tạiα=ln4. Thêm outcome term vì thế có thể thay trade-off rõ rệt; nó chưa là guarantee nâng task quality khi reward model sai, teacher tốt hơn ở những slices khác hoặc optimizer dùng masks/normalization khác.

Nếu outcome advantage được chia group std hoặc reward được scale, α số học giống nhau chưa có cùng tác động. Clipping và acceptance weights còn có thể đổi relative contributions theo action. Trong fixture này baseline là exact current expected reward và được giữ cố định trong score computation. [PG3](lesson:pg-group-statistics), [GR1](lesson:gr-group-design) và [TM2](lesson:tm-selection-bias) giải thích vì sao group baseline, random std và masking cần derivation riêng.

## G=1 của OPD khác G=1 của centered group reward

Một teacher log-prob chấm được action của một response, nên teacher-gap signal không cần một group lớn để tạo relative outcome contrasts. Nếu chỉ có outcome group mean/std và G=1, centered reward bằng0 và std bằng0 trước policy xử lý. Điều đó không loại khả năng dùng external baseline, critic hoặc một advantage recipe khác ở G=1; chỉ không được gọi nó là cùng group-standardized estimator chưa đổi.

GLM-5 nêu G=1 tại cross-stage distillation, khác reasoning RL stage có group configuration riêng. MiMo §4.4 cho blended advantage nhưng không đủ xác định ở đây group size, baseline, refresh và sharing của OPD/ORM rollouts. Lưu contract thay vì tự điền G=1 cho toàn bộ MiMo hoặc mang G=32 của một GLM stage sang mọi stage khác.

## Ba vai trò dễ bị gọi chung là KL

Reference regularization penalizes drift tới một anchor. Teacher matching cung cấp target distribution. Training/inference correction so laws của learner và sampler. GLM §3.2 bỏ reference-KL term trong expression reasoning-RL được viết, nhưng §3.5 vẫn dùng teacher/student log-ratio làm distillation coefficient. Hai statements không mâu thuẫn. “Không thêm ORM term ở công thức distillation” cũng không có nghĩa các RL stages trước không dùng outcome rewards.

Với GLM §3.5, teacher logits được lấy từ inference engine còn student score dùng training engine; report nêu ý định thay backend trong tương lai. Không ghi future plan thành implementation đã dùng trong snapshot này. Cần same token/prefix/mask và event space, cùng đúng correction graph; [TM1](lesson:tm-policy-laws) tách behavior/proximal/current roles còn [KD4](lesson:kd-contracts) tách teacher/reference/cache snapshots.

## Bảng kết quả không thay một teacher-transfer experiment

AIME2025 tăng từ89,3 lên94,1 cho student, nhưng gap tới best teacher93,9 chỉ+0,2 điểm. BrowseComp tăng42,5 lên45,4 nhưng vẫn thấp hơn teacher51,7. Best-teacher comparator và before-student comparator trả lời khác nhau. Row HLE của Table7 là không tool; không đổi nhãn đó thành tool-assisted evaluation. [CS2](lesson:cs-benchmark-evidence) giải units, rounding, paired rows và selection.

Nếu muốn kiểm “teacher rank không dự đoán teaching utility”, giữ same student initialization, prompt law, budget và target estimator rồi thay teacher trong controlled runs. Đánh giá transfer trên held-out student states và task outcomes. Calibration/style/coverage là các explanations có thể kiểm; bảng best-teacher labels một mình chưa xác nhận explanation nào. [MR4](lesson:mr4) và [MI2](lesson:mi-teacher-complementarity) cho pool/reliability protocols.

## Recovery cần checkpoint matrix cùng quyền truy cập

Với cross-stage restoration, đánh giá same task suite sau từng training phase, trước recovery và sau recovery. Historical checkpoint có thể là teacher target hợp lệ, nhưng old peak không tự là ceiling hoặc guarantee final student quay lại được. Prompt populations, teacher availability và regression thresholds định nghĩa vùng behavior đang được neo. [MR8](lesson:mr8) tách BWT với peak forgetting; [MI3](lesson:mi-conditioning-composition) kiểm joint skills thay vì chỉ domain marginals.

Một reproduction card hữu ích ghi report version, equation, frozen/current tensors, routing manifest, teacher engine, prompts, group definition, α, masks, reduction và budget. Với chi tiết chưa được nguồn xác định, ghi unknown và các variants sẽ khảo sát. Một toy tự suy chỉ minh họa estimator; không thay reported run hoặc tái lập paper bằng cách đặt numbers giống bảng.

# mopd
## Một case study có nhiều loại evidence

[Chương7](lesson:mimo) phân biệt teacher-gap formula, within-report ablation và bảng benchmark. Cả ba hữu ích nhưng trả lời các questions khác nhau. MiMo có curves cho ORM-only/OPD-only/combined; GLM mô tả cross-stage recovery. So hai reports chưa tự isolate ORM effect vì còn initialization, data, snapshots và engine khác nhau.

[CS1](lesson:cs-ablation-design) dựng four-cell interaction, [CS2](lesson:cs-benchmark-evidence) tách student-before gap với best-teacher gap. Teacher Self schedule và best-teacher-to-route mapping cần được khai báo riêng; không điền chúng chỉ từ một nhãn trong table.

# hf-objective
## Một hệ số trộn chưa xác định effective reward scale

Với exact probability objective αE[R]−KL, α cân theo raw reward units. Trong trainer, A_ORM có thể là centered/standardized output của scorer, không phải raw R. Nhân R với10 rồi group-standardize có thể khác giữ raw advantage và nhân coefficient10; masks hoặc clipping làm quan hệ thêm khác. Không dùng closed-form tilt để khẳng định mọi additive-advantage recipe giữ cùng optimum.

[Chương7](lesson:mimo) có fixed-prefix derivative oracle nơi matching và task reward kéo ngược hướng. Chỉ số α chưa công bố phải được ghi unknown; một value “vừa phải” cần validation/scale contract chứ không suy từ tên thuật toán.

# rm-uncertainty
## Teacher rank không nhận dạng calibration

Best teacher trên final-answer accuracy có thể đổi theo benchmark, nhưng việc Self hoặc RL đứng đầu chưa chứng minh calibration là nguyên nhân. Để nói calibrated, phải nêu probability prediction nào, observed event nào và evaluation population nào. Next-token likelihood calibration, pair-preference probability và final-answer correctness là những targets khác nhau.

[CS2](lesson:cs-benchmark-evidence) tách rank/selection khỏi mechanism claims. Nếu dùng teacher confidence để routing, kiểm reliability trên held-out student prefixes và transfer outcomes; không chỉ báo confidence tăng sau khi đã chọn high-confidence rows.

# rm-overoptimization
## Chọn best teacher và tối ưu một scorer có chung selection risk

Hai candidates cùng true score50 nhưng independent noisy estimates40/60 cho expected maximum estimate55. Đây là winner's curse của selection theo noisy scores; không phải proof teacher pool không có gains thật. Tuning teacher/seed/checkpoint trên final test rồi báo winner cần selection-aware interpretation hoặc independent confirmation.

[CS2](lesson:cs-benchmark-evidence) tính finite fixture và giữ rõ comparator. Khi ORM điều khiển training hoặc best-of-N, evaluate bằng independent task criteria để kiểm exploitation; một additive correction term không tự loại teacher errors hoặc reward-model errors.

# vr-verifiers
## Outcome advantage chưa là ground truth

Một ORM có thể là learned scorer, còn verifier chấm theo một executable/formal contract. Hai outputs cần audit riêng. MiMo's additive advantage expression mô tả cách đưa signal vào update, không xác nhận mọi reward là factual correctness hoặc mọi intermediate step đúng.

Nếu claim outcome term sửa teacher mistakes, dùng independently verified slices gồm teacher-wrong và teacher-correct cases, lưu invalid/infrastructure errors riêng. [CS1](lesson:cs-ablation-design) đặt mechanism contrast; [RM4](lesson:rm-overoptimization) kiểm shift do policy tối ưu scorer.

# pg-group-statistics
## Đừng chuyển group size giữa các stages chỉ vì cùng framework

Ở teacher-gap distillation, một response đã có log-prob comparison. Ở centered group outcome estimator với singleton, reward-minus-mean bằng0 và std bằng0 trước handling rule. Vì vậy G=1 cho OPD chưa chứng minh G=1 cho chính group-standardized ORM recipe. External baseline/critic là variants cần viết riêng.

GLM §3.5 nêu G=1 cho cross-stage step; reasoning stage có configuration khác. [Chương7](lesson:mimo) giữ stage-specific contract. Nếu blended advantages dùng chung rollouts, ghi group ID, sampling law, normalization và detach cho từng component trước khi so effective α.

# gr-group-design
## Shared-rollout và separate-rollout blends là hai estimators

OPD coefficients có thể được chấm trên responses cũng dùng lấy ORM group statistics, hoặc trên một collection khác. Hai designs có dependence, query cost và possible state populations khác nhau. Không tự suy sharing scheme từ một formula A_OPD+αA_ORM hoặc từ số responses của một stage khác.

[Chương7](lesson:mimo) phân biệt báo cáo GLM G=1 với unknowns của MiMo blend; [CS1](lesson:cs-ablation-design) phân biệt fixed-replay local comparisons với full on-policy recipe effects. Lưu unique prompts, responses/group, generated tokens và scorer calls để hiểu cùng budget đang đo gì.

# gr-update-audit
## So từng source contribution trước khi nhìn total advantage

Ghi actor contribution của teacher gap, outcome advantage và correction/mask theo cùng token rows. Total advantage nhỏ có thể do hai components triệt tiêu, không phải cả hai đều nhỏ. Trong two-action oracle của [Chương7](lesson:mimo), matching ascent derivative ln4/4 đối nghịch raw reward derivative−1/4.

Nếu dùng AdamW, actual displacement còn phụ thuộc optimizer history; kiểm component dot products trên final step và held-out outcomes riêng. Chỉ tách gradients trên frozen replay trả lời local question; nó chưa tái lập total effect sau fresh on-policy collection.

# kd-contracts
## Report label, snapshot identity và execution engine cần ba fields

Nhãn Self của benchmark không tự cung cấp freeze time, EMA rule hoặc checkpoint hash. Teacher score từ inference engine và learner score từ training engine cũng chưa cùng numerical path dù shared architecture. GLM §3.5 công bố engine choice và một future migration plan; chỉ ghi current implementation cho đúng version đang đọc.

[Chương7](lesson:mimo) giữ evidence card theo equation/section. Nếu muốn study Self preservation, chọn snapshot contract cụ thể và gắn nhãn design assumption; không biến lựa chọn đó thành fact tác giả đã công bố.

# mr4
## Best benchmark teacher chưa là best transfer teacher

Muốn đo teaching utility, giữ same student, prompt/state collection protocol, target estimator và budget rồi so teachers trong training arms. Best-teacher labels của một evaluation table chỉ so task performance trực tiếp. Calibration, recovery ability hoặc style mismatch là hypotheses cần dữ liệu khác để nhận dạng.

[CS1](lesson:cs-ablation-design) đặt controlled contrast; [CS2](lesson:cs-benchmark-evidence) mô tả selection bias của noisy winner. Đừng dùng evaluation oracle để chọn route cho training/test nếu actual deployment không có thông tin ấy.

# mr8
## Recovery contrast phải giữ student starting point

Để đo restoration, bắt đầu các arms từ same post-specialization checkpoint, lưu task matrix trước/sau recovery và giữ teacher archive/prompt population rõ. So recovery với no-update, mixed replay hoặc một anchor baseline theo budget đã chọn. Nếu một arm khởi tạo từ SFT còn arm kia từ cuối RL, difference còn chứa initialization history.

[Chương7](lesson:mimo) dùng MiMo/GLM làm hai case profiles; không coi chúng là paired causal arms. Recovery của domain riêng cũng chưa xác nhận novel skill combinations, như [MI3](lesson:mi-conditioning-composition) phân tích.

# mr9
## Rounded scores và win counts chưa tạo error bars

Hai scores93,9 và94,1 cho displayed gap0,2 điểm, nhưng chưa có paired observations hoặc run replication để estimate uncertainty của difference. Rounding interval lại là một quantity khác confidence interval. Đếm8/12 rows cao hơn là descriptive win count, chưa là cùng một effect size hoặc cùng evidence strength qua tasks.

[CS2](lesson:cs-benchmark-evidence) tính hai paired100-problem fixtures cùng mean gap nhưng SE khác nhau. Giữ paired rows, task protocol, decoder budgets và selection history để biết phép suy luận nào hợp lệ.

# mr10
## Missing factorial cell là một gap có thể chỉ rõ

Với OPD/ORM on/off, interaction I=Y11−Y10−Y01+Y00. Ba arms01/10/11 có thể cho hai conditional contrasts, nhưng chưa tính interaction nếu không có valid cell00. Khóa cell definitions và budget estimand trước khi dựng thêm một baseline.

[CS1](lesson:cs-ablation-design) cho four-cell example và replication limits. Một missing detail trong report là điểm cần khảo sát, không tự là bằng chứng phương pháp sai hoặc quyền tự điền một causal explanation.

# g6-sampler
## Domain-mix changes cũng là một component của comparison

Nếu OPD-only và combined arm dùng domain proportions khác nhau, effect estimate còn chứa sampler change. Có thể đó là chủ ý của full recipe, nhưng cần nói rõ estimand. Same optimizer steps chưa giữ teacher/scorer costs hoặc unique prompt coverage như nhau.

[CS1](lesson:cs-ablation-design) tách component effect với cost-constrained recipe effect. Lưu selection/retry counts và validation controller để không gán một data-exposure advantage cho riêng α hoặc ORM term.
