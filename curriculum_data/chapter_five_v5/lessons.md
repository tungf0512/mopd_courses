# tm-policy-laws
## Bốn vai trò trước khi viết một ratio

Trên cùng prefix h và action a, gọi b(a|h) là behavior law thực sự đã sinh action; o(a|h) là old/proximal law cố định dùng làm mốc surrogate; p_θ(a|h) là current learner; q(a|h) là teacher hoặc reference tùy objective. Cùng một checkpoint có thể đóng nhiều vai trò, nhưng các vai trò vẫn khác. Trong hệ thống bất đồng bộ, thậm chí các tokens trong một response có thể đến từ các versions khác nhau. Ghi mỗi probability cùng history và version trước khi trừ log-probs.

Một cách tách hữu ích là k=o/b cho off-policy correction và r=p_θ/o cho learner movement so với mốc. Trên common positive support, tích kr=p_θ/b. Trong log space, log k+log r=log p_θ−log b. Teacher/student log-ratio dùng để tạo supervision lại không phải một trong hai factors ấy. Reference không được thay cho behavior chỉ vì nó cũng là một model đã đóng băng.

$$k_t=\frac{o(a_t|h_t)}{b(a_t|h_t)},\quad r_t=\frac{p_\theta(a_t|h_t)}{o(a_t|h_t)},\quad k_tr_t=\frac{p_\theta(a_t|h_t)}{b(a_t|h_t)}.$$

Ví dụ tại token A: b(A)=0,5, o(A)=0,6, p(A)=0,66. Khi đó k=1,2, r=1,1 và kr=1,32. Với clip interval[0,8;1,2], r còn trong dải dù p/b lớn hơn1,2. Clip r và clip kr là hai surrogate khác nhau. Không gộp hai ratios trước operation phi tuyến rồi cho rằng thuật toán được giữ nguyên. Khi k cố định và không âm, k min(rA,clip(r)A) có thể viết bằng min của hai tích, nhưng nhánh clipped vẫn là k×clip(r), không phải clip(kr).

## Local action correction sửa đúng tầng nào?

Giữ một prefix h cố định, lấy action a~b(.|h). Với f là contribution cố định và support target o được b phủ, E_b[kf]=E_o[f]. Đây là phép đổi measure ở cấp action. Nó không đổi xác suất h xuất hiện trong dataset. Nếu prefixes do b sinh còn objective muốn average trên prefixes của o, chỉ nhân current-token ratio chưa sửa outer occupancy. Trong ngôn ngữ mô hình chuỗi, state chính là prompt cộng các actions trước đó nên khác biệt này có thể xuất hiện ngay từ token thứ hai.

Xét cây hai bước. Behavior chọn nhánh L/R mỗi bên1/2; old law chọn L với probability3/4, R với1/4. Ở bước hai, cả hai laws dùng action0/1 mỗi bên1/2 tại mọi nhánh. Contribution f ở bước hai bằng1 trên L và0 trên R, không phụ thuộc action thứ hai. Current-token k₂ luôn1, nên E_b[k₂f]=1/2. Mục tiêu E_o[f]=3/4. Ratio của bước đầu là k₁=1,5 trên L và0,5 trên R; thêm nó cho E_b[k₁k₂f]=3/4.

Ở ví dụ này action correction ở bước hai hoàn toàn chính xác nhưng thiếu state correction. Nếu f(h) đã là full-vocabulary conditional sum tại h, không còn action draw cần sửa ở bước hiện tại; prefix ratio vẫn là tích các factors trước đó. Việc tính full action sum không tạo coverage cho states chưa ghé. [OD1](lesson:od-sequence-gradients) phân tích thêm derivative của occupancy khi chính law bên ngoài cũng là biến học.

## Từ từng bước tới cả trajectory

Với horizon hữu hạn, cùng prompt law, cùng dynamics và cùng protocol dừng, likelihood ratio của một trajectory là tích conditional action ratios. Đối với contribution f_t(h_t,a_t), prefix-plus-action product từ bước1 tới t đủ để đổi expectation khi contribution chỉ dùng lịch sử tới bước t. Nếu contribution chứa future rewards, không được tùy tiện cắt bỏ các future factors; cần conditioning và derivation phù hợp cho return hoặc value estimator.

$$W_{1:t}=\prod_{j=1}^{t}\frac{o(a_j|h_j)}{b(a_j|h_j)},\qquad \mathbb E_b[W_{1:t}f_t(h_t,a_t)]=\mathbb E_o[f_t(h_t,a_t)].$$

Đẳng thức trên là value identity với các laws đã cố định, cùng support và integrability. Nó chưa chứng minh một clipped policy-gradient implementation có unbiased full-return gradient. Clipping, mask, length normalization, state approximation và detached advantages cần được đọc riêng. Nếu environment hoặc tool policy cũng khác giữa hai populations thì các action ratios của model một mình chưa đổi được toàn bộ joint law. [R14](lesson:rl-evaluation) dành riêng cho off-policy evaluation.

## Behavior là distribution sau transforms

Ví dụ base inference PMF bằng (0,6;0,3;0,1); top-2 sampling tạo b=(2/3;1/3;0). Nếu o vẫn là base PMF, ratio trên retained actions đều0,9, nhưng o có0,1 mass ở outcome thứ ba mà behavior không sinh. E_b[o/b]=0,9 thay vì1. Đây là missing support, không phải rounding noise. Không thể khôi phục expected indicator của outcome thứ ba từ retained samples bằng reweighting đơn thuần.

Một temperature khác, grammar mask, repetition penalty hoặc teacher-mixed sampler cũng định nghĩa behavior law mới. Lưu raw inference log-prob có ích cho numerical parity, nhưng actual behavior log-prob mới là denominator nếu muốn đổi measure từ samples ấy. Tên field `old_logprobs` chưa nói nó là old trainer hay actual behavior. [SD8](lesson:sd-protocol) ghi contract sampling; [GR3](lesson:gr-update-audit) cho bảng ratios trong một update.

## Checkpoint lag và engine mismatch cần hai comparisons

Để tách nguyên nhân, score cùng IDs dưới learner với đúng rollout checkpoint v, rồi dưới proximal checkpoint u và current checkpoint θ. Chênh giữa learner-v và inference-v ở cùng scoring rule phản ánh engine/config discrepancy. Chênh learner-u so learner-v chứa version drift. Chênh current so proximal là update movement. Nếu sampler có transforms, thêm một comparison raw-inference-v với actual behavior để tách decoder effects. Một scalar k=o/b có thể chứa cả ba nguồn; nó chưa tự chẩn đoán nguồn nào.

Trong chunked rollout, một response có version v₁ ở chunk đầu và v₂ ở chunk sau thì behavior joint law phải dùng đúng conditional version tại từng bước. Gán cả response cho version cuối sẽ tạo denominator khác process đã sinh dữ liệu. Lưu chunk boundaries, log-probs lúc sinh và stop reason. Ghi rõ nếu chỉ thực hiện một local surrogate trên logged prefixes; không gọi nó là full trajectory correction khi chưa có các factors cần thiết.

Sau bài, hãy lập một ratio card gồm first/second laws, checkpoint, sampler, history, support, tầng action/prefix/sequence và biến được detach. Một identity đại số đúng giúp tìm lỗi pipeline, nhưng không xác nhận data quality hay task improvement. Ba câu hỏi cần trả lời được là: factor nào sửa cái gì, factor nào bị clip, và expectation cuối cùng đang đại diện cho population nào.

# tm-selection-bias
## Mask làm thay đổi expectation như thế nào?

Giữ một prefix và hai normalized laws: behavior b, target o. Giả sử target support được behavior phủ; đặt k=o/b và fixed acceptance rule M(a) thuộc{0,1}. Với contribution f(a), ordinary IS có E_b[kf]=E_o[f]. Nếu thêm deterministic mask theo mismatch thì E_b[kMf]=E_o[Mf]. Quantity mới bỏ contributions ngoài accepted set. Đây là lựa chọn bias/variance có thể hữu ích, nhưng không còn original full expectation nói chung.

Gọi c=E_o[M] là target mass được giữ. Khi c dương, E_o[Mf]/c là target-conditional mean trên accepted set. Nếu c bằng0, conditional mean không có nghĩa. Ngoài ra còn có keep fraction E_b[M] theo behavior; nó chưa phải c. Khi k không đều, “giữ90% token rows” và “giữ90% target mass” có thể rất khác. Cần lưu cả sample counts, weighted mass và ý nghĩa của denominator.

## Một bảng hai outcomes đủ phân biệt các reductions

Cho b=(1/2;1/2), o=(0,8;0,2), nên k=(1,6;0,4). Chọn interval[0,5;2] cho M=(1;0). Với f=(1;3), full target mean bằng0,8×1+0,2×3=1,4. Ordinary IS cũng bằng1,4. Chỉ dùng binary mask dưới behavior cho mean0,5. Masked IS cho mean0,8. Target mass được giữ c=0,8 còn behavior keep fraction chỉ0,5.

Nếu chia masked IS mean cho target retained mass thì được1, đúng conditional target mean của outcome đầu. Nếu thay bằng behavior keep fraction thì được1,6. Giữ original denominator lại cho0,8. Đây là ba statistics có ý nghĩa khác nhau, không thể gọi chung là “mean loss của các tokens hợp lệ” rồi bỏ qua factor correction. Trong finite batch, sum(wf)/sum(w) là ratio estimator; nó nói chung biased ở finite sample dù có thể consistent dưới điều kiện phù hợp.

Với cùng fixture, TIS cap C=1 cho weights(1;0,4), expectation contribution bằng0,5×1+0,5×0,4×3=1,1. Total weight expectation bằng0,7; self-normalized population ratio bằng11/7. TIS cap chỉ thay những weights vượt cap, còn mask loại hẳn outside contributions ở cả hai phía. Số học này chưa quyết định phương pháp nào đạt reward tốt hơn khi training; nó giúp đọc chính xác statistic và surrogate đang được dùng.

## Bias bound cho contributions bị bỏ

Nếu |f|≤B thì difference giữa original target expectation và masked one có absolute value không vượt B×(1−c). Chứng minh bằng viết difference thành E_o[(1−M)f], lấy absolute value rồi dùng boundedness. Với fixture f=(1;3), B=3 và discarded target mass0,2, bound bằng0,6; actual difference1,4−0,8 cũng bằng0,6. Nếu f là gradient vector, cần một norm bound thích hợp cho vector contribution để có phát biểu tương tự.

$$\left|\mathbb E_o[f]-\mathbb E_b[kMf]\right|=\left|\mathbb E_o[(1-M)f]\right|\le B(1-c),\qquad |f|\le B.$$

Giữ ít mass bị loại chưa đủ nếu contribution chưa được chặn hoặc critical errors tập trung đúng vùng ấy. Một token có role quyết định đáp án có thể là fraction nhỏ của toàn bộ batch. Stratify keep rates theo domain, probability bin, position và semantic slices có tiêu chí cố định. Theo dõi task metrics trên unfiltered held-out population; metric của accepted rows có selection bias đối với population ban đầu.

## Baseline cancellation có thể mất sau action-dependent mask

Trong unmasked policy gradient, baseline chỉ phụ thuộc state nhân score có expectation zero theo đúng policy. Mask phụ thuộc action phá cancellation ấy nếu giữ nguyên công thức cũ. Tại old probability o(A)=0,8, một logit z có scores s(A)=0,2 và s(B)=−0,8. Với baseline constant c₀, E_o[c₀s]=0. Nhưng ở accepted set chỉ có A thì E_b[kM c₀s]=0,8×c₀×0,2=0,16c₀, khác zero nếu c₀ khác zero.

Ở ví dụ này k và M được giữ cố định khi lấy learner derivative, rồi đánh giá score tại old policy. Nó minh họa gradient của masked surrogate thay đổi khi đổi baseline. Không được suy từ baseline theorem của unmasked expectation rằng mọi centering hoặc advantage normalization vẫn vô hại sau selection. GRPO còn dùng group statistics phụ thuộc samples; [PG3](lesson:pg-group-statistics) có assumptions riêng. Cần suy estimator thực tế, không chỉ nhìn tên thuật toán.

## Denominator, auxiliary loss và shared parameters

Nếu actor contribution của một token bị mask, model parameters vẫn có thể đổi probability token ấy qua các tokens khác, shared embeddings, auxiliary KL, router loss hoặc weight decay. “Token không có actor-loss term trực tiếp” chính xác hơn “token bị đóng băng”. Trong Ring-1T Eq.1, correction áp vào actor surrogate còn reference KL nằm ngoài factor ấy; một implementation khác có thể chọn masks riêng. Không gắn một global mask vào mọi loss mà chưa khai báo recipe.

Khi các workers có counts khác nhau, mean của local means có thể không bằng global mean. Lưu numerator và denominator, all-reduce đúng counts theo collective semantics rồi mới scale. Batch có zero kept tokens cần policy rõ: skip actor term, xử lý auxiliary terms và optimizer schedule ra sao? Chia cho epsilon là một thay đổi số học, chưa định nghĩa được population statistic của một empty set. [PG5](lesson:pg-weighting) và [OP3](lesson:opt-training-step) đi sâu distributed reductions.

## ESS là concentration diagnostic, không là coverage certificate

Với nonnegative weights w_i, heuristic ESS=(sum w_i)²/sum w_i² mô tả concentration trên rows được quan sát. Hai kept rows có weights bằng nhau cho ESS2 dù cả hai cùng thuộc một domain còn một domain khác bị loại hết. ESS không xác nhận missing support, independent sampling units, correct rewards hoặc target population đã được phủ. Sau masking, báo counts gốc, counts còn lại, weight sums và coverage slices cùng ESS.

Một ablation có ý nghĩa giữ fixed replay pool, initial checkpoint, reward/teacher labels và budget accounting. So original denominator với kept-count denominator hoặc thay mask cần ghi đó là thay objective/scale. Khi chọn thresholds bằng dev curves, giữ final audit set riêng. Bài này cung cấp phép tính để hiểu bias và gradient; nó không xác nhận threshold nào tối ưu hoặc masking luôn là cách sửa mismatch tốt nhất.

# tm-system-audit
## Xác định loại equality muốn kiểm

Numerical parity là so outputs số học của cùng computation trong một phạm vi cấu hình. Distributional equivalence là hai processes định nghĩa cùng probability law. Repeatability nói một execution setup có lặp lại artifact; batch invariance nói kết quả của request không đổi khi thành phần batch đổi trong phạm vi kiểm. Không tính chất nào trong số đó tự thay thế ba tính chất còn lại. Một sampler deterministic có thể lặp lại đều đặn nhưng đang dùng sai probabilities cho objective cần học.

Bắt đầu bằng một frozen replay set giữ prompt IDs, continuation IDs, positions, attention mask và response/EOS mask. Ghi weights/adapters, tokenizer/template, dtype, attention backend, parallel topology, cache mode và decoding transforms. Score cùng tokens, không decode rồi retokenize text sau xử lý. So logits hoặc log-probs dưới cùng normalization. Chỉ khi events và versions khớp, một observed difference mới có ý nghĩa để điều tra engine.

## Một perturbation logit bị chặn có bound cụ thể

Gọi train logits z và inference logits z+e với |e_j|≤δ cho mọi j. Do exp(−δ)≤exp(e_j)≤exp(δ), hai partition functions có ratio trong cùng dải. Log normalization thay đổi không quáδ; kết hợp numerator logit shift cho |log p_j−log q_j|≤2δ. Đây là bound finite-vocabulary cho same-prefix softmax với toàn vector perturbation bị chặn, chưa là bound của cả neural network từ rounding tại một layer.

$$\|e\|_\infty\le\delta\;\Longrightarrow\;|\log\operatorname{softmax}(z+e)_j-\log\operatorname{softmax}(z)_j|\le2\delta.$$

Ví dụ δ=0,01 cho every-token probability ratio nằm trong[exp(−0,02);exp(0,02)]. Probability nền nhỏ tự nó không cho phép ratio tùy ý lớn dưới assumption này. Nếu cộng cùng một constant vào mọi logits, softmax không đổi dù từng logit đã đổi. Ngược lại, clipping hoặc subtracting epsilon ở probability space là operation khác; phải đọc representation nơi perturbation được khống chế.

## Router làm assumption ở đầu ra khó giữ

Với top-1 router scores(0;−0,001), một perturbation(−0,001;+0,001) đổi expert được chọn. Nếu hai experts trả scalar outputs+10 và−10, routed output đổi20 dù router score perturbation nhỏ. Ví dụ này minh họa discontinuity của hard expert selection; nó chưa chứng minh final vocabulary logits thực tế đổi20. Muốn dùng bound softmax phía trên phải kiểm final logit perturbation, không lấy router-score bound thay vào.

R3 trong [paper gốc, §4.1](https://arxiv.org/html/2510.11370v1#S4.SS1) replay inference-selected expert mask nhưng recompute gating weights từ training logits trên mask đó. Đây không phải replay mọi floating-point activations hay copy nguyên gating weights từ inference. Replay lựa chọn expert giảm một nguồn mismatch; kernels, precision và cache vẫn cần kiểm riêng. Ghi layer/token indexing và cache provenance để tránh gắn đúng experts vào sai positions.

Trong computational graph, cần nêu route indices được giữ cố định còn gates và experts nào trainable. Learner scoring theo forced replay path có thể khác scoring theo current router tự chọn indices mới. Khi so gradients hoặc log-probs giữa hai variants, ghi đúng path; không coi một log-prob từ path này là output của path kia chỉ vì cùng checkpoint và token IDs.

## Thiết kế thí nghiệm chẩn đoán từng yếu tố

Đầu tiên so hai repeated forwards trong một engine trên cùng fixed input để biết độ lặp nội bộ. Tiếp theo đổi batch composition nhưng giữ request, rồi so hai engines tại cùng checkpoint và scoring contract. Sau đó mới đổi dtype, attention kernel, cached/full-prefix path hoặc router replay, mỗi lần một yếu tố. Lưu metric trên cùng replay rows để không nhầm distribution shift của dữ liệu với numerical change.

Báo signed log-prob differences, mean absolute difference, quantiles, max/outlier counts và vocabulary-level discrepancy khi đủ logits. Nếu chỉ có selected log-probs, báo sampling population của chúng. Tỷ lệ bị mask có thể giảm trong khi discrepancy khác tăng, vì acceptance region và distribution của probabilities đã đổi. Không dùng một keep rate giảm để kết luận system đang khớp tốt hơn. [KL3](lesson:kl-estimation-audit) bàn uncertainty và rare contributions.

## Binary KL: nhìn một token cùng phần bù

KPop dùng cặp probabilities u=o(a|h), v=b(a|h) để tạo hai Bernoulli laws(u,1−u) và(v,1−v). Tiêu chí đối xứng giữ token khi cả d(u||v) và d(v||u) không vượtφ, tương đương max hai giá trị≤φ. Nó không phải sum hai KL rồi so với cùngφ. Chọn outcome “token đang xét” và “mọi token khác” là partition; binary KL chỉ đo group discrepancy ở partition ấy.

$$d(u\Vert v)=u\log\frac uv+(1-u)\log\frac{1-u}{1-v},\qquad M=\mathbf1[\max\{d(u\Vert v),d(v\Vert u)\}\le\phi].$$

Lấy u=0,002,v=0,001 thì ratio bằng2 và max binary KL xấp xỉ0,000387 nat. Với u=0,8,v=0,4, ratio vẫn bằng2 nhưng max khoảng0,381909 nat. Dùngφ=0,01 sẽ giữ cặp đầu và loại cặp sau; fixed ratio interval[0,5;2] với inclusive boundaries giữ cả hai. Ví dụ giải thích sự khác nhau giữa hai acceptance regions, chưa khẳng định case nào quan trọng hơn với reward hoặc correctness.

Khi u=v+Δ gần một v cố định trong(0,1), binary KL có leading term Δ²/[2v(1−v)]. Local region vì thế phụ thuộc probability level. Approximation không uniform sát boundary; các con số phía trên được định nghĩa bằng exact formula. [KL1](lesson:kl-partitions) cho decomposition: binary KL nhỏ không upper-bound toàn bộ vocabulary KL vì conditional distribution trong phần bù có thể khác mạnh.

## Tách criterion toán học khỏi implementation policy

[Ring-2.6 §3.2.3](https://arxiv.org/html/2606.15079v1#S3.SS2.SSS3) định nghĩa binary criterion. Khi đọc code, kiểm correction multiplier, detached inputs, threshold equality, clamps và denominator riêng; mask criterion chưa mô tả toàn bộ actor loss. Commit AReaL được dẫn dùng cả hai directions và có numerical probability clamp; đó là hành vi của version cụ thể, không phải identity của exact KL ở zero-support boundaries.

Một system audit hoàn chỉnh kết thúc bằng evidence table: đã đối chiếu events/versions nào, numerical discrepancy nào được giảm, coverage nào bị lọc và task evaluation nào giữ chất lượng. No-update parity là kiểm computation, không là bằng chứng training sẽ hội tụ. Một phương pháp giảm mismatch cũng chưa bảo đảm nhanh hơn: cần đo throughput, scoring/replay overhead và useful learning per budget trong cùng protocol.
