@lesson g1-grad | F3 | Ước lượng Gradient: score-function vs reparam
@sig meaning.p.mathdeep.mathdeep.key.viz.code.h3.p.anim.conceptlab.h3.mathdeep.h3.mathdeep.h3.p.ul.key.code.h3.p.h3.ol.warn.reflist.h3.p.p.h3.p.reflist.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Lấy gradient khi ở giữa có một lần tung xúc xắc
@short
Ước lượng gradient
@lede
Mô hình bốc ngẫu nhiên một câu trả lời, người chấm cho điểm. Làm sao biết phải chỉnh trọng số theo hướng nào, khi giữa trọng số và điểm số có một lần bốc thăm? Có hai lối ra: một lối dẫn tới REINFORCE, một lối dẫn tới VAE.
@studio
- Lấy một bài toán bạn quen, có một bước chọn ngẫu nhiên. Giải thích ba cách lấy gradient cho nó: cộng hết mọi lựa chọn, dùng score-function, và dùng một quy tắc backward giả định như straight-through.
- Tự suy lại ví dụ $f(A)=A^2$ với $A\in\{0,1\}$: vì sao straight-through cho kỳ vọng $2p$ trong khi đạo hàm đúng là $1$? Phép tính đã dùng những điều kiện nào?
- Chọn cách lấy gradient cho một dự án của bạn. Cân nhắc: hàm thưởng có khả vi không, có bao nhiêu lựa chọn, mỗi lần chấm tốn bao nhiêu. Phần nào bạn đã kiểm chứng được, phần nào mới là phỏng đoán?
@body

[[0 meaning]]
.why Ta không thể lan truyền ngược xuyên qua việc bốc một token hay qua một bộ chấm điểm bên ngoài. RL cho LLM vì thế dựa vào score-function estimator, chỉ cần điểm của mẫu đã bốc và gradient log-xác suất của nó. Cái giá là ước lượng rất nhiễu, và phần lớn ý tưởng trong GRPO, RLOO, DAPO, GSPO là những cách khác nhau để giảm hoặc kiểm soát **độ nhiễu** đó.
.learn
- Chứng minh được mẹo đạo hàm của log qua từng dòng, và biết nó cần điều kiện gì.
- Chứng minh baseline không gây lệch, và hiểu vì sao lấy trung bình phần thưởng làm baseline chưa chắc đã tốt nhất.
- Tính tay phương sai của ước lượng gradient trên một ví dụ Bernoulli.
- Nối được REINFORCE với reward-to-go, advantage, RLOO và GRPO.
- So ba cách lấy gradient (cộng hết, score-function, backward giả định) trên một ví dụ đủ nhỏ để biết đáp án.
.pre F1 (kỳ vọng, phương sai, Monte Carlo), đạo hàm và quy tắc chuỗi.
.next R3 (REINFORCE), R4 (PPO), Chương 2 (GRPO), U1 (Dr. GRPO), U2 (GSPO), FW2 (tự viết REINFORCE).
[[/]]

Rất nhiều mục tiêu huấn luyện có chung một dạng: $J(\theta)=\mathbb{E}_{x\sim p_\theta}[f(x)]$. Trong RL, $x$ là câu trả lời và $f$ là phần thưởng của nó. Trong VAE, một mô hình sinh nén dữ liệu thành biến ẩn rồi dựng lại, $x$ là biến ẩn và $f$ nằm trong hàm mục tiêu ELBO.

Cái khó là tham số $\theta$ nằm ngay trong phân phối dùng để bốc $x$. Nhích $\theta$ thì điểm $f(x)$ của từng mẫu đứng yên, nhưng khả năng gặp từng mẫu thay đổi, nên trung bình vẫn đổi. Nếu cứ thế đưa $\nabla_\theta$ vào trong kỳ vọng, ta được $\mathbb{E}[\nabla_\theta f(x)]=0$, tức là bỏ sót đúng phần thay đổi ấy. Có hai cách gỡ.

[[2 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta \mathbb{E}_{p_\theta}[f(x)]=\mathbb{E}_{p_\theta}\big[f(x)\,\nabla_\theta \log p_\theta(x)\big]
.name Cách 1: score-function estimator, tức REINFORCE
.read
- \nabla_\theta \log p_\theta(x) :: Gọi là "score": muốn mẫu $x$ dễ xuất hiện hơn thì chỉnh $\theta$ theo hướng này.
- f(x)\,\nabla_\theta\log p_\theta(x) :: Nhân hướng ấy với phần thưởng rồi lấy trung bình trên các mẫu, ta được gradient.
.whole Công thức cần tập các kết quả có thể xảy ra không đổi theo $\theta$ và cần được phép đổi thứ tự đạo hàm với kỳ vọng. Nó không cần $f$ khả vi theo $x$. Nếu chính $f$ cũng chứa $\theta$ thì phải cộng thêm $\mathbb{E}[\partial_\theta f_\theta]$.
.intuition Bốc một mẫu, xem điểm, rồi đẩy xác suất của mẫu đó lên nhiều hay ít tùy điểm. Vì chỉ dựa vào điểm số của những mẫu tình cờ bốc được, ước lượng này thường khá nhiễu.
.origin Mẹo đạo hàm của log: $\nabla p=p\,\nabla\log p$. Thay vào $\nabla\int f\,p\,dx$ là ra công thức.
[[/]]

[[3 mathdeep]]
% công thức (giữ nguyên): x=g_\theta(\epsilon),\;\epsilon\sim p(\epsilon)\;\Rightarrow\;\nabla_\theta \mathbb{E}[f(x)]=\mathbb{E}_{\epsilon}\big[\nabla_\theta f(g_\theta(\epsilon))\big]
.name Cách 2: reparameterization, tách phần ngẫu nhiên ra ngoài
.read
- x=g_\theta(\epsilon) :: Viết mẫu thành một hàm khả vi của $\theta$ và một nhiễu $\epsilon$ không dính gì tới $\theta$, chẳng hạn $x=\mu+\sigma\epsilon$.
- \nabla_\theta f(g_\theta(\epsilon)) :: Giờ gradient đi thẳng vào trong $f$ bằng quy tắc chuỗi.
.whole Nếu bốc nhiễu trước rồi mới biến nó thành mẫu, thì $\theta$ chỉ còn nằm trong phép biến đổi và ta lấy đạo hàm như thường. Cách này cần phân phối của nhiễu không phụ thuộc $\theta$, cần $f$ và $g$ khả vi, và cũng cần được phép đổi thứ tự đạo hàm với kỳ vọng.
.intuition Cách này biết $f$ dốc về hướng nào quanh mỗi mẫu, chứ không chỉ biết điểm số. Vì vậy trong nhiều bài toán trơn nó ít nhiễu hơn cách 1, dù không phải với mọi $f$. Nó hợp với biến ẩn liên tục của VAE, còn với một token rời rạc thì không áp dụng trực tiếp được.
.origin VAE dùng nó với phân phối Gauss. CA3 có ví dụ phân phối đều với biên di chuyển, nơi việc đổi thứ tự đạo hàm phải cẩn thận. Mohamed và cộng sự tổng hợp các điều kiện và so sánh phương sai.
[[/]]

:::key Baseline: trừ đi một mốc mà không làm lệch
Ta được phép trừ một mốc $b$ khỏi phần thưởng, miễn $b$ không phụ thuộc hành động ở trạng thái đang xét, vì khi đó $\mathbb{E}[b\,\nabla\log\pi\mid s]=0$. Với LLM, trạng thái $s$ là phần chữ đã có, hành động là token kế tiếp, policy $\pi$ là chính mô hình. Mốc khéo làm phương sai giảm, mốc vụng có thể làm nó tăng. Khi viết loss cho policy, nhớ chặn gradient đi qua baseline và return.
:::

[[5 viz]]
% id=gradvar
[[/]]

[[6 code]]
.title Ba cách ước lượng cùng một gradient, ba mức nhiễu
.prompt Ước lượng $\nabla_\mu \mathbb{E}_{x\sim\mathcal{N}(\mu,\sigma^2)}[x^2]$ bằng score-function, score-function có baseline, và reparameterization. Đáp án đúng là $2\mu$. Hãy đoán thứ tự phương sai trước khi chạy.
.explain Cả ba cách đều có kỳ vọng $2\mu$, và trong ví dụ này baseline lẫn reparameterization đều giảm phương sai so với score-function thô. Baseline ở đây là hằng số $b=\mu^2+\sigma^2$ biết trước. Nếu bạn thay nó bằng trung bình $x^2$ của chính batch đang dùng, kỳ vọng sẽ bị nhân với $(N-1)/N$, vì mỗi mẫu đã góp phần vào mốc so sánh của chính nó.
[[/]]

## F3.1 | Vì sao không lan truyền ngược thẳng được?

Huấn luyện thông thường là một chuỗi hàm trơn nối nhau: nhích trọng số một chút, loss nhích theo một chút. Trong RL cho LLM, chuỗi ấy đứt ở hai chỗ. Chỗ thứ nhất là bốc token: xác suất nhích một chút thì token được chọn hoặc giữ nguyên, hoặc nhảy hẳn sang token khác. Chỗ thứ hai là bộ chấm: một chương trình chạy unit test chỉ trả về đạt hay không đạt, chẳng có đạo hàm nào để lấy.

Score-function estimator đi vòng qua cả hai chỗ đứt. Nó không hỏi "nếu token khác đi một chút thì điểm ra sao". Nó chỉ cần điểm số của token đã bốc, và gradient của log-xác suất mô hình gán cho token ấy, là thứ tính được bằng lan truyền ngược bình thường. Bộ chấm không cần khả vi, còn log-xác suất thì vẫn phải khả vi theo tham số tại điểm đang xét.

[[9 anim]]
% scene=pgstep id=anim-g1-grad-1
.lens Ta chỉ thử hành động B và chỉ biết kết quả của nó, vậy mà xác suất của A và C cũng đổi. Hãy tìm lý do trước khi mở đáp án.
[[/]]

[[10 conceptlab]]
% model=policy_gradient id=g1-grad-lab-1
.lens Đổi baseline và xem gradient kỳ vọng có nhúc nhích không. Sau đó bật chế độ chỉ giữ một loại kết quả rồi đổi baseline lần nữa: phần triệt tiêu biến đi đâu?
[[/]]

## F3.2 | Chứng minh mẹo đạo hàm của log, từng bước một

Giờ ta trả món nợ ở đầu bài: vì sao công thức của cách 1 đúng? Coi $x$ chỉ có hữu hạn giá trị, khi đó kỳ vọng là một tổng. Cả chứng minh chỉ có một chỗ phải nghĩ, là phép nhân rồi chia ở giữa.

[[12 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta\sum_x p_\theta(x)f(x)=\sum_x f(x)\nabla_\theta p_\theta(x)=\sum_x f(x)\,p_\theta(x)\,\dfrac{\nabla_\theta p_\theta(x)}{p_\theta(x)}=\mathbb{E}_{x\sim p_\theta}\!\big[f(x)\nabla_\theta\log p_\theta(x)\big]
.name Từ gradient của kỳ vọng tới kỳ vọng của gradient
.read
- \sum_x f(x)\nabla p_\theta(x) :: Đưa đạo hàm vào trong tổng. $f$ không chứa $\theta$ nên đứng yên. Tới đây ta kẹt: đây chưa phải một kỳ vọng nên chưa ước lượng được bằng mẫu.
- p_\theta\cdot\nabla p_\theta/p_\theta :: Nhân rồi chia cho cùng $p_\theta(x)$. Giá trị không đổi, nhưng thừa số $p_\theta(x)$ vừa thêm biến tổng trở lại thành kỳ vọng.
- \nabla p/p=\nabla\log p :: Phần còn lại chính là đạo hàm của log, vì thế mới có tên "log-derivative trick".
.whole Kết quả lại là một kỳ vọng, nên ước lượng được bằng cách bốc mẫu.
.intuition Hai điều kiện nằm ẩn trong chứng minh: $f$ không chứa $\theta$, và ta được phép đổi thứ tự đạo hàm với tổng hay tích phân.
.origin Williams (1992) gọi là REINFORCE. Trong thống kê nó còn tên là likelihood-ratio estimator.
[[/]]

:::slow Vì sao lại chia cho xác suất?
Mô hình có hai câu trả lời: A với xác suất $0{,}25$, được $4$ điểm, và B được $0$ điểm. Xác suất của A tăng theo $\theta$ với tốc độ $0{,}1$, nên điểm trung bình tăng với tốc độ $4\times0{,}1=0{,}4$.

Khi bốc mẫu, bạn chỉ gặp A một phần tư số lần. Muốn trung bình vẫn ra $0{,}4$, mỗi lần gặp A phải tính gấp bốn: $4\times0{,}1/0{,}25=1{,}6$, và $0{,}25\times1{,}6=0{,}4$. Phép chia cho $p$ bù cho việc mẫu hiếm ít được gặp.
:::

## F3.3 | Baseline: vì sao không gây lệch, và mốc nào là tốt nhất?

Thử cộng 100 điểm cho mọi câu trả lời. Thứ hạng không đổi, vậy mà ước lượng $f\,\nabla\log p$ của từng mẫu phình lên gấp nhiều lần và nhiễu hơn hẳn. Nếu cộng một hằng số chỉ thêm nhiễu, thì trừ đi một hằng số hợp lý có thể bớt nhiễu. Trước hết ta cần chắc rằng phép trừ ấy không làm lệch hướng đi.

[[14 mathdeep]]
% công thức (giữ nguyên): \mathbb{E}_{x\sim p_\theta}[\nabla_\theta\log p_\theta(x)]=\sum_x\nabla_\theta p_\theta(x)=\nabla_\theta\sum_x p_\theta(x)=\nabla_\theta 1=0\qquad b^{*}=\dfrac{\mathbb{E}\big[f(x)\,\lVert\nabla\log p\rVert^2\big]}{\mathbb{E}\big[\lVert\nabla\log p\rVert^2\big]}
.name Score có trung bình bằng 0, nên trừ một hằng số chẳng mất gì
.read
- \mathbb{E}[\nabla\log p]=0 :: Tổng mọi xác suất luôn bằng 1, mà đạo hàm của 1 thì bằng 0. Đẩy xác suất của mẫu này lên thì các mẫu khác phải nhường chỗ.
- b^{*} :: Hằng số cho phương sai nhỏ nhất: một trung bình của phần thưởng, trong đó mẫu có score lớn được tính nặng hơn.
.whole Vì score có trung bình 0, với mọi hằng số $b$ ta có $\mathbb{E}[(f-b)\,\text{score}]=\mathbb{E}[f\,\text{score}]$. Trong các hằng số ấy, $b^*$ làm tổng phương sai của mọi thành phần gradient nhỏ nhất, miễn là các kỳ vọng trong công thức hữu hạn và mẫu số dương. Từng thành phần xét riêng có thể thích một mốc khác, và một $b$ bất kỳ thì chưa chắc đã giảm phương sai.
.intuition Baseline trả lời câu "tốt hơn cái gì?". Nếu mọi phần thưởng đều dương và không có mốc, mẫu nào bốc trúng cũng được đẩy lên, chỉ khác nhau mạnh hay yếu, nên tín hiệu rất nhiễu. Có mốc rồi, chỉ những mẫu *tốt hơn mức thường gặp* mới được đẩy lên.
.origin Đây là control variate ở MC1: trừ đi một đại lượng đã biết chắc trung bình, ở đây là $b$ nhân với score, trung bình 0. Khi mốc tính từ một nhóm có chứa chính mẫu đang chấm, lập luận trên không còn dùng thẳng được. PG3 so ba cách: trung bình cả nhóm, bỏ chính mình ra, và cross-fitting.
[[/]]

## F3.4 | Tính tay: baseline trung bình có lúc làm mọi chuyện tệ hơn

Ta kiểm tra những điều vừa nói trên policy nhỏ nhất có thể. Nó chọn hành động 1 với xác suất $p=\sigma(\theta)$, hành động 0 với xác suất $1-p$. Phần thưởng là $f(1)=1$, $f(0)=0$. Khi đó $\nabla_\theta\log p(1)=1-p$, $\nabla_\theta\log p(0)=-p$, và gradient đúng là $p(1-p)$. Giờ ta bốc **một** mẫu, tính ước lượng $g=(f-b)\nabla\log p$, rồi hỏi phương sai của nó với ba kiểu mốc.

Chỉ có hai hành động nên $g$ chỉ nhận hai giá trị, với xác suất $p$ và $1-p$. Một biến như thế có phương sai $p(1-p)d^2$, trong đó $d$ là khoảng cách giữa hai giá trị. Vậy ta chỉ cần xem $d$ bằng bao nhiêu.

- **Không có baseline.** $g=1-p$ khi $a=1$ và $g=0$ khi $a=0$, cách nhau $1-p$. Phương sai là $p(1-p)^3$.
- **Baseline bằng trung bình phần thưởng**, $b=p$. Hai giá trị là $(1-p)^2$ và $p^2$, cách nhau $1-2p$, nên phương sai là $p(1-p)(1-2p)^2$. Ở $p=0{,}5$ nó bằng 0, quá đẹp. Nhưng ở $p=0{,}9$ nó lại **tăng** từ $0{,}0009$ lên $0{,}0576$.
- **Baseline tối ưu**, theo công thức ở F3.3. Tử số là $p(1-p)^2$ vì chỉ hành động 1 có thưởng. Mẫu số là $p(1-p)^2+(1-p)p^2=p(1-p)$. Chia ra được $b^*=1-p$. Cả hai hành động đều cho $g=p(1-p)$, nên phương sai bằng 0 ở mọi $p$.

:::key Vì sao trung bình lại thua ở đây?
Khi $p=0{,}9$, hành động 0 hiếm gặp nhưng có score rất lớn, là $-0{,}9$. Không có mốc, phần thưởng 0 của nó xóa luôn cú đẩy ấy. Đặt mốc $0{,}9$ thì cú đẩy sống lại với đủ độ lớn. Mốc tốt phải nhìn cả phần thưởng lẫn độ lớn của score.
:::

[[19 code]]
.title Phương sai của ba loại baseline trên policy Bernoulli
.prompt Mô phỏng ước lượng gradient một mẫu ở $p=0{,}1$; $0{,}5$; $0{,}9$ với ba mốc: không có, trung bình phần thưởng, và mốc tối ưu $1-p$. Hãy điền trước chín con số phương sai bằng công thức ở F3.4 rồi mới chạy.
.explain Cả ba cho trung bình gần đúng $p(1-p)$, sai khác chỉ do bốc mẫu, nên baseline không gây lệch. Phương sai thì khác hẳn: ở $p=0{,}9$, mốc trung bình cho khoảng $0{,}058$, không có mốc chỉ $0{,}0009$, còn mốc tối ưu cho 0 ở mọi $p$.
[[/]]

## F3.5 | Có thể làm cho phép chọn token "mềm" đi không?

Đã có người thử nối lại chỗ đứt thay vì đi vòng. **Gumbel-softmax** (Jang và cộng sự; Maddison và cộng sự, 2016) thay phép chọn cứng bằng một phiên bản mềm, khả vi, có nhiệt độ để chỉnh độ mềm. **Straight-through estimator** thì chọn cứng khi forward, nhưng lúc backward giả vờ như phép chọn ấy là hàm đồng nhất. Cả hai đều gây lệch. Với RL cho LLM chúng hiếm khi được dùng, vì dù bước chọn token có mềm đi thì bộ chấm đáp án vẫn không khả vi.

## F3.6 | Từ REINFORCE tới GRPO: mỗi bước chữa một nguồn nhiễu

Lần theo lịch sử, bạn sẽ thấy phương pháp sau hỏi tiếp phương pháp trước: trong tín hiệu này còn phần nào là nhiễu mà ta bỏ được?

1. **Reward-to-go.** Hành động ở bước $t$ không thể ảnh hưởng tới phần thưởng đã nhận trước đó. Vậy chỉ nhân $\nabla\log\pi(a_t)$ với tổng phần thưởng từ $t$ trở đi (Bài R3).
2. **Advantage với critic.** Thay phần thưởng bằng $A=Q-V$, trong đó một mạng giá trị đóng vai mốc so sánh riêng cho từng trạng thái (PPO, Bài R4).
3. **Baseline theo nhóm.** Sinh nhiều câu trả lời cho cùng một prompt rồi lấy trung bình của nhóm làm mốc, khỏi cần critic (GRPO, Chương 2).
4. **Leave-one-out.** Mốc của mẫu $i$ là trung bình của các mẫu *khác* trong nhóm, để nó không dính vào chính mẫu đang chấm (RLOO, Ahmadian và cộng sự, 2024).
5. **Importance ratio và clipping.** Bước này nhằm dùng lại dữ liệu đã sinh cho nhiều lần cập nhật. Nó đổi luôn hàm đang được tối ưu, không bảo đảm phương sai bị chặn hay phần thưởng chắc chắn tăng. F1, R4 và R14 nói cần kiểm tra gì.

:::warn Những chỗ hay hiểu lầm
Một ước lượng **không lệch** vẫn có thể nhiễu tới mức vô dụng.

Mốc không phụ thuộc hành động là đủ để không gây lệch, nhưng chưa phải cách duy nhất: điều kiện tổng quát là $\mathbb{E}[b\,\text{score}]=0$, hoặc có một số hạng bù đúng. Dùng lại chính mẫu đang chấm để tính mốc cho nó thì phải dè chừng.

Chuẩn hóa hay clipping thì đã đổi sang một ước lượng hoặc một hàm mục tiêu khác. Trước khi nói nó "giảm phương sai", hãy nói rõ phương sai của cái gì.
:::

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F3.7 | Kiểm tra gradient bằng sai phân: phải giữ yên đúng thứ

Bạn viết xong loss của policy và muốn kiểm tra bằng sai phân hữu hạn: nhích $\theta$, xem loss đổi bao nhiêu, so với gradient. Lỗi hay gặp là mỗi lần nhích lại tính lại advantage. Nếu mã của bạn dùng rollout cũ và đã chặn gradient qua advantage, thì hàm mang đi kiểm tra cũng phải giữ nguyên rollout và advantage ấy, nếu không bạn đang kiểm tra một hàm khác. Ngược lại, nếu bạn muốn gradient đầy đủ, kể cả phần do $\theta$ làm đổi phân phối lấy mẫu, thì phải tính cả đường đó; MR2 có một phản ví dụ hai bước.

Đây là một câu để bạn tự kiểm tra: hai đoạn mã cho ra cùng một giá trị loss tại $\theta$ hiện tại, sao gradient lại có thể khác nhau? Câu trả lời nằm ở đồ thị tính toán. Lệnh chặn gradient không đổi giá trị forward, chỉ cắt một đường backward. Khi đọc các hàm mục tiêu ở R3 và R4, dùng quy tắc tích ở B7 và thử phân loại từng bước: chỗ nào là đẳng thức chính xác, chỗ nào là ước lượng, chỗ nào là lựa chọn của người thiết kế.

:::far REINFORCE là SFT có nhân điểm
Gradient log-xác suất của một token đã có sẵn chính là thứ SFT tính ở mỗi bước, chỉ ngược dấu vì SFT viết thành loss. Vậy bạn có thể đọc REINFORCE như sau: mô hình tự viết câu mẫu, rồi học theo câu ấy như SFT, bước mạnh hay nhẹ tùy điểm, điểm âm thì đẩy ra xa. [R3](lesson:rl-pg) xếp cả hai vào cùng một bảng theo cách nhìn này. Chỗ khác nhau đáng lo là nguồn câu: SFT học trên dữ liệu đứng yên, còn ở đây mô hình lệch thì dữ liệu vòng sau cũng lệch.
:::

## F3.8 | Xem thêm: video của Nathan Lambert

Nghe một người khác giải thích lại cùng ý tưởng thường giúp nhớ lâu hơn. Hãy tự trả lời câu hỏi bên dưới trước, rồi chọn phần video ứng với đoạn bạn đang học và đối chiếu.

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Xem để** thấy score-function gradient được dùng thế nào với LLM. **Tự kiểm tra:** vì sao một baseline không phụ thuộc hành động lại không làm đổi kỳ vọng của gradient?

Nếu muốn đào sâu phần toán, [CA3](lesson:ca-expectations) có ví dụ Bernoulli với cả hai đường gradient, ví dụ phân phối đều có biên di chuyển và phản ví dụ về ngưỡng rời rạc. [PB2](lesson:pb-moments) thì tách riêng trung bình và phương sai của một ước lượng.

## F3.9 | Khi baseline lén nhìn vào chính mẫu đang chấm

F3.6 nhắc tới leave-one-out mà chưa nói nó tránh điều gì. Lấy lại đồng xu của F3.4, lần này với $p=0{,}2$. Score theo logit là $A-p$, phần thưởng $f(A)=A$. Không có mốc, ước lượng $f(A)(A-p)$ bằng $0{,}8$ với xác suất $0{,}2$ và bằng $0$ với xác suất $0{,}8$. Kỳ vọng là $0{,}16$, phương sai $0{,}1024$. Đặt mốc cố định $b=0{,}8$ thì cả hai trường hợp đều cho đúng $0{,}16$.

Giờ giả sử do sơ ý, mốc được tính từ chính phần thưởng của mẫu ấy, tức $b=f(A)$. Hiệu $f-b$ luôn bằng 0, ước lượng luôn bằng 0, và mô hình không học được gì. Lỗi thô như vậy dễ thấy. Dạng nhẹ hơn thì hay lọt lưới: lấy trung bình của nhóm $n$ mẫu mà trong đó có cả mẫu đang chấm. Khi các mẫu độc lập, cùng phân phối và cùng trạng thái, gradient kỳ vọng bị nhân với $1-1/n$. Lý do là mốc chứa $1/n$ phần thưởng của chính mẫu ấy. Phần thưởng của các mẫu khác độc lập với score của nó, nên nhân vào ra trung bình 0; chỉ có cái phần $1/n$ kia trừ mất đúng $1/n$ tín hiệu. Hướng vẫn đúng, chỉ ngắn đi một chút.

Leave-one-out tránh chuyện này bằng cách chỉ dùng $n-1$ mẫu còn lại, vốn độc lập với mẫu đang chấm, nên giữ đúng kỳ vọng. Khi còn chia thêm cho độ lệch chuẩn, hay khi nhóm trộn nhiều loại mẫu, bạn cần tới [PG3](lesson:pg-group-statistics).

Còn một cách hỏng nữa, dễ đọc lướt qua hơn. Ở F3.3, score có trung bình 0 vì kỳ vọng được lấy dưới chính $p_\theta$. Nếu mẫu đến từ một mô hình hơi khác, chẳng hạn máy sinh câu trả lời chạy lệch với máy huấn luyện, thì trung bình ấy khác 0, và cộng một phần thưởng như nhau cho mọi câu sẽ đẩy tham số đi thật. [FN4](lesson:fn-score-centering) đo phần trôi này và chỉ cách trừ nó.

## F3.10 | Ít lựa chọn thì cứ cộng hết

Bốc mẫu là giải pháp cho lúc có quá nhiều khả năng. Nếu chỉ có vài hành động và bạn biết phần thưởng $f(a)$ của từng cái, hãy tính thẳng

$$\nabla J=\sum_a f(a)\,\nabla p_\theta(a)$$

Không còn nhiễu do bốc hành động, và $f$ cũng chẳng cần khả vi theo $a$. Với một câu trả lời dài thì số khả năng quá lớn để chấm hết.

Tổng chính xác này còn có ích để kiểm tra những cách khác, chẳng hạn straight-through. Cho $A\sim\mathrm{Bernoulli}(p)$ và $f(A)=A^2$. Vì $A$ chỉ là 0 hoặc 1 nên $A^2=A$, $\mathbb{E}[f]=p$ và đạo hàm theo $p$ đúng bằng $1$. Straight-through giả vờ $dA/dp=1$, nên mỗi mẫu cho gradient $2A$, kỳ vọng $2p$. Tại $p=0{,}8$ nó cho $1{,}6$ thay vì $1$. Tính theo logit thì cả hai nhân thêm $p(1-p)=0{,}16$, nên nó cho $0{,}256$ thay vì $0{,}16$.

Lạ hơn nữa, nếu viết $f(a)=a$ thì straight-through lại cho đúng $1$, dù trên $\{0,1\}$ hai hàm này là một. Kết quả của nó phụ thuộc vào cách bạn vẽ đường nối giữa hai điểm rời rạc, tức là vào những giá trị không bao giờ xảy ra. Vì vậy khi dùng straight-through, hãy ghi rõ quy tắc backward, đừng chỉ ghi tên kỹ thuật.

## F3.11 | "Giảm phương sai" là giảm bằng cách nào?

Bốn kỹ thuật sau hay được xếp chung một rổ, nhưng chúng đánh đổi những thứ khác nhau. Baseline giữ nguyên kỳ vọng nếu điều kiện triệt tiêu ở trên thỏa. Rao–Blackwell thay một phần ngẫu nhiên bằng kỳ vọng có điều kiện, như bạn đã làm ở PB2, và có định lý bảo đảm phương sai không tăng dưới các giả định của nó. Cắt ngưỡng trọng số thì làm đổi kỳ vọng. Bản mềm hay straight-through thì thay luôn đạo hàm. Chấp nhận lệch một chút để bớt nhiễu có khi rất đáng, miễn là lúc đối chiếu bạn biết mình đang so với đáp án của hàm nào.

[[41 summary]]
.items
- Score-function chỉ cần phần thưởng và gradient log-xác suất của mẫu đã bốc, nên dùng được cả khi bộ chấm không khả vi. Nếu phần thưởng cũng chứa $\theta$ thì phải cộng thêm số hạng trực tiếp.
- Reparameterization cần nhiễu gốc không phụ thuộc $\theta$ và các hàm khả vi. Nó thường ít nhiễu hơn trong bài toán trơn, nhưng không phải luôn luôn.
- Baseline hợp lệ thỏa $\mathbb{E}[b\,\text{score}]=0$. Không gây lệch chưa có nghĩa là giảm được phương sai.
- Reward-to-go, critic, mốc theo nhóm, leave-one-out và clipping mỗi thứ xử lý một nguồn nhiễu, và trả giá theo cách riêng.
- Khi có ít hành động, cộng hết vừa chính xác vừa là đáp án để kiểm tra các cách còn lại.
[[/]]

[[42 quiz]]
.qs
Q: Vì sao không thể lan truyền ngược thẳng từ phần thưởng, qua câu trả lời LLM vừa sinh, về tới trọng số?
A) Mô hình có quá nhiều tham số để tính đủ gradient
*B) Bước bốc token và bộ chấm đều làm đứt đường đạo hàm
C) Log-xác suất của token đã bốc không khả vi theo trọng số
D) Phần thưởng quá nhiễu nên gradient truyền về bị triệt tiêu
>A) Lan truyền ngược vẫn chạy tốt với hàng tỉ tham số, SFT làm vậy hằng ngày. Vướng ở chỗ khác: giữa đường có phép bốc và bộ chấm.
>C) Phần này lại khả vi, softmax là hàm trơn. Score-function estimator sống được chính là nhờ gradient của log-xác suất ấy.
>D) Nhiễu làm gradient khó dùng, nhưng phải có đường về trước đã. Ở đây đường đứt ngay tại bộ chấm và tại lần bốc token.
E: Token được bốc thì rời rạc, còn bộ chấm như unit test chỉ trả về đạt hay không đạt, nên chuỗi hàm trơn đứt ở hai chỗ. Log-xác suất của token vẫn khả vi theo trọng số, và nhờ vậy score-function estimator mới đi vòng qua được.
S: F3.1

Q: Policy chọn hành động $1$ với xác suất $p=\sigma(\theta)=0{,}9$, phần thưởng là $f(1)=1$, $f(0)=0$. Không có baseline, ước lượng gradient từ một mẫu có phương sai $0{,}0009$. Đặt baseline bằng trung bình phần thưởng thì phương sai thành bao nhiêu?
A) $0$
*B) $0{,}0576$
C) $0{,}0009$
D) $0{,}09$
>A) Trung bình phần thưởng chỉ cho phương sai $0$ khi $p=0{,}5$. Ở $p=0{,}9$, mốc làm được điều đó là $1-p=0{,}1$.
>C) Thứ không đổi khi đặt mốc là kỳ vọng của gradient. Phương sai thì phụ thuộc vào mốc, và ở đây nó lớn gấp $64$ lần.
>D) Số $0{,}09=p(1-p)$ là gradient đúng, cũng là phương sai của phần thưởng. Phương sai của ước lượng còn nhân thêm $(1-2p)^2=0{,}64$.
E: Phương sai là $p(1-p)(1-2p)^2=0{,}09\times0{,}64=0{,}0576$, tức tăng lên. Hành động hiếm có score $-0{,}9$, trước đó bị phần thưởng $0$ xóa đi, nay lại được nhân với $-0{,}9$. Phương sai bằng $0$ là của mốc tối ưu $1-p$. Điều baseline giữ nguyên là kỳ vọng, không phải phương sai.
S: F3.4

Q: Phần thưởng $f(x)$ là số unit test mà đoạn mã $x$ vượt qua. Với mỗi mẫu đã bốc, score-function estimator cần biết gì?
A) Đạo hàm của $f$ theo $x$, hoặc một bản làm mượt của $f$
*B) Điểm $f(x)$ và gradient của $\log p_\theta(x)$ theo $\theta$
C) Cách viết $x$ thành hàm khả vi của $\theta$ và nhiễu
D) Điểm $f(x)$ của cả những đoạn mã không được bốc
>A) Đó là thứ reparameterization cần. Ở đây đạo hàm rơi vào $\log p_\theta$, còn $f$ chỉ phải trả về một con số.
>C) Đây là điều kiện của reparameterization. Một đoạn mã gồm các token rời rạc, không trượt dần theo $\theta$ được.
>D) Biết hết điểm thì ta đã cộng hết mà không cần bốc mẫu. Score-function ra đời vì số đoạn mã có thể có quá lớn.
E: Đạo hàm rơi vào $\log p_\theta$, nên $f$ chỉ cần cho ra một con số. Viết $x$ thành hàm khả vi của $\theta$ và nhiễu là yêu cầu của reparameterization. Cần điểm của mọi đoạn mã là cách cộng hết, chỉ dùng được khi có ít lựa chọn.
S: F3.1

Q: Reparameterization dùng tốt cho biến ẩn Gauss $x=\mu+\sigma\epsilon$. Vì sao không áp dụng thẳng được cho việc bốc một token?
A) Phân phối trên token không có log-xác suất để lấy đạo hàm
*B) Nhích $\theta$ thì token đứng yên hoặc nhảy hẳn, không trượt dần
C) Số ngẫu nhiên dùng để bốc token buộc phải phụ thuộc vào $\theta$
D) Từ điển quá lớn nên không tính nổi xác suất của mọi token
>A) Softmax cho token một xác suất dương, nên log-xác suất có đủ và khả vi. Chính cách score-function dùng nó mỗi ngày.
>C) Bạn vẫn có thể bốc token từ một số đều trên $(0,1)$, chẳng dính gì tới $\theta$. Chỗ vướng là token nhảy bậc khi $\theta$ đổi.
>D) Mỗi bước sinh, mô hình vẫn tính đủ xác suất của cả từ điển. Vướng mắc nằm ở phép chọn rời rạc, từ điển hai token cũng vướng y như vậy.
E: Giữ nguyên nhiễu, nhích $\mu$ một chút thì mẫu Gauss trượt đi một chút, và gradient đi thẳng được vào trong $f$. Token thì đứng yên cho tới lúc nhảy sang token khác, nên đạo hàm không cho biết gì. Số ngẫu nhiên để bốc token vẫn có thể lấy từ một phân phối cố định, đó không phải chỗ vướng.
S: F3.1

Q: Vì sao trừ một hằng số $b$ khỏi phần thưởng không làm lệch gradient kỳ vọng?
A) Phần thưởng sau khi trừ $b$ có trung bình bằng $0$
*B) Score $\nabla_\theta\log p_\theta(x)$ có trung bình bằng $0$
C) Phương sai giảm đi nên phần lệch cũng mất theo
D) Số $b$ nhỏ hơn hẳn phần thưởng nên bỏ qua được
>A) Điều này chỉ đúng khi $b$ bằng trung bình phần thưởng. Trong khi đó $b=100$ cũng không gây lệch, nên lý do phải nằm ở score.
>C) Độ lệch và phương sai là hai chuyện riêng. Có mốc làm phương sai tăng mà gradient kỳ vọng vẫn đúng.
>D) Độ lớn của $b$ không quan trọng: lớn bao nhiêu thì nhân với trung bình $0$ của score cũng ra $0$.
E: Tổng mọi xác suất luôn bằng $1$ nên score có trung bình $0$, và $b$ nhân với nó cũng vậy. Kết quả này đúng với mọi hằng số $b$, kể cả khi $b$ rất lớn hay khác xa trung bình phần thưởng. Phương sai thì tùy $b$ mà giảm hoặc tăng.
S: F3.3

Q: $A\sim\mathrm{Bernoulli}(p)$ với $p=0{,}8$ và $f(A)=A^2$. Straight-through dùng quy tắc $dA/dp=1$. Trung bình của gradient mỗi mẫu so với đạo hàm đúng của $\mathbb{E}[f(A)]$ theo $p$ thế nào?
*A) Nó bằng $1{,}6$, còn đạo hàm đúng là $1$
B) Nó bằng $1{,}6$, và đạo hàm đúng cũng vậy
C) Nó bằng $1$, và đạo hàm đúng cũng vậy
D) Nó bằng $1$, còn đạo hàm đúng là $1{,}6$
>B) Có lẽ bạn lấy $\mathbb{E}[A^2]=p^2$ rồi đạo hàm ra $2p$. Nhưng $A$ chỉ là $0$ hoặc $1$ nên $A^2=A$ và $\mathbb{E}[A^2]=p$.
>C) Vế sau đúng. Còn mỗi mẫu straight-through cho $2A$, đạo hàm của $a^2$, nên trung bình là $2p$ chứ không phải $1$.
>D) Bạn gắn ngược hai con số. $\mathbb{E}[f]=p$ nên đạo hàm đúng là $1$, còn $2p=1{,}6$ đến từ quy tắc giả định của straight-through.
E: Mỗi mẫu cho $2A$, có trung bình $2p=1{,}6$. Còn $A$ chỉ là $0$ hoặc $1$ nên $A^2=A$, $\mathbb{E}[f]=p$ và đạo hàm đúng bằng $1$. Nếu bạn thấy $1{,}6$ cũng là đáp án đúng, có lẽ bạn đã lấy $\mathbb{E}[A^2]=p^2$.
S: F3.10

Q: Chỉ có $4$ hành động và bạn biết phần thưởng cố định $f(a)$ của từng cái. Cách nào cho đúng gradient mà không còn nhiễu do bốc mẫu?
A) Bốc nhiều hành động, lấy trung bình nhóm làm mốc
*B) Cộng $f(a)\nabla p_\theta(a)$ qua đủ $4$ hành động
C) Cộng $f(a)\nabla\log p_\theta(a)$ qua đủ $4$ hành động
D) Lấy $\nabla\log p_\theta(a)$ của hành động có $f$ cao nhất
>A) Mốc làm nhiễu nhỏ lại, nhưng vẫn còn bốc thì vẫn còn nhiễu. Có đủ $f(a)$ trong tay thì không cần bốc nữa.
>C) Gần đúng rồi, còn thiếu trọng số $p_\theta(a)$. Khi bốc mẫu, việc bốc tự lo phần đó; khi cộng hết, bạn phải nhân vào.
>D) Chỉ đẩy hành động tốt nhất thì bỏ mất ba số hạng còn lại, và cả độ lớn của phần thưởng. Đó không còn là $\nabla J$.
E: Kỳ vọng là một tổng chỉ có $4$ số hạng, nên lấy đạo hàm thẳng từng số hạng là xong. Công thức có $\nabla\log p_\theta$ dành cho lúc bốc mẫu; muốn cộng hết thì phải nhân thêm $p_\theta(a)$, và ta lại được $\nabla p_\theta(a)$.
S: F3.10
[[/]]
