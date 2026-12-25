@lesson g7-capstone | D5 | Capstone: Nghiên cứu độc lập & Nguyên lý xuyên suốt
@sig meaning.p.h3.cards2.anim.conceptlab.h3.ol.note.analogy.h3.ol.h3.p.h3.ul.h3.p.summary.reflist.h3.p.p.p.h3.p.p.p.h3.p.p.quiz
@title
Capstone: tự làm nghiên cứu, bắt đầu từ một câu hỏi nhỏ
@short
Capstone: tự làm nghiên cứu
@lede
Bạn có một ý tưởng, một server tám GPU và không ai giao đề bài. Làm sao để vài tuần sau bạn biết ý tưởng ấy đúng hay sai, thay vì chỉ có một đống log?
@studio
- Chọn một kiểu hỏng cụ thể của một phương pháp trong khóa. Giải thích cho một người bạn vì sao một thí nghiệm thật nhỏ cũng đủ để kiểm tra nó.
- Với project bạn định làm, viết ra baseline, các ablation, ngân sách tính toán và nguồn gốc dữ liệu, trước khi chạy dòng lệnh đầu tiên.
- Viết một câu kết luận không nói quá điều bạn đo được. Kèm theo đó là một cách giải thích khác cho cùng kết quả, và cách để người khác chạy lại.
@body

[[0 meaning]]
.why Bài cuối của chương không dạy thêm thuật toán nào. Nó giúp bạn dùng những gì đã học để **tự làm nghiên cứu**: đặt câu hỏi đúng, thiết kế thí nghiệm nhỏ mà chặt, đo cho đúng và đọc bài báo với con mắt phản biện. Một server 8 GPU B300 đủ để bạn tự kiểm chứng hầu hết ý tưởng ở quy mô vài tỉ tham số, miễn là dùng nó có phương pháp.
.learn
- Đi trọn một vòng nghiên cứu, từ câu hỏi tới kết luận có kiểm soát.
- Ước lượng tính toán và bộ nhớ cho một thí nghiệm trên 8 GPU B300 trước khi bấm chạy.
- Dùng một danh sách câu hỏi để soi bài báo của người khác và soi chính kết quả của mình.
- Nối những nguyên lý lặp lại trong khóa học với các câu hỏi còn bỏ ngỏ.
.pre A2.3 (so sánh có kiểm soát), F1.7 (sai số của một con số accuracy), S1 (ước lượng tính toán và bộ nhớ). Các bài khác bạn sẽ gặp lại rải rác.
.next Bài 11 (chọn phương pháp theo phản hồi đang có), SY1 và SY2 (biên giữ kỹ năng và may rủi khi lựa chọn), MR10 (một đồ án đi từ lỗi tới bài báo).
[[/]]

Theo bảy giai đoạn của lộ trình LT, bạn đã đi từ toán và Transformer, qua RL, Offline RL và World Models, tới post-training, agent rồi Diffusion LLM. Kỹ thuật cụ thể sẽ còn thay đổi nhanh. Thứ ở lại lâu hơn là vài nguyên lý cứ xuất hiện dưới những cái tên khác nhau. Ta bắt đầu từ chúng, vì ý tưởng nghiên cứu hay nảy ra ở đúng chỗ này: một nguyên lý đã có tác dụng ở nơi này, còn ở nơi kia chưa ai thử.

## D5.1 | Bốn nguyên lý cứ gặp đi gặp lại

Với mỗi ô dưới đây, hãy đọc tiêu đề rồi thử tự nhớ một bài đã học trước khi đọc tiếp. Kể được một ví dụ không có trong ô là dấu hiệu bạn đã nắm nguyên lý, chứ không còn nhớ riêng một kỹ thuật.

[[3 cards2]]
.cards
- Dồn tín hiệu vào chỗ quan trọng :: Các token ngã rẽ có entropy cao (A3), advantage ở những bài vừa sức (A1), MuZero chỉ học những gì ảnh hưởng tới giá trị (W3). Cả ba đều tập trung học thứ quyết định kết quả và bỏ qua phần thừa.
- Ràng buộc đúng chỗ thì khám phá tốt hơn :: Từ "bẫy linh hoạt" tới JustGRPO (D4), chọn bài ở rìa khả năng (A1), LayerNorm chặn Q phân kỳ (O5). Thêm một chút cấu trúc đúng chỗ lại giúp mô hình học được nhiều hơn.
- Nhìn vào bản chất :: Vùng phủ của dữ liệu khác với mật độ (ODPR, O6), tương đương về giá trị khác với vẽ lại từng pixel (W3), đúng vật lý khác với video đẹp (W6). Vẻ ngoài giống nhau chưa chắc đã dùng được như nhau.
- So sánh công bằng :: Cùng ngân sách token và lượt gọi công cụ (A6), chỉ đổi một yếu tố (A2), ước lượng pass@k không thiên lệch (C1). Kết luận chỉ đáng tin khi lượng tính toán và điều kiện đã được khóa lại.
[[/]]

[[4 anim]]
% scene=question id=anim-g7-capstone-1
.lens Xem một điều tò mò mơ hồ được gọt dần thành một câu có thể sai, trước khi có dòng code đầu tiên.
[[/]]

[[5 conceptlab]]
% model=evidence id=g7-capstone-lab-1
.lens Kéo ba thanh: mức cải thiện ước lượng, sai số chuẩn và biên chấp nhận. Tìm một thiết lập mà bạn "chưa thấy khác biệt" nhưng cũng chưa thể nói "không kém hơn".
[[/]]

## D5.2 | Năm thói quen khi làm một mình

Có ý tưởng rồi thì chỗ nguy hiểm nhất là chính bạn. Bạn muốn nó đúng, và khi làm một mình thì không ai chặn bạn lại lúc bạn tự lừa mình. Năm thói quen dưới đây làm thay việc đó.

1. **Tái lập một baseline nhỏ trước khi phát minh.** Chạy lại một kết quả đã biết. Nếu con số không khớp, bạn vừa tìm ra lỗi trong hạ tầng của mình, và tìm ra nó bây giờ rẻ hơn nhiều so với sau này.
2. **Mỗi lần chỉ đổi một thứ**, giữ mọi thứ khác cố định. Đổi hai thứ cùng lúc mà kết quả tốt lên thì bạn không biết nhờ thứ nào.
3. **Khóa điều kiện so sánh:** tổng số rollout, số bước optimizer, điểm khởi tạo, dữ liệu và ngân sách đánh giá (A2, A6).
4. **Báo cáo cơ chế bên cạnh accuracy:** vẽ histogram của đại lượng bạn can thiệp vào (ở A3 là entropy từng token), xem mỗi nhóm phân vị đóng góp bao nhiêu gradient, đọc và ghi chú các ví dụ sai (A3, A6).
5. **Giữ baseline trung thực:** trước khi nói "tốt hơn", luôn so với một cách đơn giản có cùng chi phí, như best-of-k (sinh $k$ câu rồi lấy câu tốt nhất) hoặc chọn đề đều nhau.

:::note Lĩnh vực này đang chuyển động rất nhanh
Nhiều tài liệu ở giai đoạn 7 (LLaDA, Flexibility Trap, Dream, Block Diffusion) mới ra đời và còn đang thay đổi. Khi cần dẫn một kết quả, hãy mở nguồn gốc: bản arXiv, trang dự án, mã nguồn. Bản tóm tắt của người khác dễ sai hoặc đã cũ, kể cả khi nó viết rất hay.
:::

:::analogy Một dòng nước có bờ
Nước không có bờ thì tràn ra khắp nơi, có bờ thì chảy được xa. Nhiều bài trong khóa có cùng dáng ấy: buộc mô hình đối mặt với chỗ khó, dồn tín hiệu vào vài token, khóa điều kiện khi so sánh. Với nghiên cứu của bạn, đôi bờ là một câu hỏi hẹp, nhờ nó mà công sức không tràn đi khắp nơi.
:::

## D5.3 | Từ câu hỏi tới kết luận trong sáu bước

Thói quen nói về cách giữ mình trung thực, còn chưa nói sáng thứ hai thì làm gì. Đây là một vòng gọn mà bạn có thể đi hết trong thời gian ngắn, rồi lặp lại với câu hỏi sắc hơn.

1. **Đặt câu hỏi hẹp và kiểm chứng được.** "Thêm X có nâng trần hiệu năng không, hay chỉ đi nhanh hơn?" (Bài U6) là câu hỏi tốt. "Làm RL tốt hơn" thì không ai trả lời được.
2. **Tìm thí nghiệm nhỏ nhất trả lời được câu hỏi ấy.** Mô hình nhỏ, dữ liệu nhỏ, nhưng cơ chế cần kiểm tra phải còn nguyên, giống các mô phỏng trong khóa học.
3. **So sánh có kiểm soát:** cố định lượng tính toán, chỉ đổi một yếu tố, chạy nhiều seed (Bài A2.3).
4. **Đo cho đúng:** dùng ước lượng không thiên lệch, như cách tính pass@k ở Bài C1.5, kèm khoảng tin cậy (Bài F1.7), và kiểm tra dữ liệu có bị nhiễm không, tức đề kiểm tra có lọt vào dữ liệu huấn luyện không (Bài U5).
5. **Làm ablation:** bỏ từng thành phần để biết phần nào thật sự tạo ra hiệu quả.
6. **Đi tìm phản ví dụ:** chủ động thử trên họ mô hình khác, dữ liệu khác. Câu chuyện Spurious Rewards (Bài U5) cho thấy bỏ qua bước này thì dễ nhầm thế nào.

## D5.4 | Có vừa tám GPU không? Tính trước khi chạy

Bước 2 bảo tìm thí nghiệm nhỏ nhất. Nhỏ tới đâu thì vừa máy là câu trả lời được trên giấy, và một thí nghiệm hết bộ nhớ sau ba giờ xếp hàng là chuyện rất dễ tránh. Gọi $N$ là số tham số, $D$ là số token. Theo S1, lượng tính toán ước lượng bằng $6ND$, với hệ số 6 gồm 2 cho chiều đi và 4 cho chiều về. Bộ nhớ cho trạng thái mô hình khi huấn luyện toàn phần ước lượng bằng $16N$ byte: trọng số, gradient, bản sao fp32 và hai moment của Adam cộng lại là 16 byte cho mỗi tham số.

Thử với mô hình 7–8B, tức 7 đến 8 tỉ tham số. Một tỉ tham số nhân 16 byte là 16 GB, nên $16\times7=112$ và $16\times8=128$, tức khoảng 112–128 GB cho trạng thái. Với mô hình 70B, con số lên tới khoảng 1,1 TB. Chia đều bằng FSDP (mỗi GPU giữ một phần tham số, P4) cho 8 GPU, mỗi GPU giữ khoảng 140 GB.

B300 có 288 GB mỗi GPU, nên nhìn qua thì 70B vừa thoải mái. Khoan kết luận: con số trên chưa tính activation, bộ đệm all-gather và truyền thông, cùng các vùng nhớ tạm. Hãy chạy thử một bước và đo đỉnh bộ nhớ (Bài P4). Nếu dùng GRPO với vLLM nằm chung GPU, bạn còn phải chừa chỗ cho KV cache của phần sinh rollout (Bài FW3).

Về thời gian, RL thường tốn nhiều cho việc **sinh rollout** hơn là cho bước cập nhật. Hãy đo riêng từng pha rồi mới quyết định tối ưu chỗ nào (Bài P3).

## D5.5 | Sáu câu hỏi khi đọc, và khi viết, một bài báo

Kế hoạch của bạn gần như chắc chắn dựa trên bài báo của ai đó, nên phải biết bài ấy chắc tới đâu. Danh sách này dùng được cho cả hai phía. Khi đọc, nó giúp bạn thấy chỗ yếu. Khi viết, nó là những câu người phản biện sẽ hỏi bạn.

- Phép so sánh có cố định lượng tính toán không? Baseline có được chỉnh cẩn thận như phương pháp mới không?
- Có bao nhiêu seed, có khoảng tin cậy không, và khác biệt có lớn hơn sai số không?
- Kết quả lặp lại trên nhiều họ mô hình, hay chỉ trên một họ?
- Chi tiết nào cần để tái lập mà không được công bố, như $\alpha$ (hệ số trộn hai tín hiệu) của MiMo ở Bài 7.7?
- Phương pháp này nâng trần, hay chỉ đi tới trần cũ nhanh hơn?
- Lời giải thích *vì sao* nó hiệu quả đã được kiểm chứng riêng chưa, hay còn là giả thuyết, như cuộc tranh luận về GSPO ở Bài U2?

## D5.6 | Nộp gì để người khác tin được bạn?

Giờ đổi vai: người khác cầm sáu câu hỏi ấy đọc bài của bạn. Config và log cho họ biết bạn đã chạy gì. Chúng chưa cho biết bạn đã *chọn* ra kết quả ấy như thế nào. Vì vậy hãy nộp thêm hai thứ: một thẻ khẳng định và một sổ ghi quá trình lựa chọn.

Thẻ khẳng định trả lời các câu: so với ai, trên quần thể nào, đo bằng đơn vị gì, cải thiện bao nhiêu thì đáng kể, kỹ năng cũ được phép giảm tối đa bao nhiêu, và độ bất định tính theo đơn vị nào (prompt, hay lần huấn luyện). Sổ lựa chọn ghi bạn đã thử bao nhiêu phương án, chọn theo quy tắc nào, và hiểu các lần chạy hỏng hoặc bỏ dở ra sao.

Lý do rất cụ thể. Một seed thắng, hay một checkpoint được chọn vì điểm cao, không cho biết cả quy trình huấn luyện thường cho kết quả thế nào. Chi phí tìm kiếm cũng phải kể mọi lần thử, mọi teacher và mọi lượt đánh giá đã dùng để chọn, chứ không riêng lần chạy cuối. [SY1](lesson:sy-retention-evidence) và [SY2](lesson:sy-selection-validity) có những ví dụ nhỏ để bạn tập lập luận này trước khi có GPU.

Nếu sản phẩm mới dừng ở phần đại số hoặc đọc mã nguồn, cứ ghi đúng như vậy. Đừng bịa ra kết quả mô hình chỉ để điền cho đầy mẫu báo cáo. Cuối cùng, thêm vào capstone một biến thể bạn chưa từng thử và một kết quả mà nếu xảy ra thì bạn chịu là mình sai. Hai thứ đó khó chép từ người khác, nên người đọc thấy được bạn hiểu tới đâu.

:::far Nên thử ý tưởng nào trước?
Khi có năm ý tưởng mà chỉ đủ tiền cho hai, bạn đang ở đúng bài toán của SY3: một thí nghiệm chỉ đáng giá khi kết quả của nó có thể làm bạn đổi việc sẽ làm. Hãy xếp hạng theo câu hỏi ấy thay vì theo độ hấp dẫn. U11 kể chuyện dạy một agent tự chọn "nên điều tra gì tiếp", và cũng gặp cái khó của bạn: chọn sai thì rất lâu sau mới biết.
:::

[[18 summary]]
.items
- Một vòng nghiên cứu: câu hỏi hẹp, thí nghiệm nhỏ nhất còn giữ đúng cơ chế, so sánh có kiểm soát, đo đúng, ablation, rồi đi tìm phản ví dụ.
- Trước khi chạy, ước lượng tính toán bằng $6ND$ và bộ nhớ trạng thái bằng $16N$ byte. Với RL, đo riêng thời gian sinh rollout và thời gian cập nhật.
- Khi đọc bài báo, hỏi về lượng tính toán, số seed, số họ mô hình, chi tiết còn thiếu, trần hay tốc độ, và lời giải thích đã được kiểm chứng chưa.
[[/]]

[[19 reflist]]
[[/]]

## D5.7 | Viết kế hoạch sao cho ý tưởng của bạn có thể thua

Các mục trên còn chung chung, nên ta lập thử một kế hoạch cho trọn, bắt đầu từ một câu hỏi lấy ở A3: chỉ học trên các token entropy cao có làm tăng accuracy ở cùng ngân sách huấn luyện, trên một mô hình nhỏ, hay chỉ làm giảm số số hạng gradient? Trước khi chạy, hãy ghi ra cách chia dữ liệu, checkpoint khởi tạo, bộ lấy mẫu, độ dài câu trả lời, tổng số token sinh ra, số bước optimizer và bộ chấm. So cả thời gian chạy thật, vì tính entropy trên toàn từ điển cũng tốn công. Mốc thành công phải nói rõ mức cải thiện đáng quan tâm hoặc độ bất định, chứ "một lần chạy cao hơn baseline" thì quá dễ đạt nhờ may mắn.

Tiếp theo là ngân sách. Giả sử có 1.000 prompt, mỗi prompt sinh 8 câu trả lời, trung bình 256 token. Một lượt rollout tốn $1000\times8\times256=2\,048\,000$ token đầu ra, hai lượt là $4\,096\,000$, chưa kể token của prompt và phần teacher chấm điểm. Bây giờ giả sử bộ lọc bỏ đi 25% số nhóm, và bạn sinh bù để giữ đủ số nhóm. Lượng câu phải sinh tăng lên $1/0{,}75\approx1{,}333$ lần. Nếu báo cáo chỉ viết "cùng batch size", nó đã giấu mất phần sinh thêm bằng một phần ba của mức ban đầu. Đây là phép tính khi lập kế hoạch; lúc chạy thật, hãy thay bằng số token đếm từ log.

:::slow Bỏ 25% thì phải sinh thêm 33%, sao không phải 25%?
Vì những nhóm sinh bù cũng bị lọc. Lấy số nhỏ: bạn cần 3 nhóm qua lọc, và cứ 4 nhóm sinh ra thì 3 nhóm qua. Vậy phải sinh 4 nhóm, tức $4/3\approx1{,}33$ lần số cần. Nếu chỉ sinh thêm 25%, bạn có $1{,}25\times0{,}75=0{,}9375$, vẫn hụt hơn 6%. Quy tắc chung: muốn giữ lại $n$ mà tỉ lệ qua lọc là $r$ thì sinh $n/r$.
:::

Bộ nhớ thì chép lại từ D5.4 nhưng ghi đủ chữ số, để người khác kiểm được: mô hình 70B với 16 byte mỗi tham số cần $1{,}12\times10^{12}$ byte, tức 1.120 GB, chia tám còn 140 GB mỗi GPU, và đó mới là phần trạng thái. Chạy một microbatch đại diện để đo đỉnh trước khi hứa là vừa.

Sau cùng, tự hỏi một câu: nếu phương pháp chỉ tốt ở đúng seed đã dùng để tinh chỉnh thì còn thiếu gì? Thiếu một tập kiểm tra độc lập và nhiều seed. Kết quả âm cũng đáng giữ lại cùng config, phiên bản mã, log và các ví dụ hỏng, vì chúng giúp phân biệt ý tưởng sai với cài đặt sai.

## D5.8 | Ba project có thể bắt đầu ngay tuần này

Nếu bạn chưa có câu hỏi riêng, đây là ba điểm xuất phát, xếp từ ít tốn máy tới tốn máy.

**Project thứ nhất: kiểm tra tokenizer và mặt nạ.** Bạn gom một tập chuỗi khó: tiếng Việt, Unicode lạ, khoảng trắng, những đoạn chữ trông giống marker (token đánh dấu vai trò, dấu mở đầu, dấu kết thúc). Với mỗi chuỗi, ghi quy ước mã hóa rồi giải mã, và kiểm tra ID, nhãn đích, mặt nạ có thẳng hàng không. Baseline là pipeline bạn đang dùng; phép đối chứng là đổi đúng một quy tắc chuẩn hóa, template hoặc mặt nạ. Sản phẩm tối thiểu là một lỗi tái hiện được, hoặc một quy ước được viết ra rõ ràng. Nó không cần, và cũng không thể, kết luận tokenizer nào tốt nhất cho mọi ngôn ngữ.

**Project thứ hai: so PPO với GRPO.** Hai bên khác nhau trước hết ở baseline: PPO học một critic để đoán, GRPO lấy trung bình của nhóm. Bắt đầu bằng việc so gradient trên cùng một batch cố định, sau đó mới chọn môi trường, mô hình, ngân sách rollout, reward và cách đánh giá. Hãy so ba loại baseline: giá trị chính xác, trung bình nhóm và có chuẩn hóa, dưới các thiết lập công bố rõ. Chi phí của critic và của phần sinh thì báo riêng. Nhớ rằng thấy gradient khác nhau ở một ví dụ nhỏ chưa nói được phương pháp nào dạy LLM suy luận giỏi hơn.

**Project thứ ba: chọn teacher và giữ kỹ năng cũ.** Khóa bản chụp của các teacher, miền của prompt, mô hình tham chiếu và lịch huấn luyện, rồi đo từng miền qua từng giai đoạn. Baseline gồm không cập nhật, một teacher duy nhất, trộn cố định và chọn teacher theo luật đơn giản. Qua được những mốc này rồi hãy đề xuất tín hiệu mới của bạn. Cả ba project có chung một yêu cầu: nhắm vào một kiểu hỏng cụ thể, và có một thí nghiệm có thể bác bỏ cơ chế bạn đang tin. Một biểu đồ trung bình đi lên thì chưa đủ.

## D5.9 | Một bộ hồ sơ gọn, có GPU hay không cũng làm được

Chọn project nào thì thứ người khác nhìn thấy cũng là một thư mục. Nên có một README nêu vấn đề và giả thuyết, kèm config, nguồn gốc dữ liệu, phiên bản nguồn đã ghim, lệnh chạy lại, phép kiểm tra tính đúng, chỉ số đo và giới hạn. File `research_portfolio.py` cho bạn ba hồ sơ mẫu ở cỡ đồ chơi, tính hoàn toàn bằng công thức và code. Nó không kèm sẵn kết quả nào; bạn dùng nó để biết cách sắp xếp khi tự chạy, còn bằng chứng trên mô hình lớn thì bạn phải tự tạo ra.

Hãy đi từ rẻ tới đắt: kiểm tra tính đúng trên CPU, dùng MPS (GPU của máy Mac) nếu có, rồi mới tới GPU như một bước riêng có ngân sách. Không có GPU thì một phản ví dụ, một bản đồ mã nguồn hay một ca kiểm thử bắt được lỗi vẫn là đóng góp có giá trị, miễn kết luận không vượt quá những gì bạn có. Muốn đóng góp cho một dự án mở, hãy bắt đầu bằng tài liệu, một ví dụ tái hiện tối giản hoặc một test, và đọc quy định đóng góp của họ trước khi đề xuất thay đổi lớn.

[[31 quiz]]
.qs
Q: Bạn vừa nghĩ ra một ý tưởng RL mới. Việc đầu tiên nên làm là gì?
A) Chạy ngay trên mô hình lớn nhất có thể, để kết quả thuyết phục
*B) Thu hẹp câu hỏi, rồi thiết kế thí nghiệm nhỏ nhất còn giữ đúng cơ chế cần kiểm tra
C) Viết phần mở đầu của bài báo để làm rõ ý tưởng
D) Tăng learning rate để thấy hiệu ứng nhanh hơn
E: Thí nghiệm nhỏ có kiểm soát trả lời nhanh và rẻ hơn nhiều. Nếu ý tưởng sai, bạn biết điều đó sau vài giờ thay vì vài tuần.

Q: Huấn luyện toàn phần mô hình 70B bằng FSDP trên 8 GPU B300. Riêng trạng thái mô hình chiếm khoảng bao nhiêu bộ nhớ mỗi GPU?
A) Khoảng 10 GB
*B) Khoảng 140 GB
C) Khoảng 1,1 TB
D) Không tính được nếu chưa chạy
E: 16 byte nhân 70 tỉ tham số là khoảng 1,1 TB cho cả hệ thống, chia 8 còn 140 GB. Con số này nhỏ hơn 288 GB, nhưng activation và các bộ đệm chưa được tính nên vẫn phải đo đỉnh bộ nhớ.

Q: Nguyên lý "ràng buộc đúng chỗ thì khám phá tốt hơn" đã xuất hiện ở đâu trong khóa học?
A) Chỉ ở phần diffusion
*B) Ở JustGRPO (D4), chọn bài vừa sức (A1) và LayerNorm chặn Q phân kỳ (O5)
C) Chỉ ở phần world models
D) Chưa xuất hiện ở bài nào
E: Ba nơi rất khác nhau có chung một ý. Buộc mô hình đối mặt với token khó, giữ bài tập ở vùng còn gradient, hay giữ cho việc suy rộng ổn định đều là thêm cấu trúc để học được nhiều hơn.

Q: Khi tự làm nghiên cứu, vì sao nên tái lập một baseline đã biết trước tiên?
A) Vì đó là cách nhanh nhất để có bài báo
*B) Vì nó kiểm tra hạ tầng của bạn và cho một mốc so sánh trung thực
C) Vì nhờ vậy không cần chạy nhiều seed nữa
D) Vì kết quả đã công bố thì luôn đúng
E: Nếu bạn không ra được con số đã biết, mọi so sánh sau đó đều đáng ngờ. Khi đã khớp, bạn có một mốc để biết ý tưởng mới thật sự thêm được gì.

Q: Vì sao với các chủ đề ở giai đoạn 7 ta phải mở tận nguồn gốc?
A) Vì các bài báo đã quá cũ
*B) Vì lĩnh vực đổi rất nhanh, bản tóm tắt dễ sai hoặc lỗi thời
C) Vì chúng không có trên arXiv
D) Vì bản tóm tắt luôn dài hơn bản gốc
E: Một kết quả có thể đã được sửa ở phiên bản sau. Đọc bản arXiv, trang dự án và mã nguồn cho bạn biết điều gì được khẳng định và trong điều kiện nào.
[[/]]
