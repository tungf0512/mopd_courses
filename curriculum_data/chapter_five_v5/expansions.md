# icepop
## Viết đầy đủ distributions và vị trí của từng factor

Ở đây b là behavior đã sinh token, o là old training/proximal policy, p_θ là current learner. Đặt k=o/b, r=p_θ/o, M=1[α≤k≤β] và w=kM. Một actor surrogate minh họa là E_b[w×min(rA,clip(r)A)]. Khi minimize negative surrogate thì thêm dấu trừ. Advantage, k và mask được giữ cố định trong update đang xét; r vẫn phụ thuộc current learner. Dùng current/b làm k sẽ thay graph và có thể trộn correction với learner movement.

Trong Ring-1T §2.3.2, ký hiệu toán học M(k) đã bao gồm ratio: bằng k trong dải, bằng0 ngoài dải. Để tránh nhập nhằng, khóa học dùng M cho binary indicator và w cho full multiplier. Mask-only implementation là variant khác nếu ratio chưa có ở một chỗ khác trong graph; không gọi hai dạng tương đương về gradient chỉ vì cùng loại một tập tokens. [TM1](lesson:tm-policy-laws) cung cấp ratio card và ví dụ hai bước.

## Numerical mismatch, sampler mismatch và version lag

Một ratio o/b lớn có thể do kernels khác nhau tại cùng weights, do rollout checkpoint cũ hơn proximal checkpoint, hoặc do temperature/truncation của actual sampler. Lấy ba versions khác nhau rồi chỉ báo “hai engine lệch” sẽ che mất nguyên nhân. Muốn tách, recompute learner log-probs tại đúng rollout version và cùng raw scoring rule; giữ thêm actual behavior log-probs sau transforms. Token IDs, positions, masks và cache inputs cũng phải khớp.

Nếu action support của behavior bị top-k hoặc grammar mask cắt mất target mass, importance correction chưa nhận dạng được full target expectation. Nếu chỉ có action ratio trên logged prefixes, outer state distribution vẫn là của behavior. Các quy tắc này giải thích vì sao một local correction hữu ích vẫn chưa phải exact full-sequence IS hay bảo đảm training on-policy hoàn toàn. [SD8](lesson:sd-protocol) và [R14](lesson:rl-evaluation) giữ rõ hai cấp ấy.

## Tích ratios phải tôn trọng normalization

Cho fixed prefix và normalized positive laws o,b. Kỳ vọng E_b[k]=1 nhưng E_b[log k]=−KL(b||o)≤0. Vì vậy không thể mặc định sampled log-ratios là iid Gaussian mean0 mà vẫn xem chúng như ratios của hai nonidentical normalized policies. Một noise toy có thể minh họa phép cộng, nhưng cần ghi nó không đại diện cho một valid sampler/target pair. Ví dụ Bernoulli ở bài dùng b=(0,5;0,5), o=(0,51;0,49), nên hai ratios1,02 và0,98 đều có distributions rõ.

Trong ví dụ iid ấy, expected sum log-ratio sau T steps bằng T/2×ln(1−0,02²), còn expected product ratio bằng1. Một số paths có product lớn, nhiều paths có product nhỏ; không mâu thuẫn với mean1. Standard deviation của sum tăng theo sqrt(T) chỉ khi có điều kiện về independence/variance; nếu log-ratios tương quan, variance còn cộng các covariance terms. Với output-dependent stopping hoặc state-dependent policies, cần viết lại assumptions.

## Lọc ít token chưa có nghĩa mất ít tín hiệu

Với b=(0,5;0,5), o=(0,8;0,2), interval[0,5;2] giữ outcome đầu. Chỉ50% behavior draws được giữ nhưng chúng chứa80% target mass. Đối với contribution f=(1;3), full target mean1,4 còn masked-IS mean0,8. Chia cho behavior keep fraction cho1,6; chia cho target retained mass cho1. Ba reductions khác nhau. [TM2](lesson:tm-selection-bias) suy bias bound và chỉ ra action-dependent mask còn có thể phá baseline cancellation.

Mask chỉ bỏ actor-loss contribution trực tiếp tại các positions đã chọn. Shared parameters, other positions, auxiliary KL, router loss và optimizer vẫn có thể đổi output probabilities của chúng. Trong Ring-1T Eq.1, reference KL nằm ngoài masked actor factor. Các recipe OPD/RLHF khác cần chỉ ra actor/teacher/KL masks riêng; không có một quy tắc IcePop buộc mọi loss phụ dùng cùng mask.

## Đọc health metrics và KPop có giới hạn

Báo counts gốc/còn lại, retained weighted mass, signed và absolute log-ratio statistics, quantiles, ESS trên observed weights và các slices theo domain/position/probability. Tỷ lệ bị mask thấp chưa tự chứng minh numerical gap nhỏ; distribution của rows cũng có thể đổi. Tách no-update parity experiment khỏi task training experiment, đồng thời ghi throughput và scoring/replay cost.

[TM3](lesson:tm-system-audit) suy bounded-logit perturbation, ví dụ router flip và binary-KL acceptance region của KPop. Binary KL gộp vocabulary thành sampled token và phần bù nên là phép đo đã gộp, không là full-vocab upper certificate. Những cải thiện thực nghiệm trong một engine/model setup cần giữ đúng scope khi chọn recipe cho hệ thống khác.

# u-mismatch
## Từ tên field trong code tới hai ratios có semantics rõ

Một field tên old_logprobs có thể chứa behavior log-probs trong một framework, nhưng proximal/old learner log-probs trong framework khác. Với b(A)=0,5,o(A)=0,6,p(A)=0,66, off-policy correction k=1,2 còn actor ratio r=1,1; tích1,32 là current/behavior. Clip r theo[0,8;1,2] khác clip tích ấy. [TM1](lesson:tm-policy-laws) suy ví dụ và prefix weights.

Khi đọc code, lần theo checkpoint/version, decoder transforms và detach từ nguồn tensor tới loss. Với R3, replay expert indices/mask chưa có nghĩa mọi gating values hoặc kernels khớp; [TM3](lesson:tm-system-audit) tách numerical parity experiment. Với masking, ghi numerator/denominator và baseline graph; [TM2](lesson:tm-selection-bias) dựng counterexample mà constant baseline không còn triệt tiêu.

## R2 và R3 lấy route từ đâu?

Trong taxonomy của [Formulation and Practices §3.2](https://arxiv.org/html/2512.01374v1#S3.SS2), R2 replay routes do old learner tính, còn R3 replay routes từ inference rollout. Hai cách giảm những thành phần drift khác nhau. Forced replay path có thể khác current router tự chọn; vì vậy cần đọc cả target-policy bias, không suy route agreement tốt hơn luôn kéo task score tốt hơn.

# u-gspo
## Cùng geometric mean chưa phải cùng change of measure

Ở horizon T, trajectory weight W=exp(sum log k_t), còn geometric mean là W^(1/T). Mean1 của W dưới đúng behavior law không suy mean1 của căn ấy. Ví dụ một-step ratio ngẫu nhiên nhận0,4 và1,6 mỗi bên1/2 có mean1; expected sqrt ratio nhỏ hơn1 do căn là concave. Khi dùng sequence-normalized score làm surrogate, báo rõ operation và gradients thay vì gọi nó là exact full-trajectory IS.

Trong hệ có engine mismatch, còn phải hỏi sequence score được tạo từ current/proximal hay current/behavior, và correction nằm trước hay sau clipping. [TM1](lesson:tm-policy-laws) tách ratios; [TM2](lesson:tm-selection-bias) tách filtering khỏi normalization. Cùng một threshold số học chưa có cùng tác động khi đổi đơn vị token/response hoặc denominator.

# gr-update-audit
## Giữ hai health checks ngoài clip fraction

Nếu off-policy correction bị mask, hãy lưu cả behavior keep fraction và sum correction weights. Fixture b=(0,5;0,5),o=(0,8;0,2) với interval[0,5;2] có hai con số0,5 và0,8. Đếm rows được giữ chưa cho biết target mass được giữ. ESS của những rows còn lại cũng không phát hiện một domain bị loại hoàn toàn.

Khi so hai updates, giữ fixed replay rows và ghi actual denominator cùng auxiliary-loss masks. Với zero kept actor tokens, cần nêu actor skip, optimizer/weight-decay và schedule policy riêng. [TM2](lesson:tm-selection-bias) cung cấp phép tính; [OP3](lesson:opt-training-step) nối tới một optimizer step có nghĩa.

# pg-clipping
## Multiplication và clipping không giao hoán

Cho k=1,2 là frozen off-policy correction, r=1,1 là current/proximal ratio, A=1 và clip range[0,8;1,2]. Multiplier k×min(rA,clip(r)A)=1,32, trong khi min(krA,clip(kr)A)=1,2. Thay hai factors bằng một ratio trước clip đã đổi surrogate. Các gradients cũng có thể khác vì nhánh clipped thay đổi.

Khi mask phụ thuộc frozen k, selection được giữ cố định trong update nhưng vẫn thay expected gradient và baseline cancellation. Nó không tự có nghĩa mask nên differentiable. [TM1](lesson:tm-policy-laws) tách laws, [TM2](lesson:tm-selection-bias) suy effects của accepted set và denominator.

# pg-weighting
## Sau mask cần giữ numerator lẫn denominator

Với b=(0,5;0,5),o=(0,8;0,2), kM=(1,6;0) và f=(1;3), population numerator mean bằng0,8. Chia original count giữ0,8; chia keep fraction0,5 cho1,6; chia retained weight mass0,8 cho1. Đây là các objectives/statistics khác nhau. Trong finite batch, random denominator còn làm ratio estimator có bias nói chung.

Nếu workers có counts khác nhau, cộng numerator/count đúng collective semantics rồi mới normalize; mean local means có thể sai weighting. Actor mask và auxiliary KL/router masks cũng có thể khác nhau. [TM2](lesson:tm-selection-bias) cho bound và empty-set policy, không dùng epsilon denominator để giả rằng population conditional mean vẫn được định nghĩa khi không còn sample.

# pg-kl-gradients
## Mask theo mismatch là action-dependent weighting

Ở fixed old policy o(A)=0,8, logit scores là(0,2;−0,8). Full E_o[score]=0 nhưng mask chỉ giữ A cho E_o[M score]=0,16. Vì vậy constant baseline term có thể không còn triệt tiêu sau selection. Cần phân tích masked surrogate thực tế thay vì áp baseline theorem của unmasked expectation.

Nếu KL regularizer dùng mask riêng, log cả population và denominator của nó. A sampled actor acceptance rule chưa xác nhận full conditional KL nhỏ; [KL1](lesson:kl-partitions) phân rã token/phần bù, [TM3](lesson:tm-system-audit) áp dụng cho binary-KL filtering. Value identity, acceptance rule và backward graph là ba đối tượng cần đọc riêng.

# kd-contracts
## Provenance của teacher score khác provenance của behavior score

Teacher log-prob trả lời teacher đánh giá sampled action thế nào. Behavior log-prob trả lời process nào đã sinh action ấy. Teacher cache có thể giữ hợp lệ qua nhiều actor updates nếu prefix/context/version teacher không đổi, nhưng không được dùng nó thay denominator của rollout. Off-policy k và OPD log teacher/student cũng có mục đích khác nhau.

Nếu response được resume sau weight sync, lưu per-chunk behavior versions, log-probs lúc sinh và masks tương ứng. Chấm lại toàn response bằng latest actor chưa khôi phục law đã sinh các chunks trước. [TM1](lesson:tm-policy-laws) tách local và trajectory contracts; [TM2](lesson:tm-selection-bias) ghi auxiliary loss còn ảnh hưởng tokens đã bị actor mask.

# sd-protocol
## Giữ raw engine score bên cạnh actual behavior score

Để chẩn đoán numerical mismatch cần raw inference score và learner score của cùng checkpoint dưới cùng scoring contract. Để IS từ sampled data lại cần actual behavior probability sau transforms. Hai records cùng có ích nhưng trả lời hai câu hỏi khác nhau. Với top-2 của(0,6;0,3;0,1), first-action behavior probability2/3 khác raw0,6 dù kernels không có sai số nào.

Một ratio raw-trainer/behavior vì thế chưa cô lập engine discrepancy. Lưu transformed support/normalization cùng checkpoint và history. [TM1](lesson:tm-policy-laws) thêm decomposition khi rollout version khác proximal version; [TM3](lesson:tm-system-audit) dùng fixed replay rows để tách từng yếu tố.

# g1-sampling
## Cùng seed chưa tách được nguồn mismatch

Để so engines, dùng cùng fixed token IDs để score trước khi so text được generate. Hai samplers có thể khác PRNG consumption hoặc transforms dù underlying logits giống nhau; ngược lại cùng greedy text chưa chứng minh probabilities khớp. No-update fixed-prefix comparison tách numerical scoring khỏi generation randomness.

Khi log-ratios được lấy dưới normalized behavior b và target o, E_b[log(o/b)]=−KL(b||o), không phải noise có mean0 tùy ý. [Chương5](lesson:icepop) dùng Bernoulli đã chuẩn hóa để minh họa tích lũy; [TM3](lesson:tm-system-audit) đặt metrics cho parity, batch invariance và cache separately.

# b-moe
## Top-k boundary và inference-mask replay

Router scores(0;−0,001) chọn expert đầu với top-1; perturbation(−0,001;+0,001) đổi sang expert sau. Nếu hai expert outputs khác xa, routed output có thể đổi mạnh dù score perturbation nhỏ. Không dùng bound của router scores làm bound trực tiếp cho final vocabulary logits.

R3 trong paper được dẫn replay inference-selected mask rồi recompute gate softmax từ training logits trên mask ấy. Nó giữ một đường gradient qua gate và giảm selection mismatch; chưa copy toàn bộ activations hoặc bảo đảm numerical parity giữa engines. [TM3](lesson:tm-system-audit) giải thích ví dụ và diagnostic controls.

# n-moe
## Replay indices không phải replay mọi computation

Khi top-k indices được giữ cố định, softmax trên selected router logits vẫn có thể khác giữa hai engines; expert activations và combine cũng có numerical discrepancies riêng. Ghi route theo layer và token position, cùng padding/capacity policy. Một route log thiếu alignment có thể tái dùng đúng expert ở sai event.

So repeated forward, batch changes và same-checkpoint cross-engine trên cùng frozen inputs trước khi gắn thay đổi task score cho router replay. [TM3](lesson:tm-system-audit) phân biệt inference-mask replay với copied gating values và nhắc cache provenance; layer-level alignment chưa tự cấp full output parity.

# kv-validity
## Cache parity cũng là một phần của train–inference audit

Nếu inference dùng cached/chunked prefix còn learner recompute full prefix, so same token IDs vẫn cần so positions, masks, window và weight version. Cache được tạo trước một weight update có thể chứa activations của computation khác. Cached router masks cũng cần matching prefix/layer/version; việc token text trùng chưa đủ để tuyên bố cache hợp lệ.

Trong fixed replay experiment, so cached path và full-prefix path ở cùng engine trước, rồi mới đổi engine. Lưu cache hit/miss và rollback events để không trộn artifact của state reuse với floating-point backend difference. [TM3](lesson:tm-system-audit) cung cấp bảng controls.

# opt-training-step
## Actor mask không quyết định toàn bộ optimizer step

Một batch có zero kept actor tokens có thể vẫn có auxiliary KL/router loss hoặc weight decay. Nêu rõ skip actor term, skip backward hay skip toàn optimizer step, và schedule clock có tăng không. Ba policies cho states khác nhau ngay cả khi log actor loss đều0.

Nếu denominator được tính lại sau masking, giữ nó cùng numerator qua gradient accumulation và distributed reduction. Đừng thay mean trên original tokens bằng mean trên kept tokens mà chỉ mô tả là “bỏ noise”. [TM2](lesson:tm-selection-bias) cho finite example và baseline effect; loại một direct contribution không làm shared output probabilities của token đó đứng yên.

# sys-precision
## Bound ở final logits khác bound ở một phép cộng trung gian

Nếu toàn final-logit vector đổi tối đaδ theo infinity norm thì mỗi token log-prob đổi tối đa2δ qua softmax. Bound này không phụ thuộc token có probability lớn hay nhỏ, nhưng cần thật sự khống chế mọi final logits. Sai số rounding nhỏ tại một layer chưa chứng minh giả định đó cho toàn network.

MoE hard routing có thể đổi expert khi router scores gần tie; cache, parallel reductions và kernels có thêm controls riêng. [TM3](lesson:tm-system-audit) suy softmax bound và router counterexample. Đo final log-prob discrepancies trên same events giúp kiểm assumption thay vì lấy một dtype name làm bằng chứng parity.

# vr-systems
## Useful tokens sau filtering là budget mới cần báo

Hai runs cùng số rollout tokens nhưng keep rates khác nhau chưa có cùng actor-supervision budget. Báo generated tokens, scored tokens, accepted actor tokens, correction weight sums và per-domain keep rates. Tăng keep rate cũng chưa đủ kết luận quality tốt hơn nếu coverage hoặc reward distribution đổi.

Với asynchronous resume, response có thể gồm nhiều behavior versions; actual log-probs cần gắn từng chunk. [TM1](lesson:tm-policy-laws) giải thích factorization, [TM2](lesson:tm-selection-bias) tách counts với weighted mass. Task evaluation nên chạy trên population chưa qua mismatch selection để phát hiện regression ở vùng training đã lọc.
