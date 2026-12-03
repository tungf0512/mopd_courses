# it-continuous
## Density và probability không cùng đơn vị
Một absolutely continuous variable X có density f(x) theo một reference measure, thường là Lebesgue measure trên tọa độ đã chọn. Probability của event A là tích phân f trên A; density tại một điểm có thể lớn hơn1 và không phải probability của exact point ấy. Với Uniform(0,1/2),density bằng2 trên interval nhưng tổng probability vẫn1.

Differential entropy h(X)=−∫f(x)log f(x)dx khi được định nghĩa. Toy uniform này có h=−ln2, âm. Điều đó không mâu thuẫn discrete entropy không âm: h là quantity phụ thuộc density/coordinates, không trực tiếp là expected number of bits để gửi một exact real number với infinite precision. Các expressions có tích phân phân kỳ hoặc dạng∞−∞ cần domain conditions riêng.

## Đổi đơn vị làm entropy đổi
Với Y=aX+b,a≠0,change of variable cho f_Y(y)=f_X((y−b)/a)/|a| và h(Y)=h(X)+log|a| khi expectations tồn tại. Đổi từ mét sang centimét làm a=100 nên entropy numerical tăng ln100,nếu cùng mô hình vật lý và reference-coordinate convention. Không có thêm uncertainty vật lý chỉ vì chọn một đơn vị nhỏ hơn.

Với smooth bijection Y=g(X),công thức tổng quát là h(Y)=h(X)+E log|det J_g(X)| dưới regularity/integrability phù hợp. Nếu g không injective,phải cộng các branches khi tính output density; công thức một Jacobian duy nhất không tự áp dụng. [PB3](lesson:pb-density) giải CDF,density transformations và singular cases ở mức nền tảng xác suất.

## Precision khôi phục liên hệ với coding
Quantize X vào bins có độ rộngΔ,đặt K_Δ là bin index. Khi density đủ regular và limit/integrability phù hợp,H(K_Δ)≈h(X)+log(1/Δ) trong một chiều khiΔ nhỏ. Đây là asymptotic relationship,không một identity đúng cho mọi density,bins hoặc precision. Term log(1/Δ) nói chi phí tăng khi yêu cầu độ phân giải tốt hơn.

Với Uniform(0,1/2) và bins aligned width1/8,có bốn bins đều nhau. H(K)=ln4,h(X)=−ln2 và h+ln8=ln4,chính xác trong toy này. Nếu nhân tọa độ với100 và nhân bin width tương ứng100,bin probabilities và H(K) giữ nguyên; differential entropy và precision term đổi bù nhau. Ghi units và precision giúp tránh so entropy các measurements không cùng contract.

## KL giữ được khi đổi cùng coordinates
Cho densities f,g theo cùng reference measure,với absolute continuity phù hợp,D(f||g)=∫f log(f/g). Áp cùng smooth bijection cho cả hai,Jacobian xuất hiện trong cả numerator và denominator nên triệt tiêu trong log-ratio; probability integration cũng được bảo toàn. Vì vậy KL invariant dưới cùng invertible change of coordinates trong setting này,dù từng differential entropy không invariant.

Nếu chỉ đổi coordinates của một distribution hoặc giữ density cũ sau khi scale samples,đó không còn cùng phép so sánh. Một many-to-one quantizer lại có thể giảm KL theo data processing: nó bỏ thông tin phân biệt hai distributions. Không nên gọi việc binning hoặc clipping là một invertible reparameterization rồi suy KL unchanged.

## Gaussian formula và assumptions
Với p=N(μ_p,σ_p²),q=N(μ_q,σ_q²),σ_p,σ_q>0,KL bằng log(σ_q/σ_p)+[σ_p²+(μ_p−μ_q)²]/(2σ_q²)−1/2. Có thể suy bằng expected squared residual E_p[(X−μ_q)²]=σ_p²+(μ_p−μ_q)²,không cần Monte Carlo. Dùng variance vào chỗ standard deviation trong log term hoặc denominator sẽ làm sai units.

Ví dụ p=N(0,1),q=N(1,4),tứcσ_q=2,cho D(p||q)=ln2−1/4≈0,443147 nat. Chiều ngược là2−ln2≈1,306853. Nhân cả biến với5 giữ hai values KL ấy,trong khi differential entropies đều tăng ln5. Nếu covariance singular,một Lebesgue density trên toàn ambient space có thể không tồn tại; phải xem supports và reference measures thật.

## Cross-entropy và Gaussian maximum entropy
Differential cross-entropy giữa f,g là−∫f logg theo cùng coordinates. Khi các terms hữu hạn,CE(f,g)=h(f)+D(f||g). Dưới cùng bijection,CE và h cùng nhận expected log-Jacobian theo f,nên phần chênh KL được giữ. CE liên tục âm cũng có thể hợp lệ vì densities có đơn vị,khác categorical probability loss.

Nếu f trên real line có mean μ,variance σ²>0 cố định và entropy tồn tại,so với Gaussian g=N(μ,σ²) cho D(f||g)=h(g)−h(f)≥0,khi các expectations tương thích. Gaussian maximize differential entropy dưới constraints ấy. Bỏ variance constraint thì không còn cùng theorem:scale một Gaussian ngày càng rộng làm entropy tăng không bị chặn. Constraint và reference measure là phần của phát biểu maximum entropy.

## Continuous và discrete không thể trộn tùy ý
Một point mass và một smooth Gaussian không có quan hệ probability như hai finite PMFs trên cùng set bins. Point mass tại0 không absolutely continuous đối với Gaussian vì Gaussian gán probability0 cho exact point0; chiều reverse cũng gặp vấn đề support measure. Không được thay Dirac bằng một Gaussian variance rất nhỏ rồi gọi giá trị KL numerical đó là exact divergence của point mass ban đầu.

Một continuous deterministic relation có thể làm mutual information vô hạn ngay cả khi marginal differential entropies hữu hạn. Vì vậy discrete bounds như I(X;Y)≤H(X) không được chuyển nguyên xi sang h(X) vốn có thể âm. Definition MI dưới dạng relative entropy của joint với product measures vẫn là điểm xuất phát phù hợp; [IT2](lesson:it-dependence) giữ các bài tính tay trong finite alphabet để tránh nhập nhằng này.

## Diễn giải report theo representation
Khi so entropy của continuous actions trong RL,hãy ghi action transform,bounds,units và density correction. Một tanh-squashed policy cần account Jacobian theo đúng distribution; temperature/variance change chưa là cùng operation sau squashing. [R11](lesson:rl-continuous) có bối cảnh SAC,nhưng differential entropy cao hơn không tự chứng minh exploration có ích hoặc reward cao hơn.

Lab của bài dùng analytic uniform/bin/Gaussian formulas và supplied parameters; không random sampling hoặc gọi distribution library. Reference chưa được thực thi trong cập nhật này. Hãy trình bày event probabilities,coordinate map,reference measure và precision trước khi diễn giải một entropy âm hoặc một KL invariant,thay vì chỉ so hai con số từ hai implementations khác nhau.

# it-sequences
## Chain rule của log-prob chưa đủ nếu bỏ distribution ngoài
Với finite horizon T và autoregressive distributions P,Q trên cùng token trajectories,Y=(Y1..YT),log[P(Y)/Q(Y)] bằng tổng các conditional log-ratios tại cùng realized prefixes. Lấy expectation dưới P cho sequence KL. Bước expectation phải theo P trajectories; một trung bình token KL dưới một prefix dataset khác là một objective khác,dù công thức bên trong cùng có chữ KL.

$$D(P\Vert Q)=\sum_{t=1}^{T}\mathbb E_{h_t\sim d_{P,t}}\left[D\big(P(\cdot\mid h_t)\Vert Q(\cdot\mid h_t)\big)\right]$$

Ở đây d_{P,t} là prefix distribution do P tạo tại time t,bao gồm prompt/termination conventions được cố định. Với entropy,tương tự H_P(Y)=Σ_t E_{dP,t}H(P(.|h_t)). Không cần token independence để dùng chain rule; dependence đã nằm trong conditional distributions. Dùng marginal entropy mỗi position rồi cộng nói chung đếm thừa thông tin.

## Một cây hai bước để kiểm mọi trọng số
Bước đầu P(A)=3/4,P(B)=1/4;còn Q(A)=Q(B)=1/2. Sau A,P chọn x/y đều nhau,Q chọn x/y với probabilities3/4 và1/4. Sau B,cả hai đều chọn x/y đều nhau. Sau hai bước có EOS probability1. P joint trên Ax,Ay,Bx,By là(3/8,3/8,1/8,1/8);Q joint là(3/8,1/8,1/4,1/4).

KL bước đầu là D((3/4,1/4)||(1/2,1/2))≈0,130812. Conditional KL sau A là D((1/2,1/2)||(3/4,1/4))≈0,143841;sau B bằng0. Sequence KL bằng0,130812+(3/4)×0,143841≈0,238693. Tính trực tiếp trên bốn joint outcomes cho cùng kết quả. Trọng số3/4 là probability đến prefix A dưới P,không phải số branch hoặc probability dưới Q.

## Đổi prefix distribution đổi quantity
Nếu average hai second-step KL với weights1/2,1/2,ta được khoảng0,071921 thay vì expected second-step contribution0,107881. Đây có thể là một diagnostic metric hợp lệ,nhưng không là term trong D(P||Q) của cây trên. Reverse sequence KL D(Q||P) lại cần prefixes theo Q và conditional KL direction tương ứng.

Forward token KL teacher||student tại student prefixes vẫn là một loss rõ nghĩa. Nó chỉ không tự bằng forward sequence KL teacher||student,vốn dùng teacher prefix occupancy. On-policy states và divergence direction vì thế là hai axes độc lập. [MR2](lesson:mr2),[KD1](lesson:kd-distributions) và [PG4](lesson:pg-kl-gradients) còn tách gradient qua sampler khỏi fixed-prefix matching.

## Conditional action sum và sampled token estimate
Tại prefix cố định,full-vocabulary conditional KL exact theo action nếu probabilities đầy đủ và đúng. Prefix ấy có thể vẫn là một random sample từ rollout distribution. Thay sum actions bằng sampled log-ratio thêm một lớp sampling nữa. Vì vậy full-vocab không có nghĩa full sequence expectation không còn noise,hoặc observed training metric đã là population KL.

Khi actions được sample từ behavior B khác P,muốn estimate P expectations phải xét support và weights,bao gồm cả trajectory/prefix distribution cần thiết. Lấy một action-level ratio tại observed prefixes không tự sửa prefix visitation mismatch. [SD8](lesson:sd-protocol) có missing-support counterexample; [KD2](lesson:kd-estimators) giải score/path derivatives và restricted losses.

## EOS và variable length phải được định nghĩa
Finite horizon làm các sums trên gọn và tránh điều kiện hội tụ. Với EOS sớm,có thể mở rộng trajectory bằng absorbing EOS/state với probabilities1 sau terminal event,miễn P,Q dùng cùng convention. Những deterministic trailing steps đóng góp0 vào log-ratio. Nếu chỉ bỏ EOS log-prob ở event tự nhiên đã sample,nói chung đã đổi sequence event được chấm.

Với completed strings không cap,cần proper termination và điều kiện summation/integrability để diễn giải infinite-horizon identities đúng. Length-capped prefix,timeout và natural EOS là output protocols khác,như [SD1](lesson:sd-sequences) đã minh họa. Tổng token KL không thể được so như same units nếu một system sample EOS còn system khác append nó như metadata ngoài sampler.

## Prompt và length reductions tạo population khác
Nếu cùng prompt distribution μ(x) cho P,Q,KL của joint prompt-response bằng E_μ D(P(.|x)||Q(.|x)). Nếu prompt marginals khác nhau,chain rule còn có prompt KL và conditioning weights phù hợp. Một metric chỉ đo trên prompt subset không tự ràng buộc model behavior trên toàn distribution khác.

Sum per-response KL,mean per-response KL và total-token mean là ba reductions có thể khác. Một long response có nhiều opportunities đóng góp cumulative divergence; chia tổng qua all tokens làm weighting phụ thuộc length. Mean của sequence-normalized means lại cho mỗi sequence trọng số bằng nhau. Không có denominator tốt nhất cho mọi câu hỏi,nhưng report phải chỉ rõ question và weighting.

## Chain entropy không đo correctness hoặc semantic diversity
Trong toy,H_P(Y)=H(3/4,1/4)+ln2≈1,255482 nat. Hai sampled paths có thể khác token nhưng cùng answer;semantic answer entropy phải gộp trajectories theo extractor trước khi tính. Một model có token entropy thấp vẫn có thể đúng hoặc sai;trong RL,mối quan hệ entropy/reward cần recipe và evaluation cụ thể chứ không suy từ chain rule.

## Entropy rate khác marginal entropy từng vị trí
Với stationary finite-alphabet process,có thể xét entropy rate lim_T H(Y1..YT)/T. Conditional entropies theo past nối vào rate qua chain rule và stationarity dưới setting chuẩn. Đây là uncertainty mới trung bình mỗi symbol khi biết lịch sử,không nhất thiết bằng entropy marginal của một symbol. Khi process hoặc generation protocol không stationary,không mặc định một single rate theorem mô tả mọi vị trí.

Toy chọn một fair bit B một lần rồi đặt Y_t=B cho mọi t. Mỗi marginal H(Y_t)=ln2,nhưng joint entropy của toàn prefix vẫn ln2 và per-symbol joint entropy là ln2/T→0. Lịch sử sau token đầu đã xác định tất cả phần còn lại. Ví dụ này cho thấy vì sao marginal histogram entropy cao không chứng minh sequence có nhiều thông tin mới hoặc decoder đang explore ở mỗi step.

Lab liệt kê joint probabilities và conditional contributions bằng finite formulas,không generate model trajectories hoặc chạy Monte Carlo. Reference chưa thực thi trong cập nhật này. Khi trình bày một KL dashboard,hãy trả lời distribution nào tạo prefixes,distribution nào tạo actions,EOS/cap nào được dùng và denominator nào quyết định con số cuối,trước khi gọi nó là sequence KL.

# it-measurement
## Bốn quantity dễ bị gọi cùng là entropy
Một next-token distribution p(.|h) cho categorical entropy H(p) có thể tính bằng sum trên vocabulary khi đủ probabilities. Một token đã sample cho surprisal−log p(a|h),là random estimate có expectation H(p) nếu a thật sự sample từ p. Một histogram qua nhiều samples cho plug-in entropy H(p_hat),là nonlinear estimator khác. Cuối cùng,entropy của distribution trung bình qua nhiều prefixes lại là một quantity khác nữa.

Biết tên function entropy chưa cho biết function đang nhận probabilities,logits,counts hay labels. Hãy nêu outcome space,log base,normalization,conditional context và weights trước khi so metrics. Finite-vocabulary exact sum theo actions cũng chưa loại statistical uncertainty về prompts/prefixes được sample hoặc distribution shift ở deployment.

## Plug-in entropy có bias ngay trong một toy nhỏ
Nếu counts từ n independent draws theo fixed finite p thì E[p_hat]=p. Entropy concave cho E[H(p_hat)]≤H(p). Điều này không nói mỗi realized estimate luôn nhỏ hơn entropy thật; một particular histogram vẫn có thể cao hơn. Nó cũng không áp nguyên dạng khi p thay đổi theo từng draw mà ta giả vờ cùng distribution.

Fair coin và n=2 cho histograms AA/AB/BA/BB,mỗi ordered sample pair probability1/4. Hai cases same-symbol cho plug-in entropy0,hai cases mixed cho1 bit. Expected plug-in entropy bằng1/2 bit,trong khi true entropy1 bit. Tăng sample size có thể giảm bias trong fixed-alphabet regime,nhưng alphabet lớn/sparse và selected model problems có thể khó hơn một correction đơn giản.

## Unseen outcomes và smoothing đổi câu hỏi
Empirical q_hat có probability0 cho unseen event không chứng minh event ấy impossible. D(p_hat||q_hat) có thể∞ chỉ vì hai finite datasets không overlap,hơn là vì population supports không overlap. Pseudocount smoothing giúp tránh some zero estimates nhưng định nghĩa estimator có prior/regularization;không phải numerical trick giữ nguyên exact KL của empirical distributions.

Có thể có estimator khác hoặc uncertainty intervals phù hợp với sampling setup. Không thêm epsilon tùy ý rồi báo là exact mathematical KL giữa distributions ban đầu. Một known model softmax có logits đầy đủ khác một unknown population chỉ có counts;đừng dùng lý luận sampling bias của histogram để giải thích sai một exact sum,nor coi full logits đảm bảo model calibrated với data thật.

## Entropy của mixture và average entropies
Hai prefixes có cùng weight1/2 và next-token distributions(1,0),(0,1). Mean conditional entropy bằng0,nhưng average distribution là(1/2,1/2) có entropy ln2. Gap bằng mutual information giữa prefix index và token trong declared mixture. Các individual next-token choices hoàn toàn deterministic;entropy ln2 của aggregate không chứng minh policy đang explore trong từng prefix.

Với ensemble cũng tương tự H(mean p_m)−mean H(p_m) đo member-token dependence dưới mixture setup. Đọc gap như epistemic uncertainty cần assumptions về ensemble;random-seed models không tự là exact posterior samples. [RM3](lesson:rm-uncertainty) có reward-model examples; [IT2](lesson:it-dependence) cho underlying MI identities. Cùng word entropy nhưng conditioning variables quyết định interpretation.

## Log-space giúp số học,không sửa support sai
Với finite logits z,log-softmax là z_i−logsumexp(z). Tính log của softmax đã underflow có thể tạo−∞ dù mathematical probability dương. Trừ max trong logsumexp tránh nhiều overflow cases;all-masked row hoặc invalid inputs vẫn cần policy riêng. Các hạng p_i log(p_i/q_i) với p_i=0 được xử lý theo convention,không để0×NaN làm hỏng sum.

Clipping probabilities,log-ratios hoặc renormalizing top-k thay quantity/estimator và có thể gradient. Float rounding có thể làm computed KL rất nhỏ âm gần equality;đó không là counterexample của Gibbs trong số thực. Cần báo dtype/tolerance và phân biệt roundoff với sai normalization hoặc argument direction. Không dùng tolerance để che một KL âm lớn do code sai.

## API direction và reduction phải khớp notation
Theo PyTorch2.15 KLDivLoss,input thường là log q,target là p;pointwise expression tương ứng p(logp−logq),tức D(p||q) sau sum classes. log_target=True đổi representation target,không đảo KL direction. API input/target order khác thứ tự p,q trong ký hiệu toán học;phải viết mapping trước khi gọi.

Default mean average mọi elements,khác batchmean=sum/all first-axis batch size. Với shape[B,T,V],batchmean vẫn sum time T rồi chia B,chưa là mean per valid token. Muốn metric masked-token mean,cần class sum rồi valid-position numerator/denominator rõ. CrossEntropyLoss có class-index/probability targets và weighted reductions riêng; [IT3](lesson:it-logloss) nêu valid targets/layout,không mặc định mọi API mean là cùng objective.

## Kiểm normalization trước khi diễn giải một số âm
Nếu đưa weights chưa normalized p=(0,2;0,2),q=(0,4;0,4) vào sum p_i log(p_i/q_i),kết quả là−0,4ln2. Đó không phải KL của hai probability distributions,vì masses lần lượt0,4 và0,8. Normalize từng vector sẽ cho hai uniforms và KL0,nhưng đã định nghĩa phép so sánh mới. Domain validation khác clamping output về0 để che lỗi. Generalized divergences cho finite measures cần định nghĩa riêng,chưa có mọi property của normalized-PMF KL một cách tự động.

## Một artifact đo lường có thể đọc lại
Ghi distribution/model version,base hay behavior policy,random variable/conditioning,log base,exact sum hay sample/histogram estimator,support treatment,masks và reduction. Nếu measure entropy trước/sau temperature hoặc top-p,hãy giữ cả hai definitions. Trong RL,entropy change còn phụ thuộc parameterization,update direction,optimizer và state visitation;không có theorem entropy phải giảm sau mọi reward-improving step.

Với fixed-state softmax p=softmax(z),một perturbation logits nhỏ Δz cho ΔH≈−Cov_p(logp,Δz). Khi p=(0,8;0,2),tăng logit đầu có first-order rate−0,16ln4,đổi sang tăng logit thứ hai cho rate dương tương ứng. Thay Δz bằng ηA chỉ hợp lệ khi update thực sự tạo displacement ấy,không với mọi policy gradient hoặc Adam step.

Lab liệt kê n=2 coin outcomes,mixture gap và reduction formulas trên supplied values,không chạy sampling library,statistical simulation hoặc training. Reference chưa thực thi trong cập nhật này. Mục tiêu là đọc được ý nghĩa,assumptions và giới hạn của một số entropy/CE/KL report,thay vì xem tên metric là chứng nhận rằng con số ấy đã đo đúng thứ ta quan tâm.
