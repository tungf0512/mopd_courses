@lesson rl-basics | R1 | Học tăng cường là gì?
@sig frameworkmap.meaning.p.p.h3.fig.ul.p.anim.conceptlab.h3.p.cards2.key.h3.p.mathdeep.note.h3.mathdeep.analogy.code.viz.h3.p.ul.p.h3.p.p.code.h3.p.h3.cards2.ul.h3.ol.reflist.h3.p.p.h3.p.h3.p.summary.quiz
@title
Học tăng cường là gì?
@short
Học tăng cường là gì?
@lede
Bạn viết xong một bài giải, thầy chỉ ghi "6 điểm" rồi trả lại, không nói sai ở đâu. Làm sao để lần sau khá hơn? Học tăng cường nghiên cứu đúng tình huống đó, và một mô hình ngôn ngữ đang luyện suy luận cũng ở trong tình huống đó.
@studio
- Chọn một việc cụ thể, chẳng hạn agent đặt vé máy bay. Hãy chỉ ra trạng thái, quan sát, thời hạn và mục tiêu của nó. Thứ agent nhìn thấy có đủ để gọi là trạng thái không?
- Tự so sánh "nhận 1 ngay" với "nhận 2 sau một bước" khi $\gamma=0{,}9$ và khi $\gamma=0{,}4$. Hệ số $\gamma$ nào làm hai lựa chọn ngang nhau?
- Viết bản mô tả bài toán cho một agent dùng công cụ, trong đó có phần trạng thái bị giấu và mỗi lần gọi công cụ đều tốn chi phí. Chỗ nào bạn đang đoán mà chưa kiểm chứng?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why RLHF, RLVR, GRPO, OPD, MOPD nghe như năm môn khác nhau, nhưng chúng dùng chung một bộ khung: có một policy, có phản hồi, và ta chỉnh policy theo phản hồi. Bài này dựng bộ khung đó. Nắm được nó rồi, mỗi chương sau chỉ còn là đổi môi trường, đổi phần thưởng hoặc đổi thuật toán, và gặp một bài báo RL mới bạn sẽ biết đặt nó vào đâu.
.learn
- Nói được một MDP gồm những gì và chỉ ra từng phần của nó khi LLM sinh văn bản.
- Hiểu vì sao phải cân bằng giữa thử cái mới và dùng cái đã biết, rồi tự đo cái giá của mỗi lựa chọn bằng code.
- Nhận ra bài toán chia công (credit assignment): điểm chỉ tới ở cuối thì bước nào có công?
- Có bản đồ các họ thuật toán RL và hiểu vì sao LLM thường dùng policy gradient.
- Phân biệt trạng thái với quan sát, và thấy thời hạn hay hệ số chiết khấu có thể làm đổi cả lời giải tối ưu.
.pre F1 (xác suất, kỳ vọng). Bạn chưa cần biết gì về RL.
.next R2 (đo một nước đi), R3 (sửa policy theo số đo ấy), R4 (giữ mỗi bước sửa vừa phải); chương 2 (GRPO, so các câu trong một nhóm); A3–A4 (entropy từng token và chia công); O1 (RL chỉ từ dữ liệu có sẵn); W1 (mô hình thế giới); U4 (khi entropy cạn dần).
[[/]]

Bạn đã quen với SFT: có câu mẫu, mô hình học viết theo. RL đi đường khác. Mô hình tự làm, nhận phản hồi, rồi điều chỉnh sao cho kết quả trung bình của những lần làm sau tốt lên. Cách này hợp với những việc có nhiều lời giải đúng, hoặc những việc mà chấm điểm thì dễ còn viết đáp án mẫu thì khó.

Có điểm số thôi thì chưa chắc học được. Điểm chấm có đáng tin không, mô hình có thử đủ đa dạng không, bước cập nhật có ổn định không: cả ba câu hỏi đều quyết định kết quả, và mỗi câu sẽ kéo theo vài bài học riêng. RL cũng không phải lối duy nhất cho những việc thiếu đáp án mẫu. Dữ liệu sở thích và chưng cất từ teacher là hai lối khác, còn SFT thì hay đi cùng RL, như bạn sẽ thấy ở cuối bài.

## R1.1 | Năm mảnh ghép của mọi bài toán RL

Dù là robot tập đi, chương trình chơi cờ hay LLM giải toán, bạn luôn tìm thấy cùng một vòng lặp: nhìn, làm, nhận phản hồi, rồi nhìn tiếp.

[[5 fig]]
% id=rlloop
[[/]]

- **Agent**: kẻ ra quyết định. Với ta, đó là mô hình ngôn ngữ.
- **Environment** (môi trường): phần thế giới còn lại. Nó nhận hành động rồi trả về tình huống mới kèm phần thưởng.
- **State** $s_t$ (trạng thái): toàn bộ thông tin cần để biết chuyện gì có thể xảy ra tiếp. Thứ agent thật sự nhìn thấy gọi là quan sát $o_t$, và nó có thể thiếu so với trạng thái.
- **Action** $a_t$ (hành động): lựa chọn của agent khi đang ở $s_t$.
- **Reward** $r_t$ (phần thưởng): con số nhận được sau mỗi bước. Thưởng cao ngay lúc này chưa chắc là nước đi tốt về lâu dài.

Cách agent chọn hành động gọi là ==policy==, viết $\pi(a\mid s)$: ở trạng thái $s$ thì chọn $a$ với xác suất bao nhiêu. Đây vẫn là policy ở chương 1: đưa vào tình huống đang có, nhận về xác suất của từng việc có thể làm tiếp. Đi từ đầu tới cuối một lần, ta được một chuỗi trạng thái, hành động, phần thưởng, gọi là *quỹ đạo* $\tau$ hay một episode.

[[8 anim]]
% scene=rlloop id=anim-rl-basics-1
.lens Đếm xem agent nhận thưởng 0 bao nhiêu lần trước khi có điểm.
[[/]]

[[9 conceptlab]]
% model=return id=rl-basics-lab-1
.lens Giữ nguyên chuỗi phần thưởng, chỉ kéo hệ số chiết khấu. Phần thưởng nào mất giá nhanh nhất?
[[/]]

## R1.2 | LLM viết câu trả lời cũng là đi trong môi trường

Nghe "agent trong môi trường", ta hay nghĩ tới robot. Thật ra một LLM đang viết từng chữ cũng khớp với khung này, từng mảnh một:

[[12 cards2]]
.cards
- State $s_t$ :: Câu hỏi cộng với mọi token đã viết cho tới bước $t$.
- Action $a_t$ :: Token kế tiếp, chọn từ bộ từ vựng.
- Policy $\pi_\theta$ :: Chính mô hình. $\pi_\theta(a_t\mid s_t)$ là phân phối xác suất của token kế tiếp.
- Reward $r$ :: Thường chỉ có ở *cuối* câu trả lời: đáp án đúng không, người dùng có thích không.
[[/]]

:::key Một câu trả lời là một quỹ đạo
Khi mô hình chỉ viết văn bản, mỗi token lấy mẫu là một hành động, và cả câu trả lời là một chuỗi hành động. Khi mô hình gọi công cụ, trong chuỗi có thêm những đoạn do công cụ trả về. Đó là quan sát, mô hình không chọn chúng, nên phải tách ra trước khi tính gradient. Mục R1.10 sẽ làm kỹ chuyện này.
:::

## R1.3 | Cộng phần thưởng cả chặng đường

Một học sinh chơi game tối nay thấy vui ngay, còn ôn bài thì tuần sau mới thấy lợi. Nếu chỉ nhìn phần thưởng của bước hiện tại, agent sẽ luôn chọn chơi game. Vì vậy ta cho nó tối ưu tổng phần thưởng từ lúc này trở đi, gọi là ==return==. Phần thưởng càng xa càng được tính nhẹ hơn:

[[16 mathdeep]]
% công thức (giữ nguyên): G_t \;=\; r_t + \gamma\, r_{t+1} + \gamma^2 r_{t+2} + \cdots \;=\; \sum_{k=0}^{\infty}\gamma^{k}\, r_{t+k}
.name Return có chiết khấu
.read
- G_t :: Return: tổng phần thưởng (đã chiết khấu) từ bước $t$ trở về sau.
- r_{t+k} :: Phần thưởng nhận được ở bước $t+k$.
- \gamma :: Hệ số chiết khấu, $0\le\gamma\le 1$.
- \gamma^{k} :: Trọng số của phần thưởng cách đây $k$ bước. Càng xa càng nhỏ.
.whole Lấy phần thưởng hiện tại, cộng phần thưởng bước sau nhân $\gamma$, bước sau nữa nhân $\gamma^2$, cứ thế. $\gamma$ nói rõ bạn coi trọng tương lai tới mức nào. Có những bài toán không chiết khấu, tối ưu phần thưởng trung bình hoặc thêm ràng buộc rủi ro; chúng cần định nghĩa riêng.
.intuition Với $\gamma=0{,}9$, phần thưởng 1 ở hai bước nữa chỉ còn giá $0{,}81$. Đừng đọc $\gamma$ thành "xác suất phần thưởng có tới". Chuyện may rủi đã nằm trong phép lấy kỳ vọng rồi, còn $\gamma$ là sở thích về thời gian.
.origin Ý tưởng này mượn từ kinh tế học: một đồng hôm nay đáng giá hơn một đồng năm sau. Nó cũng gỡ một rắc rối toán học. Nếu chuỗi kéo dài vô hạn mà phần thưởng bị chặn, $\gamma<1$ giữ cho tổng hữu hạn, nhờ đó mới so sánh được các lựa chọn.
[[/]]

:::note Với LLM thì sao?
Phần thưởng thường **thưa**: phải có cả câu trả lời mới chấm được, nên chỉ token cuối có điểm. Nhiều thiết lập LLM dùng $\gamma=1$, tức không chiết khấu, vì mỗi episode ngắn và ta muốn coi trọng cả câu như nhau.
:::

## R1.4 | Mục tiêu của RL gói trong một dòng

Return cho điểm một lần chơi. Nhưng policy chọn hành động ngẫu nhiên, nên chơi lại sẽ ra kết quả khác. Muốn chấm điểm chính policy, ta để nó chơi thật nhiều lần rồi lấy trung bình.

[[19 mathdeep]]
% công thức (giữ nguyên): J(\theta) \;=\; \mathbb{E}_{\tau \sim \pi_\theta}\big[\, R(\tau)\,\big]
.name Hàm mục tiêu của RL
.read
- J(\theta) :: Điểm của policy có tham số $\theta$. Đây là thứ ta muốn làm lớn nhất.
- \tau \sim \pi_\theta :: Quỹ đạo $\tau$ do *chính policy* $\pi_\theta$ sinh ra.
- R(\tau) :: Tổng phần thưởng của cả quỹ đạo đó.
- \mathbb{E}[\cdot] :: Kỳ vọng: trung bình trên mọi quỹ đạo có thể xảy ra, tính theo xác suất.
.whole Tìm $\theta$ sao cho **phần thưởng trung bình của những quỹ đạo do chính mô hình sinh ra** là lớn nhất.
.intuition Ta không gọt giũa một câu trả lời cụ thể. Ta chỉnh thói quen của mô hình, để những gì nó hay viết ra nhìn chung là tốt.
.origin Có một chỗ khó giấu trong ký hiệu $\tau\sim\pi_\theta$. Tham số $\theta$ tác động tới điểm số qua việc *lấy mẫu*, giống như chỉnh một con xúc xắc rồi tung. Ta không đạo hàm thẳng qua cú tung được, và đó là lý do bài R3 phải tìm ra policy gradient.
[[/]]

:::slow Khi học, con số nào trong $J$ thay đổi?
Một đề toán, trả lời đúng được 1 điểm, sai được 0. Lúc đầu mô hình đúng ba lần trong mười, nên $J=0{,}3\times1+0{,}7\times0=0{,}3$. Học một thời gian, nó đúng năm lần trong mười, và $J=0{,}5$. Cách chấm vẫn y nguyên. Thứ thay đổi là ta gặp câu đúng thường xuyên tới đâu, và $\theta$ chỉ điều khiển được chỗ đó.
:::

:::analogy Dạy một chú chó
Bạn không thể chỉ cho chú chó phải co cơ nào. Bạn chỉ có thể để nó thử, rồi thưởng khi nó làm đúng. Dần dần, hành vi được thưởng xuất hiện nhiều hơn.
:::

[[21 code]]
.title Tính return có chiết khấu
.prompt Cho danh sách phần thưởng từng bước và hệ số `gamma`, hãy viết hàm trả về **return $G_0$**, tính từ bước 0. Hàm nhỏ này có mặt trong gần như mọi thuật toán RL phía sau.

- Ví dụ: `rewards=[0,0,1]`, `gamma=0.9` cho $0 + 0{,}9\cdot 0 + 0{,}81\cdot 1 = 0{,}81$.
.explain Mẹo ở đây là đi ngược từ cuối. Thay vì tính từng lũy thừa $\gamma^k$, ở mỗi bước ta lấy phần thưởng cộng với $\gamma$ nhân kết quả phía sau: một phép nhân, một phép cộng. Đi ngược như vậy còn cho luôn $G_t$ của mọi bước, thứ bạn sẽ cần ở R3.
[[/]]

[[22 viz]]
% id=return
[[/]]

## R1.5 | Markov Decision Process: viết khung này cho chặt

Khi cần chứng minh hay viết code, người ta gói câu chuyện từ đầu bài thành một **MDP** gồm năm thành phần $(\mathcal{S},\mathcal{A},P,R,\gamma)$: tập trạng thái, tập hành động, xác suất chuyển $P(s_{t+1}\mid s_t,a_t)$, hàm phần thưởng $R(s_t,a_t)$ và hệ số chiết khấu. Chữ "Markov" vẫn mang nghĩa ở M3: **tương lai chỉ phụ thuộc trạng thái hiện tại**, đi tới đó bằng đường nào không quan trọng. MDP chỉ thêm vào chuỗi Markov quyền chọn hành động và phần thưởng. Trong cờ vua, nhìn đủ bàn cờ là chơi tiếp được, không cần xem lại ván đấu.

Với LLM chỉ viết văn bản:

- Trạng thái: toàn bộ câu hỏi và phần đã viết. Nếu mô hình gọi công cụ hoặc phần đầu bị cắt bớt, phần chữ còn thấy có thể không đủ làm trạng thái.
- Hành động: một token hợp lệ. Có bao nhiêu lựa chọn là do tokenizer và các ràng buộc quyết định.
- Bước chuyển: nối token vừa chọn vào đuôi, không có may rủi nào. Công cụ hay máy chủ bên ngoài mới đem ngẫu nhiên vào.
- Phần thưởng: chỉ ở cuối, hoặc rải ở giữa nếu bài toán có chấm từng bước hay phạt KL.

Bạn cũng có thể nhìn thô hơn: coi cả câu trả lời là *một* hành động duy nhất, chọn xong là nhận điểm và hết ván. Bài toán chỉ có một bước như vậy gọi là bandit có ngữ cảnh. Khi $\gamma=1$, phần thưởng chỉ ở cuối và xác suất cả câu giống nhau, hai cách nhìn cho cùng một gradient, vì log xác suất cả câu bằng tổng log xác suất các token. Chúng tách nhau khi bạn cắt tỉ số theo token, chia theo độ dài hoặc thêm phần thưởng ở giữa. Nghe ai gọi GRPO là "bandit", hãy hỏi họ xử lý những chi tiết đó ra sao.

## R1.6 | Thử quán mới hay ăn quán quen?

Phần thưởng chỉ tới với những gì bạn đã làm. Quán bạn chưa ghé có thể ngon hơn, nhưng làm sao biết? Phiên bản toán học của câu chuyện này là *multi-armed bandit*: năm máy đánh bạc có xác suất thắng khác nhau, bạn không biết máy nào tốt, mỗi lượt kéo một máy.

**Khai thác** là kéo máy đang có vẻ tốt nhất. **Khám phá** là kéo máy khác để biết thêm. Chỉ khai thác thì dễ kẹt ở một máy tầm thường vì vài lần may mắn đầu tiên. Khám phá mãi thì phí lượt. Ta đo cái giá đó bằng *regret*: tổng phần thưởng (kỳ vọng) bị mất so với người luôn kéo đúng máy tốt nhất.

Với LLM, khám phá đến từ việc lấy mẫu ngẫu nhiên. Nhưng ngẫu nhiên nhiều hơn không đồng nghĩa với biết chỗ nào cần thử. Nếu mô hình gần như không bao giờ viết ra lời giải đúng, bạn có lấy mẫu mãi cũng chẳng thấy phần thưởng để học. [C2](lesson:rlvr-escape-dynamics) sẽ tính xem phải chờ bao lâu trong tình cảnh ấy. Dù vậy, học được bài dễ có thể mở đường cho bài khó, nên thấy mô hình thất bại cả $k$ lần thử hôm nay chưa đủ để kết luận nó không thể học được.

[[30 code]]
.title Bandit năm máy: khám phá bao nhiêu là vừa?
.prompt Năm máy có xác suất thắng 0,30; 0,50; 0,70; 0,45; 0,60. Chiến lược $\varepsilon$-greedy: mỗi lượt, với xác suất $\varepsilon$ kéo một máy ngẫu nhiên, còn lại kéo máy có tỉ lệ thắng quan sát cao nhất. Hãy so regret tích lũy của $\varepsilon$ bằng 0; 0,01; 0,1; 0,3, lấy trung bình 200 lần chạy. Bạn đoán mức nào tốt nhất?
.explain Sau 2.000 lượt, không khám phá ($\varepsilon=0$) có regret lớn nhất, khoảng 136, vì thường kẹt ở một máy chưa phải tốt nhất. $\varepsilon=0{,}1$ tốt nhất, khoảng 64. Tăng lên $0{,}3$ thì lại tệ đi, khoảng 125, vì cứ phí lượt vào máy kém dù đã biết máy nào tốt. Khi dạy LLM bằng RL, ta cũng gặp câu hỏi liều lượng này dưới dạng "giữ entropy bao nhiêu là vừa".
[[/]]

## R1.7 | Bước nào có công?

Quay lại bài giải được 6 điểm ở đầu bài. Bạn viết hai mươi dòng, vậy dòng nào làm mất 4 điểm? Đây là bài toán **credit assignment**, tức chia công: từ một kết quả chung, tìm ra hành động nào thật sự làm kết quả thay đổi.

Mỗi phương pháp lấy thêm thông tin theo một cách. GRPO ở chương 2 chỉ dùng điểm cuối và so các câu trả lời trong nhóm với nhau. RM6 chấm từng bước giải. GR2 quay lại một chỗ rẽ rồi thử nhiều nhánh. Còn OPD ở chương 3 có một mô hình teacher đứng cạnh, và hỏi nó ngay tại từng token mà student, tức mô hình đang học, viết ra. Cách cuối cho tín hiệu rất dày, nhưng nó cho biết teacher có đồng ý với token đó không, chứ chưa đo token đó làm tăng điểm bài giải bao nhiêu. R2, GR2 và RF2 sẽ tách riêng những đại lượng dễ lẫn này.

## R1.8 | Bản đồ các họ thuật toán

Các thuật toán RL có tới hàng trăm, nhưng phần lớn khác nhau ở một câu hỏi: ta học *cái gì*? Học xem mỗi nước đi đáng giá bao nhiêu, học thẳng cách đi, hay học cả luật vận hành của thế giới?

[[34 cards2]]
.cards
- Dựa trên giá trị :: Học $Q(s,a)$, điểm của từng hành động, rồi chọn hành động điểm cao nhất (Q-learning, DQN). Mạnh khi hành động rời rạc và ít. Là nền của offline RL ở O1–O5.
- Dựa trên policy :: Chỉnh thẳng $\pi_\theta$ bằng policy gradient (REINFORCE, bài R3). Không cần dò tìm hành động tốt nhất trong cả không gian.
- Actor–critic :: Ghép hai cách trên: policy (actor) học bằng policy gradient, một mạng giá trị (critic) làm mốc so sánh (PPO, bài R4).
- Dựa trên mô hình :: Học một mô hình của môi trường rồi lập kế hoạch hay "tưởng tượng" trong đó (Dreamer, MuZero, bài W2 và W3).
[[/]]

LLM thường đứng ở nhánh policy gradient, và có hai lý do. Với từ vựng cỡ 150.000 token, số chuỗi dài $T$ là $150\,000^T$, không cách nào dò ra chuỗi điểm cao nhất. Trong khi đó, pretraining và SFT đã cho ta sẵn một policy khá tốt, chỉ cần chỉnh tiếp.

Khi đọc bài báo, bạn sẽ gặp thêm hai cặp từ:

- **On-policy hay off-policy:** dữ liệu do chính policy hiện tại sinh ra, hay do một policy khác? PPO và GRPO về cơ bản là on-policy, Q-learning là off-policy. Chữ "on-policy" trong tên OPD cũng mang nghĩa này: student học trên câu do chính nó viết.
- **Online hay offline:** được thử thêm trong lúc học, hay chỉ có một bộ dữ liệu cố định (bài O1)?

## R1.9 | Năm lý do RL khó hơn học có đáp án mẫu

Nếu bạn từng huấn luyện một mô hình phân loại rồi chuyển sang RL, bạn sẽ thấy nó khó chịu hơn hẳn. Lý do cụ thể là:

1. Không có nhãn đúng. Bạn biết mình được 6 điểm, nhưng không biết đáng lẽ phải viết gì.
2. Dữ liệu chạy theo policy. Policy đổi thì những gì nó sinh ra cũng đổi. Một bước cập nhật tệ kéo theo dữ liệu tệ ở vòng sau, và có khi không hồi lại được. Vì vậy R4 phải hãm độ dài từng bước.
3. Phần thưởng tới muộn và thưa. Đây là bài toán chia công ở R1.7.
4. Gradient ước lượng từ vài mẫu nên rất nhiễu (bài F3 và R3).
5. Policy có thể tìm ra kẽ hở của cách chấm điểm thay vì làm đúng việc. Người ta gọi chuyện này là *reward hacking* (bài B6).

[[38 reflist]]
[[/]]

## R1.10 | Token nào của mô hình, token nào của môi trường?

Ta theo dõi một agent giải toán có máy tính cầm tay. Nó đọc đề, viết lệnh gọi máy tính, nhận kết quả, rồi viết đáp án. Bốn đoạn ấy nằm liền nhau trong cùng một chuỗi token, nhưng chỉ hai đoạn là do agent *quyết định*: lệnh gọi và đáp án.

Kết quả máy tính trả về vẫn ảnh hưởng tới những gì viết sau, vì nó nằm trong lịch sử. Nhưng agent không chọn nó, nên khi tính gradient ta không nhân $\nabla\log\pi$ cho các token ấy. Bạn đã làm việc này ở SF2, khi che lời người dùng và kết quả công cụ để loss SFT chỉ tính trên phần trợ lý viết. Hãy thử lấy một trace thật (bản ghi trọn một lần agent làm việc) và đánh dấu hai mặt nạ: vị trí nào là hành động, vị trí nào là quan sát. [AG3](lesson:ag-loss-mask) cho thấy quên che thì mô hình học sai những gì.

Một tình huống khác hay gây cãi nhau là công cụ bị quá giờ. Nếu đề bài quy định quá giờ là thất bại, phần thưởng có thể là 0 và câu chuyện kết thúc ở đó. Nếu chỉ do bên ngoài ngắt giữa chừng, câu chuyện thật ra còn tiếp, và ta có thể ước lượng giá trị phần còn lại. Hai cách hiểu tạo ra hai bài toán khác nhau, nên phải chọn trước khi huấn luyện. Bạn đọc thêm ở [R7](lesson:rl-td), [R10](lesson:rl-actor-critic) và [GR2](lesson:gr-credit-design).

## R1.11 | Đổi đề bài một chút, lời giải tối ưu có thể đảo ngược

Trước khi chọn thuật toán, hãy viết đề bài cho đủ. Có hai mục hay bị bỏ quên: agent biết những gì, và còn bao nhiêu thời gian.

Về thông tin: trạng thái phải chứa đủ để đoán chuyện tiếp theo, trong khi agent có thể chỉ thấy một phần. Máy chủ có quyền truy cập bị giấu, người dùng có ý định chưa nói ra, lịch sử bị cắt bớt cho vừa ngữ cảnh. Lúc đó phần chữ nhìn thấy chưa phải trạng thái Markov, và ta cần dùng cả lịch sử hoặc mô hình POMDP ở R12. Về thời gian: đứng cùng một chỗ mà còn một phút hay còn một giờ là hai hoàn cảnh khác nhau, nên thời gian còn lại cũng phải nằm trong trạng thái.

Hệ số $\gamma$ cũng thuộc về đề bài. Bạn có hai lựa chọn: nhận 1 ngay rồi dừng, hoặc nhận 0 bây giờ và nhận 2 ở bước sau. Return của chúng là $1$ và $2\gamma$.

- Với $\gamma=0{,}9$: $2\gamma=1{,}8$, nên chờ là đúng.
- Với $\gamma=0{,}4$: $2\gamma=0{,}8$, nên lấy ngay là đúng.

Môi trường và phần thưởng giữ nguyên mà lựa chọn tối ưu đảo ngược. Nhiều người chỉnh nó như một núm giảm nhiễu mà không nhận ra mình vừa đổi mục tiêu. Với những công việc kéo dài mãi, cũng đừng thay $\gamma=1$ vào tổng vô hạn; [R16](lesson:rl-average-reward) dùng phần thưởng trung bình mỗi bước cho trường hợp đó.

## R1.12 | RL vẫn dùng được dữ liệu mẫu

Có một định nghĩa hay được truyền miệng: "RL là học khi không có đáp án mẫu". Nó tiện nhớ nhưng không đúng. Một hệ thống RL có thể khởi đầu từ bài giải của người, học từ nhật ký cũ, dùng phần thưởng do một mô hình khác học ra, hay cộng thêm một loss có giám sát. Ngay cả SFT cũng có chỗ trong khung này: coi phần đã viết là trạng thái, token mẫu là hành động đúng, rồi chép theo. RL gọi việc ấy là behavior cloning, và [O2](lesson:orl-bc) bắt đầu từ đó. Điểm làm nên RL là chuỗi quyết định, và kết quả phụ thuộc vào hành động của chính agent.

Còn phần thưởng thì vẫn chỉ là con số do người thiết kế đặt ra. Điểm cao nghĩa là làm vừa lòng cách chấm, chưa chắc làm vừa lòng người dùng. [R17](lesson:rl-constraints-risk) sẽ tách phần thưởng khỏi các ràng buộc và khỏi rủi ro của những trường hợp xấu nhất. Bài kế tiếp, R2, trả lời một câu cụ thể hơn: đứng ở đây thì tốt tới mức nào?

[[46 summary]]
.items
- MDP gồm trạng thái, hành động, xác suất chuyển, phần thưởng và hệ số chiết khấu. Giả định Markov nói rằng biết trạng thái hiện tại là đủ để dự đoán tương lai.
- Khi LLM viết văn bản: trạng thái là prompt cộng token đã viết, hành động là token kế tiếp, bước chuyển không có may rủi, phần thưởng thường chỉ ở cuối.
- Khám phá cần đúng liều lượng. Với LLM, nó đến từ việc lấy mẫu và entropy của policy.
- Phần thưởng thưa làm việc chia công trở nên khó. OPD có tín hiệu cho từng token từ teacher, nhưng đó là ý kiến của teacher, chưa phải mức đóng góp vào điểm số.
- LLM dùng policy gradient vì không gian câu trả lời quá lớn để dò, và đã có sẵn một policy khởi đầu tốt.
- Hãy ghi rõ trạng thái, quan sát, thời hạn và mục tiêu trước khi chọn thuật toán. LLM viết văn bản và agent dùng công cụ là hai bài toán khác nhau.
[[/]]

[[47 quiz]]
.qs
Q: Một LLM chỉ viết văn bản. Cùng một prompt, chạy hai lần ra hai câu khác nhau. May rủi ấy nằm ở đâu?
A) Ở bước chuyển trạng thái, vì môi trường nối token theo xác suất
*B) Ở policy khi lấy mẫu token, còn bước chuyển thì cố định
C) Ở phần thưởng cuối câu, vì mỗi câu được chấm một điểm khác
D) Ở trạng thái đầu, vì prompt được lấy từ một phân phối
>A) Nối một token đã chọn vào đuôi chuỗi thì chỉ có một kết quả. Xác suất được dùng sớm hơn một nhịp, lúc chọn token.
>C) Hai điểm khác nhau là hệ quả của hai câu khác nhau. Lúc chấm điểm thì hai câu ấy đã viết xong rồi.
>D) Nhìn lại đề: cả hai lần chạy cùng một prompt, nên trạng thái đầu giống hệt nhau. Phân phối của prompt không giải thích được chỗ khác.
E: Môi trường chỉ nối token vừa chọn vào đuôi chuỗi, việc này không có may rủi. Token nào được chọn mới là chuyện ngẫu nhiên, và đó là việc của policy. Trạng thái đầu ở đây giống hệt nhau, vì hai lần chạy dùng cùng một prompt.
S: R1.5

Q: Trong thí nghiệm bandit, vì sao $\varepsilon=0{,}3$ có regret cao hơn $\varepsilon=0{,}1$?
A) Vì nó hay kẹt ở một máy tầm thường do may mắn lúc đầu
*B) Vì nó cứ kéo máy kém dù đã biết máy nào tốt
C) Vì nó biết về các máy kém ít hơn, nên chọn nhầm nhiều hơn
D) Vì trung bình $200$ lần chạy chưa đủ để thấy nó tốt hơn
>A) Đó là chuyện của $\varepsilon=0$, khi hầu như không thử máy khác. Với $0{,}3$, máy nào cũng được kéo đủ nhiều để lộ mặt.
>C) Ngược lại, kéo bừa nhiều hơn nên nó biết về máy kém kỹ hơn. Cái giá nằm ở những lượt kéo dùng để biết điều đã biết.
>D) Chênh lệch ở đây là khoảng 125 so với 64, và nó có nguyên nhân rõ ràng: 30% số lượt bị kéo bừa. Chạy thêm không làm phần phí ấy mất đi.
E: Với $\varepsilon=0{,}3$, gần một phần ba số lượt được dành để kéo bừa, kể cả khi đã rõ máy nào tốt nhất. Kẹt ở máy tầm thường là bệnh của $\varepsilon=0$, tức khám phá quá ít. Ở đây $0{,}1$ nằm gần mức vừa phải.
S: R1.6

Q: Mô hình vừa viết xong token thứ 5 của câu trả lời. Nhìn theo từng token, trạng thái và hành động kế tiếp là gì?
A) Trạng thái là token thứ 5, hành động là token thứ 6
*B) Trạng thái là prompt cộng 5 token, hành động là token thứ 6
C) Trạng thái là prompt, hành động là cả câu trả lời
D) Trạng thái là prompt cộng 5 token, hành động là cả phần còn lại
>A) Chỉ biết token thứ 5 thì bạn không đoán được token thứ 6, vì câu hỏi và bốn token trước đã bị bỏ quên.
>C) Đây là cách nhìn bandit: cả câu là một hành động. Đề hỏi cách nhìn từng token, khi mô hình đang viết dở.
>D) Trạng thái bạn chọn đúng rồi. Nhưng ở mỗi bước mô hình chỉ chọn một token, phần còn lại là chuỗi hành động của các bước sau.
E: Trạng thái phải chứa mọi thứ cần để đoán chuyện tiếp theo, nên một mình token thứ 5 là thiếu. Mỗi token được chọn là một hành động, còn cả câu là một quỹ đạo. Coi cả câu là một hành động cũng được, nhưng đó là cách nhìn bandit, không phải cách nhìn từng token.
S: R1.2

Q: Chuỗi phần thưởng kéo dài vô hạn và mỗi phần thưởng đều bị chặn. Chọn $\gamma<1$ thì được điều gì?
A) Return hữu hạn, và mọi phần thưởng vẫn được tính ngang nhau
*B) Return hữu hạn, và phần thưởng gần được tính nặng hơn
C) Return hữu hạn, và phần thưởng xa được tính nặng hơn
D) Return cho biết xác suất mỗi phần thưởng thật sự tới
>A) Tính ngang nhau ứng với $\gamma=1$, và khi đó tổng vô hạn có thể lớn mãi. Chính việc giảm dần trọng số mới giữ tổng hữu hạn.
>C) Bạn đã đảo chiều. Thử $\gamma=0{,}9$: bước ngay trước mắt có trọng số 1, còn cách mười bước chỉ còn khoảng $0{,}35$.
>D) $\gamma$ nói ta coi trọng tương lai tới đâu. Phần thưởng có tới hay không là chuyện may rủi, đã tính trong phép lấy kỳ vọng.
E: Phần thưởng cách $k$ bước có trọng số $\gamma^k$. Trọng số nhỏ dần theo cấp số nhân, nên tổng vô hạn vẫn hội tụ. Chuyện phần thưởng có tới hay không đã nằm trong phép lấy kỳ vọng, còn $\gamma$ nói về sở thích thời gian.
S: R1.3

Q: Vì sao không thể lấy vài quỹ đạo đã sinh ra rồi đạo hàm thẳng điểm $R(\tau)$ theo $\theta$ để làm $J(\theta)=\mathbb{E}_{\tau\sim\pi_\theta}[R(\tau)]$ tăng?
A) Vì $R(\tau)$ chỉ có ở cuối, nên các bước trước không có điểm
*B) Vì $\theta$ tác động qua việc lấy mẫu $\tau$, không nằm trong $R$
C) Vì phép lấy kỳ vọng làm $J$ không còn phụ thuộc vào $\theta$
D) Vì $\pi_\theta$ là mạng nơ-ron nên xác suất không có đạo hàm
>A) Điểm tới muộn gây khó cho việc chia công. Nhưng dù bước nào cũng có điểm, bạn vẫn không đạo hàm được qua cú lấy mẫu.
>C) $J$ phụ thuộc $\theta$ rất rõ: đổi $\theta$ thì quỹ đạo nào hay xảy ra cũng đổi theo. Nếu không phụ thuộc thì chẳng có gì để học.
>D) Xác suất do mạng nơ-ron tính ra vẫn đạo hàm được, SFT làm việc đó hằng ngày. Chỗ vướng là bước rút mẫu từ xác suất ấy.
E: Tham số quyết định ta hay gặp quỹ đạo nào. Một khi quỹ đạo đã rút ra, điểm của nó chỉ là một con số, giống như mặt xúc xắc sau khi tung. Xác suất $\pi_\theta$ thì đạo hàm được, và R3 dùng đúng điều đó để dựng policy gradient.
S: R1.4

Q: Một agent gọi công cụ, và máy chủ có quyền truy cập bị giấu. So với trạng thái đầy đủ của môi trường, đoạn chữ agent đọc được là gì?
*A) Một quan sát, vì phần bị giấu vẫn chi phối bước sau
B) Chính là trạng thái, vì agent chỉ quyết định dựa vào nó
C) Chính là trạng thái, miễn là ngữ cảnh không bị cắt bớt
D) Một chuỗi hành động, vì nó nằm trong chuỗi token của agent
>B) Agent đúng là chỉ có đoạn chữ ấy để dựa vào, nhưng trạng thái được định nghĩa theo việc đoán bước sau. Quyền bị giấu vẫn đổi câu trả lời của máy chủ.
>C) Giữ trọn ngữ cảnh chỉ giúp không mất thứ đã thấy. Quyền truy cập thì chưa từng hiện ra trong đoạn chữ nào.
>D) Trong chuỗi có cả câu hỏi và kết quả do công cụ trả về, agent không chọn những phần đó. Nằm chung chuỗi chưa đủ để thành hành động.
E: Trạng thái phải chứa đủ để đoán chuyện tiếp theo, mà quyền truy cập bị giấu lại quyết định công cụ trả về gì. Giữ trọn ngữ cảnh vẫn chưa đủ, vì thông tin ấy chưa từng xuất hiện trong đoạn chữ. Lúc này ta cần dùng cả lịch sử để suy đoán, hoặc mô hình POMDP ở R12.
S: R1.11

Q: Bạn chọn giữa nhận 1 ngay rồi dừng, và chờ để nhận 2 ở bước sau. Với $\gamma=0{,}4$, return của việc chờ là bao nhiêu, và nên chọn gì?
A) $2$, nên chờ
*B) $0{,}8$, nên nhận ngay
C) $1{,}8$, nên chờ
D) $0{,}32$, nên nhận ngay
>A) Bạn chưa chiết khấu. Phần thưởng 2 tới sau một bước nên phải nhân $\gamma$ một lần trước khi đem so với 1.
>C) $1{,}8$ là $2\times0{,}9$, tức bạn đang dùng $\gamma$ của ví dụ kia. Đề này cho $\gamma=0{,}4$.
>D) Kết luận khớp, nhưng $0{,}32=2\times0{,}4^2$ là đã chiết khấu hai lần. "Bước sau" chỉ cách hiện tại một bước.
E: Phần thưởng 2 đến sau một bước nên được nhân $\gamma$ một lần: $2\gamma=0{,}8$, nhỏ hơn 1. Ra $2$ là quên chiết khấu, ra $0{,}32$ là chiết khấu hai lần. Con số $1{,}8$ ứng với $\gamma=0{,}9$, và khi đó kết luận đảo lại, vì $\gamma$ là một phần của đề bài.
S: R1.11
[[/]]
