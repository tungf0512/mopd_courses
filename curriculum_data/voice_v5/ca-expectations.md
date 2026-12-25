@lesson ca-expectations | CA3 | Đạo hàm Kỳ vọng: Product Rule, Leibniz Boundaries, Score & Pathwise
@sig meaning.h3.p.p.formula.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.formula.h3.p.p.h3.p.p.p.h3.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
Đạo hàm của kỳ vọng: đủ mọi con đường, kể cả cái biên đang chạy
@short
Đạo hàm của kỳ vọng
@lede
Bạn chỉnh tham số của một policy. Câu trả lời nó sinh ra thay đổi, điểm thưởng cũng có thể thay đổi. Điểm trung bình tăng hay giảm bao nhiêu? Muốn trả lời đúng, bạn phải đếm đủ mọi con đường mà tham số tác động tới kết quả.
@studio
- Dùng một tổng hữu hạn và một tích phân, giải thích cho bạn bè bốn loại đóng góp vào đạo hàm của kỳ vọng: qua hàm bên trong, qua phân phối, qua biên, và đi xuyên qua mẫu.
- Tự suy ba đạo hàm trong bài: kỳ vọng của $\theta X$ với $X$ là Bernoulli, kỳ vọng của phân phối đều trên $(0,\theta)$, và kỳ vọng của $X^2$ với $X$ là Gaussian.
- Lấy một loss có lấy mẫu mà bạn đang dùng. Viết ra: mục tiêu thật là kỳ vọng nào, mẫu nằm trong miền nào, phần nào đang bị `detach`, và gradient mà mã của bạn tính là đạo hàm của hàm nào?
@body

[[0 meaning]]
.why Policy gradient, VAE và diffusion đều phải lấy đạo hàm của một trung bình trên các mẫu, trong khi cách lấy mẫu cũng phụ thuộc tham số. Bỏ sót một phần đóng góp thì mã vẫn chạy, loss vẫn nhúc nhích, chỉ là bạn đang tối ưu một thứ khác. Vì vậy ta tìm cho đủ các phần trước, rồi mới bàn chuyện ước lượng nào ít nhiễu hơn.
.learn
- Suy phần đóng góp của hàm và của phân phối khi tập giá trị hữu hạn và cố định.
- Nêu một điều kiện đủ để được đưa đạo hàm vào trong tích phân.
- Tính một ví dụ có biên di động, rồi giải lại nó bằng cách đổi biến.
- Hiểu vì sao ngưỡng rời rạc chặn đường đi qua mẫu, và baseline thay đổi phương sai như thế nào.
.pre CA1 và B7 về đạo hàm và quy tắc chuỗi, PB1 tới PB3 về kỳ vọng và mật độ, F3 về score function; LA1 về hình dạng ma trận.
.next MR2 về gradient bị mất khi ngắt đường qua phép lấy mẫu, KD2 về gradient trong OPD, PG3 về baseline tính từ một nhóm mẫu.
[[/]]

## CA3.1 | Tham số tác động qua hai con đường

Đặt mục tiêu là $J(\theta)=\mathbb E_{X\sim p_\theta}[f_\theta(X)]$. Nhìn kỹ sẽ thấy $\theta$ xuất hiện hai lần: trong hàm $f_\theta$ và trong phân phối $p_\theta$. Hãy nghĩ tới điểm trung bình của một lớp học. Nó có thể đổi vì thầy đổi cách chấm, hoặc vì học sinh trong lớp thay đổi. F3 đã lo trường hợp cách chấm đứng yên, chỉ học sinh thay đổi. Giờ cả hai cùng đổi.

Bắt đầu từ trường hợp dễ nhất: $X$ nhận hữu hạn giá trị, tập giá trị không đổi, và $p_\theta(x)$ dương, khả vi. Kỳ vọng khi ấy chỉ là một tổng, nên ta lấy đạo hàm từng số hạng theo quy tắc tích: $J'=\sum_x[p'_\theta(x)f_\theta(x)+p_\theta(x)\,\partial_\theta f_\theta(x)]$. Nửa sau đã là một trung bình, vì mỗi số hạng được nhân với $p_\theta(x)$. Nửa đầu thì chưa, vì nó nhân với $p'_\theta(x)$. Ta dùng lại mẹo ở F3, nhân rồi chia cho $p$: $p'=p\cdot(p'/p)=p\cdot\partial_\theta\log p$. Thế là cả hai nửa đều ước lượng được từ mẫu.

Hai điều kiện đang làm việc thật ở đây: "xác suất dương" để được chia cho $p$, và "tập giá trị cố định" để tổng không có số hạng nào mọc thêm hay biến mất khi $\theta$ đổi. CA3.4 sẽ bỏ điều kiện thứ hai để xem chuyện gì xảy ra.

[[4 formula]]
% công thức (giữ nguyên): \nabla_\theta J=\mathbb E_{p_\theta}[\nabla_\theta f_\theta(X)+f_\theta(X)\nabla_\theta\log p_\theta(X)]
.cap Số hạng đầu: cách chấm thay đổi. Số hạng sau: những mẫu được rút ra thay đổi. Nếu $f$ không phụ thuộc trực tiếp $\theta$ thì chỉ còn số hạng sau.
[[/]]

[[5 anim]]
% scene=pgstep id=anim-ca-expectations-1
.lens Score function cho ta đạo hàm mà không cần đi xuyên qua mẫu: chỉ cần biết mẫu được bao nhiêu điểm và xác suất của nó đổi ra sao.
[[/]]

[[6 conceptlab]]
% model=policy_gradient id=ca-expectations-lab-1
.lens Đổi baseline và xem kỳ vọng của gradient có nhúc nhích không. Rồi bật chế độ lọc mẫu theo kết quả và thử lại. Vì sao lần này baseline không còn vô hại?
[[/]]

## CA3.2 | Hàm bằng 0 mà đạo hàm vẫn khác 0

Ta thử công thức trên một ví dụ có đủ cả hai đường. Cho $X\sim\text{Bernoulli}(p)$ với $p=\sigma(\theta)$, và $f_\theta(X)=\theta X$. Kỳ vọng là $J=\theta p$. Vì sigmoid có $dp/d\theta=p(1-p)$, đạo hàm đúng là $p+\theta p(1-p)$.

Giờ tính theo hai đường. Đường qua hàm cho $\mathbb E[X]=p$. Đường qua phân phối cần score của Bernoulli, là $X-p$ như ở F3.4, và cho $\mathbb E[\theta X(X-p)]$. Do $X$ chỉ là 0 hoặc 1 nên $X^2=X$, và $\mathbb E[X(X-p)]=p-p^2=p(1-p)$. Đường này đóng góp $\theta p(1-p)$. Cộng lại vừa khớp. Giữ một trong hai thì bạn đang trả lời một câu hỏi khác.

Tại $\theta=0$ có chuyện đáng để ý: $f_\theta(X)=0$ với mọi mẫu bạn rút được, vậy mà $J'=\tfrac12$. Giá trị bằng 0 không kéo theo đạo hàm bằng 0. Cùng một lý do, hai chương trình in ra cùng một loss vẫn có thể có gradient khác nhau, chỉ vì một bên có `stop_gradient`, lệnh giữ nguyên giá trị nhưng cắt đường gradient đi qua nó.

Cho nên khi kiểm tra bằng sai phân, bạn phải biết mình đang kiểm tra cái gì. Muốn kiểm tra loss thay thế, tức cái loss viết ra chỉ để `backward()` cho đúng gradient mình cần, thì giữ cố định đúng những thứ nó coi là hằng số. Muốn đạo hàm của mục tiêu thật thì phải tính cả đường qua phân phối.

:::far Hai đường này trong chưng cất on-policy
Ở OPD, student tự viết đoạn đầu câu rồi teacher chấm token kế tiếp. Tham số student vì thế cũng nằm ở hai chỗ: trong loss tại từng vị trí, và trong việc đoạn đầu nào được viết ra. Nhiều bản cài đặt coi đoạn đầu là dữ liệu cố định, tức là chủ ý bỏ đường qua phân phối. [MR2](lesson:mr2) dựng một ví dụ hai bước, nơi phần bị bỏ chính là toàn bộ gradient. Trong mã của bạn, đường nào đang mở?
:::

## CA3.3 | Đưa đạo hàm vào trong tích phân, có phải lúc nào cũng được?

Với tổng hữu hạn, đạo hàm của tổng bằng tổng các đạo hàm, khỏi bàn. Với biến liên tục, kỳ vọng là tích phân, tức một giới hạn, và CA1 đã nhắc rằng đổi thứ tự hai giới hạn có thể đổi kết quả. Có một điều kiện *đủ* hay dùng: quanh giá trị $\theta$ đang xét, hàm dưới dấu tích phân khả vi theo $\theta$, và độ lớn của đạo hàm ấy luôn nằm dưới một hàm không phụ thuộc $\theta$ có tích phân hữu hạn (cộng thêm vài điều kiện khả tích thông thường). Cái "trần" chung này bảo đảm không có phần nào lén phình to khi ta lấy giới hạn. Đây chưa phải điều kiện cần, có những trường hợp không thỏa mà phép đổi chỗ vẫn đúng. Nhưng bạn luôn phải có *một* lý do nào đó.

Nếu chỉ biết từng điểm khả vi thì hỏng ở đâu? Hàm có thể dồn khối lượng vào một vùng ngày càng hẹp. Nhìn từng điểm thì đâu cũng yên, còn tổng thì đổi hẳn. Vì vậy, khi gặp một bộ lấy mẫu hay một phần thưởng có chỗ đứt đoạn, hãy hỏi ba câu: biên có di chuyển theo $\theta$ không, có ngưỡng nào không, tập giá trị có đổi không? Đồ thị autograd chạy trơn tru không trả lời được những câu này.

## CA3.4 | Cái biên đang chạy cũng mang theo xác suất

Giờ ta bỏ điều kiện "tập giá trị cố định". Cho $X$ phân phối đều trên $(0,\theta)$, $\theta>0$. Mật độ là $1/\theta$ ở mọi chỗ trong đoạn, nên hàm dưới dấu tích phân là $h(x,\theta)=x/\theta$. Kỳ vọng là $J=\int_0^\theta\frac x\theta\,dx=\frac\theta2$, và đạo hàm phải là $\tfrac12$.

Thử tính theo cách quen tay là đưa đạo hàm vào trong: $\int_0^\theta-\frac{x}{\theta^2}\,dx=-\tfrac12$. Sai cả dấu! Đi bằng score cũng vậy: log mật độ là $-\log\theta$, score là $-1/\theta$, và $\mathbb E[X\cdot(-1/\theta)]=-\tfrac12$. Phần còn thiếu nằm ở biên. Khi $\theta$ tăng, đoạn thẳng dài thêm ở đầu bên phải, và mỗi mẩu mới mang theo giá trị của hàm tại đó, $h(\theta,\theta)=1$. Cộng vào: $-\tfrac12+1=\tfrac12$.

:::slow Mất một nửa, được thêm một: từ đâu ra?
Thay đoạn thẳng bằng một lớp học. Bốn bạn có điểm 1, 2, 3, 4, trung bình $10/4=2{,}5$. Một bạn điểm 5 vào lớp.

Bốn bạn cũ vẫn có tổng 10 điểm, nhưng giờ chia cho 5, nên phần của họ tụt từ $2{,}5$ xuống $2$, mất $\tfrac12$. Bạn mới góp $5/5=1$. Trung bình thành $3$, tăng đúng $-\tfrac12+1=\tfrac12$.

Đưa đạo hàm vào trong tích phân là chỉ nhìn bốn bạn cũ.
:::

**Quy tắc Leibniz** dưới đây ghi đủ cả ba phần cho một đoạn $[a(\theta),b(\theta)]$ hữu hạn và các hàm đủ trơn: phần bên trong, phần biên trên mang vào, và phần biên dưới mang đi. Nếu hai biên đứng yên thì $a'=b'=0$ và hai phần sau biến mất. Với mô hình ngôn ngữ, từ điển không đổi theo $\theta$, nên bạn hiếm khi thấy hai phần này trong công thức policy gradient.

[[16 formula]]
% công thức (giữ nguyên): \frac{d}{d\theta}\int_{a(\theta)}^{b(\theta)}h(x,\theta)dx=\int_{a(\theta)}^{b(\theta)}\partial_\theta h(x,\theta)dx+h(b(\theta),\theta)b'(\theta)-h(a(\theta),\theta)a'(\theta)
.cap Tích phân là phần bên trong đổi. Hai số hạng sau là giá trị hàm tại mỗi biên nhân với tốc độ biên ấy di chuyển.
[[/]]

## CA3.5 | Dời sự ngẫu nhiên ra ngoài

Đếm biên rất dễ sót, nên người ta hay tìm cách để biên và phân phối đều đứng yên. Cách đó dùng được khi ta viết được mẫu thành $X=g_\theta(\varepsilon)$, trong đó $\varepsilon$ rút từ một phân phối cố định không dính tới $\theta$. Khi ấy mọi tác động của $\theta$ đều nằm trong hàm, và nếu phép đổi chỗ hợp lệ thì $J'=\mathbb E[\partial_\theta f_\theta(X)+\partial_xf_\theta(X)\,\partial_\theta g_\theta(\varepsilon)]$. Số hạng sau là quy tắc chuỗi: nhích $\theta$ thì mẫu dời đi, mẫu dời thì điểm đổi. Đó là **reparameterization**, còn gọi là gradient pathwise vì đạo hàm đi xuyên qua mẫu.

Làm lại ví dụ vừa rồi: viết $X=\theta\varepsilon$ với $\varepsilon$ đều trên $(0,1)$. Đạo hàm của $X$ theo $\theta$ là $\varepsilon$, trung bình bằng $\tfrac12$. Ra đúng đáp án mà không phải nghĩ tới biên nào.

Với Gaussian cũng vậy. Cho $X=\mu+\sigma\varepsilon$, $\varepsilon\sim\mathcal N(0,1)$, $\sigma>0$ và $f(x)=x^2$. Kỳ vọng là $J=\mu^2+\sigma^2$. Đạo hàm đi qua mẫu là $2X$ theo $\mu$ và $2X\varepsilon$ theo $\sigma$, trung bình lần lượt bằng $2\mu$ và $2\sigma$, khớp với $J$. Trong mã, người ta hay học $\rho=\log\sigma$ để $\sigma$ luôn dương. Khi ấy đạo hàm theo $\rho$ là $2\sigma^2$, do quy tắc chuỗi nhân thêm một $\sigma$. Vẫn phân phối ấy mà gradient mang giá trị khác, nên đừng so hai con số này với nhau.

## CA3.6 | Ngưỡng rời rạc, và chuyện ai nhiễu hơn ai

Vậy cứ đổi biến là xong mọi việc? Thử với Bernoulli. Ta viết được $X=1$ nếu $U<p$ và $X=0$ nếu không, với $U$ đều trên $(0,1)$. Giữ $U$ cố định rồi nhích $p$ một chút: gần như chắc chắn $X$ không đổi, nên đạo hàm qua mẫu bằng 0. Nhưng $\mathbb E[X]=p$ nên đạo hàm đúng là 1. Toàn bộ thay đổi nằm ở những $U$ mà ngưỡng vừa quét qua, và đó là một cái biên di động nữa. Đây cũng là chỗ đứt ở F3.1, nhìn từ phía tích phân. Những cách như nới lỏng thành hàm trơn hay straight-through thay phép toán này bằng một phép toán khác để có gradient mà dùng. Chúng hữu ích, nhưng không phải đạo hàm chính xác của mục tiêu gốc.

Khi cả score function lẫn pathwise đều dùng được, ta mới so xem bên nào ít nhiễu hơn, và câu trả lời tùy vào hàm, phân phối, cách tham số hóa. Với score function, người ta thường trừ một baseline $b$ thỏa $\mathbb E[b\cdot\text{score}]=0$ để trung bình không đổi. Cách an toàn quen thuộc là để $b$ không phụ thuộc hành động. Cũng có những baseline phụ thuộc hành động mà vẫn đúng, nếu ta cộng thêm phần bù thích hợp. Nhưng đúng về trung bình chưa có nghĩa là ít nhiễu hơn: ví dụ Bernoulli ở F3 cho thấy một baseline hợp lệ vẫn có thể làm phương sai tăng.

Một ví dụ nhỏ cho thấy phương sai đến từ đâu. Cho $X\sim\mathcal N(\mu,1)$ và $f(X)=1$, một hằng số. Mục tiêu bằng 1 nên đạo hàm bằng 0. Score function trả về $X-\mu$: trung bình đúng bằng 0, nhưng phương sai bằng 1, tức là nó nhiễu vô cớ. Pathwise trả về đúng 0 ở mọi mẫu, vì hằng số không có độ dốc. Trừ baseline $b=1$ thì score function cũng thành 0 ở mọi mẫu. Trong ví dụ này pathwise thắng rồi hòa, còn với hàm khác thì phải tính lại.

## CA3.7 | Tìm đủ phần rồi mới giảm nhiễu

Khi ngồi trước một mục tiêu có lấy mẫu, bạn có thể đi theo thứ tự này. Viết $J$ ra. Ghi phân phối và miền giá trị của mẫu. Đánh dấu những chỗ $\theta$ xuất hiện, kể cả ở biên. Nói rõ thứ gì đang được giữ cố định, và lý do được phép đưa đạo hàm vào trong. Sau đó mới nghĩ tới phương sai, vì một ước lượng rất ít nhiễu của một đạo hàm sai vẫn đều đặn đưa bạn tới sai chỗ.

Lab dưới đây tính từng phần cho các ví dụ trong bài bằng tổng hữu hạn và công thức chính xác, không lấy mẫu, nên bạn đối chiếu được từng con số.

[[26 code]]
.title CA3 · Cộng từng phần của đạo hàm
.prompt Trước khi mở mã, hãy tự tính hai phần đóng góp cho $\theta X$ tại $\theta=0$ và $\theta=1$, rồi phần bên trong và phần biên cho phân phối đều. Sau đó đổi $\mu$ hoặc $\sigma$ và đoán ba đạo hàm của $\mathbb E[X^2]$.
.explain Tại $\theta=1$, đường qua hàm cho $0{,}731$, đường qua phân phối cho $0{,}197$, cộng lại $0{,}928$, đúng bằng đạo hàm chính xác. Với phân phối đều, $-\tfrac12$ và $1$ cộng lại thành $\tfrac12$. Với $\mu=2$, $\sigma=3$, đạo hàm theo $\sigma$ là 6 còn theo $\log\sigma$ là 18.
[[/]]

## CA3.8 | Cùng một đạo hàm, nhiễu khác nhau hơn bảy lần

Ví dụ hàm hằng ở CA3.6 hơi đặc biệt, vì pathwise ở đó không nhiễu chút nào. Ta đo lại trên một hàm có độ dốc thật. Cho $x=\mu+z$ với $z$ chuẩn tắc, và ta muốn đạo hàm của $\mathbb E[x^2]$ theo $\mu$. Vì $\mathbb E[x^2]=\mu^2+1$, đáp án là $2\mu$, tức bằng 2 tại $\mu=1$. Có ba cách ước lượng từ một mẫu:

- **Đi qua mẫu** (pathwise): $2x$. Trung bình 2, phương sai 4.
- **Score function**: $x^2(x-\mu)$. Trung bình cũng là 2, phương sai 30.
- **Score function trừ baseline 2**: $(x^2-2)(x-\mu)$. Trung bình vẫn là 2, phương sai 18.

Cả ba đều đúng về trung bình. Phương sai của trung bình $n$ mẫu bằng phương sai một mẫu chia $n$, nên để có cùng độ chính xác, cách thứ hai cần số mẫu gấp $30/4=7{,}5$ lần cách đầu. Cách đầu lợi thế vì nó dùng thêm thông tin: nó biết hàm dốc thế nào quanh $x$. Score function chỉ biết *giá trị* của hàm, nên phải dò độ dốc bằng cách so các mẫu với nhau.

Mốc 2 ở đây chính là trung bình $\mathbb E[x^2]$, lựa chọn quen tay. F3.3 có công thức cho mốc tốt nhất, và nó không ra 2. Bạn thử tính xem; đáp số là mốc $4$, với phương sai $14$.

RL cho mô hình ngôn ngữ vẫn phải dùng score function, vì token là rời rạc và bộ chấm thường không cho đạo hàm. Đường đi xuyên qua mẫu bị chặn, đúng như ví dụ Bernoulli ở trên. Baseline và thật nhiều rollout là cái giá phải trả cho phần thông tin bị thiếu ấy.

[[32 summary]]
.items
- Đạo hàm của kỳ vọng có phần đi qua hàm và phần đi qua phân phối. Hàm bằng 0 tại điểm đang xét chưa có nghĩa là đạo hàm bằng 0.
- Khi tập giá trị di chuyển theo tham số, phải cộng thêm phần đóng góp ở biên. Bỏ quên nó có thể sai cả dấu.
- Đi xuyên qua mẫu được hay không là một câu hỏi, cách nào ít nhiễu hơn là câu hỏi khác. Với token rời rạc, câu trả lời cho câu đầu là không.
- Baseline hợp lệ giữ nguyên trung bình của gradient, còn phương sai thì có thể giảm hoặc tăng.
[[/]]

[[33 reflist]]
[[/]]

[[34 quiz]]
.qs
Q: $X\sim\text{Bernoulli}(p)$ với $p=\sigma(\theta)$ và $f_\theta(X)=\theta X$. Tại $\theta=1$ thì $p\approx0{,}731$. Đạo hàm của $\mathbb E[f_\theta(X)]$ theo $\theta$ là bao nhiêu?
A) $0{,}731$
B) $0{,}197$
*C) $0{,}928$
D) $0{,}534$
>A) Bạn chỉ đếm đường qua hàm, $\mathbb E[X]=p$. Khi $\theta$ tăng thì $p$ cũng tăng, nên phân phối của $X$ đổi theo.
>B) Bạn chỉ đếm đường qua phân phối, $\theta p(1-p)$. Còn thiếu phần $\mathbb E[X]=p$ do hàm $\theta X$ đổi trực tiếp.
>D) Bạn đã trừ phần qua phân phối thay vì cộng. Score của Bernoulli là $X-p$, và $\mathbb E[\theta X(X-p)]=\theta p(1-p)$ dương.
E: $J=\theta p$, nên $J'=p+\theta p(1-p)\approx0{,}731+0{,}197=0{,}928$. $\theta$ có mặt cả trong hàm lẫn trong phân phối, và bỏ một đường là trả lời một câu hỏi khác.
S: CA3.2

Q: $X$ phân phối đều trên $(0,\theta)$. Trong đạo hàm của $\mathbb E[X]$ theo quy tắc Leibniz, phần bên trong và phần biên lần lượt bằng bao nhiêu?
A) $1/2$ và $0$
B) $0$ và $1/2$
C) $-1/2$ và $0$
*D) $-1/2$ và $1$
>A) Bạn đã lấy cả đáp án $1/2$ làm phần bên trong. Đạo hàm của $x/\theta$ theo $\theta$ là $-x/\theta^2$, tích phân ra $-1/2$.
>B) Hàm dưới dấu tích phân là $x/\theta$, có chứa $\theta$ qua mật độ $1/\theta$, nên phần bên trong không bằng 0.
>C) Bạn quên phần biên. Biên phải $b(\theta)=\theta$ chạy với tốc độ 1 và mang theo giá trị hàm $h(\theta,\theta)=1$.
E: Phần bên trong là $\int_0^\theta -x/\theta^2\,dx=-1/2$. Phần biên là $h(\theta,\theta)\cdot b'(\theta)=1\cdot1$. Cộng lại được $1/2$, đúng bằng đạo hàm của $\theta/2$; bỏ phần biên thì sai cả dấu.
S: CA3.4

Q: $X=1$ nếu $U<p$, ngược lại $X=0$, với $U$ đều trên $(0,1)$. Giữ $U$ cố định thì đạo hàm của $X$ theo $p$ hầu như luôn bằng 0. Vậy đạo hàm của $\mathbb E[X]$ theo $p$ có bằng 0 không?
*A) Không, vì ngưỡng di chuyển theo $p$ và quét qua các mẫu
B) Có, vì autograd cũng trả về 0 ở từng mẫu như vậy
C) Có, nếu ta cố định seed cho mọi lần rút $U$
D) Không tồn tại, vì $X$ nhảy bậc khi $U$ chạm $p$
>B) Autograd chỉ đi theo đường qua mẫu với $U$ cố định. Nó bỏ sót những $U$ mà ngưỡng vừa quét qua, nơi $X$ đổi từ 0 sang 1.
>C) Cố định seed chính là giữ $U$ cố định, tức đúng phép tính đang bỏ sót phần thay đổi ở ngưỡng.
>D) Từng mẫu nhảy bậc, nhưng trung bình $\mathbb E[X]=p$ thì trơn theo $p$, nên đạo hàm tồn tại và bằng 1.
E: $\mathbb E[X]=p$ nên đạo hàm bằng 1. Toàn bộ thay đổi nằm ở những $U$ mà ngưỡng $p$ vừa quét qua, một cái biên di động. Score function vẫn cho đạo hàm đúng, còn đường đi qua mẫu thì bị chặn.
S: CA3.6

Q: Đọc xong CA3.8, một bạn kết luận: "Gradient đi qua mẫu lúc nào cũng ít nhiễu hơn score function." Bạn đáp thế nào?
A) Đúng, vì nó dùng thêm thông tin về độ dốc của hàm
*B) Chưa chắc, còn tùy hàm, phân phối và cách tham số hóa
C) Đúng, miễn là hai cách dùng cùng một số mẫu như nhau
D) Sai, vì chỉ cần thêm baseline là score function thắng
>A) Thông tin về độ dốc giúp trong ví dụ $x^2$, nhưng đó là một ví dụ. Bài không đưa ra định lý nào cho mọi hàm.
>C) Cùng số mẫu thì so sánh mới công bằng, nhưng bên nào nhiễu hơn vẫn tùy hàm và phân phối, không tùy số mẫu.
>D) Baseline hợp lệ giữ đúng trung bình, còn phương sai có thể giảm hoặc tăng. Ở CA3.8, có baseline rồi score function vẫn nhiễu gấp $4{,}5$ lần.
E: Trong các ví dụ của bài, pathwise có lợi thế, nhưng không có định lý nào bảo đảm điều đó cho mọi hàm. Bên nào ít nhiễu hơn tùy vào hàm, phân phối, cách tham số hóa và baseline, nên phải tính lại cho từng bài toán.
S: CA3.6

Q: Pathwise có phương sai 4, score function có phương sai 30. Để có cùng sai số chuẩn, score function cần số mẫu gấp mấy lần?
A) $2{,}7$
B) $4{,}5$
*C) $7{,}5$
D) $30$
>A) Đó là $\sqrt{7{,}5}$, tỉ lệ giữa hai sai số chuẩn khi hai bên dùng cùng số mẫu. Đề hỏi tỉ lệ số mẫu.
>B) $4{,}5$ là $18/4$, dùng phương sai của score function đã trừ baseline. Đề so với score function không có baseline, phương sai 30.
>D) Bạn đã lấy thẳng phương sai 30, quên rằng pathwise cũng có phương sai 4. Tỉ lệ số mẫu là tỉ lệ của hai phương sai.
E: Phương sai của trung bình bằng phương sai một mẫu chia cho số mẫu, nên tỉ lệ cần là $30/4=7{,}5$. Số $2{,}7$ là căn bậc hai của nó, tức tỉ lệ sai số chuẩn khi hai bên dùng cùng số mẫu.
S: CA3.8
[[/]]
