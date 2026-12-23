@lesson kd-language-gap | KD9 | Dạy Tiếng Lào Mà Quên Tiếng Thái: Đọc Một Dự Án Chưng Cất Hẹp
@sig meaning.h3.p.p.anim.h3.p.p.h3.p.p.h3.formula.ul.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Dạy tiếng Lào mà quên tiếng Thái: đọc một dự án chưng cất
@short
Vá một kỹ năng hẹp
@lede
Bốn lần huấn luyện, lần nào tiếng Lào cũng khá lên hẳn. Lần có điểm Lào cao nhất lại là lần phá hỏng tiếng Thái nặng nhất. Bạn sẽ chọn mô hình nào?
@studio
- Kể lại dự án này cho một người quản lý không rành kỹ thuật, chỉ dùng ba con số. Bạn chọn ba số nào, và vì sao?
- Student đi từ 20 lên 35 điểm, teacher đạt 40. Tính tỉ lệ so với teacher và tỉ lệ đóng khoảng cách, rồi giải thích vì sao hai số khác nhau.
- Chọn một kỹ năng bạn muốn vá cho mô hình của mình. Viết ra ba kỹ năng láng giềng và mức sụt giảm bạn chấp nhận được, trước khi huấn luyện.
@body

[[0 meaning]]
.why Vá một kỹ năng hẹp cho mô hình nghe có vẻ đơn giản: tìm teacher giỏi, xin dữ liệu, huấn luyện, xem điểm tăng. Dự án có thật này cho thấy cột điểm mình quan tâm có thể đẹp nhất đúng lúc mô hình hỏng nặng nhất.
.learn
- Tính tỉ lệ đóng khoảng cách và phân biệt nó với tỉ lệ so với teacher.
- Đoán trước kỹ năng láng giềng nào dễ bị hại, để đo nó.
- Viết quy tắc chọn mô hình trước khi nhìn thấy kết quả.
.pre KD4 về việc hai mô hình phải nói cùng một bộ token, MT3 về giữ kỹ năng cũ.
.next KD10 làm việc với nhiều teacher trên một GPU.
[[/]]

## KD9.1 | Hỏi tiếng Lào, trả lời tiếng Thái

Together AI gặp một lỗi lạ. Họ yêu cầu Qwen3.8-27B dịch sang tiếng Lào, và nó viết ra tiếng Thái. Hai ngôn ngữ này gần gũi nhau nhưng dùng hai hệ chữ khác hẳn, nên người Lào nhìn vào là thấy sai ngay. Trên bộ đánh giá FLORES-200, mô hình chỉ đạt 5,5 điểm chrF++ (thước đo mức trùng ký tự với bản dịch mẫu), và chỉ 11% câu trả lời dùng chữ Lào. Một mô hình lớn hơn, Kimi-K3.1-Pro, đạt 47,5.

Vậy là có một teacher biết làm và một student chưa biết. Họ [kể lại](https://x.com/togethercompute/status/2126025460416921661) cách chuyển kỹ năng ấy sang với tổng chi phí 260 USD. Câu chuyện đáng đọc vì lần thử đầu tiên đi sai theo một kiểu rất dễ bỏ sót. Ta sẽ dùng bảng số của họ để tập đọc kết quả, vì dự án vá kỹ năng nào cũng có thể vấp đúng chỗ này.

[[4 anim]]
% scene=langgap id=anim-kd-language-gap-1
.lens Trước khi bấm tới bước cuối, hãy tự chọn lần chạy tốt nhất theo ý bạn. Rồi đổi quy tắc chọn và xem lựa chọn có còn đứng vững không.
[[/]]

## KD9.2 | Vì sao không dùng on-policy distillation?

Khóa học này nói nhiều về on-policy distillation, nên bạn sẽ muốn hỏi ngay: sao không để student viết rồi teacher chấm từng token? Muốn vậy, teacher phải cho được xác suất trên *đúng những token* student đã viết. Hai mô hình ở đây dùng hai bộ token khác nhau. Lab có một ví dụ nhỏ: cùng một từ tiếng Lào, bên này cắt thành ba mảnh, bên kia cắt thành hai. Ghép lại thì giống hệt, còn từng mảnh thì không khớp. [KD4](lesson:kd-contracts) bàn kỹ chuyện này.

Vì vậy họ đi con đường cũ: teacher dịch, student học theo các bản dịch ấy bằng SFT trên LoRA. Teacher chỉ cần là một API trả về chữ. Cách này rẻ tới bất ngờ. Theo giá trong bài viết, 4.000 bản dịch, mỗi bản 175 token đầu ra, tốn khoảng 7,5 USD. Phần lớn chi phí còn lại nằm ở huấn luyện và đánh giá.

## KD9.3 | Bài của thầy cũng phải soát

Teacher giỏi hơn không có nghĩa là không bao giờ sai. Nó cũng có lúc viết nhầm hệ chữ, và nếu ta đưa nguyên những câu ấy cho student thì đang dạy lại đúng cái lỗi cần chữa. Bộ lọc của nhóm rất giản dị: chỉ giữ câu có ít nhất 70% chữ cái thuộc đúng hệ chữ. Lab viết lại nó trong vài dòng. Câu Lào thật đạt 100%, câu viết bằng chữ Thái đạt 0%, câu Lào trộn tiếng Anh đạt 35% nên bị bỏ.

Bộ lọc này nhìn được mặt chữ, không nhìn được nghĩa. Một câu Lào trôi chảy mà dịch sai vẫn lọt qua. Vì thế nhóm thêm một phép đo nữa: dịch ngược về tiếng Anh rồi so với câu gốc. Phép đo này cũng có kẽ hở, vì người dịch ngược chính là teacher. Nhờ một người tự soát bài của mình thì có những lỗi người ấy không bao giờ thấy.

## KD9.4 | Bốn lần chạy, hai cột điểm

Điểm Lào từ 5,5 lên 44,3 là tốt tới đâu? Con số đứng một mình khó nói. Ta cần biết student *có thể* tiến xa tới mức nào, và nó đã đi được bao nhiêu phần đường.

[[12 formula]]
% công thức (giữ nguyên): \text{tỉ lệ đóng khoảng cách}=\frac{\text{student sau}-\text{student trước}}{\text{teacher}-\text{student trước}}=\frac{44{,}3-5{,}5}{47{,}5-5{,}5}\approx 0{,}92
.cap Tử số là quãng đường student đã đi, mẫu số là cả quãng đường từ chỗ xuất phát tới teacher.
[[/]]

Bây giờ tới bảng kết quả. Điểm tiếng Thái của mô hình gốc là 46,7, và họ đã đo nó sau mỗi lần chạy:

- **945 câu do người dịch**: Lào 44,7. Thái rơi từ 46,7 xuống 5,3.
- **965 câu của teacher, chỉ có tiếng Lào**: Lào 41,8. Thái 44,3.
- **965 câu Lào và 989 câu Thái của teacher**: Lào 41,9. Thái 47,4.
- **3.834 câu Lào và 989 câu Thái của teacher**: Lào 44,3. Thái 47,8.

Che cột tiếng Thái đi, lần chạy đầu tiên thắng. Mở ra, nó là lần hỏng nặng nhất. Mô hình đã học "cứ được bảo dịch thì viết tiếng Lào", nên khi được bảo dịch sang tiếng Thái, gần như không câu nào còn dùng chữ Thái. Lỗi ban đầu chưa hề được sửa. Nó chỉ đổi chiều.

Bài học thứ nhất: **đo cả hàng xóm của kỹ năng cần dạy**. Ở đây hàng xóm rõ ràng là tiếng Thái. Nếu bạn dạy mô hình viết SQL cho Postgres, hàng xóm là SQL cho MySQL. Nếu bạn dạy nó trả lời ngắn, hàng xóm là khả năng viết dài khi cần. Hãy liệt kê ba hàng xóm trước khi huấn luyện và chấm chúng ở mỗi lần đánh giá.

## KD9.5 | Vì sao câu của teacher ít gây quên hơn câu của người?

So hai lần chạy đầu tiên, ta thấy một điều khó đoán trước. Cả hai chỉ có tiếng Lào, cùng khoảng 950 câu, cùng số bước. Bản dịch của người làm tiếng Thái sụp hẳn. Bản dịch của teacher chỉ làm nó mòn đi chút ít. Người dịch thì kém ở chỗ nào?

Bài viết không chứng minh lý do, nên đây chỉ là một giả thuyết hợp lý: câu do một mô hình viết ra thường dễ đoán hơn đối với một mô hình khác. Dễ đoán thì gradient nhỏ, trọng số dịch chuyển ít, và những gì đã học ít bị xáo trộn. Bạn tự kiểm được: đo độ bất ngờ của hai bộ dữ liệu dưới mô hình gốc, rồi đo trọng số đã dịch bao xa sau mỗi lần huấn luyện. [U7](lesson:u-razor) cũng nhìn chuyện quên từ góc này.

Lần chạy thứ ba cho bài học thứ hai: **trộn thêm dữ liệu giữ nền rất rẻ**. Khoảng 1.000 câu Thái đủ giữ kỹ năng cũ, thậm chí nhích lên trên mức gốc. Nhưng nó chỉ giữ được thứ bạn đã nghĩ tới mà trộn vào. Những ngôn ngữ láng giềng khác có bị ảnh hưởng không thì phải đo riêng mới biết.

[[19 anim]]
% scene=forget id=anim-kd-language-gap-2
.lens Học thêm kỹ năng mới, điểm kỹ năng cũ tụt dần. Bật "bước phục hồi" để thấy việc cho ôn lại dữ liệu cũ kéo điểm lên được bao nhiêu.
[[/]]

## KD9.6 | "Đạt 93% của teacher" có gì chưa nói?

Bài viết nói student đạt 93% điểm của teacher, tức $44{,}3/47{,}5$. Tỉ lệ đóng khoảng cách ta vừa tính là 92%. Hai số gần như nhau, vậy phân biệt làm gì? Chúng gần nhau chỉ vì student xuất phát từ gần 0. Thử một kỹ năng khác, student đã có sẵn 40 điểm, teacher vẫn 47,5. Huấn luyện xong student được 44. Nó đạt 93% điểm teacher, nghe rất oai, trong khi mới đi được $4/7{,}5\approx53\%$ quãng đường. Hãy báo cả hai tỉ lệ, kèm điểm xuất phát.

Còn một chỗ nữa cần đọc chậm: 44,7 và 44,3. Bản mẫu để tính chrF++ là do người dịch, và thước đo này đếm ký tự trùng nhau. Student học từ câu của người thì văn phong tự nhiên giống bản mẫu hơn, nên có sẵn chút lợi thế. Khoảng cách 0,4 điểm rất có thể chỉ đến từ đó. Nếu một ngày student vượt teacher trên thước đo này, bạn cũng nên dè dặt đúng như vậy.

## KD9.7 | Khi nào nên làm theo?

Dự án này hợp với bạn nếu có đủ bốn điều. Kỹ năng phải hẹp và đo được. Teacher phải giỏi hơn rõ rệt, đo trên chính bài kiểm tra của bạn. Student phải có sẵn nền gần đó, ở đây là tiếng Thái; nếu thiếu hẳn nền, vài nghìn câu chỉ dạy được bề mặt, và chrF++ có thể không báo cho bạn biết. Cuối cùng, điều khoản sử dụng của teacher phải cho phép dùng đầu ra để huấn luyện mô hình khác. Điều này phải đọc trong văn bản, đừng suy ra từ việc API vẫn trả lời.

Và trước khi chạy, viết sẵn quy tắc chọn. Ví dụ: "lấy lần chạy có điểm Lào cao nhất **trong số** những lần tiếng Thái không giảm quá 1 điểm". Áp vào bảng trên, lần một và lần hai bị loại, và lần thứ tư thắng lần thứ ba. Nếu viết quy tắc sau khi đã thấy số, bạn rất dễ viết ra đúng quy tắc chọn trúng lần chạy mình đã thích.

[[26 code]]
.title KD9 · Đọc bảng, lọc câu và chọn mô hình
.prompt Tính tay tỉ lệ đóng khoảng cách của cả bốn lần chạy trước khi xem kết quả. Lần nào vi phạm quy tắc giữ tiếng Thái?

Sau đó nới quy tắc từ 1 điểm thành 3 điểm. Có thêm lần chạy nào được nhận không, và lựa chọn cuối cùng có đổi không?
.explain Bốn tỉ lệ là 93%, 86%, 87% và 92%. Các điểm chrF++ lấy từ bài viết của Together AI. Những câu mẫu để thử bộ lọc và con số 60 token đầu vào là ta tự đặt; với giả định ấy mã ước tính chi phí 7,48 USD, còn bài viết báo cáo 7,46 USD. Nới lên 3 điểm thì lần hai (giảm 2,4 điểm) được nhận, nhưng lần bốn vẫn thắng.
[[/]]

[[27 conceptlab]]
% model=retention id=clab-kd-language-gap
.lens Kéo trọng số về phía việc mới và nhìn loss của việc cũ tăng dần. Chừa lại một phần nhỏ cho việc cũ thì đỡ được bao nhiêu? Đó là vai trò của gần một nghìn câu tiếng Thái.
[[/]]

[[28 summary]]
.items
- Hai mô hình khác bộ token thì không chấm được từng token cho nhau. Khi ấy teacher viết ra văn bản, student học theo.
- Luôn đo hàng xóm của kỹ năng cần dạy. Chỉ nhìn điểm mục tiêu, bạn sẽ chọn đúng mô hình hỏng nặng nhất.
- Ở dự án này, khoảng một nghìn câu tiếng Thái đủ giữ tiếng Thái. Những kỹ năng bạn không nghĩ tới thì không ai giữ giúp.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Vì sao dự án này không dùng on-policy distillation theo từng token?
A) Vì tiếng Lào không có chữ viết
B) Vì teacher nhỏ hơn student
C) Vì SFT luôn tốt hơn
*D) Vì teacher và student cắt chữ thành những token khác nhau
E: Muốn chấm từng token, teacher phải cho xác suất trên đúng các token student đã viết. Hai bộ token khác nhau thì không có con số đó.

Q: Student từ 5,5 lên 44,3, teacher đạt 47,5. Tỉ lệ đóng khoảng cách là bao nhiêu?
A) 39%
*B) 92%
C) 93%
D) 84%
E: $(44{,}3-5{,}5)/(47{,}5-5{,}5)\approx0{,}92$. Còn 93% là $44{,}3/47{,}5$, tỉ lệ so với teacher mà không trừ điểm xuất phát.

Q: Sau khi học 945 câu do người dịch, điểm tiếng Thái rơi từ 46,7 xuống 5,3. Mô hình thật ra đã học điều gì?
*A) Cứ được bảo dịch thì viết tiếng Lào
B) Tiếng Thái khó hơn tiếng Lào
C) Phải dịch ngược về tiếng Anh
D) Nên bỏ qua yêu cầu của người dùng
E: Trước đây hỏi Lào nó viết Thái, giờ hỏi Thái nó viết Lào. Nó vẫn chưa phân biệt được hai yêu cầu, lỗi chỉ đổi chiều.

Q: Bộ lọc "ít nhất 70% chữ cái đúng hệ chữ" để lọt loại câu nào?
A) Câu trộn nhiều tiếng Anh
B) Câu viết bằng chữ Thái
C) Câu toàn chữ Latin
*D) Câu trôi chảy, đúng chữ Lào mà dịch sai nghĩa
E: Bộ lọc chỉ đếm mặt chữ. Muốn bắt lỗi nghĩa phải có phép đo khác, như dịch ngược hoặc nhờ người đọc.

Q: Quy tắc nào hợp lý nhất để chọn mô hình trong dự án này?
A) Lấy lần chạy rẻ nhất
B) Lấy lần có điểm Lào cao nhất
*C) Trong những lần giữ được tiếng Thái, lấy lần có điểm Lào cao nhất
D) Lấy lần chạy cuối cùng
E: Quy tắc B chọn đúng lần phá hỏng tiếng Thái. Nhớ viết mức sụt giảm chấp nhận được trước khi nhìn số.

Q: Student vốn đạt 40, teacher đạt 47,5. Huấn luyện xong student được 44. Câu nào đúng?
A) Student không tiến bộ
*B) Student đạt 93% điểm teacher nhưng mới đóng 53% khoảng cách
C) Student đã đóng 93% khoảng cách
D) Student đã vượt teacher
E: $44/47{,}5\approx0{,}926$, còn $(44-40)/(47{,}5-40)=4/7{,}5\approx0{,}533$. Xuất phát càng cao, hai tỉ lệ càng cách xa nhau.
[[/]]
