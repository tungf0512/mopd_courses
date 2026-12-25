@lesson em-lookup | EM1 | Embedding từ Lookup tới Gradient: Scatter-Add, Tying, Padding & Vocabulary Changes
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.p.quiz
@title
Bảng embedding: tra cứu, gradient và khi từ điển thay đổi
@short
Bảng embedding và gradient
@lede
Trong bảng embedding, token nào không có mặt trong batch thì hàng của nó có đứng yên không? Nghe thì hiển nhiên là có. Nhưng với nhiều mô hình ngôn ngữ, câu trả lời lại là không.
@studio
- Lấy một token hiếm, không có trong batch hiện tại. Kể cho một bạn nghe hàng của nó có thể nhận gradient từ đâu, khi bảng đầu vào và lớp đầu ra dùng chung và khi chúng tách riêng.
- Tự suy gradient cho bảng tra cứu và cho lớp đầu ra. Kiểm tra bằng ba phép tính: một ID lặp hai lần, đổi chỗ các ID, và thêm một token vào softmax đang có ba logit bằng 0.
- Bạn cần thêm 50 token mới vào một mô hình đã huấn luyện. Lập kế hoạch: khởi tạo hàng mới thế nào, phần nào được học, lưu những file gì, và kiểm tra ra sao để chắc rằng mỗi ID vẫn trỏ đúng hàng?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Bảng embedding nhìn rất đơn giản: thấy ID thì lấy hàng. Nhưng gradient quay về bảng theo nhiều đường, và không lần đủ các đường ấy thì dễ hiểu sai hàng nào đang học, hàng nào đứng yên. Bài này cũng chuẩn bị cho bạn khi phải thêm token vào mô hình có sẵn.
.learn
- Viết phép tra bảng thành phép nhân với ma trận one-hot, từ đó suy ra vì sao ID lặp thì cộng gradient.
- Suy gradient của lớp đầu ra và thấy vì sao gần như hàng nào cũng nhận tín hiệu.
- Phân biệt dùng chung bảng, bỏ qua token đệm, đóng băng tham số và tác động của optimizer.
- Tính được điều gì xảy ra khi đổi chỗ ID hoặc thêm token, và biết phải lưu gì trong checkpoint.
.pre B2 cho bảng embedding, B1 cho phép nhân ma trận, B7 cho quy tắc chuỗi, F2 cho softmax và cross-entropy. TK1 và TK2 cho biết các ID từ đâu mà có.
.next EM2 hỏi embedding học được hình học gì từ mục tiêu huấn luyện. SF4 về checkpoint của adapter, KD4 về việc khớp token giữa teacher và student.
[[/]]

## EM1.1 | Tra bảng cũng là một phép nhân ma trận

[B2](lesson:b-token) đã giới thiệu bảng $E$ có $V$ hàng, $D$ cột. Đưa vào dãy ID $i_1,\dots,i_T$, ta lấy ra các hàng tương ứng và xếp thành ma trận $X$ có kích thước $T\times D$. Hàng thứ $t$ của $X$ là hàng $i_t$ của $E$.

ID ở đây chỉ là tên gọi. ID 11 không gần nghĩa với ID 12 hơn là với ID 900, giống như hai học sinh có số báo danh liền nhau chưa chắc đã quen nhau.

Để tính gradient, ta viết lại phép tra bảng cho giống đại số tuyến tính:

$$X=OE$$

Mỗi hàng của $O$ là một vector one-hot: toàn số 0, riêng cột $i_t$ bằng 1. Nhân với $E$, nó chọn đúng hàng cần lấy. Máy không bao giờ thật sự tạo ma trận $O$ to như vậy, nhưng cách viết này giúp ta suy gradient ở mục sau.

Lúc mới khởi tạo ngẫu nhiên, các hàng của $E$ chưa có nghĩa gì. Bạn có thể cho chúng học, giữ cố định, hoặc chép từ mô hình khác, miễn là hàng nào ứng với token nào vẫn khớp. Và nhớ rằng hàng trong bảng, trạng thái ẩn theo ngữ cảnh và vector của cả câu là ba thứ khác nhau, dù có thể cùng dài $D$.

[[5 anim]]
% scene=contrast id=anim-em-lookup-1
.lens Mỗi chấm là vector của một câu trong một mục tiêu so sánh. Hãy để ý lực đẩy không đều: gradient tới mỗi vector mạnh hay yếu tùy vị trí của nó.
[[/]]

[[6 conceptlab]]
% model=projection id=em-lookup-lab-1
.lens Tích vô hướng của một vector dài 1 với trục ngang chính là $\cos\theta$. Lớp đầu ra ở mục EM1.3 chấm điểm bằng đúng phép này, nên hãy xem ở góc nào điểm bằng 0.
[[/]]

## EM1.2 | Một ID xuất hiện hai lần thì sao?

Giả sử câu có hai token giống nhau, cùng ID 2. Ở lượt lan truyền ngược, vị trí thứ nhất gửi về $[1;\,0]$, vị trí thứ hai gửi về $[0;\,2]$. Hàng số 2 nên nhận cái nào?

Cả hai, cộng lại: $[1;\,2]$. Lý do nằm ngay trong $X=OE$. Gọi $G$ là gradient theo $X$, mỗi hàng là tín hiệu gửi về một vị trí. Quy tắc của lớp tuyến tính cho gradient theo $E$ là $O^\top G$. Cột $j$ của $O$ có số 1 ở đúng những vị trí mang ID $j$, nên hàng $j$ của $O^\top G$ là tổng các hàng $G$ tại những vị trí ấy.

[[9 formula]]
% công thức (giữ nguyên): \frac{\partial L}{\partial E_j}=\sum_{t:i_t=j}G_t
.cap Hàng $j$ nhận tổng gradient của mọi vị trí $t$ mang ID $j$. Không có vị trí nào thì tổng bằng 0.
[[/]]

Đây vẫn là quy tắc cộng mọi nhánh ở BP1: một hàng được dùng ở hai chỗ thì nhận gradient từ cả hai. Phép gom này gọi là *scatter-add*. Khi tự cài, lỗi hay gặp là ghi đè thay vì cộng, khiến lần xuất hiện sau xóa mất lần trước. Cũng không có chuyện tự chia cho số lần xuất hiện, trừ khi bạn chủ động chọn như vậy.

Xét riêng đường tra bảng, hàng nào không xuất hiện thì gradient bằng 0. Thư viện còn thêm vài tùy chọn có thể làm khác đi. Trong PyTorch, `padding_idx` bỏ phần gradient của token đệm đi qua phép tra bảng, còn `max_norm` có thể sửa thẳng trọng số ngay trong lượt tiến. Những tùy chọn ấy là hành vi của thư viện, không thuộc công thức trên.

## EM1.3 | Lớp đầu ra: gần như hàng nào cũng nhận gradient

Ở đầu kia của mô hình có một bảng nữa, ta gọi là $U$, cũng $V$ hàng, $D$ cột. Từ trạng thái ẩn $h$, nó chấm điểm cho từng token: $z_j=U_j\cdot h+b_j$. Softmax biến các điểm này thành xác suất $p_j$, và cross-entropy so với token đúng $k$.

Gradient về hàng $U_j$ đi qua hai chặng. Từ loss về điểm $z_j$, ta có hệ số "dự đoán trừ nhãn" ở IT3, tức $p_j-\mathbf 1[j=k]$, trong đó $\mathbf 1[j=k]$ bằng 1 ở token đúng và bằng 0 ở các token khác. Từ $z_j$ về $U_j$ thì nhân thêm $h$, vì $z_j=U_j\cdot h+b_j$. Ghép lại:

$$\frac{\partial L}{\partial U_j}=\left(p_j-\mathbf 1[j=k]\right)h$$

Gradient descent đi ngược dấu, nên token đúng được kéo về phía $h$, còn mọi token khác bị đẩy ra xa theo đúng xác suất mô hình đang gán cho nó. Softmax chấm cả từ điển và logit hữu hạn thì $p_j$ luôn dương, nên *mọi* hàng đều có phần, kể cả token không xuất hiện ở đâu trong câu.

Thử với $V=3$, $h=[1;\,2]$, ba logit đều bằng 0 và token đúng là ID 1. Ba xác suất đều là $1/3$, nên gradient của ba hàng lần lượt là:

- ID 0: $[1/3;\ 2/3]$
- ID 1: $[-2/3;\ -4/3]$
- ID 2: $[1/3;\ 2/3]$

Cộng ba hàng lại được 0, vì tổng của $p_j-\mathbf 1[j=k]$ luôn bằng 0. Còn trọng số cuối cùng đổi bao nhiêu thì tùy optimizer.

:::slow Token chẳng liên quan gì, sao cũng bị sửa?
Hình dung xác suất là một chiếc bánh chia cho cả từ điển. Trong ví dụ trên, ba token mỗi bên giữ $1/3$ chiếc. Loss muốn phần của ID 1 to lên, mà chiếc bánh không to thêm, nên phần ấy phải lấy từ ID 0 và ID 2. Hai token này chẳng làm gì sai, chúng chỉ đang giữ một phần bánh. Ai giữ nhiều thì bị lấy nhiều: đó là lý do hệ số của token sai đúng bằng $p_j$.
:::

Một ghi chú về kích thước trước khi viết mã: nếu trạng thái ẩn xếp theo hàng trong ma trận $H$, công thức thành $HU^\top+b$. TF1 viết ma trận này theo dạng $D\times V$, tức là chuyển vị của $U$ ở đây.

:::far Đổi nhãn là đổi từ SFT sang distillation
Trong hệ số $p_j-\mathbf 1[j=k]$, nhãn dồn hết vào một token. Đó đúng là gradient của SFT mà SF1 sẽ suy ra. Ở KD1, nhãn là cả phân phối của teacher, và hệ số thành xác suất của student trừ xác suất của teacher. Khi ấy một token không được chọn vẫn có thể được kéo lại gần $h$, nếu teacher cho nó xác suất cao hơn student đang cho. Công thức chỉ thay đúng một số hạng.
:::

## EM1.4 | Dùng chung một bảng: hai đường gradient cộng lại

Bảng vào chỉ sửa vài hàng, bảng ra sửa mọi hàng. Nhiều mô hình lại cho $U$ và $E$ là cùng một bảng (weight tying); [TF1](lesson:tf-architectures) sẽ nhắc lại cách làm này. Lúc này một hàng nhận gradient từ cả hai đường: đường tra bảng nếu token có trong đầu vào, và đường đầu ra với mọi token. Đó là câu trả lời cho câu hỏi mở bài. **Token vắng mặt trong batch vẫn có thể bị cập nhật**, vì softmax đã chấm nó.

"Dùng chung" phải hiểu theo nghĩa đen là một tham số duy nhất. Hai bảng riêng tình cờ có số giống nhau thì chưa phải. Khi lưu, nạp hay sửa kiến trúc, hãy kiểm tra liên kết này còn không.

Token đệm là chỗ hay hiểu sai nhất. Bạn đặt `padding_idx` và yên tâm rằng hàng của nó đứng yên. Nhưng tùy chọn ấy chỉ chặn đường tra bảng. Nếu token đệm vẫn nằm trong softmax, hàng của nó vẫn nhận gradient từ đầu ra. Thậm chí khi gradient bằng 0, weight decay hay momentum còn dư từ các bước trước vẫn có thể làm nó dịch đi. Vì thế ba việc sau phải quyết định riêng: đóng băng tham số, bỏ qua token đệm ở đầu vào, và loại token khỏi đầu ra.

## EM1.5 | Đổi số báo danh: khi nào vô hại?

Nếu ID chỉ là tên, đổi tên phải không ảnh hưởng gì. Đúng vậy, với điều kiện đổi *đồng loạt*: các hàng của $E$, các hàng và bias của lớp đầu ra, nhãn, token đặc biệt, và cả bảng mã hóa của tokenizer. Làm đủ thì mô hình viết ra văn bản với đúng phân phối cũ. Quên một chỗ, chẳng hạn quên nhãn, là bạn có một mô hình khác.

Chuyện khác hẳn khi quy tắc cắt thay đổi. Trước đây "abcd" thành $[\text{ab},\text{cd}]$, giờ thành $[\text{a},\text{bcd}]$. Không có cách đánh số lại nào biến cái này thành cái kia, vì các bước dự đoán đã khác. Do đó KL hay tỉ số xác suất theo từng token giữa hai mô hình như vậy không so trực tiếp được.

Vẫn còn đường khác: cho teacher viết ra văn bản, rồi student cắt lại theo cách của mình và học. Chỉ là tín hiệu lúc này nghèo hơn, không còn phân phối đầy đủ ở từng bước. B2 và KD4 nói thêm về chuyện này.

## EM1.6 | Thêm một token là đã đổi mô hình

Lấy ba token có logit đều bằng 0, mỗi token được xác suất $1/3$. Giờ thêm token thứ tư, logit cũng bằng 0, không đụng gì tới ba hàng cũ. Mỗi token cũ tụt xuống $1/4$.

Chưa ai dùng token mới lần nào mà mô hình đã hành xử khác, vì mẫu số của softmax có thêm một số hạng. Vậy nên khi mở rộng từ điển, hãy quyết định cùng lúc: khởi tạo hàng mới ra sao, hai bảng có dùng chung không, bias bao nhiêu, và những phần nào được huấn luyện tiếp.

Phần lưu trữ cũng dễ vấp. Kích thước của mô hình và tokenizer phải khớp. Nếu bạn dùng adapter, tức phần trọng số nhỏ gắn thêm khi tinh chỉnh, có thể file adapter không chứa bảng embedding mới. Nạp không báo lỗi chưa có nghĩa là hàng nào vào đúng chỗ hàng nấy. Hàm đổi kích thước trong thư viện cũng tự chọn cách khởi tạo, và cách ấy có thể khác giữa các phiên bản. [SF4](lesson:sft-adapters) nói thêm về việc ghi lại nguồn gốc checkpoint.

## EM1.7 | Bảng này tốn bao nhiêu?

Một bảng có $V\times D$ tham số, và nếu lớp đầu ra tách riêng thì tính hai lần. Tra bảng thì rẻ: mỗi token chỉ lấy một hàng dài $D$. Lớp đầu ra mới đắt, vì tại mỗi vị trí được chấm nó phải nhân với cả $V$ hàng. Bởi vậy khi tăng từ điển để chuỗi ngắn lại, đừng chỉ nhìn phép tra bảng rồi kết luận mô hình sẽ nhanh hơn.

Khởi tạo cũng cần để ý. Lúc chưa học gì, ta mong mô hình đoán đều, mỗi token được $1/V$, tức loss khoảng $-\ln(1/V)=\ln V$. Cách khởi tạo mặc định của một lớp embedding đứng riêng có thể cho số khá lớn. Nếu bảng ấy dùng chung với lớp đầu ra, logit ban đầu lớn theo và loss lệch xa mốc này. TF1 và N5 có ví dụ cụ thể. Và nếu mô hình đã huấn luyện rồi, tạo lại bảng là mất những gì nó đã học, dù kích thước vẫn y nguyên.

## EM1.8 | Lần theo gradient trong lab

Lab tính tay bốn việc của bài: cộng gradient khi ID lặp, gradient của lớp đầu ra, đổi chỗ ID và thêm token. Mọi thứ là số học trên vài danh sách nhỏ, không có mô hình nào được huấn luyện.

Làm xong, hãy thử vẽ sơ đồ cho một mô hình bạn đang dùng: mỗi ID ứng với mảnh chữ nào và hàng nào, bảng có dùng chung không, gradient về theo những đường nào, token đệm bị chặn ở đâu. Rồi chỉ ra một hàng không có trong đầu vào mà vẫn đang học.

[[29 code]]
.title EM1 · Cộng gradient, lớp đầu ra và thêm token
.prompt Dự đoán trước ba kết quả: gradient của hàng 2 khi ID 2 xuất hiện hai lần, gradient ba hàng của lớp đầu ra với $h=[1;\,2]$, và xác suất của token cũ sau khi thêm một token. Rồi đổi token đúng từ ID 1 sang ID 0 và đoán lại.
.explain Hàng 2 nhận $[1;\,2]$, hai hàng kia bằng 0. Ở lớp đầu ra thì cả ba hàng đều có gradient, chỉ hàng của token đúng mang dấu âm. Đổi chỗ ID mà đổi cả bảng lẫn cách mã hóa thì tra ra vẫn y như cũ. Thêm token có logit 0 làm xác suất cũ giảm từ $1/3$ xuống $1/4$.
[[/]]

[[30 summary]]
.items
- ID lặp lại thì gradient cộng dồn về cùng một hàng. Bản thân số ID không cho biết hai token gần hay xa nghĩa.
- Khi bảng dùng chung với lớp đầu ra, token vắng mặt trong đầu vào vẫn có thể bị cập nhật. Đặt `padding_idx` hay có gradient bằng 0 chưa chắc giữ được một hàng đứng yên.
- Thêm một token vào đầu ra là thêm một số hạng vào mẫu số softmax, nên xác suất của mọi token cũ thay đổi dù trọng số cũ còn nguyên.
[[/]]

[[31 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Quy tắc "dùng nhiều lần thì cộng gradient" đúng cho mọi tham số dùng chung, và [BP2](lesson:bp-tensor) đã suy ra nó ở dạng tổng quát. Còn chuyện gradient bằng 0, không có gradient và optimizer bỏ qua tham số khác nhau thế nào, bạn xem lại ở [OP2](lesson:opt-adaptive) và [BP3](lesson:bp-autograd).

[[33 quiz]]
.qs
Q: ID 2 xuất hiện ở hai vị trí, gradient gửi về là $[1;\,0]$ và $[0;\,2]$. Hàng 2 của bảng tra cứu nhận gradient nào?
*A) $[1;\,2]$
B) $[0;\,2]$
C) $[0;\,0]$
D) $[0{,}5;\,1]$
E: Các vị trí cùng ID được cộng lại. Đáp án ‹B› là lỗi ghi đè. Đáp án ‹D› chỉ đúng khi bạn chủ động chia cho số lần xuất hiện.

Q: Bảng embedding dùng chung với lớp đầu ra. Token không có trong đầu vào thì hàng của nó có thể nhận gradient không?
A) Không bao giờ
*B) Có, vì softmax ở đầu ra chấm mọi token
C) Chỉ khi ID là số âm
D) Chỉ khi vừa mở rộng từ điển
E: Tra bảng chỉ là một trong hai đường. Đường đầu ra gán xác suất cho cả từ điển, nên hàng nào cũng có phần gradient.

Q: Ba logit đều bằng 0. Thêm một token thứ tư cũng có logit 0. Xác suất của mỗi token cũ thay đổi thế nào?
A) Vẫn là $1/3$
B) Thành $1$
*C) Từ $1/3$ xuống $1/4$
D) Thành $0$
E: Logit cũ không đổi, nhưng mẫu số của softmax tăng từ 3 lên 4 số hạng bằng nhau.

Q: Bạn đánh số lại toàn bộ ID mà vẫn muốn mô hình viết ra văn bản với đúng phân phối cũ. Cần làm gì?
A) Chỉ đổi thứ tự các hàng embedding
B) Chỉ đổi nhãn
C) Không thể làm được
*D) Đổi đồng loạt mọi nơi có dùng ID
E: Bộ mã hóa, bảng đầu vào, lớp đầu ra, nhãn và token đặc biệt phải theo cùng một cách đánh số. Nếu quy tắc cắt câu thay đổi thì đánh số lại không cứu được.
[[/]]
