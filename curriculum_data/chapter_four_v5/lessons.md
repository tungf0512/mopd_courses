# kl-partitions
## Từ một token tới một nhóm sự kiện

Giả sử p và q là hai PMF trên cùng vocabulary hữu hạn, dùng logarithm tự nhiên. Chọn trước một partition: mỗi token thuộc đúng một nhóm g. Ví dụ nhóm đáp án đúng, nhóm sai; hoặc từng token top-k là một nhóm riêng và toàn bộ tail là nhóm cuối. Gọi P_g và Q_g là tổng probability của nhóm dưới hai laws. Câu hỏi là: chỉ biết các tổng này thì đo được bao nhiêu phần của KL? Đây là câu hỏi về thông tin quan sát được, trước khi nói đến tốc độ tính toán hay chất lượng model.

Ở nhóm có P_g dương và Q_g dương, viết p_i=P_g p(i|g), q_i=Q_g q(i|g). Thay vào log-ratio rồi tách logarithm của tích thành tổng. Khi cộng các token trong nhóm, phần log(P_g/Q_g) được nhân với P_g; phần còn lại là một conditional KL. Cộng tiếp các nhóm được đẳng thức dưới đây. Nếu một nhóm có P_g dương mà Q_g bằng không thì KL vô hạn; nhóm P_g bằng không không đóng góp và không cần định nghĩa conditional p ở đó.

$$D(p\Vert q)=D(P\Vert Q)+\sum_{g:P_g>0}P_gD\big(p(\cdot|g)\Vert q(\cdot|g)\big).$$

Vì conditional divergences không âm, group KL là lower bound của full KL. Equality xảy ra khi các conditional laws bên trong mọi nhóm có P_g dương trùng nhau. Đây là điều kiện cụ thể hơn câu nói “gộp nhóm làm mất thông tin”: thông tin mất chính là khả năng phân biệt hai laws bên trong mỗi nhóm, được cân theo first law. Đảo chiều KL sẽ đảo cả group divergence lẫn conditional weights; không chỉ đổi tên ở một số hạng.

## Hai fixture để hiểu equality và khoảng trống

Lấy p=(0,4;0,4;0,1;0,1), q=(0,1;0,1;0,4;0,4), nhóm G={1,2}, H={3,4}. Group laws là P=(0,8;0,2), Q=(0,2;0,8). Trong mỗi nhóm, cả hai conditional laws đều là (1/2;1/2). Vì vậy full KL bằng group KL: 0,8 ln4+0,2 ln(1/4)=0,6 ln4, xấp xỉ 0,831777 nat. Không có phần discrepancy nào bị ẩn sau partition này. Hai chiều tình cờ bằng nhau ở fixture đối xứng; điều đó không chứng minh KL đối xứng nói chung.

Đổi sang p=(0,45;0,05;0,25;0,25), q=(0,05;0,45;0,25;0,25), giữ nguyên partition. Cả P và Q đều là (1/2;1/2), nên group KL bằng không. Tuy nhiên trong G, conditionals là (0,9;0,1) và (0,1;0,9). Full KL bằng (1/2)×0,8 ln9=0,4 ln9, xấp xỉ 0,878890 nat. Dashboard chỉ lưu group masses sẽ không nhìn thấy sự đảo thứ tự hai tokens đầu. Một scalar bằng không của phép đo đã gộp chưa xác nhận full distributions khớp.

## Top-k, tail bucket và renormalization là ba operations

Giữ từng token trong tập K cùng một tail bucket tương đương partition K cộng một nhóm còn lại. Khi biết đầy đủ retained probabilities và tail mass của cả p lẫn q, ta tính được bucket KL. Phần thiếu là P_tail nhân conditional tail KL. Ngay cả retained mass rất cao cũng chưa cho upper bound hữu ích nếu q có thể gán probability cực nhỏ cho một event tail mà p vẫn cho positive mass. Conditional log-ratio có thể tăng không bị chặn.

Chỉ renormalize p và q trong K rồi tính KL là operation khác. Nó bỏ thông tin hai laws dành tổng mass bao nhiêu cho K. Đẳng thức tổng quát tách full KL thành binary KL giữa retained/tail masses, cộng P_K nhân conditional KL trong K và P_tail nhân conditional KL trong tail. Vì vậy restricted KL đơn lẻ chưa phải bucket KL, và cũng không tự là lower bound của full KL nếu không giữ factor P_K. Hãy viết đúng expression trước khi gắn tên “top-k KL”.

Nếu K được chọn từ top-k của teacher tại mỗi prefix, ta vẫn có partition hợp lệ cho giá trị tại prefix đã cố định đó. Nhưng chọn K phụ thuộc tham số student làm objective có selection boundaries. Đẳng thức về values không tự cấp gradient khi giữ indices cố định qua backward; ties, selection và discarded coordinates cần được đặc tả riêng. [OD3](lesson:od-query-design) bàn teacher interface; [KD2](lesson:kd-estimators) bàn gradient graphs.

## Chuyển KL sang câu hỏi về một event

Với event A cố định, chọn partition A và phần bù. Đặt a=p(A), b=q(A). Binary divergence d(a||b) không vượt full KL. Điều này cho phép đánh giá một đề xuất cụ thể: nếu full KL được chứng minh không quá δ, một cặp event probabilities có binary KL lớn hơn δ là không tương thích. Có thể giải ràng buộc binary theo a để tìm khoảng khả thi khi biết b; không cần biến KL thành “phần trăm accuracy” chung cho mọi nhiệm vụ.

Pinsker cho bound đơn giản |a−b|≤sqrt(δ/2) trong đơn vị nat. Với δ=0,02, độ lệch tuyệt đối của mọi event không vượt 0,1 nếu bound thực sự áp dụng trên full law đang xét. Đây có thể là bound rất lỏng đối với event hiếm: thay đổi từ 10⁻⁶ tới 10⁻³ vẫn chỉ lệch khoảng 0,001 nhưng tỷ lệ tăng khoảng một nghìn lần. Bảo đảm absolute probability không đồng nghĩa bảo đảm relative risk.

Với cùng một hàm reward đo được và bị chặn trong [m,M], độ lệch expected reward không vượt (M−m)×TV, rồi dùng Pinsker. Điều kiện “cùng một hàm” rất quan trọng: teacher và student được chấm bởi hai rubrics khác nhau sẽ không nằm trong phát biểu này. Reward không bị chặn cần assumptions bổ sung; KL nhỏ đơn lẻ không khống chế mọi expectation của một biến có tail lớn.

## Protocol để dùng phép gộp có trách nhiệm

Trước khi báo số, ghi outcome space, first law, second law, log base, partition và outer prefix distribution. Lưu retained mass cùng discarded mass; nếu thiếu tail conditionals thì chỉ báo quantity thực sự nhận dạng được. Dùng fixed event definitions cho task suites và giữ một tập audit riêng nếu đã lựa chọn nhóm dựa trên dữ liệu. Data processing áp dụng cho cùng một map hoặc cùng một channel trên hai laws, không phải hai bộ lọc khác nhau do mỗi model tự chọn.

Khi hai models khác tokenizer, cần xây cùng event space trước khi áp dụng partition theorem. Gộp token IDs không cùng ý nghĩa không tạo so sánh hợp lệ. [MR7](lesson:mr7) giải thích text events và alignment. Sau cùng, kiểm tra task metrics trực tiếp: bound toán học giải thích phạm vi của KL, còn một phép đo hữu hạn cần uncertainty và coverage của chính nó.

# kl-trust-geometry
## Vì sao một KL ball khác một Euclidean ball?

Cho PMF p có mọi tọa độ dương trên alphabet hữu hạn. Xét q=p+Δ với tổng Δ_i bằng không và Δ đủ nhỏ để q vẫn dương. Expand −log(1+Δ_i/p_i) quanh zero trong D(p||q). Hạng tuyến tính là −sum Δ_i nên triệt tiêu. Hạng bậc hai còn lại cho công thức dưới đây; phần dư là bậc cao hơn khi giữ p trong interior và cho Δ tiến zero. Đảo chiều KL có cùng hạng bậc hai, dù hai scalar khác nhau ở bước hữu hạn.

$$D(p\Vert p+\Delta)=\frac12\sum_i\frac{\Delta_i^2}{p_i}+o(\|\Delta\|^2),\qquad\sum_i\Delta_i=0.$$

Cùng một dịch chuyển probability có cost cục bộ lớn hơn ở tọa độ hiếm vì mẫu số p_i nhỏ. Tuy nhiên đây là khai triển quanh một p dương cố định, không phải uniform approximation sát mọi boundary. Nếu Δ_i không nhỏ so với p_i, công thức bậc hai có thể sai đáng kể. Một step đưa q ra khỏi simplex hoàn toàn không còn là probability update hợp lệ. Cần kiểm exact KL khi quyết định chấp nhận một bước hữu hạn.

## Fisher qua score và qua logits

Cho family p_θ trơn, common support và đủ điều kiện đổi đạo hàm với tổng/kỳ vọng. Score s_θ(x)=∇_θ log p_θ(x) có mean zero. Hessian theo tham số mới của KL tại hai laws trùng nhau bằng Fisher F=E[s sᵀ]. Vì vậy KL gần θ có quadratic form ΔθᵀFΔθ/2. Trong finite categorical softmax, các điều kiện này dễ thấy khi logits hữu hạn; family có support phụ thuộc θ cần được xét lại, không áp dụng công thức một cách máy móc.

$$F(\theta)=\mathbb E_{x\sim p_\theta}[s_\theta(x)s_\theta(x)^\top],\qquad D(p_\theta\Vert p_{\theta+v})=\tfrac12v^\top F(\theta)v+o(\|v\|^2).$$

Nếu θ chính là vector logits z của categorical distribution thì score cho token i là e_i−p và F_z=diag(p)−ppᵀ. Ma trận này singular: cộng cùng một hằng số vào mọi logits không đổi softmax. Vì vậy không được viết inverse thông thường cho toàn bộ logit matrix. Có thể cố định một logit làm mốc, dùng tọa độ độc lập, hoặc pseudoinverse trên không gian phù hợp. Với neural parameters còn có thể có các directions dư thừa khác ngoài gauge này.

Fisher là geometry của distribution family và conditioning đã chọn. Trong policy học từ nhiều states, cần ghi rõ state weights khi lấy average Fisher. Ma trận Hessian của training loss nói chung không đồng nhất Fisher ở mọi điểm. Empirical outer products từ ít samples, analytic conditional Fisher và Hessian của exact KL là các cách xây dựng có assumptions và sai số riêng; gọi tất cả bằng cùng một tên có thể che mất khác biệt.

## Tự tính một Bernoulli ở hai hệ tọa độ

Gọi u là probability của action1; Fisher theo u bằng 1/[u(1−u)]. Nếu dùng một logit z với u=sigmoid(z), Fisher theo z bằng u(1−u). Tại u=1/4, hai giá trị là 16/3 và 3/16. Gradient của expected reward J(u)=u là g_u=1; gradient theo z là g_z=3/16. Natural directions lần lượt F_u⁻¹g_u=3/16 và F_z⁻¹g_z=1. Đổi direction thứ hai sang probability qua du/dz=3/16 cho cùng local distribution displacement.

Trong khi đó, ordinary gradient ascent với cùng learning rate số học ở hai tọa độ không cho cùng probability displacement. Natural gradient giải quyết sự phụ thuộc tọa độ ở mức vi phân; một Euler step hữu hạn vẫn phụ thuộc discretization và curvature. Không được suy rằng mọi optimizer dùng Fisher xấp xỉ sẽ cho cùng checkpoint hoặc invariant với mọi đổi parametrization ở learning rate lớn.

## Dẫn xuất natural step từ ràng buộc cục bộ

Linearize một objective cần maximize thành gᵀv, và thay KL constraint bằng vᵀFv/2≤δ. Với F positive definite trong các tọa độ độc lập và g khác zero, Lagrange stationarity cho v tỷ lệ F⁻¹g. Chọn scale để đạt boundary cho nghiệm dưới đây. Nếu đang minimize loss, dùng negative gradient. Nếu F singular, cần bài toán trên subspace nhận dạng được và kiểm g có thuộc range phù hợp hay không; công thức inverse không tự có nghĩa.

$$v^*=\sqrt{\frac{2\delta}{g^\top F^{-1}g}}\,F^{-1}g.$$

Nghiệm này giải bài toán linear/quadratic xấp xỉ tại một điểm. Exact objective có thể giảm sau step lớn và exact KL có thể vượt δ. [TRPO](https://arxiv.org/html/1502.05477v5) dùng search direction từ xấp xỉ và line search kiểm surrogate cùng nonlinear KL. Paper phân biệt maximum-state constraint trong lập luận lý thuyết với practical average-state constraint. Average nhỏ có thể che một state hiếm bị đổi mạnh; đây là lý do cần đọc state weighting trong mỗi guarantee.

## Moving old policy và fixed reference

Có một nghiệm khác tính exact trong probability space: maximize sum_i p_i r_i−βD(p||q) với q cố định, β dương, finite rewards và p bị giới hạn trong support q. Dùng multiplier cho sum p=1 cho p_i*=q_i exp(r_i/β)/Z. Nếu q là policy ở vòng trước và r là local signal cố định của vòng này, đây là dạng multiplicative/mirror update. Nếu q là SFT reference cố định qua cả quá trình, KL là regularizer tới một anchor dài hạn. Hai choices có cùng algebra nhưng trajectory khác nhau.

Không suy fixed β tương đương fixed KL radius. Radius thực đạt phụ thuộc q, reward differences và model constraints. Cộng cùng một constant vào mọi rewards không đổi p*, còn nhân reward scale lên khi giữ β làm update mạnh hơn. Family neural bị hạn chế có thể không biểu diễn được p*. [HF3](lesson:hf-objective) dẫn xuất nghiệm anchor; [PG1](lesson:pg-surrogate) tách local surrogate khỏi full return.

## Gắn geometry với dashboard và optimizer

PPO clipping của sampled action ratios không cưỡng chế mọi token ratio hay mọi state KL nằm trong một ball. Early stopping theo measured KL cũng cần đúng direction, sampling law và uncertainty. Khi dùng damping F+λI để giải số, ta đã thêm Euclidean term trong parametrization hiện tại; đó là một lựa chọn ổn định số có tác động tới direction, không phải identity giữ nguyên bài toán Fisher gốc.

Một update card hữu ích ghi old checkpoint, reference checkpoint, population của states, direction của KL, token/sequence reduction, δ hoặc β, approximation và acceptance rule. So predicted quadratic KL với exact conditional KL trên cùng fixed states để đánh giá local approximation. Sau đó mới xem task improvement và drift trên held-out states. Geometry mô tả một cơ chế của update; nó không thay thế kiểm tra chất lượng dữ liệu, reward hay kết quả học.

# kl-estimation-audit
## Một expectation đúng vẫn có thể khó đo

Đặt D(p||q)=E_p[log p(X)−log q(X)] trên finite common support. Với samples độc lập đúng từ p, average log-ratios là unbiased nếu expectation tồn tại. Điều đó nói về trung bình qua mọi lần lấy mẫu, không nói mỗi batch gần true KL. Một contribution hiếm nhưng rất lớn có thể quyết định expectation, trong khi phần lớn batches không quan sát nó. Trước khi nhìn dashboard, cần hỏi sample size, law, tails và uncertainty thuộc đại lượng nào.

Xét hai outcomes: rare R và common C. Cho p(R)=0,001, log q(R)=−1000 và q(C)=1−exp(−1000). Trong số học thật q(R) dương; đừng tạo nó bằng float rồi kết luận bằng zero khi bị underflow. Rare log-ratio bằng log(0,001)+1000, xấp xỉ 993,092245. Weighted contribution là khoảng 0,993092245 nat. Common log-ratio gần log(0,999)=−0,001000500, weighted contribution khoảng −0,000999500. True KL gần 0,992092745 nat.

Với n=100 draws, xác suất không thấy R là 0,999¹⁰⁰, khoảng 0,904792. Trong hơn 90% batches, sample mean k1 chỉ gần −0,001000500 dù true KL gần một nat. Các batches hiếm gặp R bù lại mean âm của nhiều batches khác. Sampled k1 âm hoàn toàn tương thích với KL không âm; nonnegativity của expectation không phải nonnegativity của từng log-ratio. Trước khi dùng một con số âm để chẩn đoán lỗi, hãy kiểm quantity và sampling contract.

## Nonnegative estimator cũng cần support

Đặt r=q(X)/p(X) với X~p. Khi p và q có cùng positive support, E_p[r−1]=0; do đó k3=r−1−log r có cùng expectation với KL(p||q). Bất đẳng thức log r≤r−1 cho k3 không âm tại từng sample. Để tính ổn định quanh r=1, đặt d=log q−log p và dùng expm1(d)−d. Điều này xử lý cancellation gần zero, không giải quyết overflow khi d quá lớn hoặc tail variance chưa được kiểm soát.

$$k_1=-\log r,\qquad k_3=r-1-\log r,\qquad\mathbb E_p[k_3]=D(p\Vert q)\quad\text{nếu }\sum_{x:p(x)>0}q(x)=1.$$

Nếu q còn mass ngoài support của p thì E_p[r]=q(support p)<1. Khi KL hữu hạn, E_p[k3]=KL(p||q)−q(outside support p). Ví dụ p=(1;0), q=(1/2;1/2): KL bằng ln2 nhưng k3 luôn bằng ln2−1/2. Các observations đều không âm và lặp bao nhiêu lần cũng hội tụ về quantity lệch ấy. Điều kiện p≪q đủ cho finite KL ở ví dụ này nhưng chưa đủ cho identity của k3; cần thêm coverage theo chiều còn lại.

Unbiasedness của values chưa cấp unbiasedness cho autograd trên frozen samples. [PG4](lesson:pg-kl-gradients) suy gradient paths và control variates; [OD1](lesson:od-sequence-gradients) thêm occupancy derivative trên chuỗi. Trong bài này, p và q được xem như laws cố định để audit phép đo. Khi dùng cùng statistic làm penalty trainable, phải viết lại objective và các derivative paths cần giữ.

## Zero thực, zero do dữ liệu và zero do số học

Có ba tình huống dễ bị nhập nhằng. Model có hard mask tạo probability zero thực: support theorem áp dụng và có thể làm KL vô hạn. Finite corpus không có observation của một event: empirical count zero chưa chứng minh true probability zero. Cuối cùng, exponentiating log-prob rất âm có thể underflow về zero trong máy dù mathematical probability vẫn dương. Ba lỗi cần ba cách xử lý khác nhau; thêm một epsilon vào denominator không giải thích được nguyên nhân.

Nếu dùng additive smoothing, hãy định nghĩa PMFs mới và normalization của chúng. KL giữa smoothed distributions là objective riêng; thay epsilon sẽ thay kết quả. Clip log-ratio để chặn outliers cũng tạo estimator bias đối với original KL. Có thể chấp nhận một robust diagnostic nhưng cần báo threshold, clipped fraction và unclipped evidence khi đo được. Tăng precision có thể giúp số học, không bổ sung observations còn thiếu trong corpus.

## Full-vocabulary sum giảm một tầng randomness

Tại fixed prefix, đủ full logits của hai models và matched vocabulary cho phép tính exact conditional action KL bằng sum. Đây là tích phân theo action law thay cho draw một action. Prefixes, prompts và model versions vẫn có thể sampled; exactness ở tầng trong không biến dataset mean thành exact population KL. Nếu states do behavior khác p sinh, đổi action sum không sửa outer state weighting. [IT8](lesson:it-sequences) ghi chain-rule weights, [KD2](lesson:kd-estimators) tách local loss và full-sequence gradient.

Với responses có length khác nhau, token mean và sequence-sum mean trả lời hai câu hỏi khác nhau. Nếu đã bỏ EOS hoặc truncate theo limit, ghi stop convention; đừng gọi arbitrary token mean là exact sequence KL. Confidence interval dựa trên independent tokens thường quá lạc quan khi nhiều tokens cùng response hoặc nhiều responses cùng prompt. Chọn independent sampling unit phù hợp và resample theo clusters; estimator mean và uncertainty phải cùng target population.

## Một measurement card có thể kiểm toán

Ghi explicit first law và second law bằng tên checkpoints cùng actual sampler, support rules, temperature, log base và reduction. Lưu số prompts, số sequences, token counts, length distribution, missing teacher probabilities và top-k/tail policy. Báo sample mean cùng phân tán, quantiles, extreme contributions và share mass hoặc rows bị clip. Với rare-event fixture, khoảng tin cậy ngây thơ từ batch toàn common có sample variance zero nhưng không phản ánh risk bỏ sót rare contributions.

Không thể cấp distribution-free upper certificate cho arbitrary KL chỉ từ “không thấy event hiếm” nếu không có assumptions về likelihood ratios hoặc tails. Có thể dùng exact finite-space oracle, bounded-ratio assumptions, chủ động query rare events hoặc thêm independent audit samples; mỗi cách phải nêu điều kiện và chi phí. Ví dụ ở bài được tính từ laws đã biết, không phải kết quả chạy một model. Mục tiêu là biết phép đo xác nhận điều gì trước khi dùng nó để chọn β, dừng training hay khẳng định student đã khớp teacher.
