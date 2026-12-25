@lesson u-mira | U11 | MIRA: tách "nên điều tra gì tiếp" khỏi "điều tra như thế nào" cho agent nghiên cứu dài hạn
@sig meaning.h3.p.key.anim.conceptlab.h3.mathdeep.h3.cards2.p.h3.ol.h3.p.mathdeep.p.anim.h3.p.cards2.h3.p.h3.p.h3.code.warn.summary.reflist.quiz
@title
MIRA: dạy agent chọn việc đáng điều tra tiếp theo
@short
MIRA: chọn việc điều tra tiếp
@lede
Một agent làm nghiên cứu nhiều giờ liền chạy hàng triệu token, nhưng chỉ có vài chục lần nó thật sự phải chọn: thử giả thuyết nào, bỏ hướng nào, khi nào dừng. Chọn sai thì rất lâu sau mới biết. MIRA (Meta, 10/2026) tách những lần chọn đó ra thành hành động riêng để có thể học chúng.
@studio
- Kể cho một người bạn vì sao trong MIRA, một thí nghiệm chạy ba tiếng chỉ được tính là một bước. Dùng một ví dụ đời thường, rồi nói xem cách nhìn ấy làm mất đi thông tin gì.
- Cho chuỗi chất lượng $0{,}20;\ 0{,}35;\ 0{,}30;\ 0{,}50$. Tự suy công thức $G_t=\bar q_T-\bar q_{t-1}$ từ định nghĩa phần thưởng, rồi giải thích vì sao bước tụt xuống $0{,}30$ không bị phạt.
- Lấy một dự án của bạn và vẽ ranh giới: đâu là quyết định, đâu là thực thi, bản ghi chung nằm ở đâu? Đề xuất một phép thử với cùng số token để phân biệt "agent phân bổ công sức tốt hơn" với "agent chỉ nghĩ nhiều hơn".
@body

[[0 meaning]]
.why Từ đầu khóa tới giờ ta dạy mô hình viết một câu trả lời. Bài này chuyển sang dạy một quá trình dài: agent chạy hàng giờ, qua hàng chục thí nghiệm, vượt xa độ dài ngữ cảnh. Câu hỏi của MIRA là **có học được việc nên điều tra gì tiếp theo, từ hậu quả đến muộn của những lần chọn trước hay không**. Nó nối thẳng với gán công (A4), agent (A5) và câu hỏi nghiên cứu của riêng bạn (D5). Bài này lo phần đặt bài toán và kiến trúc, U12 lo phần huấn luyện.
.learn
- Mô tả việc nghiên cứu như một quá trình quyết định, trong đó mỗi hành động là một quyết định nghiên cứu chứ không phải một token.
- Vẽ lại kiến trúc MIRA: bản ghi bền vững, bộ phận ra quyết định, executor mới ở mỗi vòng, và curator.
- Phân biệt phản hồi proxy với phản hồi gold, và tự kiểm tra công thức return thu gọn khi thưởng theo cải thiện kỷ lục.
- Đọc đúng kết quả của MIRA trước khi huấn luyện, trong đó có khái niệm "quán tính chiến lược".
.pre R1 (trạng thái, hành động, phần thưởng), R23 (hành động kéo dài nhiều bước), GR2 (chia công trong một lời giải), W3.6 (tìm kiếm để cải thiện policy). A5 sẽ dựng agent từ đầu.
.next U12 (MIRA-AC, nơi policy và critic được huấn luyện), AG6 (nén ngữ cảnh khi lịch sử quá dài), D5 (tự làm một nghiên cứu nhỏ).
[[/]]

## U11.1 | Vài chục lần chọn giữa hàng triệu token

Hãy hình dung bạn làm luận văn. Phần lớn thời gian bạn viết mã, chạy thí nghiệm, vẽ hình. Thế nhưng khi nhìn lại, thứ quyết định luận văn hay dở lại là vài buổi chiều: hôm bạn quyết định bỏ một hướng, hôm bạn chọn kiểm tra lại một kết quả lạ thay vì chạy tiếp.

Agent nghiên cứu cũng vậy. Khi bằng chứng dày lên, nó phải chọn giả thuyết nào cần kiểm chứng, kết quả nào cần xác nhận, hướng nào nên tinh chỉnh hay bỏ, và lúc nào thì dừng. Những lần chọn này khó học vì ba lý do.

- Chúng dựa trên bằng chứng từ rất nhiều thí nghiệm, nhiều tới mức nhanh chóng tràn khỏi cửa sổ ngữ cảnh.
- Chúng rất **thưa**, nằm rải rác trong một chuỗi thực thi dài hơn nhiều.
- Hậu quả của chúng đến muộn. Một thí nghiệm thất bại có thể loại được một giả thuyết quan trọng, còn một hướng trông đầy hứa hẹn có thể dẫn vào ngõ cụt.

Vì thế chất lượng của cả cuộc nghiên cứu thường phụ thuộc vào chuyện *điều tra cái gì tiếp theo* nhiều hơn là vào kết quả của từng lần điều tra.

:::key Câu hỏi trung tâm của bài báo
Một agent nghiên cứu có thể học cách chọn việc điều tra tiếp theo, từ những gì xảy ra về sau của các quyết định trước, hay không?

Bài báo gọi đây là bài toán **meta-reasoning**, theo nghĩa của Russell & Wefald (1991): một agent có tài nguyên hữu hạn phải chọn phép tính nào đáng làm tiếp và khi nào nên dừng tính. Với agent nghiên cứu, mỗi "phép tính" là cả một **lần điều tra**.
:::

[[4 anim]]
% scene=mcts id=anim-u-mira-1
.lens Tách hai việc trong hoạt cảnh: chọn nhánh nào để đi, và đi hết nhánh đó. MIRA chỉ học việc thứ nhất.
[[/]]

[[5 conceptlab]]
% model=return id=u-mira-lab-1
.lens Đẩy phần thưởng về cuối chuỗi rồi đổi hệ số chiết khấu. Quyết định đầu tiên còn nhận được bao nhiêu công cho kết quả đến muộn?
[[/]]

## U11.2 | Một thí nghiệm ba tiếng cũng chỉ là một bước

Muốn dùng RL, ta phải trả lời: đâu là một hành động? Ở R1.5, mỗi token là một hành động. Áp dụng y nguyên cho agent nghiên cứu thì một episode có hàng triệu hành động, còn phần thưởng thì đếm trên đầu ngón tay. Chia công kiểu gì cũng loãng.

MIRA đổi độ phóng đại. Hành động là cả một quyết định nghiên cứu. Mọi thứ xảy ra sau đó, từ viết mã, gọi công cụ tới chờ thí nghiệm, đều được gói vào phần "môi trường phản hồi".

[[7 mathdeep]]
% công thức (giữ nguyên): o_t=C(H_t),\quad a_t\sim\pi_\theta(\cdot\mid o_t),\quad H_t\xrightarrow{\,a_t,\;\mathcal{E}\,}H_{t+1},\quad \xi_t=(o_t,\,a_t,\,r_t,\,o_{t+1},\,d_t)
.name Quá trình quyết định ở cấp nghiên cứu
.read
- H_t :: Toàn bộ trạng thái nghiên cứu ngay trước quyết định $t$: sản phẩm hiện có, bằng chứng đã thu, ngân sách còn lại.
- C :: Curator, một thành phần cố định. Nó chọn ra phần bằng chứng liên quan để dựng quan sát $o_t=C(H_t)$, thay vì đưa cho policy cả lịch sử.
- a_t :: Toàn bộ phản hồi của policy: phần suy luận, kèm một lệnh làm việc (work order) cho lần điều tra tiếp theo hoặc lệnh dừng.
- \mathcal{E} :: Executor nhận lệnh và làm. Nó có thể sinh rất nhiều lượt, gọi công cụ, chạy thí nghiệm. Tất cả nằm trong một lần chuyển trạng thái.
- d_t :: Cờ báo episode thật sự kết thúc. Đặt lại ngữ cảnh, khởi động lại executor hay hết một batch đều không làm $d_t=1$.
.whole Một quyết định là một hành động. Một lần điều tra, dù dài bao lâu, là đúng một chuyển trạng thái $\xi_t$. Nhờ vậy những lần chọn hướng đi được tách khỏi khối tính toán khổng lồ dùng để thực hiện chúng.
.intuition Đây vẫn là một MDP, chỉ là nhìn từ xa hơn so với Bài R1.5. Mỗi episode chỉ có vài chục hành động, nhưng mỗi hành động kéo theo hậu quả lớn và có thể mất hàng giờ. Một lệnh làm việc nêu ba điều: mục tiêu, cách tiếp cận đề xuất, và tiêu chí để biết lần điều tra ấy thành công hay không.
.origin Mục 2 của bài báo (Samanta, Efroni, Sajda, Hassani, Goyal; Meta, 10/2026). Khái niệm meta-reasoning đến từ Russell & Wefald, "Principles of Metareasoning" (1991).
[[/]]

:::far Lệnh làm việc là một option
Ở [R23](lesson:rl-options), option là hành động kéo dài nhiều bước: chọn một lần, rồi để nó chạy tới lúc dừng. Lệnh làm việc đúng là như vậy. R23 dặn rằng Bellman phải biết thời gian đã trôi. MIRA không chiết khấu, nên return không phân biệt lệnh mười phút với lệnh ba giờ; thời gian chỉ hiện ra qua ngân sách còn lại trong $H_t$ và giới hạn số quyết định. Nếu phải trả tiền GPU, bạn có muốn tính thời gian vào phần thưởng không?
:::

## U11.3 | Ai làm việc gì trong MIRA?

Định nghĩa trên nhắc tới curator, executor và một trạng thái $H_t$ chứa mọi thứ. Ngoài đời, ngữ cảnh của mô hình thì có hạn, còn cuộc nghiên cứu thì dài. MIRA giải quyết bằng cách không bắt mô hình nhớ. Mọi thứ đáng nhớ được ghi ra ngoài, và mỗi bộ phận chỉ đọc phần mình cần.

[[9 cards2]]
.cards
- Bản ghi bền vững :: Mỗi nhiệm vụ có một kho Git sống suốt episode, chứa sản phẩm hiện tại, các thí nghiệm và kết quả, phân tích, mã hoặc chứng minh, cùng biên bản bàn giao của các executor trước. Ngữ cảnh của mô hình chỉ là tạm thời, còn kho Git mới là $H_t$.
- Bộ phận ra quyết định (outer-loop meta-reasoner) :: Tới mỗi ranh giới quyết định, curator dựng $o_t$ từ bản ghi. Policy đọc, suy luận, rồi viết một lệnh làm việc hoặc lệnh dừng. Nó là người phân bổ phần công sức tiếp theo.
- Executor mới ở mỗi vòng :: Mỗi lệnh làm việc khởi động một agent thực thi hoàn toàn mới (bài báo dùng bộ khung Codex), có lệnh, hướng dẫn nhiệm vụ cố định và quyền vào workspace. Làm xong, nó cập nhật sản phẩm và commit một biên bản ghi bằng chứng cùng các câu hỏi còn mở. Sau mỗi quyết định, ngữ cảnh của cả hai vòng đều được đặt lại.
[[/]]

Không phải bộ phận nào cũng được huấn luyện, và Bảng 1 của bài báo vạch rõ ranh giới. **Có huấn luyện:** policy viết suy luận và lệnh, cùng critic dự báo return còn lại mà bạn sẽ gặp ở U12. **Không huấn luyện:** curator, executor, các công cụ và bộ đánh giá. Kho Git là trạng thái chứ không phải mô hình.

Vạch ranh giới như vậy được hai điều. Việc học trở nên khả thi vì chỉ có một phần nhỏ phải thay đổi. Và việc gán công có biên giới sạch: chỉ các token trong phản hồi quyết định mới nhận loss.

## U11.4 | Đi hết một episode

Ghép các mảnh lại, một episode chạy như sau:

1. Curator đọc bản ghi ban đầu và dựng quan sát $o_1=C(H_1)$.
2. Policy viết $a_t$. Nếu đó là lệnh dừng, sản phẩm hiện tại được nộp, phần thưởng cuối được trả và $d_t=1$.
3. Nếu là lệnh làm việc, một executor mới chạy và cập nhật bản ghi thành $H_{t+1}$. Môi trường trả về $r_t$ và $d_t$, trong đó $d_t=1$ nếu đã chạm giới hạn $T_{\max}$.
4. Lưu lại $\xi_t$. Nếu chưa kết thúc, curator dựng $o_{t+1}=C(H_{t+1})$ và vòng lặp tiếp tục.

Để ý rằng policy không bao giờ thấy trực tiếp những gì executor đã làm. Nó chỉ thấy phần được ghi lại, sau khi đã qua tay curator. Ta sẽ trở lại điểm này ở U11.8.

## U11.5 | Thưởng thế nào khi một bước lùi có thể là bước đúng?

Vòng lặp còn thiếu $r_t$. Trong lúc nghiên cứu, agent nhận phản hồi **proxy**, một chỉ số rẻ, đo được nhiều lần để biết mình đang tiến hay lùi. Chỉ sau khi nộp, sản phẩm mới được chấm bằng **gold**, và agent không bao giờ thấy điểm gold trong episode. Ngoài đời cũng thế: ta thử trên mô phỏng nhiều lần, còn thí nghiệm in vivo hay hệ thống sản xuất thật thì đắt và đến sau cùng. Hai thước đo này không nhất thiết xếp hạng sản phẩm giống nhau.

Giờ phải biến proxy thành phần thưởng. Nếu thưởng theo mức tăng giảm của từng bước, agent sẽ sợ thử cái mới vì thử hỏng là bị trừ điểm. MIRA chỉ thưởng khi kỷ lục được nâng lên: phần thưởng của một bước là kỷ lục mới trừ kỷ lục cũ. Cộng ba bước liền nhau, ta được

$$(\bar q_1-\bar q_0)+(\bar q_2-\bar q_1)+(\bar q_3-\bar q_2)=\bar q_3-\bar q_0$$

Mỗi kỷ lục ở giữa xuất hiện hai lần, một cộng một trừ, nên gạch đi hết. Cộng bao nhiêu bước cũng thế, và công thức dưới đây viết điều ấy cho tổng từ bước $t$ tới cuối.

[[15 mathdeep]]
% công thức (giữ nguyên): \bar{q}_t=\max_{0\le u\le t}q_u,\qquad r_t^{\text{proxy}}=\bar{q}_t-\bar{q}_{t-1},\qquad G_t^{\text{proxy}}=\sum_{u=t}^{T}r_u^{\text{proxy}}=\bar{q}_T-\bar{q}_{t-1}
.name Thưởng theo cải thiện kỷ lục và return thu gọn
.read
- q_t\in[0,1] :: Chất lượng proxy sau quyết định $t$, đã đưa về khoảng $[0,1]$. $q_0$ là chất lượng lúc xuất phát.
- \bar{q}_t :: Kỷ lục, tức chất lượng cao nhất từ đầu tới giờ.
- r_t^{\text{proxy}}\ge0 :: Phần kỷ lục được nâng lên ở bước $t$. Thử hỏng thì nhận 0, không bị trừ.
- G_t=\bar{q}_T-\bar{q}_{t-1} :: Tổng phần thưởng từ bước $t$ tới cuối. Các kỷ lục ở giữa triệt tiêu nhau, chỉ còn kỷ lục cuối trừ kỷ lục ngay trước bước $t$.
.whole Return của một quyết định là kỷ lục còn tăng thêm được bao nhiêu kể từ lúc đó. Một nước đi hỏng ở giữa đường không bị trừ điểm, nhưng tự nó cũng không mang về điểm nào.
.intuition Leo núi thì tính đỉnh cao nhất đã tới, không tính từng bước chân. Có những lần thử hỏng rất đáng giá vì loại được một giả thuyết sai, mà phần thưởng tức thời lại bằng 0. Đó là lý do U12 cần một critic biết nhìn ra giá trị của tiến độ dở dang.
.origin Mục 2.2 của bài báo. Mỗi môi trường có một phép biến đổi đơn điệu cố định để đưa chỉ số proxy về $q_t\in[0,1]$. Ví dụ ở BNLearn, $q_t=\operatorname{clip}\big((S_0-S_t)/S_0,0,1\big)$, với $S_t$ là khoảng cách Hamming có cấu trúc giữa đồ thị nộp và đồ thị thật, $S_0$ là khoảng cách ấy của đồ thị rỗng.
[[/]]

Thử với một chuỗi chất lượng: $0{,}20$ lúc đầu, rồi $0{,}35;\ 0{,}30;\ 0{,}50;\ 0{,}48;\ 0{,}62$. Kỷ lục đi theo là $0{,}20;\ 0{,}35;\ 0{,}35;\ 0{,}50;\ 0{,}50;\ 0{,}62$. Phần thưởng của năm quyết định là $0{,}15;\ 0;\ 0{,}15;\ 0;\ 0{,}12$.

Return của quyết định đầu tiên cộng tay được $0{,}42$, và công thức cũng cho $0{,}62-0{,}20=0{,}42$. Quyết định thứ hai tự nó thu về 0 vì chất lượng tụt xuống $0{,}30$. Vậy mà return của nó vẫn là $0{,}27$, bởi công trạng của những bước sau cũng được tính cho nó.

:::slow Thử hỏng mà vẫn được tính công?
Rút còn ba quyết định. Chất lượng từ $0{,}2$ lên $0{,}6$, tụt xuống $0{,}4$, rồi lên $0{,}9$. Phần thưởng là $0{,}4$; $0$; $0{,}3$. Return của quyết định thứ hai là $0+0{,}3=0{,}3$, của quyết định thứ ba cũng là $0{,}3$.

Bước hỏng và bước thành công nhận cùng con số, vì return chỉ kể chuyện xảy ra từ lúc ấy trở đi, chưa nói ai làm ra. Muốn tách chúng, phải biết trước mỗi quyết định ta vốn mong tiến thêm bao nhiêu, rồi trừ đi. Đó là việc của critic ở U12.
:::

Bạn đã gạch từng cặp như vậy ở [R13](lesson:rl-shaping), khi thưởng thêm theo potential, tức độ cao gắn cho mỗi trạng thái. Ở đây kỷ lục giữ vai độ cao. Khác một điểm: R13 cho độ cao ở đích bằng 0 để phần thưởng thêm không đổi bài toán, còn MIRA giữ nguyên kỷ lục cuối, vì đó chính là thứ nó muốn tối ưu.

Bài báo còn dùng một kiểu thưởng khác, *gold-binary*: mọi phần thưởng giữa chừng bằng 0, phần thưởng cuối là $Y\in\{0,1\}$, tức thành công hay không. Khi đó $G_t=Y$ cho mọi bước.

Trong cả hai kiểu, thứ ta muốn biết là $V^\pi(o_t)=\mathbb{E}_\pi[G_t\mid o_t]$. Hãy đọc kỹ phần điều kiện: đây là giá trị tính theo quan sát mà curator đã chọn lọc, không phải theo toàn bộ trạng thái nghiên cứu. Agent ở vào cảnh POMDP của R12, phải quyết định khi chỉ thấy một phần sự thật. Với gold-binary, nó chính là xác suất thành công.

[[17 anim]]
% scene=credit id=anim-u-mira-2
[[/]]

## U11.6 | Chưa huấn luyện gì, chỉ đổi cách tổ chức

Trước khi dạy policy, bài báo hỏi một câu khiêm tốn hơn: giữ nguyên mọi trọng số, chỉ sắp xếp lại cách làm việc như trên thì có ích không?

Họ so ba cách. Một là gọi thẳng mô hình. Hai là Codex, một phiên dùng công cụ liên tục. Ba là MIRA, giao mỗi lần điều tra cho một vòng Codex mới. Codex và MIRA dùng cùng mô hình nền, cùng bộ khung, cùng công cụ. MIRA chỉ thêm bước ra quyết định tường minh và việc đặt lại ngữ cảnh có chọn lọc. Trong ba kết quả dưới đây, một là làm toán, hai là thiết kế kiến trúc Transformer mới trong một ngân sách giờ cố định, chấm bằng loss (càng thấp càng tốt).

[[20 cards2]]
.cards
- Chứng minh định lý (IMOProofBench Advanced) :: Với GPT-5.5, điểm chấm chuẩn hóa trung bình tăng từ $67{,}1\%$ khi gọi thẳng lên $100\%$ với MIRA, giải đủ 30 bài trong cả ba lần thử. Với Qwen3.6-27B, MIRA hơn gấp đôi điểm gốc.
- Residual Matrix Transformer (24 giờ) :: Qua ba chiến dịch cùng thời lượng 24 giờ, MIRA đạt loss proxy và gold thấp nhất. Nó bỏ hướng chuẩn hóa và trộn chéo trục, chuyển sang điều khiển việc ghi cục bộ, rồi chọn các cổng ghi dư (residual-write gate) học được cho từng ô.
- Loop Transformer (48 giờ) :: MIRA đoán rằng áp dụng lặp đi lặp lại sẽ ghi đè mất trạng thái hữu ích. Khi cổng thích ứng không thắng nổi nội suy hằng số, nó giữ lại cách cập nhật rò rỉ (leaky) đơn giản. Sau đó nó tìm ra attention có dấu, tức trừ một lần đọc attention khỏi lần khác, và kiểm tra với đối chứng tương xứng trước khi mở rộng. NLL proxy và gold đều thấp hơn Codex và bản cài tham chiếu.
[[/]]

## U11.7 | Giỏi hơn, hay chỉ nghĩ nhiều hơn?

Đọc các con số trên, một người khó tính sẽ hỏi ngay: MIRA dùng nhiều token hơn, vậy có khi nó thắng chỉ vì nghĩ lâu hơn?

Bài báo kiểm tra bằng cách ép các baseline làm tiếp cho tới khi dùng đúng bằng số token đầu ra của MIRA trên từng bài. Kết quả là phần lớn khoảng cách biến mất, nên lời nghi ngờ kia đúng nhiều hơn sai.

Khoảng cách còn lại dồn vào bốn bài. Ở đó GPT-5.5 và Codex chủ yếu kéo dài hoặc vá những hướng chứng minh đang có, còn MIRA hay quay lại bằng chứng cũ và thử phương án khác. Để đo thói quen này, bài báo dùng **quán tính chiến lược**: trong các bước liên tiếp, bao nhiêu phần vẫn ở nguyên hướng cũ. Trung bình là $0{,}958$ khi gọi thẳng, $0{,}862$ với Codex và $0{,}772$ với MIRA.

Lấy một ví dụ nhỏ cho rõ cách tính. Chuỗi hướng đi AAAAAB có năm lần chuyển bước, bốn lần giữ nguyên hướng, nên quán tính là $4/5=0{,}8$. Chuỗi ABACBD không lần nào giữ, nên bằng $0{,}0$. Quán tính thấp nghĩa là đổi hướng thường xuyên. Tự nó chưa phải điều tốt: đổi hướng liên tục mà chẳng theo tới đâu cũng cho quán tính thấp.

## U11.8 | Curator giúp gọn, và cũng là nút thắt

Còn một món nợ từ U11.4: policy chỉ đọc phần bằng chứng mà curator chọn ra, không bao giờ đọc lại toàn bộ lịch sử. Làm vậy tiết kiệm được bao nhiêu, và mất gì?

Trong 400 episode huấn luyện MIRA-AC, mỗi episode trung bình xử lý 10,6 triệu token đầu vào. Bài báo ước tính trên chính các quỹ đạo đó: nếu phải mang ngữ cảnh cũ theo, dù giữ đầy đủ hay tự nén ở mốc 200 nghìn token, lượng đầu vào đều lớn hơn, và chênh lệch lộ ra khi lịch sử nghiên cứu dài thêm.

Cái giá là policy chỉ hành động được trên những gì curator đưa cho. Nếu curator bỏ sót một kết quả quan trọng, cả policy lẫn critic đều không có cách nào tự lấy lại. R12 đã nhắc rằng một bản tóm tắt đọc rất trôi chảy vẫn có thể thiếu đúng chi tiết cần cho quyết định; AG6 sẽ bàn kỹ cách kiểm tra chuyện đó.

## U11.9 | Tự dựng một MIRA đồ chơi

Bạn không cần mô hình lớn để thấy cấu trúc này hoạt động. Đoạn mã dưới đây kiểm tra công thức return thu gọn, cài phép đo quán tính, rồi chạy vòng lặp episode với hai policy viết tay.

[[26 code]]
.title Return thu gọn, quán tính và một vòng lặp MIRA thu nhỏ
.prompt Phần 1: với chuỗi chất lượng $q$ có lúc tụt, tính kỷ lục $\bar{q}$, phần thưởng $r_t$, rồi tính $G_t$ bằng hai cách, cộng trực tiếp và dùng $\bar{q}_T-\bar{q}_{t-1}$. Phần 2: viết hàm đo quán tính chiến lược. Phần 3: dựng vòng lặp episode (Thuật toán 1) với curator, policy và executor, trong một môi trường có ba hướng nghiên cứu mà khai thác mãi thì lợi ích cạn dần. So policy bám mãi một hướng với policy đổi hướng khi hết tiến bộ. Bạn đoán chênh nhau bao nhiêu?
.explain Phần 1: hai cách tính $G_t$ trùng khít, đều cho $0{,}42;\ 0{,}27;\ 0{,}27;\ 0{,}12;\ 0{,}12$. Ở quyết định thứ hai, $q$ tụt từ $0{,}35$ xuống $0{,}30$ mà $r=0$, không bị phạt. Phần 2: AAAAAB có quán tính $0{,}8$, ABACBD là $0{,}0$. Phần 3: sau 12 quyết định, policy bám một hướng chỉ đạt chất lượng trung bình $0{,}326$ vì hướng A cạn dần, còn policy biết đổi hướng đạt $0{,}682$ (quán tính $0{,}64$ ở episode mẫu). Các số này là của môi trường đồ chơi, không phải của bài báo. Điều đáng xem là cấu trúc: 12 quyết định cho đúng 12 chuyển trạng thái, và chia công sức cho các hướng ra sao quyết định chất lượng cuối cùng.
[[/]]

:::warn Bốn giới hạn chính bài báo đã nêu
**Curator và executor chưa được huấn luyện.** Policy chỉ hành động trên bằng chứng được đưa, và chỉ tiến bộ được qua những lần điều tra mà executor đủ sức làm.

**Phần huấn luyện dựa vào proxy,** mà proxy có thể xếp hạng khác gold.

**Chỉ có một cấu hình MIRA** được dùng trong các thí nghiệm huấn luyện, ở những độ dài điều tra mà hạ tầng hiện tại chịu được.

**Phân tích hành vi do LLM chấm** chỉ mô tả agent làm gì khác đi. Nó không cho biết hành vi nào gây ra kết quả tốt hơn.
:::

[[28 summary]]
.items
- Đơn vị điều khiển là quyết định nghiên cứu. Một quyết định (suy luận cộng lệnh làm việc hoặc lệnh dừng) là một hành động, cả lần điều tra sau đó là một chuyển trạng thái. Đặt lại ngữ cảnh không phải là kết thúc episode.
- MIRA gồm bản ghi Git bền vững, một policy ra quyết định (được huấn luyện), executor mới ở mỗi vòng và curator cố định (hai phần sau không huấn luyện).
- Proxy dẫn đường trong lúc nghiên cứu, gold chỉ chấm khi nộp. Thưởng theo cải thiện kỷ lục khiến return thu gọn thành $\bar{q}_T-\bar{q}_{t-1}$.
- Chưa huấn luyện, MIRA đã nâng điểm IMOProofBench Advanced của GPT-5.5 từ $67{,}1\%$ lên $100\%$, với quán tính $0{,}772$ so với $0{,}958$ khi gọi thẳng. Phần lợi còn lại sau khi cân bằng số token hợp với cách giải thích "phân bổ công sức tốt hơn", nhưng MIRA cũng đổi cả cách chọn và đặt lại ngữ cảnh, nên chưa tách được đâu là nguyên nhân.
- Curator giữ ngữ cảnh gọn, đổi lại nó là nút thắt: bằng chứng nào nó bỏ sót thì policy không thể lấy lại.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Executor chạy thí nghiệm suốt ba tiếng, sinh hàng chục nghìn token. Trong quá trình quyết định của MIRA, khoảng thời gian đó được tính là gì?
A) Hàng nghìn hành động, mỗi token một hành động
*B) Đúng một chuyển trạng thái giữa hai quyết định
C) Một episode riêng có phần thưởng riêng
D) Phần này bị bỏ qua, không ảnh hưởng tới trạng thái
E: Hành động là phản hồi quyết định của policy. Việc thực thi thuộc về môi trường: nó biến $H_t$ thành $H_{t+1}$, dài bao lâu cũng vậy.

Q: Chất lượng của thí nghiệm mới thấp hơn kỷ lục đang có. Với phần thưởng theo cải thiện kỷ lục, chuyện gì xảy ra?
A) Bị phạt đúng bằng mức tụt
*B) Phần thưởng của bước đó bằng 0
C) Được cộng một điểm khuyến khích khám phá
D) Episode kết thúc ngay
E: $r_t=\bar{q}_t-\bar{q}_{t-1}$, mà kỷ lục $\bar{q}$ không bao giờ giảm, nên $r_t\ge0$. Bước đó vẫn có thể có return dương nhờ những cải thiện đến sau.

Q: Một agent có quán tính chiến lược rất cao. Bạn sẽ thấy nó làm việc thế nào?
A) Đổi hướng nghiên cứu gần như ở mỗi bước
*B) Phần lớn các bước liền nhau vẫn theo cùng một hướng
C) Hoàn thành mỗi bước nhanh hơn các agent khác
D) Hay dừng sớm khi ngân sách còn nhiều
E: Quán tính là tỉ lệ các bước liên tiếp nằm trong cùng một hướng. Bài báo đo được $0{,}958$ khi gọi thẳng, $0{,}862$ với Codex và $0{,}772$ với MIRA.

Q: Trong các thí nghiệm của bài báo, bộ phận nào của MIRA không được huấn luyện?
A) Policy viết lệnh làm việc
B) Critic dự báo return còn lại
*C) Curator và executor
D) Không có, cả hệ thống được huấn luyện cùng lúc
E: Giữ hai phần này cố định làm việc học khả thi, và cho một biên giới gán công rõ ràng: chỉ phản hồi quyết định nhận loss.
[[/]]
