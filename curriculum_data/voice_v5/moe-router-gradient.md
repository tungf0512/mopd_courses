@lesson moe-router-gradient | MX2 | Router Học Từ Đâu: Top-k, Nhiễu Và Hiện Tượng Sụp
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Router học từ đâu khi nó chỉ thấy vài expert?
@short
Gradient của router
@lede
Hãy thay một expert chưa được chọn bằng một expert giỏi hơn nhiều. Loss không đổi chút nào, và router cũng không hề hay biết. Bài này lần theo tín hiệu học từ loss về router để xem nó đứt ở đâu.
@studio
- Bạn của bạn vừa học xong bandit. Giải thích cho bạn ấy vì sao router top-k giống một người chơi máy đánh bạc được kéo nhiều cần cùng lúc, và chỉ biết kết quả của những cần đã kéo.
- Tự suy công thức $w_i(f_i-y)$ cho $k=2$, rồi thay số để ra đúng $0{,}235$ và $-0{,}235$.
- Bạn trực một lần huấn luyện MoE dài hai tuần. Chọn ba biểu đồ sẽ vẽ mỗi 100 bước để phát hiện sớm việc router sụp, và nói rõ hình dạng nào khiến bạn phải dừng máy.
@body

[[0 meaning]]
.why Router là phần nhỏ nhất của lớp MoE nhưng quyết định phần nào của mô hình được dùng. Nếu tín hiệu học của nó bị khuyết, một phần lớn tham số có thể nằm không mà loss vẫn giảm đẹp. Bài này chỉ cho bạn chỗ khuyết ấy.
.learn
- Tính gradient theo điểm số của router với hai cách chuẩn hóa trọng số.
- Giải thích vì sao khi chỉ chọn một expert, router cần thêm một hệ số softmax mới học được.
- Nhận ra router đang sụp khi nhìn biểu đồ tải.
.pre MX1 về gate và trách nhiệm, F3 về lý do gradient không đi xuyên qua một phép chọn. R5 sẽ gặp lại chuyện thăm dò trong bài toán bandit.
.next MX3 về cân bằng tải, MX5 về những lựa chọn mong manh khi làm RL.
[[/]]

## MX2.1 | Đầu ra tăng gấp mười mà không ai hay

Ta dựng một lớp MoE bốn expert, và cho dễ tính tay thì mỗi expert chỉ trả về một con số: 1, 0, 3 và $-2$. Router chấm điểm, softmax cho ra $0{,}549$; $0{,}333$; $0{,}091$ và $0{,}027$. Lớp chỉ chạy hai expert đứng đầu, rồi chia lại trọng số cho hai người ấy cộng thành 1. Expert số 1 được $0{,}549/(0{,}549+0{,}333)$, làm tròn là $0{,}6225$, expert số 2 được phần còn lại. Đầu ra của lớp là $0{,}6225\times1+0{,}3775\times0=0{,}6225$.

Bây giờ làm một phép thử. Thay expert số 3 bằng một expert khác hẳn, đầu ra từ 3 thành 30. Đầu ra của lớp vẫn là $0{,}6225$, vì expert số 3 có chạy đâu. Loss vẫn thế, gradient về router vẫn thế. Nhưng hãy nghĩ xem điều đó có nghĩa gì: nếu expert mới ấy chính là lời giải tốt nhất cho token này, quá trình huấn luyện không có cách nào biết được.

[[4 anim]]
% scene=routergrad id=anim-moe-router-gradient-1
.lens Nhìn hai cột bên phải, là hai expert chưa chạy. Với mỗi cách chuẩn hóa, chúng nhận được tín hiệu gì?
[[/]]

## MX2.2 | Top-k là hai bước bị gộp làm một

Để biết tín hiệu đứt ở đâu, ta tách router ra từng bước. Router tính điểm $z=Wx$, mỗi expert một số. Bước thứ nhất là *chọn*: lấy tập $S$ gồm $k$ expert có điểm cao nhất. Bước thứ hai là *chia trọng số*: tính softmax trên riêng tập ấy. Gọi $f_i(x)$ là đầu ra của expert $i$, ta có

[[7 formula]]
% công thức (giữ nguyên): y=\sum_{i\in S}w_i\,f_i(x),\qquad w_i=\frac{e^{z_i}}{\sum_{j\in S}e^{z_j}},\qquad \frac{\partial y}{\partial z_i}=w_i\,(f_i(x)-y)\ \text{ nếu } i\in S
.cap Đạo hàm ở cuối so đầu ra của từng expert với đầu ra chung của nhóm, và chỉ có cho những expert đã được chọn.
[[/]]

Bước chia trọng số trơn tru nên gradient đi qua được. Bước chọn thì không. Nhích điểm số một chút, tập $S$ thường vẫn y nguyên, nên đạo hàm bằng 0 ở gần như mọi nơi. Đúng tại ranh giới thì $S$ đổi đột ngột, đầu ra nhảy bậc và không có đạo hàm nào để lấy.

Đạo hàm ở bước chia trọng số từ đâu ra? Tăng $z_i$ một chút thì $w_i$ được thêm phần tỉ lệ với $w_i$, còn mọi trọng số, kể cả $w_i$, bị co lại vì mẫu số lớn lên: $\partial w_j/\partial z_i=w_j(\mathbf 1[i=j]-w_i)$. Nhân với $f_j$ rồi cộng qua $j$, phần được thêm cho $w_if_i$, phần bị co cho $w_i\sum_jw_jf_j=w_iy$. Hiệu của chúng là $w_i(f_i-y)$.

Giờ đọc công thức. Giả sử loss muốn $y$ tăng. Expert nào có $f_i$ cao hơn $y$ thì được tăng điểm, thấp hơn thì bị giảm. Đó là một cuộc so sánh **trong nhóm đã chọn**, người ngoài nhóm không được nhắc tới.

:::slow Đọc $w_i(f_i-y)$ bằng số tròn
Hai expert được chọn, trọng số mỗi bên $0{,}5$, đầu ra là 10 và 4. Đầu ra chung là 7. Expert đầu hơn mức chung 3 đơn vị nên có đạo hàm $0{,}5\times3=1{,}5$. Expert sau kém 3 đơn vị nên có $-1{,}5$. Hai số cộng lại bằng 0: router chỉ chuyển trọng số từ người này sang người kia. Giờ bỏ expert sau, còn một mình expert đầu. Trọng số là 1 dù điểm của nó là bao nhiêu, đầu ra chung cũng là 10, và $1\times(10-10)=0$.
:::

Trường hợp $k=1$ vì thế còn gắt hơn: nhóm chỉ có một người, trọng số luôn bằng 1, $f_i=y$, và gradient về router đúng bằng 0. Router không học được gì. Vì thế những thiết kế chọn một expert như [Switch Transformer](https://arxiv.org/abs/2101.03961) nhân đầu ra với xác suất softmax tính trên **mọi** expert, để router còn có đường nhận tín hiệu.

## MX2.3 | Hai cách chuẩn hóa, và một tín hiệu dễ hiểu nhầm

Vậy là có hai cách chia trọng số: softmax trong nhóm được chọn, hoặc softmax trên mọi expert. Ta thử cả hai trên ví dụ bốn expert ở đầu bài, đầu ra 1, 0, 3 và $-2$. Tính đạo hàm của đầu ra $y$ theo bốn điểm số. Khi chuẩn hóa trong hai người được chọn, kết quả là $0{,}235$; $-0{,}235$; $0$ và $0$. Bạn kiểm tra số đầu tiên được ngay: trọng số $0{,}6225$ nhân với $1-0{,}6225$. Khi dùng thẳng xác suất softmax đầy đủ, kết quả là $0{,}2476$; $-0{,}1828$; $-0{,}0498$ và $-0{,}015$. Hai expert ngoài nhóm giờ đã có tín hiệu.

Nhìn vậy dễ tưởng vấn đề đã xong. Nhưng hãy hỏi tín hiệu ấy đến từ đâu. Nó chỉ đến từ mẫu số chung của softmax: tăng điểm của người ngoài nhóm thì phần của người trong nhóm bị co lại. Đầu ra 3 của expert số 3 không hề xuất hiện trong phép tính, và nếu nó là 30 thì con số $-0{,}0498$ cũng không đổi. Router biết được "những người đang chọn làm tốt hay chưa", nhưng không biết "người kia có làm tốt hơn không".

Học tăng cường gọi hoàn cảnh này là [bandit](lesson:rl-bandits), như người đứng trước nhiều máy đánh bạc: ta chỉ thấy kết quả của cánh tay đã kéo. Muốn biết các cánh tay khác thì phải kéo thử.

:::far Bạn vừa gặp advantage
Coi $w_i$ là xác suất chọn hành động $i$ và $f_i$ là giá trị của hành động ấy. Khi đó $y=\sum_iw_if_i$ là giá trị trung bình $V$, và $f_i-y$ là $Q-V$, đúng thứ mà [R2](lesson:rl-value) gọi là advantage. Tăng xác suất cho hành động hơn mức chung, giảm cho hành động kém: policy gradient ở chương học tăng cường cũng làm vậy. Khác ở chỗ nơi ấy thường chỉ thử một hành động mỗi lần, nên phải ước lượng từ mẫu. Ở đây mọi expert trong nhóm đều chạy, ta cộng hết được, như F3.10 khuyên.
:::

## MX2.4 | Thêm chút ngẫu nhiên để thử người mới

Trong bài báo năm 2017 đã nhắc ở MX1, Shazeer và cộng sự tìm cách kéo thử: cộng nhiễu Gaussian vào điểm số trước khi lấy top-k, với độ lớn do chính mạng học. Trong ví dụ của ta, expert số 3 kém người đứng thứ hai một đoạn $1{,}3$. Nhiễu $0{,}1$ thì nó không bao giờ lọt vào nhóm. Với nhiễu $0{,}5$, xác suất nó được chọn là khoảng $0{,}035$. Tăng nhiễu lên 1 thì thành $0{,}224$, lên 2 thì thành $0{,}383$. Nhiễu lớn cho nhiều cơ hội thử hơn, đổi lại nhiều token bị gửi nhầm chỗ hơn.

Nhiễu còn gỡ được cái bậc thang ở MX2.2. Không có nhiễu, "được chọn hay không" là một hàm bậc thang. Có nhiễu, *xác suất* được chọn trở thành một đường cong trơn theo điểm số, và lấy đạo hàm được. Loss cân bằng tải trong bài báo năm 2017 dựa vào chính điều này. Nhiều mô hình mới hơn bỏ hẳn nhiễu và tìm cách khác để không expert nào bị bỏ quên, bạn sẽ gặp ở MX3.

## MX2.5 | Người giàu càng giàu

Muốn thấy thiếu thăm dò nguy hiểm tới đâu, ta mô phỏng một cuộc đua giữa hai expert giống hệt nhau. Mỗi token chỉ tới một expert, và ai nhận token thì giỏi lên một chút. Hai bên ngang tài nên đáng lẽ mỗi bên được khoảng một nửa. Khi router quyết định gần như không có nhiễu, phần token của người dẫn đầu lên tới $0{,}995$, tức gần như tất cả. Ai may mắn được chọn trước sẽ giỏi hơn trước, rồi được chọn mãi. Nhiễu 1 kéo con số xuống $0{,}88$, nhiễu 5 còn $0{,}565$.

Hiện tượng ấy gọi là *sụp router*. Cùng vòng xoáy này ở MX1 giúp mỗi chuyên gia tìm được sở trường, vì trách nhiệm được chia cho cả hai người ở mọi điểm. Ở đây người không được chọn chẳng nhận được gì để học. Tham số vẫn chiếm đủ bộ nhớ, nhưng phần lớn không ai dùng tới. Đáng ngại nhất là loss vẫn giảm bình thường, vì vài expert đang làm việc vẫn học tiếp. Bạn chỉ thấy vấn đề khi vẽ số token của từng expert theo thời gian.

[[20 anim]]
% scene=route id=anim-moe-router-gradient-2
[[/]]

## MX2.6 | Hai điểm số sát nhau, một lựa chọn mong manh

Tới giờ ta nói về việc học. Bước chọn cứng còn gây một rắc rối khác ngay cả khi trọng số đứng yên. Giả sử hai expert ở ranh giới top-k hơn nhau $0{,}006$, còn sai số làm tròn khiến hiệu hai điểm dao động cỡ $0{,}01$. Khả năng thứ tự bị đảo là $0{,}274$, hơn một phần tư. Nếu khoảng cách là $0{,}085$ thì khả năng ấy gần như bằng 0. Đảo thứ tự nghĩa là chạy một expert khác, tức một hàm khác hẳn, dù điểm số chỉ lệch rất ít.

Phần lớn token nằm xa ranh giới nên vẫn an toàn. Nhưng một câu có hàng nghìn token, mỗi token đi qua hàng chục lớp, nên chuyện hiếm ở một lần chọn trở thành chuyện thường trên cả câu. [MX5](lesson:moe-rl-replay) cho thấy nó làm hỏng RL ra sao.

## MX2.7 | Bốn câu hỏi khi đọc một lớp MoE

Lần tới khi mở mã nguồn hay bài báo về một mô hình MoE, bạn có thể mang theo bốn câu này:

- Trọng số được chuẩn hóa trong nhóm hay trên mọi expert? Câu trả lời cho biết expert ngoài nhóm có nhận gradient không.
- Có thêm nhiễu không, và nhiễu có tắt khi suy luận không? Nếu tắt, tập expert lúc phục vụ sẽ khác lúc huấn luyện.
- Nếu $k=1$, router lấy gradient từ đâu?
- Có biểu đồ tải theo từng expert *và* từng lớp không? Lấy trung bình qua các lớp có thể che mất một lớp đã sụp.

Còn một kiểu sự cố mà ví dụ của ta không thể hiện. Bài [ST-MoE](https://arxiv.org/abs/2202.08906) mô tả điểm số router lớn dần khiến huấn luyện mất ổn định, và họ phạt độ lớn của logit để kìm lại. Lab dưới đây cũng coi mỗi expert là một hằng số cho dễ tính tay. Vì vậy hãy tin vào chiều hướng của các con số mô phỏng, đừng mang tỉ lệ $0{,}995$ hay $0{,}88$ đi áp cho mô hình thật.

[[27 code]]
.title MX2 · Đạo hàm về router, nhiễu và cuộc đua của hai expert
.prompt Điểm số là $[2;\,1{,}5;\,0{,}2;\,-1]$, đầu ra của các expert là $[1;0;3;-2]$. Hãy tính tay đầu ra của lớp và hai đạo hàm khác 0 khi chuẩn hóa trong top-2. Sau đó đổi điểm số của expert số 3 thành $1{,}45$ và đoán xem nhiễu $0{,}1$ có còn vô ích với nó không.
.explain Đạo hàm được tính bằng cách nhích từng điểm số rồi đo thay đổi, nên khớp với công thức ở mục MX2.2 mà không cần tin vào nó. Xác suất được chọn đo trên 20.000 lần thử. Cuộc đua lấy trung bình 200 lần chạy, mỗi lần 300 token. Mọi con số đều từ ví dụ tự đặt này, không đo trên mô hình thật.
[[/]]

[[28 conceptlab]]
% model=softmax id=clab-moe-router-gradient
.lens Thu hẹp khoảng cách giữa hai điểm số cho tới khi xác suất gần bằng nhau. Ở đó, một chút nhiễu là đủ để đổi người đứng đầu.
[[/]]

[[29 summary]]
.items
- Gradient về router chỉ so các expert đã chạy với nhau. Expert chưa chạy giỏi hay dở, nó không biết.
- Thêm nhiễu vào điểm số cho người mới cơ hội được thử, và biến việc được chọn thành một xác suất trơn.
- Không có thăm dò, người dẫn đầu nhận gần hết token trong khi loss vẫn giảm. Hãy theo dõi tải của từng expert ở từng lớp.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Ta thay hẳn đầu ra của một expert không nằm trong top-k. Loss thay đổi thế nào?
A) Tăng theo xác suất của expert đó
*B) Không đổi
C) Giảm nếu expert mới tốt hơn
D) Đổi dấu gradient của mọi expert
E: Expert ấy không chạy, nên đầu ra của nó không có mặt trong phép tính nào. Loss và gradient đều giữ nguyên.

Q: Với $k=1$ và trọng số chuẩn hóa trong nhóm, gradient về router bằng bao nhiêu?
A) $w(1-w)$
B) Bằng gradient của expert
*C) 0
D) 1
E: Nhóm chỉ có một người nên trọng số luôn bằng 1 và $f-y=0$. Switch nhân với softmax trên mọi expert để tránh ngõ cụt này.

Q: Khi dùng softmax trên mọi expert, expert ngoài nhóm có gradient khác 0. Tín hiệu ấy phản ánh điều gì?
A) Batch có đủ lớn không
*B) Nhóm đang được chọn làm tốt hay chưa
C) Expert ngoài nhóm giỏi hay dở
D) Expert ngoài nhóm cần bao nhiêu token
E: Nó đến từ mẫu số chung của softmax. Đầu ra của expert ngoài nhóm không có trong phép tính, nên tín hiệu không thể nói gì về chất lượng của nó.

Q: Vì sao Shazeer và cộng sự cộng nhiễu vào điểm số trước khi lấy top-k?
*A) Để expert gần ngưỡng có cơ hội được thử
B) Để bỏ được softmax
C) Để giảm số phép tính
D) Để các trọng số cộng lại bằng 1
E: Đó là thăm dò, giống như thử cánh tay khác trong bandit. Nhiễu còn làm xác suất được chọn trở nên trơn theo điểm số.

Q: Loss vẫn giảm. Dấu hiệu nào cho thấy router đã sụp?
*A) Ở một lớp, vài expert nhận gần hết token
B) Learning rate giảm dần
C) Loss dao động theo batch
D) Số token mỗi câu tăng
E: Loss không cho biết bao nhiêu tham số đang nằm không. Phải vẽ tải của từng expert, theo từng lớp.

Q: Hai điểm số ở ranh giới hơn nhau $0{,}006$, sai số cỡ $0{,}01$. Điều gì có thể xảy ra?
A) Gradient đổi dấu ở mọi expert
B) $k$ tự tăng lên
C) Softmax tràn số
*D) Tập expert được chọn bị đảo
E: Trong lab, khả năng đảo khoảng $0{,}27$. Đảo rồi thì token đi qua một hàm khác, và đầu ra có thể khác xa.
[[/]]
