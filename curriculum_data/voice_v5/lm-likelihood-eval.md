@lesson lm-likelihood-eval | LM2 | Đánh giá Base LM: Perplexity, Sliding Windows & Target Accounting
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.quiz
@title
Chấm mô hình gốc bằng perplexity mà không đếm sai
@short
Perplexity: đếm cho đúng
@lede
Hai tài liệu dài bằng nhau, một bài có perplexity 2, bài kia có perplexity 32. Gộp lại được bao nhiêu? Nếu bạn vừa nhẩm ra 17, bài này dành cho bạn.
@studio
- Cùng một checkpoint, một phép đo nói nó dự đoán văn bản rất tốt, phép đo khác nói nó trả lời câu hỏi rất tệ. Hãy giải thích vì sao cả hai có thể cùng đúng.
- Vẽ hai cửa sổ chồng lên nhau trên một dãy sáu token. Tô màu những token được chấm ở mỗi cửa sổ, sao cho mỗi token được chấm đúng một lần.
- Soạn một bản ghi đánh giá đủ để người khác tính lại perplexity của bạn, và để họ biết có được so nó với một mô hình dùng tokenizer khác không.
@body

[[0 meaning]]
.why Perplexity trông như một con số đơn giản, nên người ta hay so nó giữa các bài báo mà không hỏi nó được đếm thế nào. Bài này chỉ cho bạn ba chỗ hay đếm sai: cách gộp, cửa sổ ngữ cảnh và đơn vị.
.learn
- Cộng tổng loss và số token trước, chia và lấy mũ sau cùng.
- Tạo mặt nạ chấm điểm cho các cửa sổ chồng nhau, không sót và không trùng.
- Đọc bits/byte, và tách khả năng dự đoán văn bản khỏi chất lượng khi sinh.
.pre F2 về cross-entropy, F8 về perplexity, IT8 về quy tắc chuỗi và cách lấy trung bình, TK3 về bit trên byte.
.next VR6 và SY1 về cách ghi chép, độ bất định và đánh giá.
[[/]]

## LM2.1 | Chấm bằng cách hỏi "bạn thấy câu này bất ngờ cỡ nào?"

Bạn có hai checkpoint và một tập văn bản giữ riêng. Muốn biết mô hình nào dự đoán văn bản tốt hơn, bạn không cần cho chúng viết gì cả. Cứ đưa văn bản thật vào, và ở mỗi vị trí hỏi: mô hình cho token thật sự đứng đó xác suất bao nhiêu? Lấy âm log của xác suất ấy, ta được độ bất ngờ. Cách đưa token thật làm ngữ cảnh như vậy gọi là *teacher forcing*.

Phép đo này khác với việc cho mô hình sinh rồi chấm đáp án. Một bên hỏi mô hình gán cho dữ liệu thật xác suất bao nhiêu, bên kia hỏi mô hình làm được gì khi đi cùng một bộ sinh cụ thể. Bạn thường cần cả hai.

Công thức thì bạn đã có. Theo quy tắc chuỗi ở [IT8](lesson:it-sequences), log-xác suất cả văn bản là tổng log-xác suất từng token khi biết phần đứng trước. [F8](lesson:g1-sampling) lấy trung bình tổng ấy rồi lấy mũ, và gọi kết quả là perplexity. Phần còn thiếu là đếm cho đúng khi có nhiều tài liệu, và khi văn bản dài hơn một lượt chạy.

Gọi $S$ là tổng âm log-xác suất, tính bằng nat (đơn vị khi dùng log tự nhiên), và $N$ là số token được chấm. Loss trung bình là $S/N$, và

$$\text{perplexity}=\exp(S/N)$$

Cho tài liệu A có 2 token với $S=2$, tài liệu B có 8 token với $S=16$. Gộp đúng cách: $(2+16)/(2+8)=1{,}8$, perplexity xấp xỉ $6{,}05$. Nếu tính loss trung bình của từng tài liệu trước, A được $2/2=1$, B được $16/8=2$, rồi lấy trung bình hai số ấy, bạn được $(1+2)/2=1{,}5$. Nó thấp hơn vì tài liệu 2 token bỗng nặng ngang tài liệu 8 token. Lấy trung bình của hai perplexity thì ra $(e+e^2)/2$, lại một số khác nữa.

Lỗi này hay ẩn trong mã chạy nhiều máy: mỗi máy tự tính perplexity rồi lấy trung bình. Cách đúng là mỗi máy gửi về $S$ và $N$, cộng hết lại, rồi mới chia và lấy mũ **một lần**.

[[4 anim]]
% scene=tokentree id=anim-lm-likelihood-eval-1
.lens Mỗi nhánh trên đường đi có một xác suất. Perplexity lấy log của chúng, tính trung bình rồi mới lấy mũ.
[[/]]

[[5 conceptlab]]
% model=reduction id=lm-likelihood-eval-lab-1
.lens Giữ nguyên loss trung bình của từng chuỗi, chỉ đổi số token. Con số nào đứng yên, con số nào chạy?
[[/]]

## LM2.2 | Văn bản dài hơn cửa sổ thì cắt thế nào?

Muốn cộng $S$ và $N$ cho đúng, mỗi token phải được chấm đúng một lần. Điều này dễ hỏng khi văn bản dài hơn một lượt đọc của mô hình và ta phải cắt nó ra. Lấy một dãy sáu token, đánh số từ 0 tới 5. Token đầu chỉ làm ngữ cảnh, nên có năm token cần chấm: 1 tới 5. Mô hình chỉ đọc được tối đa bốn token một lượt.

Cách tốt là cho các cửa sổ **chồng lên nhau**. Cửa sổ thứ nhất đọc $[0,1,2,3]$ và chấm $\{1,2,3\}$. Cửa sổ thứ hai đọc $[2,3,4,5]$ và chỉ chấm $\{4,5\}$. Token 3 có mặt lần nữa để làm ngữ cảnh, nhưng nó đã được chấm rồi, nên phải che đi. Quên che thì nó bị tính hai lần.

Cách trông gọn hơn là cắt rời: $[0,1,2,3]$ rồi $[4,5]$. Giờ hãy đếm. Trong mỗi mảnh, token đầu không có gì đứng trước nên không chấm được. Ta chỉ chấm được $\{1,2,3,5\}$, và token 4 biến mất mà không ai báo. Nếu thêm BOS (token đánh dấu mở đầu) vào đầu mỗi mảnh thì token 4 quay lại, nhưng mô hình phải đoán nó khi chỉ thấy BOS, chứ không thấy token 2 và 3.

Vậy trước khi so hai perplexity, hãy hỏi hai điều: có chấm cùng những token không, và mỗi token có được nhìn cùng lượng ngữ cảnh không? Khoảng cách giữa hai cửa sổ liên tiếp, ở ví dụ trên là 2 token, gọi là *bước trượt* (stride). Bước trượt ngắn hơn cho mỗi token nhiều ngữ cảnh hơn, đổi lại phải chạy nhiều lượt hơn. Ngữ cảnh dài hơn thường có lợi, tuy không có định lý nào bảo đảm một token cụ thể sẽ được đoán tốt hơn.

## LM2.3 | Chạy thử bằng tay trước khi tin con số

Token 4 biến mất mà perplexity in ra vẫn trông bình thường. Vì vậy trước khi chạy trên cả tập, hãy lấy một tài liệu ngắn, in ra từng token được chấm, phần ngữ cảnh nó thật sự nhìn thấy và log-xác suất của nó. Rồi kiểm tra: mỗi chỉ số có xuất hiện đúng một lần không? Vài phút này bắt được phần lớn các lỗi.

Những thứ nên soi kỹ là: cỡ cửa sổ và bước trượt; vị trí được đánh lại từ đầu ở mỗi cửa sổ hay theo cả tài liệu; cách dùng BOS và EOS; hai tài liệu có nhìn thấy nhau không; và phần đệm nằm bên nào. Với vài kiến trúc, riêng việc đánh số vị trí khác đi đã đổi kết quả. Nếu dùng cache hoặc attention cửa sổ trượt, hãy đọc thêm [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) để biết token thật sự nhìn thấy những gì.

Còn vài cái bẫy khi lấy log-xác suất:

- Dùng log-softmax của **mô hình gốc**. Thêm temperature hay top-p là bạn đang chấm một phân phối khác.
- Nếu một token thật có xác suất 0, loss là vô hạn, và đó là câu trả lời đúng. Cộng một $\varepsilon$ nhỏ cho đẹp số là đổi phép đo.
- Nhiều hàm tính loss đã tự dịch nhãn đi một vị trí. Đừng dịch thêm lần nữa.
- Xử lý riêng trường hợp không có token nào được chấm, để khỏi chia cho 0.

## LM2.4 | Đổi tokenizer là đổi thước đo

Giờ giả sử bạn đã đếm đúng từng token, cho cả hai mô hình. Vẫn còn một cách để so sai. Mô hình X có perplexity 16, mô hình Y có perplexity 4 trên cùng một đoạn 6 byte, và ai nhìn cũng nghĩ Y giỏi hơn hẳn. Nhưng cả hai có cùng tổng loss $S=12\ln2$ nat, tức 12 bit, vì chia cho $\ln2$ là đổi từ nat sang bit. Chúng thấy đoạn văn bất ngờ như nhau. Chỗ khác là cách cắt. Tokenizer của X cắt đoạn ấy thành 3 token, mỗi token 4 bit, nên perplexity là $2^4=16$. Tokenizer của Y cắt thành 6 token, mỗi token 2 bit, nên perplexity là $2^2=4$. Hai mô hình ngang nhau. Y chỉ chia cùng một hóa đơn cho nhiều token hơn.

Muốn so công bằng, ta quy về một đơn vị không phụ thuộc tokenizer, là byte của văn bản gốc:

$$\text{bits/byte}=\frac{S}{\ln2\times(\text{số byte được chấm})}$$

Cả X và Y đều được $12/6=2$ bits/byte. Đây là phép đổi đơn vị bạn đã làm ở B2 và TK3, và [IT10](lesson:it-compression) cho nó một nghĩa rất cụ thể: 12 bit gần đúng là độ dài file nén nếu dùng mô hình làm máy nén. Con số này chỉ có nghĩa nếu hai bên chấm cùng văn bản, cùng phần byte, tiền xử lý như nhau, và xử lý giống nhau các token ranh giới vốn không ứng với byte nào.

Phép đổi này còn bỏ qua một chi tiết. Cùng một đoạn chữ có thể tách thành token theo nhiều cách, như ví dụ ở [TK3](lesson:tk-unigram). Ta chỉ chấm một cách tách, nên con số thu được là chi phí của **đường tách ấy**, chưa phải của đoạn chữ khi gộp mọi cách.

Khi báo cáo, hãy tách theo ngôn ngữ, lĩnh vực và độ dài. Đưa cả con số gộp theo token hoặc byte, lẫn con số trung bình theo nhóm nếu bạn quan tâm tới những nhóm nhỏ. Chọn cách đo trên tập dev, để tập kiểm tra cho lần cuối.

## LM2.5 | Bản ghi để người khác tính lại được

Nếu báo cáo chỉ ghi perplexity $6{,}05$, không ai kiểm tra được con số ấy. Hãy lưu thêm: checkpoint, phiên bản tập văn bản, tokenizer và cách chuẩn hóa, cách chấm và các cửa sổ, chỉ số những token được chấm, tổng loss, số token và số byte. Có $S$, $N$ và số byte, người đọc tự tính lại được mọi con số trong bài này.

Nếu muốn nói hai checkpoint hơn kém nhau có đáng tin không, hãy so theo cặp trên từng tài liệu hoặc từng nhóm nguồn. Các token trong cùng một tài liệu liên quan chặt với nhau, nên coi mỗi token là một quan sát độc lập sẽ làm sai số trông nhỏ hơn thật. [ST2](lesson:st-testing-bootstrap) đã gặp đúng cái bẫy này với 800 lần sinh từ 100 câu hỏi; ở đây tài liệu giữ vai của câu hỏi.

Còn nếu điều bạn thật sự cần là một trợ lý trả lời tốt, hãy bổ sung các thước đo tác vụ, kèm bộ sinh và ngân sách.

[[17 code]]
.title LM2 · Kiểm tra từng token được chấm
.prompt Với hai cách cắt cửa sổ ở LM2.2, hãy tự liệt kê token được chấm và token bị sót trước khi chạy. Rồi thử đổi cửa sổ thứ hai thành `(1, 5)`: chuyện gì xảy ra với token 5?
.explain Tập `seen` là chìa khóa: nó nhớ những token đã chấm nên không token nào bị tính hai lần. Hàm `corpus_perplexity` nhận từng cặp tổng loss và số token, cộng hết rồi mới lấy mũ, đúng cách gộp ở LM2.1.
[[/]]

## LM2.6 | Vì sao 2 và 32 gộp lại thành 8

Trở lại câu đố đầu bài. Hai tài liệu có cùng số token, perplexity 2 và 32. Trung bình cộng là 17, nhưng perplexity của cả tập là 8.

Đổi sang bit thì thấy ngay. Perplexity là 2 mũ số bit trung bình mỗi token, nên perplexity 2 nghĩa là mỗi token tốn 1 bit, còn perplexity 32 nghĩa là mỗi token tốn 5 bit, vì $2^5=32$. Trung bình là 3 bit, và $2^3=8$. Phép trung bình phải làm ở **log** rồi mới lấy mũ. Nếu tài liệu thứ nhất dài gấp ba, mỗi token vẫn có một phiếu như nhau, nên loss gộp là $(3\times1+1\times5)/4=2$ bit và perplexity gộp là 4.

Vẫn có lúc nên lấy trung bình theo tài liệu, khi bạn hỏi một câu khác. "Mỗi token khó đoán cỡ nào?" thì gộp theo token. "Một tài liệu điển hình khó cỡ nào?" thì có thể cho mỗi tài liệu một phiếu. Với một tập có vài tài liệu cực dài, hai câu trả lời có thể rất xa nhau. Hãy ghi cách gộp ngay cạnh con số, nhất là khi bạn định đặt nó bên cạnh kết quả của người khác.

:::far Câu hỏi về mẫu số còn trở lại
Cộng tử số, cộng mẫu số, rồi mới chia: OP3 cần điều này để gom gradient từ nhiều micro-batch cho đúng, và IT8.6 cho thấy cùng một dữ liệu có thể ra ba "KL trung bình" khác nhau. Lát nữa [SF3](lesson:sft-packing) gặp lại nó khi chia loss cho số token hay số ví dụ, rồi [PG5](lesson:pg-weighting) khi gộp loss của các câu trả lời dài ngắn khác nhau. Lần nào cũng nên hỏi: mỗi phiếu thuộc về một token, một tài liệu, hay một máy?
:::

[[22 summary]]
.items
- Hai perplexity chỉ so được khi chấm cùng những token, với cùng ngữ cảnh và cùng đơn vị.
- Cửa sổ chồng nhau để có ngữ cảnh, nhưng mỗi token chỉ được chấm đúng một lần.
- Khi tokenizer khác nhau, hãy dùng bits/byte, và ghi rõ tiền xử lý cùng cách tính các token ranh giới.
[[/]]

[[23 reflist]]
[[/]]

[[24 quiz]]
.qs
Q: Hai tài liệu có (tổng loss, số token) là $(2,\,2)$ và $(16,\,8)$. Perplexity của cả tập là bao nhiêu?
A) $\exp(1{,}5)$
*B) $\exp(1{,}8)$
C) $\exp(18)$
D) Trung bình cộng của $e$ và $e^2$
E: Cộng trước, chia sau: $18/10=1{,}8$. Kết quả $1{,}5$ xuất hiện khi cho tài liệu 2 token nặng ngang tài liệu 8 token.

Q: Cửa sổ đầu gồm token 0 tới 3 và đã chấm 1, 2, 3. Cửa sổ sau gồm token 2 tới 5 thì chấm những token nào?
A) 3, 4, 5
B) 2, 3, 4, 5
C) 2, 3
*D) 4, 5
E: Token 2 và 3 đã được chấm ở cửa sổ đầu, giờ có mặt chỉ để làm ngữ cảnh. Chấm lại là đếm hai lần.

Q: Hai mô hình dùng tokenizer khác nhau. Mô hình có perplexity theo token thấp hơn có chắc dự đoán văn bản tốt hơn không?
*A) Không, phải quy về cùng văn bản và cùng đơn vị đã
B) Có
C) Có, nếu nó lớn hơn
D) Có, nếu bước trượt của cửa sổ bằng nhau
E: Tokenizer cắt nhỏ hơn thì mỗi token dễ đoán hơn. Trong bài, hai mô hình có cùng tổng loss mà perplexity là 16 và 4.

Q: Khi tính perplexity của mô hình gốc, ta lấy log-xác suất nào?
A) Log-xác suất sau top-p, như lúc sinh
B) Điểm của bộ chọn câu trả lời
*C) Log-xác suất mô hình gốc gán cho token thật
D) Reward ở cuối câu
E: Perplexity đo xem mô hình gán xác suất bao nhiêu cho dữ liệu thật. Nắn phân phối trước khi chấm là đo một thứ khác.

Q: Hai tài liệu có cùng số token, perplexity 2 và 32. Perplexity gộp là bao nhiêu?
A) 17
*B) 8
C) 34
D) 16
E: Trung bình ở log cơ số 2: $(1+5)/2=3$ bit, rồi $2^3=8$. Số 17 là trung bình cộng thẳng, sai vì perplexity là hàm mũ.

[[/]]
