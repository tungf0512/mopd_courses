@lesson orl-cql | O3 | CQL: Conservative Q-Learning
@sig meaning.p.p.mathdeep.key.viz.code.h3.p.anim.conceptlab.h3.p.h3.code.h3.ul.h3.p.h3.p.p.p.note.h3.p.p.conceptlab.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
CQL: dạy critic biết khiêm tốn
@short
CQL: critic thận trọng
@lede
Policy bị lừa vì critic nói quá tự tin về những việc nó chưa từng thấy. Thay vì trói policy lại, CQL đi sửa chính critic: ở chỗ lạ thì hạ điểm xuống, ở chỗ có dữ liệu thì nâng lên.
@studio
- Có người nói CQL "biết hành động nào nằm ngoài dữ liệu rồi phạt nó". Hãy dùng công thức gradient để giải thích cho bạn ấy điều thật sự xảy ra.
- Tự tính gradient của số hạng phạt với $Q=[2,5,1]$, kiểm tra rằng cộng $100$ vào mọi $Q$ không đổi gì, rồi tính tích phân của $Q=0$ trên đoạn dài $2$.
- Mở một bản cài CQL và lập phiếu mô tả: biến thể nào, lấy mẫu hành động từ đâu, chọn $\alpha$ ra sao. Ghi thêm điều mà định lý cận dưới *không* bảo đảm cho bản cài ấy.
@body

[[0 meaning]]
.why Ở O2 ta giữ policy ở gần dữ liệu. Cách đó hiệu quả nhưng cũng trói tay policy cả khi critic nói đúng. CQL đặt sự thận trọng vào critic. Bài này giúp bạn thấy số hạng phạt kéo từng giá trị $Q$ theo hướng nào, và đọc đúng câu "Q của CQL là cận dưới".
.learn
- Suy ra gradient của số hạng phạt và đọc nó như phép so sánh hai phân phối.
- Nói rõ định lý chặn dưới *đại lượng nào*, với điều kiện gì.
- Hiểu vì sao với hành động liên tục phải chia cho mật độ lấy mẫu.
- Biết vì sao không thể mang nguyên $\alpha$ từ bài toán này sang bài toán khác.
.pre O1 về giá trị ảo lan qua Bellman; O2 về cách giữ policy ở gần dữ liệu; IT3 về gradient của cross-entropy, thứ sẽ hiện lại nguyên hình trong số hạng phạt.
.next O4 thôi hỏi về hành động lạ; O5 nhìn vào lúc $Q$ phân kỳ; O7 ràng buộc policy; O8 đem sự thận trọng vào mô hình môi trường.
[[/]]

Nhớ lại chuỗi sự việc ở O1: mạng $Q$ đoán quá cao cho một hành động lạ, policy chọn hành động ấy, rồi Bellman lan giá trị ảo đi khắp nơi. TD3+BC cắt chuỗi này ở mắt xích thứ hai, bằng cách giữ policy lại. **CQL** cắt ở mắt xích đầu tiên. Policy vẫn được cải thiện như thường, chỉ là critic mà nó nghe theo đã được dạy lại.

Cách dạy là thêm vào loss Bellman một số hạng có hai việc: **hạ** $Q$ ở những hành động lấy từ một phân phối $\mu$ trải rộng, và **nâng** $Q$ ở những hành động có thật trong dữ liệu. Một hành động mà ai cũng làm thì vừa bị hạ vừa được nâng, hai lực gần bù nhau. Một hành động chưa ai làm thì chỉ bị hạ.

[[3 mathdeep]]
.name Loss của CQL
.read
- \mathbb{E}_{a\sim\mu}[Q] :: Trung bình $Q$ dưới phân phối $\mu$ trải rộng, thường phủ cả những hành động không có trong dữ liệu. Vì ta đang tối thiểu, số hạng này bị **hạ**.
- \mathbb{E}_{(s,a)\sim\mathcal{D}}[Q] :: Trung bình $Q$ ở hành động có trong dữ liệu. Nó mang dấu trừ nên được **nâng**.
- \tfrac{1}{2}\mathbb{E}[(Q-\mathcal{B}^{\pi}\hat{Q})^2] :: Sai số Bellman quen thuộc, giữ cho $Q$ vẫn khớp với phần thưởng và tương lai.
- \alpha :: Mức thận trọng. Càng lớn thì số hạng hạ và nâng càng lấn át sai số Bellman.
.whole Khớp Bellman như thường lệ, cộng thêm một lực dìm những giá trị cao mà dữ liệu không chống lưng.
.intuition Trong biến thể CQL-H, số hạng phạt dùng logsumexp, một dạng "max mềm" trên mọi hành động. Hành động nào đang có $Q$ cao nhất thì bị dìm mạnh nhất, kể cả khi nó có trong dữ liệu.
.origin Nếu lỗi sinh ra vì policy tìm đến chỗ $Q$ cao giả, ta hạ những chỗ cao mà không có bằng chứng, và động cơ đi tới đó biến mất. Định lý 3.2 của bài báo phân tích trường hợp đánh giá một policy cố định với $\mu=\pi$; mục O3.6 sẽ đọc kỹ các điều kiện.
[[/]]

:::key Bài báo chứng minh được điều gì
Lần đầu bạn có thể đọc lướt hộp này, O3.6 sẽ quay lại từng điều kiện. Định lý 3.2 nói về **giá trị kỳ vọng của policy** khi đánh giá một policy cố định, với $\mu=\pi$, dữ liệu phủ đủ và sai số được kiểm soát: giá trị ước lượng nằm dưới giá trị thật. Biến thể logsumexp dùng khi đang học policy cần thêm điều kiện của định lý 3.3, rằng policy phải ở gần phân phối Boltzmann tạo từ $Q$, tức softmax của $Q$. Bài báo còn có tính chất nới rộng khoảng cách (gap-expanding), cũng nói về chênh lệch *kỳ vọng* giữa hai phân phối. Không kết quả nào nói từng $Q(s,a)$ riêng lẻ đều là cận dưới.
:::

[[5 viz]]
% id=cql
[[/]]

[[6 code]]
.title Số hạng phạt của CQL ở một trạng thái
.prompt Với biến thể logsumexp, số hạng phạt ở một trạng thái là $\log\sum_a e^{Q(s,a)}-Q(s,a_{\text{data}})$. Hãy tính nó cho $Q=[2,5,1]$ với hành động dữ liệu là hành động đầu tiên. Rồi hạ con số $5$ xuống $2$ và tính lại. Số hạng phạt tăng hay giảm?
.explain Số hạng phạt giảm từ $3{,}066$ xuống $0{,}862$. Vậy tối thiểu nó đúng là đẩy giá trị cao bất thường đi xuống. Phép tính này không biết $Q$ thật là bao nhiêu; nó chỉ biết con số $5$ đang quá nổi bật so với dữ liệu.
[[/]]

## O3.1 | Hai lực kéo ngược chiều

Để biết từng giá trị $Q$ bị kéo ra sao, ta lấy đạo hàm. Với số hành động hữu hạn, số hạng phạt là $C(Q)=\log\sum_a e^{Q_a}-\mathbb{E}_{\text{data}}[Q]$. Đạo hàm của phần đầu theo $Q_a$ là $e^{Q_a}/\sum_b e^{Q_b}$, chính là softmax. Phần sau là $\sum_a\hat\beta_aQ_a$, với $\hat\beta_a$ là tần suất hành động $a$ trong dữ liệu, nên đạo hàm của nó là $\hat\beta_a$. Trừ cho nhau:

$$\nabla C(Q)=\operatorname{softmax}(Q)-\hat\beta$$

Hãy đọc nó như một phép so sánh. Softmax là "nếu tin vào điểm số hiện tại, bạn sẽ chọn hành động này bao nhiêu lần". $\hat\beta$ là "trong dữ liệu, người ta đã chọn nó bao nhiêu lần". Vế đầu lớn hơn thì $Q$ bị hạ, nhỏ hơn thì $Q$ được nâng. Đây mới là lực của riêng số hạng phạt. Lực của loss Bellman và bước cập nhật policy còn phải cộng vào sau.

:::slow Ai bị hạ, ai được nâng?
Hai hành động, $Q=(0;\,0)$, nên softmax là $(0{,}5;\,0{,}5)$. Nếu dữ liệu chỉ có hành động đầu, $\hat\beta=(1;\,0)$ và gradient là $(-0{,}5;\,+0{,}5)$. Ta đi ngược gradient, nên $Q$ thứ nhất được nâng, $Q$ thứ hai bị hạ.

Đổi sang $Q=(\ln3;\,0)$, dữ liệu chia đều. Softmax là $(0{,}75;\,0{,}25)$, gradient là $(+0{,}25;\,-0{,}25)$. Hành động đầu có trong dữ liệu hẳn hoi mà vẫn bị hạ, vì điểm của nó cao hơn mức mà tần suất chống lưng được.
:::

[[9 anim]]
% scene=ood id=anim-orl-cql-1
.lens Chọn "phạt vùng lạ" và nhìn đường critic hạ xuống ở nơi không có dữ liệu. Policy phản ứng thế nào?
[[/]]

[[10 conceptlab]]
% model=softmax id=orl-cql-lab-2
.lens Kéo một điểm $Q$ và xem xác suất softmax dịch chuyển. Nhớ rằng xác suất này sinh ra từ điểm số, chưa liên quan gì tới việc dữ liệu có hành động ấy hay không.
[[/]]

## O3.2 | "Đủ lớn" là lớn cỡ nào?

Người ta hay tóm tắt CQL thành một câu: "chọn $\alpha$ đủ lớn thì $Q$ là cận dưới". Câu ấy bỏ rơi phần khó. Mức "đủ lớn" trong định lý được tính theo sai số lấy mẫu, và chỉ có nghĩa khi policy cố định, dữ liệu phủ đủ, hàm $Q$ biểu diễn được chính xác.

Khi bạn chạy một mạng nơ-ron thật, policy đổi liên tục và mạng chỉ xấp xỉ. Kết quả vẫn thường tốt trong thực nghiệm, nhưng bạn đang dựa vào thực nghiệm chứ không dựa vào định lý. Cụ thể khi nào định lý áp dụng, O3.6 sẽ kể.

## O3.3 | Vặn $\alpha$ và xem chuyện gì xảy ra

Trước khi đọc kỹ định lý, hãy nhìn CQL chạy trên một bài toán nhỏ mà ta biết trước đáp án. Có năm hành động nhưng dữ liệu chỉ chứa hai hành động đầu, với giá trị thật $1{,}0$ và $0{,}5$. Ba hành động còn lại chưa ai thử, và mạng khởi đầu với ước lượng ảo $3{,}0$ cho mỗi cái. Không có số hạng phạt, chẳng gì chạm tới ba con số $3{,}0$ ấy.

[[14 code]]
.title CQL trên bandit có hành động chưa ai thử
.prompt Chương trình tối ưu loss Bellman cộng $\alpha$ lần số hạng phạt, với $\alpha=0$; $0{,}5$ và $2$. Hãy đoán policy tham lam chọn hành động nào trong mỗi trường hợp, và đoán xem $Q$ của hai hành động *có* trong dữ liệu có giữ đúng $1{,}0$ và $0{,}5$ không.
.explain Với $\alpha=0$, ba giá trị ảo vẫn là $3$ và policy chọn trúng một trong số đó. Với $\alpha=0{,}5$ và $2$, chúng tụt xuống khoảng $-2{,}53$ và $-4{,}08$, policy quay về hành động 0. Cái giá: hai hành động trong dữ liệu cũng lệch đi, thành $0{,}95$ và $0{,}61$, rồi $0{,}86$ và $0{,}69$. Hành động thứ hai còn *cao hơn* giá trị thật $0{,}5$. Đây là số sau 3.000 bước, chưa phải nghiệm cuối cùng.
[[/]]

## O3.4 | Ai chọn $\alpha$ cho bạn?

Ví dụ trên cho thấy $\alpha$ quá nhỏ thì giá trị ảo còn nguyên, quá lớn thì méo cả phần đúng. Không có con số nào tốt cho mọi bài toán, vì $\alpha$ phụ thuộc vào thang reward, nhiệt độ, cách lấy trung bình và cách lấy mẫu hành động. Người ta có vài hướng giảm bớt việc dò tay:

- **CQL-Lagrangian** cho $\alpha$ tự điều chỉnh. Bạn đặt một khoảng cách mục tiêu, và $\alpha$ tăng khi khoảng cách thật vượt quá mức đó. Việc khó chuyển sang chỗ chọn khoảng cách mục tiêu.
- **Cal-QL** nhắm tới giai đoạn sau: khởi tạo critic thận trọng vừa phải để khi chuyển sang tương tác online thì ít bị khựng. Mục O3.12 nói về phạm vi của nó.
- Một trực giác hay nghe là "dữ liệu hẹp thì tăng $\alpha$". Nó gợi ý được hướng dò, còn giá trị cụ thể vẫn phải thử trên bài toán của bạn.

## O3.5 | Sự thận trọng này trông thế nào ở LLM?

Nếu bạn từng huấn luyện LLM bằng RL, bạn đã dùng vài thứ cùng tinh thần: KL giữ mô hình gần bản gốc, trừ điểm khi các reward model bất đồng, PPO cắt bớt bước cập nhật. Tất cả đều nói "đừng tin quá vào điểm cao ở nơi ít bằng chứng".

Điểm khác là mỗi thứ dựa trên một mục tiêu riêng. KL không làm reward model đúng hơn. Các reward model đồng ý với nhau vẫn có thể cùng sai. Phép cắt của PPO cũng không cho cận dưới của return thật. Hãy mượn trực giác từ CQL, còn định lý thì để lại.

## O3.6 | Tính một ví dụ, rồi đọc cho đúng định lý

Ta quay lại $Q=[2,5,1]$ và thay vào công thức gradient. Softmax xấp xỉ $[0{,}0466;\,0{,}9362;\,0{,}0171]$. Giả sử dữ liệu chỉ có hành động 0, tức $\hat\beta=[1,0,0]$. Gradient là $[-0{,}9534;\,0{,}9362;\,0{,}0171]$. Đi ngược gradient thì $Q_0$ được nâng, hai giá trị kia bị hạ, mạnh nhất là $Q_1$ đang rất cao. Nếu dữ liệu cũng hay chọn hành động 1, $\hat\beta_1$ sẽ lớn và lực hạ ấy yếu đi. CQL không cần một nhãn "lạ" hay "quen" nào; nó tự suy ra từ hai phân phối.

Số hạng phạt ban đầu là $\log(e^2+e^5+e^1)-2\approx3{,}0659$. Khi hạ $Q_1$ xuống $2$, nó còn $\log(e^2+e^2+e^1)-2\approx0{,}8620$. Hướng đi đã đúng. Nhưng "đúng hướng" và "nằm dưới giá trị thật" là hai chuyện, và đây là lúc cần đọc định lý.

Định lý 3.2 xét việc *đánh giá* một policy $\pi$ cố định. Nó cần: phân phối bị hạ đúng là $\mu=\pi$; dữ liệu phủ đủ và sai số lấy mẫu có cận; các bước lặp Bellman được biểu diễn chính xác và hội tụ; $\alpha$ đủ lớn so với cận sai số ấy. Khi đó, với xác suất nêu trong định lý, $\mathbb{E}_{a\sim\pi}[\hat Q(s,a)]\le V^\pi(s)$ ở các trạng thái được xét. Hãy để ý vế trái: đó là một *trung bình*. Từng hành động riêng lẻ vẫn có thể cao hơn giá trị thật, và ví dụ ở O3.3 đã cho bạn thấy đúng như vậy với con số $0{,}61$.

Ví dụ của ta dùng biến thể CQL-H, trong khi policy cũng đang được học. Muốn có cận dưới ở đây phải dùng định lý 3.3, với điều kiện policy đủ gần phân phối Boltzmann từ $Q$ và một bất đẳng thức khống chế phần lệch.

Trong danh sách điều kiện có câu "$\alpha$ đủ lớn", và chữ "đủ" ấy gắn với một thang đo. Bạn thử nghĩ trước: nếu nhân mọi reward với 10 mà giữ nguyên $\alpha$, mức thận trọng có còn như cũ không? O3.11 sẽ tính.

:::note Câu nên nhớ khi trích dẫn CQL
Hãy nói "CQL cho cận dưới của giá trị *kỳ vọng* của policy, với các giả định của định lý". Nếu rút gọn thành "Q của CQL luôn thấp hơn thật", người nghe sẽ tưởng mọi hành động có điểm cao đều an toàn, và đó là một kết luận nguy hiểm khi triển khai.
:::

## O3.7 | Một cách đọc khác: cross-entropy

Gradient $\operatorname{softmax}(Q)-\hat\beta$ hẳn làm bạn nhớ tới một thứ rất quen: gradient của bài toán phân loại, cũng là gradient theo logit trong SFT ở [IT3](lesson:it-logloss). Hai thứ trùng nhau vì hai loss là một. Đặt $b_a$ là tần suất của hành động $a$ trong dữ liệu, tổng bằng $1$. Cross-entropy giữa $b$ và softmax là $-\sum_ab_a\log\operatorname{softmax}(Q)_a$. Thay $\log\operatorname{softmax}(Q)_a=Q_a-\log\sum_{a'}e^{Q_{a'}}$ vào, ta có lại đúng $C(Q)$. Tách cross-entropy thành entropy cộng KL thì được

$$C(Q)=\log\sum_a e^{Q_a}-\sum_a b_aQ_a=H(b)+\mathrm{KL}\big(b\,\|\,\operatorname{softmax}(Q)\big)$$

Trong cách đọc này, dữ liệu là nhãn và $Q$ là logit. Số hạng phạt muốn phân phối tạo từ $Q$ giống với thói quen trong dữ liệu.

Cách đọc này cho ta ngay hai hệ quả. Thứ nhất, một hành động *có* trong dữ liệu vẫn bị hạ nếu $Q$ của nó cao quá mức so với tần suất. Thứ hai, cộng cùng một hằng số vào mọi $Q$ không đổi softmax, nên không đổi $C(Q)$. Vậy riêng số hạng phạt không hề biết $Q$ nên lớn cỡ nào; mức tuyệt đối do loss Bellman giữ.

[[27 conceptlab]]
% model=cql id=orl-cql-lab-1
.lens Đổi một điểm $Q$, tần suất trong dữ liệu và $\alpha$. Tính gradient trước, rồi mới nói hành động nào sẽ bị kéo xuống.
[[/]]

## O3.8 | Có những giá trị bị kéo xuống mãi không dừng

Trong lần chạy ở O3.3, ba giá trị lạ dừng ở $-2{,}53$ hoặc $-4{,}08$. Lý do chúng dừng ở đó hơi hụt hẫng: ta hết số bước.

Lấy $b=(0{,}5;\,0{,}5;\,0)$ và $Q=(0,\,0,\,-K)$. Khi $K$ tăng, số hạng phạt là $\log(2+e^{-K})$, tiến dần về $\log 2$ mà không bao giờ chạm. Gradient ở hành động thứ ba luôn dương dù $K$ lớn thế nào, nên tối ưu cứ kéo nó xuống mãi, chậm dần. Loss Bellman cũng không cản, vì không có dòng dữ liệu nào nhắc tới hành động ấy.

Bởi vậy đừng đọc $-4{,}08$ như "CQL đánh giá hành động này tệ cỡ $-4{,}08$". Con số ấy là dấu vết của số bước và learning rate. Trong mạng nơ-ron, các hành động dùng chung tham số nên bức tranh còn khác nữa. Ví dụ nhỏ này chỉ giúp bạn nắm chắc hướng của lực kéo.

:::far Logit chạy ra vô hạn là chuyện quen
Số hạng phạt là một cross-entropy, nên nó mang theo tật của cross-entropy: nhãn bằng $0$ thì softmax chỉ tới gần chứ không bao giờ chạm, và logit cứ trôi mãi. Tung đồng xu ba lần đều ngửa ở [ST1](lesson:st-likelihood) cũng đòi logit vô hạn. Trong DPO, cặp nào cũng chỉ có một chiều thắng thì margin tăng không dừng ([DP4](lesson:dpo-coverage)). Ở cả ba nơi, con số cuối cùng cho biết bạn đã dừng lúc nào, hoặc có thêm lực nào giữ lại.
:::

## O3.9 | Cái gì đứng yên, cái gì đang chạy?

Rất nhiều nhầm lẫn khi đối chiếu định lý với mã đến từ câu hỏi này. Trong bước cập nhật critic, target thường là $y=r+\gamma\,b\,\mathbb{E}_\pi[Q_{\text{target}}(s',a')]$, với $b$ là cờ cho biết có bootstrap hay không, và cả vế này được giữ cố định. Nếu để gradient chảy qua target, bạn đang giải một bài toán khác, gọi là residual gradient; [R7](lesson:rl-td) giải thích vì sao nó cần hai mẫu độc lập.

Trong khi đó policy lại đổi sau mỗi vòng. "Policy cố định $\pi$" trong định lý đã không còn là policy bạn có ở vòng kế tiếp. Thêm số hạng entropy kiểu SAC hay $\alpha$ tự điều chỉnh là đi xa thêm một bước nữa.

Vì vậy khi báo cáo, một dòng "CQL, $\alpha=5$" chưa đủ để ai đó làm lại. Hãy ghi biến thể nào, hành động được lấy mẫu từ đâu, target và cách lấy trung bình, thang reward, cách cập nhật policy, và cách chọn checkpoint.

## O3.10 | Khi hành động là số thực, tổng thành tích phân

Từ đầu bài ta cộng $e^{Q}$ trên mọi hành động. Với cánh tay robot, hành động là số thực, không cộng hết được. Tổng phải thành tích phân $Z=\int e^{Q(a)/T}\,da$, và ta ước lượng nó bằng cách lấy mẫu. Rút $K$ hành động $a_k$ từ một phân phối $q$ rồi tính

$$\hat Z=\frac1K\sum_{k=1}^K\frac{e^{Q(a_k)/T}}{q(a_k)}$$

Chia cho $q(a_k)$ là importance sampling ở [F1](lesson:g1-prob): vùng nào bốc nhiều thì mỗi mẫu ở đó phải nhẹ đi. Hãy thử với trường hợp dễ nhất: $Q=0$ khắp nơi, trên một đoạn dài $2$, $T=1$. Tích phân thật là $2$. Lấy mẫu đều thì $q=0{,}5$, mỗi mẫu góp $1/0{,}5=2$, trung bình bằng $2$, đúng. Nếu quên chia, bạn được $1$, và $\log1=0$ thay vì $\log2$.

Sai một hằng số thì có sao không? Khi $\alpha$ cố định và $Q$ phẳng thì không, vì hằng số biến mất khi lấy đạo hàm. Nhưng nếu $\alpha$ tự điều chỉnh theo khoảng cách mục tiêu, hằng số ấy dịch luôn mục tiêu. Và khi $Q$ không phẳng, bỏ mật độ đi làm lệch cả gradient, vì những vùng được lấy mẫu nhiều sẽ bị tính nhiều hơn.

Còn một điểm tinh tế: $\hat Z$ đúng về trung bình, nhưng $\log\hat Z$ thì không. Hàm $\log$ cong xuống, nên theo bất đẳng thức Jensen, trung bình của $\log\hat Z$ thấp hơn $\log Z$. Lấy nhiều mẫu hơn thì độ lệch giảm. Nếu bạn trộn nhiều nguồn lấy mẫu, hãy nói rõ mật độ $q$ của từng nguồn. Mười hành động rút ngẫu nhiên là một ước lượng, chưa phải toàn bộ không gian hành động.

## O3.11 | Đổi thang reward thì $\alpha$ có còn đúng?

Giờ ta trả lời câu hỏi ở cuối O3.6. Nhân mọi $Q$ và target với $c$. Sai số Bellman là bình phương nên tăng $c^2$ lần. Số hạng phạt dạng $T\log\sum e^{Q/T}$ chỉ tăng $c$ lần, mà ngay cả điều đó cũng đòi $T$ phải tăng theo $c$. Với $c=10$, một bên lớn lên 100 lần, bên kia 10 lần, nên cùng một $\alpha$ mà lực phạt yếu đi mười lần so với lực Bellman. Nếu $T$ đứng yên, nó thậm chí không tăng theo một tỉ lệ cố định nào. Vậy giữ $\alpha$ trong khi đổi thang reward, đổi đơn vị hành động hay đổi số mẫu là đang đổi mức thận trọng mà không hay biết.

Bản Lagrangian không giúp bạn thoát khỏi chuyện này, nó chỉ chuyển câu hỏi sang khoảng cách mục tiêu, dấu của hệ số nhân và tốc độ cập nhật của hệ số ấy. Ràng buộc được thỏa trên các batch nhiễu cũng chưa nói gì về return.

Cách làm an toàn: chọn $\alpha$ bằng một phép đánh giá giữ riêng, và đừng chọn mức làm khoảng cách trong lúc huấn luyện trông nhỏ nhất. Một $\alpha$ rất lớn luôn làm khoảng cách đẹp, đồng thời có thể làm critic quên mất reward.

## O3.12 | Cal-QL và bước chuyển sang online

Giả sử bạn đã có policy học offline và được phép cho nó tương tác thêm. Critic của CQL quá bi quan có thể gây rắc rối ngay lúc này: hành động mới thử hóa ra tốt hơn điều critic nghĩ, và những giá trị cũ bị sửa hàng loạt. Cal-QL nghiên cứu cách khởi tạo một critic vừa thận trọng vừa được hiệu chỉnh để giảm rắc rối ấy, trong các thiết lập của bài báo.

Đổi dữ liệu, đổi cách thu thập hay đổi optimizer, return vẫn có thể tụt. Vì vậy hãy so các phương pháp trên cùng số bước tương tác, vẽ cả đường cong, và ghi rõ policy ban đầu, tỉ lệ trộn dữ liệu cũ với mới như ở bài O1.

Để gói bài lại, bạn thử lập một báo cáo gồm: sai số Bellman trên dữ liệu giữ riêng, khoảng cách thận trọng, thang của $Q$, nguồn lấy mẫu hành động, và một bằng chứng về return độc lập với việc chỉnh tham số. Rồi tìm một trường hợp mà số hạng phạt giảm đẹp nhưng bạn vẫn chưa thể nói policy tốt hay xấu.

[[44 code]]
.title O3 · Kiểm tra lại các phép tính của số hạng phạt
.prompt Tự tính trước: gradient với $Q=[2,5,1]$ khi dữ liệu chỉ có hành động 0; số hạng phạt khi cộng $100$ vào mọi $Q$; và tích phân của $e^0$ trên đoạn dài $2$ khi có và không chia cho mật độ.
.explain Gradient là $[-0{,}953;\,0{,}936;\,0{,}017]$. Cộng $100$ vẫn cho $3{,}0659$. Hạ điểm của hành động vắng mặt từ $-2$ xuống $-10$ đưa số hạng phạt từ $0{,}7586$ về sát $\log2\approx0{,}6931$. Tích phân đúng là $2$; quên chia mật độ thì ra $1$.
[[/]]

[[45 summary]]
.items
- Gradient của số hạng phạt là softmax của $Q$ trừ tần suất trong dữ liệu. CQL so hai phân phối, không cần nhãn "lạ" hay "quen".
- Định lý cận dưới nói về giá trị kỳ vọng của policy, với điều kiện rõ ràng. Từng $Q(s,a)$ vẫn có thể cao hơn giá trị thật.
- Riêng số hạng phạt không biết $Q$ nên lớn cỡ nào, và có thể kéo một giá trị chưa ai thử xuống mãi.
- Hành động liên tục cần chia cho mật độ lấy mẫu, và log của một ước lượng không chệch thì lại bị chệch.
- $\alpha$ gắn với thang reward, nhiệt độ và cách lấy mẫu; hãy chọn nó bằng một phép đánh giá giữ riêng.
[[/]]

[[46 reflist]]
[[/]]

[[47 quiz]]
.qs
Q: Gradient của số hạng phạt CQL-H với hành động rời rạc là gì?
A) Luôn bằng 0
B) Chính là reward
C) Một cờ cho biết hành động có nằm ngoài dữ liệu không
*D) Softmax của $Q$ trừ tần suất hành động trong dữ liệu
E: Số hạng phạt so "điểm số bảo nên chọn bao nhiêu lần" với "dữ liệu đã chọn bao nhiêu lần". Chênh lệch ấy chính là lực kéo.

Q: Cộng cùng một hằng số $c$ vào mọi $Q$. Số hạng phạt thay đổi ra sao?
*A) Không đổi
B) Tăng thêm $c$
C) Giảm đi $c$
D) Nhân với $c^2$
E: Phần logsumexp tăng $c$, trung bình trên dữ liệu cũng tăng $c$, và hai phần trừ nhau. Vì vậy mức tuyệt đối của $Q$ phải do loss Bellman giữ.

Q: Bạn huấn luyện một mạng $Q$ bằng CQL. Có thể nói mọi $Q(s,a)$ của nó đều thấp hơn giá trị thật không?
A) Có
*B) Không, định lý chỉ nói về giá trị kỳ vọng của policy, với các giả định riêng
C) Có, nếu $\alpha$ đủ lớn
D) Có, nếu huấn luyện đủ lâu
E: Trong ví dụ bandit, hành động có giá trị thật $0{,}5$ được ước lượng thành $0{,}61$. Trung bình bị chặn dưới không kéo theo từng phần tử bị chặn dưới.

Q: Tối thiểu số hạng phạt có luôn nâng $Q$ của mọi hành động trong dữ liệu không?
A) Luôn nâng
B) Chỉ nâng hành động ngoài dữ liệu
*C) Không, còn tùy softmax lớn hơn hay nhỏ hơn tần suất của nó
D) Không, vì số hạng này không có gradient
E: Một hành động có trong dữ liệu mà $Q$ quá cao so với tần suất vẫn bị kéo xuống.

Q: Cal-QL có bảo đảm return không tụt khi chuyển sang học online không?
A) Có
B) Có, nếu có policy tham chiếu
C) Có, nếu $\alpha$ lớn
*D) Không, kết quả của nó gắn với các thiết lập và giả định đã nghiên cứu
E: Dữ liệu mới, cách thu thập và ngân sách tương tác đều ảnh hưởng tới giai đoạn chuyển tiếp. Hãy vẽ cả đường cong để thấy có tụt hay không.

Q: $Q=0$ trên đoạn dài $2$, lấy mẫu đều với mật độ $q=0{,}5$. Tích phân ước lượng đúng và log của nó là bao nhiêu?
A) $1$ và $0$
B) $2$ và $0$
C) $1$ và $\log2$
*D) $2$ và $\log2$
E: Mỗi mẫu góp $e^0/0{,}5=2$. Quên chia cho mật độ sẽ cho $1$ và $0$, tức là bỏ mất độ dài của đoạn.

Q: Dữ liệu có tần suất $b=(0{,}5;\,0{,}5;\,0)$ và $Q=(0,\,0,\,-K)$. Khi $K\to\infty$, số hạng phạt tiến về đâu?
*A) $\log2$
B) $0$
C) $\infty$
D) $-\infty$
E: Số hạng phạt là $\log(2+e^{-K})$. Nó giảm mãi về $\log2$ mà không chạm tới, nên $Q$ của hành động vắng mặt cứ bị kéo xuống tiếp.

Q: $\hat Z$ là ước lượng không chệch của $Z$. Vậy $\log\hat Z$ có không chệch với $\log Z$ không?
A) Có
*B) Không, vì hàm log cong xuống nên trung bình của nó bị thấp đi
C) Có, nếu đã chia cho mật độ
D) Có, nếu số mẫu hữu hạn
E: Đó là bất đẳng thức Jensen. Chia cho mật độ sửa được $\hat Z$, còn phép log sau đó lại đưa độ lệch trở vào.
[[/]]
