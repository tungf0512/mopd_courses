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
.pre B4 về SFT; VR1 về mục tiêu của RLVR và VR2 về bộ chấm; chương 2 về GRPO để đọc được vòng cập nhật.
.next VR4 bàn về cách ước lượng gradient, VR5 về vận hành batch, MR8 về giữ kỹ năng cũ.
[[/]]

## VR3.1 | Vẽ sơ đồ trước, khen thuật toán sau

"Mô hình của họ dùng GRPO và điểm tăng vọt." Câu này bạn sẽ gặp rất nhiều, và nó bỏ qua gần hết câu chuyện. Để có mô hình cuối, người ta thường chuẩn bị một policy ban đầu, sinh câu trả lời, chấm, cập nhật bằng RL, có thể lọc lại dữ liệu để làm SFT, rồi huấn luyện tiếp với mục tiêu rộng hơn.

Cách đọc tốt nhất là vẽ sơ đồ. Mỗi ô là một thứ có phiên bản: một checkpoint hoặc một tập dữ liệu. Mỗi mũi tên ghi thao tác tạo ra ô kế tiếp. Vẽ xong bạn sẽ thấy ngay GRPO chỉ là một mũi tên trong số đó.

Thử với DeepSeek-R1, theo bản báo cáo v1. Có hai nhánh. Nhánh R1-Zero bắt đầu RL thẳng từ mô hình nền, không có SFT mở đầu. Nhánh R1 đi đường dài hơn: SFT khởi động (cold start), RL cho suy luận, lọc mẫu rồi SFT, và một vòng RL cho các tình huống rộng hơn.

Khởi động bằng SFT tạo một điểm xuất phát thuận lợi. Một lý do bạn đã gặp ở VR1: mô hình gần như chưa bao giờ làm đúng thì phần thưởng toàn số 0, và RL không có gì để khuyến khích. Nhưng RLVR không bắt buộc phải có bước ấy, R1-Zero là bằng chứng. Cũng đừng suy ra rằng một mô hình nền nhỏ bất kỳ cộng với một script ngắn sẽ lặp lại được hành vi của R1-Zero.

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

Tülu 3 đi một đường khác: SFT, rồi học từ dữ liệu sở thích (các cặp câu trả lời kèm lời cho biết câu nào được thích hơn), rồi RLVR. Phần RLVR của họ dùng cả toán lẫn các nhiệm vụ làm theo chỉ dẫn có thể kiểm tra được. Đặt cạnh DeepSeek-R1, ta thấy RLVR không gắn chặt với GRPO, và cũng không chỉ dành cho toán thi đấu.

Vậy có thể chép thứ tự các bước của họ cho mô hình của mình không? Thứ tự là phần dễ chép nhất và nói ít nhất. Tokenizer, khuôn prompt, tỉ lệ trộn dữ liệu, phần thưởng, optimizer và cách đánh giá đều có thể khác, và chỉ cần một thứ lệch là kết quả đổi.

Điều đáng mang theo là vai trò của từng loại dữ liệu. SFT cho mô hình thấy câu trả lời mong muốn trông ra sao. RL cho nó tự thử rồi nhận phản hồi trên chính câu nó viết. Dữ liệu sở thích bổ sung những tiêu chí mà bộ chấm chính xác không đo được, như giọng văn hay mức hữu ích.

Còn mỗi phần đóng góp bao nhiêu thì phải có thí nghiệm bỏ từng phần, như [CS1](lesson:cs-ablation-design) đã dựng, mới biết. Một công thức thành công không cho thấy mọi bước của nó đều cần. Và nếu báo cáo mô tả sơ sài một bước nào đó, đừng vội coi bước ấy là không quan trọng.

## VR3.3 | Cùng một bài toán, đừng để ở hai phía

Trước khi chép hay so công thức nào, tập đánh giá phải sạch đã. Có một lỗi rất dễ làm bẩn nó mà người làm không hề biết. Bạn có một bài toán gốc. Bạn dịch nó, thay số, nhờ teacher viết lời giải, cho policy sinh thêm vài lời giải nữa. Rồi bạn trộn tất cả và chia ngẫu nhiên thành train và test. Kết quả: bản dịch nằm ở train, bản thay số nằm ở test. Mô hình đã thấy gần như chính bài nó phải thi.

Lấy số cụ thể: 12 bài gốc, mỗi bài 5 biến thể, tổng cộng 60 dòng. Trông như 60 bài, thật ra vẫn chỉ có 12. [ST2](lesson:st-testing-bootstrap) đã nói điều này khi tính sai số: các câu viết lại từ một bài gốc phải được rút cùng nhau, vì đơn vị độc lập là bài gốc. Ở đây cũng vậy, chỉ khác là ta đang chia tập. Cách chữa là đảo thứ tự hai việc: **chia trước, tạo biến thể sau**. Gắn cho mỗi bài gốc một mã `problem_family_id`, chia 8/2/2 bài gốc cho train, validation và test, rồi mới sinh biến thể trong từng phần. Ta được 40/10/10 dòng, và không họ bài nào nằm ở hai phía.

Cách này chặn kiểu rò rỉ dễ thấy nhất. Hai bài gốc khác mã vẫn có thể giống nhau về ý, nên bạn vẫn cần rà thêm.

Dữ liệu từ teacher cũng theo đúng quy tắc ấy. Nếu lời giải của một bài trong tập test lọt vào dữ liệu SFT khởi động, điểm test không còn đo khả năng giải bài mới. Validation dùng để chọn cấu hình, còn test chỉ mở một lần ở cuối. Nếu bạn đã lỡ dùng test để chọn, hãy gọi nó là validation và tìm một tập khác để thay.

## VR3.4 | Một vòng RL, nhìn từ phía dữ liệu

Giờ ta đi theo một batch qua trọn một vòng. Chốt một bản chụp của policy. Lấy đề từ tập train, đặt vào khuôn prompt đã cố định. Policy sinh $G$ câu trả lời cho mỗi đề; ta lưu mã token cùng log-xác suất lúc sinh. Bộ chấm trả về trạng thái, phần thưởng và lý do.

Từ đó dựng mặt nạ (token nào được tính vào loss), advantage (câu này hơn mốc so sánh bao nhiêu, VR4 sẽ bàn kỹ) và loss, cập nhật mô hình, lưu checkpoint mới, rồi đánh giá trên validation theo lịch. Hệ thống bất đồng bộ còn phải theo dõi thêm dữ liệu đã cũ bao nhiêu và do phiên bản nào sinh.

Trong vòng này có hai policy rất hay bị gộp làm một. **Policy sinh dữ liệu** là mô hình đã thật sự viết ra các token. **Policy tham chiếu** là mốc để đo KL, giữ cho mô hình không đi quá xa. Ngày đầu chúng có thể là cùng một checkpoint, nên lưu chung một biến vẫn chạy đúng. Vài trăm bước sau, policy sinh dữ liệu đã đổi nhiều lần còn mốc tham chiếu thường vẫn đứng yên, và biến dùng chung ấy âm thầm làm sai công thức.

:::slow Sao một token lại có tới ba xác suất?
Vài trăm bước sau, hãy lấy một token bất kỳ. Policy sinh dữ liệu đã viết ra nó với xác suất $0{,}4$. Mốc tham chiếu cho nó $0{,}2$. Mô hình đang cập nhật cho nó $0{,}5$. Hỏi dữ liệu này còn khớp với mô hình hiện tại không, ta chia cho số đầu: $0{,}5/0{,}4=1{,}25$. Hỏi mô hình đã rời mốc bao xa, ta chia cho số thứ hai: $\ln(0{,}5/0{,}2)\approx0{,}92$. Hai câu hỏi cần hai mẫu số, nên một biến không thể trả lời cả hai.
:::

Log-xác suất cũng phải lấy đúng nguồn. Nếu lúc sinh có dùng nhiệt độ hoặc top-p, phân phối thật sự đã chọn token khác với softmax gốc. Chấm lại bằng một mô hình đã cập nhật, hay bằng một phần mềm suy luận khác, cũng cho số khác. Hãy ghi rõ xác suất nào được lưu và thuật toán xử lý độ lệch thế nào. [Chương 5](lesson:icepop) bàn kỹ độ lệch giữa máy sinh và máy huấn luyện.

[[16 anim]]
% scene=textpipe id=anim-vr-recipe-2
.lens Dữ liệu đi qua từng tầng lọc, trong đó có tầng bỏ câu trùng và tầng bỏ câu nằm trong đề thi. Tầng nào bỏ đi nhiều nhất?
[[/]]

## VR3.5 | Giữ 30, bỏ 70, rồi báo cáo thế nào?

Bạn cho mô hình sinh 100 câu trả lời. Bộ chấm nhận 30 câu, và bạn dùng 30 câu ấy làm bài mẫu cho SFT. Đó là rejection sampling. Có hai chuyện vừa xảy ra mà nhìn vào 30 câu đẹp đẽ kia thì không thấy.

Chuyện thứ nhất: dữ liệu mới không còn giống những gì mô hình thường viết. Nó là phần đã lọt qua bộ chấm. Nếu bộ chấm hay nhận nhầm một kiểu trả lời, kiểu ấy sẽ chiếm tỉ lệ cao hơn trong 30 câu so với 100 câu ban đầu, và lượt SFT tiếp theo sẽ dạy nó thêm một lần nữa.

Chuyện thứ hai: 70 câu bị loại vẫn tốn token để sinh và tốn thời gian để chấm. Nếu chỉ báo chi phí của 30 câu giữ lại, công thức của bạn trông rẻ hơn thực tế nhiều. Hãy lưu cả 70 câu ấy, vừa để tính tiền cho đúng, vừa để soi lỗi bộ chấm.

Khi lời giải do teacher viết thì còn một món nợ nữa. Student có thể giỏi lên nhờ kiến thức truyền qua dữ liệu, nên khi so với một mô hình tự khám phá bằng RL, bạn phải ghi rõ teacher là ai và tốn bao nhiêu để tạo dữ liệu. Một lời giải đọc trôi chảy cũng chưa chắc phản ánh cách mô hình thật sự tính ra đáp án, nên hãy đánh giá student bằng những nhiệm vụ độc lập, còn lời giải thì xem như một tài liệu để phân tích thêm.

:::far Lọc cũng là một cách lấy mẫu
Ba mươi câu giữ lại là mẫu của "câu mô hình viết, với điều kiện được bộ chấm nhận". Đó là phép bốc rồi vứt ở [MC2](lesson:mc-hard-targets), với xác suất giữ chỉ là 0 hoặc 1. SFT trên chúng kéo mô hình về phân phối đã lọc ấy, nên [HF5](lesson:hf-selection) xem nó như một dạng chưng cất, trong đó teacher là policy cũ cộng với bộ lọc. Lặp lại nhiều vòng thì lỗ hổng của bộ lọc được nhân lên qua từng vòng, chuyện mà [SI2](lesson:rsi-self-training) sẽ tính bằng số.
:::

## VR3.6 | Giỏi toán lên, còn những thứ khác?

Bộ chấm toán chỉ nhìn đáp số, nên nó không thấy gì đang xảy ra ở phần còn lại của mô hình. Thưởng cho toán suốt vài nghìn bước, mô hình có thể đổi cả cách viết, độ dài câu trả lời và cách nó xử lý những việc chẳng liên quan tới toán. Hãy lập một bảng các kỹ năng cần giữ, mỗi kỹ năng có cách chấm riêng, và đo lại ở những mốc định trước.

Giả sử điểm toán tăng còn điểm làm theo chỉ dẫn giảm. Đó là một sự đánh đổi, hãy báo cả hai con số. Gộp chúng thành một điểm trung bình sẽ giấu đi đúng điều người đọc cần biết. Nếu bạn trộn thêm SFT hoặc thêm KL để giữ kỹ năng cũ, hãy ghi trọng số, lịch dùng và chi phí của phần thêm ấy.

Còn câu hỏi "có cần khởi động bằng SFT không?" thì cần ít nhất hai nhánh, một có và một không, với tổng ngân sách được báo rõ. Bạn không cần huấn luyện một mô hình lớn để học được bài này. Phân tích dữ liệu cộng với một vòng cập nhật nhỏ cũng đáng làm, miễn là mô tả đúng những gì đã làm. Kỹ năng quan trọng nhất là nhìn vào một công thức và nhận ra khi nào người ta đã thay nhiều thứ cùng một lúc.

## VR3.7 | Để lại gì cho người đọc sau?

Sáu tháng sau, bạn (hoặc người khác) mở lại thí nghiệm này. Cần những gì để hiểu nó? Một file manifest, tức bản kê của thí nghiệm, nối được mô hình, tokenizer và khuôn prompt; họ bài và cách chia tập; bộ chấm; seed và cấu hình lấy mẫu; policy đã sinh dữ liệu và checkpoint được cập nhật; từng thành phần phần thưởng; chi phí. Thêm phiên bản thư viện, phần cứng nếu đã chạy thật, và một cờ nói rõ mục nào **chưa** thực hiện.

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
Q: Bạn có 12 bài gốc và muốn mỗi bài có 5 biến thể. Làm theo thứ tự nào thì không bài nào nằm ở cả train lẫn test?
A) Sinh đủ 60 dòng, chia ngẫu nhiên, rồi xóa các dòng trùng khít
B) Sinh đủ 60 dòng, chia 5 biến thể của mỗi bài thành 3/1/1
*C) Chia 12 bài gốc thành 8/2/2, rồi mới sinh các biến thể
D) Chia 8/2/2 bài gốc, rồi lấy lời giải teacher của cả 12 bài
>A) Biến thể đã được thay số hay dịch sang tiếng khác nên không trùng khít với bản gốc. Xóa dòng trùng chữ sẽ bỏ sót gần hết các cặp rò.
>B) Chia đều từng bài cho ba tập là cách chắc chắn nhất để bài nào cũng có mặt ở cả train lẫn test.
>D) Phần chia tập thì đúng, nhưng lời giải của 2 bài test đã lọt vào dữ liệu huấn luyện. Điểm test không còn đo khả năng giải bài mới.
E: Mọi biến thể của một bài gốc phải đi cùng nhau, nên ta chia theo `problem_family_id` trước rồi mới sinh biến thể, được 40/10/10 dòng. Chia đều 3/1/1 trong từng bài nghe công bằng nhưng lại đặt bài nào cũng ở cả hai phía. Sau đó vẫn nên rà xem hai bài gốc khác mã có quá giống nhau không.
S: VR3.3

Q: Ở bước đầu, policy sinh dữ liệu và policy tham chiếu là cùng một checkpoint, nên mã dùng chung một biến cho cả hai. Biến ấy được cập nhật sau mỗi bước. Vài trăm bước sau, chuyện gì xảy ra?
*A) KL bị đo so với chính policy đang học, nên không còn mốc giữ
B) Log-xác suất lúc sinh lấy từ checkpoint cũ, nên tỉ số bị sai
C) Không có gì sai, KL gần 0 cho thấy policy đang rất ổn định
D) Chỉ sai khi lúc sinh có dùng nhiệt độ khác 1 hoặc top-p
>B) Biến chung được cập nhật mỗi bước, nên phía sinh dữ liệu vẫn đúng. Chỗ hỏng nằm ở phía mốc tham chiếu.
>C) KL gần 0 ở đây vì bạn đang so mô hình với chính nó. Con số đẹp ấy không giữ mô hình lại chút nào.
>D) Nhiệt độ và top-p làm lệch log-xác suất lúc sinh, đó là một lỗi khác. Gộp hai policy thì sai ngay cả khi lấy mẫu bình thường.
E: Policy tham chiếu là mốc đứng yên để đo KL, còn policy sinh dữ liệu đổi theo từng bước. Gộp vào một biến được cập nhật thì mốc trôi theo mô hình, KL luôn gần 0 và không còn kéo mô hình lại. Ngày đầu hai vai trò trùng checkpoint, nhưng vẫn phải lưu và ghi tên riêng.
S: VR3.4

Q: Bạn sinh 100 lời giải, bộ chấm giữ lại 30 lời giải làm dữ liệu SFT. Báo cáo chi phí tạo dữ liệu phải tính những gì?
A) Token sinh ra của 30 lời giải đã được giữ lại
B) Số bước optimizer của lượt SFT trên 30 lời giải
C) Token sinh ra của cả 100 lời giải, nhưng bỏ phần chấm
*D) Lượt sinh và lượt chấm của cả 100 lời giải
>A) 70 lời giải bị loại cũng đã tốn token. Không sinh chúng thì bạn không biết 30 lời giải nào đáng giữ.
>B) Đó là chi phí huấn luyện, đến sau. Câu hỏi là chi phí để có được 30 lời giải này.
>C) Chấm cũng tốn thời gian và máy cho từng lời giải, kể cả lời giải bị loại. Bỏ đi thì công thức trông rẻ hơn thực tế.
E: Không có 70 lời giải bị loại thì bạn cũng không lọc ra được 30 lời giải tốt, nên chi phí ấy đã thật sự phát sinh. Báo cả sinh lẫn chấm cho mọi lượt. Lưu luôn 70 lời giải kia, vì chúng giúp soi lỗi bộ chấm.
S: VR3.5

Q: Điểm validation tăng sau chuỗi RL, lọc mẫu, rồi SFT. Kết luận nào vừa đúng mức?
A) Phần lớn mức tăng là nhờ RL, vì RL đã sinh ra dữ liệu lọc
*B) Cả chuỗi giúp ích; muốn chia công thì cần nhánh đối chứng
C) Mức tăng chủ yếu do SFT, vì đó là bước sát mô hình cuối
D) Mô hình cuối giỏi lên, nên kỹ năng ngoài toán cũng giữ được
>A) RL có góp dữ liệu, nhưng lọc mẫu và SFT cũng đổi cùng lúc. Không có nhánh bỏ RL thì không biết phần của nó.
>C) Đứng cuối chuỗi không có nghĩa là góp nhiều nhất. SFT học từ dữ liệu mà RL và bước lọc tạo ra.
>D) Phép đo này chỉ nói về nhiệm vụ được thưởng. Kỹ năng khác phải có bảng đo riêng mới biết có bị sút hay không.
E: Ba thứ đã đổi cùng lúc, nên điểm của mô hình cuối chỉ nói về cả chuỗi. Muốn biết phần của một bước, phải có nhánh đối chứng giống hệt, chỉ bỏ đúng bước ấy. Gán công cho bước đầu hay bước cuối chỉ là đoán.
S: VR3.7
[[/]]
