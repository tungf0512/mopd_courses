@lesson in-probes | IN1 | Probe: Đọc Một Khái Niệm Từ Activation
@sig meaning.h3.p.p.formula.p.anim.h3.p.ul.p.p.formula.p.p.h3.p.formula.p.p.h3.p.p.p.h3.p.p.formula.p.anim.h3.p.p.p.h3.p.p.ul.p.p.h3.p.p.p.code.conceptlab.summary.reflist.quiz
@title
Probe: đọc một khái niệm từ activation
@short
Probe và logit lens
@lede
Một probe đọc đúng 100% khái niệm bạn tìm. Đổi sang nhãn bốc thăm ngẫu nhiên, nó vẫn đúng 99%. Vậy con số đầu tiên nói về mô hình, hay chỉ nói về trí nhớ của probe?
@studio
- Giải thích cho một người bạn vì sao probe đúng 100% vẫn có thể chẳng cho biết gì về mô hình. Dùng chuyện nhãn bốc thăm.
- Đổi câu $D$ thành $(2;\,2)$, giữ $A$, $B$, $C$. Tính lại hai trung bình, hướng $w$, ngưỡng ở giữa và số câu probe xếp đúng. Có hướng nào khác tách được cả bốn không?
- Bạn muốn biết một mô hình có nhận ra câu hỏi đang gài bẫy không. Viết kế hoạch: gán nhãn thế nào, chia dữ liệu ra sao để cùng một từ không giúp probe, bài đối chứng là gì, và kết quả nào khiến bạn bỏ giả thuyết.
@body

[[0 meaning]]
.why Khi ai đó nói "mô hình có biết điều này ở bên trong", bằng chứng thường là một probe. Bài này cho bạn cách tự dựng probe, và cách nhận ra lúc điểm cao của nó chẳng nói gì về mô hình cả.
.learn
- Tính tay một probe tuyến tính: tìm hướng, chiếu, đặt ngưỡng, đếm số câu đúng.
- Dựng bài đối chứng và dùng selectivity để biết điểm cao đến từ mô hình hay từ probe.
- Đọc kết quả probe theo lớp và logit lens mà không nói quá điều chúng chứng minh.
.pre F7 về residual stream, B1 về tích vô hướng, N1 về hồi quy logistic, B3 về học vẹt.
.next IN2 tìm các hướng mà không cần nhãn; IN3 sửa activation theo hướng đã tìm để kiểm tra mô hình có dùng nó không.
[[/]]

## IN1.1 | Câu trả lời sai, còn bên trong thì sao?

Bạn hỏi một mô hình thủ đô của Úc, nó đáp Sydney. Đầu ra chỉ có vậy. Nhưng trước khi viết chữ ấy, mô hình đã tính hàng nghìn con số ở mỗi lớp. Biết đâu trong đó có dấu hiệu cho thấy câu này sai, chỉ là nó không lọt ra ngoài. Muốn biết, ta phải đọc các con số ở giữa.

Chỗ tiện nhất để đọc thì [F7](lesson:g1-block) đã chỉ ra: cuốn sổ chuyền tay tên là **residual stream**. Mỗi token có một vector, lớp nào cũng đọc vector ấy rồi cộng thêm phần của mình. [TF3](lesson:tf-block-geometry) viết việc này là $h'=h+F(N(h))$. Cộng dồn từ đầu tới lớp thứ $L$, ta được

[[4 formula]]
% công thức (giữ nguyên): h_L=h_0+\sum_{\ell=1}^{L}\Delta_\ell
.cap Vector ở lớp $L$ là embedding ban đầu cộng với mọi thứ các lớp trước đã ghi vào.
[[/]]

trong đó $h_0$ là embedding của token, còn $\Delta_\ell$ là phần lớp $\ell$ ghi thêm. Vector $h$ ở một lớp gọi là **activation** của lớp đó. Vì các lớp chỉ cộng vào cùng một chỗ, thứ được ghi sớm có thể còn nằm lại tới tận lớp cuối.

Người ta đọc activation bằng một bộ phân loại nhỏ gọi là **probe**. Hình dưới cho bạn xem trước kết cục của cả bài: probe được chấm hai lần, một lần với nhãn thật, một lần với nhãn bốc thăm.

[[6 anim]]
% scene=in1layers id=anim-in-probes-1
.lens Đừng nhìn riêng điểm với nhãn thật. Nhìn phần xanh lá ở giữa, đó là phần điểm mà trí nhớ của probe không giải thích được. IN1.5 sẽ gọi tên phần ấy.
[[/]]

## IN1.2 | Bốn câu, bốn điểm, một hướng

Ta thu nhỏ bài toán cho vừa tờ giấy. Giả sử activation chỉ có hai số. Bạn cho mô hình đọc hai câu đúng ($A$, $B$) và hai câu sai ($C$, $D$), rồi ghi lại activation ở token cuối. Đây là số tự đặt, không phải số đo:

- câu đúng: $A=(3;\,1)$, $B=(1;\,3)$;
- câu sai: $C=(2;\,0)$, $D=(0;\,2)$.

Thử đọc riêng số thứ nhất. Người ta hay gọi một tọa độ như vậy là một neuron. Hai câu đúng cho 3 và 1, hai câu sai cho 2 và 0. Chúng xen kẽ nhau, nên đặt ngưỡng ở đâu cũng chỉ đúng tối đa 3 trên 4. Neuron thứ hai cũng vậy.

Giờ đọc cả hai cùng lúc. Trung bình của nhóm đúng là $(2;\,2)$, của nhóm sai là $(1;\,1)$. Mũi tên nối từ nhóm sai sang nhóm đúng là $w=(1;\,1)$. Lấy tích vô hướng của $w$ với từng điểm:

[[12 formula]]
% công thức (giữ nguyên): w\cdot A=3+1=4,\quad w\cdot B=1+3=4,\quad w\cdot C=2+0=2,\quad w\cdot D=0+2=2
.cap Hai câu đúng cùng được 4 điểm, hai câu sai cùng được 2 điểm.
[[/]]

Đặt ngưỡng ở giữa, bằng 3, là tách đúng cả bốn câu. Khái niệm "câu đúng" không nằm ở neuron nào, nó nằm dọc theo **một hướng**.

Bạn đã gặp cả hai mảnh ghép này. Tích vô hướng đo hai vector cùng chiều tới đâu ở [B1](lesson:b-linalg). Còn việc ép một điểm xuống một đường thẳng là phép chiếu ở [LA2](lesson:la-projection): chiếu xuống đường đi theo $w$, hai câu đúng rơi trùng vào một chỗ, hai câu sai rơi trùng vào chỗ khác.

## IN1.3 | Probe là một bài hồi quy logistic

Với bốn điểm thì vẽ tay được. Với vài nghìn câu và vài nghìn chiều, ta để máy tìm hướng. Probe tuyến tính là một bộ phân loại đặt lên activation của một mô hình đã đóng băng:

[[17 formula]]
% công thức (giữ nguyên): p(\text{đúng}\mid h)=\sigma(w\cdot h+b)
.cap Chấm điểm $h$ theo hướng $w$, cộng một số $b$ để dời ngưỡng, rồi ép kết quả vào khoảng từ 0 tới 1.
[[/]]

Đây là hồi quy logistic ở [N1](lesson:n-ml), giữ nguyên cả loss và gradient, chỉ thay đầu vào bằng $h$. Mô hình lớn không đổi một tham số nào. Alain và Bengio đề xuất cách làm này năm 2016 cho mạng xử lý ảnh, và gọi các bộ phân loại nhỏ ấy là linear classifier probes.

Quy trình có bốn bước: chọn khái niệm và gán nhãn cho các câu, chạy mô hình để lưu activation ở một lớp, huấn luyện probe trên một phần câu, rồi chấm trên phần còn lại. Bước cuối là bài thi thật của [B3](lesson:b-general). Mục sau cho thấy bỏ nó đi thì chuyện gì xảy ra.

## IN1.4 | Probe giỏi hay mô hình giỏi?

Giữ nguyên bốn điểm $A$, $B$, $C$, $D$, nhưng lần này tung đồng xu để gán nhãn. Có $2^4=16$ cách gán. Nhãn bây giờ không còn nghĩa gì, vậy mà một đường thẳng vẫn tách đúng trọn vẹn 14 cách. Hai cách không tách được là khi hai điểm chéo nhau cùng nhãn: $A$ với $D$ một bên, $B$ với $C$ một bên.

Gọi hai số của activation là $x$ và $y$, rồi cho probe thêm một tham số nhân với $x^2-y^2$. Bây giờ nó khớp cả 16. Với cách gán khó nhất, công thức $x^2-y^2-3x+3y$ cho $A$ và $D$ điểm $2$, cho $B$ và $C$ điểm $-2$.

Vậy "đúng 4 trên 4" gần như chẳng nói gì về mô hình. Probe đủ sức tự học thuộc nhãn.

Nhiều người nghĩ chuyện này chỉ xảy ra với probe phức tạp, còn probe tuyến tính thì an toàn. Nghĩ vậy cũng dễ hiểu, vì trên giấy một đường thẳng trông rất cứng. Nhưng số chiều làm nó mềm đi. Lab lấy 48 điểm ngẫu nhiên trong 64 chiều, gán nhãn bằng đồng xu. Probe tuyến tính đúng 100% trên 48 điểm ấy, và 48% trên điểm mới. Activation của LLM có hàng nghìn chiều, nên vài trăm câu có nhãn là quá ít để tin vào điểm huấn luyện.

## IN1.5 | Bài đối chứng và selectivity

Chấm trên điểm mới vẫn chưa đủ. Cùng một từ thường xuất hiện ở cả hai phần dữ liệu. Probe có thể nhớ "từ này nhãn 1, từ kia nhãn 0" và vẫn đạt điểm cao trên câu mới.

Hewitt và Liang (2019) đề nghị một phép thử gọn: **bài đối chứng** (control task). Với mỗi loại từ, bốc một nhãn ngẫu nhiên rồi giữ cố định. Nhãn này không có trong ngôn ngữ, nên mô hình không thể đã học nó. Probe nào làm tốt bài đối chứng thì làm được nhờ trí nhớ của chính nó. Hiệu của hai điểm gọi là **selectivity**:

[[27 formula]]
% công thức (giữ nguyên): \text{selectivity}=\text{acc}_{\text{nhãn thật}}-\text{acc}_{\text{nhãn đối chứng}}
.cap Lấy độ chính xác với nhãn thật trừ độ chính xác với nhãn bốc thăm. Đây chính là cột xanh lá ở hình đầu bài.
[[/]]

:::slow Học thuộc từ thì trông ra sao?
Giả sử bốc thăm được: "mèo" nhãn 1, "bàn" nhãn 0, "chạy" nhãn 1. Probe thấy "mèo" vài lần lúc học và ghi nhớ activation của nó. Lúc thi, "mèo" lại xuất hiện trong một câu khác, activation gần như cũ, thế là probe đáp 1 và được điểm. Nó đúng trên câu mới mà chẳng cần hiểu gì, vì nhãn vốn là bốc thăm. Nhãn thật cũng có thể được "học" đúng theo lối ấy, nên phải trừ phần này đi.
:::

Lab dựng một mô hình đồ chơi có 20 loại từ, activation 6 chiều, sáu lớp đánh số từ 0 tới 5, khái niệm được ghi đậm dần. Ở lớp 4, probe tuyến tính đạt 100% với nhãn thật và 68,5% với nhãn đối chứng, selectivity 31,5 điểm. Probe thứ hai trả lời bằng nhãn của điểm gần nhất nó từng thấy. Nó cũng đạt 100% với nhãn thật, nhưng đạt luôn 99,4% với nhãn đối chứng. Selectivity còn 0,6 điểm, nên con số 100% của nó không cho bạn biết gì về mô hình.

:::far Cùng một kiểu trừ ở bài trước
[SI7](lesson:rsi-audit) cũng gặp một con số trộn hai nguồn. Điểm tăng từ 20 lên 48, nghe như người cải tiến rất giỏi. Cho người mới và người cũ cùng xuất phát thì người mới chỉ hơn 1 điểm. Cách gỡ giống hệt: dựng một lần chạy chỉ khác đúng thứ muốn đo, rồi lấy hiệu. Thử thuốc với giả dược cũng vậy. Mỗi khi thấy một điểm số đứng một mình, bạn hãy hỏi nó nên được trừ đi cái gì.
:::

## IN1.6 | Đi qua từng lớp

Huấn luyện một probe riêng cho mỗi lớp, ta thấy được khái niệm hiện ra ở đâu. Trong mô hình đồ chơi, probe tuyến tính đi từ 70,6% ở lớp 0, qua 81,3%, 92,5%, 98,8%, rồi 100% ở hai lớp cuối. Bài đối chứng thì quanh 68% đến 72% ở mọi lớp.

Để ý lớp 0. Ta dựng nó hoàn toàn không có khái niệm, vậy mà probe vẫn đúng 70,6%. Nếu chỉ nhìn con số ấy, bạn dễ viết rằng khái niệm đã xuất hiện từ embedding. Đặt cạnh bài đối chứng 69,6% thì thấy nó chỉ hơn 1 điểm.

Có một chỗ đáng nghĩ lâu hơn. Theo [IT2](lesson:it-dependence), xử lý dữ liệu không tạo thêm thông tin, nên activation của cả câu ở lớp 5 không thể biết nhiều hơn chính câu ấy ở đầu vào. Trong lab, loại từ cho biết trọn 1 bit về nhãn thật, và cũng trọn 1 bit về nhãn đối chứng. Thông tin tương hỗ không phân biệt được hai bài. Thứ mà đường cong đi lên kia đo được là thông tin **dễ lấy ra** tới đâu với một bộ đọc đơn giản. Bộ đọc nên đơn giản tới mức nào thì vẫn còn tranh luận, và bài tổng quan của Belinkov bàn kỹ chuyện này.

## IN1.7 | Logit lens: xem dự đoán thành hình

Có một bộ đọc không cần huấn luyện. Lớp cuối biến $h$ thành logit bằng cách nhân với ma trận đầu ra: mỗi token có một vector riêng, tích vô hướng càng lớn thì logit càng cao. Vì mọi lớp ghi vào cùng một dòng, ta thử đem ma trận ấy áp sớm vào $h$ ở giữa chừng. Đó là **logit lens**, do nostalgebraist giới thiệu năm 2020 trên GPT-2.

Lấy ví dụ đồ chơi với câu "Thủ đô của Việt Nam là" và ba token: "Hà Nội" có vector $(2;\,0)$, "Huế" có $(0;\,2)$, "là" có $(-1;\,-1)$. Ba lớp lần lượt ghi $(0{,}2;\,0{,}4)$, $(0{,}4;\,0{,}6)$ và $(1{,}2;\,0)$.

- Sau lớp 1, $h=(0{,}2;\,0{,}4)$, ba logit là $0{,}4$; $0{,}8$; $-0{,}6$. Softmax cho Hà Nội 35%, Huế 52%.
- Sau lớp 2, $h=(0{,}6;\,1{,}0)$. Huế lên 68%, Hà Nội còn 30%.
- Sau lớp 3, $h=(1{,}8;\,1{,}0)$. Hà Nội vọt lên 83%, Huế còn 17%.

Nhìn đầu ra, bạn chỉ thấy câu trả lời đúng. Nhìn qua các lớp, bạn thấy mô hình nghiêng về Huế suốt hai lớp đầu.

[[29 anim]]
% scene=in1lens id=anim-in-probes-2
.lens Chấm xanh là activation, mỗi lớp đẩy nó đi một đoạn. Xem lớp 3 lật dự đoán ra sao, rồi thử tắt lớp ấy.
[[/]]

Cách này giả định các lớp giữa đã nói cùng "thứ tiếng" với lớp cuối, và điều đó không phải lúc nào cũng đúng. Belrose và cộng sự nhận xét logit lens hay cho kết quả chập chờn. Họ học thêm cho mỗi lớp một phép biến đổi affine, tức một ma trận và một vector cộng, trước khi chiếu ra từ vựng, rồi gọi nó là tuned lens. Nhưng đã học thêm thì câu hỏi cũ quay lại: phần nào do mô hình, phần nào do bộ đọc?

## IN1.8 | Có mặt chưa có nghĩa là được dùng

Quay về bốn điểm. Giả sử phần sau của mô hình chỉ đọc activation theo hướng $(1;\,-1)$. Với $A$ nó đọc được $3-1=2$. Giờ ta dời $A$ đi $(-1;\,-1)$, thành $(2;\,0)$, trùng khít với $C$. Điểm của probe rơi từ 4 xuống 2, nó đổi ý từ "đúng" sang "sai". Còn mô hình vẫn đọc được $2-0=2$, không khác gì trước.

Probe đạt 4 trên 4, và khái niệm thật sự nằm trong activation. Nhưng mô hình này không hề dùng nó. Một probe tốt cho phép bạn viết "thông tin này đọc ra được ở lớp 4", chưa cho phép viết "mô hình dựa vào thông tin này". Đây cũng là lời nhắc ở IT2: phụ thuộc không vẽ ra mũi tên nhân quả.

Muốn có mũi tên, phải làm đúng việc vừa rồi trên mô hình thật: sửa activation, giữ nguyên mọi thứ khác, rồi xem câu trả lời có đổi không. [IN3](lesson:in-interventions) làm việc đó.

[[44 code]]
.title IN1 · Bốn điểm, bài đối chứng, probe theo lớp và logit lens
.prompt Trước khi chạy, hãy đoán: với nhãn bốc thăm, probe nhớ từng từ sẽ đạt bao nhiêu ở lớp 0, nơi chưa hề có khái niệm? Chạy xong, tìm bảng ở phần 3 và so cột selectivity của hai loại probe.
.explain Phần 1, 2 và 6 in lại các phép tính trên bốn điểm. Phần 3 là bảng theo lớp: probe tuyến tính có selectivity tăng từ 1,0 lên 31,5 điểm ở lớp 4, còn probe nhớ từng từ chỉ quanh 0. Phần 5 là ba bước của logit lens. Phần 7 là 48 điểm trong 64 chiều. Tất cả là mô hình đồ chơi, không phải số đo trên một LLM.
[[/]]

[[45 conceptlab]]
% model=projection id=clab-in-probes
.lens Coi vector đang quay là activation, còn đường thẳng là hướng của probe. Quay tới chỗ hình chiếu bằng 0: ở đó probe không đọc được gì, dù activation vẫn dài đúng 1.
[[/]]

[[46 summary]]
.items
- Một khái niệm có thể nằm dọc theo một hướng của activation dù không neuron nào mang riêng nó.
- Probe tuyến tính là hồi quy logistic trên activation của một mô hình đã đóng băng.
- Điểm probe chỉ có nghĩa khi đặt cạnh bài đối chứng: hiệu giữa hai điểm là selectivity.
- Logit lens chiếu activation giữa chừng ra từ vựng để xem dự đoán thành hình qua các lớp.
- Đọc ra được một thông tin chưa có nghĩa là mô hình dùng nó. Muốn biết, phải can thiệp.
[[/]]

[[47 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[48 quiz]]
.qs
Q: Probe có hướng $w=(1;\,1)$ và ngưỡng 3, lớn hơn ngưỡng thì báo "đúng". Activation mới là $(2{,}5;\,0{,}8)$. Probe báo gì?
A) Báo "sai", vì số thứ hai nhỏ hơn 1
*B) Báo "đúng", vì điểm số là $3{,}3$
C) Báo "sai", vì điểm số là $1{,}7$
D) Báo "đúng", vì $2{,}5$ lớn hơn $0{,}8$
>A) Bạn đang xét riêng một tọa độ. Probe chỉ nhìn tổng theo hướng $w$, nên số nhỏ có thể được số lớn bù lại.
>C) Bạn đã lấy hiệu $2{,}5-0{,}8$. Cả hai thành phần của $w$ đều là $+1$, nên phải cộng.
>D) Kết luận trúng nhưng lý do lệch. Probe không so hai số với nhau, nó so tổng của chúng với ngưỡng 3.
E: Tích vô hướng là $2{,}5+0{,}8=3{,}3$, lớn hơn 3. Probe chỉ nhìn tổng theo hướng $w$, không xét riêng từng số.
S: IN1.2

Q: Probe X đạt 97% với nhãn thật và 95% với nhãn đối chứng. Probe Y đạt 90% và 60%. Muốn nói về mô hình, bạn nên tin kết quả của probe nào hơn?
A) Probe X, vì điểm nhãn thật của nó cao hơn tới 7 điểm
B) Probe X, vì hai điểm của nó đều trên 90%
C) Như nhau, vì cả hai đều hơn đoán bừa
*D) Probe Y, vì selectivity là 30 điểm so với 2 điểm
>A) Bạn mới so cột nhãn thật. Probe X làm nhãn bốc thăm cũng gần giỏi như thế, nên 7 điểm hơn kia có thể chỉ là trí nhớ.
>B) Điểm đối chứng cao là tin xấu. Nó cho thấy probe tự học thuộc được cả nhãn vô nghĩa.
>C) Hơn đoán bừa thì probe nào có trí nhớ cũng làm được. Cái cần xem là mỗi probe hơn chính bài đối chứng của nó bao nhiêu.
E: Probe X làm nhãn bốc thăm cũng gần giỏi bằng nhãn thật, nên 97% có thể đến từ trí nhớ của nó. Probe Y học thuộc kém, nên 30 điểm chênh lệch khó giải thích bằng trí nhớ, và đó là phần nói về activation.
S: IN1.5

Q: Bạn có 300 câu gán nhãn, activation 4.096 chiều. Probe tuyến tính đúng 100% trên chính 300 câu ấy. Kết luận nào hợp lý?
*A) Chưa kết luận được, vì nhãn đồng xu cũng có thể đạt 100%
B) Khái niệm được mã hóa tuyến tính, vì probe chỉ là một đường thẳng
C) Mô hình dùng khái niệm này, vì không câu nào bị xếp sai
D) Khái niệm không có ở lớp này, vì điểm 100% là quá đẹp
>B) Trên mặt giấy thì đường thẳng rất cứng. Với 4.096 chiều mà chỉ 300 điểm, nó gần như uốn theo được mọi bộ nhãn.
>C) Bạn đã đi hai bước quá xa: 100% trên dữ liệu đã học chưa chứng tỏ thông tin có mặt, càng chưa chứng tỏ nó được dùng.
>D) Điểm quá đẹp là lý do để nghi ngờ phép đo, chưa phải bằng chứng cho điều ngược lại. Hãy chấm trên câu mới rồi mới nói.
E: Số chiều lớn hơn số điểm thì thường tìm được một hướng khớp mọi cách gán nhãn. Lab cho thấy điều đó với 48 điểm trong 64 chiều: 100% khi học, 48% trên điểm mới.
S: IN1.4

Q: Probe tuyến tính đạt 70,6% ở lớp 0. Bài đối chứng ở cùng lớp đạt 69,6%. Nên viết gì vào báo cáo?
A) Khái niệm đã có rõ từ lớp embedding
B) Khái niệm có trong 70,6% số token ở lớp 0
*C) Lớp 0 gần như chưa có khái niệm
D) Probe hỏng, vì hai điểm phải khác nhau nhiều
>A) Bạn đã so 70,6% với 50% của đồng xu. Mốc đúng là bài đối chứng, và so với nó thì chỉ hơn 1 điểm.
>B) 70,6% là tỉ lệ token được probe xếp đúng. Nó không đếm xem bao nhiêu token mang khái niệm.
>D) Hai điểm gần nhau là một kết quả hợp lệ. Nó nói rằng ở lớp này không có gì để đọc ngoài danh tính của từ.
E: Selectivity chỉ khoảng 1 điểm. Gần như toàn bộ 70,6% là do probe nhớ các loại từ, và mô hình đồ chơi này được dựng để lớp 0 không có khái niệm.
S: IN1.6

Q: Logit lens ở một lớp cho $h=(1;\,0)$. Vector đầu ra của "mèo" là $(2;\,0)$, của "chó" là $(1;\,3)$. Lớp kế tiếp ghi thêm $(0;\,1)$. Token nào dẫn đầu trước và sau khi ghi?
A) Trước là chó, sau là mèo
*B) Trước là mèo, sau là chó
C) Cả hai lần đều là mèo
D) Cả hai lần đều là chó
>A) Bạn đã đảo thứ tự. Lúc đầu $h=(1;\,0)$, mèo được 2 còn chó chỉ được 1.
>C) Bạn chưa cộng phần lớp sau ghi thêm. Khi $h$ thành $(1;\,1)$, số 3 của chó mới có tác dụng.
>D) Vector của chó dài hơn, nhưng số 3 của nó nằm ở tọa độ thứ hai. Lúc đầu tọa độ ấy của $h$ bằng 0.
E: Trước khi ghi, mèo được 2, chó được 1. Sau khi $h$ thành $(1;\,1)$, mèo vẫn 2 còn chó được $1+3=4$. Một lần ghi vào dòng chung đủ để đổi dự đoán.
S: IN1.7

Q: Probe đọc được "câu này sai" rất tốt ở lớp 10. Đồng nghiệp viết: "mô hình biết câu sai và cố tình nói dối". Phép thử nào kiểm tra trực tiếp nhất chỗ còn thiếu?
A) Huấn luyện một probe lớn hơn trên cùng lớp
B) Đo lại probe ở lớp 11 và lớp 12
C) Thêm câu có nhãn để điểm probe cao hơn
*D) Sửa activation theo hướng ấy, xem câu trả lời có đổi
>A) Probe lớn hơn chỉ đọc giỏi hơn, và còn dễ học thuộc hơn. Nó không cho biết các lớp sau có đọc thông tin ấy không.
>B) Việc này cho biết thông tin còn nằm lại ở lớp sau. Nằm lại vẫn chưa phải là được dùng để trả lời.
>C) Con số về việc thông tin có mặt sẽ chắc hơn. Chỗ thiếu là mô hình có dựa vào nó không, và thêm nhãn không trả lời được.
E: Ba cách kia chỉ đo kỹ hơn việc thông tin có mặt. Muốn biết mô hình có dùng nó, phải can thiệp vào nó. Riêng chuyện "cố tình" thì ngay cả phép thử ấy cũng chưa đủ.
S: IN1.8
[[/]]
