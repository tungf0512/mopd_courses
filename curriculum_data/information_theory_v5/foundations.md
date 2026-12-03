# it-coding
## Đang đo thông tin về một biến nào?
Information theory bắt đầu bằng một random variable và distribution được khai báo. Với outcome x có probability p(x)>0, surprisal là −log p(x). Outcome hiếm nhận surprisal lớn; outcome chắc chắn nhận0. Đây là lượng bất ngờ theo mô hình xác suất ấy, không phải mức quan trọng, sự thật hay giá trị của nội dung đối với con người. Một chuỗi ngẫu nhiên có thể rất khó nén mà không mang lời giải hữu ích.

Nếu hai outcomes độc lập có probabilities p và q, probability chung là pq, nên surprisal chung bằng−log p−log q. Yêu cầu cộng tính, tính đều đặn và lựa chọn scale dẫn tới dạng logarithm. Log cơ số2 đo bit; log tự nhiên đo nat. Một nat bằng1/ln2 bit. Không so một entropy tính bằng bit với một KL penalty tính bằng nat mà giữ nguyên coefficient rồi coi objective không đổi.

## Entropy là kỳ vọng, không phải score của một sample
Với finite discrete distribution, H(p)=−Σp_i log p_i, dùng convention0log0=0 theo giới hạn. Surprisal của một sample có thể lớn hơn H hoặc nhỏ hơn H. Với p=(1/2,1/4,1/4), surprisals là1,2,2 bits và entropy là1,5 bits. Một lần quan sát outcome thứ hai cho2 bits không có nghĩa entropy distribution vừa trở thành2.

Với alphabet hữu hạn K,0≤H(p)≤log K. Minimum đạt ở point mass; maximum đạt ở uniform distribution. Một cách suy upper bound là D(p||uniform)=log K−H(p)≥0. Alphabet size là số khả năng được phép trong bài toán đang xét; nếu chỉ một subset có positive mass, upper bound theo support nhỏ hơn. Trên countably infinite alphabet, entropy có thể vô hạn, nên không có một finite logK áp cho mọi distribution.

## Vì sao entropy liên quan chiều dài mã?
Một binary prefix code gán mỗi outcome một bit string và không codeword nào là prefix của codeword khác. Nhờ thế có thể nối codewords mà vẫn biết ranh giới khi đọc từ trái sang phải. Đặt lengths l_i là số nguyên không âm; Kraft inequality yêu cầu Σ2^(−l_i)≤1 cho prefix lengths khả thi. Mã hóa từng symbol có nguyên tắc làm tròn và cấu trúc cây, không chỉ ghi −log2 p_i rồi gọi đó là một bit string.

Với p=(1/2,1/4,1/4), chọn codewords0,10,11. Expected length bằng1/2×1+1/4×2+1/4×2=1,5 bits, đúng H. Trường hợp này đạt equality vì probabilities là dyadic và lengths khớp chính xác−log2 p_i. Nếu probabilities khác, một codeword length không thể luôn bằng một số thực tùy ý; entropy là lower bound về average length trong coding contract phù hợp, không là exact length của mỗi record.

## Bound cho mã tối ưu và block coding
Với finite alphabet, expected length tối ưu trong binary prefix codes thỏa H≤L*<H+1, với convention xử lý source deterministic riêng khi cần. Shannon lengths ceil(−log2 p_i) cho một cách đạt upper bound; Huffman tìm mã prefix tối ưu cho distribution/length contract tương ứng. Bound là average dưới p, không nói mọi codeword chỉ dài hơn surprisal dưới một bit trong mọi mã tối ưu.

Nếu mã hóa blocks n symbols độc lập cùng p, joint entropy bằng nH. Chọn prefix code cho từng block cho per-symbol overhead nhỏ hơn1/n bit theo bound ấy. Đây là một lý do fractional bits per symbol có operational meaning. Dữ liệu có dependence cần joint hoặc conditional models; không được nhân nH của marginal khi symbols thực ra bị ràng buộc mạnh.

## Cross-entropy như chi phí dùng sai mô hình
Nếu dữ liệu đến từ p nhưng mã dùng probabilities q, ideal arithmetic/log-loss cost trung bình là H(p,q)=−Σp_i log q_i. So với ideal p cost, phần dư là D(p||q). Cách nói ideal/asymptotic quan trọng: prefix lengths nguyên, block framing và overhead thực có thể làm actual compressed size khác exact cross-entropy. Nếu q cho probability0 ở event p có thể sinh, coder theo q không có cách gán finite ideal cost cho event ấy.

Ví dụ source p ở trên có entropy1,5 bits. Nếu dùng uniform q trên ba outcomes, ideal cost log2 3≈1,585 bits/symbol và overhead so entropy khoảng0,085 bits. Một fixed-length binary code dùng2 bits/symbol lại có overhead0,5 bits. Cùng coding problem nhưng ideal probability cost và một implementation code cụ thể không phải cùng đại lượng.

## Nén được không đồng nghĩa hiểu đúng
Token entropy của một LM là uncertainty của next-token distribution tại prefix. Một model confidently wrong có thể có entropy thấp; một model chia mass cho nhiều cách diễn đạt đều đúng có thể có entropy cao. Semantic correctness, answer diversity và token entropy cần metrics riêng. Tương tự, đổi tokenizer làm đổi đơn vị token; [TK3](lesson:tk-unigram) và [SD1](lesson:sd-sequences) giải text events, EOS và likelihood units.

Để diễn giải một entropy report, hãy nêu random variable, conditioning context, distribution, log base và reduction. Không gọi tất cả những số ấy là information content mà bỏ event đang được xét. Lab của bài chỉ tính lengths, Kraft sum và expected costs trên ba outcomes; reference chưa được chạy trong đợt cập nhật này. [IT2](lesson:it-dependence) nối coding của nhiều biến với conditional entropy và mutual information; [IT3](lesson:it-logloss) nối log-loss với learning objectives.

# it-dependence
## Joint entropy bắt đầu từ joint distribution
Hai biến X,Y có joint probabilities p(x,y), marginals p(x),p(y) và conditional probabilities khi conditioning event có mass dương. Joint entropy H(X,Y) tính surprisal của cặp. Conditional entropy H(Y|X)=Σ_x p(x)H(p(Y|x)) là average uncertainty sau khi biết X. Nó không phải entropy tại một x cụ thể và không phải H(Y) chia H(X).

Dùng p(x,y)=p(x)p(y|x), tách log rồi lấy expectation cho chain rule H(X,Y)=H(X)+H(Y|X). Với nhiều biến, lặp lại được H(X1..XT)=Σ_t H(X_t|X_<t). Công thức không cần independence; independence là trường hợp riêng cho phép thay các conditional entropies bằng marginal entropies. Các phép trừ entropy vô hạn cần xử lý riêng; những ví dụ trong bài dùng alphabets hữu hạn.

## Copy bit, independent bits và XOR
Nếu X là fair bit và Y=X, joint chỉ có hai outcomes00,11, mỗi outcome mass1/2. Khi đó H(X)=H(Y)=1 bit, H(X,Y)=1 bit và H(Y|X)=0. Cộng marginal entropies thành2 sẽ đếm cùng sự bất định hai lần. Nếu X,Y là hai fair bits độc lập, joint có bốn outcomes đều nhau, joint entropy2 và H(Y|X)=1.

Bây giờ lấy hai fair bits độc lập X,Y và Z=X XOR Y. Mỗi cặp X,Z độc lập nên I(X;Z)=0, nhưng khi biết Y thì Z xác định X. Do đó I(X;Z|Y)=1 bit. Dependence có thể chỉ lộ ra khi thêm conditioning variable; conditional mutual information không phải lúc nào cũng nhỏ hơn unconditional mutual information. Pairwise independence cũng không suy ra cả bộ biến jointly independent.

## Mutual information là một KL của joint với product
Định nghĩa I(X;Y)=D(p_XY||p_X p_Y). Với finite variables, khai triển thành H(X)+H(Y)−H(X,Y), cũng bằng H(Y)−H(Y|X). I không âm và bằng0 khi joint factorizes, tức independence. Nó đo dependence theo distribution được khai báo, không nói X gây ra Y. Một common cause có thể làm hai biến có MI lớn mà không có causal arrow trực tiếp giữa chúng.

Từng pointwise term log[p(x,y)/(p(x)p(y))] có thể âm dù expected MI không âm. Ví dụ một cặp xuất hiện ít hơn mức product marginals dự đoán nhận pointwise MI âm. Không được nhìn một observation negative rồi kết luận mutual information vi phạm nonnegativity, cũng như một sampled log-ratio âm chưa làm KL âm.

## Conditioning giảm entropy theo average nào?
Với discrete finite variables, H(Y|X)≤H(Y), và tổng quát H(Y|X,Z)≤H(Y|X). Đây là averaged statements. Với một particular x, H(Y|X=x) có thể lớn hơn H(Y). Ví dụ X là indicator của một nhóm hiếm: ở nhóm ấy Y có thể gần fair coin, còn trong population Y gần như hằng. Học mình thuộc nhóm hiếm có thể làm uncertainty tại observation ấy tăng.

Một toy cụ thể có P(X=1)=1/4; khi X=0 thì Y=0 chắc chắn, khi X=1 thì Y là fair bit. Marginal P(Y=1)=1/8, nên H(Y)≈0,544 bit. Conditional entropy tại X=1 bằng1 bit, còn average H(Y|X)=1/4 bit, vẫn nhỏ hơn0,544. Cần giữ dấu conditioning value và kỳ vọng ngoài để không biến average inequality thành pointwise claim sai.

## Data processing cần Markov contract
Nếu X→Y→Z là Markov chain theo joint distribution, nghĩa là Z chỉ nhận thông tin về X qua Y, thì I(X;Z)≤I(X;Y). Một cách suy là chain rule I(X;Y,Z)=I(X;Y)+I(X;Z|Y); Markov property làm term cuối bằng0. Viết theo thứ tự khác cho I(X;Y,Z)=I(X;Z)+I(X;Y|Z)≥I(X;Z).

Processing có random noise độc lập vẫn thỏa contract phù hợp. Nhưng nếu một module còn nhận X hoặc side information khác ngoài Y, không được áp bound ấy cho một sơ đồ đã bỏ mất inputs. Trong ML, representation thay đổi qua training không tự là cùng một fixed Markov channel được so ở hai thời điểm. DPI cũng không nói representation compressed luôn có task accuracy thấp hơn: nó có thể giữ đủ thông tin cho target cụ thể.

## Deterministic maps có thể giữ hoặc làm mất dependence
Một bijective relabeling của outcomes giữ entropy và MI. Coarse-graining có thể làm mất: fair bits X,Y=X có MI1 bit; nếu map Y về một constant Z thì I(X;Z)=0. Một statistic T(Y) giữ toàn bộ information về X trong Y khi conditional dependence còn lại I(X;Y|T)=0, trong finite setting đang xét. Đây là một cách hiểu sufficiency theo joint law, không phải chứng nhận một embedding bất kỳ đủ cho mọi task.

## Conditional MI và conditional independence
Một cách định nghĩa trực tiếp là I(X;Y|Z)=Σ_z p(z)D(p(X,Y|z)||p(X|z)p(Y|z)). Mỗi conditional KL được tính ở z có mass dương rồi average theo p(z). Nó không âm và bằng0 khi X,Y conditionally independent tại mọi z có positive mass trong finite setting. Independence marginal không thay thế conditional independence,như ví dụ XOR vừa cho thấy.

Nếu một conditioning event có probability0,không lấy arbitrary ratio0/0 rồi coi conditional table ấy là dữ liệu đã biết. Với continuous variables,conditioning cần regular conditional distributions và các identities phải theo domain tương ứng. Thói quen viết joint table,conditioning weights và support trước giúp tránh suy luận sai từ tên của một MI estimator hoặc một heatmap correlation.

Lab liệt kê joint tables bằng số hữu tỉ cho copy, independent, XOR và rare-group cases, rồi tính các quantities bằng định nghĩa. Nó không ước lượng MI từ neural representations hoặc chạy statistical experiment; reference chưa thực thi trong cập nhật này. Hãy tự kiểm chain rule trên bảng và chỉ ra inputs nào cần có để DPI áp dụng trước khi dùng MI như một lời giải thích cho khả năng reasoning hay generalization.

# it-logloss
## Log-loss được chấm theo distribution của outcomes thật
Cho target distribution p trên finite classes và forecast q, expected negative log score là H(p,q)=−Σp_i log q_i. Một label quan sát y cho loss−log q_y; lấy average qua independent observations từ p ước lượng expected score. Empirical target distribution và population p khác nhau; tối ưu tốt trên train chưa tự là khớp population hoặc calibration trên mọi subgroup.

Gọi scoring rule strictly proper khi expected loss có unique minimum ở forecast đúng p trong không gian distributions được phép, với domain conditions phù hợp. Với log-loss, H(p,q)−H(p,p)=D(p||q)≥0, nên q=p tối ưu. Proper ở đây nói về expected objective, không hứa finite-data optimization luôn tìm được p hay model family có thể biểu diễn nó.

## Tính cả entropy floor và excess loss
Lấy p=(3/4,1/4),q=(1/2,1/2). Entropy target khoảng0,562335 nat, cross-entropy bằng ln2≈0,693147 và excess loss KL khoảng0,130812. Nếu model đạt q=p, CE còn0,562335; không phải cứ loss khác0 là chưa khớp target. Với one-hot empirical target và model cho probability1 tại label ấy, infimum loss bằng0 trong distribution space.

CE và KL có cùng gradient theo q parameters khi p cố định, nhưng giá trị khác nhau bởi H(p). Nếu target cũng phụ thuộc trainable parameters và không detach, derivative của entropy target không còn bằng0. Ví dụ q=p_θ, CE(p_θ,p_θ)=H(p_θ) còn KL(p_θ||p_θ)=0; hai objectives có thể có gradients hoàn toàn khác. Cần theo graph và mục tiêu, không chỉ một equality giữa scalar values.

## Gradient softmax phụ thuộc target mass
Với logits z, q=softmax(z), L=−Σ_i t_i log q_i và target weights t cố định, đạo hàm là ∂L/∂z_j=(Σ_i t_i)q_j−t_j. Với target normalized p, nó thành q−p. Soft labels không normalized vẫn có thể tạo một weighted log-loss, nhưng không được gọi đó là CE giữa hai probability distributions rồi áp mọi entropy identity như cũ.

Ví dụ t=(2,0),q=(1/2,1/2), derivative là(−1,+1), không phải q−t=(−1,5;+0,5). Với t=(0,75;0,25), derivative là(−0,25;+0,25). Class weights còn thay effective target weights và reduction. Một tensor cùng shape chưa chứng minh targets, loss denominator hoặc gradient scale đúng; [BP2](lesson:bp-tensor) và [OP3](lesson:opt-training-step) theo contractions/reductions.

## Categorical CE và binary CE mô hình hóa khác nhau
Một categorical variable có đúng một class trong K alternatives, q_i cộng thành1. Binary cross-entropy cho một Bernoulli label là−p log q−(1−p)log(1−q). Nó tương đương two-class categorical log-loss khi map probabilities đúng. Nhưng K sigmoid BCE terms thường mô hình hóa K binary marginals; nhiều labels có thể cùng xuất hiện, không áp đặt tổng probabilities bằng1.

Tổng BCE qua labels có thể được hiểu như factorized Bernoulli likelihood theo model assumption. Dữ liệu thật có dependence giữa labels chưa chắc được mô hình hóa bởi factorization ấy. Vì vậy đổi softmax CE sang sigmoid BCE chỉ vì cả hai có chữ cross-entropy có thể đổi sample space và objective, không chỉ đổi numerical implementation.

## Smoothing, weighting và calibration
Label smoothing thay target bằng một mixture như(1−ε)onehot+εu theo u được chọn. Expected objective khi ấy khớp smoothed target distribution trong unconstrained optimum, không giữ nguyên optimum one-hot loss nói chung. Nó có thể hữu ích cho training, nhưng không phải bằng chứng một forecast calibrated với population gốc. Class reweighting cũng có thể đổi effective target và cần diễn giải probabilities cẩn thận.

Calibration, discrimination và task accuracy là các quantities riêng. Một predictor luôn trả đúng marginal class frequency có thể calibrated theo một nghĩa coarse nhưng bỏ qua informative features. Proper log-loss khuyến khích forecasting đúng full conditional distribution trong population idealization; actual approximation, dataset shift và optimization vẫn có thể làm sai. [RM3](lesson:rm-uncertainty) phân biệt probability calibration với ranking trong reward modeling.

## Logistic loss và một score không proper
Với một Bernoulli label y∈{0,1},logit a và q=sigmoid(a),BCE có dạng softplus(a)−ya. Đạo hàm theo a là q−y;với soft target p cố định,expected derivative là q−p. Một cách tính softplus ổn định dùng max(a,0)+log(1+exp(−|a|));nó không đổi objective mà đổi cách đánh giá cùng expression trong số học hữu hạn.

Ngược lại,nếu thưởng trực tiếp probability q_y thay vì log q_y,expected score là Σp_i q_i và maximizer có thể dồn vào modal class. Với p=(0,75;0,25),forecast q=p cho score0,625,còn q=(1,0) cho0,75. Score ấy ưu tiên forecast tự tin về mode hơn truthful full probabilities,nên không strictly proper theo mục tiêu đang xét. Đó là lý do log-loss có vai trò khác accuracy hoặc một score nhìn có vẻ hợp lý nhưng đổi incentives.

## Reduction và input conventions là một phần của loss
PyTorch2.15 CrossEntropyLoss nhận logits ở class axis được chỉ định bởi layout của API và targets dạng class index hoặc probabilities theo contract. Nó không tự biến arbitrary soft-target tensor thành valid distribution. CE helper thường tích hợp log-softmax ổn định; đưa probabilities vào nơi yêu cầu logits sẽ tạo distribution khác. API semantics được dẫn để đọc, không được thực thi trong đợt này.

Mean theo token, mean theo sequence và class-weighted mean có thể cho objectives khác. Ignore mask phải gắn với target positions; zero padded labels chưa chắc là một valid categorical distribution. [SF3](lesson:sft-packing) và [IT9](lesson:it-measurement) nối denominator/mask với metric báo cáo. Lab dùng supplied distributions/weights để tính entropy floor, CE/KL identity và gradients bằng công thức, không chạy autograd; reference chưa được thực thi.
