# nm-statistics
## Normalization cần chỉ rõ cái gì được chuẩn hóa

[F5](lesson:g1-backprop) giới thiệu BatchNorm/LayerNorm/RMSNorm; TF3 đã phân biệt LN và RMS cores. Bài này bắt đầu từ axes và state. Dataset preprocessing, activation normalization và probability normalization là các operations khác nhau. Một normalized activation có thể âm, không cần sum1 và chưa phải probability distribution. Nhân affine scale/bias sau normalization còn thay mean/norm đầu ra.

Cho input sequence shape[B,T,D]. LayerNorm(D) thường lấy statistics theo D features của từng token, giữ B,T riêng. Nếu normalized_shape=(T,D), nó lấy cả time axis và thực hiện một function khác; nhãn LayerNorm tự nó chưa chứng minh token independence hoặc causality. Cần viết reduction axes và affine parameter shape trước khi nói “không phụ thuộc batch”.

## BatchNorm chuẩn hóa một channel qua nhiều observations

Với input[N,C], BatchNorm lấy mean/variance từng channel trên N samples. Với BatchNorm1d[N,C,L], statistics còn gồm length axis L; trong CNN spatial dimensions cũng tham gia theo layer API. Các observations được gộp không nhất thiết là independent samples của một population model; đó vẫn là deterministic reduction của forward trên tensor đang có.

Một example ảnh hưởng mean/variance rồi ảnh hưởng normalized output của các examples khác trong cùng reduction set. Backward vì vậy cũng coupled như NM2 sẽ suy. Với sequence autoregressive, đưa future positions vào cùng statistics có thể tạo information path ngoài causal attention mask. Norm theo từng token tránh loại cross-time mixing ấy trong sublayer, nhưng cả model còn cần mask/data contracts đúng.

## Train và eval dùng statistics nào?

PyTorch BatchNorm1d 2.15 mặc định track_running_stats=True: train dùng current-batch statistics và cập nhật running buffers; eval dùng running estimates. Khi track_running_stats=False, eval vẫn dùng batch statistics theo API. `.eval()` không tự tắt gradient và `no_grad()` không tự chuyển BN sang running estimates. Affine parameters γ,β và running buffers là hai loại model state khác nhau.

LayerNorm dùng input statistics trong cả train/eval; một RMS core thông thường cũng không cần running batch estimates. Nhưng điều đó không bảo đảm whole model train/eval outputs giống nhau, vì dropout hoặc modules khác có thể đổi. GroupNorm trong common vision layout normalize channels của mỗi group cùng spatial axes trong mỗi sample, không qua batch; InstanceNorm dùng statistics theo từng instance/channel trong common setting, còn affine/running-stat options phải đọc theo API.

BN running buffers vẫn có thể cập nhật trong train mode dù forward nằm trong no_grad, vì buffer update không cần gradient graph. Ngược lại eval mode vẫn có thể tính gradients cho affine Parameters nếu requires_grad bật. Muốn giữ một frozen backbone đúng state cần chọn cả parameter policy lẫn module-mode/buffer policy, không chỉ một cờ gradient.

## Biased forward variance và running variance

Với m values trong một BN channel, train forward dùng s²=(1/m)Σ(x−μ)² theo versioned API. Buffer running variance được update bằng estimator có denominator m−1; m phải thỏa API training requirements. Hai denominators có mục đích khác, không phải cùng một statistic được đặt hai tên. Một ε dương làm công thức chia hữu hạn nhưng không tự bỏ mọi library check cho một-value training batch.

Cho values[1,3]: μ=2, forward variance1, unbiased sample variance2. Với running mean0,var1 và BN momentum α=0,1, buffers sau update là mean0,2,var1,1. Đây là rule running_new=(1−α)running_old+α·observed; α không cùng convention với optimizer momentum β nhân state cũ. Nhầm hai meanings có thể đổi thời gian nhớ statistics hoàn toàn.

Với ε=0 chỉ trong toy này, train outputs là[−1,1]. Eval ngay sau update dùng buffers mới cho[(1−0,2)/√1,1;(3−0,2)/√1,1], chưa bằng train outputs. Running estimates sau một batch không phải exact current batch stats; train/eval mismatch ở đây là điều được định nghĩa, không tự chứng minh checkpoint hỏng.

## Micro-batches không tự tương đương một batch lớn

Ghép values[0,2,4,6] cho mean3,var5 và normalized outputs[−3,−1,1,3]/√5 khi ε=0. Tách thành[0,2] và[4,6], mỗi micro có variance1 nên outputs[−1,1,−1,1]. Không có gradient-accumulation denominator nào tự biến hai forwards khác nhau thành cùng function. OP3 chỉ cho equivalence dưới forward/objective assumptions đã nêu.

Khi gộp group statistics, cần counts, means và cả between-group variation: mean within variances1 cộng variance của means1 và5 là4, ra global variance5. Average local variances chỉ cho1 và bỏ thông tin. Synchronized statistics, local BN và running-state aggregation là các designs riêng; không suy all-reduce gradients đã đồng bộ cả activation statistics.

## Masks, padding và data protocol

Một standard norm không tự biết padding/truncation mask nếu API không nhận nó. LN theo D không gộp PAD token vào stats của token khác, nhưng PAD hidden states vẫn có thể khác0 và đi qua nhánh khác nếu không mask. BN qua batch/length hoặc LN trên cả T,D có thể để padding ảnh hưởng các valid outputs. Cần kiểm axes, masks và state, không chỉ nhìn tên layer.

Nếu muốn masked normalization, denominator là valid count và empty/singleton policies phải được định nghĩa cùng backward. Fit offline normalization trên validation/final data cũng có thể đưa information vào evaluation protocol. Activation normalization trong graph với current-batch stats là một operation khác cố định dataset mean/std đã fit từ train; cả hai cần provenance nhưng không được lẫn graph dependence.

## Artifact và phạm vi lab

Lab tính channel statistics, train/eval buffers, split/merged groups và LN row-wise trên finite arrays, không gọi PyTorch/SyncBatchNorm hoặc train. Artifact gồm tensor layout, reduction/affine axes, variance estimator, ε, train/eval mode, running-update convention, masks và checkpoint buffers. Hãy chỉ ra một output phụ thuộc observations nào trước khi dùng normalization trong causal model hoặc so effective batches.

# nm-backward
## Không được coi mean và variance trong graph là constants

Một norm dùng statistics từ chính input không chỉ chia từng coordinate bởi một number cố định. Input x làm đổi cả mean và denominator; backward phải cộng đủ các paths. Ngược lại BN eval với fixed running statistics có một derivative khác current-batch BN train. Bài này suy normalization VJP cho một reduction group D elements, với ε cố định và các vector viết dạng cột.

Đặt μ=mean(x),c=x−μ,r=√(mean(c²)+ε), z=c/r, y=γ⊙z+β. Cho upstream g=∂L/∂y; trước hết q=g⊙γ đi qua affine scale. Trong nhóm đang xét, γ,β là independent Parameters khi suy input derivative; gradients của chúng sẽ được cộng riêng qua các groups reuse cùng Parameters.

## Centering và denominator tạo hai correction terms

dμ=mean(dx),dc=dx−mean(dx). Vì mean(c)=0, dr=mean(c⊙dx)/r. Tiếp theo dz=dc/r−c·dr/r²; thay vào dL=qᵀdz và gom hệ số của dx. Kết quả LN VJP là [q−mean(q)−z·mean(q⊙z)]/r. Identity này vẫn đúng với ε>0 theo định nghĩa r ở trên; không dùng sample-variance denominator D−1 rồi giữ nguyên formula.

$$\overline x=\frac{q-\operatorname{mean}(q)\mathbf1-z\operatorname{mean}(q\odot z)}r,\qquad q=g\odot\gamma$$

Term mean(q) loại common-shift direction; term theo z phản ánh thay denominator. Nếu detach μ và r, input derivative chỉ còn q/r, khác norm thật. Đây là một ví dụ backward graph mismatch dù forward values tại điểm hiện tại giống nhau. BP1/BP3 đã giải nguyên tắc này cho shared paths và detach.

## Một nhóm hai features có gradient đặc biệt

Với x=(1,3),γ=(1,1),ε=0, ta có μ2,r1,z=(−1,1). Upstream g=(1,0) cho mean(q)=½ và mean(q⊙z)=−½; LN VJP bằng(0,0). Hai independent directions ở 2D bị loại bởi shift và positive-rescale invariance, miễn còn trong region có thứ tự hai values giữ nguyên. Đầu ra không-zero chưa chứng minh input derivative phải không-zero.

Khi ε>0, scale invariance không còn exact và radial derivative nói chung khác0. Với D=1, centered LN core luôn0 cho ε>0 nên input derivative vẫn0; output chỉ còn affine bias nếu được dùng. Một implementation stable với singleton feature group không tự là representation hữu ích. Ở constant x với D>1, r=√ε và VJP=(q−meanq)/√ε, có thể khuếch đại centered directions khi ε nhỏ.

Tính lại x=(1,3),q=(1,0) với ε=3: r=2,z=(−½,½), mean(q⊙z)=−¼. Input VJP thành(3/16,−3/16), thay vì zero của ε0. Epsilon thay chính function và derivative, không chỉ là một fallback được dùng khi chia0. Giữ ε đồng nhất giữa derivation và code khi đối chiếu gradients; lấy finite-difference oracle với ε khác sẽ so hai scalar functions khác.

Ở cùng fixture, upstream g=(1,0) cho local affine gradients γ̄=(−½,0),β̄=(1,0). Input gradient nhỏ hoặc bằng0 không có nghĩa mọi Parameters của norm đều không học; affine paths cần được theo riêng, rồi cộng theo axes reuse trong whole batch.

## RMSNorm bỏ centering nhưng vẫn có denominator path

Đặt ρ=√(mean(x²)+ε),z=x/ρ và cùng affine q. RMS VJP là [q−z·mean(q⊙z)]/ρ. Nó không có −mean(q) vì không trừ input mean. TF3 đã cho full RMS Jacobian; VJP này cho cách tính theo vectors mà không materialize D×D matrix.

$$\overline x_{\rm RMS}=\frac{q-z\operatorname{mean}(q\odot z)}\rho,\qquad \rho=\sqrt{\operatorname{mean}(x^2)+\varepsilon}$$

Với x=(1,3),ε=0,g=(1,0),γ=1,ρ=√5, RMS VJP=(0,9;−0,3)/√5, khác LN zero. Dot với x bằng0 vì radial derivative bị loại trong ε0 setting. Nhưng sum components không cần0: RMS không có common-shift invariance. Không dùng câu “RMS tương đương LN” để thay cả forward/backward giữa hai architectures.

## Affine gradients cộng qua đúng reuse axes

Trong mỗi group, ∂L/∂γ=g⊙z và ∂L/∂β=g; nếu Parameters reuse trên B,T groups thì sum contributions theo B,T. Với BN, một scalar γ_c,β_c reuse trên observations của channel nên gradients là Σ_i g_i z_i và Σ_i g_i. Với LayerNorm normalized_shape nhiều chiều, affine shape cũng thay theo API. “Mỗi feature” phải gắn layout cụ thể.

Affine γ có thể làm output variance khác1, β làm mean khác0; ε cũng khiến normalized-core second moment thấp hơn1 khi variance hữu hạn và ε>0. Norm không bảo đảm mọi feature độc lập, covariance identity hoặc gradient norm bounded theo một universal constant. Các claims về stability cần xét eps, γ, group size và các nhánh khác.

## BatchNorm train và eval là hai backward functions

Trong một channel train BN với biased variance, cùng centered VJP áp qua toàn m observations, nên gradient của một sample phụ thuộc upstream ở các samples khác. Với fixed eval buffers, derivative theo xᵢ là γgᵢ/√(v_running+ε); không có cross-sample mean corrections. Running buffers theo standard API không là trainable parameters được optimizer học qua `.grad` như γ/β.

Nói “eval không có gradients” là sai: nó có thể dùng different differentiable function với fixed state. Với ε=0 và train batch[1,3], upstream[1,0] có thể cho zero input VJP như 2D example; eval với variance1 thì input VJP là[1,0] khi γ1. Gradient difference ở đây xuất phát từ graph/state đã chọn, không là numerical bug.

## Invariance có giới hạn và artifact

Common shift của LN core cho J·1=0, kể cả ε hữu hạn. Positive input scaling giữ LN/RMS cores khi ε=0 và denominator hợp lệ; ε hữu hạn làm invariance ấy chỉ còn approximate trong regime phù hợp. Với RMS, Jx=εx/ρ³; radial null direction exact chỉ khi ε0. Residual path còn có thể truyền những directions norm loại bỏ, như TF3 đã phân biệt.

Lab tính LN/RMS analytic VJPs, affine reductions và train/eval BN distinction, không autograd hoặc kernel execution. Artifact cần reduction axes/count, centered hay RMS, denominator estimator, ε, γ/β sharing, upstream và state fixed/learned. Hãy tự giải hai-feature example và constant-input case trước khi đưa norm backward vào một block lớn.

# nm-initialization
## Khởi tạo kiểm soát tín hiệu trước khi optimizer học được gì

[F5](lesson:g1-backprop) đã có He/Xavier, TF3 có residual Jacobians. Bài này làm rõ moment nào được giữ và vì sao normalization chưa thay mọi initialization decision. Một recipe khởi tạo chọn distribution/scale của weights và biases để forward/backward bắt đầu ở regime có thể học; nó không bảo đảm convergence, task quality hoặc retention của pretrained knowledge sau reinitialization.

Đặt z_j=Σ_iW_ji x_i, weights mean0, mutually uncorrelated theo assumptions đang dùng và độc lập input. Nếu inputs có cùng second moment q, ta có E[z_j]=0 và E[z_j²]=n_in Var(W)q. Input x không nhất thiết mean0: quantity xuất hiện là E[x²], không tự thay bằng Var(x) khi mean khác0. Bias không-zero hoặc correlations cần thêm terms.

## ReLU giữ nửa second moment, không nửa variance nói chung

Với z có distribution đối xứng quanh0 và finite second moment, E[ReLU(z)²]=½E[z²]. Tuy nhiên ReLU output có mean dương trừ trường hợp suy biến nên variance bằng second moment trừ squared mean. Cho z=±1 đều nhau: ReLU(z) là0 hoặc1, mean½, second moment½ và variance¼. Câu “ReLU chia variance làm hai” bỏ distinction ấy.

Chọn Var(W)=2/n_in tạo forward second-moment gain xấp xỉ1 qua ReLU layers trong model assumptions. Gọi đó là He fan-in initialization. Backward propagation có fan-out và các gate/gradient-dependence assumptions khác; giữ một scalar moment không tự giữ toàn bộ singular spectrum của network Jacobian. Finite width, shared weights, depth và actual data đều có thể lệch ideal derivation.

$$\mathbb E[z_j^2]=n_{\rm in}\operatorname{Var}(W)\mathbb E[x_i^2],\qquad \mathbb E[\operatorname{ReLU}(z)^2]=\tfrac12\mathbb E[z^2]$$

## Fan-in, fan-out và distribution convention

Xavier/Glorot cân bằng forward/backward scales trong một near-linear analysis bằng variance 2/(n_in+n_out). Nó thành1/n chỉ khi hai fans bằng n. Gaussian standard deviation là căn variance; uniform[−a,a] có variance a²/3 nên cần a=√(6/(n_in+n_out)) cho Xavier uniform. Không truyền variance trực tiếp làm std rồi giữ nguyên các claims.

Với leaky ReLU slope a ở nhánh âm và symmetric preactivation, second-moment factor là(1+a²)/2, nên fan-in scale tương ứng 2/[(1+a²)n_in]. Formula cần đúng nonlinearity/gain và matrix layout. Một weight dùng xW với stored shape khác W x có thể khiến helper hiểu fans khác nếu gọi sai convention; đọc docs/source của initializer thay vì chỉ tên He.

## Mean-field approximation không là một guarantee theo từng run

Nếu một ideal moment gain bằng c ở mỗi layer độc lập, qua L layers gain thành cᴸ. c=1,1 và L100 cho khoảng13780; c=0,9 cho khoảng0,0000266. Ví dụ cho thấy small systematic scale mismatch có thể tích lũy, nhưng không nói actual measured activation variance của mọi network nhân đúng các numbers ấy. Norm, residuals và correlations thay recurrence.

Vanishing/exploding gradients liên quan product Jacobians, không chỉ activation moments. Sigmoid/tanh saturation, near-zero singular directions hoặc cancellation giữa branches có thể làm gradient nhỏ dù average forward norm có vẻ ổn. Ngược lại norm input nhỏ có thể tạo large derivative qua denominator1/√ε, như NM2. Theo dõi cả values và backward paths theo layer trong một future experiment, không chỉ nhìn total parameter count.

Dropout cũng đổi moment accounting. Với inverted dropout keep probability k và mask Bernoulli(k) độc lập input, output Mx/k giữ conditional mean x nhưng second moment nhân1/k. Toy x=1,k=½ cho outputs0 hoặc2, mean1, second moment2; eval thường trả1. Không so train-mode activation variance với eval-mode baseline rồi quy mọi khác biệt cho initialization, hoặc ghép dropout vào một gain formula mà bỏ thêm factor này.

## Residual và norm placement cùng quyết định geometry

Với h_new=h+F(h), Jacobian I+J_F có identity term nhưng F(h)=−h tạo total Jacobian0. Pre-norm h+F(N(h)) và post-norm N(h+F(h)) cũng có products/evaluation points khác, đã suy ở TF3. Residual scaling và output-projection initialization cần được chọn cùng depth, norm placement và optimizer; không có một depth factor universal áp cho mọi model.

Normalization làm một số scale directions ít ảnh hưởng forward, chưa loại scale khỏi learning dynamics. Với exact smooth invariance L(cw)=L(w),c>0, gradient transforms ∇L(cw)=∇L(w)/c. Do đó fixed-LR GD tạo relative/angular displacement thay theo scale c, dù model outputs ban đầu giống nhau. ε hữu hạn, biases, other branches và affine γ có thể phá ideal invariance của toy.

## Một scale-invariant objective vẫn có effective step scale

Cho L(w)=w₂/||w|| tại nonzero w và ε=0. Tại w=(1,0), gradient(0,1); tại w′=(2,0), gradient(0,½), cùng objective0. Một step η=0,1 cho(1;−0,1) và(2;−0,05). Ratios coordinate thứ hai/thứ nhất là−0,1 và−0,025: relative direction change khác nhau bốn lần. Không nhầm exact forward scale invariance với optimizer-trajectory invariance.

Weight decay có thể đổi parameter norm và vì vậy đổi effective angular learning rate trong scale-invariant regime; nó không chỉ là một output-shrinking operation của normalized sublayer. Đây là một mechanism cần phân tích trong declared model, chưa là theorem về generalization của BN/LN hoặc reason để bỏ mọi decay trên norm parameters. OP2 đã nêu exclusions là recipe choices.

## Chọn cái gì được khởi tạo lại và artifact

Scratch model, new output head, new vocabulary rows, residual adapters và full pretrained backbone không có cùng initialization problem. Reset learned embeddings hoặc normalization γ/β/buffers có thể đổi function ngay lập tức. LoRA zero-one-factor initialization còn có asymmetric first-step gradients như SF4, khác reset một dense base. Lưu config, tensors được sửa và checkpoint provenance trước khi diễn giải training behavior.

Lab tính symmetric ReLU moments, fan-based scales, ideal depth gains và normalized-direction steps trên finite values. Không random-init/train model hoặc tái lập papers. Artifact cần distribution/std-versus-variance, fan/layout, activation/gain assumptions, biases, residual/norm placement, ε/affine/state và optimizer scale. Khi đủ các thông tin ấy, câu “đã có normalization nên initialization không quan trọng” mới có thể được thay bằng một giả thuyết cụ thể để kiểm sau này.
