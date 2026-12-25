@lesson rl-bandits | R5 | Bandits & Exploration: từ ε-greedy tới UCB và Thompson Sampling
@sig meaning.h3.p.p.mathdeep.anim.conceptlab.h3.p.mathdeep.h3.p.p.h3.p.p.code.reflist.h3.p.p.p.p.h3.p.h3.p.summary.quiz
@title
Bandit: khám phá có tính toán với UCB và Thompson sampling
@short
Bandit: UCB và Thompson
@lede
Quán A bạn đã ăn trăm lần, thấy khá ngon. Quán B mới thử bốn lần, thấy bình thường. Tối nay ăn đâu? Nếu câu trả lời của bạn có tính tới chuyện "mình chưa biết nhiều về quán B", bạn đã nghĩ theo kiểu của bài này.
@studio
- Một bạn muốn kiếm nhiều điểm nhất trong lúc thử, một bạn chỉ cần cuối cùng chọn đúng máy tốt nhất, một bạn có máy đổi tỉ lệ thắng theo ngày. Vì sao ba bạn này nên dùng ba thước đo khác nhau?
- Tự suy regret mỗi bước $\varepsilon\Delta/2$ của $\varepsilon$-greedy với hai máy. Rồi khai triển phép cập nhật với bước cố định $\alpha$ để thấy mẫu cũ bị giảm trọng số ra sao.
- Bạn có 1.000 lượt gọi để chọn prompt tốt nhất trong năm prompt. Hãy chốt trước thước đo, số lượt và giả định về điểm số, rồi mới so các chiến lược. Giả định nào bạn chưa kiểm được?
@body

[[0 meaning]]
.why Ở R1, $\varepsilon$-greedy khám phá bằng cách thỉnh thoảng chọn bừa. Cách đó phí nhiều lượt vào những máy đã biết chắc là kém. Bài này cho bạn hai cách khám phá thông minh hơn, đều dựa trên một ý: tách "máy này tốt cỡ nào" khỏi "mình chắc tới đâu về điều đó".
.learn
- Tính regret và phân biệt hai loại không chắc: kết quả may rủi, và mình còn thiếu dữ liệu.
- Tự viết UCB và cập nhật Beta–Bernoulli cho Thompson sampling.
- Nhận ra khi nào mô hình bandit không còn hợp với agent hay LLM.
- Chọn thước đo trước khi so chiến lược, và biết cách ước lượng khi môi trường thay đổi.
.pre R1 ($\varepsilon$-greedy và regret); F1 (kỳ vọng, mẫu độc lập). Phân phối Beta đã có ở M1.5, bài này nhắc lại bằng ví dụ.
.next R6 thêm ảnh hưởng dài hạn của hành động; A2 gặp lại chuyện "ít thử thì biết ít" khi chọn đề cho mô hình luyện; R26 đưa sự lạc quan của UCB sang bài toán nhiều bước.
[[/]]

## R5.1 | Hai kiểu "không chắc" rất khác nhau

Bạn đứng trước ba máy đánh bạc. Mỗi lượt kéo một máy, thắng được 1, thua được 0. Máy $a$ có xác suất thắng cố định $\mu_a$ mà bạn không biết, và bạn chỉ thấy kết quả của máy mình vừa kéo. Kéo xong, các máy không thay đổi gì cho lượt sau. Đây là điểm làm bandit đơn giản hơn MDP ở R1.5: chỉ có chuyện học và chọn, không có trạng thái nào thay đổi theo hành động.

Trong tình huống này có hai thứ dễ bị gọi chung là "không chắc". Thứ nhất là **may rủi**: dù biết chính xác $\mu=0{,}5$, bạn vẫn không đoán được lượt tới thắng hay thua. Thứ hai là **thiếu hiểu biết**: bạn chưa biết $\mu$ là bao nhiêu vì mới kéo vài lần. Một máy kéo 4 lần thắng 2 và một máy kéo 100 lần thắng 50 đều có trung bình $0{,}5$. Độ may rủi quan sát được như nhau, nhưng về máy đầu bạn gần như chưa biết gì. Khám phá chỉ chữa được loại thứ hai.

Để so các chiến lược, ta cần đo cái giá của những lượt chọn chưa tốt:

[[4 mathdeep]]
% công thức (giữ nguyên): \mathcal{R}_T=\mathbb{E}\!\left[\sum_{t=1}^{T}(\mu_* - \mu_{A_t})\right]
.name Pseudo-regret kỳ vọng
.whole $\mu_*$ là xác suất thắng của máy tốt nhất, $A_t$ là máy bạn chọn ở lượt $t$. Mỗi lượt, lấy hiệu hai xác suất *thật*, rồi cộng qua $T$ lượt. Vì dùng số thật nên ta chỉ tính được nó trong mô phỏng.
.intuition Ta không so kết quả thắng thua của từng lượt, vì máy dở nhất vẫn có lúc thắng. Chấm một chiến lược theo một lượt ăn may thì cũng như khen người vượt đèn đỏ vì hôm nay họ không bị sao.
.origin Bạn có thể tự suy ra từ định nghĩa của kỳ vọng, và lab cuối phần lý thuyết cộng đúng đại lượng này. Nguồn đọc thêm nằm ngay dưới lab.
[[/]]

[[5 anim]]
% scene=bandit id=anim-rl-bandits-1
.lens Người luôn chọn máy điểm cao nhất mắc kẹt với máy 1. Đổi sang chiến lược cộng điểm cho máy ít thử và xem chuyện gì xảy ra.
[[/]]

[[6 conceptlab]]
% model=bayes id=rl-bandits-lab-1
.lens Đây là bài khởi động về cập nhật niềm tin. Giữ nguyên độ chính xác của xét nghiệm, chỉ đổi tỉ lệ người mắc bệnh, và xem vì sao một kết quả dương tính chưa nói lên chắc chắn điều gì.
[[/]]

## R5.2 | UCB: chưa biết rõ thì hãy lạc quan

Nếu chỉ nhìn trung bình quan sát, ta dễ bỏ rơi một máy tốt chỉ vì nó xui ở vài lượt đầu. UCB sửa bằng cách cho mỗi máy một "điểm lạc quan": trung bình quan sát, cộng thêm một khoản thưởng. Máy ít được thử thì khoản thưởng lớn, máy đã thử nhiều thì gần như không có.

[[9 mathdeep]]
% công thức (giữ nguyên): A_t=\arg\max_a\left[\hat\mu_a+c\sqrt{\frac{\log t}{N_a}}\right]
.name Quy tắc chọn của UCB
.whole $\hat\mu_a$ là trung bình quan sát của máy $a$, $N_a$ là số lần đã kéo nó, $t$ là lượt hiện tại, $c$ là mức lạc quan do bạn đặt. Máy chưa kéo lần nào được coi là có điểm $+\infty$, nên mỗi máy luôn được thử ít nhất một lần.
.intuition Kéo một máy thêm vài lần thì $N_a$ tăng, khoản thưởng của nó teo lại. Bỏ quên một máy thì $\log t$ vẫn tăng chậm, và tới một lúc nào đó máy ấy được gọi lại để kiểm tra. Khoản thưởng này dành cho chỗ còn thiếu bằng chứng, không dành cho sự mạo hiểm.
.origin Các chặn regret kinh điển cho UCB cần phần thưởng bị chặn và xác suất thắng không đổi theo thời gian. Nếu bạn tự đổi công thức thưởng, những bảo đảm đó phải được chứng minh lại.
[[/]]

:::far Căn của $\log t$ ở đâu ra?
Từ bất đẳng thức Hoeffding ở [M2](lesson:math-ineq). Với $N$ lượt thắng thua độc lập, xác suất để trung bình quan sát thấp hơn số thật từ $u$ trở lên không quá $e^{-2Nu^2}$. Thay $u=\sqrt{\log t/N}$ vào, ta được $1/t^2$. Vậy với $c=1$, chơi càng lâu thì càng hiếm khi điểm lạc quan nằm dưới xác suất thật. Chứng minh trọn vẹn còn phải lo việc $N_a$ cũng do may rủi quyết định.
:::

## R5.3 | Thompson sampling: tung xúc xắc theo niềm tin của mình

UCB luôn chọn máy có điểm lạc quan cao nhất. Có một cách khác, nghe hơi lạ nhưng rất gọn: tưởng tượng ra một thế giới hợp với những gì đã thấy, rồi hành động như thể thế giới đó là thật. Lượt sau lại tưởng tượng một thế giới mới.

Muốn "tưởng tượng", ta cần viết niềm tin của mình thành một phân phối. Với kết quả thắng thua, phân phối Beta rất tiện. Bắt đầu bằng $\text{Beta}(\alpha_a,\beta_a)$, sau $S$ lần thắng và $F$ lần thua, niềm tin mới là $\text{Beta}(\alpha_a+S,\beta_a+F)$. Đây là phép cập nhật Bayes ở M1.5, và với cặp phân phối này nó chỉ còn là cộng dồn số đếm. Ví dụ khởi đầu $\text{Beta}(1,1)$, tức là chưa nghiêng về đâu, rồi thấy 3 thắng 1 thua, ta được $\text{Beta}(4,2)$ với trung bình $2/3$.

Mỗi lượt, rút cho mỗi máy một giá trị $\tilde\mu_a$ từ niềm tin về nó, rồi kéo máy có giá trị rút ra lớn nhất. Máy đã thử nhiều có phân phối hẹp, rút lần nào cũng gần như nhau. Máy ít thử có phân phối rộng, thỉnh thoảng rút được số rất cao và nhờ đó được thử thêm. Hai máy cùng trung bình vì vậy vẫn được đối xử khác nhau.

:::slow Hai máy cùng $0{,}5$, rút ra trông thế nào?
Lấy lại hai máy ở R5.1, cùng khởi đầu $\text{Beta}(1,1)$. Máy mới, 2 thắng 2 thua, có $\text{Beta}(3,3)$: khoảng hai phần ba số lần rút nằm giữa $0{,}3$ và $0{,}7$. Máy cũ, 50 thắng 50 thua, có $\text{Beta}(51,51)$: chừng ấy lần rút gói trong $0{,}45$ tới $0{,}55$. Nếu máy thứ ba đã biết khá chắc là $0{,}6$, máy mới rút vượt mức ấy gần một phần ba số lần, máy cũ chỉ khoảng 2%.
:::

Hãy để ý ta đang rút ngẫu nhiên cái gì. Thompson rút *giả thuyết* về máy. Còn khi bạn lấy softmax của một bảng điểm cố định rồi rút hành động, độ ngẫu nhiên ở đó không hề giảm đi khi bạn biết nhiều hơn.

## R5.4 | Khi thế giới không đứng yên, và chuyện với LLM

Cả hai cách trên đều giả định $\mu_a$ không đổi. Nếu quán ăn vừa đổi đầu bếp thì trăm bữa cũ không còn nói đúng về bữa tối nay. Lúc đó ta có thể chỉ tính các lượt gần đây, hoặc cho lượt cũ nhẹ dần. Đây là những mẹo hợp lý, và bạn phải đo lại xem chúng có hợp với tốc độ thay đổi thật không.

Bài toán cũng có thể giàu hơn. Nếu trước mỗi lượt bạn được xem thêm thông tin, như loại câu hỏi mà người dùng gửi, đó là *contextual bandit*. Nếu lựa chọn hôm nay làm thay đổi hoàn cảnh ngày mai, đó là MDP. Chọn cái tốt nhất ngay lúc này không còn đủ, và bạn cần tới phương trình Bellman ở R2.

Với LLM có một sự nhầm lẫn rất tự nhiên: tăng temperature thì câu trả lời đa dạng hơn, vậy là đang khám phá kiểu UCB? Chưa phải. Temperature làm mọi thứ ngẫu nhiên hơn như nhau, trong khi UCB và Thompson dồn lượt thử vào chỗ còn thiếu bằng chứng. Entropy của policy nói câu trả lời đa dạng tới đâu, nó không cho biết ta còn chưa hiểu điều gì. Muốn so các cách khám phá, hãy cho chúng cùng số lượt, cùng tập nhiệm vụ và chạy nhiều seed.

Bandit hiện ra rõ hơn ở một chỗ khác: chọn đề cho mô hình luyện. Mỗi đề là một máy, và đề nào ít được chọn thì con số ta ghi về nó càng cũ. A2.5 chữa bằng cách dành một phần nhỏ lượt để bốc đều, tức là một kiểu $\varepsilon$-greedy.

[[16 code]]
.title Mô phỏng ba máy với UCB và Thompson
.prompt Hai máy cùng trung bình $0{,}5$, một máy đã kéo 100 lần, một máy mới kéo 4 lần. UCB sẽ chọn máy nào? Đoán xong hãy viết hai chiến lược, chạy 1.500 lượt trên ba máy, rồi in số lần kéo từng máy và pseudo-regret.
.explain Dòng `assert` đầu tiên kiểm tra đúng câu hỏi trên: máy mới kéo 4 lần phải có điểm cao hơn. Regret được cộng bằng xác suất thật, không phải bằng kết quả thắng thua. Kết quả chỉ đến từ một seed, nên đừng vội xếp hạng hai thuật toán. Hãy đổi seed vài lần và xem thứ hạng có đảo không.
[[/]]

[[17 reflist]]
[[/]]

## R5.5 | Tính tay một quyết định của UCB

Ta làm chậm lại một lượt để thấy khoản thưởng hoạt động ra sao. Đang ở lượt $t=105$, sau 104 lượt đã chơi, lấy $c=1$. Khi đó $\log t\approx4{,}654$.

- Máy A có trung bình $0{,}6$ sau 100 lượt. Khoản thưởng là $\sqrt{4{,}654/100}\approx0{,}2157$, tổng điểm khoảng $0{,}8157$.
- Máy B có trung bình $0{,}4$ sau 4 lượt (con số đặt ra cho gọn, bốn lượt thắng thua thật không cho đúng $0{,}4$). Khoản thưởng là $\sqrt{4{,}654/4}\approx1{,}0787$, tổng điểm khoảng $1{,}4787$.

UCB chọn B, dù trung bình của B thấp hơn. Điểm $1{,}4787$ lớn hơn 1, nên đừng đọc nó thành xác suất thắng; nó chỉ là con số để xếp hạng. Giả sử xác suất thật của A và B là $0{,}7$ và $0{,}5$. Lượt này tốn $0{,}2$ pseudo-regret, kể cả khi B may mắn thắng và bạn nhận được 1.

Với Thompson có một chỗ dễ viết sai. $\text{Beta}(4,2)$ có trung bình $4/6$. Nếu bạn đem luôn con số trung bình này đi so, thay vì rút một giá trị mới mỗi lượt, chiến lược đã thành tham lam: nó tin vào trung bình và có thể kẹt lại. Phép rút ngẫu nhiên chính là phần khám phá. Cũng nên nhớ niềm tin có thể *tự tin mà sai*, nếu máy đổi tỉ lệ thắng hoặc kết quả không đơn giản là thắng thua độc lập.

Khi làm lab, hãy vẽ số lần kéo, trung bình ước lượng và regret theo thời gian, đừng chỉ in số cuối. Rồi thử kéo hai máy lại gần nhau, tức thu nhỏ $\mu_*-\mu_a$, để thấy việc phân biệt chúng tốn thêm bao nhiêu lượt.

Hai câu để tự kiểm. Giữ nguyên $\log t$, số lần kéo B tăng gấp bốn thì khoản thưởng đổi thế nào? Nó giảm một nửa, vì $N$ nằm dưới căn. Nếu máy đếm điểm bị lệch, lúc nào cũng cộng dư, thì kéo thêm có chữa được không? Không. Thêm dữ liệu chỉ làm bạn chắc chắn hơn về một con số sai, nên phải sửa máy đếm.

## R5.6 | Kiếm nhiều điểm, hay tìm đúng máy?

Có hai người cùng chơi 1.000 lượt. Người thứ nhất muốn thắng nhiều nhất trong 1.000 lượt ấy. Người thứ hai chỉ quan tâm cuối buổi chỉ đúng máy tốt nhất để mua về. Người thứ hai sẵn sàng tốn nhiều lượt để phân biệt hai máy gần ngang nhau, việc mà người thứ nhất thấy không đáng.

Hai mục tiêu ấy ứng với các thước đo khác nhau: tổng regret trong lúc chơi, regret của lời khuyên cuối cùng (*simple regret*), hay xác suất chọn nhầm máy. Một chiến lược có thể đứng đầu ở thước này và đứng cuối ở thước kia. Vì vậy hãy chọn thước đo và số lượt trước khi xem kết quả, kẻo ta vô thức chọn thước làm chiến lược mình thích trông đẹp nhất.

Thử tính cái giá của việc cứ chọn bừa mãi. Có hai máy, máy tốt hơn máy kia $\Delta$. Giả sử $\varepsilon$-greedy đã nhận đúng máy tốt, nên lượt khai thác nào cũng đúng. Với xác suất $\varepsilon$ nó chọn bừa, và chọn bừa trúng máy kém một nửa số lần. Mỗi lượt vì thế mất trung bình $\varepsilon\Delta/2$. Con số này không giảm theo thời gian, nên tổng regret tăng đều thành đường thẳng.

Cho $\varepsilon$ giảm dần là đúng hướng, nhưng giảm quá nhanh thì có thể bỏ sót máy tốt khi chưa kịp biết nó tốt.

## R5.7 | Nhớ hết quá khứ, hay ưu tiên chuyện gần đây?

Còn một câu hỏi thực hành: cập nhật trung bình thế nào mà không phải lưu mọi kết quả? Gọi $Q_n$ là trung bình sau $n$ lượt của một máy. Ta chỉ cần số cũ $Q_{n-1}$ và kết quả mới $R_n$:

$$Q_n=Q_{n-1}+\frac{1}{n}\,(R_n-Q_{n-1})$$

Đọc là: dịch con số cũ về phía kết quả mới, mỗi lần dịch một ít hơn. Một máy thắng 2 trong 4 lượt, lượt thứ năm lại thắng: $0{,}5+\frac15(1-0{,}5)=0{,}6$, đúng bằng 3 thắng trên 5 lượt. Công thức này cho đúng trung bình cộng, mọi lượt có trọng số bằng nhau. Nó hợp khi máy không đổi.

Nếu máy có thể thay đổi, ta thay $1/n$ bằng một bước cố định $\alpha$. Viết lại cho dễ nhìn: $Q_n=(1-\alpha)Q_{n-1}+\alpha R_n$. Mỗi lượt mới tới, mọi thứ nằm trong $Q_{n-1}$ lại bị nhân thêm một lần $1-\alpha$. Lượt càng cũ thì càng nhẹ, còn giá trị khởi đầu chỉ góp $(1-\alpha)^nQ_0$. Momentum dạng EMA ở OP1 cũng quên dần kiểu này. Ước lượng nhờ vậy theo kịp thay đổi nhanh hơn. Cái giá là nó không bao giờ đứng yên: dù máy không đổi và bạn chơi mãi, con số vẫn dao động quanh giá trị thật.

Khi báo cáo một con số trung bình, hãy ghi kèm bạn cập nhật kiểu nào, khởi đầu từ đâu và giả định máy có đổi hay không. R7 sẽ dùng lại đúng khuôn "số cũ cộng một bước về phía đích" để học giá trị của trạng thái. Trước đó, R6 bỏ giả định cuối cùng của bandit, rằng hành động không làm thay đổi tương lai.

[[27 summary]]
.items
- Bandit giữ lại đúng một khó khăn: thử cái mới hay dùng cái đã biết, khi hành động không ảnh hưởng tới lượt sau.
- UCB cộng điểm lạc quan cho máy ít được thử. Thompson rút một giả thuyết từ niềm tin rồi làm theo nó.
- Cả hai dựa vào giả định về cách phần thưởng sinh ra. Policy có entropy cao thì đa dạng, chưa chắc đang khám phá đúng chỗ.
- Tổng regret và khả năng chỉ đúng máy cuối cùng là hai mục tiêu khác nhau. Khám phá với mức cố định thì trả giá mãi.
[[/]]

[[28 quiz]]
.qs
Q: Hai máy cùng trung bình quan sát $0{,}5$. Một máy đã kéo 4 lần, máy kia 100 lần. Ở cùng một lượt $t$, khoản thưởng UCB của máy kéo 4 lần gấp mấy lần máy kia?
*A) Gấp 5 lần
B) Gấp 25 lần
C) Bằng nhau
D) Bằng một phần năm
>B) 25 là tỉ số số lần kéo. Khoản thưởng tỉ lệ với $1/\sqrt{N_a}$, nên còn phải lấy căn: $\sqrt{25}=5$.
>C) Khoản thưởng không nhìn trung bình. Nó chỉ đo bằng chứng còn mỏng tới đâu, qua $N_a$ và $t$.
>D) Bạn đã đảo chiều. Máy ít được kéo mới có khoản thưởng lớn, vì $N_a$ nằm ở mẫu số.
E: Khoản thưởng là $c\sqrt{\log t/N_a}$; cùng $t$ nên tỉ số là $\sqrt{100/4}=5$. Càng ít lượt thì bằng chứng càng mỏng, và UCB càng lạc quan về máy đó.
S: R5.2

Q: Niềm tin ban đầu là $\text{Beta}(1,1)$, sau đó thấy 3 thắng và 1 thua. Niềm tin mới là gì?
A) $\text{Beta}(3,1)$
*B) $\text{Beta}(4,2)$
C) $\text{Beta}(2,4)$
D) $\text{Beta}(0{,}75;\,0{,}25)$
>A) Bạn quên niềm tin ban đầu. $\text{Beta}(1,1)$ đã có sẵn một và một, nên phải cộng thêm vào đó.
>C) Bạn đã đảo hai tham số. Số lần thắng cộng vào tham số đầu, số lần thua cộng vào tham số sau.
>D) $0{,}75$ là tỉ lệ thắng quan sát được, không phải tham số. Tham số của Beta là số đếm, cứ mỗi lượt lại cộng thêm.
E: Cộng số lần thắng vào tham số đầu, số lần thua vào tham số sau: $\text{Beta}(1+3,\,1+1)=\text{Beta}(4,2)$, trung bình $2/3$. Quên niềm tin ban đầu thì ra $\text{Beta}(3,1)$.
S: R5.3

Q: Chạy một lần, UCB có regret thấp hơn Thompson. Vì sao chưa thể kết luận UCB tốt hơn?
A) Regret dùng xác suất thật nên không đo được
B) Hai thuật toán có cùng chặn regret lý thuyết
*C) Một seed chưa cho biết thứ hạng có đứng vững
D) Thompson cần chạy lâu hơn mới vượt được UCB
>A) Trong mô phỏng ta biết xác suất thật, nên regret tính được chính xác. Cái thiếu là số lần chạy, không phải cách tính.
>B) Chặn lý thuyết nói về dáng tăng của regret, không quyết định lần chạy nào thắng. Nó không phải lý do để gạt kết quả đi.
>D) Không có gì bảo đảm Thompson sẽ vượt lên khi chạy lâu. Muốn biết thì phải chạy nhiều seed với cùng số lượt.
E: Một lần chạy có thể chỉ là ăn may. Hãy chạy nhiều seed, với cùng số lượt, cùng bộ máy và cùng thước đo chốt trước, rồi xem thứ hạng có đảo không.
S: R5.4

Q: Hai máy chênh nhau $\Delta$. Lượt khai thác nào cũng đúng, và với xác suất $\varepsilon$ thì chọn đều giữa hai máy. Regret trung bình mỗi lượt là bao nhiêu?
*A) $\varepsilon\Delta/2$
B) $\varepsilon\Delta$
C) $0$
D) $(1-\varepsilon)\Delta$
>B) Chọn bừa giữa hai máy vẫn trúng máy tốt một nửa số lần, nên xác suất nhầm chỉ là $\varepsilon/2$.
>C) Khai thác đúng thì không mất gì, nhưng các lượt chọn bừa vẫn trúng máy kém. Phần mất ấy không giảm theo thời gian.
>D) $1-\varepsilon$ là tỉ lệ lượt khai thác, và đề nói các lượt ấy luôn đúng. Mất mát chỉ đến từ lượt chọn bừa.
E: Chọn bừa vẫn trúng máy tốt một nửa số lần, nên xác suất chọn nhầm là $\varepsilon/2$, mỗi lần mất $\Delta$. Con số này không giảm theo thời gian, nên tổng regret tăng thành đường thẳng.
S: R5.6

Q: "Cuối buổi chỉ đúng máy tốt nhất" và "tổng regret nhỏ nhất trong lúc chơi" có phải cùng một mục tiêu không?
A) Có, chỉ đúng máy tốt nhất thì regret cũng nhỏ
*B) Không, chỉ đúng máy có thể cần tốn thêm lượt
C) Có, miễn là tỉ lệ thắng của các máy không đổi
D) Có, nếu chiến lược được dùng là UCB
>A) Chỉ đúng máy ở cuối buổi không nói gì về những lượt đã tốn lúc tìm. Phân biệt hai máy sát nhau cần nhiều lượt thử máy kém.
>C) Máy đứng yên hay đổi thì hai câu hỏi vẫn khác: một cái đếm điểm mất trong lúc chơi, một cái chỉ nhìn lời khuyên cuối.
>D) Dùng UCB không biến hai mục tiêu thành một. Một chiến lược có thể đứng đầu ở thước này và đứng cuối ở thước kia.
E: Phân biệt hai máy gần ngang nhau cần nhiều lượt thử, và những lượt ấy làm tăng regret. Vì vậy phải chọn thước đo trước khi xếp hạng.
S: R5.6
[[/]]
