@lesson mr9 | MR9 | MR9 · Scientific Evaluation, Uncertainty & Reproducibility
@sig meaning.h3.ol.anim.conceptlab.h3.p.mathdeep.code.anim.h3.ul.reflist.h3.p.p.p.p.p.p.h3.p.p.p.h3.p.reflist.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.h3.p.h3.p.h3.p.quiz.h3.p.summary
@title
Điểm tăng rồi, nhưng có đáng tin không?
@short
Đánh giá cho đáng tin
@lede
Phương pháp mới hơn 4 điểm. Trước khi ăn mừng, có vài câu cần hỏi: đo lại có còn hơn không, có tốn thêm tiền không, và bạn đã thử bao nhiêu lần mới được con số ấy?
@studio
- Giải thích cho một người bạn vì sao so từng cặp trên cùng câu hỏi là đúng, dù nó không phải lúc nào cũng thu hẹp khoảng tin cậy. Rồi giải thích vì sao thêm câu hỏi không thay được cho thêm seed huấn luyện.
- Tự suy công thức $\mathrm{Var}(X-Y)$, rồi thử một ví dụ có hiệp phương sai dương và một ví dụ có hiệp phương sai âm. Sau đó chọn ngân sách chính cho một phép so giữa hai phương pháp viết dài ngắn khác nhau.
- Lập một cuốn sổ bằng chứng cho dự án của bạn: đơn vị độc lập là gì, đã chọn kết quả qua mấy vòng, teacher nào đủ tư cách, điểm thô và khoảng còn cải thiện được, tổng chi phí cả đợt.
@body

[[0 meaning]]
.why Pass@k, bootstrap, rò rỉ dữ liệu, thí nghiệm bỏ bớt từng phần, ngân sách: bạn đã gặp chúng rải rác ở nhiều bài. Bài này ghép chúng thành một quy trình, để bạn phân biệt cải thiện thật với may mắn khi đo, hoặc với việc tiêu nhiều tài nguyên hơn.
.learn
- Dựng khoảng tin cậy theo cặp, lấy mẫu lại theo từng câu hỏi.
- Lập một phép so giữ nguyên dữ liệu, ngân sách, cách sinh chữ và seed.
- Đọc năng lực trên nhiều trục, không dồn hết vào một benchmark.
.pre F1 về khoảng tin cậy, A2 về so sánh công bằng, A6 về đánh giá agent, C1 về pass@k, D5 về cách tự làm một nghiên cứu.
.next MR10 dùng đúng những câu hỏi vặn này để dựng một nghiên cứu nhỏ.
[[/]]

## MR9.1 | Bản kế hoạch trước khi bấm nút chạy

Phần lớn nghi ngờ về một kết quả phải được trả lời từ trước khi có kết quả. Chạy xong rồi mới chọn chỉ số, chọn ngân sách hay chọn cách tính sai số thì rất dễ chọn đúng cái làm mình thắng. Năm việc sau nên chốt trên giấy:

1. **Đo cái gì.** Chọn bộ đánh giá đủ tách được toán, code, làm theo chỉ dẫn, agent, và dữ liệu lạ.
2. **Ghi lại cái gì.** Checkpoint của student và teacher, mã băm dữ liệu, tokenizer, prompt, nhiệt độ, độ dài cắt, seed, và độ trễ giữa policy sinh dữ liệu với policy đang học.
3. **Khóa ngân sách nào.** Chọn một trục chính theo câu hỏi của bạn: số token, chi phí để đạt mục tiêu, hoặc thời gian. Các trục khác vẫn báo riêng: số bước optimizer, token sinh ra, token được chấm, token đầu vào, số lần hỏi teacher, giờ GPU và loại máy. Nếu khớp thêm được trục nào, ghi rõ trục đó.
4. **Tính bất định ra sao.** Lấy mẫu lại theo cặp trên cùng câu hỏi, trong từng nhiệm vụ, và ghi trọng số của các nhiệm vụ. Muốn nói về những nhiệm vụ khác nữa thì đó là một tầng bất định mới, cần kế hoạch riêng.
5. **Báo cáo những gì.** Điểm thô từng miền, miền yếu nhất, trung bình, sai số, và cả những miền bị tệ đi.

[[3 anim]]
% scene=ci id=anim-mr9-1
.lens Cùng một mô hình, làm lại 20 lần. Có bao nhiêu khoảng bỏ lỡ giá trị thật? Hãy tưởng tượng bạn chỉ được thấy đúng một trong số đó.
[[/]]

[[4 conceptlab]]
% model=evidence id=mr9-lab-1
.lens Giữ mức chênh sát 0 rồi tăng sai số chuẩn. Từ lúc nào câu "không thấy khác biệt" thôi không còn cho phép nói "không kém hơn"?
[[/]]

## MR9.2 | Cho thử $k$ lần thì đúng được không?

Việc đầu tiên trong danh sách là "đo cái gì", và một chỉ số quen vẫn có thể bị đọc sai. Với bài toán khó, người ta hay cho mô hình thử nhiều lần và hỏi: có ít nhất một lần đúng trong $k$ lần không? Đó là pass@k. Cách lười để đo là lấy đúng $k$ mẫu rồi xem có mẫu nào đúng. Nếu bạn đã có sẵn $n$ mẫu, có cách tận dụng hết chúng: tính xem trong mọi cách bốc $k$ mẫu từ $n$, bao nhiêu phần toàn mẫu sai, rồi lấy 1 trừ đi.

Con số này luôn gắn với một ngân sách hữu hạn và một cách sinh chữ cố định. Tăng $k$ lên thật lớn mà vẫn sai cũng chưa nói được là mô hình *không bao giờ* làm được. Một xác suất cực nhỏ và số 0 trông y như nhau khi bạn chỉ thử vài trăm lần. Nên xem thêm lời giải có đúng từng bước không và các lời giải đa dạng tới đâu.

[[7 mathdeep]]
% công thức (giữ nguyên): \widehat{\mathrm{pass@}k}=1-\frac{\binom{n-c}{k}}{\binom{n}{k}},\quad 1\le k\le n
.name Ước lượng pass@k từ $n$ mẫu, trong đó $c$ mẫu đúng
.read
- n :: Số lời giải đã sinh cho một bài.
- c :: Số lời giải đúng trong $n$ lời giải ấy.
- k :: Số lần được thử khi chấm. Không thể lớn hơn $n$.
.whole Phân số là tỉ lệ các cách bốc $k$ mẫu mà toàn mẫu sai. Ước lượng này không lệch khi $n$ mẫu được sinh độc lập từ cùng một policy, cùng cách lấy mẫu và cùng bộ chấm, với $0\le c\le n$. Nếu $k>n-c$ thì không thể bốc toàn mẫu sai, nên quy ước $\binom{n-c}{k}=0$.
.intuition Công thức $(c/n)^k$ trông gọn nhưng trả lời câu khác: xác suất để cả $k$ lần *đều* đúng.
.origin Dùng rộng rãi từ bài Codex/HumanEval (Chen et al., 2021), và là tâm điểm của tranh luận xem RLVR có mở rộng năng lực mô hình hay không.
[[/]]

[[8 code]]
.title Mức cải thiện này rộng hẹp ra sao?
.prompt Hai phương pháp cùng làm 8 bài. Mỗi vòng bootstrap bốc lại 8 *bài* (có lặp), giữ nguyên cặp điểm của hai phương pháp, rồi tính chênh lệch trung bình. Hãy đoán: có vòng nào cho chênh lệch âm không?
.explain Chênh lệch trung bình là $0{,}035$, khoảng 95% là từ $0{,}02$ tới $0{,}05$. Chỉ một bài trong tám bài tệ đi, nên khoảng này nằm hẳn trên 0. Ta bốc lại theo bài vì mỗi bài là một cặp điểm đi cùng nhau. Nhưng 8 bài thì quá ít để kết luận về sản phẩm. Khoảng này cũng không biết gì về dao động giữa các lần huấn luyện, về việc bạn đã chọn kết quả đẹp nhất, hay về dữ liệu bị rò rỉ.
[[/]]

[[9 anim]]
% scene=permute id=anim-mr9-2
.lens Một cách khác để hỏi "có phải do may không": đổi dấu ngẫu nhiên các mức chênh. Bao nhiêu trong 16 cách cho tổng lớn bằng hoặc hơn kết quả thật?
[[/]]

## MR9.3 | Tự tìm cách bác bỏ mình trước

Khi kết quả đúng như ta mong, ta rất dễ ngừng nghi ngờ. Ba việc dưới đây giúp giữ mình tỉnh táo:

- **Bỏ bớt từng phần, mỗi lần một thứ:** số teacher, cân bằng miền, cách giao teacher, cách lấy trung bình loss, optimizer, loại đích, bộ kiểm tra.
- **Đo đúng cơ chế bạn khẳng định.** Nói phương pháp chống xung đột cập nhật thì đo $g_d^\top\Delta\theta$ trên bước đi thật. Nói nó sửa ngân sách thì đo phần token mỗi miền thực nhận và đường học.
- **Tìm bài gần nhất trước khi nói "mới".** So theo cùng quy trình đánh giá. Đóng góp phải rõ và đứng vững ngoài một thiết lập duy nhất.

[[12 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MR9.4 | Tăng từ 60 lên 64: tin hay chưa?

Mô hình cũ đúng 60 trên 100 câu, mô hình mới đúng 64. Hai con số này còn thiếu một thông tin quyết định: *từng câu* thay đổi ra sao. Có thể mô hình mới sửa đúng 4 câu và không làm hỏng câu nào. Cũng có thể nó sửa 20 câu và làm hỏng 16 câu. Trung bình đều hơn 4 điểm, nhưng ở trường hợp sau, chỉ cần đổi vài câu là kết quả lật ngược. Vì vậy hãy lưu đúng/sai của từng câu cho cả hai mô hình, và khi bootstrap thì bốc theo cặp.

:::slow Cùng hơn 4 điểm, sao một bên đáng tin hơn?
Làm như ST2: bỏ những câu hai mô hình cho kết quả giống nhau. Trường hợp đầu còn 4 câu, mô hình mới thắng cả 4. Nếu hai bên ngang tài, đó là tung đồng xu ra 4 mặt ngửa liền, xác suất $1/16$, khoảng 6%. Trường hợp sau còn 36 câu, mô hình mới thắng 20. Tung 36 lần mà ra từ 20 mặt ngửa trở lên thì chẳng hiếm, khoảng 31%. Càng nhiều câu đổi qua đổi lại, 4 điểm càng dễ là may rủi.
:::

Điểm của từng câu cũng không nhất thiết phải là đúng hoặc sai. Lấy công thức pass@k ở MR9.2 và tính tay. Sinh $n=10$ mẫu cho một bài, $c=2$ mẫu đúng, hỏi pass@3. Số cách bốc 3 mẫu toàn sai là $\binom{8}{3}=56$, tổng số cách bốc 3 mẫu là $\binom{10}{3}=120$. Vậy pass@3 ước lượng là $1-56/120\approx53{,}33\%$. Con số này mượt hơn nhiều so với việc chạy đúng ba mẫu rồi ghi "được" hoặc "không". Khi so hai mô hình, giữ cùng nhiệt độ, top-p, giới hạn token và bộ chấm; nếu không, bạn đang so hai cách lấy mẫu.

Pass@k chỉ nhìn đáp số. Một lời giải có thể đoán trúng, hoặc mắc hai lỗi bù trừ nhau. Nếu bạn muốn nói mô hình *lập luận* tốt hơn, cần người hoặc bộ kiểm tra chấm từng bước, kèm sai số của chính bộ kiểm tra đó. Ngược lại, pass@k không tăng cũng chưa chứng minh mô hình không có năng lực mới. Có thể lấy mẫu bỏ sót vùng xác suất nhỏ, bộ đề thiếu loại bài mới, hoặc cách sinh chữ đã đổi mức khám phá.

Giờ đến một nguồn dao động mà bootstrap không thấy được. Bootstrap trên một checkpoint chỉ hỏi: nếu bộ đề khác đi thì sao? Nó không hỏi: nếu *huấn luyện lại* với seed khác thì sao? Khi mỗi công thức huấn luyện chỉ chạy một lần, bạn chỉ được kết luận dè dặt về bản thân công thức. Một cách tiết kiệm là chạy nhiều seed ở quy mô nhỏ để biết mức dao động, rồi chạy một lần lớn để kiểm chứng, nhớ tách lần chạy để chỉnh tham số khỏi lần chạy xác nhận. Và nhiều checkpoint trên cùng một lần huấn luyện không phải là nhiều seed độc lập.

"Phương pháp của tôi rẻ hơn" cũng là một phép đo, và nó cần đơn vị. Cùng số câu trả lời chưa phải cùng số token, vì câu có thể dài hơn. Cùng số token chưa phải cùng khối lượng tính, vì số teacher và độ dài ngữ cảnh khác nhau. Cùng giờ GPU còn tùy loại máy và mức sử dụng. Thay vì dồn hết vào một con số, hãy lập bảng: token của student, token đưa qua teacher, số bước optimizer, thời gian thực, cấu hình máy. Có quy đổi thì ghi công thức để người khác tính lại được.

Cuối cùng là chuyện chọn lựa. Thử nhiều nhiệm vụ, nhiều $k$, nhiều checkpoint rồi kể mỗi kết quả đẹp nhất thì gần như lúc nào cũng có chuyện để kể. Cách phòng là chốt trước một chỉ số chính, vài chỉ số phụ, chia sẵn validation và test, rồi báo *tất cả* những phép so đã hứa. Với MOPD, luôn kèm các miền tệ đi và miền yếu nhất. Nếu hiệu ứng chỉ xuất hiện trên một benchmark nhỏ, hãy trình bày nó như một giả thuyết chờ người khác lặp lại. Muốn họ lặp lại được, bạn cần để lại mã băm dữ liệu, commit của mã, phiên bản mô hình, mẫu prompt, môi trường công cụ và cách xử lý lỗi. Một seed trong file cấu hình thì chưa đủ.

## MR9.5 | Một con số phải kể được nó từ đâu ra

Sáu tháng sau, bạn mở lại một file kết quả và thấy `0.87`. Nó từ dữ liệu nào? Mô hình phiên bản nào? Chia cho bao nhiêu câu? Mỗi file kết quả nên tự trả lời được: nguồn dữ liệu, phiên bản mô hình, tokenizer và thư viện, cấu hình và seed, chỉ số cùng mẫu số, và lệnh đã tạo ra nó. Dán cho nó một trong ba nhãn: tính từ công thức với số tự đặt, chạy thử nhỏ trên CPU, hay huấn luyện và đánh giá thật. Một con số đúng theo công thức tự đặt chỉ xác nhận công thức ấy, không nói gì về bài báo.

Khi so hai phương pháp, giữ cùng câu hỏi, cùng ngân sách và cùng cách sinh chữ. Tách dao động do câu hỏi khỏi dao động giữa các lần huấn luyện độc lập. Với thí nghiệm về quy luật mở rộng (scaling), câu hỏi chưa thấy và *cấu hình* chưa thấy cũng là hai chuyện khác nhau. Một đường cong duy nhất không cho bạn khoảng tin cậy, và chênh lệch của một lần chạy chưa phải kết luận bền vững.

Còn khi bạn chưa chạy được vì thiếu máy hoặc thiếu thời gian, hãy ghi thẳng `NOT_RUN` và liệt kê những gì mới chỉ đọc lại bằng mắt. Kết quả của phiên bản mã cũ không được dán sang phiên bản mới như thể đã chạy lại. Mẫu dự án trong khóa có chỗ ghi điều này trong manifest và trong bài viết, để người làm tiếp biết còn thiếu bước nào.

## MR9.6 | Nghe Nathan Lambert về việc đánh giá mô hình

Cách người ta đánh giá mô hình hàng đầu đã thay đổi nhiều qua các năm. Bài giảng dưới đây kể quá trình đó, và sẽ cho bạn thêm ví dụ cho những nguyên tắc vừa học.

[[26 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Khi xem, để ý:** mỗi cách xây bộ đánh giá đòi hỏi phải báo thêm bằng chứng gì. **Tự kiểm tra:** dao động do bộ đề và dao động do seed huấn luyện khác nhau ở đâu?

## MR9.7 | Ai trả tiền cho teacher?

Hai lần distillation cùng số token rollout, lần thứ hai chính xác hơn. Nhìn kỹ thì lần thứ hai gọi teacher nhiều gấp mấy lần. Chi phí ấy phải hiện ra trong bảng: token đầu vào của teacher, số vị trí được chấm, token student sinh ra, số bước optimizer và chi phí đánh giá. Nếu phương pháp của bạn chọn lọc câu để hỏi, tính cả những lần hỏi thử và những lần hỏi để kiểm tra.

Về bất định, có ít nhất ba nguồn: teacher sinh nhãn ngẫu nhiên, seed huấn luyện student, và lấy mẫu khi đánh giá. Dùng chung một kho nhãn teacher cho cả hai nhánh giúp cố định nguồn đầu, rất tiện khi bạn so hai cách ước lượng. Nhưng nếu câu hỏi là phương pháp hành xử ra sao qua nhiều lần teacher viết khác nhau, bạn phải thu nhãn nhiều lần. [OD3](lesson:od-query-design) chỉ cách định nghĩa mục tiêu trên cả batch trước, rồi mới xét việc chọn câu để hỏi.

## MR9.8 | Đi được mấy phần của quãng đường?

Từ 60 lên 65 điểm là nhiều hay ít còn tùy mức cao nhất có thể đạt. Vì vậy người ta hay chuẩn hóa theo khoảng còn lại. Đây vẫn là phân số $H$ ở MR3, giờ tính riêng cho từng miền, với $B_d$ là điểm xuất phát, $O_d$ là điểm của một mốc lý tưởng, $S_d$ là điểm của student ở miền $d$:

$$G_d=\frac{S_d-B_d}{O_d-B_d}$$

Cả ba điểm phải được đo theo cùng một quy trình, và công thức chỉ đọc được theo ý này khi $O_d>B_d$. Nếu $O_d=B_d$ thì mẫu bằng 0. Đừng cộng thêm một số nhỏ để ép ra tỉ lệ. Nếu mốc lý tưởng còn thấp hơn điểm xuất phát, hãy báo điểm thô và nghĩ lại xem mốc ấy có nghĩa gì.

$G_d$ có thể vượt $1$, khi student vượt cả mốc; điểm cao nhất của teacher không phải trần cho student. Hãy nói rõ mốc lý tưởng được phép biết những gì: nhãn miền, đáp án của từng câu, hay một tập lời giải do teacher viết sẵn. [MI2](lesson:mi-teacher-complementarity) cho cận trên đúng khi ta *chọn* trong tập lời giải cố định ấy. Student tự viết lời giải mới là một chuyện khác.

## MR9.9 | Hơn 0,2 điểm và thắng 8 trên 12

Khi đọc bài của người khác, bạn thường chỉ có điểm trung bình. Giả sử bảng ghi 93,9 và 94,1, chênh 0,2 điểm. Không có kết quả từng câu, không có lần chạy lặp lại, ta không biết mức chênh ấy dao động cỡ nào. Sai số do làm tròn là thứ tính được, nhưng nó khác khoảng tin cậy. Cũng vậy, đếm được 8 dòng cao hơn trong 12 dòng là một mô tả. Mỗi dòng có thể chênh rất ít hoặc rất nhiều, và bằng chứng ở mỗi dòng mạnh yếu khác nhau.

[CS2](lesson:cs-benchmark-evidence) làm hẳn hai bảng 100 câu có cùng mức chênh trung bình mà sai số chuẩn khác xa nhau. Bài học thực tế: giữ kết quả từng cặp, quy trình của từng nhiệm vụ, ngân sách sinh chữ và lịch sử chọn lựa. Có những thứ đó, bạn mới biết phép tính bất định nào dùng được.

## MR9.10 | Những lần chạy không bao giờ tới đích

Bạn đo "mất bao lâu để đạt 80 điểm" trên năm lần chạy. Bốn lần tới đích, lần thứ năm hết giờ vẫn chưa tới. Ghi nó bằng đúng giới hạn thời gian là sai, lặng lẽ bỏ nó khỏi trung bình cũng sai. Đây là quan sát bị chặn (censored): ta chỉ biết nó cần *nhiều hơn* giới hạn ấy. Trước khi chạy, hãy chốt mục tiêu, bao lâu đánh giá một lần, tính giờ từ đâu tới đâu, loại máy, quyền gọi teacher, chi phí và cách chọn checkpoint. Muốn nói về dao động của thời gian huấn luyện thì giữ kết quả của từng lần chạy.

Table 3 của Nemotron, bạn đã gặp ở [chương 8](lesson:nemotron), là ví dụ hay để tập đọc: MOPD ở bước 52 được đặt cạnh RLHF ở bước 100 và bước 160. Chọn một mốc để so rồi giữ nguyên nó, đọc riêng cột Hard và cột Creative. Số tổng không cho bất định theo cặp, số bước không cho thời gian thực. Gặp mức chênh $-0{,}2$ thì đừng đọc thành khác biệt đáng kể, cũng đừng tự đổi thành hòa. [CS2](lesson:cs-benchmark-evidence) bàn về việc chọn mốc và làm tròn, [NE1](lesson:ne-efficiency) bàn về chi phí để đạt mục tiêu.

## MR9.11 | Máy chết giữa chừng thì số liệu có lệch không?

Hệ thống lớn nào cũng có máy hỏng, và cách xử lý lúc hỏng có thể âm thầm làm lệch dữ liệu. Nếu ai đó nói "hệ thống của tôi vẫn giữ đúng phân phối", hãy hỏi: phân phối của cái gì? Của các yêu cầu đã gửi, của các câu cuối cùng cũng hoàn thành, hay của những câu kịp xong trước hạn? Ba thứ ấy khác nhau, vì câu dài dễ gặp sự cố hơn. Nếu họ nói "phát lại chính xác", hãy xem họ đã lưu đoạn văn, trạng thái ngẫu nhiên, mô hình và môi trường tới đâu, và chấp nhận sai lệch số học thế nào.

Khi thử lỗi, hãy cho máy hỏng ở từng chỗ riêng: lúc thêm token, lúc lưu KV cache, lúc công cụ vừa thực hiện xong, lúc trainer xác nhận đã nhận. Mỗi chỗ lộ ra một loại lỗi; khởi động lại ngẫu nhiên một lần thì chưa đủ. [DS1](lesson:ds-full-vocab) tách chỉ số bộ nhớ và truyền dữ liệu khỏi tính đúng của phép tổng. [DS2](lesson:ds-recovery) tách việc sinh chữ, tác động phụ của công cụ, và việc trainer dùng dữ liệu. Chi phí để đạt chất lượng phải gồm cả phần chạy lại và những lần không xong.

## MR9.12 | "Nỗ lực cao" là cao bao nhiêu?

Nhiều mô hình cho chọn mức nỗ lực: thấp, vừa, cao. Nhưng "cao" ở hệ thống này có thể tốn bằng "vừa" ở hệ thống khác. Vì vậy hãy báo chi phí thật: token suy nghĩ và token trả lời được định nghĩa ra sao, chi phí công cụ và bộ chấm, độ trễ, tỉ lệ vượt ngân sách và tỉ lệ hoàn thành. So theo cặp trên cùng prompt. Nếu hệ thống tự phân bổ nỗ lực, ghi rõ bộ điều khiển được nhìn những gì. Một router biết trước đáp án dĩ nhiên thắng một chế độ cố định, và nếu không nói ra thì người đọc sẽ hiểu lầm.

Hai loại thí nghiệm nữa cần thêm số liệu riêng. Với rollout chạy dở, đếm số nhóm còn chờ, số nhóm đủ điều kiện, và dữ liệu đã cũ bao nhiêu. Với tín hiệu bị cắt ngưỡng, ghi ngưỡng, vùng token được xét, và phần đuôi trước khi cắt. Ba bài [KC1](lesson:kc-effort-budgets), [KC2](lesson:kc-clipped-signals) và [KC3](lesson:kc-partial-rollouts) đưa các ví dụ hữu hạn để bạn tập dựng quy trình; đó là ví dụ tính tay, chưa phải kết quả đo lại trên mô hình thật.

## MR9.13 | Công bằng theo nghĩa nào?

Ta hay muốn so hai phương pháp với "cùng mọi thứ": cùng số bước, cùng token, cùng số lần hỏi teacher, cùng khối lượng tính, cùng độ trễ. Khi hai bên khác kiến trúc hoặc viết dài ngắn khác nhau, điều đó bất khả thi. Lối ra là bắt đầu từ câu hỏi. Ví dụ: *với 10 triệu token do student sinh ra, phương pháp nào cho chất lượng cao hơn?* Câu này tự chọn ngân sách chính cho bạn. Các chi phí còn lại vẫn báo đủ, để người đọc thấy một bên có dùng thêm token teacher hay không. Đổi sang câu *trong cùng một ngày chạy*, thứ hạng có thể đảo, và cả hai kết quả đều đúng cho câu hỏi của mình.

Nếu bạn dùng tỉ lệ khoảng còn cải thiện như ở MR9.8, hãy kèm điểm thô và bất định của mẫu số, giống cách [MR3](lesson:mr3) làm. Và cẩn thận với tập được chấm. Giả sử phương pháp chỉ học và chấm trên những câu có teacher đủ tư cách, còn đối thủ bị chấm trên mọi câu. Phép so này đã nghiêng từ đầu. Hãy báo tỉ lệ câu có teacher đủ tư cách và kết quả trên nhóm câu khó.

## MR9.14 | So theo cặp có luôn thu hẹp sai số?

Ở MR9.4 ta giữ hai phương pháp thành cặp trên cùng câu hỏi. Nhiều người nghĩ lý do là để khoảng tin cậy hẹp lại. Thường thì đúng vậy, nhưng không phải luôn luôn. Lý do nằm trong công thức phương sai của hiệu mà [MC1](lesson:mc-design) đã dùng:

$$\mathrm{Var}(X-Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)-2\,\mathrm{Cov}(X,Y)$$

Khi hai mô hình cùng làm tốt câu dễ và cùng vấp câu khó, hiệp phương sai dương, và phương sai của hiệu nhỏ hơn so với hai lần đo độc lập. Nếu mô hình này giỏi đúng chỗ mô hình kia kém, hiệp phương sai âm và phương sai lại *tăng*. Dù vậy vẫn nên so theo cặp, vì dữ liệu vốn được thu theo cặp, và phân tích phải tôn trọng cách thu.

:::far Baseline của RL cũng làm việc này
So theo cặp trừ đi điểm của mô hình kia trên cùng câu hỏi. Control variate ở MC1.4 trừ đi một đại lượng đã biết trung bình. Baseline ở [F3](lesson:g1-grad) trừ đi mức điểm mà mẫu nào cũng được hưởng. Cả ba đều bỏ bớt một phần dao động không liên quan tới điều đang hỏi, và chỉ có lợi khi phần bị trừ đi cùng nhịp với phần giữ lại. MC1 còn cho chọn trừ mạnh hay nhẹ, trong khi so theo cặp luôn trừ trọn một lần.
:::

Tôn trọng cách thu dữ liệu còn có nghĩa là hỏi những dòng nào thật sự độc lập. Nhiều câu hỏi sinh từ một bài gốc, nhiều rollout từ một lần huấn luyện, tất cả dính với nhau, nên phải gộp theo cụm. Hàng triệu token vẫn chỉ là một lần huấn luyện. Ghi lại seed, họ prompt, lịch sử tìm kiếm và dừng, những lần hỏng, tổng chi phí cả đợt. Điểm số trong một bài báo là bằng chứng cho thiết lập của bài báo ấy; đoạn mã bootstrap ở trên chỉ minh họa phép tính, không dựng lại khoảng tin cậy cho họ. Trước khi chọn phương pháp tốt nhất, đọc [SY2](lesson:sy-selection-validity) để biết dùng lại một tập đánh giá nhiều lần gây ra chuyện gì.

[[47 quiz]]
.qs
Q: Muốn dựng khoảng tin cậy cho mức chênh giữa hai phương pháp bằng bootstrap theo cặp, mỗi lần bốc lại cái gì?
A) Từng token, độc lập với nhau
*B) Từng câu hỏi, mang theo kết quả của cả hai phương pháp
C) Từng ký tự trong câu trả lời
D) Từng GPU đã dùng
E: Mỗi câu hỏi là một cặp kết quả gắn với nhau vì cùng độ khó. Bốc theo token thì phá mối liên hệ ấy và đếm khống số quan sát.

Q: Pass@k ở $k=256$ rất cao. Điều đó có cho biết mô hình sẽ ra sao khi được thử vô hạn lần không?
A) Có, vì 256 đã đủ lớn
*B) Không, nó chỉ nói về ngân sách và cách sinh chữ đã dùng
C) Có, nó chứng tỏ mô hình đã nắm định lý
D) Có, và nó loại trừ luôn rò rỉ dữ liệu
E: Với số lần thử hữu hạn, xác suất rất nhỏ và bằng 0 không phân biệt được. Pass@k cao cũng có thể nhờ đoán hoặc nhờ dữ liệu đã lộ.

Q: Trong phương sai của hiệu $X-Y$, số hạng nào quyết định so theo cặp có lợi hay không?
*A) $-2\,\mathrm{Cov}(X,Y)$
B) $+2\,\mathrm{Cov}(X,Y)$
C) Không có số hạng nào liên quan tới hiệp phương sai
D) Số hạng đó luôn bằng 0
E: Hiệp phương sai dương làm phương sai của hiệu nhỏ đi, hiệp phương sai âm thì ngược lại. Vì vậy so theo cặp hay giúp ích, nhưng không phải lúc nào cũng vậy.

Q: Hai phương pháp khác kiến trúc và viết dài ngắn khác nhau, nên không thể khớp mọi loại chi phí. Nên làm gì?
A) Bỏ qua loại chi phí khó khớp
*B) Chọn ngân sách chính theo câu hỏi, rồi báo đủ các chi phí còn lại
C) Coi cùng số câu trả lời là cùng khối lượng tính
D) Chỉ báo điểm cao nhất của mỗi bên
E: Cùng số token và cùng thời gian là hai câu hỏi khác nhau, có thể cho hai thứ hạng. Báo đủ chi phí giúp người đọc biết bạn đang trả lời câu nào.

[[/]]

## MR9.15 | Càng chọn nhiều, càng phải nói kỹ

Còn một điều phải chốt trước khi viết bất cứ khoảng tin cậy nào. Khoảng tin cậy thông thường được thiết kế cho **một** phép đo đã định sẵn. Nếu bạn thử hai mươi checkpoint, năm chỉ số, vài nhóm con, rồi lấy kết quả đẹp nhất, khoảng tin cậy ấy không còn giữ lời hứa của nó.

Vì vậy hãy ghi lại tập nào dùng để phát triển, tập nào để chọn, tập nào để báo cáo. Chọn đơn vị thí nghiệm ở đúng tầng. Nói rõ bạn đang khẳng định về một miền, về nhiều miền cùng lúc, hay về việc mọi miền đều đạt. [SY1](lesson:sy-retention-evidence) giúp đặt mức chấp nhận và đơn vị tính bất định, [SY2](lesson:sy-selection-validity) giúp sửa cho việc chọn người thắng, thử nhiều giả thuyết và nhìn kết quả nhiều lần. Các cách sửa ấy không cứu được sai số chuẩn tính nhầm, dữ liệu lặp bị đếm như độc lập, hay đề đã bị lộ. Kết quả thăm dò thì cứ gọi là thăm dò; dán chữ "significant" lên không làm nó chắc hơn.

[[50 summary]]
.items
- Giữ tách ba thứ: bạn đã làm gì, đo được gì, và hiểu nó ra sao.
- So theo cặp trên cùng câu hỏi, kèm khoảng tin cậy và kết quả từng câu. Thêm câu hỏi không thay được thêm lần huấn luyện.
- Chọn ngân sách chính theo câu hỏi, báo đủ chi phí còn lại, kiểm tra rò rỉ dữ liệu, và kể cả những lần chạy không tới đích.
[[/]]
