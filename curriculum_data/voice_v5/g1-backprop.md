@lesson g1-backprop | F5 | Backprop, Initialization & Normalization
@sig meaning.p.h3.p.mathdeep.viz.code.anim.conceptlab.h3.cards2.note.h3.p.ol.p.h3.p.h3.mathdeep.h3.mathdeep.h3.ul.h3.ul.code.warn.reflist.h3.p.p.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
Backprop, khởi tạo và chuẩn hóa: giữ cho mạng sâu còn học được
@short
Backprop, khởi tạo và chuẩn hóa
@lede
Một mạng 12 tầng nhận tín hiệu ở đầu này và nhận lời sửa sai ở đầu kia. Làm sao để cả hai đi hết quãng đường mà không tắt ngấm hay phình to? Bài này theo chân gradient đi ngược, rồi xem ba thứ giúp nó: cách khởi tạo, đường tắt residual và các lớp chuẩn hóa.
@studio
- Kể một tình huống cụ thể để phân biệt ba việc: đóng băng một tham số, cắt một tensor khỏi đồ thị bằng `detach`, và không ghi đồ thị ngay từ đầu.
- Với $y=wx$, $L=y^2/2$, $w=2$ đóng băng và $x=3$, hãy tự suy ra $dL/dx=12$. Phép tính này cần những điều kiện gì mới đúng?
- Vẽ một adapter nhỏ gắn vào một lớp đã đóng băng. Tham số nào được cập nhật, tham số nào dùng chung ở nhiều chỗ, gradient đi qua đâu? Ghi rõ chỗ nào bạn mới đoán, chưa kiểm tra.
@body

[[0 meaning]]
.why Khi mạng không học, lỗi thường nằm ở một trong ba chỗ: gradient không tới nơi, gradient tới nơi nhưng quá to hoặc quá nhỏ, hoặc gradient đúng của một bài toán sai. Bài này cho bạn đủ công cụ để phân biệt ba trường hợp ấy, trước khi các bài BP và NM đi vào chi tiết.
.learn
- Tính gradient bằng tay trên một đồ thị nhỏ và cộng đủ các đường khi một giá trị được dùng nhiều lần.
- Giải thích vì sao deep learning chọn chiều ngược, và vì sao huấn luyện tốn cỡ ba lần một lượt forward.
- Tự suy ra hệ số của He và Xavier, và nói được chúng dựa trên giả định nào.
- Phân biệt BatchNorm, LayerNorm và RMSNorm qua câu hỏi: lấy thống kê trên những con số nào?
- Phân biệt tham số đóng băng, tensor bị detach và đoạn tính toán không được ghi lại.
.pre F1 (phương sai), F4 (gradient descent), quy tắc chuỗi của đạo hàm.
.next BP1 tới BP3 về backprop trên đồ thị và tensor, NM1 tới NM3 về chuẩn hóa và khởi tạo, TF2 và TF3 về gradient trong Transformer, SF4 về adapter.
[[/]]

Mạng nơ-ron là một chuỗi phép tính nhỏ nối nhau. Backprop trả lời câu hỏi: nếu nhích một tham số ở đầu chuỗi một chút thì loss ở cuối đổi bao nhiêu? Nó đi ngược từ loss, ở mỗi phép tính nhân với đạo hàm cục bộ của phép đó, và khi một giá trị được dùng ở nhiều nơi thì cộng mọi đóng góp lại. Việc của nó dừng ở đó. Dùng các con số ấy để sửa tham số là chuyện của optimizer.

## F5.1 | Khởi tạo: vì sao độ sâu làm vỡ tín hiệu

Trước khi có gradient để đi ngược, tín hiệu phải đi xuôi được đã. Mỗi tầng nhân tín hiệu với một ma trận trọng số. Nếu trung bình mỗi tầng làm nó to lên một chút, qua vài chục tầng nó phình ra khổng lồ; nếu mỗi tầng làm nó nhỏ đi một chút, cuối đường chẳng còn gì. Vì thế ta chọn độ lớn của trọng số ban đầu sao cho mỗi tầng giữ tín hiệu ở mức gần như cũ. Đó mới là một điểm xuất phát lành mạnh, chưa hứa rằng mạng sẽ học tốt.

[[4 mathdeep]]
% công thức (giữ nguyên): W_{ij}\sim\mathcal{N}\!\Big(0,\;\dfrac{2}{n_{\text{in}}}\Big)
.name Khởi tạo He, dành cho ReLU
.read
- n_{\text{in}} :: Số đầu vào của lớp, còn gọi là fan-in.
- 2/n_{\text{in}} :: Phương sai của mỗi trọng số. Xavier dùng $2/(n_{\text{in}}+n_{\text{out}})$, con số này chỉ bằng $1/n$ khi hai phía cùng có $n$ nơ-ron.
.whole Rút mỗi trọng số từ phân phối chuẩn có trung bình $0$ và phương sai $2/n_{\text{in}}$. Khi đó trung bình của bình phương tín hiệu, gọi là moment bậc hai, xấp xỉ không đổi qua các tầng ReLU. Kết quả này dựa trên giả định trọng số độc lập với đầu vào và tín hiệu trước ReLU đối xứng quanh $0$.
.intuition ReLU xóa mọi số âm, tức là bỏ đi một nửa năng lượng của một tín hiệu đối xứng. Số $2$ ở tử bù lại đúng nửa đó. Để ý rằng thứ được giữ là trung bình của bình phương. Phương sai thì khác, vì đầu ra của ReLU có trung bình dương.
.origin He và cộng sự (2015) phân tích phương sai lan truyền qua ReLU và tìm ra hệ số $2$, nhờ đó huấn luyện được những mạng rất sâu.
[[/]]

[[5 viz]]
% id=initdepth
[[/]]

[[6 code]]
.title Tín hiệu sau 12 tầng: He so với khởi tạo lệch
.prompt Cho một vector đi qua 12 tầng tuyến tính nối với ReLU, trọng số có phương sai $\text{gain}/n$. Thử ba mức gain là $0{,}5$, $2$ và $8$. Trước khi chạy, hãy đoán độ lệch chuẩn ở tầng cuối của từng mức.
.explain Với gain bằng $2$, độ lệch chuẩn giữ ở cỡ $1$. Gain $8$ gấp bốn mức cần thiết nên tín hiệu bùng nổ, gain $0{,}5$ chỉ bằng một phần tư nên tín hiệu gần như về $0$. Sai một hệ số nhỏ ở mỗi tầng, nhân lên 12 lần, là đủ để hỏng cả mạng.
[[/]]

[[7 anim]]
% scene=backprop id=anim-g1-backprop-1
.lens Số đi tới, gradient đi về trên mạng nhỏ nhất.
[[/]]

[[8 conceptlab]]
% model=backprop id=g1-backprop-lab-1
.lens Giữ nguyên phép tính đi tới, lần lượt chọn chế độ thường, đóng băng và detach. Ở mỗi chế độ, vẽ lại đường nào còn đưa gradient về tới đầu vào.
[[/]]

## F5.2 | Ba cách chuẩn hóa hay gặp

Khởi tạo chỉ lo được lúc xuất phát. Sau vài bước học, trọng số đã khác, nên mạng sâu thường có thêm những lớp chuẩn hóa, giữ độ lớn của tín hiệu trong suốt quá trình huấn luyện.

[[10 cards2]]
.cards
- BatchNorm :: Mỗi kênh lấy trung bình và phương sai qua nhiều mẫu trong batch. Lúc huấn luyện dùng số liệu của batch hiện tại, lúc đánh giá thường dùng số liệu đã tích lũy. Nó không tự biết token nào là padding.
- LayerNorm :: Với đầu vào $[B,T,D]$, `LayerNorm(D)` chuẩn hóa từng token theo $D$ đặc trưng của chính nó. Khai báo `normalized_shape` khác đi thì nó gộp theo trục khác.
- RMSNorm :: Chia cho căn của trung bình bình phương và bỏ bước trừ trung bình. Vì vậy nó phản ứng khác LayerNorm khi mọi đặc trưng cùng dịch một lượng.
[[/]]

:::note Liên hệ ngược về SEEM
Tới O5 bạn sẽ gặp LayerNorm trong một thiết lập offline Q-learning, nơi nó giúp giá trị $Q$ bớt phân kỳ. Đó là kết quả của thiết lập ấy, chưa cho phép kết luận rằng cứ thêm LayerNorm là $Q$ hết phân kỳ.
:::

## F5.3 | Backprop từng bước trên một ví dụ có số

Lấy giấy bút ra, ta tính một lần cho trọn. Xét $L=(wx+b-y)^2$ với $w=2$, $x=3$, $b=1$, $y=5$. Lượt đi (**forward**) tính từ trái sang phải và ghi lại mọi giá trị trung gian: $z=wx+b=7$, $e=z-y=2$, $L=e^2=4$. Lượt về (**backward**) đi từ phải sang trái. Mỗi nút chỉ cần biết đạo hàm cục bộ của riêng nó, rồi nhân với gradient nhận từ phía sau:

1. $\partial L/\partial e=2e=4$.
2. $\partial L/\partial z=\partial L/\partial e\cdot\partial e/\partial z=4\cdot1=4$.
3. $\partial L/\partial w=4\cdot x=12$; $\partial L/\partial b=4\cdot1=4$; $\partial L/\partial x=4\cdot w=8$.

Nhìn lại bảng tính, có hai điều đáng giữ. Số $4$ ở bước 2 được **dùng lại** cho cả ba gradient ở bước 3, nên backprop không phải tính đi tính lại phần chung. Và muốn có $\partial L/\partial w$, ta cần $x$ của lượt đi. Đó là lý do khi huấn luyện phải **lưu activation**, và cũng là khoản tốn bộ nhớ lớn nhất. Activation checkpointing ở Bài P3 giảm khoản này bằng cách tính lại thay vì lưu.

## F5.4 | Vì sao đi ngược mà không đi xuôi?

Đạo hàm cũng có thể tính theo chiều xuôi: chọn một hướng nhích đầu vào $v$, một lượt cho bạn $Jv$, tức đầu ra đổi thế nào theo hướng ấy, với $J$ là ma trận đạo hàm (Jacobian). Đi ngược thì chọn một vector $u$ ở đầu ra và nhận về $J^\top u$. Đó là JVP và VJP ở B7. Khi huấn luyện, đầu vào là hàng triệu tham số còn đầu ra là một con số loss. Đi xuôi phải chạy một lượt cho mỗi tham số, đi ngược thì một lượt là đủ cho tất cả.

Một lượt ngược tốn bao nhiêu? Với phép nhân ma trận, lượt đi có một phép nhân, còn lượt về có hai: một để tìm gradient của đầu vào, một cho trọng số. Tổng cộng khoảng $3$ lần forward. Forward tốn khoảng $2N$ phép tính cho mỗi token, vì mỗi trong $N$ trọng số cần một phép nhân và một phép cộng. Vậy huấn luyện tốn khoảng $3\cdot2N=6N$. Đây là con số ước lượng. Đóng băng một phần, tính lại activation, phép thưa hay phép gộp, và cả optimizer đều làm thời gian thật lệch đi. [BP1](lesson:bp-graph) bàn kỹ hơn.

## F5.5 | Hệ số 2 của He và công thức của Xavier từ đâu ra?

F5.1 đưa ra phương sai $2/n_{\text{in}}$ mà mới giải thích bằng lời. Muốn suy ra nó, ta chỉ cần theo dõi một con số, trung bình của bình phương tín hiệu, qua hai phép: nhân ma trận, rồi ReLU.

[[19 mathdeep]]
% công thức (giữ nguyên): z_j=\sum_iW_{ji}x_i,\quad\mathbb E[z_j^2]=n_{\rm in}\operatorname{Var}(W)\mathbb E[x_i^2],\qquad\mathbb E[\operatorname{ReLU}(z)^2]=\tfrac12\mathbb E[z^2]
.name Giữ độ lớn của tín hiệu qua một lớp
.read
- \mathbb E[x_i^2] :: Trung bình của bình phương đầu vào. Chỉ khi đầu vào có trung bình $0$ thì nó mới bằng phương sai. Công thức cần trọng số có trung bình $0$, không tương quan với nhau và độc lập với đầu vào.
- \tfrac12\mathbb E[z^2] :: Tín hiệu đối xứng quanh $0$ mất đúng một nửa bình phương trung bình khi qua ReLU.
.whole Ghép hai vế lại, một tầng ReLU nhân moment bậc hai với $\tfrac12 n_{\text{in}}\operatorname{Var}(W)$. Muốn hệ số này bằng $1$ thì $\operatorname{Var}(W)=2/n_{\text{in}}$, đúng là He. Xavier xét trường hợp gần tuyến tính, dung hòa lượt đi với lượt về nên chọn $2/(n_{\text{in}}+n_{\text{out}})$. Cả hai chỉ giữ một con số trung bình, chưa kiểm soát được mọi hướng của ma trận đạo hàm.
.intuition Nếu mỗi tầng nhân tín hiệu với $c$ thì $L$ tầng nhân nó với $c^L$, nên $c$ chỉ lệch $1$ một chút cũng thành chuyện lớn. Mạng thật còn có tương quan, chuẩn hóa, residual và dropout, vì vậy $c^L$ là mô hình để suy nghĩ, đừng coi là số đo.
.origin Glorot và Bengio (2010) rồi He và cộng sự (2015) phân tích những cách khởi tạo này dưới các giả định riêng. Khi đọc mã, hãy xem hàm nhận độ lệch chuẩn hay phương sai và hiểu chiều nào là fan-in. [NM3](lesson:nm-initialization) tính lại bằng số.
[[/]]

:::slow Vì sao số đầu vào nhảy vào công thức?
Lấy một nơ-ron có hai đầu vào: $z=w_1x_1+w_2x_2$. Bình phương lên được $w_1^2x_1^2+w_2^2x_2^2+2w_1w_2x_1x_2$.

Giờ lấy trung bình theo cách rút trọng số. Hai trọng số độc lập, trung bình $0$, nên $w_1w_2$ có trung bình $0$ và số hạng cuối biến mất. Còn lại $\operatorname{Var}(W)(x_1^2+x_2^2)$: hai đầu vào, hai phần cộng lại. Có $n$ đầu vào thì có $n$ phần, nên phương sai trọng số phải chia cho $n$. ReLU bỏ một nửa, nên nhân lại với $2$.
:::

Bạn đã gặp phép lũy thừa $c^L$ này ở hai bài trước. Trong F4, sai số sau $t$ bước là $(1-\eta\lambda)^t$ lần ban đầu; ở OP1 hệ số nhân ấy là nghiệm $r$. Lần này phép nhân lặp lại theo độ sâu thay vì theo thời gian, và mục tiêu cũng đổi: optimizer muốn hệ số có độ lớn càng nhỏ càng tốt để mau tới đáy, còn tín hiệu đi qua mạng cần hệ số gần đúng $1$.

## F5.6 | Residual: một lối đi thẳng cho gradient

Cách thứ ba để gradient sống sót là đổi luôn hình dạng của mạng: thay vì bắt mỗi khối tạo lại cả tín hiệu, cho nó cộng thêm vào tín hiệu cũ.

[[21 mathdeep]]
% công thức (giữ nguyên): x_{l+1}=x_l+F_l(x_l),\qquad g_l=\left(I+J_{F_l}(x_l)\right)^{\top}g_{l+1},\qquad g_l=\nabla_{x_l}\mathcal L
.name Gradient qua một khối residual
.read
- x_l+F(x_l) :: Đầu ra bằng đầu vào cộng thêm một phần hiệu chỉnh do khối tính ra.
- I+\partial F/\partial x :: Ma trận đạo hàm của khối luôn có sẵn ma trận đơn vị $I$, tức một lối đi thẳng cho gradient.
.whole Gradient ở tầng trên về tới tầng dưới theo hai lối: đi thẳng qua $I$, và đi vòng qua khối $F$. Nhờ lối đi thẳng, tầng dưới vẫn nhận được tín hiệu dù khối $F$ còn chưa học được gì.
.intuition Lối đi thẳng giúp nhiều nhưng không phải tấm bảo hiểm. Phần đi vòng có thể khuếch đại hoặc triệt tiêu nó. Trường hợp cực đoan là $F(x)=-x$: hai lối cộng lại bằng $0$ và gradient mất sạch.
.origin Kiến trúc residual (ResNet) để mỗi khối học phần chênh lệch so với đầu vào. Trong Transformer, đặt lớp chuẩn hóa trước hay sau phép cộng tạo ra hai mạng khác nhau, [TF3](lesson:tf-block-geometry) sẽ so sánh.
[[/]]

## F5.7 | Lấy thống kê trên những con số nào?

Quay lại ba lớp ở F5.2 với một câu hỏi: đổi một mẫu hay một token khác thì đầu ra của tôi có đổi không?

- **BatchNorm** gộp nhiều mẫu lại cho từng kênh, nên đầu ra của một mẫu phụ thuộc vào các mẫu cùng batch. Huấn luyện dùng thống kê của batch, đánh giá thường dùng thống kê tích lũy; nếu đặt `track_running_stats=False` thì đánh giá cũng dùng batch hiện tại. Mẫu số của hai loại phương sai có thể khác nhau tùy phiên bản thư viện.
- **LayerNorm** gộp theo các trục cuối mà bạn khai báo. Trên $[B,T,D]$, `LayerNorm(D)` xử lý riêng từng token, còn `LayerNorm(T,D)` trộn cả trục thời gian, và khi đó token trước có thể thấy token sau.
- **RMSNorm** không trừ trung bình nhưng vẫn chia, nên đầu ra của mỗi đặc trưng vẫn phụ thuộc vào các đặc trưng còn lại. Giá trị $\varepsilon$ và hệ số nhân sau đó tùy bản cài đặt. Nó gần giống LayerNorm về mục đích, còn về toán thì là một hàm khác.

## F5.8 | Mạng không học: tìm ở đâu trước?

- **Loss đứng yên.** Đi lần lượt: loss và nhãn có đúng không, tham số có nằm trong optimizer không, gradient có đường về tới nó không, và sau một bước tham số có nhúc nhích thật không. Riêng đường loss phẳng chưa nói được nguyên nhân nào.
- **Xuất hiện NaN hoặc vô cực.** Tìm phép tính *đầu tiên* cho ra giá trị hỏng, rồi xem độ lớn, kiểu số và mask ở đó. Cắt gradient không cứu được phép $\log$ của số âm hay phép chia cho $0$. [BP3](lesson:bp-autograd) có ví dụ phải chặn trước phép tính hỏng.
- **Gradient ở vài tầng rất nhỏ.** Đó là một manh mối. Hãy so với độ lớn của chính tham số ở tầng ấy trước khi kết luận, vì gradient nhỏ có khi là bình thường.
- **Nghi mình viết sai backward.** So với sai phân hữu hạn như lab bên dưới, ở điểm mà hàm trơn, với đúng loss, đúng các giá trị giữ cố định và sai số cho phép hợp lý.

[[26 code]]
.title Viết backprop bằng tay rồi kiểm tra bằng sai phân
.prompt (1) Tính lại ví dụ ở F5.3. (2) Tự viết backward cho mạng hai lớp $L=\tfrac12\lVert\operatorname{relu}(XW_1)W_2-Y\rVert^2$, rồi so với gradient tính bằng cách nhích từng trọng số một chút và xem loss đổi bao nhiêu.
.explain Phần (1) cho đúng $12$, $4$, $8$ như tính tay. Ở phần (2), hai cách tính chỉ lệch nhau cỡ $10^{-10}$ (sai số tương đối). Cách làm này tên là gradient checking, và bạn nên dùng nó mỗi khi tự cài một phép tính mới. Để ý dòng `gA = gH * (A > 0)`: gradient chỉ chảy qua những nơ-ron ReLU đang mở.
[[/]]

:::warn Những chỗ hay hiểu lầm
"Backprop là thuật toán học." Backprop chỉ *tính* gradient. Việc học là của optimizer (Bài F4).

"Đã có chuẩn hóa thì khởi tạo thế nào cũng được." Chuẩn hóa làm mạng bớt nhạy với khởi tạo, nhưng khởi tạo sai vẫn làm huấn luyện chậm hoặc hỏng.

"Mạng càng sâu càng tốt." Thiếu residual và chuẩn hóa, thêm lớp có thể làm lỗi trên chính tập huấn luyện tăng lên. Chính quan sát này đã dẫn tới ResNet.
:::

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## F5.9 | Vẽ đường đi của gradient trước khi chạy autograd

Thư viện tính gradient giúp bạn, nhưng nó không biết bạn *muốn* gradient đi đâu. Vì vậy hãy vẽ đồ thị trước: nút nào phụ thuộc tham số $\theta$, nút nào ở bước này được coi là dữ liệu cố định? Với logit $Wh$, cả $W$ lẫn $h$ đều nhận gradient. Nếu bạn `detach` $h$, phần mạng tạo ra $h$ sẽ không học từ loss này nữa. Target hay advantage do mô hình tính ra cũng vậy. Giữ hay cắt đường gradient là quyết định về mục tiêu học, đừng dùng nó như mẹo cho hết báo lỗi.

[B7](lesson:b-calculus) gọi phép tính ngược này là VJP: gradient ở đầu ra được nhân với Jacobian chuyển vị của từng phép tính. Quy tắc đi kèm là một tensor được dùng nhiều lần thì cộng mọi đóng góp. Trong CNN, các cửa sổ chồng lên nhau nên cùng một pixel nhận nhiều đóng góp. Trong Transformer có weight tying, một bảng trọng số xuất hiện ở hai nơi với hai tên module, và bạn phải nhìn gradient tổng của nó.

[TF2](lesson:tf-attention-backward) và [TF3](lesson:tf-block-geometry) suy gradient cho attention, residual và chuẩn hóa. [SF4](lesson:sft-adapters) làm việc đó cho hai ma trận $A$, $B$ của adapter khi mô hình gốc đóng băng.

Muốn đi sâu theo thứ tự, bạn có hai chặng. Chặng backprop: [BP1](lesson:bp-graph) về đồ thị có nút dùng chung, [BP2](lesson:bp-tensor) về tensor và broadcast, [BP3](lesson:bp-autograd) về cách thư viện ghi và lưu. Chặng chuẩn hóa: [NM1](lesson:nm-statistics), [NM2](lesson:nm-backward) rồi [NM3](lesson:nm-initialization).

## F5.10 | Khi một giá trị đi theo hai nhánh

Quy tắc cộng đóng góp nghe đơn giản, nhưng đây là chỗ người tự viết backward hay sai nhất. Đặt $v=wx$, $y=v+v^2$, $L=y^2/2$ với $w=2$, $x=1$. Đi tới: $v=2$, $y=6$. Đi về: $dL/dy=y=6$. Nhánh thẳng góp $6$ vào $dL/dv$, nhánh bình phương góp $6\cdot2v=24$, tổng là $30$. Vì $dv/dw=x=1$ nên $dL/dw=30$.

Giờ cắt $v$ khỏi đồ thị ở nhánh bình phương: $y$ vẫn bằng $6$, loss in ra y hệt, nhưng gradient theo $w$ chỉ còn $6$. CA3 đã gặp đúng hiện tượng này với `stop_gradient`.

Ví dụ này còn báo trước một cái bẫy khi kiểm tra bằng sai phân. Nhích $w$ rồi tính lại toàn bộ thì nhánh bị cắt cũng đổi theo, và bạn nhận được $30$. Con số ấy là đạo hàm của hàm đầy đủ, còn autograd trả về $6$ cho hàm có nhánh giữ cố định. Cả hai đều đúng với câu hỏi của mình. Muốn so được, bạn phải giữ nhánh bị cắt ở giá trị cũ khi nhích. [BP1](lesson:bp-graph) và [BP3](lesson:bp-autograd) theo các nhánh như thế này kỹ hơn.

## F5.11 | Đóng băng tham số có chặn gradient đi qua không?

Không. Cho $y=wx$, $L=y^2/2$, $w=2$ đóng băng, còn $x=3$ là đầu ra của một mạng đang học. Gradient theo $x$ là $w\cdot y=2\cdot6=12$. Ta không cập nhật $w$, nhưng vẫn cần giá trị của nó để đưa gradient về cho mạng phía trước. Nếu bạn bọc cả phép nhân trong `no_grad`, đường về ấy mất hẳn. Cho nên khi dùng teacher, backbone hay adapter, hãy tách ba việc: đóng băng tham số, detach một tensor, và không ghi đồ thị.

Trường hợp ngược lại cũng đáng nhớ: một tham số xuất hiện hai lần thì cộng hai đóng góp rồi cập nhật một lần. Phép gom gradient qua nhiều micro-batch ở OP3 cũng là cộng vào cùng một bộ nhớ như vậy, và xóa bộ nhớ đó là việc của vòng huấn luyện.

## F5.12 | Gradient đúng của một bài toán sai

Gradient checking khớp tới $10^{-10}$ mà mô hình vẫn học bậy thì sao? Phép kiểm ấy chỉ nói rằng bạn đã lấy đạo hàm đúng của *hàm bạn viết*. Nó không biết nhãn đang lệch một vị trí, lớp chuẩn hóa đang gộp nhầm trục, hay padding đang được tính như dữ liệu thật. Vì vậy bên cạnh đồ thị, hãy viết ra cả đặc tả của bài toán: đầu vào, nhãn, các trục, mask, chế độ train hay eval và những gì được giữ cố định. [BP3](lesson:bp-autograd) nói tiếp về việc ghi đồ thị, còn [SF3](lesson:sft-packing) về ranh giới giữa các văn bản được ghép chung một chuỗi.

[[41 summary]]
.items
- Backprop đi ngược từ loss, nhân với đạo hàm cục bộ và cộng mọi đường. Nó tính gradient, còn cập nhật tham số là việc của optimizer.
- Cần lưu activation nên huấn luyện tốn bộ nhớ. "Ba lần forward" và "$6N$ phép tính mỗi token" là các con số ước lượng cho mạng dày có mọi phần đều học.
- He giữ trung bình bình phương của tín hiệu qua ReLU, Xavier cân bằng lượt đi và lượt về trong trường hợp gần tuyến tính.
- Residual cho gradient một lối đi thẳng, nhưng nhánh còn lại vẫn có thể triệt tiêu nó.
- Muốn hiểu một lớp chuẩn hóa, hãy hỏi nó lấy thống kê trên trục nào, lúc huấn luyện và lúc đánh giá có giống nhau không.
- Tham số đóng băng vẫn cho gradient đi qua. Và gradient đúng chưa có nghĩa là nhãn và mask đã đúng.
[[/]]

[[42 quiz]]
.qs
Q: Vì sao huấn luyện một lớp dày thường được ước lượng tốn khoảng $3$ lần forward, khi cả đầu vào lẫn trọng số đều cần gradient?
A) Loss, gradient và bước của optimizer mỗi thứ tốn một lượt
*B) Một phép nhân ở lượt đi kéo theo hai phép nhân ở lượt về
C) Lượt về phải chạy lại forward hai lần để có lại activation
D) Lượt về tính riêng cho từng mẫu rồi mới cộng gộp lại
>A) Tính loss và bước optimizer rẻ hơn nhiều so với nhân ma trận trên cả batch. Con số $3$ đếm các phép nhân ma trận lớn.
>C) Đó là chuyện của checkpointing, khi activation bị bỏ đi. Bình thường lượt đi đã lưu sẵn, lượt về chỉ việc lấy ra dùng.
>D) Cả batch được gộp trong cùng một phép nhân ma trận, không tách từng mẫu. Lượt về tốn hơn vì cần hai gradient khác nhau.
E: Lượt về cần một phép nhân cho gradient của đầu vào và một cho gradient của trọng số, cộng với lượt đi là ba. Activation thường được lưu sẵn từ lượt đi; chỉ khi dùng checkpointing mới tính lại, và khi đó tỉ lệ sẽ khác.
S: F5.4

Q: Trong khối residual $x+F(x)$, nhánh $F$ mới khởi tạo nên đạo hàm của nó gần bằng $0$. Gradient về tới đầu vào của khối ra sao?
A) Gần như mất hẳn, vì khối chưa học được gì
*B) Gần như nguyên vẹn, nhờ lối đi thẳng qua $I$
C) Lớn gấp đôi, vì có hai lối cùng đưa nó về
D) Còn một nửa, vì hai lối chia nhau gradient
>A) Đúng là $F$ chưa góp gì, nhưng gradient đâu chỉ đi qua $F$. Phép cộng $x+F(x)$ còn cho nó đi thẳng về $x$.
>C) Hai lối có cộng lại, nhưng lối qua $F$ lúc này mang về gần $0$. Gấp đôi chỉ xảy ra khi $J_F$ gần bằng $I$.
>D) Gradient không bị chia khi rẽ nhánh. Mỗi lối nhận đủ gradient từ phía sau, rồi các đóng góp được cộng lại ở $x$.
E: Gradient được nhân với $(I+J_F)^\top$. Khi $J_F$ gần bằng $0$ thì chỉ còn $I$, và nó đi qua nguyên vẹn. Hai lối cộng đóng góp với nhau chứ không chia nhau, nên nó chỉ gấp đôi khi $J_F$ cũng gần bằng $I$.
S: F5.6

Q: Một lớp dùng ReLU có $n_{\text{in}}=512$ đầu vào và $n_{\text{out}}=128$ đầu ra. Khởi tạo He đặt phương sai của mỗi trọng số bằng bao nhiêu?
A) $1/512$
*B) $1/256$
C) $1/320$
D) $1/16$
>A) Bạn dùng $1/n_{\text{in}}$, đủ cho lớp tuyến tính. ReLU bỏ mất một nửa bình phương trung bình, nên cần thêm hệ số $2$ để bù.
>C) Đây là $2/(512+128)$, công thức của Xavier. He chỉ nhìn số đầu vào.
>D) Bạn đi quá một bước: $1/16$ là căn của $1/256$, tức độ lệch chuẩn. Đề hỏi phương sai.
E: He dùng $2/n_{\text{in}}=2/512=1/256$. Lấy $1/512$ là quên bù phần ReLU đã bỏ, còn $1/320=2/(512+128)$ là công thức của Xavier. Con số $1/16$ là độ lệch chuẩn, tức căn của đáp án, nên khi gọi thư viện hãy xem hàm nhận số nào.
S: F5.1

Q: Một token có các đặc trưng khác nhau. Bạn cộng thêm $5$ vào mọi đặc trưng của nó. Trước các hệ số học được, đầu ra của LayerNorm và RMSNorm thay đổi thế nào?
A) LayerNorm thay đổi, RMSNorm giữ nguyên
*B) LayerNorm giữ nguyên, RMSNorm thay đổi
C) Cả hai giữ nguyên, vì đều đã chuẩn hóa
D) Cả hai thay đổi, vì đầu vào đã khác đi
>A) Bạn gán ngược hai lớp. LayerNorm trừ trung bình nên phần dịch biến mất, còn RMSNorm chỉ chia mà không trừ.
>C) Hai lớp chuẩn hóa theo hai cách khác nhau. RMSNorm bỏ bước trừ trung bình, nên phần dịch $5$ vẫn nằm lại trong đầu ra.
>D) Đầu vào khác không có nghĩa là đầu ra khác. Trong LayerNorm, trung bình cũng tăng đúng $5$ và bị trừ đi hết.
E: LayerNorm trừ trung bình nên phần dịch $5$ bị xóa sạch, và độ lệch quanh trung bình vẫn như cũ. RMSNorm bỏ bước trừ ấy, nên phần dịch vừa nằm lại ở tử số, vừa làm mẫu số lớn lên. Cùng gọi là chuẩn hóa nhưng chúng xóa những thứ khác nhau.
S: F5.2

Q: Mô hình ngôn ngữ nhân quả có hidden state $[B,T,D]$. Ai đó đổi `LayerNorm(D)` thành `LayerNorm(T,D)`. Chuyện gì xảy ra?
A) Đầu ra của mẫu này phụ thuộc vào mẫu khác trong batch
*B) Token đứng trước nhận được thông tin từ token đứng sau
C) Lúc đánh giá phải dùng tới thống kê tích lũy khi huấn luyện
D) Lớp này bỏ bước trừ trung bình và chỉ còn giữ phép chia
>A) Phụ thuộc mẫu khác là chuyện của BatchNorm, nó gộp theo trục $B$. Ở đây chỉ thêm trục $T$, nên mỗi câu vẫn tự tính riêng.
>C) Thống kê tích lũy là của BatchNorm. LayerNorm gộp theo trục nào cũng tính lại từ chính đầu vào đang có.
>D) Bạn đang tả RMSNorm. Đổi `normalized_shape` chỉ đổi những con số được gộp chung, phép trừ trung bình vẫn còn.
E: Gộp thêm trục $T$ nghĩa là trung bình và phương sai tính trên cả câu, gồm cả những token chưa tới lượt. Với `LayerNorm(D)`, mỗi token chỉ dùng đặc trưng của chính nó nên không rò rỉ. Phụ thuộc vào mẫu khác và dùng thống kê tích lũy là chuyện của BatchNorm.
S: F5.7

Q: Cho $y=wx$, $L=y^2/2$. Trọng số $w=2$ bị đóng băng, còn $x=3$ là đầu ra của một mạng đang học. $dL/dx$ bằng bao nhiêu?
*A) $12$
B) $0$
C) $6$
D) $18$
>B) Đóng băng chỉ có nghĩa là không cập nhật $w$. Giá trị $w=2$ vẫn tham gia phép nhân, nên gradient vẫn về được tới $x$.
>C) Bạn dừng ở $dL/dy=y=6$. Đi tiếp qua phép nhân về $x$ còn phải nhân với $w=2$.
>D) Số $18=y\cdot x$ là gradient theo $w$. Đề hỏi theo $x$, nên thừa số còn lại là $w$.
E: $y=6$ và $dL/dx=w\cdot y=12$. Đóng băng $w$ nghĩa là không cập nhật $w$, gradient vẫn đi qua phép nhân để về tới $x$, nên nó khác $0$. Dừng ở $6$ là mới có $dL/dy$, còn $18=x\cdot y$ là gradient theo $w$.
S: F5.11

Q: Gradient checking khớp tới $10^{-10}$ mà mô hình vẫn học sai. Lỗi nào vẫn có thể đang nằm trong mã?
A) Lượt về quên nhân với đạo hàm của ReLU
*B) Nhãn lệch một vị trí so với đầu vào
C) Lượt về quên chuyển vị ma trận trọng số
D) Lượt về bỏ sót một nhánh cần cộng gradient
>A) Quên đạo hàm ReLU thì gradient khác với sai phân ở những nơ-ron đang tắt. Phép kiểm sẽ lệch ngay, không thể khớp $10^{-10}$.
>C) Thiếu chuyển vị thì hoặc kích thước không khớp, hoặc con số lệch hẳn so với sai phân. Đây đúng là loại lỗi phép kiểm bắt được.
>D) Sai phân nhích trọng số rồi tính lại cả hàm, nên nó thấy đủ mọi nhánh. Bỏ sót một nhánh thì hai bên không khớp nữa.
E: Phép kiểm chỉ so đạo hàm bạn viết với hàm bạn viết. Nhãn lệch vẫn tạo ra một hàm có đạo hàm hẳn hoi, nên hai bên vẫn khớp. Ba lỗi còn lại nằm ngay trong lượt về, và sai phân sẽ cho thấy chúng.
S: F5.12
[[/]]
