@lesson sd-constraints | SD5 | Giải Mã Có Ràng Buộc: Repetition, N-grams, Grammar & Dead Ends
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Sinh văn bản có luật: phạt lặp, cấm n-gram, đúng ngữ pháp và ngõ cụt
@short
Phạt lặp, ngữ pháp, ngõ cụt
@lede
Bạn bắt mô hình chỉ được viết JSON hợp lệ, và quả thật mọi đầu ra đều đúng cú pháp. Vậy có phải bạn vừa lấy mẫu từ "những câu hợp lệ mà mô hình muốn viết"? Chưa đâu, và một ví dụ hai nhánh sẽ cho thấy khoảng lệch.
@studio
- Lấy một đầu ra JSON đúng cú pháp nhưng sai sự thật. Dùng nó để giải thích ba thứ khác nhau: phạt điểm, cấm hẳn, và kiểm tra nội dung.
- Tự tính: phạt lặp với logit $2$ và $-2$; token bị cấm sau lịch sử A, B, A; và vì sao cấm tại chỗ cho $0{,}5$ trong khi điều kiện hóa cả câu cho $0{,}9$.
- Thiết kế một bộ sinh có ràng buộc cho ứng dụng của bạn. Ghi rõ: token được đổi ra byte thế nào, bộ đếm và parser lưu gì, tập được phép chuẩn hóa ra sao, và làm gì khi gặp ngõ cụt, hết ngân sách hoặc phải quay lui.
@body

[[0 meaning]]
.why Phạt lặp, cấm từ và ép ngữ pháp được dùng hằng ngày trong các ứng dụng LLM. Bài này giúp bạn biết mỗi luật bảo đảm được gì, nó làm phân phối lệch đi đâu, và phải lưu những trạng thái nào để nó chạy đúng.
.learn
- Phân biệt các công thức phạt lặp và biết chúng đếm token ở đâu.
- Theo dõi trạng thái của luật cấm n-gram và của parser, kể cả khi đi vào ngõ cụt.
- Tách ba mức: đúng cú pháp, đúng schema, và đúng nội dung.
- Chứng minh rằng cấm từng token một khác với lấy mẫu từ các câu hợp lệ.
.pre SD3 về cắt bớt rồi chia lại; PB1 về xác suất có điều kiện; TK2 về ranh giới token; KV3 về lúc nào cache còn dùng được.
.next SD6 về việc chọn giữa nhiều câu đã sinh; SD7 về quay lui khi token nháp bị từ chối; SD8 về log-xác suất của phân phối đã sinh dữ liệu.
[[/]]

Các phép nắn ở SD3 chỉ nhìn vào phân phối của bước hiện tại. Lần này ta thêm những luật phải nhớ quá khứ: từ nào đã dùng rồi, dấu ngoặc nào còn chưa đóng.

## SD5.1 | Khuyên bớt và cấm hẳn

Giả sử mô hình cứ lặp lại từ "rất". Bạn có hai cách can thiệp. Cách thứ nhất là trừ điểm token ấy: nó khó được chọn hơn, nhưng vẫn có thể xuất hiện nếu mô hình đủ muốn. Cách thứ hai là cấm: xác suất về đúng 0. Phạt lặp thuộc loại đầu. Luật cấm lặp n-gram (một cụm $n$ token liền nhau) thuộc loại sau, chặn đúng một token cụ thể ở một tình huống cụ thể. Ràng buộc ngữ pháp cũng là cấm, dựa trên câu hỏi token này có còn dẫn tới một chuỗi hợp lệ hay không.

Cả hai cách đều chỉ sửa đầu ra. Kiến thức trong trọng số của mô hình vẫn y nguyên.

Khi cấm, ta phải chia lại xác suất cho những token còn lại. Gọi $h$ là phần đã viết và $A(h)$ là tập token được phép, giả sử không rỗng:

$$q(i\mid h)=\frac{\pi(i\mid h)}{Z_A(h)}\ \text{ với } i\in A(h),\qquad Z_A(h)=\sum_{j\in A(h)}\pi(j\mid h)$$

Ngoài tập ấy thì $q=0$. Đây vẫn là phép cắt rồi chia lại của top-k ở SD3, chỉ khác là luật quyết định ai được giữ, thay cho thứ hạng. Với $\pi=(0{,}6;\,0{,}3;\,0{,}1)$ mà luật cấm token đầu, ta có $Z_A=0{,}4$ và $q=(0;\,0{,}75;\,0{,}25)$.

Để ý rằng mọi token còn lại đều đổi xác suất, dù logit của chúng không ai động tới. Vì vậy nếu bạn cần log-xác suất của phân phối đã thật sự sinh ra văn bản, hãy lấy từ $q$, tức sau khi đã cấm và chia lại.

[[4 anim]]
% scene=truncate id=anim-sd-constraints-1
.lens Cấm theo cú pháp cũng là cắt bớt rồi chia lại, chỉ khác ở tiêu chí ai được giữ.
[[/]]

[[5 conceptlab]]
% model=softmax id=sd-constraints-lab-1
.lens Kéo temperature và nhìn các xác suất dịch chuyển dù thứ hạng đứng yên. Rồi hình dung: nếu cấm token đứng đầu, phần của nó sẽ chia cho ai?
[[/]]

## SD5.2 | Phạt lặp có nhiều công thức hơn bạn nghĩ

"Phạt lặp" nghe như một công thức, nhưng ít nhất có ba công thức cùng mang tên ấy. Công thức đầu tiên trừ một lượng cố định $\lambda$ khỏi logit nếu token đã xuất hiện, bất kể mấy lần. Nó hay được gọi là presence penalty:

$$z'_i=z_i-\lambda\,\mathbf{1}[c_i>0]$$

Trong đó $c_i$ là số lần token $i$ đã xuất hiện, còn $\mathbf{1}[c_i>0]$ bằng 1 nếu nó đã có mặt và bằng 0 nếu chưa. Công thức thứ hai, frequency penalty, trừ theo số lần: $z'_i=z_i-\lambda c_i$. Một token xuất hiện một lần và một token xuất hiện năm lần bị phạt như nhau ở công thức đầu, nhưng chênh nhau năm lần ở công thức sau. Bạn cũng cần biết bộ đếm có tính cả prompt không, và một từ bị tách thành những token nào.

Công thức thứ ba là phép nhân, và nó có một cái bẫy. Với hệ số $r>1$, nhiều người nghĩ chỉ cần chia logit cho $r$. Thử với $r=2$: logit $2$ thành $1$, đúng là giảm. Nhưng logit $-2$ thành $-1$, tức là **tăng**! Bạn vừa thưởng cho một token đáng bị phạt. Cách làm đúng là xét dấu: điểm không âm thì chia, điểm âm thì nhân. Khi đó $2$ thành $1$ và $-2$ thành $-4$, cả hai đều giảm.

Cách xét dấu này có một hệ quả lạ. Cộng cùng một hằng số vào mọi logit vốn không đổi softmax, nhưng lại đổi dấu của vài logit, nên đổi cả mức phạt. Lấy hai token đã xuất hiện với logit $1$ và $-1$, vẫn $r=2$. Phạt xong, chúng còn $0{,}5$ và $-2$, chênh nhau $2{,}5$. Cộng 3 vào cả hai trước khi phạt, ta có $4$ và $2$, phạt xong còn $2$ và $1$, chênh nhau $1$. Cùng một mô hình mà hai phân phối khác nhau. Hai công thức trừ ở trên không gặp chuyện này.

Khi dùng một API, đừng đoán công thức từ cái tên `repetition_penalty`. Tài liệu Transformers chẳng hạn phân biệt "đã xuất hiện ít nhất một lần" với "xuất hiện bao nhiêu lần", và nói rõ có tính prompt hay không. Và nếu điểm đánh giá tăng nhờ chỉnh hình phạt, hãy ghi cấu hình mới bên cạnh, vì mô hình chưa học thêm gì.

## SD5.3 | Luật phải nhớ: n-gram và ngữ pháp

Phạt lặp chỉ cần một bộ đếm. Hai luật trong mục này phải nhớ cả thứ tự. Lấy lịch sử A, B, A và luật "không lặp lại cặp hai token". Nếu chọn tiếp B, cặp cuối là A, B, đã có ở đầu, nên B bị cấm. Nếu chọn A, cặp cuối là A, A, chưa từng có, nên A vẫn được phép dù nó đã xuất hiện hai lần. Luật này cấm lặp **cặp**, chứ không cấm lặp token. Nó cũng làm việc trên token, nên có thể bỏ lọt một câu lặp ý bằng từ khác, hoặc chặn nhầm một cụm bạn thật sự cần viết lại.

Ràng buộc ngữ pháp nhớ nhiều hơn. Nó giữ trạng thái của một automaton hay parser, tức một cỗ máy nhỏ đọc từng ký tự và luôn biết mình đang ở đâu trong cấu trúc: ta đang ở trong chuỗi ký tự, vừa mở ngoặc nhọn, hay đang chờ dấu phẩy? Ở mỗi bước, một token được phép nếu cả đoạn chữ của nó đưa parser đi qua toàn những bước hợp lệ.

Lỗi hay gặp là chỉ kiểm tra ký tự đầu tiên. Một token có thể chứa vài ký tự liền nhau, như `",` kèm dấu cách, và ký tự thứ hai mới là chỗ phạm luật. Với tiếng Việt còn thêm một tầng nữa: một chữ có dấu gồm nhiều byte trong UTF-8 (chữ "ắ" ở [TK1](lesson:tk-text) tốn 3 byte), và token có thể dừng ở giữa chữ. Parser phải chấp nhận được trạng thái dở dang đó.

## SD5.4 | Đúng cú pháp, sai sự thật, và ngõ cụt

Ràng buộc JSON bảo đảm rằng khi sinh xong trọn vẹn, chuỗi đọc được bằng trình đọc JSON trong phạm vi bộ ràng buộc hỗ trợ. Nó không biết trường `age` có đúng tuổi người thật không. Vì thế khi đánh giá, hãy chấm ba mức riêng: đúng cú pháp (đọc được), đúng schema (đủ trường, đúng kiểu dữ liệu), và đúng nội dung. Mức cuối vẫn cần một bộ kiểm tra hoặc thước đo riêng của tác vụ.

Các luật còn có thể đánh nhau. Giả sử theo ngữ pháp, bước này chỉ còn EOS là hợp lệ, nhưng luật độ dài tối thiểu lại đang cấm EOS. Tập được phép rỗng, và ta có một ngõ cụt.

Chỗ này nhiều chương trình âm thầm bỏ lệnh cấm để sinh tiếp. Làm vậy thì không còn gì bảo đảm đầu ra hợp lệ, mà người dùng không hề hay biết. Báo lỗi, quay lui vài bước, hay theo một phương án cứu hộ được ghi rõ đều được; lựa chọn nào tốt là tùy tác vụ. Cũng đừng quên một kiểu hỏng lặng lẽ hơn: hết số token cho phép trước khi ngoặc kịp đóng.

## SD5.5 | Cấm từng bước không bằng điều kiện hóa cả câu

Giả sử không có ngõ cụt nào và câu nào cũng viết xong hợp lệ. Câu hỏi ở đầu bài vẫn còn đó: đấy có phải mẫu từ "những câu hợp lệ mà mô hình muốn viết" không?

Gọi $E$ là sự kiện "cả câu cuối cùng hợp lệ". Muốn lấy mẫu từ những câu hợp lệ của mô hình, ta cần xác suất của token $i$ khi đã biết $E$ xảy ra. Công thức Bayes cho $\pi(i\mid h)\,P(E\mid h,i)/P(E\mid h)$. Mẫu số giống nhau với mọi $i$, nên bỏ nó đi rồi chuẩn hóa sau:

$$\pi(i\mid h,E)\ \propto\ \pi(i\mid h)\,P(E\mid h,i)$$

Thừa số thứ hai hỏi: đi theo token $i$ thì mô hình có bao nhiêu khả năng viết xong một câu hợp lệ? Cấm tại chỗ bỏ qua thừa số này. Nó chỉ hỏi "có còn đường hợp lệ nào không", mà không hỏi đường ấy rộng hay hẹp.

Thử với hai nhánh. Bước đầu, A và B cùng có xác suất $0{,}5$. Đi theo A, mô hình tự viết xong hợp lệ với xác suất $0{,}9$; đi theo B chỉ $0{,}1$. Phần xác suất vừa đi A vừa hợp lệ là $0{,}5\times0{,}9=0{,}45$, còn B là $0{,}5\times0{,}1=0{,}05$. Trong số các câu hợp lệ, A chiếm $0{,}45/(0{,}45+0{,}05)=0{,}9$.

Cấm tại chỗ thì thấy cả A và B đều còn đường, nên vẫn để $0{,}5$ mỗi bên, rồi ép nhánh sau đi đúng luật. Mọi câu ra đều hợp lệ, nhưng một nửa số câu thuộc nhánh B, trong khi ở mô hình gốc B chỉ chiếm một phần mười các câu hợp lệ. Cấm tại chỗ vẫn rất hữu ích và rẻ. Bạn chỉ cần nhớ nó cho một phân phối khác, nhất là khi định dùng các mẫu ấy để huấn luyện.

:::slow Đếm trên 100 câu
Cho mô hình viết tự do 100 lần. Khoảng 50 câu đi nhánh A, trong đó 45 câu hợp lệ. Còn 50 câu đi nhánh B, chỉ 5 câu hợp lệ. Vứt các câu hỏng, bạn còn 50 câu, và 45 câu thuộc A, tức chín phần mười. Khi cấm tại chỗ, không câu nào bị vứt: cả 50 câu nhánh B đều bị nắn cho hợp lệ. Những câu đáng ra đã rơi rụng nay ở lại và làm nhánh B phình lên.
:::

:::far Thừa số bị bỏ quên là một value function
Coi "viết xong hợp lệ" là phần thưởng 1, hỏng là 0. Khi đó $P(E\mid h)$ là phần thưởng trung bình nếu viết tiếp từ $h$ theo $\pi$, đúng định nghĩa $V^\pi(h)$ ở [R2](lesson:rl-value), và $P(E\mid h,i)$ là $Q^\pi(h,i)$. Công thức trên thành $\pi(i\mid h)\,Q^\pi(h,i)/V^\pi(h)$: nhánh nào tốt hơn trung bình thì được tăng. Trong ví dụ, $V=0{,}5$ và $Q(A)=0{,}9$, nên A đi từ $0{,}5$ lên $0{,}9$. Cấm tại chỗ chỉ phân biệt $Q=0$ với $Q>0$.
:::

## SD5.6 | Quay lui thì phải quay lui tất cả

SD4 kết lại bằng chuyện mỗi nhánh beam mang theo hành trang riêng. Luật làm hành trang ấy nặng thêm, và trạng thái của các luật phải luôn đi cùng văn bản. Khi beam đổi nhánh, khi bạn quay lui, mọi thứ sau đây phải về cùng một thời điểm: bộ đếm, bảng n-gram, trạng thái parser, vị trí, và K/V trong cache.

Một tình huống thật dễ dính là speculative decoding, sẽ học ở SD7. Mô hình nháp viết thử vài token, bộ đếm lặp ghi nhận chúng, rồi mô hình chính từ chối. Nếu bạn chỉ cắt cache về độ dài cũ mà quên bộ đếm, các bước sau sẽ phạt những token chưa từng xuất hiện trong câu. Không có lỗi nào báo ra, phân phối chỉ lặng lẽ lệch đi. [KV3](lesson:kv-validity) nói thêm về trường hợp khó hơn, khi trạng thái cũ đã bị ghi đè nên không còn gì để quay về.

Trước khi dùng các mẫu có ràng buộc cho RL hoặc để báo độ chính xác, hãy tự trả lời bốn câu: tập được phép là gì, chia lại ra sao, gặp ngõ cụt thì làm gì, và phải khôi phục những trạng thái nào.

[[22 code]]
.title SD5 · Phạt lặp, cặp bị cấm và hai nhánh A, B
.prompt Tính trước bốn kết quả: logit $2$ và $-2$ sau khi phạt với $r=2$, token bị cấm sau A, B, A, và xác suất nhánh A theo hai cách ở SD5.5. Sau đó thử thêm một B vào cuối lịch sử: giờ token nào bị cấm?
.explain Phần cuối là một ngữ pháp tí hon: đúng một chữ A hoặc B rồi EOS. Nó đủ để thấy ngõ cụt khi luật độ dài tối thiểu cấm luôn EOS. Một parser JSON thật cần nhiều trạng thái hơn, nhưng cách lưu và khôi phục thì giống vậy.
[[/]]

## SD5.7 | Chỗ nào luật đã quyết, đừng hỏi mô hình nữa

Tới giờ các luật toàn đòi thêm việc: đếm, nhớ, quay lui. Cũng có lúc chúng giúp chạy nhanh hơn. Xét một JSON có khóa cố định: `{"name": "...", "age": ...}`. Giả sử đầu ra dài 60 token, trong đó 35 token là ngoặc, khóa và dấu phẩy đã do schema quyết định. Ở những vị trí ấy tập được phép chỉ còn một token, nên sau khi chia lại, xác suất của nó bằng 1.

Chạy mô hình 35 lần để nghe câu trả lời đã biết trước thì thật phí. Ta có thể chèn thẳng cả đoạn bắt buộc, rồi cho mô hình đọc nó trong một lượt để cập nhật cache. Số lượt nối tiếp giảm từ 60 xuống còn khoảng 25, cộng thêm vài lượt đọc các đoạn chèn. Kỹ thuật này thường được gọi là *jump-forward*.

Chỗ cần cẩn thận là mép của đoạn chèn. Cùng một chuỗi ký tự có thể tách thành token theo nhiều cách. Nếu bạn chèn theo một cách tách mà mô hình ít gặp lúc huấn luyện, các token phía sau có thể kém đi. Cách an toàn là tách token lại ở vùng gần mép, rồi so log-xác suất với đường sinh bình thường trên một bộ mẫu.

[[27 summary]]
.items
- Phạt chỉ làm token khó được chọn hơn, còn cấm đưa xác suất về 0. Luôn ghi rõ công thức phạt và những gì được đếm.
- Kiểm tra ngữ pháp phải chạy trên cả đoạn byte của token, và cần kế hoạch cho ngõ cụt lẫn khi hết ngân sách.
- Cấm từng bước không xét khả năng viết xong hợp lệ của mỗi nhánh, nên cho một phân phối khác với "các câu hợp lệ của mô hình".
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Hai token đã xuất hiện có logit $2$ và $-2$. Phạt lặp có xét dấu với $r=2$ cho ra gì?
*A) $1$ và $-4$
B) $1$ và $-1$
C) $4$ và $-1$
D) $0$ và $0$
E: Điểm dương thì chia, điểm âm thì nhân, để cả hai cùng giảm. Nếu chia cả hai, $-2$ thành $-1$ và token ấy lại được lợi.

Q: Lịch sử là A, B, A và luật cấm lặp cặp hai token. Token nào bị cấm ở bước tiếp theo?
A) A
*B) B
C) Mọi token
D) Chỉ EOS
E: Nối B vào sẽ tạo lại cặp A, B đã có. Nối A tạo cặp A, A chưa từng xuất hiện nên vẫn được.

Q: $P(A)=P(B)=0{,}5$. Xác suất viết xong hợp lệ là $0{,}9$ nếu đi A và $0{,}1$ nếu đi B. Trong các câu hợp lệ, nhánh A chiếm bao nhiêu?
A) $0{,}5$
B) $0{,}45$
*C) $0{,}9$
D) $0{,}1$
E: Phần hợp lệ của A là $0{,}45$, của B là $0{,}05$. Chia cho tổng $0{,}5$ được $0{,}9$. Số $0{,}45$ là khi quên bước chia.

Q: Một câu sinh xong trọn vẹn dưới ràng buộc ngữ pháp thì chắc chắn có tính chất nào?
A) Mọi thông tin trong đó đều đúng
B) Reward của nó cao
C) Nó không bao giờ hết ngân sách token
*D) Nó đúng cú pháp, còn nội dung thì phải chấm riêng
E: Ngữ pháp chỉ nhìn hình thức. Đúng sự thật hay đúng yêu cầu của tác vụ cần một phép kiểm tra khác.

Q: Tại một vị trí chỉ còn đúng một token hợp lệ. Vì sao có thể bỏ qua lượt chọn token ở đó?
*A) Sau khi cấm và chia lại, xác suất của token ấy bằng 1
B) Token ấy luôn có xác suất gốc cao nhất
C) Cache không cần cập nhật
D) Mô hình đã được huấn luyện trên JSON
E: Kết quả đã biết trước nên không cần bốc. Nhưng mô hình vẫn phải đọc token ấy để cache của các bước sau đúng.

[[/]]
