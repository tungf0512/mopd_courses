@lesson ca-curvature | CA2 | Độ cong và Tối ưu: Taylor, Hessian, Convexity, Bước GD & Constraints
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.h3.p.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.p.quiz
@title
Độ cong và tối ưu: khi nào một điểm dừng là đáy, một bước là vừa
@short
Độ cong, tính lồi, ràng buộc
@lede
Bạn đang đi trong sương mù và chỉ cảm nhận được độ dốc dưới chân. Độ dốc bằng 0: đây là đáy thung lũng, đỉnh đồi, hay yên ngựa? Và nếu đang dốc xuống, bước dài bao nhiêu thì không văng sang sườn bên kia?
@studio
- Dùng các hàm $x^4$, $-x^4$ và $x^2-y^2$ để giải thích cho bạn bè: cực tiểu, cực đại, yên ngựa và tính lồi khác nhau ở đâu, và vì sao chỉ nhìn gradient thì không phân biệt được.
- Tự tính hai bước gradient descent với $\eta=\tfrac14$ và $\eta=1$ trong bài, kiểm tra lại bằng khai triển Taylor, rồi giải bài tìm cực tiểu của $x^2+y^2$ trên đường $x+y=1$.
- Lấy một kết luận kiểu "thuật toán đã hội tụ" mà bạn từng đọc. Viết rõ hàm mục tiêu, miền xác định, cách đo độ dài, ràng buộc nếu có, và kết luận ấy nói về cực tiểu gần đó hay cực tiểu toàn cục.
@body

[[0 meaning]]
.why Gradient chỉ biết độ dốc ngay dưới chân. Muốn nói "đây là đáy" hay "bước này an toàn" thì phải biết mặt loss cong ra sao, và cong như thế trong phạm vi rộng tới đâu. Bài này chỉ ra từng điều kiện cho phép ta đi từ thông tin tại chỗ tới một kết luận về tối ưu.
.learn
- Đọc khai triển Taylor bậc hai, phân biệt điểm dừng, cực tiểu và yên ngựa.
- Phân biệt "cong lên tại một điểm" với "lồi trên cả miền" và "lồi mạnh".
- Tính bước an toàn cho hàm bậc hai và thấy cách đổi tọa độ làm đường đi thay đổi.
- Giải một bài tối ưu có ràng buộc bằng hướng được phép đi và nhân tử Lagrange.
.pre B7 về gradient và Hessian, LA3 về trị riêng, ma trận nửa xác định dương và condition number, LA1 về không gian và hướng, CA1 về khai triển bậc nhất.
.next F4 dùng lại hệ số $1-\eta\lambda$ khi nói về optimizer và preconditioning. SF4 cho thấy cùng một bản cập nhật LoRA có nhiều cách viết. RM5 bàn về những điều bắt buộc khi có nhiều mục tiêu.
[[/]]

## CA2.1 | Từ độ dốc tới độ cong

[B7](lesson:b-calculus) đã cho ta gradient: nhích một đoạn nhỏ $d$ thì loss đổi khoảng $g^\top d$. Đó là coi mặt loss như một tấm phẳng nghiêng. Mặt loss thật thì cong, và phần cong đóng góp thêm $\tfrac12d^\top Hd$. Nếu $f$ hai lần khả vi liên tục quanh $x$, với gradient $g=\nabla f(x)$ và Hessian $H=\nabla^2f(x)$, tức ma trận các đạo hàm bậc hai, ta có

$$f(x+d)=f(x)+g^\top d+\tfrac12d^\top Hd+o(\|d\|^2).$$

Đây gọi là **khai triển Taylor** bậc hai. Trong bài này $x$ là vector cột, $f$ trả về một số, và độ dài đo theo Euclid. Bạn đã gặp số hạng mới ở CA1 mà chưa gọi tên: với $x^2$ tại 3, nhích $h=0{,}1$ thì dự đoán bậc nhất là $0{,}6$ còn tăng thật là $0{,}61$. Đạo hàm bậc hai của $x^2$ bằng 2, nên $\tfrac12\cdot2\cdot0{,}1^2=0{,}01$, đúng phần còn thiếu.

Với nhiều biến, con số $d^\top Hd$ là độ cong khi đi theo hướng $d$. Mỗi phần tử trên đường chéo của $H$ chỉ cho biết độ cong khi đi dọc đúng một trục tọa độ. Nhìn đường chéo thấy toàn số dương, ta dễ yên tâm rằng mặt loss cong lên mọi phía. Chưa chắc: nếu các số ngoài đường chéo đủ lớn, vẫn có hướng chéo mà mặt loss cong xuống. Ma trận $\begin{pmatrix}1&2\\2&1\end{pmatrix}$ ở LA3 là một ví dụ, đi theo hướng $(1,-1)$ thì độ cong bằng $-2$. Vì vậy đừng bỏ phần ngoài đường chéo chỉ để có "độ cong của từng tham số".

[[4 anim]]
% scene=ravine id=anim-ca-curvature-1
.lens Cùng một mặt loss có độ cong 1 theo hướng này và $0{,}1$ theo hướng kia. Hướng nào khiến bước đi dao động, hướng nào khiến ta phải chờ?
[[/]]

[[5 conceptlab]]
% model=gradient id=ca-curvature-lab-1
.lens Đổi learning rate hoặc độ cong. Hãy tìm ba bước: một bước làm loss giảm, một bước nhảy sang phía bên kia đáy, và một bước làm loss tăng.
[[/]]

## CA2.2 | Gradient bằng 0, rồi sao nữa?

Tại một cực tiểu nằm bên trong miền, gradient phải bằng 0, vì nếu còn dốc thì ta còn đi xuống được. Lúc này số hạng bậc nhất biến mất, còn lại $\tfrac12d^\top Hd$ quyết định mặt loss đi lên hay đi xuống.

Nếu $H$ xác định dương, tức cong lên theo mọi hướng, đó là một cực tiểu trong vùng lân cận. Nếu $H$ có cả trị riêng dương lẫn âm, đó là yên ngựa, chẳng hạn $x^2-y^2$ tại gốc: đi theo $x$ thì lên, đi theo $y$ thì xuống. Còn nếu $H$ có hướng phẳng thì dọc theo hướng ấy bậc hai cũng im lặng. Hãy so $x^4$ với $-x^4$ tại 0: cả hai có gradient bằng 0 và Hessian bằng 0, nhưng một bên là đáy, một bên là đỉnh. Phải nhìn tới bậc cao hơn mới phân biệt được.

Khi optimizer dừng vì gradient đã nhỏ, bạn mới biết mình đang ở gần một điểm dừng. Đó có thể chưa phải cực tiểu, và càng chưa cho biết mô hình làm bài tốt tới đâu. Cũng nên nhớ mọi phép thử trên đây cần hàm hai lần khả vi liên tục. Tại điểm gãy của ReLU, con số mà phần mềm chọn làm đạo hàm là một quy ước, đừng đem nó thay vào định lý này.

## CA2.3 | Tính lồi: thông tin tại chỗ có hiệu lực trên cả miền

Mọi kết luận vừa rồi đều chỉ nói về vùng lân cận. Có một loại hàm mà nhìn tại một điểm lại biết được toàn cục, gọi là hàm **lồi**: nối hai điểm bất kỳ trên đồ thị bằng một đoạn thẳng thì đồ thị không bao giờ vượt lên trên đoạn ấy. Viết ra, $f(tx+(1-t)y)\le tf(x)+(1-t)f(y)$ với mọi $x,y$ trong một miền lồi (miền chứa trọn đoạn nối hai điểm bất kỳ của nó) và $t\in[0,1]$.

Với hàm khả vi, điều này tương đương với công thức dưới đây: mọi mặt phẳng tiếp xúc đều nằm dưới đồ thị. Giờ cho gradient tại $x$ bằng 0, công thức còn lại $f(y)\ge f(x)$ với *mọi* $y$. Thế là điểm dừng trở thành cực tiểu toàn cục (khi không có ràng buộc nào khác).

Với hàm hai lần khả vi liên tục trên một miền lồi mở, tính lồi tương đương với việc Hessian không cong xuống ở **mọi** điểm. Biết điều đó tại một điểm thì chưa đủ.

Bên trên tính lồi còn hai bậc nữa. *Lồi chặt* cho nhiều nhất một cực tiểu, nhưng không hứa rằng cực tiểu tồn tại: $e^x$ lồi chặt mà cứ giảm mãi về 0, không bao giờ chạm. *Lồi mạnh* đòi độ cong ở mọi nơi ít nhất bằng một số $m>0$, viết là $H\succeq mI$. Hàm $x^4$ lồi chặt nhưng không lồi mạnh trên toàn trục số, vì tại 0 nó phẳng lì.

[[12 formula]]
% công thức (giữ nguyên): f(y)\ge f(x)+\nabla f(x)^\top(y-x)\quad\text{với mọi }x,y\text{ trong miền lồi}
.cap Mặt phẳng tiếp xúc tại $x$ luôn nằm dưới đồ thị, ở bất cứ đâu trong miền.
[[/]]

## CA2.4 | Bước dài bao nhiêu thì vừa?

Độ cong cũng trả lời câu hỏi thứ hai của người đi trong sương: bước bao xa. Hàm bậc hai là nơi ta tính được câu trả lời trọn vẹn. Cho $f(x)=\tfrac12x^\top Hx$ với $H$ đối xứng, các trị riêng nằm trong $[m,L]$ và $m>0$. Gradient là $Hx$, nên một bước gradient descent với learning rate $\eta$ cho $x_{\text{mới}}=x-\eta Hx=(I-\eta H)x$.

Xét riêng theo từng hướng riêng có trị riêng $\lambda$, tọa độ được nhân với $1-\eta\lambda$. Muốn nó co lại thì trị tuyệt đối của số này phải nhỏ hơn 1, tức $\eta\lambda<2$. Hướng cong nhất đòi hỏi gắt nhất, nên điều kiện chung là $0<\eta<2/L$. Tại đúng $\eta=2/L$, hướng ấy nhảy qua nhảy lại mãi mà không giảm.

:::slow Vì sao là 2 mà không phải 1?
Lấy một hướng duy nhất, độ cong $\lambda=4$, đáy ở 0, đang đứng tại $x=1$. Mỗi bước nhân $x$ với $1-4\eta$. Với $\eta=0{,}25$, hệ số bằng 0, tới đáy ngay. Với $\eta=0{,}4$, hệ số là $-0{,}6$: bạn nhảy sang bên kia đáy, nhưng đứng gần đáy hơn lúc đầu. Với $\eta=0{,}5$, hệ số là $-1$, sang bên kia đúng bằng khoảng cũ. Vượt quá mới là văng ra xa. Bước quá đáy vẫn được, miễn chưa quá gấp đôi.
:::

Thay số vào. Cho $H=\operatorname{diag}(1,4)$, $x=(1,1)$, nên $f=2{,}5$ và gradient là $(1,4)$. Với $\eta=\tfrac14$, ta tới $(\tfrac34,0)$ và $f=9/32$. Với $\eta=1$, ta văng tới $(0,-3)$ và $f=18$. Cùng một hướng đi xuống, chỉ khác độ dài bước, mà một bên giảm gần chín lần, một bên tăng hơn bảy lần.

Tỉ số $\kappa=L/m$ cho biết trường hợp xấu nhất co chậm tới đâu. Đây chính là **condition number** ở LA3, vì $H$ ở đây đối xứng và xác định dương nên tỉ số trị riêng trùng với tỉ số giá trị kỳ dị. Nhân cả $H$ với một số $c>0$ thì $\kappa$ giữ nguyên, nhưng bước cho phép phải chia cho $c$.

Loss của mạng nơ-ron không phải hàm bậc hai, vậy còn giữ được gì? Nếu gradient không thay đổi quá nhanh, cụ thể là $L$-Lipschitz (hai điểm cách nhau một đoạn $s$ thì gradient lệch nhau không quá $Ls$) trên miền chứa cả đoạn đường đi, thì ta vẫn có

$$f(x-\eta g)\le f(x)-\eta\left(1-\tfrac{L\eta}2\right)\|g\|^2$$

Phần trong ngoặc còn dương khi $\eta<2/L$, đúng ngưỡng vừa tìm được. Phần giảm bảo đảm $\eta\left(1-\tfrac{L\eta}2\right)$ lớn nhất tại $\eta=1/L$, nên learning rate hợp lý thường cỡ ấy. Bất đẳng thức này cần cận $L$ đúng trên cả đoạn đường, nên đo Hessian tại một điểm chưa đủ. Nó cũng chưa nói gì về SGD với gradient có nhiễu, hay về Adam.

## CA2.5 | "Dốc nhất" tùy vào cách đo độ dài

B7 đã nhắc rằng gradient chỉ hướng dốc nhất *với điều kiện* mọi bước dài bằng nhau theo Euclid. Khi ấy hướng giảm nhanh nhất là $-g/\|g\|$. Nếu bạn đo độ dài bằng $d^\top Md$ với $M$ xác định dương, coi vài hướng là "đắt" hơn các hướng khác, thì hướng dốc nhất đổi thành hướng của $-M^{-1}g$: hướng nào đắt thì bước ngắn lại. Vì thế nói "dốc nhất" là phải nói kèm cách đo, ràng buộc và hệ tọa độ.

Đổi tọa độ cũng có tác dụng y như vậy. Đặt $x=Cz$ rồi chạy gradient descent trên $z$. Quy tắc chuỗi cho gradient theo $z$ là $C^\top g_x$, nên $\Delta z=-\eta C^\top g_x$. Quy về $x$, ta được $\Delta x=-\eta CC^\top g_x$. Lấy lại ví dụ trên với $C=\operatorname{diag}(2,1)$: gradient $(1,4)$ biến thành bước đi theo $(-4,-4)$ thay vì $(-1,-4)$. Hai mô hình cho dự đoán giống hệt nhau lúc xuất phát mà đi hai con đường khác nhau. Bạn sẽ gặp lại chuyện này khi học về thang đo tham số, adapter, và ở EM2 với câu hỏi đổi cơ sở thì cái gì không đổi.

:::far Đo bước đi bằng độ đổi của câu trả lời
Tham số nhích bao nhiêu không quan trọng bằng policy đổi bao nhiêu. Nếu lấy KL, một cách đo hai phân phối khác nhau bao nhiêu, giữa policy cũ và mới làm thước, thì ở gần, thước ấy cũng có dạng $\tfrac12d^\top Fd$, và ma trận $F$ chiếm đúng chỗ của $M$ trong mục này. Hướng $F^{-1}g$ có tên là natural gradient. [KL2](lesson:kl-trust-geometry) suy ra nó, còn TRPO ở [R4](lesson:rl-ppo) đặt nó thành ràng buộc.
:::

## CA2.6 | Có ràng buộc thì đáy không cần phẳng

Tới giờ ta được đi mọi hướng. Thử cấm bớt: tìm điểm trên đường thẳng $x+y=1$ sao cho $x^2+y^2$ nhỏ nhất. Đó là điểm gần gốc nhất, chân đường vuông góc hạ từ gốc xuống đường thẳng như ở LA2, tức $(\tfrac12,\tfrac12)$. Nhưng gradient ở đó là $(1,1)$, khác 0! Không mâu thuẫn gì, vì ta đâu được đi tự do. Các hướng được phép phải giữ ta trên đường thẳng, nên $d_1+d_2=0$, và theo những hướng ấy $g^\top d=0$. Ta vẫn đứng trên sườn dốc, chỉ là con đường được phép đi đã nằm ngang.

**Nhân tử Lagrange** viết lại ý này thành phương trình: tìm điểm dừng của $f+\lambda(x+y-1)$, với $\lambda$ là một ẩn mới. Lấy đạo hàm theo $x$ và $y$ ta được $2x+\lambda=0$ và $2y+\lambda=0$, nên $x=y$. Ràng buộc $x+y=1$ buộc cả hai bằng $\tfrac12$, và $\lambda=-1$. Khi học RL có ngân sách ở R17, bạn sẽ gặp lại nhân tử này dưới dạng một hệ số phạt tự điều chỉnh.

Các phương trình ấy là điều kiện cần khi ràng buộc đủ đều đặn, chẳng hạn gradient của các ràng buộc độc lập với nhau. Chúng không tự chọn ra nghiệm tốt nhất toàn cục cho bạn. Khi ràng buộc là bất đẳng thức, còn phải xét thêm ta có đang chạm biên hay không, dấu của nhân tử và điều kiện bù trừ, gộp lại gọi là hệ KKT. Ví dụ nhỏ nhất: tìm $\min x$ với $x\ge0$. Đáp án là 0, và đạo hàm tại đó bằng 1. Chính biên giữ ta lại.

## CA2.7 | Trước khi viết "đã hội tụ"

Mỗi mục vừa rồi thêm một điều kiện, nên khi bạn định viết "thuật toán đã tìm được nghiệm tối ưu", hãy thử điền vào danh sách này: hàm mục tiêu và miền của nó là gì, có khả vi không, đo độ dài theo cách nào, có ràng buộc không, và "tối ưu" ở đây là trong vùng lân cận hay toàn cục.

Nếu bằng chứng duy nhất là gradient nhỏ, hãy viết đúng như thế. Cũng đừng gộp ba câu hỏi làm một: mặt loss cong ra sao, thuật toán có hội tụ không, và mô hình có làm tốt trên dữ liệu chưa thấy không. Lab dưới đây kiểm lại các con số của hai câu đầu trên những ví dụ nhỏ.

[[25 code]]
.title CA2 · Hai bước gradient descent và một ràng buộc
.prompt Trước khi mở mã, hãy tự tính điểm mới, loss mới và hai số hạng Taylor cho $\eta=\tfrac14$ và $\eta=1$. Sau đó thử $\eta=\tfrac12$, đúng ở ranh giới $2/L$, và đoán xem tọa độ thứ hai sẽ ra sao.
.explain Vì hàm là bậc hai, khai triển Taylor khớp chính xác. Với $\eta=\tfrac14$: $2{,}5-4{,}25+2{,}03125=0{,}28125$, tức $9/32$. Với $\eta=1$: $2{,}5-17+32{,}5=18$. Số hạng bậc nhất lớn gấp bốn, số hạng bậc hai lớn gấp mười sáu, và nó thắng. Hai dòng cuối kiểm tra bài toán có ràng buộc và bước đi sau khi đổi tọa độ.
[[/]]

## CA2.8 | Vì sao thung lũng hẹp cần hàng trăm bước?

CA2.4 nói $\kappa$ lớn thì chậm, còn chậm cỡ nào thì phải đếm. Lấy một mặt loss có độ cong 100 theo hướng dốc và 1 theo hướng thoải. Theo CA2.4, learning rate phải nhỏ hơn $2/100$ để hướng dốc không phân kỳ. Ta chọn $1/100$. Hướng dốc được nhân với $1-1=0$, tức là tới đáy chỉ sau một bước. Hướng thoải được nhân với $1-0{,}01=0{,}99$, tức là mỗi bước chỉ giảm 1%. Muốn nó giảm 100 lần phải đi 459 bước.

Condition number ở đây là $100/1$, và số bước tăng gần như tỉ lệ thuận với nó. **Hướng dốc quyết định bước lớn nhất cho phép, hướng thoải quyết định thời gian chờ.** Khổ nỗi hai hướng phải dùng chung một learning rate.

Có ba cách để bớt lệ thuộc. Momentum tích lũy vận tốc dọc hướng thoải và đưa số bước về cỡ căn bậc hai của condition number. Preconditioning cho mỗi hướng một bước riêng, và Adam là một dạng làm việc đó theo từng tọa độ. Chuẩn hóa và khởi tạo tốt thì làm mặt loss bớt lệch ngay từ đầu. Adam chỉ co giãn được theo các trục tọa độ, nên một thung lũng nằm chéo vẫn làm khó nó.

[[30 summary]]
.items
- Gradient bằng 0 chưa phải là đáy. Hessian cong lên tại một điểm cũng chưa có nghĩa là hàm lồi trên cả miền.
- Với hàm bậc hai và learning rate cố định, gradient descent hội tụ khi $0<\eta<2/L$, trong đó $L$ là độ cong lớn nhất.
- Condition number lớn thì phải chờ lâu: hướng dốc giới hạn bước đi, hướng thoải kéo dài thời gian.
- Có ràng buộc thì tại nghiệm gradient có thể khác 0. Đổi cách đo hay đổi tọa độ thì hướng "dốc nhất" cũng đổi.
[[/]]

[[31 reflist]]
[[/]]

[OP1](lesson:opt-dynamics) đi tiếp từ hàm bậc hai này tới momentum và preconditioning. [NM3](lesson:nm-initialization) kể một trường hợp lạ hơn: nhân trọng số với một hằng số không làm hàm mục tiêu thay đổi, vậy mà với learning rate cố định, đường đi lại khác hẳn.

[[33 quiz]]
.qs
Q: Tại 0, cả $x^4$ lẫn $-x^4$ đều có gradient và Hessian bằng 0. Hai thông tin ấy có đủ để phân biệt chúng không?
A) Đủ, cả hai đều là cực tiểu
*B) Không đủ, một bên là cực tiểu, một bên là cực đại
C) Đủ, cả hai đều là cực đại
D) Đủ, cả hai đều là yên ngựa
E: Khi Hessian có hướng phẳng, bậc hai không nói được gì. Số hạng bậc bốn mới quyết định hàm đi lên hay đi xuống.

Q: Với $H=\operatorname{diag}(1,4)$ và learning rate cố định, gradient descent hội tụ từ mọi điểm xuất phát khi nào?
A) Với mọi $\eta>0$
B) Khi $0<\eta<2$
*C) Khi $0<\eta<1/2$
D) Kể cả khi $\eta=1/2$, loss vẫn luôn giảm về 0
E: Cần $|1-\eta\lambda|<1$ cho cả hai hướng. Hướng cong nhất có $\lambda=4$ nên cần $\eta<2/4$. Tại đúng $1/2$, hướng ấy nhảy qua nhảy lại mà không giảm.

Q: Tìm cực tiểu của $x^2+y^2$ trên đường $x+y=1$. Nghiệm và gradient tại đó là gì?
A) $(0,0)$ và $(0,0)$
B) $(1,0)$ và $(0,0)$
C) $(1,1)$ và $(0,0)$
*D) $(1/2,1/2)$ và $(1,1)$
E: Gradient chỉ cần vuông góc với những hướng được phép đi, không cần bằng 0. Đáp án ‹A› thì không nằm trên đường thẳng.

Q: Hessian của một hàm hai lần khả vi liên tục không cong xuống ở *mọi* điểm của một miền lồi mở. Ta kết luận được gì?
*A) Hàm lồi trên miền đó
B) Hàm lồi mạnh
C) Hàm có đúng một cực tiểu
D) Mọi optimizer đều hội tụ
E: Từ khóa là "mọi điểm". Lồi mạnh cần độ cong bị chặn dưới bởi một số dương, còn cực tiểu có tồn tại hay không lại là câu hỏi khác, như $e^x$ cho thấy.

Q: Độ cong là 100 và 1, learning rate là $1/100$. Điều gì quyết định thời gian chờ?
*A) Hướng thoải, vì mỗi bước nó chỉ giảm 1%
B) Hướng dốc, vì nó cong nhất
C) Số tham số của mô hình
D) Batch size
E: Với learning rate này hướng dốc xong ngay sau một bước. Nó chỉ giới hạn bước lớn nhất được phép, còn hướng thoải mới bắt ta chờ.
[[/]]
