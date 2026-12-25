@lesson orl-seem | O5 | Q-value Divergence & SEEM (Yang Yue)
@sig meaning.p.h3.p.analogy.mathdeep.p.viz.h3.p.key.code.h3.p.h3.p.h3.p.key.h3.p.p.h3.p.p.anim.conceptlab.h3.p.p.conceptlab.h3.p.p.h3.p.p.conceptlab.h3.p.p.code.summary.reflist.quiz
@title
SEEM: vì sao Q tự đẩy mình lên trời
@short
SEEM: khi Q phân kỳ
@lede
Bạn huấn luyện một critic, và giá trị $Q$ cứ lớn dần: một trăm, một nghìn, một triệu, rồi NaN. Không có lỗi trong mã. Vậy ai đang đẩy nó lên? Câu trả lời là chính nó.
@studio
- Vẽ vòng lặp "cập nhật ở $X$ làm $Q$ ở $X^*$ thay đổi, rồi target thay đổi theo" và kể lại cho một người bạn. Vì sao bảng tra không gặp chuyện này còn mạng nơ-ron thì có?
- Tự tính: hệ số nhân $-2$ khi $A=-3$, $\eta=1$; sai số $(1;\,0{,}9)$ sau một bước của hệ hai chiều; và cận $\|z\|^2\le d$ của vector đã chuẩn hóa.
- Bạn nhận được một đường $Q$ đang tăng. Liệt kê các phép đo giúp phân biệt ba khả năng: hội tụ tới số sai, tăng tạm thời, và phân kỳ thật.
@body

[[0 meaning]]
.why Ở O1 ta thấy $Q$ hội tụ êm về một số sai. Bài này nói về bệnh nặng hơn: $Q$ không chịu dừng. Bạn sẽ lần theo vòng phản hồi gây ra nó, đo được khi nào nó khép kín, và xem vì sao một lớp LayerNorm có thể giúp.
.learn
- Suy ra sai số TD ở bước sau từ sai số ở bước trước, qua kernel của mạng.
- Phân biệt ổn định khi bước đi rất nhỏ với ổn định ở learning rate bạn đang dùng.
- Nhận ra một hệ có thể tăng tạm thời rồi vẫn tắt dần.
- Nói đúng LayerNorm chặn được cái gì và chưa chặn cái gì.
.pre O1 về việc $Q$ hội tụ tới số sai; R9 về ví dụ hai trạng thái làm TD phân kỳ; LA3 về trị riêng; CA2 về giới hạn của learning rate; NM1 về LayerNorm.
.next O6 đổi chính bộ dữ liệu; O8 học một mô hình môi trường từ dữ liệu cũ.
[[/]]

Chuyện TD có thể phân kỳ khi học off-policy đã được biết từ lâu. Bạn đã gặp một phản ví dụ nhỏ ở R9. Điều mà bài báo SEEM (Yue và cộng sự, NeurIPS 2023) góp thêm là một cách nhìn vào *bên trong* mạng nơ-ron: dùng kernel của mạng, một con số cho biết sửa đầu ra ở điểm này thì điểm kia nhúc nhích theo bao nhiêu, để thấy vòng phản hồi. Rồi họ thử một thay đổi kiến trúc để phá nó. Đây là một cơ chế; vẫn còn những nguyên nhân khác có thể làm $Q$ mất ổn định.

## O5.1 | Vòng lặp tự kích thích

Ta bắt đầu với một bước cập nhật bình thường. $Q(X)$ thấp hơn target nên bạn đẩy nó lên. Nhưng mạng dùng chung tham số cho mọi đầu vào, nên $Q$ ở điểm khác cũng nhích theo. Nếu điểm khác ấy là $X^*$, chỗ được dùng để tính target, thì target cũng vừa đi lên.

Mọi chuyện tùy vào việc ai lên nhanh hơn. Nếu $Q(X)$ lên nhanh hơn phần tăng của target (đã nhân $\gamma$), khoảng cách hẹp lại và sai số tắt dần. Nếu target lên nhanh hơn, khoảng cách rộng ra, bước sau đẩy mạnh hơn nữa, và vòng lặp nuôi chính nó. Người ta gọi đó là self-excitation, tự kích thích.

:::analogy Đuổi theo ảo ảnh
Bạn bước về phía một ốc đảo, và mỗi bước chân của bạn lại làm ốc đảo lùi ra hai bước. Càng cố chạy, khoảng cách càng xa. Nếu nó chỉ lùi nửa bước, bạn vẫn sẽ tới nơi.
:::

[[5 mathdeep]]
.name Đo vòng lặp: ma trận $A$ và hai câu hỏi về nó
.read
- A\approx\gamma K(X^*,X)-K(X,X) :: "Target lên bao nhiêu" trừ "dự đoán lên bao nhiêu", viết cho mọi cặp điểm cùng lúc. $K$ là kernel của mạng, sẽ được giải thích ở O5.3. Ma trận này nhìn chung không đối xứng.
- a(A)=\max_i\operatorname{Re}\lambda_i(A) :: Phần thực lớn nhất trong các trị riêng của $A$. Dương nghĩa là có một hướng sai số tự lớn lên khi ta đi những bước rất nhỏ.
- \rho(I+\eta A)<1 :: Điều kiện để sai số tắt dần ở learning rate $\eta$ **thật sự đang dùng**, khi $A$ được giữ cố định. $\rho$ là độ lớn lớn nhất của các trị riêng.
.whole Hai câu hỏi khác nhau về cùng một vòng lặp: "đi thật chậm thì có ổn không" và "đi với bước hiện tại thì có ổn không".
.intuition Nếu $X^*$ rất giống $X$ trong mắt mạng, hai kernel gần bằng nhau và chỉ còn $\gamma$ giữ cho $A$ âm. Nếu mạng phản ứng ở $X^*$ còn mạnh hơn ở $X$, $\gamma$ không giữ nổi nữa.
.origin Bài báo nối cách kernel thay đổi với sự phân kỳ, dựa trên các giả định về hành động và kernel đã ổn định hướng. Các ví dụ số trong bài học này là những hệ tuyến tính nhỏ do ta tự đặt để thấy cơ chế.
[[/]]

Từ phân tích này, bài báo đề xuất một chỉ số cảnh báo sớm và dự đoán được tốc độ tăng của $Q$ trong các thiết lập họ khảo sát. Tốc độ ấy khác nhau giữa Adam và SGD, và phụ thuộc kiến trúc. Vì vậy bạn dùng nó để hiểu và để cảnh giác thì tốt; dùng nó để tính xem critic PPO của mình sẽ hỏng ở bước bao nhiêu thì vượt quá những gì đã được chứng minh.

[[7 viz]]
% id=seem
[[/]]

## O5.2 | Một lớp LayerNorm

Nếu bệnh nằm ở chỗ mạng phản ứng quá mạnh tại những điểm lạ, thì thay vì trói policy, ta có thể sửa cách mạng phản ứng. Bài báo thử thêm LayerNorm vào critic và báo cáo cải thiện trong nhiều thí nghiệm, gồm cả trường hợp ít dữ liệu và trường hợp chạy SAC online.

Cũng cần nói rõ phần còn lại: critic có LayerNorm vẫn có thể đánh giá sai, vẫn có bài toán không hội tụ, và chưa có lý do để bỏ hẳn mạng target chậm ở mọi thuật toán.

:::key Một hướng chữa khác
O2, O3 và O4 đều can thiệp vào *thuật toán*: policy được đi đâu, critic được phạt gì, được hỏi gì. Ở đây ta can thiệp vào **kiến trúc**, để mạng ngoại suy bớt hoang dã. Hai hướng không loại trừ nhau, nên bạn hoàn toàn có thể dùng cả hai.
:::

[[11 code]]
.title Ngưỡng của vòng lặp tự kích thích
.prompt Ta gom $\gamma$ và mức độ "lan sang target" vào một số duy nhất $s$. Mỗi bước, $Q$ tiến nửa đường tới target $r+s\,Q$, với $r=1$ và learning rate $0{,}5$. Hãy đoán chuyện gì xảy ra sau 40 bước với $s=0{,}9$; $1{,}0$ và $1{,}1$.
.explain Với $s=0{,}9$, $Q$ được $8{,}715$ và đang tiến về $r/(1-s)=10$. Với $s=1$, nó tăng đều mỗi bước $0{,}5$, tới $20$. Với $s=1{,}1$, nó đã là $60{,}4$ và tăng theo cấp số nhân. Trong phép lặp này, hệ số nhân mỗi bước là $1+0{,}5(s-1)$, nên đại lượng ứng với "SEEM bằng 0" là $s-1=0$, không phải $s=0$.
[[/]]

## O5.3 | Cập nhật một chỗ, nhiều chỗ cùng nhúc nhích

Ta nhìn kỹ hơn mắt xích quan trọng nhất: vì sao sửa $Q$ ở $X$ lại làm $Q$ ở $X^*$ thay đổi. Với một bảng tra, chuyện ấy không có. Mỗi ô là một con số riêng, sửa ô này thì ô kia nằm yên.

Mạng nơ-ron thì chỉ có một bộ tham số cho mọi đầu vào. Một bước gradient tại $(s,a)$, với learning rate $\eta$ và sai số TD $\delta$ (target trừ dự đoán), dịch tham số đi $\eta\,\delta\,\nabla_\theta Q(s,a)$. Giá trị ở điểm khác thay đổi bằng độ dịch ấy nhân vô hướng với gradient của chính nó, tức khoảng

$$\Delta Q(s',a')\approx\eta\,K\big((s',a'),(s,a)\big)\,\delta$$

$K$ là **neural tangent kernel** (Jacot và cộng sự, 2018), tích vô hướng giữa gradient của $Q$ tại hai điểm. Bạn có thể đọc nó là "mạng thấy hai điểm này giống nhau tới mức nào". Rắc rối xuất hiện khi điểm $(s',a^*)$ dùng để tính target, thường là hành động có $Q$ cao nhất và thường nằm ngoài dữ liệu, lại rất "giống" điểm vừa được đẩy lên. Ta đẩy dự đoán, và vô tình đẩy luôn cái đích.

:::far Quên kỹ năng cũ cũng đi qua tích này
Khi một mô hình học miền toán, loss ở miền code có thể nhích theo. Với một bước SGD ngắn, mức nhích ấy tỉ lệ với tích vô hướng giữa gradient của hai miền, và [MR5](lesson:mr5) dùng nó để tìm xung đột giữa các nhiệm vụ. Cơ chế vẫn là dùng chung tham số. Cái riêng của TD là chỗ bị nhích quay lại làm đích cho bước sau, nên một ảnh hưởng phụ mới khép thành vòng.
:::

## O5.4 | Ba điều khác nhau mà cùng trông như "Q đang tăng"

Nhìn vòng lặp trên, ta dễ kết luận vội: hễ thấy sai số TD tăng thì là phân kỳ. Bài báo SEEM đề xuất đo phổ của kernel để cảnh báo sớm, và khảo sát xem cảnh báo ấy khớp thực nghiệm tới đâu. Còn khi đọc biểu đồ của chính mình, bạn nên tách ba thứ: một con số đo được tại một thời điểm, một đoạn tăng trong vài nghìn bước, và khẳng định rằng nó sẽ tăng mãi. Mỗi thứ cần một loại bằng chứng riêng. Hai mục O5.7 và O5.8 cho bạn hai ví dụ mà trực giác đoán sai.

## O5.5 | LayerNorm tác động vào đâu?

LayerNorm lấy các giá trị trong một tầng ẩn, trừ trung bình, chia cho độ lệch chuẩn. Dù đầu vào kỳ lạ tới mấy, vector ra khỏi phép chuẩn hóa vẫn có độ lớn bị chặn. Trực giác là: khi đi xa khỏi dữ liệu, tín hiệu bên trong mạng không còn phình ra vô hạn được, nên phản ứng ở điểm lạ cũng dịu lại, và kernel thay đổi theo hướng có lợi.

Chữ "bị chặn" ở đây chỉ nói về vector sau chuẩn hóa. Ngay sau nó còn các hệ số học được và những tầng tiếp theo, và chúng có thể khuếch đại trở lại. Mục O5.10 sẽ viết ra đúng cái gì bị chặn, bởi số nào.

:::key Bài học mang sang chỗ khác
Khi critic mất ổn định, hãy nghĩ tới bốn nơi: target được tính thế nào, bước cập nhật lớn cỡ nào, mạng biểu diễn ra sao, dữ liệu phân bố ở đâu. Nếu bạn làm PPO cho LLM, bốn câu hỏi ấy vẫn dùng được. Còn câu trả lời thì phải tìm trên đúng kiến trúc, mặt nạ và loss của bạn.
:::

## O5.6 | Viết vòng lặp thành một phương trình

"Lên nhanh hơn" vẫn là lời nói. Muốn kiểm tra trên một critic cụ thể, ta cần một công thức. Gọi $X$ là các điểm dữ liệu, $X^*$ là các điểm dùng để tính target. Sai số TD là $\delta=r+\gamma Q(X^*)-Q(X)$. Một bước cập nhật với loss bình phương chia đôi làm tham số đổi $\Delta\theta\approx\eta\,\Phi(X)^\top\delta$, trong đó mỗi hàng của $\Phi$ là gradient của $Q$ tại một điểm.

Tham số đổi thì $Q(X)$ đổi một lượng $\eta K(X,X)\delta$, còn $Q(X^*)$ đổi $\eta K(X^*,X)\delta$. Thay vào định nghĩa của $\delta$, trong lúc tạm coi $X^*$ và các gradient đứng yên:

$$\Delta\delta\approx\eta\,\big(\gamma K(X^*,X)-K(X,X)\big)\,\delta=\eta A\,\delta$$

Sai số bước sau bằng sai số bước trước cộng thêm $\eta A\delta$. Toàn bộ câu chuyện "ai lên nhanh hơn" giờ nằm gọn trong ma trận $A$.

:::slow Thử $A$ trên ví dụ của R9
Ở [R9](lesson:rl-dqn), $V(s_0)=w$, $V(s_1)=2w$, $\gamma=0{,}9$. Chỉ xét bước cập nhật ở $s_0$, với target lấy từ $s_1$. Đạo hàm theo $w$ là $1$ ở $s_0$ và $2$ ở $s_1$. Vậy $K(X,X)=1\times1=1$, $K(X^*,X)=2\times1=2$, và $A=0{,}9\times2-1=0{,}8$. Số dương: target chạy nhanh hơn dự đoán, sai số lớn dần.

Với bảng tra, hai ô không chung tham số nên $K(X^*,X)=0$ và $A=-1$. Sai số tắt.
:::

Có một chỗ kỹ thuật nên để ý. $K(X,X)$ đối xứng và không có trị riêng âm. Nhưng $K(X^*,X)$ so hai tập điểm *khác nhau*, nên không đối xứng, và $A$ có thể có trị riêng phức. Khi đó "trị riêng lớn nhất" không có nghĩa rõ ràng, vì số phức không xếp hàng được. Đại lượng đúng để nhìn là **phần thực lớn nhất**.

## O5.7 | $A$ âm mà vẫn nổ

Nghe tới đây, bạn sẽ muốn rút ra một quy tắc: phần thực của các trị riêng đều âm thì yên tâm. Ta thử phá quy tắc ấy bằng một số duy nhất. Cho $A=-3$ và learning rate $\eta=1$. Mỗi bước sai số nhân với $1+\eta A=1-3=-2$. Từ $1$ thành $-2$, rồi $4$, rồi $-8$. Nó vừa đổi dấu vừa lớn gấp đôi.

Lý do là bước đi quá dài nên nhảy vọt qua đích. Dấu của $A$ chỉ cho biết chuyện gì xảy ra khi bước đi thật nhỏ. Với $\eta=0{,}1$, hệ số nhân là $0{,}7$ và sai số tắt dần đúng như mong đợi. Với một learning rate cụ thể, câu hỏi đúng là $\rho(I+\eta A)<1$ hay không. Đây chính là giới hạn $\eta<2/L$ của gradient descent ở [CA2](lesson:ca-curvature), với số $3$ đứng ở chỗ độ cong $L$: ở đây $\eta$ phải dưới $2/3$.

Chiều ngược lại cũng có một trường hợp ranh giới. Trong phép lặp $q\leftarrow q+\eta\,(r+(s-1)q)$ ở O5.2 với $s=1$, hệ số nhân đúng bằng $1$. Nếu $r=1$, mỗi bước cộng thêm một lượng cố định nên $q$ tăng đều. Nếu $r=0$, $q$ đứng yên mãi mãi. Vậy ở ngay trên ngưỡng, phần cộng thêm từ bên ngoài mới quyết định, và trị riêng bằng không chưa đủ để nói là phân kỳ.

[[25 anim]]
% scene=ood id=anim-orl-seem-1
.lens Critic lấy giá trị ở vùng lạ làm target cho chính mình. Hãy theo dõi giá trị ấy tăng qua các vòng.
[[/]]

[[26 conceptlab]]
% model=gradient id=orl-seem-lab-3
.lens Chỉnh learning rate và độ cong để tạo ra ba kiểu: loss giảm đều, loss dao động quanh đáy, và loss tăng. Kiểu thứ ba chính là hệ số nhân $-2$ ở trên.
[[/]]

## O5.8 | Tăng trước, tắt sau

Đây là ví dụ thứ hai mà trực giác đoán sai. Lấy một hệ hai chiều với $\eta=0{,}1$:

$$A=\begin{pmatrix}-1&10\\0&-1\end{pmatrix},\qquad M=I+\eta A=\begin{pmatrix}0{,}9&1\\0&0{,}9\end{pmatrix}$$

Cả hai trị riêng của $M$ đều là $0{,}9$, nên chắc chắn sai số cuối cùng sẽ tắt. Nhưng bắt đầu từ $\delta_0=(0,1)$, bước đầu tiên cho $\delta_1=(1;\,0{,}9)$. Độ dài tăng từ $1$ lên $\sqrt{1{,}81}\approx1{,}35$. Công thức tổng quát là $\delta_n=(n\cdot0{,}9^{\,n-1};\,0{,}9^{\,n})$. Thừa số $n$ thắng thế lúc đầu, rồi $0{,}9^{\,n}$ thắng về sau. Nguyên nhân là số $10$ nằm lệch khỏi đường chéo: sai số ở chiều thứ hai rót sang chiều thứ nhất trước khi cả hai kịp tắt.

Nên một đoạn đường cong đi lên chưa kết tội được phân kỳ. Nhưng cũng đừng gạt nó đi. Mạng nơ-ron chỉ gần giống hệ tuyến tính quanh điểm đang đứng, và một cú tăng tạm thời đủ lớn có thể đẩy nó sang vùng mà phép xấp xỉ ấy không còn đúng nữa.

[[30 conceptlab]]
% model=stability id=orl-seem-lab-1
.lens Giữ mọi trị riêng dưới $1$ rồi tăng dần phần ghép giữa hai chiều. Đỉnh tạm thời cao tới đâu trước khi hệ chịu tắt?
[[/]]

## O5.9 | Định lý của bài báo đứng trên những giả định nào?

Biết vòng lặp rồi, ta quay lại xem bài báo thật sự chứng minh gì. Phần lý thuyết chính xét Q-iteration *không có* ràng buộc policy và *không có* mạng target chậm. Nó giả định hành động của policy đã ổn định, hướng của kernel chuẩn hóa đã ổn định, và bước SGD nhỏ. Kết luận về tốc độ tăng dưới Adam hay SGD còn cần thêm giả định về kiến trúc và cách tham số lớn lên.

Với chừng ấy giả định, SEEM hợp làm một cách giải thích và một chỉ số cảnh báo. Điểm số dương đo trên một batch vẫn có sai số ước lượng. Điểm số không dương cũng chưa loại được những nguyên nhân khác. Nếu muốn đối chiếu với những mảnh đã học, [R9](lesson:rl-dqn) có phản ví dụ tuyến tính mà TD phân kỳ, còn [R7](lesson:rl-td) phân biệt semi-gradient với residual gradient.

## O5.10 | LayerNorm chặn đúng cái gì?

Lấy một vector ẩn $x$ có $d$ chiều. LayerNorm tính $z_i=(x_i-\text{mean}(x))/\sqrt{\operatorname{var}(x)+\varepsilon}$. Bình phương độ dài của $z$ là

$$\|z\|^2=d\cdot\frac{\operatorname{var}(x)}{\operatorname{var}(x)+\varepsilon}\le d$$

Dù $x$ lớn tới đâu, $z$ không bao giờ dài quá $\sqrt d$. Với $d=3$, phương sai $2/3$ và $\varepsilon=1/3$, ta được đúng $\|z\|^2=2$.

Sau đó LayerNorm thường nhân với hệ số học được $g$ và cộng $b$. Khi ấy cận thành $\|g\odot z+b\|\le\|g\|_\infty\sqrt d+\|b\|$. Mà $g$, $b$ và tầng ra phía sau đều tiếp tục được huấn luyện, nên chúng có thể lớn lên bao nhiêu tùy ý. Vì vậy bản thân $Q$ chưa bị chặn, gradient của nó cũng chưa.

LayerNorm lấy đi *một* con đường để giá trị phình ra: con đường đầu vào lạ làm tín hiệu bên trong phình to. Thí nghiệm của bài báo cho thấy riêng việc đó đã giúp nhiều. Nó không tạo thêm dữ liệu ở chỗ còn thiếu, nên critic ở đó vẫn có thể ổn định mà sai. Nếu bạn muốn xem kỹ chuẩn hóa trên trục nào và đạo hàm của nó ra sao, hãy đọc [NM1–NM3](lesson:nm-statistics).

[[37 conceptlab]]
% model=normalization id=orl-seem-lab-2
.lens Tăng phương sai của đầu vào lên thật lớn và xem độ dài sau chuẩn hóa. Rồi tăng hệ số scale: cái gì vẫn bị chặn, cái gì thì không?
[[/]]

## O5.11 | Critic của bạn đang tăng. Làm gì bây giờ?

Trước khi thêm LayerNorm theo phản xạ, hãy thu thập đủ manh mối. Ghi lại độ lớn của $Q$, của target và của sai số TD, độ lớn của trọng số, mức phủ của hành động và trạng thái, learning rate, và mạng target được cập nhật bao lâu một lần. Nếu làm được, đo thêm kernel trên một nhóm điểm nhỏ.

Rồi thử từng thay đổi một, giữ nguyên dữ liệu, thang reward và optimizer. Nếu thử LayerNorm, ghi rõ nó đặt ở tầng nào và có hệ số học được không. Khi đường cong đã êm, đừng dừng ở "không còn NaN". Hãy đo return, vì một critic ổn định vẫn có thể ổn định ở con số sai.

Bài tập cuối: vẽ ba đường $Q$ theo thời gian ứng với hội tụ tới số sai, tăng tạm thời, và phân kỳ thật. Trong vài nghìn bước đầu, đường nào trông giống đường nào? Phép đo nào tách được chúng, và phép đo nào bạn tưởng tách được mà thật ra không?

[[41 code]]
.title O5 · Hệ số nhân, tăng tạm thời và độ dài sau chuẩn hóa
.prompt Tính tay trước: hệ số nhân khi $A=-3$ với $\eta=0{,}1$ và $\eta=1$; sai số sau một bước của $M=[[0{,}9;\,1],[0;\,0{,}9]]$ bắt đầu từ $(0,1)$; và $\|z\|^2$ khi $d=3$, phương sai $2/3$, $\varepsilon=1/3$.
.explain Hệ số nhân là $0{,}7$ (tắt dần) và $-2$ (nổ). Sai số sau một bước là $(1;\,0{,}9)$, dài khoảng $1{,}345$, tức là đã tăng dù mọi trị riêng đều là $0{,}9$. Độ dài bình phương sau chuẩn hóa là $2$, nhỏ hơn $d=3$. Đây là những hệ nhỏ tự đặt, chưa đo gì trên một critic thật.
[[/]]

[[42 summary]]
.items
- Vì mọi đầu vào dùng chung tham số, đẩy $Q(X)$ lên có thể đẩy luôn target. Khi target lên nhanh hơn, vòng lặp tự nuôi mình.
- Ma trận $A=\gamma K(X^*,X)-K(X,X)$ gói vòng lặp ấy. Phần thực âm chỉ bảo đảm ổn định khi bước đi đủ nhỏ.
- Ở learning rate thật, hãy hỏi $\rho(I+\eta A)<1$. Và ngay cả khi điều đó đúng, sai số vẫn có thể tăng một đoạn trước khi tắt.
- LayerNorm chặn độ dài của vector ẩn sau chuẩn hóa, chưa chặn $Q$. Bài báo cho thấy nó giúp trong các thiết lập đã thử.
- Ổn định khác với đúng: critic êm vẫn cần được kiểm tra bằng return.
[[/]]

[[43 reflist]]
[[/]]

[[44 quiz]]
.qs
Q: Vì sao cập nhật tại $X$ lại làm $Q$ ở $X^*$ thay đổi?
A) Vì reward âm
*B) Vì hai điểm dùng chung tham số của mạng
C) Vì $Q$ được lưu trong bảng
D) Vì môi trường tự khởi động lại
E: Mức thay đổi tỉ lệ với tích vô hướng giữa hai gradient, tức là kernel $K(X^*,X)$. Với bảng tra, tích ấy bằng 0 nên các ô độc lập.

Q: $A$ không đối xứng và có trị riêng phức. Muốn biết sai số tăng hay giảm khi bước đi rất nhỏ, ta nhìn vào đâu?
A) Trị riêng lớn nhất, xếp theo thứ tự như số thực
B) Chỉ cần vết của $A$
*C) Phần thực lớn nhất của các trị riêng
D) Chỉ cần chuẩn Frobenius
E: Phần thực quyết định độ lớn tăng hay giảm, phần ảo chỉ tạo dao động. Với learning rate hữu hạn thì còn phải xét $\rho(I+\eta A)$.

Q: $A=-3$ và $\eta=1$. Hệ số nhân của sai số mỗi bước là bao nhiêu?
A) $0{,}7$
B) $-0{,}3$
C) $1$
*D) $-2$, nên sai số lớn dần
E: $1+1\cdot(-3)=-2$. Bước đi quá dài nên nhảy qua đích và ra xa hơn, dù $A$ âm.

Q: Thêm LayerNorm thì đầu ra $Q$ của mạng có bị chặn không?
*A) Không, vì hệ số học được và các tầng sau vẫn có thể lớn lên
B) Có, luôn luôn
C) Có, nếu batch lớn
D) Có, nếu actor là Gaussian
E: Chỉ vector ngay sau phép chuẩn hóa bị chặn bởi $\sqrt d$. Từ đó tới $Q$ còn những trọng số tự do.

Q: Có thể dùng công thức tốc độ tăng của bài báo SEEM để đoán lúc critic PPO của bạn sẽ hỏng không?
A) Có
*B) Không, vì target, kernel và các giả định ở đó khác với PPO
C) Có, vì cả hai đều là mạng nơ-ron
D) Có, nếu có LayerNorm
E: Phân tích của bài báo dành cho Q-iteration với những giả định riêng. Bạn mang được câu hỏi sang PPO, còn con số thì chưa.

Q: $M=[[0{,}9;\,1],[0;\,0{,}9]]$ và $\delta_0=(0,1)$. $\delta_1$ là gì?
A) $(0{,}9;\,0)$
*B) $(1;\,0{,}9)$
C) $(0;\,0{,}9)$
D) $(1;\,1)$
E: Độ dài tăng từ $1$ lên khoảng $1{,}35$ dù mọi trị riêng bằng $0{,}9$. Về sau nó vẫn giảm về $0$.

Q: Với $q\leftarrow q+\eta(r+(s-1)q)$, $s=1$ và $r=0$, chuyện gì xảy ra?
A) $q$ luôn nổ
B) $q$ luôn giảm
*C) $q$ đứng yên
D) Không xác định được
E: Cả hai số hạng trong ngoặc bằng 0. Nếu $r=1$ thì $q$ mới tăng đều, vì mỗi bước được cộng thêm một lượng cố định.

Q: $K(X^*,X)$ có chắc chắn đối xứng và không có trị riêng âm như $K(X,X)$ không?
A) Có, vì mọi kernel đều vậy
B) Có, vì nó cũng là tích của các gradient
C) Có, nếu batch lớn
*D) Không, vì nó so hai tập điểm khác nhau
E: $K(X,X)$ so một tập điểm với chính nó nên đối xứng. Đổi một bên thành $X^*$ là mất tính chất ấy, và $A$ có thể có trị riêng phức.
[[/]]
