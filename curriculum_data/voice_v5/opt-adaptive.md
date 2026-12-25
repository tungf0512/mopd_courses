@lesson opt-adaptive | OP2 | Adaptive Optimizers từ State: Adam, Bias Correction, Epsilon, L2 & AdamW
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Bên trong Adam: hai bộ nhớ, phép bù và weight decay
@short
Adam: bộ nhớ và weight decay
@lede
Gradient của bước này bằng 0, vậy mà Adam vẫn dời trọng số. Muốn hiểu vì sao, ta mở hai bộ nhớ của nó ra và tính tay từng bước.
@studio
- Một bạn nói: "Bias correction làm bước đi của Adam trở thành gradient không lệch" và "gradient bằng 0 thì cũng như không có gradient". Bạn sẽ sửa từng ý thế nào?
- Tự tính hai bước Adam với $g_1=1$, $g_2=0$; xem điều gì xảy ra khi nhân mọi gradient với một hằng số mà $\varepsilon>0$; rồi so L2 với weight decay và tính hệ số co sau hai bước.
- Viết phần mô tả optimizer cho một lần huấn luyện của bạn, đủ để người khác chạy tiếp từ checkpoint: loss lấy tổng hay trung bình, $\beta_1$, $\beta_2$, $\varepsilon$, hệ số decay và cách nhân với learning rate, các nhóm tham số, trạng thái và bộ đếm bước.
@body

[[0 meaning]]
.why Adam và AdamW có mặt trong hầu hết các lần huấn luyện LLM, nên những hiểu lầm nhỏ về chúng bị lặp lại rất nhiều lần. Bài này tính tay vài bước để bạn thấy bộ nhớ của Adam giữ cái gì, và vì sao số bước, $\varepsilon$ hay weight decay có thể đổi kết quả dù gradient vẫn vậy.
.learn
- Phân biệt trung bình bình phương gradient với phương sai và với độ cong.
- Tính hai bước Adam và nói được phép bù sửa điều gì, không sửa điều gì.
- Giải thích ảnh hưởng của $\varepsilon$, và vì sao gradient bằng 0 khác với không có gradient.
- Suy ra L2 trong Adam khác weight decay tách riêng ở đâu, và vì sao decay phụ thuộc số bước.
.pre F4 về công thức Adam, OP1 về momentum và quán tính, PB2 về moment, B7 về gradient.
.next OP3 về gộp gradient, huấn luyện hỗn hợp độ chính xác và lịch learning rate; BP3 về lưu trữ trạng thái; NM3 về hình học của thang đo.
[[/]]

## OP2.1 | Hai bộ nhớ của Adam giữ cái gì?

[F4](lesson:g1-optim) đã cho công thức Adam, còn OP1 đã theo dõi một bộ nhớ. Bộ nhớ thứ hai của Adam có gốc gác riêng. AdaGrad cộng dồn bình phương gradient để biết chiều nào hay có gradient lớn. RMSProp thay tổng ấy bằng trung bình trượt, để những bước quá xa được quên dần. Adam giữ thêm một trung bình trượt của chính gradient, tức momentum dạng EMA ở OP1, rồi sửa phần khởi đầu. Coi chừng ký hiệu: $v$ ở OP1 là vận tốc, còn $v$ của Adam là bộ nhớ của gradient bình phương. Với $m_0=v_0=0$, mỗi tọa độ được cập nhật như sau:

$$m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2$$

$$\hat m=\frac{m_t}{1-\beta_1^t},\qquad \hat v=\frac{v_t}{1-\beta_2^t},\qquad \Delta\theta=-\eta\,\frac{\hat m}{\sqrt{\hat v}+\varepsilon}$$

Chỗ dễ đọc nhầm nhất là $v$. Nó là trung bình của $g^2$, chưa trừ bình phương của trung bình, nên chưa phải phương sai. Một gradient luôn bằng $5$ có phương sai bằng 0 mà $v$ vẫn tiến tới $25$. Nó cũng không phải độ cong hay nghịch đảo Hessian. Cả hai bộ nhớ chỉ ghi lại những gradient đã gặp, không hơn.

[[4 anim]]
% scene=ravine id=anim-opt-adaptive-1
.lens Chọn "chia theo độ cong từng trục" để thấy ý tưởng mà phép chia cho $\sqrt v$ nhắm tới. Adam không biết độ cong thật; nó chỉ có độ lớn gradient để dựa vào.
[[/]]

[[5 conceptlab]]
% model=adam id=opt-adaptive-lab-1
.lens Giữ gradient không đổi và tăng số bước. So $m$ chưa bù với $\hat m$, rồi xem hướng cập nhật có đổi theo số bước không.
[[/]]

:::far Bóng dáng của ma trận Fisher
[KL2](lesson:kl-trust-geometry) sẽ đo khoảng cách giữa hai phân phối bằng ma trận Fisher, trung bình của score nhân với chính nó. Đường chéo của nó là trung bình của score *bình phương*, nghe rất giống $v$. Nhưng đừng vội gọi Adam là natural gradient. $v$ bình phương gradient sau khi đã lấy trung bình cả batch, chứ không bình phương từng mẫu rồi mới lấy trung bình. Adam lại chia cho căn của $v$, còn natural gradient nhân với nghịch đảo của Fisher, không có căn.
:::

## OP2.2 | Phép bù sửa điều gì, và không sửa điều gì?

Vì $m$ bắt đầu từ 0, mấy bước đầu nó luôn quá nhỏ. Nhỏ bao nhiêu thì tính được. Mở công thức truy hồi ra, $m_t$ là tổng các gradient cũ với trọng số $(1-\beta_1)$, $(1-\beta_1)\beta_1$, $(1-\beta_1)\beta_1^2$, và cứ thế lùi về bước đầu. Cộng $t$ trọng số ấy lại được $1-\beta_1^t$, thiếu mất $\beta_1^t$ mới đủ $1$.

Vậy nếu kỳ vọng của gradient giữ nguyên bằng $\mu$ theo thời gian, thì $\mathbb{E}[m_t]=(1-\beta_1^t)\mu$, và chia cho $1-\beta_1^t$ là trả lại đúng $\mu$. Với $v$ cũng vậy, khi trung bình bình phương gradient ổn định. Trong huấn luyện thật, phân phối gradient đổi theo từng bước, nên phép bù chỉ xóa phần hụt do khởi đầu từ 0, không biến một lịch sử cũ thành ước lượng đúng cho hiện tại.

Từ tên gọi "bias correction", nhiều người suy ra bước đi của Adam là một ước lượng không lệch của gradient. Không phải vậy, kể cả khi $\hat m$ và $\hat v$ đều không lệch. Chia một đại lượng ngẫu nhiên cho căn của một đại lượng ngẫu nhiên khác, lại có liên quan với nó, thì trung bình của thương nói chung không bằng thương của các trung bình. Và dù có bằng đi nữa, một tỉ số quanh quẩn cỡ $1$ cũng đã bỏ mất độ lớn của gradient.

## OP2.3 | Gradient bằng 0 mà Adam vẫn đi

Ở OP1.8, tắt gradient rồi mà quả bóng vẫn lăn. Adam cũng vậy, chỉ khác là mẫu số của nó cũng phai theo. Ta lấy $g_1=1$, $g_2=0$, $\beta_1=\beta_2=\tfrac12$ và tạm cho $\varepsilon=0$ để số đẹp.

- Bước 1: $m_1=v_1=\tfrac12\cdot0+\tfrac12\cdot1=\tfrac12$. Chia cho $1-\tfrac12$ được $\hat m_1=\hat v_1=1$, nên hướng đi bằng $1$.
- Bước 2: $m_2=v_2=\tfrac12\cdot\tfrac12+\tfrac12\cdot0=\tfrac14$. Chia cho $1-\tfrac14=\tfrac34$ được $\hat m_2=\hat v_2=\tfrac13$, nên hướng đi bằng $\tfrac13\big/\sqrt{\tfrac13}=1/\sqrt3\approx0{,}57735$.

Ở bước 2 gradient bằng 0, vậy mà tham số vẫn đi hơn nửa quãng đường của bước trước, hoàn toàn nhờ bộ nhớ. Vì vậy cho gradient bằng 0 **không** đóng băng được tham số. Muốn đóng băng thật thì tham số phải không có gradient, tức `.grad` là `None`: khi ấy PyTorch có thể bỏ qua hẳn tham số này, cả trạng thái lẫn weight decay. Tài liệu của `zero_grad` nêu rõ sự khác nhau giữa hai trường hợp.

Chuyện này ảnh hưởng luôn tới bộ đếm $t$. Một tham số được thêm vào optimizer muộn, hoặc chỉ được dùng ở một số batch, sẽ có số bước riêng, có thể nhỏ hơn nhiều so với số batch đã chạy. Khi đó phép bù của nó cũng khác.

## OP2.4 | Nhân loss với một hằng số, Adam có thấy không?

Giả sử từ bước đầu tiên, mọi gradient đều được nhân với $c>0$. Khi đó $\hat m$ lớn gấp $c$ lần, $\sqrt{\hat v}$ cũng lớn gấp $c$ lần, và nếu $\varepsilon=0$ thì hai cái triệt tiêu nhau: Adam đi y hệt. Có $\varepsilon>0$ thì mẫu số thành $c\sqrt{\hat v}+\varepsilon$, nên sự triệt tiêu không còn hoàn hảo, và lệch rõ nhất khi gradient rất nhỏ. Lập luận này cũng đòi hỏi nhân **cả lịch sử**. Nếu giữa chừng bạn mới đổi thang loss, bộ nhớ còn giữ thang cũ và phải mất một lúc mới quên.

Từ tính chất trên, người ta hay nhớ thành "Adam luôn đi mỗi bước dài $\eta$". Ví dụ ở mục trước đã cho thấy điều đó sai: bước 2 chỉ dài khoảng $0{,}577\eta$. Clipping, lịch sử gradient và weight decay cũng làm bước dài ngắn khác nhau. Còn một chi tiết nữa khi chuyển loss từ tổng sang trung bình: nếu hàm mục tiêu có thêm số hạng phạt mà bạn không chia nó theo, tỉ lệ giữa hai phần đã đổi, và đó là một bài toán khác.

## OP2.5 | L2 lẻn vào cả hai bộ nhớ

Thêm $\tfrac{\lambda}{2}\lVert\theta\rVert^2$ vào loss thì gradient thành $g+\lambda\theta$. Trong Adam, tổng này được đưa vào cả $m$ lẫn $v$. Hãy xem chuyện gì xảy ra khi dữ liệu không có ý kiến gì, $g=0$, với $\theta=1$, $\lambda=0{,}1$, $\eta=0{,}1$. Gradient chỉ còn phần phạt, bằng $0{,}1$. Nhưng Adam chia nó cho chính độ lớn của nó, nên bước đi dài trọn $\eta$ và $\theta$ còn $0{,}9$. Phần phạt nhỏ mà kéo mạnh như một gradient thật. Đã vậy nó còn nằm lại trong bộ nhớ cho những bước sau.

AdamW để phần co trọng số ở ngoài. Trong quy ước phổ biến,

$$\theta_{\text{new}}=(1-\eta\lambda)\,\theta_{\text{old}}-\eta\,\frac{\hat m}{\sqrt{\hat v}+\varepsilon}$$

và $m$, $v$ chỉ nhận gradient của dữ liệu. Cùng ví dụ, $\theta$ còn $1-0{,}01=0{,}99$. Nói chung không có một $\lambda$ nào giúp L2 bắt chước được decay này cho mọi tọa độ và mọi lịch sử. Đọc bài báo thì nhớ kiểm tra hệ số decay đã gộp sẵn learning rate hay chưa, kẻo chép nhầm đơn vị. Tách riêng decay cho ta một luật cập nhật dễ hiểu hơn, còn nó có hợp với bài toán của bạn không thì vẫn phải thử.

## OP2.6 | Khi nào hai cách trùng nhau, và decay đếm theo cái gì?

Với SGD thường, không momentum, khai triển ra là thấy ngay: $\theta-\eta(g+\lambda\theta)=(1-\eta\lambda)\theta-\eta g$. L2 và decay là một. Chỉ cần thêm momentum, phần phạt đã chui vào bộ nhớ và hai đường tách nhau. Nên câu "với SGD thì L2 giống weight decay" cần thêm chữ "thường" vào sau SGD.

Decay còn phụ thuộc một thứ ít ai để ý: số bước. Nếu gradient dữ liệu và bộ nhớ đều bằng 0 nhưng tham số vẫn tham gia, thì sau $T$ bước $\theta_T=\theta_0\prod_t(1-\eta_t\lambda)$. Với $\eta=\lambda=0{,}1$, một bước để lại $0{,}99$, hai bước để lại $0{,}99^2=0{,}9801$. Vậy cùng một lượng dữ liệu, nếu bạn gộp nhiều microbatch hơn vào mỗi bước thì số bước ít đi, và trọng số được co ít hơn. Mỗi nhóm tham số cũng có thể có learning rate và $\lambda$ riêng. Bias và các lớp norm được miễn decay hay không là lựa chọn của người thiết kế, và cần được ghi lại. Với những trọng số nằm ngay trước một lớp chuẩn hóa, co chúng lại còn có một tác dụng lạ: bước đi hiệu dụng lớn lên. [NM3](lesson:nm-initialization) giải thích chuyện đó.

## OP2.7 | Những chi tiết khiến hai bản Adam khác nhau

Hai thư viện cùng ghi "Adam" vẫn có thể cho ra kết quả khác nhau vì những chi tiết nhỏ: $\varepsilon$ nằm trong hay ngoài dấu căn, có dùng AMSGrad (giữ giá trị lớn nhất của $v$) không, đang tối đa hay tối thiểu, bản gộp phép tính dùng độ chính xác nào, và tham số không có gradient được xử lý ra sao. Khi lưu checkpoint để chạy tiếp, ngoài trọng số bạn cần cả $m$, $v$, bộ đếm bước của từng tham số và các nhóm tham số.

Lab dưới đây viết Adam cho đúng một con số, nên bạn nhìn thấy hết trạng thái. Nó đi lại hai bước ở trên, thử gradient `None`, rồi so L2 với decay tách riêng khi gradient dữ liệu bằng 0. Hiểu được cập nhật là một chuyện, biết optimizer nào cho mô hình tốt hơn trên việc của bạn là chuyện khác, và chuyện sau phải đo.

[[24 code]]
.title OP2 · Adam trên một con số
.prompt Trước khi mở mã, hãy tính $\theta$ sau hai bước với $g_1=1$, $g_2=0$, $\eta=0{,}1$, xuất phát từ $\theta=1$. Rồi đoán: với gradient dữ liệu bằng 0, L2 hay decay tách riêng co trọng số mạnh hơn, và mạnh hơn mấy lần?
.explain Mã tự quy ước rằng gradient `None` thì bỏ qua cả bước lẫn trạng thái, giống cách PyTorch mô tả. Các $\beta$ đều bằng $0{,}5$ cho dễ tính, khác xa giá trị thường dùng khi huấn luyện.
[[/]]

## OP2.8 | Adam nghe tín hiệu lặp lại, bỏ qua tín hiệu lắc qua lắc lại

Tới đây ta mới nhìn một tham số mỗi lần. Đặt hai tham số cạnh nhau sẽ thấy phép chia cho $\sqrt{\hat v}$ thật ra đang so sánh cái gì.

Cả hai đều có gradient độ lớn $1$ ở mọi bước. Tham số thứ nhất luôn nhận $+1$. Tham số thứ hai nhận $+1$, $-1$, $+1$, $-1$. Mẫu số của chúng giống nhau: bình phương lên là mất dấu, nên sau đủ nhiều bước $v$ của cả hai đều gần $1$. Khác biệt nằm hết ở tử số.

Với $\beta_1=0{,}9$, tham số thứ nhất có $m$ tiến tới $1$. Ở tham số thứ hai, các cú đẩy ngược chiều triệt tiêu nhau, và $m$ đổi dấu qua lại giữa $a$ và $-a$. Từ $-a$, nhận thêm $+1$ thì phải lên tới $a$: $a=-0{,}9a+0{,}1$, nên biên độ là $a=(1-0{,}9)/(1+0{,}9)\approx0{,}053$. Bước đi của nó nhỏ hơn khoảng 19 lần, dù từng gradient lớn như nhau. Adam thưởng cho những gradient **nhất quán về hướng**.

Nói bằng ngôn ngữ của PB2 thì gọn hơn. Trung bình của $g^2$ bằng bình phương trung bình cộng phương sai, nên khi bộ nhớ đủ dài và gradient ổn định, tỉ số $\hat m/\sqrt{\hat v}$ gần bằng $\mu/\sqrt{\mu^2+\sigma^2}$. Tín hiệu át nhiễu thì tỉ số gần $\pm1$; nhiễu át tín hiệu thì nó gần $0$.

Điều này gợi ý cách đọc bệnh khi huấn luyện. Nhân cả loss với 100 hầu như không giúp Adam đi nhanh hơn, vì tử và mẫu cùng tăng 100 lần. Làm gradient bớt nhiễu, chẳng hạn dùng batch lớn hơn, thì có. Nếu một tham số đứng yên trong khi loss liên quan vẫn cao, hãy so $|m|$ với $\sqrt v$ trước khi vội tăng learning rate. Tỉ số nhỏ gợi ý rằng gradient đang rất nhiễu, hoặc hai nhiệm vụ đang kéo nó về hai phía.

[[29 summary]]
.items
- Phép bù sửa phần hụt do $m$ và $v$ khởi đầu bằng 0. Tỉ số của chúng vẫn không phải là ước lượng không lệch của gradient.
- $v$ là trung bình của $g^2$, chưa phải phương sai hay độ cong. Lịch sử và $\varepsilon$ đều ảnh hưởng tới bước đi.
- L2 trùng với weight decay chỉ khi dùng SGD thường. Trong AdamW, tổng lượng co còn tùy số bước.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[31 quiz]]
.qs
Q: Bộ nhớ $v$ của Adam ước lượng đại lượng nào?
A) Phương sai của gradient
*B) Trung bình của bình phương gradient
C) Nghịch đảo Hessian
D) Hiệp phương sai của tham số
E: $v$ cập nhật từ $g^2$ và không trừ bình phương của trung bình. Một gradient không đổi có phương sai 0 nhưng $v$ vẫn dương.

Q: $g_1=1$, $g_2=0$, $\beta_1=\beta_2=0{,}5$, $\varepsilon=0$. Hướng đi ở bước 2 bằng bao nhiêu?
A) $0$
B) $1$
*C) $1/\sqrt3$
D) $3$
E: $\hat m=\hat v=\tfrac13$, nên tỉ số là $\tfrac13\big/\sqrt{\tfrac13}=1/\sqrt3$. Gradient hiện tại bằng 0 nhưng bộ nhớ vẫn còn phần của bước trước.

Q: Phạt L2 và phép co trọng số trùng nhau trong trường hợp nào?
A) Mọi phiên bản Adam
B) SGD có momentum
C) Mọi optimizer chia riêng từng tọa độ
*D) SGD thường, cùng learning rate và cùng hệ số
E: Khi có bộ nhớ, phần phạt đi vào đó và ảnh hưởng tới những bước sau, còn decay tách riêng thì không.

Q: Gradient dữ liệu và bộ nhớ đều bằng 0, tham số vẫn tham gia hai bước AdamW với $\eta=0{,}1$, $\lambda=0{,}1$. Trọng số còn lại bao nhiêu lần?
*A) $0{,}9801$
B) $0{,}99$
C) $1$
D) $0$
E: Mỗi bước nhân với $1-\eta\lambda=0{,}99$, hai bước là $0{,}99^2$. Decay đếm theo số bước, không theo số mẫu.

Q: Hai tham số cùng $|g|=1$, một luôn nhận $+1$, một đổi dấu mỗi bước, $\beta_1=0{,}9$. Sau nhiều bước, Adam đi thế nào?
A) Hai bước dài bằng nhau, vì $v$ bằng nhau
*B) Tham số đổi dấu đi ngắn hơn khoảng 19 lần
C) Tham số đổi dấu đi dài hơn, vì gradient biến động mạnh
D) Tham số thứ nhất dừng lại
E: Với dãy đổi dấu, $m$ chỉ có biên độ $0{,}1/1{,}9\approx0{,}053$, trong khi dãy không đổi có $m$ gần $1$. Mẫu số của hai bên giống nhau.
[[/]]
