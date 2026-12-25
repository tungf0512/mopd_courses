@lesson nm-initialization | NM3 | Khởi tạo quanh Normalization: He/Xavier, Residuals, Signal Moments & Effective LR
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Đã có chuẩn hóa, còn cần khởi tạo cẩn thận không?
@short
Khởi tạo khi đã có chuẩn hóa
@lede
Nghe rất có lý: lớp chuẩn hóa sẽ kéo tín hiệu về đúng cỡ, vậy trọng số ban đầu to nhỏ gì chẳng được. Ta sẽ đi từ phép tính của He, qua mạng 100 tầng và 48 nhánh residual, tới một ví dụ hai chiều cho thấy độ lớn ban đầu vẫn âm thầm quyết định mô hình học nhanh hay chậm.
@studio
- Giải thích hai cặp dễ lẫn: trung bình bình phương với phương sai, và "đầu ra không đổi" với "cách học không đổi".
- Tự suy hệ số $2$ của He, moment bậc hai khi có dropout, và ví dụ $L(w)=w_2/\lVert w\rVert$ với hai độ lớn khác nhau của $w$.
- Mở cấu hình của một mô hình và ghi: phân phối và độ lệch chuẩn lúc khởi tạo, chiều nào là fan-in, hàm kích hoạt, vị trí lớp chuẩn hóa và nhánh residual, $\varepsilon$, learning rate. Chỗ nào còn thiếu thông tin?
@body

[[0 meaning]]
.why Khởi tạo hay bị coi là chuyện đã xong từ khi có lớp chuẩn hóa. Bài này kiểm tra niềm tin ấy bằng những phép tính nhỏ, để bạn biết chuẩn hóa thật sự lo giúp phần nào, và phần nào vẫn do trọng số ban đầu quyết định.
.learn
- Suy ra trung bình bình phương của tín hiệu qua một lớp, và thấy nó khác phương sai ở đâu.
- Tính đúng độ lệch chuẩn và cận của phân phối đều cho He và Xavier, không nhầm chiều.
- Theo dõi tín hiệu qua nhiều tầng, qua dropout và qua các nhánh residual.
- Dựng một loss không quan tâm độ lớn của $w$, rồi thấy gradient descent vẫn quan tâm.
.pre F5, NM1 và NM2; PB2 về moment; CA2 về đổi tham số.
.next SF4 về khởi tạo adapter; OP2 về weight decay; TF3 về vị trí lớp chuẩn hóa.
[[/]]

## NM3.1 | Điều gì xảy ra trước bước học đầu tiên?

Muốn biết độ lớn ban đầu còn quan trọng tới đâu, hãy quay lại lúc mạng chưa học gì. Trước khi optimizer kịp làm gì, mạng đã phải truyền tín hiệu đi và gradient về với những trọng số ngẫu nhiên. Chọn phân phối và độ lớn cho chúng là để cả hai lượt đi về bắt đầu ở mức dễ chịu. [F5](lesson:g1-backprop) đã cho bạn công thức He và Xavier. Ở đây ta xem kỹ hai công thức ấy giữ nguyên thứ gì, thứ gì thì không. Cũng nên nói trước: khởi tạo tốt không hứa hẹn mô hình sẽ hội tụ hay giỏi, và khởi tạo lại một mô hình đã huấn luyện là xóa những gì nó biết.

Xét một nơ-ron $z_j=\sum_iW_{ji}x_i$. Trọng số có trung bình $0$, không tương quan với nhau, độc lập với đầu vào, và mọi $x_i$ có cùng trung bình bình phương $q$. Khi khai triển $z_j^2$, các tích chéo $W_{ji}W_{jk}x_ix_k$ với $i\ne k$ có trung bình $0$ và biến mất. Còn lại $n_{\text{in}}$ số hạng $W_{ji}^2x_i^2$, mỗi số hạng có trung bình $\operatorname{Var}(W)\,q$. Vậy $\mathbb E[z_j^2]=n_{\text{in}}\operatorname{Var}(W)\,q$. Để ý rằng đại lượng đi vào công thức là $\mathbb E[x^2]$. Nó chỉ bằng phương sai khi $x$ có trung bình $0$, và sau một lớp ReLU thì điều đó không còn đúng.

[[4 anim]]
% scene=residual id=anim-nm-initialization-1
.lens So ba cách khởi tạo nhánh khi mạng sâu dần.
[[/]]

[[5 conceptlab]]
% model=normalization id=nm-initialization-lab-1
.lens Đổi phương sai đầu vào và để ý đầu ra gần như không đổi. Rồi đổi $\varepsilon$ và $\gamma$: thứ gì vẫn lọt qua được lớp chuẩn hóa?
[[/]]

## NM3.2 | ReLU chia đôi cái gì?

Vì sau ReLU trung bình không còn bằng $0$, câu hay gặp "ReLU làm phương sai giảm một nửa" đáng được kiểm tra. Ta thử với ví dụ nhỏ nhất: $z$ bằng $-1$ hoặc $1$, mỗi giá trị một nửa số lần. Trước ReLU, phương sai là $1$. Sau ReLU, giá trị là $0$ hoặc $1$, trung bình $1/2$, trung bình bình phương $1/2$, nên phương sai là $1/2-1/4=1/4$. Phương sai giảm còn một phần tư. Thứ giảm đúng một nửa là *trung bình bình phương*, và điều này đúng với mọi phân phối đối xứng quanh $0$.

May mắn là công thức ở mục trước cũng cần đúng trung bình bình phương. Ghép lại, một tầng tuyến tính nối với ReLU nhân nó với $\tfrac12n_{\text{in}}\operatorname{Var}(W)$. Muốn hệ số này bằng $1$, chọn $\operatorname{Var}(W)=2/n_{\text{in}}$. Đó là He. Lượt về có phân tích riêng, dùng fan-out và thêm giả định về các cổng ReLU. Và cả hai mới chỉ giữ một con số trung bình. Bên trong, có những hướng của tín hiệu vẫn được phóng to còn những hướng khác bị ép nhỏ, nhất là khi mạng hẹp, sâu, hoặc dữ liệu không giống giả định.

[[9 formula]]
% công thức (giữ nguyên): \mathbb E[z_j^2]=n_{\rm in}\operatorname{Var}(W)\mathbb E[x_i^2],\qquad \mathbb E[\operatorname{ReLU}(z)^2]=\tfrac12\mathbb E[z^2]
.cap Tầng tuyến tính nhân trung bình bình phương với $n_{\text{in}}\operatorname{Var}(W)$, sau đó ReLU giữ lại một nửa.
[[/]]

## NM3.3 | Từ công thức tới tham số của hàm khởi tạo

Xavier (còn gọi là Glorot) xét mạng gần tuyến tính và muốn vừa lòng cả lượt đi lẫn lượt về, nên chọn phương sai $2/(n_{\text{in}}+n_{\text{out}})$. Khi hai phía cùng có $n$ nơ-ron, nó thành $1/n$. Tới lúc viết code, có hai chỗ dễ nhầm. Phân phối chuẩn thường nhận *độ lệch chuẩn*, tức căn của phương sai. Phân phối đều trên $[-a,a]$ có phương sai $a^2/3$, nên với Xavier phải lấy $a=\sqrt{6/(n_{\text{in}}+n_{\text{out}})}$. Đưa thẳng phương sai vào ô của độ lệch chuẩn là một lỗi kinh điển, và chương trình không báo gì cả.

Hàm kích hoạt khác thì hệ số cũng khác. Leaky ReLU có độ dốc $a$ ở phía âm (chữ $a$ này không liên quan tới cận ở trên) giữ lại $(1+a^2)/2$ trung bình bình phương, nên phương sai cần là $2/[(1+a^2)n_{\text{in}}]$. Thêm một cái bẫy nữa: nếu bạn viết $xW$ thay cho $Wx$, ma trận được lưu theo chiều ngược lại, và hàm khởi tạo có thể tưởng fan-out là fan-in. Hãy đọc tài liệu của hàm, đừng chỉ nhìn chữ "He" trong tên.

## NM3.4 | Lệch 10% mỗi tầng, nhân lên 100 tầng

Vì sao phải chăm chút hệ số này đến thế? Giả sử mỗi tầng nhân trung bình bình phương với $c$. Qua $L$ tầng, ta được $c^L$. Với $L=100$: $c=1{,}1$ cho khoảng $13\,780$, còn $c=0{,}9$ cho khoảng $0{,}0000266$. Mỗi tầng chỉ lệch $10\%$ mà cuối đường thì một bên bùng nổ, một bên tắt lịm. Mạng thật không nhân đều như vậy, vì chuẩn hóa, residual và tương quan giữa các tầng đều chen vào, nhưng phép tính cho bạn cảm giác về áp lực mà độ sâu tạo ra.

Tín hiệu đi xuôi ổn chưa có nghĩa là gradient đi ngược ổn. Gradient là tích của nhiều Jacobian: hàm sigmoid hay tanh ở vùng bão hòa có đạo hàm gần $0$, các nhánh có thể triệt tiêu nhau. Chiều ngược lại cũng có: khi đầu vào của lớp chuẩn hóa rất nhỏ, NM2 đã cho thấy gradient có thể bị nhân tới cỡ $1/\sqrt\varepsilon$. Nếu theo dõi một mạng sâu, hãy ghi cả độ lớn tín hiệu lẫn gradient ở từng tầng.

Dropout cũng thêm phần của nó. Bản thường dùng giữ mỗi giá trị với xác suất $k$ rồi chia cho $k$ để trung bình không đổi. Nhưng trung bình *bình phương* thì tăng $1/k$ lần. Với $x=1$, $k=1/2$: đầu ra là $0$ hoặc $2$, trung bình $1$, trung bình bình phương $2$. Lúc eval, đầu ra luôn là $1$. Vì vậy đừng so độ lớn tín hiệu lúc train với lúc eval rồi đổ hết khác biệt cho khởi tạo.

## NM3.5 | Residual giúp tới đâu, và chuẩn hóa che đi điều gì?

Trong những thứ chen vào giữa các tầng, residual và chuẩn hóa là hai thứ có mặt ở mọi khối Transformer. Khối residual tính $h_{\text{mới}}=h+F(h)$, Jacobian là $I+J_F$, nên gradient có lối đi thẳng. Lối này vẫn có thể bị chặn: $F(h)=-h$ cho Jacobian tổng bằng $0$. Đặt lớp chuẩn hóa trước nhánh, $h+F(N(h))$, hay sau phép cộng, $N(h+F(h))$, cho hai chuỗi Jacobian khác nhau, TF3 sẽ suy ra cả hai. Vì thế người ta chọn độ lớn ban đầu của nhánh cùng lúc với độ sâu, vị trí lớp chuẩn hóa và optimizer. Không có một hệ số chung cho mọi mô hình.

Giờ tới câu hỏi ở đầu bài. Giả sử nhờ chuẩn hóa mà loss hoàn toàn không quan tâm độ lớn của $w$: $L(cw)=L(w)$ với mọi $c>0$. Lấy đạo hàm hai vế theo $w$. Vế trái, theo quy tắc chuỗi, cho $c\,\nabla L(cw)$; vế phải cho $\nabla L(w)$. Chia cho $c$, ta được $\nabla L(cw)=\nabla L(w)/c$. Nghĩa là $w$ lớn gấp đôi thì gradient nhỏ đi một nửa, trong khi quãng đường cần đi để xoay $w$ lại dài gấp đôi. Đầu ra giống nhau, nhưng tốc độ học thì không. Trong mạng thật, $\varepsilon$, bias và các nhánh khác làm quan hệ này chỉ còn gần đúng.

## NM3.6 | Hai trọng số cùng đầu ra, học nhanh chậm khác nhau bốn lần

Hai ảnh hưởng ấy, gradient nhỏ đi và quãng đường dài ra, nhân lại thành bao nhiêu? Cho $L(w)=w_2/\lVert w\rVert$, chỉ phụ thuộc vào *hướng* của $w$. Xuất phát từ $w=(1,0)$ và từ $w'=(2,0)$, cả hai có loss $0$ và cùng một hướng. Gradient lần lượt là $(0,1)$ và $(0,\tfrac12)$. Đi một bước với $\eta=0{,}1$, ta tới $(1;\,-0{,}1)$ và $(2;\,-0{,}05)$. Độ nghiêng của hai vector mới là $-0{,}1$ và $-0{,}025$. Vector dài gấp đôi xoay chậm hơn bốn lần, đúng bằng bình phương của hai.

:::slow Sao lại bốn lần, khi gradient chỉ nhỏ đi một nửa?
Hãy xem $w$ như một chiếc kim đồng hồ và bước học là quãng đường đầu kim bị đẩy ngang. Kim dài $1$ bị đẩy $0{,}1$ thì nghiêng $0{,}1/1=0{,}1$. Kim dài $10$ có gradient nhỏ hơn $10$ lần, nên chỉ bị đẩy $0{,}01$. Nhưng độ nghiêng còn phải chia cho chiều dài kim: $0{,}01/10=0{,}001$, tức chậm hơn $100$ lần. Độ dài vào phép tính hai lần, một lần qua gradient, một lần qua phép chia này.
:::

Như vậy với những trọng số nằm trước lớp chuẩn hóa, độ lớn hoạt động như một learning rate được giấu đi. Weight decay làm $w$ ngắn lại, và nhờ thế làm bước xoay lớn lên, dù nó gần như không đổi đầu ra. Đây là một cơ chế để suy nghĩ, chưa phải lời giải thích vì sao mô hình tổng quát hóa tốt, và cũng chưa phải lý do để bỏ hết weight decay trên tham số của lớp chuẩn hóa. OP2 đã nói việc loại trừ tham số nào là lựa chọn của từng công thức huấn luyện.

:::far Cùng một hàm, hai cách viết, hai tốc độ học
Ở SF4 bạn sẽ gặp lại đúng hiện tượng này: nhân ma trận $B$ của LoRA với $10$ và chia $A$ cho $10$ thì tích $BA$ không đổi, mô hình trả lời y như cũ, nhưng gradient của hai ma trận đã khác và từ bước sau chúng đi hai đường. Gradient descent nhìn vào các con số bạn dùng để viết hàm ra, trong khi lượt đi chỉ nhìn vào hàm. KL2 về natural gradient sẽ hỏi có cách nào đo bước đi bằng chính hàm không.
:::

## NM3.7 | Khởi tạo lại một phần thì sao?

Trong thực tế, bạn ít khi khởi tạo cả mô hình từ đầu. Việc hay làm hơn là thêm một đầu ra mới, vài hàng embedding cho token mới, hoặc một adapter. Mỗi trường hợp là một bài toán riêng. Đặt lại embedding đã học, hay đặt lại $\gamma,\beta$ và buffer của lớp chuẩn hóa, là đổi hàm của mô hình ngay lập tức. LoRA khởi tạo một trong hai ma trận bằng $0$ để lúc đầu không đổi gì, và hệ quả là ở bước đầu chỉ một ma trận nhận được gradient; SF4 sẽ tính cụ thể. Hãy ghi lại bạn đã đụng vào tensor nào, xuất phát từ checkpoint nào.

Khi nghi ngờ khởi tạo, hãy liệt kê: phân phối cùng độ lệch chuẩn, chiều fan-in, hàm kích hoạt, bias, vị trí residual và chuẩn hóa, $\varepsilon$, learning rate. Lúc ấy câu "đã có chuẩn hóa nên khởi tạo không quan trọng" sẽ biến thành một giả thuyết cụ thể mà bạn kiểm tra được, chẳng hạn "gấp đôi trọng số ở lớp này sẽ làm hướng của nó đổi chậm hơn". Lab dưới đây tính lại các con số của bài, chưa huấn luyện mạng nào.

[[26 code]]
.title NM3 · Từ hệ số của He tới bước xoay chậm bốn lần
.prompt Tính trước trên giấy: phương sai của Xavier với fan-in $4$ và fan-out $8$, tín hiệu qua $100$ tầng với $c=1{,}1$ và $c=0{,}9$, độ nghiêng sau một bước từ $(1,0)$ và từ $(2,0)$. Rồi đoán xem xuất phát từ $(4,0)$ thì độ nghiêng còn bao nhiêu.
.explain Mọi con số trong lab đều tính chính xác theo công thức, không sinh ngẫu nhiên. Dòng nên dừng lại xem là hai độ nghiêng $-0{,}1$ và $-0{,}025$: cùng loss, cùng learning rate, khác mỗi độ dài ban đầu.
[[/]]

## NM3.8 | 48 nhánh residual cộng dồn thành gì?

NM3.4 nhân dồn qua các tầng. Residual thì cộng dồn, và phép cộng cũng tích lũy theo độ sâu, chỉ chậm hơn. Chuẩn hóa trước mỗi nhánh lo cho đầu vào của nhánh, còn dòng chính thì cứ được cộng thêm mãi. Mỗi khối Transformer cộng hai nhánh, attention và FFN, nên mô hình $24$ khối có $48$ phép cộng. Giả sử đầu vào có phương sai $1$, mỗi nhánh thêm một lượng độc lập cũng có phương sai $1$. Các lượng độc lập thì phương sai cộng vào nhau, nên tới cuối phương sai là $1+48=49$, tức độ lớn điển hình tăng $\sqrt{49}=7$ lần.

Nếu lúc khởi tạo ta nhân đầu ra mỗi nhánh với $1/\sqrt{48}$, mỗi nhánh chỉ còn góp $1/48$. Tổng là $1+48\cdot\tfrac1{48}=2$, và con số này không đổi dù mạng có bao nhiêu tầng. GPT-2 dùng đúng ý tưởng này: thu nhỏ ma trận đầu ra của nhánh theo số tầng.

Đi xa hơn, ta có thể cho đầu ra của nhánh bằng $0$. Khi đó mỗi khối lúc đầu chỉ chép lại đầu vào, tín hiệu và gradient đi thẳng một mạch, rồi các nhánh lớn dần lên khi chúng có ích. Có một điều cần nhớ khi dùng những phép tính này: giả định "độc lập" chỉ gần đúng lúc vừa khởi tạo. Sau vài nghìn bước, các nhánh có thể cùng đẩy về một hướng và phương sai tăng nhanh hơn ta tính. Vì vậy vẫn nên theo dõi norm ở từng tầng.

[[31 summary]]
.items
- He giữ trung bình bình phương của tín hiệu qua ReLU, dưới giả định đối xứng và độc lập. Phương sai là một đại lượng khác.
- Giữ được một con số trung bình chưa có nghĩa là mọi hướng của tín hiệu và gradient đều ổn. Độ sâu, dropout và số nhánh residual đều góp phần.
- Chuẩn hóa làm đầu ra không quan tâm độ lớn của trọng số, nhưng bước học thì vẫn quan tâm: trọng số dài gấp đôi xoay chậm hơn bốn lần.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[33 quiz]]
.qs
Q: $z$ bằng $-1$ hoặc $1$ với xác suất như nhau. Trung bình, trung bình bình phương và phương sai của $\operatorname{ReLU}(z)$ là bao nhiêu?
A) $0$, $1$, $1$
*B) $1/2$, $1/2$, $1/4$
C) $1/2$, $1/4$, $1/2$
D) $0$, $1/2$, $1/2$
E: Đầu ra là $0$ hoặc $1$. Phương sai bằng trung bình bình phương trừ bình phương trung bình: $1/2-1/4=1/4$. Thứ giảm một nửa là trung bình bình phương.

Q: Xavier với fan-in $4$ và fan-out $8$ cho phương sai bằng bao nhiêu?
A) $1/4$
B) $1/2$
*C) $1/6$
D) $6$
E: $2/(4+8)=1/6$. Nếu hàm khởi tạo hỏi độ lệch chuẩn, bạn phải đưa vào $\sqrt{1/6}$.

Q: $L(w)=w_2/\lVert w\rVert$. Đi một bước gradient descent với $\eta=0{,}1$ từ $(1,0)$ và từ $(2,0)$. Tỉ số tọa độ thứ hai trên thứ nhất lần lượt là gì?
A) $-0{,}1$ và $-0{,}1$
B) $-0{,}1$ và $-0{,}05$
C) $0$ và $0$
*D) $-0{,}1$ và $-0{,}025$
E: Gradient ở vector dài gấp đôi chỉ còn $1/2$, và bước ấy lại chia cho độ dài gấp đôi. Hai lần giảm nhân lại thành bốn lần.

Q: Mô hình đã có lớp chuẩn hóa. Có thể khởi tạo trọng số tùy ý không?
*A) Không, độ lớn ban đầu vẫn ảnh hưởng tới gradient và bước học
B) Có, vì đầu ra của lớp chuẩn hóa có cỡ cố định
C) Có, nếu batch đủ lớn
D) Có, nếu dùng AdamW
E: Chuẩn hóa che độ lớn khỏi lượt đi, còn gradient thì tỉ lệ nghịch với độ lớn ấy. Các nhánh residual và phần không nằm trước lớp chuẩn hóa cũng vẫn cần được chọn cỡ.

Q: Có $48$ nhánh độc lập, mỗi nhánh phương sai $1$, được nhân $1/\sqrt{48}$ rồi cộng vào dòng chính có phương sai $1$. Phương sai cuối cùng?
A) $49$
*B) $2$
C) $1/48$
D) $7$
E: Nhân với $1/\sqrt{48}$ làm phương sai mỗi nhánh còn $1/48$. Cộng $48$ nhánh được $1$, thêm $1$ của dòng chính là $2$. Không thu nhỏ thì sẽ là $49$.
[[/]]
