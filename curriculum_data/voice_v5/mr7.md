@lesson mr7 | MR7 | MR7 · Cross-Tokenizer và Heterogeneous-Teacher Distillation
@sig meaning.h3.p.mathdeep.anim.conceptlab.h3.ul.code.warn.reflist.h3.p.p.p.p.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Khi teacher và student cắt chữ theo hai kiểu
@short
Teacher khác tokenizer
@lede
Teacher bạn muốn học theo thuộc một họ mô hình khác, và nó cắt chữ khác hẳn student. Hai bên nói cùng một câu nhưng đếm token không giống nhau. Vậy so xác suất của họ kiểu gì cho đúng?
@studio
- Chuỗi “ab” có thể được viết ra bằng hai đường token. Dùng ví dụ này để giải thích cho một người bạn vì sao xác suất của một đường khác xác suất của cả chuỗi chữ.
- Tự cộng lại $0{,}3+0{,}2$ và nói rõ: cần thêm điều kiện gì thì xác suất của một đường mới bằng xác suất của chuỗi chữ?
- Viết bản quy ước cho một dự án nối hai tokenizer: xử lý Unicode, khoảng trắng và token kết thúc ra sao, lấy dữ liệu nào để khớp phép chiếu, đếm token của cả hai mô hình thế nào.
@body

[[0 meaning]]
.why Chương 6 phần lớn xét teacher và student cùng dòng dõi, chung tokenizer. Đó là trường hợp dễ. Muốn học từ những họ mô hình khác nhau, trước hết ta phải xác định được cái gì ở bên này tương ứng với cái gì ở bên kia: cả câu, từng token, hay trạng thái ẩn.
.learn
- Nói được vì sao KL theo từng token đòi hai bên phải chung một tập sự kiện.
- Phân biệt ba hướng nối: qua văn bản, qua xác suất, và qua trạng thái ẩn.
- Thiết kế một phép so có cả trường hợp cùng tokenizer lẫn khác tokenizer.
.pre B2 về token và tokenizer, TK3 về một chuỗi chữ có nhiều cách cắt, F2 về KL, MR1 và MR2 về hai kiểu dạy: qua câu chữ và qua xác suất.
.next MR8 về giữ kỹ năng cũ khi thầy đến lần lượt, MR9 về đánh giá, MR10 về cách dựng một nghiên cứu.
[[/]]

## MR7.1 | Hai bộ từ vựng, hai tập sự kiện

Ở các bài trước, công thức KL cộng theo token $v$ và ta chẳng bận tâm $v$ là gì, vì teacher và student có chung danh sách token. Giờ hãy lấy hai mô hình khác họ. Token số 42 của bên này có thể là “the”, bên kia là một dấu ngoặc. Đặt hai vector softmax cạnh nhau rồi trừ từng ô là so hai chuyện chẳng liên quan. Cắt cho hai vector bằng độ dài cũng không cứu được: phép tính chạy trơn tru, còn kết quả thì vô nghĩa. Bạn chỉ có thể so ở mức cả đoạn chữ, hoặc phải dựng một ánh xạ có ý nghĩa giữa hai bên.

[[3 mathdeep]]
% công thức (giữ nguyên): D_{\mathrm{KL}}(p\Vert q)=\sum_{v\in\mathcal V}p(v)\log\frac{p(v)}{q(v)}
.name KL chỉ có nghĩa khi hai bên nói về cùng sự kiện
.read
- \mathcal V :: Tập sự kiện **chung**. Cùng một chỉ số ở hai tokenizer không làm chúng thành cùng sự kiện.
- p(v),q(v) :: Hai xác suất của đúng một sự kiện $v$, mỗi mô hình cho một con số.
.whole Công thức nhân và cộng qua từng $v$, nên mỗi $v$ phải có cùng nghĩa ở cả hai phía. Nếu bộ từ vựng khác nhau, hãy định nghĩa ánh xạ sang một tập chung rồi mới viết công thức này.
.intuition Một từ có thể là một token ở tokenizer A nhưng thành nhiều mảnh ở tokenizer B.
.origin Các nghiên cứu về distillation khác tokenizer tìm cách ánh xạ theo ngữ cảnh, hoặc căn chỉnh hai không gian, để những phân phối có cấu trúc khác nhau trở nên so được.
[[/]]

[[4 anim]]
% scene=bpe id=anim-mr7-1
.lens Token sinh ra từ những cặp ký tự hay gặp trong dữ liệu huấn luyện. Nếu một tokenizer khác học trên dữ liệu khác, bước ghép đầu tiên có còn là “an” không?
[[/]]

[[5 conceptlab]]
% model=unicode id=mr7-lab-1
.lens Muốn nối hai tokenizer, ta thường dò theo vị trí byte trên cùng một chuỗi. Nhưng hai chuỗi trông y hệt nhau vẫn có thể khác byte. Đổi chữ "é" từ viết liền sang viết rời rồi thử từng kiểu chuẩn hóa: khi nào hai bên mới thật sự cùng một chuỗi?
[[/]]

## MR7.2 | Ba cây cầu có thể bắc

Vậy bắc cầu ở đâu? Ba hướng dưới đây đi từ dễ tới khó, và mỗi hướng giữ lại một phần thông tin khác nhau:

- **Qua văn bản.** Teacher viết ra chữ, student tự cắt lại bằng tokenizer của mình rồi học. Ta mất phần xác suất mềm, đổi lại không cần KL trên bộ từ vựng.
- **Qua xác suất.** Ánh xạ phân phối token của teacher sang token của student, dựa trên cách cắt và ngữ cảnh. Phải đo xem ánh xạ trung thành tới đâu.
- **Qua trạng thái ẩn.** Học một phép chiếu từ lớp ẩn của teacher sang lớp ẩn của student. Cách này cần ghép cặp vị trí và chọn lớp để căn, lại tốn bộ nhớ.

[[8 code]]
.title Một chữ, hai cách cắt
.prompt Hai tokenizer giả lập cắt “unbelievable” ở hai chỗ khác nhau. Trước khi chạy, hãy tự trả lời: token đầu tiên của mỗi bên kết thúc sau mấy ký tự? Vì sao so xác suất ở vị trí 1 lại vô nghĩa?
.explain Ghép lại thì cả hai đều ra đúng “unbelievable”, nên hai phép kiểm tra đều qua. Nhưng ở vị trí 1, bên A nói về “un” còn bên B nói về “unbeliev”. Cách cắt này do ta tự đặt. Để biết trong thực tế ra sao, hãy tải hai tokenizer thật và đếm số token của chúng trên cùng một đoạn toán, code hay tiếng Việt.
[[/]]

:::warn KL nhỏ chưa đủ
Một ánh xạ có thể cho KL rất thấp mà student vẫn viết kém đi. Hãy đo thêm likelihood trên văn bản, tỉ lệ căn sai token, chi phí, và điểm của nhiệm vụ cuối cùng.
:::

[[10 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MR7.3 | Đi hết một từ: “unbelievable”

Teacher cắt thành “un” và “believable”. Student cắt thành “unbeliev” và “able”. Token đầu của teacher dừng sau 2 ký tự, token đầu của student đi tới tận ký tự thứ 8. Dù cả hai tình cờ cùng mang số 42, xác suất của chúng vẫn nói về hai chuyện khác nhau. Thêm số 0 cho hai vector dài bằng nhau chỉ giúp phép tính chạy được. Trạng thái ẩn cũng vướng y như vậy: ở vị trí token thứ hai, hai mô hình đã đọc được lượng chữ khác nhau.

Cách chắc chắn nhất về ý nghĩa là lùi về thứ cả hai cùng có: *đoạn văn hoàn chỉnh*. Teacher đưa ra chuỗi ký tự, student cắt lại bằng tokenizer của mình rồi tối đa likelihood trên token của chính nó. Số token và vị trí khác nhau chẳng sao. Cái mất là phần mềm: một câu teacher viết ra không cho biết teacher nghĩ gì về những câu nó đã không viết. Thêm nữa, nếu teacher dùng beam search hay nhiệt độ thấp, tập câu thu được phản ánh phân phối sau bộ giải mã, đã lệch so với phân phối gốc của teacher.

Nếu vẫn muốn xác suất của một đoạn chữ, ta phải cộng qua **mọi đường token** giải mã ra đoạn chữ ấy, cùng với điều kiện kết thúc. Ở [TK3](lesson:tk-unigram), bạn đã cộng mọi cách cắt của một chuỗi theo đúng lối này. Bộ encode luôn trả về một cách cắt chuẩn, nhưng mô hình khi sinh chữ có thể đi đường khác mà vẫn ra cùng văn bản. Nhân các xác suất trên một đường chỉ cho xác suất của đường đó. Vì vậy một phương pháp nối hai tokenizer phải nói rõ nó đang xấp xỉ cái gì: xác suất của văn bản, ánh xạ token, hay sự tương ứng của trạng thái ẩn.

Hướng ánh xạ theo ngữ cảnh ghép các token, hoặc nhóm token, của hai bên dựa vào chuỗi và phần đã viết trước đó. Một token teacher có thể ứng với vài token student. Lúc ấy phải quyết định chia xác suất của teacher ra sao và student nhận loss ở vị trí nào. Cách làm vội là nhân xác suất các mảnh lại rồi nhét vào một ô của vector softmax. Nó hỏng vì bỏ quên bước chuẩn hóa và những cách viết tiếp đang cạnh tranh.

:::slow Nhét 0,3 vào ô "ab" thì hỏng ở đâu?
Teacher viết “a” với xác suất $0{,}6$, rồi sau “a” viết “b” hoặc “c”, mỗi bên một nửa. Vậy nó mở đầu bằng “ab” với xác suất $0{,}6\times0{,}5=0{,}3$. Student có cả token “ab” lẫn token “a”. Ghi $0{,}3$ vào ô “ab” và giữ $0{,}6$ ở ô “a”, cộng thêm $0{,}4$ của các chữ khác, tổng thành $1{,}3$. Trong $0{,}6$ ấy có một nửa đã đi vào “ab”, nên ô “a” chỉ còn $0{,}3$, dành cho trường hợp theo sau là “c”.
:::

Khi thử một ánh xạ, hãy đo tỉ lệ token không tìm được cặp, số cặp bị trùng, số chỗ lệch ranh giới, và xem các con số ấy thay đổi thế nào theo ngôn ngữ hay miền. Code, toán và ký tự hiếm thường là nơi cần nhìn kỹ nhất.

Hướng trạng thái ẩn đổi bài toán thành học một phép chiếu. Ta có thể ghép theo *đoạn chữ* thay vì theo số thứ tự token, nhưng cần nói rõ lấy lớp nào của hai mô hình, chiều vector bao nhiêu, chuẩn hóa ra sao, gộp nhiều token thành một đoạn thế nào. Sai số bình phương của phép chiếu có thể rất đẹp trong khi thông tin quyết định token kế tiếp đã rơi mất. Vì vậy vẫn phải kiểm tra điểm nhiệm vụ và các ranh giới từ một cách độc lập với loss căn chỉnh. Còn bộ nhớ: lưu trạng thái ẩn của teacher có thể tốn hơn nhiều so với lưu vài log-xác suất đã lấy mẫu như khi hai bên chung tokenizer.

Một thí nghiệm sòng phẳng nên có hai mức: trước hết cùng văn bản và cùng tokenizer, sau đó giữ student và ngân sách, chỉ đổi tokenizer. Thêm một đối thủ đơn giản là học thuần qua văn bản, để biết phần ánh xạ mềm có đáng công hay không. Giữ dữ liệu và tổng chi phí teacher như nhau, và báo số token của student, vì cùng số ký tự có thể tốn số token rất khác. Đừng quên thử các chuỗi có nhiều cách cắt và các dấu phân cách bắt buộc khi gọi công cụ. Ánh xạ tốt với từ phổ biến mà làm sai một dấu phân cách thì KL trung bình vẫn đẹp, còn agent thì hỏng hẳn.

## MR7.4 | Khóa đơn vị đo trước khi viết dòng mã đầu tiên

Cây cầu nào cũng hỏng nếu hai đầu cầu đặt lệch nhau từ đầu. Nếu bạn định làm một dự án nối hai tokenizer, hãy bắt đầu thật nhỏ: lấy vài chuỗi ngắn, căn theo byte hoặc ký tự, rồi xem mỗi token của từng bên phủ đoạn nào. Token thứ $i$ của teacher không có lý do gì ứng với token thứ $i$ của student. Hãy ghi lại các byte gốc, cách chuẩn hóa chữ, quy ước token đặc biệt và mẫu hội thoại, cách gộp xác suất và loss. Phiên bản tokenizer cũng là dữ liệu của thí nghiệm.

Dự án mẫu về byte ở MR10 chỉ kiểm tra hai việc: mã hóa rồi giải mã có ra lại chữ ban đầu không, và nhãn có dịch đúng một vị trí không. Nó chưa giải bài toán distillation khác tokenizer. Muốn đề xuất một phương pháp mới, bạn còn phải mô tả phân phối đích, cách ước lượng, cách xử lý khi có nhiều kiểu căn, và ngân sách. Tokenizer sai có thể làm đổi cả tập hành động của mô hình, nên reshape logit không phải lúc nào cũng sửa được.

[KD4](lesson:kd-contracts) trình bày cách chấm điểm khi hai bên chung tokenizer. Hãy coi đó là đường băng bằng phẳng: hiểu nó trước rất có ích, nhưng nó không làm thay việc căn chỉnh ở đây.

## MR7.5 | Hỏi teacher về chữ “ab” thế nào cho đúng?

Student có sẵn token “ab”. Teacher thì chỉ có “a” và “b”. Muốn biết teacher cho đoạn chữ “ab” xác suất bao nhiêu, ta bắt nó đi qua hai bước: “a”, rồi “b” khi đã có “a”, từ cùng một điểm bắt đầu và cùng quy ước về ranh giới. Nhưng nếu teacher *cũng* có token “ab”, hoặc có nhiều đường ra cùng một chữ, thì xác suất của một đường nhỏ hơn xác suất của cả đoạn chữ. Và dĩ nhiên, đừng bao giờ lấy xác suất token số 17 của teacher gán cho token số 17 của student chỉ vì trùng con số.

Nhiều API không cho bạn bắt teacher đi theo một đoạn chữ định sẵn. Khi đó vẫn còn cách: xin teacher viết, rồi cắt lại bằng tokenizer của student để làm dữ liệu huấn luyện. Chỉ cần nói rõ bạn đang ước lượng theo đường token hay chỉ dùng câu chữ làm nhãn. [OD3](lesson:od-query-design) giúp tách ba câu hỏi: giao diện trả về gì, phủ được những token nào, và từ đó được phép kết luận tới đâu.

## MR7.6 | Gộp token cho gọn có cứu được không?

Có một kết quả ở [IT4](lesson:it-relative-entropy) nghe rất hợp để dùng ở đây: nếu gộp các sự kiện lại cho thô hơn, KL không tăng. Thế là nhiều người nghĩ cứ gộp token thành nhóm rồi so là xong. Nhưng kết quả ấy cần hai phân phối **đã nằm trên cùng một tập**, và cùng một phép gộp áp dụng cho cả hai. Gộp “theo vị trí token” trên hai tokenizer khác nhau không đáp ứng được cả hai điều đó. Trước tiên phải chọn sự kiện chung: đoạn chữ, byte, hoặc một quy tắc căn. Nếu chỉ căn được thưa thớt vài chỗ, con số thu được là một đại lượng thay thế, chưa phải KL chính xác trên văn bản.

Khi đã có tập chung, [KL1](lesson:kl-partitions) cho bạn một công cụ hay: tách độ lệch thành phần giữa các nhóm và phần bên trong nhóm. Nhờ đó bạn biết phép đo đang bỏ qua loại khác biệt nào, về từ hay về cách cắt. Còn lấy hai mảng dài ngắn khác nhau, đệm số 0 rồi cộng, thì không có kết quả nào đứng sau.

## MR7.7 | $0{,}3$ hay $0{,}5$?

Ta đặt số cho câu chuyện nhiều đường ở trên. Teacher có thể viết ra chuỗi “ab” theo hai đường: đi thẳng qua token `ab` rồi kết thúc, xác suất $0{,}3$; hoặc `a`, `b` rồi kết thúc, xác suất $0{,}2$. Các đường còn lại, tổng $0{,}5$, ra những chữ khác. Vậy xác suất teacher viết chữ “ab” là $0{,}3+0{,}2=0{,}5$. Nhưng khi bạn đưa chữ “ab” vào hàm chấm điểm quen thuộc, nó encode thành đường chuẩn, tức đường đầu, và trả về $0{,}3$. Cả hai con số đều đúng, chỉ là chúng trả lời hai câu hỏi.

Giải mã rồi mã hóa lại không tự cộng các đường tương đương giúp bạn. Muốn gọi điểm của một đường là xác suất của chuỗi chữ, bạn cần biết mỗi chữ chỉ có đúng một đường, hoặc phải cộng hết các đường, việc thường rất tốn. Ngoài ra còn chuẩn hóa byte và Unicode, khoảng trắng, token đặc biệt, token kết thúc và chỗ cắt cụt. Hai chuỗi trông giống hệt trên màn hình vẫn có thể là hai sự kiện khác nhau dưới mắt mô hình.

:::far Cộng mọi đường, hay chỉ lấy một đường?
[CL3](lesson:cl-hmm) hỏi câu này với chuỗi trạng thái ẩn, TK3 với các cách cắt, còn [SD6](lesson:sd-decisions) với nhiều lời giải dẫn tới cùng một đáp án. Ở CL3 và TK3, quy hoạch động cộng hết được mà không phải liệt kê, vì phần sau chỉ cần biết ta đang đứng ở đâu. LLM thì nhớ cả đường đã đi: tới “ab” bằng một hay hai token, xác suất của chữ kế tiếp có thể khác nhau. Các đường không nhập lại được giữa chừng, nên phép cộng trở nên đắt.
:::

## MR7.8 | Chọn cầu nào thì ghi rõ cầu ấy

Quay lại ba cây cầu ở MR7.2, giờ đã rõ mỗi cây chở được gì. Cầu chiếu từ vựng dựng ánh xạ giữa xác suất hoặc đặc trưng. Cầu văn bản dùng câu trả lời đã giải mã làm nhãn. Cầu trạng thái ẩn phải căn lớp, vị trí và số chiều. Chúng không thay thế nhau, và gọi tất cả là "KL theo token" sẽ làm người đọc hiểu nhầm. X-Token Distillation v2 mô tả một phép chiếu từ vựng kèm bước tinh chỉnh tùy chọn; phần tóm tắt của bài không cho phép kết luận rằng hai tokenizer bất kỳ đều có ánh xạ giữ nguyên likelihood.

Bản quy ước nên ghi: chữ và byte gốc, cách chuẩn hóa, cách mã hóa của cả hai bên, ranh giới, đơn vị chấm điểm, phần nào của cầu được học và học trên dữ liệu nào. Rồi thử những ca khó với đúng bản cài đặt tokenizer của bạn: chữ “é” gõ liền và gõ tách dấu, khoảng trắng đầu dòng, dãy chữ số bị cắt, câu trả lời rỗng, token dừng. Khi báo ngân sách, ghi độ dài theo byte hoặc ký tự cùng số token của **từng** mô hình, vì một token của teacher không bằng một token của student. Trước khi diễn giải bất kỳ con số KL nào, xem lại các giả định về giao diện ở [KD4](lesson:kd-contracts).

[[32 quiz]]
.qs
Q: Hai mô hình khác tokenizer. Vì sao không được tính KL bằng cách ghép hai vector theo chỉ số?
A) Vì softmax không có gradient
*B) Vì cùng chỉ số nhưng là hai token khác nhau
C) Vì phép tính cần quá nhiều GPU
D) Vì khi đó top-p luôn bằng 1
E: KL so xác suất của cùng một sự kiện. Token số 42 ở hai bên có thể là hai đoạn chữ chẳng liên quan.

Q: Học qua văn bản (sequence-level) có lợi thế gì khi tokenizer khác nhau?
A) Student không cần cắt chữ thành token nữa
*B) Student học chữ của teacher bằng chính tokenizer của mình
C) Giữ được đầy đủ xác suất mềm của teacher
D) Không cần tới dữ liệu
E: Đoạn chữ là thứ cả hai bên cùng có, nên student chỉ việc cắt lại. Cái giá là mất phần xác suất mềm.

Q: Hai đường token cùng giải mã ra “ab”, xác suất $0{,}3$ và $0{,}2$. Đường đầu là đường chuẩn. Xác suất của đường chuẩn và của chữ “ab” lần lượt là bao nhiêu?
*A) $0{,}3$ và $0{,}5$
B) $0{,}5$ và $0{,}3$
C) $0{,}3$ và $0{,}3$
D) $0{,}2$ và $1$
E: Chữ “ab” xuất hiện khi mô hình đi bất kỳ đường nào trong hai đường, nên ta cộng lại. Bộ encode chỉ chọn một đường.

Q: Giải mã câu của teacher rồi mã hóa lại bằng tokenizer student. Ta đã có KL chính xác theo từng token giữa hai bộ từ vựng chưa?
A) Có, vì chữ giống hệt nhau
*B) Chưa, còn phải định nghĩa sự kiện chung, cách căn và cách chuẩn hóa
C) Có, chỉ cần cùng ngôn ngữ
D) Có, nếu hai bộ từ vựng cùng kích thước
E: Cắt khác nhau, kết thúc khác nhau, chuẩn hóa chữ khác nhau đều làm đổi sự kiện mà mỗi xác suất đang nói tới.

[[/]]

[[33 summary]]
.items
- KL theo token chỉ có nghĩa khi hai bên chung một tập sự kiện. Cùng chỉ số hay cùng độ dài vector chưa đủ.
- Xác suất của một đường token có thể nhỏ hơn xác suất của đoạn chữ, vì nhiều đường ra cùng một chữ.
- Đo riêng hai việc: ánh xạ trung thành tới đâu, và student làm bài tốt lên bao nhiêu.
[[/]]
