@lesson la-projection | LA2 | Projection và Least Squares: Trực giao, QR, Pseudoinverse & Ridge
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Hình chiếu và least squares: tìm câu trả lời gần nhất
@short
Hình chiếu, least squares và ridge
@lede
Hệ phương trình vô nghiệm thì làm gì? Ta tìm câu trả lời gần đúng nhất. Nghe đơn giản, nhưng trong đó có ba câu hỏi khác nhau: dự đoán nào tốt nhất, bộ hệ số nào tạo ra nó, và máy tính nên tính bằng cách nào.
@studio
- Giải thích cho một bạn cùng lớp: vì sao phần dư phải vuông góc với không gian cột của $A$, và vì sao dự đoán tốt nhất chỉ có một trong khi bộ hệ số có thể có rất nhiều?
- Tự tính lại từ đầu hình chiếu của $b=(2,0)$ lên $a=(1,2)$, rồi kiểm tra $P^2=P$ và $P^\top=P$. Sau đó giải $A=(1\ \ 1)$, $b=2$ hai lần: một lần không ridge, một lần có ridge với $\lambda=2$.
- Bạn nhận một đoạn mã hồi quy của người khác. Lập danh sách những lựa chọn trong đó (cách đo sai số, lấy tổng hay trung bình, ngưỡng cắt, ridge, QR hay SVD) và chia làm hai nhóm: cái nào đổi bài toán, cái nào chỉ đổi cách tính?
@body

[[0 meaning]]
.why Hồi quy, tinh chỉnh bằng LoRA hay phân tích một lớp tuyến tính đều có lúc quy về least squares. Lỗi hay gặp là trộn lẫn dự đoán tốt nhất, bộ hệ số tốt nhất và thuật toán để tính ra chúng. Tách được ba thứ này, bạn sẽ biết khi nào có thể tin vào từng hệ số và khi nào không.
.learn
- Suy ra phương trình chuẩn (normal equations) chỉ từ một ý: phần dư phải vuông góc.
- Phân biệt $Q^\top Q$ với $QQ^\top$ khi $Q$ không vuông.
- Tính tay nghiệm có norm nhỏ nhất và nghiệm ridge cho một hệ rộng.
- Nói được thay đổi nào làm đổi bài toán, thay đổi nào chỉ đổi cách tính.
.pre B1 về phép chiếu lên một đường thẳng, LA1 về không gian cột và hạt nhân. Đoạn dùng gradient chỉ cần đạo hàm phổ thông; CA1 và B7 sẽ nói kỹ hơn.
.next LA3 giải thích vì sao có bài toán nhạy với sai số tới vậy. CL1 dùng hình học này cho phân cụm, SF4 cho cập nhật hạng thấp.
[[/]]

## LA2.1 | Chọn đầu ra gần dữ liệu nhất

Ở [B1](lesson:b-linalg) ta đã chiếu một vector lên một đường thẳng. LA1 cho thấy có những hệ $Ax=b$ không có nghiệm, vì $b$ nằm ngoài không gian cột của $A$. Bài này ghép hai chuyện đó lại: nếu không tới được $b$, hãy tới điểm gần $b$ nhất.

Với $A\in\mathbb{R}^{m\times n}$ và $b\in\mathbb{R}^m$, ta tối thiểu

$$L(x)=\tfrac12\|Ax-b\|^2$$

Số $\tfrac12$ chỉ để đạo hàm gọn hơn. Mọi dự đoán $Ax$ đều nằm trong $\operatorname{Col}(A)$, nên việc cần làm là hạ vuông góc từ $b$ xuống không gian ấy. Chân đường vuông góc, ký hiệu $\widehat b$, chỉ có một.

Nhưng một điểm $\widehat b$ duy nhất không có nghĩa là chỉ một $x$. Nếu $A$ có hạt nhân, cộng một vector của hạt nhân vào $x$ không làm $Ax$ đổi. Vì vậy trước khi giải thích ý nghĩa của từng hệ số hồi quy, hãy hỏi: dự đoán duy nhất, hay cả hệ số cũng duy nhất?

[[4 anim]]
% scene=projection id=anim-la-projection-1
.lens Least squares chính là động tác hạ vuông góc này. Đọc ba con số cuối rồi thử lại bằng định lý Pythagoras.
[[/]]

[[5 conceptlab]]
% model=projection id=la-projection-lab-1
.lens Vector dài đúng 1. Quay nó rồi đọc độ dài phần dư, sau đó tự tính độ dài hình chiếu bằng Pythagoras.
[[/]]

## LA2.2 | Vì sao phần dư phải vuông góc?

Gọi phần dư là $r=b-Ax$. Giả sử bạn đang đứng ở một $x$ nào đó và nhích đi một chút theo hướng $\delta$, thành $x+\varepsilon\delta$. Dự đoán đổi một lượng $\varepsilon A\delta$, nên phần dư thành $r-\varepsilon A\delta$. Khai triển bình phương:

$$\tfrac12\|r-\varepsilon A\delta\|^2=\tfrac12\|r\|^2-\varepsilon\,\delta^\top A^\top r+\tfrac12\varepsilon^2\|A\delta\|^2$$

Số hạng cuối có $\varepsilon^2$, nên khi nhích rất ít thì chỉ số hạng giữa đáng kể. Đạo hàm theo $\varepsilon$ tại 0 là $-\delta^\top A^\top r$.

Nếu số này khác 0 với một $\delta$ nào đó, bạn còn đi tiếp để giảm loss được. Muốn hết đường đi, nó phải bằng 0 với *mọi* $\delta$. Thử riêng hướng $\delta=A^\top r$, ta được $-\|A^\top r\|^2$, và số này chỉ bằng 0 khi chính $A^\top r$ bằng 0. Thay $r=b-Ax$ vào, điều kiện trở thành

$$A^\top r=0\quad\Longleftrightarrow\quad A^\top A\,x=A^\top b$$

Đây là **phương trình chuẩn**. Đọc bằng lời: phần còn sai không chứa chút nào các hướng mà ta điều chỉnh được. Vì loss là hàm bậc hai lồi, điều kiện này cũng đủ để kết luận đã tới đáy.

Khi các cột của $A$ độc lập, $A^\top A$ khả nghịch và nghiệm là $x=(A^\top A)^{-1}A^\top b$. Công thức này đẹp để suy luận trên giấy, nhưng đừng hiểu nó là lời khuyên hãy tính nghịch đảo trong mã. Khi các cột phụ thuộc nhau, nghịch đảo ấy không tồn tại, dù phương trình chuẩn vẫn có nghiệm. Thêm nữa, phần dư nhỏ chưa nói lên rằng hệ số gần với giá trị thật; mục cuối bài có một ví dụ rất rõ.

## LA2.3 | Tính tay một hình chiếu

Lấy $A$ chỉ gồm một cột $a=(1,2)$, và $b=(2,0)$. Ta có $a^\top b=2$, $a^\top a=5$, nên $x=2/5$. Từ đó:

- dự đoán là $(2/5,\ 4/5)$;
- phần dư là $(8/5,\ -4/5)$;
- kiểm tra vuông góc: $1\cdot\tfrac85-2\cdot\tfrac45=0$.

Bình phương độ dài phần dư là $16/5$, nên loss bằng một nửa, $8/5$. Bình phương độ dài của $b$ là $4$, tách đúng thành $4/5$ của dự đoán và $16/5$ của phần dư. Pythagoras vẫn đúng ở đây.

Phép chiếu này viết được thành một ma trận. Hình chiếu là $a$ nhân với hệ số $\frac{a^\top b}{a^\top a}$, và $a\,(a^\top b)=(aa^\top)\,b$, nên ma trận đứng trước $b$ là

$$P=\frac{aa^\top}{a^\top a}=\frac15\begin{pmatrix}1&2\\2&4\end{pmatrix}$$

Nó đối xứng ($P^\top=P$) và chiếu hai lần cũng như một lần ($P^2=P$), vì điểm đã nằm trên đường thì không cần dời nữa. Nó không giữ nguyên độ dài như phép xoay: hướng vuông góc với $a$ bị đưa hẳn về 0. Trị riêng của một phép chiếu vuông góc chỉ có thể là 0 hoặc 1, tức mỗi hướng hoặc bị xóa, hoặc được giữ nguyên.

[[12 formula]]
% công thức (giữ nguyên): P=QQ^\top,\qquad Q^\top Q=I,\qquad \widehat b=Pb,\qquad Q^\top(b-\widehat b)=0
.cap Dạng tổng quát cho không gian nhiều chiều: các cột của $Q$ dài 1 và vuông góc nhau, $Q^\top b$ đọc tọa độ của hình chiếu, rồi $Q$ dựng lại chính hình chiếu ấy.
[[/]]

:::far Lấy trung bình cũng là một phép chiếu
Cho $a=(1,1,1,1)$ và $b=(1,0,0,1)$, bốn điểm số của nhóm câu trả lời "2+3=?" ở mục 1.9 của bài 1. Hệ số chiếu là $a^\top b/a^\top a=2/4=0{,}5$, đúng bằng trung bình của nhóm. Phần dư $(0{,}5;\,-0{,}5;\,-0{,}5;\,0{,}5)$ chính là các advantage của GRPO. Nó vuông góc với $a$, nghĩa là bốn advantage cộng lại bằng 0. [PB2](lesson:pb-moments) dùng lại phép chiếu này để giải thích vì sao trung bình là lời đoán tốt nhất theo sai số bình phương.
:::

## LA2.4 | Cơ sở trực chuẩn và phân tích QR

Trong công thức vừa rồi có một cái bẫy về kích thước. $Q^\top Q=I$ không kéo theo $QQ^\top=I$. Nếu $Q$ có 2 cột trong không gian 5 chiều, $Q^\top Q$ là ma trận đơn vị $2\times2$, còn $QQ^\top$ là ma trận $5\times5$ chiếu mọi thứ xuống mặt phẳng của hai cột kia. Chỉ khi $Q$ vuông thì hai tích mới cùng là đơn vị.

Có cơ sở trực chuẩn thì chiếu rất dễ, vậy làm sao kiếm được nó? Khi các cột của $A$ độc lập, ta viết $A=QR$, với $Q$ có các cột trực chuẩn và $R$ là ma trận vuông, tam giác trên, khả nghịch. Thay vào phương trình chuẩn, vế trái là $R^\top Q^\top QRx=R^\top Rx$, vế phải là $R^\top Q^\top b$. Bỏ $R^\top$ khả nghịch ở hai bên, least squares rút lại còn $Rx=Q^\top b$, giải bằng cách thế ngược từ dưới lên. Phần của $b$ nằm ngoài $\operatorname{Col}(Q)$ thì không cách nào giảm được.

Gram–Schmidt là cách dễ hiểu nhất để dựng $Q$: lấy từng cột, trừ đi hình chiếu của nó lên các cột đã xử lý. Tiếc là dạng cổ điển dễ mất tính vuông góc khi máy làm tròn số, nên các thư viện thường dùng cách ổn định hơn như Householder.

## LA2.5 | Nhiều nghiệm quá thì chọn nghiệm nào?

Xét một phương trình duy nhất: $x_1+x_2=2$, tức $A=(1\ \ 1)$, $b=2$. Mọi $x=(t,\,2-t)$ đều khớp hoàn hảo. Một cách chọn tự nhiên là lấy nghiệm ngắn nhất. Bình phương độ dài là

$$t^2+(2-t)^2=2(t-1)^2+2$$

nhỏ nhất tại $t=1$, vậy nghiệm được chọn là $(1,1)$.

**Pseudoinverse** Moore–Penrose làm đúng việc này cho mọi ma trận. Từ SVD $A=U\Sigma V^\top$, cách tách ma trận theo từng hướng ở B1.4, ta đặt $A^+=V\Sigma^+U^\top$, trong đó giá trị kỳ dị dương thì lấy nghịch đảo, giá trị 0 thì giữ là 0. Nghiệm $x^+=A^+b$ có độ dài Euclid nhỏ nhất trong mọi nghiệm least squares. Các nghiệm khác là $x^+$ cộng thêm một vector trong hạt nhân.

"Nhỏ nhất" ở đây nói về độ dài của bộ tham số. Nó không hứa rằng nghiệm ấy tổng quát hóa tốt nhất hay công bằng nhất.

Trên máy tính còn thêm một chuyện: giá trị kỳ dị đáng ra bằng 0 thường hiện ra thành một số cực nhỏ. Ta phải đặt ngưỡng, dưới ngưỡng thì coi là 0, nên hạng đo bằng máy có thể khác hạng trên giấy. LA3 sẽ cho thấy vì sao nghịch đảo một giá trị rất nhỏ lại thổi phồng sai số.

## LA2.6 | Ridge: chấp nhận sai một chút để hệ số nhỏ lại

Chọn nghiệm ngắn nhất là một cách để hệ số khỏi quá lớn. Ridge làm mạnh tay hơn: nó thêm vào loss một khoản phạt $\tfrac{\lambda}{2}\|x\|^2$ với $\lambda>0$. Phương trình trở thành

$$(A^\top A+\lambda I)\,x=A^\top b$$

và luôn có đúng một nghiệm. Quay lại $A=(1\ \ 1)$, $b=2$. Mỗi hàng của hệ mới đọc là $(x_1+x_2)+\lambda x_i=2$. Hai ẩn có vai trò như nhau nên $x_1=x_2$, tức $(2+\lambda)x_1=2$ và $x_1=x_2=2/(2+\lambda)$. Với $\lambda=2$, ta được $x=(\tfrac12,\tfrac12)$ và dự đoán bằng 1.

Dự đoán chỉ còn 1 trong khi đích là 2. Ridge đã cố ý chấp nhận sai số để đổi lấy hệ số nhỏ. Nó đang giải **một bài toán khác**, chứ không phải tìm nghiệm $(1,1)$ bằng đường vòng.

Nhìn qua SVD sẽ thấy nó co chỗ nào. Trên hướng có giá trị kỳ dị $\sigma>0$, pseudoinverse nhân với $1/\sigma$, còn ridge nhân với $\sigma/(\sigma^2+\lambda)$. Thử với $\lambda=1$. Hướng mạnh $\sigma=10$ được nhân với $10/101\approx0{,}099$, gần như vẫn là $0{,}1$. Hướng yếu $\sigma=0{,}01$ đáng lẽ bị nhân với $100$ thì nay chỉ còn khoảng $0{,}01$.

Khi mượn giá trị $\lambda$ từ nơi khác, hãy xem loss của họ lấy tổng hay trung bình trên các mẫu, và các đặc trưng dùng đơn vị gì. Đổi tổng thành trung bình mà giữ nguyên $\lambda$ là bạn đã phạt nặng hơn nhiều. Nếu hệ số tự do (bias) được miễn phạt thì cũng nên ghi rõ.

## LA2.7 | Đổi bài toán hay chỉ đổi cách tính?

Tới đây ta có một danh sách dài các lựa chọn, và chia được chúng làm hai loại.

Loại thứ nhất **đổi bài toán**, nên đáp số đúng cũng đổi. Ridge thuộc loại này. Chấm phần dư bằng $r^\top Wr$ với $W$ đối xứng, xác định dương cũng vậy: "vuông góc" giờ được hiểu theo $W$. Đánh trọng số cho mẫu, hay đổi thang đo của đặc trưng khi có ridge, cũng cho hệ số khác. Riêng việc trừ trung bình hoặc chuẩn hóa thì phải tính trên tập huấn luyện, nếu không thông tin của tập kiểm tra sẽ rò vào mô hình.

Loại thứ hai **chỉ đổi cách tính**: QR, SVD hay giải phương trình chuẩn đều nhắm tới cùng một đáp số least squares. Chúng khác nhau ở độ nhạy với sai số làm tròn. Khi $A$ đủ hạng cột, $\kappa_2(A^\top A)=\kappa_2(A)^2$. Condition number bằng 1000 sẽ thành một triệu chỉ vì ta lập tích $A^\top A$, nên QR và SVD thường an toàn hơn.

[[25 code]]
.title LA2 · Chiếu, nghiệm ngắn nhất và ridge
.prompt Tính tay ba kết quả: hình chiếu của $(2,0)$ lên $(1,2)$, bình phương độ dài của ba nghiệm $(0,2)$, $(1,1)$, $(2,0)$, và nghiệm ridge với $\lambda=2$. Sau khi so với lời giải, tăng $\lambda$ lên thật lớn: dự đoán sẽ tiến về đâu?
.explain Chiếu lại hình chiếu thì được chính nó, đúng với $P^2=P$. Ba nghiệm cùng cho dự đoán 2 nhưng bình phương độ dài là 4, 2 và 4, nên $(1,1)$ thắng. Với $\lambda=2$, dự đoán tụt xuống 1. Dòng $\lambda=0$ in ra nghiệm đối xứng $(1,1)$, là một trong vô số nghiệm khi không có ridge.
[[/]]

## LA2.8 | Hai đặc trưng gần giống nhau làm hệ số nhảy loạn

Đây là ví dụ đã hứa ở mục LA2.2. Ta có hai mẫu với đặc trưng $(1;\,1)$ và $(1;\,1{,}01)$, nhãn là $2$ và $2{,}01$. Nghiệm khớp chính xác là $w=(1,1)$.

Bây giờ đổi nhãn thứ hai một chút, từ $2{,}01$ thành $2{,}02$. Trừ hai phương trình cho nhau: $0{,}01\,w_2=0{,}02$, nên $w_2=2$ và $w_1=0$. Chia cho $0{,}01$ là nhân với $100$, nên một xê dịch nhỏ ở nhãn thành một xê dịch lớn ở hệ số. Nhãn chỉ nhích khoảng 0,5% mà hệ số đầu biến mất, hệ số sau tăng gấp đôi.

Lạ là dự đoán thì gần như đứng yên: tại $(1;\,1)$, cả hai bộ hệ số đều cho 2. Hai cột gần song song, nên tổng đóng góp của chúng khá rõ, còn chia công cho cột nào bao nhiêu thì dữ liệu không nói được. **Dự đoán ổn định không có nghĩa là hệ số ổn định.**

Hãy nhớ ví dụ này khi giải thích một mô hình. Giả sử độ dài câu và số bước suy luận luôn tăng cùng nhau. Hệ số của riêng từng đặc trưng có thể mang dấu bất kỳ. Ridge cho bạn bộ hệ số nhỏ và ổn định hơn, nhưng vẫn không biết đâu là nguyên nhân. Muốn biết, bạn cần dữ liệu trong đó hai đặc trưng thay đổi riêng rẽ.

[[30 summary]]
.items
- Dự đoán tốt nhất là hình chiếu của $b$ và chỉ có một. Bộ hệ số thì có thể có nhiều, chênh nhau một vector trong hạt nhân.
- Pseudoinverse chọn nghiệm ngắn nhất trong các nghiệm tốt nhất. Ridge thì giải một bài toán khác, có thêm khoản phạt độ lớn.
- Phương trình chuẩn rất hợp để suy luận trên giấy. Khi viết mã, hãy dùng QR, SVD hoặc hàm least squares có sẵn.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[32 quiz]]
.qs
Q: Với $A=(1\ \ 1)$ và $b=2$, nghiệm khớp chính xác nào có độ dài Euclid nhỏ nhất?
A) $(0,2)$
*B) $(1,1)$
C) $(2,0)$
D) Mọi nghiệm đều dài như nhau
E: Bình phương độ dài là $2(t-1)^2+2$, nhỏ nhất tại $t=1$. Hai nghiệm ở ‹A› và ‹C› đều có bình phương độ dài bằng 4.

Q: $Q$ có các cột trực chuẩn nhưng không vuông. $QQ^\top$ là gì?
A) Luôn là ma trận đơn vị
B) Nghịch đảo của $A$
*C) Phép chiếu lên $\operatorname{Col}(Q)$
D) Ma trận 0
E: $Q^\top Q=I$, nhưng $QQ^\top$ chỉ giữ nguyên những vector đã nằm trong không gian cột. Phần nằm ngoài bị xóa.

Q: Dùng ridge với $\lambda=2$ cho $A=(1\ \ 1)$, $b=2$. Hệ số và dự đoán là bao nhiêu?
A) $(1,1)$ và $2$
B) $(2,2)$ và $4$
C) $(0,0)$ và $0$
*D) $(\tfrac12,\tfrac12)$ và $1$
E: Mỗi hệ số bằng $2/(2+\lambda)=\tfrac12$. Dự đoán không còn bằng 2 vì ridge đã đổi bài toán: nó đánh đổi sai số lấy hệ số nhỏ.

Q: Khi $A$ có hạng bằng số cột, $\kappa_2(A^\top A)$ bằng bao nhiêu?
*A) $\kappa_2(A)^2$
B) $\kappa_2(A)$
C) $1$
D) $\det(A)$
E: Giá trị kỳ dị của $A^\top A$ là bình phương giá trị kỳ dị của $A$, nên tỉ số lớn nhất trên nhỏ nhất cũng bị bình phương.

Q: Hai cột đặc trưng gần song song. Khi dữ liệu nhiễu một chút, thứ gì thường vẫn ổn định?
A) Từng hệ số
B) Dấu của mỗi hệ số
*C) Dự đoán trên dữ liệu tương tự
D) Kết luận cột nào là nguyên nhân
E: Tổng đóng góp của hai cột được dữ liệu xác định khá rõ. Cách chia phần đóng góp ấy cho từng cột thì không.
[[/]]
