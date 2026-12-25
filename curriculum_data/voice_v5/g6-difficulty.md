@lesson g6-difficulty | A1 | Đo độ khó & Vùng gradient học được
@sig frameworkmap.meaning.p.h3.ul.anim.conceptlab.h3.cards2.mathdeep.viz.code.key.h3.mathdeep.code.h3.ul.h3.cards2.summary.reflist.h3.p.p.p.note.h3.p.p.quiz
@title
Đề nào thật sự dạy được mô hình?
@short
Độ khó và vùng học được
@lede
Đưa cho mô hình một đề nó luôn làm đúng, nó không học được gì. Đưa một đề nó luôn làm sai, nó cũng không học được gì. Vậy đề khó cỡ nào thì vừa, và đo cái "vừa" ấy ra sao?
@studio
- Một bạn chỉ muốn luyện mô hình trên những đề khó nhất vì "khó mới tiến bộ". Hãy lấy $G=8$ và một đề có $p=0{,}02$, tính cho bạn ấy xem bao nhiêu phần trăm số nhóm là công cốc.
- Tự suy lại xác suất một nhóm có cả câu đúng lẫn câu sai. Bạn đã dùng giả định nào về tám câu trả lời, và nếu chúng hay sai cùng lúc thì con số thay đổi theo hướng nào?
- Bạn có 1.000 đề và chỉ đủ tiền sinh 8 câu cho mỗi đề. Hãy đề xuất cách chia đề vào ba vùng. Đề nào dễ bị xếp nhầm nhất, và bạn sẽ kiểm tra lại chúng thế nào?
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Trong RL có bộ chấm tự động, mỗi câu trả lời sinh ra đều tốn tiền GPU. Bài này cho bạn cách tính xem số tiền ấy có đổi được tín hiệu học hay không, dựa trên tỉ lệ làm đúng của từng đề và cỡ nhóm $G$.
.learn
- Tự suy xác suất một nhóm có cả đúng lẫn sai: $1-p^G-(1-p)^G$.
- Phân biệt phương sai của phần thưởng với độ lớn gradient, và với hiệu quả trên mỗi đồng compute.
- Biết các cách ước lượng tỉ lệ làm đúng trong thực tế và sai số của chúng.
- Phân biệt ba vùng: quá dễ, học được, ngoài tầm với. Mỗi vùng cần một cách xử lý riêng.
.pre Chương 2.8 (nhóm có phương sai bằng 0), F1 (Bernoulli, sai số chuẩn), C1 (ranh giới năng lực).
.next A2 (cách chọn đề khi huấn luyện), U6 (ScaleRL lọc prompt), C1.7 (curriculum bám theo ranh giới năng lực), U4 (entropy).
[[/]]

Khi dạy một đứa trẻ, bạn không đưa nó đề lớp một lẫn đề thi đại học trong cùng một buổi. Chọn và sắp dữ liệu theo độ khó để học hiệu quả hơn gọi là curriculum learning. Với kiểu huấn luyện dùng phần thưởng đúng/sai (RLVR, bài C1), chuyện này càng quan trọng, vì tín hiệu học phụ thuộc rất mạnh vào việc đề khó hay dễ **so với năng lực hiện tại** của mô hình.

## A1.1 | "Khó" đo bằng gì?

Đề không tự ghi độ khó lên mình. Ta phải nhìn vào những dấu hiệu gián tiếp, và mỗi dấu hiệu kể một phần câu chuyện:

- Pass@k của mô hình gốc: thử $k$ lần thì có lần nào đúng không. Thấp nghĩa là khó.
- Pass@k sau SFT: phần khó còn lại sau khi mô hình đã được dạy bằng lời giải mẫu.
- Phương sai phần thưởng: các câu trả lời cho cùng một đề có lúc đúng lúc sai, hay lúc nào cũng như nhau.
- Độ dài lời giải: lời giải càng dài thì đề thường càng khó.
- Độ phức tạp của việc kiểm tra: chấm đáp án đơn giản hay phải chạy cả một bộ kiểm thử.
- Độ phân vân của mô hình: chẳng hạn entropy khi nó đang giải.

Trong bài này ta dùng thước trực tiếp nhất là **tỉ lệ làm đúng** $p$: cho mô hình hiện tại làm một đề thật nhiều lần, bao nhiêu phần số lần nó đúng? Nó cũng chính là pass@1 của riêng đề ấy. Vì tính theo mô hình hiện tại nên $p$ sẽ đổi khi mô hình giỏi lên.

[[5 anim]]
% scene=curriculum id=anim-g6-difficulty-1
.lens Mỗi chấm là một đề. Kỹ năng tăng thì đề nào cũng dễ dần. Đề số mấy vào vùng xanh đầu tiên, và đề nào đã đi qua mất rồi?
[[/]]

[[6 conceptlab]]
% model=bestofn id=g6-difficulty-lab-1
.lens Tăng số lần thử $k$, rồi hạ phần đề giải được $c$. Có những đề mà thử thêm bao nhiêu lần cũng vô ích: chúng đặt ra mức trần của đường cong.
[[/]]

## A1.2 | Ba vùng, và vì sao hai đầu đều im lặng

Có $p$ rồi, làm sao biết $p$ bằng bao nhiêu thì đề dạy được? GRPO sinh $G$ câu trả lời cho mỗi đề, rồi chấm từng câu hơn hay kém trung bình của nhóm. Vậy ta chỉ cần xem trong nhóm có gì để so không.

[[8 cards2]]
.cards
- Quá dễ :: Câu nào cũng đúng, phần thưởng bằng nhau, advantage bằng 0. Mô hình đã biết rồi nên không có gì để học.
- Vừa sức :: Có câu đúng, có câu sai. Advantage tách rõ hai phe, và mô hình biết nên nghiêng về phía nào.
- Quá khó :: Câu nào cũng sai, phần thưởng cùng bằng 0, advantage cũng bằng 0. Mô hình cần học nhưng không có ai làm mẫu.
[[/]]

Công thức advantage của GRPO nói đúng điều ấy. Tử số so một câu với trung bình nhóm, còn mẫu số đo xem điểm trong nhóm tản ra bao nhiêu:

[[9 mathdeep]]
% công thức (giữ nguyên): \hat{A}_i=\dfrac{r_i-\mathrm{mean}(r)}{\mathrm{std}(r)},\qquad \mathrm{std}(r)=\sqrt{p(1-p)}\;\;(\text{reward nhị phân})
.name Vì sao advantage biến mất ở hai đầu
.read
- \hat{A}_i :: Advantage của câu trả lời thứ $i$ trong GRPO: nó hơn hay kém trung bình nhóm, tính theo đơn vị độ lệch chuẩn.
- \mathrm{std}(r)=\sqrt{p(1-p)} :: Độ lệch chuẩn của phần thưởng đúng/sai khi tỉ lệ đúng là $p$.
- p=0\text{ hoặc }p=1 :: Độ lệch chuẩn bằng 0, công thức thành $0/0$. Mã thật phải cộng thêm một $\varepsilon$ nhỏ hoặc bỏ nhóm. Khi đó phần advantage bằng 0, còn các phần khác của loss như KL, entropy hay teacher vẫn có thể khác 0.
.whole Với phần thưởng đúng/sai, độ lệch chuẩn là $\sqrt{p(1-p)}$: lớn nhất ở $p=0{,}5$, bằng 0 khi cả nhóm cùng đúng hoặc cùng sai. Nó cho biết nhóm có gì để so, nhưng chưa phải là độ lớn của gradient GRPO.
.intuition GRPO chỉ biết so các câu **trong cùng một nhóm**. Tám câu giống hệt nhau về điểm thì không câu nào đáng khen hơn câu nào.
.origin Đây là hệ quả của việc chuẩn hóa theo nhóm ở Chương 2. Đề hữu ích là đề tạo ra kết quả lẫn lộn.
[[/]]

[[10 viz]]
% id=a1sig
[[/]]

[[11 code]]
.title Tỉ lệ đúng và tỉ lệ nhóm có tín hiệu
.prompt Trước khi chạy, hãy đoán: đề có $p=0{,}1$ thì bao nhiêu phần trăm nhóm 8 câu có cả đúng lẫn sai? Rồi viết mã in ra $\sqrt{p(1-p)}$ và đếm bằng mô phỏng tỉ lệ nhóm có độ lệch chuẩn lớn hơn 0, với $p$ từ 0 tới 1.
.explain Độ lệch chuẩn cao nhất ở $p=0{,}5$ và bằng 0 ở hai đầu. Tỉ lệ nhóm có tín hiệu là $0{,}993$ ở $p=0{,}5$, còn khoảng $0{,}58$ ở $p=0{,}1$ và $p=0{,}9$. Mục sau sẽ tính con số này bằng công thức và ra $0{,}570$: chênh lệch nhỏ ấy là nhiễu của mô phỏng. DAPO dùng thẳng quan sát này: "dynamic sampling" bỏ các nhóm toàn đúng và toàn sai để batch nào cũng có cái để học.
[[/]]

:::key DAPO dùng ý này thế nào
DAPO sinh thêm nhóm cho tới khi batch đầy những nhóm có ít nhất một câu đúng và một câu sai, theo bộ chấm của bài báo. Trong các nhóm ấy, các câu nhận hệ số khác nhau. Gradient thật ra sao thì còn tùy score, tỉ số xác suất và mặt nạ. [DAPO §3.2](https://arxiv.org/html/2503.14476v2#S3.SS2)
:::

## A1.3 | Tính chính xác: bao nhiêu nhóm có tín hiệu?

Đếm bằng mô phỏng thì được, nhưng trường hợp này tính tay còn nhanh hơn. Một nhóm im lặng theo đúng hai cách: cả $G$ câu cùng đúng, hoặc cả $G$ câu cùng sai. Hai chuyện ấy không thể xảy ra cùng lúc, nên cứ lấy 1 trừ đi cả hai là xong.

[[14 mathdeep]]
% công thức (giữ nguyên): P(\text{có tín hiệu})=1-p^{G}-(1-p)^{G},\qquad \operatorname{Var}(R)=p(1-p)\quad\text{(proxy reward, không phải chuẩn gradient)}
.name Xác suất một nhóm có cả câu đúng lẫn câu sai
.read
- p :: Tỉ lệ làm đúng thật sự của đề này với policy hiện tại.
- p^G :: Xác suất cả $G$ câu đều đúng. Khi đó advantage bằng 0.
- (1-p)^G :: Xác suất cả $G$ câu đều sai. Advantage cũng bằng 0.
- p(1-p) :: Phương sai của phần thưởng đúng/sai. Với một policy chỉ có đúng một quyết định Bernoulli, đây cũng chính là độ lớn gradient (bài F3.4). Với mạng nhiều tham số thì không còn như vậy.
.whole Nếu các câu trả lời độc lập và cùng tỉ lệ đúng $p$, phần còn lại sau khi trừ hai trường hợp im lặng là xác suất nhóm có cả hai loại kết quả.
.intuition Với $G=8$, đề có $p=0{,}5$ gần như luôn cho tín hiệu (99%). Đề có $p=0{,}02$ hay $0{,}98$ chỉ cho tín hiệu khoảng 15% số lần, tức 85% số nhóm sinh ra không giúp được gì.
.origin Suy trực tiếp từ cách GRPO tính advantage theo nhóm (Chương 2). Dynamic sampling của DAPO và việc lọc nhóm có phương sai bằng 0 của ScaleRL đều bắt đầu từ quan sát này.
[[/]]

Thay số cho đề khó $p=0{,}1$ với $G=8$. Cả tám câu cùng đúng thì gần như không bao giờ, $0{,}1^8$ chỉ là một phần trăm triệu. Cả tám câu cùng sai thì hay gặp hơn nhiều: $0{,}9^8\approx0{,}43$. Lấy $1$ trừ đi cả hai, còn khoảng $0{,}57$.

Một nửa công thức này bạn đã gặp ở C1. Phần $1-(1-p)^G$ là xác suất có ít nhất một câu đúng trong $G$ lần thử, tức pass@G. GRPO đòi thêm một điều nữa là phải có ít nhất một câu sai, nên ta trừ tiếp $p^G$. Vì vậy pass@G của đề càng dễ càng cao, còn tỉ lệ nhóm có tín hiệu thì lên tới đỉnh ở $p=0{,}5$ rồi đi xuống.

[[15 code]]
.title Bảng tín hiệu theo tỉ lệ làm đúng
.prompt Với $G=8$, hãy tính xác suất nhóm có tín hiệu và phương sai $p(1-p)$ cho các $p$ từ $0{,}02$ tới $0{,}98$. Bảng có đối xứng không? Vì sao một đề quá dễ lại "vô dụng" y như một đề quá khó?
.explain Bảng đối xứng quanh $0{,}5$. Trong vùng $0{,}3$ tới $0{,}7$, hơn 94% số nhóm có tín hiệu và phương sai gần cực đại. Ở $0{,}1$ hay $0{,}9$ chỉ còn 57% số nhóm có tín hiệu, và phương sai nhỏ đi gần 3 lần. Ở $0{,}02$ hay $0{,}98$ chỉ còn 15%. Đó là lý do ScaleRL bỏ những đề đã đạt tỉ lệ đúng từ $0{,}9$ trở lên: vừa mất ít, vừa tiết kiệm được nhiều.
[[/]]

:::far Nhóm hai câu và một cặp sở thích
Cho $G=2$ thì $1-p^2-(1-p)^2=2p(1-p)$, đúng bằng hai lần phương sai của phần thưởng. Hai đường cong trong bài chỉ là một, và khi $G$ lớn lên thì đường tín hiệu mới phẳng dần ở giữa. Nhóm hai câu có một đúng một sai cũng chính là một cặp thắng–thua mà DPO cần (DP1). Vậy nếu bạn tự sinh cặp từ policy rồi cho máy chấm đúng sai, đề quá dễ và quá khó sẽ hiếm khi cho ra cặp nào, y như ở GRPO.
:::

## A1.4 | Nhưng làm sao biết $p$?

Mọi phép tính ở trên đều bắt đầu bằng "cho $p$". Ngoài đời không ai cho cả. Có ba cách ước lượng, và cách nào cũng phải trả giá:

- Đo trước bằng mô hình gốc: sinh nhiều câu cho mỗi đề trước khi huấn luyện. Chính xác nhưng tốn kém, và lỗi thời rất nhanh vì policy cứ thay đổi.
- Đo dọc đường từ các rollout gần đây: dùng luôn những nhóm $G$ câu đã sinh. Miễn phí nhưng nhiễu. Với $G=8$ và $p=0{,}5$, sai số chuẩn của ước lượng $\hat p$ là $\sqrt{p(1-p)/G}\approx0{,}18$ (bài F1), nên một đề vừa sức rất dễ trông như đề khó. Cách này cũng luôn chậm một nhịp so với policy.
- Dùng dấu hiệu thay thế ở A1.1: độ dài lời giải, loss của mô hình, điểm của một mô hình chuyên chấm độ khó. Rẻ, nhưng chỉ tương quan với tỉ lệ làm đúng thật.

## A1.5 | Ba vùng, ba cách xử lý

Ở A1.2 ta chia ba vùng để hiểu. Giờ đã đo được $p$, ta chia lại để hành động.

[[19 cards2]]
.cards
- Quá dễ, $p$ gần 1 :: Hầu như không cho tín hiệu, lại có thể khiến entropy sụp nhanh hơn (bài U4). Lấy thưa đi hoặc bỏ khỏi tập huấn luyện.
- Học được, $p$ quanh $0{,}2$ tới $0{,}8$ :: Nơi RL hiệu quả nhất. Ưu tiên lấy mẫu ở đây, và theo dõi để cập nhật khi $p$ thay đổi (bài A2).
- Ngoài tầm với, $p\approx0$ :: RL thuần gần như không học được vì hầu như chẳng bao giờ có câu đúng. Cần thông tin từ bên ngoài: teacher dẫn đường, gợi ý, OPD (bài C1.7, Chương 3).
[[/]]

[[20 summary]]
.items
- Với $G\ge2$ câu trả lời độc lập, xác suất một nhóm có cả đúng lẫn sai là $1-p^G-(1-p)^G$.
- Xác suất ấy và phương sai $p(1-p)$ cùng lớn nhất ở $p=0{,}5$. Chuẩn của gradient thì còn phụ thuộc vào score của policy và cách tính loss.
- Tỉ lệ làm đúng có thể đo trước, đo dọc đường hoặc đoán qua dấu hiệu thay thế. Mỗi cách đánh đổi khác nhau giữa chi phí, độ trễ và độ nhiễu.
- Khi câu đúng quá hiếm, hãy cân nhắc đổi $G$, chọn đề khác, cho thêm phản hồi hoặc nhờ teacher, tùy ngân sách của bạn.
[[/]]

[[21 reflist]]
[[/]]

## A1.6 | Có tín hiệu rồi, gradient đã chắc khác 0 chưa?

Lấy đề có $p=0{,}1$ và $G=8$. Xác suất nhóm có cả đúng lẫn sai là $1-0{,}1^8-0{,}9^8\approx0{,}56953$. Tăng lên $G=16$, nó thành khoảng $0{,}81470$. Nghe như lời to, nhưng số câu mỗi nhóm cũng tăng gấp đôi. Thử với ngân sách 160 câu: $G=8$ cho 20 nhóm, trung bình $11{,}4$ nhóm có tín hiệu; $G=16$ chỉ cho 10 nhóm, trung bình $8{,}1$. Vậy "mỗi đề dễ có tín hiệu hơn" và "mỗi giây GPU được nhiều tín hiệu hơn" là hai chuyện khác nhau.

Giờ nhìn vào bên trong một nhóm có tín hiệu, chẳng hạn điểm là $[1,0,0,0]$. Trung bình $0{,}25$, độ lệch chuẩn $\sqrt{0{,}1875}\approx0{,}4330$. Câu đúng nhận $0{,}75/0{,}4330=\sqrt3\approx1{,}7321$, mỗi câu sai nhận $-0{,}25/0{,}4330=-1/\sqrt3\approx-0{,}5774$. Trung bình của $A^2$ bằng 1, và nhóm nào có tín hiệu cũng thế, vì ta vừa chia cho độ lệch chuẩn. Cho nên đừng nghĩ advantage của GRPO lớn theo độ lệch chuẩn của phần thưởng: phép chia đã xóa mối liên hệ đó. Bạn đã thấy điều này ở FN1, khi phạt $-3$ hay $-30$ cũng ra cùng một advantage.

Còn từ advantage tới gradient thật vẫn phải nhân với score $\nabla\log\pi$ (hướng làm câu ấy dễ xuất hiện hơn), với tỉ số xác suất, qua mặt nạ và phép cắt. Các vector score có thể cùng hướng, cũng có thể triệt tiêu nhau. Vì vậy một nhóm có đủ đúng và sai mới chỉ **mở ra khả năng** có gradient.

Chiều ngược lại cũng cần cẩn thận. Bạn thử một đề 8 lần và không lần nào đúng, thế vẫn chưa đủ để kết luận $p=0$. Ngay cả khi $p=0{,}1$, xác suất trượt cả 8 lần vẫn là $0{,}9^8\approx43\%$, con số ta vừa tính ở A1.3. Nếu loại vĩnh viễn những đề như vậy, bạn sẽ vứt đi nhiều đề học được. Hãy ghi độ khó kèm theo độ bất định, và thỉnh thoảng thử lại.

:::note Phần thưởng im lặng, loss vẫn có thể lên tiếng
Mọi con số trong bài chỉ nói về phần loss đến từ đúng/sai của một nhóm. Khi cả nhóm cùng điểm, phần đó bằng 0, nhưng KL, entropy hoặc loss từ teacher vẫn có thể cập nhật mô hình.
:::

## A1.7 | Khi chính bộ chấm cũng nhầm

Từ đầu tới giờ ta tin bộ chấm tuyệt đối. Thử một đề mà mô hình **luôn** làm sai, nhưng bộ chấm cho qua nhầm với xác suất $0{,}1$, độc lập giữa các câu. Với $G=4$, tỉ lệ nhóm có cả hai nhãn là $1-0{,}1^4-0{,}9^4\approx0{,}3438$. Trên giấy, đề này trông như đang ở vùng học được. Thực ra mô hình đang được khen vì những câu sai. Vì thế trước khi dùng tỉ lệ nhóm có tín hiệu để điều khiển curriculum, hãy kiểm tra độ chính xác của bộ chấm riêng cho từng mức độ khó.

Giả định độc lập cũng có thể vỡ. Nếu các câu trong nhóm hay đúng cùng nhau, sai cùng nhau, công thức $1-p^G-(1-p)^G$ sẽ lạc quan quá mức. [GR1](lesson:gr-group-design) có hai tình huống cùng tỉ lệ đúng $0{,}5$, cùng nhóm bốn câu, mà tỉ lệ nhóm có tín hiệu là $0{,}875$ và $0{,}5888$: ở tình huống sau, cả nhóm bị kéo về cùng một phía.

Vì những lẽ ấy, trong thực tế hãy lưu cả số câu đúng, tổng số câu và số lần thử lại theo từng họ đề. Có số đếm thì sau này tính lại gì cũng được, còn cái nhãn "khó" hay "dễ" thì không.

[[30 quiz]]
.qs
Q: Với $G=8$ và $p=0{,}98$, xác suất một nhóm có cả câu đúng lẫn câu sai khoảng bao nhiêu?
A) 99%
*B) 15%
C) 50%
D) 0%
E: $1-0{,}98^8-0{,}02^8\approx0{,}149$, với giả định các câu độc lập. Dù mỗi câu hầu như chắc đúng, vẫn có lúc một câu trong tám bị trượt.

Q: Một đề có tỉ lệ làm đúng gần 0. Cách xử lý nào hợp lý?
A) Lấy đề đó thường xuyên hơn
*B) Đưa thông tin từ bên ngoài vào: teacher dẫn đường, gợi ý hoặc OPD
C) Tăng learning rate
D) Giữ nguyên mọi thứ và chờ
E: RL thuần học bằng cách củng cố câu đúng, mà ở đây gần như không có câu đúng nào. Đây là lý do ra đời của curriculum bám theo ranh giới năng lực (bài C1.7).

Q: Vì sao trong GRPO cả đề quá dễ lẫn đề quá khó đều hầu như không cho gradient?
A) Vì learning rate quá nhỏ
*B) Vì cả nhóm cùng điểm nên advantage của mọi câu bằng 0
C) Vì những đề đó có quá ít dữ liệu
D) Vì phần thưởng của chúng âm
E: GRPO chỉ so các câu trong nhóm với nhau. Cùng đúng hay cùng sai thì trừ trung bình xong đều ra 0.

Q: Phương sai $p(1-p)$ của phần thưởng đúng/sai lớn nhất ở đâu?
A) $p=0$
B) $p=1$
*C) $p=0{,}5$
D) $p=0{,}25$
E: Tại $0{,}5$ nó bằng $0{,}25$. Đây là nơi kết quả khó đoán nhất, và cũng là giữa vùng học được.

Q: Với phần thưởng đúng/sai, dynamic sampling của DAPO giữ lại nhóm nào?
A) Chỉ nhóm toàn đúng
*B) Nhóm có cả câu đúng và câu sai theo bộ chấm
C) Chỉ nhóm toàn sai
D) Mọi nhóm
E: Có đủ hai loại nhãn thì các câu mới nhận hệ số khác nhau. Gradient cuối cùng còn tùy các phần khác của loss và cách lấy trung bình.
[[/]]
