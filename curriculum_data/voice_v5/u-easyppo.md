@lesson u-easyppo | U15 | EasyPPO: ổn định critic bằng lọc chỉ-actor và chuẩn hoá nhiễu
@sig meaning.h3.ol.anim.conceptlab.h3.p.mathdeep.p.h3.p.mathdeep.p.h3.p.anim.h3.ul.h3.ul.h3.code.summary.reflist.quiz
@title
EasyPPO: vì sao critic hay hỏng và cách giữ nó đứng vững
@short
EasyPPO: giữ critic ổn định
@lede
Một mẹo rất phổ biến là bỏ đi những câu trả lời bị cắt ngang vì quá dài. Nghe vô hại, vậy mà nó có thể khiến mô hình ngày càng viết dài và ngày càng bị cắt. EasyPPO (UC Berkeley và Princeton, 9/2026) giải thích chuyện này bằng vài dòng toán, rồi sửa bằng vài dòng mã.
@studio
- Một bạn nói: "Rollout bị cắt cụt là dữ liệu bẩn, bỏ khỏi cả actor lẫn critic cho sạch." Bạn sẽ giải thích thế nào để bạn ấy thấy policy khi đó đang tối ưu một thứ khác?
- Bắt đầu từ $\mathbb{E}[R\mid s,C]$ viết thành một phân số, tự suy ra gradient khi lọc cả hai phía. Sau đó thay baseline bằng $V_{\text{full}}$ và tìm xem số hạng khuyến khích hoàn thành từ đâu hiện ra.
- Nhóm bạn có một bài toán mà reward là tốc độ chạy của chương trình, dao động rất mạnh ở vài prompt. Hãy đề xuất trọng số cho từng prompt, chọn mức sàn, dự đoán điều gì sẽ đổi trong đường học của critic, và nêu kết quả nào sẽ khiến bạn bỏ dự đoán đó.
@body

[[0 meaning]]
.why Nhiều bài báo đưa ra một mẹo rồi khoe điểm số. EasyPPO đi thêm một bước: nó **chứng minh** vì sao một thủ thuật quen thuộc, bỏ rollout bị cắt cụt ("overlong filtering" của DAPO), có thể làm hỏng PPO một cách có hệ thống. Học bài này, bạn tập đọc một đẳng thức đạo hàm, kiểm tra nó bằng sai phân hữu hạn, rồi dùng nó để đoán trước một hiện tượng lạ: tỉ lệ bị cắt tăng trong khi reward của các câu hoàn thành cũng tăng. Phần về nhiễu là một ví dụ gọn về cách tách độ lớn của gradient thành hai phần để chọn trọng số.
.learn
- Giải thích vì sao bỏ rollout bị cắt cụt ở cả actor lẫn critic khiến policy chỉ còn tối ưu reward của những câu đã hoàn thành.
- Kiểm tra đẳng thức đạo hàm bằng số, và chỉ ra số hạng khuyến khích hoàn thành còn lại khi chỉ lọc ở actor.
- Tách độ lớn gradient của critic thành sai số dự đoán cộng nhiễu của return, rồi suy ra trọng số $1/\sigma$.
- Nói được vì sao chia critic thành mini-batch nhỏ kèm cắt gradient sẽ hạn chế điểm ngoại lệ, và cái giá phải trả.
.pre U14 (những lỗi cài đặt làm critic hỏng), U8 (critic và chỉ số EV), F3 (score và baseline), PB2 (kỳ vọng có điều kiện và cách tách phương sai), OP3 (cắt gradient).
.next U16 (cho critic đã đáng tin thay luôn reward cuối), U19 (gom các công thức critic lại và chạy thử trên GPU).
[[/]]

Ở [U14](lesson:u-bpco) bạn đã thấy huấn luyện một critic cho LLM cần cẩn thận ở nhiều chỗ. Bài này hỏi một câu hẹp hơn: khi critic đột nhiên hỏng giữa chừng, chuyện gì đã xảy ra bên trong?

## U15.1 | Hai cách một critic đi chệch

Nhóm tác giả lần ra hai cơ chế. Cả hai đều bắt đầu từ một chi tiết trông rất bình thường.

1. **Bỏ rollout bị cắt cụt làm đổi mục tiêu.** Khi một câu trả lời chạm giới hạn độ dài, nó bị cắt ngang và reward của nó chấm trên một bài làm dở dang. Reward ấy nhiễu, nên người ta loại nó khỏi phần cập nhật policy. DAPO làm vậy, Nemotron-Cascade cũng làm vậy để khỏi phạt oan những suy luận chưa xong. Rắc rối nảy sinh trong PPO, khi ta tiện tay loại nó khỏi dữ liệu của critic luôn: từ lúc đó critic học một đại lượng khác.
2. **Mỗi prompt nhiễu một kiểu.** Có prompt mà policy làm mười lần được gần như mười điểm giống nhau. Có prompt điểm nhảy lung tung, nhất là khi reward liên tục như tốc độ của một chương trình. Critic muốn đoán điểm trung bình nhưng chỉ được nhìn từng mẫu nhiễu, nên trong một batch hữu hạn, vài prompt ồn ào có thể lấn át tất cả các prompt còn lại.

[[3 anim]]
% scene=norm id=anim-u-easyppo-1
.lens Hình này lấy từ LayerNorm, nhưng hãy chú ý đúng một thao tác: chia cho độ lệch chuẩn thì độ lớn chung biến mất. Mục U15.3 dùng lại thao tác ấy cho từng prompt.
[[/]]

[[4 conceptlab]]
% model=td id=u-easyppo-lab-1
.lens "Ván kết thúc thật" và "hết giờ" cho hai mục tiêu khác nhau dù trạng thái kế tiếp giống hệt. Đổi qua lại hai lựa chọn để thấy một rollout bị cắt không nên được coi như một rollout đã xong.
[[/]]

## U15.2 | Bỏ câu bị cắt ở cả hai phía thì policy đang tối ưu cái gì?

Cố định một prompt $s$. Gọi $C$ là sự kiện "rollout hoàn thành, không bị cắt cụt", và $P_\theta(C\mid s)>0$ là xác suất của nó. Critic vốn học $\mathbb{E}[R\mid s]$, tức reward trung bình trên mọi rollout. Nếu ta chỉ cho nó xem các rollout hoàn thành, nó sẽ học $\mathbb{E}[R\mid s,C]$, reward trung bình **trong số những câu đã xong**.

Giả sử critic học giỏi đến mức chính xác, $V_{\text{filt}}=\mathbb{E}[R\mid s,C]$. Actor cũng chỉ dùng các rollout hoàn thành và lấy $V_{\text{filt}}$ làm baseline. Vậy bản cập nhật của actor là gradient của đại lượng nào? Câu trả lời hóa ra viết được chính xác:

[[7 mathdeep]]
% công thức (giữ nguyên): \nabla_\theta\,\mathbb{E}[R\mid s,C]=\mathbb{E}\big[(R-V_{\text{filt}})\,\nabla_\theta\log\pi_\theta(\tau\mid s)\;\big|\;s,C\big],\qquad V_{\text{filt}}=\mathbb{E}[R\mid s,C]
.name Lọc cả hai phía là leo theo reward của riêng những câu hoàn thành
.read
- \mathbb{E}[R\mid s,C] :: Reward kỳ vọng, chỉ tính trên các rollout hoàn thành.
- (R-V_{\text{filt}}) :: Advantage, với baseline là chính critic đã lọc.
- \nabla_\theta\log P_\theta(C\mid s)=\mathbb{E}[\nabla\log\pi\mid C] :: Hướng làm tăng xác suất hoàn thành, viết bằng hàm score. Ta cần nó để rút gọn khi đạo hàm một phân số.
.whole Vế phải là bản cập nhật của actor khi lọc cả hai phía. Vế trái là hướng leo lên reward trung bình của các câu đã xong. Hai vế bằng nhau, nên trong bản cập nhật không còn gì thưởng cho việc hoàn thành: policy chỉ được khuyến khích làm tốt hơn *trong số* các câu đã xong.
.intuition Giống một trường chỉ tính điểm trung bình của những học sinh nộp bài. Điểm trung bình có thể đẹp dần lên trong khi số người nộp bài giảm dần. Thí nghiệm của bài báo cho thấy đúng dáng ấy: reward của các rollout hoàn thành tăng, tỉ lệ bị cắt tiến về 1, còn reward tổng thể vẫn thấp.
.origin Phương trình (3)–(4) và Phụ lục B.2 của bài báo (Zhou, Mang, Mao và cộng sự). Khi chỉ lọc ở actor, critic giữ $V_{\text{full}}=\mathbb{E}[R]$ và gradient trở thành $\nabla\mathbb{E}[R\mid C]+(V_{\text{filt}}-V_{\text{full}})\nabla\log P(C)$. Số hạng thứ hai đẩy policy về phía hoàn thành, miễn là câu hoàn thành có reward kỳ vọng cao hơn mức chung.
[[/]]

Bạn có thể tự dẫn ra đẳng thức này. Viết $\mathbb{E}[R\mid s,C]=N/P$, với $N=\sum_{\tau\in C}\pi_\theta(\tau\mid s)R$ và $P=P_\theta(C\mid s)$, rồi đạo hàm phân số:

$$\nabla\frac{N}{P}=\frac{\nabla N}{P}-\frac{N}{P}\cdot\frac{\nabla P}{P}$$

Nhờ $\nabla\pi=\pi\,\nabla\log\pi$, số hạng đầu là $\mathbb{E}[R\,\nabla\log\pi\mid C]$. Ở số hạng sau, $N/P$ là $V_{\text{filt}}$, còn $\nabla P/P$ là $\mathbb{E}[\nabla\log\pi\mid C]$. Trừ hai phần cho nhau là ra vế phải của đẳng thức.

:::slow Hai cách viết, cách nào thắng?
Policy chọn giữa hai lối. Viết ngắn: lần nào cũng xong, đúng một nửa. Viết dài: chỉ $20\%$ số lần kịp xong, nhưng xong thì đúng $90\%$. Câu bị cắt được 0 điểm.

Tính trên mọi rollout, viết ngắn được $0{,}5$, viết dài được $0{,}2\times0{,}9=0{,}18$. Tính riêng các câu đã xong, hai con số là $0{,}5$ và $0{,}9$. Lọc cả hai phía là chỉ nhìn cặp số sau, nên policy dồn về viết dài, dù cứ năm câu thì bốn câu bị cắt.
:::

Cách sửa là **chỉ lọc ở actor**, còn critic vẫn xem mọi rollout. Mục tiêu của critic lại là $V_{\text{full}}=\mathbb{E}[R\mid s]$. So với lúc trước, advantage của mỗi câu hoàn thành thay đổi đúng một lượng cố định:

$$R-V_{\text{full}}=(R-V_{\text{filt}})+(V_{\text{filt}}-V_{\text{full}})$$

Câu bị cắt thường kéo $V_{\text{full}}$ xuống dưới $V_{\text{filt}}$, nên lượng cộng thêm ấy dương. Nhân nó với score rồi lấy trung bình trên các câu đã xong, ta được một lực đẩy theo hướng $\nabla\log P(C\mid s)$. Nói bằng lời: câu nào viết xong cũng được khen thêm một chút, và chính phần thêm này giữ policy ở lại với những câu viết xong.

Bài báo cũng nói rõ hai điểm chưa trọn vẹn. Thứ nhất, lọc ở actor vẫn làm gradient lệch so với khi không lọc gì; độ lệch bị chặn bởi $2\Gamma\,P(C^{c})$, trong đó $\Gamma$ là chặn trên cho chuẩn của mỗi đóng góp, và nó biến mất khi xác suất bị cắt về 0. Thứ hai, trả lại dữ liệu cho critic thôi chưa đủ: trong thí nghiệm FrontierCS vẫn có một đợt tăng tỉ lệ bị cắt quanh bước 160. Phải còn một nguyên nhân nữa.

:::far Bỏ dữ liệu là đổi câu hỏi
Bạn đã gặp cái bẫy này dưới hai bộ áo khác. Ở [VR5](lesson:vr-systems), bỏ câu bị cắt khỏi mẫu số thì độ chính xác trông cao hơn. Ở [TM2](lesson:tm-selection-bias), lọc token làm trung bình ta đo thành trung bình của một nhóm khác. [AG7](lesson:ag-async) sẽ gặp lại nó khi hủy những rollout quá chậm. Lần nào phần bị bỏ cũng dính với chính điều ta muốn đo. Điểm mới ở bài này: khi mô hình *học* trên phần còn lại, nó tự làm phần bị bỏ phình ra.
:::

## U15.3 | Prompt ồn ào nhất đang cầm lái critic

Để tìm nguyên nhân thứ hai, ta nhìn vào gradient của critic. Lấy lớp cuối là một hàm tuyến tính, $V_\phi(s)=W^{\top}h_\phi(s)$, với $h_\phi(s)$ là vector đặc trưng của prompt. Critic nhận một return mẫu $R$ và loss $\tfrac12(V_\phi(s)-R)^2$. Đạo hàm theo $W$ là $(V_\phi(s)-R)\,h_\phi(s)$.

Tách $V_\phi(s)-R$ thành hai phần: critic đoán lệch bao nhiêu so với trung bình thật, và mẫu này lệch bao nhiêu so với trung bình thật. Phần thứ hai có trung bình bằng 0, nên khi bình phương rồi lấy kỳ vọng, tích chéo biến mất. PB2.3 dùng đúng phép tách này để chỉ ra trung bình nhóm là lời đoán tốt nhất: đoán giỏi tới đâu cũng còn phần nhiễu không ai xóa được. Ở đây ta nhìn phần nhiễu ấy hiện ra trong gradient:

[[11 mathdeep]]
% công thức (giữ nguyên): \mathbb{E}\big[\lVert\nabla_W\mathcal{L}_V\rVert_2^2\mid s\big]=\lVert h_\phi(s)\rVert_2^2\Big[\underbrace{\big(V_\phi(s)-\mathbb{E}[R\mid s]\big)^2}_{\text{sai số dự đoán}}+\underbrace{\operatorname{Var}(R\mid s)}_{\text{nhiễu return}}\Big]
.name Độ lớn gradient của critic gồm sai số dự đoán và nhiễu của return
.read
- \lVert h_\phi(s)\rVert^2 :: Độ lớn vector đặc trưng, nhân chung cho cả hai phần.
- (V_\phi-\mathbb{E}[R])^2 :: Critic còn đoán sai bao nhiêu. Phần này nhỏ dần khi critic học tốt.
- \operatorname{Var}(R\mid s) :: Nhiễu của return. Nó không làm đổi đáp án đúng $\mathbb{E}[R\mid s]$, nhưng vẫn làm gradient to ra.
.whole Lúc đầu critic đoán sai nhiều nên phần thứ nhất lớn. Khi critic đã khá, phần thứ nhất co lại, còn phần nhiễu đứng nguyên. Từ đó prompt nào có return dao động mạnh sẽ tạo gradient to hơn và chi phối batch, dù ở đó chẳng còn gì mới để học.
.intuition Cách chữa là chia loss của mỗi prompt cho độ lệch chuẩn của return, tức dùng trọng số $w(s)=1/\sqrt{\operatorname{Var}(R\mid s)}$. Chia cho độ lệch chuẩn là đủ, vì loss nhân $w$ thì gradient nhân $w$, còn gradient bình phương nhân $w^2$, tức chia cho đúng phương sai. Khi ấy biểu thức trở thành $\lVert h\rVert^2[\text{sai số chuẩn hóa}^2+1]$: phần nhiễu bằng 1 với mọi prompt, không ai to tiếng hơn ai. Nếu critic tự do đoán riêng từng trạng thái, trọng số dương chỉ phụ thuộc trạng thái không làm đổi đáp án tối ưu $\mathbb{E}[R\mid s]$. Critic thật dùng chung tham số cho mọi prompt, trọng số lại được ước lượng từ chính các return đang học, nên nghiệm xấp xỉ và độ lệch có thể đổi đôi chút.
.origin Phương trình (5)–(6) và Phụ lục B.1 của bài báo. Trên thực tế, độ lệch chuẩn được ước lượng từ nhóm rollout của cùng prompt.
[[/]]

Khi viết thành mã, bạn sẽ vấp ngay một tình huống: cả nhóm rollout đều đúng, độ lệch chuẩn bằng 0, và trọng số thành vô hạn. Vì vậy bài báo đặt một mức **sàn** $\varepsilon$ cho độ lệch chuẩn, rồi chia lại để trọng số trung bình trên batch bằng 1:

$$w(s)=\frac{|\mathcal{B}|/\max\{\hat\sigma(s),\varepsilon\}}{\sum_{s'\in\mathcal{B}}1/\max\{\hat\sigma(s'),\varepsilon\}}$$

Nên chọn sàn bằng bao nhiêu? Với reward rời rạc có biên độ $\Delta$ và nhóm $n$ rollout, bài báo đề xuất $\varepsilon=\Delta/(2\sqrt{n})$. Con số này có lý do. Nhóm "ít nhiễu nhất mà vẫn còn nhiễu" là nhóm có một rollout điểm tối đa và $n-1$ rollout điểm tối thiểu; độ lệch chuẩn của nó là $\Delta\sqrt{n-1}/n$, xấp xỉ $\Delta/\sqrt n$. Sàn bằng một nửa giá trị đó, nên nhóm đồng nhất nhận trọng số khoảng gấp đôi nhóm kia: được ưu tiên, nhưng có chừng mực.

Các giá trị được dùng là $0{,}25$ cho AIME ($\Delta=2$, $n=16$), $0{,}125$ cho Search-R1 ($\Delta=1$, $n=16$), và $0{,}075$ cho FrontierCS, giữ lại từ thí nghiệm đầu tiên. Tác giả thừa nhận rằng dùng cùng một nhóm rollout để vừa ước lượng trọng số vừa huấn luyện critic có thể gây lệch, dù trong thực tế nó chạy tốt. Hướng họ gợi ý cho sau này là đo trước độ nhiễu offline rồi cập nhật dần khi huấn luyện.

## U15.4 | Nhốt một điểm ngoại lệ vào góc nhỏ

Chuẩn hóa lo phần nhiễu thường ngày. Còn một rollout có return kỳ quặc hẳn thì sao? Cách phòng thân quen thuộc là cắt gradient: chuẩn (độ dài của vector) vượt quá $c$ thì co về $c$. Nhưng nếu cắt một lần trên cả batch, chỉ một điểm ngoại lệ đủ to cũng quyết định hướng đi của toàn bộ bản cập nhật, vì cắt chỉ co độ dài chứ không sửa hướng.

[OP3](lesson:opt-training-step) đã cho thấy cắt rồi gộp khác gộp rồi cắt. Ở đó sự khác nhau ấy là một lỗi cần tránh, còn ở đây nó là chủ ý. Ta chia batch $B$ rollout thành $M=B/m$ mini-batch cỡ $m$, mỗi mini-batch tự tính gradient, tự cắt, rồi lấy trung bình. Điểm ngoại lệ giờ chỉ nằm trong một mini-batch. Vector của mini-batch ấy có chuẩn tối đa $c$, nên dù bị bẻ ngược hướng hoàn toàn, từ dài $c$ về phía này sang dài $c$ về phía kia, nó cũng chỉ đổi đi $2c$. Chia cho $M$, ảnh hưởng lên trung bình không vượt quá $\frac{2c}{M}=\frac{2cm}{B}$, tức là tỉ lệ với $m$.

Chia thật nhỏ thì lại vướng chỗ khác, vì mini-batch nhỏ trung bình bớt được ít nhiễu hơn: nhiễu của mỗi mini-batch là $\operatorname{tr}(\Sigma)/m$, tỉ lệ với $1/m$. Một bên muốn $m$ nhỏ, một bên muốn $m$ lớn. EasyPPO chọn mức vừa phải $M=4$: mỗi mini-batch 128 rollout ở FrontierCS và AIME, 256 ở Search-R1.

Phân tích trên (Phụ lục B.4) là bản lý tưởng hóa, coi mọi mini-batch được tính ở cùng một bộ tham số. Khi huấn luyện thật, mỗi mini-batch là một bước optimizer riêng. Gọi số mini-batch này là $K$; learning rate của critic được chỉnh theo $1/\sqrt{K}$ khi $K$ đổi. Trong thực nghiệm, số bước cần để critic lần đầu đạt $\mathrm{EV}\ge 0$ (nghĩa là đoán không tệ hơn việc luôn đoán trung bình) giảm gần như tuyến tính theo $\log K$, còn $K=4$ và $K=8$ đạt EV cao hơn về sau. Đó là lý do dừng ở mức vừa phải.

[[15 anim]]
% scene=gae id=anim-u-easyppo-2
.lens Critic ổn định để làm gì? Mỗi "bất ngờ" trong hình được tính từ giá trị critic đoán, nên critic lệch thì advantage lệch theo.
[[/]]

## U15.5 | Thử trên ba nhiệm vụ

Hai cách sửa đã có lý lẽ. Giờ xem chúng làm được gì trên ba bài toán khá khác nhau.

- **Ba nhiệm vụ.** Lập trình với reward liên tục (FrontierCS, huấn luyện trên 200 bài do FrontierSmith sinh, mô hình Qwen3.5-9B). Toán với reward đúng/sai (DAPO-Math-17K, kiểm định trên AIME24, Qwen3.5-9B-Base). Tìm kiếm nhiều lượt (Search-R1, Qwen3.5-9B-Base).
- **Các đối thủ.** PPO của verl, PPO cộng lọc chỉ ở actor, HL-Gauss PPO (critic dạng phân loại) và VAPO (bỏ loss ngôn ngữ phụ trên mẫu dương).
- **Điểm kiểm định tốt nhất, thang 0–100, từ PPO sang EasyPPO.** FrontierCS từ 12,90 lên 14,82. AIME24 từ 64,06 lên 65,52. Search-R1 từ 39,48 lên 43,22. Mức tăng là 1,92, 1,46 và 3,74 điểm, ứng với 14,89%, 2,28% và 9,47% so với PPO.
- **Có sụp hay không.** Mọi đối thủ đều sụp ở ít nhất một thiết lập. EasyPPO không sụp ở lần chạy nào được báo cáo. Khi đổi seed (chỉ thử trên FrontierCS), cả 3 lần chạy EasyPPO đều đứng vững, còn PPO cộng lọc chỉ ở actor sụp 2 trong 3 lần.
- **Bỏ chuẩn hóa nhiễu thì sao.** Với một mini-batch, điểm giảm rồi hồi phục. Với bốn mini-batch, nó sụp và nằm luôn. Có chuẩn hóa thì cả hai cấu hình đều giữ được lợi ích, nên hai cách sửa cần đi cùng nhau.
- **Tin tới đâu.** Trong Hình 4, mỗi phương pháp ở mỗi nhiệm vụ chỉ có **một** lần chạy, dài 200–300 bước, hoàn toàn đồng bộ và on-policy. Chênh lệch 1,46 điểm trên AIME24 vì thế nên đọc dè dặt hơn chuyện sụp hay không sụp.

## U15.6 | Bảng thuật ngữ

- **Overlong filtering:** bỏ khỏi phần cập nhật những rollout bị cắt vì chạm giới hạn độ dài.
- **Truncated rollout (rollout bị cắt cụt):** rollout chưa tự kết thúc thì đã hết độ dài cho phép.
- **Joint filtering (lọc cả hai phía):** bỏ rollout bị cắt ở cả actor lẫn critic.
- **Actor-only filtering (lọc chỉ ở actor):** actor bỏ rollout bị cắt, critic vẫn học từ tất cả.
- **Return noise, $\operatorname{Var}(R\mid s)$:** return dao động quanh trung bình bao nhiêu khi chạy lại cùng một prompt.
- **Noise-normalized critic regression:** huấn luyện critic với loss của mỗi prompt được chia cho độ lệch chuẩn return của nhóm.
- **Std floor, $\varepsilon$:** mức sàn cho độ lệch chuẩn, để trọng số không vô hạn.
- **Critic mini-batch:** chia dữ liệu của critic thành $K$ phần, mỗi phần là một bước tối ưu có cắt gradient.
- **Gradient clipping (cắt gradient):** khi chuẩn của gradient vượt $c$ thì thu nó về đúng $c$.
- **HL-Gauss:** critic đoán bằng cách phân loại vào các khoảng giá trị, với nhãn được làm mượt theo hình chuông Gauss.

## U15.7 | Tự kiểm tra từng đẳng thức bằng số

Bài này có mấy đẳng thức đáng ngờ theo nghĩa tốt: chúng gọn tới mức bạn nên tự kiểm tra. Đoạn mã sau dựng một policy chỉ có một tham số $\theta$, đọc là "độ dài suy nghĩ". Nghĩ càng lâu thì càng dễ bị cắt, nhưng nếu kịp xong thì càng dễ đúng.

[[21 code]]
.title Lọc kiểu nào thì policy đi về đâu?
.prompt Policy có xác suất hoàn thành $P(C)=\sigma(3-\theta)$ và xác suất đúng khi đã hoàn thành $P(\text{đúng}\mid C)=\sigma(\theta-1)$. Trước khi chạy, hãy đoán $\theta$ sẽ dừng ở đâu theo ba quy tắc: không lọc, lọc cả hai phía, lọc chỉ ở actor.

- Kiểm tra đẳng thức (4) và (B.16) bằng sai phân hữu hạn, rồi leo đồi theo ba quy tắc.
- Mô phỏng độ lớn gradient của critic, so với công thức, rồi xem trọng số $1/\sigma$ làm gì.
- Tính sàn $\varepsilon=\Delta/(2\sqrt n)$ cho ba thiết lập.
- Thả một điểm ngoại lệ vào batch và đo nó kéo gradient trung bình đi bao xa khi chia thành $M$ mini-batch.
.explain **Đẳng thức.** Tại $\theta=0{,}4$, $\nabla\mathbb{E}[R\mid C]$ tính bằng sai phân là $0{,}228784$, trùng với $\mathbb{E}[(R-V_{\text{filt}})\cdot\text{score}\mid C]$ ở đẳng thức (4). Thay baseline bằng $V_{\text{full}}$ được $0{,}227090$, trùng với $\nabla\mathbb{E}[R\mid C]+(V_{\text{filt}}-V_{\text{full}})\nabla\log P(C)$ ở (B.16).

**Leo đồi.** Không lọc: dừng ở $\theta=2{,}00$, $P(C)=0{,}731$, $\mathbb{E}[R]=0{,}534$. Lọc cả hai phía: sau 400 bước $\theta$ đã lên $6{,}23$ và vẫn đang tăng; $P(C)$ rơi còn $0{,}038$, $\mathbb{E}[R\mid C]$ đẹp tới $0{,}995$ mà $\mathbb{E}[R]$ chỉ còn $0{,}038$. Lọc chỉ ở actor: dừng ở $\theta=2{,}62$, $P(C)=0{,}594$, $\mathbb{E}[R]=0{,}496$, lệch một chút so với tối ưu nhưng không trôi đi. Đây là một ví dụ nhỏ tự đặt để thấy cơ chế, không phải thí nghiệm của bài báo.

**Nhiễu và sàn.** Với $\sigma=0{,}5$, mô phỏng cho $0{,}31473$, công thức cho $0{,}31562$. Sau khi nhân trọng số $1/\sigma$, độ lớn là $\lVert h\rVert^2(\text{sai số chuẩn hóa}^2+1)$ với mọi $\sigma$. Sàn là $0{,}2500$ (AIME), $0{,}1250$ (Search-R1), hai số này khớp phụ lục A.4, và $0{,}1768$ cho nhóm 8 rollout. Với $n=16$, nhóm đồng nhất nặng gấp $1{,}94$ lần nhóm tham chiếu, đúng là khoảng gấp đôi.

**Điểm ngoại lệ.** Gradient trung bình bị kéo đi $0{,}2199$, $0{,}1534$, $0{,}0876$, $0{,}0400$ và $0{,}0070$ khi $M$ lần lượt là 1, 2, 4, 8 và 16, luôn nằm dưới chặn $2c/M$.
[[/]]

[[22 summary]]
.items
- Bỏ rollout bị cắt ở cả actor lẫn critic thì policy chỉ còn tối ưu $\mathbb{E}[R\mid C]$, vì $\nabla\mathbb{E}[R\mid C]=\mathbb{E}[(R-V_{\text{filt}})\nabla\log\pi\mid C]$. Không còn gì nhắc nó phải viết cho xong.
- Chỉ lọc ở actor thì critic vẫn học $\mathbb{E}[R]$, và số hạng $(V_{\text{filt}}-V_{\text{full}})\nabla\log P(C)$ kéo policy về phía hoàn thành. Cách này còn lệch nhẹ và một mình nó chưa đủ ổn định.
- Độ lớn gradient của critic là $\lVert h\rVert^2[(\text{sai số dự đoán})^2+\operatorname{Var}(R\mid s)]$. Trọng số $1/\sigma$ với sàn $\varepsilon=\Delta/(2\sqrt n)$ làm phần nhiễu ngang nhau giữa các prompt.
- Chia critic thành mini-batch nhỏ có cắt gradient chặn ảnh hưởng của một điểm ngoại lệ ở mức $2c/M$, đổi lại mỗi bước nhiễu hơn. EasyPPO chọn $M=4$.
- EasyPPO không sụp trong các lần chạy được báo cáo và hơn PPO từ 1,46 đến 3,74 điểm, nhưng mỗi cấu hình trong so sánh chính chỉ chạy một lần và mọi thí nghiệm đều đồng bộ.
[[/]]

[[23 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[24 quiz]]
.qs
Q: Bạn bỏ rollout bị cắt cụt ở cả actor lẫn critic. Policy thật ra đang tối ưu đại lượng nào?
A) $\mathbb{E}[R]$, reward trung bình trên mọi rollout
*B) $\mathbb{E}[R\mid C]$, reward trung bình của riêng các rollout hoàn thành
C) $P(C)$, xác suất viết xong trước khi bị cắt
D) $\mathbb{E}[R]$ trừ đi một khoản phạt cho mỗi câu bị cắt
E: Theo đẳng thức (4), bản cập nhật đúng bằng $\nabla\mathbb{E}[R\mid C]$, nên không có gì khuyến khích tránh bị cắt. Trong ví dụ bằng mã, $P(C)$ rơi còn $0{,}038$ trong khi $\mathbb{E}[R\mid C]$ lên tới $0{,}995$.

Q: Critic đã đoán khá tốt. Vì sao lúc này prompt có return nhiễu lại lấn át bản cập nhật?
A) Vì nhiễu làm đổi giá trị mà critic cần đoán
*B) Vì sai số dự đoán đã nhỏ, phần $\operatorname{Var}(R\mid s)$ trong độ lớn gradient trở thành phần chính
C) Vì prompt nhiễu luôn có vector đặc trưng lớn hơn hẳn các prompt khác
D) Vì learning rate của critic tự tăng khi nó học tốt
E: Độ lớn gradient là $\lVert h\rVert^2$ nhân với tổng của sai số bình phương và $\operatorname{Var}(R\mid s)$. Nhiễu không dời đáp án đúng, nhưng nó không nhỏ đi theo thời gian như sai số.

Q: Sàn $\varepsilon=\Delta/(2\sqrt n)$ sinh ra để làm gì?
*A) Giữ trọng số hữu hạn khi cả nhóm cùng điểm, và cho nhóm đó nặng khoảng gấp đôi nhóm tham chiếu
B) Buộc mọi nhóm nhận trọng số như nhau, dù nhiễu nhiều hay ít
C) Loại các nhóm có mọi reward bằng nhau ra khỏi batch của critic
D) Giữ advantage của actor nằm trong khoảng cho phép
E: Nhóm cùng điểm có độ lệch chuẩn 0, chia cho nó sẽ ra vô hạn. Với $n=16$, sàn là $0{,}25$ khi $\Delta=2$ (AIME) và $0{,}125$ khi $\Delta=1$ (Search-R1).

Q: Chia critic thành nhiều mini-batch nhỏ hơn thì phải trả giá gì?
A) Không mất gì, nên càng nhỏ càng tốt
*B) Mỗi mini-batch trung bình bớt được ít nhiễu hơn, vì nhiễu tỉ lệ với $1/m$
C) Một điểm ngoại lệ ảnh hưởng mạnh hơn tới gradient trung bình
D) Phải dùng nhiều rollout hơn trong mỗi batch
E: Điểm ngoại lệ bị nhốt vào ít rollout hơn, đó là phần được. Phần mất là gradient của từng mini-batch ồn hơn, nên EasyPPO dừng ở $M=4$ chứ không chia đến cùng.
[[/]]
