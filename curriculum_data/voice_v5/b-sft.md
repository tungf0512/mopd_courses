@lesson b-sft | B4 | SFT, Instruction Tuning & LoRA
@sig meaning.p.h3.p.anim.conceptlab.h3.p.h3.p.h3.p.mathdeep.viz.note.code.anim.h3.ul.h3.p.h3.p.summary.reflist.h3.p.h3.p.reflist.p.p.reflist.p.p.p.h3.p.p.quiz
@title
SFT và LoRA: dạy mô hình trả lời như một trợ lý
@short
SFT và LoRA
@lede
Một mô hình vừa đọc xong nửa internet vẫn chưa biết trả lời câu hỏi: bạn hỏi một câu, nó có thể viết tiếp thêm ba câu hỏi nữa. Bài này dạy nó cư xử như trợ lý bằng các ví dụ mẫu, rồi chỉ cách làm việc đó mà chỉ phải học một phần nhỏ tham số.
@studio
- Một bạn thắc mắc: "Che loss ở phần câu hỏi thì mô hình đâu còn học được gì từ câu hỏi?" Hãy dùng ví dụ sáu token ở mục B4.10 để giải thích chỗ bạn ấy hiểu nhầm.
- Viết công thức LoRA từ đầu, đếm số tham số cho ma trận $4096\times4096$ với $r=8$, rồi giải thích vì sao chỉ một trong hai thừa số được khởi tạo bằng 0.
- Bạn cần dạy một mô hình trả lời theo văn phong của một thư viện mà không làm nó kém toán đi. Bạn chọn LoRA hay huấn luyện toàn bộ? Nêu một dự đoán đo được và kết quả nào sẽ khiến bạn đổi ý.
@body

[[0 meaning]]
.why SFT trả lời câu hỏi "dạy mô hình bằng ví dụ nào, chấm nó ở token nào". LoRA trả lời câu hỏi khác: "được phép sửa phần nào của mô hình". Tách hai câu hỏi này ra, bạn sẽ đọc được hầu hết các công thức huấn luyện sau pretraining.
.learn
- Giải thích được khuôn hội thoại, mặt nạ loss, và giả thuyết của bài báo LIMA.
- Viết được công thức LoRA và nói mỗi siêu tham số điều khiển điều gì.
- Hiểu nhận xét "LoRA học ít hơn, quên ít hơn" và nối nó với bài về RL's Razor.
.pre B1 về hạng của ma trận, F2 về cross-entropy, S1 về bộ nhớ khi huấn luyện (16 byte cho mỗi tham số).
.next SF1–SF4 mở từng khâu của bài này: loss, dữ liệu chat, ghép chuỗi, adapter. MT1–MT6 bàn về huấn luyện tiếp khi vài nghìn ví dụ không đủ bù kiến thức. S6 và DP3 nối sang học từ sở thích, FW3 đọc một ví dụ SFT trong mã nguồn.
[[/]]

Sau pretraining, mô hình gốc (*base model*) chỉ giỏi một việc là đoán token tiếp theo. Hỏi nó "Thủ đô của Pháp là gì?", nó có thể viết tiếp "Thủ đô của Đức là gì? Thủ đô của Ý là gì?…". Nó không hề ngốc: trên mạng, những câu hỏi như thế hay đứng thành danh sách, nên viết tiếp một câu hỏi nữa là lời đoán hợp lý. Cái nó thiếu là thói quen trả lời. **Supervised Fine-Tuning (SFT)** dạy thói quen ấy bằng nhiều cặp câu hỏi và câu trả lời mẫu.

## B4.1 | Làm sao mô hình biết ai đang nói?

Với bạn, một cuộc hội thoại có người hỏi, người đáp. Với mô hình, mọi thứ chỉ là một dãy token. Cần có quy ước để đánh dấu chỗ nào là lời hệ thống, chỗ nào là người dùng, chỗ nào tới lượt trợ lý. Quy ước đó gọi là *chat template*: nó chèn các token đặc biệt vào giữa các lượt lời rồi nối tất cả thành một chuỗi.

Mỗi họ mô hình có khuôn riêng, không có khuôn nào dùng chung cho tất cả. Vì vậy lúc dùng phải khớp với lúc học: cùng bộ tách token, cùng khuôn, cùng phần mở đầu lượt trả lời. Dùng lệch khuôn thì mô hình vẫn sinh ra chữ, nhưng nó đang đọc một định dạng lạ, và mức thiệt hại bao nhiêu thì phải đo theo từng việc. [SF2](lesson:sft-data) sẽ lần theo từng token, gồm cả token kết thúc lượt và phần gọi công cụ.

[[4 anim]]
% scene=shift id=anim-b-sft-1
.lens Nhãn của mỗi vị trí là token đứng ngay sau nó. Để ý những vị trí thuộc câu hỏi: chúng có mặt trong đầu vào nhưng không bị chấm điểm.
[[/]]

[[5 conceptlab]]
% model=lora id=b-sft-lab-1
.lens Trước tiên hãy tự đếm số tham số của ma trận gốc. Sau đó tăng dần hạng $r$ và tìm lúc LoRA không còn tiết kiệm được bao nhiêu.
[[/]]

## B4.2 | Chấm điểm phần nào của cuộc hội thoại

Đã có chuỗi token, loss của SFT không có gì mới: ở mỗi vị trí, lấy $-\log$ xác suất mà mô hình dành cho token đúng, y như lúc pretrain. Chỗ phải quyết định là chấm vị trí nào. Nếu tính loss trên mọi token, mô hình sẽ học cả cách viết câu hỏi của người dùng, mà đó đâu phải việc của trợ lý. Vì thế các công thức SFT cho chat thường che phần hệ thống và người dùng, chỉ tính loss ở phần trợ lý trả lời. Việc che ấy gọi là *loss masking*.

Đây là lựa chọn phổ biến, không phải định nghĩa của SFT. Có người chấm cả chuỗi, có người chấm phần hoàn thành cuối cùng, có người chấm mọi lượt của trợ lý. Ba cách cho ba mục tiêu huấn luyện khác nhau.

Có một điều hay bị hiểu nhầm. Che loss ở câu hỏi không có nghĩa là mô hình bỏ qua câu hỏi. Nó vẫn phải đọc câu hỏi để trả lời, và gradient từ câu trả lời vẫn chảy ngược về các biểu diễn của câu hỏi qua attention. SF1 và SF2 sẽ chỉ ra đường đi đó.

:::far Một loss, nhiều cái tên
Đẩy $\log$ xác suất của token mẫu lên là maximum likelihood ở [F2](lesson:g1-info). Trong RL, chép lại hành vi trong dữ liệu có tên behavior cloning ([O2](lesson:orl-bc)). Giữ loss ấy, thay token mẫu bằng cả phân phối của một teacher thì thành distillation ([KD1](lesson:kd-distributions)), để mô hình tự viết câu rồi nhân mỗi câu với điểm của nó thì thành policy gradient ([R3](lesson:rl-pg)). Khi tới từng bài ấy, hãy hỏi lại hai câu của hôm nay: ai viết ra token này, và nó được chấm nặng bao nhiêu?
:::

## B4.3 | Một nghìn ví dụ tốt có thể làm được nhiều tới đâu

Token được chấm đã chọn xong, còn ví dụ thì cần bao nhiêu? Bài báo LIMA (Zhou và cộng sự, 2023) thử với khoảng 1.000 ví dụ được chọn rất kỹ và thu được kết quả đáng chú ý. Từ đó các tác giả nêu một giả thuyết gọi là *superficial alignment*: phần lớn kiến thức đã có từ pretraining, SFT chủ yếu dạy cách trình bày và phong cách.

Kết quả này cho ta lý do để quan tâm tới chất lượng, sự đa dạng và nền tảng của mô hình gốc, thay vì chỉ đếm số ví dụ. Nó không nói rằng 1.000 ví dụ luôn đủ, hay SFT không thể dạy kiến thức mới. Mô hình gốc yếu hơn hoặc nhiệm vụ lạ hơn có thể cho kết quả khác. SF2 và SF4 bàn cách kiểm tra chuyện đó trên dữ liệu của bạn.

## B4.4 | LoRA: giữ nguyên mô hình, chỉ học phần chênh lệch

Huấn luyện lại toàn bộ tham số thì tốn bộ nhớ: ngoài bản thân trọng số còn phải giữ gradient và trạng thái của optimizer cho từng tham số. Câu hỏi tự nhiên là có cần sửa hết không, khi ta chỉ muốn chỉnh hành vi một chút.

LoRA đặt cược rằng phần cần sửa có cấu trúc đơn giản. Nó đóng băng ma trận gốc $W_0$ và chỉ học phần chênh lệch $\Delta W$, với điều kiện $\Delta W$ là tích của hai ma trận gầy. Ở B1, đó là một ma trận có *hạng* thấp: tổng của vài lớp hạng 1, chỉ nhận tín hiệu theo vài hướng và trả ra theo vài hướng. Gọi số hướng ấy là $r$, một ma trận $d\times k$ khi đó được mô tả bằng $r(d+k)$ con số thay cho $dk$. Đây là một giả định có ích trong nhiều trường hợp, chứ chưa ai hứa việc nào cũng chỉ cần một thay đổi hạng thấp.

[[12 mathdeep]]
% công thức (giữ nguyên): h=W_0x+\Delta W x=W_0x+\dfrac{\alpha}{r}\,BAx,\qquad B\in\mathbb{R}^{d\times r},\;A\in\mathbb{R}^{r\times k},\;r\ll\min(d,k)
.name Cập nhật hạng thấp của LoRA
.read
- W_0 :: Trọng số gốc, bị đóng băng nên không thay đổi trong lúc học.
- B,\;A :: Hai ma trận gầy được học. $A$ khởi tạo ngẫu nhiên, $B$ khởi tạo bằng 0.
- r :: Hạng của phần cập nhật, thường từ 4 tới 64.
- \alpha/r :: Hệ số phóng đại hoặc thu nhỏ ảnh hưởng của phần LoRA.
.whole Thay vì học $d\times k$ con số, ta học $r(d+k)$ con số. Vì $B=0$ lúc đầu nên mô hình xuất phát đúng tại mô hình gốc.
.intuition Đầu vào $x$ được $A$ nén xuống còn $r$ số, rồi $B$ bung trở lại thành $d$ số. Mọi thay đổi phải đi qua cái cổ chai hẹp ấy. Học xong, nếu tắt dropout, bạn có thể cộng thẳng $\frac{\alpha}{r}BA$ vào $W_0$ để khỏi phải tính thêm nhánh phụ. Kiểu số, lượng tử hóa và phần mềm phục vụ vẫn có thể gây sai khác nhỏ, SF4 sẽ nói kỹ.
.origin Aghajanyan và cộng sự (2020) thấy rằng mô hình đã pretrain có "số chiều nội tại" thấp khi thích nghi với nhiệm vụ mới. LoRA mang ý ấy áp lên chính phần cập nhật trọng số.
[[/]]

:::slow Sáu con số viết ra được một bảng chín ô?
Lấy $r=1$, $B=\begin{pmatrix}1\\2\\0\end{pmatrix}$ và $A=\begin{pmatrix}3&1&2\end{pmatrix}$. Tích $BA$ là bảng ba hàng: $(3,1,2)$, $(6,2,4)$, $(0,0,0)$. Chín ô, nhưng hàng nào cũng là bội của $A$, nên sáu con số là đủ. Đưa $x=(1,0,0)$ vào: $A$ nén nó thành một số, $3$; $B$ bung số ấy ra thành $(3,6,0)$. Bảng $3\times3$ chỉ lợi ba con số. Với $4096\times4096$ và $r=8$, ta cần $65\,536$ con số thay cho gần $16{,}8$ triệu.
:::

[[13 viz]]
% id=lora
[[/]]

:::note Hai hướng mở rộng hay gặp
**QLoRA** (Dettmers và cộng sự, 2023) lưu mô hình gốc ở dạng 4-bit và chỉ học phần LoRA, nhờ đó tinh chỉnh được mô hình rất lớn trên một GPU. LoRA cũng xuất hiện ngày càng nhiều trong RL. Một bài viết của Thinking Machines (2025) báo cáo rằng ở đó LoRA có thể theo kịp huấn luyện toàn bộ. Lập luận của họ là mỗi lượt RL mang về rất ít thông tin, nên không cần nhiều tham số để hấp thụ.
:::

[[15 code]]
.title Che loss và kiểm tra điểm xuất phát của LoRA
.prompt Phần một: có loss của 7 token và mặt nạ (0 là câu hỏi, 1 là câu trả lời), hãy tính loss SFT và so với con số bạn nhận được khi quên mặt nạ.

Phần hai: với $B$ bằng 0, kiểm tra đầu ra có trùng mô hình gốc không, rồi đếm xem LoRA dùng bao nhiêu phần trăm tham số của ma trận $64\times64$ khi $r=4$.
.explain Loss đúng là $0{,}775$. Quên mặt nạ thì thành $1{,}3714$, vì ba token câu hỏi khó đoán hơn và kéo trung bình lên. LoRA với $B=0$ cho đầu ra y hệt mô hình gốc và chỉ dùng 12,5% số tham số. Ma trận càng lớn thì càng lợi: với $4096\times4096$ và $r=8$, tỉ lệ còn khoảng 0,4%.
[[/]]

[[16 anim]]
% scene=memstack id=anim-b-sft-2
[[/]]

## B4.5 | Vặn núm nào trước?

Mở một file cấu hình LoRA, bạn sẽ thấy khá nhiều tham số. Đây là những cái đáng để ý, và điều cần nhớ về mỗi cái:

- **Learning rate.** Nhiều công thức dùng mức cao hơn khi huấn luyện toàn bộ, nhưng không có hệ số nhân cố định kiểu "cứ nhân 10". Hãy dò theo dữ liệu, mô hình và số bước của bạn.
- **Gắn adapter vào đâu.** Chỉ gắn vào ma trận query và value, hay gắn vào mọi lớp tuyến tính, sẽ cho số tham số và sức chứa khác nhau. Gắn nhiều hơn không phải lúc nào cũng tốt hơn, hãy để tập kiểm định quyết định.
- **Hạng và hệ số tỉ lệ.** Ghi lại cả $r$, $\alpha/r$, cách khởi tạo và dropout. Hạng giới hạn *dạng* của cập nhật, không giới hạn độ lớn của nó.
- **Khi kết quả chưa đạt.** Đừng vội kết luận hạng quá thấp. Kiểm tra dữ liệu, nhãn, độ phủ và số bước trước, rồi so với huấn luyện toàn bộ về chất lượng, kỹ năng cũ và chi phí.

## B4.6 | Học ít hơn, quên ít hơn

Biderman và cộng sự so LoRA với huấn luyện toàn bộ trên các nhiệm vụ mã và toán. Trong thiết lập của họ, LoRA thường học nhiệm vụ mới kém hơn, đổi lại giữ được năng lực cũ tốt hơn. Đây là quan sát rất hữu ích khi chọn cách huấn luyện.

Dễ có cảm giác rằng điều đó hiển nhiên vì "hạng thấp thì thay đổi ít". Suy luận ấy sai. Một cập nhật $\Delta W=c\,uv^\top$, với $u$, $v$ là hai vector cố định, luôn có hạng 1, nhưng nó lớn tùy ý khi $|c|$ tăng. Kỹ năng cũ có còn hay không thì phải đo: chạy benchmark cũ, tính KL so với mô hình gốc, hoặc so trực tiếp các câu trả lời. Hạng, learning rate, số bước và lớp gắn adapter đều có thể làm kết quả đổi.

## B4.7 | Cùng cross-entropy, nhưng có thể là hai giai đoạn khác nhau

Giữa pretraining và SFT còn có một giai đoạn hay gọi là *mid-training*, và loss của nó cũng là cross-entropy. Nhìn công thức thì không phân biệt được, phải nhìn vào dữ liệu và token được chấm. Dữ liệu suy luận viết dưới dạng hội thoại chưa chắc là SFT, vì có thể mọi token đều bị chấm. Ngược lại, huấn luyện tiếp trên tài liệu chuyên ngành dạy được kiến thức nhưng chưa dạy cách làm theo yêu cầu. Và nếu bạn bắt đầu từ một mô hình đã biết trò chuyện, sau khi huấn luyện tiếp hãy kiểm tra xem nó còn trò chuyện tốt không.

[MT1](lesson:mt-stage-objectives) lập bảng so các giai đoạn. [MT3](lesson:mt-continuation-retention) giải thích vì sao LoRA, trộn dữ liệu cũ và phạt lệch khỏi mô hình gốc đều có cái giá riêng. [MT6](lesson:mt-evaluation) so bốn phiên bản, gồm mô hình gốc, chỉ mid-training, chỉ SFT và làm cả hai, để biết phần cải thiện đến từ đâu. Khi so như vậy, nhớ báo tổng chi phí tính toán của từng nhánh.

[[23 summary]]
.items
- SFT cho chat dạy mô hình từ các câu trả lời mẫu. Khuôn hội thoại, vị trí được chấm và phép dịch nhãn quyết định mô hình thật sự học gì.
- LoRA đóng băng trọng số gốc và học hai ma trận gầy, xuất phát đúng tại mô hình gốc vì $B=0$. Hạng, lớp gắn và learning rate nên chọn bằng tập kiểm định.
- Trong một số thiết lập đã đo, LoRA học ít hơn và quên ít hơn huấn luyện toàn bộ. Hạng thấp không tự bảo đảm điều đó, nên vẫn phải đo kỹ năng cũ.
[[/]]

[[24 reflist]]
[[/]]

## B4.8 | Hạng thấp mà cập nhật vẫn khổng lồ

Ta làm rõ nhận xét ở B4.6 bằng một con số. Lấy hai vector đơn vị $u,v$ và đặt $\Delta W=100\,uv^\top$. Ma trận này có hạng 1, nhưng độ lớn Frobenius của nó bằng 100. Thay 100 bằng một triệu, hạng vẫn là 1. LoRA quy định cập nhật được viết ra thế nào, còn nó lớn tới đâu và làm policy lệch bao nhiêu KL thì không bị chặn.

Một câu hỏi khác về cùng công thức: sao không khởi tạo cả $A$ và $B$ bằng 0 cho gọn? Thu nhỏ còn hai con số, $y=b\,a\,x$. Đạo hàm theo $b$ là $ax$, đạo hàm theo $a$ là $bx$: bên này nhận tín hiệu qua bên kia. Với ma trận cũng vậy, gradient theo $B$ có thừa số $A$, và gradient theo $A$ có thừa số $B$. Với $A\ne0$ và $B=0$, bước đầu chỉ $B$ nhận được gradient, nhưng thế là đủ để bắt đầu. Nếu cả hai bằng 0 thì cả hai gradient đều bằng 0, và adapter đứng yên mãi. Vậy "cập nhật ban đầu bằng 0" và "mọi thừa số bằng 0" là hai chuyện khác nhau.

## B4.9 | Xem thêm video của Nathan Lambert

Nếu bạn thích nghe giảng, hai video dưới đây đi cùng chủ đề. Trước khi bấm xem, hãy thử trả lời câu hỏi kèm theo. Xem xong, đối chiếu lại với công thức trong bài.

[[29 reflist]]
[[/]]

Video này nối SFT với mô hình phần thưởng và việc lọc câu trả lời. **Câu hỏi:** huấn luyện SFT trên các câu trả lời đã lọc khác một bước RL trực tuyến ở chỗ nào?

Tác giả có một đính chính cần biết khi xem. Với nhiều cặp sở thích, likelihood là *tích* các xác suất, tức là tổng các log-xác suất, chứ không phải tổng các xác suất. Bạn có thể nghe trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

[[32 reflist]]
[[/]]

Video thứ hai là phần đọc thêm về tính cách và hành vi của mô hình sau SFT. **Câu hỏi:** mô hình đổi cách nói chuyện thì có đủ để kết luận nó suy luận giỏi hơn không?

Khi sang phần học từ sở thích, bạn sẽ gặp một cái bẫy quen thuộc: loss SFT thường lấy trung bình theo token, còn DPO chuẩn lại cộng log-xác suất của cả câu. [DP3](lesson:dpo-contracts) giải thích vì sao không thay cái này bằng cái kia được, và vì sao phải ghi rõ $\beta$ cùng mô hình tham chiếu.

Còn nếu muốn đi sâu vào chính SFT, hãy học theo thứ tự [SF1](lesson:sft-objective) (loss và gradient), [SF2](lesson:sft-data) (dữ liệu chat), [SF3](lesson:sft-packing) (ghép chuỗi và chia trung bình), [SF4](lesson:sft-adapters) (LoRA, QLoRA và cách đánh giá).

## B4.10 | Hai cách che, hai con số khác nhau

Trở lại mặt nạ ở B4.2, lần này với con số. Lấy cuộc hội thoại tí hon gồm sáu token: `[BOS, user, u, assistant, a, EOS]`. Nếu chỉ chấm phần trả lời, ta chấm hai token `a` và `EOS`. Giả sử mô hình cho chúng xác suất $1/2$ và $1/4$. Loss trung bình là $(\ln2+\ln4)/2\approx1{,}040$ nat.

Giờ muốn loss trên cả chuỗi thì sao? Phải chấm thêm `user`, `u` và `assistant`, nên cần thêm ba log-xác suất nữa, và mẫu số cũng đổi. Lấy tổng của hai token cũ rồi chia cho 5 thì ra một con số chẳng có nghĩa gì. Chuyện nhỏ thôi, nhưng khi hai người báo hai loss khác nhau cho cùng một mô hình, đây thường là chỗ cần hỏi đầu tiên.

Dù `u` bị che, token `a` vẫn đọc `u`, nên gradient vẫn đi qua phần câu hỏi. Loss trên các câu trả lời giữ lại giúp bạn chẩn đoán quá trình học. Còn muốn biết mô hình làm trợ lý tốt không, bạn phải cho nó trả lời thật trên những prompt có khuôn mẫu khác lúc học. So LoRA với huấn luyện toàn bộ thì dùng cùng ngân sách và báo cả nhiệm vụ mới lẫn kỹ năng cũ. [SF2](lesson:sft-data) và [SF3](lesson:sft-packing) sẽ cụ thể hóa cách đánh dấu từng đoạn và ranh giới giữa các ví dụ.

[[39 quiz]]
.qs
Q: Theo Biderman và cộng sự, so với huấn luyện toàn bộ, LoRA thường cho kết quả thế nào?
A) Học việc mới tốt hơn, nhưng quên kỹ năng cũ nhiều hơn
*B) Học việc mới kém hơn, nhưng giữ kỹ năng cũ tốt hơn
C) Học việc mới tốt hơn, và giữ kỹ năng cũ cũng tốt hơn
D) Học việc mới ngang nhau, nhưng quên kỹ năng cũ nhiều hơn
>A) Cả hai vế đều ngược với kết quả đo. LoRA chỉ sửa qua hai ma trận gầy, và trong thí nghiệm của họ nó thua ở việc mới, thắng ở phần giữ kỹ năng.
>C) Được cả hai thì ai cũng dùng LoRA. Bài báo cho thấy một sự đánh đổi: phần học việc mới của LoRA thường kém hơn.
>D) Chiều quên bị đảo. Trong các phép đo của họ, huấn luyện toàn bộ mới là bên quên nhiều hơn.
E: Đây là quan sát trên các nhiệm vụ mã và toán của họ: học ít hơn, quên ít hơn. Đừng giải thích nó bằng "hạng thấp thì thay đổi ít", vì một cập nhật hạng 1 vẫn có thể lớn tùy ý. Bạn vẫn cần đo kỹ năng cũ trên mô hình của mình.
S: B4.6

Q: Bạn che loss ở phần người dùng và chỉ chấm câu trả lời. Phần câu hỏi còn ảnh hưởng tới việc học không?
A) Không, vì token bị che cũng bị bỏ khỏi đầu vào
*B) Có, vì câu trả lời đọc câu hỏi qua attention
C) Có, vì mô hình vẫn bị chấm khi đoán câu hỏi
D) Không, vì gradient dừng lại ở các token bị che
>A) Che loss không xóa token khỏi đầu vào. Nếu xóa thật, mô hình sẽ phải trả lời một câu hỏi nó chưa từng đọc.
>C) Mặt nạ bỏ đúng phần chấm này đi. Câu hỏi có ảnh hưởng, nhưng qua lối khác: câu trả lời phải đọc nó.
>D) Mặt nạ chỉ nhân vào loss, nó không chặn đường đi ngược. Gradient từ câu trả lời vẫn theo attention về tới câu hỏi.
E: Che loss chỉ có nghĩa là không chấm điểm ở những vị trí ấy, để mô hình học cách trả lời thay vì học cách viết câu hỏi. Câu hỏi vẫn nằm trong đầu vào, và gradient từ câu trả lời vẫn chảy ngược về các biểu diễn của nó.
S: B4.2

Q: Vì sao $B$ trong LoRA được khởi tạo bằng 0, còn $A$ thì ngẫu nhiên?
A) Để hạng của cập nhật không vượt quá $r$ khi học
*B) Để mô hình xuất phát đúng tại mô hình gốc
C) Để $B$ được đóng băng và chỉ $A$ được học
D) Để hai ma trận nhận gradient bằng nhau ở bước đầu
>A) Hạng bị chặn vì $B$ chỉ có $r$ cột và $A$ chỉ có $r$ hàng. Khởi tạo $B$ bằng số nào thì điều đó vẫn đúng.
>C) Cả $A$ và $B$ đều được học, thứ bị đóng băng là $W_0$. Nếu giữ $B$ bằng 0 mãi thì $BA=0$ và mô hình không đổi được gì.
>D) Bước đầu hai bên nhận rất khác nhau: gradient theo $A$ có thừa số $B=0$ nên bằng 0, chỉ $B$ được cập nhật.
E: $BA=0$ nên đầu ra ban đầu đúng bằng $W_0x$. Vì $A$ khác 0, $B$ vẫn nhận được gradient ngay bước đầu, còn $A$ thì phải chờ $B$ khác 0. Hạng bị chặn bởi $r$ là do hình dạng của hai ma trận, khởi tạo thế nào cũng vậy.
S: B4.4

Q: LIMA dùng khoảng 1.000 ví dụ chọn rất kỹ và thu được kết quả đáng chú ý. Các tác giả nêu giả thuyết gì từ đó?
A) Kiến thức chủ yếu đến từ SFT, pretraining dạy ngữ pháp
*B) Kiến thức đến từ pretraining, SFT chủ yếu dạy cách trình bày
C) Pretraining đã dạy đủ cách trò chuyện, nên bỏ được SFT
D) Ví dụ càng ít thì càng tốt, vì mô hình ít quên kiến thức cũ
>A) Giả thuyết đi chiều ngược lại. Một nghìn ví dụ quá ít để dạy kiến thức, nên kiến thức phải có sẵn từ pretraining.
>C) Nếu vậy thì họ đã chẳng cần 1.000 ví dụ ấy. Mô hình gốc biết nhiều nhưng hay viết tiếp câu hỏi thay vì trả lời.
>D) Bài báo nhấn vào chất lượng và sự đa dạng của ví dụ. Dùng ít mà vẫn tốt khác với càng ít càng tốt.
E: Đó là giả thuyết *superficial alignment*, rút ra từ một thiết lập cụ thể. Nó gợi ý ưu tiên chất lượng và sự đa dạng của dữ liệu. Nó không nói càng ít ví dụ càng tốt, cũng không bảo đảm 1.000 ví dụ đủ cho mọi mô hình và mọi việc.
S: B4.3
[[/]]
