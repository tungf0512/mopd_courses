@lesson ov-rewards | OV9 | Khi Có Bộ Chấm: Để Reward Quyết Định Hướng, Để Teacher Chia Công
@sig meaning.h3.p.ul.p.p.anim.h3.p.p.formula.p.p.h3.p.formula.p.ul.p.p.h3.p.p.formula.p.p.p.ul.p.p.h3.p.p.p.h3.p.p.ul.p.p.h3.p.p.formula.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Khi có bộ chấm: để reward quyết định hướng, để teacher chia công
@short
Bộ chấm định hướng, teacher chia công
@lede
Bài làm đúng mà teacher vẫn gạch đỏ hai chữ, bài làm sai mà teacher vẫn khen hai chữ. Bài này tính tay một câu bốn token để xem bộ chấm có thể sửa chuyện đó bằng những cách nào.
@studio
- Giải thích cho người mới vì sao một token bị teacher chê vẫn có thể được khen trong Residual Advantage.
- Đổi token 3 thành student $0{,}2$ và teacher $0{,}1$. Tính lại cả ba cách cho câu đúng và câu sai, rồi kiểm tổng.
- Bạn có bộ chấm cho mã nguồn và một teacher hay viết chú thích dài. Chọn một cách ghép, nói bạn sẽ vẽ những đường nào để biết teacher có đang kéo student sai hướng.
@body

[[0 meaning]]
.why OPD thuần chỉ hỏi "có giống teacher không". Khi có thêm một bộ chấm biết đúng sai, ta phải quyết định ai được nói to hơn ở từng token. Bài này đặt ba cách ghép lên cùng một câu bốn token để bạn thấy mỗi cách trao quyền cho ai.
.learn
- Tính điểm của từng token theo OPD thường, OPDVR và Residual Advantage, rồi kiểm tổng của cả câu.
- Giải thích vì sao cộng dồn log-tỉ số thưởng cho việc dừng sớm, và $\gamma=0$ đánh đổi điều gì.
- Chỉ ra ai đặt hướng, ai đặt độ lớn trong một cách ghép, và đoán nó làm gì khi teacher sai.
.pre Bài 3 về log-tỉ số từng token, OD1 về cộng dồn trên cả câu, GR2 về $Q-V$, bài 7 về teacher và phần thưởng kéo ngược nhau.
.next OV10 xem OPD hỏng ra sao khi độ dài câu trôi đi. VR4 dạy cách tính chính advantage của bộ chấm mà bài này coi là có sẵn.
[[/]]

## OV9.1 | Bút đỏ không nhìn đáp án

Student viết một câu bốn token. Teacher đọc lại và ghi xác suất của mình cho từng token. Số dưới đây là tự đặt, và để tính tay được, mỗi chỗ chỉ có hai lựa chọn: token đã viết và một token kia.

- Token 1: student cho $0{,}5$, teacher cho $0{,}8$.
- Token 2: student cho $0{,}8$, teacher cho $0{,}4$.
- Token 3: student cho $0{,}01$, teacher cho $0{,}0001$. Một từ hiếm, lỡ bốc trúng.
- Token 4: student cho $0{,}6$, teacher cho $0{,}9$.

Theo dạng "chỉ chấm token vừa viết" ở [bài 3](lesson:opd), điểm của mỗi token là log xác suất của teacher trừ log xác suất của student. Token 1 chẳng hạn được $\ln(0{,}8/0{,}5)=+0{,}47$. Bốn điểm là $+0{,}47$, $-0{,}69$, $-4{,}61$ và $+0{,}41$, tổng $-4{,}42$. Dương thì đẩy token lên, âm thì đẩy xuống.

Bây giờ bộ chấm mở đáp án. Nếu câu này đúng, OPD vẫn đè token 2 và token 3 xuống. Nếu câu này sai, OPD vẫn khen token 1 và token 4. Công thức chỉ hỏi "có giống teacher không", đúng chỗ hở mà [mục 3.8](lesson:opd) đã nêu. Khi có cả bộ chấm lẫn teacher, ai nên quyết định **hướng**, ai nên quyết định **độ lớn**?

[[6 anim]]
% scene=ov9verdict id=anim-ov-rewards-1
.lens Bốn token của ví dụ tính tay. Đổi phán quyết từ đúng sang sai rồi đổi cách ghép, và theo dõi token 2: bao giờ nó bị phạt, bao giờ nó bị tắt tiếng, bao giờ nó vẫn được khen?
[[/]]

## OV9.2 | Vì sao mỗi token chỉ nhận điểm của chính nó?

RL thường cộng phần thưởng từ bước này tới cuối câu. Ở đây token chỉ nhận điểm của chính nó, tức chiết khấu $\gamma=0$, trong khi [OD1.4](lesson:od-sequence-gradients) chứng minh gradient của KL cả câu phải cộng dồn. Sao lại bỏ?

Hãy tính điểm trung bình tại một chỗ. Student cho hai token $(0{,}5;\,0{,}5)$, teacher cho $(0{,}8;\,0{,}2)$. Nhân mỗi điểm với xác suất student viết ra nó:

[[10 formula]]
% công thức (giữ nguyên): 0{,}5\ln\frac{0{,}8}{0{,}5}+0{,}5\ln\frac{0{,}2}{0{,}5}=0{,}235-0{,}458=-0{,}223
.cap Một nửa số lần student được khen, một nửa bị chê nặng hơn, nên tính trung bình là một số âm.
[[/]]

Trung bình này không bao giờ dương, vì nó chính là KL đổi dấu. Còn khác teacher thì mỗi bước viết thêm mang về trung bình một số âm, nên **tính trung bình, câu càng dài thì tổng càng âm**. Một câu cụ thể vẫn có thể được tổng dương, đây là chuyện của số đông.

Bây giờ giả sử teacher thấy dừng ngay hay viết thêm 10 bước như trên đều được. Nếu cộng dồn, dừng ngay được $0$, viết tiếp được trung bình $10\times(-0{,}223)=-2{,}23$. Student học dừng sớm dù teacher không hề bảo thế. Đây là ví dụ thưởng $0{,}2$ mỗi bước ở [R13.2](lesson:rl-shaping), đổi dấu: ở đó đường dài thắng oan, ở đây đường ngắn thắng oan. Phép tính này là của khóa học, trên số tự đặt. Ba bài báo sắp gặp không đo hiện tượng ấy. [OV10](lesson:ov-failures) sẽ xem nó biến dạng ra sao khi người ta chia tổng cho độ dài câu.

Với $\gamma=0$, số âm ấy vô hại. Mọi token tại cùng một tiền tố chịu chung mức trung bình ấy, nên nó chỉ là một hằng số như baseline. Đổi lại, ta bỏ phần "né chỗ khó" ở [OD1.3](lesson:od-sequence-gradients) và [KD6.8](lesson:paper-kl-free-opd), và chỉ còn sửa tại chỗ. Token không biết nó dẫn cả câu đi đâu. Tin tức ấy phải đến từ bộ chấm.

## OV9.3 | OPDVR: phán quyết đặt dấu, teacher đặt độ lớn

[OPDVR](https://arxiv.org/abs/2608.24696) thêm đúng một cái cổng, cái cổng đã ló ra ở [OV1.4](lesson:ov-map). Gọi $\ell_t$ là log-tỉ số của token $t$, còn $R$ là $+1$ nếu câu đúng và $-1$ nếu câu sai:

[[15 formula]]
% công thức (giữ nguyên): \hat A_t=R\cdot\max\left(0,\;R\cdot\ell_t\right),\qquad \ell_t=\log\frac{\pi_T(\hat y_t)}{\pi_\theta(\hat y_t)}
.cap $R$ và $\ell_t$ cùng dấu thì tích dương và cổng cho $\ell_t$ đi qua. Trái dấu thì tích âm và token nhận $0$.
[[/]]

Hàm $\max$ với $0$ có tên là ReLU. Áp vào bốn token:

- Câu đúng: $+0{,}47$, $0$, $0$, $+0{,}41$. Tổng $+0{,}88$.
- Câu sai: $0$, $-0{,}69$, $-4{,}61$, $0$. Tổng $-5{,}30$.

Cộng hai hàng, bạn được lại OPD thường: $0{,}88-5{,}30=-4{,}42$. Trong hai thí nghiệm của bài báo, cổng tắt khoảng 48 đến 50% token ở student 4B và 40 đến 44% ở student 1,7B.

Cổng sửa được dấu nhưng không đụng tới độ lớn. Trong câu sai, một mình token 3 gánh $4{,}61$ trên $5{,}30$, chỉ vì nó hiếm. [KC2](lesson:kc-clipped-signals) chặn những số như thế. Cách ghép tiếp theo đổi luôn thước đo.

## OV9.4 | Residual Advantage: chia lại, không cộng thêm

Một nhóm bốn người được 4 điểm. Trưởng nhóm được nói ai góp nhiều, ai góp ít, nhưng không được đổi con số 4. [Residual Advantage](https://arxiv.org/abs/2610.11519), viết tắt RA, giao cho teacher vai trưởng nhóm ấy.

Bước một, chấm tại chỗ. Gọi $p$ là xác suất của student, $q$ là của teacher. RA lấy **hiệu xác suất** $q-p$ làm phần thưởng, rồi trừ trung bình của nó theo student, đúng kiểu $Q-V$ ở [GR2.1](lesson:gr-credit-design):

[[23 formula]]
% công thức (giữ nguyên): A^d_t=(q-p)(\hat y_t)-\sum_v p(v)\,(q-p)(v)
.cap Số hạng đầu: teacher thích token đã viết hơn student bao nhiêu. Tổng phía sau: mức ấy tính trung bình trên mọi token student có thể viết.
[[/]]

Với hai lựa chọn, token kia có hiệu ngược dấu. Trung bình là $p(q-p)-(1-p)(q-p)=(2p-1)(q-p)$, và lấy $q-p$ trừ đi số ấy còn lại $2(1-p)(q-p)$. Token 1 được $2\times0{,}5\times0{,}3=0{,}30$. Ba token sau được $-0{,}16$, $-0{,}02$ và $0{,}24$.

Bước hai, trừ trung bình trong câu, ở đây là $0{,}09$. Còn lại $+0{,}21$, $-0{,}25$, $-0{,}11$, $+0{,}15$, tổng bằng $0$.

Bước ba, nhân với trọng số $\lambda$ rồi cộng vào advantage của bộ chấm, thứ mà GRPO hay REINFORCE++ đã tính cho cả câu. Lấy $\lambda=2$, câu đúng $+1$, câu sai $-1$:

- Câu đúng: $+1{,}42$, $+0{,}50$, $+0{,}78$, $+1{,}30$. Tổng $4{,}00$.
- Câu sai: $-0{,}58$, $-1{,}50$, $-1{,}22$, $-0{,}70$. Tổng $-4{,}00$.

:::slow Làm lại với câu chỉ có hai token
Token X: student $0{,}5$, teacher $0{,}7$. Token Y: hai bên cùng cho $0{,}5$. Điểm tại chỗ là $2\times0{,}5\times0{,}2=0{,}2$ cho X và $0$ cho Y. Trung bình $0{,}1$, trừ đi còn $+0{,}1$ và $-0{,}1$. Nhân $\lambda=2$ thành $+0{,}2$ và $-0{,}2$.

Câu đúng: X được $1{,}2$, Y được $0{,}8$, tổng $2$. Câu sai: X bị $-0{,}8$, Y bị $-1{,}2$, tổng $-2$. Phần của teacher giống hệt nhau ở hai trường hợp. X luôn hơn Y đúng $0{,}4$, còn cả hai đứng cao hay thấp là do bộ chấm.
:::

Token 2 bị teacher chê vẫn được khen trong câu đúng, chỉ ít hơn. Trừ trung bình là một phép chiếu, như hộp cuối mục [LA2.3](lesson:la-projection) đã chỉ ra, nên có cả định lý Pythagoras: trung bình bình phương của hàng đầu là $1{,}141$, bằng $1$ của bộ chấm cộng $0{,}141$ của teacher.

Khác với OPDVR, RA không hứa về dấu của từng token. Với $\lambda$ vượt $4$, token 2 thành âm ngay trong câu đúng. Bài báo dùng $\lambda=10$, nhưng ở mô hình họ đo, 61% token là chỗ student đã chắc trên $0{,}9$ và gần như không nhận gì từ teacher, nhờ thừa số $1-p$.

## OV9.5 | Vì sao trừ xác suất chứ không trừ log?

Rất dễ viết nhầm RA bằng log-tỉ số, vì cả chương này dùng log. Thử giữ nguyên hai phép trừ và chỉ thay phần thưởng, phần teacher góp cho bốn token thành $+1{,}57$, $+0{,}52$, $-3{,}69$, $+1{,}60$. Token 2 bị teacher chê mà số của nó lại dương. Token 3 âm quá sâu, kéo trung bình của câu xuống, nên ai đứng cạnh nó cũng thành giỏi.

Teacher hạ một token từ $0{,}01$ xuống $0{,}0001$ thì xác suất chỉ xê dịch $0{,}0099$, còn log nhảy $4{,}61$. Hạ tiếp thì log chạy tới âm vô cùng, còn $A^d$ luôn nằm giữa $-0{,}5$ và $2$.

Bài báo đo trên 256 câu của Qwen3-1.7B-Base chưa huấn luyện. Những token teacher cho dưới 1 phần vạn chỉ chiếm 3,8% số token, nhưng nhận 50,1% tổng độ lớn của tín hiệu khi dùng log, so với 4,1% khi dùng hiệu xác suất. Khi huấn luyện cùng mô hình ấy với REINFORCE++, bản log tốt nhất đạt 28,04 điểm Avg@8 (tỉ lệ đúng trung bình của 8 lần thử, lấy trung bình ba bộ đề), RA đạt 29,25, còn chỉ dùng bộ chấm đạt 25,67.

## OV9.6 | Giữ nguyên tổng có phải là giữ nguyên lời giải?

Tổng không đổi nghe giống phần thưởng theo potential ở [R13.1](lesson:rl-shaping), nơi các số hạng khử nhau và policy tốt nhất vẫn là policy cũ. Nghĩ RA cũng vô hại như thế là tự nhiên, nhưng sai. Các điểm cộng lại bằng $0$, còn mỗi điểm nhân với một vector gradient khác nhau, nên lực tổng nói chung vẫn khác $0$.

Dùng lại ví dụ ở [mục 7.10](lesson:mimo), cùng dạng với [mục 6.11](lesson:mopd). Student phân vân $(0{,}5;\,0{,}5)$ giữa A và B, teacher thích A với $(0{,}8;\,0{,}2)$, nhưng chỉ B được 1 điểm. Xét một tiền tố, chưa trừ trung bình trong câu:

- Riêng phần thưởng kéo logit của A một lực $-0{,}25$. OPD thường kéo $+0{,}347$.
- OPDVR: chọn A thì sai mà teacher khen, chọn B thì đúng mà teacher chê. Cả hai cổng đều đóng, lực bằng $0$. Student đứng yên dù bộ chấm biết B đúng.
- Phần thưởng cộng hiệu xác suất: teacher góp $\lambda\times0{,}5\times0{,}30$, nên lực là $0{,}15\lambda-0{,}25$. Với $\lambda=1$ student nghiêng về B, với $\lambda=2$ nó nghiêng về A và dừng khi A còn $0{,}55$.

Riêng bộ chấm thì muốn A về $0$. Vậy RA giữ điểm trung bình của câu, còn đích đến vẫn bị teacher kéo lệch.

:::far Trừ một khoảng, hay nhân một hệ số?
Trong ví dụ trên, điểm dừng cho A là $0{,}8-\frac1{2\lambda}$: lấy teacher rồi **trừ** một khoảng. Với $\lambda=2$ ra $0{,}55$, còn từ $\lambda=0{,}625$ trở xuống thì A về hẳn $0$. Nếu thay hiệu xác suất bằng log-tỉ số với trọng số $1$, ta gặp lại nghiệm ở [mục 6.6](lesson:mopd): lấy teacher rồi **nhân** với $e^{R}$, được $0{,}8/(0{,}8+0{,}2e)\approx0{,}60$. Phép nhân không bao giờ đưa một token về đúng $0$. Bạn muốn student được phép quên hẳn một lựa chọn, hay luôn giữ lại một khe hở để thử?
:::

Mọi điểm ở đây đều là hằng số khi lấy đạo hàm, nhưng như [RF1.4](lesson:rf-moving-objectives) sẽ nói, điều đó không có nghĩa teacher đứng yên. Bản mở rộng Co-RA cập nhật teacher sau mỗi vòng, bằng chính các câu của student. Teacher ấy giải toán kém đi mà student nó dạy lại khá hơn. Tác giả kỳ vọng nó quen dần với lối giải của student, nhưng chưa tách riêng nguyên nhân ấy ra để kiểm.

## OV9.7 | SD-OPD mượn độ lớn của chính student, còn bạn chọn cách nào?

Còn một cách phân vai nữa, và nó **không dùng bộ chấm**. [SD-OPD](https://arxiv.org/abs/2611.07722) bắt đầu từ một phép đo: Qwen3-4B-Instruct-2507 chấm bài của Qwen3-1.7B, độ lớn trung bình của log-tỉ số là $1{,}226$ ở token kiểu cách (từ nối, nhãn đáp án, định dạng) và $0{,}347$ ở token toán. Gấp 3,5 lần. Tính trên từng token, OPD kéo cách nói mạnh hơn kéo phép toán.

Tác giả lấy độ lớn từ chỗ khác: student hiện tại so với mô hình gốc của chính nó, trước post-training, tức những thói quen student đã học thêm. Teacher chỉ gật hoặc lắc:

[[43 formula]]
% công thức (giữ nguyên): \hat A_t=\mathbf 1\left[A^S_t\,A^T_t>0\right]\cdot A^S_t
.cap Cái ngoặc bằng $1$ khi hai dấu giống nhau, bằng $0$ khi trái nhau. Độ lớn còn lại hoàn toàn là của student.
[[/]]

$A^S_t$ so student với bản gốc, $A^T_t$ so teacher với student, cả hai đã trừ trung bình tại tiền tố. Ví dụ tự đặt: một từ rào đón có $A^T=+1{,}2$, $A^S=-0{,}4$ thì nhận $0$. Một phép toán có $A^T=+0{,}3$, $A^S=+0{,}8$ thì nhận $+0{,}8$.

Cũng trong phép đo ấy, tỉ lệ kiểu cách trên toán còn 3,1. Nếu lọc cùng các token đó mà giữ độ lớn của teacher, tỉ lệ là 3,7, nên phần giảm đến từ việc đổi nguồn. Bỏ cái gật của teacher thì student tự khen mình tới hỏng: mọi câu còn 5 đến 13 token, điểm bằng 0 trên cả sáu bộ đề.

Vậy khi bắt tay làm thì chọn cách nào? Bộ chấm đáng tin và bạn không muốn thêm núm: thử OPDVR, rồi đếm tỉ lệ token bị tắt. Teacher trả được cả phân phối và bạn chịu dò $\lambda$: thử RA. Không có bộ chấm nhưng có mô hình gốc của student: thử SD-OPD. Cả ba còn mới, chưa bài nào so trực tiếp với hai bài kia, nên đây là chỗ bắt đầu thử, chưa phải lời khuyên chắc chắn. Và luôn vẽ riêng điểm của câu đúng với câu sai, vì trung bình chung che mất chỗ OPD khen nhầm.

## OV9.8 | Ba bài báo đo được gì?

Ba bài đều là bản in trước, đo trên toán, chưa được nhiều nhóm lặp lại. Mỗi bài so với các đối thủ riêng, nên đừng đặt mức tăng của bài này cạnh mức tăng của bài kia.

- OPDVR, trung bình sáu bộ đề toán. Dạy Qwen3-4B bằng bản đã qua RL của chính nó: 49,1, so với 47,8 của OPD một token. Dạy Qwen3-1.7B-Base bằng bản 4B đã qua RL: 22,8 so với 20,9. So với đối thủ mạnh nhất, khoảng cách còn 1,2 và 1,1. Ở lần đầu nó thua OPD trên MATH500 (84,7 so với 85,5).
- RA, teacher Qwen3-8B, student bản gốc 1,7B và 4B: cả 24 so sánh với cùng thuật toán khi không có teacher đều tăng (trung bình ba lần chạy). Gộp ba bộ đề, Pass@8 (có ít nhất một lần đúng trong 8) tăng 3,9 đến 6,3 điểm.
- SD-OPD, năm cặp teacher và student: hơn OPD 7,76 đến 10,37 điểm. Bài chỉ nêu một hạt giống ngẫu nhiên, và với teacher Qwen3, SD-OPD có thêm một phép chặn mà OPD không dùng.

Cả RA lẫn OPDVR đều cần một advantage của bộ chấm, hay ít nhất một cái dấu. Tính con số ấy sao cho bớt nhiễu là chuyện của [VR4](lesson:vr-estimators).

[[49 code]]
% code (giữ nguyên, rút gọn):
% """Bộ chấm và teacher cùng chấm một câu bốn token: OPD thường, OPDVR, Residual Advantage và SD-OPD."""
% from math import exp, log
% 
% # Mỗi chỗ chỉ có hai lựa chọn: token đã viết và "token kia". Số tự đặt.
% p = [0.5, 0.8, 0.01, 0.6]       # student cho token đã viết
% q = [0.8, 0.4, 0.0001, 0.9]     # teacher cho cùng token
% show = lambda xs, d=2: "  ".join(f"{x:+.{d}f}" for x in xs)
% 
% # 1. OPD thường: log-tỉ số, không biết câu đúng hay sai
% opd = [log(b / a) for a, b in zip(p, q)]
% print("OPD thường       :", show(opd), "| tổng", f"{sum(opd):+.2f}")
% 
% # 2. OPDVR: phán quyết định dấu, teacher định độ lớn
% def opdvr(R): return [R * max(0.0, R * l) + 0.0 for l in opd]
% for R, name in ((1, "đúng"), (-1, "sai ")):
%     print(f"OPDVR, câu {name}  :", show(opdvr(R)), "| tổng", f"{sum(opdvr(R)):+.2f}")
% assert all(abs(a + b - c) < 1e-12 for a, b, c in zip(opdvr(1), opdvr(-1), opd))
% 
% # 3. RA: hiệu xác suất trừ giá trị trung bình tại tiền tố, rồi trừ trung bình trong câu
% def local(x, y, reward):        # hai lựa chọn: phần thưởng của token đã viết trừ kỳ vọng theo student
%     mine, other = reward(x, y), reward(1 - x, 1 - y)
%     return mine - (x * mine + (1 - x) * other)
% gap = [local(a, b, lambda x, y: y - x) for a, b in zip(p, q)]
% assert all(abs(g - 2 * (1 - a) * (b - a)) < 1e-12 for g, a, b in zip(gap, p, q))
% mean = sum(gap) / 4
% delta = [g - mean for g in gap]
% print("RA, A^d tại chỗ  :", show(gap), "| trung bình", f"{mean:.4f}")
% print("RA, đã trừ t.bình:", show(delta), "| tổng", f"{abs(sum(delta)):.2f}")
% def ra(R, lam): return [R + lam * d for d in delta]
% for lam in (2, 10):
%     for R, name in ((1, "đúng"), (-1, "sai ")):
%         print(f"RA λ={lam:<2}, câu {name}:", show(ra(R, lam)), "| tổng", f"{sum(ra(R, lam)):+.2f}")
% print(f"Pythagoras, λ=2: {sum(a * a for a in ra(1, 2)) / 4:.3f} = 1 + {sum((2 * d) ** 2 for d in delta) / 4:.3f}")
% print(f"token 2 trong câu đúng đổi dấu khi λ vượt {-1 / delta[1]:.2f}")
% 
% # 4. Vẫn hai phép trừ ấy nhưng thay hiệu xác suất bằng log-tỉ số
% raw = [local(a, b, lambda x, y: log(y / x)) for a, b in zip(p, q)]
% print("log, trừ một lần :", show(raw)); print("log, trừ hai lần :", show([r - sum(raw) / 4 for r in raw]))
% 
% # 5. Vì sao không cộng dồn: kỳ vọng của log-tỉ số là số âm
% s, t = (0.5, 0.5), (0.8, 0.2)
% step = sum(a * log(b / a) for a, b in zip(s, t))
% print(f"kỳ vọng một bước {step:+.3f}; dừng ngay 0, viết thêm 10 bước {10 * step:+.2f}")
% 
% # 6. Teacher và phần thưởng kéo ngược nhau: teacher thích A, chỉ B được 1 điểm (số của mục 7.10)
.title OV9 · Một câu bốn token, bốn cách chấm
.prompt Chấm bốn token bằng OPD, OPDVR và Residual Advantage khi câu đúng và khi câu sai. Trước khi chạy, tính tay hàng OPDVR cho câu sai và đoán token nào gánh nhiều nhất. Rồi đổi token 3 thành student $0{,}2$, teacher $0{,}1$ và xem tổng nào đổi, tổng nào không.
.explain Tổng của RA đúng bằng $+4$ hoặc $-4$ với mọi $\lambda$, còn tổng của OPDVR đổi theo teacher. Hai dòng "log" là bản RA viết nhầm: hãy nhìn token 2. Phần cuối in lực lên logit của A khi teacher và phần thưởng kéo ngược nhau, rồi ba token đi qua cái gật của SD-OPD. Xác suất là số tự đặt, không đo trên mô hình thật.
[[/]]

[[50 conceptlab]]
% model=shaping id=clab-ov-rewards
.lens Kéo thế năng ở giữa đường: tổng không đổi, vì cộng rồi trừ lại đúng bấy nhiêu. Residual Advantage cũng giữ tổng, nhưng bằng cách trừ trung bình của câu. Hãy tự hỏi vì sao ở đây policy tốt nhất được giữ, còn ở OV9.6 thì không.
[[/]]

[[51 summary]]
.items
- OPD chỉ hỏi giống teacher hay không, nên nó phạt token trong câu đúng và khen token trong câu sai.
- Trung bình của log-tỉ số không bao giờ dương. Cộng dồn nó làm câu ngắn được lợi, nên mỗi token chỉ nhận điểm của chính nó, và tin về cả câu phải đến từ bộ chấm.
- OPDVR cho $0$ khi teacher và phán quyết trái dấu, còn lại giữ nguyên độ lớn của teacher.
- Residual Advantage dùng hiệu xác suất, trừ hai lần trung bình, nên teacher chỉ chia lại một tổng do bộ chấm quyết. Đích đến của student vẫn có thể bị teacher kéo lệch.
- SD-OPD không dùng bộ chấm: độ lớn lấy từ student so với mô hình gốc, teacher chỉ gật hoặc lắc.
[[/]]

[[52 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[53 quiz]]
.qs
Q: Một token có student $0{,}4$ và teacher $0{,}2$, nằm trong một câu được chấm đúng. OPD thường và OPDVR cho nó điểm nào?
A) OPD $-0{,}69$, OPDVR $-0{,}69$
*B) OPD $-0{,}69$, OPDVR $0$
C) OPD $0$, OPDVR $+0{,}69$
D) OPD $+0{,}69$, OPDVR $+0{,}69$
>A) Bạn cho cổng mở. Câu đúng thì $R=+1$, tích $R\cdot\ell$ là số âm, nên $\max$ với $0$ trả về $0$.
>C) Bạn đổi vai hai cách. OPD không biết phán quyết nên vẫn phạt, còn OPDVR tắt tín hiệu chứ không biến chê thành khen.
>D) Bạn đã lấy student chia cho teacher. Log-tỉ số đặt teacher ở tử: $\ln(0{,}2/0{,}4)$ là số âm.
E: $\ln(0{,}2/0{,}4)=-0{,}69$. Câu đúng mà log-tỉ số âm là trái dấu, nên cổng của OPDVR đóng và token nhận $0$. OPDVR không lật dấu thành lời khen.
S: OV9.3

Q: Một câu sai nhận $-1$ từ bộ chấm và có 5 token. Theo Residual Advantage với $\lambda=3$, tổng điểm của 5 token là bao nhiêu?
A) $-15$, vì mỗi token đều bị nhân với $\lambda$
B) Chưa tính được, vì thiếu xác suất của teacher
C) $0$, vì phần của teacher đã trừ trung bình
*D) $-5$, vì phần của teacher cộng lại bằng $0$
>A) $\lambda$ chỉ nhân phần của teacher, không nhân điểm của bộ chấm. Mà phần của teacher cộng lại thì bằng $0$.
>B) Xác suất của teacher quyết định từng token nhận bao nhiêu. Tổng thì không cần tới nó, vì phần teacher tự khử nhau.
>C) Đó mới là tổng phần của teacher. Mỗi token còn mang thêm $-1$ của bộ chấm, và có 5 token.
E: Mỗi token nhận $-1$ cộng phần teacher. Phần teacher đã trừ trung bình trong câu nên cộng lại bằng $0$ với mọi $\lambda$. Còn lại $5\times(-1)=-5$.
S: OV9.4

Q: Tại một chỗ có hai lựa chọn, student cho token đã viết $0{,}9$ và teacher cho $0{,}5$. Điểm tại chỗ $A^d$ bằng bao nhiêu?
*A) $-0{,}08$
B) $-0{,}40$
C) $-0{,}59$
D) $-0{,}72$
>B) Đó là hiệu xác suất $q-p$. Bạn chưa trừ trung bình của nó theo student, tức chưa nhân với $2(1-p)$.
>C) Bạn đã dùng log-tỉ số $\ln(0{,}5/0{,}9)$. Residual Advantage lấy hiệu xác suất làm phần thưởng.
>D) Bạn đã nhân với $2p$ thay cho $2(1-p)$. Student càng chắc thì teacher phải nói càng nhỏ, không phải càng to.
E: $2\times(1-0{,}9)\times(0{,}5-0{,}9)=-0{,}08$. Hiệu xác suất tới $-0{,}40$, nhưng student đã rất chắc, nên thừa số $1-p=0{,}1$ làm teacher nói nhỏ đi.
S: OV9.4

Q: Bạn đổi OPD một token sang cộng dồn log-tỉ số tới cuối câu. Teacher không hề thích câu ngắn, vậy mà cách chấm này nghiêng về câu ngắn. Vì sao?
A) Cộng dồn làm gradient lớn lên nên mô hình phân kỳ
B) Teacher cho token kết thúc xác suất cao hơn student
*C) Mỗi bước viết thêm mang về trung bình một số âm
D) Token đầu câu không còn nhận được tín hiệu nào
>A) Gradient to hay nhỏ không cho biết nó nghiêng về phía nào. Ở đây có một lực kéo hẳn về phía dừng sớm.
>B) Đề đã nói teacher không thích câu ngắn. Lực kéo xuất hiện ngay cả khi hai bên đồng ý hoàn toàn về token kết thúc.
>D) Ngược lại: khi cộng dồn, token đầu câu nhận nhiều nhất, vì nó gánh điểm của mọi token phía sau.
E: Trung bình của log-tỉ số theo student là KL đổi dấu, không bao giờ dương. Viết càng dài thì cộng càng nhiều số âm, nên dừng sớm có lợi dù teacher không ưu tiên nó.
S: OV9.2

Q: Teacher thích X nhưng chỉ Y được điểm. Student phân vân $0{,}5$ và $0{,}5$. Dạy bằng OPDVR thì student đi về đâu?
A) Về Y, vì phán quyết đặt dấu nên bộ chấm luôn thắng
*B) Đứng yên, vì cả hai trường hợp đều trái dấu, bị tắt
C) Về X, vì độ lớn của tín hiệu vẫn là do teacher đặt
D) Về Y rồi quay lại X khi student đã vượt qua teacher
>A) Bộ chấm đặt dấu, nhưng độ lớn lấy từ teacher, và cổng chỉ mở khi hai bên cùng dấu. Ở đây không lúc nào cùng dấu.
>C) Muốn đi về X thì X phải được khen. Viết X là câu sai, và trong câu sai OPDVR không khen token nào.
>D) Không có bước đầu tiên nào về Y cả: viết Y là câu đúng, nhưng teacher chê Y nên cổng đóng, điểm bằng $0$.
E: Viết X thì câu sai mà log-tỉ số dương, viết Y thì câu đúng mà log-tỉ số âm. Cả hai cổng đóng. OPDVR không dạy ngược bộ chấm, nhưng cũng không học được từ bộ chấm ở chỗ teacher phản đối.
S: OV9.6

Q: Bạn chạy SD-OPD và lỡ bỏ điều kiện cùng dấu với teacher. Điều gì đáng lo nhất?
A) Student dần quay về y hệt mô hình gốc của nó
B) Student học quá nhiều token kiểu cách của teacher
C) Tín hiệu bằng $0$ ở mọi token nên không học được gì
*D) Student tự khuếch đại mọi chỗ khác mô hình gốc
>A) Dấu bị ngược. Token nào student đã thích hơn bản gốc thì được khen thêm, nên nó đi xa bản gốc chứ không quay về.
>B) Bỏ điều kiện ấy thì teacher không còn góp mặt trong công thức, nên student không thể học gì từ teacher, kể cả kiểu cách.
>C) Điều kiện này chỉ biến một số điểm thành $0$. Bỏ nó đi thì càng nhiều token có tín hiệu hơn.
E: Độ lớn và dấu lúc ấy đều là student so với bản gốc, nên mô hình khen chính những gì nó đã lệch đi, vòng sau lệch thêm. Trong thí nghiệm của bài báo, bản này rơi về 0 điểm với các câu chỉ 5 đến 13 token.
S: OV9.7
[[/]]
