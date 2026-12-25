@lesson b-calculus | B7 | Giải tích đa biến cho ML: Gradient, Chain Rule, Jacobian & Hessian
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.formula.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.quiz
@title
Giải tích nhiều biến cho ML: gradient, quy tắc chuỗi, Jacobian và Hessian
@short
Giải tích nhiều biến cho ML
@lede
Một mô hình có hàng tỉ con số. Nếu nhích một số trong đó lên một chút, loss sẽ đổi bao nhiêu? Câu hỏi nhỏ ấy, được trả lời cho mọi số cùng lúc, chính là việc máy làm trong mỗi bước huấn luyện.
@studio
- Dùng ví dụ $y=x^2$ trong bài, giải thích cho một người bạn vì sao cùng một hàm $f$ tại cùng một điểm mà có lúc đạo hàm theo $x$ bằng 8, có lúc bằng 16.
- Tự suy gradient của softmax với cross-entropy, rồi JVP và VJP của hàm $g$ trong bài. Sau đó đổi các con số và tính lại bằng tay.
- Thiết kế một phép kiểm tra gradient cho hàm có một đại lượng bị `detach`, và một phép kiểm tra cho hàm có điểm gãy như ReLU. Vì sao phải đọc hai kết quả theo hai cách khác nhau?
@body

[[0 meaning]]
.why Bạn có thể gọi `loss.backward()` cả năm mà không cần biết bên trong làm gì, cho tới ngày gradient sai và không có thông báo lỗi nào. Bài này giúp bạn tự tính lại được những gì hàm ấy làm: đang lấy đạo hàm theo biến nào, giữ cố định biến nào, kết quả có hình dạng gì, và đúng trong phạm vi bao xa quanh điểm đang đứng.
.learn
- Phân biệt đạo hàm riêng với đạo hàm toàn phần, rồi suy gradient của hồi quy, logistic và softmax với cross-entropy.
- Tính JVP và VJP với hình dạng rõ ràng, và dùng chúng để giải thích backprop.
- Đọc Hessian và điểm dừng, biết khi nào được đổi chỗ đạo hàm với kỳ vọng.
- Thiết kế một phép kiểm tra gradient cho hàm trơn mà giữ đúng những thứ phải cố định.
.pre B1 về vector và phép nhân ma trận, CA1 về đạo hàm và quy tắc chuỗi với một biến.
.next F3 về gradient khi ở giữa có một lần bốc mẫu, F4 về cách biến gradient thành bước đi, F5 về backprop qua mạng sâu. R3 và R4 dùng đạo hàm của $\log\pi$ để dạy một policy. MR2 về gradient của mục tiêu mà phân phối lấy mẫu phụ thuộc policy.
[[/]]

## B7.1 | Nhích một chút thì loss đổi bao nhiêu?

Huấn luyện là sửa các tham số để loss giảm. Muốn sửa đúng hướng, ta phải biết độ nhạy: nhích một tham số lên một lượng rất nhỏ thì loss đổi theo chiều nào và nhanh cỡ nào. Đạo hàm trả lời đúng câu đó, tại đúng điểm ta đang đứng. Nó không cho biết loss đang lớn hay nhỏ, cũng không cho biết mô hình tự tin tới đâu.

Có nhiều biến thì mỗi biến có một độ nhạy riêng, và **gradient** là danh sách các độ nhạy ấy. Trong bài này ta viết vector theo cột, nên gradient của một số là một vector cột, dài bằng số biến. Khi đầu ra cũng là vector, các đạo hàm xếp thành ma trận **Jacobian**: mỗi hàng ứng với một thành phần đầu ra, mỗi cột ứng với một biến đầu vào.

Nếu xem loss như bản đồ độ cao thì gradient chỉ hướng dốc lên nhanh nhất từ chỗ bạn đứng, và hướng ngược lại là hướng xuống nhanh nhất.

Câu này có hai điều kiện đi kèm. "Nhanh nhất" được tính khi mọi bước có cùng độ dài Euclid, nên nếu bạn đo độ dài kiểu khác hay đổi cách tham số hóa thì hướng cũng đổi theo. Và nó chỉ đúng ở ngay gần chỗ đứng: bước quá dài thì vẫn có thể leo lên sườn bên kia dù đã xuất phát đúng hướng. Learning rate, preconditioning (mỗi hướng một cỡ bước riêng) và trust region (vùng mà ta còn dám tin xấp xỉ) ở các bài sau đều sinh ra từ hai điều kiện này.

[[4 anim]]
% scene=backprop id=anim-b-calculus-1
.lens Mỗi mắt xích trong hình có một độ nhạy riêng. Theo dõi cách chúng nhân với nhau khi đi ngược từ loss về đầu vào.
[[/]]

[[5 conceptlab]]
% model=backprop id=b-calculus-lab-1
.lens Phép tính xuôi giữ nguyên, chỉ đổi chế độ: bình thường, đóng băng $w$, hoặc tách $z$. Trường hợp nào gradient vẫn về được tới $x$?
[[/]]

## B7.2 | Cùng một điểm, hai đạo hàm: 8 và 16

Khi chỉ có một biến, câu "đạo hàm theo $x$" không thể hiểu nhầm. Có hai biến thì phải nói thêm: trong lúc $x$ nhích, biến kia đứng yên hay chạy theo?

Lấy $f(x,y)=x^2+xy$. **Đạo hàm riêng** theo $x$ là độ nhạy khi ta giữ $y$ đứng yên: $\partial f/\partial x=2x+y$. Tương tự, $\partial f/\partial y=x$. Tại điểm $(2,3)$, gradient là $(7,2)$.

Từ gradient ta suy ra độ nhạy theo mọi hướng. Đi theo hướng $v=(1,-1)$ một bước $\varepsilon$ thì $x$ tăng $\varepsilon$, $y$ giảm $\varepsilon$, nên xấp xỉ bậc nhất nói $f$ tăng $\varepsilon(7-2)=5\varepsilon$. Bạn thử thế $(2+\varepsilon,\,3-\varepsilon)$ vào $f$ mà xem: ra đúng $10+5\varepsilon$, vì theo hướng này các số hạng $\varepsilon^2$ tình cờ triệt tiêu. Còn nếu chỉ tăng $x$, ta được $10+7\varepsilon+\varepsilon^2$. Phần $\varepsilon^2$ dư ra là thứ mà gradient không nhìn thấy, và nó lớn dần khi bước dài ra.

Bây giờ giả sử $y$ không còn tự do mà luôn bằng $x^2$. Tăng $x$ thì $y$ cũng tăng theo, nên không thể giữ $y$ đứng yên được nữa. Thế vào ta có $f=x^2+x^3$, và **đạo hàm toàn phần** là $2x+3x^2$. Tại $x=2$, điểm đang xét là $(2,4)$. Đạo hàm riêng theo $x$ ở đó bằng $2\cdot2+4=8$, còn đạo hàm toàn phần bằng 16. Phần chênh 8 đến từ con đường thứ hai, đi vòng qua $y$: $\partial f/\partial y\cdot dy/dx=2\cdot4=8$.

:::slow Nhích thật xem có ra 16 không
Đứng ở $x=2$, $y=4$ và tăng $x$ thêm $0{,}01$. Đường trực tiếp: $f$ tăng khoảng $8\times0{,}01=0{,}08$. Đường vòng: $y=x^2$ tăng khoảng $4\times0{,}01=0{,}04$, mà $f$ nhạy với $y$ gấp 2, nên thêm $0{,}08$ nữa. Tổng là $0{,}16$, tức $16$ lần cú nhích. Giữ chặt $y=4$ thì chỉ còn $0{,}08$ đầu tiên.
:::

Ở CA1, quy tắc chuỗi nhân các độ nhạy dọc theo một con đường. Khi có nhiều con đường, ta nhân dọc từng đường rồi cộng các đường lại. Rất nhiều lỗi trong ML, như `detach` nhầm chỗ, dùng lại đặc trưng đã lưu hay quên rằng bộ lấy mẫu cũng thay đổi, đều là quên mất một con đường như thế. (`detach` là lệnh bảo thư viện coi một giá trị như hằng số, tức chặt con đường đi qua nó.)

## B7.3 | Gradient của hồi quy, suy từ một nhiễu nhỏ

Tính đạo hàm riêng từng biến một thì rất dài. Cách nghĩ "nhích một chút" cho cả gradient trong một dòng; ta thử với hồi quy tuyến tính. Cho $\theta$ có $D$ thành phần, $A$ là ma trận $N\times D$, $b$ có $N$ thành phần. Phần dư là $r=A\theta-b$ và loss là $L=\tfrac12 r^\top r$.

Nhích $\theta$ một lượng $d\theta$ thì phần dư đổi $dr=A\,d\theta$. Loss là một nửa tổng bình phương các $r_i$, nên nó đổi

$$dL=r^\top dr=r^\top A\,d\theta=(A^\top r)^\top d\theta$$

Bước cuối chỉ là viết lại $r^\top A$ dưới dạng chuyển vị. Thứ đứng trước $d\theta$ chính là gradient: $A^\top r$, có đúng $D$ thành phần như $\theta$. Hệ số $\tfrac12$ có mặt chỉ để triệt tiêu số 2 sinh ra khi lấy đạo hàm bình phương.

[[11 formula]]
% công thức (giữ nguyên): \nabla_\theta\tfrac12\|A\theta-b\|_2^2=A^\top(A\theta-b),\qquad H=A^\top A
.cap Gradient là phần dư được đưa ngược về không gian tham số qua $A^\top$. $H$ là Hessian, cho biết gradient thay đổi ra sao khi $\theta$ di chuyển.
[[/]]

Cho gradient bằng 0, bạn được $A^\top r=0$. Đó chính là phương trình chuẩn mà LA2 tìm ra bằng một góc vuông.

Thay số cho chắc tay. Cho $A=\begin{pmatrix}1&2\\0&1\end{pmatrix}$, $\theta=(1,-1)$, $b=(0,1)$. Dự đoán là $(-1,-1)$, phần dư là $(-1,-2)$, loss bằng $\tfrac12(1+4)=2{,}5$, và gradient $g=A^\top r=(-1,-4)$. Hessian là $\begin{pmatrix}1&2\\2&5\end{pmatrix}$. Nếu đi một bước $\theta-\eta g$, bậc nhất nói loss giảm $17\eta$, vì $\|g\|^2=1+16$. Nhưng còn một số hạng $\eta^2$ dương đang chờ, nên $\eta$ lớn quá thì loss tăng. Tính đúng gradient và chọn đúng learning rate là hai việc riêng.

Khi viết mã, nếu loss lấy *trung bình* trên $N$ mẫu thì gradient cũng phải chia $N$. Quên điều đó, mã và phép tính tay sẽ lệch nhau đúng $N$ lần.

## B7.4 | Đi xuôi bằng JVP, đi ngược bằng VJP

Giờ cho đầu ra cũng là vector: $g(x_1,x_2)=(x_1x_2,\;x_1^2+x_2)$. Tại $x=(2,3)$, Jacobian là $J=\begin{pmatrix}3&2\\4&1\end{pmatrix}$. Bạn có thể nghĩ về $J$ như một cái máy: đưa vào một thay đổi nhỏ của đầu vào, nó trả ra thay đổi tương ứng của đầu ra. Chẳng hạn nhích theo hướng $v=(1,-1)$ thì đầu ra đổi theo $Jv=(1,3)$. Phép tính này gọi là **JVP** (Jacobian–vector product). Nó trả lời câu hỏi "đi hướng này thì sao?" và thường tính được mà không cần dựng cả ma trận $J$.

Backprop hỏi theo chiều ngược lại. Phía sau $g$ còn một loss, và ta đã biết độ nhạy của loss theo đầu ra là $u=(2,-1)$. Ta cần độ nhạy theo đầu vào. Biến $x_1$ ảnh hưởng tới loss qua cả hai đầu ra, nên lại cộng hai con đường: $3\cdot2+4\cdot(-1)=2$. Với $x_2$ là $2\cdot2+1\cdot(-1)=3$. Hai phép cộng ấy đi dọc theo hai cột của $J$, nên viết gọn thành $J^\top u=(2,3)$, gọi là **VJP** (vector–Jacobian product).

Backprop chỉ là ghép các phép VJP từ lớp cuối về lớp đầu, nên không lớp nào phải viết ra một Jacobian khổng lồ. Loss chỉ là một con số, nên một lượt ngược cho đủ độ nhạy theo mọi tham số; đi xuôi thì mỗi tham số cần một lượt riêng (F5 đếm kỹ hơn).

Muốn bắt lỗi chuyển vị, hãy thử một đẳng thức: $u^\top(Jv)$ và $v^\top(J^\top u)$ phải bằng nhau. Ở đây cả hai đều bằng $-1$.

## B7.5 | Softmax với cross-entropy: vì sao chỉ còn $p-y$?

Đây là gradient bạn gặp ở mọi mô hình ngôn ngữ, và nó gọn đến bất ngờ. Mô hình cho mỗi lớp một điểm số thô $z_i$, gọi là logit. Softmax đổi điểm thành xác suất $p_i=e^{z_i}/S$, với $S=\sum_j e^{z_j}$. Nhãn $y$ là vector one-hot: bằng 1 ở lớp đúng, bằng 0 ở các lớp khác. Cross-entropy là $-\sum_iy_i\log p_i$, tức trừ log xác suất mà mô hình dành cho lớp đúng.

Lấy log thì phép chia thành phép trừ, $\log p_i=z_i-\log S$. Các $y_i$ cộng lại bằng 1, nên loss rút thành $\log S-\sum_i y_iz_i$. Đạo hàm của $\log S$ theo $z_i$ là $\frac1S\cdot e^{z_i}$, đúng bằng $p_i$. Đạo hàm của tổng phía sau là $y_i$. Vậy:

[[18 formula]]
% công thức (giữ nguyên): \frac{\partial L}{\partial z_i}=p_i-y_i,\qquad p=\operatorname{softmax}(z)
.cap Mỗi logit bị đẩy theo đúng phần chênh giữa xác suất mô hình đưa ra và nhãn.
[[/]]

Thử với $z=(0,\log2,0)$ và đáp án đúng là lớp ở giữa. Khi đó $p=(\tfrac14,\tfrac12,\tfrac14)$, loss bằng $\log2$, gradient là $(\tfrac14,-\tfrac12,\tfrac14)$. Các thành phần cộng lại bằng 0, và có lý do: cộng cùng một số vào mọi logit không làm softmax thay đổi, nên theo hướng ấy loss phẳng lì. Hồi quy logistic là trường hợp hai lớp chỉ có một logit $z=w^\top x$, và nó cho đúng dạng này: gradient theo $w$ là $(p-y)x$.

Gradient theo logit mới là chặng đầu, còn phải đi tiếp vào trong mạng. Nếu $z=Wh$ với $W$ là ma trận $C\times D$ thì gradient theo $W$ cho một mẫu là $(p-y)h^\top$. Nhãn mềm, tức một phân phối thay cho one-hot, cũng cho cùng công thức, miễn $y$ cố định và có tổng bằng 1. Trường hợp nhãn lại phụ thuộc tham số mà bạn không `detach`, sẽ có thêm một con đường nữa phải cộng vào, đúng như chuyện 8 và 16 ở B7.2.

:::far Một phép trừ, ba cách huấn luyện
Trong SFT, $y$ là token có sẵn trong câu mẫu. Trong chưng cất, $y$ là cả phân phối của mô hình thầy, và [KD1](lesson:kd-distributions) có đúng gradient này. REINFORCE lấy token mô hình vừa bốc làm nhãn rồi nhân thêm phần thưởng, nên [R3](lesson:rl-pg) nhìn nó như SFT có trọng số. Ba bên khác nhau ở chỗ nhãn từ đâu tới và nặng bao nhiêu.
:::

Mặt loss trong hoạt cảnh dưới đây dốc đứng theo hướng này mà thoai thoải theo hướng kia. Riêng gradient không tả được hình dạng ấy.

[[20 anim]]
% scene=ravine id=anim-b-calculus-2
[[/]]

## B7.6 | Gradient bằng 0 chưa phải là tới đáy

Khi gradient bằng 0, bậc nhất không còn gì để nói và ta phải nhìn tới bậc hai. **Hessian** $H$ là ma trận các đạo hàm bậc hai. Nó mô tả gradient thay đổi ra sao, và với hàm hai lần khả vi nó đóng góp số hạng $\tfrac12 d^\top Hd$ khi ta bước một đoạn $d$.

Lấy $L=x^2-y^2$. Tại gốc, gradient bằng 0, Hessian là $\operatorname{diag}(2,-2)$. Bước theo trục $x$ thì loss tăng, bước theo trục $y$ thì loss giảm. Chỗ đó là một yên ngựa. Gradient bằng 0 chỉ cho biết bạn đang ở một **điểm dừng**. Với bài toán lồi khả vi, điểm dừng cũng là nghiệm tốt nhất toàn cục. Mạng nơ-ron không lồi nên không được hưởng kết luận ấy.

Quay lại hồi quy, $H=A^\top A$ không bao giờ có hướng cong xuống, vì $v^\top A^\top Av=\|Av\|^2\ge0$. Nhưng nó có thể có hướng *phẳng*: nếu các cột của $A$ phụ thuộc tuyến tính thì có $v\neq0$ mà $Av=0$, và mọi $\theta$ dọc theo hướng đó cho cùng một dự đoán. Đây là cảnh "dự đoán duy nhất, hệ số thì nhiều" ở LA2, nhìn từ phía mặt loss.

Người ta hay "chữa" bằng vài cách nghe giống nhau nhưng khác hẳn: thêm regularizer hay weight decay thì đổi bài toán hoặc cách cập nhật, dùng giả nghịch đảo thì chọn một nghiệm trong số các nghiệm, còn chỉnh learning rate chỉ đổi cách đi.

## B7.7 | Khi chính phân phối lấy mẫu cũng thay đổi

Trong RL ta tối ưu một kỳ vọng $\mathbb E_{X\sim p_\theta}[f_\theta(X)]$, trong đó $\theta$ xuất hiện ở hai chỗ: trong hàm $f_\theta$ và trong phân phối $p_\theta$. Lại là chuyện nhiều con đường. Với trường hợp rời rạc hữu hạn, tập giá trị cố định, $p_\theta$ dương và khả vi, ta viết kỳ vọng thành tổng $\sum_xp_\theta(x)f_\theta(x)$ rồi dùng quy tắc tích ở CA1: mỗi số hạng cho $p_\theta\nabla f_\theta+f_\theta\nabla p_\theta$. Vì $\nabla\log p_\theta=\nabla p_\theta/p_\theta$, ta thay được $\nabla p_\theta$ bằng $p_\theta\nabla\log p_\theta$, và cả hai phần lại thành trung bình theo $p_\theta$. Đường đi qua hàm cho $\nabla f_\theta(x)$, đường đi qua phân phối cho $f_\theta(x)\nabla\log p_\theta(x)$.

Với biến liên tục, muốn đưa đạo hàm vào trong dấu tích phân thì phải có thêm điều kiện, không thể cứ viết ký hiệu là xong.

Một ví dụ kiểm được bằng tay: $X\sim\text{Bernoulli}(p)$ với $p=\sigma(\theta)$ và phần thưởng bằng chính $X$. Kỳ vọng bằng $p$ nên đạo hàm là $p(1-p)$, và đường qua phân phối, $\mathbb E[X(X-p)]$, cho đúng số đó. Thừa số $X-p$ là $\nabla_\theta\log p_\theta(X)$, cũng là $y-p$ ở B7.5 với token bốc được làm nhãn.

Ngược lại, với $X$ phân phối đều trên $(0,\theta)$, tập giá trị nở ra khi $\theta$ tăng. Nếu chỉ lấy đạo hàm log mật độ ở bên trong khoảng, ta bỏ sót phần đóng góp của biên đang chạy. Khi đọc OPD ở MR2, hãy nhớ phân biệt hai thứ: gradient đã `detach` bộ lấy mẫu, và gradient đầy đủ của mục tiêu lấy kỳ vọng.

## B7.8 | Tự giải, rồi dùng máy để tự sửa

Gấp bài lại và viết ra bốn thứ: gradient của hồi quy, JVP và VJP trong ví dụ trên, gradient của softmax, và lý do yên ngựa không phải cực tiểu. Sau đó đổi $\theta$ của bài hồi quy thành $(0,0)$ và tính lại loss cùng gradient. Đáp án: phần dư $(0,-1)$, loss $\tfrac12$, gradient $(0,-1)$. Nếu gradient theo $\theta$ của bạn có $N$ thành phần thay vì $D$, hãy quay lại phép chuyển vị. Đừng `reshape` cho hết báo lỗi.

Để kiểm tra bằng máy, lab dùng sai phân hai phía với số 64 bit như ở CA1.8: bước quá nhỏ thì phép trừ mất chữ số, bước quá lớn thì xấp xỉ thô.

Có hai cái bẫy cần tránh. Đúng tại điểm gãy của ReLU, sai phân và autograd có thể cho hai số khác nhau mà không bên nào sai. Và khi kiểm tra một loss có những đại lượng được coi là hằng số, bạn phải giữ chúng cố định trong cả hai lần nhích, nếu không bạn đang đo đạo hàm của một hàm khác. Loss khớp nhau chưa đủ để nói backward cũng khớp.

[[30 code]]
.title B7 · Kiểm tra gradient bằng ba cách
.prompt Trước khi mở mã, hãy tự tính gradient của cross-entropy tại $z=(0,\log2,0)$, rồi $Jv$ và $J^\top u$ cho hàm $g$. Sau đó đổi `step` thành $10^{-2}$ rồi $10^{-12}$ và đoán xem sai phân lệch vì lý do nào ở mỗi đầu. Chương trình sẽ dừng ở phép so sánh, và đó là điều ta muốn thấy.
.explain Gradient tính tay, sai phân hai phía và autograd của PyTorch cùng cho $(0{,}25;\,-0{,}5;\,0{,}25)$. Mã còn in ra JVP $(1,3)$, VJP $(2,3)$ và hai trị riêng $-2$ và $2$ của Hessian tại điểm yên ngựa.
[[/]]

[[31 summary]]
.items
- Nói tới gradient là phải nói rõ: của số nào, theo biến nào, và những gì đang được giữ cố định.
- Quy tắc chuỗi là cộng đủ mọi con đường. Backprop làm việc đó bằng các phép VJP mà không cần viết ra Jacobian.
- Gradient bằng 0 mới chỉ là điểm dừng. Muốn biết đó có phải đáy hay không thì phải xem độ cong.
- Kiểm tra gradient bằng số cần đúng hàm, đúng thứ được cố định, và tránh điểm gãy.
[[/]]

[[32 reflist]]
[[/]]

Nếu bạn muốn chắc hơn ở phần nền, [CA1](lesson:ca-limits) xây lại giới hạn, đạo hàm và tích phân từ một biến. [CA2](lesson:ca-curvature) đi sâu vào khai triển Taylor, tính lồi và ràng buộc. [CA3](lesson:ca-expectations) tính đủ mọi con đường khi lấy đạo hàm của kỳ vọng, kể cả phần biên đang chạy.

[[34 quiz]]
.qs
Q: Logit là $(0,\log2,0)$, đáp án đúng là lớp ở giữa. Gradient của cross-entropy theo logit là gì?
*A) $(0{,}25;\,-0{,}5;\,0{,}25)$
B) $(0{,}25;\,0{,}5;\,0{,}25)$
C) $(-0{,}25;\,0{,}5;\,-0{,}25)$
D) $(0;\,-0{,}31;\,0)$
>B) Đây mới là $p$, xác suất sau softmax. Bạn còn phải trừ nhãn $(0,1,0)$, nên số ở giữa là $0{,}5-1$.
>C) Bạn đã lấy $y-p$. Đó là hướng nên đi để giảm loss, còn gradient chỉ hướng loss tăng nên là $p-y$.
>D) Con số $-0{,}31$ là $\log2-1$, tức là trừ nhãn thẳng vào logit. Phải cho logit qua softmax trước rồi mới trừ.
E: Softmax cho $p=(\tfrac14,\tfrac12,\tfrac14)$, trừ đi nhãn $(0,1,0)$ là ra. Ba kết quả còn lại đến từ việc quên trừ nhãn, lấy $y-p$ thay vì $p-y$, và trừ nhãn thẳng vào logit mà quên softmax. Dấu âm ở giữa có nghĩa là tăng logit đúng thì loss giảm.
S: B7.5

Q: Hàm $g$ nhận $2$ số và trả ra $3$ số. Theo quy ước của bài, Jacobian của nó có hình dạng nào?
A) $2\times3$
*B) $3\times2$
C) $3\times3$
D) $2\times2$
>A) Đây là hình dạng của $J^\top$, thứ dùng khi đi ngược. Theo quy ước của bài, mỗi hàng là một đầu ra, nên $J$ có $3$ hàng.
>C) Có $3$ đầu ra nên đúng là $3$ hàng, nhưng mỗi cột ứng với một đầu vào mà ở đây chỉ có $2$ đầu vào.
>D) Hai cột cho hai đầu vào thì đúng. Còn số hàng phải bằng số đầu ra, và hàm này trả ra $3$ số.
E: Mỗi hàng ứng với một đầu ra, mỗi cột ứng với một đầu vào. Nhờ vậy $Jv$ nhận vector $2$ thành phần và trả ra vector $3$ thành phần. Hình dạng $2\times3$ là của $J^\top$, thứ dùng khi đi ngược.
S: B7.1

Q: $L=x^2-y^2$ có gradient bằng $0$ tại gốc. Kết luận nào đúng về điểm này?
A) Là cực tiểu, vì gradient ở đó bằng $0$
B) Là cực tiểu, vì đi theo trục $x$ thì loss tăng
*C) Là yên ngựa, vì Hessian có cả hai dấu
D) Là chỗ phẳng, vì bậc hai cũng triệt tiêu
>A) Gradient bằng $0$ mới nói đây là điểm dừng. Thử bước theo trục $y$: tại $(0;\,0{,}1)$ loss là $-0{,}01$, thấp hơn ở gốc.
>B) Bạn mới thử một hướng. Đi theo trục $y$ thì loss giảm, mà cực tiểu thì hướng nào cũng không được giảm.
>D) Bậc hai ở đây không triệt tiêu: Hessian là $\operatorname{diag}(2,-2)$. Rời gốc một chút là loss đổi ngay, lên theo $x$ và xuống theo $y$.
E: Hessian là $\operatorname{diag}(2,-2)$: theo $x$ loss tăng, theo $y$ loss giảm. Chỉ thử trục $x$ rồi kết luận cực tiểu là bỏ sót hướng đi xuống. Gradient bằng $0$ mới cho biết đây là điểm dừng.
S: B7.6

Q: Loss của bạn có advantage đã `detach`. Khi kiểm tra gradient bằng sai phân hai phía, bạn xử lý advantage thế nào?
A) Tính lại nó ở mỗi lần nhích, đúng như lúc huấn luyện
*B) Tính nó một lần, rồi dùng lại cho cả hai lần nhích
C) Bỏ nó ra khỏi loss, vì nó không nhận gradient
D) Nhích cả nó một bước nhỏ, cùng lúc với tham số
>A) Tính lại thì advantage đổi theo tham số, và sai phân đo luôn cả phần đổi ấy. Autograd lại coi nó là hằng số, nên hai số sẽ lệch nhau.
>C) Không nhận gradient khác với không có tác dụng. Advantage vẫn nhân vào từng số hạng, bỏ nó đi là kiểm tra một loss khác.
>D) Nhích cả advantage thì bạn đo độ nhạy theo hai thứ cùng lúc. Phép kiểm tra này chỉ nhích tham số, mọi thứ bị `detach` phải đứng yên.
E: `detach` nghĩa là coi advantage như hằng số, nên khi nhích tham số nó phải đứng yên. Nếu tính lại, bạn đang đo đạo hàm của một hàm khác và hai bên sẽ lệch nhau. Nó cũng không thể bị bỏ đi, vì nó vẫn là hệ số nhân trong gradient.
S: B7.8
[[/]]
