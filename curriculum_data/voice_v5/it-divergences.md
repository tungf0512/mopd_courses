@lesson it-divergences | IT5 | So Sánh Distributions: Jensen–Shannon, f-Divergences & Local Fisher Geometry
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.ul.p.conceptlab.h3.p.formula.p.p.h3.p.formula.p.p.p.p.formula.p.h3.p.p.p.formula.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.p.quiz
@title
Jensen–Shannon và họ hàng: so hai phân phối mà không sợ vô hạn
@short
Jensen–Shannon, f-divergence, Fisher
@lede
Tôi giấu tên hai mô hình, cho bạn xem một token và hỏi: mô hình nào viết ra nó? Mức độ bạn đoán trúng cho ta một cách so hai phân phối rất dễ hiểu, và nó không bao giờ nổ tung như KL.
@studio
- Hai nguồn đều rất ngẫu nhiên mà JS giữa chúng vẫn bằng $0$. Hãy giải thích cho một bạn đang nghĩ "JS lớn nghĩa là khó đoán".
- Hai đồng xu lệch $80/20$ và $20/80$. Tính JS bằng hai cách, qua KL và qua entropy, rồi kiểm tra hai kết quả trùng nhau.
- So sánh hai cách sinh câu từ hai mô hình: chọn một mô hình cho cả câu, và chọn lại ở từng token. Dùng công thức Bayes để tìm trọng số của mỗi mô hình sau token đầu tiên.
@body

[[0 meaning]]
.why KL có hai điểm bất tiện: nó không đối xứng, và nó vô hạn ngay khi một bên gán $0$ cho chuyện bên kia có thể sinh ra. Jensen–Shannon chữa cả hai bằng cách đưa vào một phân phối trung gian. Bài này xây nó từ một trò chơi đoán, tính tay từng số, rồi cho thấy nó liên hệ với KL và với thông tin Fisher ra sao.
.learn
- Tính JS theo hai con đường, qua hai KL và qua entropy.
- Giải thích vì sao JS có trần, trần ấy phụ thuộc trọng số trộn, và JS khác căn bậc hai của JS ở chỗ nào.
- Tìm lại forward KL và reverse KL như hai trường hợp giới hạn của JS, rồi suy đạo hàm theo logit.
- Biết khi nào được thay một divergence bằng xấp xỉ Fisher và khi nào thì không.
.pre IT2 về thông tin tương hỗ và ví dụ ba teacher, IT4 về lúc KL vô hạn, CA2 về khai triển Taylor.
.next IT6 tìm lại KL bằng cách leo một cận dưới; IT8 cộng divergence trên cả câu; KD3 và KD7 trộn phân phối của teacher và student.
[[/]]

## IT5.1 | Nhìn một token, đoán xem ai viết?

Ta chơi thật nhé. Teacher $P$ và student $Q$ cùng đọc một phần tiền tố, và chỉ có hai lựa chọn để viết tiếp: "có" hoặc "không". Teacher chọn "có" với xác suất $0{,}8$, student với xác suất $0{,}2$. Tôi tung một đồng xu cân bằng để chọn mô hình, giấu tên nó, rồi cho bạn xem từ nó sinh ra. Bạn thấy "có". Bạn nghiêng về ai, và chắc tới đâu?

Chắc bạn chọn teacher, và chọn vậy là đúng. Nhưng bạn không chắc hoàn toàn, vì thỉnh thoảng student cũng viết "có". **Jensen–Shannon divergence** (viết tắt JSD hay JS) đo chính điều này: trung bình, một token cho bạn biết bao nhiêu thông tin về nguồn đã sinh ra nó.

Hai trường hợp cực đoan giúp ta định hình thang đo. Nếu hai mô hình có cùng phân phối, xem token chẳng giúp gì. Nếu mỗi mô hình chỉ viết những từ mà bên kia không bao giờ viết, một token là đủ để lộ tên. Mọi cặp khác nằm ở giữa. Để ý rằng trò chơi này không hỏi câu trả lời nào đúng; nó chỉ hỏi hai mô hình có phân biệt được không. Và để công bằng, cả hai phải đọc cùng tiền tố và có cùng tập lựa chọn.

[[4 anim]]
% scene=jsmix id=anim-it-divergences-1
.lens Nhìn hỗn hợp màu tím. Ở đâu $P$ hoặc $Q$ dương thì nó cũng dương, nên không bao giờ có phép chia cho $0$.
[[/]]

[[5 conceptlab]]
% model=information id=it-divergences-lab-1
.lens Trước khi sang JS, hãy ôn lại KL ở đây: giữ $p(A)$ cố định, kéo $q(A)$ về gần $0$ và xem KL tăng nhanh thế nào.
[[/]]

## IT5.2 | Đưa vào một phân phối trung gian

Trước khi tôi nói tên mô hình, bạn thấy token đến từ đâu? Từ một hỗn hợp. Gọi $\lambda$ là xác suất chọn $P$, với $0<\lambda<1$. Xác suất thấy kết quả $i$ là $M_i=\lambda P_i+(1-\lambda)Q_i$.

JS so mỗi mô hình với hỗn hợp này, thay vì so chúng trực tiếp với nhau. Ta tính hai KL **cùng hướng về $M$**, rồi lấy trung bình theo xác suất chọn từng mô hình. Khi không nói gì thêm, bài này dùng $\lambda=1/2$ và log tự nhiên.

[[8 formula]]
% công thức (giữ nguyên): M=\lambda P+(1-\lambda)Q,\qquad \mathrm{JS}_\lambda(P,Q)=\lambda D_{\rm KL}(P\Vert M)+(1-\lambda)D_{\rm KL}(Q\Vert M)
.cap Trộn hai phân phối thành $M$, đo mỗi bên cách $M$ bao xa bằng KL, rồi lấy trung bình có trọng số.
[[/]]

**Tính tay trước khi kéo thanh trượt.** Với đồng xu cân bằng, $M(\text{có})=0{,}5\times0{,}8+0{,}5\times0{,}2=0{,}5$, và $M(\text{không})$ cũng bằng $0{,}5$. Nhớ là ta trộn **xác suất**. Nếu trộn logit rồi mới softmax, bạn thường được một phân phối khác.

- Với $P$: $0{,}8\ln\frac{0{,}8}{0{,}5}+0{,}2\ln\frac{0{,}2}{0{,}5}\approx0{,}3760-0{,}1833=0{,}1927$ nat. Số hạng thứ hai âm, nhưng tổng thì không, đúng như IT4 đã hứa.
- Với $Q$: hai số hạng đổi chỗ, tổng vẫn là $0{,}1927$ nat. Lấy trung bình được **JS $\approx0{,}1927$ nat**, chia cho $\ln2$ thành $0{,}2781$ bit.
- So với KL trực tiếp: $D(P\Vert Q)=D(Q\Vert P)=0{,}6\ln4\approx0{,}8318$ nat, lớn hơn nhiều. Khác biệt nằm ở mẫu số trong log. Một bên chia cho đối thủ, một bên chia cho hỗn hợp có chứa sẵn chính mình.

**Kiểm tra lại bằng trò chơi.** Chơi $100$ lượt, ta trông đợi $40$ lượt $P$ viết "có" và $10$ lượt $Q$ viết "có". Vậy khi thấy "có", xác suất là teacher bằng $40/50=0{,}8$. Khi thấy "không", nó còn $0{,}2$. Luôn đoán theo bên có xác suất cao hơn thì bạn trúng $80\%$. JS trả lời một câu hỏi họ hàng: trung bình bạn **bớt mơ hồ** được bao nhiêu, đo bằng nat hoặc bit.

[[12 conceptlab]]
% model=js_mixture id=it-divergences-lab-2
.lens Chọn hai nguồn tách biệt và ghim kết quả. Rồi chọn "Nguồn P hiếm" và so JS với cận trên. Bạn vẫn đoán trúng mọi lượt, vậy vì sao JS lại giảm?
[[/]]

## IT5.3 | Vì sao JS không bao giờ vô hạn?

KL vô hạn khi mẫu số bằng $0$ ở nơi tử số dương. Với JS, mẫu số là $M_i$, mà $M_i\ge\lambda P_i$ vì hỗn hợp luôn chứa một phần của $P$. Suy ra $P_i/M_i\le1/\lambda$ ở mọi nơi $P_i>0$. $D(P\Vert M)$ là trung bình của $\ln(P_i/M_i)$, mà không số nào trong đó vượt quá $\ln(1/\lambda)$, nên $D(P\Vert M)\le-\ln\lambda$. Làm y như vậy với $Q$, $D(Q\Vert M)\le-\ln(1-\lambda)$. Vị trí nào cả hai cùng bằng $0$ thì bỏ qua. Ta không cần cộng $\varepsilon$ vào đâu cả.

Ghép hai cận lại, JS nằm giữa $0$ và một cái trần chỉ phụ thuộc trọng số trộn:

[[15 formula]]
% công thức (giữ nguyên): 0\leq \mathrm{JS}_\lambda(P,Q)\leq h(\lambda)=-\lambda\ln\lambda-(1-\lambda)\ln(1-\lambda)
.cap Trần $h(\lambda)$ là entropy của đồng xu dùng để chọn mô hình. Bạn không thể biết thêm về nguồn nhiều hơn phần mình chưa biết.
[[/]]

JS chạm sàn $0$ khi và chỉ khi $P=Q$. Nó chạm trần khi hai mô hình không có token chung nào. Ví dụ $P=(1;\,0)$, $Q=(0;\,1)$: cả hai chiều KL trực tiếp đều vô hạn, còn JS với trộn đều chỉ là $\ln2$ nat, đúng $1$ bit. Một bit là vừa đủ để trả lời câu hỏi có/không "có phải teacher không?".

Bây giờ trả lời câu đố ở lab. Giữ hai nguồn tách biệt và hạ $\lambda$ xuống $0{,}1$. Bạn vẫn đoán trúng tuyệt đối sau khi xem token, mà JS chỉ còn $h(0{,}1)\approx0{,}3251$ nat. Lý do là trước khi xem, bạn đã biết $90\%$ khả năng là $Q$, nên chẳng còn mấy điều để học thêm. Vì vậy khi so JS giữa nhiều lần đo, hãy luôn ghi kèm trọng số. Đổi chỗ $P$ với $Q$ thì phải đổi cả $\lambda$ thành $1-\lambda$ mới giữ nguyên kết quả; riêng $\lambda=1/2$ thì đối xứng sẵn.

## IT5.4 | Ba bộ mặt của cùng một đại lượng

Trò chơi đoán nói rằng JS đo thông tin về nguồn. Công thức lại viết nó bằng hai KL. Ta kiểm tra xem hai cách nói có khớp nhau không. Viết $\ln\frac{P_i}{M_i}=\ln P_i-\ln M_i$, và tương tự cho $Q$. Phần chứa $\ln P_i$ và $\ln Q_i$ gom thành $-\lambda H(P)-(1-\lambda)H(Q)$. Phần còn lại là $-\ln M_i$ với hệ số $\lambda P_i+(1-\lambda)Q_i$, tức chính $M_i$, nên nó gom thành $H(M)$. Trên một từ điển hữu hạn, ta được:

[[20 formula]]
% công thức (giữ nguyên): \mathrm{JS}_\lambda(P,Q)=H(M)-\lambda H(P)-(1-\lambda)H(Q)=H(X)-H(X\mid B)=I(B;X)
.cap Độ mơ hồ về token khi giấu tên mô hình, trừ độ mơ hồ trung bình khi đã biết tên. Phần chênh là điều token và tên mô hình cho biết về nhau.
[[/]]

Ở đây $B$ là biến chọn mô hình, $X$ là token. Vế cuối là thông tin tương hỗ ở [IT2](lesson:it-dependence). Ở đó ta lấy entropy của dự đoán trung bình trừ entropy trung bình của ba teacher; JS là đúng phép trừ ấy cho hai nguồn. Tên "Jensen–Shannon" cũng lộ ra từ đây: đó là khoảng chênh trong bất đẳng thức Jensen áp dụng cho entropy của Shannon.

Thử với ví dụ đầu: $1-0{,}7219=0{,}2781$ bit, khớp với kết quả cũ. Còn nếu cả hai mô hình đều tung đồng xu cân bằng, entropy hỗn hợp vẫn là $1$ bit nhưng JS bằng $0$. Ngẫu nhiên nhiều không có nghĩa là khác nhau nhiều.

**JS có phải khoảng cách không?** Chưa hẳn. Lấy $A=(1;\,0)$, $B=(0{,}5;\,0{,}5)$, $C=(0;\,1)$, trộn đều và tính bằng bit. $\mathrm{JS}(A,C)=1$, còn $\mathrm{JS}(A,B)=\mathrm{JS}(B,C)\approx0{,}3113$. Đi vòng qua $B$ chỉ tốn $0{,}6226$, ngắn hơn đi thẳng, nên bất đẳng thức tam giác bị vi phạm. Nhưng lấy căn bậc hai thì ổn: hai đoạn ngắn cộng lại khoảng $1{,}116$, dài hơn $1$. Endres và Schindelin chứng minh điều này đúng tổng quát, nên căn của JS đối xứng là một khoảng cách thật sự.

Chi tiết ấy gây ra một lỗi rất hay gặp trong code. Hàm [SciPy jensenshannon](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.distance.jensenshannon.html) trả về **căn bậc hai**. Với `base=2`, cặp $A$, $B$ cho khoảng $0{,}558$, và bạn phải bình phương để có JS tính bằng bit. Nếu bạn viết test chỉ với hai phân phối giống hệt hoặc hai nguồn tách biệt, test sẽ qua dù bạn quên bình phương, vì căn của $0$ là $0$ và căn của $1$ là $1$.

**JS nằm trong một họ lớn.** Khi mọi xác suất dương, chọn một hàm lồi $f$ có $f(1)=0$ rồi đặt $D_f(P\Vert Q)=\sum_i Q_i\,f(P_i/Q_i)$. Mỗi $f$ cho một *f-divergence*. Lấy $f(u)=u\ln u$ được $D(P\Vert Q)$, lấy $f(u)=-\ln u$ được chiều ngược lại. Cộng thêm $c(u-1)$ vào $f$ không đổi gì, vì hai phân phối đều có tổng bằng $1$. Thay $M_i=(P_i+Q_i)/2$ vào định nghĩa JS và đặt $u=P_i/Q_i$, ta tìm được hàm $f$ của JS đều:

[[25 formula]]
% công thức (giữ nguyên): f(u)=\tfrac12 u\ln\frac{2u}{1+u}+\tfrac12\ln\frac{2}{1+u}
.cap Số hạng đầu đến từ KL của $P$ tới hỗn hợp, số hạng sau từ KL của $Q$ tới hỗn hợp. Tại $u=1$ cả hai bằng $0$.
[[/]]

Nơi nào có xác suất bằng $0$ thì lấy giới hạn, hoặc cứ tính thẳng qua $M$ cho chắc. Hai người họ hàng khác bạn sẽ gặp là bình phương Hellinger, $\tfrac12\sum_i(\sqrt{P_i}-\sqrt{Q_i})^2=1-\sum_i\sqrt{P_iQ_i}$, luôn nằm trong $[0,1]$, và Pearson $\chi^2(P\Vert Q)=\sum_i(P_i-Q_i)^2/Q_i$. Loại sau phạt rất nặng sai lệch ở nơi $Q_i$ nhỏ, và vô hạn khi $Q_i=0$ mà $P_i>0$.

## IT5.5 | Vặn $\lambda$ để đi từ forward KL sang reverse KL

Trọng số trộn là một cái núm. Vặn nó về hai đầu, ta gặp lại hai người quen. Cho $P$ là teacher cố định, $Q$ là student, từ điển hữu hạn và mọi xác suất dương.

Khi $\lambda$ rất nhỏ, $M$ gần như trùng $Q$. Khi đó $D(P\Vert M)$ tiến về $D(P\Vert Q)$. Còn $D(Q\Vert M)$ nhỏ đi rất nhanh, cỡ $\lambda^2$, vì $M$ chỉ lệch khỏi $Q$ một lượng cỡ $\lambda$. Vậy **$\mathrm{JS}_\lambda/\lambda$ tiến về forward KL**. Vặn sang đầu kia, đổi vai hai mô hình, **$\mathrm{JS}_\lambda/(1-\lambda)$ tiến về reverse KL** khi $\lambda$ tiến về $1$. Phép chia là cần thiết: bản thân JS tiến về $0$ ở cả hai đầu, vì trần $h(\lambda)$ cũng về $0$.

:::slow Vì sao một trong hai vế biến mất?
Lấy cặp cũ, $P(\text{có})=0{,}8$, $Q(\text{có})=0{,}2$. Với $\lambda=0{,}1$ thì $M(\text{có})=0{,}26$, và hai vế của JS là $0{,}1\times0{,}637$ và $0{,}9\times0{,}0099$. Với $\lambda=0{,}01$, $M(\text{có})=0{,}206$, hai vế là $0{,}01\times0{,}810$ và $0{,}99\times0{,}00011$. Vế của $Q$ nhỏ đi gần một trăm lần khi $\lambda$ nhỏ đi mười lần, nên chia cho $\lambda$ rồi nó vẫn tắt. Vế của $P$ sau khi chia còn $0{,}637$, rồi $0{,}810$, đang bò tới $D(P\Vert Q)\approx0{,}832$.
:::

Có tác giả viết gọn thành $\mathrm{JS}_\lambda/[\lambda(1-\lambda)]$ để chứa cả hai giới hạn. Ở $\lambda=1/2$, biểu thức này bằng **bốn lần** JS thông thường. Vì thế trước khi so loss hay gradient giữa hai bài báo, hãy xem họ gắn $\lambda$ vào mô hình nào và có chia cho tích trọng số không. Điều kiện xác suất dương cũng không phải cho có: với hai nguồn tách biệt, $\mathrm{JS}_\lambda=h(\lambda)$, và $h(\lambda)/\lambda$ tăng mãi khi $\lambda$ về $0$, khớp với việc KL vô hạn.

**Gradient khi distillation.** Giữ tiền tố cố định, $Q=\operatorname{softmax}(z)$. Khi $Q_i$ thay đổi thì $M_i$ cũng thay đổi theo, nên phải tính cả hai đường. Từ biểu thức entropy, đạo hàm theo $Q_i$ là $(1-\lambda)[-\ln M_i-1+\ln Q_i+1]$, hai số $1$ triệt tiêu. Đi tiếp qua đạo hàm của softmax:

[[31 formula]]
% công thức (giữ nguyên): \frac{\partial\,\mathrm{JS}_\lambda}{\partial z_j}=(1-\lambda)Q_j\left[\ln\frac{Q_j}{M_j}-D_{\rm KL}(Q\Vert M)\right].
.cap Token nào có $\ln(Q_j/M_j)$ thấp hơn mức trung bình thì đạo hàm âm, nên giảm gradient sẽ nâng logit của nó lên. Để ý thừa số $Q_j$ đứng ngoài.
[[/]]

Với $P(\text{có})=0{,}8$, $Q(\text{có})=0{,}2$ và $\lambda=1/2$, đạo hàm theo logit của "có" là $0{,}1\times[\ln0{,}4-0{,}1927]\approx-0{,}1109$. Giữ các logit khác đứng yên, một bước giảm gradient sẽ tăng logit này, đúng hướng teacher muốn.

Thừa số $Q_j$ có một mặt trái. Khi student gần như bỏ quên một token mà teacher vẫn thích, $Q_j$ gần $0$, và $Q_j\ln Q_j$ cũng về $0$. Tín hiệu yếu nhất lại rơi đúng vào chỗ cần sửa nhất. So với forward KL, đạo hàm là $Q_j-P_j$, vẫn còn khoảng $-P_j$ ở đó ([Chương 4](lesson:kl)). JS không bao giờ nổ, đổi lại nó gần như im lặng ở đúng những token ấy.

:::far Bỏ một vế của JS
Nếu chỉ giữ vế thứ nhất, $D(P\Vert M)$ với $P$ là teacher, bạn có skew KL của DistiLLM ở [KD7](lesson:paper-skew-kl). Trần $-\ln\lambda$ của nó chính là cận vừa suy ở IT5.3. Thừa số xác suất student đứng ngoài gradient cũng theo sang, nên skew KL mua sự ổn định bằng cùng một giá: tín hiệu yếu ở token bị bỏ quên. Còn một câu để bạn tự nghĩ: bỏ một vế rồi, loss mới giữ được tính chất nào của JS và mất tính chất nào?
:::

**Khi sinh cả câu,** cần phân biệt hai trò chơi. Trò thứ nhất: tung đồng xu một lần, mô hình được chọn viết cả câu. Trò thứ hai: tung lại ở từng token. Ở trò thứ nhất, sau khi thấy "có", bạn đã nghiêng về teacher với xác suất $0{,}8$, nên phân phối của token thứ hai phải trộn theo $80/20$, chứ không còn $50/50$.

Theo quy tắc chuỗi, thông tin về $B$ từ cả câu bằng tổng thông tin mà từng token cho thêm, với tiền tố lấy từ hỗn hợp câu và trọng số cập nhật sau mỗi token. Nếu bạn cộng JS $50/50$ ở những tiền tố do student sinh ra, bạn đang tối ưu một mục tiêu khác. Mục tiêu ấy vẫn có thể hữu ích, chỉ đừng gọi nó là JS của cả câu. [IT8](lesson:it-sequences) so sánh kỹ các cách lấy trung bình này.

## IT5.6 | Nhìn thật gần thì mọi thứ đều là parabol

Nếu KL và JS khác nhau nhiều như vậy, vì sao nhiều phương pháp dùng chúng thay cho nhau được? Vì khi hai phân phối **rất gần nhau**, chúng gần như tỉ lệ với nhau. Cho $P$ cố định với mọi $P_i>0$, và $Q=P+\delta$ với $\sum_i\delta_i=0$, từng $\delta_i$ nhỏ so với $P_i$.

Viết $D(P\Vert Q)=-\sum_iP_i\ln\big(1+\tfrac{\delta_i}{P_i}\big)$ rồi dùng $\ln(1+x)\approx x-\tfrac{x^2}2$. Các số hạng bậc nhất cộng lại thành $-\sum_i\delta_i=0$. Còn lại số hạng bậc hai, giống nhau cho cả hai chiều KL: $\tfrac12\sum_i\delta_i^2/P_i$. Với JS đều, $M$ nằm chính giữa nên mỗi bên chỉ cách $M$ một nửa; bình phương lên còn một phần tư. Vậy **$\mathrm{JS}\approx\tfrac18\sum_i\delta_i^2/P_i$**, khoảng một phần tư KL. Với trọng số cố định bất kỳ, hệ số $\tfrac18$ thay bằng $\lambda(1-\lambda)/2$.

Thử với đồng xu có xác suất $\theta$. *Thông tin Fisher* của nó là $\frac{1}{\theta(1-\theta)}$, bằng $4$ tại $\theta=0{,}5$. Nhích xác suất thêm $0{,}01$: KL xấp xỉ $\tfrac12\cdot4\cdot0{,}01^2=0{,}0002$ nat, JS đều xấp xỉ $0{,}00005$ nat.

Với một mô hình trơn nhiều tham số, và các điều kiện quen thuộc để đổi chỗ đạo hàm với kỳ vọng, dạng tổng quát là $\tfrac12\Delta\theta^\top F\,\Delta\theta$, trong đó ma trận $F$ là trung bình của gradient log-xác suất nhân với chính nó chuyển vị. $F$ có thể có hướng "phẳng". Chẳng hạn cộng cùng một số vào mọi logit của softmax không đổi phân phối, nên theo hướng đó KL bằng $0$. Ở gần biên, hoặc khi bước nhảy lớn, hãy bỏ xấp xỉ và tính trực tiếp.

## IT5.7 | Bốn thứ cần đối chiếu trước khi so hai con số

Quy tắc parabol áp dụng cho cả họ f-divergence: nếu $f$ đủ trơn quanh $1$, hệ số bậc hai là $f''(1)/2$. Total variation thì khác, $\tfrac12\sum_i|\delta_i|$ tăng **tuyến tính** theo độ lớn của bước. Giảm bước đi mười lần thì KL giảm một trăm lần, còn TV chỉ giảm mười lần.

Vì vậy khi hai báo cáo cho hai con số "divergence" khác nhau, đừng vội kết luận về mô hình. Kiểm tra cơ số log, có lấy căn hay không, trọng số trộn bao nhiêu, và bước thay đổi lớn cỡ nào. [PG1](lesson:pg-surrogate) và [PG2](lesson:pg-clipping) cho thấy điều gì xảy ra khi cập nhật policy đi quá xa vùng mà xấp xỉ này còn đúng.

[[39 code]]
.title IT5 · JS, giới hạn KL và xấp xỉ bậc hai
.prompt Viết hàm JS có trọng số bằng công thức entropy. Kiểm tra ba việc: hai nguồn tách biệt cho $\ln2$; $\mathrm{JS}_\lambda/\lambda$ tiến dần về $D(p\Vert q)$ khi $\lambda=0{,}1$; $0{,}01$; $0{,}001$; và KL của đồng xu cân bằng tiến về $2\delta^2$ khi $\delta$ nhỏ dần. Đoán trước dòng nào hội tụ nhanh hơn.
.explain Khi $\lambda$ nhỏ đi mười lần, bản thân JS cũng nhỏ đi gần mười lần, nhưng tỉ số $\mathrm{JS}_\lambda/\lambda$ ổn định dần quanh $D(p\Vert q)\approx0{,}1308$. Ở phần thứ ba, hãy so sai số tại $\delta=0{,}1$ với tại $\delta=0{,}001$ để thấy xấp xỉ bậc hai chỉ tốt khi bước nhỏ.
[[/]]

[[40 summary]]
.items
- JS đo một token tiết lộ bao nhiêu về mô hình đã sinh ra nó. Cách tính: trộn xác suất thành $M$, rồi lấy trung bình hai KL hướng về $M$.
- JS trộn đều nằm từ $0$ đến $1$ bit. Căn bậc hai của nó mới là khoảng cách, và SciPy trả về đúng cái căn ấy.
- Chia JS cho trọng số thích hợp thì hai đầu của $\lambda$ cho forward KL và reverse KL. Khi xét cả câu, xác suất về nguồn thay đổi sau mỗi token.
- Ở rất gần một phân phối dương cố định, JS đều xấp xỉ một phần tư KL. Ra xa thì phải tính trực tiếp.
[[/]]

[[41 reflist]]
[[/]]

## IT5.8 | Giống nhau khi nhìn gần, khác nhau khi bước xa

IT5.6 dễ để lại một ấn tượng sai. "Hai chiều KL có cùng hình học Fisher" là câu đúng, nhưng người ta hay hiểu quá tay thành "hai chiều KL như nhau". Lấy hai đồng xu không gần nhau lắm, $p=(1/2;\,1/2)$ và $q=(3/4;\,1/4)$:

- $D(p\Vert q)=\tfrac12\ln\tfrac43\approx0{,}1438$ nat.
- $D(q\Vert p)=\tfrac34\ln\tfrac32+\tfrac14\ln\tfrac12\approx0{,}1308$ nat.

Hai số đã tách nhau, dù độ cong của chúng tại điểm $p=q$ trùng khít. Câu về hình học Fisher chỉ nói tới số hạng bậc hai khi hai phân phối đủ gần. Nó không hứa hai loss có cùng giá trị, cùng gradient, hay cùng nghiệm khi mô hình bị giới hạn khả năng.

[KL2](lesson:kl-trust-geometry) suy ma trận Fisher của phân phối nhiều lớp, có hướng phẳng do cộng hằng số vào logit; ma trận ấy suy biến nên đừng lấy nghịch đảo thông thường. [KL1](lesson:kl-partitions) đưa thêm một công cụ khác là tách KL theo nhóm kết quả, hữu ích khi so những phân phối thưa mà khai triển cục bộ không giúp được.

[[45 quiz]]
.qs
Q: Hai nguồn không có token chung nào, trộn đều, dùng log tự nhiên. JS bằng bao nhiêu?
*A) $\ln 2$
B) $\infty$
C) $0$
D) $2$
E: Ở mỗi token, hỗn hợp bằng một nửa xác suất của nguồn sinh ra nó, nên cả hai KL hướng về hỗn hợp đều bằng $\ln2$. KL trực tiếp mới vô hạn.

Q: Bạn đổi chỗ $P$ và $Q$ trong JS có trọng số. Làm gì để kết quả luôn giữ nguyên?
A) Không cần làm gì, vì JS đối xứng với mọi $\lambda$
*B) Đổi $\lambda$ thành $1-\lambda$
C) Đổi cơ số log
D) Lấy căn bậc hai
E: Trọng số phải đi theo đúng mô hình của nó. Chỉ khi $\lambda=1/2$ thì hai trọng số bằng nhau và ta không cần đổi.

Q: Từ điển hữu hạn, mọi xác suất dương. Khi $\lambda$ tiến về $0$, $\mathrm{JS}_\lambda$ và $\mathrm{JS}_\lambda/\lambda$ lần lượt tiến về đâu?
A) KL và $0$
B) $\infty$ và $\infty$
*C) $0$ và $D(P\Vert Q)$
D) $D(Q\Vert P)$ và $1$
E: Hỗn hợp tiến về $Q$, nên $D(P\Vert M)$ tiến về $D(P\Vert Q)$, còn $D(Q\Vert M)$ nhỏ cỡ $\lambda^2$ và biến mất sau khi chia cho $\lambda$.

Q: Đồng xu có $\theta=0{,}5$, xác suất nhích đi một lượng $\delta$ nhỏ. KL (tính bằng nat) xấp xỉ bằng gì?
A) $\delta$
B) $\delta^2/2$
C) $4\delta$
*D) $2\delta^2$
E: Thông tin Fisher tại $0{,}5$ là $\frac{1}{0{,}5\times0{,}5}=4$, và $\tfrac12\cdot4\cdot\delta^2=2\delta^2$.

Q: Trên hai kết quả, $P(A)=0{,}8$ và $Q(A)=0{,}2$. Trộn đều thì JS gần bằng bao nhiêu nat?
A) $0{,}8318$
*B) $0{,}1927$
C) $0{,}6931$
D) $0{,}8$
E: Hỗn hợp là $(0{,}5;\,0{,}5)$, mỗi KL tới nó bằng $0{,}8\ln1{,}6+0{,}2\ln0{,}4$. Số $0{,}8318$ là KL trực tiếp giữa $P$ và $Q$.

Q: Cả hai mô hình đều chọn "có" hoặc "không" như tung đồng xu cân bằng. Xem kết quả cho bạn biết bao nhiêu bit về mô hình nào đã viết?
*A) $0$
B) $0{,}5$
C) $1$
D) $2$
E: Biết hay không biết tên mô hình, token vẫn mơ hồ đúng $1$ bit, nên hiệu bằng $0$.

Q: Hàm `jensenshannon` của SciPy với `base=2` trả về $0{,}6$. JS bằng bao nhiêu bit?
A) $0{,}6$
B) $0{,}3$
*C) $0{,}36$
D) $1{,}2$
E: Hàm trả về căn bậc hai của JS, nên phải bình phương $0{,}6$.

Q: Tung đồng xu cân bằng một lần để chọn mô hình viết cả câu, với $P(A)=0{,}8$ và $Q(A)=0{,}2$. Token đầu là $A$. Khi dự đoán token kế, trọng số của $P$ là bao nhiêu?
A) $0{,}2$
B) $0{,}5$
C) $1$
*D) $0{,}8$
E: Theo Bayes, $\frac{0{,}5\times0{,}8}{0{,}5\times0{,}8+0{,}5\times0{,}2}=\frac{0{,}4}{0{,}5}=0{,}8$. Token đầu đã là một manh mối về nguồn.

Q: Student gần như bỏ quên token $j$ ($Q_j$ tiến về $0$) trong khi teacher vẫn thích nó ($P_j>0$), $\lambda$ cố định trong $(0,1)$. Gradient của JS theo logit $z_j$ ra sao?
A) Tiến về $-P_j$
*B) Tiến về $0$
C) Tăng vô hạn
D) Bằng $\ln 2$
E: Thừa số $Q_j$ kéo cả biểu thức về $0$, vì $Q_j\ln Q_j$ cũng về $0$ và KL tới hỗn hợp bị chặn. Đáp án ‹A› là gradient của forward KL.
[[/]]
