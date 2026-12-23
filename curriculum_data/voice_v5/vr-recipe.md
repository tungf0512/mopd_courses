@lesson vr-recipe | VR3 | Recipe RLVR: Cold Start, Rollout, Rejection Sampling & Chống Leakage
@sig meaning.h3.p.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.reflist.p.quiz
@title
Công thức huấn luyện RLVR: khởi động, lọc mẫu và chống rò rỉ
@short
Dữ liệu và công thức RLVR
@lede
Một mô hình suy luận giỏi thường đi qua nhiều giai đoạn huấn luyện. Khi điểm tăng, giai đoạn nào có công? Muốn trả lời, ta phải lần theo từng checkpoint và từng dòng dữ liệu.
@studio
- Vẽ hai nhánh R1-Zero và R1 theo báo cáo v1, mũi tên nào là trọng số kế thừa, mũi tên nào là dữ liệu. Chỗ nào báo cáo không nói thì ghi là không biết.
- Bạn có 12 bài gốc và một teacher sẵn sàng viết lời giải. Tự lập quy tắc chia tập và những thông tin phải ghi kèm mỗi lời giải để không bài nào rò từ tập test sang tập train.
- Thiết kế một phép so để biết khởi động bằng SFT có đáng không: hai nhánh giống nhau ở đâu, khác nhau ở đâu, tính những chi phí nào, và đo kỹ năng cũ bằng gì?
@body

[[0 meaning]]
.why Công thức huấn luyện thường được kể như một dãy mũi tên gọn gàng. Bên trong mỗi mũi tên là dữ liệu do một checkpoint nào đó sinh ra và trọng số lấy từ một checkpoint khác. Bài này giúp bạn đọc được các mũi tên ấy, giữ tập đánh giá sạch, và thiết kế phép so cho ra kết luận.
.learn
- Phân biệt công thức của R1-Zero, R1 và Tülu 3 theo đúng nguồn, không biến chúng thành luật chung.
- Chia tập theo bài gốc trước khi tạo biến thể và lời giải; giữ đúng vai trò của validation và test.
- Ghi lại policy sinh dữ liệu, policy tham chiếu, khuôn prompt, bộ chấm và toàn bộ chi phí tạo dữ liệu.
- Thiết kế phép so cho bước khởi động và đo xem kỹ năng ngoài nhiệm vụ được thưởng có bị sút không.
.pre B4 về SFT; VR1 và VR2; bài GRPO để đọc vòng cập nhật.
.next VR4 bàn về cách ước lượng gradient, VR5 về vận hành batch, MR8 về giữ kỹ năng cũ.
[[/]]

## VR3.1 | Vẽ sơ đồ trước, khen thuật toán sau

"Mô hình của họ dùng GRPO và điểm tăng vọt." Câu này bạn sẽ gặp rất nhiều, và nó bỏ qua gần hết câu chuyện. Để có mô hình cuối, người ta thường chuẩn bị một policy ban đầu, sinh câu trả lời, chấm, cập nhật bằng RL, có thể lọc lại dữ liệu để làm SFT, rồi huấn luyện tiếp với mục tiêu rộng hơn.

Cách đọc tốt nhất là vẽ sơ đồ. Mỗi ô là một thứ có phiên bản: một checkpoint hoặc một tập dữ liệu. Mỗi mũi tên ghi thao tác tạo ra ô kế tiếp. Vẽ xong bạn sẽ thấy ngay GRPO chỉ là một mũi tên trong số đó.

Thử với DeepSeek-R1, theo bản báo cáo v1. Có hai nhánh. Nhánh R1-Zero bắt đầu RL thẳng từ mô hình nền, không có SFT mở đầu. Nhánh R1 đi đường dài hơn: SFT khởi động (cold start), RL cho suy luận, lọc mẫu rồi SFT, và một vòng RL cho các tình huống rộng hơn. Vậy khởi động bằng SFT nhằm tạo một điểm xuất phát thuận lợi, còn RLVR thì không bắt buộc phải có nó. Cũng đừng suy ra rằng một mô hình nền nhỏ bất kỳ cộng với một script ngắn sẽ lặp lại được hành vi của R1-Zero.

Trong sơ đồ ấy có một chi tiết dễ vẽ sai. Ở bước SFT dùng dữ liệu đã lọc, báo cáo v1 cho biết họ fine-tune lại từ **DeepSeek-V3-Base**. Nghĩa là dữ liệu đến từ checkpoint đã qua RL, nhưng trọng số thì quay về mô hình nền. Nếu mặc định mỗi mũi tên là "huấn luyện tiếp", bạn đã hiểu sai công thức. Vì vậy hãy ghi hai cột riêng: trọng số lấy từ đâu, và dữ liệu do ai sinh.

[[5 anim]]
% scene=escape id=anim-vr-recipe-1
.lens Lúc đầu gần như không có câu nào đúng để thưởng, nên đường học nằm im. Vài lời giải mẫu thay đổi đoạn đầu ấy ra sao?
[[/]]

[[6 conceptlab]]
% model=bestofn id=vr-recipe-lab-1
.lens Tăng số lần thử rồi giảm xác suất đúng mỗi lần. Mô hình này coi các lần thử là độc lập, và có một nhóm đề không bao giờ giải được. Thử thêm bao nhiêu lần thì chạm trần?
[[/]]

## VR3.2 | Học được gì từ công thức của người khác?

Tülu 3 đi một đường khác: SFT, rồi học từ dữ liệu sở thích, rồi RLVR. Phần RLVR của họ dùng cả toán lẫn các nhiệm vụ làm theo chỉ dẫn có thể kiểm tra được. Đặt cạnh DeepSeek-R1, ta thấy RLVR không gắn chặt với GRPO, và cũng không chỉ dành cho toán thi đấu.

Vậy có thể chép thứ tự các bước của họ cho mô hình của mình không? Thứ tự là phần dễ chép nhất và nói ít nhất. Tokenizer, khuôn prompt, tỉ lệ trộn dữ liệu, phần thưởng, optimizer và cách đánh giá đều có thể khác, và chỉ cần một thứ lệch là kết quả đổi.

Điều đáng mang theo là vai trò của từng loại dữ liệu. SFT cho mô hình thấy câu trả lời mong muốn trông ra sao. RL cho nó tự thử rồi nhận phản hồi trên chính câu nó viết. Dữ liệu sở thích bổ sung những tiêu chí mà bộ chấm chính xác không đo được, như giọng văn hay mức hữu ích.

Còn mỗi phần đóng góp bao nhiêu thì phải có thí nghiệm bỏ từng phần mới biết. Một công thức thành công không cho thấy mọi bước của nó đều cần. Và nếu báo cáo mô tả sơ sài một bước nào đó, đừng vội coi bước ấy là không quan trọng.

## VR3.3 | Cùng một bài toán, đừng để ở hai phía

Đây là lỗi làm hỏng nhiều thí nghiệm nhất mà người làm không hề biết. Bạn có một bài toán gốc. Bạn dịch nó, thay số, nhờ teacher viết lời giải, cho policy sinh thêm vài lời giải nữa. Rồi bạn trộn tất cả và chia ngẫu nhiên thành train và test. Kết quả: bản dịch nằm ở train, bản thay số nằm ở test. Mô hình đã thấy gần như chính bài nó phải thi.

Lấy số cụ thể: 12 bài gốc, mỗi bài 5 biến thể, tổng cộng 60 dòng. Trông như 60 bài, thật ra vẫn chỉ có 12. Cách chữa là đảo thứ tự hai việc: **chia trước, tạo biến thể sau**. Gắn cho mỗi bài gốc một mã `problem_family_id`, chia 8/2/2 bài gốc cho train, validation và test, rồi mới sinh biến thể trong từng phần. Ta được 40/10/10 dòng, và không họ bài nào nằm ở hai phía.

Cách này chặn kiểu rò rỉ dễ thấy nhất. Hai bài gốc khác mã vẫn có thể giống nhau về ý, nên bạn vẫn cần rà thêm.

Dữ liệu từ teacher cũng theo đúng quy tắc ấy. Nếu lời giải của một bài trong tập test lọt vào dữ liệu SFT khởi động, điểm test không còn đo khả năng giải bài mới. Validation dùng để chọn cấu hình, còn test chỉ mở một lần ở cuối. Nếu bạn đã lỡ dùng test để chọn, hãy gọi nó là validation và tìm một tập khác để thay.

## VR3.4 | Một vòng RL, nhìn từ phía dữ liệu

Giờ ta đi theo một batch qua trọn một vòng. Chốt một bản chụp của policy. Lấy đề từ tập train, đặt vào khuôn prompt đã cố định. Policy sinh $G$ câu trả lời cho mỗi đề; ta lưu mã token cùng log-xác suất lúc sinh. Bộ chấm trả về trạng thái, phần thưởng và lý do. Từ đó dựng mặt nạ, advantage và loss, cập nhật mô hình, lưu checkpoint mới, rồi đánh giá trên validation theo lịch. Hệ thống bất đồng bộ còn phải theo dõi thêm dữ liệu đã cũ bao nhiêu và do phiên bản nào sinh.

Trong vòng này có hai policy rất hay bị gộp làm một. **Policy sinh dữ liệu** là mô hình đã thật sự viết ra các token. **Policy tham chiếu** là mốc để đo KL, giữ cho mô hình không đi quá xa. Ngày đầu chúng có thể là cùng một checkpoint, nên lưu chung một biến vẫn chạy đúng. Vài trăm bước sau, policy sinh dữ liệu đã đổi nhiều lần còn mốc tham chiếu thường vẫn đứng yên, và biến dùng chung ấy âm thầm làm sai công thức.

Log-xác suất cũng phải lấy đúng nguồn. Nếu lúc sinh có dùng nhiệt độ hoặc top-p, phân phối thật sự đã chọn token khác với softmax gốc. Chấm lại bằng một mô hình đã cập nhật, hay bằng một phần mềm suy luận khác, cũng cho số khác. Hãy ghi rõ xác suất nào được lưu và thuật toán xử lý độ lệch thế nào. [Bài về độ lệch giữa huấn luyện và suy luận](lesson:icepop) bàn kỹ chuyện này.

[[16 anim]]
% scene=textpipe id=anim-vr-recipe-2
.lens Dữ liệu đi qua từng tầng lọc, trong đó có tầng bỏ câu trùng và tầng bỏ câu nằm trong đề thi. Tầng nào bỏ đi nhiều nhất?
[[/]]

## VR3.5 | Giữ 30, bỏ 70, rồi báo cáo thế nào?

Bạn cho mô hình sinh 100 câu trả lời. Bộ chấm nhận 30 câu, và bạn dùng 30 câu ấy làm bài mẫu cho SFT. Đó là rejection sampling. Có hai chuyện vừa xảy ra mà nhìn vào 30 câu đẹp đẽ kia thì không thấy.

Chuyện thứ nhất: dữ liệu mới không còn giống những gì mô hình thường viết. Nó là phần đã lọt qua bộ chấm. Nếu bộ chấm hay nhận nhầm một kiểu trả lời, kiểu ấy sẽ chiếm tỉ lệ cao hơn trong 30 câu so với 100 câu ban đầu, và lượt SFT tiếp theo sẽ dạy nó thêm một lần nữa.

Chuyện thứ hai: 70 câu bị loại vẫn tốn token để sinh và tốn thời gian để chấm. Nếu chỉ báo chi phí của 30 câu giữ lại, công thức của bạn trông rẻ hơn thực tế nhiều. Hãy lưu cả 70 câu ấy, vừa để tính tiền cho đúng, vừa để soi lỗi bộ chấm.

Khi lời giải do teacher viết thì còn một món nợ nữa. Student có thể giỏi lên nhờ kiến thức truyền qua dữ liệu, nên khi so với một mô hình tự khám phá bằng RL, bạn phải ghi rõ teacher là ai và tốn bao nhiêu để tạo dữ liệu. Và một lời giải đọc trôi chảy chưa chắc phản ánh cách mô hình thật sự tính ra đáp án. Hãy đánh giá mô hình bằng những nhiệm vụ độc lập, còn lời giải thì xem như một tài liệu để phân tích thêm.

## VR3.6 | Giỏi toán lên, còn những thứ khác?

Thưởng cho toán suốt vài nghìn bước, mô hình có thể đổi cả cách viết, độ dài câu trả lời và cách nó xử lý những việc chẳng liên quan tới toán. Muốn biết, bạn phải đo. Hãy lập một bảng các kỹ năng cần giữ, mỗi kỹ năng có cách chấm riêng, và đo lại ở những mốc định trước.

Giả sử điểm toán tăng còn điểm làm theo chỉ dẫn giảm. Đó là một sự đánh đổi, hãy báo cả hai con số. Gộp chúng thành một điểm trung bình sẽ giấu đi đúng điều người đọc cần biết. Nếu bạn trộn thêm SFT hoặc thêm KL để giữ kỹ năng cũ, hãy ghi trọng số, lịch dùng và chi phí của phần thêm ấy.

Còn câu hỏi "có cần khởi động bằng SFT không?" thì cần ít nhất hai nhánh, một có và một không, với tổng ngân sách được báo rõ. Bạn không cần huấn luyện một mô hình lớn để học được bài này. Phân tích dữ liệu cộng với một vòng cập nhật nhỏ cũng đáng làm, miễn là mô tả đúng những gì đã làm. Kỹ năng quan trọng nhất là nhìn vào một công thức và nhận ra khi nào người ta đã thay nhiều thứ cùng một lúc.

## VR3.7 | Để lại gì cho người đọc sau?

Sáu tháng sau, bạn (hoặc người khác) mở lại thí nghiệm này. Cần những gì để hiểu nó? Một file manifest nối được mô hình, tokenizer và khuôn prompt; họ bài và cách chia tập; bộ chấm; seed và cấu hình lấy mẫu; policy đã sinh dữ liệu và checkpoint được cập nhật; từng thành phần phần thưởng; chi phí. Thêm phiên bản thư viện, phần cứng nếu đã chạy thật, và một cờ nói rõ mục nào **chưa** thực hiện.

Đoạn mã bên dưới tạo một manifest như thế và chia dữ liệu tổng hợp theo họ bài. Nó không tải mô hình nào, và trong manifest có ghi thẳng là chưa chạy huấn luyện.

Trước khi mở mã, hãy thử câu hỏi này. Điểm validation tăng sau chuỗi RL, lọc dữ liệu, rồi SFT. Ta biết gì về mô hình cuối, và chưa biết gì về phần riêng của RL? Hãy thiết kế một phép so vừa với ngân sách của bạn: chung checkpoint gốc, chung dữ liệu nào, đo bằng gì, phải tính thêm khoản nào. "Chạy lại với nhiều GPU hơn" chưa phải là câu trả lời.

[[26 code]]
.title VR3 · Chia tập theo họ bài và viết manifest
.prompt Có 12 bài gốc, mỗi bài 5 biến thể. Hãy đoán số dòng trong train, validation và test. Khi đọc manifest, tìm ô `filtered_sft`: trọng số của nó lấy từ đâu, dữ liệu của nó đến từ đâu? Sau đó thử tự viết một hàm chia ngẫu nhiên từng dòng và đếm xem có bao nhiêu họ bài nằm ở cả hai phía.
.explain Kết quả là 40/10/10 dòng, tức 8/2/2 bài gốc, và mọi biến thể của một bài luôn ở cùng một tập. Ô `filtered_sft` có trọng số từ `base` nhưng dữ liệu từ `reason_rl`, đúng chi tiết đã nói ở mục đầu. Manifest là bản kế hoạch minh họa, chưa có giai đoạn huấn luyện nào được chạy.
[[/]]

[[27 summary]]
.items
- Công thức huấn luyện là một sơ đồ gồm checkpoint và dữ liệu. Tên thuật toán chỉ là một mũi tên trong đó.
- Tạo biến thể trước rồi mới chia tập thì cùng một bài gốc dễ nằm ở cả train lẫn test. Hãy chia theo bài gốc trước.
- Điểm của mô hình cuối nói về cả chuỗi. Muốn biết công của từng giai đoạn thì phải có phép so riêng cho giai đoạn ấy.
[[/]]

[[28 reflist]]
[[/]]

## VR3.8 | Học cùng video của Nathan Lambert

Có hai buổi giảng hợp với bài này. Buổi đầu nói về SFT, mô hình reward và rejection sampling. Trước khi xem, tự trả lời: bạn chia bài gốc trước hay sau khi sinh lời giải, và vì sao?

[[31 reflist]]
[[/]]

Trong lúc xem, hãy đặt từng bước được nhắc tới vào sơ đồ của bạn: nó thêm một ô dữ liệu, hay một ô checkpoint?

Khi xem hãy nhớ kèm một đính chính của chính tác giả. Với nhiều cặp dữ liệu sở thích, hàm likelihood là **tích** xác suất của các cặp, tương đương với **tổng log-likelihood**. Nó không phải tổng các xác suất. Phần đính chính nằm ở [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

[[34 reflist]]
[[/]]

Buổi thứ hai giúp bạn đối chiếu R1-Zero với công thức nhiều giai đoạn của R1. Câu hỏi để mang theo khi xem: chỉ so hai mô hình cuối thì đã tách được phần đóng góp của bước khởi động chưa?

[[36 quiz]]
.qs
Q: Có 12 đề gốc, mỗi đề sinh 5 biến thể. Chia tập thế nào để cùng một bài không nằm ở cả train lẫn test?
A) Sinh hết 60 dòng rồi chia ngẫu nhiên
B) Đưa biến thể của tập test vào dữ liệu khởi động cho mô hình quen dạng
*C) Chia theo bài gốc trước, sinh biến thể sau
D) Để mọi lời giải của teacher vào train, bất kể của bài nào
E: Mọi biến thể của một bài phải đi cùng nhau. Sau đó vẫn nên rà xem hai bài gốc khác nhau có quá giống nhau không.

Q: Policy tham chiếu và policy sinh rollout có buộc phải là cùng một checkpoint không?
*A) Không, chúng làm hai việc khác nhau
B) Có, trong mọi thuật toán
C) Có, khi phần thưởng chỉ gồm 0 và 1
D) Không quan trọng, chỉ cần lưu một trong hai
E: Một bên là mốc để đo KL, một bên là mô hình đã viết ra dữ liệu. Hãy lưu và ghi tên từng bên.

Q: Bạn sinh 100 lời giải và giữ 30 làm dữ liệu SFT. Báo cáo chi phí phải tính những gì?
A) Token của 30 lời giải được giữ
B) Số bước optimizer
C) Token của 100 lời giải, bỏ phần chấm vì nó chạy trên CPU
*D) Mọi lượt sinh và chấm, kể cả 70 lời giải bị loại
E: Không có 70 lời giải kia thì bạn cũng không biết 30 lời giải nào là đúng. Chi phí ấy đã thật sự phát sinh.

Q: Điểm tăng sau chuỗi RL, lọc mẫu, rồi SFT. Kết luận nào vừa đúng mức?
A) Toàn bộ phần tăng là nhờ RL
*B) Cả chuỗi tốt hơn theo phép đo này; muốn chia công thì cần thêm phép so
C) SFT không có tác dụng gì
D) Không còn cần tập giữ riêng nữa
E: Ba thứ đã thay đổi cùng lúc. Muốn biết phần của từng bước, phải có nhánh đối chứng bỏ đúng bước ấy.
[[/]]
