@lesson pb-density | PB3 | Biến Liên tục: PDF/CDF, Jacobian, Gaussian Transforms & Đơn vị Entropy
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.h3.p.p.quiz
@title
Biến liên tục: mật độ, đổi biến và lấy mẫu
@short
Mật độ và đổi biến
@lede
Một mật độ xác suất có thể bằng 2, và xác suất để một biến liên tục rơi trúng đúng một điểm lại bằng 0. Nghe như có gì sai. Bài này cho thấy cả hai đều đúng, và chỉ ra thứ gì thật sự được giữ nguyên khi ta đổi thước đo.
@studio
- Giải thích cho một người bạn vì sao mật độ được phép lớn hơn 1, rồi vì sao đổi mét sang centimet làm con số mật độ đổi mà xác suất thì không. Thêm một ví dụ có xác suất dồn vào đúng một điểm.
- Tự suy mật độ của $Y=2X+1$ và của $Y=X^2$ (nhớ đủ hai nhánh), hiệp phương sai của $\mu+L\varepsilon$, và công thức lấy mẫu Exponential từ một số ngẫu nhiên đều.
- Chọn một phép đổi biến trong mã bạn đang dùng, chẳng hạn tanh trong SAC. Ghi lại miền giá trị, đơn vị, phép biến đổi có nghịch đảo không, có mấy nhánh, và thử kiểm tra xác suất của một khoảng cụ thể trước và sau khi đổi.
@body

[[0 meaning]]
.why Hành động của robot, nhiễu trong diffusion, trọng số mạng: rất nhiều thứ trong ML là số thực. Với chúng, trực giác "mỗi giá trị có một xác suất" không còn dùng được. Nguyên tắc của cả bài là: khi đổi cách ghi tọa độ, mật độ thay đổi nhưng **xác suất của cùng một sự kiện phải giữ nguyên**.
.learn
- Phân biệt xác suất tại một điểm, mật độ và hàm phân phối tích lũy (CDF), kể cả khi có xác suất dồn vào một điểm.
- Đổi biến trong một chiều với một hoặc hai nhánh, và trong nhiều chiều với định thức.
- Lấy mẫu Gaussian bằng phép biến đổi tuyến tính, lấy mẫu phân phối khác bằng CDF ngược.
- Giải thích vì sao entropy liên tục đổi theo đơn vị đo còn KL thì không.
.pre PB1 về xác suất có điều kiện, PB2 về hiệp phương sai của $AX+b$; tích phân ở CA1, Jacobian ở B7, ma trận xác định dương ở LA3.
.next CA3 lấy gradient đi qua mẫu nhờ ý "giữ nhiễu đứng yên". R11 dùng công thức đổi biến cho hành động liên tục. F2 nói về entropy và đơn vị của nó.
[[/]]

## PB3.1 | Vì sao mật độ được phép lớn hơn 1?

Ở PB1, mỗi kết quả có một xác suất và ta cộng chúng lại. Giờ thử với một số thực, chẳng hạn chiều cao. Xác suất để ai đó cao *đúng* $1{,}7000\ldots$ mét, tới vô hạn chữ số, bằng 0. Câu hỏi có nghĩa phải là "cao trong khoảng nào?". Vì vậy ta mô tả biến liên tục bằng một đường cong $f_X$ gọi là **mật độ** (PDF), và xác suất là *diện tích* dưới đường cong: $P(a<X\le b)=\int_a^b f_X(x)\,dx$, còn $P(X=x)=0$.

Chiều cao của đường cong không phải là xác suất, nên nó không bị chặn bởi 1. Lấy $X$ phân phối đều trên $(0,\tfrac12)$. Khoảng chỉ rộng $\tfrac12$ mà tổng diện tích phải bằng 1, nên đường cong phải cao bằng 2. Con số ấy còn phụ thuộc đơn vị: đổi từ mét sang centimet, khoảng rộng ra 100 lần thì đường cong thấp đi 100 lần, trong khi xác suất của cùng một sự kiện không đổi.

Cách mô tả dùng được cho mọi biến, dù rời rạc hay liên tục, là **hàm phân phối tích lũy** (CDF) $F_X(t)=P(X\le t)$, đi dần từ 0 lên 1. Với biến có mật độ, CDF là tích phân của mật độ, và đạo hàm của nó cho lại mật độ ở gần như mọi điểm. Đây là cặp đồng hồ ở CA1: CDF ghi lượng đã tích lũy, mật độ ghi tốc độ tích lũy.

Cũng có biến nửa nọ nửa kia. Giả sử một nửa số lần $X$ bằng đúng 0, nửa còn lại phân phối đều trên $(0,1)$. CDF của nó nhảy bậc $\tfrac12$ tại 0 rồi tăng đều. Riêng một đường mật độ không thể tả cú nhảy đó, nên đừng đem xác suất tại một điểm chia cho mật độ như thể chúng cùng loại.

[[4 anim]]
% scene=cdfsample id=anim-pb-density-1
.lens Các xác suất được xếp nối nhau thành một thanh dài 1, đó chính là CDF. Ném một số ngẫu nhiên đều vào thanh, rơi trúng đoạn nào thì lấy kết quả đó. Mục PB3.5 sẽ làm y như vậy với biến liên tục.
[[/]]

[[5 conceptlab]]
% model=density id=pb-density-lab-1
.lens Đổi thang đo của biến, như đổi mét sang centimet. Quan sát hai con số: entropy và KL giữa hai phân phối. Một số thay đổi, một số đứng yên. Bạn đoán số nào?
[[/]]

## PB3.2 | Biết $X=x$ khi xác suất của nó bằng 0

Ở PB1, xác suất có điều kiện là phép chia cho $P(B)$. Nhưng với biến liên tục, $P(X=x)=0$, nên phép chia ấy hỏng. Thay vào đó, hãy tưởng tượng ta biết $X$ nằm trong một dải rất mỏng quanh $x$. Xác suất của dải nhỏ dần về 0, xác suất chung với $Y$ cũng vậy, nhưng bề rộng dải có mặt ở cả tử lẫn mẫu nên triệt tiêu. Còn lại tỉ số hai mật độ, khi mật độ biên $f_X(x)>0$:

$$f_{Y\mid X}(y\mid x)=\frac{f_{XY}(x,y)}{f_X(x)}$$

Bạn có thể hình dung cắt một ngọn đồi hai chiều dọc theo đường $X=x$, rồi phóng lát cắt lên cho diện tích bằng 1.

Phân phối nhiều chiều dùng nhiều nhất là Gaussian. PB1 đã nhắc một ngoại lệ dành riêng cho nó: nếu $X$ và $Y$ *cùng nhau* có phân phối Gaussian thì hiệp phương sai bằng 0 kéo theo độc lập. Đây là đặc quyền của họ Gaussian, đừng mang sang phân phối khác.

Công thức mật độ Gaussian dùng nghịch đảo và định thức của ma trận hiệp phương sai, nên ma trận đó phải xác định dương. Nếu nó suy biến (LA1 và LA3 giúp bạn nhận ra), toàn bộ xác suất nằm trên một mặt phẳng hay đường thẳng mỏng dính, và công thức ấy không dùng được. Cộng một số dương nhỏ vào đường chéo (người ta gọi là jitter) thì hết lỗi, nhưng bạn đã chuyển sang một mô hình khác.

## PB3.3 | Kéo giãn trục thì đường cong phải thấp xuống

Hình dung mật độ như một lớp cát rải trên sợi dây chun. Kéo dây dài gấp đôi, cát mỏng đi một nửa, nhưng tổng lượng cát vẫn vậy. Đổi biến cũng thế.

Thử với $X$ đều trên $(0,1)$ và $Y=2X+1$. Bây giờ $Y$ nằm trong $(1,3)$, rộng gấp đôi, nên mật độ là $\tfrac12$. Kiểm tra bằng một sự kiện: $1<Y<2$ chính là $0<X<\tfrac12$, và cả hai cách tính đều cho xác suất $\tfrac12$. Nếu quên hệ số và để mật độ bằng 1 trên $(1,3)$, tổng xác suất sẽ thành 2.

Tổng quát, cho $Y=g(X)$ với $g$ có nghịch đảo và cả hai chiều đều khả vi. Một đoạn nhỏ $dy$ ứng với đoạn $dx\approx|(g^{-1})'(y)|\,dy$, và lượng cát trên hai đoạn phải bằng nhau: $f_Y(y)\,dy=f_X(x)\,dx$. Chia hai vế cho $dy$ là ra công thức.

[[12 formula]]
% công thức (giữ nguyên): f_Y(y)=f_X(g^{-1}(y))\left|\frac{d}{dy}g^{-1}(y)\right|
.cap Tìm điểm $x$ đã sinh ra $y$, lấy mật độ ở đó, rồi nhân với tỉ lệ co giãn của trục.
[[/]]

Dấu giá trị tuyệt đối dành cho phép biến đổi lật ngược trục, như $Z=1-X$. Đạo hàm âm, nhưng mật độ thì không bao giờ âm.

Nếu nhiều $x$ cùng cho một $y$ thì ta cộng phần đóng góp của từng nhánh. Cho $X$ đều trên $(-1,1)$, mật độ $\tfrac12$, và $Y=X^2$. Mỗi $y$ trong $(0,1)$ có hai nghiệm $\pm\sqrt y$. Đạo hàm của $\sqrt y$ là $1/(2\sqrt y)$, đó là độ co giãn ở mỗi nghiệm, nên mỗi nhánh góp $1/(4\sqrt y)$, tổng cộng $f_Y(y)=1/(2\sqrt y)$. Gần 0, mật độ lớn vô hạn. Tuy vậy diện tích vẫn bằng 1, và $Y$ vẫn không có xác suất dương tại đúng điểm 0.

:::slow Cân thử một nhúm cát
Lấy $y$ từ $0{,}64$ tới $0{,}65$, một đoạn rộng $0{,}01$. Nó đến từ $x$ chạy từ $0{,}8$ tới khoảng $0{,}806$, rộng chừng $0{,}00625$, và một đoạn đối xứng bên phía âm. Mật độ của $X$ là $\tfrac12$, nên mỗi đoạn chứa xác suất $0{,}003125$, hai đoạn là $0{,}00625$. Chia cho bề rộng $0{,}01$ được mật độ $0{,}625$. Công thức cho đúng số ấy: $1/(2\times0{,}8)=0{,}625$.
:::

Trong RL, bạn sẽ gặp công thức này ở SAC, một thuật toán cho hành động là số thực. Hành động cần nằm trong $(-1,1)$, nên người ta lấy $Z$ từ Gaussian rồi đặt $A=\tanh(Z)$. Đạo hàm của tanh là $1-\tanh^2 Z=1-A^2$. Đi ngược từ $A$ về $Z$ thì độ co giãn là nghịch đảo của số ấy, nên mật độ phải chia cho $1-A^2$. Lấy log, phép chia thành phép trừ:

$$\log f_A(A)=\log f_Z(Z)-\log(1-A^2).$$

Bỏ số hạng cuối, hành động sinh ra trông vẫn bình thường, nhưng log-xác suất đã sai và loss sai theo. Có hai chi tiết khi viết mã. Gần biên $\pm1$ cần cách tính ổn định vì $1-A^2$ gần bằng 0. Và nếu bạn cắt cứng hành động (clipping), đó không phải phép biến đổi có nghịch đảo, nên công thức này không áp dụng.

## PB3.4 | Nhiều chiều: định thức đo độ phình thể tích

Trong nhiều chiều, cả khối thể tích bị kéo, nghiêng, xoay. Thứ đo mức phình của thể tích là **định thức** của ma trận Jacobian, nên công thức trở thành $f_Y(y)=f_X(g^{-1}(y))\,|\det J_{g^{-1}}(y)|$. Với phép biến đổi tuyến tính $Y=AX+b$ và $A$ vuông, khả nghịch, hệ số ấy là $1/|\det A|$. Nếu $A$ ép không gian dẹp xuống ít chiều hơn, thể tích thành 0 và công thức này ngừng hoạt động.

Ứng dụng bạn dùng hằng ngày là lấy mẫu Gaussian. Máy chỉ biết sinh nhiễu chuẩn $\varepsilon\sim\mathcal N(0,I)$. Muốn có trung bình $\mu$ và hiệp phương sai $\Sigma$, ta đặt $X=\mu+L\varepsilon$. Theo PB2, hiệp phương sai của $X$ là $LL^\top$, nên cần chọn $L$ sao cho $LL^\top=\Sigma$.

Phân tích Cholesky cho một $L$ như thế khi $\Sigma$ xác định dương. Nó không phải lựa chọn duy nhất, vì xoay $\varepsilon$ trước cũng ra đúng phân phối ấy.

Khi cần log-mật độ của $X$, nhớ trừ $\log|\det L|$. Nếu bạn phóng to độ lệch chuẩn mà quên số hạng này, đám mẫu vẽ ra trông hoàn toàn đúng, còn likelihood và entropy thì sai.

## PB3.5 | Từ một số ngẫu nhiên đều tới phân phối bất kỳ

Máy tính sinh ra số $U$ đều trên $(0,1)$. Làm sao biến nó thành mẫu của phân phối bạn muốn? Hãy đi ngược CDF: tìm $x$ sao cho $F(x)=U$. Để dùng được cả khi CDF có bậc nhảy, ta định nghĩa $F^{-1}(u)=\inf\{x:F(x)\ge u\}$, tức điểm đầu tiên mà CDF đạt tới $u$.

Lấy phân phối Exponential với tốc độ $\lambda>0$, có CDF $F(x)=1-e^{-\lambda x}$ khi $x\ge0$. Giải $1-e^{-\lambda x}=U$ được $x=-\log(1-U)/\lambda$. Chỉ một dòng mã là có mẫu.

Khi $U$ đứng yên, ta hỏi được: $\lambda$ nhúc nhích thì $x$ nhúc nhích bao nhiêu? CA3 dùng đúng ý này để lấy gradient đi qua mẫu.

Nhưng lấy mẫu được chưa có nghĩa là đạo hàm được. Dùng CDF ngược để chọn token từ một phân phối rời rạc, với $U$ cố định: thay đổi tham số một chút, token được chọn vẫn y nguyên, cho tới khi vượt qua một ranh giới thì nhảy hẳn sang token khác. Đạo hàm bằng 0 gần như mọi nơi, dù kỳ vọng thật sự có thay đổi. Toàn bộ thay đổi nằm ở những ranh giới ấy. Vì thế với token, ta cần cách khác, như đi qua đạo hàm của $\log p$ mà B7.7 đã giới thiệu.

## PB3.6 | Entropy đổi theo thước đo, KL thì không

Lab đầu bài có một số đổi và một số đứng yên khi bạn đổi đơn vị. Số đổi là entropy, thước đo mức khó đoán của một phân phối; F2 sẽ định nghĩa nó kỹ hơn. Với biến liên tục, $h(X)=-\int f\log f$, khi tích phân này tồn tại. Đặt $Y=aX+b$ với $a\ne0$ thì mật độ bị chia cho $|a|$, nên $-\log f$ tăng thêm $\log|a|$ ở mọi điểm, và $h(Y)=h(X)+\log|a|$. Đo bằng centimet thay vì mét là entropy tăng thêm $\log100$, dù chẳng có thông tin gì mới.

Nó còn có thể âm. Biến đều trên $(0,\tfrac12)$ có mật độ 2, nên $h=-\log2$. Entropy rời rạc thì không bao giờ âm. Vì vậy đừng đọc $h$ là "số bit để ghi lại một số thực": ghi chính xác một số thực cần vô hạn bit, trừ khi bạn nói rõ làm tròn tới đâu.

Số đứng yên là KL, thước đo hai phân phối khác nhau bao nhiêu. Nó lấy trung bình log của *tỉ số* hai mật độ. Đổi biến bằng một phép khả nghịch trơn, cả hai mật độ được nhân cùng một hệ số Jacobian, và hệ số ấy triệt tiêu. Do đó KL giữ nguyên.

Khi gặp một phép đổi biến mới, bạn có thể tự kiểm bằng một câu hỏi: chọn một khoảng, xác suất của nó trước và sau khi đổi có bằng nhau không?

:::far Chỗ nào được quên Jacobian?
Trọng số importance sampling ở [PB2](lesson:pb-moments) cũng là một tỉ số mật độ, nên cũng miễn nhiễm với đổi biến. Với hành động $A=\tanh(Z)$, tỉ số giữa policy mới và cũ mà PPO dùng ở [R4](lesson:rl-ppo) tính theo $Z$ hay theo $A$ đều như nhau. SAC thì cộng chính $-\log f_A$ vào phần thưởng, không có mẫu số nào để triệt tiêu, nên bỏ số hạng $\log(1-A^2)$ là sai. Gặp một công thức mới, bạn thử hỏi: nó dùng mật độ, hay dùng tỉ số?
:::

[[24 code]]
.title PB3 · Kiểm tra bốn phép đổi biến
.prompt Tính tay trước: mật độ của $Y=X^2$ tại $y=\tfrac14$, xác suất $P(X^2\le\tfrac14)$, và mẫu Exponential với $\lambda=2$ khi $U=\tfrac12$.

Mật độ tại $\tfrac14$ tình cờ bằng một con số rất "giống xác suất". Vì sao nó vẫn không phải xác suất?
.explain Mọi kết quả đến từ công thức, không bốc mẫu ngẫu nhiên. Hai dòng cuối cho thấy cùng một số $\log3$ xuất hiện hai lần: trong phần hiệu chỉnh mật độ, và trong độ tăng của entropy khi nhân biến với 3.
[[/]]

[[25 summary]]
.items
- Mật độ là độ cao của đường cong, xác suất là diện tích. Mật độ có thể lớn hơn 1, còn xác suất tại đúng một điểm của biến có mật độ bằng 0.
- Khi đổi biến, nhân với giá trị tuyệt đối của đạo hàm nghịch đảo (hoặc của định thức), và cộng đủ mọi nhánh.
- Entropy liên tục thay đổi theo đơn vị đo. KL giữ nguyên khi cả hai phân phối cùng đi qua một phép biến đổi khả nghịch trơn.
[[/]]

[[26 reflist]]
[[/]]

Muốn đi tiếp về entropy, [IT7](lesson:it-continuous) nói chuyện làm tròn số thực, KL giữa các Gaussian và những phân phối suy biến. [IT4](lesson:it-relative-entropy) xét khi nào KL có nghĩa ngoài trường hợp từ điển hữu hạn.

## PB3.7 | KL giữa hai Gaussian, tính tay

Ta kiểm lại ý cuối bằng con số. Nhớ rằng mật độ của $\mathcal N(0,\sigma^2)$ tại một điểm không phải xác suất, nên KL phải là *tích phân* của log tỉ số mật độ, lấy theo phân phối thứ nhất. Với hai Gaussian cùng trung bình, phương sai 1 và 4, kết quả là

$$\mathrm{KL}(\mathcal N(0,1)\,\|\,\mathcal N(0,4))=\ln2-\tfrac38\approx0{,}318,\qquad \mathrm{KL}(\mathcal N(0,4)\,\|\,\mathcal N(0,1))=\tfrac32-\ln2\approx0{,}807.$$

Cả hai đều không âm và khác nhau. Chiều thứ hai lớn hơn vì phân phối rộng hay sinh ra những điểm xa mà phân phối hẹp coi là rất khó xảy ra. Đổi đơn vị sang centimet, từng log-mật độ thay đổi nhưng hai con số này đứng yên.

Điều đó cần phép biến đổi khả nghịch. Nếu bạn làm tròn hoặc chia $x$ vào các ô, nhiều giá trị bị gộp làm một, và KL có thể *giảm* vì khác biệt bên trong mỗi ô đã mất. [KL1](lesson:kl-partitions) tính đúng phần bị mất ấy. Một lỗi liên quan hay gặp khi viết mã: cộng thẳng các giá trị mật độ trên lưới như cộng xác suất. Hãy nhân mỗi giá trị với độ rộng của ô trước đã.

[[31 quiz]]
.qs
Q: $X$ phân phối đều trên $(0,\tfrac12)$. Mật độ tại $\tfrac14$ và $P(X=\tfrac14)$ lần lượt bằng bao nhiêu?
A) $\tfrac12$ và $0$
B) $2$ và $2$
*C) $2$ và $0$
D) $2$ và $\tfrac12$
>A) Bạn lấy bề rộng của khoảng làm chiều cao. Rộng $\tfrac12$ mà cao $\tfrac12$ thì diện tích mới được $\tfrac14$, chưa đủ $1$.
>B) Xác suất không thể bằng $2$. Số $2$ là chiều cao đường cong; muốn ra xác suất phải nhân với bề rộng, mà một điểm thì rộng $0$.
>D) Số $\tfrac12$ là $P(X\le\tfrac14)$, xác suất của cả nửa khoảng bên trái. Câu hỏi chỉ hỏi đúng một điểm.
E: Khoảng rộng $\tfrac12$ mà diện tích phải bằng $1$ nên đường cong cao $2$. Một điểm không có bề rộng nên diện tích trên nó bằng $0$. Con số $\tfrac12$ là $P(X\le\tfrac14)$, xác suất của cả một khoảng.
S: PB3.1

Q: $X$ phân phối đều trên $(-1,1)$ và $Y=X^2$. Mật độ của $Y$ tại $y=\tfrac1{16}$ bằng bao nhiêu?
A) $\tfrac12$
B) $1$
C) $4$
*D) $2$
>A) Bạn nhân với độ co giãn $|2x|=\tfrac12$ ở mỗi nhánh. Chỗ trục bị nén lại thì mật độ phải dày lên, nên ta chia.
>B) Mỗi nhánh góp $1$, và có hai nhánh $x=\pm\tfrac14$. Bạn mới tính một nhánh, hoặc cộng hai nhánh mà quên hệ số co giãn.
>C) Bạn lấy mật độ của $X$ bằng $1$. Khoảng $(-1,1)$ rộng $2$ nên đường cong chỉ cao $\tfrac12$, kết quả giảm đi một nửa.
E: Hai nghiệm là $\pm\tfrac14$, mỗi nhánh góp $1/(4\sqrt y)=1$, tổng bằng $2$. Nếu ra $1$, bạn đã quên một nhánh hoặc quên hệ số co giãn. Ra $4$ là quên mật độ của $X$ chỉ bằng $\tfrac12$, còn ra $\tfrac12$ là nhân với hệ số co giãn thay vì chia.
S: PB3.3

Q: $X$ phân phối đều trên $(0,1)$ và $Y=2X+1$. Mật độ của $Y$ trên $(1,3)$ là bao nhiêu?
*A) $\tfrac12$
B) $1$
C) $2$
D) $\tfrac13$
>B) Bạn giữ nguyên chiều cao trong khi khoảng rộng gấp đôi. Diện tích khi ấy là $2\times1=2$, vượt quá $1$.
>C) Bạn nhân với $2$ thay vì chia. Kéo dây chun dài ra thì lớp cát mỏng đi, không dày lên.
>D) Có lẽ bạn chia cho đầu mút $3$, như thể khoảng bắt đầu từ $0$. Khoảng là $(1,3)$, chỉ rộng $2$.
E: Trục bị kéo dài gấp đôi nên mật độ còn một nửa, và diện tích vẫn là $2\times\tfrac12=1$. Giữ nguyên mật độ $1$ thì tổng xác suất thành $2$. Phần cộng $1$ chỉ dời khoảng đi chỗ khác, không làm nó rộng thêm.
S: PB3.3

Q: Bạn đổi đơn vị đo khiến mọi con số gấp $3$ lần: $Y=3X$. Entropy liên tục của biến, và KL giữa hai phân phối cùng được đổi như vậy, thay đổi thế nào?
A) Entropy giữ nguyên, KL tăng $\log3$
*B) Entropy tăng $\log3$, KL giữ nguyên
C) Entropy tăng gấp $3$, KL giữ nguyên
D) Cả entropy và KL cùng tăng $\log3$
>A) Hai vai bị đổi cho nhau. KL so tỉ số hai mật độ nên hệ số $3$ triệt tiêu, còn entropy nhìn thẳng vào mật độ nên mới thay đổi.
>C) Vế KL thì đúng. Còn entropy chứa $\log f$, nên hệ số $3$ đi ra ngoài thành một phép cộng $\log3$, không phải phép nhân.
>D) Entropy đúng là tăng $\log3$. Với KL, cả hai mật độ cùng thấp đi $3$ lần nên tỉ số của chúng không đổi.
E: Mật độ thấp đi $3$ lần nên $-\log f$ tăng thêm $\log3$ ở mọi điểm, và entropy tăng đúng bấy nhiêu. KL so tỉ số hai mật độ, hệ số $3$ có ở cả hai nên triệt tiêu. Hệ số nhân đi qua log thành phép cộng, vì thế entropy không gấp $3$.
S: PB3.6
[[/]]
