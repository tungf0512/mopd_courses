@lesson u-value | U8 | Value function trở lại: vì sao critic bị bỏ, và khi nào đáng dùng lại
@sig meaning.h3.p.cards2.p.anim.conceptlab.h3.mathdeep.h3.p.mathdeep.p.h3.p.mathdeep.warn.h3.p.anim.h3.mathdeep.h3.p.h3.cards2.p.warn.code.summary.reflist.h3.p.p.p.quiz
@title
Value function trở lại: vì sao critic bị bỏ, và khi nào đáng dùng lại
@short
Value function cho LLM RL
@lede
GRPO và các phương pháp "không critic" gần như đã thay PPO trong RL cho LLM. Cái giá là mọi token trong một câu nhận chung một điểm, và cả nhóm phải đứng chờ câu sinh chậm nhất. Bài này cùng bạn hỏi lại từ gốc: advantage là gì, baseline làm gì, và đo một critic bằng gì. Ta đi theo bài báo Le Critique (Mistral AI, 8/2026).
@studio
- Một bạn nói: "GRPO thắng PPO rồi, critic là chuyện cũ." Hãy giải thích cho bạn ấy critic cho ta thứ gì mà trung bình nhóm không cho được, và kể một tình huống mà critic lại làm mọi thứ tệ đi.
- Với $K=2$ rồi $K=8$, tự suy từ đầu quan hệ giữa điểm trừ trung bình nhóm và điểm trừ trung bình các câu còn lại. Sau đó chỉ ra bước nào trong một pipeline GRPO đầy đủ làm quan hệ ấy không còn đúng.
- Câu trả lời của bạn dài khoảng 2.000 token và phần thưởng chỉ có ở cuối. Hãy tính $\lambda$ để token đầu còn giữ $40\%$ tín hiệu, rồi thiết kế thí nghiệm so nó với $0{,}95$ và $1$. Kết quả nào sẽ cho thấy việc hiệu chỉnh này không đáng công?
@body

[[0 meaning]]
.why Bài R2 dạy value function, rồi Chương 2 cho thấy GRPO bỏ critic đi. Vậy **bỏ critic là quyết định đúng, hay chỉ là thói quen?** Bạn sẽ có ba công cụ để tự trả lời cho hệ thống của mình: explained variance (critic đoán được bao nhiêu phần dao động của điểm), cách hiệu chỉnh $\lambda$ theo độ dài câu, và sai số của baseline nhóm. Đây cũng là nền cho hai bài sau, PVF và TETHER.
.learn
- Viết được dạng chung của policy gradient cho LLM, và chỉ ra chỗ duy nhất mà value function can thiệp vào.
- Suy ra hệ số $K/(K-1)$ giữa RLOO và cách trừ trung bình cả nhóm ($K$ là số câu mỗi nhóm), rồi nói được vì sao hai pipeline trọn vẹn vẫn chưa tương đương.
- Tính $\lambda$ phù hợp cho câu dài, và hiểu vì sao thử vài giá trị $\lambda$ thô dễ bỏ lỡ vùng quan trọng.
- Dùng explained variance để đánh giá critic, và biết cái trần của nó khi phần thưởng chỉ là 0 hoặc 1.
.pre R2 và R10 về value function và GAE, R3 về policy gradient, F3 về baseline, VR4 về RLOO và GRPO tính trên cùng một batch, F1.7 về sai số chuẩn.
.next U9 cho critic xem đáp án, U10 trộn critic với trung bình nhóm, A4 so các cách chia công theo câu, theo token và theo bước.
[[/]]

## U8.1 | Hai cách chấm điểm, mỗi cách một cái giá

Từ U1 tới U7, mọi token trong một câu luôn nhận chung một điểm. Bài này mở lại đúng chỗ ấy.

Mọi thuật toán RL cho LLM đều lặp lại một vòng: sinh một hoặc nhiều câu trả lời cho mỗi prompt, gán cho **mỗi token** một advantage cho biết nên tăng hay giảm xác suất của nó, rồi cập nhật. Các thuật toán khác nhau chủ yếu ở **cách ước lượng advantage** và cách giữ cho bước cập nhật ổn định. Riêng chuyện ước lượng advantage, có hai họ lớn.

[[3 cards2]]
.cards
- Họ so trong nhóm (GRPO, RLOO) :: Sinh $K$ câu cho mỗi prompt rồi so phần thưởng của câu này với các câu cùng nhóm. Không cần mô hình phụ. Đổi lại, mọi token trong câu nhận chung một advantage, và phải có $K$ đủ lớn thì mốc so sánh mới chính xác.
- Họ dùng value function (PPO, VAPO) :: Một critic đoán phần thưởng kỳ vọng tại từng đoạn đầu của câu, nên mỗi token có advantage riêng, và dùng được cả khi $K=1$. Đổi lại, bạn phải huấn luyện thêm một mô hình cỡ policy, và một critic khớp kém có thể làm huấn luyện TỆ hơn.
[[/]]

Bài báo Le Critique nêu thêm một lý do ít người nhắc: **rollout chậm (straggler)**. Khi mỗi prompt cần đủ $K$ câu, cả nhóm phải chờ câu viết lâu nhất, như một lớp chỉ được về khi bạn cuối cùng nộp bài. Trong RL bất đồng bộ, lúc chờ thì policy vẫn tiếp tục đổi, nên dữ liệu cũ đi, tức là off-policy hơn (Bài U3). Critic cho phép $K$ nhỏ, thậm chí bằng 1, nên vừa cho tín hiệu theo từng token vừa giảm chuyện chờ đợi, với điều kiện là nó được huấn luyện đủ tốt.

[[5 anim]]
% scene=gae id=anim-u-value-1
.lens Critic cho mỗi bước một mốc riêng, và mỗi "bất ngờ" được cộng dồn ngược về trước. Đổi $\lambda$ rồi xem bất ngờ ở xa còn đóng góp bao nhiêu.
[[/]]

[[6 conceptlab]]
% model=return id=u-value-lab-1
.lens Value function chính là dự đoán về return, nên hãy ôn lại return trước. Kéo $\gamma$ và xem phần thưởng đến muộn nhất mất giá nhanh ra sao.
[[/]]

## U8.2 | Một công thức chung, chỉ một chỗ khác nhau

Tên gọi nhiều dễ làm ta tưởng đây là những thuật toán xa lạ với nhau. Viết hết ra giấy thì chúng có chung một khung.

[[8 mathdeep]]
% công thức (giữ nguyên): \widehat{\nabla_\theta J}=\dfrac{1}{\sum_{i}T_i}\sum_{i=1}^{B}\sum_{t=1}^{T_i}w_{i,t}\,\hat{A}_{i,t}\,\nabla_\theta\log\pi_\theta\big(y_{i,t}\mid h_{i,t}\big),\qquad h_{i,t}=(x_i,\,y_{i,\lt t})
.name Dạng chung của policy gradient cho LLM
.read
- h_{i,t} :: Những gì mô hình thấy trước khi viết token thứ $t$ của câu $i$: prompt cộng các token đã sinh.
- \hat{A}_{i,t} :: Advantage gán cho token đó. Đây là một HỆ SỐ nhân vào, gradient không chảy ngược qua nó.
- w_{i,t} :: Trọng số để giữ ổn định, tùy thuật toán: tỉ số importance, phép cắt, mặt nạ (Chương 2, 5, U2).
.whole GRPO, RLOO, PPO, GSPO, DAPO đều có dạng này. Chúng khác nhau ở $w_{i,t}$, tức cách giữ ổn định, và ở $\hat{A}_{i,t}$, tức cách ước lượng advantage. Value function chỉ tham gia vào việc dựng $\hat{A}$, còn khung thì giữ nguyên.
.intuition Bài R3.6 gọi policy gradient là "SFT có trọng số trên mẫu tự sinh". Theo cách nhìn đó, $\hat{A}$ là trọng số của từng token. Bài này và hai bài sau cùng đuổi theo một câu hỏi: làm sao có trọng số tốt hơn cho từng token mà không làm lệch hướng học?
.origin Cách viết theo mục 2.1 của Le Critique. Các dạng cụ thể của $w_{i,t}$ có trong MiniMax-M1 (2025) và Tapered Off-Policy REINFORCE (Le Roux và cộng sự, 2025).
[[/]]

## U8.3 | Trừ trung bình cả nhóm hay trừ trung bình các bạn còn lại?

Trong họ so theo nhóm, có một chi tiết nhỏ hay gây tranh cãi. Khi chấm câu thứ $i$, ta so nó với trung bình của cả nhóm, trong đó có chính nó, hay chỉ với $K-1$ câu còn lại? Cách thứ hai gọi là leave-one-out, viết tắt là LOO, và là cách của RLOO. Bạn đã gặp cả hai ở [VR4](lesson:vr-estimators); ở đây ta cần hệ số nối chúng, vì U10 sẽ dùng lại. Để so cho gọn, xét phần thưởng ở cuối câu, $K\ge2$ câu sinh độc lập cho cùng một đề, và chưa chia cho độ lệch chuẩn. Phép cắt, KL và mặt nạ cũng tạm để ngoài.

[[11 mathdeep]]
% công thức (giữ nguyên): b_i^{\text{LOO}}=\dfrac{1}{K-1}\sum_{j\ne i}R_j,\qquad A_i^{\text{center}}=R_i-\bar{R}=\dfrac{K-1}{K}\,\big(R_i-b_i^{\text{LOO}}\big)=\dfrac{K-1}{K}\,A_i^{\text{LOO}}
.name Hai cách trừ trung bình chỉ khác nhau một hệ số
.read
- \bar{R}=\tfrac{1}{K}\sum_j R_j :: Trung bình cả nhóm, có chứa chính $R_i$.
- \bar{R}=\tfrac{1}{K}\big(R_i+(K-1)\,b_i^{\text{LOO}}\big) :: Tách riêng $R_i$ ra khỏi tổng. Phần còn lại chính là $K-1$ lần baseline LOO.
- R_i-\bar{R}=\tfrac{K-1}{K}(R_i-b_i^{\text{LOO}}) :: Thế vào rồi rút gọn. Điểm trừ trung bình cả nhóm bằng advantage LOO nhân $(K-1)/K$.
.whole Baseline LOO không dính gì tới câu đang chấm, nên nó không làm lệch gradient tính theo kỳ vọng. Trung bình cả nhóm có chứa câu đang chấm, nên gradient kỳ vọng bị co lại còn $(K-1)/K$ lần. Hướng vẫn đúng, chỉ ngắn hơn.
.intuition Với $K=8$, hệ số là $7/8$. Trông như không đáng kể, và learning rate có thể bù lại. Nhưng sự tương đương chỉ dừng ở bước này. Chia cho độ lệch chuẩn của nhóm là chia cho một số ngẫu nhiên, rồi còn phép cắt và những phần khác, nên hai pipeline GRPO và RLOO đầy đủ có thể cho kết quả khác nhau. VR4 tính cả hai trên cùng một batch.
.origin Phương trình (6) trong Le Critique. Bước chia cho độ lệch chuẩn (Bài U1.3) là chuyện riêng và có thể gây thiên lệch khác.
[[/]]

Có người sẽ hỏi: vậy cứ tăng $K$ cho mốc so sánh chính xác, khỏi cần critic? Ta tính thử. Một phần thưởng 0/1 với xác suất đúng $p$ có phương sai $p(1-p)$. Baseline LOO là trung bình của $K-1$ phần thưởng như vậy, nên phương sai của nó là $p(1-p)/(K-1)$. Trường hợp xấu nhất là $p=0{,}5$. Tăng $K$ từ 8 lên 16, sai số chuẩn chỉ giảm từ $0{,}19$ xuống $0{,}13$, vì theo F1.1, phải có gấp bốn lần số mẫu thì sai số mới giảm một nửa. Cái giá là với cùng cỡ batch, số prompt khác nhau giảm một nửa.

Tăng $K$ còn có lợi theo một đường khác, là trung bình được nhiều câu hơn cho cùng một prompt. Nhưng lợi ích ấy phương pháp dùng critic cũng nhận được khi sinh theo nhóm, nên nó không phải điểm cộng riêng của baseline trung bình.

## U8.4 | $\lambda$ phải đi cùng độ dài câu

Giờ sang họ còn lại. Value function đoán phần thưởng kỳ vọng khi mới viết tới một chỗ nào đó: $V^\pi(h_{i,t})=\mathbb{E}[R_i\mid h_{i,t}]$. Ở ngay sau prompt, $V^\pi(x_i)$ đúng bằng kỳ vọng của baseline LOO. Đi sâu vào câu, nó cho thấy hy vọng tăng hay giảm sau mỗi token: viết được một bước đúng thì tăng, đi nhầm hướng thì giảm. Đó chính là tín hiệu theo từng token mà ta đang thiếu.

[R10](lesson:rl-actor-critic) ghép các tín hiệu ấy bằng GAE: mỗi token nhận bất ngờ của chính nó, cộng các bất ngờ phía sau, càng xa càng nhẹ, mỗi bước nhân thêm $\gamma\lambda$. Ở đây ta đặt nó vào trường hợp phần thưởng chỉ có ở cuối câu và $\gamma=1$. Lúc mới bắt đầu, critic chưa biết gì và luôn đoán 0. Khi ấy mọi bất ngờ đều bằng 0, trừ bất ngờ ở bước cuối bằng $R$. Token $t$ cách bước cuối $T-t$ bước, nên chỉ nhận được $\lambda^{T-t}R$:

[[15 mathdeep]]
% công thức (giữ nguyên): \delta_{t}=r_{t}+V(h_{t+1})-V(h_{t}),\qquad \hat{A}_t^{\lambda}=\sum_{l\ge0}\lambda^{l}\,\delta_{t+l}\;\xrightarrow{\;V\equiv0\;}\;\lambda^{\,T-t}R
.name GAE khi phần thưởng chỉ có ở cuối câu
.read
- \delta_t :: Sai số TD, tức mức "bất ngờ": phần thưởng nhận được cộng với giá trị ở bước sau, trừ đi điều critic vừa đoán.
- \lambda^{l} :: Đi xa thêm một bước thì nhân thêm một lần $\lambda$, nên bất ngờ ở xa nhẹ dần theo cấp số nhân.
- \lambda^{T-t}R :: Khi critic chưa biết gì ($V\equiv0$), chỉ còn phần thưởng $R$ ở bước $T$, và tín hiệu tới token $t$ bị nhân với $\lambda^{T-t}$.
.whole Với $\lambda=1$ ta có Monte Carlo, không thiên lệch. Với $\lambda\lt 1$ ta dựa vào critic nhiều hơn và nhận thêm thiên lệch khi critic sai. Trên câu dài, $\lambda$ nhỏ hơn 1 có thể nuốt gần hết tín hiệu của phần thưởng cuối.
.intuition Lấy $\lambda=0{,}95$ và câu dài 8.192 token: $0{,}95^{8192}\approx10^{-183}$. Các token đầu câu gần như không biết cuối câu được thưởng hay phạt. Có thể nhẩm bằng $1/(1-\lambda)$, cỡ tầm nhìn của GAE: $\lambda=0{,}95$ chỉ nhìn xa chừng $20$ token. Bài báo làm ngược lại: chọn trước phần tín hiệu muốn giữ ở token đầu, khoảng $40\%$, rồi suy ra $\lambda=0{,}4^{1/8192}\approx0{,}999888$.
.origin Schulman và cộng sự (2016). Mục 7.2 của Le Critique cho thấy trên Reasoning Gym với $K=1$, $\lambda_{\text{GAE}}=0{,}999888$ cải thiện rõ cả critic thường lẫn critic đặc quyền so với $\lambda=1$, dù hai giá trị chỉ cách nhau khoảng $0{,}0001$. Tác giả nhận xét rằng thử $\lambda$ theo bước thô rất dễ bỏ lỡ vùng hẹp này; DeepSeek-R1 chẳng hạn chỉ so $0{,}95$ với $1{,}0$ cho câu dài.
[[/]]

:::warn Đọc các so sánh $\lambda$ trong bài báo cho cẩn thận
Nhiều bài kết luận "$\lambda=1$ tốt hơn $\lambda$ nhỏ", hoặc ngược lại, chỉ từ vài giá trị rời rạc như $0{,}95$ và $1{,}0$. Nhưng phần tín hiệu còn lại ở token đầu là $\lambda^L$, với $L$ là độ dài câu. Khi $L$ lên tới hàng nghìn, $0{,}95$ và $0{,}999888$ là hai thế giới khác nhau, dù cả hai đều "nhỏ hơn 1". Câu hỏi nên đặt ra là: với độ dài này, $\lambda$ nào giữ lại một phần tín hiệu vừa đủ cho token đầu?
:::

## U8.5 | Baseline được phép biết những gì?

Một critic càng biết nhiều thì đoán càng giỏi. Vậy có thể cho nó xem luôn đáp án, hay luôn điểm của câu đang chấm không?

Ranh giới nằm ở một điều kiện. Gọi $z_{i,t}$ là thông tin phụ đưa thêm cho baseline $b(h_{i,t},z_{i,t})$. Gradient vẫn đúng về kỳ vọng nếu, khi đã biết đoạn đã viết, thông tin phụ độc lập với token sắp viết: $z_{i,t}\perp\!\!\!\perp y_{i,t}\mid h_{i,t}$. Nói bằng lời: nhìn $z$ không giúp bạn đoán token sắp viết giỏi hơn chút nào. Khi đó baseline không thể thiên vị token nào, nên phần nó thêm vào triệt tiêu khi lấy trung bình. Đây là điều kiện đủ, không phải điều kiện cần.

:::slow Biết điểm của chính câu này thì hỏng ở đâu?
Mô hình chọn A (đúng, điểm 1) hoặc B (sai, điểm 0), mỗi bên một nửa. Hướng đẩy logit của A là $+0{,}5$ khi chọn A và $-0{,}5$ khi chọn B. Trừ mốc $0{,}5$: hai trường hợp góp $0{,}5\times0{,}5$ và $(-0{,}5)\times(-0{,}5)$, trung bình là $0{,}25$, A được đẩy lên. Giờ lấy chính điểm của câu làm mốc: $1-1=0$ và $0-0=0$. Critic đoán hoàn hảo, còn mô hình không học được gì.
:::

Từ đó có danh sách những thứ không được đưa vào: token ở phía sau, phần thưởng thật của chính câu $i$, và phản hồi đến muộn của môi trường hay verifier do câu ấy gây ra. Tất cả đều có thể mang dấu vết của $y_{i,t}$. Còn đáp án chuẩn của đề thì có sẵn từ trước khi mô hình viết chữ nào. U9 về critic đặc quyền xây trên nhận xét này, và U10 cũng vì điều kiện trên mà phải dùng LOO thay cho trung bình cả nhóm.

[[19 anim]]
% scene=groupadv id=anim-u-value-2
.lens Đổi số câu đúng về 0 rồi lên 8. Khi cả nhóm bằng điểm, mốc chung không còn dạy được gì. Một critic theo từng bước có thể giúp gì ở đây?
[[/]]

## U8.6 | Critic này tốt tới đâu? Đo bằng explained variance

Critic là một mô hình dự đoán, nên câu hỏi tự nhiên là nó đoán đúng tới mức nào. Ta không cần nó đoán trúng từng câu. Ta cần biết sau khi trừ dự đoán của nó đi, điểm thưởng còn dao động bao nhiêu so với ban đầu.

[[21 mathdeep]]
% công thức (giữ nguyên): \mathrm{EV}=1-\dfrac{\operatorname{Var}_{\mathcal{B}}\big(R_i-V_{i,t}\big)}{\operatorname{Var}_{\mathcal{B}}\big(R_i\big)}
.name Explained variance của một critic
.read
- R_i-V_{i,t} :: Phần critic chưa đoán được. Với $\lambda=1$, đây chính là advantage của token đó.
- \operatorname{Var}_{\mathcal{B}}(\cdot) :: Phương sai tính trên một batch đánh giá.
- \mathrm{EV}=0 :: Critic không hơn gì việc luôn đoán một hằng số. $\mathrm{EV}=1$ là đoán hoàn hảo. $\mathrm{EV}$ âm nghĩa là còn tệ hơn đoán hằng số.
.whole $\mathrm{EV}$ cho biết critic làm giảm được bao nhiêu phần dao động của advantage. Bài báo dùng nó để so critic thường với critic đặc quyền (Bài U9), và TETHER (Bài U10) dùng nó để quyết định tin critic tới đâu.
.intuition Đừng chờ $\mathrm{EV}$ gần 1. Với phần thưởng 0/1, ngay cả critic biết đúng xác suất thành công $p$ của từng prompt cũng không đoán được lần này đúng hay sai. Phần nhiễu $p(1-p)$ ấy không ai xóa được. Trong bài tập dưới đây, với $p\sim\text{Beta}(2,2)$, cái trần chỉ khoảng $0{,}2$.
.origin Mục 4.3 của Le Critique. Các phương pháp chọn critic thích ứng như EVPO (Pan và cộng sự, 2026) cũng dùng ý này.
[[/]]

:::far Cái trần này là phép tách nhiễu ở F1.10
[F1.10](lesson:g1-prob) tách phương sai của một kết quả 0/1 thành phần *giữa* các đề và phần *trong* mỗi đề. Critic chỉ nhìn prompt thì giỏi mấy cũng chỉ đoán được phần giữa các đề. Vậy trần của $\mathrm{EV}$ chính là tỉ lệ phần giữa trên tổng: với $\text{Beta}(2,2)$, phần giữa là $0{,}05$, tổng là $0{,}25$, ra $0{,}2$. Khi đọc thêm phần câu đã viết, critic biết nhiều hơn và trần được nâng lên. Đó cũng là lý do nên vẽ $\mathrm{EV}$ theo vị trí trong câu.
:::

## U8.7 | Dạy critic bằng loss nào?

Phản xạ quen thuộc là dùng MSE: critic đoán một số, ta phạt bình phương sai lệch. Nhưng cả bốn môi trường trong bài báo đều có phần thưởng 0 hoặc 1, nên tác giả coi đây là bài toán phân loại và dùng **binary cross-entropy** (Phụ lục B.4). Critic trả ra một xác suất $p\in[0,1]$, tức khả năng câu này sẽ đúng, chứ không cần trả ra đúng 0 hay 1. Gradient theo logit có dạng rất gọn là $p-R$: đoán cao hơn thực tế thì kéo xuống, thấp hơn thì kéo lên. Đây vẫn là "xác suất trừ nhãn" bạn đã gặp ở hồi quy logistic (Bài N1.4) và ở gradient softmax với cross-entropy của LLM, chỉ khác nhãn bây giờ là câu này đúng hay sai. Bài tập dưới đây kiểm chứng bằng số.

Lợi ích so với MSE thì tác giả nói khá dè dặt: có cải thiện nhỏ trong các thí nghiệm sớm, và cần thêm thí nghiệm có hệ thống. Họ dẫn công trình "Stop Regressing" (Farebrother và cộng sự, 2024), cho thấy trong deep RL, huấn luyện value theo kiểu phân loại thường ổn định hơn hồi quy.

## U8.8 | Đừng để cả hệ thống đứng chờ critic

Ta thêm critic một phần để bớt chờ đợi. Sẽ thật vô lý nếu chính nó lại thành chỗ mọi thứ phải chờ. Đây là cách bài báo bố trí:

[[25 cards2]]
.cards
- Hai vai: người chấm và người học :: Value evaluator là bản đang phục vụ, đoán $V$ cho mọi đoạn đầu câu để dựng advantage. Value trainer cập nhật trọng số và phát hành các phiên bản có đánh số. Hai vai có thể ở trên GPU riêng, hoặc dùng chung GPU với trainer của policy, khi đó phải luân phiên.
- Chấm TRƯỚC, học sau :: Một câu chỉ được đưa vào replay buffer sau khi advantage của nó đã được evaluator tính xong. Làm ngược lại, critic đã học phần thưởng của câu ấy rồi mới quay ra chấm nó, và advantage bị dính đáp án.
- Dùng lại dữ liệu có giới hạn :: Critic chịu được dữ liệu cũ tốt hơn policy. Mỗi câu được dùng tối đa $N=2$ lần rồi bỏ, buffer kiểu vào trước ra trước chứa 256 câu. Policy nhạy hơn nhiều với dữ liệu cũ, vì nó phải hiệu chỉnh importance và việc đó làm tăng phương sai.
- Khởi động critic :: Critic bắt đầu từ bản sao của policy gốc với một value head ngẫu nhiên, và chỉ học trước 20 bước rồi policy mới bắt đầu cập nhật. Như vậy là làm nóng, chưa hẳn là tiền huấn luyện. Bài báo đoán rằng tiền huấn luyện dài hơn, trên dữ liệu từ nhiều policy khác nhau, sẽ có lợi.
[[/]]

Nếu muốn chạy lại, đây là các giá trị bài báo dùng: learning rate của critic là `1e-5` với AdamW và giữ không đổi, batch bằng cỡ batch rollout của policy, loss nhị phân, $\lambda=1$. Tác giả cũng tự nêu một hạn chế đáng nhớ khi đọc bảng kết quả: baseline trung bình và các baseline dùng critic được so ở cùng số câu sinh ra, chưa phải cùng tổng lượng tính toán. Phần GPU để nuôi critic là chi phí thêm.

:::warn Ba câu nghe rất có lý
**"Không có critic thì không có thiên lệch."** Trung bình cả nhóm vẫn chứa điểm của chính câu đang chấm, như ta thấy ở U8.3.

**"Critic kém cũng chẳng hại gì, vì nó không làm lệch gradient."** Nửa đầu sai, nửa sau đúng khi dùng advantage Monte Carlo. Gradient không lệch nhưng có thể nhiễu hơn, và huấn luyện chậm đi hoặc kém hơn cả baseline nhóm. TETHER ra đời từ chính nỗi lo này.

**"$\mathrm{EV}$ cao mới là critic tốt."** Cao so với cái gì? Phải đặt nó cạnh cái trần do phần thưởng 0/1 tạo ra.
:::

[[28 code]]
.title Bốn phép đo: $\lambda$ hiệu chỉnh, sai số baseline nhóm, trần EV, gradient của BCE
.prompt Bài này có bốn phép tính nhỏ, mỗi phép kiểm tra một mục ở trên.

- (1) Phần thưởng ở cuối, critic luôn bằng 0, câu dài 8.192 token. Với vài giá trị $\lambda$, tín hiệu còn lại bao nhiêu ở token đầu và ở giữa câu? $\lambda$ nào giữ $40\%$?
- (2) Tính sai số chuẩn của baseline LOO theo $K$.
- (3) Tính explained variance của vài critic khi $p\sim\text{Beta}(2,2)$.
- (4) Kiểm chứng gradient của BCE theo logit bằng $p-R$.
.explain (1) Với $\lambda=0{,}95$ và $0{,}99$, tín hiệu ở token đầu gần như biến mất, cỡ $10^{-183}$ và $10^{-36}$. $\lambda=0{,}999$ vẫn chỉ còn $0{,}03\%$. $\lambda=0{,}999888$ giữ đúng $40\%$, dù chỉ nhích lên chưa tới $0{,}001$.

(2) Tại $p=0{,}5$, sai số chuẩn là $0{,}289$ với $K=4$, $0{,}189$ với $K=8$ và $0{,}129$ với $K=16$. Khớp với mức $0{,}19\to0{,}13$ của bài báo.

(3) Critic hằng số cho $\mathrm{EV}=0$. Critic hoàn hảo, biết đúng $p$ của từng prompt, cũng chỉ đạt $0{,}200$: đó là cái trần. Critic nhiễu với $\sigma=0{,}25$ gần như không giúp gì ($0{,}003$).

(4) Gradient tính bằng sai phân và công thức $p-R$ khớp nhau tới 6 chữ số.
[[/]]

[[29 summary]]
.items
- Các thuật toán RL cho LLM có chung khung gradient $w\cdot\hat{A}\cdot\nabla\log\pi$ theo từng token. Value function chỉ tham gia vào việc dựng $\hat{A}$.
- Khi chưa chia cho độ lệch chuẩn, trừ trung bình cả nhóm bằng advantage RLOO nhân $(K-1)/K$. Tăng $K$ giảm sai số baseline rất chậm: từ $0{,}19$ xuống $0{,}13$ khi gấp đôi $K=8$.
- Phần thưởng ở cuối một câu dài rất dễ bị $\lambda$ nuốt mất. Chọn $\lambda$ theo độ dài, chẳng hạn $0{,}4^{1/L}$ để token đầu còn giữ $40\%$.
- Baseline được phép dùng thông tin phụ miễn là thông tin ấy độc lập với token hiện tại khi đã biết đoạn trước. Token phía sau hay phần thưởng của chính câu đó thì không được.
- Explained variance phải đọc cùng cái trần của phần thưởng 0/1. Critic nhị phân học bằng BCE; hạ tầng thì chấm trước, học sau, và dùng lại dữ liệu có giới hạn.
[[/]]

[[30 reflist]]
[[/]]

## U8.9 | Vậy hệ thống của bạn có cần critic không?

Hãy bắt đầu bằng hóa đơn. Đếm số mô hình thì chưa đủ; cần tách riêng chi phí huấn luyện critic, chi phí chạy critic để chấm, và chi phí sinh thêm câu cho đủ nhóm. Critic đáng tiền khi câu trả lời dài và bạn cần biết đoạn nào đáng công, đoạn nào đáng trách, hoặc khi nó thật sự làm gradient bớt nhiễu.

Cũng cần nói rõ critic đang giữ vai nào. Nếu chỉ làm baseline và thỏa điều kiện ở U8.5, nó đoán sai cũng không làm lệch hướng. Nếu nó tham gia vào đích học, như khi $\lambda\lt 1$, thì đoán sai là đưa thiên lệch vào thẳng gradient; [R10.7](lesson:rl-actor-critic) có ví dụ hai hành động tốt ngang nhau mà critic bịa ra kẻ thắng.

Sau đó mới tới thí nghiệm. Cho hai phương án cùng ngân sách token, chạy đủ nhiều lần trong khả năng của bạn, rồi so ba thứ: tín hiệu gradient, độ khớp của critic, và điểm trên tập giữ riêng.

Trước khi thuê GPU, hãy thử trên một buffer bé có vài câu: một câu có phần thưởng ở cuối, một câu hết giờ giữa chừng, một câu có đoạn do môi trường trả về. Buffer này bắt được lỗi mặt nạ rất nhanh. Nó không cho biết critic có thắng trên mô hình lớn hay không, chỉ cho biết mã của bạn đang tính đúng thứ bạn nghĩ.

Khi so với kết quả của người khác, nhớ rằng hệ số $(K-1)/K$ chỉ nói về phần thưởng chưa chia cho độ lệch chuẩn của nhóm, như [VR4](lesson:vr-estimators) đã tính. Hai pipeline PPO và GRPO còn có thể khác nhau ở cách lấy mẫu, KL, phép cắt, mặt nạ và cách gộp loss. Nếu chưa kiểm tra hết các khoản đó, đừng vội kết luận critic là lý do một bên thắng.

[[35 quiz]]
.qs
Q: Câu trả lời dài 8.192 token, phần thưởng chỉ có ở cuối, critic luôn đoán 0. Với $\lambda=0{,}95$, tín hiệu tới token đầu câu còn bao nhiêu?
A) Khoảng $95\%$
*B) Cỡ $0{,}95^{8192}$, gần như bằng 0
C) Lớn hơn phần thưởng ban đầu
D) Nguyên vẹn, vì $\gamma=1$
E: GAE nhân thêm $\lambda$ cho mỗi bước đi xa, nên qua hàng nghìn bước tín hiệu gần như tắt. $\gamma=1$ chỉ có nghĩa là không chiết khấu phần thưởng, còn $\lambda$ vẫn làm việc của nó.

Q: Trừ trung bình cả nhóm (chưa chia cho độ lệch chuẩn) cho advantage liên hệ thế nào với advantage của RLOO?
A) Hai con số bằng nhau
*B) Bằng advantage RLOO nhân $(K-1)/K$
C) Lớn hơn gấp $K$ lần
D) Không có liên hệ đơn giản nào
E: Trung bình cả nhóm có chứa chính $R_i$. Tách nó ra, ta được $R_i-\bar R=\frac{K-1}{K}(R_i-b_i^{\text{LOO}})$.

Q: Trong bài tập, critic hoàn hảo biết đúng xác suất thành công của từng prompt mà explained variance chỉ khoảng $0{,}2$. Vì sao?
A) Do mã tính sai phương sai
*B) Vì phần thưởng 0/1 còn nhiễu $p(1-p)$ mà không critic nào xóa được
C) Vì critic có quá ít tham số
D) Vì critic được dạy bằng MSE
E: Biết đồng xu ngửa với xác suất nào vẫn không đoán được lần tung này. Khi $p\sim\text{Beta}(2,2)$, trần là $1-\mathbb{E}[p(1-p)]/\operatorname{Var}(R)=1-0{,}2/0{,}25=0{,}2$.
[[/]]
