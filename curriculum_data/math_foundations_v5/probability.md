# pb-events
## Xác suất bắt đầu từ sample space và biến cố

[F1](lesson:g1-prob) dùng kỳ vọng để đi nhanh tới Monte Carlo. Bài này lùi một bước: thí nghiệm ngẫu nhiên là gì, biến cố nào đang được hỏi, và điều kiện quan sát đã đổi tập khả năng ra sao? Một mô hình xác suất gồm sample space Ω, các biến cố có thể gán xác suất và luật P. Ta không cần measure theory đầy đủ để tính ví dụ hữu hạn, nhưng phải biết mình đang đặt probability trên đối tượng nào.

Tung hai đồng xu có thứ tự cho Ω={00,01,10,11}. Chỉ khi giả sử hai xu fair và độc lập mới có bốn outcomes cùng xác suất ¼. Biến cố “đúng một mặt 1” là {01,10}, xác suất ½. Nếu chỉ ghi số mặt 1, các giá trị 0,1,2 không đồng xác suất: chúng là ảnh của nhiều hay ít elementary outcomes, không phải ba khả năng phải chia đều.

## Random variable là ánh xạ, realization là giá trị

Biến ngẫu nhiên X:Ω→R gán số cho mỗi outcome. X có thể là số lần thành công, reward hoặc loss; observation x là một realization, không phải cả distribution. PMF p_X(x)=P(X=x) cộng thành 1. Support là nơi có mass dương trong ví dụ discrete này; nó quyết định những events nào có thể quan sát và các ratios nào được định nghĩa.

Từ joint PMF p(x,y), marginal p_X(x)=Σ_y p(x,y). Đó là cộng qua biến chưa quan sát, không phải thay nó bằng mean hoặc argmax. Với conditional p(y|x), p(x,y)=p_X(x)p(y|x) khi conditional được định nghĩa. Chain rule cho sequence không đòi independence: nó phân rã joint distribution bằng các conditionals đúng. Giả định Markov hoặc bỏ history là thêm một modeling assumption.

## Điều kiện là hạn chế và chuẩn hóa lại

P(A|B)=P(A∩B)/P(B) cần P(B)>0. Trong ví dụ hai xu, biết có ít nhất một mặt 1 giữ outcomes {01,10,11}; nếu cả ba còn cùng mass, P(hai mặt 1|ít nhất một)=1/3. Nhưng biết “xu thứ nhất là 1” chỉ giữ {10,11}, kết quả thành 1/2. Hai mô tả thông tin khác nhau không được dùng chung denominator vì nghe gần giống.

Một observation protocol cũng có thể chọn outcomes không đều. Người chỉ nói một mặt xu sau khi nhìn cả hai có thể áp một selection rule khác việc chọn ngẫu nhiên một xu rồi báo. Muốn giải puzzle hoặc phân tích preference dataset, hãy nêu thông tin được sinh và được giữ lại thế nào; conditioning trên dữ liệu được chọn không tự tương đương sampling từ quần thể ban đầu.

## Bayes và base rate bằng một bảng đếm

Xét một nhãn hiếm A có prevalence 1%. Một detector báo dương với probability 0,9 khi A đúng và 0,1 khi A sai. Trong 1000 trường hợp theo expected counts, có 10 A, detector cho 9 true positives; trong 990 non-A có 99 false positives. P(A|+)=9/(9+99)=1/12≈8,33%, không phải 90%. Đây là một toy detector model, không là hướng dẫn quyết định thực tế.

$$P(A\mid +)=\frac{P(+\mid A)P(A)}{P(+\mid A)P(A)+P(+\mid A^c)P(A^c)}$$

Likelihood P(+|A) và posterior P(A|+) là hai hướng khác nhau. Posterior odds bằng prior odds nhân likelihood ratio khi denominators dương. Đổi prevalence hoặc selection protocol sẽ đổi posterior dù conditional detector rates giữ nguyên. Trong RLVR/RM, một scorer tốt theo một mixture chưa được bảo đảm precision tương tự trên mixture do policy mới tạo ra.

## Independence không phải loại trừ nhau

A và B độc lập khi P(A∩B)=P(A)P(B); mutually exclusive nghĩa giao rỗng. Hai biến cố rời nhau có xác suất dương không độc lập vì giao bằng 0 nhưng tích dương. Với random variables discrete, independence cần joint factorize ở mọi pair values, không chỉ một conditional hoặc một moment tình cờ khớp.

Uncorrelated yếu hơn independent khi covariance tồn tại. Cho X đều trên {−1,0,1}, Y=X²: E[X]=0, E[XY]=E[X³]=0 nên Cov(X,Y)=0. Nhưng biết X=0 cho Y=0 chắc chắn, còn P(Y=0)=1/3. Phụ thuộc có thể là nonlinear mà covariance không thấy. Ngoại lệ quan trọng: trong một jointly Gaussian distribution, zero cross-covariance suy independence; chỉ hai marginals Gaussian riêng lẻ chưa đủ.

## Conditional independence có thể đổi sau marginalization

Cho latent Z fair trên {0,1}, và X=Z, Y=Z. Với mỗi Z cố định, X,Y là constants nên conditionally independent; khi bỏ Z, chúng luôn bằng nhau và phụ thuộc. Một nguyên nhân chung có thể tạo correlation dù cơ chế sampling conditionally factorize. Khi gộp prompts có độ khó khác nhau, tương tự có thể xuất hiện dependence giữa outcomes qua prompt identity.

Chiều ngược cũng có thể sai. Tung hai fair independent bits X,Y rồi chỉ giữ samples có X=Y. Trong tập được chọn, biết X xác định Y; conditioning đã tạo dependence. Bởi vậy không suy X⊥Y|Z từ X⊥Y hoặc ngược lại nếu chưa kiểm joint model. Selection/filtering trong training data có thể thay quan hệ dù bản thân sampling ban đầu độc lập.

## Likelihood, evidence và normalization

Likelihood L(θ;x)=p_θ(x) là một function của θ với observed x cố định; nó không bắt buộc integrate thành 1 theo θ. Posterior phải nhân prior rồi chuẩn hóa bằng evidence. Với ordered Bernoulli data một success và một failure, likelihood θ(1−θ) có integral trên [0,1] bằng 1/6, chưa là posterior density; với uniform prior, posterior density là 6θ(1−θ).

Log chuyển tích các positive probabilities thành tổng; log0=−∞ báo impossible event theo model. Một epsilon thêm vào probabilities hoặc lọc unsupported observations có thể đổi objective, không chỉ sửa numerical display. Lab chỉ enumerate finite joints, Bayes và dependence examples, không gọi scorer thật. Artifact cần outcome space, labels, joint/marginal/conditional, selection process, support và câu hỏi đang tính; đó là nền cho PB2/PB3 và mọi importance ratio.

# pb-moments
## Kỳ vọng tồn tại trước khi ta ước lượng nó

Kỳ vọng E[g(X)] là tổng hoặc tích phân của g theo distribution của X; không nhất thiết bằng g(E[X]). Với X=±1 đều nhau, E[X]=0 nhưng E[X²]=1. Tính tuyến tính không đòi independence, song cần các kỳ vọng hữu hạn thích hợp để không viết ∞−∞. Một Cauchy distribution không có mean hữu hạn; trung bình nhiều draws không tự làm nó thỏa định lý LLN iid cần integrability.

Moment thứ hai cho variance và covariance. Var(X)=E[X²]−E[X]² khi second moment hữu hạn; covariance Cov(X,Y)=E[(X−μ_X)(Y−μ_Y)]. Standard deviation cùng units với X, variance mang units bình phương. Correlation chuẩn hóa covariance bằng tích SD khi hai SD dương; nó không định nghĩa theo công thức đó cho biến constant và không đo mọi nonlinear dependence.

## Vector moments nối về PSD

Với vector X, covariance Σ=E[(X−μ)(X−μ)ᵀ]. Affine transform Y=AX+b có mean Aμ+b và covariance AΣAᵀ; bias constant không tạo variance. Với mọi v, vᵀΣv=Var(vᵀX)≥0 nên Σ PSD. Không suy từng entry phải dương. Hai features có thể negatively correlated, và một exact linear relation làm covariance singular.

Cho hai scalar variables có variance 1 và covariance ρ, Var((X+Y)/2)=(1+ρ)/2. Khi X=Y, ρ=1 nên average không giảm variance. Khi Y=−X và means 0, ρ=−1 nên average luôn 0. Dependence vì vậy có thể làm average nhiễu hơn hoặc ít nhiễu hơn mốc independent, không luôn làm effective sample size thấp đi. Công thức iid không được áp chỉ vì trong tensor có hai rows.

## Conditional expectation là dự đoán theo thông tin

m(Z)=E[Y|Z] là random variable phụ thuộc Z; với Z=z cụ thể, m(z) là một số. Tower law E[E[Y|Z]]=E[Y] tính mean bằng cách chia nhóm rồi gộp lại. Lấy mean không trọng số của các group means chỉ đúng cho group weights tương ứng; oversample prompts khó hoặc lọc responses là thay mixture nếu không điều chỉnh.

Ví dụ Z fair chọn nhóm easy hoặc hard, Y|easy là Bernoulli(0,8), Y|hard là Bernoulli(0,2). Overall mean bằng 0,5. Conditional variances đều 0,16; variance của conditional means bằng 0,09. Law of total variance cho Var(Y)=0,16+0,09=0,25. Giữa-prompt heterogeneity và trong-prompt decoding noise là hai thành phần có định nghĩa theo Z, không tự đồng nhất với mọi cách dùng từ epistemic/aleatoric.

$$\operatorname{Var}(Y)=\mathbb E[\operatorname{Var}(Y\mid Z)]+\operatorname{Var}(\mathbb E[Y\mid Z])$$

Với squared-error prediction và finite second moments, m(Z) tối ưu E[(Y−h(Z))²] trong các functions h phù hợp. Viết Y−h=(Y−m)+(m−h); cross term bằng 0 vì E[Y−m|Z]=0. Do đó risk tách thành irreducible conditional variance cộng E[(m−h)²]. Đây là projection trong không gian random variables, nối với LA2, không là bảo đảm một neural critic đã học đúng m.

## Estimator, bias, variance và MSE

Estimator là function của random dataset; sau khi quan sát, estimate là một giá trị. Bias=E[μ̂]−μ xét qua repetitions theo data protocol, khác error của một run. MSE=E[(μ̂−μ)²]=Var(μ̂)+Bias² khi moments hữu hạn. Unbiased estimator vẫn có thể có MSE lớn. Clipping/regularization có thể đổi bias–variance trade-off; cần tính theo estimator thật thay vì dùng tên thuật toán như một guarantee.

Cho iid Bernoulli(p), sample mean không thiên lệch và variance p(1−p)/n. Sample variance dùng denominator n−1 là unbiased cho population variance khi n>1 và samples iid finite-second-moment; denominator n là estimator khác. Với correlated samples, câu chứng minh n−1 đó không tự giữ. Việc cần estimate mean, variance hay uncertainty của estimator phải được tách trước khi chọn một `.std()` option.

Một finite toy làm rõ vì sao bias nhỏ có thể thắng về MSE. Với một Bernoulli observation và true p=0,5, estimator chính X không thiên lệch nhưng MSE=0,25. Estimator constant 0,4 có bias −0,1, variance 0 và MSE=0,01 tại p này. Điều đó không chứng minh constant ấy tốt cho mọi p hoặc ta biết p trước khi estimate; nó chỉ bác bỏ kết luận “unbiased luôn tốt hơn” và nhắc rằng risk comparison phụ thuộc parameter/model class.

## LLN, CLT và standard error khác nhau

LLN iid với E|X|<∞ cho sample mean hội tụ về mean theo các dạng chuẩn; nó không cho finite-n error bar hoặc rate chung. CLT iid finite variance σ²>0 cho √n(X̄−μ)/σ hội tụ theo distribution về standard Normal. Không phải X tự Gaussian hoặc sample mean có distribution chính xác Gaussian với mọi n. Nếu X đã Normal iid, sample mean mới có Normal distribution chính xác ở finite n.

Standard error σ/√n là SD của sample mean trong setting iid finite variance; confidence interval cần thêm distributional approximation hoặc finite-sample bound/procedure. Một frequentist 95% interval mô tả coverage qua repeated datasets, không tự gán posterior probability 95% cho fixed parameter sau khi thấy một interval. Bayesian credible interval cần posterior và prior/model riêng; M1/F1 đã có Beta–Binomial example.

## Importance sampling cũng là một estimator cụ thể

Để estimate μ=E_p[f(X)] từ iid q draws, ordinary IS dùng mean của w(X)f(X), w=p/q, với support và integrability phù hợp. Unbiasedness không bảo đảm finite variance. Cho p(1)=0,9,q(1)=0,5,f(x)=x: weighted outcome là 1,8 hoặc 0, mean 0,9 nhưng variance 0,81; sample trực tiếp p cho variance 0,09. Support đúng vẫn có thể rất nhiễu.

Self-normalized IS dùng Σwf/Σw và thường biased ở finite n. Trong ví dụ trên với n=1, nó bằng chính X nên expectation dưới q là 0,5, không phải 0,9. Weight ESS=(Σw)²/Σw² là concentration diagnostic, chưa là số independent observations thật cho mọi f; serial-dependence ESS là khái niệm khác. Lab tính exact finite moments, không mô phỏng random draws. Artifact cần estimand, sampling unit, dependence, moments, estimator và uncertainty procedure trước khi báo “thêm mẫu”.

# pb-density
## Probability mass, density và CDF

PB1 dùng discrete PMFs; bây giờ xét continuous variables. Với X absolutely continuous, PDF f_X không phải point probability: P(a<X≤b)=∫ₐᵇf_X(x)dx và P(X=x)=0. Mật độ có thể lớn hơn 1: Uniform(0,½) có density 2 trong khoảng nhưng total integral bằng 1. Units của density là nghịch đảo units của X; đổi đơn vị đo sẽ đổi con số density mà không đổi xác suất cùng physical event.

CDF F_X(t)=P(X≤t) áp dụng cho mọi real random variable, kể cả discrete hoặc mixed. Với absolutely continuous distribution, F là integral của density và F′=f gần như khắp nơi. Distribution có atom ở 0 với mass ½ cộng nửa Uniform(0,1) có jump ½ trong CDF; một ordinary PDF integral đơn độc không mô tả atom đó. Đừng chia mass cho density như chúng cùng reference measure.

## Conditional densities không chia cho point probability 0

Với joint density f_XY và marginal f_X(x)>0, conditional density f_Y|X(y|x)=f_XY(x,y)/f_X(x) là density ratio. Nó không dùng P(X=x) làm denominator vì point event ấy có probability 0 trong continuous model. Formal conditional distributions có scope theo almost-everywhere definitions; ở mức bài học, dùng các densities regular và nêu nơi denominator dương.

Nếu X,Y jointly Normal thì zero cross-covariance cho independence, nhưng điều này là property của joint family, không là general covariance rule. Multivariate Gaussian với covariance positive definite có full-dimensional density; covariance singular tập trung trên một lower-dimensional affine subspace, không có cùng ordinary full-dimensional density formula dùng inverse/determinant. LA1/LA3 giúp nhận dạng tình huống ấy trước khi thêm jitter rồi gọi model không đổi.

## Đổi biến một chiều bằng bảo toàn mass

Cho Y=g(X), g là bijection khả vi với inverse khả vi trong miền đang xét, derivative khác 0. Một khoảng dy tương ứng dx≈|(g⁻¹)′(y)|dy, nên f_Y(y)=f_X(g⁻¹(y))|(g⁻¹)′(y)|. Dấu absolute quan trọng khi mapping giảm. Jacobian correction bảo toàn probability mass; không phải một regularizer tùy chọn.

Ví dụ X~Uniform(0,1), Y=2X+1. Y nằm trong (1,3), density ½. Event 1<Y<2 tương ứng 0<X<½, probability ½ ở cả hai descriptions. Nếu quên factor ½ và giữ density 1 trên (1,3), tổng mass thành 2. Với Z=1−X, derivative âm nhưng density vẫn dương nhờ absolute value.

$$f_Y(y)=f_X(g^{-1}(y))\left|\frac{d}{dy}g^{-1}(y)\right|$$

Nếu transformation không one-to-one, cộng contributions từ các inverse branches khi điều kiện áp dụng. Với X~Uniform(−1,1), Y=X², trong 0<y<1 có hai roots ±√y; mỗi branch đóng 1/(4√y), tổng density 1/(2√y). Density tiến vô hạn gần 0 nhưng integral vẫn hữu hạn bằng 1. Không đánh đồng “density lớn” với một atom tại 0 hoặc probability lớn hơn 1.

Một transformation quan trọng trong continuous-action RL là A=tanh(Z). Trên interior (−1,1), inverse là atanh, derivative forward là 1−tanh²Z, nên log-density của action bằng log-density Z trừ log(1−A²). Near-boundary numerical evaluation cần cách tính ổn định; clipping action rồi dùng density của unclipped bijection có thể đổi distribution vì clipping không invertible. Đây là lý do một correction không được bỏ chỉ vì sampler vẫn sinh actions trong đúng khoảng.

## Jacobian nhiều chiều và Gaussian affine transforms

Với smooth bijection cùng dimension, f_Y(y)=f_X(g⁻¹(y))|det J_g⁻¹(y)|. Determinant là local volume scaling; không phải trace hoặc norm của Jacobian. Với Y=AX+b và invertible square A, correction là 1/|det A|. Nếu A giảm rank/dimension, công thức inverse determinant này không dùng được; distribution có thể nằm trên subspace hoặc cần marginalization khác.

Cho ε~N(0,I), X=μ+Lε thì mean μ và covariance LLᵀ, nối công thức moment PB2 với sampling. Nếu L invertible, log-density cần trừ log|det L|. Cholesky là một cách chọn L cho positive definite covariance, không là unique factor; orthogonal transforms của standard Gaussian cũng tạo alternative factors. Chỉ scale variance mà giữ density cũ làm likelihood/entropy objective sai dù samples có shape đúng.

## Inverse CDF và sampling distribution

Với U uniform trên (0,1), generalized inverse F⁻¹(u)=inf{x:F(x)≥u} tạo distribution có CDF F dưới các conventions chuẩn. Với Exponential rate λ>0, X=−log(1−U)/λ có CDF 1−exp(−λx) cho x≥0. Đây là chuyển randomness sang fixed uniform base; CA3 sẽ hỏi điều kiện để đạo hàm kỳ vọng qua transform hợp lệ.

Sampling transformation và differentiable estimator là hai câu hỏi khác nhau. Discrete inverse-CDF categorical sampling cũng tạo đúng distribution nhưng thay đổi parameters thường tạo step function theo cùng U. Pathwise derivative bằng 0 gần như mọi fixed-U points không tự cho gradient của expectation bằng 0; boundary motion có thể mang toàn bộ thay đổi. Đó là lý do cần score-function hoặc phương pháp khác, không chỉ “có một sampler viết bằng code”.

## Entropy liên tục phụ thuộc coordinates

Differential entropy h(X)=−∫f logf, khi tồn tại, có thể âm và thay dưới đổi units. Với Y=aX+b,a khác 0, h(Y)=h(X)+log|a|. Uniform(0,½) có h=−log2. Ngược lại discrete Shannon entropy không âm; hai quantities không được dùng chung intuition “số bit của một exact real value” mà bỏ precision/reference measure.

KL giữa hai densities cùng reference measure được giữ qua cùng một smooth bijection vì Jacobians triệt tiêu trong density ratio; entropy riêng từng distribution không có invariance ấy. Lab dùng analytic density/CDF/change-of-variable fixtures và supplied inputs, không random sampling hoặc SAC training. Artifact cần mass/density/CDF, units, support, invertibility/branches, Jacobian và event thật đang so; probability của event là thứ cần bảo toàn.
