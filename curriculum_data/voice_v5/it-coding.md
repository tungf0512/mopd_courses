@lesson it-coding | IT1 | Information và Entropy: Surprisal, Units, Prefix Codes & Compression
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Thông tin và entropy: đo độ bất ngờ bằng bit
@short
Độ bất ngờ, entropy và mã hóa
@lede
"Mặt trời mọc ở hướng đông" chẳng cho bạn biết thêm gì. "Vé số nhà mình trúng giải nhất" thì cho rất nhiều. Làm sao biến cảm giác ấy thành một con số, và con số ấy liên quan gì tới việc nén một file?
@studio
- Lấy một biến có ba kết quả và giải thích bốn chuyện khác nhau: thông tin của một kết quả, độ bất ngờ, entropy của cả phân phối, và việc câu trả lời đúng hay sai.
- Với $p=(1/2;\,1/4;\,1/4)$, tự tính entropy $1{,}5$ bit, tổng Kraft bằng $1$, chi phí khi dùng nhầm phân phối đều, và phần hao tối đa mỗi ký hiệu khi mã theo khối.
- Bạn đọc thấy câu "entropy của mô hình là $2{,}1$". Hãy liệt kê những gì phải hỏi thêm trước khi tin con số ấy: biến nào, phân phối nào, cơ số log, loại mã, độ dài hay độ chính xác?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Entropy hay bị gọi mơ hồ là "lượng kiến thức" hoặc "độ thông minh". Bài này cho nó một nghĩa cụ thể có thể kiểm tra bằng tay: trung bình cần bao nhiêu bit để ghi lại kết quả của một biến ngẫu nhiên. Có nghĩa ấy rồi, bạn sẽ đọc loss của mô hình ngôn ngữ dễ hơn nhiều.
.learn
- Tính độ bất ngờ của một kết quả, entropy của một phân phối, và đổi giữa bit với nat.
- Giải thích vì sao phân phối đều có entropy lớn nhất trên một tập hữu hạn.
- Dựng một bộ mã nhỏ, kiểm tra bằng bất đẳng thức Kraft và chặn độ dài trung bình của nó.
- Phân biệt chi phí lý tưởng, độ dài mã thật, và chuyện nội dung có đúng hay không.
.pre F1, F2 và PB1; TK3 về đơn vị token và cách tính trên văn bản.
.next IT2 xét nhiều biến cùng lúc; IT3 dùng log-loss để học; IT7 bàn về độ chính xác khi biến là số thực.
[[/]]

## IT1.1 | Bất ngờ bao nhiêu thì vừa?

Trước khi đo, phải biết đang đo cái gì. Ta cần một biến ngẫu nhiên và phân phối của nó: có những kết quả nào, mỗi kết quả xảy ra với xác suất bao nhiêu. Khi kết quả $x$ có xác suất $p(x)>0$ xảy ra, *độ bất ngờ* (surprisal) của nó là $-\log p(x)$. Kết quả chắc chắn có độ bất ngờ $0$; kết quả càng hiếm thì con số càng lớn.

Vì sao lại là logarit? Hai kết quả độc lập có xác suất $p$ và $q$ thì cùng xảy ra với xác suất $pq$. Ta muốn độ bất ngờ của cả hai bằng tổng từng cái, và logarit làm đúng việc đó: $-\log(pq)=-\log p-\log q$. Đòi thêm hàm thay đổi đều đặn và chọn đơn vị, ta chỉ còn lại dạng logarit.

Đơn vị phụ thuộc cơ số. Log cơ số $2$ cho *bit*, log tự nhiên cho *nat*, và $1$ nat bằng $1/\ln2\approx1{,}443$ bit. Chuyện này có hậu quả thật: nếu bạn chép hệ số phạt từ một bản cài đặt tính KL bằng nat sang bản tính bằng bit mà không đổi lại, mức phạt thực tế đã khác đi.

Cũng nên thống nhất ngay từ "thông tin" ở đây hẹp hơn nghĩa đời thường. Một chuỗi ký tự gõ bừa rất bất ngờ và rất khó nén, nhưng không giúp ích gì cho ai. Độ bất ngờ chỉ cho biết mô hình xác suất ngạc nhiên cỡ nào, chưa nói nội dung quan trọng hay đúng.

[[5 anim]]
% scene=codelen id=anim-it-coding-1
.lens Mỗi lần rẽ nhánh tốn một bit. Từ nào hay gặp được đặt gần gốc cây, và vì sao làm vậy lại tiết kiệm?
[[/]]

[[6 conceptlab]]
% model=information id=it-coding-lab-1
.lens Giữ phân phối thật $p$, chỉ kéo phân phối mô hình $q$. Số nào đứng yên? Số nào tăng khi $q$ lệch xa $p$?
[[/]]

## IT1.2 | Entropy là trung bình, không phải của một lần quan sát

Độ bất ngờ thuộc về **một kết quả**. Để mô tả **cả phân phối**, ta lấy trung bình, mỗi kết quả góp theo xác suất của nó:

$$H(p)=-\sum_i p_i\log p_i$$

Kết quả có xác suất $0$ góp $0$, vì $x\log x$ tiến về $0$ khi $x$ tiến về $0$.

Lấy $p=(1/2;\,1/4;\,1/4)$. Độ bất ngờ của ba kết quả là $1$, $2$ và $2$ bit. Trung bình là $\tfrac12\cdot1+\tfrac14\cdot2+\tfrac14\cdot2=1{,}5$ bit. Để ý rằng không có kết quả nào cho đúng $1{,}5$ bit. Khi bạn thấy kết quả thứ hai và nhận $2$ bit, entropy của phân phối vẫn là $1{,}5$, giống như một học sinh được điểm 9 không làm điểm trung bình của lớp thành 9.

Entropy có thể nằm trong khoảng nào? Với $K$ kết quả, $0\le H(p)\le\log K$. Nó bằng $0$ khi một kết quả chắc chắn xảy ra, và bằng $\log K$ khi mọi kết quả ngang nhau. Cận trên suy ra nhanh từ KL: $D(p\Vert\text{đều})=\log K-H(p)$, mà KL không âm.

Khi tính $K$, chỉ đếm những kết quả thật sự có thể xảy ra. Nếu từ điển có 1.000 token nhưng ngữ pháp chỉ cho phép 8 token, cận đúng là $\log 8$. Còn khi tập kết quả là vô hạn đếm được, cận này biến mất và entropy có thể vô hạn.

## IT1.3 | Biến entropy thành một bộ mã thật

Tới giờ entropy vẫn là một trung bình trên giấy. Ta gắn nó với việc cụ thể: gửi cho bạn bè một dãy kết quả bằng các bit $0$ và $1$, sao cho càng ngắn càng tốt.

Bộ mã cần thỏa một điều: khi các từ mã nối liền nhau, người nhận vẫn biết chỗ nào kết thúc. Cách đơn giản là không để từ mã nào là phần đầu của một từ mã khác. Bộ mã như vậy gọi là *mã tiền tố* (prefix code), và người nhận đọc từ trái sang phải là tách được ngay.

Yêu cầu ấy có giá của nó: không thể cho mọi kết quả từ mã ngắn. Nếu dùng từ mã "0" cho một kết quả, mọi từ mã bắt đầu bằng 0 đều bị khóa, tức mất nửa cây. **Bất đẳng thức Kraft** viết ngân sách này thành công thức: với độ dài $l_i$ là các số nguyên không âm, mã tiền tố tồn tại khi và chỉ khi $\sum_i 2^{-l_i}\le1$.

Trở lại $p=(1/2;\,1/4;\,1/4)$, chọn ba từ mã "0", "10", "11". Tổng Kraft là $\tfrac12+\tfrac14+\tfrac14=1$, vừa hết ngân sách. Độ dài trung bình là $\tfrac12\cdot1+\tfrac14\cdot2+\tfrac14\cdot2=1{,}5$ bit, bằng đúng entropy.

Kết quả đẹp như vậy vì các xác suất đều là lũy thừa của $1/2$, nên $-\log_2p_i$ ra số nguyên. Với xác suất $0{,}9$, độ bất ngờ là $0{,}15$ bit, mà không từ mã nào dài $0{,}15$ bit cả. Khi đó entropy là mức sàn cho độ dài trung bình, và mã từng ký hiệu thường phải nằm trên sàn một chút.

## IT1.4 | Cao hơn mức sàn bao nhiêu, và cách hạ xuống

"Một chút" là bao nhiêu? Gọi $L^*$ là độ dài trung bình nhỏ nhất của mã tiền tố nhị phân. Với tập hữu hạn ta có $H\le L^*<H+1$, trường hợp một kết quả chắc chắn thì xử lý riêng theo quy ước. Muốn đạt cận trên, chỉ cần làm tròn lên: cho kết quả $i$ từ mã dài $\lceil-\log_2p_i\rceil$. Thuật toán Huffman còn làm tốt hơn, nó tìm đúng bộ mã tối ưu cho phân phối đã cho. Nhớ rằng cận này nói về **trung bình**; một từ mã riêng lẻ trong bộ mã tối ưu vẫn có thể dài hơn độ bất ngờ của nó quá $1$ bit.

Hao gần $1$ bit nghe ít, nhưng với $p=(0{,}9;\,0{,}1)$ thì entropy chỉ có $0{,}469$ bit, còn mã từng ký hiệu phải tốn ít nhất $1$ bit, hơn gấp đôi. Mẹo là mã nhiều ký hiệu một lúc. Gộp hai ký hiệu độc lập thành một khối, có bốn khối với xác suất $0{,}81$; $0{,}09$; $0{,}09$; $0{,}01$. Cho chúng từ mã dài $1$, $2$, $3$, $3$ thì trung bình là $1{,}29$ bit mỗi khối, tức $0{,}645$ bit mỗi ký hiệu.

Gộp càng dài, phần hao càng mỏng. Khối $n$ ký hiệu độc lập có entropy $nH$ và hao dưới $1$ bit cho cả khối, nên mỗi ký hiệu hao dưới $1/n$ bit. Nhờ vậy những con số lẻ như $0{,}469$ bit mỗi ký hiệu có ý nghĩa thực tế: mã theo khối đủ dài thì tới gần được. Lập luận này dựa vào tính độc lập. Các chữ trong một câu phụ thuộc nhau rất mạnh, nên entropy của cả câu không phải là $n$ lần entropy một chữ, và [IT2](lesson:it-dependence) sẽ xử lý chuyện đó.

## IT1.5 | Dùng nhầm bảng xác suất thì tốn thêm bao nhiêu?

Mọi bộ mã ở trên đều giả định ta biết đúng $p$. Thực tế ta chỉ có một mô hình $q$. Dữ liệu đến từ $p$, còn mã được thiết kế theo $q$, nên chi phí lý tưởng trung bình là $H(p,q)=-\sum_i p_i\log q_i$. Đó chính là cross-entropy. Phần tốn thêm so với khi biết đúng $p$ là $D(p\Vert q)$.

Thử với $p=(1/2;\,1/4;\,1/4)$ và một mô hình lười biếng coi ba kết quả như nhau. Chi phí lý tưởng là $\log_2 3\approx1{,}585$ bit mỗi ký hiệu, tốn thêm khoảng $0{,}085$ bit so với entropy $1{,}5$.

Nhưng nếu ai đó cài đặt bằng cách ghi mỗi ký hiệu cố định $2$ bit, phần tốn thêm là $0{,}5$ bit. Cùng một dữ liệu, cùng ý tưởng "coi như đều", hai con số khác nhau. Cross-entropy là chi phí lý tưởng mà bộ mã tốt tiến gần tới; kích thước file thật còn chịu làm tròn, chia khối và phần thông tin đi kèm. Đừng lấy cross-entropy nhân số ký hiệu rồi ngạc nhiên khi file to hơn.

Có một lỗi không sửa được bằng cách gộp khối: $q$ gán xác suất $0$ cho một kết quả có thể xảy ra. Khi kết quả ấy tới, mô hình không có từ mã hữu hạn nào cho nó, và chi phí là vô hạn.

## IT1.6 | Entropy thấp có phải là hiểu bài?

Ở mỗi vị trí, mô hình ngôn ngữ cho một phân phối trên token tiếp theo, và ta tính được entropy của phân phối đó. Rất dễ đọc entropy thấp thành "mô hình biết đáp án". Hãy thử hai trường hợp.

Một mô hình khẳng định thủ đô của Úc là Sydney với xác suất $0{,}99$. Entropy rất thấp, và nó sai. Một mô hình khác phân vân giữa "Thủ đô là Canberra", "Canberra là thủ đô", "Đó là Canberra". Entropy cao, và mọi lựa chọn đều đúng. Entropy của token đo mức phân vân về **cách viết tiếp**. Đúng hay sai, đa dạng ý hay chỉ đa dạng chữ, phải đo bằng những chỉ số khác.

Đơn vị cũng gây nhầm. Đổi tokenizer là đổi luôn "một token" nghĩa là gì, nên hai con số tính theo token từ hai tokenizer không so thẳng được. [TK3](lesson:tk-unigram) và [SD1](lesson:sd-sequences) nói kỹ về văn bản, token kết thúc và đơn vị của likelihood.

Vì thế, khi báo cáo một entropy hãy ghi kèm: biến nào, biết trước ngữ cảnh gì, phân phối nào, cơ số log nào, lấy trung bình trên cái gì. Lab dưới đây tính lại toàn bộ ví dụ ba kết quả. Sau đó [IT2](lesson:it-dependence) đi sang nhiều biến phụ thuộc nhau, và [IT3](lesson:it-logloss) dùng cross-entropy làm mục tiêu để học.

[[22 code]]
.title IT1 · Một bộ mã ba từ và cái giá của nó
.prompt Với $p=(1/2;\,1/4;\,1/4)$ và bộ mã "0", "10", "11", hãy tính bằng tay tổng Kraft, entropy và độ dài trung bình. Rồi tính chi phí khi coi ba kết quả như nhau, một lần theo lý tưởng, một lần theo mã cố định $2$ bit. Sau đó thử đổi $p$ thành $(0{,}9;\,0{,}05;\,0{,}05)$: độ dài trung bình còn bằng entropy không?
.explain Các con số cần thấy: tổng Kraft $1$, entropy và độ dài trung bình cùng $1{,}5$ bit, hai mức tốn thêm khoảng $0{,}085$ và $0{,}5$ bit. Chương trình chỉ cộng vài số, không nén file nào. Khi đổi $p$, bạn sẽ thấy độ dài trung bình vượt entropy vì từ mã phải dài một số nguyên bit.
[[/]]

## IT1.7 | Trò chơi 20 câu hỏi và cái giá của một token hiếm

Bạn hẳn đã chơi trò đoán đồ vật bằng các câu hỏi có/không. Câu hỏi tốt nhất chia đôi số khả năng còn lại, nên hai mươi câu phân biệt được tới $2^{20}=1\,048\,576$ đáp án. Bit có nghĩa đời thường như thế: số câu hỏi có/không cần dùng, khi mỗi câu chia đều phần xác suất còn lại.

Giờ thay đồ vật bằng ba token liên tiếp mà mô hình phải đoán. Nó gán cho ba token đúng các xác suất $0{,}9$; $0{,}6$ và $0{,}01$. Số bit lần lượt là $0{,}15$; $0{,}74$ và $6{,}64$, tổng cộng $7{,}53$. Riêng token thứ ba chiếm $88\%$. Loss trung bình của một đoạn văn thường như vậy: phần lớn con số đến từ vài token bất ngờ, còn đa số token gần như miễn phí.

Từ đó có một cách đọc loss rất hữu ích. Thay vì chỉ nhìn trung bình, hãy tô màu từng token theo số bit rồi xem những token đắt nhất. Chúng có thể là tên riêng, kết quả một phép tính, một lỗi gõ trong dữ liệu, hoặc chỗ mô hình thật sự chưa hiểu. Bốn nguyên nhân ấy cần bốn cách xử lý khác nhau, mà con số trung bình thì không phân biệt được.

[[27 summary]]
.items
- Độ bất ngờ là của một kết quả; entropy là trung bình độ bất ngờ theo phân phối. Không số nào cho biết nội dung đúng hay sai.
- Mã tiền tố phải nằm trong ngân sách Kraft, và độ dài trung bình tốt nhất nằm từ $H$ tới dưới $H+1$ bit. Mã theo khối làm phần hao mỏng dần.
- Cross-entropy là chi phí lý tưởng khi mã theo mô hình $q$ mà dữ liệu đến từ $p$. File thật còn chịu làm tròn và phần phụ.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Phân phối $p=(1/2;\,1/4;\,1/4)$ có entropy bao nhiêu?
*A) $1{,}5$ bit
B) $2$ bit
C) $\ln2$ nat
D) $0$
E: Độ bất ngờ là $1$, $2$, $2$ bit. Lấy trung bình theo xác suất được $0{,}5+0{,}5+0{,}5=1{,}5$ bit.

Q: Bộ mã "0", "10", "11" có tổng Kraft bằng bao nhiêu?
A) $0{,}5$
*B) $1$
C) $1{,}5$
D) $2$
E: $2^{-1}+2^{-2}+2^{-2}=1$, tức bộ mã đã dùng hết ngân sách. Số $1{,}5$ là độ dài trung bình, một đại lượng khác.

Q: Trên một tập $K$ kết quả, phân phối nào có entropy lớn nhất?
A) Phân phối dồn hết vào một kết quả
B) Phân phối nào cũng như nhau
*C) Phân phối đều, với $H=\log K$
D) Phân phối có nhiều xác suất bằng $0$ nhất
E: Vì $D(p\Vert\text{đều})=\log K-H(p)\ge0$, entropy không vượt quá $\log K$ và chỉ chạm tới khi $p$ là phân phối đều.

Q: Bạn tính được $H(p,q)$ rồi nhân với số ký hiệu. Kết quả có luôn bằng kích thước file nén thật không?
A) Có, vì cross-entropy là độ dài mã
B) Có, nếu $q$ là một mô hình ngôn ngữ
C) Có, nếu $p$ đã được chuẩn hóa
*D) Không, file thật còn chịu làm tròn, chia khối và phần phụ
E: Cross-entropy là chi phí lý tưởng. Trong bài, cùng dữ liệu ấy, lý tưởng tốn thêm $0{,}085$ bit còn mã cố định $2$ bit tốn thêm $0{,}5$ bit.

Q: Ba token đúng được gán xác suất $0{,}9$; $0{,}6$; $0{,}01$. Token nào chiếm phần lớn số bit?
*A) Token thứ ba, khoảng $88\%$
B) Token đầu, vì xác suất cao nhất
C) Ba token chia đều nhau
D) Token thứ hai, khoảng $60\%$
E: Token thứ ba tốn $6{,}64$ trong tổng $7{,}53$ bit. Xác suất càng nhỏ, chi phí càng lớn.
[[/]]
