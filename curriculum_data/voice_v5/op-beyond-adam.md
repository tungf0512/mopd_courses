@lesson op-beyond-adam | OP4 | Sau AdamW: Lion, Muon Và Schedule-Free
@sig meaning.h3.p.p.p.p.p.anim.h3.p.formula.p.p.p.p.h3.p.formula.p.p.p.formula.p.h3.p.formula.p.p.p.formula.p.h3.p.p.p.p.anim.h3.p.ul.p.p.h3.p.p.formula.p.ul.p.p.h3.p.ul.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Sau AdamW: Lion, Muon và schedule-free
@short
Sau AdamW: Lion, Muon, schedule-free
@lede
Một tham số nhận gradient $50$, tham số kia nhận $0{,}002$, vậy mà Adam cho cả hai đi một bước dài như nhau. Từ chi tiết ấy, người ta đã nghĩ ra vài optimizer rất khác.
@studio
- Giải thích cho người mới vì sao lấy dấu từng ô của ma trận khác với lấy dấu của các giá trị kỳ dị. Dùng hai hướng $(1,1)$ và $(1,-1)$ để minh họa.
- Lấy ma trận $\operatorname{diag}(2;\,0{,}5)$. Tự tính phần của hướng yếu trước và sau khi trực giao hóa, rồi chạy ba vòng bậc ba từ hai giá trị đã chia cho chuẩn Frobenius.
- Bạn đọc một bài báo nói optimizer X hơn AdamW $0{,}4$ điểm sau một lần chạy, learning rate của AdamW chép từ bài khác. Viết kế hoạch thí nghiệm để kiểm tra lại, gồm lưới dò, ngân sách và số seed.
@body

[[0 meaning]]
.why Tên optimizer mới xuất hiện đều đều, cái nào cũng tự nhận là nhanh hơn AdamW. Bài này cho bạn ba ý tưởng đứng sau những cái tên ấy, đủ nhỏ để tính tay, và một cách so sánh để khỏi tin nhầm.
.learn
- Giải thích vì sao Adam gần với việc chỉ lấy dấu của gradient, và Lion khác Adam ở đâu.
- Tính tay bản cập nhật trực giao hóa của một ma trận $2\times2$ và vài vòng Newton–Schulz trên một con số.
- Thiết kế một phép so hai optimizer công bằng: dò learning rate riêng, cùng ngân sách, nhiều seed.
.pre OP1 về momentum, OP2 về hai bộ nhớ của Adam, OP3 về lịch learning rate, LA3 về giá trị kỳ dị, ST2 về so sánh theo cặp.
.next SF4 lại phải so hai cách huấn luyện cho công bằng, lần này là LoRA và huấn luyện toàn bộ; MT3 bàn chuyện trung bình trọng số của nhiều checkpoint.
[[/]]

## OP4.1 | Hai gradient chênh nhau 25.000 lần, một độ dài bước

Trong một mạng, tham số thứ nhất bước nào cũng nhận gradient $50$, tham số thứ hai nhận $0{,}002$. Với learning rate $\eta=0{,}001$, SGD dịch chúng đi $0{,}05$ và $0{,}000002$, chênh nhau 25.000 lần. Adam dịch cả hai đi $0{,}001$.

Lý do nằm trong công thức ở [OP2](lesson:opt-adaptive). Khi gradient giữ nguyên giá trị $g$, sau phép bù ta có $\hat m=g$ và $\hat v=g^2$. Tỉ số $\hat m/\sqrt{\hat v}$ bằng $g/|g|$, tức là $+1$ hoặc $-1$. Độ lớn bị chia mất, chỉ còn **dấu**.

Vậy lấy dấu luôn cho gọn? Cách đó có tên là [signSGD](https://arxiv.org/abs/1802.04434): xem gradient dương hay âm, rồi đi một đoạn đúng bằng $\eta$. Huấn luyện trên nhiều máy, mỗi tham số chỉ cần gửi một bit.

Đừng nhớ thành "Adam luôn đi đúng $\eta$": ở OP2.8, với gradient $+1$, $-1$, $+1$, $-1$, bước của Adam co còn khoảng $0{,}053\eta$.

Ta sẽ đi theo ba hướng: lấy dấu cho triệt để, lấy dấu của cả một ma trận, và bỏ lịch learning rate.

[[7 anim]]
% scene=op4spec id=anim-op-beyond-adam-1
.lens Đổi giữa ba bản cập nhật và nhìn bề dày của hình đi ra. Bề dày ấy là phần học được theo hướng yếu.
[[/]]

## OP4.2 | Lion: mọi tham số đi cùng một độ dài

Dấu của riêng gradient hiện tại quá nhạy với nhiễu. Lion trộn gradient mới với bộ nhớ $m$ trước, rồi mới lấy dấu:

[[10 formula]]
% công thức (giữ nguyên): c_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad \theta_t=\theta_{t-1}-\eta\,\operatorname{sign}(c_t),\qquad m_t=\beta_2m_{t-1}+(1-\beta_2)g_t
.cap Trộn, lấy dấu để đi một bước, rồi mới cập nhật bộ nhớ.
[[/]]

Mặc định trong [bài báo Lion](https://arxiv.org/abs/2302.06675) là $\beta_1=0{,}9$ và $\beta_2=0{,}99$. Chỉ còn một bộ nhớ, không có $v$. Nếu lưu bằng fp32, Adam tốn 8 byte trạng thái cho mỗi tham số (F4.8), Lion tốn 4.

Cái giá là Lion không biết đi chậm lại. Lab cho hai optimizer nhận cùng một dãy gradient đồ chơi, tín hiệu $0{,}1$ lẫn trong nhiễu có độ lệch chuẩn $1$. Bước trung bình của Adam là $0{,}183\eta$, còn của Lion vẫn là $\eta$, dài gấp $5{,}5$ lần. Tác giả khuyên dùng learning rate nhỏ hơn AdamW từ 3 đến 10 lần.

Weight decay phải chỉnh theo. Ở OP2.5, mỗi bước trọng số co theo hệ số $1-\eta\lambda$, nên giảm $\eta$ đi 5 lần thì $\lambda$ cần tăng 5 lần để giữ lực co.

Tác giả báo cáo Lion càng có lợi khi batch càng lớn. Một cách hiểu, chưa được chứng minh: gradient càng nhiễu, dấu của nó càng dễ sai.

## OP4.3 | Dấu của một ma trận là gì?

Phần lớn trọng số của mạng nằm trong các ma trận. Hãy lấy một bản cập nhật $2\times2$:

[[17 formula]]
% công thức (giữ nguyên): G=\begin{pmatrix}1{,}55&1{,}45\\1{,}45&1{,}55\end{pmatrix}
.cap
[[/]]

Cho hướng $(1,1)$ đi qua, ta được $(3,3)$: kéo giãn $3$ lần. Cho hướng $(1,-1)$ đi qua, ta được $(0{,}1;\,-0{,}1)$: chỉ còn một phần mười. Đó chính là hai giá trị kỳ dị ở [LA3](lesson:la-spectrum), $\sigma_1=3$ và $\sigma_2=0{,}1$. Đo bằng tổng bình phương như LA3.3, hướng yếu chỉ giữ $0{,}01/9{,}01$, khoảng $0{,}11\%$ bản cập nhật. Cộng $G$ vào trọng số thì gần như chỉ một hướng được học.

Phản xạ tự nhiên là lấy dấu từng ô. Bốn ô đều dương, nên ta được ma trận toàn số $1$. Thử lại: $(1,1)$ thành $(2,2)$, còn $(1,-1)$ thành $(0,0)$. Hướng yếu mất hẳn, vì dấu của từng ô không nhìn thấy các hướng.

Cách đúng là làm với giá trị kỳ dị điều ta vừa làm với con số: giữ hướng, đưa độ lớn về $1$. Gom các hướng ra $u_i$ thành cột của $U$, các hướng vào $v_i$ thành cột của $V$, xếp các $\sigma_i$ lên đường chéo của $\Sigma$:

[[21 formula]]
% công thức (giữ nguyên): G=U\Sigma V^\top\quad\longrightarrow\quad UV^\top
.cap Bỏ $\Sigma$ đi là đưa mọi giá trị kỳ dị về $1$.
[[/]]

Với $G$ ở trên, hướng vào và hướng ra trùng nhau, nên $UV^\top$ là ma trận đơn vị. Cả hai hướng được kéo đúng $1$ lần, mỗi hướng giữ $50\%$. Phép này gọi là **trực giao hóa**.

## OP4.4 | Tới $UV^\top$ mà không cần SVD

Tính SVD ở mọi bước thì quá chậm. May là ta chỉ cần đẩy mọi $\sigma$ về $1$. Hãy xem phép lặp này trên một con số:

[[25 formula]]
% công thức (giữ nguyên): x\;\leftarrow\;\tfrac32x-\tfrac12x^3
.cap Lấy $x$ cũ tính ra $x$ mới, rồi lặp lại.
[[/]]

Bắt đầu từ $0{,}5$: vòng đầu cho $0{,}75-0{,}0625=0{,}6875$. Tiếp tục, ta được $0{,}8688$, rồi $0{,}9753$, rồi $0{,}9991$. Tới $1$ thì nó đứng yên, vì $\tfrac32-\tfrac12=1$.

Đem sang ma trận, $x^3$ được thay bằng $XX^\top X$. Nhân ra, các $U$ và $V$ ở giữa triệt tiêu và còn lại $U\Sigma^3V^\top$: hướng giữ nguyên, chỉ $\sigma$ bị lũy thừa ba. Vậy công thức trên chạy cho **mọi** giá trị kỳ dị cùng lúc, chỉ bằng phép nhân ma trận. Đó là phép lặp Newton–Schulz. Trước khi lặp, ta chia $G$ cho chuẩn Frobenius để mọi $\sigma$ nằm trong khoảng từ $0$ tới $1$.

:::slow Thử trên ma trận dễ nhất
Lấy $X=\operatorname{diag}(0{,}5;\,1)$. Nhân ma trận đường chéo thì chỉ nhân từng số trên đường chéo, nên $XX^\top X=\operatorname{diag}(0{,}125;\,1)$. Một vòng lặp cho $\operatorname{diag}(0{,}6875;\,1)$: hai số chạy riêng, không số nào đụng tới số kia.

Ma trận bất kỳ cũng vậy, sau khi xoay. $U$ và $V$ là hai phép xoay hoặc lật, xoay đi rồi xoay về thì hết, tức $U^\top U=I$ và $V^\top V=I$.
:::

Chuẩn ấy ở đây là $3{,}0017$, nên hai giá trị kỳ dị thành $0{,}9994$ và $0{,}0333$. Gần $0$, mỗi vòng chỉ nhân số nhỏ với khoảng $1{,}5$, và phải 11 vòng nó mới vượt $0{,}99$. Bài viết về [Muon](https://kellerjordan.github.io/posts/muon/) của Keller Jordan dùng một đa thức dốc hơn ở gần $0$:

[[29 formula]]
% công thức (giữ nguyên): x\;\leftarrow\;3{,}4445\,x-4{,}7750\,x^3+2{,}0315\,x^5
.cap Gần $0$, mỗi vòng nhân $x$ với khoảng $3{,}4445$ thay vì $1{,}5$.
[[/]]

Qua 5 vòng, $0{,}0333$ thành $0{,}115$; $0{,}388$; $1{,}075$; $0{,}687$ rồi $1{,}129$. Số $0{,}9994$ thì kết thúc ở $0{,}697$. Chẳng số nào bằng đúng $1$, nhưng từ chênh nhau 30 lần, hai hướng còn chênh chưa tới 2 lần. Muon đổi độ chính xác lấy tốc độ.

## OP4.5 | Muon dùng ở đâu, và đã thấy được gì?

Một bước Muon gồm ba việc: cộng gradient vào momentum như ở [OP1](lesson:opt-dynamics), trực giao hóa momentum bằng Newton–Schulz, rồi trừ kết quả nhân với learning rate.

Nó chỉ dành cho **ma trận ẩn**, tức các ma trận trọng số nằm giữa mạng. Theo khuyến nghị của tác giả, AdamW vẫn lo bias, các vector khác, lớp đầu đổi mỗi từ thành một vector (embedding) và lớp cuối cho ra điểm số. Với vector, một cách hiểu là nó chỉ có một giá trị kỳ dị, chẳng có gì để cân lại.

Tác giả thấy cập nhật của SGD-momentum và Adam trên các ma trận này gần như có hạng thấp, và đoán rằng Muon có ích vì những hướng yếu cũng cần học. Đó là giả thuyết. Ở ví dụ của ta, $\sigma_2=0{,}1$ có thể là tín hiệu hiếm, cũng có thể chỉ là nhiễu của mini-batch, và Muon khuếch đại cả hai như nhau. Bạn thử nghĩ một thí nghiệm để phân biệt.

Bài viết ấy báo cáo kỷ lục tốc độ trên những bài toán nhỏ, và lúc đó còn để ngỏ chuyện fine-tune và RL. Sau đó [Muon is Scalable for LLM Training](https://arxiv.org/abs/2502.16982) thêm weight decay, chỉnh độ dài bước cho từng tham số, và báo cáo hiệu quả tính toán gấp khoảng 2 lần AdamW trong thiết lập của họ.

[[36 anim]]
% scene=op4ns id=anim-op-beyond-adam-2
[[/]]

## OP4.6 | Ba optimizer, ba cái thước

Trong mọi bước **dài bằng 1**, bước nào làm loss giảm nhiều nhất? Đáp án tùy cái thước đo độ dài. Theo xấp xỉ bậc nhất ở OP1.1, khi đi ngược dấu gradient, mức giảm là tổng các tích giữa từng ô của hai bên.

- **Thước $\ell_2$** là độ dài thông thường, căn của tổng bình phương. Bước tốt nhất nằm dọc theo gradient. Đó là SGD.
- **Thước $\ell_\infty$** chỉ nhìn tham số bị dịch xa nhất, nên tham số nào cũng nên đi hết mức, miễn đúng chiều. Đó là signSGD.
- **Thước phổ** đo giá trị kỳ dị lớn nhất, nên hướng nào cũng nên được kéo hết mức. Đó là $UV^\top$ của Muon.

Kiểm tra với $G$. Theo thước $\ell_2$, ba bước (dọc gradient, dấu từng ô, trực giao hóa) làm loss giảm $3{,}002$; $3{,}000$; $2{,}192$. Theo thước $\ell_\infty$: $5{,}813$; $6{,}000$; $3{,}100$. Theo thước phổ: $3{,}003$; $3{,}000$; $3{,}100$. Mỗi bước thắng ở đúng cái thước của nó.

Bài [Old Optimizer, New Norm](https://arxiv.org/abs/2409.20325) cho thấy: tắt các trung bình trượt đi thì Adam và vài optimizer khác cũng là "xuống dốc nhanh nhất" theo một thước nào đó. Tác giả đề xuất mỗi loại lớp một thước riêng. Lớp nào hợp thước nào vẫn là câu hỏi mở.

:::far Còn một cái thước nữa: đo bằng hành vi
Cả ba thước trên đo quãng đường của trọng số. Với một mô hình cho ra xác suất, bạn có thể đo thứ khác: câu trả lời của nó đổi bao nhiêu, tính bằng KL. [KL2](lesson:kl-trust-geometry) giải lại đúng bài toán "bước nào tốt nhất trong ngân sách" với cái thước ấy và ra natural gradient. Khi học tới RL, bạn sẽ thấy TRPO dựa trên ý này.
:::

## OP4.7 | Bỏ lịch learning rate được không?

Ở F4.6 và [OP3](lesson:opt-training-step), learning rate giảm dần theo tổng số bước $T$, nên phải chọn $T$ từ đầu. Ta giảm vì gần đáy, gradient thật rất nhỏ còn nhiễu thì vẫn thế, bước dài sẽ lắc mãi.

Cách khác để dập lắc là lấy trung bình các điểm đã đi qua, cho nhiễu bù nhau như trung bình Monte Carlo ở [F1](lesson:g1-prob). Schedule-free để $z$ đi từng bước, $x$ là trung bình của các $z$, và đo gradient ở điểm $y$ nằm giữa:

[[45 formula]]
% công thức (giữ nguyên): y=(1-\beta)z+\beta x,\qquad z\leftarrow z-\gamma\,\nabla L(y),\qquad x\leftarrow x+\frac{z-x}{t+1}
.cap $\gamma$ là learning rate giữ nguyên, $t$ là số bước đã đi.
[[/]]

Lab thử trên cái bát đồ chơi $\theta^2/2$ với gradient nhiễu, learning rate $0{,}1$, trung bình 300 seed:

- SGD giữ nguyên learning rate: loss $0{,}0241$ ở bước 300, $0{,}0246$ ở bước 1.000. Nó kẹt lại vì nhiễu.
- SGD có lịch giảm về 0 tại bước 1.000: đạt $0{,}0024$ ở cuối, nhưng nếu phải dừng ở bước 300 thì là $0{,}0167$.
- Schedule-free: $0{,}0069$ ở bước 300, $0{,}0027$ ở bước 1.000. Thua lịch chọn đúng $T$ một chút, bù lại dừng sớm vẫn ổn.

Trên bài toán thật, [The Road Less Scheduled](https://arxiv.org/abs/2405.15682) báo cáo kết quả sánh được với các lịch tốt. [Mã nguồn của tác giả](https://github.com/facebookresearch/schedule_free) nhắc rằng vẫn phải dò learning rate và nên có warmup. Khi đánh giá hay lưu mô hình, phải lấy $x$, nếu không bạn đang chấm một mô hình khác. [MT3](lesson:mt-continuation-retention) sẽ gặp lại phép trung bình trọng số.

## OP4.8 | Thử optimizer mới sao cho công bằng?

Schedule-free có hơn SGD kèm lịch không? Lab cho cả hai 300 bước trên cái bát ở trên, và đặt lịch của SGD đúng 300 bước.

- Cùng learning rate $0{,}01$: schedule-free thắng, $0{,}0641$ so với $0{,}2195$.
- Cùng learning rate $0{,}03$: SGD thắng, $0{,}0027$ so với $0{,}0288$.
- Dò riêng trong năm mức: SGD tốt nhất ở $0{,}03$ với $0{,}0027$, schedule-free tốt nhất ở $0{,}1$ với $0{,}0069$.

"Cùng learning rate" nghe công bằng, vậy mà nó cho phép bạn chọn trước người thắng. Hãy so hai cấu hình tốt nhất, mỗi bên được dò với cùng số lần thử.

SGD tốt hơn về trung bình, vậy mà schedule-free vẫn thắng ở 99 trên 300 seed. Chỉ chạy một lần, bạn có khoảng một phần ba khả năng kết luận ngược. Hãy chạy nhiều seed rồi so theo cặp như ở [ST2](lesson:st-testing-bootstrap).

Hai bên cũng phải cùng số token. Hãy ghi cả thời gian thật, vì mỗi bước Muon tốn thêm vài phép nhân ma trận. Theo bài viết về Muon, lỗi hay gặp trong các bài báo optimizer là mốc AdamW được dò quá sơ sài. Lần tới đọc "nhanh gấp đôi AdamW", hãy tìm xem AdamW được dò mấy lần.

[[56 code]]
% code (giữ nguyên, rút gọn):
% """Sau AdamW: lấy dấu (Lion), lấy dấu của giá trị kỳ dị (Muon), bỏ lịch (schedule-free). Mọi thứ là mô hình đồ chơi."""
% from math import sqrt
% import random
% 
% # 1. Adam với gradient ổn định: bước đi gần bằng learning rate, bất kể gradient to hay nhỏ
% eta = 0.001
% for g in (50.0, 0.002):
%     m = v = 0.0
%     for t in range(1, 4):
%         m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g
%         step = eta * (m / (1 - 0.9 ** t)) / (sqrt(v / (1 - 0.999 ** t)) + 1e-8)
%     print(f"gradient {g:g}: SGD đi {eta * g:.6f}, Adam đi {step:.6f}")
% print(f"SGD: bước này dài gấp bước kia {50 / 0.002:,.0f} lần".replace(",", "."))
% 
% # 2. Lion so với Adam: gradient giữ dấu, gradient đổi dấu, gradient nhiễu
% def adam_ratio(grads, b1=0.9, b2=0.999):
%     m = v = 0.0; out = []
%     for t, g in enumerate(grads, 1):
%         m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
%         out.append((m / (1 - b1 ** t)) / sqrt(v / (1 - b2 ** t)))
%     return out
% 
% def lion_ratio(grads, b1=0.9, b2=0.99):
%     m = 0.0; out = []
%     for g in grads:
%         c = b1 * m + (1 - b1) * g                     # nội suy giữa bộ nhớ và gradient mới
%         out.append((c > 0) - (c < 0)); m = b2 * m + (1 - b2) * g
%     return out
% 
% mean_abs = lambda xs: sum(abs(x) for x in xs[-200:]) / 200
% steady, flip = [1.0] * 2000, [(-1.0) ** t for t in range(2000)]
% rng = random.Random(0); noisy = [0.1 + rng.gauss(0, 1) for _ in range(2000)]
% for name, gs in (("giữ dấu", steady), ("đổi dấu mỗi bước", flip), ("tín hiệu 0,1 + nhiễu 1", noisy)):
%     a, l = mean_abs(adam_ratio(gs)), mean_abs(lion_ratio(gs))
%     print(f"{name:22}: |bước|/η của Adam {a:.3f}, của Lion {l:.3f}, Lion dài gấp {l / a:.1f} lần")
% print("bộ nhớ trạng thái cho mỗi tham số (fp32): Adam 2 số = 8 byte, Lion 1 số = 4 byte")
% print(f"một lớp 1.000.000 tham số: bước Lion dài η × √d = η × {sqrt(1_000_000):.0f} theo chuẩn ℓ2")
% 
% # 3. Ma trận 2 × 2 có giá trị kỳ dị 3 và 0,1: ba cách cập nhật
% mul = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
% tr = lambda A: [[A[j][i] for j in range(2)] for i in range(2)]
% apply = lambda A, x: [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]]
% fro = lambda A: sqrt(sum(a * a for row in A for a in row))
% def singular(A):
%     B = mul(tr(A), A); t, d = B[0][0] + B[1][1], B[0][0] * B[1][1] - B[0][1] * B[1][0]
.title OP4 · Ba cách lấy dấu và một cuộc so công bằng
.prompt Lab tính lại mọi con số trong bài: bước của Adam và Lion, ba bản cập nhật của $G$, các vòng Newton–Schulz, bảng ba cái thước và cuộc so trên cái bát $\theta^2/2$. Trước khi chạy, hãy đoán: đổi giá trị kỳ dị nhỏ từ $0{,}1$ thành $0{,}01$ thì phép lặp bậc ba cần thêm khoảng mấy vòng?
.explain Đổi $0{,}1$ thành $0{,}01$ thì cần 16 vòng thay cho 11: gần $0$, mỗi vòng chỉ nhân với khoảng $1{,}5$. Rồi nhìn hai chỗ. Ở bảng ba cái thước, số lớn nhất của mỗi cột nằm ở đúng optimizer của cột ấy. Ở phần cuối, năm mức learning rate cho thấy đổi mức chung là đổi luôn người thắng. Mọi dữ liệu là đồ chơi tự đặt, nên đừng đọc nó như bằng chứng rằng SGD hơn schedule-free khi huấn luyện mạng thật.
[[/]]

[[57 conceptlab]]
% model=lowrank id=clab-op-beyond-adam
.lens Để số hướng giữ lại là 1 rồi kéo giá trị kỳ dị thứ hai từ 1 lên 4. Khi các giá trị kỳ dị gần bằng nhau như sau một bước Muon, bỏ bớt hướng tốn kém tới đâu?
[[/]]

[[58 summary]]
.items
- Khi gradient ổn định, bước của Adam gần bằng learning rate nhân với dấu. Lion lấy dấu thật sự, chỉ cần một bộ nhớ, và cần learning rate nhỏ hơn.
- Với ma trận, lấy dấu đúng nghĩa là đưa mọi giá trị kỳ dị về $1$, tức thay $G$ bằng $UV^\top$. Lấy dấu từng ô có thể xóa luôn hướng yếu.
- Newton–Schulz đẩy các giá trị kỳ dị về gần $1$ chỉ bằng phép nhân ma trận. Muon dùng nó cho ma trận ẩn, phần còn lại vẫn để AdamW.
- SGD, signSGD và Muon đều là bước xuống dốc nhanh nhất, mỗi cái theo một thước đo độ dài riêng.
- Schedule-free thay lịch giảm learning rate bằng trung bình các điểm đã đi qua. Muốn so hai optimizer thì phải dò riêng từng cái và chạy nhiều seed.
[[/]]

[[59 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[60 quiz]]
.qs
Q: Hai tham số nhận gradient không đổi là $0{,}03$ và $-30$. Adam chạy với learning rate $0{,}001$ và $\varepsilon$ rất nhỏ. Mỗi bước chúng dịch bao xa?
A) $0{,}00003$ và $0{,}03$
*B) $0{,}001$ và $0{,}001$
C) $0{,}001$ và $1$
D) $0{,}00003$ và $0{,}001$
>A) Bạn đã nhân learning rate với gradient. Đó là bước của SGD, còn Adam chia mất độ lớn ấy.
>C) Bạn vẫn giữ tỉ lệ 1.000 lần giữa hai gradient. Adam chia mỗi gradient cho độ lớn của chính nó, nên tỉ lệ ấy không còn.
>D) Bạn cho tham số đầu đi theo SGD và tham số sau đi theo Adam. Phép chia của Adam áp dụng cho mọi tham số, cả khi gradient nhỏ.
E: Gradient giữ nguyên thì $\hat m/\sqrt{\hat v}$ bằng $g/|g|$, tức $+1$ và $-1$. Hai tham số đi ngược chiều nhau nhưng cùng dài $0{,}001$.
S: OP4.1

Q: Một bản cập nhật có hai giá trị kỳ dị $5$ và $0{,}2$. Thay nó bằng $UV^\top$. Tính theo tổng bình phương, phần của hướng yếu đổi thế nào?
A) Từ $3{,}8\%$ lên $20\%$
B) Giữ nguyên $0{,}16\%$
C) Từ $0{,}16\%$ xuống $0\%$
*D) Từ $0{,}16\%$ lên $50\%$
>A) $3{,}8\%$ là $0{,}2/5{,}2$: bạn quên bình phương. Và khi cả hai giá trị kỳ dị bằng $1$, phần của hướng yếu không thể chỉ là $20\%$.
>B) Tỉ lệ chỉ giữ nguyên khi nhân cả ma trận với một số. Ở đây $5$ co lại còn $0{,}2$ thì phóng lên, cả hai cùng về $1$.
>C) Mất hẳn hướng yếu là chuyện của lấy dấu từng ô trong ví dụ của bài. $UV^\top$ đưa giá trị kỳ dị nhỏ lên $1$.
E: Trước: $0{,}04/25{,}04\approx0{,}16\%$. Sau: cả hai giá trị kỳ dị bằng $1$, nên mỗi hướng giữ một nửa.
S: OP4.3

Q: Chạy một vòng $x\leftarrow1{,}5x-0{,}5x^3$ từ $x=0{,}8$. Kết quả là bao nhiêu?
*A) $0{,}944$
B) $1{,}456$
C) $1{,}200$
D) $0{,}688$
>B) Bạn đã cộng $0{,}256$ thay vì trừ. Số hạng bậc ba có nhiệm vụ hãm lại, để $x$ không vọt qua $1$.
>C) Bạn mới tính $1{,}5\times0{,}8$. Còn phải trừ $0{,}5\times0{,}8^3$.
>D) Đó là kết quả khi bắt đầu từ $0{,}5$, ví dụ trong bài. Ở đây $x=0{,}8$.
E: $1{,}5\times0{,}8=1{,}2$ và $0{,}5\times0{,}512=0{,}256$, nên kết quả là $1{,}2-0{,}256=0{,}944$. Chỉ một vòng, $0{,}8$ đã tới rất gần $1$.
S: OP4.4

Q: Gradient là $(4;\,-3)$. Bạn được chọn một bước mà không tham số nào dịch quá $1$. Theo xấp xỉ bậc nhất, loss giảm nhiều nhất bao nhiêu?
A) $5$
B) $4$
*C) $7$
D) $1$
>A) $5$ là mức tốt nhất khi tổng bình phương của bước không quá $1$. Đề giới hạn riêng từng tham số, nên cả hai được đi hết mức.
>B) Bạn chỉ cho tham số thứ nhất đi. Tham số thứ hai cũng được dịch $1$ và góp thêm $3$.
>D) Bạn đã lấy $4-3$, tức cho cả hai đi cùng một chiều. Gradient của tham số thứ hai âm, nên nó phải đi chiều ngược lại.
E: Giới hạn này là thước $\ell_\infty$, nên cả hai tham số cùng đi hết mức, đúng chiều: $4+3=7$. Đây là bước của signSGD.
S: OP4.6

Q: Bạn huấn luyện bằng schedule-free, loss huấn luyện ổn. Lúc đánh giá bạn dùng ngay trọng số đang nằm trong mô hình, và điểm kém hơn hẳn mong đợi. Nên nghi điều gì trước?
A) Learning rate chưa được giảm về $0$ trước khi đánh giá
*B) Chưa chuyển sang điểm trung bình $x$ lúc đánh giá
C) Tổng số bước $T$ đã khai báo sai ngay từ đầu
D) Trạng thái momentum bị xóa trước khi đánh giá
>A) Giảm về $0$ là việc của lịch. Schedule-free giữ nguyên learning rate, và phép trung bình lo phần dập nhiễu.
>C) Schedule-free không hỏi $T$. Trong ba công thức cập nhật chỉ có $t$, số bước đã đi.
>D) Đánh giá chỉ chạy mô hình với trọng số đang có, không dùng trạng thái của optimizer. Vấn đề là bộ trọng số nào đang được đem chấm.
E: Schedule-free đo gradient ở $y$, nhưng mô hình đem dùng là $x$, trung bình của các $z$. Chấm điểm ở $y$ là chấm một mô hình khác.
S: OP4.7

Q: Nhóm bạn dò 20 mức learning rate cho optimizer mới, còn AdamW dùng số chép từ một bài báo khác. Kết quả sau một seed: optimizer mới hơn $0{,}3$ điểm. Việc nào nên làm trước khi kết luận?
A) Cho cả hai dùng chung learning rate vừa dò được
B) Tăng số câu trong tập kiểm tra lên gấp mười
C) Huấn luyện thêm bước cho riêng optimizer mới
*D) Dò AdamW 20 mức, rồi chạy cả hai với nhiều seed
>A) Mức ấy được chọn cho optimizer mới, nên AdamW càng thiệt. Trong lab, chỉ đổi mức dùng chung là người thắng đổi theo.
>B) Thêm câu kiểm tra làm điểm của lần chạy này chính xác hơn. Nó không cho biết một seed khác sẽ ra sao, cũng không bù phần dò còn thiếu.
>C) Cho một bên thêm ngân sách thì cuộc so càng lệch. Hai bên cần cùng số bước và cùng công dò.
E: Hai bên phải được dò như nhau, vì một mức learning rate mang nghĩa khác nhau ở mỗi thuật toán. Sau đó cần nhiều seed: trong lab, bên kém hơn về trung bình vẫn thắng ở 99 trên 300 lần chạy.
S: OP4.8
[[/]]
