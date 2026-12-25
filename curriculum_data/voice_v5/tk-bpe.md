@lesson tk-bpe | TK2 | BPE và WordPiece từ Đầu: Weighted Counts, Merge Ranks, Longest Match & Coverage
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.p.quiz
@title
BPE và WordPiece: học từ điển rồi dùng từ điển
@short
BPE và WordPiece
@lede
Từ điển có sẵn mảnh "abc". Vậy khi gặp chuỗi "abcd", tokenizer có chắc chọn "abc" không? Với BPE, câu trả lời có thể là không, và lý do nằm ở thứ tự mà nó đã học.
@studio
- Giải thích cho một bạn hay nhầm: lúc huấn luyện BPE đếm gì, lúc mã hóa một câu mới nó tra gì, và vì sao nó không đếm lại trên câu mới?
- Tự tính hai bước gộp trên kho chữ "abab" 2 lần, "abac" 1 lần. Rồi thử gộp "aa" trong chuỗi "aaa". Cuối cùng cắt "abcd" theo thứ tự ưu tiên và theo cách chọn mảnh dài nhất.
- Bạn phải viết lại một tokenizer BPE cho khớp từng ID với bản gốc. Liệt kê những thứ cần lấy: bộ ký tự ban đầu, ranh giới cắt, quy tắc khi hòa, thứ tự gộp, bảng ID, bộ giải mã. Thiếu mỗi thứ thì sai ở đâu?
@body

[[0 meaning]]
.why BPE có hai giai đoạn rất khác nhau: học quy tắc gộp từ một kho chữ, rồi áp dụng quy tắc đó cho câu mới. Nhiều lỗi khi viết lại hay so sánh tokenizer bắt nguồn từ việc trộn hai giai đoạn này. Bài này tách chúng ra bằng những ví dụ tính tay được.
.learn
- Đếm cặp liền kề có nhân tần suất, và gộp mà không để các cặp chồng lên nhau.
- Phân biệt tần suất lúc học với thứ tự ưu tiên cố định lúc mã hóa.
- Dựng một ví dụ mà BPE và cách "chọn mảnh dài nhất" cho hai kết quả khác nhau trên cùng từ điển.
- Đọc cách WordPiece của BERT cắt từ, đánh dấu mảnh nối tiếp và xử lý từ không cắt được.
.pre TK1 cho dãy byte sạch cùng khâu cắt sơ bộ mà bài này giữ cố định. B2 đã kể ý chính của BPE. Cách đếm tần suất thì như ở F1.
.next TK3 về Unigram, nơi mỗi cách cắt có một xác suất. EM1 về ID và bảng embedding.
[[/]]

## TK2.1 | Học từ điển và dùng từ điển là hai việc

[B2](lesson:b-token) đã giới thiệu ý chính của BPE: gộp cặp hay gặp nhất, lặp lại nhiều lần. Từ câu đó, nhiều người hình dung rằng mỗi khi nhận một câu mới, BPE lại đếm xem cặp nào hay gặp trong câu ấy. Nếu làm thế, cùng một từ có thể bị cắt khác nhau tùy câu chứa nó, và mô hình không còn một bộ mảnh ổn định để học. BPE tách việc ra làm hai giai đoạn.

Lúc **huấn luyện**, ta có một kho chữ lớn. BPE bắt đầu từ các ký hiệu nhỏ nhất, đếm các cặp đứng cạnh nhau (nhân với số lần xuất hiện của từ), gộp cặp nhiều nhất, cập nhật rồi lặp lại tới khi đủ số lần. Kết quả là một danh sách quy tắc gộp *có thứ tự*: quy tắc học trước đứng trên, quy tắc học sau đứng dưới.

Lúc **mã hóa**, kho chữ đã cất đi. BPE chỉ mở danh sách ấy ra và làm theo. Nó cũng không mặc định chọn mảnh dài nhất trong từ điển, như ta sẽ thấy ở mục TK2.3.

Các bản cài BPE còn khác nhau ở những lựa chọn nhỏ: có ký hiệu hết từ hay không, bắt đầu từ ký tự hay byte, xử lý thế nào khi hai cặp hòa nhau. Trong bài này ta giữ cố định khâu chuẩn hóa và cắt sơ bộ của TK1 để chỉ tập trung vào việc gộp.

[[4 anim]]
% scene=bpe id=anim-tk-bpe-1
.lens Theo dõi số token ở lề phải. Mỗi lần gộp giảm được nhiều hay ít phụ thuộc vào điều gì?
[[/]]

[[5 conceptlab]]
% model=bpe id=tk-bpe-lab-1
.lens Kho chữ ở đây có "abab" 2 lần, "aba" và "bab" mỗi từ 1 lần. Tính tay lần gộp đầu tiên trước khi kéo thanh trượt.
[[/]]

## TK2.2 | Tính tay hai bước học

Ta làm giai đoạn học trước, trên một kho chữ đủ nhỏ để đếm hết bằng tay: "abab" xuất hiện 2 lần và "abac" xuất hiện 1 lần, bắt đầu từ từng chữ cái. Đọc "abab" từ trái sang, các cặp liền kề lần lượt là $ab$, $ba$, $ab$, tức hai cặp $ab$ và một cặp $ba$. Trong "abac" có một cặp $ab$, một $ba$, một $ac$. Nhân với tần suất:

- $ab$: $2\cdot2+1=5$
- $ba$: $1\cdot2+1=3$
- $ac$: $1$

Cặp $ab$ thắng. Sau khi gộp, kho chữ thành $[\text{ab},\text{ab}]$ 2 lần và $[\text{ab},\text{a},\text{c}]$ 1 lần. Đếm lại: cặp $(\text{ab},\text{ab})$ có 2, còn $(\text{ab},\text{a})$ và $(\text{a},\text{c})$ mỗi cặp 1. Bước tiếp theo gộp ra mảnh "abab".

Nếu quên nhân tần suất, bước đầu $ab$ chỉ được 3 thay vì 5. Ở ví dụ này nó vẫn thắng, nhưng trên dữ liệu thật, một từ xuất hiện một triệu lần sẽ có tiếng nói ngang một từ xuất hiện đúng một lần. Bạn sẽ học ra một từ điển khác.

Còn một chỗ dễ vấp là các cặp chồng lên nhau. Chuỗi "aaa" có hai cặp $aa$ khi đếm, nhưng gộp từ trái sang thì chỉ gộp được một, thành $[\text{aa},\text{a}]$. Đếm thế nào, gộp thế nào, hòa thì chọn ai: các quy ước này phải ghi rõ, vì hai bản cài cùng cỡ từ điển vẫn có thể ra hai tokenizer khác nhau.

## TK2.3 | Mã hóa: ai được gộp trước thì thắng

Giờ có một câu mới. BPE tách nó thành những ký hiệu nhỏ nhất, rồi lặp lại một việc: trong các cặp đang đứng cạnh nhau, tìm cặp có thứ hạng ưu tiên cao nhất, tức cặp được học sớm nhất, và gộp nó. Hết cặp gộp được thì dừng. Mã minh họa của tiktoken mà bài này đọc cũng làm đúng như vậy, và nếu hai chỗ cùng thứ hạng thì chọn chỗ bên trái nhất.

Ta trả lời được câu hỏi mở bài. Giả sử quy tắc đã học theo thứ tự là: $(\text{c},\text{d})$, rồi $(\text{a},\text{b})$, rồi $(\text{ab},\text{c})$, chẳng hạn vì trong kho chữ "cd" hay gặp hơn "ab". Từ điển vì thế có các chữ đơn cùng "cd", "ab" và "abc". Mã hóa "abcd":

1. Cặp $(\text{c},\text{d})$ ưu tiên nhất, gộp thành $[\text{a},\text{b},\text{cd}]$.
2. Tiếp theo $(\text{a},\text{b})$, thành $[\text{ab},\text{cd}]$.
3. Muốn dùng $(\text{ab},\text{c})$ thì cần chữ "c" đứng riêng, mà "c" đã nằm trong "cd". Dừng.

Còn cách "chọn mảnh dài nhất từ trái sang" thì lấy ngay "abc", còn thừa "d", cho $[\text{abc},\text{d}]$. Vậy là **cùng một từ điển, hai cách cắt cho hai kết quả**.

:::slow Sao BPE không chọn "abc" cho được mảnh dài?
Vì lúc mã hóa BPE không so các cách cắt với nhau. Nó chỉ diễn lại trên câu mới đúng những gì đã xảy ra với kho chữ. Hồi học, mọi chỗ "c" đứng trước "d" đã bị dán thành "cd" từ quy tắc đầu tiên, rất lâu trước khi có ai nghĩ tới "abc". Câu mới cũng phải đi qua đúng trình tự ấy. Nhờ vậy văn bản lúc dùng được cắt giống hệt văn bản lúc học, và các số đếm ngày ấy vẫn còn nghĩa.
:::

Vậy "abc" có trong từ điển để làm gì? Nó được học từ những chỗ "abc" không có "d" theo sau. Một mảnh có mặt trong từ điển nghĩa là nó *có thể* xuất hiện, chứ không có nghĩa cứ khớp là được dùng.

## TK2.4 | WordPiece của BERT chọn cách khác

Cách "dài nhất trước" vừa bị BPE từ chối lại chính là cách WordPiece trong mã BERT hoạt động. Với mỗi từ đã cắt sơ bộ, nó tìm mảnh dài nhất khớp với đầu từ, cắt ra, rồi làm tiếp với phần còn lại. Mảnh không nằm ở đầu từ được ghi thêm dấu `##`.

Ví dụ nếu từ điển có `un`, `##aff` và `##able`, từ "unaffable" được cắt thành đúng ba mảnh đó. Dấu `##` chỉ là ký hiệu "mảnh này nối vào mảnh trước"; văn bản gốc không có hai dấu thăng nào cả.

Nếu tới một chỗ mà không mảnh nào khớp, hoặc từ dài quá giới hạn, cả từ bị thay bằng `[UNK]`, token dành cho mọi thứ "không biết". Khác với tokenizer bắt đầu từ byte, bản này không có đường lui về từng byte.

Mọi điều vừa nói rút ra từ đúng đoạn mã BERT mà bài dẫn. Nó cho biết cách *cắt*, không cho biết từ điển được *học* ra sao, và cũng không đại diện cho mọi thứ mang tên WordPiece. Vì thế đừng lấy từ điển BPE nạp vào bộ cắt WordPiece rồi mong ra cùng ID.

## TK2.5 | Cùng một chữ, khác chỗ đứng, khác token

Có một điều làm nhiều người bối rối: cùng chữ "hello" mà đứng đầu câu và đứng sau dấu cách lại có thể ra hai ID khác nhau. BPE đâu có hiểu ngữ cảnh?

Nó không hiểu, nhưng các ký tự xung quanh vẫn ảnh hưởng. Dấu cách thường được dính vào đầu từ, nên hai chuỗi thực ra khác nhau. Khâu cắt sơ bộ cũng góp phần: nếu nó tách "ab" và "cd" thành hai đoạn, BPE không bao giờ gộp xuyên qua chỗ tách ấy, dù quy tắc gộp có sẵn. Chữ hoa, chữ số cũng có thể làm đổi ranh giới.

Bản thân con số ID thì thường gắn với thứ hạng gộp hoặc cách đánh số của bản cài, không nói gì về nghĩa. Hai tokenizer chỉ khác cách đánh số thì có thể sắp xếp lại hàng embedding và lớp đầu ra cho khớp. Khác quy tắc gộp thì không cứu được bằng cách ấy, vì chỗ cắt đã đổi. [EM1](lesson:em-lookup) sẽ bàn khi nào đổi số hiệu là vô hại.

## TK2.6 | BPE tối ưu điều gì, và không tối ưu điều gì?

Lúc đếm và gộp, BPE chỉ nhắm tới việc viết kho chữ bằng ít mảnh hơn. Nó không biết gì về loss của mô hình ngôn ngữ sẽ dùng nó, càng không biết về khả năng suy luận. Kho chữ có nhiều mã nguồn thì từ điển nhiều mảnh mã nguồn. Kho chữ có một trang web bị chép lại ngàn lần thì các mảnh của trang đó được ưu tiên.

Từ đó suy ra một lưu ý về đánh giá: nếu bạn lấy cả văn bản của bộ kiểm tra để học từ điển, tokenizer đã "nhìn thấy" đề thi. Điểm số khi ấy không còn cho biết cả hệ thống xử lý văn bản lạ tốt tới đâu.

Có những biến thể cố ý gộp ngẫu nhiên, như BPE-dropout, để mô hình quen với nhiều cách cắt. Đó là kỹ thuật tăng cường dữ liệu riêng, khác với cách mã hóa tất định trong bài. TK3 sẽ giới thiệu một cách nhìn hoàn toàn khác, trong đó mỗi cách cắt có một xác suất.

## TK2.7 | Tự cài một BPE tí hon

Lab cài ba thứ bằng vài chục dòng: đếm cặp có tần suất, một lượt gộp, và mã hóa theo thứ hạng. Nó làm việc trên chuỗi chữ cái ngắn, không có biểu thức cắt hay token đặc biệt như tiktoken và tokenizer của BERT.

Bạn hãy đoán kết quả của "abcd" theo từng thuật toán trước khi chạy. Nếu sau này viết một tokenizer cho riêng mình, nhớ lưu kho chữ và tần suất, bộ ký hiệu ban đầu, ranh giới cắt, quy ước khi hòa và khi chồng lấp, thứ tự gộp, bảng ID và cách giải mã.

[[23 code]]
.title TK2 · Đếm cặp, gộp và mã hóa theo thứ hạng
.prompt Tính tay ba số đếm đầu tiên của kho chữ trong bài, rồi cắt "abcd" theo thứ hạng và theo mảnh dài nhất. Chạy xong, thử đưa quy tắc $(\text{a},\text{b})$ lên trước $(\text{c},\text{d})$: hai cách có cho cùng kết quả chưa?
.explain Số đếm ban đầu là 5, 3 và 1. Theo thứ hạng, "abcd" thành "ab" và "cd"; theo mảnh dài nhất thì thành "abc" và "d". Chuỗi "aaa" đếm được hai cặp nhưng chỉ gộp được một. Đưa $(\text{a},\text{b})$ lên trước vẫn chưa đủ: cặp $(\text{c},\text{d})$ còn đứng trước $(\text{ab},\text{c})$ nên "c" vẫn bị lấy mất.
[[/]]

## TK2.8 | Từ điển lớn hơn: lợi gì, tốn gì?

BPE không biết gì về mô hình sẽ dùng nó, nhưng người chọn cỡ từ điển thì phải biết, vì mỗi mục trong từ điển là một hàng tham số của mô hình. Giả sử bạn tăng từ điển từ 32.000 lên 128.000 token, và mỗi hàng embedding dài 4096 số. Bảng embedding có thêm

$$96\,000\times4096=393\,216\,000$$

tham số. Nếu lớp đầu ra dùng bảng riêng thì con số này nhân đôi. Với một mô hình 7 tỉ tham số, như vậy là thêm hơn 10%.

Đổi lại, văn bản ngắn đi khi tính bằng token. Cứ cho là giảm 15%. Số bước sinh, bộ nhớ đệm giữ cho từng token đã đọc và chi phí của mỗi lượt huấn luyện đều giảm theo. Với mô hình rất lớn, phần embedding thêm vào chẳng đáng bao nhiêu so với phần tiết kiệm. Với mô hình nhỏ thì có thể ngược lại.

Cái giá khó thấy hơn nằm ở các token hiếm. Nhiều mục mới chỉ xuất hiện vài lần trong dữ liệu huấn luyện mô hình, nên embedding của chúng gần như còn nguyên giá trị khởi tạo. EM1 sẽ chỉ ra vì sao: một hàng chỉ đổi khi có gradient đi qua nó. Đến lúc gặp các token ấy thật, mô hình cư xử thất thường. Vì vậy hãy đếm số lần xuất hiện của từng token **trong chính dữ liệu huấn luyện mô hình**, chứ đừng chỉ đếm trong kho chữ dùng để học tokenizer.

[[28 summary]]
.items
- Lúc mã hóa, BPE làm theo thứ tự gộp đã học. Nó không đếm lại tần suất trên câu mới.
- Có mảnh "abc" trong từ điển chưa có nghĩa là chuỗi nào bắt đầu bằng "abc" cũng được cắt như thế. WordPiece của BERT thì chọn mảnh dài nhất.
- Muốn tái lập một tokenizer, phải ghi rõ ranh giới cắt, quy ước khi hòa và khi chồng lấp, cùng cách xử lý từ không cắt được.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

Bạn sẽ gặp lại chuyện token gộp qua ranh giới ở [KV3](lesson:kv-validity). Khi muốn dùng lại cache cho hai prompt có phần đầu giống nhau, ta phải so dãy token chung dài nhất và cách tính phải như nhau. So phần đầu giống nhau của hai chuỗi chữ thì chưa đủ.

[[31 quiz]]
.qs
Q: Kho chữ có "abab" 2 lần, "abac" 1 lần, bắt đầu từ từng chữ cái. Số đếm của $ab$, $ba$, $ac$ là bao nhiêu?
A) 3, 2, 1
*B) 5, 3, 1
C) 2, 1, 1
D) 4, 2, 0
E: Mỗi "abab" có hai $ab$ và một $ba$, nhân 2 lần. "abac" góp thêm một $ab$, một $ba$, một $ac$. Đáp án ‹A› là khi quên nhân tần suất.

Q: Thứ tự gộp đã học là $(\text{c},\text{d})$, $(\text{a},\text{b})$, rồi $(\text{ab},\text{c})$. Cắt "abcd" bằng BPE và bằng cách chọn mảnh dài nhất thì được gì?
A) Cả hai đều ra "abc", "d"
B) Cả hai đều ra "ab", "cd"
*C) BPE ra "ab", "cd"; mảnh dài nhất ra "abc", "d"
D) BPE ra bốn chữ rời; mảnh dài nhất ra "ab", "cd"
E: Cặp $(\text{c},\text{d})$ được gộp trước nên chữ "c" không còn đứng riêng để ghép với "ab".

Q: Khi mã hóa một câu mới, BPE dựa vào đâu để chọn cặp gộp?
*A) Thứ tự ưu tiên đã học và những cặp đang đứng cạnh nhau
B) Tần suất đếm lại trên câu đó
C) Độ giống nhau giữa các embedding
D) Loss của mô hình ngôn ngữ
E: Tần suất trong kho chữ đã được ghi lại thành thứ tự gộp lúc huấn luyện. Mã hóa chỉ là làm theo danh sách đó.

Q: Đọc đoạn mã WordPiece của BERT, ta kết luận được điều gì?
A) Mọi WordPiece đều lùi về được từng byte
B) WordPiece chính là BPE
C) Ta biết toàn bộ cách học từ điển
*D) Bản này chọn mảnh dài nhất, dùng `##` cho mảnh nối tiếp và `[UNK]` khi không cắt được
E: Đoạn mã chỉ mô tả bước cắt của một bản cài. Cách học từ điển và các biến thể khác phải xem ở nơi khác.

Q: Thêm 96.000 mục vào từ điển với $d=4096$, bảng đầu vào và đầu ra tách riêng. Mô hình có thêm bao nhiêu tham số?
*A) Khoảng 786 triệu
B) Khoảng 393 triệu
C) 96.000
D) Không thêm
E: Mỗi bảng thêm $393\,216\,000$ tham số, và có hai bảng. Nếu dùng chung một bảng thì chỉ thêm khoảng 393 triệu.
[[/]]
