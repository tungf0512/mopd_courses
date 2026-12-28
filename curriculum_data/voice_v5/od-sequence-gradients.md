@lesson od-sequence-gradients | OD1 | Gradient OPD trên Cả Chuỗi: Joint Law, Prefix Occupancy & Reward-to-Go
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Gradient của OPD khi nhìn cả câu, không chỉ từng token
@short
OPD trên cả câu
@lede
Token đầu tiên của student đã giống hệt teacher. Vậy mà gradient trên cả câu vẫn muốn sửa nó. Vì sao? Ta sẽ tìm câu trả lời trên một cái cây chỉ có bốn chiếc lá, đủ nhỏ để tính hết bằng tay.
@studio
- Ở gốc cây, teacher và student chọn A, B với xác suất như nhau. Hãy giải thích cho một bạn cùng lớp vì sao gradient tại gốc vẫn có thể khác 0.
- Tự dựng lại cây hai bước, tính KL của cả câu và ba thành phần gradient theo $a$, $b$, $c$. Chỉ rõ thành phần nào do câu chữ tại chỗ, thành phần nào do đường đi.
- Đổi luật dừng câu, hoặc chia loss cho độ dài thật của câu trả lời. Viết lại mục tiêu mới và chỉ ra bước nào trong phép suy reward-to-go phải làm lại.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Khi student chọn một token, nó còn chọn luôn những đoạn mở đầu mà nó sẽ gặp tiếp theo. Công thức tại từng tiền tố bỏ qua điều đó. Bài này cho bạn thấy chính xác phần bị bỏ qua là gì và nặng bao nhiêu, để khi đọc một bản cài đặt, bạn biết nó đang tối ưu mục tiêu nào.
.learn
- Tính KL của cả câu theo hai cách: từ xác suất của từng câu, và bằng cách cộng KL ở từng bước.
- So gradient tại chỗ với gradient đầy đủ, và chỉ ra phần chênh lệch đến từ đâu.
- Suy ra reward-to-go và biết khi nào được ngắt gradient ở phần thưởng.
.pre Bài 3 về vòng học OPD, KD2 về gradient tại một tiền tố, R3 về reward-to-go, IT8 về cách cộng KL trên cả câu. MR2 nối tiếp ở phần nghiên cứu.
.next OD2 về việc thu trạng thái qua nhiều vòng, OD3 về cách hỏi teacher. OV9 bỏ hẳn phần cộng dồn này và giải thích vì sao.
[[/]]

## OD1.1 | Một cái cây đủ nhỏ để tính hết

Trong [KD2](lesson:kd-estimators), ta giữ một tiền tố $h$ cố định rồi hỏi: ở đây nên chọn token nào? Nhưng tiền tố ấy từ đâu ra? Chính student đã viết ra nó. Khi student thay đổi, nó sẽ ghé $h$ nhiều hơn hoặc ít hơn. Để thấy chuyện này ảnh hưởng ra sao, ta cần một ví dụ tính được đến cùng.

Mọi câu trong ví dụ có đúng hai token. Bước đầu chọn A hoặc B, bước sau chọn X hoặc Y. Vậy chỉ có bốn câu: AX, AY, BX, BY.

Student có ba núm vặn, mỗi núm lo một ngã rẽ. Mỗi núm là một logit, và hàm sigmoid $\sigma$ biến nó thành xác suất. Ở bước đầu, student chọn A với xác suất $\alpha=\sigma(a)$. Nếu đang ở nhánh A, nó chọn X với xác suất $\beta=\sigma(b)$. Nếu đang ở nhánh B, nó chọn X với xác suất $\gamma=\sigma(c)$. Tách riêng $a$, $b$, $c$ như vậy, ta sẽ thấy rõ mỗi phần gradient rơi vào đâu.

Teacher thì cố định. Ở bước đầu nó chia đều $1/2$ cho A và B. Sau A, nó cũng chia đều cho X và Y. Sau B, nó thích X hơn: $(0{,}8;\,0{,}2)$. Các con số này do ta tự đặt để làm toán, không đo từ mô hình nào.

[[5 anim]]
% scene=tokentree id=anim-od-sequence-gradients-1
.lens Theo một nhánh từ gốc tới lá. Xác suất tới được một tiền tố chính là trọng số của mọi loss nằm sau nó.
[[/]]

[[6 conceptlab]]
% model=prefix id=od-sequence-gradients-lab-1
.lens Dữ liệu ở đây do một policy khác sinh ra. Hãy so việc chỉ sửa xác suất của token cuối với việc sửa cả đường đi. Cái nào ra đúng xác suất của câu cần tìm?
[[/]]

## OD1.2 | Tính KL của cả câu, rồi nhìn xem nó gồm những gì

Cách thẳng nhất là liệt kê. Student sinh AX, AY, BX, BY với xác suất $\alpha\beta$, $\alpha(1-\beta)$, $(1-\alpha)\gamma$, $(1-\alpha)(1-\gamma)$. Teacher cho bốn câu ấy $0{,}25$, $0{,}25$, $0{,}40$, $0{,}10$. Cộng $p(y)\log[p(y)/q(y)]$ trên bốn lá là xong.

Cách này đúng nhưng không cho biết sai lệch nằm ở đâu. Vì xác suất cả câu là tích hai bước, log của nó tách thành tổng, và KL cũng tách theo. Gọi $D_{\text{root}}$ là KL ở bước đầu, $D_A$ và $D_B$ là KL ở bước hai trong từng nhánh:

[[9 formula]]
% công thức (giữ nguyên): D_{\rm seq}=D_{\rm root}+\alpha D_A+(1-\alpha)D_B.
.cap Sai lệch ở mỗi nhánh được tính theo tần suất student đi vào nhánh đó.
[[/]]

Đặt cả ba xác suất của student bằng $1/2$. Ở gốc và ở nhánh A, student trùng với teacher nên $D_{\text{root}}=D_A=0$. Ở nhánh B, student chia đều còn teacher chia $0{,}8/0{,}2$, nên $D_B=\frac12\ln\frac{0{,}5}{0{,}8}+\frac12\ln\frac{0{,}5}{0{,}2}=\ln1{,}25\approx0{,}223144$. Student vào nhánh B một nửa số lần, nên KL cả câu là $\frac12\ln1{,}25\approx0{,}111572$ nat.

Hệ số $1/2$ ấy phải đến từ tần suất của student. Giả sử dữ liệu của bạn vô tình có nhiều câu ở nhánh B hơn thực tế, và bạn lấy trung bình bình thường trên các hàng. Con số nhận được vẫn trông giống một KL, nhưng nó đang đo thứ khác. [IT8](lesson:it-sequences) đã cố tình làm sai đúng kiểu này trên một cái cây rất giống, và [MR2](lesson:mr2) giữ các trọng số ấy trong công thức chung.

**Giờ tới gradient.** Đạo hàm theo $a$ gồm hai phần: phần của riêng $D_{\text{root}}$, và phần do $\alpha$ đứng làm trọng số cho hai nhánh. Tăng $\alpha$ một chút là chuyển bấy nhiêu lượt đi từ nhánh B sang nhánh A, nên đạo hàm của $\alpha D_A+(1-\alpha)D_B$ theo $\alpha$ là $D_A-D_B$. Đi tiếp từ $\alpha$ về logit thì nhân thêm $d\alpha/da=\alpha(1-\alpha)$. Phần thứ hai vì vậy là $\alpha(1-\alpha)(D_A-D_B)$. Ở điểm ta đang xét, gốc đã khớp nên phần thứ nhất bằng 0. Phần thứ hai còn lại $-\ln1{,}25/4\approx-0{,}055786$.

Đạo hàm theo $b$ bằng 0 vì nhánh A đã khớp. Đạo hàm theo $c$ gồm ba thừa số: tần suất vào nhánh B, $d\gamma/dc$, và log của tỉ số giữa hai bên, đo bằng tỉ lệ chọn X so với chọn Y:

$$(1-\alpha)\,\gamma(1-\gamma)\log\frac{\gamma/(1-\gamma)}{0{,}8/0{,}2}=-\frac{\ln4}{8}\approx-0{,}173287$$

Vậy ở gốc, nơi student không sai gì cả, gradient vẫn khác 0. Đây chính là điều lạ mà ta nói lúc mở đầu.

:::slow Gốc đang đúng, sửa nó thì phải thiệt chứ?
Có thiệt, nhưng rất ít. Lấy số tròn: nhánh A có KL bằng 0, nhánh B có KL bằng 1. Student rẽ mỗi bên một nửa, tổng là $0{,}5$. Cho nó rẽ A $0{,}6$: phần ở nhánh B tụt còn $0{,}4$, bớt được $0{,}1$. Ở gốc, $(0{,}6;\,0{,}4)$ lệch khỏi $(0{,}5;\,0{,}5)$, mất khoảng $0{,}02$. Nhích càng ít thì phần mất càng không đáng kể, vì quanh điểm khớp KL phẳng như đáy bát.
:::

## OD1.3 | Sửa chỗ sai, hay né chỗ sai?

Phần gradient ở gốc nghe hợp lý, nhưng nhiều bản cài đặt không hề có nó. Cách làm thường gặp là lấy các tiền tố do student sinh, **coi chúng là cố định**, rồi chỉ sửa cách chọn token tại mỗi tiền tố. Loss sau A và sau B không chứa $a$, nên nếu không tính tới việc $a$ quyết định đường đi, gradient của $a$ chỉ còn phần ở gốc, bằng 0. Đặt hai vector cạnh nhau, theo thứ tự $(a,b,c)$:

- Gradient tại chỗ: $(0;\ 0;\ -0{,}173287)$.
- Gradient của KL cả câu: $(-0{,}055786;\ 0;\ -0{,}173287)$.

Đây là đạo hàm của loss nên khi cập nhật ta đi ngược dấu: số âm nghĩa là tăng tham số ấy lên. Cả hai đều bảo tăng $c$, tức học cách chọn X nhiều hơn ở nhánh B. Riêng gradient cả câu bảo thêm: tăng $a$, tức đi vào nhánh A nhiều hơn.

Vì sao? Ở nhánh A student đang giống teacher, còn ở nhánh B thì chưa. Tránh nhánh B là một cách làm KL nhỏ đi ngay lập tức. Nếu $c$ còn chưa sửa xong, gradient đầy đủ có thể kéo student lệch khỏi tỉ lệ $1/2$ của teacher ở gốc, chỉ để né chỗ mình yếu. Nó giống một học sinh biết mình kém hình học nên chọn đề không có hình.

Đây không phải lỗi. Mục tiêu "KL của cả câu" thưởng cho cả việc sửa lẫn việc né. Cách làm giữ tiền tố cố định thì chỉ sửa, và đó là một mục tiêu khác, hợp lý theo cách riêng của nó. Khi mô tả một thuật toán, hãy nói rõ bạn đang dùng mục tiêu nào.

## OD1.4 | Reward-to-go từ đâu chui ra?

Trên cây nhỏ ta lấy đạo hàm trực tiếp được. Trên câu dài thì không thể liệt kê mọi câu, ta phải học từ những câu student rút ra. Vậy mỗi token trong câu nên nhận phần thưởng nào?

Đặt $\ell_t=\log q(y_t\mid h_t)-\log p(y_t\mid h_t)$, tức log-tỉ số tại bước $t$, và $J=\mathbb E_p\sum_t\ell_t=-D_{\text{seq}}$. Ta muốn tăng $J$. Lấy đạo hàm và để ý ba chuyện, từng cái một:

1. Đạo hàm của phần $-\log p$ nằm bên trong có trung bình $-\mathbb E_p\nabla\log p(y)=0$, vì tổng xác suất luôn bằng 1. Phần này biến mất.
2. Còn lại phần score: đạo hàm log-xác suất tại từng bước $t$, nhân với tổng $\ell$ của cả câu.
3. Các $\ell$ của những bước **trước** $t$ đã được quyết định trước khi chọn token $t$. Nhân một số đã cố định với score rồi lấy trung bình thì được 0. Ta bỏ chúng đi, đúng như [R3](lesson:rl-pg) đã bỏ phần thưởng quá khứ.

Ở bước $t$, chỉ còn lại các log-tỉ số từ $t$ trở về sau:

[[17 formula]]
% công thức (giữ nguyên): \nabla J=\mathbb E_{y\sim p}\left[\sum_t\left(\sum_{u\ge t}\ell_u\right)\nabla\log p(y_t|h_t)\right].
.cap Mỗi token chịu trách nhiệm cho chính nó và mọi bước theo sau, không phải cho những gì đã xảy ra trước.
[[/]]

Kiểm tra lại trên cây. Ở gốc, $\ell_1=0$ dù chọn A hay B, vì student và teacher khớp. Sau A, trung bình của $\ell_2$ là 0. Sau B, nó là $-\ln1{,}25$. Score tại gốc theo $a$ bằng $+\frac12$ khi chọn A và $-\frac12$ khi chọn B. Chọn A thì góp 0, chọn B (một nửa số lần) thì góp phần thưởng nhân score. Vậy phần của gốc là

$$\tfrac12\times(-\ln1{,}25)\times\left(-\tfrac12\right)=+\frac{\ln1{,}25}{4}$$

Đây đúng là phần gradient đã thiếu ở mục trước, đổi dấu vì giờ ta đang tăng $J$. Nếu chỉ dùng log-tỉ số của chính token đầu, ta được 0 và mất phần này. Tương tự, phần theo $c$ ra $+\ln4/8$, khớp với phép tính trực tiếp.

:::far KL của một nhánh là một value function
[R2](lesson:rl-value) gọi $V$ của một trạng thái là tổng phần thưởng trung bình tính từ đó về sau. Với phần thưởng $\ell_t$, $V$ ở nhánh A là $-D_A$, ở nhánh B là $-D_B$. Phần đường đi ở gốc chính là chênh lệch $V$ giữa hai nhánh, nhân với $\alpha(1-\alpha)$. Vậy bỏ phần ấy nghĩa là học một policy mà coi mọi trạng thái kế tiếp đáng giá như nhau. Một critic học dự đoán $-D$ của phần còn lại có giúp OPD bớt nhiễu không?
:::

## OD1.5 | Từ công thức tới đồ thị tính toán

Công thức trên có hai chỗ chứa $\log p$: một nằm trong phần thưởng $\ell$, một nằm trong score. Viết thành mã thì phần thưởng (tổng $\ell$ từ $t$ về sau) phải ngắt gradient, còn $\log p$ nhân với nó thì giữ. Với teacher cố định và câu lấy đúng từ student hiện tại, trung bình của cách này ra đúng gradient đã tính. Nếu bạn chỉ cộng $\log p-\log q$ trên các token đã rút rồi gọi `backward`, máy coi các token ấy như cho sẵn và bỏ mất sự thật là student đổi thì tần suất rút cũng đổi.

Một cách làm phổ biến khác là tính KL trên cả từ điển tại mỗi tiền tố. Cách này cho chính xác phần gradient tại chỗ và bớt được nhiễu do rút token. Nhưng như bạn vừa thấy ở gốc cây, nó vẫn chưa biết gì về việc đường đi thay đổi. Muốn tối ưu KL cả câu, phải cộng thêm phần đó.

Còn chuyện giảm nhiễu: tại một tiền tố, nếu có cả phân phối, ta cộng kỳ vọng trên các token thay cho một lần rút. Phần tương lai phía sau thì vẫn phải lấy mẫu hoặc ước lượng. Bạn có thể trừ đi một mốc (baseline) chỉ phụ thuộc tiền tố mà không làm lệch trung bình, vẫn nhờ score có trung bình 0 như ở [F3](lesson:g1-grad). Nếu mốc đó lỡ nhìn thấy token vừa chọn, hoặc nhìn sang các mẫu khác có liên quan, phép chứng minh phải làm lại. Các kỹ thuật một bước và dài hạn của MiniLLM dễ hiểu hơn nhiều khi bạn đã viết ra cả hai đường gradient này.

## OD1.6 | Câu thật dài ngắn khác nhau thì sao?

Cây của ta có đúng hai bước, còn câu thật dừng khi gặp EOS. Có một mẹo đưa về trường hợp cũ: đặt một độ dài tối đa chung, và khi câu đã dừng thì thêm một ký hiệu đứng yên cho tới hết. Hai mô hình phải chấm cùng một chuỗi với cùng luật dừng, khi đó quy tắc cộng KL từng bước vẫn đúng.

Lỗi hay gặp là để hai bên hiểu khác nhau về lúc dừng. Teacher chấm văn bản không có EOS, còn student tính cả EOS, tức là hai bên đang nói về hai loại câu khác nhau.

Tương tự, nếu bạn chia loss cho độ dài thật của câu, hay thêm hệ số giảm dần theo thời gian, mục tiêu đã đổi. Hãy viết mục tiêu mới ra giấy rồi suy lại, vì reward-to-go ở trên được suy cho phép cộng. ([PG5](lesson:pg-weighting) kể kỹ chuyện chia cho độ dài.)

Lab liệt kê bốn chiếc lá, tính KL, hai vector gradient, rồi tính trung bình của hai cách ước lượng: một cách dùng cả phần thưởng phía sau, một cách chỉ dùng phần thưởng tức thì. Khi tự nghịch, hãy đổi $\beta$ để nhánh A cũng lệch, và xem gradient ở gốc đổi dấu lúc nào. Rồi chỉnh sao cho $D_A=D_B$. Lúc đó phần đường đi biến mất, dù cả hai nhánh đều đang sai: né nhánh nào cũng như nhau thì không còn gì để né.

[[25 code]]
.title OD1 · Bốn câu, hai loại gradient
.prompt Với $\alpha=\beta=\gamma=1/2$, hãy tính trước bằng tay: KL cả câu, vector gradient tại chỗ và vector gradient đầy đủ. Sau đó đổi $\beta$ sao cho $D_A$ lớn hơn $D_B$ và đoán dấu của thành phần đầu tiên trước khi chạy.
.explain Hàm `exact_directions` trả về hướng tăng $J$, nên dấu ngược với gradient của KL trong bài. Hàm `enumerate_scores` lấy trung bình trên cả bốn câu, không cần rút ngẫu nhiên. Cách dùng phần thưởng phía sau trùng với gradient đầy đủ, còn cách chỉ dùng phần thưởng tức thì trùng với gradient tại chỗ.
[[/]]

## OD1.7 | Lệch 1% mỗi bước, 87% ở cả câu

Cây hai bước cho thấy đường đi có ảnh hưởng. Với câu dài, ảnh hưởng ấy lớn cỡ nào? Xét một student học từ câu do teacher viết, nên chỉ quen với các đoạn mở đầu kiểu của teacher. Khi tự viết, giả sử mỗi token có 1% khả năng đưa nó tới một đoạn lạ. Con số 1% nghe nhỏ, nhưng sau 200 token, xác suất đã lạc ít nhất một lần là

$$1-0{,}99^{200}\approx0{,}866$$

Lạc chưa có nghĩa là câu sẽ sai. Nó nói rằng phần lớn câu dài sẽ đi qua những chỗ student **chưa từng được dạy**. Gặp chỗ lạ mà biết quay lại thì thiệt hại nhỏ. Mỗi bước lạ lại kéo theo một bước lạ nữa thì lỗi dồn lên.

On-policy distillation đưa teacher tới đúng những chỗ lạ ấy, nên ta chờ đợi lợi ích rõ hơn ở câu dài so với câu vài token. Dự đoán này kiểm tra được: chia chất lượng theo độ dài câu rồi so hai cách distillation. Nếu khoảng cách không tăng theo độ dài, có lẽ vấn đề chính nằm ở chỗ khác, chẳng hạn student thiếu sức chứa.

[[30 summary]]
.items
- KL của cả câu bằng tổng KL ở từng bước, mỗi bước nhân với xác suất student đi tới tiền tố đó.
- Gradient tại từng tiền tố, dù tính chính xác trên cả từ điển, vẫn thiếu phần do student thay đổi đường đi.
- Reward-to-go lấy lại được phần thiếu ấy, với điều kiện câu lấy đúng từ student, teacher cho xác suất dương, và luật dừng cùng cách lấy trung bình giữ nguyên như lúc suy.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Ở cây có $\alpha=\beta=\gamma=1/2$, $D_{\text{root}}=0$, $D_A=0$ và $D_B=\ln1{,}25$. KL của cả câu bằng bao nhiêu?
A) $\ln1{,}25$
B) $0$
*C) $\ln1{,}25/2$
D) $\ln1{,}25/4$
>A) $\ln1{,}25$ là KL bên trong nhánh B. Student chỉ vào nhánh ấy một nửa số lần, nên phải nhân với $1-\alpha=1/2$.
>B) Gốc và nhánh A khớp thật, nhưng nhánh B thì chưa. Student vẫn vào nhánh B với xác suất $1/2$.
>D) $\alpha(1-\alpha)=1/4$ là hệ số trong gradient theo $a$, không phải trọng số của KL. KL nhân $D_B$ với $1-\alpha$.
E: $D_{\text{seq}}=D_{\text{root}}+\alpha D_A+(1-\alpha)D_B=0+0+\tfrac12\ln1{,}25\approx0{,}1116$ nat. Sai lệch ở mỗi nhánh được tính theo tần suất student đi vào nhánh đó.
S: OD1.2

Q: Cũng tại điểm đó, đạo hàm của KL cả câu theo logit gốc $a$ là gì?
A) $0$
*B) $-\ln1{,}25/4$
C) $-\ln1{,}25$
D) $+\ln1{,}25/4$
>A) Phần tại gốc bằng 0 thật, nhưng $\alpha$ còn đứng làm trọng số cho hai nhánh. Đổi $a$ thì tần suất vào nhánh B đổi theo.
>C) $D_A-D_B=-\ln1{,}25$ là đạo hàm theo $\alpha$. Đề hỏi theo logit $a$, nên còn phải nhân $d\alpha/da=\alpha(1-\alpha)=1/4$.
>D) Đó là hướng tăng $J=-D_{\text{seq}}$. Đạo hàm của chính KL mang dấu âm: tăng $a$ thì KL giảm.
E: Phần tại gốc bằng 0, nhưng còn $\alpha(1-\alpha)(D_A-D_B)=\tfrac14(0-\ln1{,}25)$. Đi vào nhánh A nhiều hơn làm KL nhỏ đi, vì nhánh A đã khớp còn nhánh B thì chưa.
S: OD1.2

Q: Bạn dùng cách thường gặp: giữ các tiền tố student đã sinh cố định, chỉ sửa cách chọn token tại mỗi tiền tố. Cũng ở điểm ấy, đạo hàm theo logit gốc $a$ bằng bao nhiêu?
*A) $0$
B) $-\ln1{,}25/4$
C) $-\ln4/8$
D) $+\ln1{,}25/4$
>B) Đó là gradient của KL cả câu. Khi giữ tiền tố cố định, phần do $a$ quyết định đường đi bị bỏ qua.
>C) $-\ln4/8$ là thành phần theo $c$, logit ở nhánh B. Logit $a$ chỉ có mặt trong loss ở gốc.
>D) Đó là phần đường đi, theo hướng tăng $J$, mà reward-to-go thêm lại. Khi giữ tiền tố cố định, phần ấy không có mặt.
E: Loss ở hai nhánh không chứa $a$, còn loss ở gốc thì đã khớp, nên đạo hàm bằng 0. Cách này chỉ sửa chỗ sai, không tính tới việc $a$ quyết định student gặp nhánh nào.
S: OD1.3

Q: Để tối đa hóa $J=-D_{\text{seq}}$, token đầu tiên phải nhận phần thưởng nào?
A) Chỉ $\ell_1$, log-tỉ số tại chính token ấy
B) Chỉ phần thưởng ở EOS, như điểm cả câu
C) $\ell_1$ trừ một baseline đã thấy token đầu
*D) $\ell_1+\ell_2$, của nó và mọi bước sau
>A) Token đầu là A hay B quyết định bước hai diễn ra ở đâu. Chỉ dùng $\ell_1$ thì mất đúng phần đường đi, và gradient ở gốc ra 0.
>B) Ở đây phần thưởng nằm ở mọi bước, là các $\ell_t$, không gom về một điểm cuối. Token đầu cần tổng các $\ell$ từ nó trở đi.
>C) Baseline nhìn thấy token vừa chọn có thể làm lệch trung bình. Hơn nữa, nó vẫn thiếu $\ell_2$.
E: Token đầu là A hay B quyết định bước hai diễn ra ở đâu, nên token đầu chịu trách nhiệm cả $\ell_2$. Với token thứ hai thì $\ell_1$ được bỏ đi, vì nó đã xảy ra trước khi chọn.
S: OD1.4

Q: Tính KL trên cả từ điển tại mỗi tiền tố có tự gồm luôn phần đường đi không?
A) Có, vì đã cộng trên mọi token của từ điển
*B) Không, phần đường đi phải được cộng thêm
C) Có, miễn là teacher cho xác suất dương
D) Không, nó chỉ còn thiếu phần nhiễu do rút mẫu
>A) Cộng trên mọi token chỉ bỏ được nhiễu ở bước đang xét. Nó không biết student sẽ ghé tiền tố nào nhiều hơn khi tham số đổi.
>C) Xác suất dương là điều kiện để log-tỉ số hữu hạn. Nó không đưa tần suất ghé các tiền tố vào gradient.
>D) Ngược lại: KL trên cả từ điển bớt được nhiễu do rút token. Thứ nó thiếu là phần do đường đi thay đổi.
E: Cộng trên mọi token cho chính xác phần gradient tại chỗ. Nó không cho biết student sẽ ghé tiền tố nào nhiều hơn khi tham số đổi, nên muốn tối ưu KL cả câu phải cộng thêm phần đó.
S: OD1.5

Q: Thay vì cộng loss trên các token, bạn chia cho độ dài thật của câu. Chuyện gì xảy ra?
*A) Mục tiêu đổi, phải suy lại cách ước lượng gradient
B) Chỉ đổi đơn vị đo, gradient vẫn cùng một hướng
C) Câu dài và câu ngắn vẫn được tính nặng như cũ
D) Reward-to-go vẫn đúng, chỉ cần chia cho độ dài
>B) Độ dài khác nhau giữa các câu và do chính student quyết định. Chia cho nó không phải nhân một hằng số chung, nên hướng có thể đổi.
>C) Chia cho độ dài làm mỗi token của câu dài nhẹ đi so với token của câu ngắn. Trọng số giữa các câu đã khác.
>D) Reward-to-go được suy cho phép cộng. Độ dài phụ thuộc mọi token, nên mỗi token còn tác động lên mẫu số; phải suy lại.
E: Độ dài do student quyết định, nên khi chia cho nó, các câu dài ngắn được tính nặng nhẹ khác đi. Đó là một mục tiêu mới, và phép suy reward-to-go, vốn dựa trên phép cộng, phải làm lại.
S: OD1.6

Q: Mỗi token có 1% khả năng đưa student tới một đoạn lạ. Sau 200 token, khả năng đã lạc ít nhất một lần là bao nhiêu?
A) Khoảng 13%
B) Khoảng 1%
*C) Khoảng 87%
D) Khoảng 100%
>A) 13% là xác suất chưa lạc lần nào, $0{,}99^{200}$. Đề hỏi phần còn lại.
>B) 1% là khả năng lạc ở một bước. Qua 200 bước, các khả năng ấy tích lũy lại.
>D) Bạn đã cộng 1% hai trăm lần. Cộng thẳng đếm trùng những câu lạc nhiều lần; phải tính qua $1-0{,}99^{200}$.
E: Khả năng chưa lạc lần nào là $0{,}99^{200}\approx0{,}134$, nên phần còn lại là khoảng $0{,}866$. Phần lớn câu dài sẽ đi qua những chỗ student chưa từng được dạy.
S: OD1.7
[[/]]
