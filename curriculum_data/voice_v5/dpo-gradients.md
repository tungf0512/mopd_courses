@lesson dpo-gradients | DP2 | Gradient DPO và Vai trò của β: Logistic Weighting, Initialization & Shared Parameters
@sig meaning.h3.p.p.formula.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.p.h3.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.quiz
@title
Gradient của DPO: cặp nào bị đẩy, và đẩy mạnh cỡ nào
@short
Gradient DPO và vai trò của beta
@lede
Bạn vừa bấm chạy DPO. Mô hình đang y hệt mô hình tham chiếu, loss hiện 0,693. Nó có học được gì ở bước đầu tiên không, và nếu có thì từ đâu?
@studio
- Bạn mình nhìn log và nói: "Loss bằng $\ln2$ nghĩa là mô hình chưa học được gì, gradient chắc bằng 0." Hãy vẽ đường cong logistic và chỉ cho bạn ấy chỗ sai.
- Tự suy đạo hàm và độ cong của loss theo $m$ rồi theo $\delta$. Sau đó tính hệ số đẩy cho ba giá trị $\beta$ khi $\delta=3$ và giải thích vì sao nó tăng rồi giảm.
- Viết một trang hướng dẫn đọc log DPO cho nhóm: khoảng cách $m$, hệ số đẩy, gradient theo tham số và chất lượng trên tập kiểm tra mỗi thứ cho biết gì, và không cho biết gì?
@body

[[0 meaning]]
.why Khi DPO chạy không như ý, bạn chỉ có vài đường cong trong log để dựa vào. Suy được gradient, bạn sẽ biết cặp nào đang kéo mô hình, vì sao loss đứng yên, và $\beta$ thật ra điều khiển điều gì.
.learn
- Suy ra hệ số đẩy $\beta\sigma(-m)$ và đạo hàm theo điểm của từng câu.
- Giải thích vì sao mô hình trùng với tham chiếu thì loss bằng $\ln2$ mà gradient thường vẫn khác 0.
- Phân biệt hai vai của $\beta$: trong lời giải lý tưởng, và trong gradient tại một checkpoint.
- Nêu được vì sao câu được chọn vẫn có thể giảm xác suất sau một bước cập nhật.
.pre DP1, B7, F3; HF2 về hàm logistic; PG4 giúp đọc đồ thị tính toán.
.next DP3 về lượt chấm của hai mô hình; DP4 về những gì loss không nhìn thấy.
[[/]]

## DP2.1 | Đặt tên cho khoảng cách rồi mới đạo hàm

[DP1](lesson:dpo-objective) đã cho ta loss của DPO, tính từ bốn log-xác suất; [S6](lesson:sys-dpo) sẽ đưa nó vào mã. Bây giờ ta hỏi tiếp: loss ấy đẩy mô hình đi đâu? Biểu thức sẽ gọn hơn nhiều nếu ta đặt tên trước.

Lấy một cặp cùng prompt, A được chọn, B bị loại. Gọi $a=\log\pi_\theta(A\mid x)$ và $b=\log\pi_\theta(B\mid x)$ là điểm của mô hình đang học, $a_q=\log q(A\mid x)$ và $b_q=\log q(B\mid x)$ là điểm của mô hình tham chiếu, vốn đứng yên. Đặt

$$\delta=(a-a_q)-(b-b_q),\qquad m=\beta\delta,\qquad \ell=\operatorname{softplus}(-m)$$

Đọc bằng lời: $\delta$ cho biết so với tham chiếu, mô hình đã nâng A hơn B bao nhiêu.

Giờ đi từng mắt xích. Đạo hàm của $\ell$ theo $m$ là $\sigma(m)-1=-\sigma(-m)$. Mà $m$ tăng $\beta$ đơn vị khi $a$ tăng 1, và giảm $\beta$ khi $b$ tăng 1. Vậy đạo hàm theo $a$ là $-c$, theo $b$ là $+c$, với $c=\beta\sigma(-m)>0$. Nối thêm mắt xích cuối, từ $a$ và $b$ về tham số:

[[4 formula]]
% công thức (giữ nguyên): \nabla_\theta\ell=-\beta\sigma(-m)\left[\nabla_\theta\log\pi_\theta(A\mid x)-\nabla_\theta\log\pi_\theta(B\mid x)\right]
.cap Con số phía trước, $c=\beta\sigma(-m)$, quyết định đẩy mạnh hay nhẹ. Phần trong ngoặc là hướng: nâng A, hạ B.
[[/]]

Trong mã, cứ để framework đạo hàm thẳng loss logistic ổn định. Có người viết lại thành một loss thay thế dạng "hệ số nhân log-xác suất". Làm vậy thì phải chặn gradient qua hệ số $c$ mới ra đúng gradient trên. Và dù gradient khớp tại điểm đang xét, giá trị loss và độ cong của hai cách viết vẫn có thể khác nhau.

[[5 anim]]
% scene=prefloss id=anim-dpo-gradients-1
.lens Chú ý độ dài mũi tên. Câu được chọn càng bỏ xa câu bị loại, lực đẩy càng yếu.
[[/]]

[[6 conceptlab]]
% model=dpo id=dpo-gradients-lab-1
.lens Đặt khoảng cách của policy bằng khoảng cách của tham chiếu rồi đọc loss và gradient. Sau đó tăng $\beta$: con số nào đổi, con số nào đứng yên?
[[/]]

## DP2.2 | Cặp nào kéo mô hình mạnh nhất?

Hệ số $c=\beta\sigma(-m)$ thay đổi theo từng cặp. Khi mô hình đang xếp ngược hẳn với nhãn, $m$ rất âm, $\sigma(-m)$ gần 1 và $c$ gần $\beta$, tức đẩy hết cỡ. Khi mô hình đã xếp đúng rất rõ, $m$ rất dương, $c$ gần 0 và cặp ấy gần như thôi kéo. Người ta gọi hiện tượng này là bão hòa. Lực đẩy thay đổi nhanh hay chậm là do độ cong: $\sigma(m)(1-\sigma(m))$ nếu tính theo $m$, và nhân thêm $\beta^2$ nếu tính theo $\delta$. Đây là chuyện của một cặp; gradient của cả mạng còn tùy $\nabla a-\nabla b$ lớn bao nhiêu.

Nghe rất hợp lý: tập trung vào cặp khó. Nhưng loss không phân biệt được "khó" với "gán nhầm nhãn". Nếu người chấm lỡ tay chọn câu dở, mô hình tốt sẽ phản đối mạnh, và chính vì thế cặp ấy được đẩy gần hết cỡ. Vì vậy hãy xem riêng chất lượng nhãn, trọng số từng cặp và kết quả kiểm tra. Khi cùng một cặp nhận những nhãn trái ngược nhau, cần một cách gộp nhãn nhất quán, đừng coi mỗi lượt chọn là chân lý. [DP5](lesson:dpo-noise-evaluation) có ví dụ tính ra điểm cân bằng cụ thể.

## DP2.3 | Trùng với tham chiếu mà vẫn học được

Quay lại câu hỏi đầu bài. Lúc bắt đầu, mô hình đang học là bản sao của tham chiếu. Khi đó $a=a_q$, $b=b_q$, nên $\delta=0$, $m=0$ và loss bằng $\ln2\approx0{,}693$. Đừng vội kết luận gradient bằng 0. Thay vào công thức: $c=\beta\sigma(0)=\beta/2$. Trùng với tham chiếu chỉ có nghĩa mô hình chưa thiên về bên nào; chính nhãn của cặp câu tạo ra lực kéo. Bạn không cần đợi loss xuống dưới $\ln2$ thì DPO mới bắt đầu học.

Con số $\ln2$ cũng là một phép thử nhanh cho phần cài đặt. Nếu bước đầu loss khác hẳn, có thể mô hình đang học và tham chiếu không thật sự trùng nhau, do adapter, ngữ cảnh hay chế độ chạy, hoặc loss có thêm thành phần như label smoothing.

Hai trường hợp gradient bằng 0 thật. Thứ nhất, trong một batch có những cặp kéo ngược nhau và triệt tiêu, dù từng cặp đều khác 0. Thứ hai, A và B là *cùng một câu* được chấm như nhau: $a=b$ và $a_q=b_q$ với mọi $\theta$, nên $m$ luôn bằng 0. Không ai dạy được mô hình thích một câu hơn chính nó.

## DP2.4 | Hai vai của $\beta$

Ở [DP1](lesson:dpo-objective), $\beta$ là giá của KL: reward giữ nguyên, $\beta$ càng lớn thì policy tối ưu càng gần tham chiếu. Từ đó nhiều người suy ra "$\beta$ lớn thì bước cập nhật nhỏ". Hãy kiểm tra bằng gradient. Tại một checkpoint cố định, hệ số đẩy là $c(\beta)=\beta\sigma(-\beta\delta)$. Ở điểm xuất phát, $\delta=0$, nên $c=\beta/2$: $\beta$ càng lớn thì đẩy càng *mạnh*.

Khi $\delta>0$ thì có hai lực ngược nhau. Thừa số $\beta$ đứng ngoài tăng, còn $\sigma(-\beta\delta)$ giảm vì bão hòa sớm hơn. Thử với $\delta=3$:

- $\beta=0{,}1$: $c\approx0{,}0426$.
- $\beta=1$: $c\approx0{,}0474$.
- $\beta=2$: $c\approx0{,}00495$.

Hệ số tăng nhẹ rồi tụt hẳn. Ba con số này là phép tính tại cùng một điểm, không phải kết quả huấn luyện. Khi bạn thật sự chạy với ba giá trị $\beta$, mỗi lần chạy đi một đường và $\delta$ cũng khác. Muốn chọn $\beta$ thì phải so bằng thực nghiệm, giữ cùng ngân sách huấn luyện, cùng cách đánh giá, và ghi rõ tham chiếu với dữ liệu.

Còn đặt $\beta=0$ thì sao? Có người nghĩ đó là "bỏ KL, đuổi theo reward hết mức". Thay vào loss: $m=0$ với mọi $\theta$, loss luôn là $\ln2$, gradient bằng 0, mô hình không học gì cả. Cho $\beta$ tiến dần về 0 rồi xem *policy tối ưu* đi về đâu là một câu hỏi khác hẳn. Và $\beta=0$ cũng không phải là các phương pháp không dùng tham chiếu; những phương pháp ấy thay phần tham chiếu trong $m$ bằng một thiết kế khác.

## DP2.5 | Cùng tên $\beta$, khác đơn vị

Bạn thấy bài báo dùng $\beta=0{,}1$ và muốn chép sang mã của mình. Khoan đã, hai bên có cùng quy ước không? Bradley–Terry thường viết $\sigma(r_A-r_B)$, ngầm coi độ nhiễu của người chấm bằng 1. Giả sử một nơi khác viết $\sigma((r_A-r_B)/\tau)$, và dùng hệ số $\lambda$ cho KL. Reward ngầm lúc này là $\lambda\log(\pi/q)$, nên hệ số đứng trước $\delta$ trở thành $\lambda/\tau$. Thứ mà DPO gọi là $\beta$ thật ra là tỉ số ấy: vừa chứa giá của KL, vừa chứa độ nhiễu của nhãn.

Vì thế cùng một con số có thể mang hai ý nghĩa ở hai nơi. Hãy đối chiếu công thức trước khi chép. [HF2](lesson:hf-reward) giải thích vì sao thang của reward không xác định duy nhất từ dữ liệu so sánh, và DP1 giải thích phần hằng số cộng thêm.

## DP2.6 | Vì sao câu được chọn vẫn có thể tụt xác suất?

Đạo hàm theo $a$ là $-c$, luôn âm. Vậy giảm loss thì $a$ phải tăng, đúng không? Chỉ đúng nếu $a$ và $b$ là hai núm vặn riêng. Thật ra cả hai cùng do một bộ tham số sinh ra.

Có một trường hợp đẹp: chỉ có vài câu trả lời, mỗi câu một logit riêng. Khi đó $\nabla_z(a-b)=e_A-e_B$, tức chỉ logit của A được nâng và logit của B bị hạ, phần chuẩn hóa triệt tiêu. LLM thì khác. Mỗi token được sinh trong một ngữ cảnh khác nhau, mọi token và mọi cặp dùng chung trọng số, nên đẩy chỗ này sẽ động tới chỗ kia.

Thứ mà loss quan tâm chỉ là *hiệu* $\delta$. Nếu $a$ giảm 1 mà $b$ giảm 3, hiệu vẫn tăng 2 và loss vẫn giảm. [HF5](lesson:hf-selection) có ví dụ cho chuyện này, còn [DP4](lesson:dpo-coverage) dựng hai phân phối có cùng loss trên cặp câu nhưng sinh ra những câu rất khác nhau. Câu trả lời không hề xuất hiện trong dữ liệu cũng không được yên: tổng xác suất phải bằng 1, nên khi các logit khác thay đổi, xác suất của nó cũng đổi theo, dù gradient theo logit của chính nó bằng 0.

## DP2.7 | Tính cho ổn định, và giữ gradient đúng chỗ

Viết thẳng $\log(1+e^{-m})$ thì khi $m$ rất âm, $e^{-m}$ sẽ tràn. Hãy dùng `softplus` hoặc `logsigmoid` có sẵn, hay công thức tương đương $\max(-m,0)+\log(1+e^{-|m|})$. Hàm sigmoid cũng nên tách hai nhánh theo dấu. Loss in ra hữu hạn chưa có nghĩa mọi bước trung gian đều ổn.

Còn một lỗi rất dễ mắc: tham chiếu thì phải đóng băng, nhưng lỡ tay tắt gradient cho *cả hai* mô hình. Bốn log-xác suất vẫn đúng, loss vẫn đúng, chỉ là chẳng có gì để cập nhật.

Lab bên dưới tính loss, độ cong và hệ số đẩy cho nhiều giá trị $m$ và $\beta$. Ngoài phần có sẵn, hãy thử một bài: lấy cùng một cặp, một lần gán A thắng, một lần gán B thắng, và tìm điểm mà tổng gradient bằng 0 dù từng lần đều khác 0. Khi viết lời giải, nhớ ghi rõ bạn đang đạo hàm theo $m$, theo điểm của câu, hay theo tham số. Phần lớn nhầm lẫn khi đọc log DPO bắt đầu từ chỗ trộn ba thứ này.

[[25 code]]
.title DP2 · Tính lực đẩy của một cặp DPO
.prompt Trước khi chạy, hãy tính $m$, loss và $c$ cho $\delta=3$ với $\beta$ bằng 0, $0{,}1$, 1 và 2. Rồi làm tương tự khi mô hình trùng với tham chiếu, $\beta=0{,}1$.

Câu cuối: với ba câu trả lời, mỗi câu một logit, gradient theo logit của câu không nằm trong cặp bằng bao nhiêu?
.explain Các đạo hàm được viết bằng công thức, không dùng framework, nên bạn so được từng con số với phần suy ở trên. Để ý dòng cuối: khi A và B là cùng một câu, hai lực triệt tiêu và gradient bằng 0.
[[/]]

[[26 summary]]
.items
- Gradient của DPO là $-\beta\sigma(-m)\left(\nabla\log\pi(A)-\nabla\log\pi(B)\right)$, với mô hình tham chiếu đứng yên.
- Khi mô hình trùng với tham chiếu, loss là $\ln2$ nhưng hệ số đẩy là $\beta/2$. Đặt $\beta=0$ thì loss thành hằng số và không học được gì.
- Cặp gán nhầm nhãn cũng được đẩy mạnh như cặp khó. Loss giảm chỉ cho biết hiệu điểm tăng, chưa nói gì về chất lượng câu mô hình sinh ra.
[[/]]

[[27 reflist]]
[[/]]

## DP2.8 | Học cùng video của Nathan Lambert

Bạn có thể dùng các video dưới đây để kiểm tra phần mình vừa suy. Hãy tự viết lại gradient ra giấy trước, rồi xem người giảng đi tới cùng chỗ đó bằng đường nào.

[[30 reflist]]
[[/]]

**Xem để:** đối chiếu nền tảng của DPO và reward ngầm với phần gradient và $\beta$ bạn vừa suy. **Tự kiểm tra:** mô hình đang học trùng với tham chiếu thì gradient từ các cặp sở thích có bằng 0 không?

Từ đây bạn có thể so với ba cách đẩy khác. Loss bình phương ở [IP2](lesson:ipo-estimation) có gradient đổi chiều khi vượt mức đích. SimPO ở [SP1](lesson:simpo-objective) có biên nhưng tới biên vẫn đẩy tiếp. KTO ở [KT1](lesson:kto-objective) thì bão hòa ở cả hai đầu.

[[33 quiz]]
.qs
Q: Gọi $m$ là khoảng cách reward ngầm giữa câu được chọn và câu bị loại. Trong gradient $-c(\nabla a-\nabla b)$, hệ số $c$ bằng gì?
A) $\sigma(m)/\beta$
B) $\beta\sigma(m)$
*C) $\beta\sigma(-m)$
D) Luôn bằng 1
E: Đạo hàm của $\operatorname{softplus}(-m)$ theo $m$ là $-\sigma(-m)$, còn $m=\beta[(a-a_q)-(b-b_q)]$ đưa ra thêm thừa số $\beta$. Nếu là $\sigma(m)$ thì cặp đã đúng lại bị đẩy mạnh nhất, ngược với điều ta muốn.

Q: Mô hình đang học trùng với tham chiếu, hai câu khác nhau, $\beta>0$. Loss và hệ số $c$ là bao nhiêu?
*A) $\ln2$ và $\beta/2$, nên gradient theo tham số thường khác 0
B) 0 và 0
C) $\ln2$ và 0, nên phải đợi mô hình lệch khỏi tham chiếu
D) Không tính được khi hai mô hình trùng nhau
E: $m=0$ nên $\sigma(-m)=1/2$. Trùng với tham chiếu chỉ làm khoảng cách bằng 0, còn nhãn của cặp câu vẫn tạo lực kéo.

Q: Thay thẳng $\beta=0$ vào loss DPO thì chuyện gì xảy ra?
A) Bỏ được KL, mô hình đuổi theo reward hết mức
B) Gradient vẫn như khi $\beta>0$
C) Loss biến thành SimPO
*D) Loss luôn bằng $\ln2$ với mọi $\theta$, gradient bằng 0
E: $m=\beta\delta=0$ bất kể mô hình ra sao, nên không còn gì để học. Đừng nhầm với câu hỏi policy tối ưu đi về đâu khi $\beta$ tiến dần về 0 từ phía dương.

Q: Tại cùng một checkpoint, $\beta$ lớn hơn có luôn làm hệ số đẩy nhỏ đi không?
A) Có, vì $\beta$ lớn giữ mô hình gần tham chiếu
*B) Không, vì $c=\beta\sigma(-\beta\delta)$, và tại $\delta=0$ thì $c=\beta/2$ tăng theo $\beta$
C) Có, miễn là dùng cùng bộ dữ liệu
D) Không, vì $\beta$ không xuất hiện trong gradient
E: "Gần tham chiếu hơn" là chuyện của lời giải lý tưởng. Độ mạnh của gradient tại một điểm là chuyện khác, và nó có thể tăng rồi giảm khi $\beta$ lớn dần.
[[/]]
