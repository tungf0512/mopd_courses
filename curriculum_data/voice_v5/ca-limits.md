@lesson ca-limits | CA1 | Giải tích Một biến: Giới hạn, Liên tục, Đạo hàm, Tích phân & FTC
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Giải tích một biến: giới hạn, đạo hàm, tích phân và sợi dây nối chúng
@short
Giới hạn, đạo hàm, tích phân
@lede
Đồng hồ tốc độ cho biết xe đang đi nhanh cỡ nào ngay lúc này. Đồng hồ quãng đường cho biết xe đã đi được bao xa. Vì sao biết một cái thì tính được cái kia? Cả môn giải tích xoay quanh câu hỏi này.
@studio
- Dùng một đa thức và một hàm có điểm gãy, giải thích cho bạn bè bốn ý: giới hạn, liên tục, đạo hàm, và tích lũy có dấu. Ý nào vẫn đúng tại điểm gãy, ý nào thì không?
- Tự tính tỉ số sai phân của $x^2$ tại $x=3$, tổng điểm giữa cho $\int_0^1x^2dx$ với hai khoảng, rồi đạo hàm của $\int_0^{x^2}t\,dt$.
- Chọn một đại lượng trong công việc của bạn mà đơn vị có nghĩa rõ ràng, chẳng hạn loss theo thời gian. Đạo hàm và tích phân của nó mang đơn vị gì, và một bảng số đo ở vài điểm chưa cho phép bạn kết luận điều gì?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Đạo hàm và tích phân thường được học như một bảng quy tắc, và quy tắc thì hỏng ở đúng những chỗ ML hay gặp: điểm gãy của ReLU, tổng lấy trên vài mẫu, biên tích phân phụ thuộc tham số. Bài này dựng lại hai ý gốc, *tốc độ thay đổi* và *sự tích lũy*, để bạn biết quy tắc nào dùng được ở đâu.
.learn
- Phân biệt giới hạn với giá trị tại điểm, liên tục với khả vi.
- Suy đạo hàm từ tỉ số sai phân, rồi dùng quy tắc tích và quy tắc chuỗi.
- Đọc tích phân xác định với dấu và đơn vị, và biết khi nào nó nối được với đạo hàm.
- Phân biệt một con số xấp xỉ với một chứng minh, và một hàm trơn với một cách tính ổn định.
.pre Đại số phổ thông và khái niệm hàm số. Bạn có thể đọc bài này trước B7.
.next B7 về đạo hàm nhiều biến, CA2 về độ cong, CA3 về đổi chỗ đạo hàm với tích phân, PB3 về mật độ xác suất.
[[/]]

## CA1.1 | Hàm không có giá trị tại đó, vậy mà ta vẫn biết nó tiến về đâu

Thử tính $f(x)=\dfrac{x^2-1}{x-1}$ tại $x=1$: bạn được $0/0$, vô nghĩa. Nhưng với mọi $x$ khác 1, tử số phân tích thành $(x-1)(x+1)$, nên $f(x)=x+1$. Tại $0{,}9$ nó bằng $1{,}9$, tại $1{,}01$ nó bằng $2{,}01$. Rõ ràng nó đang tiến về 2, dù tại đúng điểm 1 thì chẳng có gì. **Giới hạn** ghi lại ý đó: $\lim_{x\to a}f(x)=L$ nghĩa là $f(x)$ gần $L$ khi $x$ gần $a$ *nhưng khác* $a$. Nó không hỏi $f(a)$ bằng bao nhiêu, thậm chí không cần $f(a)$ tồn tại.

Khi giá trị tại điểm cũng khớp với giới hạn, ta nói hàm **liên tục** tại đó. Muốn vậy phải đủ ba điều: $f(a)$ được định nghĩa, giới hạn tồn tại, và hai thứ bằng nhau. Trong ví dụ trên, ta có thể vá lỗ hổng bằng cách đặt $f(1)=2$, và hàm trở nên liên tục. Vá một điểm không làm thay đổi gì ở các điểm xung quanh. Bạn sẽ thấy ngay sau đây vì sao phải kỹ tính như vậy: đạo hàm chính là một giới hạn dạng $0/0$. [B7](lesson:b-calculus) đi thẳng vào gradient nhiều biến, còn ở đây ta dành thời gian cho phần móng này.

[[5 anim]]
% scene=secant id=anim-ca-limits-1
.lens Thu nhỏ $h$ và đọc độ dốc của đường cắt. Nó tiến về một con số, dù tại $h=0$ thì không còn đường cắt nào để đo.
[[/]]

[[6 conceptlab]]
% model=backprop id=ca-limits-lab-1
.lens Một chuỗi hai phép tính: nhân $z=wx$, rồi tính loss. Đạo hàm theo $x$ là tích của hai độ nhạy. Khi tách $z$, một mắt xích đứt và gradient về $x$ ra sao?
[[/]]

## CA1.2 | Đi từ bên trái, đi từ bên phải

Trên trục số có hai hướng để tiến tới một điểm, và chúng không phải lúc nào cũng dẫn tới cùng một nơi. Hàm dấu bằng $-1$ với số âm và $1$ với số dương. Tới gần 0 từ bên trái ta được $-1$, từ bên phải ta được $1$, nên tại 0 không có giới hạn chung. Hàm $|x|$ thì khác: từ bên nào tới nó cũng về 0, nên nó liên tục tại 0. Lát nữa ta sẽ thấy nó vẫn *không* có đạo hàm ở đó. Hãy nhớ ba thứ này là riêng rẽ: hàm có liên tục không, có khả vi không, và phần mềm trả về con số nào tại chỗ gãy.

"Tiến về" nghĩa chính xác là gì? Hãy hình dung một trò thách đố. Đối thủ đưa ra một sai số cho phép $\varepsilon>0$, nhỏ tùy ý. Bạn phải chỉ ra được một khoảng cách $\delta>0$ sao cho hễ $0<|x-a|<\delta$ thì $|f(x)-L|<\varepsilon$. Nếu lần thách nào bạn cũng đáp lại được, giới hạn là $L$. Ta không cần chơi trò này cho mọi bài toán, nhưng nó cho thấy vì sao thử vài điểm gần $a$ rồi thấy đẹp chưa phải là chứng minh: đối thủ luôn có thể đưa ra một $\varepsilon$ nhỏ hơn mức mà bảng số của bạn kiểm được.

## CA1.3 | Đạo hàm là đường thẳng khớp nhất ở gần

Bây giờ ta đo tốc độ thay đổi. Lấy $f(x)=x^2$ tại $a=3$ và nhích một đoạn $h$. Thay đổi trung bình trên đoạn ấy là $\frac{(3+h)^2-9}{h}=6+h$. Cho $h$ về 0, ta được $f'(3)=6$. Con số 6 này dùng để dự đoán: nhích $h=0{,}1$ thì $f$ tăng khoảng $6\times0{,}1=0{,}6$. Tăng thật là $0{,}61$. Phần lệch $0{,}01$ đúng bằng $h^2$, nhỏ hơn $h$ nhiều, và càng gần càng không đáng kể. Công thức dưới đây nói đúng hai điều ấy cho một hàm bất kỳ, với $o(h)$ là phần sai số nhỏ hơn hẳn $h$ khi $h\to0$.

Khi giới hạn đó không tồn tại, hàm không có đạo hàm. Tại 0, $|x|$ có độ dốc $-1$ ở bên trái và $1$ ở bên phải. ReLU, tức $\max(0,x)$, có hai độ dốc 0 và 1. Có đạo hàm thì chắc chắn liên tục, nhưng hai ví dụ này cho thấy chiều ngược lại sai. Vậy vì sao PyTorch vẫn trả về một con số tại điểm gãy? Vì người viết thư viện phải chọn một giá trị cho chương trình chạy tiếp. Đó là một quy ước, và nó không làm đạo hàm bỗng dưng tồn tại. Cũng vì thế, đừng dùng sai phân hai phía ngay tại điểm gãy để kết luận quy ước ấy đúng hay sai.

[[13 formula]]
% công thức (giữ nguyên): f(a+h)=f(a)+f'(a)h+o(h),\qquad f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}h
.cap Bên trái: gần $a$, hàm gần như một đường thẳng. Bên phải: độ dốc của đường thẳng ấy, lấy từ giới hạn.
[[/]]

## CA1.4 | Hai quy tắc, và lỗi quên một nhánh

Tính đạo hàm từ giới hạn mỗi lần thì mệt, nên ta dùng hai quy tắc. Quy tắc tích nói $(uv)'=u'v+uv'$: cả $u$ lẫn $v$ đều thay đổi, nên có hai phần đóng góp, bỏ phần nào cũng là bỏ một tác động có thật. Quy tắc chuỗi nói $(f\circ g)'(x)=f'(g(x))\,g'(x)$: độ nhạy đi qua hai chặng thì nhân với nhau. Thử với $L(\theta)=\log(1+e^{2\theta})$. Đặt $z=2\theta$. Chặng ngoài có độ nhạy $\sigma(z)$, chặng trong có độ nhạy 2, nên $L'(\theta)=2\sigma(2\theta)$. Quên số 2 là lỗi rất thường gặp, và viết ra từng chặng là cách tránh dễ nhất.

Công thức đúng trên giấy vẫn có thể hỏng trong máy. Hàm $\log(1+e^z)$, gọi là softplus, có $e^z$ tràn số khi $z$ lớn. Người ta viết lại thành $\max(z,0)+\log(1+e^{-|z|})$. Hai biểu thức bằng nhau với mọi $z$, nhưng biểu thức sau không bao giờ phải tính lũy thừa của một số dương lớn. Trông thấy $\max$ và $|z|$, có người lo hàm bị gãy tại 0. Nó không gãy: hai chỗ gãy triệt tiêu nhau, vì hàm vẫn là softplus trơn tru ấy thôi. Hàm có trơn không là một chuyện, cách tính có ổn định không là chuyện khác.

## CA1.5 | Tích phân cộng dồn, và cộng cả dấu

Từ đồng hồ tốc độ ta chuyển sang đồng hồ quãng đường. Chia đoạn $[a,b]$ thành nhiều khúc nhỏ, ở mỗi khúc lấy giá trị hàm nhân với bề rộng khúc, rồi cộng lại. Khi các khúc mỏng dần, tổng tiến về **tích phân** $\int_a^bf(x)\,dx$. Điều này chắc chắn đúng với hàm liên tục trên một đoạn đóng. Tích phân là tổng tích lũy, chưa phải trung bình (muốn có trung bình phải chia cho $b-a$), và nó mang dấu. Vì vậy $\int_{-1}^1x\,dx=0$, do phần âm và phần dương triệt tiêu, còn $\int_{-1}^1|x|\,dx=1$ mới là tổng diện tích.

Đơn vị giúp bạn đọc đúng một tích phân: nó bằng đơn vị của $f$ nhân đơn vị của $x$. Vận tốc nhân thời gian ra quãng đường. Mật độ xác suất nhân bề rộng ra xác suất. Trong máy, ta chỉ cộng được hữu hạn khúc nên thường chỉ có số gần đúng. Lấy $x^2$ trên $[0,1]$, chia hai khúc và dùng điểm giữa của mỗi khúc: $\tfrac12\left(\tfrac1{16}+\tfrac9{16}\right)=\tfrac5{16}=0{,}3125$. Giá trị thật là $\tfrac13$.

## CA1.6 | Sợi dây nối hai phép toán

Hai đồng hồ ở đầu bài gặp nhau tại đây. Gọi $F(x)=\int_a^xf(t)\,dt$ là lượng đã tích lũy tới $x$. Nhích $x$ thêm một chút, lượng tích lũy tăng thêm một dải mỏng cao $f(x)$. Vậy tốc độ tăng của $F$ chính là $f$: $F'(x)=f(x)$, khi $f$ liên tục. Đây là **định lý cơ bản của giải tích**. Đọc theo chiều ngược lại, nếu biết một hàm $G$ có đạo hàm bằng $f$ thì $\int_a^bf=G(b)-G(a)$, không phải cộng khúc nào nữa. Bài PB3 dùng đúng sợi dây này: lấy đạo hàm của xác suất tích lũy thì ra mật độ. Điều kiện liên tục cũng quan trọng ở đó, vì một phân phối dồn xác suất vào đúng một điểm sẽ làm hàm tích lũy nhảy bậc và không còn đạo hàm tại chỗ nhảy.

Thử một biến thể hay làm người ta vấp: $F(x)=\int_0^{x^2}t\,dt$. Tính thẳng ra $F=x^4/2$ nên $F'=2x^3$. Dùng định lý thì sao? Giá trị hàm tại cận trên là $x^2$, nhưng cận trên không chạy cùng tốc độ với $x$, nó chạy nhanh gấp $2x$. Quy tắc chuỗi cho $x^2\cdot2x=2x^3$, khớp nhau. Nếu cận trên chỉ là $x$, đạo hàm mới là $x$. Quên hệ số $2x$ ở đây cũng giống như quên một nhánh trong đồ thị tính toán. Ở CA3 ta sẽ gặp trường hợp đầy đủ, khi cả hàm bên trong lẫn cận dưới đều phụ thuộc tham số.

## CA1.7 | Khi nào con số gần đúng đủ để tin?

Trong máy tính, sai phân thay cho đạo hàm và tổng thay cho tích phân. Cả hai đều có một nút vặn là kích thước bước. Với hàm đủ trơn, bước nhỏ làm công thức chính xác hơn, nhưng nhỏ quá thì máy phải trừ hai số gần bằng nhau và mất chữ số. Không có bước nào tốt cho mọi hàm, mọi thang đo và mọi định dạng số, nên một bảng kết quả đẹp ở vài giá trị $h$ là gợi ý tốt chứ chưa phải chứng minh. Mục cuối bài sẽ tính cụ thể cái đánh đổi này.

Còn một cạm bẫy dành cho các bài sau. Giới hạn, đạo hàm, tích phân và tổng vô hạn đều là những quá trình "tiến về", và đổi thứ tự hai quá trình như vậy có thể đổi luôn kết quả. Chẳng hạn mỗi mẫu riêng lẻ đều có đạo hàm, nhưng điều đó chưa đủ để đạo hàm của kỳ vọng bằng kỳ vọng của đạo hàm. Khi đọc Jacobian ở B7 hay công thức policy gradient ở CA3, mỗi lần thấy hai ký hiệu ấy đổi chỗ, hãy dừng lại hỏi: điều gì cho phép làm thế?

[[26 code]]
.title CA1 · Sai phân, tổng điểm giữa và softplus ổn định
.prompt Trước khi mở mã, hãy tự tính tỉ số sai phân của $x^2$ tại 3 với $h=0{,}1$ và $h=0{,}01$, độ dốc hai bên của $|x|$ tại 0, và tổng điểm giữa với hai khoảng. Sau đó tăng số khoảng lên 4 rồi 8 và đoán xem sai số giảm mấy lần mỗi khi chia đôi.
.explain Tỉ số sai phân là $6{,}1$ rồi $6{,}01$, tiến dần về 6. Độ dốc hai bên của $|x|$ vẫn là $-1$ và $1$ dù $h$ nhỏ cỡ nào, nên không có gì để tiến về. Tổng điểm giữa cho $0{,}3125$. Softplus tại $1000$ ra đúng $1000$ mà không tràn số.
[[/]]

## CA1.8 | Sai phân một phía và hai phía: 3,31 so với 3,01

Ta muốn kiểm tra đạo hàm của $f(x)=x^3$ tại $x=1$. Đáp án đúng là 3. Lấy $h=0{,}1$. Sai phân một phía cho $(1{,}331-1)/0{,}1=3{,}31$. Sai phân hai phía, nhích cả lên lẫn xuống, cho $(1{,}331-0{,}729)/0{,}2=3{,}01$. Cùng một bước $h$ mà sai số giảm từ $0{,}31$ xuống $0{,}01$.

Khai triển $(1+h)^3=1+3h+3h^2+h^3$ là thấy lý do. Sau khi chia cho $h$, cách một phía còn dư $3h+h^2$. Cách hai phía thì trừ đi $(1-h)^3$, số hạng $3h$ triệt tiêu và chỉ còn dư $h^2$. Vì thế khi giảm $h$ mười lần, sai số một phía giảm khoảng mười lần, còn sai số hai phía giảm một trăm lần.

Vậy cứ lấy $h$ thật nhỏ là tốt nhất? Không, vì lúc này đến lượt lỗi làm tròn. Với số 64 bit, nó cỡ $10^{-16}/h$. Tại $h=10^{-12}$, sai số ấy có thể lên tới cỡ $10^{-4}$. Người ta thường kiểm tra gradient bằng sai phân hai phía, số 64 bit và $h$ khoảng $10^{-5}$. Nếu kết quả lệch, hãy thử vài giá trị $h$ trước khi kết luận backward sai.

[[31 summary]]
.items
- Hàm liên tục vẫn có thể không khả vi. Con số mà phần mềm trả về tại điểm gãy là một quy ước.
- Đạo hàm của lượng tích lũy là chính hàm đang được tích lũy. Khi cận trên cũng là một hàm của $x$, nhớ nhân thêm đạo hàm của cận.
- Sai phân hai phía có sai số cỡ $h^2$, tốt hơn hẳn một phía. Nhưng $h$ quá nhỏ thì lỗi làm tròn lại chiếm ưu thế.
- Bảng số ở vài điểm cho ta niềm tin, chưa cho ta chứng minh.
[[/]]

[[32 reflist]]
[[/]]

[[33 quiz]]
.qs
Q: Xét $\dfrac{x^2-1}{x-1}$ với $x\neq1$. Giới hạn khi $x\to1$ và giá trị của biểu thức tại $x=1$ lần lượt là gì?
*A) Giới hạn là 2, giá trị không xác định
B) Không có giới hạn, giá trị là 2
C) Cả hai đều bằng 1
D) Cả hai đều bằng 0
E: Khi $x\neq1$, biểu thức bằng $x+1$ nên tiến về 2. Tại đúng $x=1$ thì mẫu số bằng 0. Đặt $f(1)=2$ để vá lại là một quyết định thêm của ta.

Q: Hàm $|x|$ có đạo hàm tại 0 không?
A) Có, vì nó liên tục tại 0
*B) Không, vì độ dốc bên trái là $-1$ còn bên phải là $1$
C) Có, và bằng 0 vì đó là đáy
D) Có, nếu autograd trả về 0
E: Đạo hàm cần hai bên cùng tiến về một con số. Liên tục chưa đủ để có điều đó, còn số autograd trả về chỉ là quy ước.

Q: Cho $F(x)=\int_0^{x^2}t\,dt$. Tính $F'(x)$.
A) $x^2$
B) $x$
*C) $2x^3$
D) $x^3/2$
E: Hàm bên trong tại cận trên bằng $x^2$, nhân với tốc độ chạy của cận là $2x$. Chọn A là đã quên tốc độ của cận.

Q: Dùng quy tắc điểm giữa cho $x^2$ trên $[0,1]$ với hai khoảng, ta được gì so với giá trị thật?
A) Đúng bằng $1/3$
B) $1/2$, trong khi giá trị thật là 1
C) 0, trong khi giá trị thật là $1/3$
*D) $5/16$, trong khi giá trị thật là $1/3$
E: Hai điểm giữa là $1/4$ và $3/4$. Tổng bình phương là $10/16$, nhân bề rộng $1/2$ ra $5/16$.

Q: Với hàm trơn, giảm $h$ mười lần thì sai số của sai phân hai phía giảm khoảng mấy lần?
A) 2 lần
B) 10 lần
C) 1000 lần
*D) 100 lần
E: Sai số tỉ lệ với $h^2$. Điều này đúng cho tới khi $h$ nhỏ đến mức lỗi làm tròn chiếm ưu thế.
[[/]]
