@lesson opt-dynamics | OP1 | Động lực học Tối ưu: Momentum, Nesterov, Preconditioning & Newton
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Optimizer có trí nhớ: momentum, Nesterov và Newton
@short
Momentum, Nesterov, Newton
@lede
Gradient vừa đổi chiều mà tham số vẫn trôi tiếp theo hướng cũ. Mã không sai: optimizer đang nhớ những bước trước. Bài này theo dõi trí nhớ ấy qua từng bước, bằng những con số đủ nhỏ để tính tay.
@studio
- Dùng ví dụ $L(\theta)=\theta^2/2$ đi hai bước để giải thích cho một người bạn ba thứ khác nhau: gradient, trạng thái của optimizer, và bước đi thật của tham số.
- Tự suy công thức truy hồi của heavy-ball trên hàm bậc hai, tính lại $0{,}72$ và $0{,}729$ cho hai quy ước, rồi chỉ ra vì sao bước Newton trên $-x^2/2$ lại đi lên đỉnh.
- Bạn muốn so hai optimizer cho công bằng. Lập danh sách những thứ phải giữ giống nhau hoặc phải ghi lại: hàm mục tiêu, cách lấy mẫu, công thức cập nhật, trạng thái ban đầu, lịch learning rate và ngân sách tính toán.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Nhiều hiện tượng khó hiểu trong log, như loss lắc lư hay mô hình trôi tiếp sau khi đổi dữ liệu, có gốc ở bộ nhớ của optimizer. Theo dõi được bộ nhớ này qua vài bước tính tay, bạn sẽ phân biệt được đâu là hành vi bình thường, đâu là lỗi.
.learn
- Tính hai bước momentum theo dạng tổng và dạng EMA, rồi đổi được giữa hai dạng.
- Đọc nghiệm của phương trình đặc trưng để biết khi nào hội tụ, khi nào dao động, khi nào phân kỳ.
- Nhận ra các quy ước Nesterov khác nhau dù trùng tên.
- Phân biệt hướng giảm tại chỗ, độ cong mà Newton dùng, và chi phí thật của mỗi bước.
.pre F4 về các optimizer, B7 về gradient, LA3 về trị riêng và condition number, CA2 về giới hạn learning rate; PB2 về lấy mẫu và moment.
.next OP2 về trạng thái của Adam và weight decay, OP3 về một bước huấn luyện đầy đủ, SF4 về tham số hóa của optimizer.
[[/]]

## OP1.1 | Gradient và bước đi là hai thứ khác nhau

[F4](lesson:g1-optim) đã giới thiệu các optimizer, còn [CA2](lesson:ca-curvature) đã tìm giới hạn learning rate cho hàm bậc hai. Ở đó mỗi bước chỉ phụ thuộc chỗ đang đứng. Có thêm trí nhớ thì phải theo dõi cả chuỗi.

Gọi $g_t=\nabla L(\theta_{t-1})$ là gradient tại chỗ đang đứng, và $\Delta\theta$ là quãng tham số thật sự dịch đi. Với gradient descent thường, hai thứ này chỉ khác một hệ số: $\Delta\theta=-\eta g$. Khi ấy theo xấp xỉ bậc nhất, tức là coi mặt loss phẳng quanh điểm đang đứng, loss đổi một lượng $g^\top\Delta\theta=-\eta\lVert g\rVert^2$. Số này luôn âm khi $g\ne0$, nên loss đi xuống. Dù vậy một bước quá dài vẫn có thể làm loss tăng vì độ cong, như CA2 đã cho thấy.

Thêm momentum vào thì ngay cả quan hệ đơn giản kia cũng mất. Bước đi giờ phụ thuộc cả những gradient cũ mà optimizer còn nhớ. Bộ nhớ ấy gọi là **trạng thái** của optimizer; nó nằm bên cạnh trọng số, không phải một phần của mô hình. Vì vậy, lan truyền ngược đúng chưa đủ để nói bước này làm loss giảm trên batch hiện tại, càng chưa nói được gì về dữ liệu mới. Muốn biết, ta phải viết hẳn ra trạng thái thay đổi thế nào qua từng bước.

[[5 anim]]
% scene=ravine id=anim-opt-dynamics-1
.lens So gradient descent với momentum trên cùng một thung lũng. Hãy để ý lúc momentum vẫn đi tiếp một đoạn dù dốc đã đổi chiều.
[[/]]

[[6 conceptlab]]
% model=momentum id=opt-dynamics-lab-1
.lens Cho gradient mới ngược dấu với lịch sử. Gradient mới phải lớn tới đâu thì bước đi mới chịu quay đầu?
[[/]]

## OP1.2 | Tính tay hai bước momentum

Ta chọn một quy ước rồi giữ nó suốt bài. Đây là heavy-ball dạng tổng, với $v_0=0$ và $0\le\beta<1$:

$$v_t=\beta v_{t-1}+g_t,\qquad \theta_t=\theta_{t-1}-\eta v_t$$

Lấy $L(\theta)=\theta^2/2$, nên gradient bằng chính $\theta$. Xuất phát ở $\theta_0=1$ với $\beta=0{,}9$, $\eta=0{,}1$.

- Bước 1: $g_1=1$, $v_1=1$, nên $\theta_1=1-0{,}1=0{,}9$.
- Bước 2: $g_2=0{,}9$, $v_2=0{,}9\times1+0{,}9=1{,}8$, nên $\theta_2=0{,}9-0{,}18=0{,}72$.

Gradient descent thường ở bước 2 sẽ dừng ở $0{,}81$. Đạo hàm giống hệt, chỉ khác là momentum còn mang theo cú đẩy của bước đầu. Cũng vì thế, khi gradient đổi dấu, $v$ có thể vẫn giữ dấu cũ thêm vài bước và đẩy loss hiện tại tăng lên.

Nếu gradient cứ giữ nguyên bằng $g$ thì $v_t=\dfrac{1-\beta^t}{1-\beta}\,g$, lớn dần tới $g/(1-\beta)$. Nhiều thư viện và bài báo lại viết dạng EMA, $m_t=\beta m_{t-1}+(1-\beta)g_t$, trong đó hệ số $1/(1-\beta)$ ấy bị triệt mất. So hai công thức từ cùng trạng thái đầu bằng 0, ta thấy $m_t=(1-\beta)v_t$ ở mọi bước. Vậy muốn hai dạng đi cùng một đường, learning rate của dạng EMA phải lớn gấp $1/(1-\beta)$ lần, và trạng thái ban đầu cũng phải đổi thang theo.

## OP1.3 | Khi nào nó hội tụ, khi nào nó lắc?

Hai bước thì tính tay được, còn hai nghìn bước thì cần cách khác. Trên hàm bậc hai có độ cong $\lambda>0$, gradient là $g_t=\lambda\theta_{t-1}$, và ta có thể bỏ hẳn $v$ khỏi hai phương trình trên. Bước trước cho $\eta v_{t-1}=\theta_{t-2}-\theta_{t-1}$, tức quãng vừa đi, đổi dấu. Thay vào $\theta_t=\theta_{t-1}-\beta\,\eta v_{t-1}-\eta\lambda\theta_{t-1}$ rồi gom lại, chỉ còn $\theta$:

$$\theta_t=(1+\beta-\eta\lambda)\,\theta_{t-1}-\beta\,\theta_{t-2}$$

Mỗi vị trí được tính từ hai vị trí trước đó. Ta thử tìm nghiệm có dạng $\theta_t=r^t$, tức mỗi bước nhân với cùng một số $r$, giống hệ số $1-\eta\lambda$ của gradient descent. Thay vào và chia cho $r^{t-2}$, ta được một phương trình bậc hai theo $r$:

[[12 formula]]
% công thức (giữ nguyên): r^2-(1+\beta-\eta\lambda)r+\beta=0,\qquad 0\le\beta<1,\quad 0<\eta\lambda<2(1+\beta)
.cap Trong khoảng này cả hai nghiệm có độ lớn nhỏ hơn 1, nên $\theta$ co dần về đáy.
[[/]]

Giới hạn $2(1+\beta)$ đến từ lúc một nghiệm chạm $r=-1$: mỗi bước nhảy sang bên kia, xa y như cũ. Thay $r=-1$ vào phương trình được $1+(1+\beta-\eta\lambda)+\beta=0$, tức $\eta\lambda=2(1+\beta)$. Gradient descent thường, $\beta=0$, trả lại đúng giới hạn $2$ của F4.

Nếu hai nghiệm là số phức, $\theta$ vừa co vừa lắc qua lại, và loss có thể tăng ở vài bước trước khi về đáy. Vậy một đường loss lắc lư chưa đủ để kết luận gradient sai hay phải hạ learning rate.

:::slow Con số $r$ cho biết điều gì?
Quên dấu và số phức đi, chỉ nhìn độ lớn của $r$: đó là phần khoảng cách tới đáy còn lại sau mỗi bước. Tích hai nghiệm bằng $\beta$, nên khi chúng là số phức, cả hai có độ lớn $\sqrt\beta$.

Ví dụ của ta có $\beta=0{,}9$, $\eta\lambda=0{,}1$, rơi đúng trường hợp ấy. Mỗi bước còn lại khoảng $\sqrt{0{,}9}\approx0{,}95$. Gradient descent thường còn $1-0{,}1=0{,}9$. Về lâu dài, momentum ở đây chậm hơn.
:::

Vậy momentum lợi ở đâu? Ở lòng thung lũng thoải, nơi $\eta\lambda$ rất nhỏ. Với $\eta\lambda=0{,}001$, gradient descent mỗi bước còn $0{,}999$, tức gần như đứng yên. Momentum có nghiệm lớn nhất khoảng $0{,}989$, co nhanh hơn chừng 11 lần, vì những cú đẩy nhỏ cùng chiều được cộng dồn. Nhưng $\beta$ lớn không tự xóa đi khó khăn của thung lũng hẹp. Toàn bộ phân tích này dành cho hàm bậc hai, không nhiễu, tham số cố định. Với Adam hay mạng nơ-ron, nó giúp bạn có trực giác, chưa phải một giới hạn dùng được.

## OP1.4 | Nesterov: nhìn trước một chút rồi mới đo dốc

Heavy-ball đo dốc ở chỗ đang đứng, rồi mới trượt theo quán tính. Ý của Nesterov là: đằng nào cũng sắp trượt, sao không đo dốc ở chỗ sắp tới? Một cách viết ý đó là tính gradient tại $\theta_{t-1}-\eta\beta v_{t-1}$ rồi mới cập nhật $v_t$. Với ví dụ trên, bước đầu vẫn cho $\theta_1=0{,}9$ vì chưa có quán tính. Ở bước hai, điểm nhìn trước là $0{,}9-0{,}1\times0{,}9\times1=0{,}81$, nên $v_2=0{,}9+0{,}81=1{,}71$ và $\theta_2=0{,}729$. Nó đi ngắn hơn heavy-ball một chút, vì đã thấy trước dốc sẽ thoải đi.

Khi mở mã nguồn, đừng dừng lại ở chữ "Nesterov". Tài liệu SGD của PyTorch mô tả bộ nhớ, dampening, cách khởi tạo và bước Nesterov theo quy ước riêng, trong đó learning rate nằm ngoài bộ nhớ. Nếu learning rate thay đổi theo thời gian, đặt nó bên trong hay bên ngoài sẽ cho các bước cũ những trọng số khác nhau. Vì vậy trước khi so hai bản cài đặt hoặc chuyển checkpoint, hãy viết công thức của cả hai cạnh nhau, kể cả trạng thái ban đầu.

## OP1.5 | Bẻ hướng bước đi: preconditioning và Newton

Cho tới giờ mọi hướng vẫn dùng chung một learning rate, và đó là gốc của khó khăn trong thung lũng hẹp. Một cách khác là đổi luôn hướng đi, bằng cách nhân gradient với một ma trận: $\Delta\theta=-\eta Pg$. Nếu $P$ đối xứng và xác định dương thì $g^\top\Delta\theta=-\eta\,g^\top Pg<0$ với mọi $g$ khác 0, tức là vẫn đi xuống, ít nhất khi bước đủ nhỏ. $P$ đường chéo thì co giãn riêng từng tọa độ, $P$ đầy đủ còn trộn các tọa độ với nhau. Muốn biết $P$ có giúp không, hãy xét độ cong của bài toán **sau khi** đã biến đổi, đừng chỉ nhìn độ lớn gradient ở một batch.

Phương pháp Newton chọn $P=H^{-1}$, nghịch đảo của ma trận độ cong. Trên một cái bát bậc hai, nó tới đáy trong một bước. Nhưng thử với $L(x)=-x^2/2$ tại $x=1$: $g=-1$, $H=-1$, bước Newton là $\Delta=-H^{-1}g=-(-1)(-1)=-1$. Nó đưa $x$ về $0$, và loss **tăng** từ $-\tfrac12$ lên $0$, đúng đỉnh đồi. Newton đi tìm chỗ gradient bằng 0, mà đỉnh đồi cũng là một chỗ như thế. Vì loss của mạng nơ-ron có nhiều vùng cong xuống, người ta phải thêm damping (cộng một số dương vào độ cong trước khi nghịch đảo) hoặc dùng một xấp xỉ độ cong bảo đảm xác định dương.

Có hướng rồi, còn phải chọn đi bao xa. Line search thử thẳng: bắt đầu với $\alpha$ lớn, giảm dần cho tới khi loss giảm đủ nhiều theo điều kiện Armijo

$$L(\theta+\alpha d)\le L(\theta)+c\,\alpha\,g^\top d,\qquad 0<c<1$$

trong đó $d$ là một hướng đi xuống. Khác với lịch learning rate định sẵn, cách này phải tính loss thêm vài lần mỗi bước. BFGS và L-BFGS thì ước lượng độ cong từ những lần thay đổi trước của tham số và gradient, nên không cần dựng cả ma trận Hessian. Khi dùng chúng trong thư viện, hàm tính loss có thể bị gọi nhiều lần trong một bước. Nếu bên trong có dropout hay một bộ đếm, bạn phải kiểm soát chúng, và đừng đếm mỗi lần gọi là một bước optimizer.

## OP1.6 | "Ít bước hơn" có phải là rẻ hơn không?

Mọi phép tính ở trên giả định gradient chính xác. Gradient thật luôn có nhiễu: như F4 đã nói, trung bình của $B$ mẫu độc lập, cùng phân phối, tại cùng $\theta$ có hiệp phương sai $\Sigma/B$, với $\Sigma$ là hiệp phương sai của một mẫu. Bốc không hoàn lại từ tập hữu hạn thì cần một hệ số hiệu chỉnh. Trọng số thích ứng, dữ liệu tương quan hay lớp phụ thuộc batch thì có thể đổi cả hàm mục tiêu, nên trước khi gọi gradient mini-batch là "không lệch", hãy nói rõ nó không lệch so với mục tiêu nào. Nhiễu đôi khi có ích trong thí nghiệm, nhưng chưa có định lý nào hứa rằng thêm nhiễu sẽ luôn thoát điểm yên ngựa hay giúp mô hình giữ kỹ năng cũ.

Khi so hai optimizer, số bước là thước đo dễ gây hiểu lầm nhất. Một phương pháp bậc hai có thể cần ít bước hơn hẳn, trong khi mỗi bước lại tính loss và gradient nhiều lần. Để so cho công bằng, hãy giữ giống nhau điểm khởi đầu, thứ tự dữ liệu, số lần tính gradient, số token, và cả công sức tinh chỉnh dành cho mỗi bên.

## OP1.7 | Tự ghi sổ từng bước

Cách học phần này nhanh nhất là kẻ một bảng. Mỗi dòng là một bước, các cột là $\theta$, $g$, trạng thái $v$, learning rate và $\Delta\theta$, rồi thêm hai cột cuối: loss dự đoán theo bậc nhất và loss thật. Lab bên dưới in sẵn các cột $g$, $v$, $\theta$ và loss cho heavy-ball và bản nhìn trước, trên hàm $\theta^2/2$; phần còn lại bạn tự điền. Hãy thử thêm một dòng: dừng sau bước 1, giữ $\theta$ nhưng xóa $v$ về 0 rồi chạy tiếp. Mô hình dự đoán y hệt lúc trước khi dừng, vậy mà bước tiếp theo lại khác. Đó là chuyện xảy ra khi checkpoint chỉ lưu trọng số.

Trong một báo cáo thật, hãy ghi hàm mục tiêu, cách lấy mẫu, công thức cập nhật và quy ước, trạng thái ban đầu, lịch learning rate, giả định về độ cong và ngân sách. Có đủ những thứ đó rồi, câu hỏi "optimizer nào nhanh hơn" mới có nghĩa. OP2 sẽ mổ xẻ trạng thái của Adam, còn OP3 nối bước đi này với việc gộp gradient, clip và huấn luyện hỗn hợp độ chính xác.

[[27 code]]
.title OP1 · Theo dõi momentum qua từng bước
.prompt Tính tay hai bước cho cả hai quy ước trước khi mở mã. Sau đó đổi $\beta$ từ $0{,}9$ xuống $0{,}5$ và đoán xem $\theta_2$ của hai quy ước gần nhau hơn hay xa nhau hơn.
.explain Mã viết rõ một quy ước heavy-ball và một quy ước nhìn trước, trên hàm $\theta^2/2$ không nhiễu. Đây không phải bản sao của SGD trong PyTorch, nên đừng lấy số ở đây để kiểm tra thư viện.
[[/]]

## OP1.8 | Tắt gradient, quả bóng còn lăn bao xa?

Bảng ở mục trước cho thấy $v$ còn đó khi $g$ đã đổi. Ta đo riêng phần còn sót ấy. Giả sử vận tốc đang là $1$, và từ giờ gradient bằng $0$. Theo quy ước của bài, $v\leftarrow0{,}9v+g$, nên các bước tiếp theo dài $0{,}9$; $0{,}81$; $0{,}729$ và cứ thế, tính theo đơn vị learning rate. Cộng cả chuỗi lại, quả bóng còn trôi thêm $0{,}9/(1-0{,}9)=9$ lần learning rate dù không còn ai đẩy.

Vì thế momentum hay vượt quá đáy rồi mới quay lại. Với $\beta=0{,}99$, quãng trôi là $99$ lần. Còn khi gradient giữ nguyên bằng $1$, vận tốc tiến tới $1/(1-0{,}9)=10$ với $\beta=0{,}9$, và tới $100$ với $\beta=0{,}99$. Nên trong quy ước này, đổi $\beta$ từ $0{,}9$ sang $0{,}99$ mà quên chỉnh learning rate cũng giống như tăng bước đi lên 10 lần. Trong quy ước EMA với $\beta=0{,}9$, hệ số $1-\beta$ làm vận tốc nhỏ đi 10 lần, nên learning rate của hai quy ước không chép sang nhau được.

Điều này đáng nhớ nhất khi bạn đổi dữ liệu hay nhiệm vụ giữa chừng. Vận tốc cũ vẫn đẩy mô hình về phía nhiệm vụ trước trong vài chục bước đầu. Giữ hay xóa trạng thái optimizer lúc chuyển giai đoạn đều có lý do riêng, miễn là bạn chọn có chủ ý và ghi lại. [MT3](lesson:mt-continuation-retention) quay lại chuyện này khi huấn luyện tiếp từ một checkpoint.

:::far Cùng công thức ấy, nhớ một thứ khác
Bộ nhớ $v\leftarrow\beta v+g$ sẽ trở lại ở [R7](lesson:rl-td) dưới tên eligibility trace. Mỗi trạng thái mang một dấu vết: cộng $1$ khi được ghé, rồi phai theo hệ số $\gamma\lambda$ sau mỗi bước ($\lambda$ ở đó là một tham số của TD, không phải độ cong). Momentum nhớ các gradient vừa qua để biết nên đi đâu. Trace nhớ các trạng thái vừa qua để biết sai số hôm nay phải chia về cho những ai.
:::

[[32 summary]]
.items
- Bước đi thật do gradient, bộ nhớ, trạng thái ban đầu và vị trí của learning rate cùng quyết định. Cùng tên momentum chưa chắc cùng đường đi.
- Trên hàm bậc hai, heavy-ball hội tụ khi $0<\eta\lambda<2(1+\beta)$, và có thể lắc lư trên đường về.
- Nhân gradient với ma trận xác định dương thì vẫn đi xuống tại chỗ. Bước Newton ở vùng cong xuống có thể dẫn lên đỉnh.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[34 quiz]]
.qs
Q: $L=\theta^2/2$, $\theta_0=1$, $v_0=0$, $\beta=0{,}9$, $\eta=0{,}1$, heavy-ball $v\leftarrow\beta v+g$. $\theta_2$ bằng bao nhiêu?
*A) $0{,}72$
B) $0{,}81$
C) $0{,}729$
D) $0{,}971$
>B) $0{,}81$ là của gradient descent thường, $0{,}9\times0{,}9$. Bạn đã bỏ phần $\beta v_1$ mà momentum còn nhớ từ bước đầu.
>C) $0{,}729$ là của bản nhìn trước, đo dốc tại $0{,}81$. Heavy-ball đo dốc ngay chỗ đang đứng, $\theta_1=0{,}9$.
>D) Bạn đã dùng dạng EMA, nhân gradient với $1-\beta=0{,}1$. Đề cho dạng tổng $v\leftarrow\beta v+g$, không có hệ số đó.
E: $v_1=1$, $\theta_1=0{,}9$; rồi $v_2=0{,}9\cdot1+0{,}9=1{,}8$, $\theta_2=0{,}9-0{,}18=0{,}72$. Gradient descent thường dừng ở $0{,}81$ vì không còn cú đẩy của bước đầu.
S: OP1.2

Q: Bạn chép learning rate từ một bài dùng dạng EMA $m\leftarrow\beta m+(1-\beta)g$ sang mã dùng dạng tổng $v\leftarrow\beta v+g$, cùng $\beta=0{,}9$. Khi gradient ổn định, bước đi của bạn so với bài gốc thế nào?
A) Bằng nhau, vì hai dạng dùng chung hệ số $\beta$
*B) Dài gấp khoảng 10 lần, vì không có hệ số $1-\beta$
C) Ngắn bằng một phần mười, vì $1-\beta=0{,}1$
D) Dài gấp khoảng 9 lần, như quãng trôi khi tắt gradient
>A) Cùng $\beta$ nhưng dạng EMA nhân gradient với $1-\beta$. Khi gradient đứng yên, $m$ tới $g$ còn $v$ tới $g/(1-\beta)=10g$.
>C) Bạn đã đảo chiều. Hệ số $1-\beta$ nằm ở dạng EMA, nên chính bài gốc mới có bước ngắn hơn.
>D) 9 là quãng trôi thêm khi gradient đã tắt. Khi gradient giữ nguyên, vận tốc dạng tổng tiến tới $1/(1-\beta)=10$ lần gradient.
E: Với gradient không đổi, dạng tổng lớn tới $g/(1-\beta)=10g$ còn dạng EMA chỉ tới $g$. Muốn hai dạng đi cùng một đường, phải chia learning rate cho 10 và khớp cả trạng thái ban đầu.
S: OP1.2

Q: Bước Newton trên $-x^2/2$ tại $x=1$ đưa $x$ về $0$. Chuyện gì vừa xảy ra?
A) Loss giảm từ $-0{,}5$ xuống $-1$, tới đáy
B) Gradient bị tính sai dấu nên bước đi ngược
*C) Loss tăng từ $-0{,}5$ lên $0$, tới đỉnh đồi
D) Hessian bằng $-1$ nên không nghịch đảo được
>A) Tại $x=0$ loss bằng $0$, không phải $-1$. Hàm này cong xuống nên không có đáy nào cả.
>B) $g=-1$ là đúng, vì $L'(x)=-x$. Bước đi ngược là do $H^{-1}=-1$ âm, đã lật dấu của gradient.
>D) $-1$ khác 0 nên vẫn nghịch đảo được, $H^{-1}=-1$. Vấn đề là nó âm, tức không xác định dương.
E: Newton đi tới chỗ gradient bằng 0, và đỉnh đồi cũng là một chỗ như vậy. $H=-1$ vẫn nghịch đảo được nhưng không xác định dương, nên người ta thêm damping hoặc dùng độ cong xấp xỉ luôn dương.
S: OP1.5

Q: $P$ đối xứng xác định dương, $g\ne0$, $\Delta\theta=-\eta Pg$ với $\eta>0$. Kết luận nào chắc chắn đúng?
A) $\Delta\theta$ đưa thẳng tới đáy chỉ sau một bước
B) Loss giảm với mọi $\eta>0$, dù bước dài bao nhiêu
C) $\Delta\theta$ cùng hướng $-g$, chỉ khác độ dài
*D) $g^\top\Delta\theta<0$, nên đi xuống khi bước đủ nhỏ
>A) Chỉ khi $P=H^{-1}$ trên hàm bậc hai mới tới đáy trong một bước. $P$ bất kỳ chỉ bảo đảm hướng đi xuống.
>B) Dấu âm chỉ nói về độ dốc tại chỗ. Bước dài còn chịu độ cong, nên có thể vọt qua đáy và làm loss tăng.
>C) $P$ đầy đủ trộn các tọa độ nên đổi cả hướng. Chỉ khi $P$ tỉ lệ với ma trận đơn vị, $\Delta\theta$ mới cùng hướng với $-g$.
E: $g^\top\Delta\theta=-\eta\,g^\top Pg<0$ vì $P$ xác định dương. Đó chỉ là độ dốc tại chỗ: bước dài còn chịu ảnh hưởng của độ cong, nên có thể vọt qua đáy.
S: OP1.5

Q: $v\leftarrow\beta v+g$ với $\beta=0{,}9$, đang có $v=1$, từ giờ gradient bằng 0. Tham số còn trôi thêm bao nhiêu, tính theo learning rate?
*A) $9$
B) $0{,}9$
C) Vô hạn
D) $10$
>B) $0{,}9$ mới là bước kế tiếp. Các bước sau vẫn còn, mỗi bước bằng $0{,}9$ lần bước trước.
>C) Mỗi bước vận tốc bị nhân $0{,}9$, nên các bước ngắn dần và tổng hội tụ. $\beta<1$ đóng vai ma sát.
>D) $10=1/(1-\beta)$ là tổng khi tính cả bước đã đi với $v=1$. Đề hỏi phần trôi thêm sau đó.
E: $0{,}9+0{,}81+0{,}729+\dots=0{,}9/(1-0{,}9)=9$. Với $\beta=0{,}99$ con số này là 99, nên đổi $\beta$ mà quên chỉnh learning rate là đổi hẳn quãng trôi.
S: OP1.8
[[/]]
