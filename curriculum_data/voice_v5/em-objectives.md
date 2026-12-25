@lesson em-objectives | EM2 | Embedding Học Điều gì? Skip-Gram, Negative Sampling, Similarity & Không nhận dạng
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.formula.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.p.quiz
@title
Embedding học được điều gì từ các từ đứng cạnh nhau?
@short
Embedding học được gì?
@lede
"Nóng" và "lạnh" trái nghĩa nhau, vậy mà vector của chúng có thể nằm rất gần nhau. Embedding học sai, hay ta đang đọc sai khoảng cách? Muốn biết, hãy xem nó được huấn luyện để làm việc gì.
@studio
- Giải thích cho một bạn vì sao bảng đầu vào, bảng ngữ cảnh, trạng thái ẩn và vector của cả câu là bốn thứ khác nhau. Mỗi thứ nên dùng để so sánh điều gì?
- Tự suy điểm số tối ưu $s^*$ của negative sampling từ loss. Sau đó dựng một ví dụ mà tích vô hướng và cosine chọn hai láng giềng khác nhau, và một ví dụ đổi hệ tọa độ mà dự đoán không đổi.
- Một nhóm khoe hình vẽ các từ gần nghĩa tụ lại với nhau. Bạn sẽ hỏi gì về cửa sổ ngữ cảnh, phân phối mẫu âm, bảng nào được vẽ, cách đo, cách chuẩn hóa? Và đề nghị họ làm phép thử nào?
@body

[[0 meaning]]
.why Embedding hay được giới thiệu bằng câu "từ gần nghĩa thì vector gần nhau". Câu ấy có lúc đúng, có lúc không, tùy mục tiêu huấn luyện và cách đo khoảng cách. Bài này lần từ loss ra tới hình học, để bạn biết một cặp láng giềng gần nhau thật sự nói lên điều gì.
.learn
- Viết được mô hình Skip-gram với hai bảng: từ trung tâm và từ ngữ cảnh.
- Suy điểm số tối ưu của negative sampling và thấy phân phối mẫu âm nằm ngay trong đó.
- Tạo ví dụ mà tích vô hướng và cosine xếp hạng ngược nhau, rồi giải thích vì sao.
- Chỉ ra vì sao hai bộ embedding rất khác nhau vẫn cho cùng dự đoán.
.pre EM1 về đường gradient tới từng hàng của bảng, B1 về tích vô hướng và cosine, B7 về đạo hàm, F2 về cross-entropy.
.next EM3 gộp vector thành embedding của câu và dùng cho tìm kiếm. TF1 cho thấy biểu diễn thay đổi theo ngữ cảnh.
[[/]]

## EM2.1 | Embedding được học để làm tốt việc gì?

Ở [EM1](lesson:em-lookup) ta đã biết gradient về từng hàng của bảng như thế nào. Nhưng gradient ấy đến từ một loss, và chính loss quyết định vector nào nên gần vector nào. Đổi mục tiêu, dữ liệu, cửa sổ ngữ cảnh, cách chọn mẫu âm hay kiến trúc, bạn được một hình học khác.

Trong bài này ta xét một mục tiêu cổ điển: nhìn một từ, đoán những từ hay đứng quanh nó. Đủ đơn giản để tính tay, mà vẫn cho thấy các vấn đề chung.

Trước đó cần thống nhất ta đang nói về vector nào. Bảng embedding cho mỗi token một vector cố định, dù token ấy đứng trong câu nào. Sau vài lớp Transformer, trạng thái ẩn của cùng token đã khác nhau theo ngữ cảnh. Vector của cả câu lại cần thêm một bước gộp, sẽ học ở EM3. Và token có thể chỉ là một mảnh chữ hay một byte, nên một hàng của bảng chưa chắc ứng với một khái niệm trọn vẹn.

[[4 anim]]
% scene=contrast id=anim-em-objectives-1
.lens Cặp đúng tiến lại gần, câu sai bị đẩy ra. Câu sai nào bị đẩy mạnh nhất, và chuyện gì xảy ra nếu nó thật ra là một câu đúng?
[[/]]

[[5 conceptlab]]
% model=softmax id=em-objectives-lab-1
.lens Coi ba logit là điểm $v_c^\top u_w$ của ba từ ngữ cảnh. Đổi điểm của B rồi xem xác suất của hai từ kia: vì chung mẫu số, chúng có đứng yên không?
[[/]]

## EM2.2 | Skip-gram: nhìn một từ, đoán các từ xung quanh

Mỗi từ được giữ hai vector. Khi đứng ở vai trung tâm, từ $w$ dùng vector $u_w$. Khi được đoán ở vai ngữ cảnh, từ $c$ dùng vector $v_c$. Điểm của một cặp là tích vô hướng $v_c^\top u_w$, và softmax biến các điểm thành xác suất.

[[8 formula]]
% công thức (giữ nguyên): P(c|w)=\frac{\exp(v_c^\top u_w)}{\sum_{c'}\exp(v_{c'}^\top u_w)}
.cap Xác suất thấy từ $c$ gần từ $w$: điểm của $c$ so với tổng điểm của mọi từ trong từ điển, sau khi đã lấy mũ.
[[/]]

Huấn luyện là tăng log-xác suất của những cặp thật sự xuất hiện trong văn bản. Vì có hai bảng, bạn phải nói rõ khi so các từ thì dùng bảng nào. Dùng $u$, dùng $v$, hay lấy trung bình đều là lựa chọn, không cái nào mặc nhiên là "đúng".

Giờ quay lại "nóng" và "lạnh". Chúng xuất hiện trong những câu gần như giống nhau: "nước hơi ...", "trời hôm nay ...". Mục tiêu này chỉ quan tâm các từ xung quanh, nên nó có lý do kéo hai vector lại gần. Mô hình học đúng việc được giao. **Gần nhau ở đây nghĩa là dùng trong ngữ cảnh giống nhau**, chưa phải là đồng nghĩa, cùng cảm xúc hay cùng đúng. Thiên lệch của kho chữ và tần suất từ cũng để lại dấu trong vector, điều mà vài ví dụ đẹp thường không cho thấy.

## EM2.3 | Negative sampling: thay câu hỏi khó bằng câu hỏi dễ

Mẫu số của softmax phải cộng qua cả từ điển, với hàng trăm nghìn từ thì mỗi bước rất tốn. Negative sampling đổi câu hỏi. Thay vì "trong cả từ điển, từ nào đứng cạnh?", nó hỏi "cặp này là cặp thật hay cặp bịa?".

Với mỗi cặp thật, ta bốc thêm $k$ từ theo một phân phối nhiễu $q$ và gọi chúng là mẫu âm. Gọi $u$ là vector của từ trung tâm, $v_+$ của từ ngữ cảnh thật, $v_1,\dots,v_k$ của các từ bốc thêm. Hàm $\sigma(s)=1/(1+e^{-s})$ đổi điểm thành xác suất "đây là cặp thật", và ta muốn nó gần 1 ở cặp thật, gần 0 ở cặp bịa. Vì $1-\sigma(s)=\sigma(-s)$, loss cần tối thiểu là

$$-\log\sigma(u^\top v_{+})-\sum_{n=1}^{k}\log\sigma(-u^\top v_{n})$$

Vì câu hỏi đã đổi, $\sigma(u^\top v)$ **không phải** là $P(c\mid w)$ của softmax. Nó là xác suất để cặp này là cặp thật trong hỗn hợp thật và bịa mà ta tự pha. Mikolov và cộng sự cũng tách phương pháp này khỏi NCE và hierarchical softmax, hai cách khác để tránh mẫu số quá lớn. Chúng là những mục tiêu khác nhau, chứ không phải ba cách tính nhanh cùng một công thức.

Gradient vẫn là "dự đoán trừ nhãn" như ở EM1, chỉ khác là nhãn bây giờ là 1 cho cặp thật và 0 cho cặp bịa. Gọi $s=u^\top v$. Cặp thật cho hệ số $\sigma(s)-1$, cặp bịa cho hệ số $\sigma(s)$. Nhân hệ số với $v$ thì được gradient về $u$, nhân với $u$ thì được gradient về $v$.

Thử với các vector một chiều: $u=0$, $v_+=1$, $v_-=-1$. Cả hai điểm đều bằng 0 nên $\sigma=\tfrac12$. Gradient theo $u$ là $-\tfrac12\cdot1+\tfrac12\cdot(-1)=-1$, còn gradient theo hai vector ngữ cảnh đều bằng 0 vì chúng được nhân với $u=0$. Vậy ở bước đầu này chỉ có một phía học.

Khi đọc một bộ embedding, hãy tìm xem người ta dùng $k$ bao nhiêu, $q$ là gì, có bớt các từ quá phổ biến không, và mẫu âm lỡ trùng cặp thật thì xử lý ra sao. Giá trị tốt cho kho chữ này chưa chắc tốt cho kho chữ khác.

## EM2.4 | Điểm số tối ưu có chứa cả phân phối nhiễu

Nếu mô hình học hoàn hảo, điểm của một cặp sẽ bằng bao nhiêu? Ta tính cho trường hợp lý tưởng, trong đó mỗi cặp $(w,c)$ được chọn điểm riêng, không phụ thuộc cặp khác.

Cố định $w$ và $c$, viết $p=P_{\text{data}}(c\mid w)$. Phần loss liên quan tới cặp này là

$$-p\log\sigma(s)-k\,q(c)\log\sigma(-s)$$

Số hạng đầu là cặp thật, xuất hiện với tần suất $p$; số hạng sau là cặp bịa, trung bình được bốc $k\,q(c)$ lần. Dùng hai hệ số ở mục trước, đạo hàm theo $s$ là $p\,(\sigma(s)-1)+kq\,\sigma(s)$, gom lại thành $(p+kq)\,\sigma(s)-p$. Cho bằng 0 thì $\sigma(s^*)=\dfrac{p}{p+kq}$.

Còn phải đổi ngược từ $\sigma$ về $s$. Từ định nghĩa của $\sigma$ ta có $s=\log\dfrac{\sigma}{1-\sigma}$, và ở đây $1-\sigma(s^*)=\dfrac{kq}{p+kq}$. Chia hai phân số thì mẫu chung mất đi. Với $p$ và $q$ đều dương:

[[16 formula]]
% công thức (giữ nguyên): s^*(w,c)=\log\frac{P_{\rm data}(c|w)}{kq(c)}
.cap Điểm tối ưu so sánh hai tần suất: từ $c$ đứng cạnh $w$ thường xuyên tới đâu, so với số lần nó bị bốc làm mẫu âm.
[[/]]

Thay số: $p=0{,}5$, $q=0{,}25$, $k=4$. Khi đó $kq=1$, nên $s^*=\ln0{,}5=-\ln2$ và $\sigma(s^*)=1/3$. Con số này nhỏ hơn xác suất thật $1/2$ mà không có gì mâu thuẫn. Cứ một cặp thật ta trộn vào bốn cặp bịa, nên cặp thật trở nên hiếm hơn trong hỗn hợp, và $\sigma$ trả lời về hỗn hợp ấy.

:::slow Đếm thử cho thấy $1/3$ từ đâu ra
Cho từ $w$ xuất hiện 100 lần. Vì $p=0{,}5$, có 50 lần từ $c$ thật sự đứng cạnh nó. Mỗi lần gặp $w$, ta bốc thêm 4 từ, vậy có 400 lượt bốc. Vì $q=0{,}25$, khoảng 100 lượt trúng đúng từ $c$. Giờ gom mọi cặp $(w,c)$ lại: 50 cặp thật, 100 cặp bịa. Nhắm mắt nhặt một cặp thì khả năng nó là cặp thật bằng $50/150=1/3$.
:::

Thực tế thì không đẹp như vậy. Các cặp dùng chung vector có số chiều hữu hạn nên không thể chọn điểm độc lập. Nếu mã nguồn loại những từ đúng ra khỏi mẫu âm thì $q$ đã khác, và phải suy lại. Còn khi $p=0$ hoặc $q=0$, điểm tối ưu hữu hạn không tồn tại nữa. Cộng thêm một số $\varepsilon$ nhỏ giúp mã khỏi lỗi, nhưng không biến một cặp chưa từng thấy thành đã thấy.

## EM2.5 | "Gần" theo tích vô hướng hay theo cosine?

Loss quyết định vector nằm đâu, nhưng "gần" hay "xa" còn tùy cái thước ta cầm lúc đi tìm láng giềng. Query là $[1;\,0]$, hai ứng viên là $A=[2;\,2]$ và $B=[0{,}9;\,0]$. Ai gần hơn?

- Tích vô hướng: $A$ được $2$, $B$ được $0{,}9$. $A$ thắng.
- Cosine: $A$ được $1/\sqrt2\approx0{,}707$, $B$ được $1$. $B$ thắng.

Không có lỗi nào cả. Tích vô hướng $\|u\|\,\|v\|\cos\theta$ thưởng cho vector dài, mà $A$ thì dài. Cosine chia độ dài đi, chỉ hỏi về hướng, và $B$ cùng hướng với query. Khoảng cách Euclid lại là một thước đo thứ ba.

Vì vậy "gần" luôn phải đi kèm cách đo và cách chuẩn hóa. Nên chọn theo cách mô hình được huấn luyện và theo nhãn của nhiệm vụ, đừng thử cả hai rồi lấy cái cho ra vài láng giềng đẹp mắt. Cũng đừng vội đọc độ dài vector thành "từ quan trọng" hay "mô hình tự tin", nếu chưa có phép đo nào xác nhận.

## EM2.6 | Hai hình học khác nhau, cùng một dự đoán

Đổi thước đo thì láng giềng đổi. Mục này còn đi xa hơn: giữ nguyên cả thước đo lẫn mọi dự đoán của mô hình, láng giềng vẫn đổi được. Lấy mô hình hai bảng tách riêng, xếp các vector thành hàng của $U$ và $V$. Mọi điểm số nằm trong $UV^\top$. Giờ chọn một ma trận khả nghịch $A$ bất kỳ rồi thay

$$U\to UA,\qquad V\to VA^{-\top}$$

Ký hiệu $A^{-\top}$ là nghịch đảo của $A$ rồi chuyển vị, nên khi chuyển vị thêm lần nữa ta được lại $A^{-1}$. Tích mới là $UA\,(VA^{-\top})^\top=UA\,A^{-1}V^\top=UV^\top$. Mọi điểm số giữ nguyên, loss cũng giữ nguyên. Nhưng khoảng cách giữa các từ thì không.

Lấy $u_1=[1;\,0]$ và $u_2=[1;\,1]$, cosine giữa chúng là $1/\sqrt2\approx0{,}707$. Dùng $A=\operatorname{diag}(10,1)$, chúng thành $[10;\,0]$ và $[10;\,1]$, với cosine $10/\sqrt{101}\approx0{,}995$. Hai từ vừa "hơi giống" bỗng thành "gần như trùng nhau", trong khi mô hình không hề đổi ý về bất cứ dự đoán nào.

Vậy loss của mô hình đơn giản này không chọn ra được một hệ tọa độ duy nhất cho ý nghĩa. Khi $A$ chỉ xoay hoặc lật (ma trận trực giao) thì cosine còn nguyên; kéo giãn thì không. Với Transformer thật, dùng chung bảng, chuẩn hóa hay điều chuẩn có thể chặn bớt sự tự do này. Nhưng bài học thực tế vẫn dùng được: đừng so từng tọa độ của hai lần huấn luyện chỉ vì chúng có cùng số chiều.

## EM2.7 | Kiểm tra lại bằng số, và đọc một bộ embedding thật

Lab kiểm tra lại các con số trên: điểm tối ưu của negative sampling, hai cách đo cho hai láng giềng khác nhau, và phép đổi tọa độ giữ nguyên điểm số. Nó không huấn luyện Word2Vec hay GloVe.

Khi đọc một bộ embedding thật, hãy ghi lại mục tiêu huấn luyện, cửa sổ, phân phối mẫu âm, bảng được dùng, cách chuẩn hóa và cách đo, rồi đánh giá trên một nhiệm vụ có nhãn để riêng. Nếu thấy hai từ trái nghĩa nằm sát nhau, bạn thử giải thích bằng mục tiêu huấn luyện trước khi kết luận mô hình "không hiểu".

[[27 code]]
.title EM2 · Điểm tối ưu, hai cách đo và phép đổi tọa độ
.prompt Tính tay trước: $s^*$ với $p=0{,}5$, $q=0{,}25$, $k=4$; tích vô hướng và cosine của $A$, $B$ với query; cosine của $u_1$, $u_2$ trước và sau khi kéo giãn. Sau đó đổi $k$ từ 4 thành 1 và đoán xem $\sigma(s^*)$ đổi ra sao.
.explain Tại $s^*=-\ln2$, đạo hàm bằng 0 đúng như ta suy ra. Tích vô hướng chọn $A$, cosine chọn $B$. Sau khi kéo giãn, cosine của hai từ tăng từ $0{,}707$ lên $0{,}995$, còn điểm với vector ngữ cảnh vẫn là 5. Với $k=1$ thì $\sigma(s^*)=0{,}5/0{,}75=2/3$: ít mẫu âm hơn nên cặp thật dễ tin hơn.
[[/]]

## EM2.8 | Vì sao số mũ $0{,}75$ xuất hiện trong lấy mẫu âm?

Ta còn chưa nói $q$ nên chọn thế nào. Thử một kho chữ chỉ có hai từ: "của" chiếm 90% lần xuất hiện, "lượng tử" chiếm 10%. Nếu bốc mẫu âm theo đúng tần suất, chín trong mười mẫu là "của". Mô hình học rất kỹ rằng "của" không liên quan, và học rất ít về từ còn lại.

Cách chữa là nâng tần suất lên lũy thừa $0{,}75$ rồi chuẩn hóa. Ta có $0{,}9^{0{,}75}\approx0{,}924$ và $0{,}1^{0{,}75}\approx0{,}178$, chia cho tổng thì được 83,9% và 16,1%. Từ hiếm được chọn nhiều hơn khoảng 1,6 lần so với trước. Số mũ 1 giữ nguyên tần suất, số mũ 0 cho mọi từ cơ hội bằng nhau. Giá trị $0{,}75$ nằm giữa hai cực và được word2vec chọn bằng thực nghiệm.

Lựa chọn này còn làm đổi chính điều mô hình học được. Lấy công thức ở mục EM2.4, thay $P(c\mid w)=P(w,c)/P(w)$ và gọi phân phối nhiễu là $P_{\text{neg}}$, điểm lý tưởng của một cặp là

$$\log\frac{P(w,c)}{P(w)\,P_{\text{neg}}(c)}-\log k$$

Nếu $P_{\text{neg}}$ đúng bằng tần suất thật thì số hạng đầu là PMI (thông tin tương hỗ theo điểm), và điểm chỉ bị dời một hằng số $\log k$. Dùng số mũ $0{,}75$ thì phần dời khác nhau cho từng từ. Vì vậy không thể đem điểm của hai bộ embedding dùng hai số mũ khác nhau ra so trực tiếp.

:::far Bộ phân loại thật/bịa học được một tỉ số
Bỏ hằng số $\log k$ đi, điểm tối ưu là $\log(p/q)$. Tỉ số $p/q$ ấy chính là trọng số của importance sampling ở F1, và log của nó là thứ mà KL ở F2 lấy trung bình. Lấy trung bình PMI trên các cặp thật, bạn được thông tin tương hỗ ở IT2. Bộ phân loại không hề được cho biết $p$ hay $q$, nó chỉ thấy mẫu từ hai bên, vậy mà vẫn học ra tỉ số của chúng.
:::

[[32 summary]]
.items
- Trong negative sampling, $\sigma$ của điểm số là xác suất "cặp thật hay cặp bịa" trong hỗn hợp ta tự pha, chưa phải xác suất của từ ngữ cảnh.
- Tích vô hướng, cosine và khoảng cách Euclid có thể xếp hạng ngược nhau. Cosine cao chỉ nói hai từ giống nhau theo cách đo ấy, chưa nói chúng đồng nghĩa.
- Với mô hình hai bảng đơn giản, nhiều bộ vector có hình học khác nhau vẫn cho đúng cùng dự đoán.
[[/]]

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Phép đổi tọa độ ở mục EM2.6 dựa trên ý cơ sở và tọa độ trong [LA1](lesson:la-spaces). [LA3](lesson:la-spectrum) cho thấy một tình huống tương tự: giữ được nhiều phương sai chưa chắc giữ được chất lượng nhiệm vụ. Còn [PB1](lesson:pb-events) có ví dụ hai biến không tương quan mà vẫn phụ thuộc nhau, nhắc ta rằng một con số đo độ giống không kể hết câu chuyện.

[[35 quiz]]
.qs
Q: Cho $p=0{,}5$, $q=0{,}25$, $k=4$. Điểm tối ưu của negative sampling và giá trị $\sigma$ của nó là bao nhiêu?
A) $\ln2$ và $2/3$
*B) $-\ln2$ và $1/3$
C) $0$ và $1/2$
D) $0{,}5$ và $0{,}5$
E: $s^*=\log\frac{p}{kq}=\log\frac{0{,}5}{1}=-\ln2$. Đáp án ‹C› là khi ta nhầm $\sigma$ với xác suất $p$ của từ ngữ cảnh.

Q: Query là $[1;\,0]$, $A=[2;\,2]$, $B=[0{,}9;\,0]$. Tích vô hướng và cosine chọn ai?
A) Cả hai chọn $A$
B) Cả hai chọn $B$
*C) Tích vô hướng chọn $A$, cosine chọn $B$
D) Tích vô hướng chọn $B$, cosine chọn $A$
E: Tích vô hướng là $2$ so với $0{,}9$, có phần thưởng cho độ dài của $A$. Cosine là $1/\sqrt2$ so với $1$, chỉ xét hướng.

Q: Trong mô hình hai bảng tách riêng, thay $U\to UA$ và $V\to VA^{-\top}$ thì điều gì được giữ nguyên?
*A) Mọi điểm số giữa hai bảng, còn cosine giữa các từ đầu vào thì có thể đổi
B) Đầu ra của mọi Transformer
C) Mọi cosine, với bất kỳ $A$ nào
D) Từng tọa độ của các vector
E: Ma trận $A$ và nghịch đảo của nó triệt tiêu nhau trong tích $UV^\top$. Kết quả này dành cho mô hình đơn giản; dùng chung bảng hay chuẩn hóa sẽ thêm ràng buộc.

Q: Hai từ có cosine rất cao. Ta chắc chắn được điều gì?
A) Chúng cùng nghĩa
B) Chúng cùng đúng về mặt sự thật
C) Chúng cùng cảm xúc
*D) Chúng giống nhau theo bộ vector và cách đo đang dùng
E: Từ trái nghĩa hay từ cùng chủ đề cũng thường có ngữ cảnh giống nhau nên nằm gần nhau. Muốn kết luận về nghĩa thì cần nhãn của một nhiệm vụ cụ thể.

Q: Hai từ có tần suất $0{,}9$ và $0{,}1$. Khi dùng số mũ $0{,}75$, từ hiếm được chọn làm mẫu âm với xác suất khoảng bao nhiêu?
A) $0{,}10$
B) $0{,}50$
*C) $0{,}16$
D) $0{,}25$
E: $0{,}178/(0{,}924+0{,}178)\approx0{,}16$. Từ hiếm được chọn nhiều hơn tần suất gốc, nhưng vẫn ít hơn từ phổ biến.
[[/]]
