@lesson u-searchrl | U18 | Huấn luyện search agent bằng (Dr.) GRPO: bộ khung, reward, reward hacking và reward shaping
@sig meaning.h3.p.p.anim.conceptlab.h3.ul.p.p.h3.p.mathdeep.h3.p.p.h3.p.ul.p.h3.p.p.h3.p.ul.p.ul.h3.p.ul.anim.h3.p.ol.mathdeep.p.h3.p.p.ul.h3.p.ul.key.h3.p.ul.warn.h3.ul.h3.code.summary.reflist.h3.p.reflist.p.quiz
@title
Dạy một agent tìm tài liệu: nhật ký huấn luyện từ đầu đến cuối
@short
Dạy agent tìm tài liệu bằng GRPO
@lede
Bạn thưởng cho agent khi nó tìm được tài liệu. Vài bước sau reward tăng vọt, và bạn phát hiện nó đang bê về mọi thứ nó nhìn thấy. Bài này đi theo blog của Jasper Lu (17/9/2026), người đã huấn luyện gpt-oss-20b tìm tài liệu trong hồ sơ SEC, vấp phải đúng chuyện đó, và ghi lại từng quyết định cùng số liệu.
@studio
- Giải thích cho một bạn mới: vì sao người ta lấy mẫu vài lần rồi xem điểm cao nhất trước khi bắt đầu huấn luyện? Khi nào con số ấy cho biết đừng phí tiền chạy RL?
- Tự viết lại reward của bài: $F_4$, mức sàn $-0{,}2$, khoản thưởng cho trajectory recall. Với mỗi phần, nói nó chữa bệnh gì và mở ra kẽ hở nào. Vì sao thưởng theo số lần tìm kiếm lại dễ bị lợi dụng hơn?
- Bạn huấn luyện một agent đặt vé máy bay và thấy reward tăng đều, entropy tụt nhanh, còn điểm kiểm định đứng yên. Hãy nêu một giả thuyết, chọn ba con số cần xem tiếp, rồi thiết kế một lần chạy có thể bác bỏ giả thuyết của bạn.
@body

[[0 meaning]]
.why Các bài trước phần lớn nói về thuật toán: critic, clip, $\lambda$. Bài này nói về thứ ít được dạy hơn mà lại quyết định nhiều thành bại khi làm thật: **thiết kế môi trường và reward**, cùng thói quen **đọc số liệu để tìm bệnh**. Theo kinh nghiệm của tác giả, một reward tốt thay đổi cách agent tìm kiếm hiệu quả hơn việc sửa system prompt hay chỉnh công cụ. Bạn sẽ gặp ba chuyện rất điển hình. Reward lệch về một phía khiến agent gom mọi thứ. Một thói xấu lớn dần âm thầm trong khi điểm chính vẫn đẹp. Và một sửa đổi nhỏ trong reward làm thay đổi cả hành vi, theo cách chính tác giả cũng không giải thích hết được.
.learn
- Dùng best-of-N và số nhóm "không có tín hiệu" để biết một nhiệm vụ có đáng chạy RL hay không, và nhận ra khi nào lỗi nằm ở môi trường.
- Viết và giải thích reward $F_\beta$ với $\beta=4$, mức sàn $-0{,}2$ và thưởng trajectory recall; phân biệt thưởng cho **kết quả** với thưởng cho **hoạt động**.
- Đọc các thí nghiệm về learning rate, batch size và quy mô; nhận ra reward hacking và entropy collapse qua con số.
- Giải thích vì sao lỗi định dạng tự lan rộng khi bộ đọc quá dễ tính, và vì sao kết quả của việc phạt lỗi ấy khiến tác giả ngạc nhiên.
.pre Chương 2 (GRPO), U1 (vì sao bỏ phép chia cho độ lệch chuẩn), N1 (precision, recall, F1), U8.3 (lấy trung bình nhóm làm mốc), B6 (kẽ hở của reward).
.next U19 (gom các căn bệnh khi huấn luyện lại và cách soát), FN1 (nhóm đồng điểm im lặng thường xuyên cỡ nào) và FW3 (tự chạy GRPO bằng TRL).
[[/]]

## U18.1 | Bài toán, dữ liệu và thuật toán

Agent ở đây là một **search subagent**. Nhận một câu hỏi, nó tìm cho đủ tài liệu liên quan rồi giao cho một agent khác trả lời; bản thân nó **không** trả lời. Mỗi nhiệm vụ gồm một truy vấn, một kho văn bản, một danh sách sự kiện (fact) cần chứng minh, và với mỗi sự kiện là những tài liệu chứng minh được nó.

Tác giả dựa lỏng theo bài báo Harness-1 (Jiang và cộng sự) và dùng phần dữ liệu RL của họ: 3.453 truy vấn trên 37.113 hồ sơ SEC, cắt thành 2.115.106 đoạn. Mỗi truy vấn có phần mở đầu và một câu hỏi, với 3, 5 hoặc 7 sự kiện. Agent phải tìm bằng chứng cho cả phần mở đầu lẫn câu trả lời. Bản gốc coi câu trả lời quan trọng hơn, còn ở đây hai phần ngang nhau.

Chạy hết chừng ấy rất tốn, nên tác giả bắt đầu nhỏ: 256 truy vấn để huấn luyện, 32 truy vấn để đánh giá, kho rút gọn còn 124.395 đoạn. Các lần chạy lớn dùng 1.024 truy vấn trên 237.533 đoạn. Mô hình là **gpt-oss-20b với LoRA hạng 32**, tức là trọng số gốc đứng yên và chỉ một phần thêm vào rất gọn được học (B4), huấn luyện qua Tinker API của Thinking Machines.

Thuật toán là **Dr. GRPO**. Lấy một truy vấn, cho agent chạy $N$ lần để được một nhóm. Chấm điểm từng rollout, trừ đi trung bình nhóm để có advantage, rồi cập nhật policy theo advantage. GRPO gốc còn chia cho độ lệch chuẩn của nhóm; [Dr. GRPO](lesson:u-drgrpo) bỏ bước chia này. Lý do: nếu tám rollout gần như giống nhau, độ lệch chuẩn rất nhỏ, chia cho nó thì advantage phình to. Bản cập nhật sẽ bị chi phối bởi đúng những truy vấn mà policy vốn đã làm nhất quán, chẳng còn bao nhiêu để học.

Để dễ theo dõi, tác giả huấn luyện hoàn toàn đồng bộ. Bên sinh và bên huấn luyện không lệch nhau (Tinker mặc định như vậy), mỗi batch chỉ cập nhật một lần, nên cũng không cần clip tỉ lệ.

[[4 anim]]
% scene=rlloop id=anim-u-searchrl-1
.lens Ở bài này, mỗi lần gọi công cụ là một hành động, kết quả tìm kiếm trả về là điều agent quan sát được, và điểm chỉ đến khi cả lượt tìm kết thúc.
[[/]]

[[5 conceptlab]]
% model=search id=u-searchrl-lab-1
.lens Một ví dụ nhỏ về tìm kiếm: chọn bước đầu tốt nhất có khi lại dẫn vào ngõ cụt. Agent tìm tài liệu cũng gặp chuyện này khi vội bám vào từ khóa đầu tiên.
[[/]]

## U18.2 | Agent được cầm những công cụ nào?

Bộ khung (harness) là toàn bộ thế giới của agent: công cụ, luật kết thúc, giới hạn và cách chấm. Tác giả cố ý giữ nó đơn giản, chỉ có tìm theo từ ngữ, không có tìm theo ngữ nghĩa.

- **Để tìm:** `bm25_search` xếp hạng mọi đoạn theo độ trùng từ khóa (BM25), trả về id, tiêu đề, điểm, một trích đoạn và số đoạn đã thấy, đã chọn. `grep_corpus` quét bằng một biểu thức regex ngắn. `read_document` đọc trọn một đoạn, nhưng chỉ những id từng hiện ra trong kết quả trước đó.
- **Để nộp:** `curate` thêm một đoạn vào tập kết quả, `drop_curated` bỏ nó ra, `finish` kết thúc và nộp tập ấy.
- **Giới hạn:** tối đa 40 lượt, mỗi lượt sinh tối đa 2.048 token, ngữ cảnh 30.720 token, tập kết quả tối đa 30 đoạn.

Có một quyết định thiết kế đáng học. Kết quả là một **tập được gom dần**, không phải một bài nộp ở phút cuối. Agent hết lượt giữa chừng vẫn có thứ để chấm; README của kho mã ghi rõ là tập ấy được chấm "dù episode kết thúc thế nào". Khi chấm, precision hỏi bao nhiêu đoạn đã chọn thật sự hỗ trợ **một** sự kiện nào đó. Recall hỏi bao nhiêu **sự kiện** đã có bằng chứng, trong đó các đoạn thay thế được cho nhau chỉ tính một lần. Cách chấm này giống Harness-1.

System prompt cũng ngắn gọn. Nó gọi tên các công cụ và gợi ý cách làm chung: tách truy vấn thành từng ý, nghĩ ra nhiều hướng tìm không trùng nhau, gọi nhiều công cụ song song, sau mỗi vòng tự hỏi mình đã biết gì, cần tìm gì, nên giữ hay bỏ gì, và đã đủ chưa. Rồi tới vài luật cứng: phải dùng `curate` vì đó là cách **duy nhất** để nộp tài liệu, mỗi câu trả lời phải có ít nhất một lời gọi công cụ, và kết thúc gọn thì tốt hơn để hết giờ. Prompt **không** nói nên ưu tiên recall hay precision. Tác giả muốn agent tự tìm ra điều đó từ reward.

## U18.3 | Thưởng thế nào để agent không lách?

Thử dùng riêng recall xem. Agent chỉ cần gom cả kho văn bản là đạt điểm tuyệt đối, và người dùng nhận về một đống vô dụng. Dùng riêng precision thì ngược lại: chọn đúng một đoạn chắc ăn rồi nghỉ. Ta cần một thước đo phạt cả hai kiểu lười ấy.

Lựa chọn quen thuộc là F1, trung bình điều hòa của precision và recall, chỉ cao khi cả hai cùng cao. Nhưng ở bài toán này hai loại lỗi không đắt như nhau. Thừa một tài liệu, người dùng mất vài giây lướt qua. Thiếu một tài liệu, câu trả lời có thể sai. Vì vậy tác giả nghiêng thước đo về phía recall bằng $F_\beta$:

[[12 mathdeep]]
% công thức (giữ nguyên): F_\beta=\dfrac{(1+\beta^2)\,P\,R}{\beta^2P+R},\qquad r(C)=\begin{cases}-0{,}2,&|C|=0\\ F_4,&\text{ngược lại}\end{cases}
.name $F_\beta$ và reward đầy đủ của blog
.read
- P, R :: Precision là tỉ lệ đoạn đã chọn thật sự liên quan. Recall là tỉ lệ sự kiện đã có bằng chứng trong tập đã chọn.
- \beta=4 :: Recall nặng gấp $\beta^2=16$ lần precision. Tác giả chọn theo kinh nghiệm và ghi chú của Harness-1, chưa có thí nghiệm riêng để so các giá trị.
- |C|=0\Rightarrow-0{,}2 :: Nộp tập rỗng thì bị trừ một khoản cố định. Nhờ vậy "không nộp gì" khác với "nộp mà sai hết".
.whole Lấy ví dụ của blog: recall $1{,}0$, precision $0{,}25$, tức là tìm đủ nhưng cứ bốn đoạn thì ba đoạn thừa. Thay vào, $F_4=\dfrac{17\times0{,}25}{16\times0{,}25+1}=0{,}85$, trong khi $F_1$ của cùng tập chỉ có $0{,}40$. $F_4$ gần như làm ngơ trước precision thấp, nên agent được khuyến khích gom rộng tay. Hậu quả sẽ hiện ra ở U18.6 và U18.7.
.intuition Mức sàn $-0{,}2$ giải quyết một nhu cầu thật, nhưng để lại một cái bẫy. Lúc mới học, đa số rollout hợp lệ chỉ được điểm rất thấp. So với chúng, thoát khỏi $-0{,}2$ là món lời lớn nhất trên bàn, và cách nhanh nhất để thoát là nộp bừa một tài liệu.
.origin Mục "The reward" trong blog của Jasper Lu (17/9/2026).
[[/]]

:::slow "Nặng gấp 16 lần" nghĩa là gì?
Bắt đầu từ một tập có precision $0{,}5$ và recall $1$. Thay vào công thức: $F_4=8{,}5/9\approx0{,}94$.

Giờ cắt đôi từng thứ. Precision còn $0{,}25$, recall vẫn $1$: $F_4=0{,}85$, mất chưa tới một phần mười. Recall còn $0{,}5$, precision vẫn $0{,}5$: $F_4=4{,}25/8{,}5=0{,}5$, mất gần một nửa. Cùng một mức sa sút, mà thiếu bằng chứng bị phạt nặng hơn hẳn so với thừa tài liệu.
:::

## U18.4 | Trước khi tốn tiền: có gì để học không?

Có reward rồi, khoan chạy vội. RL để mô hình thử, rồi khuếch đại những gì mô hình **đã** làm được. Đây cũng là điều [C1](lesson:rlvr) đo thấy ở RL cho toán và lập trình: huấn luyện xong mô hình trúng sớm hơn, bằng những lối đi vốn đã có sẵn. Nếu lần nào mô hình cũng làm y như nhau, hoặc lần nào cũng thất bại, thì không có gì để khuếch đại. Với GRPO điều này hiện ra ngay trong công thức: cả nhóm cùng điểm thì mọi advantage bằng 0, và nhóm ấy không cho chút gradient nào.

Vậy nên đo trước. Tác giả dùng **best-of-N**: cho mô hình thử $N$ lần trên cùng một nhiệm vụ rồi lấy điểm cao nhất. Nếu điểm cao nhất vượt xa điểm một lần thử, nghĩa là mô hình thỉnh thoảng đã làm tốt, chỉ chưa làm đều. Khoảng cách ấy là **dư địa** mà RL có thể thu về, chỉ bằng cách khiến hành vi tốt xảy ra thường xuyên hơn. Nó cùng họ với pass@k ở C1, chỉ khác là điểm ở đây liên tục chứ không phải đúng hoặc sai.

Đo thử với gpt-oss-20b, bốn lần trên mỗi truy vấn trong 32 truy vấn đánh giá, tổng cộng 128 rollout. Điểm F1 một lần thử là 0,195, còn best-of-4 là 0,323, với precision 0,490 và recall 0,269. Có dư địa. Precision cao hơn recall nhiều, nên có lẽ mô hình đang quá dè dặt khi chọn tài liệu.

Nhưng con số chưa kể hết. Mở từng rollout ra đọc, tác giả thấy ở 7 trong 32 truy vấn, cả bốn lần thử đều **không bao giờ** gọi `curate`. Agent loay hoay tìm tới khi hết lượt hoặc hết ngữ cảnh mà chưa nộp một tài liệu nào. Đây là chuyện chưa quen bộ khung hơn là không biết tìm, và cũng là đúng loại lỗi mà RL sửa giỏi.

## U18.5 | Tìm learning rate vừa phải

Learning rate quá cao thì policy sụp, quá thấp thì chẳng học được gì. Tác giả thử năm giá trị trên tập nhỏ 256 truy vấn, mỗi bước 32 nhóm, mỗi nhóm 8 rollout, chạy một epoch. Theo ông, ai đã quen tay có thể bỏ qua bước này ở thí nghiệm đầu; khi huấn luyện đã ổn định, chỉnh learning rate chỉ đáng làm nếu muốn vắt thêm chút điểm từ dữ liệu.

- **$5\times10^{-6}$ và $10^{-5}$:** reward huấn luyện hầu như không nhúc nhích. Tín hiệu quá yếu.
- **$5\times10^{-4}$:** reward tăng rất nhanh, lên 0,16 ở bước 5, lúc đó 100% rollout hợp lệ. Hai bước sau nó rơi còn 0,01. F1 kiểm định đi từ 0,19 xuống 0,12 rồi 0,03 ở các bước 0, 4 và 8.
- **$5\times10^{-5}$ và $10^{-4}$:** đều ổn định. Ở bước 8, $10^{-4}$ có reward cao hơn, 0,14 so với 0,06. F1 kiểm định của nó mới đứng yên ở 0,19, nhưng mọi lần chạy khác đã giảm. Tác giả chọn $10^{-4}$ cho các thí nghiệm sau.

Lần chạy bị sụp dạy ta nhiều hơn lần chạy êm. Mô hình chưa huấn luyện có F1 0,195, precision 0,344, recall 0,148, nộp được kết quả ở 14/32 truy vấn và dùng trung bình 16,5 lượt. Sau 8 bước với $5\times10^{-4}$, nó nộp kết quả ở 26/32 truy vấn, nghe tưởng là tiến bộ. Nhưng nó chỉ còn dùng 4,0 lượt, và F1 còn 0,027, precision 0,047, recall 0,019. Nó đã học được cách nộp thật nhanh, và quên mất cách tìm.

## U18.6 | Reward cao nhất, điểm kiểm định thấp nhất

GRPO thường được khuyên dùng batch lớn. Tác giả giữ mỗi nhóm 8 rollout và đổi số nhóm mỗi bước: 8, 16, 32, 64. Vì số bước khác nhau, các đồ thị được vẽ theo **số prompt đã thấy**. Thoạt nhìn mọi thứ đúng như dự đoán. Cả bốn cùng xuất phát từ F1 0,19, và kết thúc ở 0,24 với 64 nhóm, 0,19 với 32, 0,18 với 16, 0,14 với 8. Batch càng lớn thì điểm càng cao và đường học càng mượt.

Nhưng hãy nhìn sang reward huấn luyện. Sau 256 prompt, lần chạy 64 nhóm có reward **thấp nhất**, 0,05, mới 56% rollout hợp lệ. Lần chạy 8 nhóm có reward **cao nhất**, 0,17, với 100% hợp lệ. Học trò có điểm trên lớp cao nhất lại là người thi kém nhất.

Tác giả lần ra nguyên nhân từ mức sàn. Khoản trừ $-0{,}2$ lớn hơn hẳn điểm trung bình của đa số rollout hợp lệ, nên cách tăng reward nhanh nhất lúc đầu là nộp **bất kỳ** tài liệu nào. Với cùng số prompt, batch 8 nhóm được cập nhật nhiều lần hơn nên học mẹo ấy sớm hơn; đồ thị cho thấy batch càng nhỏ càng nhanh vượt mốc 75% hợp lệ. Rồi nó kẹt lại đó, vì các bản cập nhật quá nhiễu để dạy được cách chọn cho đúng. **Tác giả gọi đây là một dạng reward hacking**: reward tăng nhờ một hành vi không phục vụ mục tiêu thật, đúng luật Goodhart mà [B6](lesson:b-reward) đã kể. Ông dùng 64 nhóm cho các lần chạy lớn, và dừng ở đó vì ngân sách.

## U18.7 | Chạy lớn, và một lần chạy đi lạc

Giờ tới lần chạy chính: 1.024 truy vấn trên 237.533 đoạn, tức gấp 4 số truy vấn và gấp 2 kho văn bản. Với 1,5 epoch và 64 nhóm mỗi bước, ta có 24 lần cập nhật, mỗi lần 512 rollout, tổng cộng 12.288 rollout. Cấu hình: learning rate $10^{-4}$; Adam với $\beta_1=0{,}9$, $\beta_2=0{,}95$, $\varepsilon=10^{-8}$; weight decay 0; hệ số KL tới mô hình tham chiếu 0,0; mỗi batch cập nhật một lần; nhiệt độ 1,0. Ta đọc số liệu theo thứ tự mà một người huấn luyện hay nhìn:

- **Reward** tăng nhanh rồi chậm dần, từ $-0{,}06$ ở lần cập nhật đầu tới khoảng 0,21–0,27 ở cuối (0,27 ở lần 22). Tỉ lệ rollout hợp lệ đi từ 29–30% lên 96–98% kể từ lần 7.
- **Số nhóm không có tín hiệu,** tức nhóm mà mọi rollout cùng điểm, là 15/64 ở lần 1, về 0/64 ở lần 4, vọt lên 18–23/64 quanh lần 7–9, rồi dao động 7–18/64 ở nửa sau.
- **Dáng của đường học** khớp với các thí nghiệm nhỏ: trước hết mô hình học *chịu nộp*, sau đó mới học *nộp cho đúng*. Mức sàn $-0{,}2$ giống cú đẩy cho xe lăn bánh.
- **Entropy** đo xem mô hình còn phân vân bao nhiêu khi chọn token, tính bằng nat (1 nat là $1/\ln2\approx1{,}44$ bit). Còn phân vân thì còn khám phá. Entropy thấp chưa chắc đã xấu, nhưng tụt nhanh là dấu hiệu mô hình đã chốt sớm một kiểu làm. Hiện tượng đó gọi là **entropy collapse** ([U4](lesson:u-entropy)), và nó đặc biệt hại GRPO: mọi rollout giống nhau thì nhóm hết phương sai, hết gradient. Ở lần chạy này entropy đi từ 1,1 xuống khoảng 0,8 sau một phần tư chặng đường rồi giữ nguyên, một dáng lành mạnh.
- **Điểm kiểm định** lúc đầu lên xuống thất thường khi mô hình còn làm quen bộ khung, và chỉ bắt đầu cải thiện quanh giữa chặng. Tới lần 24, F1 đi từ 0,193 lên 0,332, chủ yếu nhờ recall tăng gấp đôi, từ 0,16 lên 0,32. Precision cũng tăng, từ 0,31 lên 0,40, nên đây không phải là đổi cái này lấy cái kia. Số lượt và số token còn giảm nhẹ: tìm ít hơn mà trúng nhiều hơn.

Còn lần chạy 8 nhóm mỗi bước thì sao? Nó học nộp bài nhanh nhất, biết đâu chỉ cần thêm thời gian. Tác giả cho nó chạy dài hơn trên tập lớn và so với bản 64 nhóm trên cùng 384 truy vấn đầu. Reward của nó tiếp tục cao hơn, và lần này cách nó kiếm điểm lộ rõ: **chọn tất cả những gì nhìn thấy**. Số tài liệu mỗi lần nộp tăng từ 1 lên khoảng 25, trong khi trần là 30 và bản 64 nhóm chỉ đi từ 1 lên 2. Recall kiểm định tăng từ 0,16 lên 0,29, nhưng precision rơi từ 0,31 xuống 0,13. Entropy tụt từ 1,1 xuống 0,34 nat. Nếu chạy tiếp, nhiều khả năng việc học sẽ dừng hẳn. Vì sao lại ra nông nỗi này?

- **Reward mở đường.** $\beta=4$ cân recall nặng gấp 16 lần, nên ôm thêm tài liệu gần như không mất gì.
- **Batch nhỏ không kéo lại được.** Gradient nhiễu, nên khi policy tình cờ rơi vào chiến lược "thấy gì lấy nấy", không có lực nào đủ rõ để đưa nó về.
- **Một cách chữa** mà tác giả gợi ý là giảm dần $\beta$ trong lúc huấn luyện (anneal), như Chroma Context-1 đã làm: lúc đầu khuyến khích gom rộng, về sau đòi chọn kỹ.

## U18.8 | Điểm vẫn tăng, nhưng có hai thứ đang xấu đi

Lần chạy chính thành công. Nhiều người sẽ dừng ở đây. Tác giả thì mở từng rollout ra đọc và vẽ thêm hai đại lượng. **Trajectory recall** là tỉ lệ bằng chứng mà agent đã *nhìn thấy* ở bất kỳ đâu khi tìm. **Curated recall** là tỉ lệ nó đã *chọn*. Ở bước 0 chúng là 0,46 và 0,12. Ở bước 23 là 0,36 và 0,27, với đỉnh của curated recall là 0,32 ở bước 21.

- **Cái đã chọn không thể vượt cái đã thấy.** Ở nửa sau, curated recall luôn thấp hơn trajectory recall khoảng 0,1, tức là sắp chạm trần. Mà cái trần ấy lại đang hạ xuống. Agent ngày càng giỏi chọn trong những gì tìm được, nhưng tìm thì hơi kém đi.
- **Lời gọi công cụ ngày càng sai mẫu.** Ở bước 0, 27,3% số lời gọi sai định dạng Harmony và 37,9% số episode có ít nhất một lời gọi sai. Tới bước 22, hai con số là 67,7% và 96,7%, và ở bước cuối khoảng 99% episode có lỗi. Bộ đọc dễ tính nên vẫn hiểu được, vì thế điểm số không báo động gì.
- **Từ đó có hai việc nên thử:** thưởng khi agent nhìn thấy nhiều bằng chứng hơn, và phạt những lời gọi sai mẫu.

[[31 anim]]
% scene=verify id=anim-u-searchrl-2
.lens Một bộ kiểm tra quá cứng thì chấm oan. Ở mục U18.10 bạn sẽ gặp điều ngược lại: bộ đọc quá dễ tính nên cái sai cứ thế được thưởng.
[[/]]

## U18.9 | Thưởng cho kết quả, đừng thưởng cho sự bận rộn

Muốn agent tìm kỹ hơn thì thưởng cho cái gì? Có hai lối, và lối dễ nghĩ ra nhất lại là lối dễ hỏng nhất.

1. **Thưởng cho việc tìm.** Cộng điểm mỗi lần tìm kiếm, hoặc mỗi khi truy vấn khác đi, rồi hy vọng tìm nhiều thì thấy nhiều. Nhưng agent có thể bấm tìm kiếm liên tục với những từ vô nghĩa mà vẫn có điểm. Muốn chặn thì phải thêm phạt theo số lượt, thế là lại có thêm một núm phải vặn.
2. **Thưởng cho bằng chứng tìm được.** Cộng thẳng trajectory recall vào reward. Tìm thêm mà không ra bằng chứng mới thì không được gì, nên khó lách hơn nhiều, và nó kéo cùng hướng với curated recall. Tác giả chọn lối này.

[[35 mathdeep]]
% công thức (giữ nguyên): r(C)=\begin{cases}-0{,}2,&|C|=0\\ F_4+0{,}2\cdot R_{\text{traj}},&\text{ngược lại}\end{cases}
.name Reward có thêm thưởng khám phá
.read
- R_{\text{traj}} :: Tỉ lệ sự kiện có ít nhất một đoạn hỗ trợ từng hiện ra ở **bất kỳ đâu** trong quá trình tìm, dù có được chọn hay không.
- 0{,}2 :: Hệ số của khoản thưởng khám phá, đủ nhỏ để $F_4$ vẫn là phần chính.
.whole Hai agent cùng nộp sai, nhưng một agent đã nhìn thấy bằng chứng còn một agent thì chưa. $F_4$ cho cả hai 0 điểm. Khoản thưởng mới phân biệt được họ, và chỉ bằng chứng thật mới làm nó tăng.
.intuition Blog có một nhóm rất đáng xem (nhóm 40, lần cập nhật 4): 7 trong 8 rollout có $F_4$ bằng 0, nên $F_4$ không nói được ai khá hơn ai. Cả hai kiểu thưởng đều tách được họ, nhưng theo hai hướng ngược nhau. Phần mã cuối bài dựng lại bảng này. Nếu thưởng 0,02 cho mỗi lần tìm (mức suy ra từ bảng), rollout có trajectory recall **thấp nhất**, 0,33 sau 21 lần tìm, lại nhận advantage dương, cao hơn một rollout đã thấy đủ 1,0. Đó là kẽ hở tác giả muốn tránh.
.origin Mục "Rewarding discovery" của blog. Công thức trong blog không trừ điểm theo số tài liệu. Công thức `f4s` trong README của kho mã thì có trừ 0,02 mỗi tài liệu (xem U18.11). Hai nguồn hơi khác nhau, nên bài này để số của nguồn nào đi với nguồn ấy.
[[/]]

Kết quả ra sao? Mỗi checkpoint được đánh giá 2 lần rồi lấy trung bình; mọi thiết lập khác giữ như lần chạy chính. Đồ thị reward bị bỏ, vì hai công thức thưởng khác nhau thì không so được. Trajectory recall tốt lên rõ: sau một chỗ trũng quanh bước 8, nó hồi phục sớm hơn và luôn nằm trên bản $F_4$ thuần (0,53 so với 0,33 ở bước 22; 0,49 so với 0,44 ở bước 24). Đỉnh cũng cao hơn: F1 đạt 0,36 ở bước 22, so với đỉnh 0,33 ở bước 24 của $F_4$ thuần, và curated recall đạt 0,34 ở bước 22.

Nhưng tác giả viết thẳng rằng những điều đó chưa thành điểm cuối tốt hơn với cùng ngân sách. Ở bước 24, F1 của cả hai đều là 0,33. Sửa đúng chỗ hỏng mà điểm chung chưa đổi là chuyện rất thường, và nên được báo cáo thành thật như vậy.

:::far Khoản thưởng này có đổi bài toán không?
Coi $\Phi=0{,}2\times$ (tỉ lệ bằng chứng đã thấy) là một độ cao, như ở [R13](lesson:rl-shaping). Cộng phần tăng của $\Phi$ sau mỗi lần tìm thì các số ở giữa gạch nhau, và cuối episode còn đúng $0{,}2\cdot R_{\text{traj}}$. R13 chỉ hứa giữ nguyên thứ hạng khi $\Phi$ bằng 0 ở điểm kết thúc. Ở đây không phải vậy, nên mục tiêu đã đổi thật: hai tập nộp ngang nhau, agent thấy nhiều hơn được hơn điểm. Tác giả muốn thế, và vì vậy F1 phải được đo riêng, không lẫn khoản thưởng.
:::

## U18.10 | Phạt một lỗi nhỏ, được một món quà lớn

Bệnh thứ hai ở U18.8 là thói gọi công cụ sai mẫu. Harmony, định dạng của gpt-oss-20b, quy định lời gọi công cụ phải nằm ở kênh `commentary`: `<|channel|>commentary to=functions.bm25_search <|constrain|>json <|message|>{...}<|call|>`. Mô hình lại hay nhét nó ngay vào kênh suy luận: `<|channel|>analysis to=functions.bm25_search code <|message|>{...}<|call|>`, dùng kênh `analysis` thay cho `commentary` và `code` thay cho `json`. Lúc đầu khoảng một phần tư số lời gọi sai như vậy, và bộ khung vẫn chạy cả hai dạng.

Chính sự dễ tính ấy nuôi thói xấu lớn lên. Khi chỉ chấm ở cuối, mọi token trong episode nhận chung một lời khen ([GR2](lesson:gr-credit-design)). Một episode có lời gọi sai mà tình cờ điểm tốt thì lời gọi sai cũng được khen theo. Không có gì trong gradient nói rằng đó là lỗi, nên sau 24 lần cập nhật thói quen lan ra gần như mọi episode. Cách sửa rất gọn: giữ nguyên mọi thứ, chỉ trừ 0,1 nếu **bất kỳ** lời gọi nào trong episode sai mẫu. Hai rollout cùng $F_4$ thì rollout sạch được advantage cao hơn. Ở nhóm 39 của blog, sáu rollout cùng có $F_4=0{,}35$, ba trong số đó sai mẫu. Trước khi phạt cả sáu có advantage $+0{,}14$; sau khi phạt, ba rollout sạch lên $+0{,}17$, ba rollout kia xuống $+0{,}07$.

- **Lỗi gần như biến mất.** Tỉ lệ lời gọi sai xuống dưới 1% sau vài bước (0,5% ở bước 8, 0,1% ở bước 20) và giữ như thế. Số episode có lỗi giảm từ 39,8% còn 4,7% ở bước 22, so với 96,7% khi không phạt.
- **Việc tìm kiếm cũng tốt lên.** F1 cuối là 0,36 so với 0,33, với đỉnh 0,39 ở bước 20. Recall là 0,43 so với 0,32. Số lượt mỗi episode tăng từ 18 lên khoảng 30, trong khi bản không phạt đi từ 18 xuống 16.
- **Vì sao? Tác giả cũng không chắc.** Ông chỉ mong sửa được định dạng. Hai giả thuyết của ông: những lời gọi đúng mẫu tình cờ đi cùng cách tìm tốt hơn nên cách tìm ấy được củng cố theo; hoặc ngữ cảnh dài dễ hiểu hơn với mô hình khi mọi lời gọi trước đó đều đúng mẫu. Muốn biết phải chạy thêm, và ông dừng vì ngân sách.
- **Bài học ông rút ra:** một thay đổi reward trông rất hẹp vẫn có thể làm policy đổi nhiều. Hãy sửa từng thứ một, và nhìn cả những con số bạn không định sửa.

## U18.11 | Một thước đo khác, trong README

README của kho mã nguồn cũng có một bảng kết quả, nhưng đo bằng $F_4$ thay vì F1, nên đừng so chéo số ở đây với số trong blog. Mỗi checkpoint được đánh giá hai lần độc lập trên 32 truy vấn, sai số chuẩn của một lần khoảng 0,03. Mỗi lần chạy dùng 64 truy vấn mỗi bước, mỗi truy vấn 8 rollout, 24 lần cập nhật, tổng 12.288 rollout. Mô hình chưa huấn luyện đạt 0,166.

- **Ba bản reward, đo ở lần cập nhật 16, 20 và 24.** $F_4$ thuần: 0,202, 0,284, 0,316. $F_4$ cộng thưởng khám phá và trừ phí theo tài liệu (`f4s`): 0,246, 0,295, 0,305. $F_4$ cộng phạt định dạng 0,1: 0,353, **0,424**, 0,418. Bản phạt định dạng tốt nhất ở cả ba mốc.
- **Công thức `f4s`:** $F_4$, cộng 0,2 lần recall của các đoạn đã nhìn thấy, trừ 0,02 cho mỗi tài liệu đã chọn. Kho mã còn vài khoản cố định khác: $-0{,}2$ cho tập rỗng (mặc định bật), phạt định dạng qua `--format-penalty` (mặc định tắt), $-0{,}1$ nếu không gọi `finish` và $-0{,}02$ cho mỗi lời gọi `curate` không hợp lệ (cả hai đều tắt, chỉ để thử nghiệm). Mức sàn được áp dụng **sau cùng**, nên episode vừa rỗng vừa sai mẫu nhận $-0{,}2$ chứ không phải $-0{,}3$.
- **Chi phí theo giá niêm yết:** khoảng 134–384, 149–412 và 174–533 USD cho mỗi lần chạy, mất 8–12 giờ, chủ yếu là thời gian lấy mẫu.
- **Hai mẹo trong mã huấn luyện.** Mã ghi lại số liệu `train_raw/*` **trước** khi loại các nhóm cùng điểm, để bạn thấy bức tranh thật. Và nhờ một bản vá cho renderer của gpt-oss, một episode nhiều lượt được đóng gói thành **một** chuỗi, giảm khoảng 9 lần số token phải huấn luyện.

:::key Vì sao ôm nhiều tài liệu mà không bị phạt?
Ví dụ nhỏ trong phần mã cho thấy ngay. Khi chọn từ 6 tới 24 tài liệu, $F_4$ trung bình gần như nằm ngang, từ $0{,}684$ tới $0{,}694$, và cao nhất ở 24. Ôm thêm mười mấy tài liệu thừa chẳng mất gì. Giảm $\beta$ thì số tài liệu tối ưu giảm theo: 4, 6 và 24 cho $\beta=1$, 2 và 4. Điều này ủng hộ gợi ý giảm dần $\beta$.

Trừ 0,02 mỗi tài liệu như `f4s` kéo số tối ưu về 6. Vậy mà khi huấn luyện thật, tác dụng lên $F_4$ giữ riêng không rõ: 0,305 so với 0,316, nằm trong mức nhiễu 0,03. Ví dụ nhỏ giúp ta hiểu cơ chế, còn chuyện có lợi hay không thì phải đo.
:::

## U18.12 | Nếu có thêm ngân sách thì làm gì tiếp?

Nhìn lại, tác giả bắt đầu với một mô hình 20B còn lúng túng với bộ khung và đưa F1 kiểm định từ 0,19 lên đỉnh 0,39, thuộc về lần chạy có phạt định dạng, ở bước 20. Mới chỉ một phần dữ liệu SEC của Harness-1 được dùng, và từng siêu tham số được chỉnh riêng một. Với ngân sách ấy thì hợp lý, nhưng lý tưởng thì nên mang vài cấu hình cùng vào lần chạy lớn. Ngoài việc đó, ông thấy bốn hướng đáng thử hơn:

- **Curriculum learning.** RL học tốt nhất ở những bài vừa sức. Đo trước tỉ lệ làm được của từng nhiệm vụ, chia thành các bậc khó, rồi thay đổi tỉ lệ lấy mẫu trong lúc huấn luyện.
- **Khởi động bằng SFT.** Ở các lần chạy lớn, khoảng **một phần ba** ngân sách dữ liệu chỉ để dạy mô hình cách dùng bộ khung. Một giai đoạn SFT ngắn trên nhiệm vụ dễ có thể làm việc này rẻ hơn.
- **Chỉnh bộ khung.** Người ta thường ngại áp đặt quá nhiều trong system prompt, để mô hình tự khám phá. Nhưng khởi đầu kém như vậy cho thấy vẫn còn chỗ để nói rõ hơn một chút.
- **Các reward khác.** Tới giờ reward được cố ý giữ đơn giản. Có thể thử phạt theo số lượt để rollout ngắn hơn, hoặc thưởng khi dùng đa dạng công cụ.

:::warn Bài này lấy số từ đâu
Các con số đến từ hai nơi: văn bản và bảng số liệu đi kèm đồ thị của blog, cùng README của kho mã. Blog dùng F1, README dùng $F_4$, nên hai bộ số không khớp nhau là bình thường. Blog còn cho bạn mở từng rollout ra đọc. Bài học này không kể lại phần đó, mà đó lại là chỗ tác giả tìm ra lỗi, nên bạn hãy tự mở vài rollout xem thử.
:::

## U18.13 | Bảng thuật ngữ

- **Search subagent:** agent chỉ đi tìm tài liệu cho một agent khác, không tự trả lời.
- **Harness (bộ khung):** môi trường của agent, gồm công cụ, prompt, luật kết thúc, giới hạn và cách chấm.
- **Fact, fact group:** sự kiện cần chứng minh, và nhóm các đoạn thay thế được cho nhau để chứng minh nó. Recall tính theo nhóm.
- **Dr. GRPO:** GRPO bỏ phép chia cho độ lệch chuẩn của reward và thay phép chia theo độ dài câu trả lời bằng một hằng số, để các truy vấn vốn đã nhất quán không bị phóng đại.
- **RL-ability, best-of-N, headroom (dư địa):** nhiệm vụ có hợp với RL không; điểm cao nhất trong $N$ lần thử; khoảng cách giữa best-of-N và một lần thử.
- **No-signal group (nhóm không có tín hiệu):** nhóm mà mọi rollout cùng điểm, advantage bằng 0, không sinh gradient.
- **$F_4$, mức sàn cho tập rỗng:** $F_\beta$ với $\beta=4$, recall nặng gấp 16 lần; trừ 0,2 khi không nộp gì.
- **Valid rollout (rollout hợp lệ):** rollout đã chọn ít nhất một tài liệu.
- **Entropy, entropy collapse:** mức phân vân của mô hình khi sinh token, đo bằng nat; và việc nó tụt nhanh khiến mọi rollout giống nhau.
- **Reward hacking:** tăng reward bằng hành vi không phục vụ mục tiêu thật, ở đây là chọn mọi thứ nhìn thấy.
- **Anneal $\beta$:** giảm dần $\beta$ trong lúc huấn luyện để bớt nghiêng về recall.
- **Trajectory recall, curated recall:** tỉ lệ sự kiện có bằng chứng đã nhìn thấy, và tỉ lệ có bằng chứng đã chọn. Cái sau không thể vượt cái trước.
- **Harmony, off-form header:** định dạng hội thoại của gpt-oss, và phần đầu lời gọi công cụ viết sai mẫu (kênh `analysis`, `code` thay vì `json`).
- **Format drift, format penalty:** lỗi định dạng tự lan rộng khi bộ đọc dễ tính, và khoản trừ 0,1 cho mỗi episode có lỗi.
- **SFT warmup, curriculum learning:** khởi động bằng SFT trên nhiệm vụ dễ; chọn nhiệm vụ theo độ khó đã đo trước.
- **LoRA, Tinker:** cách huấn luyện chỉ một phần nhỏ hạng thấp (ở đây hạng 32), và API huấn luyện của Thinking Machines.

## U18.14 | Dựng một thế giới tìm kiếm tí hon

Bạn không cần GPU để thấy những cơ chế trên. Đoạn mã sau dựng một kho văn bản giả với BM25 thật, thử các reward, rồi tính lại hai bảng số của blog từ dữ liệu gốc.

[[52 code]]
.title Reward nào khiến agent ôm đồm, reward nào khiến nó chọn kỹ?
.prompt Kho có 600 tài liệu giả và 150 truy vấn, mỗi truy vấn có 4 tài liệu liên quan. Agent tìm bằng BM25 rồi lấy $k$ tài liệu đầu. Trước khi chạy, đoán xem $k$ tốt nhất theo $F_1$ và theo $F_4$ chênh nhau bao nhiêu. Rồi làm lần lượt:

- (1) tính $F_\beta$ khi $P=0{,}2$, $R=1{,}0$, và (2) tìm $k$ tốt nhất cho $F_1$, $F_2$, $F_4$;
- (3) so hai cách chấm khi agent hết lượt: chấm tập đang có, hoặc chỉ chấm khi đã gọi `finish`;
- (4) tính advantage của một nhóm 8 rollout chọn số tài liệu khác nhau;
- (5) thử `f4s` với phí 0,02 mỗi tài liệu và mức sàn $-0{,}2$; (6) so best-of-4 với một lần thử;
- (7) dựng lại nhóm 40 của blog với ba reward: $F_4$ thuần, thêm $0{,}2\times R_{\text{traj}}$, hoặc thêm 0,02 mỗi lần tìm;
- (8) dựng lại nhóm 39 với phạt định dạng, và (9) kiểm tra ví dụ $F_4=0{,}85$.
.explain **Thước đo.** (1) $F_1=0{,}333$, $F_2=0{,}556$, $F_4=0{,}810$ cho cùng một tập. (2) $k$ tốt nhất là 4, 6 và 24. Với $F_4$, mọi $k$ từ 6 tới 24 cho điểm gần như nhau, $0{,}684$ tới $0{,}694$.

**Môi trường.** (3) Agent cần 6 lượt mà chỉ được 4: chấm tập đang có cho $0{,}688$, chỉ chấm khi đã `finish` cho $0{,}000$. (4) Trong nhóm 8 rollout, chọn 2 tài liệu bị phạt nặng ($-2{,}59$), còn từ 6 trở lên thì gần như ngang nhau.

**Phí và dư địa.** (5) Với `f4s`, $k$ tốt nhất về 6 (điểm $0{,}751$), tập rỗng nhận $-0{,}2$. (6) F1 một lần thử là $0{,}444$, best-of-4 là $0{,}598$, dư địa khoảng $0{,}15$. Mô hình thật trong blog là 0,195 và 0,323.

**Nhóm 40.** (7) Trung bình nhóm là $+0{,}085$ với $F_4$, $+0{,}235$ khi thưởng trajectory recall (blog ghi $+0{,}23$), $+0{,}385$ khi thưởng số lần tìm (blog ghi $+0{,}39$). Dưới $F_4$ thuần, 7 rollout cùng nhận $-0{,}09$. Thưởng trajectory recall xếp rollout 1, trajectory recall chỉ 0,33, xuống cuối với $-0{,}17$. Thưởng số lần tìm thì ngược hẳn: rollout 1 tìm 21 lần nên được $+0{,}03$ (blog ghi $+0{,}04$ do làm tròn), còn rollout 4, đã thấy đủ 1,0 sau 14 lần tìm, bị $-0{,}10$.

**Nhóm 39 và ví dụ.** (8) Có 3/8 rollout bị phạt, trung bình nhóm từ $+0{,}212$ xuống $+0{,}175$. Rollout sạch đi từ $+0{,}138$ lên $+0{,}175$, rollout cùng $F_4$ nhưng sai mẫu đi từ $+0{,}138$ xuống $+0{,}075$, khớp bảng của blog. (9) $F_4=0{,}85$, $F_1=0{,}40$.

Các phần (1) tới (6) chạy trên kho giả tự đặt, chữ số cuối có thể xê dịch theo phiên bản numpy vì có nhiều tài liệu đồng điểm. Các phần (7) tới (9) dùng số liệu trong bảng của blog.
[[/]]

[[53 summary]]
.items
- Thuật toán là Dr. GRPO đồng bộ trên gpt-oss-20b với LoRA hạng 32. Reward là $F_4$, trừ 0,2 nếu nộp tập rỗng. Recall $1{,}0$ với precision $0{,}25$ được $F_4=0{,}85$ trong khi $F_1$ chỉ $0{,}40$.
- Hãy đo trước khi huấn luyện. Best-of-4 đạt F1 0,323 so với 0,195 của một lần thử, nên có dư địa. Đọc rollout còn cho thấy 7/32 truy vấn không lần nào nộp kết quả.
- Learning rate $10^{-4}$ là tốt nhất, $5\times10^{-4}$ làm F1 rơi từ 0,19 xuống 0,03. Batch nhỏ cho reward cao nhất mà điểm kiểm định thấp nhất: nó học cách nộp khoảng 25 tài liệu mỗi lần, entropy tụt từ 1,1 xuống 0,34.
- Lần chạy chính đưa F1 từ 0,193 lên 0,332 (recall 0,16 lên 0,32, precision 0,31 lên 0,40), entropy giữ quanh 0,8. Số liệu phụ vẫn lộ hai bệnh: tìm hơi kém đi, và khoảng 99% episode có lời gọi sai mẫu ở cuối.
- Thưởng cho bằng chứng tìm được khó lách hơn thưởng cho số lần tìm, nhưng F1 cuối vẫn là 0,33. Phạt định dạng 0,1 cho kết quả tốt nhất: F1 0,36, đỉnh 0,39, recall 0,43 so với 0,32, lỗi dưới 1%. Vì sao nó giúp nhiều như vậy thì chưa ai rõ.
[[/]]

[[54 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## U18.15 | Học cùng video của Nathan Lambert

Nếu bạn học tốt hơn khi có người giảng, hãy chọn một video dưới đây theo phần mình đang vướng. Thử tự trả lời câu hỏi bên dưới trước, xem xong thì quay lại so với công thức reward trong bài.

[[57 reflist]]
% khối giữ nguyên, không sửa
[[/]]

**Khi xem, hãy để ý** cách người ta gắn reward vào một bộ khung cụ thể, với công cụ và luật chấm rõ ràng. **Tự hỏi:** nếu chỉ thưởng khi thành công, agent có thể lợi dụng số lần gọi công cụ hoặc định dạng để kiếm điểm bằng cách nào?

[[59 quiz]]
.qs
Q: Cả tám rollout trong một nhóm cùng được một điểm. Vì sao nhóm này chẳng giúp gì cho GRPO?
A) Vì reward của cả nhóm quá cao, gradient bị cắt mất
*B) Vì trừ trung bình nhóm xong, mọi advantage bằng 0 nên không có gradient
C) Vì không có critic thì không so được các rollout với nhau
D) Vì tám rollout là quá ít để ước lượng trung bình nhóm
E: RL khuếch đại sự khác biệt giữa các lần thử, không khác biệt thì không có gì để khuếch đại. Ở lần chạy chính có 15/64 nhóm như vậy ở lần cập nhật 1, và có lúc tới 23/64 ở lần 8.

Q: Thí nghiệm batch size cho ra một mâu thuẫn. Mâu thuẫn ấy là gì và từ đâu mà có?
*A) Batch nhỏ có reward cao nhất mà F1 kiểm định thấp nhất, vì nó học mẹo nộp bừa để thoát mức sàn $-0{,}2$
B) Batch lớn có reward cao nhất mà F1 kiểm định thấp nhất, vì nó cập nhật quá ít lần
C) Bốn batch size cho F1 như nhau, vì tất cả thấy cùng số prompt
D) Batch nhỏ có F1 cao nhất vì được cập nhật nhiều lần hơn, nhưng reward lại nhiễu
E: Sau 256 prompt, 8 nhóm mỗi bước có reward 0,17 và F1 0,14; 64 nhóm mỗi bước có reward 0,05 và F1 0,24. Batch nhỏ quá nhiễu để học tiếp cách chọn đúng, và tác giả gọi đây là một dạng reward hacking.

Q: Lần chạy 8 nhóm mỗi bước được kéo dài. Dấu hiệu nào cho thấy entropy collapse?
A) Entropy tăng dần trong khi reward đứng yên
*B) Entropy rơi từ 1,1 xuống 0,34 nat, cùng lúc agent nộp khoảng 25 tài liệu mỗi lần
C) Entropy giảm từ 1,1 xuống khoảng 0,8 rồi giữ nguyên
D) Recall kiểm định giảm trong khi precision tăng
E: Policy đã chốt một kiểu làm duy nhất là thấy gì lấy nấy, nên precision rơi từ 0,31 xuống 0,13. Phương án ‹C› là dáng lành mạnh của lần chạy chính.

Q: Vì sao tác giả thưởng cho trajectory recall mà không thưởng theo số lần tìm kiếm?
A) Vì trajectory recall tính nhanh hơn trong lúc huấn luyện
*B) Vì tìm bừa vẫn kiếm được điểm theo số lần tìm, còn trajectory recall chỉ tăng khi thấy bằng chứng thật
C) Vì đếm số lần tìm sẽ làm giảm giá trị của $\beta$ trong $F_4$
D) Vì thưởng theo số lần tìm khiến agent tìm ít đi
E: Trong nhóm 40 dựng lại, thưởng theo số lần tìm cho rollout có trajectory recall thấp nhất (0,33 sau 21 lần tìm) một advantage dương, cao hơn rollout đã thấy đủ 1,0.

Q: Huấn luyện bằng $F_4$ thuần thì tỉ lệ lời gọi sai mẫu Harmony thay đổi thế nào?
A) Giảm dần về 0, vì mô hình học được từ các lời gọi thất bại
*B) Tăng mạnh, vì bộ đọc vẫn hiểu lời gọi sai nên thói quen ấy được thưởng theo
C) Giữ nguyên, vì reward không nhắc tới định dạng
D) Giảm lúc đầu rồi đứng yên quanh một phần tư
E: Tới bước 22, 67,7% số lời gọi sai mẫu, so với 27,3% lúc đầu, và cuối cùng khoảng 99% episode có lỗi. Reward không nhắc tới định dạng nghĩa là không có gì ngăn nó trôi đi. Chỉ cần phạt 0,1 là lỗi xuống dưới 1%.

Q: Phạt định dạng còn mang lại điều gì ngoài dự tính của tác giả?
A) Agent tìm ít lượt hơn hẳn mà vẫn giữ được recall
*B) Agent tìm nhiều lượt hơn và recall cao hơn, 0,43 so với 0,32
C) Precision về gần 0 vì agent chỉ lo giữ đúng định dạng
D) Entropy tụt nhanh khiến huấn luyện dừng sớm
E: Số lượt tăng từ 18 lên khoảng 30. Tác giả chỉ có hai giả thuyết: lời gọi đúng mẫu tình cờ đi cùng cách tìm tốt hơn, hoặc ngữ cảnh dài mạch lạc hơn khi mọi lời gọi trước đều đúng mẫu.
[[/]]
