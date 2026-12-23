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

Một lời giải toán ít ra còn nằm gọn trong một câu trả lời. Agent thì gọi công cụ, đọc kết quả, sửa rồi thử lại qua nhiều lượt. Người ta có vài cách đưa tín hiệu vào: **chỉ chấm kết quả cuối**; **trừ một chút điểm mỗi bước** để khuyến khích làm gọn; **kiểm tra giữa chừng** ở những mốc máy chấm được; **chấm từng bước** bằng PRM; hoặc **tăng dần độ dài nhiệm vụ**, bắt đầu từ những việc chỉ cần vài bước.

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

Các thuật toán bạn đã học thật ra có thể xếp theo đúng một tiêu chí: khen chê ở độ mịn nào.

[[11 cards2]]
.cards
- Cả chuỗi :: Mọi token nhận cùng một advantage. Đây là GRPO với phần thưởng kết quả (Chương 2). Đơn giản, không cần thêm mô hình nào, nhưng nhiễu khi chuỗi dài.
- Từng token :: Mỗi token có tín hiệu riêng. PPO lấy nó từ critic (bài R4), OPD lấy nó từ log tỉ số giữa teacher và student (Chương 3).
- Từng bước :: Một mô hình chấm điểm ở cuối mỗi bước lập luận. Advantage của một token là tổng điểm đã chuẩn hóa của các bước kết thúc từ chỗ nó trở đi (DeepSeekMath, Chương 2.6).
[[/]]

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

Nói "nhiễu" thì dễ, ta đo thử. Dựng một chuỗi 50 token, mỗi token là một lần tung đồng xu, và chỉ một token duy nhất quyết định đúng sai. 49 token kia hoàn toàn vô can. Rồi ta chia công theo hai cách và xem 49 token vô can ấy nhận về cái gì.

[[14 code]]
.title Một token quyết định, 49 token đi ké
.prompt Mô phỏng 100.000 chuỗi như trên. So hai cách: mọi token nhận chung advantage, và chỉ token quyết định được nhận. In ra gradient trung bình ở token quyết định và tổng phương sai gradient ở 49 token còn lại. Đoán trước: cách thứ nhất có làm sai gradient ở token quyết định không?
.explain Hai cách cho cùng một gradient ở token quyết định, $0{,}25$. Vậy khen cả câu không hề làm lệch hướng học. Cái giá nằm ở chỗ khác: tổng phương sai ở 49 token vô can là khoảng $3{,}06$, trong khi cách kia bằng 0. Ở những token đó gradient trung bình bằng 0, nên mọi thứ chúng nhận được đều là nhiễu. Chuỗi càng dài, nhiễu càng nhiều. Vì thế tín hiệu theo từng token của OPD và phát hiện 80/20 ở bài A3 mới được quan tâm đến vậy.
[[/]]

## A4.4 | Thuê người chấm từng bước, hay để máy tự đoán?

Nếu chấm từng bước trỏ đúng chỗ hơn, sao không làm luôn? Lightman và cộng sự (2023, "Let's Verify Step by Step") đã làm: họ thuê người gán nhãn cho từng bước, tạo ra bộ dữ liệu PRM800K, rồi huấn luyện một bộ chấm trên đó. Trong thiết lập MATH và ngân sách nhãn mà họ nghiên cứu, bộ chấm từng bước chọn lời giải đúng tốt hơn bộ chấm kết quả. Kết quả này chưa nói gì về nhiệm vụ khác hay ngân sách khác.

Vấn đề là thuê người chấm từng bước rất đắt. Math-Shepherd (Wang và cộng sự, 2023) thay người bằng một mẹo: đứng ở cuối mỗi bước, cho mô hình viết tiếp nhiều lần và đếm bao nhiêu lần ra đáp án đúng. Tỉ lệ ấy là một ước lượng Monte Carlo cho "giá trị" của bước đó (bài R2), và nó trở thành nhãn.

Dù nhãn đến từ người hay máy, PRM vẫn là một mô hình học được, nên nó **có thể bị khai thác** (bài B6). Policy có thể học cách viết những bước trông rất giống đúng. Và cắt một lời giải thành các bước cũng không phải lúc nào cũng rõ ràng.

## A4.5 | Agent: lượt nào làm nên chuyện?

Quay lại với agent (bài A5). Một quỹ đạo của nó gồm nhiều lượt suy nghĩ, gọi công cụ, nhận kết quả, và phần thưởng thường chỉ đến khi nhiệm vụ xong. Vậy trước khi hỏi token nào có công, ta phải hỏi **lượt nào** có công. Các lựa chọn hay gặp là cho mọi lượt cùng một advantage, hoặc thưởng thêm ở những mốc máy kiểm chứng được, như test chạy qua hay file được tạo đúng. Dù chọn cách nào, loss chỉ tính trên token do mô hình viết, không tính trên kết quả công cụ trả về. Phần này vẫn còn rất mở, nhất là với những nhiệm vụ dài hàng trăm lượt.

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

Ta kiểm lại mô phỏng bằng giấy bút. Lấy $p=0{,}5$ và baseline $b=0{,}5$. Phần thưởng trừ baseline chỉ có thể là $+0{,}5$ hoặc $-0{,}5$, bình phương luôn bằng $0{,}25$. Score của một token vô can cũng vậy, và hai thứ này độc lập với nhau. Tích của chúng có trung bình 0 và phương sai $0{,}25\times0{,}25=0{,}0625$. Có 49 token như thế, cộng lại được $49\times0{,}0625=3{,}0625$, khớp với mô phỏng. Còn ở token quyết định, $(R-0{,}5)(a-0{,}5)$ luôn bằng $0{,}25$, vì $R$ chính là $a$.

Có một điều trong mô phỏng mà ngoài đời không bao giờ có: ta **biết trước** token nào quyết định. Nhờ vậy ta mới dám đặt gradient ở các chỗ khác bằng 0. Trong một lời giải thật, không ai chỉ cho bạn token then chốt, một bước đầu có thể ảnh hưởng tới mọi bước sau, và mọi token dùng chung một bộ tham số. Cho nên thí nghiệm này cho thấy cái giá của việc khen đại trà. Nó không hứa rằng tín hiệu của teacher hay PRM sẽ trỏ đúng chỗ. Teacher cung cấp một kiểu hướng dẫn khác, còn hiệu quả thì phải đo bằng kết quả của nhiệm vụ.

Điểm của một bước cũng dễ bị hiểu nhầm. Nếu nhãn được tạo bằng cách viết tiếp như Math-Shepherd, nó đo khả năng hoàn thành **khi một policy cụ thể viết nốt**. Một bước đúng nhưng mở ra đoạn khó có thể bị chấm thấp vì người viết tiếp yếu. Một bước sai được sửa lại ở phía sau có thể được chấm cao. "Dễ tới đích" và "đúng về logic" là hai câu hỏi khác nhau.

Thử một câu tự kiểm. PRM cho điểm ở bước 2 và bước 5. Một token nằm trước khi bước 2 kết thúc nhận điểm nào? Theo công thức của DeepSeekMath, nó nhận tổng cả hai, vì cả hai bước đều kết thúc sau nó. Còn token do công cụ trả về thì không nhận gì trong loss của actor, vì mô hình không viết ra nó. Nó vẫn hữu ích cho critic và bộ chấm khi cần nhìn bối cảnh. [RM6](lesson:rm-process) đi sâu vào nhãn, ranh giới các bước và cách gộp điểm, kể cả chuyện thưởng từng bước có thể làm đổi mục tiêu cuối.

## A4.7 | Muốn biết một bước có ích, hãy thử thay nó

Một lời giải đúng có thể chứa một bước vụng về được bước sau cứu. Một lời giải sai có thể chứa một bước rất hay trước khi hỏng ở đoạn cuối. Nhìn từng lời giải riêng lẻ thì không tách ra được. Cách sạch nhất là làm thí nghiệm: dừng ở cùng một chỗ, ép bước tiếp theo là A rồi ép là B, và cho cùng một policy viết nốt nhiều lần. [GR2](lesson:gr-credit-design) tính trọn một ví dụ có $Q(A)=0{,}8$ và $Q(B)=0{,}2$, mà trong một nhóm hai câu, A lại bị phạt còn B được khen.

Cũng nên tự hỏi bạn định dùng PRM vào việc gì. Nếu để **chọn** lời giải, hãy đo xem nó xếp hạng tốt không, và nói rõ xếp theo "bước hợp lệ" hay theo "khả năng tới đích". Nếu để **cập nhật** actor, nhớ rằng thưởng thêm cho mỗi bước đúng có thể làm mục tiêu lệch khỏi phần thưởng cuối. Loss khi huấn luyện PRM không trả lời được hai câu này. Phải đo riêng độ chính xác cuối, cấu trúc lời giải và số token đã tốn.

## A4.8 | Lời giải bị tạm dừng thì chưa sai

Khi huấn luyện với rollout dài, hệ thống có thể ngắt một lời giải giữa chừng rồi viết tiếp ở vòng sau. Lúc ngắt, ta chưa biết nó đúng hay sai. Gán điểm 0 cho đoạn ấy là bịa ra một nhãn "sai", nếu điều ta muốn vẫn là thành công cuối cùng. Có hai cách đàng hoàng: chờ lời giải xong rồi mới dùng, hoặc dùng critic để ước lượng phần còn lại.

[KC3](lesson:kc-partial-rollouts) có một ví dụ nhỏ. Phần thưởng tới lúc dừng là $0$, giá trị còn lại là $1$, hệ số chiết khấu là $0{,}9$. Đích đúng cho bước này là $0+0{,}9\times1=0{,}9$. Nếu nhầm chỗ tạm dừng với kết thúc thật, bạn sẽ dạy critic rằng đích bằng $0$.

Tín hiệu từ teacher thì có ngay ở từng token, không cần chờ kết quả. Tiện thật, nhưng nó cho biết teacher nghĩ gì về token đó, chưa phải lợi ích thật cho nhiệm vụ. Trong nhật ký, hãy ghi riêng ba thứ: mặt nạ cho phần công cụ trả về, đồng hồ dùng để chiết khấu, và nhãn dạy critic. Và khi đọc báo cáo của Kimi, đừng vì thấy họ dùng rollout ngắt quãng mà suy ra OPD của họ có critic.

[[31 quiz]]
.qs
Q: Trong mô phỏng 50 token, khen chê cả chuỗi khác với khen chê đúng token quyết định ở điểm nào?
A) Nó làm sai gradient ở token quyết định
*B) Gradient ở token quyết định như nhau, nhưng các token vô can nhận thêm nhiều nhiễu
C) Không khác gì
D) Nó luôn tốt hơn
E: Ở 49 token vô can, gradient trung bình bằng 0 nhưng phương sai thì không. Cộng lại khoảng $3{,}06$, và chuỗi càng dài càng lớn.

Q: Math-Shepherd tạo nhãn cho từng bước bằng cách nào?
A) Thuê người đọc và chấm từng bước
*B) Từ cuối mỗi bước, viết tiếp nhiều lần và đếm tỉ lệ ra đáp án đúng
C) Dựa vào độ dài của bước
D) Dựa vào entropy của bước
E: Đó là ước lượng Monte Carlo cho giá trị của bước. Nó thay cho việc gán nhãn thủ công đắt đỏ như ở PRM800K.

Q: "Gán công" là bài toán gì?
A) Chia GPU cho các tiến trình
*B) Tìm xem bước hay token nào đáng khen, đáng phạt khi phần thưởng chỉ có ở cuối
C) Chọn learning rate cho từng lớp
D) Chọn optimizer
E: Phần thưởng thưa và đến muộn, còn cập nhật thì phải rơi vào từng token. Khoảng cách giữa hai thứ ấy chính là bài toán.

Q: Nhược điểm chính của việc chỉ chấm kết quả rồi chia đều cho cả câu là gì?
A) Quá đắt
*B) Bước sai trong lời giải đúng vẫn được khen, bước đúng trong lời giải sai vẫn bị phạt
C) Không dùng được với GRPO
D) Bắt buộc phải có PRM
E: Mọi token nhận chung một advantage. Phải có nhiều lời giải khác nhau thì những lần khen nhầm, phạt oan ấy mới dần triệt tiêu.

Q: Dùng mô hình chấm từng bước (PRM) thì phải coi chừng điều gì?
A) Không có rủi ro nào
*B) Policy có thể học viết những bước trông hợp lý mà vô nghĩa, và nhãn từng bước tốn công
C) Nó luôn kém việc chấm kết quả
D) Nó không chỉ ra được lỗi nằm ở đâu
E: PRM là mô hình học được nên có chỗ để lách. Bộ chấm kết quả cũng có thể bị lách nếu đề và phép kiểm tra không chặt, nên phải đo trên nhiệm vụ của bạn rồi mới chọn.
[[/]]
