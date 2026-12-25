@lesson b-token | B2 | Tokenization & Embedding: Model "nhìn" văn bản như thế nào
@sig meaning.p.h3.cards2.anim.conceptlab.h3.p.ol.viz.p.h3.ul.anim.h3.p.code.h3.ul.summary.reflist.h3.p.p.p.p.h3.p.p.h3.p.p.h3.p.p.code.reflist.p.p.quiz
@title
Token và embedding: mô hình "nhìn" văn bản như thế nào
@short
Tokenization và embedding
@lede
Mô hình ngôn ngữ không đọc chữ cái, cũng không đọc từ. Nó đọc các token, tức những mảnh văn bản được cắt theo thống kê. Biết văn bản bị cắt ra sao, bạn sẽ hiểu được khá nhiều hành vi kỳ lạ của mô hình.
@studio
- Kể cho một bạn mới học: từ lúc gõ một câu tới lúc mô hình nhận được dãy số, văn bản đi qua những bước nào? Bước chuẩn hóa Unicode, bước BPE và bước chèn token đặc biệt khác nhau ở đâu?
- Với dãy ID $[256,10,257,20,258]$ và mặt nạ $[0,0,0,1,1]$, tự dựng đầu vào, nhãn và mặt nạ của nhãn sau khi dịch một vị trí. Rồi từ tổng loss 10 nat trên 20 byte, tính ra số bit trên mỗi byte.
- Mở tokenizer của nanochat ở đúng phiên bản bài này dùng. Soạn một câu tiếng Việt có dấu và một câu người dùng cố tình gõ chuỗi giống dấu phân vai. Hai câu được mã hóa thế nào, có gì khác điều bạn đoán?
@body

[[0 meaning]]
.why Tokenizer quyết định mô hình được nhìn thấy những mảnh nào và được chọn những mảnh nào để viết tiếp. Embedding biến số hiệu của mỗi mảnh thành một vector học được. Nếu không nắm hai bước này, bạn rất dễ so nhầm xác suất, loss hay độ giống nhau giữa hai mô hình.
.learn
- Hiểu văn bản trở thành token ID ra sao, và BPE học từ điển rồi dùng từ điển thế nào.
- Giải thích vì sao cách cắt token ảnh hưởng tới việc đếm chữ, làm toán và chi phí, mà không đổ mọi lỗi cho tokenizer.
- Phân biệt vector tra bảng, trạng thái ẩn theo ngữ cảnh và vector của cả câu.
- Biết cần khớp những gì trước khi chưng cất hoặc so sánh hai mô hình.
.pre B1 cho vector và tích vô hướng, vì mỗi token rồi sẽ thành một vector. F2 cho log-xác suất cùng hai đơn vị nat và bit, cần ở phép đổi đơn vị cuối bài.
.next TK1 đến TK3 đi sâu vào Unicode, BPE và xác suất của các cách cắt. EM1 đến EM3 nói về embedding. SF2 và SF3 dùng token cho hội thoại và ghép batch, KD4 cho chấm điểm khi chưng cất.
[[/]]

Mô hình chỉ làm việc với số. Vì vậy trước khi vào mô hình, văn bản phải được đổi thành một dãy số nguyên gọi là token ID. Giả sử câu của bạn thành $[7,23]$: hai con số ấy chỉ là số thứ tự trong một cuốn từ điển cụ thể. Mang sang từ điển khác, số 7 có thể là một mảnh hoàn toàn khác. Số 23 cũng không "lớn hơn" số 7 theo bất kỳ nghĩa nào về nội dung.

## B2.1 | Ba cách cắt văn bản

Muốn lập từ điển, việc đầu tiên là chọn cỡ của mỗi mảnh. Cắt nhỏ hay cắt to đều có cái giá riêng.

[[3 cards2]]
.cards
- Theo ký tự :: Từ điển rất nhỏ và hầu như không gặp mục lạ. Đổi lại, chuỗi dài lê thê, mà phép attention (F6) so mọi token với mọi token nên chi phí tăng theo bình phương độ dài.
- Theo từ :: Chuỗi ngắn. Nhưng từ điển phình rất to, và gặp tên riêng hay lỗi gõ chưa từng thấy thì chịu.
- Theo mảnh từ (subword) :: Nằm ở giữa: từ hay gặp giữ nguyên, từ hiếm ghép từ các mảnh nhỏ. Hầu hết LLM hiện nay chọn cách này.
[[/]]

[[4 anim]]
% scene=bpe id=anim-b-token-1
.lens Đếm số token ở lề phải sau mỗi lần ghép. Vì sao cặp "a" và "n" được ghép đầu tiên?
[[/]]

[[5 conceptlab]]
% model=bpe id=b-token-lab-1
.lens Tăng dần số lần gộp. Trước mỗi lần, tự đếm cặp nào hay gặp nhất, nhớ nhân với số lần xuất hiện của từ.
[[/]]

## B2.2 | Byte-Pair Encoding (BPE): gộp dần các cặp hay gặp

Mảnh nào thì đáng có mặt trong từ điển? BPE trả lời bằng thống kê. Nó vốn là một thuật toán nén dữ liệu (Gage, 1994), được Sennrich và cộng sự (2016) mang sang xử lý ngôn ngữ. Cách làm gọn tới mức bạn tự viết được trong vài chục dòng:

1. Bắt đầu với từ điển chỉ gồm các ký tự đơn lẻ.
2. Đếm trong toàn bộ dữ liệu xem **cặp token đứng cạnh nhau** nào xuất hiện nhiều nhất.
3. Gộp cặp đó thành một token mới, thêm vào từ điển.
4. Lặp lại cho tới khi từ điển đủ lớn.

[[9 viz]]
% id=bpe
[[/]]

Nhiều tokenizer bắt đầu từ byte thay vì từ ký tự. Mỗi byte, đơn vị lưu trữ của máy tính, chỉ nhận một trong 256 giá trị, và văn bản nào cũng lưu được thành một dãy byte theo chuẩn UTF-8. Lấy 256 giá trị ấy làm các mục đầu tiên của từ điển thì sẽ không còn chuyện "gặp ký tự lạ thì bó tay", miễn là bước tiền xử lý không làm rơi mất gì.

Lợi ích ấy chỉ dừng ở chỗ văn bản *biểu diễn được*. Mô hình có hiểu một ngôn ngữ hiếm hay không là chuyện của dữ liệu huấn luyện. TK1 và TK2 sẽ nói rõ các điều kiện đi kèm.

## B2.3 | Những hành vi "kỳ lạ" bắt nguồn từ cách cắt

Có những việc trẻ con làm được mà mô hình lại vấp. Cách cắt token giải thích được một phần, dù kiến trúc và dữ liệu cũng góp vào.

- **Đếm chữ cái.** Khi cả một từ nằm gọn trong một, hai token, ranh giới giữa các chữ cái bị che đi. Mô hình phải nhớ cách đánh vần của token thay vì nhìn thấy nó.
- **Số học.** Cùng một con số có thể bị cắt chỗ này ba chữ số, chỗ kia hai chữ số, khiến việc gióng hàng đơn vị với hàng đơn vị khó hơn.
- **Ngôn ngữ và lĩnh vực.** Số token trên mỗi byte thay đổi theo tokenizer, chữ viết và loại nội dung. Hãy đo trên đúng loại văn bản của bạn, đừng mặc định câu tiếng Việt nào cũng tốn token hơn câu tiếng Anh.
- **Cỡ từ điển.** Từ điển lớn thường làm chuỗi ngắn lại, nhưng bảng embedding và lớp đầu ra to lên theo. Nếu đổi luôn cả quy tắc tiền xử lý thì chưa chắc chuỗi ngắn hơn.

[[13 anim]]
% scene=contrast id=anim-b-token-2
.lens Sau khi có token, mỗi token thành một điểm trong không gian. Hình này cho thấy huấn luyện có thể kéo cặp đúng lại gần và đẩy cặp sai ra xa.
[[/]]

## B2.4 | Embedding: từ số hiệu tới vector

Số thứ tự trong từ điển không mang nghĩa, vậy mô hình tính toán với cái gì? Nó giữ một bảng $V$ hàng, $D$ cột: mỗi token trong từ điển có một hàng gồm $D$ số. Thấy ID 7 thì lấy hàng số 7, không tính toán gì thêm. Các số trong bảng được học cùng mô hình, hoặc được giữ cố định nếu ta muốn.

Hàng ấy là một vector đúng nghĩa ở B1, nên ta đo được hai token gần hay xa nhau bằng tích vô hướng hoặc cosine. Người ta hay nói "token gần nghĩa thì vector gần nhau". Điều đó có thể đúng, nhưng còn tùy mục tiêu huấn luyện, dữ liệu và cách đo khoảng cách. EM2 có những phản ví dụ cụ thể.

Cũng nên tách ba thứ hay bị gọi chung là "embedding". Hàng trong bảng thì cố định cho mỗi token: chữ "đá" trong "đá bóng" và trong "hòn đá" lấy ra cùng một hàng. Trạng thái ẩn, tức vector của token ấy sau khi đã đi qua vài lớp của mô hình, thì đã đổi theo ngữ cảnh. Còn vector của cả câu phải được gộp lại từ nhiều trạng thái.

Nhiều mô hình dùng chung một bảng cho đầu vào và lớp đầu ra (weight tying), khi đó bảng nhận gradient từ cả hai phía. EM1 đến EM3 sẽ suy ra chi tiết.

[[16 code]]
.title Tự cài BPE trên một kho chữ nhỏ
.prompt Kho chữ gồm "fast" 4 lần, "faster" 3 lần, "tall" 5 lần, "taller" 4 lần; ký tự `_` đánh dấu hết từ. Hãy cài BPE: mỗi vòng đếm các cặp token liền kề (có nhân tần suất) rồi gộp cặp phổ biến nhất. In ra 6 lần gộp đầu tiên. Trước khi chạy, đoán xem "fast" hay "tall" thành token trước.
.explain Ba lần gộp đầu tạo ra "tall", vì nó xuất hiện 9 lần trong tall và taller. Ba lần sau tạo ra "fast", xuất hiện 7 lần. Sau 6 bước, "faster" và "taller" được ghép từ từ gốc cộng "e" và "r". Chạy thêm một bước nữa, "er" cũng được gộp: thuật toán không biết gì về ngữ pháp mà vẫn tìm ra hậu tố này.
[[/]]

## B2.5 | Token trong post-training và đánh giá

Một khóa học về RL và chưng cất dành nhiều chỗ cho tokenizer vì token là đơn vị của mọi con số ta sẽ so sánh: xác suất, loss và KL đều tính trên từng token. Bốn chỗ sau đây rất hay sai.

- **Chưng cất theo từng token.** Ở kiểu chưng cất này, student học theo phân phối xác suất mà teacher đưa ra ở mỗi vị trí. Vì vậy hai bên phải hiểu mỗi token giống nhau, tại cùng một điểm trong câu. Nếu chỉ khác số thứ tự, ta đổi lại thứ tự là so được. Nếu cắt câu ở những chỗ khác nhau thì phải đổi cách làm, chẳng hạn cho teacher viết ra văn bản rồi để student tự cắt lại và học theo.
- **Ranh giới giữa prompt và câu trả lời.** Tách token riêng phần prompt có thể ra kết quả khác với phần đầu của "prompt cộng câu trả lời", vì token có thể gộp qua ranh giới. Token đặc biệt giúp ngăn chuyện đó, nhưng bạn vẫn nên nhìn thẳng vào ID thật (SF2, TK1).
- **Token đặc biệt.** Một token điều khiển do hệ thống chèn vào khác với một chuỗi trông giống hệt do người dùng gõ. Cũng cần lưu lại cách xử lý token kết thúc, token đệm và cách giải mã.
- **So hai mô hình khác tokenizer.** Perplexity ở F2 tính từ loss trung bình trên mỗi token. Token của hai bên dài ngắn khác nhau, nên hai con số không cùng đơn vị và không so được. Đổi sang bit trên mỗi byte thì gần hơn, với điều kiện cùng văn bản, cùng ngữ cảnh và cùng cách tính token kết thúc.

[[19 summary]]
.items
- BPE học thứ tự ưu tiên gộp từ dữ liệu, rồi dùng lại đúng thứ tự ấy khi mã hóa. WordPiece và Unigram cắt câu theo những thuật toán khác.
- Bắt đầu từ byte thì văn bản nào cũng biểu diễn được, nhưng biểu diễn được chưa có nghĩa là mô hình hiểu. Chuẩn hóa và giải mã cũng có thể làm văn bản đổi đi.
- Vector gần nhau hay xa nhau tùy mục tiêu huấn luyện và cách đo. Khi so hai mô hình, hãy bảo đảm chúng chấm cùng một văn bản, bằng cùng một đơn vị.
[[/]]

[[20 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## B2.6 | Cùng cỡ từ điển chưa phải cùng từ điển

Hai mô hình đều ghi "100.000 token". Logit là điểm số mô hình chấm cho từng ID trước lúc đổi thành xác suất. Ta có thể trừ logit của hai bên cho nhau không? Chưa. ID 42 bên này có thể là "nhà", bên kia là một dấu phẩy. Trừ như vậy là so hai hành động khác nhau. Nếu hai từ điển chứa cùng các mảnh, chỉ khác thứ tự, bạn sắp xếp lại logit rồi so bình thường.

Khó hơn là khi chỗ cắt khác nhau. Teacher cắt "abcd" thành $[\text{ab},\text{cd}]$, student cắt thành $[\text{a},\text{bcd}]$. Token đầu của teacher nói "đoạn tiếp theo là ab", token đầu của student nói "đoạn tiếp theo là a". Lấy $\log p(\text{ab})-\log p(\text{a})$ thì vẫn ra một con số, nhưng nó không phải là số hạng KL nào cả. KL ở F2 so hai phân phối trên cùng một tập lựa chọn, và mỗi số hạng lấy xác suất hai bên gán cho *cùng một* kết quả. Ở đây hai xác suất thuộc về hai kết quả khác nhau.

Lối thoát là chưng cất ở mức văn bản: teacher viết ra câu trả lời, student cắt lại theo tokenizer của mình rồi học bằng SFT, tức học có giám sát trên văn bản ấy như trên mọi dữ liệu khác. Tín hiệu lúc này chỉ còn là câu chữ, không có phân phối ở từng bước. Trước khi chạy on-policy distillation, kiểu chưng cất mà teacher chấm từng token do student viết, hãy giải mã thử từng token ở cả hai bên, và kiểm tra token đặc biệt, token kết thúc cùng cách xử lý khoảng trắng.

Thêm một chi tiết dễ bất ngờ: một token chưa chắc là một ký tự trọn vẹn. Một emoji gồm nhiều byte có thể nằm rải trên vài token. Giải mã từng token riêng bạn sẽ thấy ký tự lỗi, còn giải mã cả chuỗi thì đúng. Vì vậy hãy giữ văn bản gốc để chấm bài, và chỉ dùng số token để báo chi phí.

Muốn đọc nguồn gốc của BPE trong xử lý ngôn ngữ, bạn xem [bài báo của Sennrich và cộng sự](https://aclanthology.org/P16-1162/).

## B2.7 | Thử tokenizer bằng những chuỗi khó

Khi nhận một tokenizer mới, hãy thử nó với bốn chuỗi: một câu tiếng Việt có dấu, một câu có nhiều khoảng trắng liền nhau, một emoji ghép từ nhiều phần, và một đoạn chữ trông giống dấu phân vai như `<|assistant_start|>`. Mã hóa rồi giải mã, xem có nhận lại đúng chuỗi cũ không.

Nếu không khớp, khoan kết luận là lỗi. Có tokenizer chủ động chuẩn hóa văn bản. Chữ "ế" có thể lưu thành một ký tự dựng sẵn, hoặc thành chữ "e" kèm hai dấu rời. Hai cách nhìn y hệt nhau nhưng khác byte, nên token ID khác nhau cũng là bình thường. Cũng vì vậy, đếm ký tự trên màn hình không cho bạn biết số byte hay số token.

Lab ở cuối bài chỉ đổi văn bản thành byte rồi đổi ngược lại, chưa phải BPE, cũng không phải tokenizer của nanochat, dự án mã nguồn mở mà N5 sẽ đọc vì nó đi trọn con đường từ tokenizer tới RL. Trong phiên bản nanochat mà khóa học dùng, lớp `RustBPETokenizer` học từ điển bằng rustbpe và mã hóa bằng tiktoken, còn token đặc biệt được đăng ký riêng. Dấu phân vai do phần dựng hội thoại chèn vào. Đừng bao giờ coi chữ người dùng gõ là token điều khiển chỉ vì nó trông giống.

## B2.8 | Lần đầu mở mã nanochat, đọc gì trước?

Bạn mở `nanochat/tokenizer.py` và mang theo ba câu hỏi: văn bản thành ID thế nào, một cuộc hội thoại được dựng ra sao, và mặt nạ có nghĩa gì? Hàm `render_conversation` trả về ID kèm mặt nạ đánh dấu những token được tính loss. Hàm `render_for_completion` thì chuẩn bị phần mở đầu để mô hình viết tiếp, nên không cần nhãn cho cả đoạn. Hãy lần theo một ví dụ hỏi đáp thật ngắn qua hai hàm này trước khi nhìn tới trọng số.

Sau đó đọc `scripts/tok_train.py` và `scripts/tok_eval.py` để biết file nào được lưu, chỉ số nào được đo. Khi ghi chép, nhớ ghi mã SHA của phiên bản đang đọc. "Bản mới nhất" tuần này và tuần sau là hai thứ khác nhau, và trộn kết quả của hai phiên bản tokenizer thì gần như không gỡ ra được.

## B2.9 | Dịch một vị trí, và đổi sang bit trên byte

Chuyện token nào được tính loss và chuyện so hai tokenizer ở B2.5 đều quy về một phép tính nhỏ mà ai huấn luyện mô hình cũng phải làm đúng.

Phép thứ nhất là dịch nhãn. Cho ID $[256,10,257,20,258]$ và mặt nạ $[0,0,0,1,1]$, nghĩa là chỉ hai token cuối được tính loss. Mô hình đọc token này để đoán token kế tiếp, nên:

- đầu vào bỏ token cuối: $[256,10,257,20]$;
- nhãn bỏ token đầu: $[10,257,20,258]$;
- mặt nạ đi theo *nhãn*, nên cũng bỏ phần tử đầu: $[0,0,1,1]$.

:::slow Vì sao mặt nạ bỏ phần tử đầu chứ không bỏ phần tử cuối?
Mỗi ô của mặt nạ gắn với một token và nói token ấy có đáng học không. Sau khi dịch, ô thứ nhất của nhãn chứa token thứ hai, là số 10, nên ô thứ nhất của mặt nạ mới phải là ô của token thứ hai. Các ô sau cũng lùi một bước như vậy. Token 256 đứng đầu câu không bao giờ là nhãn, vì trước nó chẳng có gì để dựa vào mà đoán, nên ô của nó bị bỏ.
:::

Nếu lỡ tay bỏ phần tử cuối của mặt nạ, bạn được $[0,0,0,1]$. Độ dài vẫn khớp, mã vẫn chạy, chỉ là một nhãn đáng học đã bị bỏ qua. Loại lỗi im lặng này rất khó tìm. Bạn thử chèn thêm kết quả trả về của một công cụ vào giữa, rồi chỉ ra token nào do mô hình viết, token nào do môi trường trả về, và token nào nên tính loss.

Phép thứ hai là đổi đơn vị. Hai tokenizer cắt cùng một văn bản thành số token khác nhau, nên loss trung bình trên mỗi token không so được. Loss tính bằng log tự nhiên nên có đơn vị nat, và F2 đã cho biết đổi cơ số log chỉ là đổi đơn vị. Ta lấy tổng loss, chia $\ln2$ để ra bit, rồi chia cho số byte gốc, là thứ không phụ thuộc tokenizer. Với 10 nat trên 20 byte:

$$\frac{10}{20\ln2}\approx0{,}72135\ \text{bit/byte}$$

Đổi mẫu số chỉ giải quyết chuyện đơn vị. Bộ dữ liệu, cách cắt ngữ cảnh và cách tính token đặc biệt vẫn phải giống nhau thì so sánh mới công bằng.

:::far Bit trên byte cũng là một tỉ lệ nén
F2 đọc $-\log_2 p$ là số bit cần để báo một kết quả. Cộng trên cả văn bản, tổng loss tính bằng bit là độ dài lý tưởng của file nén khi dùng mô hình làm máy nén, và chia cho số byte gốc thì ra tỉ lệ nén. IT10 viết hẳn một máy nén như thế, rồi hỏi nén giỏi có phải là thông minh không. BPE cũng sinh ra từ việc nén dữ liệu.
:::

[[35 code]]
.title Lab · Byte UTF-8, mặt nạ nhãn và bit trên byte
.prompt Đoán trước: câu "Tiếng Việt có dấu" có 17 ký tự, vậy bao nhiêu byte? Emoji ghép trong lab gồm mấy mã ký tự? Mặt nạ của nhãn sau khi dịch là gì? Viết ra giấy rồi mới mở lời giải.
.explain Câu tiếng Việt dài 24 byte vì chữ có dấu tốn 2 tới 3 byte. Emoji nhìn như một hình nhưng gồm 4 mã ký tự và 15 byte. Chữ "ế" dựng sẵn và chữ "e" kèm hai dấu rời cho hai dãy byte khác nhau. Mặt nạ sau khi dịch là $[0,0,1,1]$, và phép đổi đơn vị cho $0{,}7213$ bit trên byte.
[[/]]

[[36 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Khi bắt tay vào dữ liệu hội thoại, bạn đọc [SF2](lesson:sft-data) về khuôn hội thoại, ranh giới token và các token kết thúc, rồi [SF3](lesson:sft-packing) về cách ghép nhiều ví dụ độc lập vào một hàng.

Còn nếu muốn hiểu kỹ hơn những gì vừa học, có hai mạch để đi tiếp. Mạch tokenizer: [TK1](lesson:tk-text) → [TK2](lesson:tk-bpe) → [TK3](lesson:tk-unigram). Mạch embedding: [EM1](lesson:em-lookup) → [EM2](lesson:em-objectives) → [EM3](lesson:em-sentence).

[[39 quiz]]
.qs
Q: Teacher và student đều có từ điển 100.000 mảnh, nhưng hai từ điển được học riêng. Vì sao chưa thể trừ log-xác suất của hai bên cho nhau theo từng ID?
A) Vì log-xác suất của hai bên nằm trên hai thang đo khác nhau
*B) Vì một ID có thể ứng với hai mảnh văn bản khác nhau
C) Vì hai mô hình phải có cùng số chiều của trạng thái ẩn
D) Vì hai mô hình có thể gán xác suất cao cho hai ID khác nhau
>A) Log-xác suất của hai bên cùng thang đo: đều là log của một số từ 0 tới 1. Cái chưa khớp là hai con số ấy đang nói về hai mảnh chữ khác nhau.
>C) Trạng thái ẩn dài bao nhiêu cũng được, vì ta so ở đầu ra. Điều phải khớp là ID 42 bên này và bên kia chỉ cùng một mảnh văn bản.
>D) Hai mô hình nghĩ khác nhau là chuyện bình thường, và đó chính là thứ phép trừ muốn đo. Trước hết hai bên phải nói về cùng một mảnh đã.
E: Trừ theo ID chỉ có nghĩa khi hai bên nói về cùng một lựa chọn, tại cùng một điểm trong câu. Nếu chỉ khác thứ tự ID thì sắp xếp lại là xong; nếu chỗ cắt khác nhau, ta chuyển sang chưng cất ở mức văn bản. Còn chuyện hai bên thích hai token khác nhau lại chính là điều KL muốn đo.
S: B2.6

Q: Kho chữ chỉ có từ "an" xuất hiện 5 lần và từ "mama" xuất hiện 3 lần. Bắt đầu từ ký tự đơn và chỉ đếm cặp nằm trong từ, BPE gộp gì đầu tiên?
A) `an`, vì từ "an" xuất hiện nhiều nhất
*B) `ma`, vì cặp này xuất hiện 6 lần
C) `am`, vì `a` và `m` là hai chữ hay gặp nhất
D) `mama`, vì mảnh dài làm chuỗi ngắn đi nhiều nhất
>A) Bạn đếm số lần của từ, còn BPE đếm số lần của cặp. Từ "mama" chỉ có 3 lần nhưng mỗi lần chứa hai cặp `ma`.
>C) Chữ hay gặp chưa đủ, hai chữ phải đứng cạnh nhau đúng thứ tự. Trong "mama", `a` rồi tới `m` chỉ có một chỗ, tổng cộng 3 lần.
>D) Mỗi lần gộp chỉ nối hai mảnh đang có. Từ ký tự đơn, bạn phải có `ma` trước rồi mới nối `ma` với `ma`.
E: Mỗi từ "mama" chứa hai cặp `ma`, nên cặp này có $2\times3=6$ lần, nhiều hơn 5 lần của `an`. Cặp `am` chỉ có 3 lần: BPE đếm cặp đứng cạnh nhau, không đếm từng chữ riêng lẻ. Cả từ `mama` thì phải qua hai lần gộp mới có.
S: B2.2

Q: Tokenizer bắt đầu từ đủ 256 giá trị byte biểu diễn được mọi văn bản UTF-8 hợp lệ. Nhờ đâu?
A) Nhờ mọi ký tự Unicode đều có sẵn trong từ điển
*B) Nhờ mỗi byte luôn có một token riêng để lui về
C) Nhờ ký tự lạ được đổi thành một token đặc biệt
D) Nhờ văn bản được chuẩn hóa Unicode trước khi cắt
>A) Unicode có hơn một trăm nghìn ký tự, từ điển khởi đầu chỉ có 256 mục. Ký tự nào cũng được viết bằng vài byte trong số đó.
>C) Cách ấy làm mất nội dung: hai ký tự lạ khác nhau thành cùng một token, và giải mã không lấy lại được. Bắt đầu từ byte là để khỏi phải làm thế.
>D) Chuẩn hóa chỉ đổi cách viết một số ký tự, như "ế" dựng sẵn hay ghép dấu. Nó không giúp từ điển có thêm mảnh nào để viết ký tự hiếm.
E: Dù không gộp được cặp nào, văn bản vẫn viết được thành từng byte. Đổi ký tự lạ thành một token chung thì làm mất nội dung, còn chuẩn hóa có thể làm văn bản đổi đi. Mô hình có hiểu nội dung hay không lại là chuyện của dữ liệu huấn luyện.
S: B2.2

Q: Cách cắt token khiến việc đếm chữ cái trong một từ khó hơn ở điểm nào?
A) Thứ tự các chữ cái bị xáo trộn khi từ được đổi thành ID
*B) Một token gói nhiều chữ cái và che ranh giới giữa chúng
C) Từ bị cắt thành nhiều token hơn số chữ cái, nên đếm thừa
D) Mỗi chữ cái thành một token, nên chuỗi quá dài để đếm
>A) Thứ tự chữ vẫn nguyên bên trong mảnh. Cái khó là mô hình chỉ thấy số hiệu của mảnh, không thấy các chữ nằm trong đó.
>C) Với từ viết bằng chữ cái không dấu, mỗi token chứa ít nhất một chữ, nên số token không thể vượt số chữ. Thực tế ngược lại: nhiều chữ nằm chung một token.
>D) Nếu mỗi chữ là một token thì mô hình nhìn thấy từng chữ và việc đếm dễ đi. Cách cắt thường gặp gói cả từ vào một, hai token.
E: Mô hình nhận số hiệu của cả mảnh, không nhìn thấy từng chữ, nên phải nhớ cách đánh vần của mảnh ấy. Nếu mỗi chữ cái là một token thì ranh giới lại lộ ra và việc đếm dễ hơn. Cách cắt chỉ là một nguyên nhân, không giải thích hết mọi lỗi đếm.
S: B2.3
[[/]]
