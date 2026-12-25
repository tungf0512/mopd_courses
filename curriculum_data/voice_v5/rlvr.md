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
.why Đây là một trong những câu hỏi lớn nhất của lĩnh vực: **RL dạy mô hình suy luận điều mới, hay chỉ giúp nó bốc trúng những gì đã biết?** Câu trả lời ảnh hưởng tới việc khi nào nên dùng RL, khi nào cần teacher, và vì sao MOPD có thể bổ sung cho RLVR. Muốn bàn thì trước hết phải đo cho đúng.
.learn
- Tự tính pass@k bằng ước lượng không thiên lệch, và hiểu vì sao cách "cắm thẳng tỉ lệ" cho số thấp hơn thật.
- Dựng lại hiện tượng hai đường pass@k cắt nhau giữa mô hình gốc và mô hình sau RL.
- Hiểu $\Delta_{SE}$ và cách thiết kế một phép so công bằng giữa nhiều thuật toán RL.
- Nắm ý tưởng curriculum theo ranh giới: tìm chỗ mô hình bắt đầu bất lực, nhờ teacher dẫn qua, rồi dùng RL củng cố.
.pre Chương 2.7 về Maj@K và Pass@K, F1 về Monte Carlo, N6 về tính toán lúc suy luận.
.next A1–A2 về độ khó và curriculum, Chương 3 và 6 về OPD và MOPD, U5 về phần thưởng giả, U6 về ScaleRL.
[[/]]

AlphaGo tự đánh với chính mình và tìm ra những nước cờ chưa ai nghĩ tới. Nhiều người tin RLVR cũng sẽ cho mô hình ngôn ngữ một khoảnh khắc như thế: tự luyện, tự chấm, rồi khám phá những lối suy luận mà mô hình gốc không có. Năm 2025, nhóm LeapLab ở Đại học Thanh Hoa đem niềm tin ấy ra đo trong bài [Limit-of-RLVR (arXiv 2504.13837)](https://arxiv.org/abs/2504.13837). Bài được chọn là Best Paper Runner-Up tại NeurIPS 2025.

:::note Hai cách hiểu cùng một thành công
RLVR đã nâng khả năng suy luận của các mô hình như o1, DeepSeek-R1, Kimi-1.5 lên rất nhiều. Nhưng "điểm cao hơn" có thể đến từ hai nguồn: mô hình **làm được những bài trước đây không thể**, hoặc nó **làm trúng thường xuyên hơn** những bài vốn thỉnh thoảng đã giải được.
:::

## C1.1 | Cho thử thật nhiều lần để dò giới hạn

Làm sao biết một học sinh "có thể" giải một bài hay không? Chấm một lần chưa đủ, vì hôm nay bạn ấy có thể lỡ tay. Cho làm đi làm lại vài trăm lần, nếu có lần ra được thì bài ấy nằm trong tầm với.

Bài báo dùng đúng ý này. pass@k là xác suất có ít nhất một lời giải đúng trong $k$ lần thử. Với $k=1$, nó đo thứ bạn gặp khi dùng mô hình hằng ngày. Với $k$ **rất lớn**, nó dò xem bài nào còn nằm trong phạm vi suy luận tiềm năng của mô hình, theo cách gọi ở [trang dự án](https://limit-of-rlvr.github.io/).

Ta không sinh lại từ đầu cho từng giá trị $k$. Như ở [VR6](lesson:vr-evaluation), ta sinh $n$ câu một lần, đếm được $c$ câu đúng, rồi hỏi: nếu chỉ bốc ngẫu nhiên $k$ câu trong đó, khả năng trúng ít nhất một câu đúng là bao nhiêu?

[[6 mathdeep]]
.name pass@k không thiên lệch
.read
- n :: Tổng số câu trả lời đã sinh cho **một** bài.
- c :: Số câu đúng trong $n$ câu ấy.
- k :: Số lần thử mà ta giả vờ mình chỉ được phép dùng.
- \binom{n-c}{k}/\binom{n}{k} :: Xác suất bốc $k$ câu, không trả lại, mà câu nào cũng rơi vào $n-c$ câu sai.
.whole Lấy $1$ trừ đi khả năng trượt cả $k$ lần, phần còn lại là khả năng trúng ít nhất một lần.
.intuition Hộp có $n$ viên bi, $c$ viên màu xanh. Bạn nhắm mắt bốc $k$ viên. Đếm số cách bốc mà không có viên xanh nào, chia cho tổng số cách bốc, ta được xác suất trượt. Ví dụ $n=8$, $c=3$, $k=4$: số cách trượt là $\binom54=5$ trên tổng $\binom84=70$, nên pass@4 là $1-5/70\approx0{,}9286$.
.origin Công thức xuất hiện trong bài báo Codex, cùng bộ đề HumanEval (Chen và cộng sự, 2021). Cách nghĩ tới đầu tiên, $1-(1-c/n)^k$, bị **thiên lệch** khi $n$ hữu hạn; công thức đếm tổ hợp thì không. Khi cài đặt, người ta tính dần từng thừa số để khỏi gặp số khổng lồ.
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

Mô hình gốc giống một người biết nhiều cách giải nhưng hay lạc đề. RL dạy người ấy đi thẳng vào vài cách hay trúng. Trúng nhanh hơn thật, còn mấy lối hiếm thì dần bị quên. [Mục 2.7](lesson:grpo) đã có dấu hiệu cùng chiều: sau RL, Maj@K tăng mà Pass@K không cải thiện rõ.

:::key Hai đại lượng đừng gộp làm một
**Hiệu quả lấy mẫu** là khả năng trúng sớm, đo bằng pass@1. **Ranh giới năng lực** là những bài mô hình có thể giải nếu được thử nhiều, đo bằng pass@k với $k$ lớn. Theo các phép đo và cấu hình trong bài báo, RLVR nâng đại lượng thứ nhất mà không nâng đại lượng thứ hai. Nó có đúng rộng hơn không thì vẫn đang được tranh luận, bạn sẽ gặp lại ở MR9.
:::

[[13 viz]]
[[/]]

## C1.3 | Distillation thì khác thế nào?

Nếu RLVR chủ yếu chia lại xác suất giữa những lối đi có sẵn, thì muốn có lối đi mới phải lấy từ đâu? Một ứng viên là teacher. Bài báo so hai cách và cho rằng **chúng khác nhau về bản chất**: distillation có thể đưa vào những cách giải mà mô hình gốc chưa có, vì teacher mạnh hơn đã viết chúng ra (xem [mã và tài liệu của nhóm](https://github.com/LeapLabTHU/limit-of-RLVR)).

Bằng chứng nằm ở phần bên phải của Figure 6. Mô hình DeepSeek-R1-Distill-Qwen-7B có độ phủ cao hơn mô hình gốc ở **mọi** $k$ được trình bày, kể cả $k$ lớn. Hai đường không cắt nhau như trong trường hợp RLVR.

Khi đọc hình này, nhớ rằng số lần thử hữu hạn, và verifier chỉ nhận ra những lời giải đúng theo quy tắc của nó. Vì vậy ta biết mô hình gốc **hiếm khi** sinh ra các lời giải kia trong ngân sách ấy, chưa biết chắc rằng nó không thể.

:::far Số 0 nhân với gì cũng bằng 0
[HF3](lesson:hf-objective) giải ra policy tối ưu khi thưởng có phí KL: xác suất của bản gốc nhân với một hệ số lớn dần theo reward. Câu nào bản gốc cho xác suất 0 thì vẫn là 0. Bỏ KL đi, RL cũng chỉ thưởng được câu mô hình đã tự viết. Còn học từ lời giải của teacher thì loss lấy trung bình theo teacher, như forward KL ở [chương 4](lesson:kl), nên chỗ mô hình gốc gần như bỏ trống vẫn bị kéo lên.
:::

:::key Vì sao khóa học này dành nhiều chỗ cho distillation
Kết quả trên là một lý do tốt để thử distillation khi cần đưa vào thứ mô hình chưa có. Hiệu quả ra sao còn tùy teacher, dữ liệu và cách đo. MOPD đi thêm một bước: dùng nhiều teacher để gom năng lực riêng của từng người thầy.
:::

## C1.4 | Đọc kết quả này sao cho công bằng

Có người đọc xong liền kết luận "RLVR vô dụng". Hãy thử đứng ở vị trí người làm sản phẩm: mỗi câu hỏi chỉ đủ tiền sinh một câu trả lời. Khi đó một pass@1 cao hơn là món quà lớn, còn pass@256 chẳng ai dùng tới.

Bài báo cũng gợi ý vài hướng để đi xa hơn: tiếp tục mở rộng quy mô, tương tác nhiều lượt, và distillation. Với mỗi hướng, hãy hỏi nó đã được thử ở đâu và tốn bao nhiêu.

:::warn Kết luận này đang được tranh cãi, bạn nên tự đo
Một số công trình sau cho rằng pass@k ở $k$ lớn giảm một phần vì **huấn luyện quá lâu và mất đa dạng**, chứ chưa hẳn vì RL không thể dạy điều mới (ví dụ [phân tích về overtraining](https://arxiv.org/abs/2606.15455)). Những phương pháp như [Self-play with Variational problem Synthesis](https://arxiv.org/abs/2508.14029) thì tìm cách đẩy ranh giới ra xa hơn. Vì vậy ở tuần 61–64 của lộ trình, bạn sẽ tự đo pass@1, 8, 32 và 64 trên mô hình gốc và mô hình sau RL, rồi mới kết luận.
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

:::slow Tỉ lệ trung bình thì đúng, sao kết quả vẫn thấp?
Cho $p=0{,}1$, và giả sử tỉ lệ đo được chỉ có hai khả năng như nhau: $0$ hoặc $0{,}2$. Trung bình của tỉ lệ vẫn là $0{,}1$. Cắm vào pass@8, lần đo ra $0$ cho $0$, lần đo ra $0{,}2$ cho $1-0{,}8^8\approx0{,}83$, trung bình khoảng $0{,}42$. Giá trị thật là $1-0{,}9^8\approx0{,}57$. Lần đo hụt làm mất trọn $0{,}57$, lần đo dư chỉ bù được $0{,}26$.
:::

[[23 mathdeep]]
.name Ước lượng pass@k trên cả bộ đề
.read
- n :: Số câu trả lời đã sinh cho mỗi bài, thường lớn hơn $k$ nhiều, ví dụ 256.
- c :: Số câu đúng trong $n$ câu đó. Mỗi bài có một giá trị $c$ riêng.
- \binom{n-c}{k}/\binom{n}{k} :: Vẫn là xác suất trượt cả $k$ câu ở C1.1.
.whole Tính pass@k cho từng bài từ $n$ câu đã sinh, rồi lấy trung bình trên các bài.
.intuition Hàm $1-(1-x)^k$ cong xuống (hàm lõm), nên phần mất khi $c/n$ thấp lớn hơn phần được khi $c/n$ cao, và trung bình bị kéo xuống. Đó là bất đẳng thức Jensen. Ở ví dụ trong mã bên dưới, độ lệch khoảng 8 điểm phần trăm.
.origin Chen và cộng sự (2021), bài báo Codex. Bài của Yue và cộng sự về giới hạn của RLVR dùng đúng công thức này với $n$ lớn.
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

Vậy có cách nào đẩy ranh giới ra xa thay vì chỉ chia lại bên trong nó? Bài báo Boundary-Aware Curriculum RL (2026) đề xuất ba bước:

1. Dùng pass@k để **tìm ranh giới** hiện tại: những bài mà thử nhiều lần vẫn gần như không ra.
2. Ở các bài nằm gần hoặc vượt ranh giới, đưa vào **hướng dẫn có chủ đích từ teacher**.
3. Dùng **RL để củng cố** những lối suy luận vừa được đưa vào, cho tới khi mô hình tự làm được đều đặn.

Trên các mô hình gốc Qwen, Llama và DeepSeek, tác giả báo cáo cả pass@1 lẫn pass@256 đều tăng. Riêng pass@256 tăng trung bình 9,8 điểm phần trăm so với mô hình gốc và 10,3 điểm so với RLVR thông thường.

:::key Ghép các mảnh lại
RL cần gặp thành công mới có gì để thưởng. Ở vùng hầu như không có thành công, teacher cung cấp vài thành công đầu tiên, rồi RL làm phần việc nó giỏi. SFT khởi động ở [VR3](lesson:vr-recipe) cũng giữ vai này. Nếu muốn thử một biến thể của riêng bạn, hãy giữ nguyên cách chia tập và verifier, để phân biệt được phần cải thiện đến từ việc chọn đề, từ huấn luyện, hay từ số lần thử.
:::

## C1.8 | Bốn cách pass@k đánh lừa bạn

Con số pass@256 trông rất khách quan. Trước khi tin nó, hãy đi qua bốn câu hỏi:

- **Có phải ăn may không?** Nếu đáp án là một số nhỏ hay một trong bốn lựa chọn, 256 lần đoán bừa cũng dễ trúng. Bộ chấm nhận nhầm cũng vậy: VR6 tính cho từng câu, còn ở đây chỉ một trong 256 câu lọt qua là cả bài được tính đúng. Hãy mở vài lời giải "đúng" ra xem lập luận có đúng không.
- **Có phải đã học thuộc không?** Nếu bộ đề từng nằm trong dữ liệu pretraining, pass@k cao phản ánh trí nhớ nhiều hơn suy luận (Bài U5).
- **Lấy mẫu có đủ đa dạng không?** Nhiệt độ thấp làm 256 câu gần giống nhau, độ dài tối đa ngắn thì cắt mất lời giải dài. Cả hai đều dìm pass@k xuống (Bài F8).
- **Chênh lệch có vượt qua nhiễu không?** Với vài chục bài, hơn kém vài điểm có thể chỉ là ngẫu nhiên (Bài F1.7).

## C1.9 | Hai bài báo, hai cách đo, hai câu trả lời

Yue và cộng sự (2025) đo pass@k với $k$ lớn và thấy nhiều mô hình RLVR không vượt mô hình gốc trên các benchmark họ dùng. Wen và cộng sự (2025) nhìn vào một kẽ hở: pass@k chỉ chấm **đáp số cuối**. Một lời giải lập luận sai mà tình cờ ra đáp số đúng vẫn được tính, và càng thử nhiều càng dễ ăn may. Họ đề xuất CoT-Pass@K, chấm cả chuỗi lập luận, và báo cáo kết quả khác.

Hai bài không nhất thiết phủ nhận nhau, vì họ đo hai thứ. Khi bạn tự làm phép so này, hãy kiểm tra:

- Hai bên có cùng mô hình gốc, benchmark, nhiệt độ, $k$, độ dài tối đa và cách đặt seed không?
- Có chấm cả đáp số lẫn lập luận không? Lập luận không có đáp án chuẩn thì ghi rõ.
- Đang nói về xác suất khác 0 ($p>0$) về mặt toán học, hay về việc quan sát được trong $k$ lần thử?
- Độ đa dạng có sụt ở các checkpoint muộn không?

:::warn 256 lần trượt chưa phải là "không bao giờ"
Không thấy câu đúng nào sau 256 mẫu chỉ cho biết xác suất ấy nhỏ, chưa cho biết nó bằng 0. Vì vậy câu "RLVR không thể học lối suy luận mới" là một quan sát thực nghiệm, cần đi kèm điều kiện của phép đo, chưa phải một định lý.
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

Cuộc tranh luận trên sẽ dễ theo hơn nhiều khi bạn đã biết bộ chấm được viết ra sao và một batch đi qua những khâu nào. Nếu bạn vào thẳng bài này, sáu bài đứng ngay trước nó là lộ trình thực hành: [VR1](lesson:vr-foundations) đặt mục tiêu, [VR2](lesson:vr-verifiers) viết bộ chấm, [VR3](lesson:vr-recipe) theo dòng dữ liệu, [VR4](lesson:vr-estimators) chọn mốc so sánh, [VR5](lesson:vr-systems) vận hành, [VR6](lesson:vr-evaluation) đánh giá. Còn nếu bạn vừa đi qua cả sáu, hãy đọc lại mục 9 và thử trả lời: CoT-Pass@K đang vá chỗ hở nào mà VR1 đã chỉ ra khi chỉ chấm đáp số?

## C1.11 | Học cùng video của Nathan Lambert

Buổi giảng này kể bối cảnh ra đời của các mô hình suy luận, nền chung cho cả hai phía của cuộc tranh luận. Trước khi xem, hãy thử trả lời: pass@k, độ chính xác sau khi chọn, và ngân sách tính toán, mỗi thứ trả lời câu hỏi nào?

[[44 reflist]]
[[/]]

Mỗi khi trong video có một con số về kết quả, hãy tập hỏi: đó là một lần thử, hay nhiều lần thử rồi chọn?

## C1.12 | Khi cả hai đều chạm trần

Có một cách đo khiến hai mô hình rất khác nhau trông y như nhau. Xét một bài, các lần thử độc lập. Mô hình cũ đúng với xác suất $0{,}1$, mô hình mới $0{,}2$, tức là gấp đôi. Ở $k=10$, ta có

$$1-0{,}9^{10}\approx0{,}651\qquad\text{và}\qquad 1-0{,}8^{10}\approx0{,}893$$

Khoảng cách còn rõ. Ở $k=100$, cả hai đều sát $1$, và nếu chỉ báo pass@100 thì sự tiến bộ gấp đôi biến mất. Vì vậy hãy vẽ cả đường cong, đừng chọn một điểm.

Ở đầu kia, mẫu quá ít cũng đánh lừa ta. Một bài có $p=0{,}1$ vẫn trượt cả 8 lần với xác suất $0{,}9^8\approx0{,}43$. Thấy 0 trên 8 rồi ghi "không giải được" thì gần một nửa số lần bạn sẽ ghi sai. [M1](lesson:math-dist) đã gặp đúng tình huống này và trả lời bằng một phân phối cho $p$ thay vì số 0. Hãy kèm số câu đúng trên tổng số câu và khoảng bất định cho từng bài.

Cuối cùng, khi so hai checkpoint, giữ cùng cách giải mã, thời gian chờ, ngân sách token và verifier. So theo cặp trên từng bài, rồi tách ra: bài giống dữ liệu huấn luyện, bài ghép kỹ năng theo cách mới, bài thuộc loại nhiệm vụ khác. Thứ bạn trực tiếp thấy là độ phủ trong một ngân sách hữu hạn. Nguyên nhân có thể là xác suất được chia lại, là khám phá, là tìm kiếm, hay thật sự học được từ phản hồi, và mỗi khả năng cần một nhóm đối chứng riêng.

[[49 quiz]]
.qs
Q: Một bài có xác suất đúng thật là $p$, và tỉ lệ $c/n$ dao động quanh $p$ qua các lần sinh. Lấy trung bình của $1-(1-c/n)^8$, ta được gì so với pass@8 thật?
A) Cao hơn, vì có lúc $c/n$ lớn hơn $p$
*B) Thấp hơn, vì hàm $1-(1-x)^8$ lõm
C) Bằng nhau, vì trung bình của $c/n$ là $p$
D) Thấp hơn, vì trung bình của $c/n$ nhỏ hơn $p$
>A) Cũng có lúc $c/n$ nhỏ hơn $p$, và phần mất lúc ấy lớn hơn phần được. Cộng hai phía lại, trung bình bị kéo xuống.
>C) Trung bình của $c/n$ bằng $p$ thì đúng. Nhưng ta lấy trung bình sau khi đi qua một hàm cong, và lúc đó hai vế không còn bằng nhau.
>D) Chiều lệch đúng, lý do thì chưa. Trung bình của $c/n$ đúng bằng $p$; chỗ làm lệch là độ cong của $1-(1-x)^8$.
E: Trên một đường cong xuống, phần mất khi $c/n$ thấp lớn hơn phần được khi $c/n$ cao, đó là bất đẳng thức Jensen. Bản thân $c/n$ vẫn đúng về trung bình; lệch là do đưa nó qua một hàm cong. Với $p=0{,}1$ và $n=16$, giá trị thật là $0{,}570$ mà cắm thẳng chỉ cho khoảng $0{,}49$.
S: C1.5

Q: Với một nhóm bài, mô hình thử 256 lần vẫn gần như không ra. Boundary-aware curriculum RL làm gì với nhóm này?
A) Bỏ ra khỏi dữ liệu, vì không có phần thưởng để học
*B) Để teacher dẫn qua trước, rồi củng cố bằng RL
C) Chạy RL lâu hơn trên nhóm ấy tới khi có lần trúng
D) Tăng nhiệt độ lấy mẫu để mô hình tự gặp lời giải
>A) Bỏ nhóm này là bỏ đúng chỗ cần học nhất. Phương pháp đo pass@k để tìm ra chúng rồi nhờ teacher, chứ không để loại.
>C) Không có lần đúng nào thì phần thưởng toàn số 0. RL chạy thêm bao lâu cũng gần như không có gì để khuyến khích.
>D) Nhiệt độ cao làm câu trả lời đa dạng hơn, nhưng xác suất đúng vẫn gần 0. Phương pháp này lấy lời giải đầu tiên từ teacher.
E: Ở vùng gần như không có thành công, RL không có gì để thưởng, nên chạy lâu hơn cũng khó nhúc nhích. Teacher đưa vào những lời giải đầu tiên, rồi RL biến chúng thành thói quen ổn định. pass@k được dùng để tìm ra vùng ấy nằm ở đâu.
S: C1.7

Q: Yue và cộng sự vẽ pass@k của mô hình gốc và mô hình sau RLVR khi $k$ tăng từ 1 tới hàng trăm. Họ thấy gì?
A) Sau RLVR dẫn ở mọi $k$, và khoảng cách rộng dần
*B) Sau RLVR dẫn ở $k$ nhỏ, mô hình gốc vượt ở $k$ lớn
C) Mô hình gốc dẫn ở $k$ nhỏ, sau RLVR vượt ở $k$ lớn
D) Mô hình gốc dẫn ở mọi $k$, kể cả khi $k=1$
>A) Đây là hình ta chờ đợi nếu RLVR mở rộng năng lực. Số đo lại cho hai đường cắt nhau khi $k$ lên tới hàng chục, hàng trăm.
>C) Bạn đã đổi chỗ hai mô hình. RL dồn xác suất vào cách giải hay trúng, nên lợi thế của nó hiện ra ngay ở lần thử đầu.
>D) Ở $k=1$ mô hình sau RLVR thắng rõ, đó là phần cải thiện mà người dùng thấy hằng ngày. Mô hình gốc chỉ vượt khi được thử nhiều.
E: RLVR giúp trúng sớm hơn, nên nó thắng ở $k$ nhỏ. Khi được thử nhiều, mô hình gốc vẫn thỉnh thoảng chạm tới những lời giải hiếm và vượt lên. Đây là quan sát với $k$ hữu hạn, trên các benchmark và họ mô hình họ thử.
S: C1.2

Q: Cũng so với mô hình gốc bằng pass@k, bản DeepSeek-R1-Distill-Qwen-7B trong Figure 6 khác các mô hình sau RLVR ở điểm nào?
A) Bản distill chỉ dẫn ở $k$ nhỏ, còn RLVR dẫn ở mọi $k$ được đo
*B) Bản distill dẫn ở mọi $k$ được đo, còn RLVR chỉ dẫn ở $k$ nhỏ
C) Bản distill chỉ dẫn ở $k$ lớn, còn RLVR chỉ dẫn ở $k$ nhỏ
D) Bản distill thua ở mọi $k$ được đo, còn RLVR dẫn ở $k$ nhỏ
>A) Hai vế bị đổi chỗ cho nhau. Đường cắt nhau là của RLVR, còn đường của bản distill nằm trên ở mọi $k$ được đo.
>C) Vế về RLVR thì đúng. Bản distill không đợi tới $k$ lớn mới dẫn, nó đã cao hơn mô hình gốc ngay từ $k$ nhỏ.
>D) Bản distill học từ lời giải của teacher mạnh hơn nên độ phủ tăng. Trong Figure 6, đường của nó nằm trên mô hình gốc.
E: Teacher mạnh hơn có thể đưa vào những cách giải mà mô hình gốc hiếm khi viết ra, nên lợi thế còn nguyên ở $k$ lớn. Kết quả gắn với mô hình, verifier và ngân sách ấy, chưa phải quy luật cho mọi teacher.
S: C1.3

Q: Sau RL, pass@1 tăng từ $0{,}24$ lên $0{,}42$, còn pass@256 giảm từ $0{,}80$ xuống $0{,}65$. Đọc hai con số này thế nào cho đúng?
A) Hiệu quả lấy mẫu giảm, ranh giới năng lực rộng ra
*B) Hiệu quả lấy mẫu tăng, ranh giới năng lực hẹp lại
C) Cả hai cùng tăng, vì pass@1 mới là thước đo chính
D) Cả hai cùng giảm, vì pass@256 đáng tin hơn pass@1
>A) Hai tên gọi bị đảo. pass@1 đo khả năng trúng sớm, và nó tăng; pass@256 mới dò ranh giới, và nó giảm.
>C) pass@256 giảm từ $0{,}80$ xuống $0{,}65$, nên không thể nói cả hai cùng tăng. pass@1 không đại diện được cho nó.
>D) Lần thử đầu tiên đúng nhiều hơn hẳn, từ $0{,}24$ lên $0{,}42$. Không con số nào đáng tin hơn con số kia, chúng trả lời hai câu hỏi.
E: pass@1 hỏi mô hình trúng sớm tới đâu, còn pass@k với $k$ lớn hỏi thử nhiều thì có ra không. Hai câu hỏi khác nhau nên hai con số có thể đi ngược chiều. Gộp chúng thành một chữ "giỏi hơn" là mất phần đáng xem nhất.
S: C1.2

Q: Bạn sinh 10 câu cho một bài và thấy 2 câu đúng. Ước lượng không thiên lệch của pass@5 là khoảng bao nhiêu?
A) $0{,}672$
*B) $0{,}778$
C) $0{,}222$
D) $0{,}556$
>A) Bạn cắm thẳng tỉ lệ $0{,}2$ vào $1-(1-x)^5$. Cách này coi như bốc có trả lại, nên ra số thấp hơn ước lượng không thiên lệch.
>C) $0{,}222$ là khả năng trượt cả năm câu. Còn một bước nữa: lấy $1$ trừ đi nó.
>D) Bạn mới đếm các cách bốc trúng đúng một câu đúng. Bốc trúng cả hai câu cũng tính là có ít nhất một.
E: Khả năng bốc trượt cả năm câu là $\binom{8}{5}/\binom{10}{5}=56/252\approx0{,}222$, nên pass@5 là $1-0{,}222=0{,}778$. Ra $0{,}672$ là cắm thẳng $1-(1-0{,}2)^5$. Ra $0{,}556$ là chỉ đếm trường hợp trúng đúng một câu, bỏ quên trường hợp trúng cả hai.
S: C1.1
[[/]]
