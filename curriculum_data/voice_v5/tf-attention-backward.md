@lesson tf-attention-backward | TF2 | Backward của Attention: Softmax VJP, Q/K/V Gradients, Masks & Numerics
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.p.h3.p.formula.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.p.p.quiz
@title
Attention học như thế nào: đi ngược từ loss về Q, K, V
@short
Gradient của attention
@lede
Mô hình đoán sai vì attention nhìn nhầm chỗ. Tín hiệu sửa sai phải đi ngược qua value, qua softmax, rồi về tới query và key. Trên đường về, có lúc nó tắt hẳn. Ta sẽ lần theo từng chặng bằng những con số đủ nhỏ để tính nhẩm.
@studio
- Một token có trọng số attention 0,9. Bạn của bạn kết luận nó là lý do chính của câu trả lời. Dùng ví dụ "mọi value giống nhau" để chỉ ra chỗ hổng.
- Tự suy lần lượt gradient theo V, P, S, Q, K rồi kiểm tra trên ba trường hợp của bài: hai value khác nhau, hai value giống nhau, và chỉ còn một key hợp lệ.
- Trước khi đổi sang một kernel attention khác hoặc chuyển sang GQA, bạn cần ghi lại những gì về mask, dropout, độ chính xác số và shape để so sánh gradient cho công bằng?
@body

[[0 meaning]]
.why Công thức forward của attention thì ai cũng thuộc. Nhưng nó học ra sao, khi nào nó ngừng học, vì sao phải chia cho $\sqrt{d_k}$, thì phải nhìn vào gradient mới thấy. Bài này suy từng bước mà không cần ma trận Jacobian khổng lồ nào.
.learn
- Suy gradient theo value và theo trọng số, rồi đi qua softmax bằng một phép trừ trung bình.
- Suy gradient theo query và key, rồi gộp lại khi Q, K, V cùng sinh từ một $X$ hoặc khi nhiều head dùng chung K/V.
- Tính tay ba trường hợp: trọng số đều, chỉ còn một key, và mọi value giống nhau.
- Biết hàng bị che hết, dropout và sai số làm tròn làm thay đổi điều gì, và bản đồ attention cho biết được tới đâu.
.pre F6 và AT1 về attention theo chiều đi; BP2 về gradient của phép nhân ma trận và của softmax; TF1 về self-attention và cross-attention.
.next TF3 về gradient qua residual và chuẩn hóa, hai thứ bọc quanh attention; SF4 về LoRA; N5 tự xây mô hình từ đầu.
[[/]]

## TF2.1 | Chuẩn bị: bốn phép tính của chiều đi

[F6](lesson:g1-attn) đã tính attention theo chiều đi: từ Q, K, V ra đầu ra. Bây giờ ta đi chiều ngược lại. Giả sử phần sau của mạng đã báo về "tôi muốn đầu ra thay đổi thế này". Lời nhắn đó phải được dịch thành yêu cầu cho Q, cho K và cho V. Các công cụ đã có đủ ở BP2; việc của bài này là ghép chúng đúng thứ tự.

Trước hết viết gọn chiều đi, với một head:

$$S=\frac{QK^\top}{\sqrt{d_k}}+M,\qquad P=\operatorname{softmax}_{\text{hàng}}(S),\qquad Y=PV$$

$S$ là điểm số, $P$ là trọng số, $Y$ là đầu ra. $M$ là mask, bằng $0$ ở ô được nhìn và $-\infty$ ở ô bị cấm.

Ghi luôn shape để lát nữa tự kiểm tra. $Q$ là $[T_q,d_k]$, $K$ là $[T_k,d_k]$, $V$ là $[T_k,d_v]$. Vậy $S$ và $P$ là $[T_q,T_k]$, còn $Y$ là $[T_q,d_v]$.

Ta giữ ba giả định cho gọn: attention tính đầy đủ, tắt dropout, và mỗi query còn ít nhất một key hợp lệ. Nhiều chuỗi hay nhiều head chỉ là lặp lại cùng phép suy. Riêng những tham số dùng chung thì cuối cùng phải cộng các phần lại.

[[4 anim]]
% scene=attn id=anim-tf-attention-backward-1
.lens Đẩy một trọng số tới sát $0$ hoặc sát $1$ rồi để ý: ở đó gradient gần như không còn để sửa sai.
[[/]]

[[5 conceptlab]]
% model=backprop id=tf-attention-backward-lab-1
.lens Giữ nguyên phép tính chiều đi, chuyển qua lại giữa bình thường, freeze và detach. Đường nào còn đưa gradient về tới đầu vào?
[[/]]

## TF2.2 | Chặng một: qua phép trộn value

Gọi $G=\partial L/\partial Y$ là lời nhắn từ phía sau, cùng shape với $Y$. Phép tính sát đầu ra nhất là $Y=PV$, một phép nhân ma trận bình thường. Value $v_j$ góp vào đầu ra của query $i$ với hệ số $P_{ij}$, nên nó nhận lại lời nhắn của query ấy cũng với hệ số $P_{ij}$. Cộng qua mọi query thì được $P^\top G$. Làm tương tự với $P$, ta có gradient của hai thừa số:

[[8 formula]]
% công thức (giữ nguyên): D_V=P^\top G,\qquad D_P=GV^\top
.cap $D_V$ và $D_P$ là gradient của loss theo $V$ và theo $P$. Bên trái: mỗi value gom lời nhắn từ mọi query đã đọc nó.
[[/]]

Vế trái đọc thành lời: value nào được đọc nhiều thì nhận tín hiệu mạnh. Vế phải: muốn biết có nên tăng một trọng số không, hãy xem value của key đó có cùng hướng với điều phía sau mong muốn không.

Từ đây có một kết luận hơi bất ngờ. Nhìn vào một query, đầu ra là $y=\sum_j p_jv_j$. Giả sử mọi $v_j$ giống hệt nhau. Khi ấy trọng số chia kiểu gì thì $y$ vẫn vậy. Bản đồ attention có thể đậm nhạt rất rõ mà chẳng ảnh hưởng gì tới kết quả. Gradient về Q và K của query này bằng 0, trong khi V vẫn học bình thường.

Vì thế một trọng số lớn chưa cho biết token ấy *quan trọng* với câu trả lời. Còn phải xét value của nó chứa gì, rồi phép chiếu, các head sau và nhánh residual dùng nó thế nào.

## TF2.3 | Chặng hai: qua softmax, chỉ là trừ trung bình

Softmax trông đáng sợ vì mọi đầu ra phụ thuộc mọi đầu vào. Jacobian của một hàng là $\operatorname{diag}(p)-pp^\top$, ma trận $T_k\times T_k$. May là ta không cần dựng nó. Ta chỉ cần nhân nó với lời nhắn $a=\partial L/\partial p$. Phần $\operatorname{diag}(p)\,a$ cho $p_ja_j$ ở vị trí $j$. Phần $p\,(p^\top a)$ cho $p_j$ nhân với một con số chung, $p^\top a=\sum_kp_ka_k$. Trừ hai phần rồi đặt $p_j$ ra ngoài:

$$\frac{\partial L}{\partial s_j}=p_j\Big(a_j-\sum_k p_ka_k\Big)$$

Tổng trong ngoặc là trung bình có trọng số của $a$. Vậy điều quyết định là lời nhắn cho key này **lệch bao nhiêu so với trung bình**. Bạn đã gặp phép trừ này hai lần: BP2 suy nó cho softmax bất kỳ, còn F6 viết nó là $w_j(v_j-o)$, tức value của key $j$ hơn mức trung bình hiện tại bao nhiêu. Khi học RL, bạn sẽ gặp lại nó dưới tên baseline. Viết cho cả ma trận:

[[12 formula]]
% công thức (giữ nguyên): D_{S,ij}=P_{ij}\left(D_{P,ij}-\sum_k P_{ik}D_{P,ik}\right)
.cap Với mỗi query $i$: lấy gradient của từng trọng số, trừ trung bình của hàng, rồi nhân với chính trọng số đó.
[[/]]

Cộng các gradient trong một hàng lại, bạn được 0. Hợp lý thôi, vì cộng cùng một số vào mọi điểm không làm softmax đổi, nên loss không có lý do gì để muốn cả hàng cùng tăng.

Ta tính thử một ví dụ và sẽ dùng nó tới hết bài. Một query $q=0$, hai key $-1$ và $+1$, hai value $0$ và $2$, $d_k=1$, lời nhắn $G=1$.

- Chiều đi: hai điểm đều bằng $0$, nên $P=[1/2;\,1/2]$ và $Y=1$.
- Gradient theo trọng số: $D_P=[0;\,2]$, trung bình là $1$.
- Gradient theo điểm: $\tfrac12(0-1)=-\tfrac12$ và $\tfrac12(2-1)=+\tfrac12$.

Gradient dương ở key thứ hai nghĩa là tăng điểm của nó làm loss tăng, nên bước cập nhật sẽ hạ nó xuống và nâng key thứ nhất.

Nếu mask chỉ chừa lại một key, trọng số của nó luôn bằng 1, điểm số là bao nhiêu cũng vậy. Gradient theo điểm bằng 0. Token đầu tiên trong causal attention luôn rơi vào trường hợp này. Nhưng gradient theo V vẫn còn, và các nhánh khác vẫn học, nên đừng vội nói cả khối đã ngừng học.

## TF2.4 | Chặng ba: về tới query và key

Chặng cuối lại là phép nhân ma trận $S=QK^\top/\sqrt{d_k}$, nên cách làm giống chặng một:

[[17 formula]]
% công thức (giữ nguyên): D_Q=\frac{D_SK}{\sqrt{d_k}},\qquad D_K=\frac{D_S^\top Q}{\sqrt{d_k}}
.cap Query được kéo theo tổ hợp của các key, key được kéo theo tổ hợp của các query đã hỏi nó.
[[/]]

Tiếp tục ví dụ. $D_Q=-\tfrac12\cdot(-1)+\tfrac12\cdot1=1$. Còn $D_K=[0;0]$ vì nó tỉ lệ với $q$, mà $q=0$. Và $D_V=P^\top G=[1/2;\,1/2]$. Nhiều bạn ngạc nhiên khi query bằng 0 mà vẫn có gradient. Hãy nhớ đạo hàm của $qk$ theo $q$ là $k$, nên query bằng 0 không ngăn chính nó học. Nó chỉ làm các key tạm thời không học được gì từ nó.

:::slow Query bằng 0 thì ai học được, ai phải chờ?
Lấy $q=0$, $k=3$, điểm số $qk=0$. Nhích $q$ lên $0{,}1$: điểm thành $0{,}3$, tức $q$ có tác dụng. Nhích $k$ lên $3{,}1$: điểm vẫn là $0\times3{,}1=0$, tức $k$ chẳng có tác dụng gì. Gradient đo đúng chuyện đó: nhích tôi thì kết quả đổi bao nhiêu. Vì vậy trong một tích, thừa số bằng 0 vẫn học được, còn người đứng cạnh nó thì phải chờ.
:::

Giờ ghép vào mô hình thật. Trong self-attention, cả ba đều sinh từ một $X$: $Q=XW_Q$, $K=XW_K$, $V=XW_V$. Với vector viết theo hàng, gradient của phép chiếu query là $X^\top D_Q$, và phần gradient trả về $X$ qua nhánh Q là $D_QW_Q^\top$. K và V tương tự. Gradient của $X$ là **tổng ba nhánh**, cộng với residual và những nhánh khác nếu có.

Hai biến thể cần để ý:

- Trong cross-attention, query và key/value đến từ hai nguồn khác nhau, nên gradient cũng chảy về hai nơi.
- Trong GQA, nhiều head query dùng chung một head K/V. Lúc tính, K/V được lặp lên cho đủ shape, nhưng các bản lặp là cùng một tham số, nên gradient của chúng phải cộng lại.

Có người thử detach K và V cho đỡ tốn bộ nhớ. Làm vậy là cắt đi hai trong ba nhánh, và bạn đang tối ưu một bài toán khác. Nó chỉ hợp lý khi bạn cố ý coi phần ngữ cảnh là cố định. KV cache lúc inference không mang theo đồ thị gradient, nên cũng đừng đem nó vào huấn luyện rồi cho rằng gradient vẫn như cũ.

:::far LoRA khởi động bằng đúng số 0 này
LoRA ở SF4 thêm vào trọng số gốc một tích $BA$, với $B$ khởi tạo bằng 0 để lúc đầu mô hình không đổi gì. Theo lập luận về $q=0$ ở trên, $B$ học được ngay từ bước đầu, còn $A$ phải đợi tới khi $B$ khác 0. Nếu cho cả hai cùng bằng 0 thì ai cũng chờ người kia, và không ai nhúc nhích. Gặp một tích các tham số ở bất cứ đâu, câu đầu tiên nên hỏi là lúc khởi tạo thừa số nào đang bằng 0.
:::

## TF2.5 | Che hết một hàng thì ra NaN

Khi lab chạy đúng mà mô hình lớn cho ra NaN, một nghi phạm quen thuộc nằm ở đây. Cách tính softmax ổn định là trừ đi điểm lớn nhất trước khi lấy mũ, và với các điểm hữu hạn thì phân phối không đổi. Nhưng nếu mọi key đều bị che, hàng toàn $-\infty$, phép trừ thành $-\infty-(-\infty)$ và NaN xuất hiện.

Không có phân phối nào đúng cho hàng này cả. Bạn phải chọn: đừng tạo ra hàng như vậy, loại query đó khỏi phép tính, hoặc dùng một kernel có quy định rõ rồi chặn đầu ra và loss tương ứng. Tự gán phân phối đều cho nó nghĩa là cho phép nhìn những thứ vừa bị cấm.

Vài lỗi mask khác cũng hay gặp:

- Điền điểm $0$ thay vì $-\infty$ vào ô bị cấm. Vì $e^0=1$, ô ấy vẫn nhận trọng số.
- Dùng nhầm nghĩa của `True`. Trong SDPA của PyTorch, `True` là cho phép; hàm khác có thể quy ước ngược lại.
- Tưởng rằng chuyển sang chế độ eval là hết dropout. Khi gọi thẳng kernel, thứ quyết định là giá trị `dropout_p` bạn truyền vào.

## TF2.6 | Kernel nhanh thì gradient có khác không?

Các kernel gộp như FlashAttention không giữ cả ma trận $P$. Chúng chia khối và tính lại các số cần thiết khi đi ngược. Hàm toán học vẫn là một, nên công thức bạn vừa suy vẫn đúng. Do thứ tự cộng và độ chính xác số khác nhau, kết quả có thể lệch chút ít, và bạn không nên đòi hai backend giống nhau từng bit. P3 nói về phần hệ thống; ở đây ta chỉ lo phần đạo hàm.

Lab bên dưới tính tay toàn bộ gradient cho một query, không dùng autograd. Trước khi chạy, hãy đổi hai value thành $[3;3]$ rồi tự suy: nhánh nào tắt, nhánh nào vẫn học? Nếu bạn vẽ được sơ đồ shape kèm sáu gradient theo $V$, $P$, $S$, $Q$, $K$ và $X$, bạn đã nắm được bài này.

[[26 code]]
.title TF2 · Tính ngược attention cho một query
.prompt Cài hàm trả về trọng số, đầu ra và gradient theo $S$, $Q$, $K$, $V$ cho một query. Tính tay trước ba trường hợp: value $[0;2]$ với hai key hợp lệ, value $[3;3]$, và value $[0;2]$ nhưng chỉ key thứ hai được nhìn.
.explain Trường hợp đầu cho $D_S=[-1/2;\,1/2]$, $D_Q=1$, $D_K=0$. Ở hai trường hợp sau, gradient theo điểm số bằng $0$ vì hai lý do khác nhau: một bên value giống nhau, một bên chỉ còn một lựa chọn. Cả ba lần, $D_V$ vẫn khác 0.
[[/]]

## TF2.7 | Attention quá chắc chắn thì ngừng học

Công thức ở chặng hai có một thừa số $p_j$ đứng ngoài, và nó gây ra một hiện tượng đáng nhớ. Lấy hai key có điểm hơn nhau 8. Softmax cho key thắng xác suất 0,99966. Đạo hàm của xác suất ấy theo điểm của chính nó là $p(1-p)\approx0{,}000335$. Nếu hai điểm bằng nhau, đạo hàm là $0{,}25$, lớn hơn khoảng 750 lần.

Khi head đang nhìn đúng chỗ thì chẳng sao. Khi nó nhìn sai mà lại rất chắc chắn, tín hiệu sửa cũng bị nhân với con số tí hon này, nên nó rất khó quay lại. Thừa số $p(1-p)$ sẽ gây lại đúng chuyện ấy ở [C2](lesson:rlvr-escape-dynamics), khi mô hình gần như không bao giờ giải đúng một đề và RL chật vật kéo nó ra.

Đây là mặt gradient của phép chia cho $\sqrt{d_k}$, thứ mà F6 và AT1 đã giải thích bằng phương sai. Với các tọa độ độc lập, trung bình 0 và phương sai 1, tích vô hướng 64 chiều có độ lệch chuẩn 8. Nếu không chia, khoảng cách cỡ 8 giữa các điểm là chuyện thường ngày ngay từ lúc khởi tạo, và nhiều head kẹt ngay ở vạch xuất phát. Chia cho $\sqrt{64}$ đưa độ lệch chuẩn về 1.

Phép chia ấy chỉ lo phần khởi tạo. Trong lúc huấn luyện, độ dài của Q và K vẫn có thể lớn dần và đẩy softmax trở lại vùng kẹt. Một số mô hình chuẩn hóa Q và K trước khi nhân để chặn điều đó. Nếu muốn theo dõi, hãy ghi entropy của attention theo từng head. Nhiều head cùng rơi về gần 0 một lúc là chỗ nên dừng lại xem.

[[31 summary]]
.items
- Đi ngược qua softmax là trừ trung bình có trọng số rồi nhân với trọng số. Không cần dựng cả ma trận Jacobian.
- Khi value giống nhau hoặc chỉ còn một key, nhánh Q và K nhận gradient 0, nhưng V vẫn học.
- Trọng số càng sát 0 hay 1 thì tín hiệu sửa càng yếu. Chia cho $\sqrt{d_k}$ giúp tránh vùng đó lúc khởi tạo.
- Hàng bị che hết không có phân phối hợp lệ. Hãy xử lý nó có chủ đích, và kiểm tra quy ước mask, dropout của từng hàm.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Nếu muốn luyện thêm quy tắc chuỗi, [BP1](lesson:bp-graph) và [BP2](lesson:bp-tensor) giải thích vì sao gradient của tham số dùng chung phải cộng lại, và cách đi ngược qua phép nhân ma trận, broadcast và softmax. [NM2](lesson:nm-backward) làm điều tương tự với phép chuẩn hóa nằm ngay cạnh attention.

Ở chiều đi, [AT1](lesson:at-operator) bàn kỹ về mask và dropout, còn [AT3](lesson:at-streaming) cho thấy cách chia khối và tính lại khi đi ngược mà không giữ cả bản đồ trọng số.

[[35 quiz]]
.qs
Q: Một hàng softmax cho trọng số $p$, và gradient theo trọng số là $a$. Gradient theo điểm số $s_j$ là gì?
A) $p_ja_j$
*B) $p_j\big(a_j-\sum_k p_ka_k\big)$
C) $a_j-p_j$
D) $a_j(1-p_j)$
E: Nhân $\operatorname{diag}(p)-pp^\top$ với $a$. Số hạng bị trừ là trung bình của hàng, nhờ đó tổng gradient bằng 0. Đáp án ‹A› quên rằng tăng một điểm sẽ làm các trọng số khác giảm.

Q: Cho $q=0$, hai key $-1$ và $1$, hai value $0$ và $2$, $d_k=1$, gradient ở đầu ra bằng $1$. $D_Q$ và $D_K$ bằng bao nhiêu?
A) $0$ và $[0;0]$
B) $1$ và $[-1;1]$
*C) $1$ và $[0;0]$
D) $-1$ và $[1;1]$
E: $D_S=[-1/2;\,1/2]$. Nhân với các key: $\tfrac12+\tfrac12=1$. Còn $D_K$ tỉ lệ với $q$ nên bằng 0.

Q: Mọi value mà một query đọc đều giống nhau. Nhánh nào chắc chắn vẫn có thể học từ query này?
*A) V, dù gradient về điểm số, Q và K bằng 0
B) Không nhánh nào
C) Chỉ Q
D) Q và K, còn V thì không
E: Chia trọng số kiểu gì thì đầu ra vẫn thế, nên không có lý do gì để đổi điểm số. Nhưng đổi chính các value thì đầu ra đổi ngay.

Q: Mask che hết key của một query, rồi softmax chạy trên hàng toàn $-\infty$. Kết quả có ý nghĩa gì không?
A) Có, đó là phân phối đều
B) Có, vì $-\infty$ chỉ là một số rất nhỏ
C) Có, trọng số đều bằng 0 và đầu ra bằng 0
*D) Không, đây là trường hợp phải tránh hoặc xử lý theo quy ước riêng
E: Không còn key nào để chia xác suất. Cách tính trừ giá trị lớn nhất còn cho $-\infty-(-\infty)$, tức NaN.

Q: Điểm của hai key cách nhau $8$. Khi đó $p(1-p)$ vào khoảng bao nhiêu?
A) $0{,}25$
*B) $0{,}000335$
C) $0{,}02$
D) $8$
E: Key thắng có xác suất $0{,}99966$, nên $1-p$ chỉ còn khoảng $0{,}000335$. Softmax đã bão hòa và tín hiệu sửa gần như tắt. Con số $0{,}25$ là khi hai điểm bằng nhau.
[[/]]
