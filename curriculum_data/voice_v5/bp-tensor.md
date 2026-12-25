@lesson bp-tensor | BP2 | Tensor Backward từ Shape: Matmul, Broadcasting, Reductions & Shared Parameters
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Backward cho tensor: đọc shape, rồi hỏi tiếp loss là gì
@short
Backward cho tensor và broadcast
@lede
Viết backward cho ma trận, nhiều người thử chuyển vị chỗ này chỗ kia tới khi hết báo lỗi shape. Code chạy, nhưng chạy đúng chưa thì chưa biết. Bài này cho bạn một cách suy ra công thức, và một ví dụ nơi mọi shape đều hợp lệ mà loss vẫn sai.
@studio
- Cùng một lớp tuyến tính, cùng dự đoán, nhưng một lần loss là tổng dự đoán, một lần là sai số bình phương. Vì sao gradient khác nhau dù mọi shape giống hệt?
- Tự suy backward của ba phép: lớp tuyến tính, phép cộng có broadcast, softmax. Thêm một câu nữa: ma trận đối xứng dùng chung số $b$ thì gradient theo $b$ bằng bao nhiêu?
- Chọn một phép tính tensor trong code của bạn và ghi ra: shape từng tensor, trục nào bị mở rộng, trục nào bị gộp, loss chia cho gì, tham số nào dùng chung, giá trị nào phải lưu.
@body

[[0 meaning]]
.why BP1 đã cho bạn quy tắc trên từng con số. Mô hình thật thì tính trên ma trận, thêm broadcast, thêm trung bình, thêm tham số dùng chung. Bài này chuyển quy tắc ấy sang tensor mà không phải đoán mò xem chỗ nào cần chuyển vị.
.learn
- Suy ra gradient của một lớp tuyến tính theo đầu vào, trọng số và bias.
- Biết lượt về phải cộng theo trục nào khi lượt đi đã broadcast hoặc lấy trung bình.
- Tính lượt về của softmax, nơi mọi đầu ra dính vào nhau, và của tham số dùng chung ở nhiều chỗ.
- Nhận ra một gradient có shape đúng nhưng thuộc về loss khác.
.pre BP1 và B7 về quy tắc chuỗi; LA1 về nhân ma trận và phép lấy vết.
.next BP3 xem thư viện lưu gradient ở đâu; TF2 và EM1 dùng lại các quy tắc này cho attention và embedding; OP3 bàn về mẫu số của loss.
[[/]]

## BP2.1 | Gradient của một ma trận là gì?

Loss $L$ là một con số, $X$ là cả một bảng số. Nhích mỗi ô của $X$ một chút thì $L$ đổi theo, nên ta ghi độ nhạy của từng ô vào một bảng cùng kích thước. Bảng ấy là gradient $G_X$. Nó được xác định bởi một câu duy nhất: khi $X$ đổi một lượng $dX$ rất nhỏ, loss đổi

$$dL=\langle G_X,dX\rangle_F=\operatorname{tr}(G_X^\top dX)$$

tức là nhân từng cặp ô tương ứng rồi cộng lại. Ký hiệu $\operatorname{tr}$ là vết ở LA1, tổng các ô trên đường chéo, và ở đây nó chỉ là cách viết gọn phép nhân từng ô ấy. Câu này cho ta một cách làm chắc chắn: viết $dL$ ra, biến đổi tới khi có dạng trên, và thứ đứng cạnh $dX$ chính là gradient.

Bây giờ thống nhất cách xếp dữ liệu. Ma trận $X$ có shape $[N,D]$: $N$ mẫu, mỗi mẫu một hàng. Trọng số $W$ có shape $[K,D]$, bias $b$ có shape $[K]$. Lớp tuyến tính tính $Y=XW^\top+b$, ra shape $[N,K]$, trong đó $b$ được cộng vào mọi hàng. Gradient đi vào từ phía sau là $G=\partial L/\partial Y$, cũng có shape $[N,K]$. Nhớ rằng shape của $G$ không cho biết *giá trị* của nó. Muốn có giá trị, phải biết loss là gì.

[[4 anim]]
% scene=broadcast id=anim-bp-tensor-1
.lens Muốn viết backward đúng, trước hết phải biết phép nào đã mở rộng shape.
[[/]]

[[5 conceptlab]]
% model=reduction id=bp-tensor-lab-1
.lens Giữ nguyên loss trung bình của từng câu rồi đổi số token được chấm. Hai cách lấy trung bình bắt đầu khác nhau từ khi nào?
[[/]]

## BP2.2 | Lớp tuyến tính, từng bước một

Khi $X$, $W$, $b$ cùng nhích, $Y$ đổi một lượng $dY=dX\,W^\top+X\,dW^\top+db$. Thay vào $dL=\operatorname{tr}(G^\top dY)$ rồi gom riêng phần đứng cạnh mỗi vi phân. Làm thử với số hạng đầu: vết cho phép xoay vòng các thừa số, nên $\operatorname{tr}(G^\top dX\,W^\top)=\operatorname{tr}(W^\top G^\top dX)=\operatorname{tr}\big((GW)^\top dX\big)$, và thứ đứng cạnh $dX$ là $GW$. Hai số hạng kia đi y như vậy.

Mỗi hàng của $W$ được dùng cho cả $N$ mẫu nên tự nhiên có phép cộng qua các mẫu nằm trong $G^\top X$. Bias cũng vậy. Đây chính là quy tắc "cộng mọi nhánh" của BP1, viết bằng ma trận.

[[8 formula]]
% công thức (giữ nguyên): \overline X=GW,\qquad \overline W=G^\top X,\qquad \overline b=\sum_nG_{n,:}
.cap Kiểm tra shape: $[N,K][K,D]=[N,D]$ cho $X$, và $[K,N][N,D]=[K,D]$ cho $W$. Mỗi gradient có đúng shape của thứ nó thuộc về.
[[/]]

:::slow Chưa quen phép lấy vết thì nghĩ thế nào?
Lấy một mẫu, một đầu ra: $y=w_1x_1+w_2x_2+b$, và gọi $g$ là gradient đi vào $y$. Theo quy tắc gửi chéo của phép nhân ở BP1.2, $x_1$ nhận $g\,w_1$ còn $w_1$ nhận $g\,x_1$; bias nhận nguyên $g$. Công thức $\overline X=GW$ chỉ xếp các số $g\,w$ ấy thành bảng, mỗi mẫu một hàng. Còn $\overline W=G^\top X$ cộng các số $g\,x$ của mọi mẫu lại, vì cùng một $w$ đã phục vụ tất cả.
:::

Thay số nhé. Hai mẫu là $(1,2)$ và $(3,4)$, $W=(2,-1)$, $b=0$, nhãn $t$ đều bằng $1$. Dự đoán là $2-2=0$ và $6-4=2$. Với loss $\tfrac12\sum_n(y_n-t_n)^2=1$, gradient đi vào là phần sai lệch $y_n-t_n$: $G=(-1,1)$. Gradient của $W$ là $-1\cdot(1,2)+1\cdot(3,4)=(2,2)$. Gradient của bias là $-1+1=0$. Gradient của hai mẫu là $(-2,1)$ và $(2,-1)$.

Con số $0$ ở bias dễ làm bạn tưởng nó bị rơi khỏi đồ thị. Thật ra mỗi mẫu đều kéo nó, chỉ là hai lực ngược nhau vừa khít.

Giữ nguyên dự đoán, đổi loss thành tổng các dự đoán. Lúc này $G=(1,1)$, gradient của $W$ thành $(4,6)$, của bias thành $2$. Mọi shape y như cũ, mọi con số đã khác. $G$ ở đây chính là vector $u$ của BP1.4, thứ quyết định ta đang hỏi gradient của con số nào. Vì vậy điền toàn số $1$ vào `grad_outputs` không hề là một mặc định vô hại: bạn đang nói loss của mình là tổng các đầu ra. Khi tính tay, hãy ghi loss ngay cạnh phép tính.

## BP2.3 | Lượt đi nhân bản, lượt về cộng lại

Bias ở mục trước được cộng vào mọi hàng mà ta chưa hề chép nó ra. Thư viện đã làm việc ấy: broadcast là khi nó tự chép một giá trị ra nhiều ô cho khớp shape. Một giá trị dùng ở nhiều ô thì lượt về phải cộng gradient của tất cả các ô đó, nên gradient của bias mới là tổng các hàng của $G$. Ví dụ $a$ có shape $[2,1]$, $b$ có shape $[1,3]$, tổng $z=a+b$ có shape $[2,3]$. Với $L$ là tổng mọi ô của $z$, mỗi số trong $a$ được dùng $3$ lần nên nhận gradient $3$; mỗi số trong $b$ được dùng $2$ lần nên nhận $2$. Kết quả trả về phải có shape $[2,1]$ và $[1,3]$. Trả cả bảng $[2,3]$ rồi reshape cho vừa là sai.

Đổi tổng thành trung bình trên cả sáu ô thì mỗi ô chỉ còn nặng $1/6$. Gradient của $a$ thành $3/6=1/2$, của $b$ thành $2/6=1/3$. Mẫu số ở đây là số phần tử được chấm, không nhất thiết là batch size. Nếu có mask hay trọng số, lượt về phải dùng đúng số đếm mà lượt đi đã dùng. SF3 và OP3 nối tiếp chuyện này khi các câu dài ngắn khác nhau.

## BP2.4 | Vài phép khác, cùng một lối nghĩ

Hai mục vừa rồi cùng dựa vào một câu hỏi, và câu hỏi ấy giải được hầu hết các phép còn lại: mỗi ô đầu vào đã đi tới những ô đầu ra nào? Phép cộng gộp nhiều ô thành một, nên lượt về chép gradient ra khắp các ô ấy; phép trung bình thì chia thêm cho số phần tử. Phép nhân từng ô $z=x\odot y$ gửi $G\odot y$ cho $x$ và $G\odot x$ cho $y$. Phép này khác hẳn phép nhân ma trận, dù trong mã giả cả hai có khi cùng viết bằng một dấu nhân. Và nếu lượt đi có broadcast thì vẫn phải cộng về shape gốc.

Các phép chỉ xếp lại dữ liệu thì lượt về xếp ngược lại: chuyển vị thì chuyển vị ngược, reshape thì trả về shape cũ. Phép lấy hàng theo chỉ số, như tra embedding, có một điểm cần để ý: cùng một hàng được lấy hai lần thì nhận hai phần gradient và phải cộng, không được ghi đè. Còn bản thân các chỉ số là số nguyên, nên việc "chọn hàng nào" không có đạo hàm theo nghĩa thông thường.

## BP2.5 | Softmax: kéo một ô, cả hàng cùng động

Các phép ở trên đều xử lý từng ô riêng rẽ hoặc gộp đơn giản. Softmax thì khác. Vì $p_i=\exp(z_i)/\sum_j\exp(z_j)$ có mẫu số chung, tăng một logit sẽ làm mọi xác suất còn lại giảm. Jacobian đầy đủ là $J=\operatorname{diag}(p)-pp^\top$, và lượt về rút gọn thành

$$J^\top u=p\odot\big(u-\langle u,p\rangle\big)$$

Đọc bằng lời: lấy gradient đi vào, trừ đi trung bình có trọng số của nó, tức $\langle u,p\rangle=\sum_iu_ip_i$, rồi nhân với $p$. Thử với $p=(1/4,\,1/2,\,1/4)$ và $u=(1,0,0)$. Trung bình có trọng số là $1/4$, nên kết quả là $(3/16,\,-1/8,\,-1/16)$. Tổng ba số bằng $0$, và phải như thế, vì cộng cùng một lượng vào mọi logit không làm $p$ đổi. Nếu bạn chỉ dùng $p_i(1-p_i)$ cho từng ô, hai số âm kia biến mất.

Công thức $p-\text{nhãn}$ quen thuộc của cross-entropy là một trường hợp riêng: thay $u_i=-y_i/p_i$, gradient của $-\sum_iy_i\log p_i$ với nhãn $y$ cố định, vào công thức trên thì ra đúng $p-y$. Đừng đem nó thay cho lượt về của softmax ở nơi khác. [TF2](lesson:tf-attention-backward) dùng lại công thức tổng quát trong attention.

:::far Phép trừ trung bình này là một baseline
Coi $u_i$ là điểm của hành động $i$ và $p$ là policy. Khi đó $J^\top u$ là gradient của điểm kỳ vọng $\sum_ip_iu_i$ theo logit, và nó đẩy lên đúng những hành động có điểm cao hơn trung bình. Ở F3, ta chủ động trừ một baseline khỏi phần thưởng để gradient ước lượng từ mẫu bớt nhiễu, và R4 sẽ làm lại việc ấy với $V(s)$. Ở đây, khi tính chính xác trên mọi hành động, phép trừ tự hiện ra.
:::

## BP2.6 | Tham số dùng chung

Một ma trận trọng số được dùng ở mọi token, mọi bước thời gian, có khi ở hai lớp khác tên. Optimizer chỉ thấy tổng các đóng góp. Hai tên module khác nhau chưa chắc là hai tham số riêng, còn hai tensor có giá trị bằng nhau cũng chưa chắc là dùng chung. Cũng để ý: chia loss theo độ dài từng câu rồi cộng, hay cộng hết rồi chia cho tổng số token, sẽ cho mỗi đóng góp một trọng số khác nhau. Đó là khác biệt về loss, phép nhân ma trận không có lỗi gì.

Tham số còn có thể dùng chung một cách kín đáo hơn. Lấy ma trận đối xứng có hàng đầu là $(a,b)$, hàng sau là $(b,c)$, và $L=A_{12}+A_{21}$. Nếu coi bốn ô là bốn số tự do, gradient tại mỗi ô lệch đường chéo là $1$. Nhưng cả hai ô ấy là cùng một số $b$, nên gradient theo $b$ là $1+1=2$. Bất cứ khi nào ma trận được dựng từ ít tham số hơn, chẳng hạn LoRA ở SF4, bạn phải đi ngược thêm một bước qua chính phép dựng đó.

Khi mỗi máy giữ một bản sao của tham số, công thức trên từng máy không đổi. Việc gộp gradient giữa các máy, lấy tổng hay trung bình, là chuyện của [OP3](lesson:opt-training-step). Đừng nhét số máy vào đạo hàm cục bộ để chữa một phép gộp bạn chưa rõ.

## BP2.7 | Trước khi tin một hàm backward tự viết

Hãy viết ra shape của mọi tensor, trục được broadcast hoặc gộp, gradient đi vào, giá trị cần lưu và kiểu số. Sau đó kiểm bằng hai cách. Cách thứ nhất là đẳng thức $u^\top(Jv)=v^\top(J^\top u)$ ở BP1, rất nhạy với lỗi chuyển vị. Cách thứ hai là sai phân hữu hạn, cần điểm trơn và sai số cho phép hợp lý. Nên thử với $N$, $D$, $K$ khác nhau đôi một: khi hai trục tình cờ bằng nhau, lỗi nhầm trục có thể lọt qua.

Lab dưới đây tính lớp tuyến tính, broadcast và softmax trên các mảng nhỏ. Trước khi gộp, thử viết riêng đóng góp của từng mẫu vào trọng số và bias. Rồi đổi tổng thành trung bình và chỉ ra chính xác con số nào bị chia thêm. BP3 sẽ kể tiếp chuyện các con số này được cất vào `.grad` ra sao.

[[27 code]]
.title BP2 · Cùng dự đoán, hai loss, hai bộ gradient
.prompt Với hai mẫu $(1,2)$, $(3,4)$ và $W=(2,-1)$, hãy tính tay gradient của $X$, $W$, $b$ cho loss sai số bình phương, rồi cho loss là tổng dự đoán. Tính thêm lượt về của softmax với $p=(1/4,1/2,1/4)$ và kiểm tra tổng của nó.
.explain Lab cài thẳng các công thức trong bài trên danh sách Python để bạn đối chiếu từng số, không gọi autograd. Nếu kết quả của bạn đúng shape mà sai số, hãy xem lại $G$ trước tiên.
[[/]]

## BP2.8 | Dự đoán hoàn hảo mà loss vẫn bằng 0,5

Mô hình dự đoán $(0,1)$, shape $(2,)$. Nhãn cũng là $0$ và $1$, nhưng có shape $(2,1)$. Đúng hoàn toàn, nên bạn chờ loss bằng $0$. Màn hình lại hiện $0{,}5$, và không có thông báo lỗi nào.

Thủ phạm là broadcast. Khi trừ hai tensor này, thư viện mở rộng cả hai thành $(2,2)$, nên bạn nhận mọi cặp hiệu: $0-0$, $1-0$, $0-1$, $1-1$. Bình phương rồi lấy trung bình được $(0+1+1+0)/4=0{,}5$. Với $N$ mẫu, mỗi dự đoán bị so với **mọi** nhãn trong batch, và cách tốt nhất để chiều lòng tất cả là đoán giá trị trung bình của chúng.

Khi huấn luyện, bạn sẽ thấy loss giảm rồi đứng ở gần phương sai của nhãn, còn dự đoán của các mẫu thì na ná nhau. Để phòng, hãy kiểm tra `pred.shape == target.shape` ngay trước khi tính loss, và thử một batch hai mẫu đã biết đáp án. Tuy vậy broadcast không phải lúc nào cũng là kẻ xấu. Khi nhân advantage shape $(B,1)$ với log-xác suất shape $(B,T)$, bạn *muốn* mọi token của một câu nhận chung một advantage. Cứ đặt tên trục cho rõ thì người đọc code, kể cả bạn tháng sau, sẽ biết đâu là cố ý.

[[32 summary]]
.items
- Lớp tuyến tính có ba gradient: $GW$ cho đầu vào, $G^\top X$ cho trọng số, tổng các hàng của $G$ cho bias.
- Lượt đi chép ra bao nhiêu ô thì lượt về cộng lại bấy nhiêu ô. Lấy trung bình thì chia thêm cho đúng số phần tử được chấm.
- Shape khớp mới chỉ là điều kiện cần. Hãy hỏi tiếp loss là gì, và tham số nào đang được dùng chung.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[34 quiz]]
.qs
Q: Hai mẫu $(1,2)$ và $(3,4)$, $W=(2,-1)$, phần sai lệch $G=(-1,1)$, loss là nửa tổng bình phương sai số. Gradient của $W$ và của $b$?
A) $(4,6)$ và $2$
*B) $(2,2)$ và $0$
C) $(0,0)$ và $0$
D) $(-2,1)$ và $1$
E: $G^\top X=(-1,-2)+(3,4)=(2,2)$, còn tổng của $G$ bằng $0$. Đáp án ‹A› ứng với loss là tổng dự đoán.

Q: Cộng $a$ shape $[2,1]$ với $b$ shape $[1,3]$, loss là tổng mọi ô. Gradient của $a$ và $b$ ra sao?
A) Mọi phần tử đều bằng $1$
B) Cả hai có shape $[2,3]$
*C) Mỗi phần tử của $a$ nhận $3$, mỗi phần tử của $b$ nhận $2$
D) Mỗi phần tử của $a$ nhận $2$, mỗi phần tử của $b$ nhận $3$
E: Mỗi số trong $a$ được chép ra $3$ cột, mỗi số trong $b$ được chép ra $2$ hàng. Lượt về cộng lại đúng bấy nhiêu lần.

Q: Softmax cho $p=(1/4,1/2,1/4)$, gradient đi vào là $(1,0,0)$. Gradient trả về cho logit là gì?
A) $(1,0,0)$
B) $(1/4,0,0)$
C) $(1/4,-1/2,1/4)$
*D) $(3/16,-1/8,-1/16)$
E: Trừ trung bình có trọng số $1/4$ rồi nhân với $p$. Tổng phải bằng $0$, nên ‹A› và ‹B› bị loại ngay.

Q: Ma trận $A$ có hàng đầu $(a,b)$, hàng sau $(b,c)$, và $L=A_{12}+A_{21}$. Đạo hàm theo $b$?
*A) $2$
B) $1$
C) $0$
D) Không xác định
E: Số $b$ nằm ở hai ô, mỗi ô góp $1$. Nhìn gradient của từng ô riêng lẻ bạn chỉ thấy $1$.

Q: Lấy dự đoán shape $(N,)$ trừ nhãn shape $(N,1)$ thì được shape nào?
A) $(N,)$
*B) $(N,N)$
C) $(N,1)$
D) Thư viện báo lỗi
E: Cả hai bị mở rộng, nên mỗi dự đoán bị so với mọi nhãn. Chương trình vẫn chạy bình thường, vì vậy lỗi này rất khó thấy.
[[/]]
