@lesson rl-value | R2 | Value, Q và Advantage
@sig meaning.p.h3.mathdeep.anim.conceptlab.h3.mathdeep.h3.mathdeep.key.viz.analogy.code.h3.mathdeep.h3.p.ol.p.h3.p.h3.ul.mathdeep.h3.p.code.reflist.h3.p.p.h3.p.h3.p.summary.quiz
@title
Value, Q và advantage: tốt đến mức nào?
@short
Value, Q và advantage
@lede
Được 8 điểm là giỏi hay kém? Còn tùy cả lớp được mấy điểm. Ba đại lượng trong bài này trả lời câu "tốt đến mức nào" theo ba cách, và cách thứ ba, so với mức trung bình, là thứ mà GRPO dựng lên từ một nhóm câu trả lời.
@studio
- Lấy một ván cờ hoặc một bài toán nhiều bước. Hãy giải thích $V^\pi$, $Q^\pi$ và $A^\pi$ trên đó, rồi nói vì sao số bước còn lại cũng có thể làm giá trị thay đổi.
- Hai hành động có giá trị thật $1$ và $1{,}01$, còn ước lượng sai $0{,}02$ ở một bên. Tự chỉ ra lúc nào lựa chọn bị đảo, và sai số nhỏ tới đâu thì chắc chắn không đảo.
- Critic của bạn có sai số trung bình rất thấp mà policy vẫn chọn dở. Bạn sẽ đo riêng những con số nào để tìm nguyên nhân?
@body

[[0 meaning]]
.why Mọi thuật toán policy gradient đều phải trả lời một câu: *hành động này tốt hơn bình thường bao nhiêu?* Value, Q và advantage là thước đo cho câu trả lời đó. Hiểu chúng và cách ước lượng chúng, bạn sẽ thấy vì sao PPO cần một critic, vì sao GRPO bỏ được critic, và vì sao học từ dữ liệu có sẵn lại khó.
.learn
- Tự suy phương trình Bellman từ return và tính tay giá trị của một MDP nhỏ.
- Phân biệt hai câu hỏi: policy này tốt tới đâu, và policy tốt nhất có thể đạt tới đâu.
- So sánh ba cách ước lượng từ mẫu: Monte Carlo, TD và GAE, mỗi cách tin vào điều gì.
- Giải thích vì sao critic cho LLM vừa tốn vừa khó, và GRPO thay nó bằng gì.
- Thấy giá trị của một hành động thay đổi khi policy phía sau hoặc thời hạn thay đổi.
.pre R1 (MDP, return); F1 (kỳ vọng, phương sai).
.next R4 (PPO dùng GAE); chương 2 (GRPO bỏ critic); O1–O5 (Q-learning từ dữ liệu có sẵn, CQL, IQL, SEEM); W3 (MuZero).
[[/]]

Ở bài R1, return $G_t$ cho điểm *một* lần chơi cụ thể. Nhưng một lần chơi có may có rủi. Khi phải quyết định, bạn cần câu trả lời cho "trung bình thì sao": từ chỗ này, nếu cứ chơi theo cách của mình, thường tôi được bao nhiêu? Những hàm trả lời câu đó gọi là hàm giá trị.

## R2.1 | $V$: đứng ở đây thì tốt tới đâu?

Nhìn một thế cờ, người chơi giỏi nói ngay "bên trắng đang lợi". Họ không đoán chính xác ván cờ sẽ đi thế nào, họ đang nói về mức trung bình của mọi cách ván cờ có thể tiếp diễn. Hàm $V$ là con số cho nhận định ấy.

[[3 mathdeep]]
% công thức (giữ nguyên): V^{\pi}(s) \;=\; \mathbb{E}_{\pi}\big[\, G_t \;\big|\; s_t = s\,\big]
.name Hàm giá trị trạng thái
.read
- V^{\pi}(s) :: Giá trị của trạng thái $s$ *nếu từ đây cứ hành xử theo* $\pi$.
- G_t :: Return, tổng phần thưởng đã chiết khấu tính từ bước $t$.
- \mid s_t=s :: Chỉ xét những lần đang đứng đúng ở $s$.
.whole $V^{\pi}(s)$ là **return trung bình khi xuất phát từ $s$ và đi theo policy $\pi$** tới hết.
.intuition Chữ $\pi$ nhỏ phía trên rất quan trọng. Cùng một thế cờ, kiện tướng và người mới chơi có giá trị khác nhau, vì những nước đi sau đó khác nhau.
.origin Một trạng thái tốt vẫn có thể rơi vào một ván xui. Lấy kỳ vọng giúp tách may rủi của một lần chơi khỏi chất lượng của vị trí, nhờ vậy ta mới so sánh được hai trạng thái với nhau.
[[/]]

[[4 anim]]
% scene=valuegrid id=anim-rl-value-1
.lens Giá trị lan ra từ ô đích. Ô càng xa đích thì giá trị càng nhỏ, vì phần thưởng tới muộn bị chiết khấu nhiều hơn.
[[/]]

[[5 conceptlab]]
% model=return id=rl-value-lab-1
.lens Kéo hệ số chiết khấu và nhìn return của cùng một chuỗi phần thưởng. Với hệ số nào thì phần thưởng ở xa gần như không còn đáng kể?
[[/]]

## R2.2 | $Q$: đứng ở đây mà đi nước này thì sao?

$V$ cho biết vị trí tốt hay xấu, nhưng chưa bảo bạn nên đi nước nào. Muốn chọn, ta phải chấm điểm riêng từng nước đi tại cùng một vị trí.

[[7 mathdeep]]
% công thức (giữ nguyên): Q^{\pi}(s,a) \;=\; \mathbb{E}_{\pi}\big[\, G_t \;\big|\; s_t=s,\; a_t=a\,\big]
.name Hàm giá trị hành động
.read
- Q^{\pi}(s,a) :: Giá trị của việc *đứng ở $s$, chọn đúng hành động $a$*, rồi từ bước sau mới đi theo $\pi$.
- a_t=a :: Điều kiện thêm vào: bước này ta ấn định luôn hành động $a$.
.whole $Q$ giống $V$, chỉ khác là **bước đầu tiên đã bị cố định**. Nhờ vậy ta đặt được nhiều hành động cạnh nhau để so.
.intuition $V(s)$ hỏi "vị trí này tốt không?". $Q(s,a)$ hỏi "ở vị trí này mà đi nước $a$ thì tốt không?". Lấy trung bình các $Q$ theo xác suất $\pi$ chọn từng nước, bạn quay lại đúng $V$.
.origin Muốn *cải thiện* một policy, ta phải biết hành động nào hơn hành động nào ngay tại một trạng thái. $V$ không chứa thông tin đó, nên cần một hàm có thêm $a$.
[[/]]

## R2.3 | Advantage: hơn mức trung bình bao nhiêu?

Giả sử ở một trạng thái, ba hành động có $Q$ là 101, 100 và 99, và policy chọn mỗi hành động với khả năng như nhau. Con số nào cũng to, nhưng điều đáng biết chỉ là hành động đầu hơn mức chung một chút, hành động cuối kém một chút. Mức chung ấy là $V=100$. Lấy $Q$ trừ đi $V$, ta thấy đúng phần chênh lệch: $+1$, $0$ và $-1$.

[[9 mathdeep]]
% công thức (giữ nguyên): A^{\pi}(s,a) \;=\; Q^{\pi}(s,a) \;-\; V^{\pi}(s)
.name Hàm advantage
.read
- A^{\pi}(s,a) :: Hành động $a$ hơn hay kém mặt bằng chung tại $s$ bao nhiêu.
- Q^{\pi}(s,a) :: Giá trị khi chọn đúng $a$.
- V^{\pi}(s) :: Giá trị trung bình tại $s$, dùng làm mốc so sánh (baseline).
.whole Dương là tốt hơn trung bình, âm là kém hơn. Nếu lấy trung bình $A^\pi$ theo chính xác suất mà $\pi$ chọn hành động, kết quả luôn bằng 0. Tính theo một policy khác thì không còn đảm bảo đó.
.intuition Đây vẫn là phép trừ baseline ở F3.3, chỉ khác là mỗi trạng thái có một mốc riêng. $V$ không phụ thuộc hành động, nên trừ nó đi không làm lệch gradient về trung bình. Nó thường giúp gradient đỡ nhiễu, dù một mốc chọn dở cũng có thể làm nhiễu hơn.
.origin Advantage so các hành động với nhau khi mọi thứ về sau giữ nguyên theo $\pi$. Nếu bạn chỉ có nhật ký cũ, nơi hành động nào cũng đi kèm hoàn cảnh riêng, đừng đọc chênh lệch điểm trong nhật ký thành "công lao" của từng token.
[[/]]

:::key Sợi chỉ xuyên suốt khóa học
Nhiều phương pháp phía sau khác nhau ở chỗ lấy cái gì đặt vào vị trí của advantage. GRPO so điểm của một câu trả lời với điểm trung bình của nhóm, có khi chia thêm độ lệch chuẩn. Một số công thức chưng cất dùng log của tỉ số xác suất giữa teacher và student. Cả hai đều có vai "hệ số đẩy lên hay kéo xuống", nhưng không cái nào tự động bằng $A^\pi$ ở từng token.
:::

[[11 viz]]
% id=advantage
[[/]]

:::analogy Điểm thi và điểm trung bình lớp
Trong một kỳ thi dễ, ai cũng 9–10 điểm, nên con số 9 chẳng nói lên nhiều. "Cao hơn trung bình lớp 1,5 điểm" thì nói rất nhiều. Advantage là khoảng chênh ấy.
:::

[[13 code]]
.title Từ return sang advantage trong một nhóm
.prompt Bạn có điểm của vài câu trả lời cho cùng một prompt. Hãy tính advantage kiểu GRPO: **trừ trung bình, chia độ lệch chuẩn**. In ra độ lệch chuẩn trước và sau. Trước khi chạy, đoán xem câu được 2,0 điểm sẽ nhận con số âm cỡ nào.
.explain Câu 2,0 điểm nhận advantage âm mạnh nên bị đẩy xuống, ba câu còn lại nhận số dương nên được đẩy lên. Độ lệch chuẩn của advantage bằng 1 là do ta vừa chia cho nó; con số ấy không chứng minh gradient bớt nhiễu.

Có một chi tiết tinh tế. Trung bình nhóm chứa cả điểm của chính câu đang xét, nên nó không hẳn là một mốc độc lập như $V(s)$. Nếu chỉ trừ trung bình của $G$ mẫu độc lập, gradient trung bình bị co lại theo hệ số $(G-1)/G$. Chia thêm cho độ lệch chuẩn thì trọng số giữa các prompt cũng đổi. Và mốc này là của cả prompt, chưa phải giá trị riêng ở từng token.
[[/]]

## R2.4 | Phương trình Bellman: hôm nay nối với ngày mai

Theo định nghĩa, muốn biết $V(s)$ ta phải tưởng tượng mọi tương lai có thể. Nghe bất khả thi. Nhưng return có một tính chất rất tiện: tổng từ hôm nay bằng phần thưởng hôm nay cộng với tổng từ ngày mai. Lấy trung bình hai vế, ta được một phương trình chỉ nhìn trước một bước, giống cách M3.2 tính thời gian chờ mà không cần liệt kê mọi đường đi.

[[15 mathdeep]]
% công thức (giữ nguyên): G_t=r_t+\gamma G_{t+1}\;\Rightarrow\;V^{\pi}(s)=\mathbb{E}_{a\sim\pi(\cdot\mid s),\,s'\sim P(\cdot\mid s,a)}\big[r(s,a)+\gamma V^{\pi}(s')\big]
.name Phương trình Bellman cho một policy
.read
- G_t=r_t+\gamma G_{t+1} :: Return từ bước $t$ gồm phần thưởng ngay bây giờ và return từ bước sau, đã chiết khấu.
- V^{\pi}(s) :: Lấy trung bình hai vế khi xuất phát từ $s$ và đi theo $\pi$.
- r(s,a)+\gamma V^{\pi}(s') :: Phần thưởng ngay, cộng giá trị chiết khấu của trạng thái kế tiếp.
.whole Giá trị của mỗi trạng thái được viết theo giá trị của các trạng thái ngay sau nó. Gom hết lại, ta có một hệ phương trình tuyến tính.
.intuition Giống định giá một căn nhà cho thuê: giá hôm nay bằng tiền thuê năm nay cộng giá căn nhà năm sau, đã chiết khấu. Không ai phải mô phỏng cả trăm năm.
.origin Richard Bellman đưa ra ý này cùng với lập trình động (1957). Gần như mọi thuật toán RL dựa trên giá trị đều đứng trên phương trình này.
[[/]]

## R2.5 | Tính tay một ví dụ, đi ngược từ cuối

Ta thử trên một chuỗi ba trạng thái với $\gamma=0{,}9$. Từ $s_0$ có 80% sang $s_1$, 20% sang $s_2$. Từ $s_1$ có 90% sang $s_2$, 10% kết thúc. Từ $s_2$ luôn kết thúc. Khi rời ba trạng thái ấy, bạn nhận lần lượt 0, 1 và 5. Bắt đầu từ $s_0$ thì rối, vì nó cần giá trị của hai chỗ kia. Vậy ta làm ngược:

1. $V(s_2)=5$, vì nhận 5 rồi hết.
2. $V(s_1)=1+0{,}9\times(0{,}9\times5)=1+4{,}05=5{,}05$. Phần 10% kết thúc góp thêm 0.
3. $V(s_0)=0+0{,}9\times(0{,}8\times5{,}05+0{,}2\times5)=0{,}9\times5{,}04=4{,}536$.

Ở dòng 2 có hai số $0{,}9$ tình cờ trùng nhau: số ngoài ngoặc là $\gamma$, số trong ngoặc là xác suất 90% sang $s_2$.
Cách làm này gọi là **lập trình động**: chia bài toán lớn thành các bài toán con và giải mỗi bài con đúng một lần. Thuật toán forward ở CL3 cũng tiết kiệm công theo lối đó. Lab cuối phần lý thuyết sẽ kiểm tra lại ba con số trên bằng ba cách khác nhau.

## R2.6 | Từ "policy này được bao nhiêu" sang "tốt nhất được bao nhiêu"

Phương trình ở trên chấm điểm một policy có sẵn. Muốn biết policy *tốt nhất* được bao nhiêu, ta thay việc lấy trung bình theo $\pi$ bằng việc chọn hành động có giá trị cao nhất:

$$V^*(s)=\max_a\Big[r(s,a)+\gamma\,\mathbb{E}_{s'}V^*(s')\Big]$$

Với MDP hữu hạn, phần thưởng bị chặn và $\gamma<1$, phương trình này có đúng một nghiệm. Lý do là mỗi lần áp vế phải, khoảng cách lớn nhất giữa hai lời đoán bất kỳ co lại ít nhất theo hệ số $\gamma$, nên đoán từ đâu cũng về cùng một chỗ. R6 sẽ làm kỹ.

Phép $\max$ có một mặt trái khi các giá trị chỉ là ước lượng. Hãy lấy nhiều con số có nhiễu rồi chọn số lớn nhất: bạn hay chọn phải số đang được nhiễu đẩy lên. Vì thế giá trị dễ bị thổi phồng. R9 xử lý chuyện này. Khi học từ dữ liệu có sẵn còn thêm một rắc rối khác là những hành động dữ liệu chưa từng thử (chuyện của O1), nên đừng đổ hết lỗi cho phép $\max$.

:::far Cùng một cái bẫy với bảng điểm benchmark
Ở [MT6](lesson:mt-evaluation), tung hai mươi đồng xu như nhau rồi khoe đồng ngửa nhiều nhất thì đồng ấy trông rất đặc biệt. Phép $\max$ trên các ước lượng $Q$ cũng khoe kiểu đó. Bellman còn đem con số được khoe làm mục tiêu cho trạng thái đứng trước, nên phần thổi phồng lan ngược. Cách chữa hai bên chung một ý: số dùng để chọn thì đừng dùng để chấm. Bạn giữ riêng tập test, còn Double DQN ở [R9](lesson:rl-dqn) giao hai việc cho hai mạng.
:::

## R2.7 | Không biết luật chơi thì ước lượng từ mẫu

Ví dụ ở R2.5 cho sẵn mọi xác suất chuyển. Ngoài đời ta chỉ có các lần chơi thử, nên phải ước lượng $V$ từ chúng. Có hai thái cực.

- **Monte Carlo**: chơi tới hết rồi lấy return thật. Nếu dữ liệu do chính $\pi$ sinh ra và mọi ván đều kết thúc đàng hoàng, trung bình của các return này đúng bằng $V^\pi$.
- **TD** (temporal difference): chỉ đi một bước, rồi dùng lời đoán của *critic*, tức hàm học để đoán $V$, cho phần còn lại. Critic đoán sai thì mục tiêu cũng lệch theo, dù với bảng giá trị nhỏ và điều kiện phù hợp TD vẫn hội tụ.

Người ta hay nói "Monte Carlo nhiễu hơn, TD lệch hơn", đúng kiểu đánh đổi giữa phương sai và độ lệch ở PB2.4. Đó là xu hướng thường gặp, còn mức nhiễu cụ thể tùy vào môi trường, critic và số bước nhìn trước. Mỗi cách có cái dở riêng thì ta có thể pha chúng với nhau. GAE làm việc đó, với một núm vặn tên là $\lambda$.

[[24 mathdeep]]
% công thức (giữ nguyên): \hat{A}_t^{\text{GAE}(\gamma,\lambda)}=\sum_{l=0}^{\infty}(\gamma\lambda)^l\,\delta_{t+l},\qquad \delta_t=r_t+\gamma V(s_{t+1})-V(s_t)
.name Generalized Advantage Estimation (GAE)
.read
- \delta_t :: Sai số TD: chuyện vừa xảy ra tốt hơn hay tệ hơn critic dự đoán bao nhiêu.
- (\gamma\lambda)^l :: Bất ngờ ở càng xa thì trọng số càng nhỏ.
- \lambda :: Núm vặn giữa hai thái cực. $\lambda=0$ chỉ dùng một bước. $\lambda=1$ cho return thật trừ lời đoán của critic, với điều kiện quỹ đạo đi tới điểm kết thúc thật.
.whole Advantage ước lượng là tổng có trọng số của các bất ngờ từ bước $t$ trở đi, tất cả tính bằng cùng một phiên bản critic.
.intuition $\lambda$ nhỏ là tin critic nhiều hơn, $\lambda$ lớn là tin phần thưởng quan sát được nhiều hơn. Nếu chuỗi bị cắt giữa chừng, bạn vẫn phải cộng lời đoán của critic cho phần chưa thấy, kể cả khi $\lambda=1$. Không có một giá trị $\lambda$ tốt cho mọi bài toán.
.origin Schulman và cộng sự (2016). PPO trong RLHF thường dùng cách này để tính advantage cho từng token.
[[/]]

:::slow Vì sao $\lambda=1$ lại ra return trừ lời đoán?
Lấy ván hai bước, $\gamma=1$, phần thưởng $1$ rồi $6$. Critic đoán $V(s_0)=3$, $V(s_1)=5$; hết ván thì giá trị là $0$. Hai bất ngờ là $\delta_0=1+5-3=3$ và $\delta_1=6+0-5=1$, cộng lại được $4$. Return thật là $7$, và $7-3=4$. Số $5$ có mặt một lần với dấu cộng, một lần với dấu trừ, nên critic đoán sai ở $s_1$ cũng không sao.
:::

## R2.8 | Critic cho LLM: tốn kém, khó học, và cách GRPO tránh nó

Critic nghe thì hay, nhưng nó phải là một mạng nơ-ron nữa. Với LLM, đó có thể là cả một mô hình riêng, hoặc chỉ một đầu ra gắn thêm vào thân chung. Chi phí vì vậy khác nhau nhiều, đừng mặc định là gấp đôi. Việc nó phải học cũng khó: nhìn một bài giải viết dở, đoán xem nếu mô hình viết tiếp thì trung bình được mấy điểm.

GRPO chọn đường khác. Nó cho mô hình viết nhiều câu trả lời cho cùng một prompt, rồi lấy điểm trung bình của nhóm làm mốc. Trung bình ấy chính là một phép đo Monte Carlo của $V$ tại đúng một trạng thái, là prompt. Bạn không cần critic nữa, đổi lại phải trả tiền sinh thêm mẫu, và mọi token trong một câu nhận chung một điểm so sánh. PG3 tính độ lệch của mốc nhóm, còn PG5 xem trọng số chia cho từng token và từng câu ra sao.

[[27 code]]
.title Ba cách tính giá trị cho cùng một MDP
.prompt Lấy MDP ở R2.5 và tính $V$ theo ba cách: (1) giải thẳng hệ tuyến tính $V=R+\gamma PV$; (2) lặp Bellman 50 lần; (3) Monte Carlo với 20.000 episode cho mỗi trạng thái. So cả ba với kết quả tính tay: 4,536; 5,05; 5.
.explain Hai cách đầu cho đúng 4,536; 5,05; 5,0. Monte Carlo cho khoảng 4,54; 5,05; 5,0: trung bình thì đúng, còn lệch chút ít do số mẫu có hạn. MDP nhỏ thì giải chính xác được. Với LLM, số trạng thái quá lớn, nên chỉ còn cách ước lượng từ mẫu như GRPO, hoặc học một critic như PPO.
[[/]]

[[28 reflist]]
[[/]]

## R2.9 | Cùng một hành động, đổi người đi tiếp thì $Q$ đổi

Ta hay nói "bước này đúng, bước kia sai" như thể mỗi bước có sẵn một nhãn. Thử nhìn hai bước giải A và B dẫn tới hai đoạn đầu khác nhau của một bài toán. Nếu người viết tiếp giỏi, xác suất giải xong sau A là $0{,}8$, sau B là $0{,}2$. Chọn A hay B với khả năng như nhau thì $V=0{,}5$, và advantage của A là $0{,}3$.

Bây giờ giao cho một người viết tiếp yếu hơn. Sau A chỉ còn $0{,}4$, sau B là $0{,}3$, nên $V=0{,}35$ và advantage của A tụt xuống $0{,}05$. Bản thân bước A không thay đổi chữ nào. Giá trị của nó đổi vì những gì xảy ra sau nó đã đổi.

Bài học khi đo đạc: muốn so hai nhánh, hãy để cùng một checkpoint viết tiếp cả hai. Nếu A được viết tiếp bằng mô hình mạnh còn B bằng mô hình thường, chênh lệch bạn thấy là của mô hình chứ không của bước giải. Critic học từ dữ liệu trộn nhiều phiên bản policy cũng gặp rắc rối tương tự: nó đang đoán giá trị theo policy nào? [GR2](lesson:gr-credit-design) sẽ dựng phép đo nhánh này từng bước.

## R2.10 | Còn bao nhiêu thời gian cũng là một phần của câu hỏi

Có một con đường dẫn tới phần thưởng 2 sau hai bước. Lúc còn nhiều thời gian, nó đáng đi. Lúc chỉ còn một bước nữa là hết giờ, nó vô dụng. Đứng cùng một chỗ mà giá trị khác nhau, nên với bài toán có thời hạn ta viết $V_t^\pi(s)$, có thêm chỉ số $t$. Nếu dùng một $V(s)$ chung cho mọi thời điểm, critic sẽ trộn hai hoàn cảnh khác nhau làm một. Nhìn vào thì giống critic "hơi nhiễu", nhưng thêm dữ liệu không chữa được.

Khi đọc bài báo, bạn cũng nên để ý ngôi sao và chữ $\pi$ ở phía trên. $V^\pi$ và $Q^\pi$ nói về một policy cố định, tìm được bằng cách giải hệ tuyến tính. $V^*$ và $Q^*$ giả định từ đây về sau luôn chơi tối ưu, và phương trình của chúng có phép $\max$ nên không còn tuyến tính. Đang chấm điểm một policy mà lặng lẽ đổi policy giữa chừng thì con số nhận được không còn là giá trị của policy nào.

## R2.11 | Sai một ly, chọn nhầm nước đi

Critic sai $0{,}02$ thì có đáng lo không? Giả sử hai hành động có giá trị thật là $1$ và $1{,}01$, còn critic đoán $1{,}02$ và $1{,}00$. Sai số chỉ là $0{,}02$ và $0{,}01$, vậy mà nó chọn hành động kém hơn, vì khoảng cách giữa hai hành động còn nhỏ hơn cả sai số.

Chuyện ngược lại cũng xảy ra. Nếu critic đoán cao hơn thật đúng 10 điểm ở mọi hành động, thứ tự vẫn nguyên và lựa chọn vẫn đúng. Nhưng độ lệch ấy có thể làm sai mục tiêu TD hay advantage, nếu nó không triệt tiêu trong phép trừ.

Vì vậy hãy theo dõi riêng ba thứ: sai số của critic, khoảng cách giữa hành động tốt nhất và hành động kế tiếp, và return thật trên những tình huống chưa dùng để huấn luyện. R6 sẽ biến trực giác này thành một chặn trên cụ thể: critic sai tối đa bấy nhiêu thì policy tham lam thiệt tối đa bao nhiêu.

[[36 summary]]
.items
- $V^\pi$ chấm trạng thái, $Q^\pi$ chấm từng hành động, $A^\pi=Q^\pi-V^\pi$ cho biết hơn mức trung bình bao nhiêu. Trung bình của $A^\pi$ theo chính $\pi$ luôn bằng 0.
- Phương trình Bellman nối giá trị hôm nay với ngày mai. Chấm một policy thì lấy trung bình, tìm policy tốt nhất thì lấy $\max$.
- Monte Carlo tin vào return thật, TD tin vào critic, GAE pha hai cách bằng $\lambda$. Không có mức pha nào tốt cho mọi bài toán.
- GRPO thay critic bằng điểm trung bình của nhóm. Đó là một mốc so sánh tiện lợi, chưa phải advantage chính xác ở từng token.
- Giá trị thay đổi theo policy đi tiếp và theo thời gian còn lại. Khi hai hành động gần ngang nhau, một sai số nhỏ cũng đủ làm chọn nhầm.
[[/]]

[[37 quiz]]
.qs
Q: Lấy MDP ở R2.5 với $\gamma=0{,}9$, nhưng giờ từ $s_1$ chỉ có 50% sang $s_2$, 50% kết thúc. Rời $s_1$ vẫn nhận 1, và $V(s_2)=5$. $V(s_1)$ bằng bao nhiêu?
A) $3{,}5$
*B) $3{,}25$
C) $5{,}5$
D) $3{,}15$
>A) Bạn đã cộng $1+0{,}5\times5$ mà chưa nhân $\gamma$. Giá trị của $s_2$ tới sau một bước nên phải chiết khấu.
>C) $1+0{,}9\times5$ coi như lần nào cũng sang $s_2$. Giờ chỉ một nửa số lần được vậy, nửa kia kết thúc và không nhận thêm gì.
>D) Bạn đã nhân $0{,}9$ cho cả phần thưởng 1. Phần thưởng này nhận ngay khi rời $s_1$ nên giữ nguyên.
E: $V(s_1)=1+0{,}9\times(0{,}5\times5)=3{,}25$; nửa còn lại kết thúc ngay nên góp thêm 0. Ra $3{,}5$ là quên chiết khấu, ra $5{,}5$ là quên xác suất chuyển. Ra $3{,}15$ là đã chiết khấu luôn cả phần thưởng nhận ngay.
S: R2.5

Q: Trong GAE, $\lambda=0$ và $\lambda=1$ ứng với gì khi quỹ đạo đi tới điểm kết thúc thật?
A) $\lambda=0$ là sai số TD một bước; $\lambda=1$ là return thật, không trừ gì cả
*B) $\lambda=0$ là sai số TD một bước; $\lambda=1$ là return thật trừ $V(s_t)$
C) $\lambda=0$ là return thật trừ $V(s_t)$; $\lambda=1$ là sai số TD một bước
D) $\lambda=0$ là phần thưởng $r_t$; $\lambda=1$ là return thật trừ $V(s_t)$
>A) Vế đầu đúng. Ở vế sau, số hạng $-V(s_t)$ trong $\delta_t$ không có ai triệt tiêu, nên nó vẫn còn lại làm mốc.
>C) Bạn đã đảo hai đầu của núm vặn. Thay $\lambda=0$ vào tổng, mọi số hạng có $l\ge1$ biến mất và chỉ còn $\delta_t$.
>D) Vế sau đúng. Với $\lambda=0$ ta còn cả $\delta_t$, gồm $r_t+\gamma V(s_{t+1})-V(s_t)$, chứ không riêng phần thưởng.
E: Với $\lambda=0$ chỉ còn $\delta_t$. Với $\lambda=1$, các lời đoán ở giữa triệt tiêu nhau, còn lại return và $V(s_t)$. Critic vì thế vẫn có mặt làm mốc so sánh, kể cả khi $\lambda=1$. Nếu chuỗi bị cắt giữa chừng thì còn phải thêm lời đoán cho phần chưa thấy.
S: R2.7

Q: Kiện tướng và người mới chơi cùng nhận một thế cờ $s$. Giá trị $V^\pi(s)$ tính cho từng người thì thế nào?
A) Bằng nhau, vì giá trị là thuộc tính của thế cờ
*B) Thường khác nhau, vì các nước đi về sau khác nhau
C) Bằng nhau, vì lấy kỳ vọng đã khử hết khác biệt
D) Thường khác nhau, vì mỗi người chỉ chơi đúng một ván
>A) Thế cờ giống nhau, nhưng $V^\pi$ có chữ $\pi$ ở trên. Nó hỏi: người này chơi tiếp từ đây thì trung bình được bao nhiêu?
>C) Kỳ vọng làm mờ may rủi giữa các ván của cùng một người. Hai người có hai cách đi, nên có hai trung bình khác nhau.
>D) Kết luận khớp nhưng lý do thì chưa. Dù mỗi người chơi hàng nghìn ván rồi lấy trung bình, hai con số vẫn khác, vì cách đi khác.
E: $V^\pi(s)$ là return trung bình khi đi tiếp *theo* $\pi$, nên đổi người chơi là đổi giá trị. Lấy kỳ vọng chỉ khử may rủi của từng ván, không khử khác biệt về trình độ. Còn kết quả của đúng một ván là return $G_t$, không phải $V$.
S: R2.1

Q: Tại $s$, ba hành động có $Q^\pi$ lần lượt là 102, 99 và 99, và $\pi$ chọn mỗi hành động với xác suất bằng nhau. Advantage của hành động đầu là bao nhiêu?
*A) $2$
B) $3$
C) $102$
D) $1{,}02$
>B) $102-99=3$ là khoảng cách tới hành động kế tiếp. Advantage so với mức trung bình, mà ở đây trung bình là 100.
>C) Đây mới là $Q$, chưa trừ mốc. Con số 102 chưa cho biết hành động này hơn hay kém các hành động khác.
>D) Bạn đã lấy $102/100$. Advantage là hiệu, vì vậy một hành động ngang mức trung bình có advantage 0 chứ không phải 1.
E: $V^\pi(s)$ là trung bình của $Q^\pi$ theo $\pi$, bằng 100, nên advantage là $102-100=2$. Ra $3$ là so với hành động kế tiếp thay vì so với mức trung bình. Ra $1{,}02$ là lấy tỉ số thay vì lấy hiệu.
S: R2.3

Q: GRPO bản gốc không có critic. Nó đổi điểm của một câu trả lời thành hệ số so sánh bằng cách nào?
A) Trừ điểm của mô hình tham chiếu, rồi chia cho độ lệch chuẩn
*B) Trừ điểm trung bình của nhóm, rồi chia cho độ lệch chuẩn
C) Trừ điểm cao nhất của nhóm, rồi chia cho độ lệch chuẩn
D) Trừ điểm trung bình của mọi prompt, rồi chia cho độ lệch chuẩn
>A) Mô hình tham chiếu chỉ dùng để tính KL. Không ai chấm điểm nó để làm mốc cho các câu trả lời.
>C) Trừ điểm cao nhất thì câu giỏi nhất được 0, các câu khác đều âm. Khi ấy không câu nào được đẩy lên.
>D) Gộp mọi prompt thì câu trả lời cho đề dễ luôn trông giỏi. Mốc phải lấy trong nhóm các câu cùng một đề.
E: Công thức là $\hat A_i=(R_i-\text{mean})/\text{std}$, tính trong nhóm câu trả lời cho cùng một prompt. Trung bình nhóm đứng vào chỗ của $V$. Nếu lấy trung bình trên mọi prompt, câu trả lời cho đề dễ sẽ được khen chỉ vì đề dễ.
S: R2.3

Q: Tại một trạng thái, trung bình của $A^\pi$ chắc chắn bằng 0 khi hành động được lấy theo phân phối nào?
A) Theo policy đã sinh ra dữ liệu, dù nó khác $\pi$
B) Theo policy tối ưu, vì nó chọn hành động tốt nhất
*C) Theo chính $\pi$, policy dùng để tính $V^\pi$
D) Theo phân phối đều trên mọi hành động tại đó
>A) Dữ liệu của policy khác chọn các hành động với tần suất khác. Nếu nó chọn hành động tốt nhiều hơn $\pi$, trung bình của $A^\pi$ sẽ dương.
>B) Policy tối ưu chỉ chọn hành động tốt nhất, nên trung bình của $A^\pi$ theo nó thường dương. Đó là chỗ còn có thể cải thiện.
>D) Phân phối đều chỉ chắc chắn cho 0 khi $\pi$ cũng chọn đều. $V^\pi$ được cân theo $\pi$, nên phải lấy trung bình theo đúng $\pi$.
E: $V^\pi$ là trung bình của $Q^\pi$ với trọng số $\pi$, nên chỉ với đúng trọng số đó phần hơn và phần kém mới chắc chắn bù hết nhau. Dữ liệu do policy khác sinh ra có trọng số khác, và trung bình có thể lệch khỏi 0.
S: R2.3

Q: Phần thưởng nằm cách chỗ bạn đứng hai bước. Có lần bạn đứng đó khi còn 1 bước, có lần khi còn 10 bước. Critic dùng chung một $V(s)$ cho cả hai thì sao?
A) Vẫn đúng, vì cùng vị trí thì phải cùng giá trị
B) Vẫn đúng khi $\gamma=1$, vì lúc đó không có chiết khấu
C) Hơi nhiễu, nhưng thêm dữ liệu thì $V(s)$ sẽ chính xác
*D) Trộn hai giá trị khác nhau, thêm dữ liệu không chữa được
>A) Cùng vị trí nhưng khác hoàn cảnh: còn 1 bước thì không kịp lấy phần thưởng cách hai bước. Đồng hồ cũng là một phần của trạng thái.
>B) Bỏ chiết khấu không cho bạn thêm thời gian. Còn 1 bước thì phần thưởng vẫn ngoài tầm với, dù $\gamma$ bằng bao nhiêu.
>C) Nhìn thì giống nhiễu, nhưng đây là hai đáp số bị ép vào một ô. Thêm dữ liệu chỉ làm con số trung bình của hai thứ ấy chắc hơn.
E: Còn 1 bước thì không kịp lấy phần thưởng, còn 10 bước thì kịp, nên hai giá trị thật khác nhau. Một con số chung không thể đúng cho cả hai, dù có bao nhiêu dữ liệu. Chọn $\gamma=1$ cũng không giúp, vì vấn đề là hết giờ. Hãy đưa thời gian còn lại vào trạng thái, hoặc viết $V_t$.
S: R2.10
[[/]]
