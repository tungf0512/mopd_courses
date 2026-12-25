@lesson tk-text | TK1 | Tokenizer từ Văn bản tới IDs: Unicode, Bytes, Normalization, Boundaries & Special Tokens
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.quiz
@title
Từ văn bản tới token ID: Unicode, byte và chuẩn hóa
@short
Văn bản, Unicode và tokenizer
@lede
Chữ "ắ" dài bao nhiêu? Tùy bạn hỏi ai: một ký tự, ba mã ký tự, hay năm byte đều có thể đúng. Trước khi đếm token hay trách tokenizer làm hỏng văn bản, ta cần biết mình đang đếm cái gì.
@studio
- Chọn một chữ tiếng Việt có dấu và một emoji. Dùng chúng để giải thích năm đơn vị: byte, mã ký tự, đơn vị UTF-16, ký tự người đọc nhìn thấy và token. Rồi chỉ ra một phép chuẩn hóa làm mất thông tin.
- Tự viết "ắ" thành chữ "a" cộng hai dấu rời, tính ranh giới byte của từng phần. NFC, NFD và NFKC làm gì với nó? Nếu giải mã riêng từng byte thì thấy gì?
- Bạn phải chọn tokenizer cho một ứng dụng có tiếng Việt, mã nguồn và emoji. Lập danh sách những bước và phiên bản cần ghi lại, rồi đề xuất cách đo số token trên từng loại nội dung.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Tokenizer là cả một dây chuyền, và mỗi khâu có thể giữ hoặc làm mất thông tin. Hiểu từng khâu, bạn sẽ biết vì sao hai chuỗi trông giống hệt nhau lại ra token khác nhau, và khi giải mã không ra văn bản cũ thì lỗi nằm ở đâu.
.learn
- Phân biệt byte, mã ký tự, đơn vị UTF-16, ký tự nhìn thấy và token qua ví dụ tiếng Việt.
- Tách NFC, NFD khỏi các phép chuẩn hóa mạnh tay hơn như NFKC hay bỏ dấu.
- Theo một chuỗi qua cả dây chuyền, kể cả vị trí ký tự, giải mã từng phần và token điều khiển.
- Đo hiệu quả của tokenizer trên đúng loại văn bản bạn quan tâm.
.pre B2 cho bức tranh chung: văn bản bị cắt thành mảnh, mỗi mảnh có một ID. B1 và F1 có thể ôn song song, bài này chưa dùng tới. SF2 ở phần sau bàn về khuôn hội thoại.
.next TK2 về BPE và WordPiece, TK3 về xác suất của các cách cắt, EM1 về bảng embedding ứng với từ điển.
[[/]]

## TK1.1 | Đếm chữ, nhưng đếm theo đơn vị nào?

[B2](lesson:b-token) đã cho bạn bức tranh chung: văn bản bị cắt thành token, mỗi token có một số hiệu. Bài này đi chậm lại ở khúc trước khi cắt. Văn bản thô phải qua chuẩn hóa, cắt sơ bộ, chia mảnh, tra số hiệu rồi hậu xử lý. Hai tokenizer cùng cỡ từ điển mà khác một khâu thôi là đã cho kết quả khác, nên cái tên "BPE" hay "SentencePiece" chưa đủ để biết bạn đang dùng gì.

Trước hết là chuyện đơn vị. Unicode là một bảng rất lớn gán cho mỗi ký tự của mọi thứ chữ một con số, còn UTF-8 và UTF-16 là hai cách ghi con số ấy xuống bộ nhớ. Từ đó sinh ra năm thứ hay bị gọi chung là "ký tự":

- **Byte UTF-8**: thứ thật sự nằm trong file.
- **Mã ký tự** (code point): số hiệu Unicode, viết ở hệ mười sáu kiểu U+1EAF. Một mã có thể cần nhiều byte.
- **Đơn vị UTF-16**: cách JavaScript lưu chuỗi. Có mã ký tự cần hai đơn vị.
- **Ký tự nhìn thấy** (grapheme): thứ mắt bạn coi là một chữ. Nó có thể gồm nhiều mã ký tự.
- **Token**: mảnh do tokenizer cắt ra.

Vì vậy `len` trong Python đếm mã ký tự, còn `length` trong JavaScript đếm đơn vị UTF-16. Không hàm nào trong hai hàm này cho bạn số chữ nhìn thấy, càng không cho số token.

[[5 anim]]
% scene=bpe id=anim-tk-text-1
.lens Hình này bắt đầu từ từng chữ cái rời. Hãy nghĩ xem nếu văn bản là tiếng Việt có dấu thì "mảnh nhỏ nhất" ở hàng đầu phải là gì.
[[/]]

[[6 conceptlab]]
% model=unicode id=tk-text-lab-1
.lens So chữ "é" viết liền với "e" cộng dấu rời, trước và sau khi chuẩn hóa. Số byte đổi, còn chữ trên màn hình có đổi không?
[[/]]

## TK1.2 | Hai chữ "ắ" trông y hệt nhau

Lấy chữ "ắ". Unicode có sẵn một mã cho nó, U+1EAF, tốn 3 byte. Nhưng bạn cũng có thể gõ chữ "a", thêm dấu trăng U+0306, rồi thêm dấu sắc U+0301. Cách này gồm 3 mã ký tự và 5 byte. Trên màn hình, hai cách cho cùng một chữ, và Unicode chính thức coi chúng là hai cách viết tương đương của một chữ.

Máy so byte thì thấy hai chuỗi khác nhau. Một tokenizer giữ nguyên byte sẽ trả về hai dãy ID khác nhau, và nó không sai. Muốn hai cách viết cho cùng kết quả, ta phải chuẩn hóa trước, tức đưa mọi chữ về một cách viết đã chọn. NFC, dạng gộp chữ với dấu thành mã dựng sẵn, là lựa chọn hay gặp.

Chuyện này còn chạm tới vị trí trong chuỗi. Ở cách viết rời, chữ "a" chiếm 1 byte và mỗi dấu chiếm 2 byte, nên ranh giới giữa các mã ký tự rơi vào byte thứ $0, 1, 3, 5$. Nếu tính theo mã ký tự thì là $0, 1, 2, 3$. Lấy bộ số thứ hai đi cắt mảng byte, bạn sẽ cắt tại byte thứ 2, đúng giữa dấu trăng.

Vì thế khi tokenizer trả về vị trí của từng token, hãy hỏi hai điều: vị trí tính bằng gì, và tính trên văn bản gốc hay văn bản đã chuẩn hóa? Chuẩn hóa có thể làm độ dài thay đổi, nên muốn quay về đúng chỗ trong bản gốc thì phải lưu bảng ánh xạ.

## TK1.3 | Chuẩn hóa có loại nhẹ, loại nặng

Mục trước dùng NFC như một việc vô hại, và với NFC thì đúng thế. Nhưng chữ "chuẩn hóa" còn được gắn cho những phép mạnh tay hơn nhiều. NFC gộp chữ với dấu, NFD tách chúng ra. Cả hai chỉ đi lại giữa những cách viết tương đương của cùng một chữ. Với tiếng Việt, đây thường là thứ bạn cần.

NFKC và NFKD thì mạnh tay hơn: chúng gộp cả những ký tự "gần giống về công dụng". Ký tự ① thành số 1 dưới NFKC, còn NFC giữ nguyên nó. Đi xa hơn nữa là đổi hết sang chữ thường, bỏ dấu, gộp khoảng trắng. Người ta hay gọi chung là "làm sạch", nhưng bỏ dấu tiếng Việt thì "má", "mà" và "mạ" thành một, còn gộp khoảng trắng thì hỏng mã Python.

Một khi thông tin đã mất ở bước này, bộ giải mã chỉ trả lại được văn bản *sau* chuẩn hóa. Người ta hay sai theo hai hướng ngược nhau. Hướng thứ nhất là thấy giải mã không ra đúng byte gốc rồi kêu lỗi, trong khi chính ta đã chủ động chuẩn hóa. Hướng thứ hai là quảng cáo rằng không mất gì, trong khi dây chuyền lặng lẽ bỏ dấu. Cách tránh cả hai là nói rõ ta hứa giữ nguyên cái gì: byte gốc, hay văn bản đã chuẩn hóa.

Bốn dạng NFC, NFD, NFKC, NFKD được định nghĩa trong tài liệu UAX #15 của Unicode, nhưng một tokenizer cụ thể có thể dùng bộ quy tắc hay phiên bản Unicode riêng.

:::far Khâu sau không biết nhiều hơn khâu trước
Văn bản gốc thành văn bản đã chuẩn hóa, rồi thành token: mỗi khâu chỉ nhìn thấy đầu ra của khâu ngay trước nó. IT2 gọi tình huống này là data processing inequality, minh họa bằng một bức ảnh chụp trang sách rồi bị làm mờ. Ảnh mờ không thể cho biết về trang sách nhiều hơn ảnh gốc. Token cũng vậy: nó không thể biết về văn bản gốc nhiều hơn bản đã chuẩn hóa, dù bộ giải mã khéo tới đâu.
:::

## TK1.4 | Dây chuyền có những khâu nào?

Chuẩn hóa mới là khâu đầu của dây chuyền. Ta đi theo một câu qua cả năm khâu:

1. **Chuẩn hóa** sửa văn bản về một dạng thống nhất.
2. **Cắt sơ bộ** đặt những ranh giới mà khâu sau thường không được vượt qua, ví dụ tại khoảng trắng hay dấu câu.
3. **Chia mảnh** chọn các mảnh bên trong mỗi đoạn, bằng BPE, WordPiece hoặc Unigram.
4. **Hậu xử lý** thêm các token mở đầu, kết thúc hoặc phân đoạn.
5. **Giải mã** ghép mọi thứ trở lại thành văn bản.

Khâu cắt sơ bộ tạo khác biệt nhiều hơn người ta tưởng. Nếu nó cắt tại khoảng trắng rồi vứt khoảng trắng đi, không ai biết ban đầu có một hay ba dấu cách. Nếu khoảng trắng được giữ thành một phần của token thì khôi phục được. Tương tự, từ điển có thể chứa một mảnh rất dài mà không bao giờ dùng tới, vì nó nằm vắt qua một ranh giới bị cấm.

SentencePiece hay bị hiểu nhầm ở chỗ này. Đó là một bộ công cụ, chạy được cả BPE lẫn Unigram với nhiều cấu hình, không phải tên khác của Unigram.

Muốn tái lập một tokenizer, bạn cần lưu cả quy tắc chuẩn hóa, biểu thức cắt, các token thêm vào và bộ giải mã, chứ không chỉ một file từ điển. [TK2](lesson:tk-bpe) sẽ mở khâu số 3 ra xem.

## TK1.5 | Một ký tự bị cắt làm đôi

B2 đã kể rằng nhiều tokenizer hiện nay bắt đầu từ 256 giá trị byte. Văn bản UTF-8 hợp lệ nào cũng viết được bằng byte, nên không còn ký tự nào "không biết", miễn là khâu trước không làm rơi và bộ mã hóa cho phép lùi về từng byte. Nhưng ở đây có ba tính chất khác nhau, đừng gộp lại: biểu diễn được, tốn ít token, và mô hình hiểu nội dung.

Cách làm này có một tác dụng phụ. Token giờ là một nhóm byte, và nhóm ấy có thể dừng giữa chừng một ký tự. Thử với "ắ" gồm 3 byte: nếu giải mã riêng từng byte, bạn nhận ba ký tự lỗi, vì trong UTF-8 một byte lẻ của ký tự nhiều byte không tự nó là ký tự nào. Ghép đủ ba byte rồi mới giải mã thì ra đúng chữ "ắ".

Bạn sẽ gặp chuyện này khi hiện câu trả lời lên màn hình theo từng token. Bộ giải mã phải biết *giữ lại* những byte chưa đủ và chờ token sau. Tương tự, cắt câu trả lời khi đủ số token cũng có thể dừng ở nửa ký tự, nên phải quyết định trước sẽ làm gì với phần thừa.

## TK1.6 | Token đặc biệt là mệnh lệnh, không phải chữ

Giả sử người dùng gõ vào ô chat đúng chuỗi mà hệ thống dùng để đánh dấu lượt nói của trợ lý. Nếu tokenizer biến nó thành token điều khiển, người dùng vừa giả giọng được hệ thống. Nếu tokenizer coi đó là chữ bình thường thì không có gì xảy ra.

Hai cách xử lý khác nhau chỉ vì một tham số khi gọi hàm. Có thư viện báo lỗi, có thư viện mã hóa như chữ thường, có thư viện cho qua nếu bạn bật cờ. Vì vậy hãy chọn rõ ràng: phần nào là cấu trúc do hệ thống chèn, phần nào là nội dung không đáng tin. [SF2](lesson:sft-data) sẽ nói về vai và mặt nạ. Ở đây bạn chỉ cần lưu thêm bảng token đặc biệt cùng quy định cho phép hay cấm chúng.

Token mở đầu, kết thúc câu, kết thúc lượt và token đệm có khi dùng chung một ID. Cùng ID chưa có nghĩa là cùng vai trò, nên vẫn cần mặt nạ để biết vị trí nào có thật và vị trí nào tính loss.

Lúc giải mã, tùy chọn `skip_special_tokens` hay bước dọn khoảng trắng làm chữ hiện ra đẹp hơn, nhưng cũng xóa dấu vết. Nếu sau này cần tính xác suất hay chấm khớp chính xác, hãy giữ cả dãy ID thô.

## TK1.7 | Tokenizer nào "tiết kiệm" hơn?

Câu hỏi này chỉ trả lời được khi đã nói rõ chia cho cái gì: token trên byte, trên mã ký tự hay trên từ. Và phải nói rõ văn bản nào. Từ điển học chủ yếu trên một nhóm ngôn ngữ có thể cắt các ngôn ngữ khác vụn hơn, khiến cùng một cửa sổ ngữ cảnh chứa được ít nội dung hơn. Điều đó không có nghĩa câu tiếng Việt nào cũng dài hơn câu tiếng Anh. Hãy đo trên từng loại nội dung, với đúng phiên bản tokenizer, và nhớ rằng con số đo được chỉ nói bạn tốn bao nhiêu chứ chưa nói mô hình hiểu tới đâu.

Tăng cỡ từ điển thường làm chuỗi ngắn lại, nhưng nếu đồng thời đổi cách chuẩn hóa hay thuật toán thì không ai hứa trước được. Chi phí cũng dịch chuyển hai chiều: bảng embedding và lớp đầu ra to lên, còn attention rẻ đi. [EM1](lesson:em-lookup) nối từ điển với tham số và softmax, TK3 nối loss với đơn vị byte.

## TK1.8 | Soi một chuỗi tới từng byte

Lab chỉ dùng thư viện chuẩn của Python để in mã ký tự, ranh giới byte, kết quả NFC, NFKC và quá trình giải mã từng byte. Nó không đếm ký tự nhìn thấy theo chuẩn UAX #29, cũng không phải tokenizer của một mô hình thật.

Khi làm với tokenizer thật, bạn hãy ghi lại: văn bản gốc hay đã chuẩn hóa, phiên bản Unicode, vị trí tính bằng đơn vị gì, từng khâu của dây chuyền, token đặc biệt, và ta hứa khôi phục được cái gì. Với mỗi phép biến đổi, tự hỏi nó vừa giữ hay vừa bỏ thông tin nào.

[[27 code]]
.title TK1 · Hai cách viết chữ "ắ" và giải mã từng byte
.prompt Đoán trước cho ba chuỗi "ắ" dựng sẵn, "ắ" ghép từ dấu rời và emoji 😀: mỗi chuỗi có mấy mã ký tự, mấy byte, mấy đơn vị UTF-16? Sau đó thay bằng một chữ tiếng Việt khác và kiểm tra lại dự đoán của bạn.
.explain Bản dựng sẵn có 1 mã ký tự và 3 byte. Bản ghép có 3 mã và 5 byte, ranh giới tại $0, 1, 3, 5$. Emoji có 1 mã, 4 byte và 2 đơn vị UTF-16. NFC đưa hai chữ "ắ" về cùng dạng, NFKC biến ① thành 1. Giải mã rời từng byte cho ba ký tự lỗi, còn bộ giải mã tăng dần im lặng hai lần rồi trả ra đúng chữ.
[[/]]

[[28 summary]]
.items
- Một ký tự nhìn thấy có thể gồm nhiều mã ký tự và nhiều byte. Khi nói về vị trí, phải nói rõ đơn vị và văn bản gốc hay đã chuẩn hóa.
- Biểu diễn được mọi byte chưa có nghĩa là cả dây chuyền không mất gì, càng chưa có nghĩa là mô hình hiểu mọi ngôn ngữ.
- Một tokenizer được xác định bởi đủ các khâu: chuẩn hóa, cắt sơ bộ, chia mảnh, giải mã và quy định cho token đặc biệt.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Một chuỗi gồm chữ "ắ" dựng sẵn (U+1EAF) và emoji 😀. Lần lượt `len` trong Python, `length` trong JavaScript và số byte UTF-8 của nó là bao nhiêu?
*A) 2, 3 và 7
B) 3, 2 và 7
C) 2, 2 và 7
D) 2, 3 và 9
>B) Bạn đã đảo hai hàm. `len` của Python đếm mã ký tự, ra 2; `length` của JavaScript đếm đơn vị UTF-16, và emoji cần hai đơn vị.
>C) Emoji 😀 không vừa trong một đơn vị UTF-16, nên JavaScript lưu nó bằng hai đơn vị. `length` vì thế là 3 chứ không phải 2.
>D) Bạn đã tính "ắ" theo cách viết rời, 5 byte. Bản dựng sẵn U+1EAF chỉ tốn 3 byte, cộng 4 byte của emoji là 7.
E: Python đếm mã ký tự: 2. JavaScript đếm đơn vị UTF-16: "ắ" một đơn vị, emoji hai, cộng là 3. Byte UTF-8: 3 cho "ắ" và 4 cho emoji, cộng là 7. Ba con số này đo ba đơn vị khác nhau, và không con số nào là số token.
S: TK1.1

Q: Dây chuyền của bạn bỏ dấu tiếng Việt rồi mới cắt token. Đầu vào là "mạ", giải mã ra "ma". Thông tin về dấu đã mất ở bước nào?
A) Ở bước giải mã, vì bộ giải mã không ghép dấu trở lại
*B) Ở bước bỏ dấu, trước cả khi tới khâu chia mảnh
C) Ở bước chia mảnh, vì từ điển thiếu mảnh cho "mạ"
D) Ở bước NFKC, vì nó gộp chữ có dấu về chữ không dấu
>A) Bộ giải mã chỉ ghép lại những gì nó nhận được. Dấu đã bị xóa từ trước, nên không còn gì để ghép.
>C) Thiếu mảnh thì tokenizer vẫn lùi về được từng byte. Ở đây chuỗi tới khâu chia mảnh đã là "ma" rồi.
>D) NFKC gộp những ký tự gần giống về công dụng, như ① thành 1. Nó không bỏ dấu tiếng Việt: "ạ" sau NFKC vẫn là "ạ".
E: Khâu sau không khôi phục được thứ khâu trước đã vứt. Bước bỏ dấu biến "mạ" thành "ma" trước khi tokenizer kịp nhìn thấy, nên dây chuyền này chỉ hứa trả lại được văn bản đã bỏ dấu. Giải mã ra "ma" đúng với lời hứa ấy, không phải lỗi của bộ giải mã.
S: TK1.3

Q: Bạn hiện câu trả lời theo từng token, giải mã riêng mỗi token ngay khi nó tới. Thỉnh thoảng màn hình hiện ký tự lỗi, dù giải mã cả chuỗi ở cuối thì đúng. Vì sao?
A) Mô hình sinh ra token hỏng rồi tự sửa lại ở token sau
B) Bảng tra từ ID sang ký tự bị lệch ở vài token hiếm
*C) Một token có thể chỉ chứa một phần byte của một ký tự
D) Bước chuẩn hóa NFC chưa chạy lại trên từng token riêng
>A) Dãy ID không hề đổi, giải mã cả chuỗi vẫn đúng. Lỗi nằm ở chỗ ta giải mã quá sớm, không phải ở mô hình.
>B) Nếu bảng tra lệch thì giải mã cả chuỗi cũng sai. Ở đây cùng một dãy ID mà ghép lại thì đúng, nên bảng tra không có lỗi.
>D) Chuẩn hóa chạy trên văn bản đầu vào, trước khi cắt. Nó không ghép được những byte của một ký tự đã bị chia ra hai token.
E: Token của tokenizer theo byte là một nhóm byte, và nhóm ấy có thể dừng giữa một ký tự nhiều byte như "ắ". Giải mã riêng phần dở dang ấy cho ký tự lỗi. Vì vậy khi hiện chữ theo từng token, bộ giải mã phải giữ lại các byte còn dang dở và chờ token sau.
S: TK1.5

Q: Hai tokenizer đều là BPE theo byte và đều có $V=50\,000$. Trên cùng một văn bản tiếng Việt, chúng cho số token khác nhau. Giải thích nào hợp lý nhất?
A) Một trong hai cài BPE sai, vì cùng $V$ phải cắt giống nhau
B) Số token còn tùy cỡ batch và cửa sổ ngữ cảnh lúc chạy
C) Hai bên đánh số hiệu cho các mảnh theo thứ tự khác nhau
*D) Chuẩn hóa, cắt sơ bộ hay quy tắc gộp của hai bên khác nhau
>A) Cùng tên BPE và cùng $V$ chưa nói gì về chuẩn hóa, ranh giới cắt hay dữ liệu đã dùng để học quy tắc gộp. Khác kết quả là bình thường.
>B) Tokenizer cắt văn bản như nhau dù batch to hay nhỏ. Cửa sổ ngữ cảnh chỉ giới hạn số token đưa vào mô hình.
>C) Đổi thứ tự số hiệu chỉ đổi con số gắn cho mỗi mảnh. Văn bản vẫn bị cắt thành chừng ấy mảnh, nên số token không đổi.
E: Một tokenizer được xác định bởi cả dây chuyền: chuẩn hóa, cắt sơ bộ, quy tắc gộp học từ dữ liệu nào, token thêm vào và bộ giải mã. Hai tokenizer cùng $V$ có thể giữ những mảnh rất khác nhau, nên cắt cùng một câu ra số token khác nhau.
S: TK1.4
[[/]]
