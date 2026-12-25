@lesson b-linalg | B1 | Đại số tuyến tính cho ML: Vector, Ma trận & Hạng thấp
@sig frameworkmap.meaning.p.h3.p.analogy.anim.conceptlab.h3.p.h3.p.h3.p.mathdeep.viz.key.code.anim.h3.p.h3.ul.summary.reflist.h3.p.p.p.code.reflist.p.p.quiz
@title
Đại số tuyến tính cho ML: vector, ma trận và hạng thấp
@short
Đại số tuyến tính
@lede
Mở một mô hình ngôn ngữ ra, bạn sẽ thấy gần như toàn phép nhân ma trận. Vậy một ma trận thật ra đang làm gì với dữ liệu đi qua nó? Bài này trả lời bằng hình ảnh và những con số nhỏ, không cần chứng minh định lý nào.
@studio
- Lấy $a=(1,2)$ và $b=(2,0)$. Giải thích cho một bạn chưa học đại số tuyến tính: hình chiếu của $b$ lên $a$ là gì, và vì sao phần dư phải vuông góc với $a$?
- Bắt đầu từ $\|wa-b\|^2$, tự lấy đạo hàm để tìm $w$. Sau đó thử với ma trận có hai cột tỉ lệ với nhau: bước nào hỏng, vì sao không thể cứ thế nghịch đảo $A^\top A$?
- Nhân một đặc trưng với 10, hoặc giảm hạng của ma trận đi 1. Đoán trước xem dự đoán và hệ số thay đổi ra sao, rồi liên hệ với LoRA: bản cập nhật hạng thấp bị giới hạn ở điểm nào?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Đại số tuyến tính là ngôn ngữ để nói về các không gian, các phép biến đổi và hình dạng của dữ liệu trong ML. Bài này cho bạn trực giác để đọc các bài sau. LA1 đến LA3 sẽ quay lại từng ý và suy ra cẩn thận hơn, từ hạng, hình chiếu tới SVD và độ nhạy.
.learn
- Hình dung được vector, tích vô hướng, ma trận và ma trận hạng 1 đang làm gì.
- Hiểu SVD và cách xấp xỉ bằng hạng thấp, ý tưởng đứng sau LoRA.
- Phân biệt trị riêng với giá trị kỳ dị, và đọc được condition number (số điều kiện).
.pre Toán phổ thông là đủ.
.next LA1 đến LA3 đi sâu vào từng ý. B7 và CA2 dùng chúng cho gradient và độ cong, F6 cho attention, SF4 cho adapter hạng thấp, EM1 đến EM3 cho hình học của embedding.
[[/]]

Nếu chỉ được chọn một môn toán để học trước khi vào deep learning, hãy chọn **đại số tuyến tính**. Một mô hình ngôn ngữ về cơ bản là một chuỗi rất dài các phép nhân ma trận, xen giữa là vài phép biến đổi phi tuyến. Thấy được vector và ma trận "đang làm gì" thì attention hay LoRA ở phía sau sẽ dễ hình dung hơn nhiều.

## B1.1 | Vector: một danh sách số có ý nghĩa

Một vector có thể viết thành một danh sách số, chẳng hạn $(3,7)$. Mỗi số là một **tọa độ**, cho biết phải đi bao xa theo một hướng đã chọn sẵn. Bộ hướng ấy gọi là cơ sở (basis).

Nếu bạn chọn bộ hướng khác, các con số sẽ đổi, nhưng mũi tên trên giấy vẫn nằm yên chỗ cũ.

Trong ML, mỗi hàng của bảng embedding và mỗi hidden state (trạng thái ẩn) đều là một vector mà mô hình tự học ra. Không có gì bảo đảm mỗi tọa độ riêng lẻ mang đúng một nét nghĩa. LA1 sẽ nói kỹ về cơ sở, còn EM2 cho thấy hình học của embedding phụ thuộc vào mục tiêu huấn luyện.

:::analogy Vector như một hồ sơ sở thích
Hãy mô tả mỗi người bằng mức độ thích 5 thứ: thể thao, âm nhạc, nấu ăn, du lịch, đọc sách. Hai người có gu giống nhau là hai vector gần như cùng hướng.

Embedding của từ cũng mang tinh thần ấy: ta mong "vua" và "hoàng hậu" nằm gần nhau, còn "vua" và "xe đạp" thì xa. Khác ở chỗ các chiều do mô hình tự tìm ra, không có sẵn tên gọi như "thể thao" hay "nấu ăn".
:::

[[6 anim]]
% scene=projection id=anim-b-linalg-1
.lens Để ý mũi tên xanh tách thành hai phần: phần nằm trên đường thẳng và phần dư vuông góc với nó. Mục B1.7 sẽ tính đúng hai phần này bằng số.
[[/]]

[[7 conceptlab]]
% model=projection id=b-linalg-lab-1
.lens Quay vector rồi xem hình chiếu giữ lại bao nhiêu, phần dư mất bao nhiêu. Trước khi kéo, thử đoán: ở góc nào thì mất sạch?
[[/]]

## B1.2 | Tích vô hướng: hai vector giống nhau tới đâu?

Hai vector có cùng hướng không? Tích vô hướng (dot product) trả lời câu đó, nhưng trộn thêm cả độ dài:

$$a^\top b=\|a\|\,\|b\|\cos\theta$$

Ở đây $\|a\|$ là độ dài của $a$, còn $\theta$ là góc giữa hai vector. Khi cả hai đều khác vector 0, dấu của tích cho biết góc: dương là góc nhọn, bằng 0 là vuông góc, âm là góc tù. Thử với $a=(1,2)$, $b=(2,0)$: tích bằng $1\cdot2+2\cdot0=2$, dương, nên hai vector nghiêng về cùng một phía.

Vì có độ dài lẫn vào, con số này dễ đánh lừa ta. Tích lớn có thể chỉ do hai vector rất dài. Tích gần 0 cũng chưa chắc là gần vuông góc: $(0{,}01;\,0)$ nhân với chính nó chỉ được $0{,}0001$, dù hai vector trùng hướng hoàn toàn.

Muốn hỏi riêng về hướng, ta chia tích cho hai độ dài để còn lại $\cos\theta$, gọi là cosine similarity. Kéo dài hay rút ngắn một vector thì cosine không đổi. Chỉ cần nhớ vector 0 không có hướng, nên cosine không được định nghĩa cho nó.

Attention chấm điểm giữa query và key bằng chính tích vô hướng này, rồi chia cho một hệ số cố định mà F6 sẽ giải thích. Điểm cao nghĩa là khớp theo cách mô hình đã học, chưa chắc khớp về nghĩa như con người hiểu.

## B1.3 | Ma trận: một cỗ máy biến đổi vector

Đừng nhìn ma trận như một bảng số. Hãy nhìn nó như một cỗ máy: đưa vào vector $x$, lấy ra vector $Ax$. Nếu $A$ có $m$ hàng và $n$ cột thì nó nhận vector $n$ chiều và trả về vector $m$ chiều, viết gọn là $A\in\mathbb{R}^{m\times n}$.

Cỗ máy ấy có thể xoay, kéo giãn, chiếu xuống một mặt phẳng, hoặc xóa hẳn một vài hướng. Thông tin nằm trên hướng bị xóa thì không lấy lại được nữa.

Trong các thư viện, "linear layer" thường tính $y=Wx+b$. Khi $b$ khác 0, phép này có thêm một bước tịnh tiến nên đúng tên của nó là *affine*.

Nối hai cỗ máy lại thì được phép nhân ma trận. Trong tích $AB$, vector gặp $B$ trước rồi mới tới $A$. Kích thước phải khớp nhau, và đổi thứ tự nói chung cho kết quả khác: đi tất rồi đi giày không giống làm ngược lại. LA1 có ví dụ bằng số.

## B1.4 | Hạng: có bao nhiêu hướng thật sự?

Một ma trận $1000\times1000$ có một triệu con số. Nghe như nó làm được một triệu việc khác nhau, nhưng chưa chắc. Hạng (rank) đếm số hướng độc lập mà đầu ra có thể trải tới, tức số chiều của không gian sinh bởi các cột. Đếm theo hàng cũng ra đúng con số ấy.

Giả sử ma trận trên có hạng 5. Khi đó mọi đầu ra, dù đầu vào là gì, đều nằm trong một không gian con 5 chiều. Còn lại 995 hướng độc lập ở đầu vào bị đưa về 0.

Dữ liệu thật có nhiễu nên thường chỉ "gần như" hạng thấp. Muốn nói "gần" thì phải có cách đo, và công cụ để đo là SVD.

[[14 mathdeep]]
% công thức (giữ nguyên): A=U\Sigma V^{\top}=\sum_{i}\sigma_i\,u_i v_i^{\top},\qquad A_k=\sum_{i=1}^{k}\sigma_i\,u_i v_i^{\top}
.name Phân tích giá trị kỳ dị (SVD) và xấp xỉ hạng thấp
.read
- \sigma_1\ge\sigma_2\ge\cdots\ge 0 :: Các giá trị kỳ dị, xếp từ lớn tới nhỏ. Mỗi số cho biết một hướng được kéo giãn mạnh cỡ nào.
- u_i v_i^{\top} :: Một ma trận hạng 1: nhận tín hiệu theo hướng vào $v_i$ rồi trả ra theo hướng $u_i$.
- A_k :: Tổng của $k$ thành phần lớn nhất. Đây là bản xấp xỉ có hạng không quá $k$ của $A$.
.whole Ma trận nào cũng tách được thành tổng của các lớp hạng 1, mỗi lớp có một độ mạnh $\sigma_i$. Giữ lại vài lớp mạnh nhất, ta có một bản tóm tắt của ma trận gốc.
.intuition Các giá trị kỳ dị giảm càng nhanh thì càng cần ít lớp. Định lý Eckart–Young–Mirsky nói rằng trong mọi ma trận hạng không quá $k$, $A_k$ gần $A$ nhất khi đo bằng norm Frobenius hoặc norm phổ. Đo bằng cách khác, hoặc hỏi về chất lượng của bài toán phía sau, thì định lý không trả lời.
.origin Ma trận nào cũng có SVD, kể cả ma trận không vuông. Nén dữ liệu, PCA và hệ gợi ý đều dựa vào nó, và nó cũng là trực giác đứng sau LoRA ở bài B4.
[[/]]

Không phải ma trận nào mô hình học được cũng có giá trị kỳ dị giảm nhanh; bạn phải nhìn vào các giá trị ấy mới biết. Sai số dựng lại nhỏ cũng chưa chắc giữ được chất lượng của nhiệm vụ, vì đôi khi hướng rất yếu lại là hướng nhiệm vụ cần.

[[15 viz]]
% id=lowrank
[[/]]

:::key Bạn sẽ gặp lại những thứ này ở đâu?
**Attention** (F6) là tích vô hướng cộng với nhân ma trận. **LoRA** (B4) cập nhật trọng số bằng một ma trận hạng thấp. **SEEM** (O5) nhìn vào *trị riêng lớn nhất* của một ma trận để đoán Q-value có phân kỳ hay không. **Phân phối dừng** của chuỗi Markov (M3) là một *vector riêng* của ma trận chuyển.
:::

[[17 code]]
.title Xấp xỉ hạng thấp bằng SVD
.prompt Tạo một ma trận $60\times40$ có hạng thật bằng 5, cộng thêm chút nhiễu. Dùng SVD giữ lại $k$ thành phần, rồi đo sai số tương đối và phần "năng lượng" (tổng bình phương giá trị kỳ dị) còn giữ được. Trước khi chạy, hãy đoán: từ $k=5$ lên $k=10$, sai số giảm nhiều hay ít?
.explain Tại $k=5$, đúng bằng hạng thật, sai số tụt xuống khoảng 4% và giữ được khoảng 99,9% năng lượng. Tăng lên $k=10$ thì gần như không khá hơn, vì các thành phần thêm vào chỉ đang chép lại nhiễu. Sai số rơi mạnh rồi đi ngang là dấu hiệu điển hình của ma trận thực chất có hạng thấp.
[[/]]

[[18 anim]]
% scene=svd id=anim-b-linalg-2
.lens Xem bảng số bên phải được dựng lại từng lớp. Lớp nào đóng góp nhiều nhất?
[[/]]

## B1.5 | Trị riêng, ma trận nửa xác định dương và condition number

SVD hỏi mỗi hướng bị kéo giãn bao nhiêu. Trị riêng hỏi câu khác: có hướng nào đi qua ma trận mà vẫn nằm trên chính đường thẳng của nó không? Nếu $Av=\lambda v$ với $v$ khác 0 thì $v$ là vector riêng, $\lambda$ là trị riêng. Câu hỏi này chỉ có nghĩa với ma trận vuông.

Ma trận thực đối xứng là trường hợp đẹp nhất. Nó luôn viết được thành $A=Q\Lambda Q^\top$, trong đó các cột của $Q$ là những vector riêng vuông góc nhau và mọi trị riêng đều là số thực.

Ma trận đối xứng $A$ được gọi là **nửa xác định dương** (PSD) khi $v^\top Av\ge0$ với mọi $v$. Ma trận hiệp phương sai và $A^\top A$ đều có tính chất này. Hessian, tức ma trận đạo hàm bậc hai, cũng phải PSD tại một cực tiểu nằm bên trong miền. Chiều ngược lại thì không đúng: thấy Hessian PSD tại một điểm chưa đủ để kết luận đó là cực tiểu.

Còn condition number so hướng bị kéo mạnh nhất với hướng yếu nhất. Với ma trận vuông khả nghịch, $\kappa_2=\sigma_{\max}/\sigma_{\min}$. Nếu ma trận còn đối xứng và xác định dương, ta thay được bằng $\lambda_{\max}/\lambda_{\min}$. Chẳng hạn ma trận đường chéo $\operatorname{diag}(100,1)$ có $\kappa_2=100$: cùng một bước đi, hướng này phản ứng mạnh gấp trăm lần hướng kia.

Hai khái niệm gặp nhau ở $A^\top A$: trị riêng của nó chính là bình phương các giá trị kỳ dị của $A$, có thể kèm vài số 0 cho đủ số chiều. LA3 và CA2 sẽ dùng tới điều này.

## B1.6 | Bảng tra: đại lượng nào xuất hiện ở đâu

Khi đọc các bài sau mà quên một khái niệm, bạn quay lại đây.

- **Tích vô hướng.** Chấm điểm trong attention, so sánh embedding. Điểm attention không phải là xác suất hai từ giống nghĩa nhau.
- **SVD và xấp xỉ hạng không quá $k$.** Xem LA3, còn cập nhật hạng thấp xem SF4. Dựng lại ma trận tốt nhất chưa phải là tốt nhất cho loss của nhiệm vụ.
- **Trị riêng và condition number trong tối ưu.** Với hàm bậc hai có ma trận xác định dương cố định, $\lambda_{\max}$ quyết định bước gradient descent được phép lớn tới đâu, còn $\kappa$ quyết định tốc độ hội tụ trong trường hợp xấu nhất. CA2 bàn xem mạng thật, vốn không lồi, thì khác gì.
- **Phân phối dừng của chuỗi Markov.** Nó ứng với trị riêng 1, là vector riêng trái hay phải tùy quy ước viết ma trận chuyển. Muốn nói chuỗi trộn nhanh hay chậm thì cần thêm điều kiện, như tính ergodic và độ lớn (không kể dấu) của các trị riêng còn lại.

[[23 summary]]
.items
- Tọa độ phụ thuộc vào cơ sở bạn chọn. Hạng cho biết đầu ra trải được bao nhiêu hướng độc lập, phần còn lại của đầu vào bị xóa. Tích vô hướng lẫn cả độ dài, cosine thì chỉ xét hướng và cần hai vector khác 0.
- Giữ $k$ lớp mạnh nhất của SVD cho bản xấp xỉ hạng không quá $k$ tốt nhất theo norm Frobenius và norm phổ. Điều đó không hứa gì về chất lượng nhiệm vụ, cũng không giới hạn độ lớn của một bản cập nhật hạng thấp.
- Trị riêng và condition number xuất hiện trong gradient descent, PCA lẫn chuỗi Markov, nhưng mỗi nơi có điều kiện áp dụng riêng.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## B1.7 | Hình chiếu: một bài toán nhỏ dẫn tới least squares

Hình động đầu bài tách một vector thành phần nằm trên đường thẳng và phần dư. Giờ ta tính tay hai phần ấy, cũng là câu hình học ở LT.8. Cho $a=(1,2)$ và $b=(2,0)$. Bạn chỉ được dùng các vector dạng $wa$, tức những điểm trên đường thẳng đi qua $a$. Chọn $w$ nào để $wa$ gần $b$ nhất?

"Gần nhất" nghĩa là $\|wa-b\|^2$ nhỏ nhất. Lấy đạo hàm theo $w$ rồi cho bằng 0, ta được $2(w\,a^\top a-a^\top b)=0$, suy ra

$$w=\frac{a^\top b}{a^\top a}=\frac{2}{5}$$

:::slow Vì sao đạo hàm bằng 0 lại cho điểm gần nhất?
Thay số vào cho dễ nhìn. Ta có $wa-b=(w-2;\,2w)$, nên bình phương khoảng cách là $(w-2)^2+(2w)^2=5w^2-4w+4$, một parabol mở lên. Ở $w=0$ nó bằng $4$, ở $w=1$ nó bằng $5$. Tại đáy, nhích $w$ sang bên nào cũng không giảm được nữa, nên độ dốc $10w-4$ phải bằng $0$. Từ đó $w=0{,}4$, và giá trị ở đáy là $3{,}2$.
:::

Điểm gần nhất là $wa=(0{,}4;\,0{,}8)$. Phần dư là $b-wa=(1{,}6;\,-0{,}8)$. Nhân thử phần dư với $a$: $1{,}6\cdot1-0{,}8\cdot2=0$. Hai vector vuông góc, đúng như hình vẽ. Vậy "khớp nhất" có nghĩa là phần còn sai đã vuông góc với mọi thứ ta được phép tạo ra.

Khi ma trận $A$ có nhiều cột, bài toán least squares (bình phương tối thiểu) làm đúng việc ấy: chiếu $b$ lên không gian sinh bởi các cột của $A$. Có điều, nếu các cột phụ thuộc nhau thì điểm chiếu vẫn chỉ có một, còn bộ hệ số tạo ra nó thì có thể nhiều. Lấy $A=\begin{pmatrix}1&2\\2&4\end{pmatrix}$, bạn tự kiểm tra được $A(-2,1)^\top=0$. Cộng thêm $(-2,1)$ vào bộ hệ số không làm dự đoán nhúc nhích. Nhiều tham số hơn vì thế chưa chắc là nhiều cách hành xử hơn.

Đó cũng là lý do đừng quen tay viết nghịch đảo của $A^\top A$ trong mã: ma trận ấy có thể không khả nghịch, hoặc rất nhạy với sai số. Lab dưới đây gọi hàm least squares của thư viện, rồi kiểm tra phần dư có vuông góc thật không.

Làm xong, bạn thử xoay cả hệ tọa độ bằng một ma trận trực giao: khoảng cách và hình chiếu giữ nguyên ý nghĩa. Rồi kéo giãn riêng một trục: bài toán đã khác, nghiệm cũng khác.

LoRA cũng sống trong một không gian con như vậy. Nó chỉ đi được theo vài hướng, nhưng theo các hướng ấy nó vẫn có thể đi rất xa.

[[29 code]]
.title Lab · Hình chiếu, posterior và Monte Carlo
.prompt Tự tính ba thứ trước khi mở lời giải: hệ số chiếu của $b=(2,0)$ lên $a=(1,2)$, hạng của ma trận $\begin{pmatrix}1&2\\2&4\end{pmatrix}$, và trung bình posterior khi thấy 4 lần thành công, 1 lần thất bại với prior $\text{Beta}(2,2)$. Phần sau dành cho ai đã học F1 và M1, bạn có thể để lại sau.
.explain Mã in ra hệ số $0{,}4$, phần dư $(1{,}6;\,-0{,}8)$ và hạng bằng 1. Ở phần xác suất, tỉ lệ quan sát là $0{,}8$ còn trung bình posterior là $6/9\approx0{,}667$, vì prior kéo về giữa. Hai con số cuối hay bị nhầm: sai số Monte Carlo khoảng $0{,}001$ nói ta mô phỏng kỹ tới đâu, còn độ lệch chuẩn posterior khoảng $0{,}15$ nói ta còn chưa chắc về tham số tới đâu.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Muốn chắc phần toán, bạn đọc tiếp [LA1](lesson:la-spaces) về không gian, hạng và hệ phương trình, [LA2](lesson:la-projection) về hình chiếu, QR, pseudoinverse và ridge, rồi [LA3](lesson:la-spectrum) về SVD, PCA và độ nhạy.

Muốn thấy đại số tuyến tính trong mô hình ngôn ngữ, bạn đọc [EM1](lesson:em-lookup) về tra bảng embedding như một phép nhân ma trận, [EM2](lesson:em-objectives) về hình học đổi theo cách đo và cơ sở, và [EM3](lesson:em-sentence) để biết vì sao với vector đơn vị, các cách xếp hạng quen thuộc cho cùng thứ tự.

[[33 quiz]]
.qs
Q: Bạn chạy gradient descent trên một hàm bậc hai có ma trận xác định dương cố định, bước đi đã chọn hợp lý. Condition number lớn báo trước điều gì?
A) Thuật toán sẽ phân kỳ, vì có một hướng cong quá mạnh
*B) Có điểm xuất phát mà từ đó ta về đáy rất chậm
C) Hàm có nhiều điểm thấp, nên dễ dừng nhầm chỗ
D) Bước tối đa được phép sẽ nhỏ, dù $\lambda_{\max}$ là bao nhiêu
>A) Phân kỳ là do bước quá lớn so với hướng cong nhất. Đề đã nói bước đi được chọn hợp lý, nên ta vẫn về đáy, chỉ là lâu.
>C) Ma trận xác định dương thì hàm chỉ có đúng một đáy. Thung lũng có thể rất dẹt, nhưng không có đáy thứ hai để dừng nhầm.
>D) Giới hạn của bước đi phụ thuộc đúng vào $\lambda_{\max}$. Hai ma trận $\operatorname{diag}(100,1)$ và $\operatorname{diag}(1;\,0{,}01)$ cùng có $\kappa=100$ mà bước tối đa chênh nhau $100$ lần.
E: Bước đi vừa cho hướng dốc lại quá ngắn với hướng thoải, nên trường hợp xấu nhất hội tụ rất chậm. Bước tối đa thì do $\lambda_{\max}$ quyết định: nhân cả ma trận với một hằng số dương, $\kappa$ giữ nguyên mà khoảng bước cho phép vẫn đổi. Hàm này chỉ có một đáy, vì ma trận xác định dương.
S: B1.6

Q: Cho $a=(1,2)$ và $b=(2,0)$. Bạn kéo $b$ dài gấp $3$ thành $(6,0)$. Tích vô hướng và cosine similarity với $a$ thay đổi thế nào?
A) Cả tích vô hướng lẫn cosine đều gấp $3$
*B) Tích vô hướng gấp $3$, cosine giữ nguyên
C) Tích vô hướng giữ nguyên, cosine gấp $3$
D) Cả hai giữ nguyên, vì góc không thay đổi
>A) Tích vô hướng thì đúng là gấp $3$. Còn cosine đã chia cho $\|b\|$, mà $\|b\|$ cũng gấp $3$, nên hai số $3$ triệt tiêu.
>C) Bạn gán ngược hai đại lượng. Tính thử $1\cdot6+2\cdot0=6$, trong khi trước đó là $2$. Cosine thì không thể gấp lên mãi vì nó không vượt quá $1$.
>D) Góc không đổi nên cosine không đổi, tới đó bạn đúng. Tích vô hướng còn nhân thêm độ dài của $b$, và độ dài ấy vừa gấp $3$.
E: Tích vô hướng đi từ $2$ lên $6$ vì nó lẫn cả độ dài. Cosine đã chia cho hai độ dài nên vẫn bằng $1/\sqrt5\approx0{,}447$. Góc đúng là không đổi, nhưng chỉ cosine mới xét riêng góc.
S: B1.2

Q: Một ma trận $1000\times1000$ không chứa số $0$ nào, nhưng có hạng $5$. Điều gì chắc chắn đúng?
A) Phần lớn các số trong nó phải nằm rất gần $0$
*B) Mọi đầu ra của nó nằm trong một không gian $5$ chiều
C) Nó chỉ nhận những đầu vào nằm trong không gian $5$ chiều
D) Nó có đúng $5$ cột khác nhau, các cột còn lại lặp lại chúng
>A) Hạng thấp không liên quan tới độ lớn. Ma trận gồm toàn số $7$ có hạng $1$ mà chẳng số nào gần $0$.
>C) Bạn chuyển giới hạn của đầu ra sang đầu vào. Cỗ máy này vẫn nhận mọi vector $1000$ chiều, rồi ép kết quả vào $5$ chiều.
>D) Các cột chỉ cần là tổ hợp của $5$ hướng, chưa cần trùng nhau. Với $5$ hướng, ta pha ra được vô số cột khác nhau.
E: Hạng đếm số hướng độc lập mà đầu ra trải tới, không đếm số $0$ trong bảng. Đầu vào vẫn là vector $1000$ chiều bất kỳ, chỉ có điều $995$ hướng độc lập bị đưa về $0$. Các cột có thể khác nhau từng đôi một, miễn chúng đều là tổ hợp của $5$ hướng.
S: B1.4

Q: Bạn giữ lại $k$ lớp mạnh nhất trong SVD của $A$ và được $A_k$. So với mọi ma trận hạng không quá $k$, định lý Eckart–Young–Mirsky bảo đảm điều gì cho $A_k$?
A) Nó cho loss của nhiệm vụ phía sau thấp nhất
*B) Nó gần $A$ nhất khi đo bằng norm Frobenius
C) Nó gần $A$ nhất, dù bạn đo bằng norm nào
D) Nó đã bỏ hết nhiễu và giữ đủ phần tín hiệu
>A) Định lý chỉ so $A_k$ với $A$, nó không biết loss phía sau là gì. Một hướng rất yếu bị bỏ đi có khi lại là hướng nhiệm vụ cần.
>C) Bạn mở rộng định lý hơi quá. Nó nói về norm Frobenius và norm phổ; đổi sang cách đo khác thì ma trận gần nhất có thể là ma trận khác.
>D) Phép cắt chỉ nhìn lớp mạnh hay yếu, không phân biệt được tín hiệu với nhiễu. Tín hiệu yếu có thể bị bỏ, nhiễu mạnh có thể được giữ.
E: Định lý nói về norm Frobenius và norm phổ, đo bằng cách khác thì nó không trả lời. Nó cũng không biết nhiệm vụ của bạn là gì: một hướng rất yếu có khi lại là hướng nhiệm vụ cần. Chất lượng phía sau phải đo riêng.
S: B1.4
[[/]]
