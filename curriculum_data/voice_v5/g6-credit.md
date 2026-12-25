@lesson g6-credit | A4 | Credit Assignment: Sequence · Token · Process
@sig meaning.p.mathdeep.viz.p.h3.p.warn.anim.conceptlab.h3.cards2.mathdeep.h3.code.h3.p.h3.p.summary.reflist.h3.p.p.p.p.h3.p.p.h3.p.quiz
@title
Khen ai, phạt ai trong một lời giải dài?
@short
Gán công: cả chuỗi, token, bước
@lede
Lời giải dài một nghìn token, cuối cùng chỉ có một chữ "đúng" hoặc "sai". Trong một nghìn token ấy, token nào đáng được khen, token nào chỉ đi ké?
@studio
- Một lời giải ra đúng đáp số dù bước ở giữa sai. Phần thưởng cuối bài dạy mô hình điều gì về bước sai ấy? Nếu có rất nhiều lời giải khác nhau thì chuyện gì sẽ xảy ra với bài học sai đó?
- Bắt đầu từ mô phỏng 50 token trong bài, hãy tự tính lại con số $3{,}0625$. Nếu chuỗi dài 200 token mà vẫn chỉ một token quyết định, tổng phương sai ở các token còn lại là bao nhiêu?
- OPD cho mỗi token một tín hiệu riêng từ teacher, còn GRPO cho cả câu chung một tín hiệu. Hãy nghĩ một tình huống mà tín hiệu của teacher dày hơn nhưng lại trỏ sai chỗ, và một phép thử để phát hiện.
@body

[[0 meaning]]
.why Cách bạn chia công quyết định hai thứ cùng lúc: gradient nhiễu tới đâu, và mô hình thật sự học được điều gì. Bài này so ba mức chia công (cả chuỗi, từng token, từng bước), đo xem cách chia thô nhất đưa vào bao nhiêu nhiễu, rồi đặt GRPO, OPD và mô hình chấm từng bước vào cùng một bức tranh.
.learn
- Phân biệt ba mức gán công, và biết mỗi thuật toán trong khóa học nằm ở mức nào.
- Đo bằng mô phỏng lượng nhiễu mà việc khen chê cả chuỗi đưa vào các token không liên quan.
- Hiểu mô hình chấm từng bước: huấn luyện ra sao, dùng trong GRPO thế nào, rủi ro ở đâu.
- Mở rộng sang agent nhiều lượt.
.pre R1.7 (bài toán gán công), R3.5 (reward-to-go), Chương 2.6 (chấm từng bước), Chương 3 (OPD).
.next RM6 (thiết kế điểm từng bước), GR2 (đo công của một bước bằng rẽ nhánh), A5 và A6 (agent), B6 (reward hacking), U1 (Dr. GRPO).
[[/]]

Một đội bóng thắng trận. Ai có công? Người ghi bàn, người chuyền bóng, hay thủ môn cản phá ở phút đầu? Trong RL câu hỏi này gọi là **gán công** (credit assignment), và nó gay gắt nhất khi mô hình viết lời giải dài hay làm agent nhiều bước: phần thưởng thường chỉ có ở cuối, còn ta thì cần biết bước nào đáng khen, bước nào đáng phạt. Đây là hai cách trả lời ở hai thái cực.

[[2 mathdeep]]
% công thức (giữ nguyên): \underbrace{\hat{A}_{i,t}=\hat{A}_i\;(\forall t)}_{\text{outcome / sequence-level}}\qquad\qquad \underbrace{\hat{A}_{i,t}=\sum_{j:\operatorname{index}(j)\ge t}\tilde r_i^{\operatorname{index}(j)}}_{\text{process-level}}
.name Chia đều cho cả câu, hay chấm từng bước
.read
- \hat{A}_{i,t}=\hat{A}_i :: Chấm kết quả (GRPO): **mọi** token của lời giải thứ $i$ nhận chung một advantage, lấy từ kết quả cuối.
- r^{\text{step}}_{i,t} :: Chấm từng bước: mỗi bước có điểm riêng, do một mô hình chấm từng bước (PRM) đưa ra. Trong công thức, điểm ấy đã chuẩn hóa và viết là $\tilde r$.
.whole Vế trái đơn giản nhưng khen chê đồng loạt. Vế phải trỏ đúng chỗ hơn, đổi lại phải có người hoặc mô hình chấm từng bước.
.intuition Chỉ chấm kết quả thì một bước **sai** nằm trong lời giải may mắn đúng vẫn được khen, còn một bước **đúng** nằm trong lời giải hỏng vẫn bị phạt. Đó là nhiễu trong việc chia công.
.origin Hai thái cực của một sự đánh đổi: tín hiệu dày thì ít nhiễu nhưng đắt và dễ bị lách, tín hiệu thưa thì rẻ nhưng nhiễu.
[[/]]

[[3 viz]]
% id=credit
[[/]]

Giữa hai thái cực ấy còn một cách bạn vừa gặp ở [A3](lesson:g6-tokent): chỉ cho gradient chảy vào các token có entropy cao. Hãy nhớ nó chọn chỗ theo một dấu hiệu gián tiếp. Entropy cho biết mô hình phân vân ở đâu, chứ không đo token ấy ảnh hưởng tới kết quả bao nhiêu, nên khi dùng nó thay cho cập nhật trên mọi token, bạn vẫn phải kiểm tra xem nó chọn có đúng chỗ không.

## A4.1 | Với agent, bài toán còn khó hơn

Một lời giải toán ít ra còn nằm gọn trong một câu trả lời. Agent thì gọi công cụ, đọc kết quả, sửa rồi thử lại qua nhiều lượt, và một chữ "đúng" ở cuối phải chia cho cả chuỗi việc ấy.

Người ta có vài cách đưa thêm tín hiệu vào. Rẻ nhất là vẫn chỉ chấm kết quả cuối, có thể trừ một chút điểm mỗi bước để khuyến khích làm gọn. Công phu hơn thì kiểm tra giữa chừng ở những mốc máy chấm được, hoặc chấm từng bước bằng PRM, mô hình chấm từng bước vừa nhắc ở trên. Cũng có thể để yên cách chấm và tăng dần độ dài nhiệm vụ, bắt đầu từ những việc chỉ cần vài bước.

:::warn Điểm từng bước cũng bị lách
Một PRM học được có thể cho điểm cao những bước trông hợp lý mà sai hoặc vô nghĩa. Cách cắt lời giải thành bước và cách thu nhãn cũng mang theo sai lệch riêng. Nhưng đừng vì vậy mà coi việc chấm kết quả là an toàn: bộ chấm đáp án cũng bị khai thác khi đề mô tả lỏng lẻo hoặc phép kiểm tra không phủ hết.

Vì thế hãy chọn theo nhiệm vụ, theo chi phí gán nhãn, và theo kết quả của một bộ thử độc lập. RM6 bàn riêng về điểm từng bước, RM4 đo chuyện gì xảy ra khi tối ưu quá mạnh vào một bộ chấm.
:::

[[8 anim]]
% scene=credit id=anim-g6-credit-1
.lens Lời giải năm bước, hỏng ở bước 3. Chọn "chỉ chấm cuối" rồi đếm số bước bị phạt oan, sau đó chuyển sang "chấm từng bước".
[[/]]

[[9 conceptlab]]
% model=return id=g6-credit-lab-1
.lens Phần thưởng lớn nằm ở bước cuối. Hạ $\gamma$ xuống và xem bước đầu còn được hưởng bao nhiêu công. Đây cũng là một cách chia công, theo khoảng cách.
[[/]]

## A4.2 | Ba mức gán công, và ai đang dùng mức nào

PPO, GRPO, OPD trông rất khác nhau khi đọc riêng từng bài. Đặt cạnh nhau, ta xếp được chúng theo đúng một tiêu chí: khen chê ở độ mịn nào.

[[11 cards2]]
.cards
- Cả chuỗi :: Mọi token nhận cùng một advantage. Đây là GRPO với phần thưởng kết quả (Chương 2). Đơn giản, không cần thêm mô hình nào, nhưng nhiễu khi chuỗi dài.
- Từng token :: Mỗi token có tín hiệu riêng. PPO lấy nó từ critic (bài R4), OPD lấy nó từ log tỉ số giữa teacher và student (Chương 3).
- Từng bước :: Một mô hình chấm điểm ở cuối mỗi bước lập luận. Advantage của một token là tổng điểm đã chuẩn hóa của các bước kết thúc từ chỗ nó trở đi (DeepSeekMath, Chương 2.6).
[[/]]

Mức thứ ba cần một công thức để nói cho rõ "từ chỗ nó trở đi". Ý bên dưới là ý của R3: hành động hôm nay không sửa được phần thưởng hôm qua, nên một token chỉ nhận điểm của những bước kết thúc sau nó.

[[12 mathdeep]]
% công thức (giữ nguyên): \hat{A}_{i,t}=\sum_{j\,:\,\text{index}(j)\ge t}\tilde{r}_i^{\,\text{index}(j)},\qquad \tilde{r}=\dfrac{r-\operatorname{mean}(\mathbf{R})}{\operatorname{std}(\mathbf{R})}
.name GRPO khi có điểm từng bước
.read
- \text{index}(j) :: Vị trí của token kết thúc bước lập luận thứ $j$.
- \tilde{r} :: Điểm của từng bước, chuẩn hóa trên mọi bước của cả nhóm $G$ câu trả lời.
- \sum_{j:\,\text{index}(j)\ge t} :: Chỉ cộng điểm của các bước kết thúc từ vị trí $t$ trở về sau, giống reward-to-go ở bài R3.5.
.whole Một token chịu trách nhiệm cho bước chứa nó và những bước phía sau, không chịu trách nhiệm cho những bước đã xong trước đó.
.intuition Giả sử bước 2 sai, bước 5 đúng. Token ở bước 1 và 2 bị trừ vì tổng của chúng có điểm xấu của bước 2. Token ở bước 3 tới 5 không dính điểm xấu ấy, chỉ nhận điểm của các bước từ mình trở đi. Nếu chỉ chấm kết quả và đáp án cuối sai, tất cả cùng bị phạt.
.origin Theo mục Process Supervision RL with GRPO của bài báo DeepSeekMath.
[[/]]

## A4.3 | Khen cả câu thì nhiễu tới mức nào?

Từ đầu bài ta cứ bảo khen cả câu thì nhiễu. Nhiễu bao nhiêu, và nó có làm mô hình học sai hướng không? Dựng một chuỗi 50 token, mỗi token là một lần tung đồng xu, và chỉ một token duy nhất quyết định đúng sai. 49 token kia hoàn toàn vô can. Rồi ta chia công theo hai cách và xem 49 token vô can ấy nhận về cái gì.

[[14 code]]
.title Một token quyết định, 49 token đi ké
.prompt Mô phỏng 100.000 chuỗi như trên. So hai cách: mọi token nhận chung advantage, và chỉ token quyết định được nhận. In ra gradient trung bình ở token quyết định và tổng phương sai gradient ở 49 token còn lại. Đoán trước: cách thứ nhất có làm sai gradient ở token quyết định không?
.explain Hai cách cho cùng một gradient ở token quyết định, $0{,}25$. Vậy khen cả câu không hề làm lệch hướng học. Cái giá nằm ở chỗ khác: tổng phương sai ở 49 token vô can là khoảng $3{,}06$, trong khi cách kia bằng 0. Ở những token đó gradient trung bình bằng 0, nên mọi thứ chúng nhận được đều là nhiễu. Chuỗi càng dài, nhiễu càng nhiều. Vì thế tín hiệu theo từng token của OPD và phát hiện 80/20 ở bài A3 mới được quan tâm đến vậy.
[[/]]

:::slow Bị khen oan mãi mà sao không học sai?
Rút còn hai token, mỗi token là một đồng xu. Đúng hay sai chỉ do token 1. Trừ trung bình $0{,}5$ thì cả câu nhận $+0{,}5$ hoặc $-0{,}5$; score của token 2 cũng là $+0{,}5$ khi ngửa, $-0{,}5$ khi sấp.

Bốn trường hợp đều dễ gặp như nhau, và token 2 nhận tích của hai số: $+0{,}25$; $-0{,}25$; $-0{,}25$; $+0{,}25$. Cộng lại bằng $0$, nên về lâu dài nó không bị kéo đi đâu. Nhưng lần nào nó cũng bị xô một cú cỡ $0{,}25$, và đó là nhiễu.
:::

## A4.4 | Thuê người chấm từng bước, hay để máy tự đoán?

Nếu chấm từng bước trỏ đúng chỗ hơn, sao không làm luôn? Lightman và cộng sự (2023, "Let's Verify Step by Step") đã làm: họ thuê người gán nhãn cho từng bước, tạo ra bộ dữ liệu PRM800K, rồi huấn luyện một bộ chấm trên đó. Trong thiết lập MATH và ngân sách nhãn mà họ nghiên cứu, bộ chấm từng bước chọn lời giải đúng tốt hơn bộ chấm kết quả. Kết quả này chưa nói gì về nhiệm vụ khác hay ngân sách khác.

Vấn đề là thuê người chấm từng bước rất đắt. Math-Shepherd (Wang và cộng sự, 2023) thay người bằng một mẹo: đứng ở cuối mỗi bước, cho mô hình viết tiếp nhiều lần và đếm bao nhiêu lần ra đáp án đúng. Tỉ lệ ấy là một ước lượng Monte Carlo cho value của trạng thái ở cuối bước đó, tức số điểm trung bình sẽ nhận được nếu đi tiếp từ đây (bài R2), và nó trở thành nhãn.

Dù nhãn đến từ người hay máy, PRM vẫn là một mô hình học được, nên nó **có thể bị khai thác** (bài B6). Policy có thể học cách viết những bước trông rất giống đúng. Và cắt một lời giải thành các bước cũng không phải lúc nào cũng rõ ràng.

## A4.5 | Agent: lượt nào làm nên chuyện?

Quay lại với agent (bài A5). Một quỹ đạo của nó gồm nhiều lượt suy nghĩ, gọi công cụ, nhận kết quả, và phần thưởng thường chỉ đến khi nhiệm vụ xong. Vậy trước khi hỏi token nào có công, ta phải hỏi **lượt nào** có công. Các lựa chọn hay gặp là cho mọi lượt cùng một advantage, tức phép khen cả câu ở A4.3 nâng lên một tầng, hoặc thưởng thêm ở những mốc máy kiểm chứng được, như test chạy qua hay file được tạo đúng.

Dù chọn cách nào, loss chỉ tính trên token do mô hình viết, không tính trên kết quả công cụ trả về. Phần này vẫn còn rất mở, nhất là với những nhiệm vụ dài hàng trăm lượt. AG5 sẽ tính tay vài cách chia công theo lượt.

[[19 summary]]
.items
- Ba mức gán công: cả chuỗi (GRPO với phần thưởng kết quả), từng token (critic của PPO, OPD), từng bước (PRM).
- Trong GRPO có điểm từng bước, mỗi token nhận tổng điểm đã chuẩn hóa của các bước kết thúc từ vị trí của nó trở về sau.
- Với phần thưởng thô và mẫu on-policy, khen cả câu không làm lệch gradient nhưng thêm phương sai ở những vị trí vô can. Khi có chuẩn hóa nhóm, clip hay chia theo độ dài thì phải phân tích lại.
- PRM trỏ đúng chỗ hơn nhưng đắt và có thể bị khai thác. Math-Shepherd tự tạo nhãn bằng cách viết tiếp nhiều lần.
- Agent nhiều lượt cần thêm một tầng: gán công theo lượt.
[[/]]

[[20 reflist]]
[[/]]

## A4.6 | Con số 3,06 từ đâu ra, và nó nói được tới đâu?

Ta kiểm lại mô phỏng bằng giấy bút. Lấy $p=0{,}5$ và baseline $b=0{,}5$. Phần thưởng trừ baseline chỉ có thể là $+0{,}5$ hoặc $-0{,}5$, bình phương luôn bằng $0{,}25$. Score của một token vô can, $a-p$ với $a$ là mặt đồng xu $0$ hoặc $1$, cũng vậy, và hai thứ này độc lập với nhau. Tích của chúng có trung bình 0, nên phương sai chính là trung bình của bình phương: $0{,}25\times0{,}25=0{,}0625$. Có 49 token như thế, cộng lại được $49\times0{,}0625=3{,}0625$, khớp với mô phỏng. Còn ở token quyết định, $(R-0{,}5)(a-0{,}5)$ luôn bằng $0{,}25$, vì $R$ chính là $a$.

Có một điều trong mô phỏng mà ngoài đời không bao giờ có: ta **biết trước** token nào quyết định. Nhờ vậy ta mới dám đặt gradient ở các chỗ khác bằng 0. Trong một lời giải thật, không ai chỉ cho bạn token then chốt, một bước đầu có thể ảnh hưởng tới mọi bước sau, và mọi token dùng chung một bộ tham số. Cho nên thí nghiệm này cho thấy cái giá của việc khen đại trà. Nó không hứa rằng tín hiệu của teacher hay PRM sẽ trỏ đúng chỗ. Teacher cung cấp một kiểu hướng dẫn khác, còn hiệu quả thì phải đo bằng kết quả của nhiệm vụ.

Điểm của một bước cũng dễ bị hiểu nhầm. Nếu nhãn được tạo bằng cách viết tiếp như Math-Shepherd, nó đo khả năng hoàn thành **khi một policy cụ thể viết nốt**. Một bước đúng nhưng mở ra đoạn khó có thể bị chấm thấp vì người viết tiếp yếu. Một bước sai được sửa lại ở phía sau có thể được chấm cao. "Dễ tới đích" và "đúng về logic" là hai câu hỏi khác nhau.

Một câu tự kiểm: PRM cho điểm ở bước 2 và bước 5, vậy một token nằm trước khi bước 2 kết thúc nhận điểm nào? Theo công thức ở A4.2, nó nhận tổng cả hai, vì cả hai bước đều kết thúc sau nó. Còn token do công cụ trả về thì không nhận gì trong loss của actor, vì mô hình không viết ra nó. Nó vẫn hữu ích cho critic và bộ chấm khi cần nhìn bối cảnh. [RM6](lesson:rm-process) đi sâu vào nhãn, ranh giới các bước và cách gộp điểm, kể cả chuyện thưởng từng bước có thể làm đổi mục tiêu cuối.

## A4.7 | Muốn biết một bước có ích, hãy thử thay nó

Một lời giải đúng có thể chứa một bước vụng về được bước sau cứu. Một lời giải sai có thể chứa một bước rất hay trước khi hỏng ở đoạn cuối. Nhìn từng lời giải riêng lẻ thì không tách ra được. Cách sạch nhất là làm thí nghiệm: dừng ở cùng một chỗ, ép bước tiếp theo là A rồi ép là B, và cho cùng một policy viết nốt nhiều lần. [GR2](lesson:gr-credit-design) tính trọn một ví dụ có $Q(A)=0{,}8$ và $Q(B)=0{,}2$, mà trong một nhóm hai câu, A lại bị phạt còn B được khen.

Cũng nên tự hỏi bạn định dùng PRM vào việc gì. Nếu để **chọn** lời giải, hãy đo xem nó xếp hạng tốt không, và nói rõ xếp theo "bước hợp lệ" hay theo "khả năng tới đích". Nếu để **cập nhật** actor, nhớ rằng thưởng thêm cho mỗi bước đúng có thể làm mục tiêu lệch khỏi phần thưởng cuối. Loss khi huấn luyện PRM không trả lời được hai câu này. Phải đo riêng độ chính xác cuối, cấu trúc lời giải và số token đã tốn.

:::far Thưởng từng bước mà không lệch đích
R13 có một cách thưởng dọc đường giữ nguyên policy tối ưu: thưởng theo *hiệu* của một hàm $\Phi$ giữa hai trạng thái liền nhau. Nhãn của Math-Shepherd là ứng viên rất hợp cho $\Phi$, vì nó đo khả năng tới đích. Lấy điểm cuối bước trừ điểm đầu bước, bạn được một thứ rất giống advantage: bước ấy làm cơ hội tăng hay giảm bao nhiêu. Cộng thẳng chính điểm ấy vào mỗi bước thì khác hẳn, và RM6 cho thấy mô hình sẽ học cách viết thêm bước.
:::

## A4.8 | Lời giải bị tạm dừng thì chưa sai

Mọi cách chia công ở trên đều cần điểm cuối đã có trong tay. Khi huấn luyện với rollout dài, hệ thống có thể ngắt một lời giải giữa chừng rồi viết tiếp ở vòng sau. Lúc ngắt, ta chưa biết nó đúng hay sai. Gán điểm 0 cho đoạn ấy là bịa ra một nhãn "sai", nếu điều ta muốn vẫn là thành công cuối cùng. Có hai cách đàng hoàng: chờ lời giải xong rồi mới dùng, hoặc dùng critic để ước lượng phần còn lại.

[KC3](lesson:kc-partial-rollouts) có một ví dụ nhỏ. Phần thưởng tới lúc dừng là $0$, giá trị còn lại là $1$, hệ số chiết khấu là $0{,}9$. Đích đúng cho bước này là $0+0{,}9\times1=0{,}9$. Nếu nhầm chỗ tạm dừng với kết thúc thật, bạn sẽ dạy critic rằng đích bằng $0$.

Tín hiệu từ teacher thì có ngay ở từng token, không cần chờ kết quả. Tiện thật, nhưng nó cho biết teacher nghĩ gì về token đó, chưa phải lợi ích thật cho nhiệm vụ. Trong nhật ký, hãy ghi riêng ba thứ: mặt nạ cho phần công cụ trả về, đồng hồ dùng để chiết khấu, và nhãn dạy critic. Và khi đọc báo cáo của Kimi, đừng vì thấy họ dùng rollout ngắt quãng mà suy ra OPD của họ có critic.

[[31 quiz]]
.qs
Q: Trong mô phỏng 50 token, chỉ một token quyết định đúng sai. So với cách chỉ khen đúng token ấy, khen chê cả chuỗi làm thay đổi điều gì?
A) Gradient ở token quyết định nhỏ đi $50$ lần
*B) Phương sai ở $49$ token vô can tăng lên
C) Phương sai ở token quyết định tăng lên
D) Gradient trung bình ở $49$ token vô can thành dương
>A) Bạn hình dung advantage bị chia đều cho 50 token. Thật ra mỗi token nhận nguyên cả hệ số, nên token quyết định vẫn được $0{,}25$.
>C) Ở token quyết định, tích $(R-0{,}5)(a-0{,}5)$ lần nào cũng bằng $0{,}25$, chẳng dao động gì. Nhiễu nằm ở những token còn lại.
>D) Token vô can có lúc được khen, có lúc bị chê, ngang nhau. Trung bình vẫn bằng 0, chỉ có độ dao động là tăng.
E: Gradient trung bình ở token quyết định vẫn là $0{,}25$, vì mọi token nhận nguyên advantage chứ không chia nhỏ ra. Ở 49 token vô can, trung bình bằng $0$ nhưng phương sai cộng lại khoảng $3{,}06$. Đó là nhiễu thuần túy, và chuỗi càng dài càng lớn.
S: A4.3

Q: Math-Shepherd tạo nhãn cho từng bước lập luận bằng cách nào?
A) Thuê người đọc lời giải rồi đánh dấu từng bước
*B) Viết tiếp nhiều lần từ cuối bước, đếm tỉ lệ ra đúng
C) Lấy điểm của đáp án cuối rồi gán chung cho mọi bước
D) Đo entropy trong bước, bước ít phân vân được điểm cao
>A) Thuê người đánh dấu từng bước là cách làm của PRM800K. Math-Shepherd ra đời để khỏi trả khoản tiền ấy.
>C) Gán chung một điểm cho mọi bước thì lại thành chấm kết quả, không phân biệt được bước nào tốt. Nhãn ở đây phải khác nhau theo bước.
>D) Entropy cho biết mô hình phân vân ở đâu, đó là dấu hiệu dùng ở bài A3. Nó không cho biết từ bước ấy có đi tới đáp án được không.
E: Tỉ lệ ấy là ước lượng Monte Carlo cho giá trị của bước, thay cho việc thuê người như ở PRM800K. Nó đo khả năng tới đích khi một policy cụ thể viết nốt, nên chưa chắc trùng với "bước này đúng về logic".
S: A4.4

Q: Một agent sửa lỗi phần mềm qua 30 lượt, tới cuối test chạy qua và nó nhận phần thưởng 1. Câu hỏi nào là câu hỏi gán công?
A) Bộ test ấy có đo đúng điều người dùng yêu cầu không?
*B) Trong 30 lượt, lượt nào thật sự làm nên kết quả ấy?
C) Cần chạy bao nhiêu quỹ đạo để có một lần test qua?
D) Lần sau agent nên thử hướng mới hay lặp lại cách cũ?
>A) Câu này hỏi về chất lượng của bộ chấm, cũng rất đáng hỏi. Gán công bắt đầu khi điểm đã có và cần chia về từng lượt.
>C) Đây là câu hỏi về lấy mẫu và chi phí. Ta đã có một quỹ đạo thành công, việc còn lại là tìm xem công thuộc về lượt nào.
>D) Chọn hướng mới hay lối cũ là khám phá và khai thác, nhìn về phía trước. Gán công nhìn ngược lại những gì đã làm.
E: Phần thưởng chỉ tới một lần ở cuối, còn cập nhật phải rơi vào từng lượt, từng token; nối hai thứ ấy lại là gán công. Hỏi test có đo đúng yêu cầu không là chuyện của bộ chấm. Hỏi thử hướng mới hay lặp lại là chuyện khám phá và khai thác.
S: A4.5

Q: Một lời giải ra đúng đáp số và được điểm trên trung bình nhóm, dù bước 3 sai và phải nhờ bước 5 cứu lại. GRPO chỉ chấm kết quả sẽ làm gì với các token của bước 3?
A) Phạt chúng, vì bước này sai
*B) Khen chúng ngang với bước 5
C) Khen chúng, nhưng ít hơn bước 5
D) Bỏ qua chúng, vì không có điểm bước
>A) Để phạt riêng bước 3, phải có ai đó cho biết nó sai. Ở đây chỉ có một điểm cuối, mà điểm ấy cao hơn trung bình nhóm.
>C) Không có chỗ nào trong công thức làm bước 3 nhận ít hơn. Advantage của cả câu được chép y nguyên cho từng token.
>D) Thiếu điểm bước không làm token bị bỏ qua. Chúng dùng luôn advantage chung của cả lời giải.
E: Mọi token của lời giải nhận chung một advantage dương, nên bước sai cũng được khen theo. Phải có nhiều lời giải khác nhau thì những lần khen nhầm, phạt oan ấy mới dần triệt tiêu. Muốn bước 3 bị phạt riêng thì cần điểm cho từng bước.
S: A4.2

Q: Bạn dùng PRM để thưởng từng bước. Điểm PRM tăng đều, còn tỉ lệ đáp án đúng đứng yên. Nên nghi điều gì trước tiên?
A) PRM cho điểm quá thưa nên policy chưa học được gì
*B) Policy viết những bước PRM thích mà không giúp giải bài
C) Chuỗi quá dài nên nhiễu đã xóa hết điểm của từng bước
D) Mọi token nhận chung một advantage nên điểm bước bị mất
>A) Điểm PRM tăng đều nghĩa là policy có nhận tín hiệu và có học. Vấn đề nằm ở chỗ nó học được điều gì.
>C) Nếu nhiễu xóa hết tín hiệu thì điểm PRM cũng khó tăng đều. Đằng này nó tăng, chỉ có đáp án đúng là đứng yên.
>D) Dùng chung một advantage là khi chỉ chấm kết quả. Ở đây PRM chấm từng bước, và policy đang đáp lại điểm ấy.
E: Điểm PRM tăng nghĩa là policy có học, chỉ là học theo bộ chấm. PRM là mô hình học được nên có chỗ để lách: bước trông hợp lý vẫn có thể vô nghĩa. Hãy đọc vài lời giải điểm cao và đo riêng đáp án cuối. Bộ chấm kết quả cũng có thể bị lách nếu đề và phép kiểm tra lỏng.
S: A4.4
[[/]]
