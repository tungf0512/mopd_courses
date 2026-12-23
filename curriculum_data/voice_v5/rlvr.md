@lesson rlvr | C1 | RLVR có mở rộng năng lực suy luận? — pass@k & giới hạn năng lực
@sig frameworkmap.meaning.p.note.h3.p.mathdeep.anim.conceptlab.h3.p.ul.key.viz.h3.p.p.key.h3.p.warn.code.h3.mathdeep.code.anim.h3.p.h3.p.key.h3.ul.h3.p.ul.warn.reflist.summary.reflist.h3.p.h3.p.reflist.p.h3.p.p.quiz
@title
RLVR dạy điều mới, hay chỉ giúp mô hình trúng sớm hơn?
@short
RLVR và pass@k
@lede
Sau khi học bằng RL, mô hình giải đúng ngay lần đầu nhiều hơn hẳn. Nhưng nếu cho mô hình gốc thử 256 lần thì sao? Câu trả lời đã làm nhiều người phải nghĩ lại về RLVR.
@studio
- Lấy một bài toán và 256 lần thử, giải thích pass@k cho một người chưa học. Rồi nói rõ: pass@256 bằng 0 thì ta được kết luận gì, và chưa được kết luận gì?
- Tự suy ra $1-\binom{n-c}{k}/\binom{n}{k}$ bằng cách đếm số cách bốc trượt cả $k$ lần. Vì sao cần $n\ge k$, và phép tính giả định gì về cách lấy mẫu?
- Bạn nghi một mô hình "đoán bừa mà trúng" khi thử nhiều lần. Hãy đề xuất một thước đo tách được đáp số đúng với lập luận đúng, rồi nối câu chuyện này với distillation và curriculum RL.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Đây là một trong những câu hỏi lớn nhất của lĩnh vực: **RL dạy mô hình suy luận điều mới, hay chỉ giúp nó bốc trúng những gì đã biết?** Câu trả lời ảnh hưởng tới việc khi nào nên dùng RL, khi nào cần teacher, và vì sao MOPD có thể bổ sung cho RLVR. Muốn bàn cho nghiêm túc, trước hết ta phải đo cho đúng.
.learn
- Tự tính pass@k bằng ước lượng không thiên lệch, và hiểu vì sao cách "cắm thẳng tỉ lệ" cho số thấp hơn thật.
- Dựng lại hiện tượng hai đường pass@k cắt nhau giữa mô hình gốc và mô hình sau RL.
- Hiểu $\Delta_{SE}$ và cách thiết kế một phép so công bằng giữa nhiều thuật toán RL.
- Nắm ý tưởng curriculum theo ranh giới: tìm chỗ mô hình bắt đầu bất lực, nhờ teacher dẫn qua, rồi dùng RL củng cố.
.pre Chương 2.7 về Maj@K và Pass@K, F1 về Monte Carlo, N6 về tính toán lúc suy luận.
.next A1–A2 về độ khó và curriculum, Chương 3 và 6 về OPD và MOPD, U5 về phần thưởng giả, U6 về ScaleRL.
[[/]]

AlphaGo tự đánh với chính mình và tìm ra những nước cờ chưa ai nghĩ tới. Nhiều người tin RLVR cũng sẽ cho mô hình ngôn ngữ một khoảnh khắc như thế: tự luyện, tự chấm, rồi khám phá những lối suy luận mà mô hình gốc không có. Năm 2025, nhóm LeapLab ở Đại học Thanh Hoa đem niềm tin ấy ra đo trong bài [Limit-of-RLVR (arXiv 2504.13837)](https://arxiv.org/abs/2504.13837). Bài được chọn là Best Paper Runner-Up tại NeurIPS 2025, và là bài báo trung tâm của chương này.

:::note Hai cách hiểu cùng một thành công
RLVR là học tăng cường với phần thưởng kiểm chứng được. Nó đã nâng khả năng suy luận của các mô hình như o1, DeepSeek-R1, Kimi-1.5 lên rất nhiều. Nhưng "điểm cao hơn" có thể đến từ hai nguồn: mô hình **làm được những bài trước đây không thể**, hoặc nó **làm trúng thường xuyên hơn** những bài vốn thỉnh thoảng đã giải được. Cả bài này xoay quanh việc phân biệt hai nguồn ấy.
:::

## C1.1 | Cho thử thật nhiều lần để dò giới hạn

Làm sao biết một học sinh "có thể" giải một bài hay không? Chấm một lần thì chưa đủ, vì bạn ấy có thể hôm nay lỡ tay. Cho làm đi làm lại vài trăm lần, nếu có lần ra được thì bài ấy nằm trong tầm với.

Bài báo dùng đúng ý này. pass@k là xác suất có ít nhất một lời giải đúng trong $k$ lần thử. Với $k=1$, nó đo thứ bạn gặp khi dùng mô hình hằng ngày. Với $k$ **rất lớn**, nó dò xem bài nào còn nằm trong phạm vi suy luận tiềm năng của mô hình, theo cách gọi ở [trang dự án](https://limit-of-rlvr.github.io/).

Trong thực tế ta không sinh lại từ đầu cho từng giá trị $k$. Ta sinh $n$ câu một lần, đếm được $c$ câu đúng, rồi hỏi: nếu chỉ bốc ngẫu nhiên $k$ câu trong đó, khả năng trúng ít nhất một câu đúng là bao nhiêu?

[[6 mathdeep]]
.name pass@k không thiên lệch
.read
- n :: Tổng số câu trả lời đã sinh cho **một** bài.
- c :: Số câu đúng trong $n$ câu ấy.
- k :: Số lần thử mà ta giả vờ mình chỉ được phép dùng.
- \binom{n-c}{k}/\binom{n}{k} :: Xác suất bốc $k$ câu, không trả lại, mà câu nào cũng rơi vào $n-c$ câu sai.
.whole Lấy $1$ trừ đi khả năng trượt cả $k$ lần, phần còn lại là khả năng trúng ít nhất một lần.
.intuition Hộp có $n$ viên bi, $c$ viên màu xanh. Bạn nhắm mắt bốc $k$ viên. Đếm số cách bốc mà không có viên xanh nào, chia cho tổng số cách bốc, ta được xác suất trượt. Ví dụ $n=8$, $c=3$, $k=4$: số cách trượt là $\binom54=5$ trên tổng $\binom84=70$, nên pass@4 là $1-5/70\approx0{,}9286$.
.origin Công thức xuất hiện trong bài báo Codex, cùng bộ đề HumanEval (Chen và cộng sự, 2021). Cách nghĩ tới đầu tiên, $1-(1-c/n)^k$, bị **thiên lệch** khi $n$ hữu hạn; công thức đếm tổ hợp thì không. Khi cài đặt, người ta thường tính dần từng thừa số để khỏi đụng tới những tổ hợp khổng lồ.
[[/]]

[[7 anim]]
% scene=entropyc id=anim-rlvr-1
.lens Dồn xác suất vào một cách giải làm lần thử đầu tốt lên. Để ý xem những lần thử sau còn mang lại điều gì mới không.
[[/]]

[[8 conceptlab]]
% model=bestofn id=rlvr-lab-1
.lens Đoán trước đường cong khi tăng số lần thử. Có một nhóm đề mô hình không bao giờ giải được: nhóm ấy đặt trần ở đâu? Các lần thử ở đây được coi là độc lập.
[[/]]

## C1.2 | Hai đường cong cắt nhau

Nhóm tác giả đo trên nhiều họ mô hình, nhiều thuật toán RL, với các bộ đề toán, lập trình và thị giác. Nếu RLVR mở rộng năng lực, đường pass@k của mô hình sau RL phải nằm trên ở mọi $k$. Điều họ thấy lại khác:

- Ở $k$ nhỏ, chẳng hạn $k=1$, mô hình sau RLVR **thắng** mô hình gốc. Nó ra đáp án đúng sớm hơn.
- Ở $k$ lớn, từ hàng chục tới hàng trăm, mô hình gốc **đuổi kịp rồi vượt lên**, trên mọi benchmark và mọi họ mô hình được thử.
- Huấn luyện RLVR càng lâu, tập bài giải được khi thử nhiều lần thường càng **hẹp lại**.
- Khi phân tích độ phủ và perplexity, những lối suy luận của mô hình sau RL **đã có sẵn** trong phân phối của mô hình gốc.
- Sáu thuật toán RLVR phổ biến cho kết quả gần giống nhau, và đều còn cách xa mức trần nếu lấy mô hình gốc làm trần.

Một hình ảnh giúp dễ nhớ: mô hình gốc là một người biết nhiều cách giải nhưng hay lạc đề. RL dạy người ấy đi thẳng vào vài cách hay trúng. Trúng nhanh hơn thật, còn mấy lối đi hiếm hoi thì dần bị quên.

:::key Hai đại lượng đừng gộp làm một
**Hiệu quả lấy mẫu** là khả năng trúng sớm, đo bằng pass@1, thứ người dùng cảm nhận hằng ngày. **Ranh giới năng lực** là những bài mô hình có thể giải nếu được thử nhiều, đo bằng pass@k với $k$ lớn. Theo các phép đo và cấu hình trong bài báo, RLVR nâng đại lượng thứ nhất mà không nâng đại lượng thứ hai. Kết luận này có đúng rộng hơn không thì vẫn đang được tranh luận, bạn sẽ gặp lại ở MR9.
:::

[[13 viz]]
[[/]]

## C1.3 | Distillation thì khác thế nào?

Nếu RLVR chủ yếu chia lại xác suất giữa những lối đi có sẵn, thì muốn có lối đi mới phải lấy từ đâu? Một ứng viên là teacher. Bài báo so hai cách và cho rằng **chúng khác nhau về bản chất**: distillation có thể đưa vào những cách giải mà mô hình gốc chưa có, vì teacher mạnh hơn đã viết chúng ra (xem [mã và tài liệu của nhóm](https://github.com/LeapLabTHU/limit-of-RLVR)).

Bằng chứng nằm ở phần bên phải của Figure 6. Mô hình DeepSeek-R1-Distill-Qwen-7B có độ phủ cao hơn mô hình gốc ở **mọi** $k$ được trình bày, kể cả $k$ lớn. Hai đường không cắt nhau như trong trường hợp RLVR.

Khi đọc hình này, hãy nhìn kỹ tên mô hình, cách đo và hai trục. Số lần thử vẫn hữu hạn, và verifier chỉ nhận ra những lời giải đúng theo quy tắc của nó. Vì vậy ta biết mô hình gốc **hiếm khi** sinh ra các lời giải kia trong ngân sách ấy, chưa biết chắc rằng nó không thể.

:::key Vì sao khóa học này dành nhiều chỗ cho distillation
Kết quả trên là một lý do tốt để thử distillation khi cần đưa vào thứ mô hình chưa có. Hiệu quả ra sao còn tùy teacher, dữ liệu và cách đo. MOPD đi thêm một bước: dùng nhiều teacher, với mục tiêu giữ và kết hợp những năng lực phù hợp của từng người thầy.
:::

## C1.4 | Đọc kết quả này sao cho công bằng

Có người đọc xong liền kết luận "RLVR vô dụng". Hãy thử đứng ở vị trí người làm sản phẩm: mỗi câu hỏi chỉ đủ tiền sinh một câu trả lời. Khi đó một pass@1 cao hơn là món quà lớn, còn pass@256 chẳng ai dùng tới. Hai đại lượng phục vụ hai mục đích.

Bài báo cũng gợi ý vài hướng để đi xa hơn: tiếp tục mở rộng quy mô, tương tác nhiều lượt, và distillation. Với mỗi hướng, hãy hỏi nó đã được thử trên nhiệm vụ nào và tốn bao nhiêu.

:::warn Kết luận này đang được tranh cãi, bạn nên tự đo
Một số công trình sau cho rằng pass@k ở $k$ lớn giảm một phần vì **huấn luyện quá lâu và mất đa dạng**, chứ chưa hẳn vì RL không thể dạy điều mới (ví dụ [phân tích về overtraining](https://arxiv.org/abs/2606.15455)). Những phương pháp như [Self-play with Variational problem Synthesis](https://arxiv.org/abs/2508.14029) thì tìm cách đẩy ranh giới ra xa hơn. Vì vậy ở tuần 61–64 của lộ trình, bạn sẽ tự đo pass@1, 8, 32 và 64 trên mô hình gốc và mô hình sau RL, rồi mới kết luận bằng số liệu của chính mình.
:::

[[21 code]]
.title Tự viết hàm tính pass@k (tuần 62)
.prompt Một bài có $n$ câu trả lời, trong đó $c$ câu đúng. Hãy viết hàm tính pass@k **không thiên lệch**, rồi kiểm tra nó bằng cách liệt kê mọi cách bốc $k$ câu trên các ví dụ nhỏ.

- Nếu $c=0$ thì trả về 0.
- Nếu $n-c<k$ thì trả về 1, vì không đủ câu sai để trượt cả $k$ lần.
.explain Công thức và phép liệt kê khớp nhau ở cả bốn ví dụ, chẳng hạn $n=16$, $c=2$, $k=8$ cho $0{,}7667$. Liệt kê chỉ dùng được khi $n$ nhỏ, còn công thức thì dùng được với hàng trăm câu. Khi số câu sinh ra có hạn, hãy dùng nó thay cho $1-(1-c/n)^k$.
[[/]]

## C1.5 | Vì sao không cắm thẳng tỉ lệ vào công thức?

Sinh 16 câu, đúng 2 câu, vậy xác suất đúng khoảng $2/16$. Muốn có pass@8, sao không tính luôn $1-(1-2/16)^8$? Cách này trông hợp lý tới mức nhiều đoạn mã vẫn làm vậy. Nó cho số thấp hơn sự thật, và thấp một cách có hệ thống.

[[23 mathdeep]]
.name Ước lượng pass@k trên cả bộ đề
.read
- n :: Số câu trả lời đã sinh cho mỗi bài, thường lớn hơn $k$ nhiều, ví dụ 256.
- c :: Số câu đúng trong $n$ câu đó. Mỗi bài có một giá trị $c$ riêng.
- \binom{n-c}{k}/\binom{n}{k} :: Xác suất bốc $k$ trong $n$ câu mà không trúng câu đúng nào.
.whole Với mỗi bài, sinh $n$ câu đúng một lần rồi tính cho mọi giá trị $k$ mình cần. Sau đó lấy trung bình trên các bài.
.intuition Hàm $1-(1-x)^k$ cong xuống (hàm lõm). Tỉ lệ $c/n$ dao động quanh giá trị thật, lúc cao lúc thấp. Trên một đường cong xuống, phần mất khi tỉ lệ thấp lớn hơn phần được khi tỉ lệ cao, nên trung bình bị kéo xuống. Đó là bất đẳng thức Jensen. Ở ví dụ trong mã bên dưới, độ lệch khoảng 8 điểm phần trăm.
.origin Chen và cộng sự (2021), bài báo Codex, nơi pass@k trở thành thước đo quen thuộc cho sinh mã. Bài của Yue và cộng sự về giới hạn của RLVR dùng đúng công thức này với $n$ lớn.
[[/]]

[[24 code]]
.title Hai đường pass@k cắt nhau, và cái giá của việc cắm thẳng
.prompt (1) Có 100 bài. Mô hình gốc không bao giờ giải được 20 bài, thỉnh thoảng giải được 20 bài (xác suất $0{,}02$), còn lại 30 bài ở mức $0{,}2$ và 30 bài ở mức $0{,}6$. Sau RL, hai nhóm cuối tăng lên $0{,}5$ và $0{,}9$, nhưng 15 trong 20 bài hiếm tụt về 0. Hãy đoán hai đường pass@k cắt nhau ở khoảng $k$ nào, trong các mốc từ 1 tới 256.

(2) Một bài có xác suất đúng $0{,}1$, ta sinh $n=16$ câu. So ước lượng pass@8 không thiên lệch với cách cắm thẳng tỉ lệ. Cách nào thấp hơn, và thấp hơn bao nhiêu?
.explain (1) Ở $k=1$ mô hình sau RL dẫn trước, $0{,}42$ so với $0{,}24$. Từ $k=16$ mô hình gốc vượt lên, và ở $k=256$ nó đạt $0{,}80$ so với $0{,}65$, vì nó vẫn thỉnh thoảng chạm được những bài hiếm mà mô hình kia đã quên. Số liệu tự đặt này tái hiện hình dạng mà Yue và cộng sự thấy trên các mô hình thật. (2) pass@8 thật là $0{,}570$. Ước lượng không thiên lệch cho $0{,}569$, còn cắm thẳng chỉ cho $0{,}490$.
[[/]]

[[25 anim]]
% scene=bestofn id=anim-rlvr-2
.lens Sinh thêm câu rồi giữ câu tốt nhất: điểm tăng chậm dần, còn chi phí tăng đều. Tới lúc nào thì sinh thêm không còn đáng?
[[/]]

## C1.6 | RL đã gom được bao nhiêu phần tiềm năng?

Hai đường cong cho cả một bức tranh, nhưng khi so sáu thuật toán ta cần một con số gọn. Yue và cộng sự định nghĩa khoảng cách hiệu quả lấy mẫu $\Delta_{SE}$ bằng pass@256 của mô hình gốc trừ pass@1 của mô hình sau RL. Vế đầu là những gì mô hình gốc làm được khi có 256 cơ hội. Vế sau là những gì mô hình mới làm được chỉ với một. Khoảng cách dương càng nhỏ, RL càng gom được nhiều tiềm năng ấy vào lần thử đầu tiên. Nó cũng có thể âm, nếu một lần thử sau RL đã thắng 256 lần thử của mô hình gốc.

Phần đáng học không kém là cách họ so. Sáu thuật toán PPO, GRPO, Reinforce++, RLOO, ReMax và DAPO được cài lại trên cùng framework verl, bỏ số hạng KL để không kìm việc học, cùng learning rate $10^{-6}$, cùng batch 256 prompt với 8 câu trả lời mỗi prompt. Chỉ thuật toán là khác. Nếu mỗi thuật toán chạy bằng mã riêng với cấu hình riêng, bạn sẽ không biết mình đang so thuật toán hay so tay nghề chỉnh tham số.

Kết quả theo bài báo: các thuật toán khá gần nhau, và đều còn cách xa pass@256 của mô hình gốc. Khác biệt giữa chúng nhỏ hơn nhiều so với khoảng cách còn lại. Bài A2 sẽ dùng lại nguyên tắc "cố định mọi thứ, đổi đúng một yếu tố" này.

## C1.7 | Nhờ teacher dẫn qua chỗ mắc kẹt

Vậy có cách nào đẩy ranh giới ra xa thay vì chỉ chia lại bên trong nó? Bài báo Boundary-Aware Curriculum RL (2026) đề xuất ba bước, và bước nào cũng dùng thứ bạn vừa học:

1. Dùng pass@k để **tìm ranh giới** hiện tại: những bài mà thử nhiều lần vẫn gần như không ra.
2. Ở các bài nằm gần hoặc vượt ranh giới, đưa vào **hướng dẫn có chủ đích từ teacher**.
3. Dùng **RL để củng cố** những lối suy luận vừa được đưa vào, cho tới khi mô hình tự làm được đều đặn.

Trên các mô hình gốc Qwen, Llama và DeepSeek, tác giả báo cáo cả pass@1 lẫn pass@256 đều tăng. Riêng pass@256, thứ họ dùng làm thước đo ranh giới, tăng trung bình 9,8 điểm phần trăm so với mô hình gốc và 10,3 điểm so với RLVR thông thường.

:::key Ghép các mảnh lại
RL cần gặp thành công mới có gì để thưởng. Ở vùng hầu như không có thành công, teacher cung cấp vài thành công đầu tiên, rồi RL làm phần việc nó giỏi. Nếu muốn thử một biến thể của riêng bạn, hãy giữ nguyên cách chia tập và verifier, để phân biệt được phần cải thiện đến từ việc chọn đề, từ huấn luyện, hay từ số lần thử.
:::

## C1.8 | Bốn cách pass@k đánh lừa bạn

Con số pass@256 trông rất khách quan. Trước khi tin nó, hãy đi qua bốn câu hỏi:

- **Có phải ăn may không?** Nếu đáp án là một số nhỏ hay một trong bốn lựa chọn, 256 lần đoán bừa cũng dễ trúng. Hãy mở vài lời giải "đúng" ra xem lập luận có đúng không.
- **Có phải đã học thuộc không?** Nếu bộ đề từng nằm trong dữ liệu pretraining, pass@k cao phản ánh trí nhớ nhiều hơn suy luận (Bài U5).
- **Lấy mẫu có đủ đa dạng không?** Nhiệt độ thấp làm 256 câu gần giống nhau, độ dài tối đa ngắn thì cắt mất lời giải dài. Cả hai đều dìm pass@k xuống (Bài F8).
- **Chênh lệch có vượt qua nhiễu không?** Với vài chục bài, hơn kém vài điểm có thể chỉ là ngẫu nhiên (Bài F1.7).

## C1.9 | Hai bài báo, hai cách đo, hai câu trả lời

Yue và cộng sự (2025) đo pass@k lớn và thấy nhiều mô hình RLVR không vượt mô hình gốc trên các benchmark họ dùng. Wen và cộng sự (2025) nhìn vào một kẽ hở: pass@k chỉ chấm **đáp số cuối**. Một lời giải lập luận sai mà tình cờ ra đáp số đúng vẫn được tính, và thử càng nhiều lần, những cú ăn may như thế càng nhiều. Họ đề xuất CoT-Pass@K, chấm cả chuỗi lập luận, và báo cáo kết quả khác.

Hai bài không nhất thiết phủ nhận nhau, vì họ đo hai thứ. Khi bạn tự làm phép so này, hãy kiểm tra:

- Hai bên có cùng mô hình gốc, benchmark, nhiệt độ, $k$, độ dài tối đa và cách đặt seed không?
- Có chấm cả đáp số lẫn lập luận không? Nếu phần lập luận không có đáp án chuẩn, hãy ghi rõ điều đó.
- Đang nói về xác suất khác 0 ($p>0$) về mặt toán học, hay về việc quan sát được trong $k$ lần thử?
- Độ đa dạng có sụt ở các checkpoint muộn không?

:::warn 256 lần trượt chưa phải là "không bao giờ"
Không thấy câu đúng nào sau 256 mẫu chỉ cho biết xác suất ấy nhỏ, chưa cho biết nó bằng 0. Vì vậy câu "RLVR không thể học lối suy luận mới" cần đi kèm điều kiện của phép đo. Nó là một quan sát thực nghiệm, đừng viết nó như một định lý.
:::

[[37 reflist]]
[[/]]

[[38 summary]]
.items
- Tính pass@k bằng $1-\binom{n-c}{k}/\binom{n}{k}$. Cắm thẳng tỉ lệ $c/n$ vào $1-(1-x)^k$ sẽ cho số thấp hơn thật một cách có hệ thống.
- Trong các phép đo của Yue và cộng sự, mô hình sau RL thắng ở $k$ nhỏ, còn mô hình gốc đuổi kịp và vượt ở $k$ lớn. RL làm chắc phần đã biết và có thể đánh rơi những lời giải hiếm.
- $\Delta_{SE}$ là pass@256 của mô hình gốc trừ pass@1 sau RL. Muốn so thuật toán cho công bằng, giữ cố định mọi thứ khác.
- Curriculum theo ranh giới tìm vùng mô hình bất lực, nhờ teacher dẫn qua rồi củng cố bằng RL. Bài báo cho biết pass@256 tăng khoảng 10 điểm.
- Teacher là một nguồn thông tin mới. Các phép đo với $k$ hữu hạn chưa cho thấy đó là nguồn duy nhất, hay RL thuần không bao giờ học được điều mới.
[[/]]

[[39 reflist]]
[[/]]

## C1.10 | Nếu bạn chưa tự chạy RLVR bao giờ

Cuộc tranh luận trên sẽ dễ theo hơn nhiều khi bạn đã biết bộ chấm được viết ra sao và một batch đi qua những khâu nào. Lộ trình thực hành gồm sáu bài: [VR1](lesson:vr-foundations) đặt mục tiêu, [VR2](lesson:vr-verifiers) viết bộ chấm, [VR3](lesson:vr-recipe) theo dòng dữ liệu, [VR4](lesson:vr-estimators) chọn mốc so sánh, [VR5](lesson:vr-systems) vận hành, [VR6](lesson:vr-evaluation) đánh giá. Học xong hãy quay lại đây và đọc lại mục 9, bạn sẽ có ý kiến của riêng mình.

## C1.11 | Học cùng video của Nathan Lambert

Buổi giảng này kể bối cảnh ra đời của các mô hình suy luận, nền chung cho cả hai phía của cuộc tranh luận. Trước khi xem, hãy thử trả lời: pass@k, độ chính xác sau khi chọn, và ngân sách tính toán, mỗi thứ trả lời câu hỏi nào?

[[44 reflist]]
[[/]]

Mỗi khi trong video có một con số về kết quả, hãy tập hỏi: đó là một lần thử, hay nhiều lần thử rồi chọn?

## C1.12 | Khi cả hai đều chạm trần

Có một cách đo khiến hai mô hình rất khác nhau trông y như nhau. Xét một bài, các lần thử độc lập. Mô hình cũ đúng với xác suất $0{,}1$, mô hình mới $0{,}2$, tức là gấp đôi. Ở $k=10$, ta có

$$1-0{,}9^{10}\approx0{,}651\qquad\text{và}\qquad 1-0{,}8^{10}\approx0{,}893$$

Khoảng cách còn rõ. Ở $k=100$, cả hai đều sát $1$, và nếu chỉ báo pass@100 thì sự tiến bộ gấp đôi biến mất. Vì vậy hãy vẽ cả đường cong, đừng chọn một điểm.

Ở đầu kia, mẫu quá ít cũng đánh lừa ta. Một bài có $p=0{,}1$ vẫn trượt cả 8 lần với xác suất $0{,}9^8\approx0{,}43$. Thấy 0 trên 8 rồi ghi "không giải được" thì gần một nửa số lần bạn sẽ ghi sai. Hãy kèm số câu đúng trên tổng số câu và khoảng bất định cho từng bài.

Cuối cùng, khi so hai checkpoint, giữ cùng cách giải mã, thời gian chờ, ngân sách token và verifier. So theo cặp trên từng bài, rồi tách ra: bài giống dữ liệu huấn luyện, bài ghép kỹ năng theo cách mới, bài thuộc loại nhiệm vụ khác. Thứ bạn trực tiếp thấy là độ phủ trong một ngân sách hữu hạn. Nguyên nhân có thể là xác suất được chia lại, là khám phá, là tìm kiếm, hay thật sự học được từ phản hồi, và mỗi khả năng cần một nhóm đối chứng riêng.

[[49 quiz]]
.qs
Q: Vì sao tính pass@k bằng $1-(1-c/n)^k$ lại cho kết quả lệch?
A) Vì phép tính này làm tròn số
*B) Vì hàm $1-(1-x)^k$ lõm, nên dao động của $c/n$ kéo trung bình xuống thấp hơn giá trị thật
C) Vì $c$ luôn bằng 0 với bài khó
D) Vì các câu trả lời quá dài
E: Đây là bất đẳng thức Jensen. Công thức đếm tổ hợp của Chen và cộng sự không bị lệch như vậy.

Q: Boundary-aware curriculum RL làm gì để đẩy ranh giới năng lực ra xa?
A) Chạy RL lâu hơn trên cùng bộ đề
*B) Dùng pass@k tìm ranh giới, để teacher dẫn ở những bài quanh đó, rồi củng cố bằng RL
C) Tăng nhiệt độ lấy mẫu để gặp nhiều lời giải lạ
D) Bỏ bớt những bài quá khó cho dữ liệu sạch hơn
E: Ở vùng gần như không có thành công, RL không có gì để thưởng. Teacher đưa vào những lời giải đầu tiên, RL biến chúng thành thói quen ổn định.

Q: Theo bài báo của Yue và cộng sự, khi $k$ lớn thì điều gì xảy ra?
A) Mô hình sau RLVR bỏ xa mô hình gốc
*B) Mô hình gốc thường đuổi kịp rồi vượt mô hình sau RLVR
C) Mô hình sau RLVR thua ở mọi $k$, kể cả $k=1$
D) Hai mô hình luôn bằng nhau
E: Ở $k$ nhỏ mô hình sau RLVR vẫn thắng. Ở $k$ lớn thứ tự đảo lại trên các benchmark và họ mô hình họ thử, và tập bài giải được thường hẹp đi khi huấn luyện lâu. Đây là quan sát với $k$ hữu hạn.

Q: Trong các thí nghiệm ấy, distillation và RLVR khác nhau ở điểm nào?
A) Mọi teacher đều mở rộng được năng lực của student
*B) Có phép đo cho thấy distillation vẫn tăng ở $k$ lớn, còn RLVR chủ yếu tăng ở $k$ nhỏ
C) Lời giải nào chưa từng xuất hiện thì có xác suất bằng 0
D) Hai cách luôn cho cùng một đường cong
E: Ví dụ là DeepSeek-R1-Distill-Qwen-7B, cao hơn mô hình gốc ở mọi $k$ được trình bày. Kết quả gắn với mô hình, verifier và ngân sách ấy, chưa phải quy luật cho mọi teacher.

Q: "Hiệu quả lấy mẫu" và "ranh giới năng lực" khác nhau thế nào?
A) Hai tên gọi của cùng một thứ
*B) Cái đầu hỏi trúng sớm tới đâu (pass@1), cái sau hỏi thử nhiều thì có ra không (pass@k, $k$ lớn)
C) Cả hai đều đo bằng pass@1, trên hai bộ đề
D) Cái đầu đo tốc độ GPU, cái sau đo bộ nhớ
E: Tách hai thứ này ra thì mới đọc được kết quả của bài báo: RLVR nâng cái đầu, và trong các phép đo của họ không nâng cái sau.

Q: Bạn sinh 16 câu cho mỗi bài và muốn báo pass@8. Vì sao nên dùng công thức tổ hợp?
A) Vì nó chạy nhanh hơn nhiều
*B) Vì khi $n$ hữu hạn nó vẫn đúng về trung bình, còn $1-(1-c/n)^k$ thì lệch
C) Vì nó luôn cho điểm cao hơn, dễ thuyết phục
D) Vì nó không cần biết câu nào đúng
E: Với $p=0{,}1$, giá trị thật là $0{,}570$; công thức tổ hợp $1-\binom{n-c}{k}/\binom{n}{k}$ cho trung bình $0{,}569$, cắm thẳng cho $0{,}490$.
[[/]]
