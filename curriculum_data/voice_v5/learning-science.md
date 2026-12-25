@lesson learning-science | HS | Học để nghiên cứu: Feynman Technique → First Principles → Synthetic Mastery
@sig frameworkmap.meaning.h3.p.p.p.anim.conceptlab.h3.ol.h3.p.p.p.h3.ul.anim.h3.p.h3.reflist.h3.p.p.p.p.h3.p.p.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.reflist.summary.quiz
@title
Học để nghiên cứu: giảng lại, dựng lại, rồi vận dụng
@short
Giảng lại, dựng lại, vận dụng
@lede
Bạn đọc xong một bài, gật gù thấy hiểu. Hôm sau có người hỏi "vì sao lại thế?" và bạn ấp úng. Khoảng cách giữa hai lúc đó chính là thứ bài này giúp bạn thu hẹp.
@studio
- Giải thích KL cho một người bạn, bắt đầu từ các sự kiện và hai bảng xác suất trên chúng. Mời bạn ấy đưa ra một trường hợp biên. Chỗ nào bạn chưa trả lời chắc thì ghi lại để tra nguồn.
- Lập sổ khẳng định cho phép cắt trong PPO: định nghĩa là gì, giả định gì, hàm $\min$ chọn nhánh nào khi $A$ dương và khi $A$ âm, phản ví dụ nào bác bỏ cách hiểu sai, và kết luận dừng ở đâu.
- Viết một nhật ký học cho bài vừa rồi: đề bài, trợ giúp đã dùng, nguồn, lỗi và cách sửa. Để dành thêm một biến thể chưa mở đáp án cho lần ôn sau.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Trong mỗi bài của khóa học có một khung tên là Learning Studio, và đây là bài hướng dẫn dùng nó. Bạn sẽ gặp ba việc khó dần: nói lại cho người khác hiểu, tự dựng lại lập luận từ các giả định, và mang kiến thức sang một bài toán mới. Trang web không có thuật toán nào chấm được năng lực nghiên cứu, nên bạn sẽ học cách viết câu trả lời ra rồi tự đối chiếu.
.learn
- Tách ba điều hay bị gộp làm một: hiểu khái niệm, làm được phép tính, và biết khi nào nên dùng.
- Giải thích, dựng lại và phản biện một khẳng định bằng giả định và phản ví dụ, để không nhầm một ví dụ chạy đúng với một chứng minh.
- Giữ một nhật ký học ghi rõ nguồn, mức trợ giúp, và một bài vận dụng chưa xem đáp án.
.pre Không cần học gì trước. Các ví dụ mượn từ những bài phía sau: KL ở Chương 4, PPO ở R4, GRPO ở Chương 2. Lần đầu đọc, bạn chỉ cần theo cách làm; hãy quay lại đây mỗi khi chuyển sang một chủ đề mới.
.next LS, bài kế tiếp, mở các nghiên cứu đứng sau những thói quen này. F1–F8, GRPO, OPD, MOPD và MR1–MR15 đều có một Learning Studio riêng để bạn thực hành ngay.
[[/]]

Bài này không dạy thuật toán nào. Nó nói về cách bạn học mọi thuật toán khác trong khóa. Để có cái mà tập, ta mượn trước ba ví dụ của các chương sau: KL, thước đo độ lệch giữa hai bảng xác suất, cùng PPO và GRPO, hai cách cập nhật policy trong học tăng cường.

Nếu bạn chưa gặp ba cái tên ấy, lần đọc này hãy theo dõi **cách làm**: lúc nào gấp sách lại, lúc nào viết giả định ra, lúc nào đổi con số. Phép tính nào chưa theo kịp thì đánh dấu lại. Học tới các chương ấy rồi quay về đây, bạn sẽ tự làm trọn được từng ví dụ.

## HS.1 | Ba cái tên hay, và mỗi cái đáng tin tới đâu

Tên bài có ba việc: giảng lại, dựng lại, vận dụng. Mỗi việc gắn với một cái tên bạn hay gặp trên mạng, và ba cái tên ấy có bằng chứng đứng sau nhiều ít rất khác nhau.

**Kỹ thuật Feynman** là tên người ta hay gọi cho một việc rất giản dị: giải thích một ý khó bằng lời đơn giản, để ý xem mình vướng ở đâu, quay lại nguồn, rồi giải thích lại. Quy trình "4 bước" mang tên này chưa có thử nghiệm ngẫu nhiên nào của riêng nó. Bằng chứng nằm ở những thành phần gần gũi với nó hơn: **tự giải thích, học bằng cách dạy lại, và tự nhớ lại** không nhìn sách.

**Suy luận từ nguyên lý gốc** (first principles) là đi từ định nghĩa, các ràng buộc và càng ít giả định càng tốt, thay vì dựa vào một phép so sánh hay vào danh tiếng của bài báo. Khi nghiên cứu AI, thói quen này buộc bạn nói rõ: phân phối nào, tối ưu cái gì, ước lượng bằng cách nào, xấp xỉ ở đâu, tốn bao nhiêu tính toán, và kết luận áp dụng tới đâu. Đây là một **kinh nghiệm về phương pháp**. Cũng chưa ai kiểm chứng nó như một cách học riêng.

**Synthetic Mastery** thì do chính trang web này đặt ra, bạn sẽ không tìm thấy nó như một thuật ngữ chuẩn. Ta dùng nó để gọi một chu trình: lấy kiến thức A và B, ghép thành một lập luận mới C, đưa ra dự đoán, rồi thử bằng ví dụ mới, code, phản ví dụ hoặc ablation. Kết quả trái dự đoán thì sửa C.

[[6 anim]]
% scene=recall id=anim-learning-science-1
.lens Bước đầu tiên của kỹ thuật Feynman là gấp trang sách lại. Hãy để ý lỗ hổng hiện ra ở chỗ nào, vì đó là chỗ đáng đọc lại nhất.
[[/]]

[[7 conceptlab]]
% model=calibration id=learning-science-lab-1
.lens "Mình hiểu rồi" là một dự đoán, và dự đoán thì kiểm tra được. Hãy chỉnh mức tự tin lệch khỏi tỉ lệ làm đúng rồi xem điểm Brier xấu đi bao nhiêu.
[[/]]

## HS.2 | Năm bước để dùng ngay hôm nay

Nếu chỉ kịp mang một thứ ra khỏi bài này, hãy mang năm bước dưới đây. Chúng áp dụng được cho gần như mọi bài trong khóa.

1. **Nhớ lại.** Đóng phần lý thuyết, giải thích cho một người ngoài ngành tưởng tượng. Đến chỗ bí, viết thẳng ra: "mình không giải thích được…".
2. **Dựng lại.** Liệt kê định nghĩa, giả định và ràng buộc, rồi tự viết lại công thức. Ghi rõ chỗ nào là xấp xỉ, chỗ nào gây thiên lệch, khi nào thì công thức hết dùng được.
3. **Vận dụng.** Nối bài này với một bài khác, đổi ít nhất một giả định và đoán xem kết quả thay đổi ra sao.
4. **Kiểm chứng.** Tìm một phản ví dụ, chạy một phép thử số, hoặc mở bài báo gốc ra so. Có bằng chứng trong tay rồi hãy đánh dấu là xong.
5. **Nhớ lại lần nữa.** Sau 1–3 ngày, giải thích lại mà không xem ghi chú, rồi sửa những gì đã quên hoặc hiểu nhầm.

## HS.3 | Tập thử: từ GRPO tới OPD tới phần thưởng tập thể

Ta thử năm bước ấy trên ba phương pháp mà bản đồ LT đã nhắc tên: GRPO, OPD và RLCR. Bước đầu, nói bằng lời thường:

"GRPO học bằng cách so các câu trả lời của cùng một câu hỏi với nhau. OPD nhờ một teacher chấm từng token mà student vừa viết ra. RLCR lấy kết quả của cả nhóm agent để tăng hoặc giảm xác suất hành vi của từng thành viên."

Ba câu này đủ để bắt đầu một cuộc nói chuyện, nhưng chưa đủ để viết code. Bước dựng lại đòi ta xuống tới công thức. Gọi $\pi_\theta(y)$ là xác suất để mô hình với tham số $\theta$ viết ra câu trả lời $y$, và $R(y)$ là phần thưởng của câu ấy. Ta muốn biết nên đổi $\theta$ theo hướng nào để phần thưởng trung bình tăng. Giả sử hàm phần thưởng $R(y)$ cố định, và policy đủ đều đặn để được phép đổi chỗ đạo hàm với kỳ vọng. Khi đó

$$\nabla_\theta\,\mathbb{E}[R(y)]=\mathbb{E}\big[R(y)\,\nabla_\theta\log\pi_\theta(y)\big]$$

với kỳ vọng lấy theo chính policy hiện tại. Đọc bằng lời: câu nào được thưởng cao thì tăng log-xác suất của nó lên, thưởng càng cao tăng càng mạnh. R3 dựng công thức này từng bước.

Người ta thường trừ khỏi $R(y)$ một con số gọi là baseline, chẳng hạn điểm trung bình, để ước lượng bớt dao động. Phép trừ ấy không làm lệch gradient, với một điều kiện: baseline không phụ thuộc vào hành động vừa lấy mẫu, **khi đã biết đúng những thông tin mà agent có lúc quyết định**. Nói rằng baseline "do một agent khác tính ra" thì chưa đủ để có điều kiện này. Còn chuyện baseline có thật sự làm giảm phương sai hay không lại tùy cách chọn nó.

Trong thực tế, dữ liệu có thể đến từ một policy cũ, và người ta còn thêm phép cắt hoặc thống kê theo nhóm. Lúc ấy đẳng thức trên không còn mô tả đúng thứ bạn đang tính, và bạn phải đọc kỹ mục tiêu thay thế được dùng. R3, R4 và RF2 đi vào phần này.

Bước cuối là ghép kiến thức. Ba agent lo toán, tìm kiếm và code cùng nhận một phần thưởng chung. Có nên cho riêng agent tìm kiếm một teacher để distill không? Hãy dự đoán bốn thứ trước khi làm: độ đúng, tiền hỏi teacher, thời gian hoàn thành và dấu hiệu gian lận phần thưởng. Sau đó so với RLCR thuần ở cùng lượng tính toán. Có dự đoán viết sẵn, bạn mới biết mình đã sai ở đâu.

## HS.4 | Khi nào chính các thói quen này làm hại bạn?

Cách học nào cũng có mặt trái, và mặt trái thường lộ ra đúng lúc bạn thấy tự tin nhất.

- Lời giải thích càng gọn càng dễ đánh rơi điều kiện. Hãy bắt mình nêu ít nhất một ngoại lệ hoặc giới hạn.
- Suy luận chặt chẽ từ một giả định không thực tế vẫn cho kết luận sai. Phép suy phải được dữ liệu và bằng chứng bên ngoài kiểm tra lại.
- Ghép nhiều ý hay có thể ra một thiết kế đẹp mà không có gì để so. Luôn thêm baseline, một giả thuyết "không có tác dụng", và một kết quả sẽ khiến bạn từ bỏ ý tưởng.
- Đánh dấu hoàn thành chỉ là tự báo cáo. Hãy kết hợp quiz, code có test, bài vận dụng và việc nhớ lại sau vài ngày.

[[16 anim]]
% scene=spacing id=anim-learning-science-2
[[/]]

## HS.5 | Dùng Learning Studio thế nào, và ghi chú của bạn nằm ở đâu

Trong mỗi bài, **Learning Studio** nằm ngay trước quiz với ba ô, mỗi ô một câu hỏi riêng. Hãy tự viết trước, sau đó mới mở checklist và nguồn để sửa. Không cần viết dài, chỉ cần đúng.

Có một chuyện kỹ thuật nên biết kẻo mất công. Ghi chú trong Studio và nhật ký ôn tập được lưu trong **localStorage của trình duyệt bạn đang dùng**. Đổi máy, đổi địa chỉ trang hoặc xóa dữ liệu trình duyệt thì có thể bạn không còn thấy chúng. Tiến độ và quiz có thể đồng bộ khi có máy chủ và tài khoản, nhưng ghi chú thì không đi theo. Muốn giữ lâu, hãy bấm nút xuất JSON để có một bản sao.

## HS.6 | Các nghiên cứu đứng sau bài này

Danh sách dưới đây gồm cả hướng dẫn thực hành lẫn nghiên cứu. Khi mở một nguồn, hãy để ý nó thử trên ai, với loại bài nào.

[[20 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## HS.7 | Một vòng học trọn vẹn, chỉ với hai con số

Năm bước ở HS.2 mới là một danh sách, mà lời khuyên chung chung thì dễ quên. Từ đây tới cuối bài ta làm thật: mục này đi trọn một vòng trên một ví dụ nhỏ, HS.11 đào sâu việc giảng lại, HS.12 và HS.13 việc dựng lại, HS.14 việc vận dụng.

Ví dụ là KL, con số đo một bảng xác suất lệch khỏi bảng kia bao nhiêu. Có hai hành động. Student chọn chúng với xác suất $S=[0{,}9;\,0{,}1]$, teacher với $T=[0{,}5;\,0{,}5]$. KL có hai chiều, tùy bảng nào đứng trước; chiều student đứng trước gọi là reverse KL.

Khoan mở công thức. Hãy trả lời bằng lời: khi tính reverse KL, **mô hình nào đang lấy kỳ vọng**, tức là xác suất của ai được dùng làm trọng số? Nếu bạn ngập ngừng, chỗ thiếu là ý nghĩa của phân phối trong tổng. Thuộc lòng hai cái tên forward và reverse cũng không giúp được. Đây là một mẩu kiến thức đủ nhỏ để sửa xong trong một buổi.

Giờ tự dựng lại. Reverse KL lấy trọng số từ student:

$$\mathrm{KL}(S\,\|\,T)=0{,}9\log\frac{0{,}9}{0{,}5}+0{,}1\log\frac{0{,}1}{0{,}5}=0{,}368064\text{ nat}$$

:::slow Con số ấy ghép lại từ đâu?
Tách phép tính làm hai bước. Bước một, tính log của tỉ số cho từng hành động: $\log(0{,}9/0{,}5)\approx0{,}588$ và $\log(0{,}1/0{,}5)\approx-1{,}609$. Bước hai, lấy trung bình hai số ấy, trong đó hành động nào student hay chọn thì được tính nặng hơn: $0{,}9\times0{,}588\approx0{,}529$ và $0{,}1\times(-1{,}609)\approx-0{,}161$. Cộng lại được $0{,}368$. "Lấy kỳ vọng theo student" nghĩa là vậy: student là bên cho trọng số ở bước hai.
:::

Đổi chiều, trọng số đến từ teacher, và tỉ số bên trong log cũng lật lại:

$$\mathrm{KL}(T\,\|\,S)=0{,}5\log\frac{0{,}5}{0{,}9}+0{,}5\log\frac{0{,}5}{0{,}1}=0{,}510826\text{ nat}$$

Kiểm tra lại bằng NumPy, rồi giải thích vì sao cả hai đều bằng 0 khi $S=T$. Nếu code cho ra đúng hai số mà bạn vẫn chưa nói được ai lấy kỳ vọng thì vòng này chưa xong.

Bước tiếp theo là cố ý phá một giả định. Cho teacher xác suất 0 ở hành động thứ hai, trong khi student vẫn đặt $0{,}1$ vào đó. Theo định nghĩa, reverse KL thành vô hạn. Đừng để code lặng lẽ biến $\log 0$ thành một số hữu hạn nào đó.

Khi chuyển từ hai hành động sang cả một câu do student viết ra, bài toán còn khó thêm: ta phải hỏi student hay đi vào những đoạn đầu câu nào, và gradient được ước lượng ra sao. Vì vậy phép tính nhỏ ở trên đúng không có nghĩa là mọi cách cài đặt OPD đều cho cùng một gradient.

Vài ngày sau, làm lại từ đầu với số mới, $S=[0{,}7;\,0{,}3]$. Ghi bước nào quên, bước nào nhầm, rồi sửa theo nguồn. Thứ bạn cần có trong tay là một lời giải tự làm, giả định đúng, phép tính kiểm tra được. Nếu bí, hãy quay lại đúng khái niệm bị nhầm, đừng đọc lại cả chương từ đầu.

:::far Câu hỏi "ai cho trọng số" còn theo bạn dài
Ở F1 nó mang tên importance sampling: mẫu rút từ phân phối này mà muốn tính trung bình theo phân phối kia thì phải nhân thêm một tỉ số. Ở [Chương 4](lesson:kl) nó tách forward KL khỏi reverse KL. Tới OPD nó thành câu "ai viết đoạn đầu câu": cùng một câu hai token, đổi người viết tiền tố từ teacher sang student là tổng KL ra một con số khác, như mục 4.18 tính.
:::

## HS.8 | Nhờ AI làm trợ giảng mà không giao luôn việc học cho nó

Có một trợ lý trả lời được gần như mọi câu hỏi thì rất tiện, và cũng rất dễ trôi: bạn đọc lời giải, thấy hợp lý, rồi sang bài khác. Một vòng học có ích hơn đi thế này. Tự thử một câu hỏi cụ thể. Bí thì chỉ xin gợi ý cho bước đang bí, rồi tự viết tiếp. Xong thì đối chiếu với nguồn hoặc một phép kiểm tra độc lập. Cuối cùng đóng trợ lý lại, tự giải thích và làm một biến thể.

Hãy ghi câu nào tự giải, câu nào có gợi ý, câu nào đã xem hết đáp án. Ghi như vậy để biết bước nào cần luyện thêm, không phải để thi xem ai ít dùng công cụ hơn.

Bạn có thể tập phản biện bằng một câu cố ý sai về PPO. Trong PPO, ratio là xác suất mới của một hành động chia cho xác suất cũ, và hàm mục tiêu kẹp ratio ấy vào một khoảng quanh 1 trước khi dùng. Câu sai là: "Phép cắt của PPO bảo đảm mọi ratio sau cập nhật đều nằm trong $[0{,}8;\,1{,}2]$". Hãy đưa ra một phản ví dụ, chẳng hạn một ratio thật vẫn bằng $1{,}3$, rồi nói phép cắt tác động lên hàm mục tiêu và gradient ở trường hợp nào. Đọc xong R4, đóng tài liệu và thử trường hợp ratio $0{,}7$ với $A$ âm, trong đó $A$ là advantage: hành động ấy tốt hơn hay kém hơn mức trung bình. Nếu bạn chỉ lặp lại được câu "cắt không phải là ràng buộc cứng" mà không tính nổi $\min$ và gradient, hãy quay lại làm phép tính.

Với code do AI viết, hãy yêu cầu nó giải thích shape, phụ thuộc và giả định ở từng dòng, rồi tự tìm một đầu vào làm code sai. AI nói "đã kiểm tra" không giống với việc có kết quả chạy trước mắt; chưa chạy thì cứ ghi là chưa chạy. Cẩn thận cả khi lời giải và bộ kiểm tra mắc cùng một lỗi: chúng sẽ khớp nhau, và vẫn sai.

## HS.9 | Đổi một giả định rồi xem cái gì đổ

Ở HS.7 ta đã phá một giả định, khi cho teacher xác suất 0 ở hành động thứ hai, và KL lập tức thành vô hạn. Mục này biến việc ấy thành thói quen: muốn biết mình hiểu một định lý tới đâu, hãy thử rút bớt một viên gạch của nó. Trước hết tự giải một ví dụ không nhìn nguồn. Sau đó đổi đúng một giả định: tập các sự kiện có xác suất dương, mask, policy đã sinh dữ liệu, cách hỏi teacher, hoặc mẫu số của phép trung bình. Viết rõ khẳng định nào mất điều kiện, và đưa một phản ví dụ. Rồi đối chiếu với nguồn hoặc với một phép suy độc lập, đừng chấm mình đúng chỉ vì lời giải nghe xuôi tai.

[Chương 11](lesson:summary) cho bạn một ví dụ để tập, với chứng nhận về khoảng cách giữa phần thưởng và KL. [SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) tập cho bạn phân biệt bốn thứ dễ trộn vào nhau: một ví dụ toán nhỏ, điều nguồn nói, một phép đo thăm dò, và một phép đo để xác nhận.

Lần ôn sau, hãy dùng một biến thể chưa thấy thay vì những con số vừa xem. Đây là lựa chọn trong cách thiết kế khóa học; hiệu quả của nó trên chính trang web này chưa được đo.

## HS.10 | Biết gì, làm được gì, dùng khi nào?

"Tuần này mình sẽ học hết OPD" nghe quyết tâm, nhưng tới cuối tuần bạn không có cách nào biết mình đã học hết chưa. Hãy tách mục tiêu thành ba câu hỏi:

- **Khái niệm.** KL là gì, kỳ vọng lấy theo phân phối nào?
- **Thao tác.** Bạn có tự tính được một ví dụ và viết code xử lý đúng các xác suất bằng 0 không?
- **Điều kiện.** Khi nào công thức dùng được, khi nào giả định của nó bị phá?

Ba câu này giúp ta sắp xếp bài luyện, chứ không phải ba ngăn tách rời trong đầu. Điều cần nhớ là thuộc một định nghĩa chưa bảo đảm làm được hai việc còn lại.

Giờ viết lại mục tiêu thành một sản phẩm nhỏ: "Từ hai bảng xác suất, tự viết KL đúng chiều, xử lý một trường hợp teacher có xác suất 0, và giải thích vì sao loss tại một đoạn đầu câu cố định khác với gradient của cả chuỗi." Bạn sẽ biết ngay mình đã làm được hay chưa.

Hãy chuẩn bị đề và tiêu chí trước khi đọc lời giải, và chọn đề đúng với việc bạn muốn giỏi. Muốn giỏi gỡ lỗi trainer thì cần bài về shape, mask hoặc cách lấy trung bình; một quiz hỏi tên thuật toán không cho thấy điều đó. [LS](lesson:learning-science-lab) nói kỹ hơn về cách nối mục tiêu, bài làm và cách đọc kết quả.

## HS.11 | Lời giải thích tốt thì phải đoán trước được điều gì đó

"Reverse KL tránh những vùng teacher không ủng hộ." Câu này nghe ổn, và nhiều người dừng ở đó. Hãy hỏi thêm một câu: "không ủng hộ" là xác suất nhỏ, hay bằng 0?

Trong $\mathrm{KL}(S\,\|\,T)$, mỗi log của tỉ số được nhân với trọng số $S_i$, không phải $T_i$. Nếu $T_i=0$ và $S_i>0$, divergence vô hạn. Nếu $S_i=0$, số hạng ấy bằng 0 theo quy ước. Một lời giải thích bỏ mất hai trường hợp này vẫn nghe gọn gàng, cho tới khi nó biến thành code sai.

Vậy tự giải thích là trả lời **vì sao bước này theo sau bước kia**. Đọc to các ký hiệu lên thì chưa phải. Cách thử đơn giản là nhờ người nghe hỏi một trường hợp biên rồi tự giải. Người nghe có thể là AI, miễn bạn nhớ rằng câu "bạn giải thích rất đúng" của nó không thay được định nghĩa, phép suy và nguồn.

Phân tích tổng hợp của Bisra và cộng sự xem xét các câu hỏi gợi ý tự giải thích trong nhiều thiết lập khác nhau. Nó không kiểm định mọi biến thể mang tên Feynman, và cũng không nói gì về riêng trang web này.

## HS.12 | Lập sổ khẳng định thay vì bắt đầu từ con số 0

Suy luận từ nguyên lý gốc không đòi bạn phát minh lại đại số tuyến tính trước mỗi bài. Việc cần làm nhẹ hơn nhiều: với từng dòng trong một lập luận, ghi rõ nó thuộc loại nào. Nó là **định nghĩa**, **giả định**, **kết quả suy ra**, **xấp xỉ**, hay **kết quả đo**?

Lấy KL làm ví dụ. $\mathrm{KL}(S\,\|\,T)=\sum_i S_i\log(S_i/T_i)$ là định nghĩa, trên các bảng xác suất hữu hạn với quy ước ở mục trước. "Teacher cho mọi token xác suất dương" là giả định, và nó sai ngay khi có ai đó che cứng vài token. "Student làm bài tốt hơn trên đề chưa thấy" là kết quả đo. Không phép biến đổi nào ở dòng đầu, dù đẹp tới đâu, đưa bạn thẳng tới dòng cuối.

Bạn được dùng các định lý đã học, chỉ cần nêu điều kiện và nguồn. Bước nào chưa kiểm được thì đánh dấu là còn nợ.

Cuốn sổ này cũng cho thấy một sự bất đối xứng. Một phản ví dụ thỏa điều kiện là đủ để bác bỏ câu "luôn luôn đúng". Còn một ví dụ chạy đúng thì chỉ xác nhận chính nó. [RF1](lesson:rf-moving-objectives) có một trường hợp thú vị: hai biểu thức cho cùng một giá trị, nhưng gradient khác nhau vì chỗ đặt `detach` khác nhau.

## HS.13 | Mổ xẻ một câu sai về PPO

Quay lại câu cố ý sai ở HS.8 và làm cho tới nơi tới chốn: "Vì $\epsilon=0{,}2$ nên sau cập nhật, ratio của policy luôn nằm trong $[0{,}8;\,1{,}2]$."

Nhắc lại ký hiệu: $r$ là ratio, $A$ là advantage. Với mỗi token, PPO muốn làm lớn đại lượng $\min\big(rA,\ \operatorname{clip}(r)\,A\big)$, trong đó $\operatorname{clip}$ kẹp $r$ vào khoảng $[1-\epsilon;\,1+\epsilon]$, ở đây là $[0{,}8;\,1{,}2]$. Ta xét hai trường hợp.

**Trường hợp $A=+1$, $r=1{,}3$.** Hàm mục tiêu lấy $\min(1{,}3;\,1{,}2)=1{,}2$. Nhánh được chọn là hằng số, nên phần đóng góp này phẳng: với $A$ và xác suất cũ cố định, token này thôi không đẩy $r$ lên nữa. Nhưng không có gì kéo $r$ từ $1{,}3$ về $1{,}2$ cả. Các token khác, bộ tham số dùng chung và trạng thái của optimizer vẫn có thể làm ratio này đổi tiếp.

**Trường hợp $A=-1$, $r=0{,}7$.** Phép kẹp đưa $r$ từ $0{,}7$ lên $0{,}8$, nên hai nhánh là $-0{,}7$ và $-0{,}8$, và $\min(-0{,}7;\,-0{,}8)=-0{,}8$. Nhánh cắt lại được chọn, lần này vì $r$ nằm *dưới* khoảng cho phép. Nếu chỉ nhớ "ratio lớn quá thì bị cắt", bạn sẽ đọc sai trường hợp này.

Còn một trường hợp bạn đã gặp: $A$ âm với $r=1{,}3$ là câu RL trong sáu câu chẩn đoán ở LT.8. Ở đó nhánh không cắt được chọn, nên gradient vẫn còn và kéo ratio xuống.

Thứ nên giữ lại sau bài tập là một bảng các trường hợp theo dấu của $A$, các giả định của hàm mục tiêu, và một câu giải thích vì sao phép cắt không phải là ràng buộc cứng lên policy. Bạn vừa xem đáp án rồi, nên từ giờ những con số này chỉ còn để **luyện tập**. Lần tới muốn thử sức thật, hãy chọn số khác hoặc nhờ ai đó ra đề. [R4](lesson:rl-ppo) và [RF2](lesson:rf-collective-credit) nối tiếp sang cách ước lượng và cách chia công.

## HS.14 | Nối các ý lại, bằng những mũi tên có tên

Viết "KL–PPO–GRPO–MOPD" lên giấy rồi vẽ đường nối thì chưa nói được điều gì. Một bản đồ khái niệm có ích khi mỗi mũi tên mang một động từ: nguồn trạng thái **quyết định** mô hình hay ghé những đoạn nào; cách chuẩn hóa trên tập token được giữ **ảnh hưởng** tới gradient tại chỗ; optimizer **biến** gradient thành bước đi của tham số.

Với mỗi mũi tên, hãy viết một ví dụ đúng và một tình huống khiến nó không còn đúng. Việc này có thể cho bạn một hiểu biết mới với riêng mình, dù chưa phải là đóng góp mới cho ngành.

Muốn đi tới chỗ nghiên cứu, hãy biến ý ghép được thành một giả thuyết có thể sai. Chẳng hạn: "Mở rộng tập token được giữ theo cả student sẽ giúp bắt chước đúng hơn ở các token quyết định, trong ngân sách đã chọn." Rồi tách ba câu hỏi riêng: trên ví dụ nhỏ tính chính xác được thì sao, code có làm đúng điều đã viết không, và trên đề chưa thấy thì kết quả ra sao.

Bạn cũng cần một baseline gần nhất, cùng một đơn vị ngân sách, và một mức sụt giảm không chấp nhận được, ví dụ recall giảm quá ngưỡng định trước. [MR10](lesson:mr10) có sẵn một thẻ đề xuất để điền. Nhiều khi chỉ điền thẻ thôi bạn đã thấy giả thuyết thiếu cái để so, hoặc thiếu kết quả nào có thể bác bỏ nó, trước khi tốn một giờ GPU nào.

## HS.15 | Có AI giúp thì ghi rõ là giúp tới đâu

HS.8 nói về cách dùng AI trong lúc học. Mục này nói về lúc ghi lại kết quả. Câu "mình làm được bài này" có thể mang ba nghĩa: tự làm không công cụ, làm được khi có gợi ý hoặc tài liệu, và hoàn thành cùng AI. Cả ba đều có ích, tùy mục tiêu. Nếu bạn muốn tự chẩn đoán được lỗi, phần AI viết hộ chưa cho biết gì về khả năng ấy. Nếu bạn muốn nghiên cứu giỏi khi có công cụ, hãy chấm cả cách bạn kiểm giả định, nguồn, code và quyết định nhận hay bỏ kết quả của AI.

Bastani và cộng sự đã nghiên cứu việc học toán trung học với GPT-4. Họ tách kết quả lúc luyện tập có trợ giúp khỏi kết quả sau đó khi không còn trợ giúp, và thấy cách thiết kế trợ giảng có ảnh hưởng trong thiết lập ấy. Bài học cho ta là hai kết quả đó cần được đo riêng. Nghiên cứu này không cho phép kết luận rằng mọi trợ giảng AI, hay mọi người học RL, đều giống như vậy. Quy trình "tự thử, xin gợi ý nhỏ, giải tiếp, kiểm nguồn, thử biến thể không trợ giúp" mà ta dùng ở đây cũng mới là một đề xuất, chưa được thử nghiệm riêng.

Khi AI dẫn một định lý hoặc một bài báo, hãy kiểm ba điều: bài báo có tồn tại không, có đúng phiên bản và đúng mục không, và đoạn ấy có thật sự nói như vậy không. Hai AI đồng ý với nhau có thể chỉ là cùng lặp một lỗi. Phần nào chưa kiểm thì ghi là chưa kiểm, dù lời giải đọc rất mạch lạc.

## HS.16 | Lên kế hoạch, theo dõi, rồi sửa đúng chỗ

Trước một buổi học, chọn một mục tiêu, một kiến thức cần nhớ lại, và một bài đủ nhỏ để thấy trọn lập luận. Trong lúc làm, hễ mắc thì gọi tên chỗ mắc: không biết định nghĩa, nhầm giả định, sai đại số, sai trục hoặc mask, hay chưa biết chọn phương pháp nào?

Gọi được tên lỗi thì cách sửa hiện ra. Quên ký hiệu thì lập bảng ký hiệu. Sai đại số thì làm lại phép tính. Không biết chọn thì đặt hai phương pháp cạnh nhau mà so. Mắc một lần không có nghĩa là bạn "không hợp với RL"; nó chỉ cho biết hôm nay cần sửa bước nào.

Một nhật ký học tối thiểu gồm: mã bài, câu trả lời trước khi xem phản hồi, mức tự tin, loại trợ giúp, lỗi và nguồn dùng để sửa, câu trả lời đã sửa, kết quả khi thử lại sau vài ngày. Nhớ để dành một biến thể chưa mở đáp án.

EEF (Education Endowment Foundation, một tổ chức ở Anh tổng hợp bằng chứng về giáo dục) khuyến nghị việc lập kế hoạch, theo dõi và đánh giá gắn liền với bài học của từng môn, trong bối cảnh trường phổ thông. Dạng nhật ký ở trên là bản khóa học phỏng theo cho người học AI, không phải một lịch tối ưu đã được xác nhận. Bạn cũng không cần làm hết mọi vòng trong một buổi: đọc một mục, áp dụng ngay vào một ví dụ, thế là đủ cho hôm nay.

[[46 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[47 summary]]
.items
- Chọn sản phẩm trước khi học. Hiểu khái niệm, làm được phép tính và biết khi nào dùng cần ba loại bằng chứng khác nhau.
- Một lời giải thích tốt nêu được giả định, dự đoán được điều gì đó và chịu được trường hợp biên. Suy luận hay đến mấy vẫn cần dữ liệu kiểm tra.
- Ghi lại nguồn, mức trợ giúp và lỗi đã sửa. Câu đã xem đáp án chỉ còn để luyện; muốn thử sức thật thì cần một biến thể mới.
[[/]]

[[48 quiz]]
.qs
Q: "Synthetic Mastery" trong khóa học này là gì?
A) Một hiệu ứng nhận thức đã được kiểm định dưới đúng tên đó
*B) Tên trang web tự đặt cho chu trình ghép kiến thức, dự đoán rồi kiểm chứng
C) Một thuật toán policy gradient mới
D) Trạng thái tự có được khi nối hai khái niệm với nhau
E: Trang web đặt ra tên này để gọi một quy trình, dựa trên nhiều nhánh nghiên cứu khác nhau. Chưa có thực nghiệm nào kiểm định riêng cho đúng cái tên ấy.

Q: Bạn đang giảng lại một công thức và chợt nhận ra mình không nói được vì sao nó đúng. Nên làm gì?
A) Lặp lại lời giảng cho tới khi thật trôi chảy
*B) Ghi rõ chỗ vướng, tìm lại nguồn rồi giảng lại
C) Bỏ công thức khỏi lời giảng
D) Đánh dấu hoàn thành rồi quay lại sau
E: Tự giải thích có ích chính vì nó làm lộ chỗ vướng. Nói trơn tru hơn mà không sửa chỗ ấy thì lỗ hổng vẫn còn nguyên.

Q: Bạn suy ra được công thức của một phương pháp mới từ nguyên lý gốc. Vậy đã đủ để nói nó tốt hơn chưa?
A) Đủ, vì suy luận toán học không thể sai
*B) Chưa, còn phải kiểm tra giả định, cách ước lượng, đối chứng thực nghiệm và phản ví dụ
C) Chỉ đủ nếu chạy trên GPU lớn
D) Đủ, nếu công thức có trong một bài báo nổi tiếng
E: Kết quả toán đúng trong phạm vi giả định của nó. Hiệu quả thực tế còn tùy phân phối dữ liệu, optimizer và cách đánh giá.

Q: Cách nào cho bằng chứng đáng tin nhất rằng bạn vận dụng được kiến thức?
A) Đếm số chữ trong ghi chú
B) Nhìn thanh tiến độ
*C) Sau vài ngày, giải một bài mới theo tiêu chí định trước, có ghi mức trợ giúp
D) Bấm nút đã hiểu
E: Bằng chứng phải khớp với điều bạn muốn biết. Bài mới với tiêu chí rõ ràng nói được nhiều hơn số chữ hay dấu tích, dù một bài cũng chưa đại diện cho mọi năng lực.

Q: Mục tiêu của bạn là "gỡ được lỗi lấy trung bình trong trainer". Nên quan sát điều gì?
A) Bạn nhớ được tên của loss
B) Bạn đọc tới cuối bài
*C) Bạn tự tìm, sửa một lỗi và giải thích được mẫu số
D) Bạn viết ghi chú dài
E: Bài kiểm tra phải bắt bạn làm đúng việc mình muốn giỏi. Nhận ra tên loss là một kỹ năng khác.

Q: Một ví dụ chạy đúng có chứng minh được câu "luôn luôn đúng" không?
A) Có, nếu code ngắn gọn
B) Có, nếu ví dụ lấy từ chính bài báo
C) Có, nếu ra đúng từng chữ số
*D) Không, nó chỉ xác nhận đúng trường hợp ấy
E: Muốn nói "luôn luôn" cần một lập luận chung kèm giả định. Ngược lại, chỉ một phản ví dụ thỏa điều kiện là đủ để bác bỏ.

Q: PPO với $A=-1$, $r=0{,}7$, $\epsilon=0{,}2$. Phần đóng góp sau khi lấy $\min$ bằng bao nhiêu?
*A) $-0{,}8$
B) $-0{,}7$
C) $+0{,}8$
D) $0$
E: Ratio bị cắt lên $0{,}8$, nên $\min(rA,\operatorname{clip}(r)A)=\min(-0{,}7;\,-0{,}8)=-0{,}8$. Phép cắt chỉ sửa hàm mục tiêu, ratio thật vẫn là $0{,}7$.

Q: AI viết cả lời giải lẫn bộ kiểm tra theo cùng một cách nghĩ, và hai bên khớp nhau. Bạn kết luận gì?
A) Lời giải đúng trong mọi trường hợp
*B) Chưa có kiểm tra độc lập, hai bên có thể cùng mắc một lỗi
C) Đã tái lập được bài báo
D) Bạn đã học được điều mới
E: Khớp nhau vẫn có ích, nó loại được lỗi gõ nhầm. Nhưng khi cả hai cùng xuất phát từ một công thức sai, chúng khớp nhau mà vẫn sai.

Q: Một bài tập đã in sẵn đáp án trong HS hoặc LS thì nên dùng để làm gì?
A) Làm bài kiểm tra cuối, giữ nguyên đề
B) Làm chứng nhận thành thạo
*C) Để luyện tập, còn kiểm tra thì dùng biến thể mới
D) Làm bằng chứng rằng trang web hiệu quả
E: Đã thấy đáp án thì lần sau giải đúng có thể chỉ vì nhớ. Biến thể mới mới cho biết bạn có tự suy ra được không.

Q: Khi tự theo dõi, bạn phát hiện mình hay quên điều kiện "teacher có xác suất dương". Bước tiếp theo hợp lý là gì?
A) Kết luận mình không hợp với RL
B) Viết ghi chú dài hơn ở mọi bài
C) Bỏ hết hướng dẫn để tự xoay xở
*D) Học lại đúng điều kiện đó, rồi thử lại một trường hợp có xác suất 0
E: Một lỗi cụ thể thì có một cách sửa cụ thể. Một lần sai không nói gì về khả năng lâu dài của bạn.
[[/]]
