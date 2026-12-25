@lesson learning-science-lab | LS | Learning Science for AI Researchers — Từ đọc hiểu đến năng lực truy hồi, chuyển giao và phản chứng
@sig meaning.h3.p.cards2.anim.conceptlab.h3.p.note.h3.p.h3.p.code.h3.p.h3.p.h3.p.anim.h3.p.h3.p.h3.cards2.h3.warn.h3.ol.h3.p.reflist.h3.p.p.h3.p.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.reflist.summary.quiz
@title
Khoa học về việc học: nhớ lâu, dùng được, và biết mình biết gì
@short
Khoa học về việc học
@lede
Hôm nay bạn đọc một bài báo và hiểu. Tuần sau bạn còn kể lại được không? Tháng sau, gặp một thuật toán lạ, bạn có tự suy ra được không? Đó là ba chuyện khác nhau, và mỗi chuyện cần một cách luyện riêng.
@studio
- Làm đúng ngay sau khi đọc, nhớ lại sau một tuần, và giải được bài lạ: vì sao đây là ba kết quả khác nhau? Chọn một kỹ năng bạn đang học và nói bạn sẽ đo cả ba thế nào.
- Tự tính ba điểm Brier $0{,}30$, $0{,}25$ và $0{,}41$ trong bài. Giải thích vì sao mức tự tin trung bình khớp với tỉ lệ đúng mà dự báo vẫn có thể tệ, và vì sao bốn câu thì chưa kết luận được gì nhiều.
- Thiết kế một vòng luyện cho causal mask: mục tiêu, đề bài, tiêu chí chấm, phản hồi và lần thử lại. Sau đó phác một nghiên cứu để đo xem cách luyện ấy có hiệu quả không, kể cả chuyện chia nhóm và người bỏ cuộc.
@body

[[0 meaning]]
.why Có nhiều lời khuyên về cách học, và một số đã được nghiên cứu kỹ. Bài này điểm qua những ý chính: tự nhớ lại, ôn giãn cách, ví dụ mẫu, phản hồi, học xen kẽ, vận dụng và tự đánh giá cho đúng. Bạn sẽ thấy chúng biến thành các phần trên trang web này ra sao. Thiết kế thì dựa trên nghiên cứu, còn hiệu quả của chính trang web thì chưa được thử nghiệm.
.learn
- Phân biệt làm được ngay, nhớ được lâu và vận dụng được vào bài mới, trên một nhiệm vụ cụ thể.
- Tăng hoặc giảm mức hướng dẫn theo điều bạn đã biết và lỗi bạn đang mắc; nhận ra lúc nào khó là có ích, lúc nào khó chỉ làm quá tải.
- Xếp lịch ôn giãn cách và xen kẽ, có phản hồi và có lần thử lại; tính được một phép kiểm tra độ tự tin nhỏ.
- Nối mục tiêu với bài làm và tiêu chí chấm, rồi viết đề cương một nghiên cứu về việc học mà không kết luận quá tay.
.pre HS, bài về giảng lại, dựng lại và vận dụng, nhất là phép tính KL trên hai hành động ở HS.7. Nếu chưa có nền RL, hãy dùng ví dụ trong F1 để thực hành trước.
.next Bài 1 là chỗ đầu tiên để thử những thói quen này. Về sau, F1, GRPO, KL, MOPD và MR15 đều có đủ chuỗi Preflight (thử trước khi đọc) → Pauses (dừng lại nghĩ) → Learning Studio (tự viết) → Delayed Review (ôn sau vài ngày).
[[/]]

Bài HS cho bạn các thói quen. Bài này hỏi tiếp: bằng chứng nào đứng sau chúng, và bằng chứng ấy cho phép ta tin tới đâu?

Phần lớn ví dụ lấy từ hai chủ đề. Một là KL, con số đo hai bảng xác suất lệch nhau bao nhiêu, mà bạn vừa tính ở HS.7. Hai là causal mask, quy tắc cấm mỗi token nhìn các token đứng sau nó; F6 sẽ dạy kỹ. Đề nào dùng tới thứ bạn chưa học thì cứ để dành, phần bàn về cách học vẫn đọc được bình thường.

## LS.1 | Đọc trôi chảy chưa có nghĩa là nhớ được

Có lẽ bạn từng gặp cảnh này: đọc một chứng minh thấy dòng nào cũng rõ, gấp sách lại thì không viết nổi dòng đầu tiên. Lúc đọc, trang sách làm hộ bạn phần khó nhất, tức là nhớ ra bước tiếp theo.

Vì thế ta cần tách ba kết quả: làm được **ngay khi đang học**, **nhớ được** sau một thời gian không nhìn nguồn, và **vận dụng được** khi tình huống hoặc giả định thay đổi. Kết quả thứ nhất tốt không bảo đảm hai kết quả sau. Đó cũng là lý do trang web không gắn nhãn "thành thạo" chỉ vì bạn tích đủ ô, viết dài, hay làm đúng quiz ngay sau khi đọc.

[[3 cards2]]
.cards
- Làm được ngay :: Kết quả trong lúc học hoặc ngay sau đó, có thể có trợ giúp. Nó cho biết bạn đang vướng ở đâu lúc này, chưa cho biết tuần sau bạn còn nhớ không.
- Nhớ được lâu :: Vài ngày sau, không nhìn nguồn, bạn cố nhớ lại khái niệm, cách ước lượng và các giả định, rồi nhận phản hồi khi sai.
- Vận dụng được :: Đổi lĩnh vực hoặc đổi giả định, so hai phương pháp gần nhau, đoán xem nó hỏng ở đâu rồi kiểm chứng.
[[/]]

[[4 anim]]
% scene=spacing id=anim-learning-science-lab-1
.lens Ba lịch ôn chạy trên cùng một mô hình quên đơn giản. Hãy để ý lần ôn sau làm đường cong thoải hơn lần trước ra sao.
[[/]]

[[5 conceptlab]]
% model=calibration id=learning-science-lab-lab-1
.lens Kéo mức tự tin và tỉ lệ làm đúng ra xa nhau rồi xem điểm Brier. Mục LS.21 sẽ tính tay đúng con số này, nên cứ thử đoán trước.
[[/]]

## LS.2 | Cố nhớ trước, rồi mới nhìn lại

Khi ôn bài, phản xạ tự nhiên là mở ra đọc lại. Nghiên cứu gợi ý một việc tốt hơn: thử nhớ ra trước. Roediger và Karpicke cho thấy việc tự nhớ lại có thể giúp nhớ lâu hơn so với chỉ học lại. Dunlosky và cộng sự, khi xem xét nhiều cách học, xếp **tự kiểm tra** và **học giãn cách** vào nhóm hữu dụng cao trong nhiều điều kiện.

Trang web làm theo ý đó. Trước mỗi bài có phần Preflight để bạn thử khi chưa thấy đáp án, cuối bài có câu hỏi nhớ lại, và vòng ôn sau bắt đầu bằng một trang giấy trắng rồi mới tới checklist. Nếu không nhớ ra, cứ mở phản hồi xem rồi thử lại lần nữa. Bỏ lửng mới là cách kém nhất.

:::note Nhớ lại không phải là đi thi
Nếu bạn mới bắt đầu và chưa có chút nền nào, một ví dụ có hướng dẫn sẽ tốt hơn là ngồi vật lộn vô vọng. Thử trả lời trước khi học có thể có ích, miễn là sau câu trả lời sai có phần đối chiếu chính xác.
:::

## LS.3 | Khi nào thì ôn lại?

Nhớ lại có ích, vậy nên đợi bao lâu? Cepeda và cộng sự tổng hợp 317 thí nghiệm về học giãn cách và thấy hiệu quả phụ thuộc vào hai thứ cùng lúc: khoảng cách giữa các buổi học, và thời điểm bạn cần nhớ. Ôn cho bài thi tuần sau và ôn để nhớ cả năm cần hai nhịp khác nhau.

Trang web dùng lịch gợi ý 1–3–7–14–30 ngày và tự chỉnh theo mức bạn tự chấm sau mỗi lần nhớ lại. Đây là một **kinh nghiệm tiện dùng**. Nó không phải lịch tối ưu cho mọi kỹ năng, và cũng không tính xác suất bạn đã thành thạo. Hãy coi nó như một lời nhắc vào lịch.

## LS.4 | Từ xem mẫu, tới điền chỗ trống, tới tự làm

Người mới học một dạng bài phải làm hai việc cùng lúc: tìm đường đi và hiểu từng bước. Một lời giải mẫu gánh giúp phần tìm đường. Khi bạn vững hơn, lời giải mẫu nên rút dần: xem trọn, rồi điền bước bị bỏ trống, rồi tự làm từ đầu. Renkl và Atkinson mô tả cách rút dần này, còn Kirschner, Sweller và Clark cảnh báo về việc để người mới tự bơi với quá ít hướng dẫn.

Vì vậy mỗi bài có ba chế độ: **Mới bắt đầu, Đã có nền tảng, Tự nghiên cứu**. Chế độ bạn chọn chỉ thay đổi lượng gợi ý, *không* xếp loại trình độ của bạn. Đổi qua lại lúc nào cũng được.

Bạn có thể thử ngay ba nấc ấy với KL ở lab dưới đây: một phép tính xem mẫu, hai trường hợp đặc biệt để tự điền, rồi một biến thể tự làm.

[[13 code]]
% code (giữ nguyên, rút gọn): categorical KL worksheet
.title KL có xác suất bằng 0: xem mẫu, điền chỗ trống, rồi tự làm
.prompt **Xem mẫu:** tính $\mathrm{KL}(S\,\|\,T)$ với $T=[0{,}7;\,0{,}3]$ và $S=[0{,}5;\,0{,}5]$.

**Điền chỗ trống:** trước khi mở lời giải, tự suy xem số hạng thứ $i$ bằng gì khi $S_i=0$, và khi $T_i=0$ mà $S_i$ vẫn dương.

**Tự làm:** đổi sang $S=[0{,}9;\,0{,}1]$, rồi đổi tiếp $T=[1;\,0]$. Đoán xem kết quả hữu hạn hay vô hạn và giải thích vì sao.
.explain Hai trường hợp mà mọi xác suất đều dương cho khoảng $0{,}087177$ và $0{,}116322$ nat. Khi $T=[1;\,0]$, student đặt $0{,}1$ vào chỗ teacher cho là không thể, nên KL vô hạn. Đảo chiều thì được $-\log 0{,}9\approx0{,}105361$, hoàn toàn hữu hạn. Đừng cộng một số epsilon nhỏ để che đi cái vô hạn ấy: nó đang báo cho bạn biết hai phân phối không khớp nhau. Đáp án đã lộ ở đây, nên lần ôn sau hãy đổi số và định trước mức trợ giúp được phép.
[[/]]

## LS.5 | Trộn các dạng bài để tập nhận ra dạng bài

Làm mười bài forward KL liền nhau, đến bài thứ ba bạn đã thôi không đọc kỹ đề nữa. Ngoài đời, chẳng ai ghi sẵn trên đề rằng phải dùng công thức nào. Học xen kẽ là trộn những dạng bài gần nhau để mỗi lần bạn phải tự hỏi "bài này thuộc loại nào?".

Các cặp dễ nhầm rất hợp để trộn. Forward và reverse KL là một cặp như thế: ở HS.7, cùng hai bảng xác suất mà đổi bên cho trọng số thì ra hai con số khác nhau. Một cặp nữa là tính chính xác trên toàn từ điển và ước lượng bằng vài token lấy mẫu. Muốn trộn có ích thì bạn cần biết sơ qua từng dạng, có dấu hiệu để phân biệt và có phản hồi. Trộn cũng không luôn thắng học theo khối; kết quả tùy loại bài, tùy mức giống nhau giữa lúc luyện và lúc kiểm tra, và tùy điều bạn đã biết.

## LS.6 | Bạn đang chép lại, hay đang nghĩ ra điều gì mới?

Hai người cùng viết đầy một trang giấy. Một người chép lại định nghĩa, người kia viết ra lý do bước hai theo sau bước một. Nhìn từ xa hai việc giống nhau. Khung ICAP của Chi và Wylie giúp gọi tên sự khác biệt, với bốn mức: thụ động (chỉ đọc hoặc nghe), chủ động (thao tác lên tài liệu), kiến tạo (tạo ra ý chưa có trong tài liệu) và tương tác (hai bên cùng xây ý trên lời của nhau).

Theo cách nhìn này, một ô ghi chú dài chưa chắc đã là kiến tạo, vì có thể bạn chỉ sao chép. Tự suy một công thức, tìm phản ví dụ hay viết ra dự đoán thì dễ sinh ra hiểu biết mới hơn. Tương tác còn đòi người kia phải đáp lại đúng điều bạn vừa nói. Dù vậy, khung này mô tả cách bạn tham gia. Lời giải đúng hay sai, bạn tiến bộ bao nhiêu, vẫn phải kiểm tra riêng.

## LS.7 | Thử, sai, rồi học từ cái sai

Có kiểu thất bại giúp bạn học, và có kiểu chỉ làm mất buổi tối. Kapur phân biệt hai loại ấy khi nói về "thất bại có ích". Kornell và cộng sự cũng thấy rằng cố nhớ mà không ra vẫn có thể giúp việc học ngay sau đó, *khi người học được cho xem đáp án*. Chi tiết in nghiêng là điều quan trọng: cái sai phải có phần sửa đi kèm.

Vì vậy trang web đi theo nhịp **dự đoán, thử làm, xem lời giải hoặc tiêu chí, rồi sửa lại**, thay vì ném người mới vào bài toán chưa biết cách giải. Ở các bài nâng cao, trước khi chạy code bạn sẽ được hỏi: gradient mang dấu gì, phép cắt có tác dụng không? Khi kết quả khác dự đoán, hãy dừng lại giải thích sự khác nhau ấy. Đó thường là chỗ bạn học được nhiều nhất.

[[20 anim]]
% scene=recall id=anim-learning-science-lab-2
[[/]]

## LS.8 | Phản hồi tốt chỉ ra sai ở đâu và làm gì tiếp

"Sai rồi, làm lại đi" là một phản hồi, nhưng không giúp được gì. Theo Hattie và Timperley, phản hồi hữu ích làm rõ ba điều: đích ở đâu, bạn đang ở đâu, bước tiếp theo là gì. Nó có thể nói về bài làm, về cách làm, hoặc về cách bạn tự điều chỉnh.

Phần Preflight và Checkpoint trên trang có các tiêu chí để bạn đối chiếu với nguồn, còn phần ôn tập có một bảng tiêu chí ngắn. Bạn là người chấm. Trang web **không có mô hình AI nào** đọc và chấm câu trả lời tự do, nên hãy chấm mình cho nghiêm.

## LS.9 | Tự tin 90% có nghĩa là đúng 90% không?

Không hẳn, và cách duy nhất để biết là ghi con số ấy ra rồi so với kết quả. Trước bài, viết mức tự tin rồi thử giải. Sau bài, tự chấm xem mình nhớ được bao nhiêu. Khi ôn, ghi kết quả nhớ lại *trước khi* mở checklist, vì mở ra rồi thì ai cũng thấy mình "vốn đã biết".

Số liệu tự báo cáo có thể lệch, nên đừng coi thanh trượt tự tin là thước đo kiến thức. Giá trị của nó nằm ở phần so sánh giữa điều bạn tin và điều xảy ra. Mục LS.21 sẽ biến phép so sánh này thành một con số.

## LS.10 | Cùng một chủ đề, ba cách luyện

Lấy một chủ đề bất kỳ, chẳng hạn KL. Người mới học và người đã nghiên cứu lâu đều có thể luyện nó, chỉ là theo những cách rất khác nhau. Bạn tìm mình ở thẻ nào?

[[26 cards2]]
.cards
- Mới học: hiểu và sửa :: Xem một lời giải mẫu, tìm bước sai trong một lời giải khác, rồi làm bài tương tự có một bước để trống.
- Đã có nền: phân biệt :: Dự đoán trước, tự dựng lại công thức, rồi làm một bộ đề trộn các phương pháp gần nhau.
- Nghiên cứu: vận dụng :: Đổi một giả định, tự thiết kế ablation, so chi phí tính toán và kiểu hỏng, trả lời mà không xem nguồn.
[[/]]

## LS.11 | Điều trang web này chưa chứng minh được

Mười mục vừa rồi dẫn khá nhiều nghiên cứu, nên rất dễ có cảm giác trang web này đã được chứng minh là hiệu quả. Cảm giác ấy sai: bằng chứng về một ý không tự chuyển sang mọi trang web dùng ý đó.

:::warn Bằng chứng dừng ở đâu
Các kết quả ở trên đến từ thí nghiệm với tài liệu, học sinh, sinh viên và bối cảnh khác nhau. Chưa có thử nghiệm ngẫu nhiên nào cho thấy chính trang MOPD này giúp người nghiên cứu học sâu hơn.

Lịch 1–3–7–14–30, mức hướng dẫn, cách chọn câu hỏi và bảng tiến độ là **giả thuyết thiết kế**, không phải "công thức của não bộ". Kỹ thuật Feynman và Synthetic Mastery là tên gọi cho cách thực hành, chưa phải phương pháp chuẩn hóa có thử nghiệm riêng.
:::

## LS.12 | Muốn biết bản này có tốt hơn bản v4, phải làm gì?

Hộp cảnh báo vừa rồi để lại một câu hỏi: muốn có bằng chứng thật thì phải làm gì? Đây là một bài tập nghiên cứu hay, vì chính bạn đang là người dùng. Lấy v4, bản trước của trang này, làm mốc so. Hỏi mọi người có thích không thì dễ, còn đo xem họ học được hơn không thì cần năm bước.

1. Nói rõ bạn nghiên cứu ai, họ đã biết gì, và cần giỏi việc gì. Chuẩn bị một bài kiểm tra trì hoãn chưa lộ đáp án, rồi chọn trước kết quả chính và khoảng thời gian chờ.
2. Chọn đơn vị để chia nhóm ngẫu nhiên, cách chia theo khối và đơn vị phân tích cho khớp nhau. Ghi lại việc hai nhóm có dùng lẫn bản của nhau không và họ dùng thật bao nhiêu. Nếu chia theo lớp thì mỗi lớp là một đơn vị, đừng đếm từng học viên như thể họ được chia độc lập.
3. Chốt quy ước so sánh: cùng thời gian học, hay cùng nội dung và lượng bài tập? Chọn theo câu hỏi bạn muốn trả lời. Tính trước cỡ mẫu hoặc độ chính xác cần có, thay vì cho rằng vài cặp chủ đề là đủ.
4. Viết tiêu chí chấm kèm bài mẫu. Nếu được, người chấm không biết bài thuộc nhóm nào. Ghi mức trợ giúp và thời gian, kiểm tra xem các người chấm có nhất quán không. Đừng lấy số chữ hay ô tự đánh dấu thay cho năng lực cần đo.
5. Phân tích theo nhóm đã được chia ban đầu, báo số người bỏ cuộc, dữ liệu thiếu và giả định khi xử lý chúng. Báo cả độ bất định, công sức bỏ ra và dấu hiệu quá tải. Nếu cả gói cải tiến có tác dụng, bạn vẫn chưa biết phần nào trong gói tạo ra nó.

## LS.13 | Chọn số đẹp để báo cáo cũng là một cách tự lừa mình

Bước 1 ở trên bắt bạn chọn *trước* kết quả chính. Lý do nằm ở đây. Giả sử bạn đo mười quiz, ba nhóm học viên, bốn thời điểm, rồi chỉ báo cáo chỗ tăng nhiều nhất trong $10\times3\times4=120$ ô. Dù cách học mới chẳng có tác dụng gì, thế nào cũng có một ô trông ấn tượng. Đây đúng là vấn đề khi người ta chọn những dòng benchmark đẹp nhất để khoe.

Cách phòng là chốt trước khi bắt đầu: kết quả chính, nhóm người học, bài vận dụng trì hoãn, cách chia nhóm và cách phân tích. Khi cần, giữ thông tin về cụm học viên và cụm bài, số người bỏ cuộc và số người hoàn thành. [SY2](lesson:sy-selection-validity) giải thích logic chung của việc chọn lọc, nhưng bạn vẫn phải tự xét tính hợp lệ cho thử nghiệm của mình.

Còn hai ngộ nhận nữa. Điểm quiz ngay sau khi học tăng chưa cho biết khả năng vận dụng về sau. Và trang web dựng lên không lỗi thì chỉ nói rằng code chạy, không nói gì về việc học.

[[33 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## LS.14 | Một buổi luyện mẫu bạn có thể làm tối nay

Chọn một mẩu nhỏ, như causal mask hoặc gradient của softmax. Đừng chọn cả chương. Tự viết lời giải đầu tiên, ghi mức tự tin bên cạnh. Bí thì chuyển sang chế độ có hướng dẫn. Sửa xong, ghi rõ lỗi thuộc loại nào: định nghĩa, giả định, đại số, trục hay cài đặt. Lần tự giải kế tiếp dùng số hoặc shape khác, để chắc rằng bạn không chỉ nhớ đáp số.

Cuối buổi, tự chấm năm mặt: hiểu cơ chế, suy công thức, viết code, chẩn đoán lỗi, vận dụng. Dùng thang ở LT.9 cho từng mặt, từ 0 là chưa có bằng chứng tới 3 là làm được cả biến thể, và đừng cộng lại. Có người viết code đúng nhờ nhìn mẫu, và cần một bài giải thích. Có người hiểu công thức, và cần một bài gỡ lỗi lấy trung bình. Hãy chọn bài luyện tiếp theo dựa vào lỗi vừa thấy, đừng dựa vào cảm giác đọc trôi.

## LS.15 | Vài hôm sau, thử đề này

Đây là một đề mẫu về causal mask, dành cho người đã học F6; nếu chưa, hãy đánh dấu và quay lại sau.

Batch 2, query có 2 head, mỗi head 4 chiều ($D_h=4$). Cache, nơi mô hình cất key và value của những token đã đọc để khỏi tính lại, đang giữ 5 token, giờ thêm 2 token mới. Bảng điểm attention có shape gì, và mỗi query mới được nhìn những key nào? Hãy tự làm trước khi đọc tiếp.

Bảng điểm có bốn trục: batch, head, query, key. Batch 2, 2 head, 2 query mới. Số key là $5+2=7$, vì key cũ trong cache vẫn được nhìn tới. Shape là $[2,2,2,7]$. Số chiều $D_h=4$ không xuất hiện, do mỗi cặp query và key đã nhân vô hướng thành một con số.

Hai query mới đứng ở vị trí tuyệt đối 5 và 6. Query 5 không được nhìn key 6, còn query 6 nhìn được các key từ 0 tới 6. Nếu bạn chỉ tạo một mask vuông $2\times2$ thì bạn đã quên 5 key cũ trong cache. Còn bao lâu thì nên thử lại đề này thì không có con số chuẩn cho mọi người.

Nếu bạn dùng AI, hãy lưu câu hỏi hoặc mô tả gợi ý đã nhận, để sau này đọc lại bài làm còn hiểu nó nói lên điều gì. Bạn có thể so bài vận dụng trước và sau theo cùng tiêu chí để theo dõi mình. Một buổi học của một người thì chưa nói được gì về hiệu quả của cả trang web; muốn biết điều đó phải làm nghiên cứu có đối chứng như ở LS.12.

## LS.16 | Đưa vào, sắp xếp, và lấy ra

Vì sao có những thứ bạn biết chắc là mình đã học mà vẫn không nhớ ra lúc cần? Thử hình dung việc học gồm ba việc. Chú ý và **ghi nhận** thì tạo ra dấu vết ban đầu. Nối với điều đã biết thì sắp xếp nó thành ý nghĩa. **Nhớ lại** là dùng một gợi ý nào đó để dựng kiến thức ấy lên. Đây là cách mô tả cho dễ nghĩ, không phải ba chiếc hộp riêng trong đầu.

Vậy không nhớ ra ngay chưa chắc là đã quên. Có thể gợi ý không khớp, có thể thiếu một mảnh nền, cũng có thể lúc đầu bạn đã hiểu nhầm. Để KL dễ được gọi ra, đừng chỉ cất một tấm ảnh chụp công thức. Hãy gắn nó với các sự kiện, hai bảng xác suất, câu hỏi "ai lấy kỳ vọng" và điều kiện về các xác suất bằng 0.

Rồi thử với hai loại gợi ý. Loại một cho bạn cái tên: "viết công thức KL". Loại hai chỉ cho tình huống: "student đặt xác suất vào nơi teacher cho là không thể, chuyện gì xảy ra?". Loại hai mới cho biết bạn có nhận ra lúc cần dùng KL hay không.

Khi đổi đề cũng có hai mức. Đổi tên biến hay con số là đổi bề mặt. Chuyển từ một đoạn đầu câu cố định sang phân phối của cả chuỗi là đổi cấu trúc, cần thêm kiến thức mới, và đừng mong nó tự đến.

## LS.17 | Nặng hay nhẹ còn tùy bạn đã biết gì

Đọc một phép suy tám bước trong khi còn phải nhớ từng ký hiệu nghĩa là gì, bạn sẽ lạc ở bước ba. Có vài cách bớt gánh: lập bảng ký hiệu, đặt định nghĩa ngay cạnh chỗ dùng, chia ví dụ thành các đích nhỏ, bỏ những chi tiết không phục vụ mục tiêu. Nhưng chia vụn mà không bao giờ ghép lại thì bạn cũng không thấy được cả lập luận. Xong các bước nhỏ, hãy dựng lại toàn bộ một lượt.

Ví dụ mẫu có ích cho người mới vì nó bày ra chiến lược và các bước để phân tích. Đừng chỉ đọc nó. Hãy giải thích lý do của một bước, điền một bước bị xóa, rồi làm bài tương tự.

Điều bất ngờ là sự giúp đỡ ấy có thể mất tác dụng. Kalyuga và cộng sự gọi hiện tượng này là **đảo chiều theo trình độ** (expertise reversal): cách hỗ trợ tốt cho người ít kinh nghiệm có thể thành thừa, thậm chí gây hại, với người đã có nền. "Có nền" ở đây tính theo từng loại bài. Một giáo sư xác suất vẫn có thể là người mới với causal mask.

Vậy khi nào nên bớt gợi ý? Hãy nhìn bài làm. Bạn tự làm đúng và giải thích được điều kiện qua vài biến thể thì thử bớt đi. Bạn cứ vấp ở một kiến thức nền thì thêm một bước mẫu cho đúng chỗ đó. Đây là quy tắc để điều chỉnh, chưa phải ngưỡng thành thạo đã được kiểm định. Các chế độ hướng dẫn trên trang cũng chỉ chọn lượng gợi ý, chúng không đo trí nhớ làm việc hay xếp bạn vào một "kiểu người học".

## LS.18 | Khó tới đâu thì có ích?

Tự nhớ khó hơn đọc lại, và cái khó ấy có thể giúp bạn học. Từ đó nhiều người suy ra rằng càng khó càng tốt. Nhưng ký hiệu lạ không ai giải thích cũng khó, đề đòi kiến thức bạn chưa học cũng khó, và những cái khó ấy chỉ gây nhiễu.

Dấu hiệu nên nhìn là bạn có *sửa được lỗi sau khi nhận phản hồi* không, chứ đừng đếm số giờ vật lộn. Có người nói phải làm đúng 70% thì mới là vừa sức; không có một tỉ lệ như vậy đúng cho mọi công thức, mọi bài gỡ lỗi và mọi người.

Không bắt đầu được thì mở định nghĩa hoặc một bước mẫu rồi thử tiếp. Trả lời sai thì ghi thêm một dòng: **vì sao đáp án sai lại hấp dẫn?** Chép lại đáp án đúng thường không gỡ được hiểu lầm bên dưới. Các nghiên cứu về việc cố nhớ mà không ra đều có phần học hoặc phản hồi theo sau, nên đừng suy ra rằng thất bại nào tự nó cũng tốt.

Điểm luyện tập giảm hay cảm giác khó chịu cũng chưa phải là bằng chứng đã học sâu hơn. Bài tổng quan của Soderstrom và Bjork nhấn mạnh rằng kết quả lúc đang luyện và việc học thật sự có thể tách rời nhau. Muốn kết luận, vẫn phải đo việc nhớ và vận dụng về sau.

## LS.19 | Giãn cách và xen kẽ là hai nút vặn khác nhau

Hai từ này hay đi cùng nhau nên dễ bị coi là một. Giãn cách quyết định **khi nào** bạn quay lại. Xen kẽ quyết định **thứ tự** các loại bài. Bạn có thể ôn giãn cách một loại bài duy nhất, hoặc trộn nhiều loại trong một buổi.

Một trình tự đáng thử: học từng phương pháp bằng ví dụ có hướng dẫn, sau đó làm một bộ đề trộn đã *xóa tên phương pháp*. Nếu đề ghi "hãy dùng forward KL", nó đã làm hộ bạn phần chọn. Một bộ đề trộn có thể gồm ba câu: teacher có xác suất 0 ở một token; tính gradient tại một đoạn đầu câu cố định; giải thích vì sao để student tự sinh câu thì gradient có thêm một số hạng. Phản hồi cần chỉ ra dấu hiệu nào làm ba câu khác nhau. Giữ độ khó vừa phải, để bạn biết mình đang tập phân biệt chứ không phải đang chịu mọi cái khó cùng lúc.

Pan và Rickard tổng hợp các nghiên cứu và thấy rằng việc tự nhớ lại giúp vận dụng tới đâu còn tùy bài kiểm tra giống bài luyện thế nào, cùng nhiều yếu tố khác. Thuộc flashcard vì thế không hứa hẹn bạn sẽ làm được mọi bài nghiên cứu.

Lịch 1–3–7–14–30 thuộc về nút giãn cách. Nó dựa trên mức bạn tự chấm và số vòng đã ôn. "Đến hạn" là một lời nhắc, không phải phép đo rằng bạn đã quên. "Chưa đến hạn" cũng không có nghĩa là bạn đã vững. Bạn cứ đổi lịch theo hạn chót, chất lượng nhớ lại và sức của mình, và ghi đó là điều chỉnh thực hành. Vài lần tự chấm thì chưa vẽ được đường quên của riêng bạn.

## LS.20 | Phản hồi chỉ xong khi bạn đã thử lại

Trở lại đề cache 5 token cộng 2 token mới. Bạn dùng mask vuông $2\times2$, và ai đó nói "sai mask". Câu ấy đúng mà chưa giúp gì. Một phản hồi dùng được có bốn phần: tiêu chí cần đạt, lỗi quan sát thấy, nguyên nhân, và một bài tiếp theo để xem lỗi đã sửa chưa. Ở đây tức là: có 7 key và hai query ở vị trí tuyệt đối 5 và 6; hãy đánh dấu key nào query 5 được nhìn; sửa code; rồi thử lại với độ dài cache và số query mới khác.

Trước khi có lần thử lại ấy, ta mới biết phản hồi đã được *gửi đi*. Bạn có dùng được nó hay không thì chưa biết.

Học cùng người khác cũng vậy. Hai người ngồi đọc chung, hoặc một người dán vào một đoạn AI viết dài, chưa phải là tương tác theo nghĩa của ICAP. Hãy chia vai: một người đưa phản ví dụ, người kia kiểm giả định, rồi cả hai sửa lời giải. Khung ICAP giúp thiết kế những hoạt động như thế, nhưng chỉ nhìn hình thức hoạt động thì chưa biết kiến thức tạo ra có đúng không.

## LS.21 | Chấm điểm cho sự tự tin

LS.9 khuyên bạn ghi mức tự tin ra rồi so với kết quả. Giờ ta biến phép so sánh ấy thành một con số. Trước khi làm một câu có tiêu chí đúng sai rõ ràng, hãy ghi $p$, xác suất mà bạn tin rằng **mình sẽ làm đúng câu này**, với mức trợ giúp đã định. Chấm xong, đặt $y=1$ nếu đạt, $y=0$ nếu chưa. Điểm Brier là trung bình của $(p-y)^2$ trên các câu. Càng nhỏ thì dự báo càng tốt. Lưu ý nó chấm *dự báo*, không chấm mức thành thạo.

Thử với bốn câu: $p=(0{,}8;\,0{,}8;\,0{,}6;\,0{,}6)$ và kết quả $y=(1;\,0;\,1;\,0)$. Bạn tự tin trung bình $0{,}7$ nhưng chỉ đúng $0{,}5$, tức là hơi quá tự tin. Điểm Brier bằng

$$\frac{0{,}04+0{,}64+0{,}16+0{,}36}{4}=0{,}30$$

Một người khác lười hơn, câu nào cũng ghi $0{,}5$. Người ấy được $0{,}25$, tốt hơn bạn, dù chẳng nói được câu nào dễ câu nào khó.

Người thứ ba ghi $p=(0{,}9;\,0{,}9;\,0{,}1;\,0{,}1)$. Tự tin trung bình $0{,}5$, tỉ lệ đúng cũng $0{,}5$, nhìn thì khớp tuyệt đối. Nhưng hai câu chắc chắn nhất chỉ đúng một nửa, hai câu tưởng sẽ sai cũng đúng một nửa. Điểm Brier là $0{,}41$, tệ nhất trong ba người. Quá tự tin ở nhóm này đã bù cho thiếu tự tin ở nhóm kia.

:::slow Vì sao ghi toàn $0{,}5$ lại thắng?
Xét riêng một nhóm hai câu, làm đúng một câu và sai một câu. Ghi $0{,}5$ cho cả hai thì mỗi câu bị phạt $0{,}25$, trung bình $0{,}25$. Ghi $0{,}9$ thì câu đúng chỉ bị phạt $0{,}01$, nhưng câu sai bị phạt $0{,}81$, trung bình $0{,}41$. Phép bình phương làm một lần sai lúc đang rất chắc tốn hơn nhiều so với phần lợi của lần đúng. Với nhóm chỉ đúng một nửa, con số tốt nhất để ghi chính là một nửa.
:::

Bài học là **chênh lệch trung bình bằng 0 chưa đủ** để nói một người tự đánh giá chuẩn. Ta cần xem riêng ba điều: tự tin có khớp tỉ lệ đúng trong từng nhóm không, có phân biệt được câu dễ với câu khó không, và điểm chung ra sao.

Khi tự làm, hãy ghi $p$ **trước** khi xem phản hồi, tách riêng theo loại bài và mức trợ giúp, và đừng chỉ chọn những câu mình tự tin. Nếu chấm có điểm lẻ như $0{,}5$, hãy quy định trước thế nào là "đạt" rồi mới đưa vào công thức, hoặc dùng một thang khác. Bốn câu ở đây chỉ để hiểu phép tính, chưa đủ để ước lượng độ tự tin ổn định của ai. Trang web cũng chưa thu kết quả đúng sai và chưa tự tính Brier từ câu trả lời của bạn; lab cuối bài tính trên dữ liệu giả định.

:::far Người ta cũng chấm mô hình theo cách này
Thay người làm bài bằng một mô hình thì phép tính vẫn y nguyên. [HF2](lesson:hf-reward) dùng Brier để so hai reward model cùng đúng $80\%$, một nói $0{,}8$, một nói $0{,}99$. [RM3](lesson:rm-uncertainty) gom các câu có cùng mức tự tin rồi đếm tỉ lệ đúng, như ta vừa làm với hai nhóm. [IT3](lesson:it-logloss) thay bình phương bằng log của xác suất. Hai cách chấm có chung một tính chất: muốn điểm kỳ vọng tốt nhất, bạn phải ghi đúng con số mình tin.
:::

## LS.22 | Bài kiểm tra có đo đúng thứ bạn muốn biết?

Muốn biết ai đó có gỡ được lỗi mask không, ta hỏi "KV viết tắt của gì?". Người ấy trả lời đúng, và ta hầu như chưa biết thêm gì về khả năng gỡ lỗi của họ.

Hội đồng Nghiên cứu Quốc gia Hoa Kỳ (National Research Council) mô tả việc đánh giá bằng ba góc phải khớp nhau: **năng lực** ta muốn hiểu, **bài làm** cho ta thấy điều gì đó, và **cách diễn giải** điều thấy được. Với năng lực gỡ lỗi mask, bài làm phải bắt người học chỉ ra lỗi, nói hậu quả, hoặc sửa một biến thể. Một câu trả lời dài và trôi chảy có khi phản ánh khả năng viết, hoặc sự trợ giúp, nhiều hơn là kỹ năng ta quan tâm. Reward model cũng mắc đúng chuyện này: B6 kể trường hợp bộ chấm hơi thích câu dài, thế là mô hình học cách viết lê thê.

Tiêu chí chấm nên mô tả bằng điều nhìn thấy được: đúng sự kiện và shape, đúng giả định, lập luận hợp lệ, xử lý được trường hợp biên. "Khá" hay "tốt" thì mỗi người hiểu một kiểu.

Có hai câu hỏi cần tách ra. Các người chấm có nhất quán không? Và thứ họ chấm có đúng là thứ cần đo không? Hai người đếm số chữ sẽ luôn đồng ý với nhau, mà số chữ vẫn không đo khả năng suy luận. Ngược lại, tiêu chí đúng mà chấm mỗi người một phách thì cần thêm bài mẫu và trao đổi về những ca khó. Phần tự kiểm tra trên trang này chưa được kiểm định như một thang đo tâm lý.

Các biến thể đã in lời giải trong HS và LS chỉ còn để luyện. Muốn kiểm tra, hãy dùng đề chưa lộ đáp án, giữ nguyên mục tiêu và tiêu chí, ghi thời gian và trợ giúp. Nhờ người khác đổi cấu trúc đề thường tốt hơn là đổi vài con chữ. Chỉ cẩn thận đừng để đề mới đòi một kiến thức hoàn toàn khác, rồi lại kết luận là quên bài cũ. Vài câu đa dạng cũng hơn nhiều câu cùng một khuôn, dù chúng vẫn chưa đại diện cho mọi năng lực.

## LS.23 | Đọc kết quả một nghiên cứu về việc học

Tưởng tượng bạn đọc được dòng này: "Những người học hết khóa làm bài tốt hơn 20%." Nghe thuyết phục, cho tới khi bạn hỏi: còn những người bỏ giữa chừng thì sao? Nếu bản mới làm người yếu nản và bỏ sớm, nhóm còn lại đương nhiên giỏi hơn, dù chẳng ai học được thêm gì. (Con số 20% là ví dụ ta đặt ra.)

Vì vậy phải chọn trước mình muốn đo hiệu quả nào. "Hiệu quả khi được trao quyền dùng bản v5" khác với "hiệu quả ở những người đã học xong hết". Chia nhóm ngẫu nhiên cho bạn một điểm xuất phát công bằng, nhưng không tự sửa được chuyện bỏ cuộc về sau. Báo cáo nên có: cách chia nhóm, mức dùng thật, số kết quả bị thiếu, thời gian học và giả định khi xử lý dữ liệu thiếu.

Hai quy ước "cùng thời gian học" và "cùng nội dung, cùng lượng bài tập" cũng có thể mâu thuẫn, vì cách học mới có thể tốn thời gian hơn cho cùng một nội dung. Hãy chọn theo câu hỏi, đừng hứa giữ cố định mọi thứ. Và nếu cả gói v5 cho kết quả tốt, bạn chưa thể quy công cho riêng việc ôn giãn cách, phản hồi hay gợi ý của AI; mỗi phần cần một thiết kế riêng.

Tất cả những điều này mới là kế hoạch, chưa có thí nghiệm nào đã chạy. [SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) giúp bạn đặt đúng câu hỏi về độ bất định và chọn lọc, còn kế hoạch phân tích thì phải viết riêng cho từng nghiên cứu.

[[56 code]]
% code (giữ nguyên, rút gọn): Brier on hypothetical forecasts
.title Chấm điểm sự tự tin trên bốn câu giả định
.prompt Trước khi mở code, hãy tính tay cho cả ba người dự báo ở LS.21: tự tin trung bình, tỉ lệ đúng, điểm Brier, và tỉ lệ đúng trong từng nhóm câu có cùng mức tự tin. Người nào trông khớp nhất nếu chỉ nhìn trung bình?
.explain Cùng một dãy kết quả, ba người được $0{,}30$, $0{,}25$ và $0{,}41$. Người thứ ba có chênh lệch trung bình bằng 0 mà điểm lại tệ nhất, vì hai nhóm lệch ngược chiều nhau. Đây là dữ liệu giả định để tập phép tính, không phải số liệu của học viên nào.
[[/]]

[[57 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[58 summary]]
.items
- Làm tốt lúc đang học và học được lâu dài là hai chuyện khác nhau. Gợi ý, kiến thức nền và loại bài quyết định bạn nên luyện và kiểm tra thế nào.
- Hướng dẫn, ôn giãn cách, xen kẽ và phản hồi chỉ trọn vẹn khi có lần thử lại. Không có độ khó hay lịch ôn nào tối ưu cho tất cả mọi người.
- Mức tự tin và điểm chấm chỉ có nghĩa theo đúng cách bạn định nghĩa chúng. Trung bình khớp nhau, viết dài hay tích đủ ô đều chưa cho biết bạn làm được gì.
- Muốn nói một cách học có hiệu quả thì cần đối chứng, kết quả đo đúng thứ cần đo, cách xử lý dữ liệu thiếu và độ bất định. Trang web này chưa có bằng chứng đó.
[[/]]

[[59 quiz]]
.qs
Q: Bạn vừa đọc xong bài KL và làm đúng hết quiz. Điều gì cho biết rõ hơn là bạn sẽ nhớ lâu?
A) Bạn đã cuộn tới cuối bài
*B) Một tuần sau, bạn giải lại được mà không xem nguồn
C) Bạn viết lại công thức 20 lần ngay trong buổi đó
D) Bạn đánh dấu tự tin 100%
E: Ngay sau khi đọc, cảm giác quen thuộc làm mọi thứ có vẻ dễ. Đợi một thời gian rồi làm lại không nhìn nguồn thì ảnh hưởng ấy bớt đi nhiều.

Q: Vì sao người mới không nên mở đầu mọi bài bằng một bài toán thật khó để "thất bại cho có ích"?
A) Vì bài khó luôn vô ích
*B) Vì họ dễ quá tải khi chưa có nền; cần ví dụ mẫu và phần sửa đi kèm
C) Vì chỉ có quiz mới đáng làm
D) Vì người mới không học được RL
E: Lợi ích của hướng dẫn và ví dụ mẫu tùy vào điều người học đã biết. Thất bại chỉ có ích khi sau đó có phần đối chiếu và sửa.

Q: Cặp nào hợp để học xen kẽ?
A) MOPD và kiểu chữ trên trang
*B) Reverse KL và forward KL
C) Mạng neural và menu điện thoại
D) Các màu giao diện
E: Xen kẽ giúp nhiều nhất khi hai dạng bài dễ nhầm với nhau và bạn phải tự nhận ra mình đang gặp dạng nào.

Q: Lịch ôn 1–3–7–14–30 ngày có phải lịch tối ưu cho mọi người và mọi kỹ năng không?
A) Có, nó đúng cho tất cả
*B) Không, nó là lịch gợi ý; khoảng giãn tốt còn tùy khi nào bạn cần nhớ
C) Có, nhưng chỉ với GRPO
D) Không, và cũng chẳng cần ôn giãn cách
E: Việc học giãn cách có bằng chứng mạnh. Nhưng một lịch cụ thể đúng cho tất cả thì không có.

Q: Muốn đo khả năng ghép kiến thức và vận dụng, cách nào đáng tin nhất?
A) Độ dài bài viết
B) Số lần mở trang web
*C) Một bài mới, làm sau một thời gian, có tiêu chí và người chấm độc lập
D) Số lần bấm nút hoàn thành
E: Bài mới và người chấm độc lập giúp ta không nhầm việc thao tác trên trang với năng lực thật.

Q: Ai nhắc "KL" thì bạn viết được công thức, nhưng gặp tình huống mới bạn lại không nhận ra cần KL. Nên luyện gì thêm?
*A) Các đề không nêu tên phương pháp, đổi cả cấu trúc, để tập nhận ra khi nào cần dùng
B) Chép lại các ký hiệu
C) Tăng mức tự tin
D) Đổi cách trình bày ghi chú
E: Nhớ theo tên và tự chọn khái niệm từ tình huống là hai khả năng khác nhau. Bạn đang có cái đầu và thiếu cái sau.

Q: Hiện tượng "đảo chiều theo trình độ" nhắc ta điều gì khi gọi ai đó là người mới hay người giỏi?
A) Cứ nhìn chức danh
*B) Nhìn vào điều họ đã biết về đúng loại bài ấy; mức hướng dẫn có thể phải đổi theo
C) Nhìn tuổi
D) Mọi người đều nên bỏ ví dụ mẫu
E: Gợi ý giúp người mới có thể thành thừa với người đã quen dạng bài. Một người giỏi ở lĩnh vực này vẫn có thể là người mới ở lĩnh vực khác.

Q: Tăng độ khó làm điểm luyện tập giảm. Điều đó có chứng tỏ bạn đang học sâu hơn không?
A) Có
B) Có, nếu bạn vật lộn đủ lâu
*C) Không, phải xem phản hồi, kiến thức nền và kết quả về sau
D) Có, nếu đề được xáo ngẫu nhiên
E: Có cái khó giúp học, có cái khó chỉ gây nhiễu. Nhìn điểm giảm thì chưa phân biệt được hai loại.

Q: Giãn cách và xen kẽ khác nhau ở đâu?
A) Chúng là một
B) Xen kẽ nghĩa là bỏ hết hướng dẫn
C) Giãn cách chỉ dành cho người giỏi
*D) Một bên là khi nào quay lại, một bên là trộn các loại bài theo thứ tự nào
E: Bạn có thể ôn giãn cách một loại bài, hoặc trộn nhiều loại trong cùng một buổi. Hai lựa chọn này độc lập với nhau.

Q: $p=(0{,}8;\,0{,}8;\,0{,}6;\,0{,}6)$ và $y=(1;\,0;\,1;\,0)$. Điểm Brier bằng bao nhiêu?
*A) $0{,}30$
B) $0{,}20$
C) $0{,}70$
D) $0{,}50$
E: $(0{,}04+0{,}64+0{,}16+0{,}36)/4=0{,}30$. Con số $0{,}70$ là tự tin trung bình, $0{,}50$ là tỉ lệ đúng, còn $0{,}20$ là chênh lệch giữa hai số ấy.

Q: Tự tin trung bình đúng bằng tỉ lệ làm đúng. Vậy đã kết luận được là tự đánh giá chuẩn chưa?
A) Rồi
*B) Chưa, quá tự tin ở nhóm này có thể bù cho thiếu tự tin ở nhóm kia
C) Rồi, nếu có đúng 4 câu
D) Rồi, nếu ghi bằng thanh trượt trên trang
E: Với $p=(0{,}9;\,0{,}9;\,0{,}1;\,0{,}1)$ và $y=(1;\,0;\,1;\,0)$, hai trung bình cùng bằng $0{,}5$. Nhưng nhóm nào cũng chỉ đúng một nửa, và điểm Brier là $0{,}41$.

Q: Hai người chấm luôn đồng ý với nhau về số chữ của bài viết. Vậy số chữ có đo được khả năng suy luận không?
A) Có
B) Có, chỉ cần thêm người chấm
*C) Không, chấm nhất quán khác với đo đúng thứ cần đo
D) Có, nếu người chấm không biết tên người viết
E: Đo rất nhất quán một thứ không liên quan thì vẫn là đo nhầm. Bài làm và tiêu chí phải bám vào năng lực bạn muốn biết.

Q: Một nghiên cứu chia nhóm ngẫu nhiên nhưng chỉ báo cáo những người học hết khóa. Nguy cơ lớn nhất là gì?
A) Không có nguy cơ nào, vì đã chia ngẫu nhiên
B) Kết quả tự động là tác dụng của việc ôn giãn cách
C) Mọi người bỏ cuộc đều giống nhau
*D) Người bỏ cuộc có thể khác nhau giữa hai nhóm, nên phần còn lại không còn so được
E: Chia ngẫu nhiên chỉ bảo đảm công bằng lúc xuất phát. Hiệu quả khi được trao quyền dùng và hiệu quả ở người học xong là hai câu hỏi khác nhau.
[[/]]
