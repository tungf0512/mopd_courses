# ca-limits
## Giới hạn mô tả hành vi lân cận, không chỉ giá trị tại điểm

[B7](lesson:b-calculus) đi thẳng tới gradient đa biến. Bài này xây nền một biến để các ký hiệu đạo hàm và tích phân không chỉ là rules thuộc lòng. Giới hạn limₓ→ₐf(x)=L hỏi giá trị f(x) tiến gần gì khi x gần a nhưng khác a; nó không tự yêu cầu f(a)=L hoặc f(a) tồn tại. Miền xác định và hướng tiếp cận là phần của câu hỏi.

Với f(x)=(x²−1)/(x−1), x khác 1, ta rút gọn thành x+1 nên limit tại 1 bằng 2, dù biểu thức ban đầu không định nghĩa tại đó. Hàm liên tục tại a cần f(a) được định nghĩa, limit tồn tại và bằng f(a). Ví dụ này có thể được mở rộng liên tục bằng cách đặt f(1)=2; việc thay giá trị tại một điểm không phải cùng việc đổi cả neighborhood.

## Tiếp cận từ trái và phải

Một two-sided limit tồn tại khi hai one-sided limits cùng tồn tại và bằng nhau. Hàm sign nhảy tại 0 có limits −1 và 1 nên không có two-sided limit. Với |x|, giá trị lại liên tục tại 0; ta sắp thấy đạo hàm vẫn không tồn tại ở đó. Continuity, differentiability và một convention mà software chọn là ba đối tượng khác nhau.

Ý nghĩa epsilon–delta là: với mọi tolerance ε>0 cho output, có một khoảng input δ>0 sao cho 0<|x−a|<δ kéo theo |f(x)−L|<ε. Không cần dùng epsilon–delta để giải mọi ví dụ, nhưng nó ngăn cách hiểu “thử vài điểm gần là chứng minh”. Một đồ thị hữu hạn hoặc finite-difference table không xét được mọi khoảng input nhỏ tùy ý.

## Đạo hàm là hệ số tuyến tính tốt nhất ở bậc nhất

f′(a)=limₕ→₀[f(a+h)−f(a)]/h, nếu limit finite tồn tại. Tương đương f(a+h)=f(a)+f′(a)h+o(h): remainder nhỏ hơn h theo tỷ lệ khi h→0. Với f(x)=x² tại a=3, quotient là 6+h nên f′(3)=6. Biến thiên thật tại h=0,1 là 0,61; linear prediction là 0,6 và sai số h²=0,01.

Derivative tại interior point suy continuity tại điểm đó; chiều ngược không đúng. Với f(x)=|x| tại 0, slope bên trái −1, bên phải 1. Với ReLU=max(0,x), slopes là 0 và 1. Một autograd system có thể chọn value theo convention tại kink, nhưng đó không làm classical derivative tồn tại. Đừng dùng central difference đúng tại kink như bằng chứng convention backward sai hoặc đúng.

$$f(a+h)=f(a)+f'(a)h+o(h),\qquad f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}h$$

## Product rule và chain rule theo biến được giữ cố định

Product rule là (uv)′=u′v+uv′; bỏ một nhánh là mất tác động thật. Chain rule cho (f∘g)′(x)=f′(g(x))g′(x), với các functions khả vi tại các điểm cần. Cho L(θ)=log(1+exp(2θ)), derivative bằng 2 sigmoid(2θ), không chỉ sigmoid. Đặt z=2θ rồi theo hai local sensitivities giúp tránh quên factor.

Derivative log x là 1/x trên x>0; derivative exp x là exp x. Các identities toán học vẫn cần numerical implementation ổn định: softplus(z)=max(z,0)+log(1+exp(−|z|)) tránh exp của z dương rất lớn. Viết lại công thức bằng max/abs không biến hàm softplus tổng thể thành nonsmooth tại 0; các pieces ghép cho cùng smooth function. Tách tính khả vi của function khỏi stability của cách tính.

## Definite integral là tích lũy có dấu

Tích phân ∫ₐᵇf(x)dx là giới hạn của các Riemann sums trong setting Riemann-integrable, chẳng hạn f continuous trên closed interval. Nó tích lũy các giá trị theo độ rộng dx, không là mean nếu chưa chia b−a và không luôn là diện tích dương. ∫₋₁¹x dx=0 vì hai phần có dấu triệt tiêu; ∫₋₁¹|x|dx=1 là tổng diện tích dương.

Đơn vị của integral là units(f) nhân units(x). Với density f_X, probability là integral trên event; với loss rate theo thời gian, integral là total accumulated loss theo mô hình ấy. Riemann sums là numerical approximations, không phải mọi finite grid đều exact. Ví dụ midpoint rule cho x² trên [0,1] với hai bins cho 5/16=0,3125, trong khi integral thật bằng 1/3.

## Fundamental theorem nối hai phép toán

Nếu f continuous trên [a,b], F(x)=∫ₐˣf(t)dt có F′(x)=f(x) trong interior. Nếu G là một antiderivative của f trên interval phù hợp, ∫ₐᵇf=G(b)−G(a). Vì vậy derivative của cumulative probability dưới regular density khôi phục PDF; đây là cầu nối tới PB3. Không dùng statement này để phủ mọi distributions có atoms hoặc mọi discontinuous integrands mà bỏ điều kiện.

Với F(x)=∫₀^(x²)t dt, F=x⁴/2 nên F′=2x³. Áp FTC rồi chain rule cũng cho integrand tại upper bound x² nhân derivative 2x. Nếu upper limit chỉ là x, derivative mới là x. Quên chain factor ở integration limit giống quên một nhánh của computational graph; CA3 sẽ thêm cả integrand phụ thuộc tham số và lower bound di động.

## Approximation và những phép đổi thứ tự cần chứng minh

Finite differences xấp xỉ derivative; midpoint sums xấp xỉ integral. Bước nhỏ giảm truncation error của hàm đủ trơn nhưng có thể tăng cancellation/rounding trong phép trừ gần nhau. Không có một h tối ưu chung cho mọi scales/dtypes/functions. Trong lab, các identities polynomial và kinks được trình bày trên fixtures nhỏ; chưa có kết quả numerical execution trong đợt này.

Cuối cùng, limit, derivative, integral và infinite sum không được đổi thứ tự tùy ý. “Mỗi sample path có derivative” chưa đủ để derivative của expectation bằng expectation của derivative. Artifact cần domain, continuity/differentiability, exact function, variable và approximation rule. Hãy nối lại từ một change nhỏ và một accumulation cụ thể trước khi đọc Jacobian/Hessian ở B7 hoặc policy-gradient identities ở CA3.

# ca-curvature
## Từ tangent tới độ cong

[B7](lesson:b-calculus) đã có partial/total derivatives, JVP/VJP và chain rule. Bài này hỏi những thông tin ấy cho phép kết luận gì về bước tối ưu và cực trị. Dùng vector cột x, scalar f và Euclidean norm. Nếu f C² gần x, gradient g=∇f(x), Hessian H=∇²f(x), ta có f(x+d)=f(x)+gᵀd+½dᵀHd+o(||d||²). C² là một điều kiện đủ quen thuộc để Hessian đối xứng và dùng khai triển này.

Gradient là sensitivity bậc nhất; Hessian là đạo hàm của gradient, không phải cùng tensor với gradient. Quadratic form dᵀHd mô tả curvature theo hướng d, còn một diagonal entry chỉ mô tả một coordinate direction. H có diagonal dương vẫn có thể indefinite nếu cross terms lớn, như LA3 đã minh họa. Không bỏ mixed partials chỉ vì muốn đọc “độ cong mỗi parameter”.

## Stationary point và điều kiện bậc hai

Ở interior local minimum khả vi, gradient phải bằng 0. Với f C², Hessian tại đó phải PSD. Nếu gradient 0 và Hessian positive definite, ta có strict local minimum; nếu Hessian có cả eigenvalues dương và âm, đó là saddle. Nhưng Hessian zero/PSD suy biến không đủ: x⁴ có minimum tại 0, −x⁴ có maximum tại 0, cả hai gradient và Hessian đều bằng 0 ở đó.

Ví dụ f(x,y)=x²−y² có gradient 0 ở gốc nhưng tăng theo x, giảm theo y. Một optimizer dừng ở gradient nhỏ chưa tự xác nhận minimum, cũng chưa xác nhận small task risk. Với non-smooth losses, classical stationary tests cần thay bằng khái niệm phù hợp; không mang Hessian test của hàm C² sang kink ReLU bằng cách coi software-selected derivative là định lý.

## Convexity là property trên cả miền

Trên convex domain, f convex khi f(tx+(1−t)y)≤tf(x)+(1−t)f(y) với t∈[0,1]. Nếu f khả vi, equivalent first-order condition là f(y)≥f(x)+∇f(x)ᵀ(y−x) cho mọi x,y trong domain. Tangent hyperplane là global lower bound; do đó gradient 0 là global minimum trong setting unconstrained này. Local information có global consequence vì giả định convexity toàn miền.

Với f C² trên open convex domain, Hessian PSD ở mọi điểm tương đương convexity, khác hẳn PSD tại một điểm. Strict convexity cho at most one minimizer nếu minimizer tồn tại, nhưng không tự bảo đảm tồn tại: exp x strictly convex trên R mà infimum 0 không attained. Strong convexity với parameter m>0 là lower curvature bound H⪰mI trong C² setting, mạnh hơn strict convexity; x⁴ strict convex nhưng không globally strongly convex trên R.

$$f(y)\ge f(x)+\nabla f(x)^\top(y-x)\quad\text{với mọi }x,y\text{ trong miền lồi}$$

## Một bước GD trên quadratic có điều kiện rõ

Cho f(x)=½xᵀHx với H symmetric positive definite, eigenvalues trong [m,L]. GD x_new=(I−ηH)x làm từng eigen-coordinate nhân 1−ηλ. Hội tụ về 0 với mọi start khi 0<η<2/L; tại boundary η=2/L có mode dao động không giảm. Đây là exact statement của fixed quadratic và fixed step, không là rule tối ưu cho mọi neural loss hoặc Adam.

Lấy H=diag(1,4), x=(1,1), f=2,5 và gradient (1,4). Với η=¼, x_new=(¾,0), f_new=9/32. Với η=1, x_new=(0,−3), f_new=18. Cùng negative-gradient direction nhưng bước quá lớn làm objective tăng. Condition number κ=L/m ảnh hưởng worst-case contraction trong setting này; nhân H với c>0 giữ κ nhưng đổi allowable step theo 1/c.

Một generalization cần assumptions mới: nếu gradient L-Lipschitz trên miền phù hợp và segment cập nhật nằm trong miền, descent lemma cho f(x−ηg)≤f(x)−η(1−Lη/2)||g||². Cận này giải thích learning-rate scale 1/L ngay cả khi không biết global optimum. Nó không tự cho strong convexity hoặc convergence của SGD với noisy gradients; một local Hessian measurement tại x cũng chưa chứng minh cùng bound L giữ trên cả segment bước đi.

## Gradient phụ thuộc metric và tham số hóa

Theo Euclidean norm, hướng unit làm directional derivative nhỏ nhất là −g/||g|| khi g khác 0. Nếu đo displacement bằng dᵀMd với M PD, hướng dốc nhất đổi theo M⁻¹g sau normalization phù hợp. Gradient descent trong coordinates mới cũng có thể tương đương preconditioned step trong coordinates cũ. Vì vậy “gradient là hướng nhanh nhất” cần nêu norm, constraints và coordinate system.

Với reparameterization x=Cz, gradient theo z là Cᵀg_x. Một GD step Δz=−ηCᵀg_x cho Δx=−ηCCᵀg_x khi C fixed. Predictions ban đầu có thể tương đương nhưng optimization trajectories khác. Điều này nối parameter scaling, adapters và EM2 basis invariance; không chứng minh một optimizer mới tự khắc phục conditioning hoặc giữ mọi capability.

## Constraints làm thay điều kiện cực trị

Minimize f(x,y)=x²+y² subject to x+y=1 có solution (½,½), gradient (1,1) khác 0. Feasible directions d thỏa d₁+d₂=0, nên gᵀd=0: không còn giảm bậc nhất trong tangent space. Lagrangian f+λ(x+y−1) cho equations 2x+λ=0,2y+λ=0 cùng constraint, dẫn tới cùng solution và λ=−1.

Lagrange multiplier equations cần regularity như constraint gradients độc lập để làm necessary conditions cho equality-constrained smooth problem; chúng không luôn tự đủ hoặc chọn global optimum. Inequality constraints còn cần feasibility, multiplier sign và complementary slackness trong KKT framework. Ví dụ min x với x≥0 có optimum 0 dù derivative bằng 1: boundary matters. Bài chỉ dùng finite equality/boundary examples, không hứa solve mọi constrained RL problem.

## Artifact cho một kết luận tối ưu

Lab tính Taylor terms, PSD counterexamples, quadratic steps, coordinate scaling và một equality constraint; không chạy optimizer training. Artifact cần objective/domain, differentiability, variables/metric, unconstrained hay constrained, và claim local hay global. Nếu chỉ có gradient nhỏ, hãy nêu chính xác điều còn chưa được chứng minh. Độ cong, convergence của algorithm và performance trên holdout là ba đối tượng liên quan nhưng cần bằng chứng riêng.

# ca-expectations
## Đạo hàm của kỳ vọng có hai đường phụ thuộc

F3 đã giới thiệu score-function và reparameterization; B7 đã cảnh báo support di động. Bài này nối chúng bằng product rule, tích phân và những ví dụ có thể giải exact. Đặt J(θ)=E_{X~pθ}[fθ(X)]. Cả integrand lẫn sampling law có thể phụ thuộc θ. Freeze một sample hay detach một factor là một quyết định về graph/estimator, không tự là derivative đầy đủ của J.

Với finite fixed support và pθ(x)>0 khả vi, ta đạo hàm trực tiếp finite sum: J′=Σₓ[p′θ(x)fθ(x)+pθ(x)∂θfθ(x)]. Vì p′=p∂θlogp, kết quả là E[∂θfθ(X)+fθ(X)∂θlogpθ(X)]. Nếu f không phụ thuộc trực tiếp θ, term đầu mới biến mất. Fixed support và positivity ở nơi dùng log là những assumptions có nội dung, không phải decoration.

$$\nabla_\theta J=\mathbb E_{p_\theta}[\nabla_\theta f_\theta(X)+f_\theta(X)\nabla_\theta\log p_\theta(X)]$$

## Tính một ví dụ có cả hai terms

Cho X~Bernoulli(p), p=sigmoid θ và fθ(X)=θX. Khi đó J=θp, derivative exact là p+θp(1−p). Direct term E[∂θf]=p; distribution term E[θX(X−p)]=θp(1−p). Chỉ giữ một trong hai là đạo hàm một câu hỏi khác. Tại θ=0, J′=½ dù fθ(X)=0 cho mọi observed X ở chính điểm đó.

Một scalar có value bằng 0 vẫn có derivative khác 0; tương tự hai programs có cùng value ở hiện tại có thể khác derivatives do stop-gradient. Khi làm finite-difference comparison cho một surrogate, phải giữ đúng các factors được coi là constants. Khi muốn derivative của population objective, lại phải tính đủ distribution path. Việc không chạy test trong đợt cập nhật này không thay các identities tự suy của ví dụ.

## Đổi derivative và integral cần điều kiện kiểm soát

Trong continuous setting, một sufficient route là integrand khả vi theo θ gần điểm xét và magnitude của derivative được chặn bởi một integrable dominating function độc lập với θ trong neighborhood ấy, cùng các measurability/integrability conditions phù hợp. Khi đó có thể dùng dominated differentiation. Đây là điều kiện đủ, không tuyên bố cần cho mọi identity; vấn đề là phải có một justification phù hợp.

Pointwise differentiability tự nó không đủ. Một function có thể dồn mass vào một vùng ngày càng hẹp, khiến derivative/limit của tổng tích lũy khác integral của pointwise limit. Khi đọc một sampler hoặc reward có discontinuity, hãy hỏi có moving boundary, threshold hoặc changing support không, thay vì chỉ kiểm local autograd graph tồn tại. CA1 đã phân biệt numerical approximation với phép đổi thứ tự hợp lệ.

## Leibniz rule giữ cả boundary terms

Với F(θ)=∫_{a(θ)}^{b(θ)}h(x,θ)dx trong regular smooth finite-interval setting, derivative gồm ∫∂θh dx + h(b,θ)b′−h(a,θ)a′. Upper/lower boundaries mang probability hoặc accumulated quantity vào/ra miền. Nếu boundaries cố định, hai terms đó bằng 0; không vì vậy mà bỏ chúng cho mọi family distributions.

Cho X~Uniform(0,θ), θ>0 và J=E[X]=∫₀^θx/θ dx=θ/2. Integral của direct derivative theo θ bên trong là −½; upper-bound term bằng h(θ,θ)·1=1, tổng J′=½. Dùng interior score −1/θ đơn độc cho E[X·score]=−½ là sai vì đã bỏ support motion. Đây là một counterexample cụ thể cho việc áp score identity ngoài assumptions.

$$\frac{d}{d\theta}\int_{a(\theta)}^{b(\theta)}h(x,\theta)dx=\int_{a(\theta)}^{b(\theta)}\partial_\theta h(x,\theta)dx+h(b(\theta),\theta)b'(\theta)-h(a(\theta),\theta)a'(\theta)$$

## Reparameterization chuyển về base noise cố định

Nếu X=gθ(ε), distribution của ε không phụ thuộc θ, và derivative/expectation interchange hợp lệ, J′=E[∂θfθ(gθ(ε))+∂ₓfθ(gθ(ε))∂θgθ(ε)]. Term direct vẫn có nếu fθ phụ thuộc θ. Với Uniform example, X=θε, ε~Uniform(0,1), f(x)=x cho pathwise derivative ε; mean bằng ½, khớp derivative exact mà không dùng interior-score shortcut sai.

Với X=μ+σε, ε~N(0,1), σ>0 và f(x)=x², J=μ²+σ². Pathwise partials là 2X theo μ và 2Xε theo σ, expectations lần lượt 2μ,2σ. Parameterize σ=expρ thì derivative theo ρ là 2σ² theo chain rule. Cùng distributions nhưng thay coordinates đổi gradient values và optimization scale; không nhầm derivative theo σ với theo log σ.

## Discrete thresholds và variance comparison

Viết Bernoulli sample X=1[U<p], U~Uniform(0,1). Với fixed U không đúng threshold, derivative theo p bằng 0, nhưng derivative của E[X]=p bằng 1. Threshold di chuyển tạo toàn bộ distribution change; không có dominated pathwise interchange phù hợp để suy E[0]=1. A differentiable relaxation hoặc straight-through backward đổi estimator/objective assumptions, không tự trở thành exact categorical pathwise gradient.

Khi score-function và pathwise cùng hợp lệ, phương sai phụ thuộc f, distribution, parameterization và control variates; không có theorem chung rằng một family luôn thấp hơn family kia. Score baseline b với E[b·score]=0 giữ mean gradient; action-independence có điều kiện là sufficient design quen thuộc, nhưng không mọi action-dependent b đều gây bias nếu có cấu trúc/correction thích hợp. Một baseline hợp lệ còn có thể làm variance tăng như ví dụ Bernoulli ở F3.

Ví dụ X~N(μ,1), f(X)=1 cho J=1 nên derivative theo μ bằng 0. Uncentered score estimator là X−μ, có mean 0 nhưng variance 1; pathwise derivative của constant f bằng 0 cho từng sample. Trừ baseline b=1 cũng làm score estimator bằng 0. Ví dụ này cho thấy integrand offset và control variate có thể quyết định variance; nó không thiết lập thứ tự tối ưu chung giữa hai families khi thay f hoặc parameter.

## Chốt lại bằng một graph và một integral

Lab dùng exact finite sums và analytic formulas cho direct/distribution terms, moving boundary, Gaussian moments và threshold; không sample/training hoặc dùng autograd. Artifact cần J, distribution/support, integrand, variables held fixed, change-of-variables và interchange justification. Hãy tự tìm missing term trước khi tối ưu variance: một estimator ít nhiễu của derivative sai vẫn đang cập nhật một mục tiêu khác.
