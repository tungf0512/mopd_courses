# it-relative-entropy
## Định nghĩa trước khi gán tên forward hay reverse
Với distributions p,q trên cùng finite alphabet, D(p||q)=Σ_{i:p_i>0}p_i log(p_i/q_i). Thứ tự arguments quyết định distribution lấy expectation và nơi denominator phải có support. Các tên forward/reverse phụ thuộc ai được chọn làm target và ai được học; viết p||q cùng vai trò của mỗi distribution rõ hơn chỉ nói reverse KL.

Convention p_i=0 cho contribution0 theo giới hạn, kể cả khi q_i cũng0 trong tổng mở rộng thích hợp. Nếu p_i>0,q_i=0 thì KL bằng+∞. Không có rule rằng log-ratio riêng từng token luôn dương. Với p=(0,75;0,25),q=(0,5;0,5), contribution token thứ hai là0,25log0,5<0, nhưng tổng bằng khoảng0,130812 nat không âm.

## Chứng minh Gibbs mà không làm mất phần support
Giả sử q_i>0 trên S={i:p_i>0}. Jensen cho −D(p||q)=E_p log(q_i/p_i)≤log E_p(q_i/p_i)=logΣ_{i∈S}q_i≤0. Bước cuối là inequality, vì q có thể có mass ngoài S. Viết tổng ấy luôn bằng1 chỉ đúng khi q không có mass ngoài support p.

Equality D=0 đòi ratio q_i/p_i hằng trên S và Σ_S q_i=1, suy ra p=q trên toàn alphabet. Ví dụ p=(1,0),q=(1/2,1/2): expectation của ratio dưới p chỉ bằng1/2, và KL=ln2. Một sampled log-ratio tại event có p<q có thể âm; nonnegativity là phát biểu về expected sum, không phải mọi realization.

## Positive support chưa đủ cho mọi không gian vô hạn
Trên finite alphabet, q dương ở mọi event p dương đủ để KL hữu hạn. Trên countably infinite alphabet, điều kiện ấy cần nhưng chưa đủ: tails có thể làm expected log-ratio phân kỳ. Ví dụ p_n=2^(−n),n≥1 và q_n=c·2^(−2^n) với c là normalizer hữu hạn. Mọi q_n đều dương, entropy p hữu hạn, nhưng E_p[−log q_n] có một hạng ln2 cho mỗi n nên vô hạn.

Điều kiện tổng/integrability này quan trọng khi chuyển từ một next-token vocabulary hữu hạn sang không gian completed strings không có length cap. Cùng model có positive finite softmax probabilities ở mọi token chưa tự chứng minh mọi sequence-level KL đều finite. Trong thực hành còn có hard masks, numerical underflow và maximum-length protocol; phải tách zero toán học, zero do decoder và zero do representation.

## Bất đối xứng không phải metric
Với p=(1,0),q=(1/2,1/2),D(p||q)=ln2 nhưng D(q||p)=∞. KL cũng không thỏa triangle inequality, nên không được suy bound kiểu distance mà không có theorem riêng. Nó đo expected log-likelihood ratio; hai models gần nhau theo một chiều hoặc một distribution đánh giá chưa chắc gần trên mọi event hoặc mọi task.

Forward mode-covering và reverse mode-seeking là trực giác cho một số constrained approximation families, không thay định nghĩa trên. Nếu student biểu diễn đúng target và tối ưu global feasible, cả hai KL đều đạt0 tại target. Việc student prefix được sample từ đâu còn là trục khác với direction của conditional KL; [KD1](lesson:kd-distributions), [MR2](lesson:mr2) và [IT8](lesson:it-sequences) phân biệt các levels này.

## KL như expected evidence của likelihood ratio
Giả sử quan sát n samples độc lập theo cùng p và so hai mô hình p,q có support phù hợp. Tổng log-likelihood ratio là Σ_t log[p(X_t)/q(X_t)] và expectation dưới p bằng nD(p||q). Nếu đảo data-generating law sang q,expectation của cùng log-ratio bằng−nD(q||p). Hai chiều xuất hiện tự nhiên vì law dùng để average đã đổi.

Từng dataset nhỏ vẫn có thể nghiêng evidence về mô hình khác;expected information không là guarantee mọi sample chọn đúng. Nếu dùng Bayes cho hai hypotheses với likelihood models ấy,posterior log-odds còn bằng prior log-odds cộng log-likelihood ratio. Prior odds không nằm sẵn trong KL definition. Cách đọc này nối divergence với model comparison nhưng không đồng nhất KL với probability một hypothesis là đúng.

## Total variation và ý nghĩa của một bound
Total variation giữa finite distributions là TV(p,q)=1/2Σ|p_i−q_i|, cũng là maximum absolute probability difference trên events. Pinsker với natural-log KL cho TV≤sqrt(D(p||q)/2). Đây là một cầu nối: KL nhỏ theo đúng distributions có thể chặn sai lệch probabilities của mọi event trong cùng outcome space. Đổi log base sẽ đổi constant.

Với event indicators, |P(E)−Q(E)|≤TV. Với bounded scalar f có |f|≤M, |E_p f−E_q f|≤2M·TV. Tuy vậy, một rare event có thể có relative error rất lớn dù absolute error nhỏ. Bound cũng không áp cho unbounded reward mà không thêm assumptions. Chỉ báo KL nhỏ trên training prompts chưa là bound cho behavior trên một distribution prompts khác.

## Processing có thể che mất khác biệt
Nếu áp cùng một deterministic map hoặc Markov channel cho cả p và q, output KL không lớn hơn input KL. Ví dụ p=(1/2,1/2,0),q=(1/4,1/4,1/2); nếu map hai outcomes đầu vào cùng một group, ta còn nhìn thấy group mass khác nhau. Nếu map tất cả về một constant, output KL bằng0 dù original KL dương. Processing không tạo thêm khả năng phân biệt distributions nhưng có thể xóa dấu vết khác biệt.

Khi so models sau tokenization/rendering, channel phải thật sự cùng một mapping và outcome space. Chấm một subset coordinates hoặc top-k rồi renormalize không mặc nhiên là cùng operation applied to original distributions nếu support selection phụ thuộc từng distribution; cần viết transformation rõ. [IT5](lesson:it-divergences) mở rộng geometry, [SD8](lesson:sd-protocol) giải support trong importance correction.

Lab dùng finite vectors để tính contributions, asymmetry, zero-support cases và TV/Pinsker quantities; không sample model hoặc chạy numerical experiment. Reference chưa chạy trong đợt cập nhật này. Hãy nêu distribution đứng trước, support, log base và outcome space trước khi diễn giải một con số KL, rồi kiểm bound đang nói absolute probability, relative probability hay expected reward.

# it-divergences
## Một divergence không chỉ có một tên gọi
KL có nhiều tính chất hữu ích nhưng không phải lựa chọn duy nhất để so distributions. Total variation, Jensen–Shannon, Hellinger và các f-divergences nhấn mạnh khác biệt theo các cách khác nhau. Chọn metric/divergence phải đi cùng outcome space, support, normalization và mục tiêu optimization. Có symmetry hay boundedness không tự bảo đảm gradient tốt hơn hoặc model chất lượng cao hơn.

Một họ f-divergence trên common positive support có dạng D_f(p||q)=Σ_i q_i f(p_i/q_i), với f convex,f(1)=0. Chọn f(u)=u logu cho KL(p||q); f(u)=−logu cho KL(q||p). Thêm một affine term c(u−1) vào f không đổi divergence giữa normalized distributions. Với zeros hoặc singular mass cần extension theo giới hạn, không lấy công thức positive-support rồi chia0 trực tiếp.

## Jensen–Shannon dùng một mixture trung gian
Đặt m=λp+(1−λ)q,0<λ<1. Weighted JS là JS_λ=λD(p||m)+(1−λ)D(q||m). Nó cũng bằng H(m)−λH(p)−(1−λ)H(q) khi entropies hữu hạn. λ=1/2 cho symmetric JS; với λ khác1/2, hoán đổi p,q cần đổi cả λ↔1−λ mới giữ cùng expression.

Chọn một latent index B có probabilitiesλ,1−λ rồi sample X từ p hoặc q theo B. Khi đó JS_λ=I(B;X): mức quan sát X giúp nhận biết component nào đã sinh nó. Từ đây thấy0≤JS_λ≤H(B). Với natural logs vàλ=1/2, upper bound là ln2; với base2, là1 bit. Joint distribution và prior mixture weights là một phần của interpretation.

## Disjoint support vẫn có JS hữu hạn
Lấy p=(1,0),q=(0,1). Hai chiều KL trực tiếp đều∞, nhưng m=(1/2,1/2), nên symmetric JS=ln2. Quan sát outcome xác định component B hoàn toàn, vì vậy mutual information đạt entropy của một fair bit. Đây là ví dụ bounded divergence có hành vi khác KL trên support không giao nhau.

JS symmetric không tự là một metric vì square-distance-like quantity chưa chắc thỏa triangle inequality. Square root của symmetric JS là metric trên probability distributions trong setting chuẩn được nguồn dẫn chứng minh. Cần phân biệt JS,√JS và normalization factor theo paper; dùng tên Jensen–Shannon distance mà không ghi công thức có thể giấu một căn hoặc hệ số.

## Hellinger và chi-square cần conventions riêng
Một convention squared Hellinger là H²(p,q)=1/2Σ(√p_i−√q_i)²=1−Σ√(p_iq_i),nằm trong[0,1] cho normalized distributions. Hellinger H=√H² là metric;còn squared form cần được gọi đúng. Hai point masses disjoint support cho H²=1,trong khi symmetric JS cho ln2 nếu dùng nats. Boundedness và units không cho phép thay hai số vào cùng coefficient mà coi objectives tương đương.

Pearson chi-square theo hướng p||q dùng χ²=Σ(p_i−q_i)²/q_i với extension cho zeros. Nó phạt relative differences theo denominator q và có thể lớn hoặc vô hạn,khác bound hữu hạn của JS/Hellinger. Local KL xấp xỉ một nửa chi-square trong regular interior regime phù hợp,không nói hai objectives bằng nhau ở mọi distance. Khi đọc một paper,ghi cả công thức,factor một nửa và argument order trước khi suy từ tên divergence sang gradient hay metric properties.

## Weighted JS không có endpoint KL nếu thiếu scale
Với positive common support, khi λ→0,mixture m→q và JS_λ→0. Nhưng JS_λ/λ→D(p||q) trong finite regular setting ấy. Tương tự khi λ→1, JS_λ/(1−λ)→D(q||p). Vì vậy câu JS nội suy giữa hai chiều KL cần nêu parameter convention và scale/limit; unscaled JS tại endpoints không tự bằng một KL khác0.

Trong distillation, sources có thể chọn generalized JS hoặc parameterization khác. Hãy theo mixture definition, coefficient và argument order cụ thể. Một optimizer với fixed learning rate còn bị ảnh hưởng bởi overall loss scale, dù global minimizer không đổi khi nhân một positive constant. [KD3](lesson:kd-mixtures) giải arithmetic/geometric teacher pooling, một quyết định khác với divergence dùng để match target.

## Local KL và Fisher geometry
Với một distribution p có mọi p_i>0,perturb δ sao choΣδ_i=0 vàδ đủ nhỏ để p+δ còn dương. Taylor expansion cho D(p||p+δ)=1/2Σδ_i²/p_i+terms bậc cao hơn; chiều ngược có cùng leading quadratic. Những thay đổi ở coordinate có p_i nhỏ được cân mạnh hơn, nên Euclidean distance của probabilities chưa phản ánh cùng geometry.

Với regular parametric family p_θ, common support và differentiability/integrability phù hợp, local KL có leading form1/2 ΔθᵀF(θ)Δθ, trong đó F=E[score scoreᵀ] là Fisher information. Với Bernoulli parameterθ∈(0,1),F=1/[θ(1−θ)]. Tạiθ=1/2, đổi nhỏδ cho KL xấp xỉ2δ². Đây là local approximation, không dùng ở support boundary hoặc thay đổi lớn như một identity exact.

Fisher matrix có thể singular nếu parameterization dư thừa. Với softmax logits,cộng cùng một constant vào mọi logits không đổi distribution,nên hướng ấy có local information bằng0. Muốn dùng inverse Fisher cần xử lý redundancy hoặc một regularization được khai báo;không giả định mọi model cho positive definite matrix chỉ từ tên Fisher.

## Không phải mọi divergence có cùng quadratic
Với f twice differentiable tại1,f-divergence regular có local term f''(1)/2·Σδ_i²/p_i theo convention tương ứng. Hệ số phụ thuộc normalization. Total variation dùng absolute values nên không có cùng smooth quadratic expansion tại equality. Một claim mọi divergence giống nhau khi gần nhau là quá rộng; cần smoothness, common support và scale assumptions.

Fisher geometry cũng chưa biến một KL penalty thành hard trust-region guarantee khi dùng finite optimizer steps hoặc sampled estimates. [PG1](lesson:pg-surrogate)/[PG2](lesson:pg-clipping) nêu local surrogate và clipping limits. Lab tính JS,mixture information và finite Bernoulli KL/quadratic values, không chạy optimizer hoặc chứng minh metric theorem bằng test. Reference chưa được thực thi trong cập nhật này; mục tiêu là biết điều kiện nào làm phép so sánh có nghĩa.

# it-variational
## Từ log-partition đến một bài toán trên distributions
Cho base distribution q_i>0 trên finite alphabet và một score f_i hữu hạn. Đặt Z=Σ_i q_i exp(f_i), rồi tilted distribution q_f(i)=q_i exp(f_i)/Z. Đây là exponential reweighting của q. Z là normalization cần thiết; nó không phải một constant có thể bỏ khi muốn tính probabilities, dù đôi khi constant theo một biến đang tối ưu.

Khai triển D(p||q_f)=D(p||q)−E_p f+log Z. Vì KL không âm, E_p f−log E_q exp(f)≤D(p||q). Nếu p,q đều dương, chọn f_i=log(p_i/q_i)+c đạt equality; constant c triệt tiêu. Do đó supremum trên đủ rộng các f cho variational characterization của KL. Nếu restrict f bằng một model hữu hạn, thường chỉ còn lower bound chứ chưa có exact KL estimator.

## Một fixture có thể tính partition bằng tay
Chọn q=(1/2,1/2), f=(ln3,0). Khi đó Z=2 và q_f=(3/4,1/4). Với p=q_f,variational value là(3/4)ln3−ln2≈0,130812, bằng D((3/4,1/4)||(1/2,1/2)). Một function f không đúng log-ratio nói chung cho value thấp hơn. Cộng7 vào cả hai f không đổi q_f hoặc variational value.

Đây là population identity với expectations exact. Nếu dùng finite samples để estimate log E_q exp(f), rồi optimize f trên chính samples đó, sampling bias và overfitting có thể làm empirical value không còn là certified population lower bound. Tên variational bound không loại bỏ statistical estimation problem. [IT9](lesson:it-measurement) giải tại sao nonlinear estimates cần được diễn giải riêng.

## Gibbs variational principle là cùng phép khai triển
Viết lại identity theo một utility f: log E_q exp(f)=sup_p{E_p f−D(p||q)} trong finite setting này. Maximizer là q_f. Nếu q là uniform trên K outcomes,D(p||q)=logK−H(p), nên maximizing expected score cộng entropy liên hệ với log-sum-exp. Entropy regularization và KL-to-reference có quan hệ, nhưng reference không uniform thêm một expected logq term.

Trong RLHF, maximize E_p r−βD(p||q) vớiβ>0 cho p*(i)∝q_i exp(r_i/β) khi optimizing unrestricted distribution trên support q và reward cố định. β quyết định tradeoff theo reward units. Đây là solution của một distribution-space problem; parameterized policy,limited optimization và sampled reward có thể không đạt nó. [HF3](lesson:hf-objective) áp dụng vào post-training với support và reward scale rõ.

Nếu base q có zero support,một finite exponential tilt không tạo mass ở coordinate ấy. Utility lớn nhưng hữu hạn không tự mở lại outcome bị q loại. Muốn nới support phải đổi base/problem contract hoặc dùng một limit có phân tích riêng,không chỉ đổi β trong cùng expression.

## Maximum entropy luôn đi cùng constraints
Không constraints khác ngoài normalization và finite alphabet thì maximum entropy là uniform. Nếu thêm required moments, optimum có thể thuộc exponential family khi feasibility/interior và regularity phù hợp. Chọn constraints khác là chọn bài toán khác; maximum entropy không có nghĩa luôn output ngẫu nhiên nhất bất kể data hoặc task. Trên real line, chỉ normalization không tạo một finite global maximum differential entropy.

Với fixed Gaussian mean/variance constraints có theorem maximum differential entropy phù hợp, nhưng không dùng discrete logK bound cho continuous variable. Reference measure và constraints quyết định objective. [IT7](lesson:it-continuous) làm rõ entropy liên tục, units và precision thay vì xem mọi max-entropy problem là cùng một recipe.

## ELBO: một cách viết posterior approximation
Cho generative joint p_θ(x,z),evidence p_θ(x)>0 và variational distribution v(z) tương thích support. Khi các expectations hữu hạn, log p_θ(x)=ELBO(v,θ)+D(v(z)||p_θ(z|x)), với ELBO=E_v[log p_θ(x,z)−log v(z)]. Vì KL không âm, ELBO là lower bound cho log evidence và tight khi v bằng posterior.

Tên reverse KL ở đây có nghĩa approximate posterior đứng trước true posterior. Nó khác KL giữa student và teacher responses nếu random variable và conditioning khác nhau. Việc tối ưu v trong một family hạn chế có thể cho projection effects, nhưng không có theorem mọi variational approximation luôn bỏ modes hoặc mọi ELBO ascent tìm global optimum. [CL2](lesson:cl-em) và [W1](lesson:wm-intro) là các nơi áp dụng latent-variable objectives khác trong khóa.

## Hai cách viết ELBO và điều kiện của EM
Nếu joint factorizes p_θ(x,z)=p_θ(z)p_θ(x|z),cùng ELBO có thể viết E_v log p_θ(x|z)−D(v(z)||p_θ(z)). KL tới prior trong expression này không phải gap tới posterior ở identity phía trên. Một term là thành phần của objective,một term đo độ lỏng của bound;đổi tên chúng cho nhau làm mất likelihood term cần thiết.

Điều này cũng giải thích một ideal EM step. Chọn v là exact posterior ở θ_old thì bound tight tại θ_old. Nếu M-step chọn θ_new làm cùng ELBO không giảm,ta có logp_new(x)≥ELBO(v,θ_new)≥ELBO(v,θ_old)=logp_old(x). Đó là monotonicity argument với exact E-step,exact expectations và cùng objective. Approximate posterior,finite-sample estimates,đổi data/masks hoặc một optimizer step không thực sự tăng bound không tự thừa hưởng guarantee này. Tăng likelihood cũng chưa bảo đảm tìm global optimum hoặc downstream accuracy tăng.

## Posterior, evidence và prior không thể đổi chỗ
Toy có prior P(z=0)=P(z=1)=1/2 và likelihood p(x|0)=0,8,p(x|1)=0,2. Evidence bằng0,5;posterior là(0,8;0,2). Nếu variational v=prior,ELBO bằng0,5ln0,8+0,5ln0,2≈−0,916291. Log evidence là−0,693147,gap khoảng0,223144, đúng KL(v||posterior). Chọn v=posterior thì gap0.

Tối ưu prior likelihood mà dùng nhầm prior thay posterior trong KL sẽ đổi gap và objective. Tương tự, tightness của identity chưa nói evidence lớn đồng nghĩa downstream task accuracy tốt. Lab tính tilted probabilities,partition và hai ELBO cases bằng finite formulas; không fit variational model hoặc chạy training. Reference chưa được thực thi trong đợt cập nhật này; hãy nêu optimization variable,base measure,support và expectations trước khi dùng variational language để giải thích một loss.
