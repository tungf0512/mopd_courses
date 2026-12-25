@lesson kto-objective | KT1 | KTO từ Nhãn Đơn tới Utility: Reference Point, Prospect Inspiration & Saturation
@sig frameworkmap.meaning.h3.p.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.formula.p.p.h3.p.formula.p.h3.p.p.code.summary.reflist.p.quiz
@title
KTO: học từ nút thích và không thích
@short
KTO: nhãn đơn và điểm mốc
@lede
Người dùng hiếm khi ngồi so hai câu trả lời. Họ bấm thích, hoặc không thích, rồi đi tiếp. Từ những cú bấm lẻ tẻ ấy, dạy mô hình thế nào?
@studio
- "KTO không cần cặp, vậy chắc cũng không cần mô hình tham chiếu." Câu này sai ở đâu? Giải thích vì sao đó là hai chuyện độc lập.
- Tự suy loss và đạo hàm cho hai loại nhãn, rồi so với cross-entropy nhị phân tại $s=-10$, $s=0$ và $s=+10$. Vẽ hai đường cạnh nhau.
- Bạn có một bộ dữ liệu cặp và muốn chuyển sang nhãn "nên / không nên" để dùng KTO. Viết tiêu chí gán nhãn, nêu giả định bạn đang dùng, và cho ví dụ một cặp mà cả hai câu đều tốt, một cặp mà cả hai đều hỏng.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why DPO, IPO và SimPO đều cần hai câu trả lời đặt cạnh nhau. KTO chỉ cần một câu và một nhãn "nên" hoặc "không nên". Bài này xây dựng loss của KTO từng mảnh một, và cho thấy vì sao nó cư xử khác một bộ phân loại tốt/xấu thông thường.
.learn
- Phân biệt "đạt yêu cầu" với "hơn câu kia".
- Viết đúng log-ratio, điểm mốc và $\beta$ mà không lẫn đơn vị.
- Suy ra loss và đạo hàm cho câu nên và câu không nên.
- So độ bão hòa của KTO với cross-entropy, và hiểu vì sao điểm mốc được giữ cố định khi tính gradient.
.pre HF1 về các loại nhãn; HF3 về KL tới mô hình tham chiếu; DP3 về cách chấm điểm cả câu; PG4 về chỗ chặn gradient.
.next KT2 bàn về cách ước lượng điểm mốc, cách gộp batch và trọng số hai loại nhãn.
[[/]]

## KT1.1 | "Hơn câu kia" chưa phải là "đạt yêu cầu"

KTO, viết tắt của Kahneman–Tversky Optimization, học từ từng câu trả lời riêng lẻ. Mỗi câu mang một nhãn: nên (*desirable*) hoặc không nên (*undesirable*), theo một tiêu chí cho trước. Không cần câu thứ hai để so.

Nếu bạn đang có sẵn dữ liệu cặp, ý nghĩ đầu tiên thường là: câu thắng thì gán "nên", câu thua thì gán "không nên", thế là có gấp đôi dữ liệu. [HF1](lesson:hf-data) đã có một phản ví dụ: câu sai một phép tính thắng câu sai cả hướng lập luận, mà vẫn là câu sai. Thử thêm chiều ngược lại: hai học sinh cùng giải đúng một bài, một bạn trình bày sáng sủa hơn. Bài kia thua, nhưng nó có đáng bị đánh dấu "không được viết thế này" không?

So sánh cặp chỉ cho biết *thứ tự*. Nhãn nên hay không nên cho biết *đạt hay chưa đạt*. Chuyển từ loại này sang loại kia là thêm một giả định, và bài báo KTO có thử nghiệm kiểu chuyển đổi này đồng thời nói rõ giả định ấy. Khi thu dữ liệu mới, bạn nên lưu tiêu chí chấm, bối cảnh người chấm, và cả những lần họ bỏ qua. Không có nhãn cũng chẳng có nghĩa là không nên. [KT2](lesson:kto-reference) sẽ cho thấy điều này ảnh hưởng tới tỉ lệ mẫu và trọng số ra sao.

[[6 anim]]
% scene=kto id=anim-kto-objective-1
.lens Chọn nhãn "thích" rồi "không thích". Lực mạnh nhất nằm ở đâu so với mốc?
[[/]]

[[7 conceptlab]]
% model=kto id=kto-objective-lab-1
.lens Giữ nguyên log-ratio, đổi nhãn từ "nên" sang "không nên" và xem dấu của đạo hàm. Điểm mốc ở đây do bạn đặt, chưa phải cách KTO ước lượng nó trong thực tế.
[[/]]

## KT1.2 | Không có câu để so, vậy so với cái gì?

DPO so câu này với câu kia. KTO chỉ có một câu, nên nó phải tự tìm một điểm để so. Bắt đầu từ một đại lượng quen thuộc: log-ratio $d$, tức log của tỉ số giữa xác suất mô hình đang học cho câu ấy và xác suất của mô hình tham chiếu $q$ đứng yên. $d$ dương nghĩa là mô hình giờ thích nói câu này hơn trước.

Nhưng dương bao nhiêu thì gọi là nhiều? KTO lấy mốc là **mức trung bình của chính mô hình**: nếu để mô hình tự trả lời prompt này, log-ratio trung bình là bao nhiêu? Log-ratio lấy trung bình trên những câu do $\pi_\theta$ viết ra thì đúng là định nghĩa của $\mathrm{KL}(\pi_\theta\,\|\,q)$ tại prompt đó. Ta gọi nó là $\kappa$.

Advantage ở [R2](lesson:rl-value) cũng nghĩ như thế: lấy giá trị của một hành động trừ đi mức trung bình của policy. Ở đây $d$ đứng vào chỗ của $Q$, còn $\kappa$ vào chỗ của $V$.

[[10 formula]]
% công thức (giữ nguyên): d_\theta(x,y)=\log\frac{\pi_\theta(y|x)}{q(y|x)},\qquad \kappa_\theta(x)=\mathbb E_{y\sim\pi_\theta(\cdot|x)}[d_\theta(x,y)],\qquad s=\beta\big(d_\theta-\operatorname{sg}(\kappa_\theta)\big)
.cap Ba bước: câu này được nâng bao nhiêu, trung bình một câu được nâng bao nhiêu, rồi lấy hiệu và nhân với độ nhạy $\beta$.
[[/]]

Hệ số $\beta>0$ quyết định độ nhạy quanh mốc. Với $d=0{,}5$, $\kappa=0{,}2$ và $\beta=2$ thì $s=2\times(0{,}5-0{,}2)=0{,}6$. Ký hiệu $\operatorname{sg}$ là stop-gradient: điểm mốc được dùng như một con số, không truyền gradient qua nó (KT1.5 nói vì sao). Còn $d$ là điểm của cả câu trả lời, tổng qua các token như ở DP3.

Có hai chỗ dễ nhầm. Thứ nhất là đơn vị: $\beta$ phải nhân cho cả $d$ và $\kappa$. Nếu bạn đã viết phần thưởng $r=\beta d$ thì mốc tương ứng là $\beta\kappa$, chứ không phải $\kappa$.

Thứ hai là hai chữ "tham chiếu". *Mô hình* tham chiếu $q$ là một phân phối; *điểm* tham chiếu $\kappa$ là một con số. KTO chuẩn dùng cả hai. Vì thế KTO không cần cặp, không cần mô hình phần thưởng, nhưng vẫn cần $q$. Bản bỏ $q$ hoặc đặt mốc bằng 0 là những biến thể khác, nên gọi tên riêng.

## KT1.3 | Từ điểm số tới sự hài lòng có giới hạn

Giờ ta có $s$: câu này nằm trên hay dưới mốc bao xa. Với câu nên nói, ta muốn $s$ cao, nên gán cho nó độ hài lòng $\lambda_D\sigma(s)$. Với câu không nên, ta muốn $s$ thấp: $\lambda_U\sigma(-s)$. Hai số dương $\lambda_D,\lambda_U$ là trọng số cho từng loại nhãn. Loss là phần hài lòng còn thiếu, tức $\lambda$ trừ đi độ hài lòng. Với câu nên nói, đó là $\lambda_D(1-\sigma(s))$. Mà $1-\sigma(s)=\sigma(-s)$, nên nó gọn lại, và câu không nên cũng vậy:

[[15 formula]]
% công thức (giữ nguyên): L_D=\lambda_D\sigma(-s),\qquad L_U=\lambda_U\sigma(s)
.cap Câu nên nói bị phạt khi nằm dưới mốc, câu không nên bị phạt khi nằm trên mốc. Mức phạt không bao giờ vượt $\lambda$.
[[/]]

Với $s=0{,}6$ vừa rồi và $\lambda=1$, câu ấy bị phạt khoảng $0{,}354$ nếu mang nhãn "nên", $0{,}646$ nếu mang nhãn "không nên".

Trông rất giống phân loại nhị phân, nhưng thiếu một chữ: không có $\log$. Cross-entropy là $-\log\sigma$, có thể lớn vô hạn; loss của KTO bị nhốt giữa 0 và $\lambda$. Vì vậy đừng so trực tiếp giá trị loss của hai bên, và cũng đừng đọc $\sigma(s)$ thành "xác suất người dùng hài lòng".

Ý tưởng này lấy cảm hứng từ lý thuyết triển vọng của Kahneman và Tversky: con người đánh giá được mất so với một điểm mốc, nhạy nhất ở gần mốc, và có thể coi mất nặng hơn được. KTO mượn mấy nét đó để thiết kế loss, chứ không khẳng định mọi người chấm đều nghĩ theo đường cong này. Nó cũng không quy định $\lambda_U$ phải lớn hơn $\lambda_D$. Bạn chọn hai trọng số theo mục tiêu và theo tỉ lệ nhãn thực tế.

:::far Bỏ $\log$ thì phe thiểu số mất tiếng nói
[IT3](lesson:it-logloss) thử chấm dự báo bằng thẳng xác suất, không lấy $\log$, và thấy cách ấy khuyến khích nói quá. KTO có cùng dạng. Giả sử một câu được $75\%$ người gán "nên", $25\%$ gán "không nên", với $\lambda=1$ và mốc cố định. Loss trung bình $0{,}75\,\sigma(-s)+0{,}25\,\sigma(s)$ cứ giảm khi $s$ tăng, nên phe đông thắng trọn. Cross-entropy thì dừng ở $\sigma(s)=0{,}75$, giữ lại mức bất đồng.
:::

## KT1.4 | Càng sai nặng, lại càng ít bị sửa

Thiếu chữ $\log$ ấy còn đổi cả chỗ mô hình dồn sức học. Ta lấy đạo hàm theo $d$, coi mốc là hằng số. Đạo hàm của $\sigma(s)$ là $\sigma(s)\sigma(-s)$, và $d$ tăng 1 thì $s$ tăng $\beta$, nên:

[[20 formula]]
% công thức (giữ nguyên): \frac{\partial L_D}{\partial d}=-\beta\lambda_D\sigma(s)\sigma(-s),\qquad \frac{\partial L_U}{\partial d}=+\beta\lambda_U\sigma(s)\sigma(-s)
.cap Hai loại nhãn đẩy ngược chiều nhau. Độ mạnh là tích của hai sigmoid, lớn nhất ngay tại mốc và nhỏ dần về cả hai phía.
[[/]]

Lực mạnh nhất tại $s=0$, bằng $\beta\lambda/4$. Đi xa mốc về phía nào thì lực cũng tắt. Về phía "đã tốt rồi" thì dễ hiểu. Còn phía bên kia mới đáng bàn: lấy một câu nên nói mà mô hình đang đánh giá rất thấp, $d=-10$, với $\beta=\lambda_D=1$ và $\kappa=0$.

- KTO: loss khoảng $0{,}99995$, đạo hàm khoảng $-0{,}0000454$. Gần như không được đẩy.
- Cross-entropy: loss khoảng $10$, đạo hàm khoảng $-0{,}99995$. Đẩy hết sức.

:::slow Sai nặng thế, sao lại không bị đẩy?
Gradient không hỏi "sai bao nhiêu". Nó hỏi "nhích một chút thì loss giảm được bao nhiêu". Loss của câu này đã sát trần 1. Nhích $d$ từ $-10$ lên $-9$, loss chỉ giảm chưa tới $0{,}0001$. Còn ở mốc, nhích từ $0$ lên $1$ thì loss từ $0{,}5$ xuống khoảng $0{,}27$. Câu ở quá xa có bước tới cũng gần như chẳng được gì, nên lực đẩy tắt.
:::

Để so, tại $d=0$ đạo hàm của KTO là $-0{,}25$. KTO giống một người thầy bỏ qua những bài làm quá lạ. Nếu bài lạ vì nhãn bị gán nhầm, bỏ qua là khôn ngoan. Nếu bài lạ vì đó là điều quan trọng mà mô hình chưa biết, bỏ qua lại khiến nó học rất chậm. [C2](lesson:rlvr-escape-dynamics) sẽ gặp lại đúng tích hai sigmoid này khi RL kẹt ở những bài mô hình gần như chưa giải được lần nào. Chỉ nhìn hình dạng đường cong thì chưa thể nói KTO tốt hơn cross-entropy hay DPO.

## KT1.5 | Mốc di chuyển, nhưng gradient làm như nó đứng yên

Có thể bạn đã thắc mắc: $\kappa_\theta$ phụ thuộc vào mô hình, sao đạo hàm ở trên lại coi nó là hằng số? Đó là một lựa chọn trong thiết kế của thuật toán. Ở mỗi bước, ta tính mốc bằng mô hình hiện tại, rồi đóng băng nó trong lượt lan truyền ngược. Bước sau, mốc được tính lại. Vậy mốc thay đổi *giữa* các bước nhưng không nhận gradient *trong* một bước. [R3](lesson:rl-pg) cũng làm vậy với advantage: tính xong thì coi nó là hằng số. Điều ta suy ra vì thế là gradient của một loss thay thế, chưa phải đạo hàm đầy đủ của mọi thứ phụ thuộc $\theta$. [PG4](lesson:pg-kl-gradients) giúp bạn tách bạch giá trị, phân phối lấy mẫu và đồ thị tính toán.

Còn một vấn đề thực tế: tính đúng $\kappa$ đòi trung bình trên mọi câu trả lời có thể, điều không ai làm nổi. Người ta thay nó bằng một ước lượng từ batch, và ước lượng ấy lệch theo những cách khá bất ngờ. KT2 dành riêng cho việc này.

Lab dưới đây tính loss và đạo hàm trên vài điểm, đặt cạnh cross-entropy, rồi thử đổi mốc và trọng số. Hãy vẽ ba điểm $s=-10,\ 0,\ +10$ cho cả hai loại nhãn, và giải thích vì sao một câu bị xếp sai nặng lại chưa chắc nhận được gradient lớn.

[[25 code]]
.title KT1 · KTO đặt cạnh cross-entropy
.prompt Với $\beta=\lambda=1$ và mốc bằng 0, tính tay loss và đạo hàm của câu "nên" tại $d=-10;\ 0;\ 10$, theo KTO và theo cross-entropy. Đoán xem dời mốc từ $0$ lên $0{,}5$ thì câu có $d=0{,}5$ bị đẩy mạnh hơn hay nhẹ hơn.
.explain Ở $d=-10$, hai phương pháp cho lực đẩy khác nhau hàng chục nghìn lần. Dòng "point shift" cho thấy câu nằm đúng tại mốc nhận lực lớn nhất. Đạo hàm ở đây giữ mốc cố định, đúng như KTO làm trong mỗi bước.
[[/]]

[[26 summary]]
.items
- KTO không cần cặp và không cần mô hình phần thưởng, nhưng bản chuẩn vẫn cần mô hình tham chiếu $q$.
- Loss là $L_D=\lambda_D\sigma(-s)$ và $L_U=\lambda_U\sigma(s)$, không có $\log$ nên luôn bị chặn.
- Khi giữ mốc cố định, lực đẩy mạnh nhất ở quanh mốc và tắt dần ở cả hai phía, kể cả phía sai nặng.
[[/]]

[[27 reflist]]
[[/]]

Muốn đi sâu hơn về các loại nhãn, bạn có thể đọc [RM2](lesson:rm-observations) về cặp, xếp hạng, hòa và thang điểm, rồi [RM5](lesson:rm-multiobjective) về chấm theo nhiều tiêu chí. Cả hai đều quay lại điều ta gặp ở đầu bài: biết câu nào hơn vẫn chưa biết câu nào đạt.

[[29 quiz]]
.qs
Q: Một câu thắng trong cặp so sánh. Có thể gán ngay cho nó nhãn "nên" không?
A) Có, vì người chấm đã chọn nó
*B) Chưa, vì hai câu trong cặp có thể cùng tốt hoặc cùng hỏng
C) Có, chỉ cần đổi tên cột dữ liệu
D) Có, vì câu thua luôn là câu có hại
E: Thắng cặp chỉ nói về thứ tự. Nhãn "nên" cần một tiêu chí đạt hay chưa đạt, nên chuyển đổi là thêm giả định.

Q: Gọi $d$ là log-ratio chưa nhân $\beta$, $\kappa$ là KL cùng đơn vị. Đại lượng nào được đưa vào sigmoid của KTO?
A) $\beta d-\kappa$
B) $d-\beta\kappa$
*C) $\beta(d-\operatorname{sg}(\kappa))$
D) $\sigma(d)+\kappa$
E: Phải trừ mốc trước rồi mới nhân $\beta$ để hai số cùng đơn vị. Mốc được đóng băng khi tính gradient.

Q: Một câu "nên" có $d=-10$, với $\beta=\lambda=1$ và $\kappa=0$. Lực đẩy của KTO so với cross-entropy ra sao?
*A) KTO gần như không đẩy, cross-entropy đẩy với lực gần 1
B) Cả hai đẩy với lực gần 1
C) Cả hai bằng đúng 0
D) KTO đẩy câu này đi xuống
E: Lực của KTO là $\sigma(s)\sigma(-s)$, rất nhỏ khi xa mốc. Lực của cross-entropy với nhãn dương là $\sigma(-s)$, gần bằng 1.

Q: Mốc được tính lại ở mỗi bước nhưng không truyền gradient. Đạo hàm trong bài là đạo hàm của cái gì?
A) Của toàn bộ mục tiêu, kể cả sự thay đổi của phân phối
B) Không có gì, vì mô hình không nhận gradient
C) Của mô hình tham chiếu $q$
*D) Của một loss thay thế, trong đó mốc là hằng số ở bước ấy
E: Giá trị mốc thay đổi giữa các bước. Trong một lượt lan truyền ngược, nó chỉ là một con số.

[[/]]
