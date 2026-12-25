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
.pre F1 về kỳ vọng và công thức Bayes ở mức làm quen; số học và ký hiệu tập hợp.
.next PB2 gộp cả phân phối thành vài con số và hỏi ước lượng chúng ra sao. PB3 làm lại xác suất có điều kiện khi mỗi điểm có xác suất 0. HF1 gặp bài toán lọc dữ liệu khi thu thập sở thích của người chấm.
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
.lens Đếm từng trường hợp thay vì nhớ công thức. Đổi tỉ lệ nền và xem trong số được báo dương, bao nhiêu là thật.
[[/]]

[[6 conceptlab]]
% model=bayes id=pb-events-lab-1
.lens Giữ nguyên độ nhạy và tỉ lệ báo nhầm, chỉ kéo tỉ lệ nền xuống thật thấp. Một lần báo dương còn đáng tin tới đâu?
[[/]]

## PB1.2 | Gán số cho kết quả

Vừa rồi ta đã biến mỗi kết quả thành một con số, số mặt 1. Phép gán ấy có tên: **biến ngẫu nhiên**, viết $X:\Omega\to\mathbb{R}$. Trong khóa này $X$ thường là phần thưởng, loss, hay số lần trả lời đúng. Mỗi lần làm thí nghiệm, bạn thấy một giá trị cụ thể $x$. Một giá trị là một lần rút, chưa phải cả phân phối.

Danh sách xác suất của từng giá trị là $p_X(x)=P(X=x)$, cộng lại bằng 1. Tập những giá trị có xác suất dương gọi là **giá đỡ** (support). Nó cho biết điều gì có thể quan sát được. Trọng số $p(x)/q(x)$ ở F1 cũng dựa vào nó: chỗ nào $q$ bằng 0 thì không có mẫu, và cũng không chia được.

Khi có hai biến cùng lúc, ta ghi một bảng $p(x,y)$. Muốn biết riêng về $X$ mà không quan tâm $Y$, hãy cộng cả hàng: $p_X(x)=\sum_y p(x,y)$. Ta cộng qua mọi khả năng của $Y$, chứ không thay $Y$ bằng giá trị trung bình hay giá trị hay gặp nhất.

Đi chiều ngược lại, từ từng phần ghép thành bảng: $p(x,y)=p_X(x)\,p(y\mid x)$. Đây là quy tắc chuỗi, và nó đúng dù $X$, $Y$ có phụ thuộc nhau hay không. Vì vậy mô hình ngôn ngữ có thể viết xác suất cả câu thành tích của từng token. Chỉ khi bạn bỏ bớt phần văn bản phía trước, chẳng hạn chỉ nhìn token ngay trước (giả định Markov), bạn mới thêm một giả định về mô hình.

## PB1.3 | Biết thêm một điều thì phải chia lại

Quay về câu đố ở đầu bài. Biết "có ít nhất một mặt 1" nghĩa là gì? Là gạch bỏ kết quả 00. Còn lại $\{01,10,11\}$, vẫn nặng như nhau, và chỉ một trong ba là "cả hai mặt 1". Đáp án là $1/3$.

Việc ta vừa làm, gạch bỏ rồi chia lại, chính là định nghĩa của xác suất có điều kiện, với điều kiện $P(B)>0$:

$$P(A\mid B)=\frac{P(A\cap B)}{P(B)}$$

Giờ đổi câu nói một chút: "xu *thứ nhất* là 1". Lần này còn lại $\{10,11\}$, và đáp án là $1/2$. Hai câu nghe gần giống nhau nhưng để lại hai tập khác nhau, nên mẫu số khác nhau.

Còn một lớp tinh tế hơn: thông tin ấy tới tay bạn *bằng cách nào*? Một người nhìn cả hai xu rồi chọn nói về mặt 1 khác với một người bốc ngẫu nhiên một xu rồi đọc lên. Họ có thể nói cùng một câu mà xác suất lại khác.

:::slow Bốc một xu, lật lên, thấy mặt 1
Mỗi kết quả chiếm $\tfrac14$ số ván. Ở ván 11, bốc xu nào cũng thấy 1, nên cả $\tfrac14$ ở lại. Ở ván 01 và 10, chỉ nửa số lần bốc trúng mặt 1, nên mỗi loại chỉ còn $\tfrac18$. Tổng ở lại là $\tfrac14+\tfrac18+\tfrac18=\tfrac12$, và 11 chiếm một nửa trong đó. Người nhìn cả hai xu, hễ có mặt 1 là báo, thì giữ trọn các ván 01 và 10, nên 11 chỉ còn $1/3$.
:::

Dữ liệu sở thích, nơi người chấm chọn câu trả lời họ thích hơn trong hai câu, cũng vậy. Những cặp còn lại sau khi lọc không đại diện cho những cặp ban đầu, trừ khi bạn biết quy tắc lọc.

## PB1.4 | Máy báo dương, có tin được không?

F1 đã thay số vào công thức Bayes cho một xét nghiệm y tế. Lần này ta bỏ công thức sang bên và chỉ đếm. Có một loại nhãn hiếm $A$, chỉ chiếm 1% trường hợp. Máy phát hiện báo dương với xác suất $0{,}9$ khi $A$ đúng, và báo nhầm với xác suất $0{,}1$ khi $A$ sai. Máy vừa báo dương. Khả năng $A$ đúng là bao nhiêu?

Hãy đếm trên 1000 trường hợp, tính theo số trung bình. Có 10 trường hợp thuộc $A$, máy bắt được 9. Còn 990 trường hợp không thuộc $A$, máy báo nhầm 99. Tổng cộng 108 lần báo dương mà chỉ 9 lần là thật:

$$P(A\mid +)=\frac{9}{9+99}=\frac1{12}\approx8{,}33\%$$

Còn xa mới tới 90%. Nhóm không thuộc $A$ quá đông, nên 10% của nhóm ấy vẫn nhiều hơn 90% của một nhóm bé tí. Công thức Bayes chỉ viết lại phép đếm này, với mỗi số đếm chia cho 1000.

[[15 formula]]
% công thức (giữ nguyên): P(A\mid +)=\frac{P(+\mid A)P(A)}{P(+\mid A)P(A)+P(+\mid A^c)P(A^c)}
.cap Tử số là phần báo dương thật. Mẫu số là toàn bộ phần báo dương, gồm cả báo thật và báo nhầm ($A^c$ là "không phải $A$").
[[/]]

Chỗ dễ lẫn là $P(+\mid A)$ và $P(A\mid +)$. Cái đầu nói về máy: gặp $A$ thì báo bao nhiêu. Cái sau nói về điều bạn muốn biết: máy báo rồi thì $A$ đúng bao nhiêu. Muốn đi từ cái đầu sang cái sau, bạn cần **tỉ lệ nền** $P(A)$.

Trong RL, tỉ lệ nền ấy còn chạy theo thời gian. Một bộ chấm được đo rất tốt trên tập dữ liệu cũ. Khi mô hình thay đổi, tỉ lệ câu đúng và câu sai nó viết ra cũng đổi. Bộ chấm vẫn như cũ, nhưng ý nghĩa của mỗi lần nó báo "đúng" thì khác rồi.

## PB1.5 | "Không liên quan" có ba nghĩa khác nhau

Công thức $\sigma/\sqrt n$ ở F1 đòi các mẫu độc lập, mà ta chưa hề định nghĩa chữ ấy. **Độc lập** nghĩa là biết chuyện này không làm thay đổi xác suất chuyện kia, tức $P(A\mid B)=P(A)$. Nhân hai vế với $P(B)$, ta được dạng hay dùng $P(A\cap B)=P(A)P(B)$.

**Loại trừ nhau** nghĩa là không thể cùng xảy ra. Nhiều người coi hai thứ là một, nhưng chúng gần như trái ngược. Nếu $A$ và $B$ loại trừ nhau và đều có xác suất dương, biết $A$ xảy ra là biết chắc $B$ không xảy ra. Đó là phụ thuộc rất mạnh. Tính ra cũng thấy: phần giao bằng 0 còn tích thì dương.

Nghĩa thứ ba là **hiệp phương sai bằng 0**, tức hai biến không có xu hướng cùng tăng hay ngược chiều nhau. Cho $X$ nhận $-1,0,1$ với xác suất bằng nhau và $Y=X^2$. Ta có $\mathbb{E}[X]=0$ và $\mathbb{E}[XY]=\mathbb{E}[X^3]=0$, vì $-1$ và $1$ triệt tiêu nhau. Hiệp phương sai bằng $\mathbb{E}[XY]-\mathbb{E}[X]\mathbb{E}[Y]$, nên $\operatorname{Cov}(X,Y)=0$. Thế mà $Y$ được tính thẳng từ $X$! Bình thường $P(Y=0)=1/3$, nhưng biết $X=0$ thì $Y=0$ chắc chắn. Hiệp phương sai chỉ thấy xu hướng theo đường thẳng, còn quan hệ hình chữ U thì nó bỏ qua.

Muốn kết luận hai biến rời rạc độc lập, bạn phải kiểm $p(x,y)=p_X(x)p_Y(y)$ ở **mọi** cặp giá trị. Có một ngoại lệ hay dùng: nếu $X$ và $Y$ *cùng nhau* có phân phối Gaussian nhiều chiều thì hiệp phương sai bằng 0 kéo theo độc lập. Mỗi biến riêng lẻ là Gaussian thì chưa đủ.

## PB1.6 | Gộp lại hay lọc bớt đều có thể tạo ra liên hệ

Sự phụ thuộc còn biết ẩn hiện, tùy bạn nhìn dữ liệu thế nào.

Cho $Z$ là một đồng xu cân đối, và $X=Z$, $Y=Z$. Nếu đã biết $Z$, cả $X$ lẫn $Y$ đều cố định, biết thêm cái này chẳng cho biết gì về cái kia: chúng độc lập *khi biết $Z$*.

Nhưng nếu bạn không thấy $Z$, chúng luôn bằng nhau. Một nguyên nhân chung bị giấu đi đã tạo ra liên hệ. Bạn sẽ gặp chuyện này khi gộp các prompt dễ và khó: hai câu trả lời cho cùng một prompt hay cùng đúng hoặc cùng sai, chỉ vì chúng chung độ khó.

Chiều ngược lại cũng xảy ra. Tung hai xu độc lập $X$, $Y$, rồi chỉ giữ những lần $X=Y$. Trong đống giữ lại, biết $X$ là biết luôn $Y$. Hai xu chưa hề ảnh hưởng nhau, chính **việc lọc** đã tạo ra liên hệ.

Vì vậy từ "độc lập" chưa suy ra được "độc lập khi biết $Z$", và ngược lại cũng không. Mỗi lần lọc dữ liệu huấn luyện, hãy tự hỏi bộ lọc có vừa tạo ra một mối liên hệ mà dữ liệu gốc không có hay không.

:::far Lọc là một phép điều kiện
Giữ lại một phần dữ liệu tức là chia lại cho phần được giữ, đúng thao tác ở PB1.3. [HF1](lesson:hf-data) gặp nó khi bỏ những cặp mà người chấm không đánh giá được: nhãn còn lại đã lệch, nhân trọng số cho câu dễ và câu khó không chữa nổi. [TM2](lesson:tm-selection-bias) gặp nó khi bỏ những token có tỉ số xác suất quá xa 1, và cả bài ấy xoay quanh câu hỏi "chia cho cái gì".
:::

## PB1.7 | Likelihood chưa phải xác suất của tham số

Đến giờ ta coi phân phối là đã biết. Khi học máy, ta làm ngược lại: dữ liệu $x$ đã thấy, tham số $\theta$ chưa biết. Lúc này $p_\theta(x)$, nhìn như một hàm của $\theta$, gọi là **likelihood** $L(\theta;x)$. Nó cho biết tham số nào giải thích dữ liệu tốt.

Cái tên dễ khiến ta đọc nó thành "xác suất để $\theta$ đúng". Thử một ví dụ: tung một đồng xu hai lần, được một lần thành công rồi một lần thất bại. Likelihood là $\theta(1-\theta)$. Nếu nó là một phân phối theo $\theta$, tích phân trên $[0,1]$ phải bằng 1. Nhưng

$$\int_0^1\theta(1-\theta)\,d\theta=\frac12-\frac13=\frac16.$$

Muốn có phân phối của $\theta$ (gọi là **posterior**), ta nhân likelihood với niềm tin ban đầu (**prior**) rồi chia cho tổng, tức **evidence**. Với prior đều trên $[0,1]$, chia cho $1/6$ ta được posterior $6\theta(1-\theta)$. Nó chính là $\text{Beta}(2,2)$, phân phối mà F1 đã dùng làm prior.

Khi tính trên máy, ta thường lấy log để biến tích nhiều xác suất thành tổng. Nếu gặp $\log 0=-\infty$, mô hình đang nói rằng điều vừa quan sát không thể xảy ra. Cộng một $\epsilon$ nhỏ cho hết lỗi, hoặc bỏ luôn mẫu đó, là bạn đã đổi mục tiêu đang tối ưu, nên hãy làm có chủ ý.

Lab dưới đây liệt kê hết các kết quả thay vì lấy mẫu ngẫu nhiên, nên bạn có thể đối chiếu từng con số với bài. Với bài toán lớn hơn, hãy giữ thói quen ấy: viết ra tập kết quả và cách dữ liệu được chọn, rồi mới đặt câu hỏi.

[[26 code]]
.title PB1 · Đếm hết thay vì đoán
.prompt Tính tay bốn thứ rồi mới mở lời giải: hai xác suất của câu đố đồng xu, posterior của nhãn hiếm, và hiệp phương sai của $X$ với $X^2$.

Sau đó đổi tỉ lệ nền từ 1% lên 10%. Posterior tăng lên bao nhiêu?
.explain Mã duyệt qua mọi kết quả và cộng trọng số, đúng như cách ta gạch bỏ rồi chia lại bằng tay. Dòng cuối in những cặp còn lại sau khi chỉ giữ $X=Y$ để bạn thấy bộ lọc tạo ra liên hệ.
[[/]]

## PB1.8 | Thắng ở từng nhóm mà vẫn thua ở tổng

Chuyện gộp nhóm ở PB1.6 có một phiên bản rất hay gặp trên bảng điểm. Mô hình A đúng 83/100 câu, mô hình B đúng 43/100 câu. Bạn chọn mô hình nào? Khoan đã, hãy tách theo độ khó:

- Bài dễ: A đúng 81/90 (90%), B đúng 10/10 (100%).
- Bài khó: A đúng 2/10 (20%), B đúng 33/90 (36,7%).

B tốt hơn ở **cả hai** nhóm. Phép tính không sai chỗ nào: tỉ lệ tổng là trung bình có trọng số của hai nhóm, mà A làm 90 bài dễ còn B làm 90 bài khó. Hai mô hình đã dùng hai bộ trọng số khác nhau. Hiện tượng này gọi là nghịch lý Simpson.

Giờ cho cả hai làm cùng một đề, một nửa dễ và một nửa khó. A được $(90+20)/2=55\%$, B được $(100+36{,}7)/2\approx68{,}3\%$. Thứ hạng đảo lại, đúng như từng nhóm đã cho thấy. MC1 gọi cách tính điểm từng nhóm rồi ghép theo cùng một bộ trọng số là phân tầng. Bạn sẽ gặp chuyện này khi so hai hệ thống phục vụ hai nhóm người dùng khác nhau, hoặc khi bộ định tuyến gửi hết câu khó cho mô hình lớn. Trước khi so hai tỉ lệ, hãy hỏi: hai bên có gặp cùng loại câu hỏi không?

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
Q: Tung hai xu cân đối, độc lập. Một người nhìn cả hai xu, được dặn trước là hễ có mặt 1 nào thì nói "Có ít nhất một mặt 1", và người ấy vừa nói câu đó. Xác suất cả hai đều là 1 bằng bao nhiêu?
*A) $1/3$
B) $1/2$
C) $1/4$
D) $3/4$
>B) Đó là đáp án khi biết *xu thứ nhất* là 1. Câu "ít nhất một mặt 1" chỉ gạch bỏ 00, nên còn ba kết quả chứ không phải hai.
>C) Bạn chưa dùng thông tin vừa nghe. $1/4$ là xác suất của 11 trước khi biết gì; sau khi gạch bỏ 00, phải chia lại cho phần còn lại.
>D) $3/4$ là xác suất của chính điều kiện "có ít nhất một mặt 1". Đề hỏi xác suất cả hai là 1 *khi đã biết* điều đó.
E: Thông tin này chỉ gạch bỏ kết quả 00. Còn 01, 10, 11 nặng như nhau, và một trong ba là "cả hai", nên đáp án là $1/3$. Số $1/2$ là đáp án khi biết *xu thứ nhất* là 1: hai câu nghe giống nhau nhưng để lại hai tập khác nhau.
S: PB1.3

Q: Nhãn hiếm chiếm 1%. Máy báo dương với xác suất $0{,}9$ khi có nhãn và báo nhầm với xác suất $0{,}1$ khi không có. Máy vừa báo dương, xác suất có nhãn thật là bao nhiêu?
A) $90\%$
*B) $8{,}33\%$
C) $0{,}9\%$
D) $9{,}17\%$
>A) $90\%$ là $P(+\mid A)$, nói về máy. Đề hỏi chiều ngược lại, $P(A\mid +)$, và muốn đổi chiều thì cần tỉ lệ nền 1%.
>C) $0{,}9\%$ là phần báo dương thật, $0{,}01\times0{,}9$. Bạn còn phải chia cho toàn bộ phần báo dương, kể cả 99 lần báo nhầm.
>D) Bạn coi cả 10 trường hợp có nhãn đều được báo dương, ra $10/109$. Máy chỉ bắt được 9 trong 10.
E: Trên 1000 trường hợp: 9 lần báo dương thật, 99 lần báo nhầm. Tỉ số là $9/108=1/12\approx8{,}33\%$. Con số $90\%$ là $P(+\mid A)$; lẫn hai chiều là lỗi hay gặp nhất, và tỉ lệ nền thấp khiến hai chiều cách nhau rất xa.
S: PB1.4

Q: $X$ nhận $-1,0,1$ với xác suất bằng nhau, $Y=X^2$, và $\operatorname{Cov}(X,Y)=0$. Hai biến có độc lập không?
A) Có, vì hiệp phương sai của chúng bằng 0
B) Có, vì đổi dấu $X$ thì $Y$ vẫn như cũ
*C) Không, vì biết $X$ là biết luôn cả $Y$
D) Có, nếu $X$ được lấy từ một phân phối Gaussian
>A) Hiệp phương sai chỉ đo xu hướng theo đường thẳng. Quan hệ hình chữ U giữa $X$ và $X^2$ lọt qua nó mà không để lại dấu vết.
>B) Tính đối xứng làm hiệp phương sai bằng 0, chứ không làm $Y$ thôi phụ thuộc $X$. Biết $X=0$ thì $Y=0$ chắc chắn, trong khi bình thường chỉ $1/3$.
>D) Ngoại lệ ấy cần $X$ và $Y$ *cùng nhau* là Gaussian nhiều chiều. $X^2$ không phải Gaussian, nên dù $X$ là Gaussian thì $Y$ vẫn phụ thuộc $X$.
E: $P(Y=0\mid X=0)=1$ trong khi $P(Y=0)=1/3$, nên hai biến phụ thuộc. Hiệp phương sai chỉ đo xu hướng theo đường thẳng nên bỏ sót quan hệ hình chữ U này. Ngoại lệ "hiệp phương sai 0 thì độc lập" đòi hai biến cùng nhau là Gaussian, mà $X^2$ thì không.
S: PB1.5

Q: Trong một batch, biến cố "câu trả lời được chấm đúng" và "câu trả lời bị cắt cụt vì quá dài" không thể cùng xảy ra, và cả hai đều có xác suất dương. Hai biến cố này có độc lập không?
A) Có, vì chúng không thể xảy ra cùng lúc
B) Có, nếu hai xác suất cộng lại nhỏ hơn 1
C) Chưa biết, phải đếm tần suất trong batch
*D) Không, vì biết cái này là loại được cái kia
>A) Bạn đang lẫn "loại trừ nhau" với "độc lập". Không thể cùng xảy ra nghĩa là biết một cái thì biết chắc cái kia không xảy ra, tức phụ thuộc rất mạnh.
>B) Tổng nhỏ hơn 1 chỉ cho biết còn chỗ cho các kết quả khác. Độc lập đòi xác suất giao bằng tích, mà giao ở đây bằng 0.
>C) Không cần đếm. Xác suất giao bằng 0 còn tích hai xác suất dương thì dương, nên đẳng thức của độc lập đã hỏng ngay từ định nghĩa.
E: Xác suất cùng xảy ra bằng 0, còn tích hai xác suất thì dương, nên $P(A\cap B)\neq P(A)P(B)$. Loại trừ nhau gần như trái ngược với độc lập: biết một cái xảy ra là biết chắc cái kia không xảy ra.
S: PB1.5

Q: Mô hình B có tỉ lệ đúng cao hơn A ở cả bài dễ lẫn bài khó, nhưng tỉ lệ đúng trên tổng lại thấp hơn A nhiều. Điều gì giải thích được cả ba con số?
A) Một trong hai bảng điểm đã bị cộng sai
B) Các nhóm quá ít câu nên chênh lệch là nhiễu
*C) A được giao nhiều bài dễ hơn hẳn so với B
D) Tỉ lệ tổng chấm bài khó nặng hơn bài dễ
>A) Không cần lỗi cộng nào. Với 81/90 và 2/10 cho A, 10/10 và 33/90 cho B, mọi phép tính đều đúng mà nghịch lý vẫn xảy ra.
>B) Nhiễu có thể làm lệch một nhóm, nhưng nghịch lý này xuất hiện cả khi số liệu chính xác. Nó đến từ trọng số, không đến từ cỡ mẫu.
>D) Tỉ lệ tổng chia số câu đúng cho số câu, nên mỗi câu nặng như nhau. Cái khác nhau là A và B có số câu dễ, câu khó khác nhau.
E: Tỉ lệ tổng là trung bình có trọng số của các nhóm, với trọng số là tỉ lệ câu dễ và câu khó mà mỗi mô hình gặp. A làm phần lớn bài dễ, B làm phần lớn bài khó, nên hai tổng không so được với nhau. Cho cả hai cùng một đề thì B thắng.
S: PB1.8
[[/]]
