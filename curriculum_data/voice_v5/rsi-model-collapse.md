@lesson rsi-model-collapse | SI3 | Học Từ Dữ Liệu Mình Sinh Ra: Khi Đuôi Phân Phối Biến Mất
@sig meaning.h3.p.p.anim.h3.p.p.formula.p.h3.p.p.h3.p.p.formula.p.p.p.h3.p.ul.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Học từ dữ liệu mình sinh ra: khi những điều hiếm biến mất
@short
Model collapse
@lede
Photocopy một bản photocopy, rồi lại photocopy bản mới ấy. Không ai làm sai bước nào, vậy mà sau hai mươi thế hệ, độ phong phú chỉ còn khoảng một phần ba. Nó đã đi đâu?
@studio
- Giải thích model collapse bằng trò truyền tin giữa mười người đứng thành hàng.
- Mỗi thế hệ lấy 20 mẫu. Sau bao nhiêu thế hệ thì phương sai kỳ vọng chỉ còn một nửa?
- Thiết kế một phép đo phát hiện được việc mất các kiểu hiếm, trước khi điểm trung bình kịp giảm.
@body

[[0 meaning]]
.why Vòng tự cải tiến nào cũng có lúc phải học từ dữ liệu do chính mô hình sinh ra. Bài này tính xem việc đó bào mòn phân phối nhanh cỡ nào, và điều gì giữ cho vòng lặp vẫn đi lên được.
.learn
- Tính tốc độ co lại của phương sai qua các thế hệ.
- So sánh hai cách dùng dữ liệu: thay mới hoàn toàn và cộng dồn.
- Giải thích vì sao tự huấn luyện có bộ lọc vẫn tiến bộ được.
.pre PB2 về ước lượng từ ít mẫu và cách tách phương sai, SI2 về vòng tự học có bộ lọc.
.next SI4 để mô hình tự ra đề mới cho mình. Muốn đọc lại chuyện entropy giảm khi chạy RL thì xem U4.
[[/]]

## SI3.1 | Bản sao của bản sao

Hồi xưa, muốn có tài liệu ôn thi thì đi photocopy, mà thường là photocopy từ một bản đã photocopy. Mỗi lần chỉ mờ đi một chút. Lặp lại hai mươi lần, những nét mảnh nhất không còn nữa.

Chuyện tương tự có thể xảy ra khi một mô hình học từ văn bản do phiên bản trước của nó sinh ra. Bài [The Curse of Recursion](https://arxiv.org/abs/2305.17493) gọi hiện tượng này là **model collapse**, và cho thấy phần đuôi của phân phối gốc, tức những điều hiếm gặp, biến mất.

Muốn nói tới tự cải tiến thì phải trả lời câu này trước: một vòng lặp ăn dữ liệu của chính nó sẽ đi lên hay nhạt dần?

[[4 anim]]
% scene=collapse id=anim-rsi-model-collapse-1
.lens Đường xanh vừa hẹp lại vừa trôi khỏi chỗ cũ. Thử đổi sang cộng dồn dữ liệu xem nó có đứng yên hơn không.
[[/]]

## SI3.2 | Ví dụ nhỏ nhất: học lại một đường cong chuông

Để nhìn rõ cơ chế, ta bỏ hết ngôn ngữ đi, chỉ giữ một đường cong chuông có trung bình 0 và phương sai 1. Mỗi thế hệ làm đúng ba việc: lấy 20 mẫu từ mô hình trước, ước lượng trung bình và phương sai từ 20 mẫu ấy, rồi dùng hai con số đó làm mô hình mới.

Thuật toán không có lỗi nào. Nhưng công thức ước lượng phương sai theo maximum likelihood (chọn tham số khiến dữ liệu dễ xảy ra nhất) có một thói quen nhỏ: tính trung bình qua nhiều lần, nó chỉ cho ra $(n-1)/n$ phương sai thật. Lý do là ta đo độ lệch so với trung bình của chính các mẫu, mà trung bình ấy luôn nằm gần các mẫu hơn trung bình thật. [PB2](lesson:pb-moments) đã nhắc chuyện này khi so hai cách chia cho $n$ và $n-1$. Với $n=20$, mỗi thế hệ giữ lại 95%. Nghe chẳng đáng gì, cho tới khi nhân 20 lần:

[[8 formula]]
% công thức (giữ nguyên): \left(\tfrac{19}{20}\right)^{20}\approx 0{,}358
.cap Mỗi thế hệ mất 5%, sau hai mươi thế hệ phương sai kỳ vọng chỉ còn hơn một phần ba.
[[/]]

:::slow Vì sao đo quanh trung bình của mẫu thì ra số nhỏ hơn?
Trung bình thật là 0, và bạn rút được hai mẫu: 1 và 3. Trung bình của chúng là 2. Mỗi mẫu cách 2 đúng một đơn vị, nên phương sai ước lượng là $(1+1)/2=1$.

Đo quanh trung bình thật thì được $(1^2+3^2)/2=5$. Hai mẫu tình cờ cùng nằm bên phải, và trung bình của chúng chạy theo sang phải, nên cả hai trông "gần tâm" hơn sự thật. Mẫu càng ít, tâm càng dễ bị kéo theo như vậy.
:::

Cùng lúc đó, trung bình cũng đi lang thang. Mỗi thế hệ thêm vào một chút sai số ngẫu nhiên, và không có gì kéo nó về 0. Trong mô phỏng 3.000 lần, bình phương độ lệch của trung bình lên tới 0,64. Vậy có hai kiểu hỏng khác nhau diễn ra cùng lúc: phân phối **hẹp lại**, và nó **trôi đi**.

:::far Phần phương sai đã mất đi đâu?
Cộng phương sai còn lại với độ trôi: $0{,}358+0{,}64$, xấp xỉ 1, bằng phương sai lúc đầu. Đây là phép tách ở [PB2](lesson:pb-moments), phương sai chung bằng phần *trong* mỗi nhóm cộng phần *giữa* các nhóm, với mỗi nhóm là một chuỗi photocopy. Mỗi thế hệ chuyển một ít từ phần trong sang phần giữa. Gom cả 3.000 chuỗi lại thì, tính trung bình, độ phong phú còn nguyên. Có điều mỗi mô hình chỉ còn giữ một góc hẹp của nó, mà bạn thì chỉ có một mô hình.
:::

## SI3.3 | Chuyện hiếm mất trước

Trở lại với ngôn ngữ. Một kho văn bản không có độ lệch chuẩn để đo, nên ở đây hẹp lại nghĩa là những chuyện hiếm biến mất trước. Lấy một cách diễn đạt chỉ chiếm 1% dữ liệu, và giả sử thế hệ sau học từ 100 mẫu. Xác suất không mẫu nào chứa nó là $0{,}99^{100}\approx0{,}366$. Hơn một phần ba khả năng là nó mất sạch chỉ trong một thế hệ. Mà đã vắng hoàn toàn thì mô hình học rằng xác suất của nó bằng 0. SI2.2 đã cho biết phần tiếp theo: thứ có xác suất 0 thì vòng lặp không bao giờ lấy lại được.

Chỗ nguy hiểm là điểm trung bình gần như không đổi. Benchmark thường hỏi những điều phổ biến, và mô hình vẫn trả lời tốt. Thứ đã mất là phương ngữ, lỗi hiếm gặp, cách giải lạ, đúng những thứ mà các vòng khám phá sau sẽ cần tới.

## SI3.4 | Vứt dữ liệu cũ hay cộng dồn?

Bức tranh u ám ở trên dựa vào một giả định mà ta chưa nói ra: thế hệ nào cũng **vứt** dữ liệu cũ, chỉ học từ dữ liệu mới sinh. Bài [Is Model Collapse Inevitable?](https://arxiv.org/abs/2404.01413) thử đổi đúng giả định ấy: giữ lại dữ liệu gốc, rồi cộng dồn dữ liệu của mọi thế hệ.

Họ phân tích một mô hình hồi quy tuyến tính. Khi thay mới hoàn toàn, sai số tăng đều theo số thế hệ. Khi cộng dồn, sai số ở thế hệ $n$ tỉ lệ với một tổng có trần:

[[16 formula]]
% công thức (giữ nguyên): \sum_{i=1}^{n}\frac1{i^2}\le\frac{\pi^2}{6}\approx1{,}645
.cap Các số hạng nhỏ đi rất nhanh, nên dù cộng thêm bao nhiêu thế hệ, tổng cũng không vượt $1{,}645$.
[[/]]

Sau 20 thế hệ, cách thay mới cho sai số gấp 20 lần thế hệ đầu, còn cách cộng dồn chỉ gấp 1,6. Lý do nằm ở phép pha loãng. Dữ liệu của thế hệ thứ $i$ chỉ chiếm $1/i$ kho, nên nhiễu mà nó mang theo bị nhân với $1/i$. Sai số ở đây tính theo bình phương, vậy thế hệ ấy chỉ góp thêm một lượng tỉ lệ với $1/i^2$, đúng số hạng trong tổng ở trên.

Đường cong chuông của ta cũng cho hình dạng ấy. Trong mô phỏng 20 thế hệ, thay mới để lại phương sai 0,32 và độ trôi 0,64. Cộng dồn giữ được phương sai 0,91, độ trôi chỉ 0,08. (Con số 0,32 thấp hơn 0,358 một chút vì mô phỏng còn ước lượng thêm một lần ở cuối, và vì nó có sai số ngẫu nhiên.)

Đừng đọc quá tay kết quả này. Cộng dồn làm sai số **có trần**, nó không làm mô hình giỏi lên. Kho dữ liệu lại phình ra theo số thế hệ, nên thực tế bạn thường phải lấy mẫu lại chứ không dùng hết. Khi đó, con số cần giữ là tỉ lệ dữ liệu thật trong phần được lấy.

## SI3.5 | Vậy sao STaR vẫn chạy được?

Ở [SI2](lesson:rsi-self-training), mô hình cũng học từ bài mình viết mà lại giỏi lên. Hai chuyện nghe mâu thuẫn, nhưng chúng khác nhau ở **thông tin mới**. Máy photocopy không nhận gì từ bên ngoài. Còn trong STaR, bộ kiểm tra đáp số bơm thêm một mẩu thông tin vào mỗi bài: đúng hay sai. Ta đặt các trường hợp cạnh nhau:

- Không lọc, thay mới hoàn toàn: hẹp lại và trôi đi.
- Không lọc, cộng dồn: sai số có trần, nhưng cũng không tiến bộ.
- Lọc bằng tín hiệu bên ngoài: có thể tiến bộ, nhưng vẫn mất đa dạng, vì cách giải hiếm vẫn hay bị lấy mẫu trượt.
- Lọc bằng chính mô hình: rất ít thông tin mới, và lỗi cứ lặp lại.

Dòng thứ ba đáng nhớ nhất. Có bộ lọc tốt trong tay, bạn vẫn mất dần phần đuôi. Đây cũng là một lý do khiến RL với phần thưởng đúng/sai hay làm entropy giảm, như [U4](lesson:u-entropy) phân tích.

## SI3.6 | Giữ cho vòng lặp khỏe

Biết phần đuôi mất vì lấy mẫu trượt và vì không có gì kéo về, ta biết phải can thiệp ở đâu:

- Khóa một phần dữ liệu thật vào mọi vòng, và ghi rõ tỉ lệ.
- Lấy nhiều mẫu hơn cho mỗi đề khi muốn giữ cách giải hiếm. Dùng 500 mẫu thay vì 100, xác suất mất một kiểu chiếm 1% giảm từ 37% xuống dưới 1%.
- Giới hạn số bản sao của mỗi lời giải trong tập học, để cách phổ biến không lấn hết chỗ.
- Đo độ phủ trên một danh sách kiểu hiếm chọn từ trước. Chỉ nhìn loss trung bình thì sẽ không thấy gì.
- Gắn nhãn nguồn cho từng dòng dữ liệu: người viết, hay mô hình thế hệ mấy, đã qua bộ lọc nào.

Mục cuối nghe như việc giấy tờ. Nhưng thiếu nó, chỉ sau vài vòng là không ai còn biết phần nào trong kho là thật, và ngay mục đầu tiên cũng không làm được nữa.

[[27 code]]
.title SI3 · Thay mới và cộng dồn qua hai mươi thế hệ
.prompt Tính tay $(19/20)^{20}$ và $0{,}99^{100}$ trước đã. Sau đó đổi số mẫu mỗi thế hệ từ 20 lên 200 và đoán: phương sai sau 20 thế hệ còn khoảng bao nhiêu? (Khi đổi số, hãy bỏ các dòng `assert` ở cuối, chúng viết cho bộ số gốc.)
.explain Mã chạy 3.000 chuỗi, mỗi chuỗi 20 thế hệ, cho cả hai cách dùng dữ liệu, rồi lấy trung bình. Đường cong chuông ở đây là mô hình thu nhỏ để thấy cơ chế. Nó không cho biết một mô hình ngôn ngữ thật hỏng nhanh cỡ nào.
[[/]]

[[28 conceptlab]]
% model=resampling id=clab-rsi-model-collapse
.lens Cứ lấy mẫu lại nhiều lần thì số tổ tiên khác nhau giảm dần. Đó chính là phần đuôi đang biến mất.
[[/]]

[[29 summary]]
.items
- Thay hết dữ liệu ở mỗi thế hệ làm phân phối vừa hẹp lại vừa trôi đi, dù từng bước đều đúng.
- Chuyện hiếm biến mất trước, trong khi điểm trung bình gần như không đổi.
- Giữ dữ liệu gốc và cộng dồn làm sai số có trần. Muốn tiến bộ thì vẫn cần thông tin mới từ bên ngoài.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[31 quiz]]
.qs
Q: Mỗi thế hệ lấy 20 mẫu và ước lượng phương sai bằng maximum likelihood. Sau 20 thế hệ, phương sai kỳ vọng còn bao nhiêu?
A) Khoảng 0,05
B) Khoảng 0,95
*C) Khoảng 0,36
D) Đúng 1
E: Mỗi thế hệ giữ lại $19/20$, nên sau 20 thế hệ còn $(19/20)^{20}\approx0{,}358$. Con số 0,95 mới chỉ là sau một thế hệ.

Q: Một kiểu câu chiếm 1% dữ liệu, thế hệ sau học từ 100 mẫu. Xác suất nó mất hẳn trong một thế hệ là bao nhiêu?
*A) Khoảng 37%
B) Khoảng 1%
C) Khoảng 10%
D) Khoảng 63%
E: Cả 100 mẫu đều phải trượt: $0{,}99^{100}\approx0{,}366$. Còn 63% là xác suất nó xuất hiện ít nhất một lần.

Q: Trong mô hình tuyến tính của bài "Is Model Collapse Inevitable?", cộng dồn dữ liệu khiến sai số thế nào?
A) Tăng theo hàm mũ
B) Tăng đều theo số thế hệ
*C) Có trần, khoảng 1,645 lần thế hệ đầu
D) Giảm dần về 0
E: Tổng các số $1/i^2$ tiến tới $\pi^2/6\approx1{,}645$. Tăng đều theo số thế hệ là trường hợp vứt dữ liệu cũ.

Q: Vì sao STaR tiến bộ được dù học từ dữ liệu của chính mình?
A) Vì nó bỏ hết dữ liệu gốc
B) Vì nó dùng mô hình lớn hơn
C) Vì nó không lấy mẫu ngẫu nhiên
*D) Vì bộ kiểm tra bên ngoài thêm thông tin vào mỗi mẫu
E: Mỗi lần chấm đúng hay sai là một mẩu thông tin mà mô hình chưa có. Vòng photocopy không có nguồn nào như thế.

Q: Vì sao điểm benchmark trung bình khó phát hiện sớm model collapse?
*A) Vì benchmark chủ yếu hỏi chuyện phổ biến
B) Vì benchmark luôn sai
C) Vì collapse làm điểm tăng mạnh
D) Vì mô hình không chạy được benchmark nữa
E: Phần mất trước là phần hiếm, đúng phần mà benchmark ít hỏi tới. Muốn thấy sớm thì phải đo riêng một danh sách kiểu hiếm.

Q: Việc nào giúp giữ lại những cách giải hiếm?
A) Giảm số mẫu cho mỗi đề
*B) Lấy nhiều mẫu hơn và giới hạn số bản sao mỗi lời giải
C) Chỉ giữ câu có xác suất cao nhất
D) Thay hết dữ liệu ở mỗi vòng
E: Với 500 mẫu, xác suất mất một kiểu chiếm 1% xuống dưới 1%. Giới hạn bản sao thì giữ cho cách phổ biến không chiếm hết tập học.
[[/]]
