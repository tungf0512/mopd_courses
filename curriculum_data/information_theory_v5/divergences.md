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
## Nhìn một token có đoán được mô hình nào đã sinh nó?
Cùng đọc một tiền tố, teacher P chọn từ “có” với xác suất 0,8, student Q chọn “có” với xác suất 0,2. Cả hai chỉ còn một lựa chọn khác là “không”. Tung đồng xu cân bằng để chọn mô hình, giấu tên mô hình rồi cho bạn xem từ nó sinh ra. Nếu thấy “có”, bạn nghiêng về mô hình nào? Bạn chắc đến đâu?

**Jensen–Shannon divergence (JSD hay JS)** đo lượng thông tin trung bình mà kết quả tiết lộ về nguồn sinh. Hai nguồn có cùng phân phối thì xem token không giúp phân biệt chúng. Nếu mỗi nguồn chỉ sinh các token mà nguồn kia không bao giờ sinh, chỉ cần nhìn một token là biết nguồn. Cả hai trường hợp đều có thể xảy ra dù ta chưa biết đáp án nào đúng. Khi so sánh mô hình, hãy dùng cùng tiền tố và cùng tập kết quả có ý nghĩa tương ứng.

## Jensen–Shannon dùng một mixture trung gian
Gọi λ là xác suất chọn P, với 0 < λ < 1. Trước khi biết nguồn, xác suất thấy kết quả i là Mᵢ = λPᵢ + (1−λ)Qᵢ. Tính hai KL **cùng hướng về M**, rồi lấy trung bình theo xác suất chọn nguồn. Khi không ghi trọng số, bài này dùng λ = 1/2. Mọi phép tính dùng log tự nhiên trừ khi ghi rõ đơn vị bit.

$$M=\lambda P+(1-\lambda)Q,\qquad \mathrm{JS}_\lambda(P,Q)=\lambda D_{\rm KL}(P\Vert M)+(1-\lambda)D_{\rm KL}(Q\Vert M)$$

**Tính tay trước khi kéo thanh trượt.** Với đồng xu cân bằng, M(“có”) = 0,5 × 0,8 + 0,5 × 0,2 = 0,5. Tương tự, M(“không”) = 0,5. Đây là trung bình của các xác suất. Lấy trung bình logits rồi softmax thường cho một phân phối khác.

- Với P, ta có 0,8 ln(0,8/0,5) + 0,2 ln(0,2/0,5) ≈ 0,3760 − 0,1833 = 0,1927 nat. Một số hạng có thể âm dù tổng KL không âm.
- Với Q, hai số hạng đổi chỗ nên tổng cũng bằng 0,1927 nat. Nhân mỗi tổng với 1/2 rồi cộng lại được **JS ≈ 0,1927 nat**, tương đương 0,2781 bit sau khi chia cho ln 2.
- Nếu tính trực tiếp D(P‖Q) và D(Q‖P), cả hai cùng bằng 0,6 ln 4 ≈ 0,8318 nat. Trung bình hai KL trực tiếp vẫn là 0,8318. Sai khác nằm ngay ở mẫu số trong log.

**Kiểm tra bằng Bayes.** Trong 100 lượt, ta kỳ vọng 40 lượt P sinh “có” và 10 lượt Q sinh “có”. Vì vậy nếu thấy “có”, xác suất nguồn là P bằng 40/50 = 0,8. Nếu thấy “không”, xác suất ấy còn 0,2. Đoán theo nguồn có xác suất cao hơn cho độ chính xác kỳ vọng 80%. JS trả lời câu hỏi khác về mức giảm bất định trung bình, đo bằng bit hoặc nat.

## Vì sao JS hữu hạn ngay cả khi hai nguồn tách biệt?
Vì Mᵢ ≥ λPᵢ, tại mọi vị trí Pᵢ > 0 ta có Pᵢ/Mᵢ ≤ 1/λ. Lấy log rồi lấy trung bình theo P cho D(P‖M) ≤ −ln λ. Làm tương tự với Q cho D(Q‖M) ≤ −ln(1−λ). Khi cả hai xác suất bằng 0, bỏ qua vị trí đó trong tổng. Ta không cần cộng một lượng nhỏ vào mọi token để tránh chia cho 0.

$$0\leq \mathrm{JS}_\lambda(P,Q)\leq h(\lambda)=-\lambda\ln\lambda-(1-\lambda)\ln(1-\lambda)$$

Với trọng số bên trong khoảng (0,1), cận dưới đạt được khi và chỉ khi P = Q. Cận trên đạt được khi hai tập kết quả có xác suất dương không giao nhau. Chẳng hạn P = (1, 0) và Q = (0, 1) khiến cả hai KL trực tiếp vô hạn. Khi trộn đều, mỗi nguồn chỉ đóng góp tại một vị trí có Mᵢ = 1/2, nên JS = ln 2 nat = 1 bit.

Thử giữ nguyên hai nguồn tách biệt và giảm λ xuống 0,1. Ta vẫn nhận ra nguồn chính xác sau khi xem token, nhưng JS chỉ còn h(0,1) ≈ 0,3251 nat. Ngay từ trước khi xem, ta đã biết Q được chọn tới 90% số lượt. Để so mức bất đồng qua nhiều lần đo, cần báo cả trọng số. Hoán đổi P và Q giữ nguyên kết quả nếu cũng đổi λ thành 1−λ. Khi λ = 1/2, JS đối xứng ngay cả khi giữ nguyên λ.

## Từ entropy đến khoảng cách và họ f-divergence
**Vì sao gọi là Jensen–Shannon?** Khai triển hai KL thành các tổng log. Hệ số của −ln Mᵢ là λPᵢ + (1−λ)Qᵢ, đúng bằng Mᵢ. Gom các hạng còn lại cho công thức sau trên từ vựng hữu hạn.

$$\mathrm{JS}_\lambda(P,Q)=H(M)-\lambda H(P)-(1-\lambda)H(Q)=H(X)-H(X\mid B)=I(B;X)$$

Ở đây B là biến chọn nguồn, X là token. H(M) là độ bất định khi giấu tên nguồn. Khi biết nguồn, độ bất định còn lại trung bình là λH(P)+(1−λ)H(Q). Hiệu chính là thông tin tương hỗ trong [IT2](lesson:it-dependence). Đây cũng là độ chênh trong bất đẳng thức Jensen cho hàm entropy Shannon lõm. Ở ví dụ đầu, 1 − 0,7219 = 0,2781 bit. Nếu hai nguồn đều tung đồng xu cân bằng, entropy hỗn hợp vẫn là 1 bit nhưng JS bằng 0.

**Divergence và distance.** Xét ba phân phối A = (1, 0), B = (0,5 và 0,5), C = (0, 1). Dùng trọng số đều và log cơ số 2, JS(A,C) = 1 trong khi JS(A,B) = JS(B,C) ≈ 0,3113. Vì 1 > 0,6226, JS vi phạm bất đẳng thức tam giác. Căn bậc hai của JS đối xứng là một metric. Trong ví dụ này hai đoạn ngắn có tổng độ dài khoảng 1,116. Đây là minh họa cho kết quả tổng quát của Endres và Schindelin.

Hàm [SciPy jensenshannon](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.distance.jensenshannon.html) trả về căn bậc hai ấy. Với base=2, cặp A và B cho khoảng 0,558. Bình phương kết quả để lấy JS theo bit. Khi kiểm tra code, tránh chỉ thử hai phân phối giống hệt hoặc hai nguồn tách biệt ở cơ số 2 vì cả 0 và 1 đều bằng căn của chính nó.

Một họ rộng hơn là f-divergence. Trên tập hữu hạn với mọi xác suất dương, đặt D_f(P‖Q) = Σᵢ Qᵢ f(Pᵢ/Qᵢ), với f lồi và f(1)=0. Chọn f(u)=u ln u cho KL thuận theo thứ tự P‖Q, còn f(u)=−ln u cho chiều ngược. Thêm c(u−1) vào f không đổi tổng vì hai phân phối đều chuẩn hóa. Với JS đều, thay Mᵢ=(Pᵢ+Qᵢ)/2 vào định nghĩa rồi đặt u=Pᵢ/Qᵢ cho hàm sau.

$$f(u)=\tfrac12 u\ln\frac{2u}{1+u}+\tfrac12\ln\frac{2}{1+u}$$

Tại xác suất bằng 0, dùng giới hạn phù hợp hoặc tính JS qua M. Các lựa chọn khác có quy ước riêng. Bình phương Hellinger thường được định nghĩa là ½Σᵢ(√Pᵢ−√Qᵢ)² = 1−Σᵢ√(PᵢQᵢ), nằm trong [0,1]. Pearson χ²(P‖Q)=Σᵢ(Pᵢ−Qᵢ)²/Qᵢ đặt trọng số lớn lên sai lệch ở nơi Qᵢ nhỏ và có thể vô hạn khi Qᵢ bằng 0 còn Pᵢ dương.

## Nối Jensen–Shannon với forward KL và reverse KL
Đặt P là teacher cố định và Q là student. Khi λ rất nhỏ, M gần Q. Trên từ vựng hữu hạn với mọi xác suất dương, D(P‖M) tiến về D(P‖Q), còn D(Q‖M) giảm theo bậc hai của λ vì M dịch khỏi Q một lượng tỉ lệ với λ. Do đó **JS_λ/λ tiến về forward KL**. Đổi vai hai nguồn cho **JS_λ/(1−λ) tiến về reverse KL** khi λ tiến về 1. Bản thân JS chưa chia tiến về 0 ở cả hai đầu do cận h(λ).

Nếu đọc công thức JS_λ/[λ(1−λ)], bạn sẽ thấy hai giới hạn KL trên trong cùng một biểu thức. Ở λ=1/2 biểu thức này bằng bốn lần JS thông thường. Khi so loss hoặc gradient giữa các công trình, hãy kiểm tra tác giả đặt hệ số vào nguồn nào và có chia cho tích trọng số hay không. Với hai nguồn tách biệt, JS_λ=h(λ) nên h(λ)/λ tăng không bị chặn khi λ tiến về 0. Điều kiện về xác suất dương quan trọng ở đây.

**Gradient khi chưng cất.** Xét một tiền tố cố định, Q=softmax(z) và dùng log tự nhiên. Khi Qᵢ thay đổi, Mᵢ cũng thay đổi. Lấy đạo hàm biểu thức entropy theo Qᵢ cho (1−λ)[−ln Mᵢ−1+ln Qᵢ+1]. Qua đạo hàm softmax, ta được

$$\frac{\partial\,\mathrm{JS}_\lambda}{\partial z_j}=(1-\lambda)Q_j\left[\ln\frac{Q_j}{M_j}-D_{\rm KL}(Q\Vert M)\right].$$

Với P(“có”)=0,8, Q(“có”)=0,2 và λ=1/2, đạo hàm theo logit “có” là 0,1 × [ln(0,4) − 0,1927] ≈ −0,1109. Một bước giảm gradient sẽ tăng logit đó nếu giữ các logit khác cố định. Khi Qⱼ tiến về 0 còn Pⱼ dương, tích Qⱼ ln Qⱼ tiến về 0. Vì vậy JS bị chặn vẫn có thể cho tín hiệu rất nhỏ ở một token student gần như bỏ quên. So sánh với đạo hàm forward KL là Qⱼ−Pⱼ trong [Chương 4](lesson:kl).

**Khi sinh cả câu**, trộn hai mô hình một lần ở đầu câu khác với tung lại đồng xu ở từng token. Nếu ban đầu chọn đều và đã thấy “có”, xác suất nguồn là P tăng lên 0,8 trong ví dụ mở bài. Phân phối token thứ hai của hỗn hợp câu tại tiền tố ấy phải trộn theo 80/20. Điều này theo ngay từ Bayes. Quy tắc dây chuyền cho I(B với cả câu) cộng thông tin từng token có điều kiện trên tiền tố, với tiền tố lấy theo hỗn hợp câu và trọng số nguồn cập nhật theo tiền tố. Cộng JS 50/50 ở các tiền tố do student sinh thường cho một mục tiêu khác. Xem [IT8](lesson:it-sequences) để đối chiếu cách lấy trung bình.

## Xấp xỉ cục bộ bằng thông tin Fisher
Giả sử P cố định, mọi Pᵢ dương, Q=P+δ với tổng δᵢ bằng 0 và từng thay đổi đủ nhỏ so với Pᵢ. Khi khai triển log quanh 1, các hạng tuyến tính triệt tiêu do chuẩn hóa. Cả hai chiều KL có hạng đầu khác 0 là ½Σᵢδᵢ²/Pᵢ. Với JS đều, M nằm giữa P và Q nên mỗi độ lệch chỉ bằng một nửa. Bình phương độ lệch cho **JS ≈ ⅛Σᵢδᵢ²/Pᵢ**, gần bằng một phần tư KL. Với trọng số bất kỳ cố định, hệ số là λ(1−λ)/2.

Với phân phối Bernoulli có xác suất θ, thông tin Fisher là 1/[θ(1−θ)]. Tại θ=0,5, thay đổi xác suất thêm 0,01 cho KL xấp xỉ 0,0002 nat và JS đều xấp xỉ 0,00005 nat. Ở biên hoặc khi thay đổi lớn, hãy tính trực tiếp. Với họ tham số trơn có tập hỗ trợ chung và đủ điều kiện đổi đạo hàm với kỳ vọng, dạng bậc hai của KL là ½ΔθᵀFΔθ, trong đó F là kỳ vọng tích ngoài của gradient log xác suất. F có thể suy biến, chẳng hạn khi cộng cùng một hằng số vào mọi logit softmax.

## Khi nào hai phép đo gần nhau?
Nếu f khả vi hai lần quanh 1, hệ số bậc hai của f-divergence là f″(1)/2 theo quy ước trên. Total variation bằng ½Σᵢ|δᵢ| nên thay đổi tuyến tính theo độ lớn của bước. Khi đọc kết quả, hãy kiểm tra cơ số log, phép lấy căn, trọng số trộn và kích thước bước trước khi so các con số. [PG1](lesson:pg-surrogate) và [PG2](lesson:pg-clipping) giải thích giới hạn của xấp xỉ cục bộ khi cập nhật policy.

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
