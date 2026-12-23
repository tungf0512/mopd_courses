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
.why Bài này giải thích **vì sao RL cho LLM có hình dạng như hiện nay**. Ta không thể lan truyền ngược xuyên qua việc bốc một token hay qua một bộ chấm điểm bên ngoài, nên phải dùng score-function estimator, và ước lượng này rất nhiễu. Phần lớn ý tưởng trong GRPO, RLOO, DAPO, GSPO là những cách khác nhau để giảm hoặc kiểm soát độ nhiễu đó. Nắm chắc gốc rễ ở đây, các chương sau sẽ dễ theo hơn nhiều.
.learn
- Chứng minh được mẹo đạo hàm của log qua từng dòng, và biết nó cần điều kiện gì.
- Chứng minh baseline không gây lệch, và hiểu vì sao lấy trung bình phần thưởng làm baseline chưa chắc đã tốt nhất.
- Tính tay phương sai của ước lượng gradient trên một ví dụ Bernoulli.
- Nối được REINFORCE với reward-to-go, advantage, RLOO và GRPO.
- So ba cách lấy gradient (cộng hết, score-function, backward giả định) trên một ví dụ đủ nhỏ để biết đáp án.
.pre F1 (kỳ vọng, phương sai, Monte Carlo), đạo hàm và quy tắc chuỗi.
.next R3 (REINFORCE), R4 (PPO), Chương 2 (GRPO), U1 (Dr. GRPO), U2 (GSPO), FW2 (tự viết REINFORCE).
[[/]]

Rất nhiều mục tiêu huấn luyện có chung một dạng: $J(\theta)=\mathbb{E}_{x\sim p_\theta}[f(x)]$. Trong RL, $f$ là phần thưởng của câu trả lời $x$; trong VAE, nó nằm trong ELBO. Cái khó là tham số $\theta$ nằm ngay trong phân phối dùng để bốc $x$. Khi $\theta$ đổi, bản thân các mẫu cũng đổi, nên ta không thể cứ thế đưa $\nabla_\theta$ vào trong kỳ vọng. Hai công thức dưới đây là hai cách gỡ nút thắt ấy. Đọc lướt trước để thấy chúng khác nhau ở đâu, phần chứng minh sẽ tới ngay sau.

[[2 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta \mathbb{E}_{p_\theta}[f(x)]=\mathbb{E}_{p_\theta}\big[f(x)\,\nabla_\theta \log p_\theta(x)\big]
.name Cách 1: score-function estimator, tức REINFORCE
.read
- \nabla_\theta \log p_\theta(x) :: Gọi là "score": muốn mẫu $x$ dễ xuất hiện hơn thì chỉnh $\theta$ theo hướng này.
- f(x)\,\nabla_\theta\log p_\theta(x) :: Nhân hướng ấy với phần thưởng rồi lấy trung bình trên các mẫu, ta được gradient.
.whole Gradient của phần thưởng kỳ vọng bằng trung bình của phần thưởng nhân với score. Công thức cần tập các kết quả có thể xảy ra không đổi theo $\theta$ và được phép đổi thứ tự đạo hàm với kỳ vọng. Nó không cần $f$ khả vi theo $x$. Nếu chính $f$ cũng chứa $\theta$ thì phải cộng thêm $\mathbb{E}[\partial_\theta f_\theta]$.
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
.intuition Cách này biết $f$ dốc về hướng nào quanh mỗi mẫu, chứ không chỉ biết điểm số. Vì vậy trong nhiều bài toán trơn nó ít nhiễu hơn cách 1, dù điều đó không đúng với mọi hàm $f$. Nó hợp với biến ẩn liên tục của VAE, còn với việc chọn một token rời rạc thì không áp dụng trực tiếp được.
.origin VAE dùng nó với phân phối Gauss. CA3 có ví dụ phân phối đều với biên di chuyển, nơi việc đổi thứ tự đạo hàm phải cẩn thận. Mohamed và cộng sự tổng hợp các điều kiện và so sánh phương sai.
[[/]]

:::key Baseline: trừ đi một mốc mà không làm lệch
Ta được phép trừ một mốc $b$ khỏi phần thưởng, miễn $b$ không phụ thuộc hành động ở trạng thái đang xét, vì khi đó $\mathbb{E}[b\,\nabla\log\pi\mid s]=0$. Mốc chọn khéo làm phương sai giảm; mốc chọn vụng có thể làm nó tăng, như bạn sẽ thấy ở F3.4. Khi viết loss cho policy, nhớ chặn gradient đi qua baseline và return.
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

Giờ ta trả món nợ ở đầu bài: vì sao công thức của cách 1 đúng? Để dễ theo dõi, coi $x$ chỉ có hữu hạn giá trị, khi đó kỳ vọng là một tổng. Cả chứng minh chỉ có một chỗ phải nghĩ, là phép nhân rồi chia ở giữa.

[[12 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta\sum_x p_\theta(x)f(x)=\sum_x f(x)\nabla_\theta p_\theta(x)=\sum_x f(x)\,p_\theta(x)\,\dfrac{\nabla_\theta p_\theta(x)}{p_\theta(x)}=\mathbb{E}_{x\sim p_\theta}\!\big[f(x)\nabla_\theta\log p_\theta(x)\big]
.name Từ gradient của kỳ vọng tới kỳ vọng của gradient
.read
- \sum_x f(x)\nabla p_\theta(x) :: Đưa đạo hàm vào trong tổng. $f$ không chứa $\theta$ nên đứng yên. Tới đây ta kẹt: đây chưa phải một kỳ vọng nên chưa ước lượng được bằng mẫu.
- p_\theta\cdot\nabla p_\theta/p_\theta :: Nhân rồi chia cho cùng $p_\theta(x)$. Giá trị không đổi, nhưng thừa số $p_\theta(x)$ vừa thêm biến tổng trở lại thành kỳ vọng.
- \nabla p/p=\nabla\log p :: Phần còn lại chính là đạo hàm của log, vì thế mới có tên "log-derivative trick".
.whole Gradient của phần thưởng kỳ vọng bằng kỳ vọng của phần thưởng nhân gradient log-xác suất, mà kỳ vọng thì ước lượng được bằng cách bốc mẫu.
.intuition Đọc như một quy tắc học: mẫu nào điểm cao thì tăng log-xác suất của nó, điểm thấp thì tăng ít hoặc giảm. Hai điều kiện nằm ẩn trong chứng minh: $f$ không chứa $\theta$, và ta được phép đổi thứ tự đạo hàm với tổng hay tích phân.
.origin Williams (1992) gọi là REINFORCE. Trong thống kê nó còn tên là likelihood-ratio estimator.
[[/]]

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
.origin Thống kê gọi đây là control variate. Khi mốc được tính từ một nhóm mẫu có chứa chính mẫu đang chấm, lập luận trên không còn dùng thẳng được. PG3 so ba cách: trung bình cả nhóm, bỏ chính mình ra, và cross-fitting.
[[/]]

## F3.4 | Tính tay: baseline trung bình có lúc làm mọi chuyện tệ hơn

Ta kiểm tra những điều vừa nói trên policy nhỏ nhất có thể. Nó chọn hành động 1 với xác suất $p=\sigma(\theta)$, hành động 0 với xác suất $1-p$. Phần thưởng là $f(1)=1$, $f(0)=0$. Khi đó $\nabla_\theta\log p(1)=1-p$, $\nabla_\theta\log p(0)=-p$, và gradient đúng là $p(1-p)$. Giờ ta bốc **một** mẫu, tính ước lượng $g$, rồi hỏi phương sai của nó với ba kiểu mốc:

- **Không có baseline.** $g=1-p$ khi $a=1$ và $g=0$ khi $a=0$. Phương sai là $p(1-p)^3$.
- **Baseline bằng trung bình phần thưởng**, $b=p$. Phương sai là $p(1-p)(1-2p)^2$. Ở $p=0{,}5$ nó bằng 0, quá đẹp. Nhưng ở $p=0{,}9$ nó lại **tăng** từ $0{,}0009$ lên $0{,}0576$.
- **Baseline tối ưu**, theo công thức ở F3.3 là $b^*=1-p$. Cả hai hành động đều cho $g=p(1-p)$, nên phương sai bằng 0 ở mọi $p$.

:::key Vì sao trung bình lại thua ở đây?
Khi $p=0{,}9$, hành động 0 hiếm gặp nhưng có score rất lớn, là $-0{,}9$. Không có mốc, phần thưởng 0 của nó xóa luôn cú đẩy ấy. Đặt mốc $0{,}9$ thì cú đẩy sống lại với đủ độ lớn. Mốc tốt phải nhìn cả phần thưởng lẫn độ lớn của score, nên trung bình phần thưởng là lựa chọn tiện dùng, chưa chắc là tốt nhất. Khi mốc tính từ một nhóm mẫu, hoặc khi còn chia thêm cho độ lệch chuẩn như trong RLOO và GRPO, lại có những ảnh hưởng riêng mà PG3 sẽ phân tích.
:::

[[19 code]]
.title Phương sai của ba loại baseline trên policy Bernoulli
.prompt Mô phỏng ước lượng gradient một mẫu ở $p=0{,}1$; $0{,}5$; $0{,}9$ với ba mốc: không có, trung bình phần thưởng, và mốc tối ưu $1-p$. Hãy điền trước chín con số phương sai bằng công thức ở F3.4 rồi mới chạy.
.explain Cả ba cho trung bình gần đúng $p(1-p)$, sai khác chỉ do bốc mẫu, nên baseline không gây lệch. Phương sai thì khác hẳn: ở $p=0{,}9$, mốc trung bình cho khoảng $0{,}058$, không có mốc chỉ $0{,}0009$, còn mốc tối ưu cho 0 ở mọi $p$.
[[/]]

## F3.5 | Có thể làm cho phép chọn token "mềm" đi không?

Đã có người thử nối lại chỗ đứt thay vì đi vòng. **Gumbel-softmax** (Jang và cộng sự; Maddison và cộng sự, 2016) thay phép chọn cứng bằng một phiên bản mềm, khả vi, có nhiệt độ để chỉnh độ mềm. **Straight-through estimator** thì chọn cứng khi forward, nhưng lúc backward giả vờ như phép chọn ấy là hàm đồng nhất. Cả hai đều gây lệch. Với RL cho LLM chúng hiếm khi được dùng, vì dù bước chọn token có mềm đi thì bộ chấm đáp án vẫn không khả vi. Score-function estimator nhờ vậy vẫn là lựa chọn chủ đạo.

## F3.6 | Từ REINFORCE tới GRPO: mỗi bước chữa một nguồn nhiễu

Nếu lần theo lịch sử, bạn sẽ thấy các phương pháp nối nhau khá tự nhiên. Mỗi bước hỏi: trong tín hiệu này còn phần nào là nhiễu mà ta bỏ được?

1. **Reward-to-go.** Hành động ở bước $t$ không thể ảnh hưởng tới phần thưởng đã nhận trước đó. Vậy chỉ nhân $\nabla\log\pi(a_t)$ với tổng phần thưởng từ $t$ trở đi (Bài R3).
2. **Advantage với critic.** Thay phần thưởng bằng $A=Q-V$, trong đó một mạng giá trị đóng vai mốc so sánh riêng cho từng trạng thái (PPO, Bài R4).
3. **Baseline theo nhóm.** Sinh nhiều câu trả lời cho cùng một prompt rồi lấy trung bình của nhóm làm mốc, khỏi cần critic (GRPO, Chương 2).
4. **Leave-one-out.** Mốc của mẫu $i$ là trung bình của các mẫu *khác* trong nhóm, để nó không dính vào chính mẫu đang chấm (RLOO, Ahmadian và cộng sự, 2024).
5. **Importance ratio và clipping.** Bước này nhằm dùng lại dữ liệu đã sinh cho nhiều lần cập nhật. Nó đổi luôn hàm đang được tối ưu, và không bảo đảm phương sai bị chặn hay phần thưởng chắc chắn tăng. F1, R4 và R14 chỉ ra những thứ cần kiểm tra: xác suất của policy đã sinh dữ liệu, độ phủ, và độ lệch do clipping.

:::warn Những chỗ hay hiểu lầm
**Không lệch** và **ít nhiễu** là hai chuyện khác nhau: một ước lượng không lệch vẫn có thể nhiễu tới mức vô dụng.

Mốc không phụ thuộc hành động là đủ để không gây lệch, nhưng chưa phải cách duy nhất. Điều kiện tổng quát là $\mathbb{E}[b\,\text{score}]=0$, hoặc có một số hạng bù đúng. Trường hợp cần dè chừng là dùng lại chính mẫu đang chấm để tính mốc cho nó.

Chuẩn hóa hay clipping thì đã đổi sang một ước lượng hoặc một hàm mục tiêu khác. Trước khi nói nó "giảm phương sai", hãy nói rõ phương sai của cái gì.
:::

[[25 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F3.7 | Kiểm tra gradient bằng sai phân: phải giữ yên đúng thứ

Bạn viết xong loss của policy và muốn kiểm tra bằng sai phân hữu hạn: nhích $\theta$, xem loss đổi bao nhiêu, so với gradient. Lỗi hay gặp là mỗi lần nhích lại tính lại advantage. Nếu mã của bạn dùng rollout cũ và đã chặn gradient qua advantage, thì hàm mang đi kiểm tra cũng phải giữ nguyên rollout và advantage ấy, nếu không bạn đang kiểm tra một hàm khác. Ngược lại, nếu bạn muốn gradient đầy đủ, kể cả phần do $\theta$ làm đổi phân phối lấy mẫu, thì phải tính cả đường đó; MR2 có một phản ví dụ hai bước.

Đây là một câu để bạn tự kiểm tra: hai đoạn mã cho ra cùng một giá trị loss tại $\theta$ hiện tại, sao gradient lại có thể khác nhau? Câu trả lời nằm ở đồ thị tính toán. Lệnh chặn gradient không đổi giá trị forward, chỉ cắt một đường backward. Khi đọc các hàm mục tiêu ở R3 và R4, dùng quy tắc tích ở B7 và thử phân loại từng bước: chỗ nào là đẳng thức chính xác, chỗ nào là ước lượng, chỗ nào là lựa chọn của người thiết kế.

## F3.8 | Xem thêm: video của Nathan Lambert

Nghe một người khác giải thích lại cùng ý tưởng thường giúp nhớ lâu hơn. Hãy tự trả lời câu hỏi bên dưới trước, rồi chọn phần video ứng với đoạn bạn đang học và đối chiếu.

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Xem để** thấy score-function gradient được dùng thế nào với LLM. **Tự kiểm tra:** vì sao một baseline không phụ thuộc hành động lại không làm đổi kỳ vọng của gradient?

Nếu muốn đào sâu phần toán, [CA3](lesson:ca-expectations) có ví dụ Bernoulli với cả hai đường gradient, ví dụ phân phối đều có biên di chuyển và phản ví dụ về ngưỡng rời rạc. [PB2](lesson:pb-moments) thì tách riêng trung bình và phương sai của một ước lượng.

## F3.9 | Khi baseline lén nhìn vào chính mẫu đang chấm

Lấy lại đồng xu của F3.4, lần này với $p=0{,}2$. Score theo logit là $A-p$, phần thưởng $f(A)=A$. Không có mốc, ước lượng $f(A)(A-p)$ bằng $0{,}8$ với xác suất $0{,}2$ và bằng $0$ với xác suất $0{,}8$. Kỳ vọng là $0{,}16$, phương sai $0{,}1024$. Đặt mốc cố định $b=0{,}8$ thì cả hai trường hợp đều cho đúng $0{,}16$.

Giờ giả sử do sơ ý, mốc được tính từ chính phần thưởng của mẫu ấy, tức $b=f(A)$. Hiệu $f-b$ luôn bằng 0, ước lượng luôn bằng 0, và mô hình không học được gì. Lỗi thô như vậy dễ thấy. Dạng nhẹ hơn thì hay lọt lưới: lấy trung bình của nhóm $n$ mẫu mà trong đó có cả mẫu đang chấm. Khi các mẫu độc lập, cùng phân phối và cùng trạng thái, gradient kỳ vọng bị nhân với $1-1/n$. Hướng vẫn đúng, chỉ ngắn đi một chút.

Leave-one-out tránh chuyện này bằng cách chỉ dùng $n-1$ mẫu còn lại, vốn độc lập với mẫu đang chấm, nên giữ đúng kỳ vọng. Khi còn chia thêm cho độ lệch chuẩn, hay khi nhóm trộn nhiều loại mẫu, bạn cần tới [PG3](lesson:pg-group-statistics).

## F3.10 | Ít lựa chọn thì cứ cộng hết

Bốc mẫu là giải pháp cho lúc có quá nhiều khả năng. Nếu chỉ có vài hành động và bạn biết phần thưởng $f(a)$ của từng cái, hãy tính thẳng

$$\nabla J=\sum_a f(a)\,\nabla p_\theta(a)$$

Không còn nhiễu do bốc hành động, và $f$ cũng chẳng cần khả vi theo $a$. Với một câu trả lời dài thì số khả năng quá lớn để chấm hết, nên ta mới phải nhờ tới bốc mẫu hay critic.

Tổng chính xác này còn có ích để kiểm tra những cách khác, chẳng hạn straight-through. Cho $A\sim\mathrm{Bernoulli}(p)$ và $f(A)=A^2$. Vì $A$ chỉ là 0 hoặc 1 nên $A^2=A$, $\mathbb{E}[f]=p$ và đạo hàm theo $p$ đúng bằng $1$. Straight-through giả vờ $dA/dp=1$, nên mỗi mẫu cho gradient $2A$, kỳ vọng $2p$. Tại $p=0{,}8$ nó cho $1{,}6$ thay vì $1$. Tính theo logit, nó cho $0{,}256$ thay vì $0{,}16$.

Lạ hơn nữa, nếu viết $f(a)=a$ thì straight-through lại cho đúng $1$, dù trên $\{0,1\}$ hai hàm này là một. Kết quả của nó phụ thuộc vào cách bạn vẽ đường nối giữa hai điểm rời rạc, tức là vào những giá trị không bao giờ xảy ra. Vì vậy khi dùng straight-through, hãy ghi rõ quy tắc backward, đừng chỉ ghi tên kỹ thuật.

## F3.11 | "Giảm phương sai" là giảm bằng cách nào?

Bốn kỹ thuật sau hay được xếp chung một rổ, nhưng chúng đánh đổi những thứ khác nhau. Baseline giữ nguyên kỳ vọng nếu điều kiện triệt tiêu ở trên thỏa. Rao–Blackwell thay một phần ngẫu nhiên bằng kỳ vọng có điều kiện, và có định lý bảo đảm phương sai không tăng dưới các giả định của nó. Cắt ngưỡng trọng số thì làm đổi kỳ vọng. Bản mềm hay straight-through thì thay luôn đạo hàm. Chấp nhận lệch một chút để bớt nhiễu có khi rất đáng, miễn là lúc đối chiếu bạn biết mình đang so với đáp án của hàm nào.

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
Q: Vì sao không thể lan truyền ngược thẳng qua quá trình sinh câu trả lời của LLM để tối đa phần thưởng?
A) Vì LLM có quá nhiều tham số để lấy đạo hàm
*B) Vì chọn token là rời rạc và bộ chấm bên ngoài không khả vi
C) Vì GPU không hỗ trợ đạo hàm của phép lấy mẫu
D) Vì chưa đủ dữ liệu có nhãn
E: Chuỗi hàm trơn bị đứt ở hai chỗ. Score-function estimator đi vòng qua cả hai, vì nó chỉ dùng gradient của log-xác suất.

Q: Policy Bernoulli với $p=0{,}9$. So với không dùng baseline, đặt baseline bằng trung bình phần thưởng làm phương sai của gradient thế nào?
A) Luôn giảm
*B) Tăng lên
C) Về đúng 0
D) Không đổi
E: Nó tăng từ khoảng $0{,}0009$ lên $0{,}058$, vì hành động hiếm có score rất lớn nay lại được nhân với một phần thưởng khác 0. Mốc tối ưu $1-p$ thì cho phương sai bằng 0.

Q: Khi nào dùng được score-function estimator?
A) Chỉ khi $f$ khả vi theo $x$
*B) Cả khi $f$ không khả vi, miễn là score tồn tại và được đổi thứ tự đạo hàm với kỳ vọng
C) Chỉ với phân phối Gauss
D) Chỉ khi không cần lấy mẫu
E: Đạo hàm rơi vào $\log p_\theta$ chứ không rơi vào $f$. Nhớ rằng nếu $f$ cũng chứa $\theta$ thì phải thêm một số hạng nữa.

Q: Reparameterization mang lại lợi ích gì?
A) Không cần nhiễu ngẫu nhiên nữa
*B) Gradient đi được vào trong $f$, và trong nhiều bài toán trơn thì ít nhiễu hơn
C) Cho gradient chính xác với mọi token rời rạc
D) Bỏ được hàm $f$
E: Nhiễu vẫn còn, chỉ là được bốc từ một phân phối không phụ thuộc $\theta$. Đổi lại, $f$ và phép biến đổi phải khả vi.

Q: Vì sao trừ baseline không làm gradient bị lệch?
A) Vì baseline thường rất nhỏ
*B) Vì $\mathbb{E}[b\,\nabla\log p]=0$ khi $b$ độc lập với hành động
C) Vì baseline là ngẫu nhiên nên tự triệt tiêu
D) Vì baseline đúng bằng $f$
E: Score có trung bình bằng 0 vì tổng xác suất luôn bằng 1. Baseline có thể làm phương sai tăng, nhưng không làm dịch kỳ vọng.

Q: $A\sim\mathrm{Bernoulli}(p)$, $f(A)=A^2$, straight-through dùng quy tắc $dA/dp=1$. Kỳ vọng của gradient mỗi mẫu là gì?
*A) $2p$, trong khi đạo hàm đúng là $1$
B) Luôn bằng $1$
C) $0$
D) Luôn bằng $p(1-p)$
E: Backward cho $2A$, có trung bình $2p$. Con số này đến từ cách ta nối hai điểm 0 và 1 bằng đường $a^2$, không đến từ bài toán thật.

Q: Chỉ có vài hành động và bạn biết phần thưởng cố định $f(a)$ của từng cái. Tính gradient thế nào?
A) Bắt buộc phải bốc mẫu
*B) Cộng thẳng $\sum_a f(a)\nabla p_\theta(a)$
C) Chỉ dùng được straight-through
D) Không tính được vì phần thưởng không khả vi
E: Đạo hàm lấy theo xác suất, mà xác suất thì khả vi theo $\theta$. Phần thưởng chỉ là hệ số nhân.
[[/]]
