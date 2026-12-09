# opd
## Worksheet: từ hai xác suất tới một gradient có số

Cố định prefix và vocabulary A/B. Student cho p(A)=1/4, teacher cho q(A)=3/4. Tín hiệu log(q/p) là +ln3 cho A và −ln3 cho B. Reverse KL bằng (1/4)(−ln3)+(3/4)ln3=(ln3)/2≈0,549306. Expected reward của sampled token bằng negative KL, dù một số samples nhận reward dương. Khi đọc log reward, cần giữ role và chiều để tránh diễn giải reward âm là một implementation lỗi.

Gọi z là logit cho A, score khi lấy A là 3/4, khi lấy B là −1/4. Hướng ascent negative KL là (1/4)(ln3)(3/4)+(3/4)(−ln3)(−1/4)=3ln3/8≈0,411980. Một batch đúng tần suất toy gồm một A và ba B sẽ cho cùng mean score direction. Nếu chỉ backward logp−logq trên các IDs đã thu rồi average, expected derivative là (1/4)(3/4)+(3/4)(−1/4)=0. Khác biệt là graph của sampler chưa được thể hiện trong scalar log-ratio ấy.

Để xây sampled score loss, lấy r=stopgrad(logq−logp_snapshot) và minimize −r logp_current trên tokens hợp lệ. Snapshot là actor đã dùng tạo reward ở protocol đang xét, current là actor nhận gradient. Lúc mới bắt đầu, chúng có thể cùng weights. Sau các optimizer steps dùng lại batch, logp_snapshot, logp_behavior, current và reference phải giữ định danh riêng. Khi dùng clipping hoặc sample weights, ghi thêm chúng vào scalar objective thay vì suy từ một tên advantage.

## Theo một response qua cả vòng học

Lấy sequence [BOS,a,b,EOS,PAD]. Tại input positions BOS,a,b, student logits dự đoán targets a,b,EOS. Teacher forward nhìn cùng prompt và response prefixes để chấm ba targets ấy. Target PAD không tham gia response loss. Một teacher forward có thể chấm cả ba positions song song bằng causal attention. Nếu teacher tự generate một response khác rồi bạn lấy log-prob ở cùng chỉ số vị trí, đó không còn là q(a|đúng prefix) của worksheet.

Bước thu giữ token IDs, history, attention mask, action mask và actual sampling law. Bước scoring giữ teacher version, tokenizer, extra context nếu có và selected log-probs. Bước learner giữ rewards detached, differentiable current log-probs, old probabilities nếu dùng ratio và denominator. Với hai responses dài 2 và 4, mean theo response cho mỗi token weights 1/4 và 1/8; mean cả sáu tokens cho weights 1/6. Khi policy length đổi, weighting này có thể đi theo data đã sinh.

Sau update, lấy rollouts mới để chấm task quality và recovery trên held-out prompt families. KL trên prefixes cũ cho biết matching tại những rows đã giữ. Task return và prefixes mới giúp đọc khả năng triển khai của checkpoint mới. Để đi hết các bước toán, đọc [OD1](lesson:od-sequence-gradients). [OD2](lesson:od-state-coverage) theo vòng states và replay. [OD3](lesson:od-query-design) theo query budget.

# kd-distributions
## Soft targets dạy probability nào khi teacher sample bị đổi?

Ở một prefix, teacher gốc q=(0,8;0,2) và student p=(0,5;0,5). Forward CE gradient theo logits là p−q=(−0,3;+0,3). Nếu API trả greedy action đầu, CE gradient từ hard label là (−0,5;+0,5). Nếu teacher sample iid từ q rồi gán one-hot target, expected gradient trở lại (−0,3;+0,3). Nhiều examples hard labels có thể ước lượng cùng conditional gradient khi sampler thật sự theo q và prefix cố định.

Với teacher temperature 2, q_T có ratio sqrt(4)=2 nên q_T=(2/3;1/3). Student uniform vẫn uniform. Gradient của T² forward KL lúc ấy là 2(p_T−q_T)=(−1/3;+1/3). Đó là một target theo nhiệt độ đã thay. Giữ riêng teacher loss temperature, teacher-generation sampler và student rollout sampler. [OD3](lesson:od-query-design) phân tích thông tin mà từng teacher interface thật sự trả được.

# kd-estimators
## Chính xác phần immediate, còn future nằm ở đâu?

Trong cây của [OD1](lesson:od-sequence-gradients), teacher/student cùng root distribution nhưng mismatch chỉ có sau nhánh B. Full-vocabulary direct derivative ở root bằng 0. Dùng vô hạn sampled actions tại root cũng chỉ khôi phục cùng local derivative 0 nếu reward chỉ là log-ratio root. Full sequence gradient theo root còn có weighted future discrepancy. Thêm nhiều action samples giảm variance của estimator hiện tại, không bổ sung term đã bỏ từ công thức.

Một single-step/long-term decomposition có thể tính exact expected immediate contribution và ước lượng future term bằng continuation returns. Tên gọi cần đi cùng graph: direct local derivative, immediate score estimator và full reward-to-go score là ba cách đọc rõ ràng. Với variables chia sẻ qua nhiều prefixes, cộng đủ các direct paths trước khi kết luận phần nào bị thiếu.

# kd-mixtures
## Hai teachers thống nhất marginals chưa thống nhất joint law

Một teacher chỉ sinh 00, teacher còn lại chỉ sinh 11. Chọn một teacher cho cả response cho probabilities 00/11 đều 1/2, nên sau token 0, posterior weight của teacher thứ nhất là 1. Nếu bỏ teacher identity và trộn với initial weights 1/2 tại mọi bước trong toy mà mỗi teacher vẫn thiên đúng token riêng, các strings 01 và 10 có thể xuất hiện. Hai mixture constructions cần giữ lịch cập nhật weights.

Trong distillation, chọn teacher theo prompt, theo whole rollout hoặc theo prefix đều là các choices về target. Trong collection, chọn rollout policy teacher/student ở từng bước là choice về behavior. Lập hai cột riêng trong spec và giữ prefix ID ở mọi teacher query. [OD2](lesson:od-state-coverage) có một ví dụ replay và collection mixtures.

# kd-contracts
## Kiểm bằng sentinel ở một target và một prefix

Tạo response có một token ở giữa dễ nhận ra, rồi thay token tương lai. Scored log-prob ở trước token đó phải giữ nguyên theo causal contract khi deterministic eval. Thay đúng token được chấm nhưng giữ prefix phải chỉ đổi selected probability theo ID mới trong cùng conditional distribution. Thay prefix có thể đổi toàn distribution. Ba can thiệp giúp bắt target shift, future leakage và ghép log-prob sai event.

Teacher frozen weights vẫn chưa xác định target nếu context, adapters, dropout mode hoặc soft prompt khác. Cache key phải gồm chúng. Khi dùng teacher có privileged context, ghi teacher_input và student_input riêng cùng visible-event mapping. [OD2](lesson:od-state-coverage) giải trường hợp teacher có thông tin hidden mà student không thể nhận dạng từ input lúc triển khai.

# kd-capacity
## Tách capacity limit khỏi thiếu thông tin đầu vào

Hai samples có cùng visible prompt x nhưng hidden answers A/B đều xuất hiện probability 1/2. Teacher thấy hidden variable và cho target đúng theo sample, student chỉ thấy x. Population forward-KL target của student cho x là (1/2;1/2), dù model tăng width tùy ý. Nếu bổ sung một observable cue phân biệt hai cases thì lại thành bài toán khác. Giữ input contract để hiểu matching floor.

Trong một audit, kiểm student có thể fit teacher ở một tập fixed prefixes nhỏ khi có đủ thông tin, rồi đổi width hoặc data coverage từng trục. Nếu model fit tốt local teacher scores mà held-out deployment tệ, kiểm state distribution và task labels. [OD2](lesson:od-state-coverage) thêm recovery slices và [OD3](lesson:od-query-design) thêm queried-data selection.

# kl
## Một token feedback có dấu còn KL kỳ vọng có ràng buộc khác

Với p=(1/4;3/4), q=(3/4;1/4), action A cho log(p/q)=−ln3, action B cho +ln3. Weighted average theo p bằng ln3/2 dương. Đổi p và q trong symmetric fixture này cho cùng scalar KL, dù KL nói chung bất đối xứng. Khi một chart chỉ hiển thị một teacher/student ratio ở sampled token, chưa có đủ phép averaging để gọi nó là exact KL.

Khi teacher chỉ trả top-1 q(A)=0,8, phần tail còn có thể chia theo nhiều cách. [OD3](lesson:od-query-design) dựng hai distributions như vậy cho cùng top-1 nhưng student KL khác nhau. Hãy báo selected log-ratio mean, exact action KL hoặc sparse loss bằng đúng tên và kèm distribution bên ngoài.

# icepop
## Ratio nhỏ tại một token và sai lệch của cả trajectory

Giả sử ở 100 positions trong một log toy, conditional train/behavior ratio của đúng sampled action đều bằng 1,01. Tích bằng 1,01^100≈2,705. Việc từng ratio nằm trong dải cho phép không tạo hard guarantee cho full trajectory ratio. Ngược lại, nhiều local deviations trái dấu có thể triệt tiêu trong product. Ghi cả distributions và aggregation level trước khi diễn giải.

IcePop weights còn phụ thuộc teacher-independent train/behavior comparison, trong khi log teacher/student là supervision. Khi token bị mask bởi mismatch filter, ghi nó ở đâu trong numerator và denominator của actor và KL. Mask là một lựa chọn weighting mới, cần xem effect theo domain và action-critical slices. [OD3](lesson:od-query-design) suy một identity cho randomized query selection, với assumptions khác mask deterministic theo mismatch.

# mopd
## Cộng outcome reward vào teacher supervision bằng số

Tại prefix hai actions, student p(A)=1/4 và teacher q(A)=3/4. Local negative reverse-KL logit gradient cho A bằng 3ln3/8≈0,411980. Nếu task reward R(A)=0, R(B)=1, raw expected task gradient theo logit A là −p(1−p)=−0,1875. Khi maximize task return cộng λ lần negative KL, local logit direction bằng −0,1875+λ×0,411980.

Với λ=0,5, direction khoảng +0,01849 dù raw task term muốn giảm A. Tăng teacher weight thay trade-off. Nếu dùng group normalization, clipped actor terms hoặc different reductions, hai components cần được tính lại theo chính recipe ấy. Ví dụ không nói teacher term vô ích. Nó cho phép đo actual task–matching balance trước khi đặt tên teacher là neo giữ năng lực.

# mr1
## Dataset aggregation cần giữ model version của từng row

Ở iteration 1, 40 trong 100 learner prefixes thuộc một vùng lỗi. Ở iteration 2, chỉ 10 trong 100 prefixes thuộc vùng đó. Fresh-only training cho vùng lỗi share 10%, equal replay hai batches cho 25%. DAgger-style aggregation giữ supervision ở những states từng gặp, trong khi data-fraction hoặc replay schedule xác định mức ảnh hưởng ở bước mới. [OD2](lesson:od-state-coverage) theo cả label snapshot và state source.

Khi giải thích bound tích lũy lỗi, nêu expert-state disagreement, horizon và worst-case recovery cost. Với môi trường có thể sửa lỗi, measured return có thể tốt hơn nhiều bound xấu nhất. Để so sequence KD với interactive correction, khóa task pool, số teacher queries và loss khi thay state source.

# mr2
## Một đối chiếu exact để kiểm scope gradient

Hãy dùng parameter a chỉ điều khiển root, còn các parameters b,c điều khiển hai nhánh sau root. Nếu D_A=0 và D_B=ln1,25, root full-KL derivative tại α=1/2 là −ln1,25/4. Frozen-prefix local gradient theo a bằng 0. Chênh lệch này vẫn có khi model có đủ capacity và teacher được chấm đầy đủ.

[OD1](lesson:od-sequence-gradients) liệt kê joint laws, direct vector và reward-to-go vector để bạn tự tính lại. Khi implementation dùng summed log-ratios làm reward, hãy xác định đang cộng future terms theo token position hay chỉ dùng một immediate coefficient. Nếu dùng length-normalized reward, sửa objective trước khi kiểm finite differences.

# mr3
## Chi phí teacher không chỉ là số target positions

Hai recipe đều có 10.000 positions được gán label. Recipe A chấm 100 sequences dài 100, recipe B chấm 10 sequences dài 1.000. Chúng có cùng tổng positions nhưng dense attention, padding, batching, cache và memory có thể làm latency khác. Nếu sparse queries được gom từ những prefixes rời rạc, prefix processing có thể còn lặp nhiều lần.

Lưu teacher input tokens, selected output positions, requests/chunks, padding và actual wall time nếu đã chạy. Khi muốn so query-efficiency, giữ cả task metric và teacher cost. [OD3](lesson:od-query-design) cho ví dụ selection propensity với same expected contribution nhưng variance khác.

# mr4
## Query selection và teacher eligibility có hai xác suất

Teacher eligibility trả lời teacher có đủ tin cậy để dạy một example theo rule hay không. Query probability trả lời có bỏ budget để hỏi teacher tại row này không. Một row có eligibility cao vẫn có thể không được query nếu quota đã hết. Nếu quyết định query dựa trên proxy trước khi thấy label, ghi probability và audit subset để đọc selection bias.

Trong [OD3](lesson:od-query-design), inverse-probability weighting khôi phục mean của frozen contributions nếu probabilities dương và đúng với selection mechanism. Nếu deterministic gating loại cả một state family, chính mean của full pool có thể không nhận dạng từ subset ấy. Dùng holdout audit để kiểm teacher reliability ở cả những rows ít query.

# mr5
## Teacher khớp hơn nhưng task loss tăng trong local toy

Cho một coordinate z và hai maximize gradients g_task=−0,1875, g_KD≈0,41198. Cộng g_task+0,5g_KD cho khoảng +0,01849. Với plain ascent bước nhỏ, update này làm task reward giảm ở bậc một, dù tăng matching objective. Ghi g_task·Delta z và g_KD·Delta z trên actual step để thấy trade-off.

Khi dùng AdamW hoặc momentum, áp lại phép dot product sau optimizer transform. Giữ state optimizer nếu đang so target endpoint với một delta variant. Nếu reset optimizer ở một arm, kết quả còn bao gồm ảnh hưởng reset. So task quality và matching loss riêng trước khi kết luận mục tiêu tổng được giữ đúng ý định.

# mr6
## Một logit shift tự nó chưa phải information gain theo task

Ở hai actions, teacher và base logits đều cộng cùng constant 7 trong mọi coordinates. Hiệu logit vector là (7;7), softmax sau re-anchor vẫn cho cùng student-initial distribution. Nếu teacher shift là (+1;−1), target odds của action đầu tăng gấp exp(2) so với student initialization theo formula toy.

Độ tăng odds chỉ nói target construction. Nếu action đầu sai task hoặc context teacher thấy khác, shift vẫn có thể không phù hợp. Giữ base của từng teacher, frozen student initialization, temperature và event alignment trong record. Dùng [OD3](lesson:od-query-design) để kiểm teacher observations có đủ cho target mà recipe định xây không.

# mr7
## So token IDs trước khi suy xác suất chung

Student tokenizer có token “ab”, teacher tokenizer có hai tokens “a”, “b”. Muốn teacher chấm event text tiếp theo “ab”, phải theo chuỗi teacher tokens và cùng start/boundary condition. Nếu teacher token “ab” cũng tồn tại hoặc nhiều paths decode về cùng text, probability một selected path khác total text-event mass. Không lấy probability teacher của token ID số 17 làm q cho student ID số 17 chỉ vì cùng số nguyên.

Nếu teacher API không hỗ trợ forced continuation, text generations vẫn cung cấp synthetic examples sau retokenization. Estimator cần được mô tả ở mức path hoặc label theo data đã thu. [OD3](lesson:od-query-design) tách interface, support và quyền kết luận.

# mr8
## Kiểm recovery ở states model đã ít ghé sau training

Giả sử replay giữ các examples “mở nhầm thư mục rồi quay lại”. Sau training mới, student hiếm khi mở nhầm nên average task suite có thể cải thiện dù ability to recover giảm. Giữ một fixed recovery-state suite và một evaluation theo actual deployment rollouts. Hai phép đo giúp phân biệt ít ghé vùng lỗi với xử lý tốt khi đã ở đó.

Nếu teacher mới được cập nhật mà cached labels cũ còn trong replay, log teacher snapshot từng row. Khi đo retention, tách label drift, state coverage và capacity/optimization. [OD2](lesson:od-state-coverage) có bảng fresh/replay để tính mức ảnh hưởng của mỗi state family.

# mr9
## Chấm inference budget và teacher budget cùng một thí nghiệm

Một distillation run đạt accuracy cao hơn có thể đã dùng cùng rollout tokens nhưng nhiều teacher forwards hơn. Giữ một bảng trục teacher input tokens, labeled positions, student-generated tokens, optimizer steps và evaluation cost. Nếu compare selected-query policy, tính cả pilot và audit queries.

Đối với uncertainty, teacher stochastic generation, student training seed và evaluation sampling là các nguồn khác nhau. Cùng teacher cache qua hai arms giúp giữ labels cố định khi so estimator. Nếu mục tiêu là so behavior across independent teacher samples, cần thêm replication ở label collection. [OD3](lesson:od-query-design) ghi full frozen-batch target trước khi phân tích query selection.

# mr10
## Chốt một giả thuyết bằng một phép so tách được thành phần

Giả thuyết “teacher phản hồi ở state learner sai giúp recovery” cần một evaluation slice của lỗi chưa thấy và baseline học demonstrations có cùng query budget. Chọn một loss cho cả hai trước, rồi thay state source. Thử nghiệm thứ hai giữ states mà thay hard teacher labels bằng soft distributions để đo tác dụng của feedback. Khi thay cả hai trục trong một arm, report là recipe-level effect.

Các bài [OD1](lesson:od-sequence-gradients), [OD2](lesson:od-state-coverage) và [OD3](lesson:od-query-design) cung cấp lần lượt oracle finite gradient, collection card và query-budget card. Dùng chúng để chọn một failure mode có prediction cụ thể, làm ablation rồi báo cả trường hợp data không hỗ trợ hypothesis.

# mr11
## Có teacher samples tại prefix là đủ cho một estimator khác

Giữ prefix student h cố định. Nếu teacher API sample action theo q(.|h), lấy teacher action a làm one-hot target rồi compute −log p(a|h). Expected gradient theo student logits bằng p−q. Nếu API luôn lấy argmax, target thành một point mass tại teacher choice và expected gradient theo q gốc không còn được nhận dạng bằng thao tác ấy.

Không cần teacher probability của sampled action để làm supervised sampled-forward-CE, nhưng cần đúng prefix và teacher sampling law. Đổi interface và đổi estimator nên ghi cùng lúc. [OD3](lesson:od-query-design) cho hai teacher tails không thể phân biệt từ riêng top-1 record.

# mr12
## Lợi thế soft prompt phải được phản ánh trong cost và input

Trong giai đoạn student rollout của PromptSD, teacher có virtual prefix nhưng student không có. Chấm cùng suffix token tại student-visible text cần đưa virtual prefix vào teacher input và sửa position/mask theo architecture. Teacher query cost còn có các virtual positions và backbone computation.

Khi so soft-prompt teacher với ordinary frozen teacher, giữ task data, student input, label budget và target temperature rõ ràng. Một teacher có thêm thông tin có thể tốt hơn nhưng cũng thay supervision contract. [OD2](lesson:od-state-coverage) dựng toy hidden answer để nhận ra lúc input student không đủ xác định label.

# mr13
## Dùng cùng top-1 để thấy phần còn lại chưa nhận dạng

Student p=(0,5;0,25;0,25), hai teacher tails chia 0,2 thành (0,1;0,1) hoặc (0,19;0,01). Cùng top-1 token/probability vẫn cho KL(p||q) khác. Ghi retained mass chỉ mô tả một phần teacher distribution. Nếu objective giữ original probabilities và hạng −p+q, có thể có gradient qua normalization của student đầy đủ dù subset không chứa mọi actions.

Để audit, lưu support selection, student normalization domain và derivative của action-critical coordinate trong cùng fixture. [OD3](lesson:od-query-design) dùng cả teacher-interface counterexample và selection weighting identity.

# mr14
## Offset bất biến nhưng weighting không phải chi tiết phụ

Chọn a=(1/2;1/2) và error e=(2;0). Weighted variance của e là 1. Nếu mọi weights tập trung vào tọa độ đầu, variance bằng 0, dù error ở tọa độ kia vẫn khác. Support quyết định relationships nào được học. Nếu a sinh từ current student, cập nhật weights có thể thay cả tập quan hệ được nhấn mạnh.

Trước khi thay KL bằng pairwise loss, giữ fixed prefixes và so target invariances, score gradient, memory của từng weighting và task action probabilities. [OD1](lesson:od-sequence-gradients) vẫn áp dụng cảnh báo về outer state distribution khi chuyển từ local objective sang sequence claim.

# sft-objective
## Prefix của student, target của teacher sample

Một batch student prefix có thể nhận hard teacher action làm supervised target tại vị trí kế tiếp. Khi teacher sample theo q, average gradient có thể khớp conditional forward CE ở prefix ấy. Những tokens prefix vẫn là context và gradients từ supervised target có thể đi qua representations của chúng. Bỏ direct loss trên prefix không đóng băng context network.

Nếu teacher tiếp tục cả response, suffix sau token đầu dùng các prefixes mới do teacher tạo. Ghi supervised tokens nào ở original student states, tokens nào ở teacher continuation states. [OD2](lesson:od-state-coverage) dùng một ví dụ state mixture, [OD3](lesson:od-query-design) nối access với estimator.

# it-sequences
## Gradient cần đi qua distribution của prefixes

Chain rule cho giá trị sequence KL dùng expectation theo student-prefix occupancy. Khi tham số điều khiển early action, gradient còn thay xác suất ghé later prefix. [OD1](lesson:od-sequence-gradients) dựng cây bốn leaves có root distributions khớp nhưng full gradient root khác 0.

Phép tính exact có thể dùng làm oracle authoring trên một finite tree trước khi mở rộng implementation. Đổi stopping, thêm EOS hoặc chia length sẽ đổi event hoặc reduction. Tự viết joint probability và kiểm total mass trước khi dùng chain rule để so loss.

# sd-protocol
## Teacher mixing tạo một behavior law mới

Với teacher-mixed token sampler µ=λq+(1−λ)p, actual action log-prob là logµ tại cùng prefix, không phải λlogq+(1−λ)logp. Ví dụ p(A)=0,2,q(A)=0,8,λ=1/2 cho µ(A)=0,5. Weighted average log-probs sẽ là log0,4, khác log0,5.

Nếu framework cần score correction về p, ghi sampling weights, distribution transforms và model versions ở từng prefix. Với whole-response source selection, history-dependent posterior source weights xuất hiện khi muốn tính marginal conditional probabilities. [OD2](lesson:od-state-coverage) tách hai mixing protocols.
