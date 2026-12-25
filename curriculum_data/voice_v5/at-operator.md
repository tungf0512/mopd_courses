@lesson at-operator | AT1 | Attention từ Một Hàng: Scores, Softmax, Geometry & Visibility
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Attention nhìn từ một hàng duy nhất
@short
Một hàng attention
@lede
Một token muốn biết các token khác nói gì. Nó hỏi, so câu hỏi với từng địa chỉ, rồi trộn các câu trả lời lại. Ta sẽ làm trọn phép tính đó bằng tay với chỉ hai con số.
@studio
- Giải thích một hàng attention cho một người bạn chỉ bằng hai điểm số và hai value. Đừng dùng từ "tự tin" hay "chú ý", hãy nói đúng phép tính nào diễn ra.
- Tự tính lại đầu ra $1{,}5$. Sau đó cho biết điều gì đổi khi cộng một hằng số vào cả hàng, khi đổi temperature, và khi nhân đầu ra với một phép chiếu. Mask attention và mask loss khác nhau ở đâu?
- Mở một bản cài đặt attention và ghi lại: Q, K, V lấy từ đâu, điểm số có bias không, softmax chạy theo trục nào, key nào được phép nhìn, dropout ra sao, và hàng không còn key nào thì xử lý thế nào.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Mọi khối Transformer đều dựa trên một phép tính nhỏ: lấy điểm số, qua softmax, rồi trộn các value. Nắm chắc một hàng của phép tính này, bạn sẽ đọc được những phiên bản nhiều head, nhiều mask về sau, và biết tính chất nào đúng tới đâu.
.learn
- Tính một hàng softmax bằng tay và nói được key khác value ở chỗ nào.
- Giải thích vì sao chia cho $\sqrt{d_k}$, temperature làm gì, và vì sao cộng cùng một hằng số vào cả hàng không đổi kết quả.
- Chỉ ra khi nào đầu ra nằm "giữa" các value, và khi nào phép chiếu hay dropout phá vỡ điều đó.
- Phân biệt mask attention với mask loss, xử lý hàng rỗng, và biết attention nhạy với thứ tự tới mức nào.
.pre F6 cho công thức attention đầy đủ, F2 cho softmax. LA1 về phép tuyến tính (cho các phép chiếu), PB1 về xác suất. TF2 ở phần sau tính lượt backward.
.next AT2 ghép nhiều head và nhiều trục tensor; AT3 tính softmax theo từng khối; PE1 bàn về các cách đưa vị trí vào.
[[/]]

## AT1.1 | Hỏi, so khớp, rồi trộn

Hãy hình dung một token đang cần thông tin từ các token khác, ví dụ chữ "nó" cần biết mình thay cho ai. Token ấy phát ra một vector gọi là **query**, tức câu hỏi. Mỗi token khác giơ ra một vector **key**, giống nhãn dán ngoài ngăn tủ, và một vector **value**, thứ nằm bên trong ngăn. Attention so query với từng key, rồi trộn các value theo mức khớp.

Key và value có thể cùng tính từ một hidden state, nhưng đi qua hai phép chiếu khác nhau. Nhờ vậy nhãn ngoài tủ không cần giống đồ bên trong: vector dùng để *tìm* và vector được *lấy ra* học riêng.

Bây giờ viết ra ký hiệu cho một query $q$. Mỗi vị trí $j$ có một cặp $k_j, v_j$, và gọi $A$ là tập các vị trí mà $q$ được phép nhìn. Điểm khớp là

$$s_j=\frac{q^\top k_j}{\sqrt{d_k}}+b_j$$

Trong đó $d_k$ là số chiều của key, còn $b_j$ là một độ lệch tùy chọn, thường dùng để mang thông tin vị trí. Vị trí bị cấm thì loại khỏi $A$, về mặt toán học tương đương cộng $-\infty$ vào điểm của nó. Phần còn lại là softmax rồi lấy tổng có trọng số:

$$p_j=\frac{\exp(s_j)}{\sum_{r\in A}\exp(s_r)},\qquad o=\sum_{j\in A}p_j v_j$$

Để ý mẫu số: nó cộng theo các key của **riêng query này**. Mỗi query có một mẫu số của mình, không dùng chung với query khác hay head khác.

Các trọng số $p_j$ cộng lại bằng 1 nên trông rất giống xác suất, và người ta dễ đọc chúng thành "mô hình tin token này 75%". Thật ra $p_j$ chỉ là mức khớp mà mô hình tự học được. Nó không cho biết một phát biểu có đúng không, cũng chưa đủ để nói token ấy là nguyên nhân của quyết định cuối cùng.

[[5 anim]]
% scene=attn id=anim-at-operator-1
.lens Đổi mask rồi nhìn các trọng số còn lại: chúng tự chia lại để tổng vẫn bằng 1.
[[/]]

[[6 conceptlab]]
% model=attention id=at-operator-lab-1
.lens Đổi mask và query. Trước khi xem kết quả softmax, hãy đoán những key nào còn được đọc. Thử luôn trường hợp một hàng không còn key hợp lệ nào.
[[/]]

## AT1.2 | Làm trọn một hàng bằng tay

Hai key là đủ để thấy mọi thứ. Cho hai điểm số đã chia tỉ lệ là $0$ và $\ln 3$, hai value là hai số $0$ và $2$.

Lấy mũ, ta được $e^0=1$ và $e^{\ln 3}=3$. Tổng là $4$, nên hai trọng số là $1/4$ và $3/4$. Đầu ra bằng

$$o=\tfrac14\cdot 0+\tfrac34\cdot 2=1{,}5$$

Thử cộng $7$ vào cả hai điểm số. Tử và mẫu cùng được nhân với $e^7$, triệt tiêu nhau, và đầu ra vẫn là $1{,}5$. Vậy attention chỉ quan tâm tới **chênh lệch** giữa các điểm trong một hàng. Nâng cả hàng lên không làm nó "chắc chắn" hơn chút nào.

Còn nếu chỉ tăng điểm thứ nhất? Trọng số thứ nhất tăng, và trọng số thứ hai buộc phải giảm theo, vì hai bên chung một mẫu số. Bạn không thể chỉnh một trọng số mà để yên các trọng số khác. Chính sự ràng buộc này sinh ra những đạo hàm chéo khi tính backward, và [TF2](lesson:tf-attention-backward) sẽ suy chúng ra đầy đủ.

Nó cũng nhắc ta cẩn thận khi muốn đo ảnh hưởng của một token. Thay điểm số, thay value, hay thay hẳn hidden state gốc là ba thí nghiệm khác nhau. Cách cuối có thể làm đổi cùng lúc nhiều Q, K, V ở nhiều layer.

## AT1.3 | Vì sao lại chia cho $\sqrt{d_k}$?

Hàng vừa rồi cho sẵn điểm đã chia tỉ lệ. Phép chia ấy đã được lý giải ở F6.4, ta nhắc lại gọn để xem nó đứng trên những giả định nào. Giả sử các tích $q_r k_r$ độc lập, trung bình bằng 0 và phương sai bằng 1. Cộng $d_k$ số như vậy, phương sai của tổng là $d_k$. Key càng nhiều chiều, điểm số càng văng xa khỏi 0, và softmax dễ dồn hết trọng số vào một key. Chia cho $\sqrt{d_k}$ đưa phương sai trở về 1.

Lập luận này đứng trên các giả định vừa nêu. Sau khi huấn luyện, các tọa độ có thể tương quan với nhau, lệch khỏi 0 và có độ lớn khác nhau. Vì vậy hãy coi $1/\sqrt{d_k}$ là một điểm khởi đầu hợp lý. Nó không hứa rằng mọi hàng điểm trong mô hình thật sẽ có cùng độ lớn.

Có một nút vặn khác cũng tác động lên độ nhọn, gọi là temperature. Với $\tau>0$, ta thay $s$ bằng $s/\tau$ trước khi lấy softmax. Đó là chữ $\tau$ trong loss tương phản ở EM3, và nhìn vậy thì $\sqrt{d_k}$ cũng là một temperature, chỉ khác là được chọn sẵn theo số chiều. Nếu các điểm không bằng nhau, giảm $\tau$ làm phân phối tập trung hơn vào điểm cao nhất. Tập trung hơn không đồng nghĩa với đoán đúng hơn.

Độ lớn của vector cũng đi vào điểm số. Nhân cả $q$ và $k$ với $c$ thì tích vô hướng tăng $c^2$ lần, và nếu chỉ một key dài ra, thứ hạng giữa các key có thể đảo lộn. Đây là chỗ attention dùng tích vô hướng khác với cosine similarity, vốn chỉ nhìn hướng. Muốn hai cách trùng nhau, bạn phải chuẩn hóa độ dài và chọn hệ số tỉ lệ tương ứng. Nếu còn có bias vị trí thì dù các vector dài bằng nhau, kết quả vẫn có thể khác.

:::far Bước E của GMM cũng là một hàng attention
Ở CL2, điểm $x$ chia trách nhiệm cho các tâm $\mu_k$ theo tỉ trọng nhân mật độ. Cho mọi phương sai bằng 1, lấy log rồi bỏ phần chung cho mọi tâm, điểm của tâm $k$ là $x^\top\mu_k+b_k$, với $b_k=\log\pi_k-\tfrac12\|\mu_k\|^2$. Softmax các điểm ấy ra đúng bảng trách nhiệm. Vậy $x$ làm query, các tâm làm key, và $b_k$ là bias. Một tâm ở xa gốc bị trừ bớt điểm, còn attention thường thì không trừ, nên key dài dễ được lợi.
:::

## AT1.4 | Đầu ra luôn nằm giữa các value, nhưng chỉ tới một chỗ

Điểm số thay đổi theo đủ kiểu như vậy, nhưng đầu ra thì có giới hạn. Trong ví dụ ở AT1.2, value là $0$ và $2$, đầu ra là $1{,}5$. Bạn có thể đổi điểm số tùy ý, đầu ra vẫn không thoát khỏi đoạn $[0,2]$. Lý do rất đơn giản: các trọng số không âm và cộng lại bằng 1, nên ta chỉ đang lấy trung bình có trọng số. Với value là vector, vùng "ở giữa" ấy gọi là **bao lồi** (convex hull) của các value được nhìn thấy.

Tính chất này gọn gàng nên hay bị dùng quá tay. Nó đúng cho đầu ra của một head, khi $A$ không rỗng và không có dropout trên trọng số. Đi tiếp một bước là hết đúng:

- Phép chiếu đầu ra $W_O$ có thể đổi dấu, đổi hướng và phóng to kết quả.
- Kết nối residual cộng thêm hidden state cũ, có thể đẩy tổng ra ngoài bao lồi ban đầu.
- Attention dropout xóa ngẫu nhiên vài trọng số sau softmax rồi phóng to phần còn lại, nên trong một lần lấy mẫu, tổng trọng số có thể khác 1.

Thêm một chi tiết về máy tính. Trên giấy, softmax của các điểm hữu hạn luôn cho trọng số dương. Trên máy, một trọng số quá nhỏ có thể bị làm tròn thành đúng 0.

## AT1.5 | Mask quyết định ai được nhìn ai

Đến giờ ta mới nói "tập $A$ các vị trí được phép" mà chưa nói ai quyết định $A$. Đó là việc của mask, và có vài loại hay xuất hiện cùng lúc.

Causal mask cho query ở vị trí $i$ nhìn các key $j\le i$. Nhìn cả token $i$ nghe như lộ đáp án, nhưng tại vị trí $i$ mô hình phải đoán token $i+1$, thứ nó chưa thấy.

Padding mask loại các ô trống được thêm vào cho đủ độ dài. Khi nhiều tài liệu được xếp chung vào một chuỗi, mask còn phải chặn tài liệu này đọc tài liệu kia, dù chúng nằm sát nhau trong tensor.

Loss mask thì thuộc loại khác. Nó chỉ chọn những vị trí được tính loss, và **không ngăn attention nhìn** vào các vị trí bị loại. Lẫn hai thứ này là lỗi hay gặp khi huấn luyện SFT; [SF3](lesson:sft-packing) bàn kỹ hơn.

Vậy nếu mask chặn hết, một hàng không còn key nào thì sao? Mẫu số là tổng trên tập rỗng, nên không có phân phối xác suất nào ở đó cả. Mẹo quen thuộc là trừ đi giá trị lớn nhất trước khi lấy mũ cũng hỏng, vì nó sinh ra $-\infty-(-\infty)$. Mỗi thư viện chọn một cách riêng, ví dụ trả về 0. Đó là quy ước của người viết mã, softmax không quyết định thay ta.

Có một cách "chữa" nguy hiểm: thay $-\infty$ bằng một số âm rất lớn nhưng hữu hạn. Khi cả hàng đều bằng số ấy, softmax cho ra phân phối đều, và thông tin đáng lẽ bị cấm lại lọt qua.

:::slow Điểm $-10^9$ mà vẫn được nhìn sao?
Nhớ lại phép thử cộng $7$ ở AT1.2: softmax chỉ thấy chênh lệch trong hàng. Nếu hàng có một key hợp lệ điểm $0$ và một key bị cấm điểm $-10^9$, chênh lệch rất lớn nên key bị cấm nhận trọng số $0$. Mask chạy đúng. Nếu cả hai key đều bị cấm, hai điểm bằng nhau, chênh lệch là $0$, và mỗi key nhận $1/2$. Với softmax, "cùng rất thấp" và "cùng bằng $0$" là một.
:::

## AT1.6 | Attention có biết thứ tự không?

F6 nói bản thân attention không biết thứ tự, còn mask nhân quả thì để lại dấu vết. Nhìn từ một hàng, ta kiểm được cả hai vế. Bỏ hết thông tin vị trí và mask đi, rồi xáo trộn các cặp key và value. Tổng có trọng số không phụ thuộc thứ tự cộng, nên đầu ra của mỗi query giữ nguyên. Nếu xáo cả các query bằng một hoán vị $P$, các đầu ra cũng xáo theo đúng $P$. Điều kiện là mỗi key phải đi cùng value của nó; tách đôi cặp này ra là ta đã đổi nhãn các ngăn tủ.

Nhưng một mô hình ngôn ngữ thì có causal mask. Token thứ năm nhìn được năm key, token thứ hai chỉ nhìn được hai. Riêng điều đó đã tạo ra sự khác biệt theo thứ tự. Positional encoding bổ sung thêm cấu trúc lên trên, chứ không phải nguồn thông tin thứ tự duy nhất.

Khi đọc một bản cài đặt, hãy tìm đủ sáu thứ: điểm số, bias, tập key hợp lệ, trục softmax, dropout và phép chiếu đầu ra. Rồi quay về ví dụ hai key và đổi từng điều kiện một. Che key có value $2$ thì đầu ra về $0$. Nhân đôi mọi điểm số thì phân phối đổi. Cộng cùng một hằng số thì không.

Lab bên dưới làm đúng các bước ấy bằng Python thuần. Sau đó, [AT2](lesson:at-heads) đặt phép tính này vào tensor nhiều trục, còn [AT3](lesson:at-streaming) cho thấy cách tính ra cùng kết quả mà không cần lưu cả ma trận trọng số.

[[22 code]]
.title AT1 · Một hàng attention với hai key
.prompt Tính tay trọng số và đầu ra cho điểm số $0$ và $\ln3$, value $0$ và $2$. Sau đó đoán kết quả khi cộng $7$ vào cả hàng, khi nhân đôi điểm số, và khi chỉ còn key đầu tiên được nhìn. Viết hàm rồi so với dự đoán.
.explain Hàng thứ hai in ra giống hàng thứ nhất vì chỉ chênh lệch điểm số mới có tác dụng. Dòng nhân với $-2$ cho $-3$, nằm ngoài đoạn $[0,2]$: phép chiếu đầu ra đã phá tính chất "ở giữa". Hàm báo lỗi khi mọi key bị che, vì đó là quy ước mà lab này tự chọn.
[[/]]

[[23 summary]]
.items
- Một hàng attention là: chấm điểm query với từng key, softmax theo trục key, rồi lấy trung bình có trọng số của các value. Trọng số đo mức khớp học được, chưa phải xác suất đúng hay lời giải thích nhân quả.
- Chỉ chênh lệch điểm trong hàng có tác dụng. Chia cho $\sqrt{d_k}$ giữ phương sai ở mức 1 khi các tọa độ độc lập, có trung bình 0 và phương sai 1.
- Đầu ra của head nằm trong bao lồi của các value khi không có dropout; qua phép chiếu và residual thì không còn chắc nữa.
- Mask, trục softmax và cách xử lý hàng rỗng là một phần của phép tính, phải được nói rõ.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[25 quiz]]
.qs
Q: Hai điểm số là $0$ và $\ln3$, hai value là $0$ và $2$, không dropout. Đầu ra bằng bao nhiêu?
*A) $1{,}5$
B) $1$
C) $2$
D) $0{,}5$
>B) $1$ là trung bình cộng của hai value. Bạn đã quên trọng số: key thứ hai khớp hơn nên nặng gấp ba.
>C) Bạn lấy thẳng value của key có điểm cao nhất. Softmax chia trọng số, không chọn hẳn một key.
>D) Bạn đặt nhầm trọng số $3/4$ cho value $0$. Điểm $\ln3$ thuộc về key thứ hai, có value $2$.
E: Lấy mũ được $1$ và $3$, nên trọng số là $1/4$ và $3/4$. Đầu ra là $\tfrac34\cdot2=1{,}5$. Ai ra $1$ là đã lấy trung bình cộng, tức quên mất trọng số.
S: AT1.2

Q: Cộng cùng số $7$ vào mọi điểm số hữu hạn trong một hàng. Chuyện gì xảy ra với các trọng số?
A) Key có điểm cao nhất chiếm thêm trọng số
*B) Mọi trọng số đều giữ nguyên như cũ
C) Đầu ra của hàng cũng tăng thêm đúng $7$
D) Trọng số đều hơn, vì chênh lệch tương đối nhỏ đi
>A) Bạn đang nghĩ tới temperature, vốn nhân điểm số. Cộng một hằng số không làm phân phối nhọn hơn.
>C) Hằng số được cộng vào điểm số, không vào value. Trọng số không đổi nên đầu ra cũng không đổi.
>D) Softmax nhìn hiệu giữa các điểm, không nhìn tỉ lệ. Hiệu vẫn là $\ln3$ dù cả hàng đã lên cao.
E: Tử và mẫu cùng nhân với $e^7$ nên triệt tiêu. Softmax chỉ nhìn thấy chênh lệch giữa các điểm, nên nâng cả hàng không làm nó chắc chắn hơn.
S: AT1.2

Q: Ở chỗ nào thì chắc chắn kết quả nằm trong bao lồi của các value được nhìn thấy?
A) Ở đầu ra của cả block, miễn là mask đúng
B) Sau khi cộng residual, nếu không có dropout
*C) Trước $W_O$, khi còn key hợp lệ và không dropout
D) Ở mọi hàng, kể cả hàng đã bị che toàn bộ
>A) Trong block còn phép chiếu $W_O$, residual và các lớp sau. Chúng có thể đổi hướng và phóng to vector.
>B) Residual cộng thêm hidden state cũ, không phải một value có trọng số. Tổng có thể ra ngoài bao lồi.
>D) Hàng bị che toàn bộ không có trọng số nào cả. Kết quả ở đó là quy ước của người viết mã.
E: Tính chất này cần trọng số không âm và cộng lại bằng 1. Dropout làm tổng lệch khỏi 1, còn phép chiếu và residual có thể đẩy vector ra ngoài.
S: AT1.4

Q: Mask chặn hết mọi key của một hàng. Phân phối softmax của hàng ấy là gì?
A) Phân phối đều trên mọi key của hàng
B) Dồn hết trọng số vào key đầu tiên
C) Toàn số 0, nên đầu ra là vector 0
*D) Không tồn tại, mã tự chọn quy ước
>A) Phân phối đều chỉ xuất hiện khi bạn thay $-\infty$ bằng một số âm hữu hạn. Lúc đó thông tin bị cấm lọt qua.
>B) Không có lý do gì để ưu tiên key đầu. Đó có thể là kết quả của một bản cài đặt, không phải của softmax.
>C) Trả về 0 là một quy ước mà vài thư viện chọn. Toàn số 0 thì tổng không bằng 1, nên không phải phân phối.
E: Không còn key nào để chia, và phép trừ giá trị lớn nhất cho ra $-\infty-(-\infty)$, một biểu thức vô nghĩa. Mỗi thư viện tự chọn cách xử lý, ví dụ trả về 0.
S: AT1.5
[[/]]
