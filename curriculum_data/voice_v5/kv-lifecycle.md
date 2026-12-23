@lesson kv-lifecycle | KV1 | KV Cache từ Causal Invariance: Prefill, Decode, Chunks & Logit Shift
@sig frameworkmap.meaning.h3.p.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Vòng đời của KV cache: từ prompt tới từng token mới
@short
KV cache: prefill, decode, chia khúc
@lede
Vì sao ta được phép giữ lại kết quả của các token cũ? Và khi mô hình vừa chọn xong một token, cache đang chứa bao nhiêu vị trí? Câu thứ hai nghe dễ mà rất nhiều người trả lời lệch một đơn vị.
@studio
- Giải thích cho một bạn chưa học bài này: vì sao thêm token mới không làm key và value cũ sai đi, và vì sao người ta giữ key, value mà không giữ query cũ?
- Vẽ dòng thời gian cho prompt 3 token: prefill, lấy mẫu, đưa token vào, gặp EOS. Ở mỗi mốc ghi độ dài cache. Sau đó vẽ mask cho một khúc 2 token nối sau phần đầu dài 3.
- Bạn nhận một lỗi "câu trả lời lệch một token khi bật cache". Hãy lập bảng những thứ cần ghi lại: ID đưa vào, vị trí logic, số token đã xử lý, số token còn giữ, số ô đã cấp phát, và logit nào dự đoán token nào.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Hầu hết lỗi KV cache đến từ hai chỗ: dùng lại cache khi điều kiện đã đổi, và đếm nhầm token đã chọn với token đã đi qua mô hình. Bài này cho bạn lý do cache đúng, rồi cùng bạn đếm từng bước.
.learn
- Suy ra vì sao trạng thái của token cũ không đổi khi nối thêm token mới, đi từng lớp một.
- Theo dõi độ dài cache và logit qua các bước prefill, lấy mẫu, đưa token vào.
- Viết mask cho prefill chia khúc, và phân biệt cache của self-attention với cross-attention.
- Biết cache tiết kiệm phần chi phí nào của mỗi bước sinh, phần nào thì không.
.pre AT1, AT2, F7, S2; PE2 về vị trí.
.next KV2 về cách xếp cache trong bộ nhớ và ai sở hữu nó; KV3 về lúc cache hết hiệu lực và cách quay lui.
[[/]]

## KV1.1 | Vì sao được phép giữ lại key và value?

[S2](lesson:sys-inference) đã nói: giữ lại key và value cũ để khỏi tính lại phần đầu câu. Nhưng thêm một token vào câu thì ngữ cảnh đã khác rồi, sao kết quả cũ vẫn đúng được?

Ta lần theo từng lớp của một decoder nhân quả. Ở đầu vào, embedding của token cũ không đổi, vì ID và vị trí của chúng vẫn thế. Vào lớp thứ nhất, query của token cũ chỉ được nhìn những token đứng trước nó. Token mới đứng sau, nên token cũ không thấy, và đầu ra của nó ở lớp này giữ nguyên. Đầu ra ấy lại là đầu vào của lớp thứ hai, và lập luận lặp lại y hệt. Cứ thế tới lớp cuối, mọi trạng thái của token cũ đều không đổi, nên key và value suy ra từ chúng dùng lại được. Đây chính là quy nạp theo lớp.

Lập luận đứng vững nhờ vài điều kiện: cùng trọng số, cùng cách mã hóa vị trí, cùng mask, cùng chế độ chạy, và không có phép tính nào lén nhìn về tương lai. Dropout ngẫu nhiên, chuẩn hóa phụ thuộc batch lúc huấn luyện, đổi adapter, hay một quy tắc thay đổi theo độ dài hiện tại đều có thể làm nó đổ. Attention hai chiều thì đổ ngay từ lớp đầu, vì token cũ nhìn thấy token mới.

Vì thế, một tensor cache chỉ có nghĩa khi bạn biết nó được tính từ phần đầu câu nào, bằng mô hình nào, ở vị trí nào và với mask nào. Hai cache cùng kích thước chưa chắc thay được cho nhau. Cache cũng khác trọng số mô hình, và khác "bộ nhớ hội thoại" dạng văn bản mà các ứng dụng chat hay lưu.

[[6 anim]]
% scene=kvcache id=anim-kv-lifecycle-1
.lens Mỗi hàng là một bước sinh. Tắt cache rồi đếm xem bao nhiêu ô phải tính đi tính lại.
[[/]]

[[7 conceptlab]]
% model=kv id=kv-lifecycle-lab-1
.lens Kéo độ dài chuỗi và xem dung lượng tăng đều theo từng token được giữ. Sau đó thử đổi số head key/value và số byte mỗi phần tử.
[[/]]

## KV1.2 | Đếm từng bước: đã chọn khác với đã xử lý

Lấy prompt gồm $P$ token $x_0,\dots,x_{P-1}$. Prefill đưa cả prompt qua mô hình, tạo key và value cho $P$ vị trí ở mỗi lớp, và cho logit tại từng vị trí. Logit ở vị trí $P-1$ dự đoán token kế tiếp. Ta lấy mẫu từ đó và được token mới đầu tiên $y_0$.

Bây giờ hãy dừng lại: cache đang dài bao nhiêu? Vẫn là $P$. Ta mới *chọn* $y_0$, chưa hề đưa nó qua mô hình, nên nó chưa có key và value nào cả. Muốn biết token sau $y_0$, ta phải đưa $y_0$ vào tại vị trí $P$ cùng với cache cũ. Lượt forward ấy tạo query, key, value cho $y_0$, nối key và value vào cache, và trả về logit dự đoán vị trí $P+1$. Lúc này cache mới dài $P+1$.

Với prompt 3 token, nhật ký sẽ như sau:

1. Prefill xong: đã xử lý 3 token.
2. Lấy mẫu $y_0$: vẫn 3.
3. Đưa $y_0$ vào mô hình: 4.
4. Lấy mẫu $y_1$: vẫn 4.

Số token đã chọn và số token đã xử lý là hai bộ đếm riêng, và khi đang sinh thì chúng hay chênh nhau một. Nếu $y_0$ là EOS thì câu kết thúc luôn, engine có thể chẳng cần đưa EOS qua mô hình; cũng có engine vẫn làm vì quy ước riêng. Cho nên khi thấy một con số "cache length" trong log, hãy hỏi nó đang đếm gì: token đã xử lý, số ô đã cấp phát, hay số token còn giữ trong cửa sổ. Công thức attention đúng hoàn toàn mà đọc nhầm bộ đếm thì kết quả vẫn lệch một bước.

## KV1.3 | Sao không giữ luôn query cũ?

Attention có ba thứ: query, key, value. Cache chỉ giữ hai. Để hiểu vì sao, hãy hỏi token mới cần gì. Nó mang query của mình đi hỏi, so với key của các token cũ và của chính nó, rồi gom value về. Query của token cũ đã hỏi xong từ những bước trước và đã có câu trả lời; không ai cần tới chúng nữa.

Cũng vì cache chỉ giữ những gì token *sau* cần, nó không có đủ mọi thứ. Giả sử một request mới trùng hoàn toàn với phần đầu đã lưu. Bạn có trọn key và value, nhưng để lấy mẫu token kế tiếp thì cần logit cuối, mà logit ấy có thể đã không được lưu. Engine phải chọn một trong hai cách: lưu thêm logit hoặc trạng thái ẩn cuối, hoặc chạy lại token ở biên với độ dài cache lùi lại cho khớp. Đừng gọi mô hình với đầu vào rỗng rồi mong nó tự lấy logit ra từ cache.

## KV1.4 | Prefill chia khúc và chuyện vị trí thật

Prompt dài có thể được chia thành nhiều khúc để dễ xếp lịch, hoặc để đỉnh bộ nhớ không quá cao. Khi ấy phải viết mask theo vị trí thật trong câu, đừng theo vị trí trong khúc. Nếu đã có $L$ token trong cache và khúc mới có $T$ token, thì query thứ $r$ của khúc (đếm từ 0) đứng ở vị trí $L+r$, và nó được nhìn key $j$ khi $j\le L+r$, cộng thêm các luật khác về đệm, ranh giới tài liệu hay cửa sổ.

Thử với $L=3$, $T=2$. Query ở vị trí 3 nhìn được các key từ 0 tới 3. Query ở vị trí 4 nhìn được từ 0 tới 4. Hai token này đi qua mô hình trong cùng một lượt, nên rất dễ lỡ tay cho query 3 nhìn key 4, tức là cho nó xem trước tương lai.

Làm đúng thì chia khúc cho cùng kết quả toán học như prefill một lượt, dưới các điều kiện ở mục đầu; trên máy có thể lệch rất nhỏ vì kernel khác nhau. Khi nhiều request chạy chung batch, mỗi request còn phải có mask và độ dài riêng, để không ai đọc nhầm cache của người khác. Một con số độ dài chung cho cả tensor là không đủ. [AT2](lesson:at-heads) có một cái bẫy cụ thể về cách căn mask hình chữ nhật trong API.

## KV1.5 | Cross-attention và cái giá thật của mỗi bước

Trong mô hình encoder–decoder có tới hai loại cache. Self-attention của decoder có cache dài dần theo câu đang viết, như ta vừa thấy. Cross-attention thì đọc key và value tính từ đầu ra của encoder. Câu nguồn không đổi thì phần này tính một lần là đủ, không dài thêm. Nếu đổi câu nguồn, cache của cross-attention hỏng, và những trạng thái decoder đã đọc câu nguồn cũ cũng có thể hỏng theo. Vì chúng phụ thuộc vào những thứ khác nhau, đừng gộp hai loại làm một.

Còn tiết kiệm được bao nhiêu? Khi đang giữ $t$ key, một query mới tốn cỡ $O(tD_{\text{head}})$ phép tính cho mỗi head. Tính lại attention cho mọi query trong phần đầu thì tốn cỡ $O(t^2D_{\text{head}})$. Chênh nhau hẳn một bậc của $t$.

Phép so này chỉ nói về attention trong một bước. Token mới vẫn phải đi qua các phép chiếu và MLP, prompt vẫn phải prefill, và mỗi bước vẫn phải đọc một cache ngày càng dài. Vì vậy sinh câu dài vẫn chậm dần, dù đã có cache.

## KV1.6 | Ghi sổ trước khi tối ưu

Khi gặp lỗi cache, phản xạ hay thấy là nhìn vào công thức attention. Thường lỗi không ở đó. Hãy ghi ra giấy: ID nào vừa đưa vào, đứng ở vị trí nào, bao nhiêu token đã xử lý, bao nhiêu key còn giữ, bao nhiêu ô đã cấp phát, và logit nào dự đoán token nào. Sau đó tự hỏi điều kiện nào cho phép dùng lại trạng thái cũ, và nó còn đúng không.

Lab bên dưới luyện đúng việc ghi sổ ấy trên một decoder tí hon: dùng thẳng ID làm key và value, rồi tính attention cho query cuối qua các bước prefill, lấy mẫu, nối thêm và chia khúc. Nó quá đơn giản để nói gì về Transformer nhiều lớp hay về tốc độ phần cứng. Học xong, bạn sang [KV2](lesson:kv-layout) để đổi các con số này thành byte, rồi [KV3](lesson:kv-validity) để xem chuyện gì xảy ra khi một phần cache bị sửa hoặc bỏ đi.

[[24 code]]
.title KV1 · Theo dõi độ dài cache trên giấy và trong Python
.prompt Prompt là 3 token, sau đó thêm một token được cho sẵn. Trước khi chạy, hãy ghi độ dài cache sau prefill, sau khi chọn token và sau khi đưa token vào.

Tiếp theo, đoán xem chia prompt thành hai khúc (1 token rồi 2 token) có cho cùng kết quả attention cuối như chạy một lượt không.
.explain Chương trình là một lớp attention tối giản, dùng chính ID làm key và value, nên con số cuối là giá trị attention, chưa phải phân phối của token kế tiếp. Token "được chọn" cũng do ta cho sẵn. Điều cần nhìn là độ dài cache và danh sách vị trí mỗi token được phép thấy.
[[/]]

[[25 summary]]
.items
- Trong decoder nhân quả với mọi điều kiện tính toán giữ nguyên, token cũ không thấy token mới, nên key và value cũ dùng lại được. Attention hai chiều hoặc quy tắc thay đổi theo độ dài phải xét riêng.
- Chọn một token chưa tạo ra key và value cho nó. Logit tại vị trí $i$ dự đoán token ở vị trí $i+1$.
- Khi chia khúc, vị trí trong khúc khác vị trí thật trong câu; mask phải viết theo vị trí thật.
[[/]]

[[26 reflist]]
[[/]]

[[27 quiz]]
.qs
Q: Bạn prefill 3 token rồi lấy mẫu được $y_0$, nhưng chưa đưa $y_0$ qua mô hình. Cache đang chứa bao nhiêu token đã xử lý?
A) 4
*B) 3
C) 2
D) 0
E: Chỉ ba token của prompt đã đi qua mô hình. $y_0$ mới được chọn, chưa có key và value.

Q: Tiếp theo bạn đưa $y_0$ vào ở vị trí 3. Logit vừa nhận được dự đoán token ở vị trí nào?
A) 2
B) 3
*C) 4
D) 0
E: Logit tại một vị trí dự đoán token đứng ngay sau nó. $y_0$ ở vị trí 3, nên logit này nói về vị trí 4, và cache giờ dài 4.

Q: Vì sao key và value cũ của decoder nhân quả không đổi khi nối thêm token?
A) Vì chúng đã được ghi vào vùng nhớ chỉ đọc
B) Vì mô hình không dùng thông tin vị trí
C) Vì kiến trúc nào cũng có tính chất này
*D) Vì trạng thái cũ chỉ phụ thuộc phần đầu câu, và phần đó cùng cách tính đều giữ nguyên
E: Ở mỗi lớp, token cũ chỉ nhìn các token đứng trước nó, nên thêm token phía sau không ảnh hưởng gì. Attention hai chiều thì không có tính chất ấy.

Q: Vì sao khi sinh token mới, ta thường không cần giữ query cũ?
*A) Token mới chỉ cần query của nó để đọc key và value cũ; các query cũ đã dùng xong
B) Vì query không có tham số để học
C) Vì query luôn bằng key
D) Vì softmax đã loại query ra khỏi phép tính
E: Query là bên đi hỏi. Token cũ đã hỏi và nhận kết quả từ các bước trước, còn token mới chỉ cần những thứ để đọc là key và value.
[[/]]
