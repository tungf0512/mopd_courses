@lesson em-sentence | EM3 | Từ Hidden States tới Sentence Embeddings: Pooling, Contrastive Loss & Retrieval Metrics
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.formula.p.p.h3.p.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.quiz
@title
Biến cả một câu thành một vector để tìm kiếm
@short
Embedding câu và tìm kiếm
@lede
Bạn gõ một câu hỏi, máy lục trong hàng nghìn tài liệu và đưa ra đúng đoạn cần đọc, dù hai bên gần như không dùng chung từ nào. Muốn vậy, mỗi câu phải trở thành một vector, và khoảng cách giữa các vector phải mang ý nghĩa. Ý nghĩa đó từ đâu ra?
@studio
- Một bạn hỏi: "Hàng trong bảng embedding, hidden state và vector của câu đều dài $D$ số, sao không dùng lẫn cho nhau?" Hãy trả lời bằng một hệ thống tìm kiếm tài liệu cụ thể.
- Che bài lại rồi tự tính: trung bình có mặt nạ của ba vector trong bài, đạo hàm của loss tương phản theo hai điểm số, và ba chỉ số nghịch đảo thứ hạng, recall, hit cho một truy vấn có ba tài liệu đúng.
- Bạn sắp xây kho tài liệu cho một nhóm khác dùng. Viết ra mọi thứ họ phải giữ đúng như bạn (mô hình, tiền tố, lớp, cách gộp, cách chuẩn hóa, cách cắt đoạn) và cách bạn sẽ chấm chất lượng tìm kiếm trên dữ liệu chưa dùng tới.
@body

[[0 meaning]]
.why Mô hình ngôn ngữ cho bạn một vector ở mỗi token, còn tìm kiếm lại cần một vector cho cả câu. Đi từ cái này sang cái kia phải qua nhiều lựa chọn, và chọn lệch một chỗ là kết quả tìm kiếm sai mà không có lỗi nào hiện ra.
.learn
- Gộp các hidden state thành một vector mà không để ô đệm lọt vào.
- Suy gradient của loss tương phản, và nhận ra lúc nào nó phạt nhầm một câu đúng.
- Chứng minh rằng với vector độ dài 1, xếp hạng theo cosine và theo khoảng cách cho cùng một thứ tự.
- Chọn đúng chỉ số để chấm tìm kiếm, và biết chỉ số ấy chưa nói gì về việc tài liệu có đúng sự thật hay không.
.pre EM1 cho gradient "dự đoán trừ nhãn", EM2 cho chuyện loss quyết định ai gần ai và cosine khác tích vô hướng ở đâu. F2 về cross-entropy, B7 về đạo hàm. Khối Transformer chỉ cần hiểu như một chiếc hộp; F7 sẽ mở nó ra.
.next HF7 về đánh giá độc lập, RM3 về hiệu chuẩn. Sau đó hãy đọc mã nguồn của chính mô hình embedding bạn định dùng.
[[/]]

## EM3.1 | Ba loại vector cùng độ dài, ba công việc khác nhau

Trước khi gộp vector, ta cần biết mình đang cầm loại nào. Trong một mô hình ngôn ngữ có ít nhất ba thứ trông giống hệt nhau nếu chỉ nhìn kích thước. Hàng của bảng embedding $E$ đại diện cho một token, bất kể nó đứng ở đâu. Hidden state trong ma trận $H$ đại diện cho một token *trong ngữ cảnh của nó*. Còn vector câu $g(x)$ thì phải đại diện cho cả đoạn văn $x$. Cả ba đều dài $D$ số, nhưng chúng được tạo ra để làm ba việc khác nhau.

Vì thế, nếu bạn lấy một mô hình chỉ được dạy đoán token tiếp theo, gộp bừa các hidden state rồi so cosine, không có gì hứa hẹn rằng hai câu gần nghĩa sẽ nằm gần nhau. Mô hình chưa bao giờ được dạy điều đó, và như EM2 đã cho thấy, vector chỉ gần nhau theo kiểu mà loss đòi hỏi.

Sentence-BERT và SimCSE là hai công trình tiêu biểu đi theo hướng ngược lại: huấn luyện mô hình với chính mục tiêu so sánh câu. Cách gộp của họ gắn với cách huấn luyện của họ, nên đừng bê nguyên sang mô hình khác.

Một hệ thống embedding hoàn chỉnh gồm khá nhiều lựa chọn: cách tách token, khuôn mẫu hoặc tiền tố gắn vào truy vấn và tài liệu, độ dài tối đa và cách cắt đoạn, lấy hidden state ở lớp nào, gộp ra sao, có chuẩn hóa không, và chấm điểm bằng gì.

Truy vấn và tài liệu có thể đi qua cùng một bộ mã hóa hoặc hai bộ khác nhau, miễn là hai bộ được học để khớp với nhau. Đổi mô hình hay chỉ đổi tiền tố mà quên mã hóa lại kho tài liệu thì hai phía không còn nói cùng một ngôn ngữ. Chương trình vẫn chạy, chỉ có kết quả là tệ đi.

[[4 anim]]
% scene=contrast id=anim-em-sentence-1
.lens Hạ temperature rồi xem lực đẩy dồn dần vào câu sai nằm gần truy vấn nhất.
[[/]]

[[5 conceptlab]]
% model=projection id=em-sentence-lab-1
.lens Xoay vector so với không gian con cố định. Phần nào của nó được giữ lại sau phép chiếu, phần nào bị bỏ mất?
[[/]]

## EM3.2 | Gộp nhiều vector thành một, và đừng để ô đệm chen vào

Cách gộp quen thuộc nhất là lấy trung bình. Rắc rối nằm ở chỗ các câu trong một batch dài ngắn khác nhau, nên câu ngắn được độn thêm token đệm (PAD) cho đủ chiều dài. Những ô đó không thuộc về câu và phải bị loại ra. Ta đánh dấu $m_t=1$ cho vị trí được gộp, $m_t=0$ cho vị trí bỏ qua, rồi tính

$$g=\frac{\sum_t m_t h_t}{\sum_t m_t}$$

Thử với ba vector $[2;0]$, $[0;2]$ và một ô đệm $[100;100]$, mặt nạ $[1;1;0]$. Trung bình có mặt nạ là $[1;1]$. Nếu quên mặt nạ và chia cho cả ba, bạn được $[34;34]$. Trong ví dụ này hai kết quả tình cờ cùng hướng nên cosine không đổi, chỉ độ dài khác. Nhưng thay ô đệm bằng một vector lệch hướng thì thứ hạng tìm kiếm cũng đổi theo.

Bạn có thể nghĩ: "embedding của PAD bằng 0 mà, cộng vào có sao đâu?" Nó bằng 0 ở đầu vào thì có thể, nhưng sau nhiều lớp Transformer, hidden state tại ô đệm không còn lý do gì để bằng 0.

Hai chi tiết nhỏ dễ vấp. Nếu mặt nạ toàn số 0 thì mẫu số bằng 0, nên bạn phải quyết định trước sẽ xử lý câu rỗng thế nào. Và mặt nạ để gộp khác với mặt nạ loss trong SFT: khi huấn luyện chat, ta thường chỉ chấm phần trợ lý trả lời, còn vector câu có thể cần toàn bộ văn bản.

Lấy trung bình cũng không phải cách duy nhất. Có mô hình dùng token CLS, có mô hình dùng token cuối. Với mô hình nhân quả, token cuối đã đọc cả câu, trong khi lấy trung bình lại trộn các vector mới chỉ đọc được một phần đầu câu. Với mô hình hai chiều, mọi token đều đã thấy cả câu. Cách nào tốt là do cách mô hình được huấn luyện, nên hãy đọc tài liệu đi kèm trước khi chọn.

## EM3.3 | Dạy cho hai câu hợp nhau nằm gần nhau

Gộp xong mới có một vector, chưa có gì bảo đảm vector ấy dùng được để so câu. Phần đó do huấn luyện lo. Hãy hình dung một trò chơi: đưa cho mô hình một truy vấn $x_i$ và một danh sách ứng viên, trong đó có đúng một câu ghép cặp với nó, gọi là $x_i^+$. Nhiệm vụ là chọn trúng câu ấy. Các ứng viên còn lại thường là câu ghép cặp của những truy vấn khác trong batch, nên ta có sẵn câu sai mà không phải đi tìm.

Gọi $s$ là điểm giống nhau giữa hai vector (thường là cosine) và $\tau>0$ là temperature. Ta cho các điểm số qua softmax rồi lấy cross-entropy với đáp án là câu ghép cặp:

[[12 formula]]
% công thức (giữ nguyên): \ell_i=-\log\frac{\exp(s(g_i,g_i^+)/\tau)}{\sum_j\exp(s(g_i,g_j^+)/\tau)}
.cap Tử số là điểm của câu đúng, mẫu số cộng điểm của mọi ứng viên trong batch. Loss nhỏ khi câu đúng nổi bật hẳn lên.
[[/]]

:::slow Batch có ba cặp thì softmax chạy trên cái gì?
Gọi ba truy vấn là $x_1,x_2,x_3$ và ba câu ghép cặp là $x_1^+,x_2^+,x_3^+$. Chấm điểm mọi truy vấn với mọi câu, bạn được bảng $3\times3$. Mỗi hàng là một câu trắc nghiệm của một truy vấn: ở hàng 1, đáp án đúng là cột 1, còn $x_2^+$ và $x_3^+$ làm phương án sai. Softmax chạy dọc theo từng hàng, và đáp án đúng luôn nằm trên đường chéo. Vì vậy ba cặp đúng tự sinh ra sáu cặp sai mà không ai phải gán nhãn.
:::

Đây vẫn là bài toán đoán token ở EM1, chỉ khác là "từ điển" bây giờ gồm các câu trong batch. Vì thế đạo hàm theo điểm số $s_j$ vẫn là dự đoán trừ nhãn, chia thêm cho $\tau$ do điểm đã bị chia cho $\tau$ trước khi vào softmax: $(p_j-\mathbf 1[j=i])/\tau$, trong đó $p_j$ là xác suất softmax của ứng viên $j$.

Lấy một câu đúng có điểm 1, một câu sai có điểm 0 và $\tau=1$. Loss là $\log(1+e^{-1})\approx0{,}3133$, đạo hàm khoảng $[-0{,}2689;\,+0{,}2689]$. Đi ngược gradient thì điểm câu đúng tăng, điểm câu sai giảm, đúng như ta muốn. Từ điểm số, gradient còn phải đi qua phép chuẩn hóa cosine và cả bộ mã hóa mới tới tham số.

Xác suất $p_j$ ở đây chỉ trả lời câu hỏi "trong nhóm ứng viên này, câu nào ghép cặp với truy vấn". Đổi nhóm ứng viên là con số đổi, nên đừng đọc nó như xác suất tài liệu liên quan trên cả kho.

Cặp đúng lấy ở đâu? SimCSE bản không giám sát có một mẹo gọn: cho cùng một câu chạy qua mô hình hai lần với hai mặt nạ dropout khác nhau, rồi coi hai vector thu được là một cặp. Bản có giám sát thì dựng cặp từ nhãn.

Phía câu sai cũng có cái bẫy. Một câu lấy từ batch có thể là bản trùng, hoặc là một cách diễn đạt khác cũng đúng. Loss không biết điều đó và vẫn đẩy nó ra xa. Ta sẽ tính thử mức rủi ro này ở mục EM3.7.

:::far Chỉ còn hai ứng viên thì thành bài toán chọn câu thắng
Với một câu đúng, một câu sai và $\tau=1$, loss ở trên rút gọn thành $-\log\sigma(s_+-s_-)$: chỉ hiệu hai điểm số có tác dụng. Đó đúng là loss Bradley–Terry mà HF2 dùng để dạy reward model từ các cặp "câu này hơn câu kia", và DPO ở DP1 cũng đi tới dạng ấy. Con số $0{,}3133$ vừa tính vì thế cũng là loss của một reward model đang chấm câu thắng hơn câu thua đúng 1 điểm.
:::

## EM3.4 | Giống nhau, liên quan và đúng sự thật

"Tôi thích phim này" và "Tôi ghét phim này" có giống nhau không? Cùng chủ đề, gần như cùng từ vựng, nghĩa thì ngược hẳn. Câu trả lời phụ thuộc vào kiểu giống nhau bạn cần: cùng chủ đề, cùng nghĩa, câu này suy ra câu kia, hay tài liệu trả lời được truy vấn. Mỗi kiểu cho một thứ tự xếp hạng khác. Và dù tài liệu có điểm cao nhất, nó vẫn có thể lỗi thời hoặc sai. Nếu dùng embedding để tìm tài liệu cho mô hình trả lời (RAG), bạn cần chấm riêng hai việc: tìm có trúng không, và câu trả lời cuối có đúng không.

Còn chuyện chọn thước đo, vốn làm EM2 đau đầu vì tích vô hướng và cosine cho hai láng giềng khác nhau, thì ở đây gỡ được. Sau khi chia mỗi vector khác 0 cho độ dài của nó, cosine chính là tích vô hướng. Bình phương khoảng cách giữa hai vector đơn vị $a,b$ là

$$\|a-b\|^2=\|a\|^2+\|b\|^2-2\,a\cdot b=2-2\cos(a,b)$$

Khoảng cách nhỏ nhất ứng với cosine lớn nhất, nên xếp theo cách nào cũng ra cùng thứ tự khi tìm chính xác trên cùng một tập. Nếu bạn quên chuẩn hóa, điều này không còn đúng. Tìm kiếm gần đúng, nén vector hay các điểm bằng nhau cũng có thể làm thứ tự xê dịch.

Còn chuyện chỉ thay bộ mã hóa ở một phía? Lấy truy vấn $[1;0]$ và tài liệu $[1;0]$, cosine bằng 1. Giờ xoay toàn bộ kho tài liệu đi 90 độ. Độ giống nhau giữa các tài liệu với nhau vẫn y nguyên, nhưng cosine giữa truy vấn và tài liệu kia tụt xuống 0. Một mô hình mới có thể tạo ra không gian "xoay" như thế so với mô hình cũ. Bởi vậy khi đổi mô hình, cách gộp hay lớp chiếu, bạn thường phải mã hóa lại cả kho.

## EM3.5 | Chấm điểm một hệ thống tìm kiếm

Giả sử có một truy vấn với ba tài liệu đúng, và hệ thống lấy được một trong số đó ở hai vị trí đầu. Kết quả ấy tốt hay tệ? Tùy bạn hỏi câu nào:

- *Hit@k* hỏi trong $k$ kết quả đầu có ít nhất một tài liệu đúng không. Ở đây hit@2 bằng 1.
- *Recall@k* hỏi đã lấy được bao nhiêu phần trong tổng số tài liệu đúng. Ở đây recall@2 bằng $1/3$, và mẫu số là 3 chứ không phải 2.
- *Nghịch đảo thứ hạng* là 1 chia cho vị trí của tài liệu đúng đầu tiên. Lấy trung bình qua các truy vấn, ta có MRR.

MRR chỉ quan tâm tới tài liệu đúng đầu tiên, nên nó hợp khi người dùng cần một câu trả lời. Nếu họ cần gom đủ mọi tài liệu, hãy nhìn recall. Còn điểm Spearman trên bộ STS thì đo việc khác: mô hình xếp mức giống nhau của các cặp câu có hợp với người chấm không.

Con số chỉ có nghĩa khi đi kèm kho tài liệu và cách chia dữ liệu. Thay kho hay đổi cách cắt đoạn là bạn đã đổi bài thi. Hãy chia tập theo nhóm truy vấn và nhóm tài liệu để bản trùng không lọt sang tập kiểm tra, rồi báo riêng theo ngôn ngữ, lĩnh vực và độ dài. Nếu bạn đi tìm các câu sai khó để huấn luyện thêm, đừng lấy chúng từ tập dùng để báo cáo cuối cùng.

## EM3.6 | Tự tính trên dữ liệu tí hon

Bốn phép tính của bài nằm gọn trong lab dưới đây: gộp có mặt nạ, quan hệ giữa khoảng cách và cosine, gradient tương phản, và các chỉ số tìm kiếm. Mọi vector đều cho sẵn để bạn kiểm tra được từng con số bằng tay.

Sau khi tính xong, hãy thử hai việc. Thứ nhất, tìm một ô đệm khiến việc quên mặt nạ làm đổi hẳn thứ tự tìm kiếm. Thứ hai, viết phiếu mô tả cho một hệ thống embedding: phiên bản mô hình và bộ tách token, tiền tố hai phía, lớp và cách gộp, chuẩn hóa và loại chỉ mục, cách tạo cặp đúng và câu sai, kho tài liệu và cách cắt đoạn, chỉ số trên tập giữ lại. Người khác cầm phiếu này phải dựng lại được đúng hệ thống của bạn.

[[24 code]]
.title EM3 · Gộp, so sánh và chấm tìm kiếm bằng tay
.prompt Tính trước trên giấy: trung bình có mặt nạ của ba vector trong bài, loss và đạo hàm khi hai điểm số là 1 và 0, rồi recall@2 của truy vấn có ba tài liệu đúng. Sau đó đổi ô đệm thành một vector lệch hướng và đoán xem kết quả nào không bị ảnh hưởng.
.explain Dòng thứ hai in ra hai số bằng nhau (khoảng 0,5858) theo hai cách tính khác nhau: khoảng cách trực tiếp và $2-2\cos$. Ở phần tìm kiếm, tài liệu đúng đầu tiên nằm ở vị trí thứ hai, nên nghịch đảo thứ hạng là $1/2$ và recall@2 là $1/3$. Các vector đều do ta đặt sẵn, nên những con số này kiểm tra công thức chứ không đánh giá mô hình nào.
[[/]]

## EM3.7 | Khi batch chứa một câu đúng thứ hai

Quay lại rủi ro đã nhắc ở EM3.3. Trong học tương phản, mọi câu khác trong batch đều bị coi là sai. Giả sử với mỗi truy vấn, một câu lấy ngẫu nhiên có 1% khả năng cũng là câu trả lời đúng. Nghe rất nhỏ. Nhưng batch 128 câu có tới 127 câu bị coi là sai. Nếu coi các câu độc lập, xác suất để cả 127 câu đều sai thật là $0{,}99^{127}$, nên xác suất để ít nhất một câu trong đó thật ra đúng là

$$1-0{,}99^{127}\approx0{,}72$$

Ta gọi chúng là *mẫu âm giả*. Batch lớn làm bài toán khó hơn và thường có ích, nhưng số mẫu âm giả cũng tăng theo. Với 1024 câu, gần như truy vấn nào cũng dính, trung bình khoảng mười câu, và mô hình bị phạt vì đã xếp một câu đúng lên cao.

Phạt nặng tới đâu là do temperature. Lấy hai câu sai có cosine hơn nhau 0,1. Ở $\tau=1$, tỉ lệ trọng số giữa chúng là $e^{0{,}1}\approx1{,}1$, gần như chia đều. Ở $\tau=0{,}05$, tỉ lệ thành $e^{2}\approx7{,}4$. Temperature thấp dồn gần hết lực vào câu sai giống truy vấn nhất, mà đó lại chính là câu dễ là âm giả nhất. Trước khi hạ $\tau$ hoặc tăng batch, hãy đọc 50 câu sai có điểm cao nhất và đếm xem bao nhiêu câu thật ra đúng.

[[29 summary]]
.items
- Hidden state gộp từ một mô hình ngôn ngữ chưa chắc dùng được để tìm kiếm. Vector câu cần được học với chính mục tiêu so sánh câu, và phải gộp đúng các vị trí thật.
- Loss tương phản dạy mô hình chọn câu ghép cặp trong nhóm ứng viên của batch. Câu đúng nằm lẫn trong nhóm sẽ bị phạt oan, và temperature thấp làm mức phạt nặng hơn.
- Truy vấn và kho tài liệu phải dùng chung mô hình, tiền tố, cách gộp và cách chuẩn hóa. Điểm tìm kiếm cao cho biết tài liệu hợp với truy vấn, chưa cho biết tài liệu nói đúng.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Ba vector $[2;0]$, $[0;2]$, $[100;100]$ có mặt nạ $[1;1;0]$. Trung bình có mặt nạ là gì?
A) $[34;34]$
B) $[2;2]$
*C) $[1;1]$
D) $[0;0]$
E: Chỉ cộng hai vector thật được $[2;2]$, rồi chia cho 2 vị trí hợp lệ. Nếu chia cho cả ba ô và cộng luôn ô đệm, bạn sẽ ra $[34;34]$.

Q: Với hai vector có độ dài 1, bình phương khoảng cách giữa chúng bằng bao nhiêu?
A) $\cos$
B) $2+2\cos$
C) Luôn bằng 1
*D) $2-2\cos$
E: Khai triển $\|a-b\|^2$ được $1+1-2\cos$. Cosine càng lớn thì khoảng cách càng nhỏ, nên hai cách xếp hạng cho cùng thứ tự.

Q: Một truy vấn có ba tài liệu đúng, hai kết quả đầu trúng được một. Recall@2 và hit@2 là bao nhiêu?
*A) $1/3$ và 1
B) $1/2$ và $1/2$
C) 1 và 1
D) $1/3$ và $1/3$
E: Recall chia cho tổng số tài liệu đúng là 3. Hit chỉ hỏi có trúng ít nhất một hay không, nên bằng 1.

Q: Bạn dùng các câu khác trong batch làm câu sai. Nên kiểm tra điều gì?
A) Không cần kiểm tra, câu khác cặp chắc chắn không liên quan
*B) Có câu trùng hoặc câu cũng đúng bị coi là sai không
C) Chỉ cần kiểm tra batch có chia hết cho số GPU không
D) Chỉ cần tăng learning rate theo cỡ batch
E: Loss đẩy mọi câu khác cặp ra xa, kể cả câu thật ra đúng. Cách chọn câu sai vì thế là một phần của mục tiêu huấn luyện.

Q: Hạ temperature từ 1 xuống 0,05 ảnh hưởng tới mẫu âm giả thế nào?
A) Bỏ qua chúng
*B) Phạt chúng mạnh hơn, vì chúng thường giống truy vấn nhất
C) Không ảnh hưởng gì
D) Biến chúng thành mẫu dương
E: Chênh lệch cosine 0,1 trở thành tỉ lệ trọng số $e^2\approx7{,}4$, nên lực dồn vào câu giống nhất.
[[/]]
