@lesson u-pvf | U9 | Privileged Value Functions: cho critic xem điều mà policy không được thấy
@sig meaning.h3.analogy.mathdeep.anim.conceptlab.h3.mathdeep.cards2.h3.p.key.code.h3.p.cards2.h3.p.ul.p.h3.ul.h3.p.gpulab.warn.summary.reflist.quiz
@title
Critic đặc quyền: cho critic xem đáp án mà policy không thấy
@short
PVF: critic được xem đáp án
@lede
Lúc huấn luyện, ta thường có sẵn đáp án đúng, lời giải mẫu và cả những câu trả lời khác cho cùng đề bài. Đưa hết cho policy thì hỏng, mà bỏ đi thì phí. Bài báo Le Critique chọn đưa chúng cho critic, và mục tiêu RL vẫn giữ nguyên.
@studio
- Kể cho một người bạn vì sao critic được nhìn đáp án mà policy vẫn không học lệch. Dùng một ví dụ có số, rồi chỉ ra một loại thông tin mà nếu đưa cho critic thì lập luận ấy sụp đổ.
- Bắt đầu từ việc score có kỳ vọng bằng 0, tự chứng minh baseline $b(h,z)$ không làm lệch gradient. Đánh dấu đúng dòng nào bạn đã dùng tới điều kiện độc lập, và điều gì xảy ra nếu bỏ nó.
- Chọn một bài toán bạn quan tâm, chẳng hạn sửa lỗi mã nguồn. Liệt kê ba thông tin chỉ có lúc huấn luyện, phân loại hợp lệ hay không, rồi đề xuất phép đo có thể bác bỏ dự đoán "critic đặc quyền sẽ giúp ích ở đây" khi so với GRPO cùng ngân sách.
@body

[[0 meaning]]
.why Hầu như bài toán RL nào có phần thưởng kiểm chứng được cũng đi kèm những thông tin quý chỉ có lúc huấn luyện: đáp án, lời giải mẫu, rubric, hay các câu trả lời khác cho cùng một prompt. Bài này dạy một cách dùng chúng an toàn, là **chỉ đưa vào baseline**, kèm điều kiện để cách đó đúng và một thí nghiệm nhỏ để bạn tự kiểm tra.
.learn
- Chứng minh được vì sao baseline dùng thông tin đặc quyền hợp lệ không làm lệch policy gradient.
- Nhìn một thông tin và nói được nó hợp lệ hay không, rồi đo độ lệch bằng mô phỏng.
- Tách bạch hai chuyện dễ lẫn: advantage bớt dao động và gradient bớt nhiễu.
- So sánh PVF với self-distillation theo mục tiêu, loại thông tin dùng được và độ ổn định.
.pre U8 (critic, EV và baseline được phép biết gì), F3 (vì sao trừ baseline không làm lệch gradient), Chương 3 (OPD: student viết, teacher chấm từng token).
.next U10 (TETHER, nơi baseline nhóm hiện ra như một PVF đơn giản), A4 (gán công cho từng bước), D5 (thiết kế thí nghiệm).
[[/]]

Ở U8 bạn đã có một critic: nó đọc phần câu trả lời viết dở và đoán xem cuối cùng có đúng không. Nghĩ kỹ thì đó là một việc rất khó. Muốn biết một bài toán giải dở có đi tới đáp số đúng không, critic gần như phải tự giải bài đó. Trong khi ấy, đáp án lại nằm sẵn trong bộ dữ liệu. Sao không cho critic xem?

## U9.1 | Người chấm cầm đáp án, học sinh thì không

:::analogy Người chấm bài đứng cạnh
Một học sinh đang làm bài và không có đáp án. Đó là policy. Đứng cạnh là người chấm, trong tay có đáp án, sau mỗi bước lại nhận xét "đang đúng hướng" hoặc "lạc rồi". Đó là critic đặc quyền.

Học sinh vẫn học từ kết quả cuối cùng của mình. Nhưng nhờ những nhận xét chính xác dọc đường, em biết bước nào đáng khen, bước nào đáng sửa. Người chấm phải giữ hai điều: không đọc đáp án cho học sinh nghe, và không lén xem trước kết quả của chính bài đang làm rồi mới nhận xét.
:::

Ở [R12](lesson:rl-pomdp) bạn đã thoáng gặp cách này: agent không thấy hết trạng thái thật, nhưng lúc huấn luyện critic thì được nhìn trộm. Với LLM, phần được nhìn trộm là đáp án.

Viết thành ký hiệu chỉ cần thêm một chữ. Critic ở U8 nhìn thấy $h$, tức những gì policy cũng thấy. Critic đặc quyền nhìn thêm $z$, phần thông tin chỉ có lúc huấn luyện.

[[3 mathdeep]]
% công thức (giữ nguyên): V^{\pi}(h_{i,t},z_{i,t})=\mathbb{E}\big[R_i\mid h_{i,t},z_{i,t}\big],\qquad \hat{A}^{\text{PVF}}_{i,t}=R_i-V_{\phi}(h_{i,t},z_{i,t})
.name Hàm giá trị đặc quyền (Privileged Value Function, PVF)
.read
- h_{i,t} :: Những gì policy thấy ở câu $i$, vị trí $t$: prompt cộng các token đã viết.
- z_{i,t} :: Phần chỉ critic được thấy khi huấn luyện, như đáp án đúng, lời giải mẫu hay các câu khác trong nhóm.
- V_{\phi}(h,z) :: Mạng critic có tham số $\phi$. Nó đoán phần thưởng trung bình khi biết cả $h$ lẫn $z$.
- R_i-V_{\phi} :: Advantage kiểu Monte Carlo: phần thưởng cuối cùng trừ đi điều critic đã đoán.
.whole Policy vẫn chỉ thấy $h$. Thông tin thêm chỉ đi vào mốc so sánh, không vào policy và cũng không vào mục tiêu RL.
.intuition Critic thường phải tự hỏi "chuỗi suy luận này có dẫn tới đáp án đúng không", nhiều khi chẳng khác gì tự giải bài. Critic đặc quyền chỉ cần đối chiếu phần viết dở với đáp án có sẵn, nên việc dự đoán dễ đi rất nhiều.
.origin Bài báo Le Critique, mục 3.1. Critic bất đối xứng đã có từ trước trong robot học (Pinto và cộng sự, 2017; Baisero & Amato, 2022; Hu và cộng sự, 2024). Đóng góp của bài báo là đưa ý tưởng này vào policy gradient cho LLM.
[[/]]

[[4 anim]]
% scene=belief id=anim-u-pvf-1
.lens Để ý niềm tin thu hẹp lại khi có thêm thông tin. Critic đặc quyền ở vào thế này: biết nhiều hơn policy nên đoán chắc hơn.
[[/]]

[[5 conceptlab]]
% model=return id=u-pvf-lab-1
.lens Giữ nguyên một chuỗi phần thưởng rồi đổi hệ số chiết khấu. Tìm ba thứ: phần thưởng tức thời, tổng phần thưởng tương lai đã chiết khấu, và giá trị kỳ vọng mà critic phải đoán.
[[/]]

## U9.2 | Khi nào critic được phép nhìn?

Cho critic xem đáp án nghe hơi giống gian lận, nên ta cần một chứng minh. Câu hỏi là: trừ đi $b(h,z)$ có làm gradient trung bình đổi hướng không?

Nhớ lại F3.3. Baseline thường không gây lệch nhờ một sự thật duy nhất: score $\nabla_\theta\log\pi_\theta(y\mid h)$ có trung bình bằng 0 khi $y$ được rút từ chính policy. Nhân một số cố định với đại lượng có trung bình 0 thì vẫn được 0. Vậy với $b(h,z)$, ta chỉ cần chắc rằng khi lấy trung bình theo $y$, giá trị của $z$ đứng yên.

[[7 mathdeep]]
% công thức (giữ nguyên): \mathbb{E}\big[b(h,z)\,\nabla_\theta\log\pi_\theta(y\mid h)\;\big|\;h\big]=\mathbb{E}_{z\mid h}\Big[b(h,z)\,\underbrace{\mathbb{E}_{y\sim\pi_\theta(\cdot\mid h)}\big[\nabla_\theta\log\pi_\theta(y\mid h)\big]}_{=\,0}\Big]=0\quad\text{nếu }z\perp\!\!\!\perp y\mid h
.name Baseline đặc quyền hợp lệ không làm lệch gradient
.read
- z\perp\!\!\!\perp y\mid h :: Điều kiện hợp lệ. Khi đã biết $h$, xem thêm $z$ không giúp bạn đoán token $y$ sắp được chọn tốt hơn chút nào.
- \mathbb{E}_{y\sim\pi}[\nabla\log\pi]=0 :: Score có trung bình bằng 0 vì tổng xác suất luôn bằng 1 (Bài F3.3).
- b(h,z) :: Baseline được phụ thuộc tùy ý vào $h$ và $z$, vì cả hai đều đứng yên khi ta lấy trung bình theo $y$.
.whole Lấy trung bình theo $y$ trước, ta được 0. Lấy tiếp theo $z$ thì vẫn là 0. Baseline đặc quyền hợp lệ vì vậy chỉ đổi mức dao động của ước lượng gradient, không đổi trung bình của nó.
.intuition Đây chính là chứng minh ở F3.3, chỉ khác là baseline có thêm $z$. Nơi duy nhất có thể hỏng là điều kiện độc lập, nên đó cũng là nơi cần cẩn thận nhất khi chọn $z$.
.origin Phương trình (5) trong bài báo. Điều kiện này đủ chứ không cần. Bài báo cũng ghi rõ: nó chỉ bảo đảm không lệch khi advantage là Monte Carlo ($\lambda=1$) hoặc khi critic khớp hoàn hảo.
[[/]]

Áp dụng điều kiện vào thực tế, bạn chỉ cần hỏi một câu cho mỗi thông tin: nếu policy chọn token khác ở bước này, thông tin ấy có thay đổi không? Đáp án của đề toán thì không. Điểm số của chính bài đang viết thì có.

[[8 cards2]]
.cards
- Hợp lệ: những gì thuộc về đề bài :: Đáp án đúng, lời giải tham chiếu, bản vá chuẩn, rubric của verifier, đặc tả chi tiết, trạng thái ẩn của môi trường. Tất cả đều dùng được, miễn là chúng không phụ thuộc vào token policy đang chọn.
- Hợp lệ: các câu khác trong nhóm :: $K-1$ câu trả lời còn lại được sinh độc lập cho cùng prompt, kể cả phần thưởng của chúng. Baseline LOO ở U8, tức trung bình phần thưởng của $K-1$ câu ấy, chính là một PVF không cần huấn luyện.
- Không hợp lệ: những gì do chính câu này sinh ra :: Các token phía sau của câu đang chấm, phần thưởng thật của nó, hay phản hồi đến muộn từ môi trường và verifier. Chúng đều có thể phụ thuộc vào token hiện tại.
[[/]]

## U9.3 | Critic đoán giỏi hơn, vậy gradient có bớt nhiễu không?

Giờ ta yên tâm rằng hướng học không lệch. Còn phần được thì sao? Biết nhiều hơn thì đoán không thể tệ hơn, vì người biết thêm $z$ luôn có quyền lờ nó đi và đoán y như cũ. Bài báo viết điều này thành phương trình 13:

$$\mathbb{E}\big[(R-\mathbb{E}[R\mid h,z])^2\big]\le\mathbb{E}\big[(R-\mathbb{E}[R\mid h])^2\big]$$

Vế trái là sai số bình phương trung bình của người đoán giỏi nhất có thể khi được thấy cả $z$, vế phải là khi chỉ thấy $h$. Đây là phép chia nhóm ở [PB2](lesson:pb-moments): thêm $z$ là chia các câu thành những nhóm mịn hơn, mà tính trung bình thì nhóm càng mịn, điểm trong nhóm càng ít dao động.

Phần sai số còn lại, $R$ trừ dự đoán, cũng chính là advantage. Vậy bất đẳng thức này nói về **độ lớn trung bình của advantage bình phương**.

Từ đây rất dễ nhảy tới kết luận "gradient cũng bớt nhiễu". Bài báo dừng lại để dặn ba điều.

1. Bất đẳng thức nói về bộ dự đoán tối ưu. Mạng $V_\phi$ thật chỉ hưởng lợi khi nó học được cách dùng $z$, và nhồi quá nhiều ngữ cảnh có thể khiến nó đoán tệ hơn.
2. Ngược lại, $z$ vẫn có thể giúp ngay cả khi về nguyên tắc nó suy ra được từ $h$. Đáp án của một phép tính là ví dụ: biết đề là đủ để tính, nhưng có sẵn thì đỡ phải học cách tính.
3. Phụ lục C, khi phân tích TETHER, lưu ý rằng phương sai thật của gradient còn phụ thuộc độ lớn của score, $\lVert\nabla\log\pi\rVert^2$. Một baseline chỉ nhắm vào advantage không tính tới phần này.

Điều thứ ba đáng để tự tay kiểm tra, vì kết quả hơi ngược với trực giác.

:::key Advantage bớt dao động mà gradient lại nhiễu hơn
Trong bài tập bên dưới, với câu trả lời dài 1 token, critic đặc quyền giảm $\operatorname{Var}(A)$ từ $0{,}2491$ xuống $0{,}2445$. Thế nhưng phương sai gradient lại tăng nhẹ, từ $0{,}0521$ lên $0{,}0556$. Công thức đóng cho trường hợp này khớp với mô phỏng, nên đây không phải do may rủi.

Với 6 token, $\operatorname{Var}(A)$ giảm hẳn, từ $0{,}0766$ xuống $0{,}0514$ (EV $=0{,}33$), còn phương sai gradient theo token vẫn tăng khoảng $8\%$.

Gradient là advantage nhân với score, mà score lớn nhất ở những token hiếm. Trong ví dụ 1 token, critic đặc quyền đoán sai nhiều nhất đúng ở token hiếm. Tính trung bình thì nó sai ít hơn, nhưng lại sai vào chỗ bị nhân lên mạnh nhất. F3.4 có cùng hiện tượng: ở $p=0{,}9$, trừ đi phần thưởng trung bình làm phương sai gradient tăng lên.

Kết quả này không mâu thuẫn với bài báo, vốn đo EV và phần thưởng huấn luyện. Nó chỉ nhắc bạn đừng đọc "EV cao" thành "gradient ít nhiễu". Hãy đo cả hai.
:::

:::slow Đoán giỏi hơn mà sao lại nhiễu hơn?
Policy viết 1 với xác suất $0{,}9$. Đáp án là 0 hay 1, ngang nhau. Xét lúc đáp án là 1 (lúc là 0, các bình phương y hệt).

- Critic thường đoán $0{,}5$. Viết 1: advantage $0{,}5$, score $0{,}1$, tích $0{,}05$. Viết 0: $-0{,}5$ nhân $-0{,}9$, tích $0{,}45$.
- Critic đặc quyền đoán $0{,}9$. Hai tích là $0{,}01$ và $0{,}81$.

Trung bình của advantage bình phương giảm từ $0{,}25$ xuống $0{,}09$. Trung bình của tích bình phương lại tăng từ $0{,}0225$ lên $0{,}0657$, gần như toàn bộ do token hiếm.
:::

[[12 code]]
.title Đo thử PVF: có lệch không, và nhiễu ở đâu?
.prompt Policy viết $T$ token, mỗi token $a_t\sim\text{Bernoulli}(p)$. Có một đáp án ẩn $z_t\sim\text{Bernoulli}(q)$ mà policy không thấy, và $R=1$ chỉ khi mọi token đều khớp $z$. Hãy so sánh bốn baseline: không trừ gì, critic thường $V(h)$, critic đặc quyền $V(h,z)$, và một baseline phạm luật vì nhìn chính token đang xét. Với mỗi loại, đo gradient trung bình so với giá trị đúng, $\operatorname{Var}(A)$, $\operatorname{Var}(g)$ và EV. Trước khi chạy, thử đoán baseline nào sẽ lệch và lệch về phía nào.
.explain Ba cách đầu cho gradient trung bình trùng giá trị đúng ($0{,}0978$ ở $T=1$ và $0{,}0135$ ở $T=6$), chỉ lệch cỡ sai số mô phỏng. Baseline phạm luật cho $-0{,}024$ và $-0{,}075$, sai cả dấu: policy sẽ bị đẩy ngược hướng. Ở $T=6$, critic đặc quyền kéo EV từ $0$ lên $0{,}328$ và $\operatorname{Var}(A)$ từ $0{,}0766$ xuống $0{,}0514$, vì nó biết chuỗi đang viết còn khớp đáp án ẩn hay đã sai, còn critic thường không có cách nào biết. Dù vậy $\operatorname{Var}(g)$ theo token không giảm ($0{,}00738$ thành $0{,}00800$).
[[/]]

Con số $-0{,}024$ có thể tính tay. Baseline phạm luật là $b=0{,}5\,a_t$, còn score là $a_t-p$, nên phần lệch nó gây ra là $0{,}5\,\mathbb{E}[a_t(a_t-p)]$. Khi $a_t=0$, tích ấy bằng 0. Khi $a_t=1$, chuyện xảy ra với xác suất $p$, nó bằng $1-p$. Vậy phần lệch là $0{,}5\,p(1-p)$.

Với $\theta=0{,}3$ ta có $p\approx0{,}574$, phần lệch xấp xỉ $0{,}122$. Lấy $0{,}098-0{,}122$ là ra $-0{,}024$. Ở đây $b$ lớn lên đúng lúc token 1 được chọn, nên nó không còn đứng yên khi ta lấy trung bình theo $y$, và chứng minh ở U9.2 gãy ngay ở bước ấy.

## U9.4 | Hay là đưa đáp án cho một teacher?

Critic không phải chỗ duy nhất nhận được thông tin đặc quyền. **Self-distillation on-policy** (Hübotter và cộng sự, 2026; Zhao và cộng sự, 2026) đi đường khác: đưa thông tin ấy, chẳng hạn phản hồi của môi trường sau khi làm xong, cho chính mô hình đọc. Mô hình có thêm thông tin sẽ viết ra một phân phối khác, tạm gọi là "teacher". Sau đó ta dạy bản không có thông tin khớp theo teacher bằng một số hạng reverse KL trên từng token.

Đây đúng là khung OPD bạn đã học ở Chương 3: student tự viết, teacher chấm từng token. Chỉ khác là thầy và trò cùng một mô hình, thầy được xem nhiều hơn. Đặt hai đường cạnh nhau, mỗi bên có một thứ mà bên kia không có.

[[15 cards2]]
.cards
- PVF :: Thông tin chỉ đi vào critic. Khi điều kiện hợp lệ được giữ và advantage là Monte Carlo, gradient trung bình và nghiệm tối ưu của bài toán RL gốc không đổi. Cách này dễ gắn thêm và dễ chỉnh. Cái giá là không dùng được những phản hồi sinh ra từ chính câu trả lời đã viết xong.
- Self-distillation :: Thông tin tạo ra một teacher và thêm mục tiêu khớp phân phối, nên nghiệm tối ưu thay đổi. Được cái là khai thác được cả lời phê bình sau khi làm xong và phản hồi của verifier. Phải canh lượng thông tin teacher thấy: dựa quá nhiều vào ngữ cảnh riêng, nó sẽ dồn xác suất vào những lập luận mà student không thể tự nghĩ ra.
[[/]]

:::far Cùng một đáp án, ba chỗ để đặt
Đáp án có thể vào phần thưởng, như RL quen làm. Nó có thể vào critic, như bài này. Hoặc vào teacher, và lúc ấy gặp đúng rắc rối của [KD8](lesson:kd-pedagogical): thầy biết đáp án là 5 nên viết luôn "vậy chuyến bay dài 5 tiếng", còn trò chép theo thì học thói quen nói bừa ra con số. KD8 chữa bằng cách thưởng cho lời giảng vừa tầm trò. PVF không gặp chuyện đó, vì critic chỉ đưa một con số để trừ, không viết chữ nào cho policy bắt chước.
:::

## U9.5 | Bài báo thử và thấy gì

Lý thuyết hứa rằng hướng học không lệch và critic đoán dễ hơn. Muốn biết điều đó có thành điểm số không thì phải chạy. Bài báo dùng Qwen3-4B-Instruct-2507, mục tiêu policy của PRIME-RL (DPPO + KL; DPPO là một biến thể của PPO mà U14 sẽ giải thích), learning rate cho policy là `1e-6`. Ba môi trường được chọn sao cho "thông tin đặc quyền" mỗi nơi một kiểu, còn $K$ là số câu trả lời sinh ra cho mỗi đề:

- **Reasoning Gym**, hỗn hợp các bài suy luận một lượt được sinh tự động. Critic đặc quyền thấy đáp án đúng. Thử cả $K=1$ và $K=8$.
- **CodeIO**, đoán đầu ra của chương trình từ đầu vào, hoặc ngược lại. Critic đặc quyền chỉ thấy 3 câu trả lời khác trong nhóm cùng phần thưởng của chúng, không có thông tin riêng nào về bài toán.
- **Sudoku** nhiều lượt, mỗi lượt điền một ô, tối đa 32.768 token. Critic đặc quyền thấy lưới đã giải xong.

PVF cho phần thưởng huấn luyện cao nhất ở cả bốn thiết lập. Đây là explained variance (EV), tức phần dao động của phần thưởng mà critic giải thích được:

- Reasoning Gym, $K=1$: critic thường $0{,}545$, critic đặc quyền $0{,}607$.
- Reasoning Gym, $K=8$: $0{,}499$ và $0{,}519$.
- CodeIO: $0{,}594$ và $0{,}751$.
- Sudoku: $0{,}032$ và $0{,}245$.

Khoảng cách ở Sudoku lớn nhất, và nhóm tác giả giải thích như sau. Muốn biết một nước đi giữa ván có ổn không, bạn phải biết lưới hiện tại còn dẫn tới được một lời giải trọn vẹn không. Critic thường gần như phải tự giải cả bài. Có sẵn lưới đáp án thì phần khó ấy biến mất.

CodeIO lại đáng chú ý vì lý do khác. Ở đó critic thường hơi thua cả baseline trung bình nhóm, còn PVF vượt cả hai và khoảng cách rộng dần theo thời gian huấn luyện. Nó làm được vậy mà chỉ cần nhìn các câu cùng nhóm, thứ bạn vốn đã có sẵn trong mọi pipeline kiểu GRPO.

## U9.6 | Cái giá phải trả và những chỗ còn bỏ ngỏ

Trước khi thêm critic đặc quyền vào hệ thống của mình, bạn nên biết các kết quả trên có giới hạn ở đâu:

- **Tốn thêm máy.** Critic cần GPU riêng, và bài báo không cân cho lượng tính toán giữa baseline trung bình với baseline dùng critic bằng nhau tuyệt đối.
- **Quy mô còn nhỏ.** Chỉ có mô hình 4B với độ dài tối đa 32.000 token. Các tác giả kỳ vọng lợi ích lớn hơn khi huấn luyện agent làm việc dài hơi.
- **Critic biết suy luận** là một hướng tương lai: cho critic viết chuỗi suy nghĩ trước khi đoán giá trị. Khi đó nó dùng được loại thông tin đặc quyền phức tạp hơn, như những công cụ mà policy không có.
- **Huấn luyện trước critic từ nhiều policy** để dùng lại qua nhiều lần chạy RL. Muốn có PVF theo cách này, dữ liệu huấn luyện trước cũng phải kèm thông tin đặc quyền.

## U9.7 | Tự dựng hai critic trên B300

Giới hạn thứ nhất, tốn thêm máy, là lý do ta nên thử ý tưởng này ở cỡ bé trước. Thí nghiệm explained variance của bài báo có thể thu nhỏ thành một bài toán vừa tay: phép cộng ba chữ số.

Policy ở đây là một bộ sinh cố định viết ra bốn chữ số của tổng. Mỗi chữ số đúng với xác suất cao, thấp hơn một chút ở những chữ số phụ thuộc phép nhớ. Phần thưởng bằng 1 nếu cả bốn chữ số đúng. Hai Transformer nhỏ học trên cùng một luồng dữ liệu, cùng đoán xác suất thành công từ mọi đoạn viết dở. Critic thường (VF) chỉ thấy phép tính và các chữ số đã viết. Critic đặc quyền (PVF) thấy thêm tổng đúng.

Tổng đúng suy ra được từ phép tính, nên về lý thuyết hai critic có cùng mức trần EV. Khác nhau ở chỗ VF phải tự học phép cộng rồi mới chạm được trần, còn PVF thì có sẵn. Đây chính là lời dặn thứ hai ở U9.3 được đem ra chạy thật.

[[24 gpulab]]
.goal Huấn luyện hai critic nhị phân (loss BCE) trên cùng dữ liệu, rồi so explained variance của chúng với baseline LOO và với mức trần của oracle. Cuối cùng khớp hệ số $\rho$ của TETHER (Bài U10) cho từng critic.
.expect Phần dữ liệu đã được kiểm tra: tỉ lệ thành công trung bình khoảng $0{,}68$, trần EV của oracle khoảng $0{,}583$, EV của baseline LOO khoảng $-0{,}067$. Số này âm vì các bài khó gần như nhau, LOO chẳng có gì để phân biệt nên chỉ thêm nhiễu. Phần mạng nơ-ron thì mới là dự kiến, chưa phải số đo: PVF tiến gần mức $0{,}58$ nhanh hơn, VF khá dần khi học được phép cộng, và khoảng cách hẹp lại theo số bước. Nếu VF chạm trần ngay từ đầu, hãy thêm chữ số cho khó hơn hoặc giảm `--steps` để nhìn rõ giai đoạn đầu.
.map
- U9.1 · Hai critic, khác nhau đúng một chỗ :: `make_batch` trả về `vf` và `pvf`. Cả hai có cùng các token (BOS, phép tính, SEP, các chữ số đã viết), chỉ khác 5 ô cuối. VF để trống bằng PAD, PVF điền REF và bốn chữ số của tổng đúng.
- U9.2 · Điều kiện hợp lệ :: Tổng đúng do phép tính quyết định, không đổi theo chữ số policy sắp viết, nên hợp lệ. Những chữ số phía sau của câu đang chấm không bao giờ được đưa vào critic.
- U8.6 · Oracle và trần EV :: `oracle` là $V^*$ chính xác: bằng 0 nếu đoạn viết dở đã sai, còn nếu vẫn đúng thì bằng tích xác suất viết đúng các chữ số còn lại. Trung bình của nó khớp với trung bình $R$ thật trong từng khoảng, nên nó là mức trần mà không critic nào vượt được.
- U8.7 · Loss :: `binary_cross_entropy_with_logits` trên logit của `head`, còn giá trị dự đoán là `sigmoid` của logit ấy. Hai critic được cập nhật trên cùng batch, trọng số fp32 và autocast bf16 (Bài S3).
- U10 · TETHER :: `fit_rho` là nghiệm đóng của bình phương tối thiểu, `sum(A_B·Δ)/sum(Δ²)`, cắt vào $[0,1]$. Critic còn nhiễu thì $\rho$ nhỏ, critic gần oracle thì $\rho$ gần 1, đúng như bài tập ở U10.
[[/]]

:::warn Ba chỗ hay hiểu nhầm
**"Thông tin đặc quyền cứ đưa cho critic là an toàn."** Chỉ an toàn khi $z\perp\!\!\!\perp y\mid h$. Đưa token phía sau hoặc phần thưởng thật của chính câu đang chấm vào là gradient lệch ngay. Trong bài tập, một baseline phạm luật biến $0{,}098$ thành $-0{,}024$.

**"PVF luôn làm gradient bớt nhiễu."** Thứ nó giảm là dao động của advantage. Nhiễu của gradient còn tùy độ lớn của score, như ta đã thấy ở U9.3.

**"Càng nhiều ngữ cảnh càng tốt."** Điều đó đúng với bộ dự đoán tối ưu. Critic thật có thể bị rối vì phần ngữ cảnh thừa.
:::

[[26 summary]]
.items
- PVF đưa những thông tin chỉ có lúc huấn luyện (đáp án, lời giải mẫu, các câu khác trong nhóm) vào critic. Policy không bao giờ thấy chúng.
- Khi $z\perp\!\!\!\perp y\mid h$ và advantage là Monte Carlo, gradient trung bình không đổi. Nếu $z$ phụ thuộc token hiện tại, như phần thưởng của chính câu đó, gradient lệch hẳn.
- Biết nhiều hơn làm giảm trung bình của advantage bình phương, ít nhất với bộ dự đoán tối ưu. Phương sai gradient còn tùy độ lớn của score và có thể đi ngược chiều.
- PVF giữ nguyên mục tiêu RL nhưng bỏ phí phản hồi sinh từ câu đã viết xong. Self-distillation dùng được phản hồi ấy, đổi lại nghiệm tối ưu thay đổi và phải kiểm soát lượng thông tin.
- Trong bài báo, PVF tốt nhất ở cả bốn thiết lập. EV tăng nhiều nhất ở Sudoku ($0{,}032$ lên $0{,}245$), nơi critic thường gần như phải tự giải cả bài.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Bạn muốn đưa thông tin $z$ cho critic. Điều kiện nào bảo đảm baseline $b(h,z)$ không làm lệch policy gradient?
A) $z$ phải chính là phần thưởng của câu đang chấm
*B) Khi đã biết $h$, $z$ độc lập với token đang được chọn
C) $z$ phải là các token phía sau của câu đang chấm
D) $z$ phải ngắn hơn phần lịch sử $h$
E: Khi đó $z$ đứng yên lúc ta lấy trung bình theo $y$, nên $\mathbb{E}[b(h,z)\cdot\text{score}\mid h]=\mathbb{E}_z\big[b\cdot\mathbb{E}_y[\text{score}\mid h]\big]=0$. Phương án ‹A› và ‹C› là hai ví dụ điển hình của thông tin không hợp lệ.

Q: Trong bài tập, baseline nhìn chính token đang xét gây ra chuyện gì?
A) Gradient trung bình vẫn đúng, chỉ nhiễu hơn
*B) Gradient trung bình lệch hẳn, sai cả dấu
C) Phương sai gradient về đúng 0
D) Kết quả giống hệt critic đặc quyền
E: Baseline ấy thay đổi theo token được chọn, nên tích của nó với score không còn trung bình bằng 0. Ở $T=1$, giá trị đúng $0{,}098$ biến thành $-0{,}024$.

Q: Một người nói: "EV của critic tăng, vậy gradient chắc chắn bớt nhiễu." Sai ở đâu?
A) EV của mọi critic luôn bằng 0 nên không thể tăng
*B) EV chỉ đo advantage, còn nhiễu của gradient phụ thuộc thêm độ lớn score
C) EV là khái niệm chỉ dùng cho policy, không dùng cho critic
D) Gradient tính từ batch lớn thì không có phương sai
E: Trong bài tập, $\operatorname{Var}(A)$ giảm mà $\operatorname{Var}(g)$ vẫn tăng nhẹ, vì critic đoán sai nhiều đúng ở chỗ score lớn. Phụ lục C của bài báo cũng nêu lưu ý này khi phân tích TETHER.

Q: Việc nào self-distillation làm được mà PVF thì không?
A) Giữ nguyên mục tiêu RL ban đầu
*B) Học từ lời phê bình dành cho chính câu trả lời vừa viết xong
C) Tận dụng đáp án tham chiếu của đề bài
D) Tận dụng các câu trả lời khác trong nhóm
E: Lời phê bình ấy phụ thuộc vào các token đã viết nên không hợp lệ cho baseline. Self-distillation dùng được nó, đổi lại nghiệm tối ưu của bài toán thay đổi.
[[/]]
