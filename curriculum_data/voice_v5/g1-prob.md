@lesson g1-prob | F1 | Xác suất & Monte Carlo
@sig frameworkmap.meaning.p.h3.p.mathdeep.viz.code.key.anim.conceptlab.h3.p.ul.h3.p.analogy.h3.cards2.h3.ul.h3.mathdeep.code.h3.p.warn.reflist.h3.p.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Xác suất và Monte Carlo: đoán số thật từ vài lần thử
@short
Xác suất và Monte Carlo
@lede
Mô hình A đúng 52%, mô hình B đúng 50%. A giỏi hơn thật, hay chỉ gặp may? Muốn trả lời, bạn cần biết một con số đo từ mẫu lung lay tới mức nào, và phải thử thêm bao nhiêu lần thì nó mới đứng yên.
@studio
- Bạn chấm 50 câu hỏi, mỗi câu cho mô hình trả lời 8 lần. Hãy giải thích cho một người bạn vì sao đó không phải là 400 câu hỏi, và phần nhiễu nào sẽ không mất đi dù mỗi câu trả lời thêm 100 lần.
- Tự suy lại phép tách $0{,}16+0{,}09=0{,}25$ ở mục F1.10. Nếu biết chính xác xác suất đúng của mỗi loại câu hỏi thì bạn bớt được phần nào, và biết được điều đó tốn những gì?
- Hãy lên kế hoạch so hai cách giải mã: bao nhiêu prompt, mỗi prompt bao nhiêu lần sinh, tính khoảng tin cậy thế nào? Ghi rõ điều gì kế hoạch của bạn vẫn chưa trả lời được.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Loss của một batch, gradient, advantage, điểm benchmark: gần như mọi con số trong một bài báo ML đều là **ước lượng từ mẫu** của một giá trị trung bình mà ta không thấy trực tiếp. Bài này giúp bạn hỏi hai câu trước khi tin một con số: *nó nhiễu cỡ nào*, và *cần bao nhiêu mẫu mới tin được*? Bỏ qua hai câu đó, bạn rất dễ coi may rủi là tiến bộ.
.learn
- Tính được kỳ vọng, phương sai, và dùng tính tuyến tính của kỳ vọng.
- Dùng xác suất có điều kiện, quy tắc chuỗi và công thức Bayes, nền móng của mô hình ngôn ngữ.
- Giải thích vì sao sai số Monte Carlo giảm theo $1/\sqrt{n}$, và tự tính khoảng tin cậy cho một benchmark.
- Hiểu importance sampling, nơi sinh ra tỉ số $\pi_{\text{mới}}/\pi_{\text{cũ}}$ trong PPO, GRPO và TIS.
- Tách nhiễu do chọn câu hỏi khỏi nhiễu do sinh câu trả lời, và kiểm lại bằng một ví dụ nhỏ.
.pre Đại số phổ thông; biết ký hiệu tổng $\sum$ và hiểu tích phân ở mức khái niệm.
.next F2 (MLE, entropy), F3 (ước lượng gradient), Chương 2 (advantage theo nhóm của GRPO), C1 (pass@k), U3 (importance sampling giữa hai engine), U5 (bỏ phiếu đa số), M1–M4.
[[/]]

Giả sử bạn muốn biết chiều cao trung bình của học sinh cả nước. Đo hết thì không nổi, nên bạn chọn ngẫu nhiên vài trăm em, đo, rồi lấy trung bình. Cách làm ấy có tên là **Monte Carlo**, và machine learning dùng nó mỗi giây.

Số thật ta muốn biết là **kỳ vọng** $\mathbb{E}[X]$, tức trung bình có trọng số theo xác suất. **Phương sai** $\operatorname{Var}(X)=\mathbb{E}[(X-\mathbb{E}X)^2]$ đo các giá trị phân tán bao nhiêu quanh nó. **Hiệp phương sai** $\operatorname{Cov}(X,Y)$ cho biết hai đại lượng có hay cùng tăng cùng giảm không. Mục F1.2 sẽ tính từng thứ bằng con xúc xắc.

## F1.1 | Đo gấp bốn lần, sai số chỉ giảm một nửa

Đo 100 em, bạn được một trung bình. Đo 100 em khác, bạn được một trung bình hơi khác. Vậy trung bình mẫu dao động cỡ nào? Gọi $\bar X_n$ là trung bình của $n$ lần đo độc lập, $\sigma$ là độ lệch chuẩn của một lần đo. Các sai lệch lên và xuống bù trừ nhau một phần, nên trung bình ổn định hơn từng lần đo, và ta tính được chính xác ổn định hơn bao nhiêu.

[[5 mathdeep]]
% công thức (giữ nguyên): \operatorname{Var}(\bar{X}_n)=\dfrac{\sigma^2}{n}\quad\Rightarrow\quad \text{sai số chuẩn}=\dfrac{\sigma}{\sqrt{n}}
.name Trung bình mẫu dao động bao nhiêu?
.read
- \sigma^2=\operatorname{Var}(X) :: Phương sai của một lần đo.
- \operatorname{Var}(\bar{X}_n)=\sigma^2/n :: Phương sai của trung bình. Vì các lần đo độc lập, nó giảm $n$ lần.
- \sigma/\sqrt{n} :: Sai số chuẩn, tức độ lệch chuẩn của trung bình. Lấy căn của dòng trên nên nó chỉ giảm $\sqrt n$ lần.
.whole Khi các mẫu độc lập và cùng có phương sai hữu hạn $\sigma^2$, trung bình của chúng có phương sai $\sigma^2/n$ và sai số chuẩn $\sigma/\sqrt n$.
.intuition Vì có dấu căn, muốn sai số còn một nửa bạn phải lấy gấp **bốn** lần số mẫu. Muốn còn một phần mười thì cần gấp 100 lần. Tốc độ này không phụ thuộc trực tiếp vào số chiều của bài toán, nhưng $\sigma$ và chi phí mỗi mẫu thì có thể tăng rất mạnh theo số chiều.
.origin Với các biến độc lập, phương sai của tổng bằng tổng phương sai: $\operatorname{Var}(\sum X_i)=n\sigma^2$. Trung bình là tổng chia $n$, mà chia cho $n$ thì phương sai chia cho $n^2$, nên còn $\sigma^2/n$.
[[/]]

[[6 viz]]
% id=mcerr
[[/]]

[[7 code]]
.title Thử tận tay: sai số giảm theo căn của số mẫu
.prompt Lấy $n$ số từ $\mathcal{N}(0,1)$ rồi tính trung bình. Đáp án đúng là 0, nên trung bình lệch khỏi 0 bao nhiêu chính là sai số. Lặp lại nhiều lần để có sai số trung bình.

Trước khi chạy, bạn đoán xem: tăng $n$ gấp 16 thì sai số giảm mấy lần?
.explain Sai số giảm khoảng 4 lần khi $n$ tăng 16 lần, vì $\sqrt{16}=4$. Gradient và return trong RL cũng là các trung bình mẫu như vậy. Muốn chúng bớt nhiễu, bạn hoặc trả bằng rất nhiều mẫu, hoặc tìm cách giảm chính $\sigma$, việc mà Bài F3 sẽ làm.
[[/]]

:::key Hai định lý, hai câu hỏi
**Luật số lớn (LLN)** trả lời "trung bình mẫu đi về đâu?": nó tiến về kỳ vọng, miễn là kỳ vọng tồn tại.

**Định lý giới hạn trung tâm (CLT)** trả lời "trên đường đi nó dao động ra sao?": khi phương sai hữu hạn và $n$ lớn, sai số có hình chuông với độ rộng khoảng $\sigma/\sqrt n$. Với $n$ hữu hạn đó là xấp xỉ, chỉ đúng hoàn toàn trong vài trường hợp như khi chính dữ liệu có phân phối chuẩn. [PB2](lesson:pb-moments) bàn kỹ hơn.
:::

[[9 anim]]
% scene=runmean id=anim-g1-prob-1
.lens Theo dõi đường trung bình khi từng mẫu được thêm vào. Lúc đầu nó nhảy mạnh, rồi dải sai số co lại, càng về sau càng chậm.
[[/]]

[[10 conceptlab]]
% model=mc id=g1-prob-lab-1
.lens Tăng số mẫu gấp bốn và xem khoảng 95% ngắn lại bao nhiêu. Lab giả định mẫu độc lập, phân phối chuẩn và đã biết $\sigma$.
[[/]]

## F1.2 | Con xúc xắc và "trung bình" không bao giờ xuất hiện

Ta đã dùng kỳ vọng và phương sai hơi vội, giờ tính chúng cho cẩn thận. Một **biến ngẫu nhiên** $X$ là một con số do may rủi quyết định: mặt xúc xắc, điểm thưởng của một câu trả lời, loss của một mini-batch bốc ngẫu nhiên. Phân phối của nó cho biết mỗi giá trị nặng bao nhiêu. Nếu $X$ rời rạc, đó là bảng xác suất $p(x)$ có tổng bằng 1. Nếu $X$ liên tục, đó là hàm mật độ $p(x)$ có tích phân bằng 1.

- **Kỳ vọng** $\mathbb{E}[X]=\sum_x x\,p(x)$ là điểm cân bằng của phân phối. Với xúc xắc cân đối, $\mathbb{E}[X]=(1+2+\dots+6)/6=3{,}5$. Không mặt nào ghi $3{,}5$ cả, nhưng tung thật nhiều lần thì trung bình tiến về đó.
- **Kỳ vọng cộng được**: $\mathbb{E}[aX+bY]=a\,\mathbb{E}[X]+b\,\mathbb{E}[Y]$. Điều này đúng *kể cả khi $X$ và $Y$ phụ thuộc nhau*, chỉ cần các kỳ vọng hữu hạn (để không gặp $\infty-\infty$).
- **Phương sai** $\operatorname{Var}(X)=\mathbb{E}[(X-\mathbb{E}X)^2]=\mathbb{E}[X^2]-(\mathbb{E}X)^2$ đo độ tỏa ra quanh kỳ vọng. Căn bậc hai của nó là độ lệch chuẩn $\sigma$, cùng đơn vị với $X$ nên dễ hình dung hơn.
- **Phương sai thì không cộng thẳng được**: $\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y)$. Nếu $X$ và $Y$ độc lập, số hạng cuối bằng 0. Chiều ngược lại thì sai: hiệp phương sai bằng 0 chưa đủ để kết luận độc lập.

## F1.3 | Biết thêm một điều, xác suất đổi ra sao?

Mô hình ngôn ngữ luôn trả lời câu hỏi "biết phần đã viết, token kế tiếp là gì?". Đó là **xác suất có điều kiện**: $P(A\mid B)=P(A\cap B)/P(B)$, tức trong những lần $B$ xảy ra, $A$ xảy ra bao nhiêu phần. Nhân ngược lại ta có $P(A\cap B)=P(A\mid B)P(B)$. Làm liên tiếp cho cả một chuỗi, ta được **quy tắc chuỗi** $p(x_1,\dots,x_T)=\prod_t p(x_t\mid x_{<t})$: xác suất cả câu là tích xác suất từng token khi biết phần trước nó. (Quy tắc chuỗi ở B7 chỉ trùng tên: bên ấy nhân các độ nhạy.) Bài N5 dựng mô hình ngôn ngữ đúng theo cách này.

Còn nếu bạn biết $P(B\mid A)$ mà lại cần chiều ngược lại, **công thức Bayes** đổi chiều giúp bạn: $P(A\mid B)=\dfrac{P(B\mid A)P(A)}{P(B)}$. Với tham số $\theta$ và dữ liệu $x$, nó thành $p(\theta\mid x)=\dfrac{p(x\mid\theta)\,p(\theta)}{p(x)}$.

:::analogy Xét nghiệm dương tính, khả năng bị bệnh là bao nhiêu?
Một bệnh có ở 1% dân số. Xét nghiệm phát hiện đúng 99% người bệnh, nhưng báo nhầm 5% người khỏe. Bạn nhận kết quả dương tính. Nhiều người sẽ đoán ngay "99%".

Hãy thay số vào Bayes:

$$P(\text{bệnh}\mid +)=\frac{0{,}99\times0{,}01}{0{,}99\times0{,}01+0{,}05\times0{,}99}=\frac{0{,}0099}{0{,}0594}\approx16{,}7\%$$

Người khỏe đông gấp 99 lần người bệnh, nên dù ít khi bị báo nhầm, họ vẫn góp vào nhiều ca dương tính hơn hẳn.

Bộ chấm điểm trong ML cũng gặp đúng chuyện này. Một verifier hay reward model có độ chính xác cao vẫn có thể cho **phần lớn tín hiệu sai**, nếu thứ nó cần phát hiện rất hiếm.
:::

## F1.4 | Bốn phân phối bạn sẽ gặp suốt khóa học

[[18 cards2]]
.cards
- Bernoulli và Binomial :: Một lần thử đúng hoặc sai, đúng với xác suất $p$. Đó là phần thưởng 0/1 của RLVR. Đếm số lần đúng trong $n$ lần thử thì được Binomial, nền của pass@k ở Chương C1.
- Categorical :: Chọn một trong $V$ khả năng với các xác suất $p_1,\dots,p_V$. Softmax của LLM cho ra đúng phân phối này trên từ điển, và mỗi token sinh ra là một lần bốc.
- Gaussian (chuẩn) :: Hình chuông, xác định bởi trung bình và phương sai. Bạn gặp nó ở nhiễu dữ liệu, khởi tạo trọng số (Bài F5), diffusion (Bài D1, N4) và định lý giới hạn trung tâm.
- Uniform (đều) :: Mọi khả năng nặng như nhau. Trên một tập gồm $V$ khả năng, đây là phân phối khó đoán nhất, với entropy lớn nhất bằng $\log V$. Với biến liên tục phải nói rõ đều trên khoảng nào, vì không có phân phối đều trên toàn trục số.
[[/]]

## F1.5 | Trung bình mẫu nấp ở đâu trong ML?

Khi đã quen mắt, bạn sẽ thấy cùng một việc ở khắp nơi: có một trung bình lớn không tính nổi, nên ta bốc mẫu.

- **SGD.** Gradient trên toàn bộ dữ liệu được thay bằng trung bình trên một mini-batch. Nếu bốc đều và chia trung bình đúng cách, nó đúng về trung bình. Bốc lệch thì phải chỉnh trọng số.
- **Policy gradient.** Ta lấy trung bình trên những câu trả lời do chính policy sinh ra. Khi thêm clipping như PPO, thứ được tối ưu là một mục tiêu thay thế, không còn đúng bằng gradient ban đầu.
- **Trung bình nhóm trong GRPO.** Nếu các câu trả lời cho cùng một prompt được sinh độc lập, nhóm $G=8$ có sai số chuẩn gấp $\sqrt{64/8}=\sqrt8\approx2{,}8$ lần nhóm $G=64$.
- **Đánh giá.** Điểm benchmark là trung bình trên các câu hỏi. Cho mô hình trả lời lại cùng một câu nhiều lần không thay được việc có nhiều câu hỏi khác nhau. Mục F1.9, F1.10 và [PB2](lesson:pb-moments) sẽ tách hai loại nhiễu này.

## F1.6 | Lấy mẫu ở chỗ này, tính trung bình cho chỗ khác

Trong RL, dữ liệu do policy *cũ* sinh ra, còn ta lại muốn biết điều gì đó về policy *mới*. Sinh lại từ đầu thì đắt. Ta dùng lại được mẫu cũ nếu cho mỗi mẫu một trọng số: thứ gì policy mới hay làm mà policy cũ hiếm làm thì được tính nặng lên.

:::slow Thử với hai câu trả lời
Policy cũ chọn $A$, $B$ ngang nhau. Policy mới chọn $A$ $80\%$, $B$ $20\%$. Câu $A$ được 1 điểm, $B$ được 0, nên điểm thật của policy mới là $0{,}8$. Mẫu cũ chỉ có một nửa là $A$, lấy trung bình thẳng ra $0{,}5$. Giờ nhân mỗi mẫu $A$ với $0{,}8/0{,}5=1{,}6$: nửa số mẫu, mỗi mẫu góp $1{,}6$, trung bình là $0{,}8$.
:::

[[22 mathdeep]]
% công thức (giữ nguyên): \mathbb{E}_{x\sim p}[f(x)]=\sum_x p(x)f(x)=\sum_x q(x)\,\dfrac{p(x)}{q(x)}\,f(x)=\mathbb{E}_{x\sim q}\!\left[\dfrac{p(x)}{q(x)}\,f(x)\right]
.name Importance sampling
.read
- p :: Phân phối ta *muốn* tính trung bình, chẳng hạn policy đang cập nhật.
- q :: Phân phối ta *thật sự có mẫu*, chẳng hạn policy cũ đã sinh dữ liệu, hoặc engine vLLM.
- p(x)/q(x) :: Trọng số. Mẫu hiếm dưới $q$ mà phổ biến dưới $p$ được tăng lên, và ngược lại.
.whole Mẹo nằm ở bước giữa: nhân và chia cho $q(x)$. Nhờ đó trung bình theo $p$ trở thành trung bình theo $q$ của một đại lượng đã nhân trọng số. Cách này đúng về trung bình khi mẫu thật sự đến từ $q$, và $q$ có thể sinh ra mọi $x$ góp phần vào kết quả.

Muốn phương sai hữu hạn thì cần thêm $\mathbb{E}_q\big[(p f/q)^2\big]<\infty$.
.intuition Đúng về trung bình chưa có nghĩa là dùng tốt. Nếu $p$ và $q$ xa nhau, thỉnh thoảng một mẫu có trọng số khổng lồ và kéo cả kết quả theo nó. PPO cắt tỉ số này để tránh cú giật như vậy, đổi lại nó không còn là phép ước lượng chính xác cho $p$ nữa.
.origin Để biết trọng số có dồn vào vài mẫu không, người ta hay tính cỡ mẫu hiệu dụng $\mathrm{ESS}=(\sum w)^2/\sum w^2$. Nếu mọi trọng số bằng nhau, ESS bằng đúng số mẫu. Nếu một mẫu chiếm hết, ESS gần 1. Hãy coi nó là đèn báo, chưa phải số mẫu độc lập chính xác cho mọi hàm $f$.
[[/]]

[[23 code]]
.title Khi hai phân phối xa nhau, trọng số nổ tung
.prompt Ta muốn tính $\mathbb{E}_{p}[x^2]$ với $p=\mathcal{N}(0,1)$, đáp án đúng là 1. Nhưng mẫu lại lấy từ $q=\mathcal{N}(\mu,1)$, với $\mu$ lần lượt bằng 0, 1, 2, 3.

Hãy đoán xem tới $\mu$ nào thì kết quả bắt đầu không tin được, rồi nhìn hai cột độ lệch chuẩn và ESS.
.explain Khi $q$ trùng $p$, ESS là 100% và ước lượng xấp xỉ 1. Dịch $q$ đi 1 đơn vị, ESS còn khoảng 37%.

Dịch 3 đơn vị, ESS chỉ còn khoảng 0,1%: 200.000 mẫu mà giá trị như vài trăm mẫu, và lần chạy này cho kết quả khoảng $0{,}8$ thay vì 1. Công thức vẫn đúng, chỉ là những mẫu quan trọng nhất hầu như không được bốc trúng. RL off-policy mất ổn định cũng vì lý do này, khi policy cũ và mới cách nhau quá xa.
[[/]]

## F1.7 | Hơn nhau 2 điểm benchmark có đáng tin không?

Giờ ta trả lời được câu hỏi ở đầu bài. Coi mỗi câu hỏi là một lần thử độc lập, đúng với xác suất $p$. Kết quả 0/1 ấy có phương sai $p(1-p)$, nên sai số chuẩn của tỉ lệ đúng là $\sqrt{p(1-p)/n}$. Hình chuông có 95% nằm trong $1{,}96$ độ lệch chuẩn quanh tâm. Vậy tại $p=0{,}5$, khoảng tin cậy 95% (kiểu Wald) xấp xỉ $\pm1{,}96\sqrt{0{,}25/n}$. Thay số: $n=100$ câu cho $\pm9{,}8$ điểm phần trăm, $n=500$ cho $\pm4{,}4$, còn $n=2000$ cho $\pm2{,}2$.

Với 500 câu, chênh 2 điểm có thể chỉ là may rủi. Nhưng khoảng ở trên nói về **một** mô hình. Khi hai mô hình cùng làm một bộ đề, hãy so *từng câu*. Phần lớn câu cả hai cùng đúng hoặc cùng sai, không cho biết ai hơn. Nếu những câu còn lại đều nghiêng về một phía, 2 điểm vẫn có thể là khác biệt thật. Bootstrap theo cặp hoặc kiểm định McNemar làm đúng việc này.

:::warn Ba chỗ hay vấp
**Quên điều kiện.** LLN cần kỳ vọng hữu hạn, CLT cơ bản cần thêm phương sai hữu hạn và dương.

**Coi mọi mẫu là độc lập.** Khi mẫu phụ thuộc nhau, công thức $\sigma^2/n$ không còn đúng. Phương sai của trung bình có thể lớn hơn, mà cũng có thể nhỏ hơn, tùy dấu của hiệp phương sai.

**Đảo chiều điều kiện.** $P(A\mid B)$ khác $P(B\mid A)$.
:::

[[27 reflist]]
[[/]]

## F1.8 | Cùng dữ liệu, hai đáp số, đều đúng

Bạn thử một mô hình 5 lần, được 4 lần đúng và 1 lần sai. Xác suất đúng thật $p$ là bao nhiêu? Nếu hỏi "giá trị $p$ nào làm dữ liệu này dễ xảy ra nhất?", ta tối đa hóa likelihood, tức xác suất sinh ra đúng dữ liệu này, $p^4(1-p)$, và được $4/5$. Đó là ước lượng hợp lý cực đại (MLE).

Nhưng 5 lần thử thì ít quá, và có thể trước đó bạn đã tin $p$ quanh quẩn ở giữa. Niềm tin có trước dữ liệu gọi là prior. Ta viết nó thành $\text{Beta}(2,2)$, một phân phối trên đoạn từ 0 tới 1, cao nhất ở chính giữa.

Quy tắc cập nhật rất gọn: cộng số lần đúng vào số đầu, số lần sai vào số sau. Niềm tin sau khi thấy dữ liệu, gọi là posterior, là $\text{Beta}(6,3)$, trung bình $6/9=2/3$. Hai số $4/5$ và $2/3$ khác nhau không phải vì ai tính sai, mà vì chúng trả lời hai câu hỏi khác nhau. Trước khi so hai con số, hãy hỏi mỗi bên đang tối đa hóa hay lấy trung bình cái gì.

Bây giờ giả sử bạn tính trung bình posterior bằng cách bốc mẫu. Ở đây có hai độ rộng dễ lẫn. Độ lệch chuẩn của các mẫu cho biết *bạn còn chưa chắc về $p$ bao nhiêu*, và nó không giảm khi bốc thêm. Sai số chuẩn của trung bình mẫu cho biết *phép tính còn nhiễu bao nhiêu*, và nó giảm theo $1/\sqrt n$.

Bốc thêm giúp tính chính xác hơn, chứ không cho bạn thêm dữ liệu thật. (Nếu mẫu đến từ MCMC, cách lấy mẫu đi từng bước ở MC2, chúng phụ thuộc nhau nên phải dùng cỡ mẫu hiệu dụng thay cho số mẫu thô.)

Thử tự đoán ba tình huống trước khi đọc tiếp: prior đổi thành $\text{Beta}(1,1)$; quan sát thêm một lần sai; bốc gấp 4 số mẫu từ posterior.

Tình huống đầu cho $\text{Beta}(5,2)$, trung bình $5/7$. Tình huống thứ hai, với prior ban đầu, cho $\text{Beta}(6,4)$, trung bình $0{,}6$. Tình huống thứ ba không đổi posterior, chỉ làm sai số tính toán giảm khoảng một nửa. Trong RL cũng vậy: chấm thêm nhiều lần giúp đo kỹ hơn, còn mô hình thì không vì thế mà học được thêm.

Bạn có thể thực hành với đúng dữ liệu này ở [lab của B1](lesson:b-linalg). Nếu muốn đi chậm và kỹ hơn, [PB1](lesson:pb-events) nói về xác suất có điều kiện và chọn lọc dữ liệu, [PB2](lesson:pb-moments) về ước lượng, LLN và CLT, [PB3](lesson:pb-density) về mật độ và đổi biến.

## F1.9 | 50 đề, mỗi đề 8 lần: bạn có bao nhiêu mẫu?

Một benchmark có 50 đề, mỗi đề mô hình trả lời 8 lần. Có 400 câu trả lời, nên nhiều người điền $n=400$ vào công thức. Khoảng tin cậy hiện ra hẹp đẹp đẽ, và sai. Tám câu trả lời cho cùng một đề chung nhau độ khó của đề ấy, chúng không phải tám đề.

Nếu bạn muốn nói về *các đề mới*, hãy gộp 8 lần thành một điểm cho mỗi đề, rồi tính với 50 đơn vị. Nếu bạn chỉ hỏi mô hình được bao nhiêu trên *đúng 50 đề này*, thì giữ nguyên danh sách và chỉ tính nhiễu của các lần sinh. Điểm trung bình giống nhau, hai câu hỏi cho hai độ bất định khác nhau.

Còn một cái bẫy ở phía số nhỏ. Bạn thử 25 lần và sự cố xảy ra 0 lần. Công thức sai số chuẩn cho $\sqrt{0\times1/25}=0$, như thể bạn chắc chắn sự cố không bao giờ xảy ra.

Nhưng nếu xác suất thật là $0{,}1$, khả năng không thấy lần nào vẫn là $0{,}9^{25}\approx0{,}072$. Với sự kiện hiếm, hãy dùng cách tính khoảng phù hợp, và chốt số lần thử từ trước. [MC1](lesson:mc-design) đi tiếp từ đây: so theo cặp, phân tầng và control variate.

## F1.10 | Tách nhiễu ra làm hai phần

Trong một điểm benchmark, bao nhiêu nhiễu đến từ việc chọn đề, bao nhiêu đến từ việc sinh câu trả lời? Ta tách thử trên một ví dụ. Giả sử có hai loại đề $A$ và $B$, xuất hiện ngang nhau. Mô hình đúng loại $A$ với xác suất $0{,}2$, loại $B$ với xác suất $0{,}8$. Gọi $X$ là loại đề, $Y$ là kết quả 0/1. Tính chung, $\mathbb{E}[Y]=0{,}5$ và $\operatorname{Var}(Y)=0{,}5\times0{,}5=0{,}25$.

*Trong* mỗi loại, phương sai là $0{,}2\times0{,}8=0{,}16$. *Giữa* hai loại, trung bình $0{,}2$ và $0{,}8$ đều cách $0{,}5$ một khoảng $0{,}3$, nên phương sai là $0{,}3^2=0{,}09$. Cộng lại vừa đúng:

$$\operatorname{Var}(Y)=\mathbb{E}[\operatorname{Var}(Y\mid X)]+\operatorname{Var}(\mathbb{E}[Y\mid X])=0{,}16+0{,}09=0{,}25$$

Sinh thật nhiều câu cho cùng một đề chỉ xóa được phần $0{,}16$. Phần $0{,}09$ vẫn còn cho tới khi bạn có thêm đề.

Nếu biết chính xác xác suất đúng $m(X)$ của từng loại, ta dùng thẳng nó thay cho kết quả 0/1. Với $N$ đề độc lập, phương sai của trung bình giảm từ $0{,}25/N$ xuống $0{,}09/N$. Ý tưởng này gọi là Rao–Blackwell.

Cái khó là chữ "chính xác": tính $m(X)$ có thể rất đắt. Dùng một critic còn sai để thay thì trung bình có thể lệch, và lời hứa giảm phương sai không còn. Expected SARSA ở R8 cũng dùng mẹo này để bớt một nguồn ngẫu nhiên, là việc chọn hành động.

## F1.11 | Trước khi hỏi "bao nhiêu mẫu", hãy hỏi "đo cái gì"

Ta thường quý những ước lượng không thiên lệch, tức đúng về trung bình. Nhưng bạn chỉ chạy một lần, nên điều cần quan tâm là lần đó cách đáp án bao xa. Thước đo cho việc này là sai số bình phương trung bình: $\mathrm{MSE}=\text{phương sai}+\text{độ lệch}^2$. Một cách đo hơi lệch mà rất ổn định có thể thắng một cách đo không lệch mà nhảy lung tung, nhất là khi ít mẫu.

Cũng đừng dùng một con số cho mọi mục đích. Phần thưởng trung bình, xác suất xảy ra một lỗi hiếm và mức điểm của 5% câu tệ nhất là ba đại lượng khác nhau. Sai số chuẩn của trung bình không cho biết gì về phần đuôi. Khi viết báo cáo, hãy nêu rõ bạn đo đại lượng nào, đơn vị lấy mẫu là gì và mỗi mẫu tốn bao nhiêu.

:::far Chịu lệch để bớt nhiễu, ở ba nơi khác nhau
[LA2](lesson:la-projection) có ridge: dự đoán lệch khỏi đích để hệ số thôi nhảy loạn. Ở F1.6, PPO cắt tỉ số để không mẫu nào kéo cả kết quả đi. Và [R7](lesson:rl-td) có hai cách ước lượng giá trị của một trạng thái: đợi hết ván thì đúng về trung bình mà nhiễu, dùng lời đoán của chính mình thì có thể lệch nhưng thường êm hơn. Cả ba đều là đổi độ lệch lấy phương sai trong công thức MSE ở trên.
:::

[[41 summary]]
.items
- Kỳ vọng cộng được mà không cần độc lập. Phương sai thì phải tính thêm hiệp phương sai.
- Với mẫu độc lập, sai số chuẩn của trung bình là $\sigma/\sqrt n$: muốn giảm một nửa phải lấy gấp bốn. LLN nói trung bình đi về đâu, CLT nói nó dao động thế nào.
- Importance sampling cho phép dùng lại mẫu của phân phối khác, nhưng hỏng nhanh khi hai phân phối xa nhau. Hãy nhìn ESS và trọng số lớn nhất.
- Đơn vị lấy mẫu của benchmark thường là câu hỏi. Sinh thêm câu trả lời cho cùng một câu không tạo thêm câu hỏi.
- Phương sai tách được thành phần *trong nhóm* và phần *giữa các nhóm*. Biết chính xác trung bình của từng nhóm thì bỏ được phần thứ nhất.
[[/]]

[[42 quiz]]
.qs
Q: Bệnh có ở 1% dân số. Xét nghiệm phát hiện đúng 99% người bệnh và báo nhầm 5% người khỏe. Bạn dương tính, xác suất bị bệnh khoảng bao nhiêu?
A) 99%
B) 95%
*C) 17%
D) 1%
>A) Con số 99% là $P(+\mid\text{bệnh})$: đã có bệnh thì dễ dương tính. Câu hỏi đi chiều ngược lại, từ dương tính về bệnh.
>B) Có lẽ bạn lấy 100% trừ 5% báo nhầm. Nhưng 5% ấy tính trên người khỏe, mà người khỏe đông gấp 99 lần người bệnh.
>D) Đó là xác suất trước khi xét nghiệm. Kết quả dương tính là một bằng chứng, nó phải kéo con số lên, ở đây là gấp khoảng 17 lần.
E: Theo Bayes, $0{,}0099/(0{,}0099+0{,}0495)\approx16{,}7\%$. Người khỏe đông hơn rất nhiều nên số ca báo nhầm lớn hơn số ca bệnh thật. Con số 99% là $P(+\mid\text{bệnh})$, tức chiều ngược lại, còn 1% là khi bạn chưa biết kết quả xét nghiệm.
S: F1.3

Q: Mô hình đúng khoảng 50% trên một benchmark 500 câu độc lập. Khoảng tin cậy 95% của tỉ lệ đúng là cộng trừ khoảng bao nhiêu điểm phần trăm?
A) $\pm2{,}2$
*B) $\pm4{,}4$
C) $\pm6{,}2$
D) $\pm0{,}1$
>A) Bạn dừng ở sai số chuẩn $\sqrt{0{,}25/500}$. Khoảng 95% còn phải nhân thêm $1{,}96$.
>C) Con số này đến từ $\sqrt{0{,}5/500}$, tức là thiếu thừa số $1-p$. Phương sai của một câu đúng sai là $p(1-p)=0{,}25$.
>D) Bạn quên lấy căn: $0{,}25/500$ là phương sai của trung bình. Thử nghĩ xem, 500 câu mà chính xác tới $0{,}1$ điểm thì quá đẹp.
E: Sai số chuẩn là $\sqrt{0{,}5\times0{,}5/500}\approx0{,}022$, nhân $1{,}96$ được khoảng $4{,}4$ điểm. Dừng ở $2{,}2$ là mới có sai số chuẩn, chưa có khoảng 95%. Ra $6{,}2$ là quên thừa số $1-p$, còn ra $0{,}1$ là quên lấy căn.
S: F1.7

Q: Một đại lượng có độ lệch chuẩn $\sigma=2$. Bạn đo $100$ lần độc lập rồi lấy trung bình. Sai số chuẩn của trung bình ấy bằng bao nhiêu?
A) $0{,}02$
*B) $0{,}2$
C) $0{,}04$
D) $2$
>A) Bạn chia $\sigma$ cho $n=100$. Các lần đo chỉ bù trừ nhau một phần, nên độ lệch chuẩn giảm theo $\sqrt{100}=10$.
>C) Đây là $\sigma^2/n=4/100$, phương sai của trung bình. Lấy căn một lần nữa là ra sai số chuẩn.
>D) Số $2$ là độ dao động của một lần đo. Trung bình của $100$ lần ổn định hơn nhiều vì các sai lệch bù trừ nhau.
E: Sai số chuẩn là $\sigma/\sqrt n=2/10=0{,}2$. Con số $0{,}04$ là phương sai $\sigma^2/n$, còn phải lấy căn. Con số $0{,}02$ đến từ việc chia cho $n$ thay vì $\sqrt n$, còn $2$ là độ lệch chuẩn của một lần đo.
S: F1.1

Q: Với $1\,000$ mẫu, sai số chuẩn của ước lượng Monte Carlo là $0{,}06$. Muốn nó còn $0{,}02$ mà không đổi cách lấy mẫu, bạn cần tổng cộng bao nhiêu mẫu?
A) $3\,000$
*B) $9\,000$
C) $1\,732$
D) $81\,000$
>A) Gấp $3$ số mẫu chỉ làm sai số giảm $\sqrt3$ lần, còn khoảng $0{,}035$. Bạn đang coi sai số giảm theo $1/n$.
>C) Bạn lấy căn của $3$ trong khi phải bình phương nó. Nhiều hơn có $1{,}7$ lần số mẫu thì sai số mới còn khoảng $0{,}046$.
>D) Bạn đã bình phương hai lần. Gấp $81$ lần số mẫu thì sai số giảm tới $9$ lần, trong khi đề chỉ cần $3$ lần.
E: Sai số tỉ lệ với $1/\sqrt n$. Muốn nó nhỏ đi $3$ lần thì $\sqrt n$ phải gấp $3$, tức $n$ gấp $9$. Lấy gấp ba số mẫu là coi sai số giảm theo $1/n$, thật ra nó chỉ giảm $\sqrt3\approx1{,}73$ lần.
S: F1.1

Q: Bạn lấy trung bình của $n$ mẫu độc lập, cùng phân phối, phương sai hữu hạn. Định lý giới hạn trung tâm cho biết thêm điều gì mà luật số lớn chưa nói?
A) Trung bình mẫu tiến về kỳ vọng khi $n$ tăng dần
*B) Sai số quanh kỳ vọng có hình chuông khi $n$ lớn
C) Từng mẫu riêng lẻ có hình chuông khi $n$ lớn
D) Sai số có đúng hình chuông với mọi $n$ hữu hạn
>A) Đây đúng là điều luật số lớn đã nói rồi. Câu hỏi cần phần thêm vào: trên đường đi, trung bình dao động theo hình gì.
>C) Hình chuông là của trung bình mẫu. Từng lần tung xúc xắc vẫn chỉ ra $1$ tới $6$, dù bạn tung bao nhiêu lần.
>D) Với $n$ hữu hạn, hình chuông chỉ là xấp xỉ. Trung bình của $3$ lần tung đồng xu chỉ nhận $4$ giá trị, chưa thể là đường cong trơn.
E: Luật số lớn nói trung bình đi về đâu. Định lý giới hạn trung tâm nói trên đường đi nó dao động ra sao: gần với hình chuông, độ rộng khoảng $\sigma/\sqrt n$. Với $n$ hữu hạn đó là xấp xỉ, và dữ liệu gốc thì giữ nguyên hình dạng của nó.
S: F1.1

Q: Hai loại đề xuất hiện ngang nhau, xác suất đúng là $0{,}2$ và $0{,}8$. Phương sai của kết quả 0/1 tách ra thế nào?
*A) $0{,}16$ trong mỗi loại, cộng $0{,}09$ giữa hai loại
B) $0{,}25$ trong mỗi loại, cộng $0{,}09$ giữa hai loại
C) $0{,}16$ trong mỗi loại, cộng $0{,}30$ giữa hai loại
D) $0{,}32$ trong mỗi loại, cộng $0{,}18$ giữa hai loại
>B) Số $0{,}25$ là phương sai chung của cả hai loại gộp lại. Cộng thêm $0{,}09$ thì bạn đã đếm phần giữa hai loại hai lần.
>C) Số $0{,}30$ mới là khoảng cách từ mỗi trung bình tới $0{,}5$. Phương sai cần bình phương khoảng cách ấy, thành $0{,}09$.
>D) Bạn cộng hai loại mà quên mỗi loại chỉ chiếm một nửa. Tổng $0{,}50$ vượt cả $0{,}25$, mức cao nhất của một kết quả 0/1.
E: Trong mỗi loại, $0{,}2\times0{,}8=0{,}16$. Giữa hai loại, mỗi trung bình cách $0{,}5$ một khoảng $0{,}3$ nên phương sai là $0{,}3^2=0{,}09$. Hãy tự kiểm bằng tổng: nó phải bằng phương sai chung $0{,}5\times0{,}5=0{,}25$. Hay sai nhất là quên bình phương $0{,}3$.
S: F1.10

Q: Vẫn hai loại đề ngang nhau, xác suất đúng $0{,}2$ và $0{,}8$, và bạn có $N$ đề độc lập. Thay kết quả 0/1 của mỗi đề bằng đúng xác suất $m(X)$ của loại đề ấy thì điểm trung bình thay đổi ra sao?
A) Kỳ vọng giữ nguyên, phương sai về $0$
*B) Kỳ vọng giữ nguyên, phương sai còn $0{,}09/N$
C) Kỳ vọng giữ nguyên, phương sai còn $0{,}16/N$
D) Kỳ vọng lệch đi, phương sai còn $0{,}09/N$
>A) Phương sai về $0$ khi không còn gì ngẫu nhiên. Ở đây bạn vẫn bốc đề, và loại đề bốc trúng vẫn làm điểm thay đổi.
>C) Bạn giữ nhầm phần. Biết $m(X)$ thì hết nhiễu do sinh câu trả lời, tức phần $0{,}16$. Phần do bốc đề mới ở lại.
>D) Phương sai bạn tính đúng. Còn trung bình của $m(X)$ là $(0{,}2+0{,}8)/2=0{,}5$, bằng hệt trung bình của kết quả 0/1.
E: Ta bỏ được phần nhiễu $0{,}16$ do sinh câu trả lời, còn phần $0{,}09$ do bốc đề thì ở lại. Kỳ vọng không lệch vì trung bình của $m(X)$ đúng bằng $\mathbb{E}[Y]$. Điều này cần $m(X)$ chính xác, thứ có thể rất đắt; một critic còn sai có thể làm lệch kết quả.
S: F1.10
[[/]]
