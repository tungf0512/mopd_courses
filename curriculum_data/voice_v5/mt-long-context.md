@lesson mt-long-context | MT4 | Long-context Mid-training: Positions, Packing, Dependencies & Compute
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Dạy mô hình đọc văn bản dài
@short
Mid-training cho ngữ cảnh dài
@lede
Một mô hình nhận được 128 nghìn token mà không báo lỗi. Vậy nó có đọc được một cuốn sách không? Nuốt trôi và hiểu là hai chuyện, và bài này nói về khoảng cách giữa chúng.
@studio
- Hãy giải thích cho một bạn khác vì sao ghép 50 mẩu tin ngắn thành một chuỗi dài chưa dạy được mô hình đọc xa. Nghĩ ra một nhiệm vụ mà muốn trả lời thì buộc phải nối hai phần ở xa nhau.
- Tự tính lại hai tỉ số $4$ và $16$ của chi phí attention. Rồi vẽ các vị trí mà token số 2 được nhìn dưới hai kiểu mặt nạ.
- Viết thẻ kế hoạch cho một đợt dạy đọc dài: huấn luyện và đánh giá ở độ dài nào, chia nhóm theo khoảng cách ra sao, mặt nạ gì, ngân sách bao nhiêu, và kiểm tra thế nào để biết việc đọc ngắn không kém đi?
@body

[[0 meaning]]
.why Con số độ dài ngữ cảnh trên trang giới thiệu chỉ cho biết mô hình chịu nhận bao nhiêu token. Bài này giúp bạn tách giới hạn ấy khỏi khả năng thật sự dùng thông tin ở xa, rồi biết cách huấn luyện và đo khả năng đó.
.learn
- Phân biệt ba thứ: con số trong cấu hình, cách mở rộng vị trí, và khả năng đọc dài mà mô hình học được.
- Tính chi phí attention khi giữ nguyên số token và khi giữ nguyên số chuỗi, đọc được mặt nạ theo tài liệu.
- Thiết kế bài kiểm tra theo độ dài và khoảng cách, kèm phép kiểm khả năng đọc ngắn và phép kiểm sau các giai đoạn tiếp theo.
.pre F6 về attention và mặt nạ nhân quả. PE2 và PE3 về RoPE và cách kéo dài nó. SF3 về ghép chuỗi. MT2 cho cách đếm theo token, MT3 cho thói quen đo lại kỹ năng cũ.
.next MT5 lấy lời giải do máy viết làm dữ liệu, và những lời giải ấy cũng dài. MT6 đưa phép đo ngắn, vừa, dài vào một kế hoạch đánh giá chung.
[[/]]

## MT4.1 | Nhận được, định vị được, dùng được

Muốn trả lời một câu hỏi dựa vào trang 3 của một tài liệu dài 200 trang, mô hình phải qua ba cửa. Phần mềm phải nhận đủ chừng ấy token. Mô hình phải biết mỗi token đứng ở đâu, và được phép nhìn về đúng chỗ. Cuối cùng, nó phải *đã học* cách dùng một thông tin nằm rất xa. Sửa một con số trong cấu hình chỉ mở được cửa đầu tiên.

Cửa thứ hai là chuyện của PE3. RoPE cho token biết mình đứng ở đâu bằng cách quay vector đi một góc theo vị trí. Ra khỏi độ dài đã học thì có những góc chưa từng gặp, và PE3 co giãn các góc ấy để mô hình khỏi bỡ ngỡ. Bài ấy cũng nói trước rằng sửa thước đo vị trí không dạy được thói quen lật lại thông tin ở xa.

**Thích nghi với ngữ cảnh dài** là đổi dữ liệu, độ dài hoặc cách mã hóa vị trí để cửa thứ ba cũng mở. Đổi cấu hình lúc suy luận mà giữ nguyên trọng số là một can thiệp. Huấn luyện tiếp trên chuỗi dài là một can thiệp khác, và chất lượng của mỗi cách phải đo riêng.

Báo cáo Llama 3 mô tả việc tăng ngữ cảnh theo từng giai đoạn, SmolLM3 cũng tách riêng bước này. Đó là các ví dụ tốt để tham khảo, chưa phải một hệ số co giãn hay số giai đoạn dùng được cho mọi kiến trúc.

[[4 anim]]
% scene=sepctx id=anim-mt-long-context-1
.lens Dời câu cần tìm tới các vị trí khác nhau. Điểm trung bình có che mất vị trí nào yếu không?
[[/]]

[[5 conceptlab]]
% model=attention_cost id=mt-long-context-lab-1
.lens Tăng độ dài gấp bốn, một lần giữ tổng số token, một lần giữ số chuỗi. Chi phí attention tăng khác nhau thế nào?
[[/]]

## MT4.2 | Chuỗi dài chưa chắc đã dạy đọc xa

Muốn mở cửa thứ ba bằng dữ liệu, ý nghĩ đầu tiên là cho mô hình đọc chuỗi dài. Lấy 50 mẩu tin không liên quan, nối lại, bạn có một chuỗi rất dài. Để đoán token kế tiếp trong mẩu tin số 50, mô hình chỉ cần nhìn chính mẩu tin ấy. Nó chẳng có lý do gì để học cách nhìn về xa.

Giờ lấy một chương trình mà hàm ở cuối file gọi tới một biến khai báo ở đầu file. Lần này muốn đoán đúng thì phải nhìn lại thật xa, và loss sẽ thưởng cho việc đó. Vì vậy hãy chọn dữ liệu theo kiểu phụ thuộc mà bạn cần. Tìm một chi tiết, tổng hợp nhiều đoạn, suy luận từ bằng chứng nằm rải rác và theo dõi một trạng thái thay đổi dần là bốn yêu cầu khác nhau.

Bước cắt văn bản có thể âm thầm phá hỏng ý định này. Cắt mất phần sau của tài liệu thì những target cần nhìn xa nằm ở đó biến mất. Cắt mất phần đầu thì target còn mà chỗ để nhìn về không còn. Hãy ghi cả độ dài trước khi xử lý lẫn những đoạn được chấm sau khi xử lý. Một kho có nhiều tài liệu dài vẫn có thể cho ra những batch gần như không có target nào cần đọc xa.

:::far Đo "cần đọc xa" bằng thông tin tương hỗ
IT2.7 có đúng đại lượng ta cần: $I(\text{target};\text{phần xa}\mid\text{phần gần})$, tức đã đọc phần gần rồi thì phần xa còn giúp bớt mơ hồ bao nhiêu. Với 50 mẩu tin rời, nó gần bằng 0, nên có nhìn xa cũng không giảm được loss. Với biến khai báo ở đầu file, nó lớn. Muốn ước lượng, lấy một mô hình đã đọc dài tốt rồi so loss của cùng một target khi thấy cả chuỗi và khi chỉ thấy đoạn gần. Bạn sẽ lọc kho dữ liệu theo hiệu ấy thế nào?
:::

## MT4.3 | Ghép tài liệu: ai được nhìn thấy ai?

Nối các mẩu tin rời tuy không dạy đọc xa, người ta vẫn làm để đỡ phí chỗ trong batch. SF3 gọi việc ấy là ghép (*packing*). Thử với bốn token thuộc hai tài liệu: $(A,A,B,B)$, đánh số từ 0. Token số 2 là chữ đầu tiên của tài liệu $B$. Nó được nhìn những ai?

Với mặt nạ nhân quả thông thường, nó nhìn các vị trí 0, 1 và 2, tức là thấy cả tài liệu $A$ chẳng liên quan. Với mặt nạ tách theo tài liệu, nó chỉ nhìn chính nó. Cả hai đều đúng luật "không nhìn về tương lai", nhưng chỉ cách sau ngăn được $B$ đọc $A$. Nhiều người tin rằng chèn token EOS, dấu hết tài liệu, ở giữa là đủ ngăn. EOS chỉ là một token như mọi token khác. Mô hình có thể học được rằng gặp nó là sang chuyện mới, còn đường nhìn về $A$ vẫn mở.

Ở đây có ba thứ tách rời nhau, chính là ba bức tường ở SF3.2: mặt nạ attention, việc đánh số lại vị trí, và mặt nạ loss. Đánh số lại từ 0 cho tài liệu $B$ không cấm nó nhìn sang $A$. Bỏ chấm token ở ranh giới cũng không.

Khác với SFT ở chỗ này: có công thức mid-training cố ý cho các tài liệu nhìn chung, có công thức cô lập từng tài liệu, và cả hai đều chính đáng. Vì vậy hãy mở mặt nạ thật ra xem, kèm cách dịch nhãn, thay vì cho rằng cứ có dấu ngăn cách là giống nhau. [SF2](lesson:sft-data) và [F8](lesson:g1-sampling) nối phần này với việc đếm target hợp lệ.

## MT4.4 | Dài gấp bốn thì đắt gấp mấy?

Dữ liệu và mặt nạ đã ổn, còn tiền thì sao? Câu trả lời tùy vào thứ bạn giữ nguyên. Trong attention đầy đủ, mỗi token so điểm với mọi token cùng chuỗi. Một chuỗi dài $L$ vì thế cần một bảng $L\times L$ ô điểm, và batch $B$ chuỗi cần khoảng $B\cdot L^2$ ô, trong khi số token chỉ là $B\cdot L$.

:::slow Cùng 8 token mà sao tốn gấp bốn?
Xếp 8 token thành 4 chuỗi dài 2. Mỗi token chỉ so với 2 token trong chuỗi của nó, nên cả thảy có $8\times2=16$ ô. Giờ nối thành một chuỗi dài 8. Vẫn 8 token ấy, nhưng mỗi token phải so với 8 token, thành $8\times8=64$ ô. Số người không đổi, chỉ có số người mà mỗi người phải hỏi tăng lên gấp bốn.
:::

Với cỡ thật hơn, bắt đầu từ $B=16$, $L=1024$: có $16\,384$ token và $16\,777\,216$ điểm số. Nếu kéo dài gấp bốn nhưng giảm còn $B=4$, số token vẫn là $16\,384$, còn điểm số lên $67\,108\,864$, tức gấp 4. Nếu giữ $B=16$ thì số token gấp 4 và điểm số gấp 16. Hai người cùng nói "tăng độ dài lên bốn lần" có thể đang nói về hai mức chi phí cách nhau rất xa.

Đây là phép đếm ô trong bảng điểm, chưa phải thời gian chạy hay bộ nhớ đỉnh. Mặt nạ nhân quả bỏ được khoảng một nửa số ô. Các kernel tối ưu, tức mã tính attention viết riêng cho GPU như FlashAttention, không cần dựng cả bảng ra bộ nhớ. Các phép chiếu, MLP và truyền thông giữa các máy lại có chi phí riêng, còn attention cục bộ hay thưa thì có hình dạng khác.

Khi báo cáo, hãy ghi cả thời gian thật lẫn số token hoặc FLOPs. Có vậy người đọc mới phân biệt được chuỗi dài hơn, ít mẫu hơn, hay chỉ là phần cứng khác.

## MT4.5 | Tăng độ dài từ từ, và trông chừng việc đọc ngắn

Với cái giá ấy, hiếm khi nên cho mọi batch dài hết cỡ. Bạn có thể tăng độ dài theo từng giai đoạn hoặc trộn ngắn với dài trong cùng một lần chạy, miễn là phục vụ những độ dài bạn thật sự cần. Để ý rằng chuỗi dài hơn thường kéo theo ít tài liệu khác nhau hơn trong mỗi batch, và thành phần nguồn cũng đổi theo. Khi so hai công thức, hãy ghi cả độ dài, tỉ lệ nguồn và số target hợp lệ, nếu không bạn sẽ gán nhầm công cho độ dài.

Đọc ngắn ở đây là "việc cũ" của MT3, và nó cũng có thể phai. Vì vậy hãy luôn giữ một bài kiểm tra ngữ cảnh ngắn, và đo lại sau mỗi can thiệp tiếp theo. Nhóm SmolLM3 kể rằng trong công thức của họ, khả năng đọc dài bị giảm và họ lần ra nguyên nhân ở giai đoạn dạy suy luận. Bài học nằm ở thói quen đo sau từng bước, chứ câu chuyện này chưa cho phép nói dữ liệu suy luận nói chung làm hỏng việc đọc dài. Nếu muốn lấy lại khả năng đã mất bằng dữ liệu, lịch học hay trộn trọng số, hãy so với mốc cũ bằng đúng bài kiểm tra cũ.

[[18 anim]]
% scene=packing id=anim-mt-long-context-2
[[/]]

## MT4.6 | Bài kiểm tra tìm kim trong đống rơm chưa đủ

Nói "đo lại" thì dễ, nhưng đo bằng bài gì? Kiểu kiểm tra phổ biến nhất là giấu một câu bí mật vào văn bản dài rồi hỏi lại. Nếu câu ấy luôn nằm ở cùng một chỗ, bạn chỉ đang đo một chỗ. Hãy đổi vị trí, đổi các đoạn gây nhiễu, đổi khoảng cách, đổi số đoạn cần dùng và độ dài câu trả lời.

Rồi đọc lỗi theo loại. Có mô hình chép lại chi tiết rất giỏi mà không ghép nổi hai tài liệu. Có mô hình tìm đúng bằng chứng nhưng suy luận sai từ bằng chứng ấy. Gộp tất cả thành "cửa sổ ngữ cảnh chưa đủ dài" thì bạn sẽ chữa nhầm bệnh.

Các đoạn gây nhiễu cũng phải hợp lý, và câu hỏi không được đoán ra nhờ kiến thức sẵn có. Chia kết quả thành ba nhóm ngắn, vừa, dài, trên những họ tài liệu mô hình chưa gặp, với cùng cách giải mã và cùng giới hạn bộ nhớ. Nếu hai hệ thống cắt đầu vào khác nhau thì phải báo ra, vì chúng đang đọc hai đề khác nhau. Kết quả nói về đúng các nhiệm vụ và độ dài đã đo, chưa phủ tới con số tối đa trên trang giới thiệu.

## MT4.7 | Bộ nhớ lúc học và bộ nhớ lúc dùng

Bạn có thể đã học công thức tính KV cache và định dùng nó để ước lượng xem một lần huấn luyện dài có vừa GPU không. Hai con số ấy khác nhau. Khi suy luận, KV cache giữ lại key và value để khỏi tính lại phần đã đọc. Khi huấn luyện, ta phải giữ, hoặc tính lại, các kết quả trung gian để lan truyền ngược, cộng thêm tham số, gradient, trạng thái optimizer, phần đệm, vùng nhớ tạm và bộ đệm truyền thông. [KV1](lesson:kv-lifecycle) và [KV3](lesson:kv-validity) tính kỹ phần suy luận.

Trước khi chạy, hãy viết ra giấy: checkpoint xuất phát, khoảng độ dài sẽ huấn luyện và sẽ đánh giá, cách ghép tài liệu, nguồn nào thật sự có phụ thuộc xa, mẫu số khi tính chi phí, mốc đọc ngắn và các nhiệm vụ giữ riêng. Lab chỉ tính số ô attention và mặt nạ của bốn token, không chạy kernel hay đo chất lượng. Làm xong, thử tự trả lời: mặt nạ nhân quả đã đúng rồi, còn điều gì có thể khiến mục tiêu huấn luyện của bạn không hợp với việc đọc dài?

## MT4.8 | Chuỗi dài nói to hơn chuỗi ngắn

Còn một chỗ dễ hỏng mà mặt nạ và vị trí đều đúng vẫn không cứu được: cách lấy trung bình loss. Trong một batch có hai chuỗi, một chuỗi có 100 target hợp lệ, chuỗi kia có 900. Lấy trung bình trên toàn bộ token thì chuỗi ngắn nặng $100/1000=0{,}1$, chuỗi dài nặng $0{,}9$. Lấy trung bình trong từng chuỗi trước rồi mới lấy trung bình hai chuỗi thì mỗi bên nặng $0{,}5$. Đây là hai cách chia ở SF3.4, và cũng là chuyện nguồn dài lấn nguồn ngắn ở MT2.

Vậy khi thêm chuỗi dài vào dữ liệu, bạn có thể vừa đổi khoảng cách mô hình phải nhìn, vừa đổi tiếng nói của cả một nguồn. Hai cách chia là hai mục tiêu khác nhau, nên hãy ghi rõ bạn dùng cách nào.

Khi thử một cách mã hóa vị trí mới, hãy giữ nguyên prompt, đặt thông tin cần tìm ở các vị trí đã định trước, và ghi rõ cách đánh số cùng chỗ cắt. Muốn biết mô hình đọc được không thì cần nhiệm vụ giữ riêng. Còn muốn biết lúc huấn luyện và lúc suy luận có tính giống nhau không, hãy cố định trọng số, mặt nạ, vị trí trong cache rồi so hai bên.

[[28 code]]
.title MT4 · Đếm ô attention và xem ai nhìn thấy ai
.prompt Tính tay số token và số ô điểm cho ba cấu hình $(B,L)$: $(16,1024)$, $(4,4096)$ và $(16,4096)$. Sau đó liệt kê các vị trí mà token số 2 trong $(A,A,B,B)$ nhìn thấy, với mặt nạ chung và với mặt nạ tách tài liệu. Thử tiếp với token số 3.
.explain Tỉ số điểm số là 4 khi giữ tổng token và 16 khi giữ số chuỗi. Token số 2 nhìn thấy 0, 1, 2 hoặc chỉ 2. Đây là phép đếm hình học, nên đừng đọc nó như thời gian chạy, bộ nhớ đỉnh hay kích thước KV cache.
[[/]]

[[29 summary]]
.items
- Tăng giới hạn ngữ cảnh hoặc đổi cấu hình RoPE mới cho phép mô hình nhận chuỗi dài. Dùng được thông tin ở xa là chuyện phải học và phải đo.
- Khi ghép tài liệu, mặt nạ attention, cách đánh số vị trí và mặt nạ loss là ba quyết định riêng. EOS không tự ngăn được việc nhìn sang tài liệu khác.
- Giữ nguyên tổng số token, số ô attention đầy đủ vẫn tăng tỉ lệ với độ dài. Con số ấy chưa phải thời gian chạy hay tổng bộ nhớ.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Bạn sửa cấu hình và mô hình chạy qua 128K token không báo lỗi. Bạn biết được gì về chất lượng đọc dài?
A) Nó làm đúng mọi nhiệm vụ dài
B) Nó không cần huấn luyện thêm
*C) Chưa biết gì, vì chạy được chưa có nghĩa là dùng được thông tin ở xa
D) Khả năng đọc ngắn đã được giữ nguyên
E: Cấu hình chỉ mở cửa cho token đi vào. Mô hình có dùng đúng thông tin ở xa hay không phải đo bằng nhiệm vụ cụ thể.

Q: Chuyển từ $B=16$, $L=1024$ sang $B=4$, $L=4096$. Số ô attention $B\cdot L^2$ tăng mấy lần?
A) 1
B) 2
C) 16
*D) 4
E: $L$ gấp 4 làm $L^2$ gấp 16, nhưng $B$ giảm 4 lần, nên còn gấp 4. Tổng số token thì không đổi.

Q: Giữ $B=16$ và tăng $L$ từ 1024 lên 4096. Số token và số ô attention tăng mấy lần?
*A) 4 và 16
B) 1 và 4
C) 16 và 4
D) 4 và 4
E: Số token $B\cdot L$ tăng theo độ dài, số ô $B\cdot L^2$ tăng theo bình phương độ dài. Thời gian chạy thật còn tùy kernel và phần cứng.

Q: Chuỗi ghép $(A,A,B,B)$, mặt nạ nhân quả tách theo tài liệu. Token số 2 nhìn thấy những vị trí nào?
A) 0, 1 và 2
*B) Chỉ 2
C) 2 và 3
D) Không vị trí nào
E: Vị trí được nhìn phải không nằm ở tương lai và phải cùng tài liệu. Vị trí 0 và 1 thuộc $A$, vị trí 3 ở tương lai, chỉ còn chính nó.

Q: Đánh số lại vị trí từ 0 cho mỗi tài liệu có ngăn được tài liệu này nhìn sang tài liệu kia không?
A) Có, vì vị trí đã tách nhau
B) Có, nếu chèn thêm EOS
*C) Không, muốn ngăn phải sửa mặt nạ attention
D) Có, vì mặt nạ đã là nhân quả
E: Số thứ tự chỉ cho mô hình biết token đứng ở đâu. Được nhìn hay không do mặt nạ attention quyết định, và mặt nạ nhân quả vẫn cho nhìn mọi thứ ở phía trước.

Q: Bài kiểm tra ngữ cảnh dài nào cho bạn nhiều thông tin nhất?
A) Giấu một câu ở đúng một vị trí cố định
B) Báo độ dài lớn nhất mà mô hình nhận
C) Theo dõi loss lúc huấn luyện
*D) Đổi vị trí, khoảng cách, loại nhiệm vụ, và đo cả ngữ cảnh ngắn
E: Có thay đổi như vậy bạn mới tách được lỗi tìm kiếm, lỗi tổng hợp và lỗi suy luận, đồng thời biết việc đọc ngắn có kém đi không.
[[/]]
