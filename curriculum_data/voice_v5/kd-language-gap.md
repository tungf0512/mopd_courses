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
.pre KD4 về việc hai mô hình phải nói cùng một bộ token, MT3 về việc ôn dữ liệu cũ để giữ kỹ năng cũ.
.next KD10 làm việc với nhiều teacher trên một GPU; MR7 tìm lối đi khi teacher khác tokenizer; U7 hỏi con số nào đoán được mức quên.
[[/]]

## KD9.1 | Hỏi tiếng Lào, trả lời tiếng Thái

Together AI gặp một lỗi lạ. Họ yêu cầu Qwen3.8-27B dịch sang tiếng Lào, và nó viết ra tiếng Thái. Hai ngôn ngữ này gần gũi nhau nhưng dùng hai hệ chữ khác hẳn, nên người Lào nhìn vào là thấy sai ngay. Trên bộ đánh giá FLORES-200, mô hình chỉ đạt 5,5 điểm chrF++ (thước đo mức trùng ký tự với bản dịch mẫu), và chỉ 11% câu trả lời dùng chữ Lào. Một mô hình lớn hơn, Kimi-K3.1-Pro, đạt 47,5.

Vậy là có một teacher biết làm và một student chưa biết. Họ [kể lại](https://x.com/togethercompute/status/2126025460416921661) cách chuyển kỹ năng ấy sang với tổng chi phí 260 USD. Câu chuyện đáng đọc vì lần thử đầu tiên đi sai theo một kiểu rất dễ bỏ sót. Ta sẽ dùng bảng số của họ để tập đọc kết quả, vì dự án vá kỹ năng nào cũng có thể vấp đúng chỗ này.

[[4 anim]]
% scene=langgap id=anim-kd-language-gap-1
.lens Trước khi bấm tới bước cuối, hãy tự chọn lần chạy tốt nhất theo ý bạn. Rồi đổi quy tắc chọn và xem lựa chọn có còn đứng vững không.
[[/]]

## KD9.2 | Vì sao không dùng on-policy distillation?

Sau bao nhiêu bài về on-policy distillation, bạn sẽ muốn hỏi ngay: sao không để student viết rồi teacher chấm từng token? Muốn vậy, teacher phải cho được xác suất trên *đúng những token* student đã viết, mà hai mô hình ở đây lại dùng hai bộ token khác nhau. Lab có một ví dụ nhỏ: cùng một từ tiếng Lào, bên này cắt thành ba mảnh, bên kia cắt thành hai. Ghép lại thì giống hệt, còn từng mảnh thì không khớp. [KD4](lesson:kd-contracts) bàn kỹ chuyện này.

Vì vậy họ đi con đường cũ: teacher dịch, student học theo các bản dịch ấy bằng SFT trên LoRA, tức chỉ học một phần nhỏ thêm vào mô hình (SF4). Teacher chỉ cần là một API trả về chữ. Cái mất là student không được sửa ở những chỗ chính nó hay lạc, chuyện mà [OD2](lesson:od-state-coverage) đã kể. Bù lại, cách này rẻ tới bất ngờ. Theo giá trong bài viết, 4.000 bản dịch, mỗi bản 175 token đầu ra, tốn khoảng 7,5 USD. Phần lớn chi phí còn lại nằm ở huấn luyện và đánh giá.

## KD9.3 | Bài của thầy cũng phải soát

Trong cách học này student chép từng chữ, nên câu nào của teacher sai là chép luôn cái sai. Kimi cũng có lúc viết nhầm hệ chữ, và nếu ta đưa nguyên những câu ấy cho student thì đang dạy lại đúng cái lỗi cần chữa. Bộ lọc của nhóm rất giản dị: chỉ giữ câu có ít nhất 70% chữ cái thuộc đúng hệ chữ. Lab viết lại nó trong vài dòng. Câu Lào thật đạt 100%, câu viết bằng chữ Thái đạt 0%, câu Lào trộn tiếng Anh đạt 35% nên bị bỏ.

Bộ lọc này nhìn được mặt chữ, không nhìn được nghĩa. Một câu Lào trôi chảy mà dịch sai vẫn lọt qua. Vì thế nhóm thêm một phép đo nữa: dịch ngược về tiếng Anh rồi so với câu gốc. Phép đo này cũng có kẽ hở, vì người dịch ngược chính là teacher, mà tự soát bài của mình thì có những lỗi không bao giờ thấy.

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

Che cột tiếng Thái đi, lần chạy đầu tiên thắng. Mở ra, nó là lần hỏng nặng nhất. Mô hình đã học "cứ được bảo dịch thì viết tiếng Lào", nên khi được bảo dịch sang tiếng Thái, gần như không câu nào còn dùng chữ Thái. Hãy đặt 5,3 điểm Thái bây giờ cạnh 5,5 điểm Lào lúc đầu: lỗi cũ chưa hề được sửa, nó chỉ đổi chiều.

Bài học thứ nhất: **đo cả hàng xóm của kỹ năng cần dạy**. Ở đây hàng xóm rõ ràng là tiếng Thái. Nếu bạn dạy mô hình viết SQL cho Postgres, hàng xóm là SQL cho MySQL. Nếu bạn dạy nó trả lời ngắn, hàng xóm là khả năng viết dài khi cần. Hãy liệt kê ba hàng xóm trước khi huấn luyện và chấm chúng ở mỗi lần đánh giá.

## KD9.5 | Vì sao câu của teacher ít gây quên hơn câu của người?

So hai lần chạy đầu tiên, ta thấy một điều khó đoán trước. Cả hai chỉ có tiếng Lào, cùng khoảng 950 câu, cùng số bước. Bản dịch của người làm tiếng Thái sụp hẳn. Bản dịch của teacher chỉ làm nó mòn đi chút ít. Người dịch thì kém ở chỗ nào?

Bài viết không chứng minh lý do, nên đây chỉ là một giả thuyết hợp lý: câu do một mô hình viết ra thường dễ đoán hơn đối với một mô hình khác. Trong gradient của SFT ở SF1, lực kéo lên token mẫu là $1-p$, với $p$ là xác suất student đang cho token ấy. Token vốn dễ đoán có $p$ gần $1$, nên hầu như không kéo gì. Mô hình phải đổi ít, và những gì đã học ít bị xáo trộn.

Bạn tự kiểm được bằng hai phép đo. Một là độ bất ngờ của hai bộ dữ liệu dưới mô hình gốc, tức trung bình của $-\log p$. Hai là đầu ra đã lệch khỏi mô hình gốc bao xa sau mỗi lần huấn luyện, tính bằng KL trên chính các đề dịch sang tiếng Lào. [U7](lesson:u-razor) sẽ cho thấy, trong những thí nghiệm ở đó, KL này đoán mức quên tốt hơn hẳn độ dịch của trọng số.

Lần chạy thứ ba cho bài học thứ hai: **trộn thêm dữ liệu giữ nền rất rẻ**. Đây là replay ở [MT3](lesson:mt-continuation-retention): học cái mới, kèm ôn một ít cái cũ. Khoảng 1.000 câu Thái đủ giữ kỹ năng cũ, thậm chí nhích lên trên mức gốc. Nhưng nó chỉ giữ được thứ bạn đã nghĩ tới mà trộn vào. Những ngôn ngữ láng giềng khác có bị ảnh hưởng không thì phải đo riêng mới biết.

[[19 anim]]
% scene=forget id=anim-kd-language-gap-2
.lens Học thêm kỹ năng mới, điểm kỹ năng cũ tụt dần. Bật "bước phục hồi" để thấy việc cho ôn lại dữ liệu cũ kéo điểm lên được bao nhiêu.
[[/]]

## KD9.6 | "Đạt 93% của teacher" có gì chưa nói?

Bài viết nói student đạt 93% điểm của teacher, tức $44{,}3/47{,}5$. Tỉ lệ đóng khoảng cách ta tính ở KD9.4 là 92%. Hai số gần như nhau, nhưng chỉ vì student xuất phát từ gần 0. Thử một kỹ năng khác, student đã có sẵn 40 điểm, teacher vẫn 47,5. Huấn luyện xong student được 44. Nó đạt 93% điểm teacher, nghe rất oai, trong khi mới đi được $4/7{,}5\approx53\%$ quãng đường. Hãy báo cả hai tỉ lệ, kèm điểm xuất phát.

Còn một chỗ nữa cần đọc chậm: 44,7 và 44,3. Bản mẫu để tính chrF++ là do người dịch, và thước đo này đếm ký tự trùng nhau. Student học từ câu của người thì văn phong tự nhiên giống bản mẫu hơn, nên có sẵn chút lợi thế. Khoảng cách 0,4 điểm rất có thể chỉ đến từ đó. Nếu một ngày student vượt teacher trên thước đo này, bạn cũng nên dè dặt đúng như vậy.

## KD9.7 | Khi nào nên làm theo?

Dự án này hợp với bạn nếu có đủ bốn điều. Kỹ năng phải hẹp và đo được. Teacher phải giỏi hơn rõ rệt, đo trên chính bài kiểm tra của bạn. Student phải có sẵn nền gần đó, ở đây là tiếng Thái; nếu thiếu hẳn nền, vài nghìn câu chỉ dạy được bề mặt, và chrF++ có thể không báo cho bạn biết. Cuối cùng, điều khoản sử dụng của teacher phải cho phép dùng đầu ra để huấn luyện mô hình khác. Điều này phải đọc trong văn bản, đừng suy ra từ việc API vẫn trả lời.

Và trước khi chạy, viết sẵn quy tắc chọn. Ví dụ: "lấy lần chạy có điểm Lào cao nhất **trong số** những lần tiếng Thái không giảm quá 1 điểm". Áp vào bảng trên, lần một và lần hai bị loại, và lần thứ tư thắng lần thứ ba. Nếu viết quy tắc sau khi đã thấy số, bạn rất dễ viết ra đúng quy tắc chọn trúng lần chạy mình đã thích.

:::far Vì sao không cộng hai điểm lại cho gọn?
Quy tắc trên có dạng ràng buộc của [RM5](lesson:rm-multiobjective): làm một thứ tốt nhất có thể, miễn thứ kia không xuống dưới mức đã hẹn. Cộng hai điểm theo trọng số thì khác, cái hại có thể được "mua" lại. Lần một hơn lần bốn $0{,}4$ điểm Lào và kém $42{,}5$ điểm Thái, nên trọng số Lào phải lớn hơn trọng số Thái hơn $106$ lần thì lần một mới thắng. Nghe vô lý, nhưng ai chỉ nhìn cột Lào là đang đặt trọng số Thái bằng $0$.
:::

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
Q: Nhóm Together AI có cả teacher lẫn student, nhưng không để teacher chấm từng token student viết. Điều gì chặn cách làm ấy?
A) Student còn viết sai hệ chữ quá nhiều, chưa có gì để chấm
B) Chấm từng token chỉ dùng được khi bài có đáp án đúng sai
C) LoRA không học được từ tín hiệu cho riêng từng token
*D) Hai mô hình cắt cùng một câu thành những token khác nhau
>A) On-policy distillation sinh ra để chấm chính câu sai của student. Câu viết nhầm chữ Thái vẫn chấm được, nếu teacher đọc được đúng các token ấy.
>B) Bạn đang nghĩ tới RL với bộ chấm đáp án. Ở đây teacher cho xác suất của từng token, không cần biết đáp án đúng.
>C) LoRA chỉ quyết định phần tham số nào được cập nhật. Loss tính theo token hay theo câu thì nó đều học được.
E: Muốn chấm từng token, teacher phải cho xác suất trên đúng các token student đã viết. Hai bộ token khác nhau thì không có con số đó, nên nhóm quay về cách teacher viết, student học theo.
S: KD9.2

Q: Student từ 5,5 lên 44,3, teacher đạt 47,5. Tỉ lệ đóng khoảng cách là bao nhiêu?
A) 39%
*B) 92%
C) 93%
D) 82%
>A) 38,8 là số điểm tăng thêm, chưa phải tỉ lệ. Bạn còn phải chia nó cho cả quãng đường từ 5,5 tới 47,5.
>C) Đó là $44{,}3/47{,}5$, tỉ lệ so với teacher. Bạn chưa trừ điểm xuất phát 5,5 ở cả tử lẫn mẫu.
>D) Bạn đã trừ 5,5 ở tử nhưng quên trừ ở mẫu: $38{,}8/47{,}5\approx0{,}82$. Mẫu phải là quãng đường $47{,}5-5{,}5=42$.
E: $(44{,}3-5{,}5)/(47{,}5-5{,}5)=38{,}8/42\approx0{,}92$. Còn 93% là $44{,}3/47{,}5$, tỉ lệ so với teacher mà không trừ điểm xuất phát.
S: KD9.4

Q: Sau khi học 945 câu do người dịch, điểm tiếng Thái rơi từ 46,7 xuống 5,3. Mở các câu được yêu cầu dịch sang tiếng Thái ra, nhiều khả năng bạn thấy gì?
*A) Phần lớn câu được viết bằng chữ Lào
B) Chữ Thái vẫn đúng nhưng sai nhiều từ
C) Mô hình chuyển sang trả lời tiếng Anh
D) Câu dịch thường bị bỏ dở giữa chừng
>B) Chỉ sai từ thì nhiều ký tự vẫn trùng bản mẫu, chrF++ khó rơi gần 0 như vậy. Điểm 5,3 cho thấy gần như cả hệ chữ đã sai.
>C) Dữ liệu huấn luyện toàn câu tiếng Lào. Không có gì trong đó đẩy mô hình sang tiếng Anh.
>D) Không có dấu hiệu nào cho thấy câu bị cắt. Mô hình đã học một thói quen mới về việc viết bằng chữ gì.
E: Mô hình học "cứ được bảo dịch thì viết tiếng Lào". Trước đây hỏi Lào nó viết Thái, giờ hỏi Thái nó viết Lào: lỗi chỉ đổi chiều. Sai hệ chữ thì chrF++ gần như không đếm được ký tự trùng, nên điểm rơi về gần 0.
S: KD9.4

Q: Bộ lọc giữ câu có ít nhất 70% chữ cái thuộc hệ chữ Lào. Loại câu nào vẫn lọt qua và đi vào dữ liệu huấn luyện?
A) Câu Lào trộn tiếng Anh, chỉ có 35% chữ Lào
B) Câu dịch đúng nghĩa nhưng viết bằng chữ Thái
C) Câu tiếng Lào phiên âm bằng chữ cái Latin
*D) Câu viết toàn chữ Lào nhưng dịch sai nghĩa
>A) 35% thấp hơn ngưỡng 70%, nên câu này bị bỏ. Lab thử đúng ví dụ ấy.
>B) Chữ Thái không thuộc hệ chữ Lào, nên câu này chỉ đạt 0% và bị loại, dù nghĩa có đúng.
>C) Chữ Latin không phải chữ Lào. Đọc lên nghe như tiếng Lào nhưng câu vẫn đạt 0% và bị loại.
E: Bộ lọc chỉ đếm mặt chữ, nên một câu Lào trôi chảy mà dịch sai vẫn đạt 100%. Muốn bắt lỗi nghĩa phải có phép đo khác, như dịch ngược hoặc nhờ người đọc.
S: KD9.3

Q: Bạn phải viết sẵn quy tắc chọn mô hình trước khi chạy. Áp vào bảng bốn lần chạy, quy tắc nào chọn hợp lý nhất?
A) Lấy lần có điểm Lào cao nhất trên FLORES-200
B) Lấy lần đóng được nhiều khoảng cách tiếng Lào nhất
*C) Lấy lần Lào cao nhất, trong số lần Thái giảm tối đa 1 điểm
D) Lấy lần rẻ nhất, trong số lần Lào vượt 40 điểm
>A) Quy tắc này chọn lần chạy đầu, Lào 44,7, đúng lần làm tiếng Thái rơi xuống 5,3.
>B) Tỉ lệ đóng khoảng cách chỉ là điểm Lào đổi thang. Nó vẫn chọn lần chạy đầu và không nhìn tới tiếng Thái.
>D) Quy tắc này không nhìn tiếng Thái. Cả bốn lần đều vượt 40, nên lần làm hỏng tiếng Thái vẫn có thể thắng.
E: Lần một và lần hai làm tiếng Thái giảm quá 1 điểm nên bị loại. Trong hai lần còn lại, lần thứ tư có điểm Lào cao hơn. Điều quan trọng là mức sụt giảm chấp nhận được phải viết ra trước khi nhìn số.
S: KD9.7

Q: Student vốn đạt 40, teacher đạt 47,5. Huấn luyện xong student được 44. Câu nào đúng?
A) Đạt 93% điểm teacher, và cũng đóng 93% khoảng cách
*B) Đạt 93% điểm teacher, nhưng mới đóng 53% khoảng cách
C) Đạt 93% điểm teacher, nhưng mới đóng 8% khoảng cách
D) Đạt 53% điểm teacher, nhưng đã đóng 93% khoảng cách
>A) Hai tỉ lệ chỉ gần nhau khi student xuất phát gần 0. Ở đây nó xuất phát từ 40, quãng đường tới teacher chỉ còn 7,5 điểm.
>C) Bạn đã chia 4 điểm tăng cho 47,5. Mẫu phải là quãng đường còn thiếu lúc đầu, $47{,}5-40=7{,}5$.
>D) Bạn đã đảo hai tỉ lệ. $44/47{,}5$ là tỉ lệ so với teacher, còn $4/7{,}5$ mới là phần khoảng cách đã đóng.
E: $44/47{,}5\approx0{,}926$, còn $(44-40)/(47{,}5-40)=4/7{,}5\approx0{,}533$. Xuất phát càng cao, hai tỉ lệ càng cách xa nhau, nên báo cả hai kèm điểm xuất phát.
S: KD9.6
[[/]]
