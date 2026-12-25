@lesson mt-data-mixtures | MT2 | Dữ liệu Mid-training: Mixtures, Sampling, Exposure, Dedup & Contamination
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
Trộn dữ liệu: "một nửa" là một nửa của cái gì?
@short
Trộn dữ liệu cho mid-training
@lede
Bạn viết trong cấu hình: nửa dữ liệu chung, nửa dữ liệu chuyên ngành. Mô hình có thể lại đang học tới hơn 90% từ một phía. Bài này lần theo đường đi từ tỉ lệ trên giấy tới những token thật sự được chấm.
@studio
- Một bạn khẳng định: "Tôi bốc tài liệu từ hai nguồn với xác suất bằng nhau, nên mô hình học đều hai nguồn." Bạn sẽ vẽ gì ra giấy để chỉ cho bạn ấy chỗ sai?
- Tự suy lại ba cặp số trong bài: tỉ lệ token $10/11$ và $1/11$, trọng số bù $0{,}625$ và $2{,}5$, số lượt đọc $0{,}6$ và $3$.
- Lập thẻ dữ liệu cho một kho văn bản bạn biết: nguồn gốc, cách chia tập, đơn vị đếm, trọng số mục tiêu, số lượng thật sau xử lý. Nghĩ ra một đường mà đề kiểm tra có thể lọt vào tập huấn luyện.
@body

[[0 meaning]]
.why Tỉ lệ trộn trong file cấu hình chỉ là ý định. Độ dài tài liệu, cách lọc, cách cắt và cách ghép có thể biến nó thành một tỉ lệ khác hẳn khi tới loss. Bài này giúp bạn tính được tỉ lệ thật, và biết mình đang có bao nhiêu dữ liệu mới, bao nhiêu dữ liệu lặp.
.learn
- Đổi tỉ lệ tài liệu ra tỉ lệ token trong một ví dụ có độ dài cố định, và tách cách bốc mẫu khỏi mục tiêu cần tối ưu.
- Tính trọng số bù khi bốc mẫu lệch, tính số lượt đọc, và biết lặp dữ liệu thì được gì, mất gì.
- Ghi nguồn gốc, chia tập theo họ tài liệu, khử trùng lặp, và thiết kế một phép so sánh tỉ lệ trộn có phạm vi rõ ràng.
.pre MT1 cho công thức loss với trọng số $\lambda_d$ của từng nguồn. F1 cho mẹo nhân trọng số khi lấy mẫu lệch, F2 cho cross-entropy. LM1 và SF3 đã đụng tới chuyện đếm theo tài liệu, theo chuỗi hay theo token.
.next MT3 hỏi dữ liệu mới có đẩy mất kỹ năng cũ không. MT5 soi riêng nguồn dữ liệu do máy viết. MT6 giữ một tập đánh giá đứng ngoài mọi lựa chọn ở đây.
[[/]]

## MT2.1 | Trước khi trộn, hãy biết trong túi có gì

Hai túi cùng dán nhãn "toán chất lượng cao". Túi thứ nhất toàn bài trắc nghiệm lớp 9 bằng tiếng Anh, túi thứ hai là chứng minh dài bằng nhiều thứ tiếng. Nhãn giống nhau, nội dung dạy hai thứ khác nhau.

Vì vậy, trước khi gán cho mỗi túi một trọng số $\lambda_d$ như ở MT1, hãy nói rõ nó dạy gì: mô hình sẽ gặp loại câu hỏi nào, cần kiến thức gì, phục vụ ai. Với mỗi tài liệu, hãy giữ mã nguồn, phiên bản bộ thu thập và bộ lọc, mã tài liệu gốc, thời điểm, và nó thuộc tập train, dev hay test. Nhờ đó, khi kết quả thay đổi, bạn biết đi tìm nguyên nhân ở đâu. Điểm của bộ lọc cũng chỉ là một ước đoán về chất lượng, đừng đọc nó như xác suất nội dung là đúng.

Kế đến là chuyện đếm. Đếm byte hay số file thì dễ, nhưng mô hình không học theo file. Hãy báo số token thô, số token còn lại sau khi lọc và khử trùng lặp, số họ tài liệu khác nhau, số token được chấm, và số token thật sự đã đưa qua mô hình. Tách token, ghép khối và cắt đuôi đều có thể làm thành phần thay đổi sau khi tỉ lệ đã được chốt.

Một kho rất lớn tính theo byte vẫn có thể thiếu hẳn một dạng bài quan trọng, còn các bản gần giống nhau thì làm một dạng bài trông nhiều hơn thực tế.

[[4 anim]]
% scene=mixture id=anim-mt-data-mixtures-1
.lens Hai nguồn có độ dài khác nhau. So tỉ lệ khi đếm theo câu và khi đếm theo token.
[[/]]

[[5 conceptlab]]
% model=mixture id=mt-data-mixtures-lab-1
.lens Giữ số mẫu của hai nguồn bằng nhau, rồi kéo dài một nguồn. Đoán trước tỉ lệ token sẽ lệch tới đâu.
[[/]]

## MT2.2 | Bốc đều tài liệu, học lệch token

Trong các cách đếm vừa kể, hai cách hay bị lẫn nhất là đếm tài liệu và đếm token. LM1.3 đã cho thấy bốc đều hai nguồn dài 100 và 400 token thì nguồn dài chiếm bốn phần năm số token. Ở đây ta làm lại phép tính ấy với độ chênh lớn hơn, rồi đi tiếp tới loss.

Tài liệu nguồn thứ nhất dài 1000 token, nguồn thứ hai dài 100 token. Mỗi lần ta tung đồng xu để chọn nguồn, rồi cho mô hình học mọi token của tài liệu bốc được. Trung bình mỗi lần bốc, nguồn thứ nhất góp $0{,}5\times1000=500$ token, nguồn thứ hai góp $0{,}5\times100=50$. Trên tổng 550, tỉ lệ là $10/11$ và $1/11$.

Đồng xu công bằng, vậy mà nguồn dài chiếm khoảng 91% những gì mô hình học. Vì thế câu "50% dữ liệu" chưa đủ nghĩa cho tới khi bạn nói đang đếm tài liệu, chuỗi, byte hay token được chấm.

Muốn hai nguồn góp số token bằng nhau thì phải bốc nguồn ngắn thường xuyên hơn. Lấy tỉ lệ token mong muốn chia cho độ dài, ta được $(0{,}5/1000;\ 0{,}5/100)$. Số thứ hai gấp mười số thứ nhất, nên chuẩn hóa cho tổng bằng 1 thì thành $(1/11;\ 10/11)$. Kiểm lại: $\tfrac1{11}\times1000=\tfrac{10}{11}\times100$, hai bên góp như nhau.

Con số này đúng cho ví dụ lý tưởng, nơi độ dài cố định. Dữ liệu thật có độ dài thay đổi, có bước lọc, có đoạn đuôi bị bỏ, có quy tắc dừng khi hết ngân sách. Vậy nên hãy đếm lại sau mỗi lần đổi pipeline thay vì tin vào độ dài trung bình. SF3.4 đã cho thấy một cái bẫy họ hàng, trung bình của các trung bình khác với trung bình trên toàn bộ token, và [PG5](lesson:pg-weighting) gặp lại nó khi chia batch cho nhiều GPU.

## MT2.3 | Bốc một kiểu, tối ưu một kiểu

Đôi khi ta buộc phải bốc mẫu lệch, vì một nguồn dễ đọc hơn chẳng hạn. Ta vẫn tối ưu được tỉ lệ mong muốn, bằng đúng mẹo ở F1.6: mẫu lấy từ chỗ này mà muốn trung bình cho chỗ khác thì nhân mỗi mẫu với tỉ số hai xác suất.

Gọi $\lambda_d$ là trọng số ta muốn cho nguồn $d$, $q_d$ là xác suất ta thật sự bốc nó, $l_d$ là loss trung bình của nguồn ấy. Mỗi lần bốc trúng $d$, ta nhân loss với $\lambda_d/q_d$. Trung bình qua nhiều lần bốc là

$$\sum_d q_d\cdot\frac{\lambda_d}{q_d}\cdot l_d=\sum_d\lambda_d\,l_d$$

đúng mục tiêu ta muốn, miễn là mọi nguồn cần học đều có $q_d>0$. Nguồn không bao giờ được bốc thì chẳng có gì để nhân.

Thay số vào: $\lambda=(0{,}5;\ 0{,}5)$, $q=(0{,}8;\ 0{,}2)$, loss hai nguồn là 2 và 6. Mục tiêu ta muốn là $0{,}5\times2+0{,}5\times6=4$. Không bù thì chỉ được $0{,}8\times2+0{,}2\times6=2{,}8$, thấp hơn vì nguồn dễ xuất hiện nhiều. Trọng số bù là $0{,}5/0{,}8=0{,}625$ và $0{,}5/0{,}2=2{,}5$, và khi nhân vào ta lấy lại đúng 4.

:::slow Đếm trên mười lần bốc
Với $q=(0{,}8;\ 0{,}2)$, mười lần bốc có trung bình 8 lần trúng nguồn một, 2 lần trúng nguồn hai. Mỗi lần trúng nguồn một góp $0{,}625\times2=1{,}25$, tám lần là $10$. Mỗi lần trúng nguồn hai góp $2{,}5\times6=15$, hai lần là $30$. Tổng $40$ chia cho mười lần được $4$. Nguồn một bị bốc quá nhiều nên mỗi lần nói nhỏ lại, nguồn hai ít được bốc nên mỗi lần nói to lên.
:::

Quên bù thì bạn đang tối ưu tỉ lệ $q$. Còn nếu đã bốc theo $\lambda$ rồi lại nhân thêm $\lambda$, bạn tính trọng số hai lần. Các bước chuẩn hóa ngẫu nhiên hay cắt gradient cũng có thể làm lệch thêm theo cách riêng.

Có một cái giá đi kèm. Nguồn hiếm giờ mỗi lần xuất hiện lại đẩy mạnh gấp $2{,}5$ lần, nên bước cập nhật ồn hơn. Đúng về trung bình chưa chắc là lựa chọn tốt khi ngân sách có hạn.

:::far Tỉ số này còn theo bạn tới PPO
Ở R4.2, PPO dùng lại câu trả lời của policy cũ bằng cách nhân với $\pi_{\text{mới}}/\pi_{\text{cũ}}$. Đó vẫn là $\lambda_d/q_d$, chỉ đổi "nguồn" thành "câu trả lời". Cái giá cũng y hệt, và cỡ mẫu hiệu dụng ở F1.6 đo được nó: trọng số $0{,}625$ xuất hiện 80% số lần, $2{,}5$ xuất hiện 20%, nên 100 lần bốc chỉ đáng khoảng 64 lần. Thử tự tính lại số 64, rồi đoán xem nó tụt tới đâu nếu $q=(0{,}95;\ 0{,}05)$.
:::

## MT2.4 | Đọc ba lượt có bằng ba cuốn sách?

Bốc một nguồn thường xuyên hơn không làm nó to ra. Nếu kho nhỏ, mô hình sẽ sớm đọc hết và phải đọc lại. Đọc một cuốn sách ba lần giúp bạn nhớ kỹ hơn, nhưng không thay được ba cuốn khác nhau. Với dữ liệu huấn luyện cũng vậy, nên hãy tách ba thứ: chất lượng, độ đa dạng và số lần lặp.

Bộ lọc có thể bỏ được lỗi, đồng thời cuốn theo những định dạng hiếm. Tăng tần suất một nguồn tốt giúp mô hình luyện nó nhiều hơn mà không sinh ra kiến thức mới. Để theo dõi, lấy số token đã đọc $E$ chia cho số token khác nhau $U$ của nguồn đó. Tỉ số $E/U$ cho biết trung bình đã đọc nguồn ấy mấy lượt. Nó không đo lượng thông tin học được.

Thử với ngân sách 600 token, chia đôi cho dữ liệu chung và chuyên ngành, mỗi bên 300. Kho chung có 500 token, kho chuyên ngành chỉ có 100. Kho chung được đọc $300/500=0{,}6$ lượt, tức là chưa hết. Kho chuyên ngành bị đọc $300/100=3$ lượt.

Nếu loss sớm đi ngang, việc lặp ba lượt là một nghi phạm, nhưng độ phủ của dữ liệu, sức chứa của mô hình và optimizer cũng vậy. Một đường loss đơn lẻ không chỉ ra được thủ phạm, nên hãy ghi cả số token khác nhau, số token đã đọc, cách lặp và mức trùng giữa các nhóm.

## MT2.5 | Xóa bản sao và chống lộ đề là hai việc

Số token khác nhau $U$ ở trên chỉ đáng tin khi kho đã bỏ các bản sao. Khử trùng lặp trả lời câu hỏi "trong kho có hai bản giống nhau không". Khử chính xác tìm bản sao y hệt theo một cách biểu diễn, khử gần đúng tìm các bản tương tự theo một ngưỡng. Chống lộ đề hỏi chuyện khác: tập huấn luyện có chứa câu hỏi, đáp án, bản biến đổi hay tài liệu cùng nguồn với bài kiểm tra không?

Hai đoạn cắt từ cùng một bài báo có mã băm khác nhau hoàn toàn, và một đề toán được viết lại bằng lời khác cũng vậy. Khử trùng lặp không thấy gì, còn đề thì đã lộ. Cách đỡ hơn là quy tắc "gom trước, chia sau" của LM1.2: xếp mọi tài liệu cùng gốc vào một họ, chia tập theo họ *trước* khi biến đổi. Nó vẫn không bắt được mọi trường hợp trùng về ý.

Lee và cộng sự nghiên cứu tác động của việc khử trùng lặp trong những thiết lập của bài báo. Đừng đọc kết quả ấy thành lời hứa rằng chạy mã băm một lượt là hết chuyện ghi nhớ và lộ đề. Khi báo cáo, hãy nêu cách chuẩn hóa văn bản, so theo đơn vị nào, có so chéo giữa các tập không, ngưỡng bao nhiêu và phần nào chưa kiểm. Nếu bạn từng chỉnh bộ lọc dựa trên điểm test rồi mới xóa các câu test đi, lịch sử đó cũng phải ghi ra.

## MT2.6 | Khi tỉ lệ trộn thay đổi theo thời gian

Cho tới giờ ta coi tỉ lệ là cố định. Trong thực tế, người ta có thể đổi nó giữa chừng: tăng dữ liệu cho năng lực còn yếu, hoặc đổi khi chuyển sang ngữ cảnh dài. Lúc này trọng số trở thành $\lambda_d(t)$, và bạn phải nói $t$ được đo bằng gì: token đã đọc, bước cập nhật hay giai đoạn.

Hai lần chạy có cùng tỉ lệ trung bình cuối cùng vẫn có thể đi hai con đường khác nhau, vì thứ tự dữ liệu, learning rate và lịch sử optimizer khác nhau. Thứ tự có ảnh hưởng, nên mới có lời khuyên "học từ dễ tới khó". Nó vẫn là một giả thuyết, và bạn phải định nghĩa thế nào là khó thì mới thử được.

DoReMi chọn cách khác: để một mô hình nhỏ làm phép thử, học ra trọng số cho từng nguồn, rồi dùng bộ trọng số ấy cho mô hình lớn hơn. Kết quả của họ cho thấy trọng số *có thể* được tối ưu thay vì đoán. Còn thứ hạng tìm được trên mô hình nhỏ có chuyển sang checkpoint, tokenizer hay nhiệm vụ của bạn hay không thì phải thử. Nếu làm theo hướng này, hãy chốt ngân sách và cách kiểm định trước, đừng thử thật nhiều rồi chỉ giữ con số đẹp nhất.

## MT2.7 | Soi một mẻ nhỏ trước khi chạy lớn

Bạn không cần huấn luyện gì để phát hiện phần lớn lỗi ở bài này. Lấy một danh sách tài liệu nhỏ, đóng băng nó, rồi đếm số bản ghi và số token sau từng bước: chọn, chuẩn hóa, khử trùng lặp, chia tập, tách token, ghép khối, gắn mặt nạ. Sau đó mở đúng một batch và dò bằng tay: token này đến từ tài liệu nào, có được chấm không, nằm trong mẫu số nào?

Giữ lại cả các bản ghi lỗi hoặc rỗng kèm lý do, vì nếu chúng lặng lẽ biến mất thì dữ liệu của bạn đã bị chọn lọc mà không ai hay.

Lab của bài chỉ làm ba phép tính với số giả định: tỉ lệ token, mục tiêu sau khi bù và số lượt đọc. Nó không lọc kho dữ liệu thật và cũng không kiểm tra bộ phân loại chất lượng nào. Khi làm bài vận dụng, bạn hãy viết ra các giả định của mình, rồi đổi độ dài hoặc bộ lọc xem kết luận nào sụp trước.

## MT2.8 | Tỉ lệ đặt ra và tỉ lệ đo được

Mẻ nhỏ đã sạch, giờ tới lần chạy thật. Chạy xong một phần dữ liệu, hãy đặt bốn con số cạnh nhau: tỉ lệ bạn yêu cầu, số tài liệu đã bốc, số token còn lại, số token được chấm. Chúng thường không khớp. Tokenizer có thể cắt một ngôn ngữ thành nhiều mảnh hơn hẳn, hoặc bước cắt đuôi bỏ mất phần lớn các tài liệu dài của một nguồn. Khi đó tỉ lệ tài liệu vẫn đúng như cấu hình, còn mục tiêu thật đã lệch. Hãy đếm cho ra chỗ lệch trước khi đổ lỗi cho bộ bốc mẫu hoặc kết luận rằng một lĩnh vực "khó học".

Muốn biết tỉ lệ trộn có tác dụng gì, giữ nguyên checkpoint, tổng ngân sách, bộ lọc và cách đánh giá, chỉ đổi tỉ lệ, rồi báo cả tỉ lệ đo được bên cạnh con số trong cấu hình. Nếu bạn vừa đổi tỉ lệ vừa đổi bộ lọc vừa lặp thêm một lượt, điểm có tăng cũng không biết nhờ đâu. Tương tự với trọng số học qua mô hình nhỏ kiểu DoReMi: nó hợp với mô hình đích tới đâu là câu hỏi phải trả lời bằng thí nghiệm trong thiết lập mới.

Còn một chuyện về thứ tự làm việc. Nếu bạn sinh thêm nhiều biến thể rồi mới đi kiểm mã băm, dấu vết của tài liệu gốc đã mất. Hãy giữ mã tài liệu gốc xuyên suốt mọi bước biến đổi, vì xóa bản sao trong một tập và ngăn lộ đề giữa các tập cần hai phép kiểm khác nhau. Chỗ nào không còn biết nguồn gốc thì ghi là không biết, đừng coi mỗi chuỗi ký tự khác nhau là một tài liệu độc lập.

[[28 code]]
.title MT2 · Ba phép đếm trước khi trộn dữ liệu
.prompt Tính tay trước khi chạy: (1) bốc đều hai nguồn dài 1000 và 100 thì tỉ lệ token là bao nhiêu, và phải bốc thế nào để cân lại; (2) với $q=(0{,}8;\ 0{,}2)$, loss kỳ vọng trước và sau khi bù; (3) số lượt đọc của hai kho 500 và 100 token khi ngân sách là 600. Xong thì đổi độ dài nguồn thứ hai thành 1000 và đoán con số nào không đổi.
.explain Bạn sẽ thấy $10/11$ và $1/11$, cách bốc bù lại $1/11$ và $10/11$, loss $2{,}8$ so với $4$, số lượt đọc $0{,}6$ và $3$. Đây đều là phép đếm chính xác trên số cho sẵn, chưa có bốc mẫu ngẫu nhiên hay huấn luyện.
[[/]]

[[29 summary]]
.items
- Tỉ lệ tài liệu, tỉ lệ token được chấm và trọng số trong mục tiêu là ba con số riêng. Nguồn có tài liệu dài sẽ lấn át dù được bốc đều.
- Đọc lại nhiều lượt không tạo ra thông tin mới, và bộ lọc có thể làm mất những dạng dữ liệu hiếm.
- Khử bản sao y hệt không ngăn được đề lọt qua dưới dạng viết lại. Trọng số tìm trên mô hình nhỏ phải được kiểm lại ở mô hình đích.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Hai nguồn có tài liệu dài 1000 và 100 token. Bốc mỗi nguồn với xác suất $0{,}5$ thì tỉ lệ token là bao nhiêu?
A) $0{,}5$ và $0{,}5$
B) $1/11$ và $10/11$
*C) $10/11$ và $1/11$
D) $1$ và $0$
E: Trung bình mỗi lần bốc, hai nguồn góp 500 và 50 token. Chia cho tổng 550 ta được $10/11$ và $1/11$.

Q: Vẫn hai nguồn ấy, muốn chúng góp số token bằng nhau thì bốc với xác suất nào?
A) $0{,}5$ và $0{,}5$
B) $0{,}9$ và $0{,}1$
C) $10/11$ và $1/11$
*D) $1/11$ và $10/11$
E: Xác suất bốc tỉ lệ với tỉ lệ token mong muốn chia cho độ dài. Nguồn ngắn hơn 10 lần thì phải được bốc thường xuyên gấp 10 lần.

Q: Muốn trọng số $0{,}5$ và $0{,}5$, nhưng bốc với xác suất $0{,}8$ và $0{,}2$. Loss hai nguồn là 2 và 6. Nếu quên bù, loss kỳ vọng là bao nhiêu?
*A) $2{,}8$
B) $4$
C) $6$
D) $2$
E: $0{,}8\times2+0{,}2\times6=2{,}8$. Mục tiêu ta muốn là 4, nên quên bù làm loss trông đẹp hơn vì nguồn dễ xuất hiện nhiều.

Q: Trọng số bù $\lambda/q$ trong ví dụ đó là bao nhiêu?
A) $(0{,}5;\ 0{,}5)$
*B) $(0{,}625;\ 2{,}5)$
C) $(0{,}8;\ 0{,}2)$
D) $(2;\ 6)$
E: $0{,}5/0{,}8=0{,}625$ và $0{,}5/0{,}2=2{,}5$. Nhân vào loss rồi lấy kỳ vọng thì được lại đúng 4.

Q: Ngân sách 600 token, một nửa dành cho chuyên ngành, mà kho chuyên ngành chỉ có 100 token khác nhau. Số lượt đọc là bao nhiêu?
A) $0{,}5$
B) $6$
*C) $3$
D) 300 mẫu mới độc lập
E: 300 token đã đọc chia cho 100 token trong kho là 3 lượt. Đọc lại không biến chúng thành 300 token thông tin mới.

Q: So mã băm thấy tập huấn luyện và tập kiểm tra không có đoạn nào trùng. Đã yên tâm là không lộ đề chưa?
A) Rồi, mã băm khác thì nội dung khác
B) Rồi, nếu kho dữ liệu đủ lớn
C) Rồi, nếu loss vẫn giảm đều
*D) Chưa, bản viết lại từ cùng một đề gốc vẫn lọt qua được
E: Chỉ cần đổi vài chữ là mã băm khác hẳn. Muốn bắt được loại này phải theo dõi tài liệu gốc và chia tập theo họ tài liệu.
[[/]]
