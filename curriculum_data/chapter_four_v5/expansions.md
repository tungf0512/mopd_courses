# kl
## Hai directions trên cùng một Bernoulli và cùng một biến học

Trong worksheet này ký hiệu **p là student**, q là teacher cố định; một số phần phía trên dùng p cho teacher nên luôn đọc roles cùng thứ tự trong ngoặc. Lấy p(A)=u, q(A)=3/4 và p(B)=1−u. Forward loss D(q||p) có derivative theo một student logit z, u=sigmoid(z), bằng u−3/4. Reverse loss D(p||q) có derivative u(1−u)×log[u(1−3/4)/((1−u)(3/4))]. Hai expressions khác nhau ngay khi cùng nhìn một prefix, cùng tokenizer và cùng tham số.

Tại u=1/2, forward value bằng (3/4)ln(3/2)+(1/4)ln(1/2), khoảng 0,130812 nat. Reverse value bằng (1/2)ln(4/3), khoảng 0,143841 nat. Derivatives lần lượt −1/4 và −ln3/4. Gradient descent tăng u trong cả hai cases, nhưng magnitudes khác nhau. Cùng hướng tại một điểm không chứng minh trajectories giống nhau. Gradient theo probability u cũng khác gradient theo logit z; thiếu factor u(1−u) là lỗi đổi tọa độ.

Nếu cố định sampled action A rồi backward chỉ qua log p(A)−log q(A), derivative thu được chưa phải derivative của expected reverse KL. Cần xét distribution sinh action hoặc dùng một surrogate đúng với objective đã chọn. Nếu đây là một node trong cây sinh nhiều bước, còn phải tách immediate conditional derivative và future-state occupancy. [KD2](lesson:kd-estimators), [PG4](lesson:pg-kl-gradients) và [OD1](lesson:od-sequence-gradients) xử lý các graphs đó.

## Mean-seeking xuất phát từ một projection có constraint

Cho teacher density q(x)=1/2 N(−m,s²)+1/2 N(m,s²), s dương, và student family p=N(μ,v), v dương. Khi minimize forward D(q||p), entropy q là constant theo μ,v. Negative expected log density của student, bỏ constant không phụ thuộc student, bằng (1/2)log v+E_q[(X−μ)²]/(2v). Tách squared error thành Var_q(X)+(E_qX−μ)² cho μ*=E_qX=0; optimize v tiếp cho v*=Var_q(X)=s²+m².

Đây là moment matching: student Gaussian phải dùng cả within-component variance s² và between-component variance m². Ví dụ m=3,s=1 cho optimum N(0,10). Nếu m=0, teacher đã là N(0,1) và cả hai directions đạt zero tại cùng teacher. Không có hai modes để phải chọn. Nếu student family cho phép đúng mixture q, cả forward lẫn reverse cũng có global optimum zero tại q, dù teacher có modes cách xa nhau.

Với reverse D(p||q), log của mixture nằm bên trong expectation theo p; không có phép tách moment đơn giản như trên. Ở mixtures tách xa, một Gaussian hẹp gần một mode có thể cạnh tranh tốt với Gaussian phủ rộng, nhưng phải so objective trong family, weights và khoảng cách cụ thể. Đường vẽ sẵn trong widget không chứng minh một global optimum. Nó cũng không biểu diễn xác suất factual correctness của câu trả lời ngôn ngữ.

## Một family rời rạc làm rõ giới hạn support

Cho teacher q=(0,6;0,4), student chỉ được chọn hai point masses δ_A hoặc δ_B. Reverse KL của hai candidates lần lượt −ln0,6 và −ln0,4, nên family này chọn A. Forward KL của cả hai là vô hạn vì student bỏ một teacher-positive event. Trong family không bị giới hạn gồm toàn bộ PMFs hai outcomes, nghiệm cả hai directions lại là q. Như vậy family và support quyết định ý nghĩa của “chọn mode”; direction một mình chưa đủ.

Khi student softmax có logits hữu hạn, probabilities thường dương trên tokens không bị mask. Đạt một point mass là giới hạn của tham số, không phải cùng family nội thất ở finite logits. Trong training thật, tokenizer masks, numerical zeros và candidate selection lại thay đổi feasible set. Hãy viết rõ constraints trước khi dùng ví dụ support để giải thích hành vi optimizer.

## Ba nhánh đọc tiếp để ra quyết định đúng

[KL1](lesson:kl-partitions) tách KL thành group discrepancy và conditional discrepancy, từ đó biết top-k/tail bucket đo thiếu gì và KL nhỏ khống chế event probabilities tới đâu. [KL2](lesson:kl-trust-geometry) suy local Fisher metric, natural step và sự khác nhau giữa old policy di động với reference cố định. [KL3](lesson:kl-estimation-audit) dựng rare-event case mà hơn 90% batches cho k1 âm trong khi true KL gần một nat.

Trước khi chọn direction, hãy ghi bốn dòng: distributions nào được so, feasible family và support gì, states/actions được lấy từ đâu, và đang tối ưu scalar nào với gradient graph nào. Sau đó chọn evaluation độc lập cho task quality. Một KL value hữu ích khi các dòng này rõ; một nhãn forward/reverse không thay thế chúng.

## Cùng một teacher, hai cách xếp hạng student

Hãy tưởng tượng bạn phải nén một mô hình và chỉ có thể chọn một trong hai checkpoint. Ở cùng một tiền tố, teacher T chia xác suất cho hai cách viết A và B theo tỉ lệ 80% và 20%. Student X cho A 60%, student Y cho A 95%. X đánh giá thấp A tới 20 điểm phần trăm, còn Y chỉ lệch 15 điểm. Liệu Y có gần teacher hơn theo cả hai chiều KL? Hãy dự đoán trước khi tính.

**Cách đọc D(P‖Q)** là lấy mẫu theo P, rồi đo xem dùng Q thay P làm tăng bao nhiêu chi phí dự đoán trung bình. Với log tự nhiên, chi phí của một kết quả là −ln xác suất của nó, tính bằng nat. Lấy hiệu hai chi phí cho ta ln(P/Q). Một kết quả riêng lẻ có thể được Q dự đoán tốt hơn và cho hiệu âm. Chỉ sau khi lấy trung bình theo P ta mới có KL luôn không âm.

- **Forward D(T‖X)** bằng 0,8 ln(0,8/0,6) + 0,2 ln(0,2/0,4) ≈ 0,2301 − 0,1386 = 0,0915 nat. Hãy hình dung 100 lượt điển hình của teacher với 80 lần A và 20 lần B.
- **Forward D(T‖Y)** cũng dùng trọng số 80/20. Riêng B đóng góp 0,2 ln 4 ≈ 0,2773 vì Y chỉ dành 5% cho B. Cộng với phần A cho 0,1398 nat. **X thắng theo forward**.
- **Reverse D(X‖T)** dùng trọng số 60/40 của X. Giá trị là 0,6 ln(0,6/0,8) + 0,4 ln(0,4/0,2) ≈ 0,1046 nat.
- **Reverse D(Y‖T)** dùng trọng số 95/5 của Y. Giá trị là 0,95 ln(0,95/0,8) + 0,05 ln(0,05/0,2) ≈ 0,0939 nat. **Y thắng theo reverse**.

Khi đảo chiều, ta vừa đảo tỉ số vừa đổi trọng số. Với Y, B chỉ còn xuất hiện trong 5% lượt lấy mẫu nên ảnh hưởng của nó lên trung bình thay đổi mạnh. Cả hai student đều cho mọi kết quả xác suất dương. Việc đảo thứ hạng vì thế xảy ra ngay cả khi không có số 0. Nếu thêm student Z khớp đúng 80/20 thì cả hai chiều đều chọn Z với loss bằng 0.

## Khi loss còn lớn mà gradient đã nhỏ

Quay lại thanh trượt **Đổi KL direction, đổi gradient**. Giữ teacher ở 0,80 và lần lượt đặt student ở 0,60 rồi 0,95 để kiểm tra hai kết luận trên. Sau đó thử 0,80. Hai loss và hai đạo hàm đều bằng 0. Cuối cùng, kéo student về 0,01. Hãy đoán xem đạo hàm nào gần 0 hơn trước khi nhìn kết quả.

Tại 0,01, forward loss khoảng 3,186 nat và reverse loss khoảng 1,540 nat. Đạo hàm theo logit z của A lần lượt là −0,79 và −0,0592. Cả hai dấu âm đều khiến bước giảm gradient tăng z. Nếu chỉ nhìn độ lớn của đạo hàm reverse, ta dễ tưởng student đã gần khớp teacher dù nó chỉ cấp 1% cho kết quả mà teacher cấp 80%.

Để thấy nguyên nhân, viết S(A)=u và T(A)=t. Lấy đạo hàm reverse theo u cho ln(u/t) − ln((1−u)/(1−t)). Hai hạng hằng số triệt tiêu vì tăng u cũng làm giảm xác suất B. Đổi sang z phải nhân thêm u(1−u). Khi u tiến về 0 với t cố định trong (0,1), tích u ln u tiến về 0, nên đạo hàm reverse theo z tiến về 0 dù loss tiến về −ln(1−t). Với forward, đạo hàm theo u bằng (u−t)/(u(1−u)). Nhân cùng hệ số cho u−t, tiến về −t. Kết luận này phụ thuộc biến ta lấy đạo hàm. Tốc độ học của mạng nhiều tham số còn phụ thuộc cách các logit dùng chung trọng số và cách optimizer cập nhật.

## Từ một token sang cả câu trong hai bước

Giả sử token đầu là A hoặc B. Teacher đi vào nhánh A với xác suất 0,9, student chỉ với 0,5. Sau A, xác suất chọn token tiếp theo C hoặc D lần lượt là (0,9 và 0,1) ở teacher, (0,1 và 0,9) ở student. Sau B, hai mô hình giống hệt nhau. Mọi câu kết thúc sau đúng hai token. Hãy thử tính riêng xác suất câu AC trước khi đọc tiếp.

Theo quy tắc nhân, T(AC)=0,9×0,9=0,81 còn S(AC)=0,5×0,1=0,05. Log của tỉ số hai tích tách thành tổng hai log. Khi lấy trung bình, phần thứ hai chỉ đóng góp ở những câu đi qua A. Đó là lý do quy tắc dây chuyền của KL cần xác suất đến từng tiền tố.

- Ở A, hai phân phối con hoán đổi vị trí 0,9 và 0,1 nên cả hai chiều KL tại đây cùng bằng 0,8 ln 9 ≈ 1,7578 nat. Sự trùng nhau ở cặp đặc biệt này giúp tách riêng ảnh hưởng của trọng số nhánh.
- Forward trên cả câu bằng 0,3681 + 0,9 × 1,7578 ≈ **1,9501 nat**. Số đầu là D(T₁‖S₁) cho token thứ nhất.
- Reverse trên cả câu bằng 0,5108 + 0,5 × 1,7578 ≈ **1,3897 nat**. Số đầu đổi thành D(S₁‖T₁) và trọng số của A đổi theo student.

Nếu sinh tiền tố bằng student rồi tính forward trên toàn bộ từ vựng ở mỗi bước, tổng kỳ vọng là 0,3681 + 0,5 × 1,7578 ≈ **1,2470 nat**. Đây là một mục tiêu thứ ba. Khi đọc code OPD, hãy tìm dòng sinh tiền tố và dòng lấy trung bình trên token. Dòng đầu xác định tần suất tới A, dòng sau xác định chiều KL tại A. Nếu còn chia cho độ dài câu, hãy ghi rõ kết quả theo token hay theo câu. [KD2](lesson:kd-estimators) giải thích thêm cách ước lượng gradient khi chỉ quan sát token đã lấy mẫu.

# g1-info
## Không nhầm constant theo tham số với constant trong mọi phép đo

Với teacher q cố định và student p_θ, H(q,p_θ)=H(q)+D(q||p_θ). Vì H(q) không đổi theo θ, forward CE và KL có cùng student gradient tại cùng conditioning. Nhưng khi so loss giữa hai datasets có target entropy khác nhau, scalar CE không còn là pure measure của discrepancy. Nếu q cũng trainable hoặc outer prefix law phụ thuộc θ, phải kiểm thêm derivative paths trước khi bỏ một term.

Ví dụ q=(1/2;1/2), p=q cho CE=ln2 nhưng KL=0; q=(1;0), p=q cho cả hai bằng0. So CE thấp hơn không đủ kết luận model thứ hai “khớp tốt hơn”. [KL1](lesson:kl-partitions) và [KL3](lesson:kl-estimation-audit) bổ sung event grouping cùng điều kiện của measurement.

# pb-density
## KL giữa density cần chung base measure

Density N(0,σ²) không phải probability tại đúng một real x. KL so density ratio theo cùng measure, rồi integrate dưới first law. Với hai Gaussians có cùng mean, variances1 và4, D(N(0,1)||N(0,4))=ln2−3/8, còn chiều ngược bằng3/2−ln2. Cả hai không âm và khác nhau, dù việc đổi đơn vị x sang centimet làm riêng từng log density thay đổi.

Dưới một phép đổi biến khả nghịch áp dụng cho cả hai laws, Jacobian factors trong density ratio triệt tiêu và KL giữ nguyên. Nếu round hoặc bin x, phép map không khả nghịch có thể làm KL nhỏ hơn. [KL1](lesson:kl-partitions) cho lượng discrepancy bị mất bên trong bins. Không cộng các density values như PMF nếu thiếu integration weights; [IT7](lesson:it-continuous) giữ các điều kiện continuous và singular support.

# it-relative-entropy
## Từ support inclusion tới condition mạnh hơn của một estimator

Finite KL(p||q) cần p không có positive mass ở q-zero events; trên finite alphabet, p≪q đủ cho finiteness. Tuy nhiên control variate q/p−1 trên p samples có mean0 chỉ khi q không có mass ngoài support p. Lấy p=(1;0), q=(1/2;1/2): KL hữu hạn ln2 nhưng E_p[q/p]=1/2. Hai statements dùng hai hướng support coverage khác nhau.

Khi đọc một derivation, đánh dấu từng lần dùng normalization: sum trên full alphabet hay chỉ trên support first law? [KL3](lesson:kl-estimation-audit) tính chính xác bias của k3 ở fixture này. Còn [KL1](lesson:kl-partitions) dùng chain rule để chỉ ra lower bound khi gộp events; hai bài đi từ định nghĩa ở IT4 tới measurement có thể audit.

# it-divergences
## Local agreement không xóa khác biệt ở finite step

Hai Bernoullis p=(1/2;1/2), q=(3/4;1/4) cho D(p||q)=ln(4/3)/2, còn D(q||p)=(3/4)ln(3/2)+(1/4)ln(1/2). Các giá trị khác nhau dù Hessians của hai orientations trùng tại equality. “Cùng Fisher geometry” chỉ nói hạng bậc hai khi laws đủ gần và regular; nó không nói hai losses cùng giá trị, gradient hay optimum trên mọi constrained family.

[KL2](lesson:kl-trust-geometry) suy categorical Fisher với null direction cộng constant vào logits. Không lấy inverse thường của matrix singular ấy. [KL1](lesson:kl-partitions) bổ sung decomposition theo partition, là một công cụ kiểm sparse comparisons mà local expansion chưa giải quyết.

# it-variational
## Nghiệm exponential tilt cho update, không chỉ cho anchor

Với q=(1/2;1/2), rewards r=(ln3;0) và β=1, exact tilt cho p*=(3/4;1/4). Nếu dùng p* làm q của vòng tiếp theo nhưng giữ rewards như cũ, odds nhân thêm3, thành p_next=(9/10;1/10). Nếu q vẫn là reference ban đầu và giải lại đúng cùng objective thì optimum vẫn là (3/4;1/4). Hai vòng lặp có cùng công thức một bước nhưng khác checkpoint đóng vai anchor.

Đây là fixture probability-space không hạn chế; một neural optimizer có thể chưa đạt nghiệm ấy. [KL2](lesson:kl-trust-geometry) nối multiplicative update với local trust geometry. Ghi rõ q cố định hay di động trước khi diễn giải một hyperparameter β là lực neo dài hạn.

# it-measurement
## Một bài tập measurement trước khi đọc dashboard

Đọc [KL3](lesson:kl-estimation-audit) rồi dự đoán batch100 draws khi p(R)=0,001, log q(R)=−1000. Hơn90% batches không có rare outcome, nên sampled log-ratio mean gần−0,001 dù true KL gần0,992. Đừng dùng sample variance bằng0 của một batch toàn common để cấp certificate cho population KL. Variance observed bằng0 ở batch chưa quan sát rare event không phải population variance bằng0.

Khi có full-vocab logits tại mỗi sampled prefix, ta loại action-sampling noise bằng summation, nhưng prefix distribution vẫn cần coverage. Hãy báo hai tầng: conditional quantity được tính thế nào và outer average đại diện cho population nào. Với top-k API, [KL1](lesson:kl-partitions) chỉ rõ quantity nào còn nhận dạng được từ retained và tail masses.

# hf-objective
## Bounded KL tới reference nói gì về task risk?

Nếu hai full response laws trên cùng prompts có KL≤δ, Pinsker khống chế absolute difference của probability cho một fixed event; reward trong [m,M] có difference bound (M−m)sqrt(δ/2). Điều kiện gồm cùng event hoặc reward function, cùng prompt law và một bound thực sự trên quantity ấy. Một KL mean từ số ít sampled tokens chưa tự cấp bound cho full response law hoặc prompt distribution khác.

Với event rất hiếm, absolute change nhỏ vẫn có thể là relative risk lớn. KL penalty cũng không xác nhận reference đúng hoặc reward model không bị khai thác. [KL1](lesson:kl-partitions) cho binary-event decomposition; [KL2](lesson:kl-trust-geometry) phân biệt fixed anchor và moving-old trust region.

# pg-surrogate
## Average state constraint có thể che một vùng thay đổi lớn

Giả sử fixed state distribution đặt mass0,99 ở h_A và0,01 ở h_B. Conditional KLs lần lượt0 và1 nat thì average chỉ0,01 nat; maximum bằng1. Một average-state constraint nhỏ chưa kéo theo cùng bound tại mọi state. Đổi state weights sang policy occupancy mới lại là một phép đo khác.

[KL2](lesson:kl-trust-geometry) dẫn xuất local natural step và ghi maximum-state so với average-state trong TRPO. Performance bound cần đúng assumptions, state norm và reward bounds của nó; không thay một observed average vào maximum trong theorem mà giữ nguyên guarantee. Khi audit PPO/GRPO, lưu cả mean, quantiles và các state families cần giữ chất lượng.

# pg-clipping
## Một sampled ratio gần1 vẫn có thể bỏ sót KL lớn

Ở fixed prefix, old=(0,01;0,99), new=(10⁻⁶;0,999999). Ratio của common action xấp xỉ1,0101, nằm trong clip interval[0,8;1,2]. Rare action có ratio10⁻⁴ và có thể vắng trong batch. Full D(old||new) xấp xỉ0,082153 nat, dù phần lớn observations chỉ thấy common ratio gần1.

Đây là ví dụ về coverage, chưa mô tả một training trajectory. Clipped surrogate chỉ thay contribution của các sampled actions theo advantage và ratio, không ép toàn bộ new PMF về clip interval. Đo actual KL, giữ sampling contract và xét tails; [KL3](lesson:kl-estimation-audit) cho rare-event measurement case nghiêm trọng hơn.

# pg-kl-gradients
## Một bước kiểm support trước k3

Cho X~p=(1;0), q=(1/2;1/2), r=q(X)/p(X)=1/2 trên mọi sample. k1=ln2 nhưng k3=r−1−log r=ln2−1/2. Difference không phải sampling noise và không biến mất khi tăng batch. Identity E_p[r]=1 đã bị dùng ngoài điều kiện vì q có mass tại outcome mà p không bao giờ sinh.

Trong softmax interior trên common vocabulary, support condition thường được đáp ứng về mặt toán; hard masks, truncation và finite-precision underflow cần kiểm riêng. Sau khi xác nhận value identity, vẫn phải audit backward graph của penalty: fixed samples và parameter-dependent sampler là hai derivative contracts khác nhau. [KL3](lesson:kl-estimation-audit) giữ riêng phần đo; phần này giữ riêng phần gradient.

# kd-distributions
## Temperature thay loss geometry lẫn target distribution

Với teacher logits a, student logits z và temperature τ, probabilities là softmax(a/τ) và softmax(z/τ). Forward KL tại fixed prefix có derivative theo raw student logits bằng (p_τ−q_τ)/τ. Nếu nhân loss với τ² thì derivative thành τ(p_τ−q_τ). Hai cách báo loss có cùng minimizer ở một τ cố định và family đủ rộng, nhưng khác gradient scale.

Đổi τ còn thay chính target law; không chỉ là learning-rate adjustment. Sampled distribution ở rollout có thể dùng temperature khác distribution được score, nên phải ghi actual law ở estimator. [KL2](lesson:kl-trust-geometry) giải thích coordinate curvature; [KL3](lesson:kl-estimation-audit) giữ measurement contract khi probabilities rất nhỏ.

# kd-estimators
## Partition oracle cho top-k audit

Khi mỗi retained token là một nhóm và tail là nhóm cuối, full KL bằng bucket KL cộng first-law tail mass nhân conditional tail KL. Vì vậy bucket KL là lower bound về value khi hai laws đã normalized trên common event space. Renormalized retained-only KL chưa có tail-mass discrepancy và chưa phải expression ấy.

Ngay cả biết tail mass cũng chưa suy được tail gradient theo logits: hai allocations bên trong tail có thể cho cùng bucket value nhưng khác student derivatives. [KL1](lesson:kl-partitions) dựng hai finite fixtures để kiểm điều này. Dùng fixture như một algebraic oracle, rồi ghi thêm selection, masks và detached weights trước khi so sampled surrogate với full-vocab objective.

# kd-mixtures
## Cùng weights mới áp dụng joint convexity theo cách này

Với fixed λ_i không âm tổng1, joint convexity cho D(sum_i λ_i p_i || sum_i λ_i q_i)≤sum_i λ_iD(p_i||q_i). Nó so hai mixtures dùng cùng weights trên cùng event space. Nếu p_i=q_i cho từng i nhưng hai phía dùng weights khác nhau, divergence của mixtures vẫn có thể dương: components δ_A và δ_B với weights(0,9;0,1) so với(0,1;0,9) là ví dụ.

Vì thế pooling có thể che component disagreement; mixture-level KL thấp chưa chứng minh mọi teacher routes khớp nhau. [KL1](lesson:kl-partitions) phân tích chính xác discrepancy mất do bỏ group identity. Trong MOPD, lưu routing weights và conditioning cùng component metrics nếu muốn hiểu consensus được tạo từ đâu.

# kd-capacity
## Teacher feasible là một giả định có nội dung

Với q=(0,6;0,4) và student family chỉ gồm hai point masses, reverse projection chọn δ_A, còn forward projection có infinite loss ở cả hai candidates. Nếu mở family thành mọi PMFs hai outcomes thì cả hai directions đạt zero tại q. [Chương4](lesson:kl) suy ví dụ và Gaussian moment matching để làm rõ constrained projection.

Một student neural vừa thiếu capacity vừa thiếu input information có thể gặp hai giới hạn khác nhau. Low training KL tại states đã query chưa xác nhận feasible teacher ở mọi state. Khi so capacities, giữ teacher interface, conditioning, prefix coverage và task evaluation cố định hoặc báo chúng đã thay đổi thế nào.

# mr13
## Tail bucket xác nhận được gì?

[KL1](lesson:kl-partitions) cho exact partition identity: bucket KL cộng weighted conditional tail KL bằng full KL. Nếu API chỉ trả top-k probabilities cùng omitted mass, group term nhận dạng được; term bên trong tail chưa biết. High retained mass không tự upper-bound full KL nếu likelihood ratio ở tail không bị chặn.

Khi paper hoặc implementation dùng sparse decision score, hãy ghi nó có giữ mass, renormalize, clip hay dùng raw log-probs. So rank task decisions là một evaluation riêng với so scalar KL hoặc gradient vector. Một estimator có thể hữu ích ở một decision threshold mà vẫn không tái tạo full distribution; cần đo bằng đúng tiêu chí đang tuyên bố.

# mr7
## Coarse graining khác arbitrary tokenizer alignment

Data processing cho KL áp dụng khi cùng một map hoặc Markov kernel xử lý hai laws đã ở cùng domain. Nếu hai tokenizers có token IDs khác nhau, “gộp theo vị trí token” chưa phải common map của hai full text laws. Cần định nghĩa text event, byte event hoặc alignment law trước; một sparse alignment score có thể là surrogate thay cho exact text KL.

Sau khi domain đã rõ, [KL1](lesson:kl-partitions) tách discrepancy giữa groups và trong groups. Điều này giúp biết phép đo bỏ qua khác biệt lexical hoặc segmentation nào. Không áp dụng theorem của normalized PMFs cho hai arrays có lengths khác nhau chỉ bằng cách padding zeros rồi cộng.

# u-entropy
## Entropy giảm không xác định hướng KL tới teacher

Lấy teacher q=(0,9;0,1), student ban đầu p=(1/2;1/2). Hai updates p_A=(0,9;0,1) và p_B=(0,1;0,9) có cùng entropy, đều thấp hơn entropy ban đầu. Nhưng D(p_A||q)=0 còn D(p_B||q)=0,8ln9. Confidence statistic giống nhau chưa nói model tự tin vào cùng một outcome.

Khi theo entropy collapse, báo thêm task correctness, per-state probabilities và discrepancy tới đúng reference/teacher nếu có. [KL1](lesson:kl-partitions) cho event-level decomposition, [KL3](lesson:kl-estimation-audit) nhắc variance của selected log-ratio. Không suy entropy giảm là học tốt hoặc KL tăng chỉ từ một scalar confidence.
