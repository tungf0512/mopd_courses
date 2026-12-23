@lesson pb-events | PB1 | Xác suất từ Gốc: Events, Joint/Marginal, Bayes, Independence & Selection
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
Xác suất từ gốc: biến cố, điều kiện và Bayes
@short
Biến cố, điều kiện, Bayes
@lede
Tôi tung hai đồng xu rồi nói: "Có ít nhất một mặt 1." Xác suất cả hai cùng là 1 bằng bao nhiêu? Nếu bạn vừa trả lời một nửa, bài này dành cho bạn.
@studio
- Dùng câu chuyện máy phát hiện nhãn hiếm để giải thích cho một người bạn: vì sao "máy đúng 90%" không có nghĩa là "máy báo thì 90% là thật"?
- Tự liệt kê các kết quả của hai đồng xu và tính lại hai câu hỏi $1/3$ và $1/2$. Sau đó tự dựng một ví dụ có hiệp phương sai bằng 0 mà hai biến vẫn phụ thuộc nhau.
- Lấy một tỉ lệ bạn mới đọc được, trong một bài báo hay một bảng xếp hạng. Mẫu số của nó gồm những ai, dữ liệu đã bị lọc thế nào, và nếu lọc khác đi thì tỉ lệ có còn như vậy không?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Phần lớn lỗi xác suất không nằm ở phép tính mà ở câu hỏi: ta đang chia cho cái gì, và ta biết điều đó bằng cách nào? Bài này tập cho bạn viết rõ tập khả năng và thông tin đã biết, trước khi thay số vào Bayes.
.learn
- Đi từ một thí nghiệm ngẫu nhiên tới biến ngẫu nhiên và phân phối của nó.
- Tính xác suất đồng thời, xác suất biên, xác suất có điều kiện, và dùng Bayes khi biến cố hiếm.
- Phân biệt ba thứ hay bị lẫn: độc lập, loại trừ nhau, và hiệp phương sai bằng 0.
- Tự dựng ví dụ cho thấy việc gộp hoặc lọc dữ liệu tạo ra sự phụ thuộc.
.pre F1 nhập môn, số học và ký hiệu tập hợp.
.next PB2 về moment và ước lượng, PB3 về phân phối liên tục, HF1 về cách chọn dữ liệu.
[[/]]

## PB1.1 | Trước hết: những gì có thể xảy ra?

Ở [F1](lesson:g1-prob) ta dùng kỳ vọng để đi nhanh tới Monte Carlo. Giờ ta lùi lại một bước, về chỗ mọi phép tính xác suất bắt đầu. Bạn làm một thí nghiệm mà chưa biết kết quả. Có ba thứ cần nói rõ:

- **Không gian mẫu** $\Omega$: danh sách mọi kết quả có thể xảy ra.
- **Biến cố**: một nhóm kết quả mà bạn quan tâm.
- **Phân phối** $P$: mỗi kết quả nặng bao nhiêu.

Tung hai đồng xu, phân biệt xu thứ nhất với xu thứ hai, ta có $\Omega=\{00,01,10,11\}$. Nếu hai xu cân đối và không ảnh hưởng nhau, mỗi kết quả có xác suất $\tfrac14$. Biến cố "đúng một mặt 1" là $\{01,10\}$, nên xác suất của nó là $\tfrac14+\tfrac14=\tfrac12$.

Bây giờ giả sử bạn chỉ ghi lại *số* mặt 1. Có ba giá trị 0, 1, 2, và rất dễ buột miệng "mỗi giá trị một phần ba". Nhưng giá trị 1 được hai kết quả gốc góp vào, còn 0 và 2 chỉ được một. Đếm được ba khả năng không có nghĩa là ba khả năng nặng bằng nhau.

[[5 anim]]
% scene=bayesgrid id=anim-pb-events-1
.lens Đếm ô thay vì nhớ công thức. Đổi tỉ lệ nền và xem trong số các ô được báo dương, bao nhiêu ô là thật.
[[/]]

[[6 conceptlab]]
% model=bayes id=pb-events-lab-1
.lens Giữ nguyên độ nhạy và tỉ lệ báo nhầm, chỉ kéo tỉ lệ nền xuống thật thấp. Một lần báo dương còn đáng tin tới đâu?
[[/]]

## PB1.2 | Gán số cho kết quả

Vừa rồi ta đã biến mỗi kết quả thành một con số, số mặt 1. Phép gán ấy có tên: **biến ngẫu nhiên**, viết $X:\Omega\to\mathbb{R}$. Trong khóa này $X$ thường là phần thưởng, loss, hay số lần trả lời đúng. Mỗi lần làm thí nghiệm, bạn thấy một giá trị cụ thể $x$. Một giá trị là một lần rút, chưa phải cả phân phối.

Danh sách xác suất của từng giá trị là $p_X(x)=P(X=x)$, cộng lại bằng 1. Tập những giá trị có xác suất dương gọi là **giá đỡ** (support). Nó cho biết điều gì có thể quan sát được, và sau này quyết định những tỉ số xác suất nào chia được.

Khi có hai biến cùng lúc, ta ghi một bảng $p(x,y)$. Muốn biết riêng về $X$ mà không quan tâm $Y$, hãy cộng cả hàng: $p_X(x)=\sum_y p(x,y)$. Ta cộng qua mọi khả năng của $Y$, chứ không thay $Y$ bằng giá trị trung bình hay giá trị hay gặp nhất.

Đi chiều ngược lại, từ từng phần ghép thành bảng: $p(x,y)=p_X(x)\,p(y\mid x)$. Đây là quy tắc chuỗi, và nó đúng dù $X$, $Y$ có phụ thuộc nhau hay không. Vì vậy mô hình ngôn ngữ có thể viết xác suất cả câu thành tích của từng token. Chỉ khi bạn bỏ bớt phần văn bản phía trước, chẳng hạn chỉ nhìn token ngay trước (giả định Markov), bạn mới thêm một giả định về mô hình.

## PB1.3 | Biết thêm một điều thì phải chia lại

Quay về câu đố ở đầu bài. Biết "có ít nhất một mặt 1" nghĩa là gì? Là gạch bỏ kết quả 00. Còn lại $\{01,10,11\}$, vẫn nặng như nhau, và chỉ một trong ba là "cả hai mặt 1". Đáp án là $1/3$.

Việc ta vừa làm, gạch bỏ rồi chia lại, chính là định nghĩa của xác suất có điều kiện, với điều kiện $P(B)>0$:

$$P(A\mid B)=\frac{P(A\cap B)}{P(B)}$$

Giờ đổi câu nói một chút: "xu *thứ nhất* là 1". Lần này còn lại $\{10,11\}$, và đáp án là $1/2$. Hai câu nghe gần giống nhau nhưng để lại hai tập khác nhau, nên mẫu số khác nhau.

Còn một lớp tinh tế hơn: thông tin ấy tới tay bạn *bằng cách nào*? Một người nhìn cả hai xu rồi chọn nói về mặt 1 khác với một người bốc ngẫu nhiên một xu rồi đọc lên. Họ có thể nói cùng một câu mà xác suất lại khác. Dữ liệu sở thích cũng vậy. Những cặp còn lại sau khi lọc không đại diện cho những cặp ban đầu, trừ khi bạn biết quy tắc lọc.

## PB1.4 | Máy báo dương, có tin được không?

Có một loại nhãn hiếm $A$, chỉ chiếm 1% trường hợp. Máy phát hiện báo dương với xác suất $0{,}9$ khi $A$ đúng, và báo nhầm với xác suất $0{,}1$ khi $A$ sai. Máy vừa báo dương. Khả năng $A$ đúng là bao nhiêu?

Hãy đếm trên 1000 trường hợp, tính theo số trung bình. Có 10 trường hợp thuộc $A$, máy bắt được 9. Còn 990 trường hợp không thuộc $A$, máy báo nhầm 99. Tổng cộng 108 lần báo dương mà chỉ 9 lần là thật:

$$P(A\mid +)=\frac{9}{9+99}=\frac1{12}\approx8{,}33\%$$

Còn xa mới tới 90%. Nhóm không thuộc $A$ quá đông, nên 10% của nhóm ấy vẫn nhiều hơn 90% của một nhóm bé tí. Công thức Bayes chỉ viết lại phép đếm này.

[[15 formula]]
% công thức (giữ nguyên): P(A\mid +)=\frac{P(+\mid A)P(A)}{P(+\mid A)P(A)+P(+\mid A^c)P(A^c)}
.cap Tử số là phần báo dương thật. Mẫu số là toàn bộ phần báo dương, gồm cả báo thật và báo nhầm ($A^c$ là "không phải $A$").
[[/]]

Chỗ dễ lẫn là $P(+\mid A)$ và $P(A\mid +)$. Cái đầu nói về máy: gặp $A$ thì báo bao nhiêu. Cái sau nói về điều bạn muốn biết: máy báo rồi thì $A$ đúng bao nhiêu. Muốn đi từ cái đầu sang cái sau, bạn cần **tỉ lệ nền** $P(A)$.

Điều này quan trọng với RL. Một bộ chấm được đo rất tốt trên tập dữ liệu cũ. Khi mô hình thay đổi, tỉ lệ câu đúng và câu sai nó viết ra cũng đổi. Bộ chấm vẫn như cũ, nhưng ý nghĩa của mỗi lần nó báo "đúng" thì khác rồi.

## PB1.5 | "Không liên quan" có ba nghĩa khác nhau

**Độc lập** nghĩa là biết chuyện này không làm thay đổi xác suất chuyện kia: $P(A\cap B)=P(A)P(B)$. **Loại trừ nhau** nghĩa là không thể cùng xảy ra. Nhiều người coi hai thứ là một, nhưng chúng gần như trái ngược. Nếu $A$ và $B$ loại trừ nhau và đều có xác suất dương, biết $A$ xảy ra là biết chắc $B$ không xảy ra. Đó là phụ thuộc rất mạnh. Tính ra cũng thấy: phần giao bằng 0 còn tích thì dương.

Nghĩa thứ ba là **hiệp phương sai bằng 0**. Cho $X$ nhận $-1,0,1$ với xác suất bằng nhau và $Y=X^2$. Ta có $\mathbb{E}[X]=0$ và $\mathbb{E}[XY]=\mathbb{E}[X^3]=0$, nên $\operatorname{Cov}(X,Y)=0$. Thế mà $Y$ được tính thẳng từ $X$! Bình thường $P(Y=0)=1/3$, nhưng biết $X=0$ thì $Y=0$ chắc chắn. Hiệp phương sai chỉ thấy xu hướng theo đường thẳng, còn quan hệ hình chữ U thì nó bỏ qua.

Muốn kết luận hai biến rời rạc độc lập, bạn phải kiểm $p(x,y)=p_X(x)p_Y(y)$ ở **mọi** cặp giá trị. Có một ngoại lệ hay dùng: nếu $X$ và $Y$ *cùng nhau* có phân phối Gaussian nhiều chiều thì hiệp phương sai bằng 0 kéo theo độc lập. Mỗi biến riêng lẻ là Gaussian thì chưa đủ.

## PB1.6 | Gộp lại hay lọc bớt đều có thể tạo ra liên hệ

Sự phụ thuộc còn biết ẩn hiện, tùy bạn nhìn dữ liệu thế nào.

Cho $Z$ là một đồng xu cân đối, và $X=Z$, $Y=Z$. Nếu đã biết $Z$, cả $X$ lẫn $Y$ đều cố định, biết thêm cái này chẳng cho biết gì về cái kia: chúng độc lập *khi biết $Z$*.

Nhưng nếu bạn không thấy $Z$, chúng luôn bằng nhau. Một nguyên nhân chung bị giấu đi đã tạo ra liên hệ. Bạn sẽ gặp chuyện này khi gộp các prompt dễ và khó: hai câu trả lời cho cùng một prompt hay cùng đúng hoặc cùng sai, chỉ vì chúng chung độ khó.

Chiều ngược lại cũng xảy ra. Tung hai xu độc lập $X$, $Y$, rồi chỉ giữ những lần $X=Y$. Trong đống giữ lại, biết $X$ là biết luôn $Y$. Hai xu chưa hề ảnh hưởng nhau, chính **việc lọc** đã tạo ra liên hệ.

Vì vậy từ "độc lập" chưa suy ra được "độc lập khi biết $Z$", và ngược lại cũng không. Mỗi lần lọc dữ liệu huấn luyện, hãy tự hỏi bộ lọc có vừa tạo ra một mối liên hệ mà dữ liệu gốc không có hay không.

## PB1.7 | Likelihood chưa phải xác suất của tham số

Đến giờ ta coi phân phối là đã biết. Khi học máy, ta làm ngược lại: dữ liệu $x$ đã thấy, tham số $\theta$ chưa biết. Lúc này $p_\theta(x)$, nhìn như một hàm của $\theta$, gọi là **likelihood** $L(\theta;x)$. Nó cho biết tham số nào giải thích dữ liệu tốt.

Cái tên dễ khiến ta đọc nó thành "xác suất để $\theta$ đúng". Thử một ví dụ: tung một đồng xu hai lần, được một lần thành công rồi một lần thất bại. Likelihood là $\theta(1-\theta)$. Nếu nó là một phân phối theo $\theta$, tích phân trên $[0,1]$ phải bằng 1. Nhưng

$$\int_0^1\theta(1-\theta)\,d\theta=\frac12-\frac13=\frac16.$$

Muốn có phân phối của $\theta$ (gọi là **posterior**), ta nhân likelihood với niềm tin ban đầu (**prior**) rồi chia cho tổng, tức **evidence**. Với prior đều trên $[0,1]$, chia cho $1/6$ ta được posterior $6\theta(1-\theta)$.

Khi tính trên máy, ta thường lấy log để biến tích nhiều xác suất thành tổng. Nếu gặp $\log 0=-\infty$, mô hình đang nói rằng điều vừa quan sát không thể xảy ra. Cộng một $\epsilon$ nhỏ cho hết lỗi, hoặc bỏ luôn mẫu đó, là bạn đã đổi mục tiêu đang tối ưu, nên hãy làm có chủ ý.

Lab dưới đây liệt kê hết các kết quả thay vì lấy mẫu ngẫu nhiên, nên bạn có thể đối chiếu từng con số với bài. Với bài toán lớn hơn, hãy giữ thói quen ấy: viết ra tập kết quả và cách dữ liệu được chọn, rồi mới đặt câu hỏi.

[[26 code]]
.title PB1 · Đếm hết thay vì đoán
.prompt Tính tay bốn thứ rồi mới mở lời giải: hai xác suất của câu đố đồng xu, posterior của nhãn hiếm, và hiệp phương sai của $X$ với $X^2$.

Sau đó đổi tỉ lệ nền từ 1% lên 10%. Posterior tăng lên bao nhiêu?
.explain Mã duyệt qua mọi kết quả và cộng trọng số, đúng như cách ta gạch bỏ rồi chia lại bằng tay. Dòng cuối in những cặp còn lại sau khi chỉ giữ $X=Y$ để bạn thấy bộ lọc tạo ra liên hệ.
[[/]]

## PB1.8 | Thắng ở từng nhóm mà vẫn thua ở tổng

Ta kết thúc bằng một câu đố với bảng điểm. Mô hình A đúng 83/100 câu, mô hình B đúng 43/100 câu. Bạn chọn mô hình nào? Khoan đã, hãy tách theo độ khó:

- Bài dễ: A đúng 81/90 (90%), B đúng 10/10 (100%).
- Bài khó: A đúng 2/10 (20%), B đúng 33/90 (36,7%).

B tốt hơn ở **cả hai** nhóm. Phép tính không sai chỗ nào: tỉ lệ tổng là trung bình có trọng số của hai nhóm, mà A làm 90 bài dễ còn B làm 90 bài khó. Hai mô hình đã dùng hai bộ trọng số khác nhau. Hiện tượng này gọi là nghịch lý Simpson.

Giờ cho cả hai làm cùng một đề, một nửa dễ và một nửa khó. A được $(90+20)/2=55\%$, B được $(100+36{,}7)/2\approx68{,}3\%$. Thứ hạng đảo lại, đúng như từng nhóm đã cho thấy. Bạn sẽ gặp chuyện này khi so hai hệ thống phục vụ hai nhóm người dùng khác nhau, hoặc khi bộ định tuyến gửi hết câu khó cho mô hình lớn. Trước khi so hai tỉ lệ, hãy hỏi: hai bên có gặp cùng loại câu hỏi không?

[[32 summary]]
.items
- Đếm được bao nhiêu giá trị không cho biết chúng có xác suất bằng nhau hay không. Hãy quay về các kết quả gốc.
- Xác suất có điều kiện là gạch bỏ rồi chia lại. Mẫu số phụ thuộc vào điều bạn biết và cách bạn biết được nó.
- Hiệp phương sai bằng 0, hay độc lập khi biết $Z$, đều chưa đủ để kết luận hai biến độc lập.
[[/]]

[[33 reflist]]
[[/]]

[[34 quiz]]
.qs
Q: Tung hai xu cân đối, độc lập. Biết có ít nhất một mặt 1, xác suất cả hai đều là 1 bằng bao nhiêu?
*A) $1/3$
B) $1/2$
C) $1/4$
D) $1$
E: Thông tin này chỉ gạch bỏ kết quả 00. Còn 01, 10, 11 nặng như nhau, và một trong ba là "cả hai". Số $1/2$ là đáp án khi biết *xu thứ nhất* là 1.

Q: Nhãn hiếm chiếm 1%. Máy báo dương đúng 90% khi có nhãn và báo nhầm 10% khi không có. Máy vừa báo dương, xác suất có nhãn thật là bao nhiêu?
A) $90\%$
*B) $1/12\approx8{,}33\%$
C) $50\%$
D) $99\%$
E: Phần báo dương thật là $0{,}01\times0{,}9=0{,}009$, phần báo nhầm là $0{,}99\times0{,}1=0{,}099$. Tỉ số là $0{,}009/0{,}108=1/12$.

Q: $X$ nhận $-1,0,1$ với xác suất bằng nhau, $Y=X^2$, và $\operatorname{Cov}(X,Y)=0$. Hai biến có độc lập không?
A) Có, vì hiệp phương sai bằng 0
B) Có, vì $X$ có trung bình bằng 0
*C) Không, vì biết $X$ là biết luôn $Y$
D) Không kết luận được nếu chưa thêm nhiễu
E: $P(Y=0\mid X=0)=1$ trong khi $P(Y=0)=1/3$. Hiệp phương sai chỉ đo xu hướng theo đường thẳng nên bỏ sót quan hệ này.

Q: Hai biến cố loại trừ nhau và đều có xác suất dương. Chúng có độc lập không?
A) Có, vì chúng không dính dáng gì tới nhau
B) Có, nếu tổng xác suất của chúng nhỏ hơn 1
C) Còn tùy cách định nghĩa hai biến cố
*D) Không, vì xác suất cùng xảy ra bằng 0 còn tích hai xác suất thì dương
E: Biết một biến cố xảy ra là biết chắc biến cố kia không xảy ra, nên chúng phụ thuộc nhau rất mạnh.

Q: Mô hình B thắng cả ở bài dễ lẫn bài khó nhưng lại thua ở tổng. Vì sao có chuyện đó?
A) Có lỗi tính toán ở đâu đó
B) Số câu hỏi quá lớn nên sai số cộng dồn
*C) Hai mô hình gặp tỉ lệ bài dễ và bài khó khác nhau
D) Công thức Bayes không dùng được ở đây
E: Tỉ lệ tổng là trung bình có trọng số. A làm phần lớn bài dễ, B làm phần lớn bài khó, nên hai tổng không so được với nhau.
[[/]]
