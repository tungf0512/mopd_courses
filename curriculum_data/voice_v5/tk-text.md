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
.pre B2. B1 và F1 có thể ôn song song. SF2 ở phần sau bàn về khuôn hội thoại.
.next TK2 về BPE và WordPiece, TK3 về xác suất của các cách cắt, EM1 về bảng embedding ứng với từ điển.
[[/]]

## TK1.1 | Đếm chữ, nhưng đếm theo đơn vị nào?

[B2](lesson:b-token) đã cho bạn bức tranh chung: văn bản bị cắt thành token, mỗi token có một số hiệu. Bài này đi chậm lại ở khúc trước khi cắt. Văn bản thô phải qua chuẩn hóa, cắt sơ bộ, chia mảnh, tra số hiệu rồi hậu xử lý. Hai tokenizer cùng cỡ từ điển mà khác một khâu thôi là đã cho kết quả khác, nên cái tên "BPE" hay "SentencePiece" chưa đủ để biết bạn đang dùng gì.

Trước hết là chuyện đơn vị. Có năm thứ hay bị gọi chung là "ký tự":

- **Byte UTF-8**: thứ thật sự nằm trong file.
- **Mã ký tự** (code point): số hiệu Unicode, viết kiểu U+1EAF. Một mã có thể cần nhiều byte.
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

Lấy chữ "ắ". Unicode có sẵn một mã cho nó, U+1EAF, tốn 3 byte. Nhưng bạn cũng có thể gõ chữ "a", thêm dấu trăng U+0306, rồi thêm dấu sắc U+0301. Cách này gồm 3 mã ký tự và 5 byte. Trên màn hình, hai cách cho cùng một chữ, và Unicode coi chúng tương đương về mặt chuẩn tắc.

Máy so byte thì thấy hai chuỗi khác nhau. Một tokenizer giữ nguyên byte sẽ trả về hai dãy ID khác nhau, và nó không sai. Muốn hai cách viết cho cùng kết quả, ta phải chuẩn hóa trước, ví dụ về dạng NFC.

Chuyện này còn chạm tới vị trí trong chuỗi. Với cách viết rời, ranh giới giữa các mã ký tự rơi vào byte thứ $0, 1, 3, 5$. Nếu tính theo mã ký tự thì là $0, 1, 2, 3$. Lấy bộ số thứ hai đi cắt mảng byte là bạn cắt vào giữa một dấu.

Vì thế khi tokenizer trả về vị trí của từng token, hãy hỏi hai điều: vị trí tính bằng gì, và tính trên văn bản gốc hay văn bản đã chuẩn hóa? Chuẩn hóa có thể làm độ dài thay đổi, nên muốn quay về đúng chỗ trong bản gốc thì phải lưu bảng ánh xạ.

## TK1.3 | Chuẩn hóa có loại nhẹ, loại nặng

NFC gộp chữ với dấu, NFD tách chúng ra. Cả hai chỉ đi lại giữa những cách viết tương đương của cùng một chữ. Với tiếng Việt, đây thường là thứ bạn cần.

NFKC và NFKD thì mạnh tay hơn: chúng gộp cả những ký tự "gần giống về công dụng". Ký tự ① thành số 1 dưới NFKC, còn NFC giữ nguyên nó. Đi xa hơn nữa là đổi hết sang chữ thường, bỏ dấu, gộp khoảng trắng. Người ta hay gọi chung là "làm sạch", nhưng bỏ dấu tiếng Việt thì "má", "mà" và "mạ" thành một, còn gộp khoảng trắng thì hỏng mã Python.

Một khi thông tin đã mất ở bước này, bộ giải mã chỉ trả lại được văn bản *sau* chuẩn hóa. Từ đó có hai kết luận trái ngược, đều sai. Thấy giải mã không ra đúng byte gốc rồi kêu lỗi, trong khi ta chủ động chuẩn hóa. Hoặc quảng cáo là không mất gì, trong khi dây chuyền lặng lẽ bỏ dấu. Hãy nói rõ ta hứa giữ nguyên cái gì: byte gốc, hay văn bản đã chuẩn hóa. Các dạng NFC, NFD, NFKC, NFKD được định nghĩa trong UAX #15, nhưng một tokenizer cụ thể có thể dùng bộ quy tắc hay phiên bản Unicode riêng.

## TK1.4 | Dây chuyền có những khâu nào?

Hãy đi theo một câu từ đầu tới cuối:

1. **Chuẩn hóa** sửa văn bản về một dạng thống nhất.
2. **Cắt sơ bộ** đặt những ranh giới mà khâu sau thường không được vượt qua, ví dụ tại khoảng trắng hay dấu câu.
3. **Chia mảnh** chọn các mảnh bên trong mỗi đoạn, bằng BPE, WordPiece hoặc Unigram.
4. **Hậu xử lý** thêm các token mở đầu, kết thúc hoặc phân đoạn.
5. **Giải mã** ghép mọi thứ trở lại thành văn bản.

Khâu cắt sơ bộ tạo khác biệt nhiều hơn người ta tưởng. Nếu nó cắt tại khoảng trắng rồi vứt khoảng trắng đi, không ai biết ban đầu có một hay ba dấu cách. Nếu khoảng trắng được giữ thành một phần của token thì khôi phục được. Tương tự, từ điển có thể chứa một mảnh rất dài mà không bao giờ dùng tới, vì nó nằm vắt qua một ranh giới bị cấm.

SentencePiece hay bị hiểu nhầm ở chỗ này. Đó là một bộ công cụ, chạy được cả BPE lẫn Unigram với nhiều cấu hình, không phải tên khác của Unigram.

Muốn tái lập một tokenizer, bạn cần lưu cả quy tắc chuẩn hóa, biểu thức cắt, các token thêm vào và bộ giải mã, chứ không chỉ một file từ điển. [TK2](lesson:tk-bpe) sẽ mở khâu số 3 ra xem.

## TK1.5 | Một ký tự bị cắt làm đôi

Nhiều tokenizer hiện nay bắt đầu từ 256 giá trị byte. Văn bản UTF-8 hợp lệ nào cũng viết được bằng byte, nên không còn ký tự nào "không biết", miễn là khâu trước không làm rơi và bộ mã hóa cho phép lùi về từng byte. Nhưng ở đây có ba tính chất khác nhau, đừng gộp lại: biểu diễn được, tốn ít token, và mô hình hiểu nội dung.

Cách làm này có một tác dụng phụ. Token giờ là một nhóm byte, và nhóm ấy có thể dừng giữa chừng một ký tự. Thử với "ắ" gồm 3 byte: nếu giải mã riêng từng byte, bạn nhận ba ký tự lỗi. Ghép đủ ba byte rồi mới giải mã thì ra đúng chữ "ắ".

Bạn sẽ gặp chuyện này khi hiện câu trả lời lên màn hình theo từng token. Bộ giải mã phải biết *giữ lại* những byte chưa đủ và chờ token sau. Tương tự, cắt câu trả lời khi đủ số token cũng có thể dừng ở nửa ký tự, nên phải quyết định trước sẽ làm gì với phần thừa.

## TK1.6 | Token đặc biệt là mệnh lệnh, không phải chữ

Giả sử người dùng gõ vào ô chat đúng chuỗi mà hệ thống dùng để đánh dấu lượt nói của trợ lý. Nếu tokenizer biến nó thành token điều khiển, người dùng vừa giả giọng được hệ thống. Nếu tokenizer coi đó là chữ bình thường thì không có gì xảy ra.

Hai cách xử lý khác nhau chỉ vì một tham số khi gọi hàm. Có thư viện báo lỗi, có thư viện mã hóa như chữ thường, có thư viện cho qua nếu bạn bật cờ. Vì vậy hãy chọn rõ ràng: phần nào là cấu trúc do hệ thống chèn, phần nào là nội dung không đáng tin. [SF2](lesson:sft-data) sẽ nói về vai và mặt nạ. Ở đây bạn chỉ cần lưu thêm bảng token đặc biệt cùng quy định cho phép hay cấm chúng.

Token mở đầu, kết thúc câu, kết thúc lượt và token đệm có khi dùng chung một ID. Cùng ID chưa có nghĩa là cùng vai trò, nên vẫn cần mặt nạ để biết vị trí nào có thật và vị trí nào tính loss.

Lúc giải mã, tùy chọn `skip_special_tokens` hay bước dọn khoảng trắng làm chữ hiện ra đẹp hơn, nhưng cũng xóa dấu vết. Nếu sau này cần tính xác suất hay chấm khớp chính xác, hãy giữ cả dãy ID thô.

## TK1.7 | Tokenizer nào "tiết kiệm" hơn?

Câu hỏi này chỉ trả lời được khi đã nói rõ chia cho cái gì: token trên byte, trên mã ký tự hay trên từ. Và phải nói rõ văn bản nào. Từ điển học chủ yếu trên một nhóm ngôn ngữ có thể cắt các ngôn ngữ khác vụn hơn, khiến cùng một cửa sổ ngữ cảnh chứa được ít nội dung hơn. Điều đó không có nghĩa câu tiếng Việt nào cũng dài hơn câu tiếng Anh. Hãy đo trên từng loại nội dung, với đúng phiên bản tokenizer.

Tăng cỡ từ điển thường làm chuỗi ngắn lại, nhưng nếu đồng thời đổi cách chuẩn hóa hay thuật toán thì không ai hứa trước được. Chi phí cũng dịch chuyển hai chiều: bảng embedding và lớp đầu ra to lên, còn attention rẻ đi. [EM1](lesson:em-lookup) nối từ điển với tham số và softmax, TK3 nối loss với đơn vị byte.

Số token cho biết bạn tốn bao nhiêu. Nó không cho biết mô hình hiểu tới đâu.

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
Q: Chữ "ắ" viết bằng U+1EAF, và viết bằng "a" cộng U+0306 cộng U+0301. Số mã ký tự và số byte UTF-8 của hai cách là bao nhiêu?
*A) 1 mã, 3 byte và 3 mã, 5 byte
B) Cả hai đều 1 mã, 1 byte
C) Cả hai đều 3 mã, 3 byte
D) 1 mã, 5 byte và 3 mã, 3 byte
E: Chữ "a" tốn 1 byte, mỗi dấu rời tốn 2 byte, cộng lại là 5. Hai cách viết tương đương và nhìn giống nhau, nhưng máy lưu khác nhau.

Q: Một dây chuyền bỏ dấu trước khi cắt token. Giải mã xong có lấy lại được đúng byte gốc không?
A) Có, vì BPE không làm mất gì
*B) Không, dấu đã mất từ trước khi tới khâu chia mảnh
C) Có, vì token ID là cố định
D) Có, miễn là từ điển đủ lớn
E: Khâu sau không thể khôi phục thứ mà khâu trước đã vứt. Dây chuyền này chỉ có thể hứa trả lại văn bản đã bỏ dấu.

Q: Vì sao giải mã từng token riêng lẻ có thể ra ký tự lỗi, trong khi giải mã cả chuỗi thì đúng?
A) Vì softmax cho kết quả khác
B) Vì mỗi ID luôn là một ký tự Unicode
*C) Vì một token có thể chỉ chứa một phần các byte của ký tự
D) Vì mọi tokenizer đều làm mất thông tin
E: Phải gom đủ byte rồi mới giải mã. Khi hiện chữ theo từng token, bộ giải mã cần giữ lại các byte còn dang dở.

Q: Hai tokenizer có cùng cỡ từ điển. Như vậy đã đủ để nói chúng giống nhau chưa?
A) Đủ, vì $V$ bằng nhau
B) Đủ, nếu cả hai cùng tên BPE
C) Đủ, nếu ID đều là số nguyên
*D) Chưa, các khâu khác vẫn có thể khác nhau
E: Chuẩn hóa, ranh giới cắt, quy tắc gộp, ánh xạ ID và bộ giải mã đều ảnh hưởng tới kết quả. Một con số $V$ không nói gì về những thứ đó.
[[/]]
