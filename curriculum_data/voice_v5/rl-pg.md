@lesson rl-pg | R3 | Policy Gradient & REINFORCE
@sig meaning.p.h3.p.mathdeep.note.anim.conceptlab.h3.ol.code.h3.p.viz.h3.mathdeep.h3.p.code.h3.p.cards2.p.h3.p.reflist.h3.p.p.p.h3.p.reflist.p.p.h3.p.p.h3.p.h3.p.code.summary.quiz
@title
Policy gradient và REINFORCE
@short
Policy gradient
@lede
Bạn chỉnh một con xúc xắc để nó hay ra mặt 6 hơn. Nhưng làm sao đạo hàm qua một cú tung? Chỉ một dòng biến đổi với hàm log là đủ gỡ nút này, và cả dòng thuật toán từ REINFORCE tới GRPO đều dùng lại nó.
@studio
- Kể lại bằng một ví dụ đời thường: vì sao phần thưởng nhận *trước* một hành động không cần tính công cho hành động đó, và hệ số $\gamma^t$ đứng ngoài score có ý nghĩa gì?
- Tự suy hai gradient $(0{,}25;\ 0{,}25)$ và $(0{,}25;\ 0{,}5)$ trong ví dụ hai bước ở cuối bài. Mỗi gradient đang tối ưu mục tiêu nào?
- Chọn một bản cài đặt policy gradient và ghi ra: chiết khấu đặt ở đâu, trạng thái lấy từ phân phối nào, chỗ nào bị `detach`, và tham số có đi vào phần thưởng trực tiếp không. Chỗ nào mã nguồn không nói rõ?
@body

[[0 meaning]]
.why Policy gradient là động cơ của hầu hết thuật toán RL cho LLM trong khóa này. Khi đã hiểu nó, bạn sẽ thấy nhiều phương pháp khác nhau trước hết ở **con số đứng trước $\nabla\log\pi$**: advantage theo nhóm, log của tỉ số với teacher, hay một tổ hợp nào đó. Bạn cũng sẽ thấy hai điểm yếu có từ gốc, là nhiễu và nhạy với độ dài bước, để hiểu các bài sau đang cố sửa điều gì.
.learn
- Chứng minh được vì sao luật vận hành của môi trường không xuất hiện trong gradient.
- Tự kiểm bằng code rằng bỏ phần thưởng quá khứ làm gradient đỡ nhiễu mà không lệch.
- Nhìn policy gradient như SFT có trọng số trên mẫu tự sinh, theo khung của DeepSeekMath, và biết khung này dừng ở đâu.
- Hiểu vì sao cần một "vùng tin cậy", ý tưởng dẫn tới TRPO và PPO.
- Đặt đúng hệ số chiết khấu trong gradient, và nhận ra khi nào còn thiếu một đường đạo hàm.
.pre F3 (mẹo log-derivative, baseline); R1 (mục tiêu $J$ và return); R2 (advantage, tức phần hơn mức trung bình).
.next R4 (PPO: thêm mốc so sánh và hãm bước đi); chương 2 (GRPO lấy mốc từ một nhóm); chương 3 (OPD nhìn như policy gradient với tín hiệu từ teacher); U1 (Dr. GRPO, khi hệ số trước $\nabla\log\pi$ mang thiên lệch); FW2 (tự viết REINFORCE).
[[/]]

Ở R1, ta đã viết mục tiêu $J(\theta)=\mathbb{E}_{\tau\sim\pi_\theta}[R(\tau)]$: làm cho phần thưởng trung bình lớn nhất. Ta cũng để lại một chỗ vướng. Tham số $\theta$ chỉ tác động qua việc lấy mẫu quỹ đạo, mà một mẫu đã rút ra thì không có gì để đạo hàm. Hôm nay ta gỡ chỗ vướng ấy.

## R3.1 | Một dòng với hàm log gỡ được nút thắt

Ta không đạo hàm được cú tung, nhưng xác suất của từng mặt xúc xắc thì đạo hàm được. F3.2 đã dùng ý này cho một lần bốc mẫu; ở đây mỗi mẫu là cả một quỹ đạo.

Viết kỳ vọng thành tổng rồi đưa đạo hàm vào trong, ta được $\sum_\tau R(\tau)\,\nabla_\theta p_\theta(\tau)$. Tới đây thì kẹt. Trước mỗi số hạng không còn xác suất $p_\theta(\tau)$, nên tổng này không phải một trung bình, và lấy mẫu không ước lượng được nó.

Lối ra là một đẳng thức quen thuộc: vì $\nabla\log p=\nabla p/p$, nên $\nabla_\theta\,p_\theta=p_\theta\,\nabla_\theta\log p_\theta$. Thay vào, tổng trở thành $\sum_\tau p_\theta(\tau)\,R(\tau)\,\nabla_\theta\log p_\theta(\tau)$. Trọng số $p_\theta(\tau)$ đã quay lại, tức là ta lại có một kỳ vọng, và kỳ vọng thì ước lượng được bằng cách lấy mẫu. Kết quả này là ==định lý policy gradient==:

[[4 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta J(\theta) \;=\; \mathbb{E}_{\tau\sim\pi_\theta}\!\Big[\, R(\tau)\,\nabla_\theta \log \pi_\theta(\tau)\,\Big]
.name Định lý policy gradient
.read
- \nabla_\theta J :: Hướng cần đi để điểm trung bình của policy tăng lên.
- R(\tau) :: Return của quỹ đạo, dùng làm trọng số.
- \nabla_\theta \log \pi_\theta(\tau) :: Hướng làm cho *chính quỹ đạo đó* dễ xảy ra hơn. Người ta gọi nó là score.
- \mathbb{E}_{\tau\sim\pi_\theta} :: Trung bình trên các quỹ đạo do policy tự sinh. Vì vậy chỉ cần lấy mẫu là ước lượng được.
.whole Với mỗi quỹ đạo, lấy hướng làm nó dễ xảy ra hơn, nhân với điểm nó nhận được, rồi lấy trung bình.
.intuition Đây là chữ "reinforce", củng cố. Quỹ đạo điểm cao được đẩy cho hay xảy ra hơn, quỹ đạo điểm âm bị kéo xuống. Điểm càng lớn thì lực đẩy càng mạnh.
.origin Williams (1992) gọi thuật toán dựa trên ý này là REINFORCE. Trong thống kê, cùng kỹ thuật ấy có tên là ước lượng "likelihood ratio" hay "score function", nên bạn sẽ gặp cả ba cách gọi.
[[/]]

:::note Tách ra theo từng token
Xác suất cả câu là tích xác suất các token, nên log của nó là tổng: $\log\pi_\theta(\tau)=\sum_t\log\pi_\theta(a_t\mid s_t)$. Gradient vì thế cũng tách thành tổng $\sum_t R\,\nabla_\theta\log\pi_\theta(a_t\mid s_t)$. Nhờ vậy ta huấn luyện được LLM theo từng token mà vẫn dùng đúng công thức này.
:::

[[6 anim]]
% scene=pgstep id=anim-rl-pg-1
.lens Hành động được thưởng thì tăng xác suất. Các hành động khác phải giảm, dù chưa ai thử chúng, vì tổng luôn bằng 1.
[[/]]

[[7 conceptlab]]
% model=policy_gradient id=rl-pg-lab-1
.lens Đổi baseline và xem gradient trung bình có dịch chuyển không. Sau đó bật mặt nạ phụ thuộc kết quả và xem lại.
[[/]]

## R3.2 | REINFORCE trong bốn bước

Từ công thức sang thuật toán không còn xa. Mỗi vòng huấn luyện gồm:

1. Sinh mẫu: để policy tự viết một hoặc nhiều quỹ đạo $\tau$.
2. Chấm điểm: tính return $R(\tau)$, hoặc $G_t$ cho từng bước.
3. Viết loss: $\mathcal{L} = -\sum_t \log\pi_\theta(a_t\mid s_t)\cdot G_t$. Có dấu trừ vì optimizer đi tìm chỗ thấp, còn ta muốn điểm cao.
4. Cập nhật: lan truyền ngược, đi một bước, rồi quay lại sinh mẫu mới. Mẻ cũ bỏ đi, vì policy vừa đổi thì nó không còn là mẫu của policy hiện tại nữa.

[[10 code]]
.title REINFORCE loss bằng PyTorch
.prompt Bạn có log-xác suất của các hành động đã lấy mẫu (`logps`) và return tương ứng (`returns`). Viết hàm tính **REINFORCE loss**. Hãy tự hỏi: dấu trừ đặt ở đâu, và phần nào phải `detach`?
.explain Return ở đây là 2,0, một số dương. Làm nhỏ $-(\log\pi\cdot G)$ sẽ kéo $\log\pi$ lên, đúng ý "củng cố". Return được `detach` vì với loss này nó chỉ là một con số, không phải thứ cần học. Sau này bạn thay `returns` bằng advantage, phần còn lại của hàm vẫn y nguyên.
[[/]]

## R3.3 | Đúng về trung bình, nhưng rất nhiễu

Hãy hình dung mọi câu trả lời đều được từ 90 tới 100 điểm. REINFORCE sẽ đẩy tất cả lên, câu 90 cũng được đẩy mạnh gần bằng câu 100. Trung bình trên vô số mẫu thì các lực ấy bù trừ và chỉ còn hướng đúng. Trên vài mẫu thì hướng đi phụ thuộc nhiều vào chuyện bạn tình cờ rút trúng câu nào. Học vì thế chậm và dễ chao đảo.

R4 sẽ đưa ra hai cách chữa. Một là trừ đi một mốc so sánh, tức thay return bằng advantage của R2. Hai là giữ mỗi bước trong một vùng tin cậy. Từ đó ta tới PPO rồi GRPO.

Trước khi mổ xẻ công thức, ta thống nhất một quy ước. Các phép tính từ đây tới R3.10 dùng episode hữu hạn và không chiết khấu, tức $\gamma=1$. Nếu mục tiêu là $J=\mathbb{E}[\sum_t\gamma^tr_t]$, mỗi bước $t$ còn cần thêm trọng số $\gamma^t$. R3.11 làm một ví dụ số, còn R10 bàn kỹ hơn.

[[13 viz]]
% id=pg
[[/]]

## R3.4 | Vì sao không cần biết môi trường vận hành ra sao?

Nhìn lại định lý ở R3.1, có một thứ vắng mặt. Môi trường có thể là một trình biên dịch hay một người dùng khó tính, vậy mà ta không cần công thức mô tả nó. Nó biến đi đâu? Hãy viết xác suất của cả quỹ đạo ra đầy đủ rồi lấy log.

[[15 mathdeep]]
% công thức (giữ nguyên): \log p_\theta(\tau)=\log\rho(s_0)+\sum_{t}\Big[\log\pi_\theta(a_t\mid s_t)+\log P(s_{t+1}\mid s_t,a_t)\Big]\;\Rightarrow\;\nabla_\theta\log p_\theta(\tau)=\sum_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)
.name Log-xác suất của một quỹ đạo
.read
- \rho(s_0) :: Phân phối trạng thái ban đầu. Với LLM, đó là phân phối của prompt.
- \log\pi_\theta(a_t\mid s_t) :: Phần do policy quyết định, có chứa $\theta$.
- \log P(s_{t+1}\mid s_t,a_t) :: Phần do môi trường quyết định, không chứa $\theta$, nên đạo hàm theo $\theta$ bằng 0.
.whole Đạo hàm xong, chỉ còn tổng $\nabla\log\pi$ của các hành động. Điều này đúng khi prompt, môi trường và cách chấm điểm không chứa trực tiếp tham số của policy.
.intuition Vì vậy policy gradient được gọi là **model-free**. Môi trường chỉ cần trả về kết quả và phần thưởng, không cần cho xem bên trong. Nó cũng không vô can: nó vẫn quyết định ta gặp quỹ đạo nào.
.origin Đây là mẹo log-derivative (bài F3) ghép với quy tắc nhân xác suất. Định lý policy gradient ở dạng tổng quát thuộc về Sutton và cộng sự (2000).
[[/]]

## R3.5 | Hành động hôm nay không sửa được phần thưởng hôm qua

Công thức gốc nhân mỗi $\nabla\log\pi(a_t\mid s_t)$ với tổng điểm của *cả* episode, gồm cả những điểm đã nhận trước bước $t$. Nghe vô lý: câu bạn viết ở dòng 10 làm sao có công cho điểm của dòng 3?

Toán học cũng đồng ý. Với $t'\lt t$, phần thưởng $r_{t'}$ đã biết trước khi chọn $a_t$, nên khi lấy trung bình theo $a_t$ ta đưa nó ra ngoài được:

$$\mathbb{E}[r_{t'}\nabla\log\pi(a_t\mid s_t)]=\mathbb{E}\big[r_{t'}\,\mathbb{E}[\nabla\log\pi(a_t\mid s_t)\mid s_t]\big]=0$$

Bước cuối dùng kết quả ở F3.3: score có trung bình bằng 0, vì các xác suất luôn cộng lại bằng 1 nên đẩy lựa chọn này lên thì lựa chọn khác phải xuống.

:::slow Bảy điểm cũ đi đâu mất?
Bước trước bạn đã nhận 7 điểm. Bước này policy chọn X với xác suất $0{,}25$, chọn Y với $0{,}75$. Tính theo logit của X, score là $+0{,}75$ khi ra X và $-0{,}25$ khi ra Y. Nhân với 7 điểm cũ, bạn được $+5{,}25$ hoặc $-1{,}75$. Trung bình là $0{,}25\times5{,}25-0{,}75\times1{,}75=0$. Bảy điểm ấy không chỉ ra hướng nào, nó chỉ làm từng mẫu giật mạnh hơn.
:::

Vậy bỏ hẳn các phần thưởng quá khứ, gradient trung bình vẫn nguyên, mà bớt được một nguồn nhiễu. Phần còn giữ lại, tổng phần thưởng **từ $t$ trở đi**, gọi là *reward-to-go*.

[[18 code]]
.title Reward-to-go bớt nhiễu được bao nhiêu?
.prompt Mỗi episode có 10 bước. Ở mỗi bước, policy chọn 1 với xác suất 0,4, chọn 0 nếu không, và phần thưởng bằng hành động cộng nhiễu. Ước lượng gradient theo hai cách, dùng tổng phần thưởng cả episode và dùng reward-to-go, rồi so trung bình và phương sai.
.explain Cả hai cách cho trung bình khoảng 2,40, đúng bằng gradient thật, nên reward-to-go không làm lệch. Phương sai thì giảm từ khoảng 58,9 xuống 22,9, tức hơn 2,5 lần. Mức giảm này là của riêng ví dụ, đừng mang con số ấy sang bài toán khác.

Với LLM chỉ được chấm ở cuối và $\gamma=1$, mọi token có cùng reward-to-go, chính là điểm cuối. Không có phần thưởng quá khứ nào để bỏ, nên mẹo này không giúp thêm gì.
[[/]]

## R3.6 | Nhìn policy gradient như SFT có trọng số

Đặt loss của REINFORCE cạnh loss của SFT, bạn sẽ thấy chúng giống nhau tới lạ: đều là tổng $\log\pi$ của các token, mỗi token nhân một con số. Với SFT, con số ấy luôn bằng 1, và ta có lại cross-entropy ở F2. Bài báo DeepSeekMath gọi con số đó là hệ số gradient, viết tắt $GC$. Nhìn theo cách này, nhiều phương pháp xếp được vào cùng một bảng.

[[21 cards2]]
.cards
- SFT :: Dữ liệu do người hoặc mô hình khác viết. $GC=1$ cho mọi token.
- RFT và Online RFT :: Mẫu do mô hình tự sinh, chỉ giữ mẫu đúng, $GC=1$ cho mẫu được giữ. Online RFT lấy mẫu từ policy hiện tại, còn RFT lấy từ một mô hình SFT cố định.
- PPO và GRPO :: Mẫu từ policy hiện tại, $GC$ là advantage, tính từ critic hoặc từ nhóm.
- OPD (ta thêm vào theo cùng logic) :: Một số công thức KL ngược tại từng đoạn đầu có hệ số $\log\pi_T-\log\pi_S$, với điều kiện về cách trừ mốc và chỗ `detach`. OPD còn những dạng khác không gói gọn được như vậy.
[[/]]

Khung này rất tiện khi đọc bài báo. Gặp phương pháp mới, bạn hỏi hai câu: "Dữ liệu lấy ở đâu?" và "Mỗi token nhận trọng số bao nhiêu?". Nhưng hai công thức trông giống nhau chưa chắc tối ưu cùng một thứ. Cách cắt tỉ số, chia theo độ dài, phân phối của trạng thái, hay một đường đạo hàm bị bỏ qua đều có thể tạo khác biệt. Hãy coi bảng này là câu hỏi mở đầu khi so sánh.

## R3.7 | Bước quá dài thì chính dữ liệu cũng hỏng

Trong SFT, một bước cập nhật tệ làm mô hình kém đi, nhưng bộ dữ liệu vẫn nằm nguyên đó để bạn học lại. Trong RL, dữ liệu do chính mô hình sinh ra. Mô hình lệch thì mẫu vòng sau cũng lệch, và nếu nó thôi không viết ra lời giải tốt nữa, chẳng còn gì tốt để củng cố. Hồi lại vẫn có thể được, chỉ là khó hơn.

Vậy nên giới hạn mỗi bước, nhưng đo độ dài bước bằng gì? Khoảng cách giữa hai bộ tham số không nói nhiều, vì một thay đổi nhỏ ở chỗ nhạy có thể làm hành vi đổi hẳn. Natural gradient và các phương pháp vùng tin cậy đo khoảng cách giữa hai *phân phối hành động*, thường bằng KL. TRPO và PPO là hai cách làm gần đúng ý tưởng đó trong thực tế, và là chủ đề của R4.

:::far Score vừa chỉ hướng, vừa làm thước đo
Trong bài này, score $\nabla\log\pi$ cho biết nên đi hướng nào. Lấy trung bình của tích score với chính nó, bạn được ma trận Fisher, và [KL2](lesson:kl-trust-geometry) chỉ ra rằng đó là độ cong của KL ngay tại chỗ đang đứng. Vậy cùng một đại lượng cho cả hướng đi lẫn cây thước để đo bước đi. Natural gradient dùng cả hai cùng lúc, như [IT11](lesson:it-geometry) đã làm với một đồng xu.
:::

[[25 reflist]]
[[/]]

## R3.8 | Tự dựng một bước cập nhật, từng tensor một

Trước khi sang PPO, bạn nên tự viết được một bước REINFORCE hoàn chỉnh. Hãy bắt đầu bằng ba câu hỏi trên giấy: dữ liệu nào do policy nào sinh ra, phần thưởng có phụ thuộc tham số không, và phần nào của đồ thị tính toán được giữ cố định?

Rồi tới log-xác suất. Từ logit hiện tại, tính `log_softmax`, sau đó `gather` đúng token đã chọn. Log-xác suất cũ thì chỉ là dữ liệu đóng băng. Có một lỗi âm thầm ở đây: bạn tạo một tensor tên `logp` nhưng nó không nối với policy. Code vẫn chạy, loss vẫn in ra, chỉ có mô hình là không học gì.

Tiếp theo, hãy suy lại score và reward-to-go trước khi gõ code, rồi mới thêm baseline. Nếu dùng trung bình của nhóm làm baseline, nhớ rằng trung bình ấy có chứa điểm của chính mẫu đang xét, nên không được gọi nó là mốc độc lập.

Trong lab, advantage được `detach`, tức là ta chủ động coi nó là hằng số. Khi mục tiêu thật còn phụ thuộc tham số qua đường khác, hãy ghi rõ mình đang bỏ qua đường đó; F3, B7 và MR2 có ví dụ. Làm xong, bạn đi tiếp với [bài thực hành đầy đủ ở chương 2](lesson:grpo).

## R3.9 | Xem video của Nathan Lambert

Bài giảng dưới đây đi qua cùng nội dung bằng cách kể của một người khác. Hãy thử trả lời câu hỏi bên dưới trước khi bấm xem, rồi so lại sau khi xem xong.

[[32 reflist]]
[[/]]

**Để ý khi xem:** định lý policy gradient được nối với phản hồi dài nhiều token ra sao. **Câu hỏi:** nếu phần thưởng cũng phụ thuộc tham số của mô hình, đạo hàm sẽ có thêm phần nào?

Muốn đi sâu hơn, bạn có [PG1](lesson:pg-surrogate), nơi suy ra độ chênh lệch điểm giữa hai policy và vì sao một mục tiêu thay thế cục bộ là hợp lý. [PG3](lesson:pg-group-statistics) phân biệt baseline không làm lệch gradient với baseline làm gradient ít nhiễu nhất.

## R3.10 | Khi nào một điểm số thật sự thuộc về quá khứ?

R3.5 cho phép bỏ phần thưởng quá khứ. Ta làm lại lập luận ấy cho chặt, vì nó có một điều kiện dễ bị bỏ qua. Gọi $H_t$ là toàn bộ lịch sử trước khi chọn $a_t$, và $C(H_t)$ là tổng phần thưởng đã nhận. Khi đã biết $H_t$, $C(H_t)$ là hằng số, nên

$$\mathbb{E}[C(H_t)\nabla\log\pi(a_t\mid H_t)\mid H_t]=C(H_t)\,\nabla\sum_a\pi(a\mid H_t)=0$$

Tổng xác suất luôn bằng 1, nên đạo hàm của nó bằng 0. Mấu chốt nằm ở chỗ $C(H_t)$ phải **thật sự đã biết** trước khi chọn $a_t$.

Giờ thử một tình huống hay gặp. Một mô hình chấm điểm đọc cả bài giải rồi mới cho điểm bước 3. Trong log, điểm này mang nhãn "bước 3", nhưng nó được quyết định sau khi đã thấy bước 10. Hành động ở bước 10 có ảnh hưởng tới nó. Nếu bạn nhìn nhãn thời gian rồi bỏ nó khỏi gradient của bước 10, bạn vừa đổi gradient. Vì vậy hãy hỏi điểm số phụ thuộc vào những gì, đừng chỉ nhìn tên. [CA3](lesson:ca-expectations) nói về điều kiện đổi chỗ kỳ vọng với đạo hàm, còn [GR2](lesson:gr-credit-design) nối sang cách đo bằng nhánh.

## R3.11 | Quên $\gamma^t$ là đang tối ưu một mục tiêu khác

Ta quay lại lời hứa ở R3.3: khi có chiết khấu, $\gamma^t$ đứng ở đâu? Lấy một bài toán hai bước, mỗi bước tung một đồng xu, mỗi đồng có tham số riêng $z_0$, $z_1$ và xác suất ra 1 là $p_0=p_1=0{,}5$. Phần thưởng là $r_0=a_0$ và $r_1=2a_1$, với $\gamma=0{,}5$.

Mục tiêu là $J=\mathbb{E}[r_0+\gamma r_1]=0{,}5+0{,}5\times1=1$. Đạo hàm của $p$ theo logit là $p(1-p)=0{,}25$, nên gradient thật bằng $(0{,}25;\ 0{,}5\times2\times0{,}25)=(0{,}25;\ 0{,}25)$.

Bây giờ tính theo reward-to-go. Ở bước 1, $G_1=2a_1$. Trung bình của $a_1$ nhân với score chính là đạo hàm của $p_1$, tức $0{,}25$. Có thêm số 2 đứng trước, ta được $2\times0{,}25=0{,}5$, gấp đôi đáp án đúng. Thứ còn thiếu là $\gamma^1$ đứng *ngoài* score. Viết đúng thì là $\sum_t\gamma^tG_t\nabla\log\pi(a_t\mid s_t)$. Cách tương đương là lấy trạng thái theo phân phối đã chiết khấu, và phải theo dõi hằng số chuẩn hóa đi kèm.

Nhiều bản cài đặt bỏ $\gamma^t$. Lấy thêm mẫu không chữa được khác biệt này, vì đó không phải nhiễu: gradient đang chỉ về một mục tiêu coi trọng các bước sau hơn. Nếu bạn cố ý chọn vậy thì được, nhưng hãy ghi ra. Với $\gamma=1$ thì $\gamma^t=1$ và chuyện này biến mất.

## R3.12 | Khi tham số còn lén đi bằng cửa khác

R3.4 nói môi trường biến mất khỏi gradient. Điều đó dựa vào việc môi trường và phần thưởng không chứa tham số của policy. Có những thiết kế không như vậy: mô hình phần thưởng dùng chung thân mạng với policy, hoặc môi trường cũng là một mạng được học cùng. Khi ấy $\theta$ tác động theo hai đường, qua việc chọn mẫu và trực tiếp qua giá trị phần thưởng. Tổng $\nabla\log\pi$ chỉ bắt được đường thứ nhất.

Bạn hoàn toàn có thể chủ động `detach` đường thứ hai và chỉ học theo đường đầu. Đó là một thiết kế, miễn đừng gọi kết quả là đạo hàm đầy đủ. RF1 và RF2 sẽ vẽ rõ đồ thị tính toán cho từng trường hợp.

[[42 code]]
.title Quên gamma mũ t: liệt kê đủ bốn kết cục
.prompt Tính tay hai gradient ở R3.11 trước. Sau đó viết code đi qua cả bốn kết cục của hai đồng xu, cộng theo xác suất, một lần có $\gamma^t$ và một lần không.
.explain Vì liệt kê đủ bốn kết cục nên các con số là chính xác, không có nhiễu lấy mẫu. Mục tiêu bằng 1, gradient đúng là $(0{,}25;\ 0{,}25)$, bản quên $\gamma^t$ cho $(0{,}25;\ 0{,}5)$. Dòng cuối đạo hàm thẳng $J$ để đối chiếu.
[[/]]

[[43 summary]]
.items
- Mẹo $\nabla p=p\,\nabla\log p$ biến đạo hàm của một kỳ vọng thành một kỳ vọng khác, thứ ta ước lượng được bằng cách lấy mẫu.
- Khi môi trường và phần thưởng không chứa tham số của policy, gradient chỉ còn các số hạng $\nabla\log\pi$. Môi trường vẫn quyết định ta gặp quỹ đạo nào.
- Bỏ phần thưởng đã biết trước hành động không đổi gradient trung bình và thường bớt nhiễu.
- Nhiều phương pháp viết được thành "log-xác suất nhân trọng số". Muốn so chúng, hãy hỏi dữ liệu từ đâu, trọng số là gì, và phần nào bị `detach`.
- Dữ liệu chạy theo policy, nên một bước quá dài có thể rất khó sửa. Đây là lý do có vùng tin cậy đo bằng KL.
- Với mục tiêu có chiết khấu, đừng quên $\gamma^t$ đứng ngoài score.
[[/]]

[[44 quiz]]
.qs
Q: Môi trường là một máy chủ trả lời ngẫu nhiên, và bạn không biết quy luật của nó. Vì sao vẫn tính được policy gradient?
A) Vì lấy trung bình nhiều mẫu thì ảnh hưởng của máy chủ mất đi
*B) Vì $\log P(s'\mid s,a)$ không chứa $\theta$, nên đạo hàm của nó bằng 0
C) Vì critic học dần quy luật của máy chủ rồi thế vào công thức
D) Vì máy chủ không ảnh hưởng tới những quỹ đạo mà ta gặp
>A) Lấy trung bình không xóa được máy chủ: nó vẫn quyết định bạn gặp quỹ đạo nào. Cái biến mất là đạo hàm của $\log P$ theo $\theta$.
>C) REINFORCE không có critic mà vẫn tính được gradient. Không ai phải học quy luật của máy chủ để thế vào công thức.
>D) Máy chủ trả lời khác thì quỹ đạo khác. Ảnh hưởng ấy có thật, chỉ là nó đi vào qua các mẫu bạn thu được.
E: Lấy log biến tích thành tổng, và sau khi đạo hàm theo $\theta$ chỉ còn phần do policy quyết định. Máy chủ vẫn ảnh hưởng tới việc ta gặp quỹ đạo nào, chỉ là ảnh hưởng ấy đi vào qua các mẫu, không cần công thức. Lập luận đúng dù môi trường ngẫu nhiên hay không.
S: R3.4

Q: Theo khung của DeepSeekMath, SFT và GRPO đều là $\log\pi$ nhân một hệ số. Chúng khác nhau ở đâu?
A) SFT dùng câu tự sinh, hệ số 1; GRPO dùng câu có sẵn, hệ số là advantage
*B) SFT dùng câu có sẵn, hệ số 1; GRPO dùng câu tự sinh, hệ số là advantage
C) SFT dùng câu có sẵn, hệ số là advantage; GRPO dùng câu tự sinh, hệ số 1
D) Cả hai dùng câu tự sinh; SFT có hệ số 1, GRPO có hệ số là advantage
>A) Bạn đã đổi chỗ nguồn dữ liệu của hai phương pháp. SFT học theo câu người khác viết sẵn, GRPO học trên câu nó tự viết.
>C) Nguồn dữ liệu đúng, còn hệ số bị tráo. SFT không so câu nào với câu nào nên không có advantage, token nào cũng nhận hệ số 1.
>D) Tự sinh câu rồi đẩy lên với hệ số 1 là RFT. SFT lấy câu mẫu có sẵn từ người hoặc từ mô hình khác.
E: Hãy hỏi hai câu: dữ liệu lấy ở đâu, và mỗi token nhận trọng số bao nhiêu? SFT chép theo câu có sẵn nên token nào cũng được đẩy lên với cùng hệ số. GRPO học trên câu do chính nó viết, và advantage có thể âm nên có câu bị kéo xuống. Tự sinh mẫu mà vẫn dùng hệ số 1 là RFT, không phải SFT.
S: R3.6

Q: Đẳng thức $\nabla p=p\,\nabla\log p$ gỡ được trở ngại gì cho policy gradient?
A) Gradient quá nhiễu, nên phải trừ đi một mốc so sánh
*B) Tham số chỉ tác động qua lấy mẫu, không đạo hàm thẳng được
C) Xác suất cả câu quá nhỏ, phải lấy log để khỏi bị làm tròn về 0
D) Phần thưởng tới muộn, nên phải chia công cho từng token
>A) Nhiễu là chuyện của bước sau. Có đẳng thức này rồi gradient vẫn nhiễu y như thế, và phải nhờ baseline mới bớt.
>C) Lấy log đúng là giúp máy tính khỏi làm tròn về 0. Nhưng dù số có chính xác tuyệt đối, bạn vẫn kẹt ở chỗ đạo hàm qua cú lấy mẫu.
>D) Đây là bài toán chia công, và đẳng thức không giải nó. Mọi token vẫn nhận chung điểm $R$ của cả câu.
E: Nó đưa trọng số $p$ trở lại, biến đạo hàm của một kỳ vọng thành một kỳ vọng khác, và kỳ vọng thì ước lượng được bằng mẫu. Lấy log đúng là cũng giúp tránh số quá nhỏ, nhưng đó là chuyện cài đặt. Gradient vẫn nhiễu như cũ, đó là việc của baseline.
S: R3.1

Q: REINFORCE thuần, không baseline. Hai câu trả lời được lấy mẫu, nhận return $+2$ và $-1$. Chúng góp gì vào bước cập nhật?
A) Đẩy cả hai câu lên, vì cả hai đều được lấy mẫu
*B) Đẩy câu đầu lên, kéo câu sau xuống với hệ số nhỏ hơn
C) Đẩy câu đầu lên, bỏ qua câu sau vì return của nó âm
D) Đẩy câu đầu lên, kéo câu sau xuống với hệ số bằng nhau
>A) Được lấy mẫu chưa có nghĩa là được khen. Return âm làm đổi chiều của $\nabla\log\pi$, nên câu sau bị kéo xuống.
>C) Bỏ câu dở và chỉ học câu tốt là RFT. Ở REINFORCE, $-1$ vẫn là một hệ số khác 0 nên câu ấy vẫn góp phần.
>D) Hướng thì đúng cả hai. Độ mạnh lấy theo độ lớn của return, và ở đây là 2 so với 1.
E: Mỗi mẫu góp $R\,\nabla\log\pi$. Dấu của $R$ quyết định hướng, độ lớn của $R$ là hệ số, ở đây là 2 và 1. Chỉ giữ câu tốt rồi bỏ câu kia là cách của RFT; REINFORCE còn học từ câu dở bằng cách kéo nó xuống.
S: R3.1

Q: Mọi câu trả lời đều được từ 90 tới 100 điểm, và mỗi batch chỉ có vài câu. REINFORCE thuần gặp khó ở chỗ nào?
A) Gradient trung bình bị lệch, lấy thêm mẫu cũng không cứu
*B) Gradient đúng về trung bình, nhưng từng batch rất nhiễu
C) Gradient gần bằng 0, vì các câu có điểm gần như nhau
D) Gradient chỉ đẩy câu 100 điểm, các câu khác đứng yên
>A) Gradient ước lượng vẫn đúng về trung bình. Có rất nhiều mẫu thì các lực bù trừ và hướng đúng hiện ra, nên đây là nhiễu chứ không phải lệch.
>C) Hệ số ở đây là chính điểm số, từ 90 tới 100, chứ không phải phần chênh. Các lực đẩy vì thế đều rất mạnh.
>D) Câu 90 điểm cũng có hệ số dương 90, nên nó được đẩy mạnh gần bằng câu 100. Chưa trừ mốc thì không câu nào đứng yên.
E: Câu nào được rút trúng cũng bị đẩy lên mạnh gần như nhau, nên hướng đi phụ thuộc vào chuyện ta tình cờ rút trúng câu nào. Các lực ấy chỉ bù trừ khi có rất nhiều mẫu. Điểm gần nhau không làm hệ số nhỏ đi, vì hệ số là 90 tới 100 chứ chưa phải phần chênh; trừ một mốc mới đưa nó về phần chênh.
S: R3.3

Q: Hai hành động độc lập có $p=0{,}5$, phần thưởng $r_0=a_0$, $r_1=2a_1$, $\gamma=0{,}5$, logit riêng. Gradient đúng của mục tiêu có chiết khấu là gì?
*A) $(0{,}25;\ 0{,}25)$
B) $(0{,}25;\ 0{,}5)$
C) $(0{,}5;\ 0{,}5)$
D) $(0{,}25;\ 0{,}125)$
>B) Bước thứ hai đang thiếu $\gamma$. Đạo hàm của $2p_1$ là $0{,}5$, nhưng phần thưởng này tới sau một bước nên phải nhân thêm $0{,}5$.
>C) Bạn đã dùng $p=0{,}5$ làm đạo hàm. Đạo hàm của $p$ theo logit là $p(1-p)=0{,}25$.
>D) Bạn đã nhân $\gamma$ hai lần cho bước 1. Mục tiêu chỉ chiết khấu bước ấy một lần: $0{,}5\times2\times0{,}25$.
E: Thành phần thứ hai là $\gamma\times2\times p(1-p)=0{,}5\times2\times0{,}25=0{,}25$. Đáp án ‹B› là kết quả khi quên $\gamma^t$. Đáp án ‹C› dùng $p$ thay cho $p(1-p)$, còn ‹D› chiết khấu bước 1 tới hai lần.
S: R3.11

Q: Mục tiêu có chiết khấu với $\gamma<1$. Bạn dùng $G_t$ (chiết khấu tính từ $t$) nhưng bỏ $\gamma^t$ ở ngoài score. Gradient nhận được nói chung thế nào?
A) Vẫn đúng, vì $G_t$ đã chứa sẵn các hệ số chiết khấu
*B) Lệch, vì các bước sau được tính nặng hơn mức cần có
C) Đúng về trung bình, chỉ nhiễu hơn khi episode dài
D) Lệch, vì các bước sau được tính nhẹ hơn mức cần có
>A) $G_t$ chiết khấu tính từ bước $t$, không phải từ bước 0. Với bước 1, $G_1$ bắt đầu lại từ hệ số 1 nên vẫn thiếu một $\gamma$.
>C) Phần thiếu $\gamma^t$ có mặt trong mọi mẫu và luôn cùng một phía. Lấy trung bình bao nhiêu mẫu nó cũng không mất đi.
>D) Đúng là lệch, nhưng bạn đảo chiều. Bỏ đi một hệ số nhỏ hơn 1 thì số hạng ấy lớn lên, nên bước sau bị tính nặng hơn.
E: $G_t$ chiết khấu so với bước $t$, còn mục tiêu chiết khấu so với bước 0. Thiếu $\gamma^t$ thì bước càng muộn càng được tính nặng quá tay. Đây không phải nhiễu, nên lấy thêm mẫu không chữa được. Với $\gamma=1$ thì $\gamma^t=1$ và khác biệt biến mất.
S: R3.11
[[/]]
