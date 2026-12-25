@lesson grpo | 2 | GRPO: Điểm khởi đầu của mọi thứ
@sig frameworkmap.meaning.p.h3.p.mathdeep.p.anim.conceptlab.h3.formula.analogy.p.h3.formula.p.note.viz.code.h3.p.h3.ul.key.h3.ul.h3.p.h3.p.code.summary.reflist.h3.p.p.h3.p.p.code.h3.p.reflist.p.p.h3.p.ul.p.h3.p.p.quiz
@title
GRPO: học bằng cách so các câu trả lời với nhau
@short
GRPO: so với trung bình nhóm
@lede
Cho mô hình trả lời cùng một câu hỏi nhiều lần. Có lần đúng, có lần sai. Chỉ cần so các lần ấy với nhau, ta đã biết nên khuyến khích câu nào mà không phải nuôi thêm một mạng chấm giá trị. Đó là GRPO, và cũng là bệ phóng để hiểu OPD.
@studio
- Kể lại cho một bạn chưa học RL: DeepSeekMath bỏ critic thì tiết kiệm được gì, và phải trả giá bằng gì khi mỗi prompt cần cả nhóm câu trả lời?
- Từ một trang giấy trắng, dựng lại loss GRPO theo từng lớp: điểm số, advantage, tỉ số, phép cắt, mặt nạ, cách lấy trung bình, KL. Mỗi lớp ghi rõ quy ước bạn chọn.
- So bài tập trong bài với hàm của verl: nhóm một câu được xử lý ra sao, độ lệch chuẩn tính theo kiểu nào? Sau đó thiết kế một thí nghiệm công bằng để biết khi nào critic đáng tiền.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why PPO thường nuôi một critic, tức một mạng đoán trước điểm trung bình, để biết câu trả lời hơn mức thường bao nhiêu. GRPO lấy luôn mức thường ấy từ chính nhóm câu trả lời cho cùng một prompt. Bài này đọc GRPO theo phần 4 của bài báo DeepSeekMath, tách phần cắt khỏi phần KL, rồi cân cái được với cái mất. Sau này OPD và MOPD lấy tín hiệu từ teacher và có cách ước lượng riêng, nên hãy coi GRPO là mốc để so, đừng nghĩ chỉ thay tensor advantage là xong.
.learn
- Nói được GRPO bỏ critic để làm gì và thay nó bằng gì.
- Nắm các chi tiết của bài báo gốc: KL nằm trong loss, ước lượng k3 và bộ siêu tham số.
- Phân biệt chấm theo kết quả cuối với chấm theo từng bước, và hiểu vòng RL lặp.
- Đọc đúng kết quả Maj@K và Pass@K, và biết chuyện gì xảy ra khi cả nhóm cùng điểm.
.pre R2 (critic, baseline Monte Carlo), R3 (policy gradient), R4 (phép cắt của PPO), F2.7 (ước lượng KL).
.next Chương 3 (OPD), A1 (lấy mẫu động của DAPO), C1 (pass@k và giới hạn của RLVR), U1 (Dr. GRPO), U2 (GSPO), FW3 (lab GRPO).
[[/]]

==GRPO== (Group Relative Policy Optimization) là một thuật toán RL để tinh chỉnh mô hình ngôn ngữ. Ý tưởng gói trong ba bước: cho mô hình viết **một nhóm** câu trả lời cho cùng một câu hỏi, chấm điểm từng câu, rồi đẩy mô hình về phía những câu *tốt hơn mức trung bình của nhóm*. Phần còn lại của bài là làm cho ba bước ấy thành công thức và mã chạy được.

## 2.1 | Loss của GRPO, đọc từng mảnh

Công thức dưới đây trông dài, nhưng bạn đã gặp gần hết các mảnh ở bài PPO. Nó là phần loss có phép cắt mà GRPO tìm cách **làm nhỏ đi**. Bản gốc còn cộng thêm một khoản phạt KL để mô hình không đi quá xa mô hình tham chiếu; ta để dành phần đó cho mục 2.5.

[[5 mathdeep]]
% công thức (giữ nguyên): \mathcal{L}(\theta) = -\,\mathbb{E}_{\{y_i\}\sim \pi_{\theta_{\text{old}}}}\!\left[\frac{1}{G}\sum_{i=1}^{G}\frac{1}{|y_i|}\sum_{t=1}^{|y_i|}\min\!\Big(r_{i,t}\,\hat{A}_{i,t},\ \text{clip}(r_{i,t},1-\varepsilon,1+\varepsilon)\,\hat{A}_{i,t}\Big)\right]
.name Loss của GRPO (phần có phép cắt)
.read
- \{y_i\}\sim\pi_{\theta_{\text{old}}} :: Một nhóm gồm $G$ câu trả lời cho cùng một prompt, do policy cũ sinh ra.
- \tfrac{1}{G}\textstyle\sum_i :: Trung bình trên các câu trong nhóm.
- \tfrac{1}{|y_i|}\textstyle\sum_t :: Trung bình trên các token của câu thứ $i$.
- r_{i,t} :: Tỉ số xác suất mới trên cũ của token, đúng như ở R4.2.
- \hat{A}_{i,t} :: Hệ số khen hay chê cho token. Khi chỉ chấm kết quả cuối, mọi token trong câu dùng chung một hệ số. Chấm theo bước hay học từ teacher thì có cách tính riêng.
- \min(\cdot,\text{clip}) :: Phép cắt của PPO ở R4.3.
.whole Đây là loss có phép cắt của PPO, viết lại cho một nhóm câu trả lời: trung bình theo token trong câu, rồi trung bình theo câu trong nhóm. Khi so với một pipeline PPO, hãy nhớ hai bên còn có thể khác ở cách lấy mẫu, chuẩn hóa, mặt nạ và lịch cập nhật, chứ không riêng advantage.
.intuition Câu có hệ số dương thì các token của nó được khuyến khích, hệ số âm thì bị kìm lại. Đó là lực đẩy của riêng số hạng này. Vì mọi token dùng chung bộ tham số, và còn KL cùng optimizer tham gia, xác suất cuối cùng của từng token có thể nhích theo hướng khác.
.origin Ở R4.1, mốc so sánh là $V(s)$ do một critic học ra, và critic ấy khá đắt. GRPO thay nó bằng **trung bình của chính nhóm câu trả lời**. Cách này gọn và rất hợp với việc sinh nhiều mẫu cho mỗi prompt. Có một chỗ cần để ý: lập luận "trừ mốc không làm lệch gradient" đòi hỏi mốc không phụ thuộc hành động đang xét, mà trung bình nhóm lại chứa phần thưởng của chính câu đó. PG3 đã tính cái giá: khi các câu độc lập, riêng phép trừ này giữ đúng hướng gradient nhưng làm nó ngắn lại còn $(G-1)/G$.
[[/]]

Hai ký hiệu dễ lẫn nhất là $\hat A$ và $r$. Advantage $\hat A$ trả lời "câu này đáng khen hay đáng chê", và khi chỉ chấm kết quả cuối thì nó được tính cho cả câu. Tỉ số $r$ trả lời "kể từ lúc lấy mẫu, mô hình đã đổi ý về token này bao nhiêu", nên mỗi token một khác.

[[7 anim]]
% scene=groupadv id=anim-grpo-1
.lens Đường trung bình của nhóm chính là mốc so sánh, làm phần việc mà PPO giao cho critic. Nhìn xem câu nào nằm trên, câu nào nằm dưới.
[[/]]

[[8 conceptlab]]
% model=group id=grpo-lab-1
.lens Kéo phần thưởng thứ tư lại gần ba phần thưởng kia. Theo dõi trung bình nhóm, trung bình khi bỏ chính nó ra, và hai cách tính độ lệch chuẩn. Số nào bắt đầu cư xử kỳ lạ khi bốn điểm gần bằng nhau?
[[/]]

## 2.2 | Chấm điểm theo mặt bằng của nhóm

Trong loss ở trên, $\hat A$ vẫn là một ô trống. GRPO điền nó bằng cách lấy phần thưởng $R_i$ của câu, trừ trung bình nhóm, rồi chia cho độ lệch chuẩn của nhóm. Với nhóm có điểm $[1,0]$, trung bình và độ lệch chuẩn đều bằng $0{,}5$, nên hai câu nhận $+1$ và $-1$.

[[10 formula]]
% công thức (giữ nguyên): \hat{A}_{i,t} = \frac{R_i - \operatorname{mean}(R_1,\dots,R_G)}{\operatorname{std}(R_1,\dots,R_G)}
.cap Trên trung bình thì dương, dưới trung bình thì âm. Phép chia chỉ có nghĩa khi nhóm có chênh lệch điểm; trường hợp mọi điểm bằng nhau được xử lý ở mục 2.8.
[[/]]

:::analogy Như chấm một đề thi khó
Được 6 điểm là giỏi hay kém? Nếu cả lớp quanh mức 4 thì 6 là rất tốt, nếu cả lớp được 9 thì ngược lại. GRPO chấm như vậy, với "lớp" là các câu trả lời cho cùng một đề. Mặt bằng này do chính các câu vừa lấy mẫu tạo ra, nên lấy mẫu lần khác nó sẽ khác.
:::

Hai phép tính trong công thức làm hai việc khác nhau. Phép trừ vẫn là baseline bạn đã gặp ở R4, chỉ đổi người đặt mốc. Phép chia thì có thể bẻ cả hướng gradient, như ví dụ ba mức thưởng ở PG3.

Khi chỉ chấm kết quả cuối, mọi token trong một câu nhận cùng một hệ số. Gradient của chúng vẫn khác nhau vì mỗi token có xác suất và tỉ số riêng, nhưng lời khen chê thì chung. Một câu đúng có bước thừa thì bước thừa cũng được khen. Hạn chế này đến từ cách chấm theo kết quả; bài báo gốc có cả phiên bản chấm từng bước. OPD cho tín hiệu dày hơn vì teacher nhận xét từng token, nhưng teacher vẫn có thể sai, và một nhận xét ở mỗi token chưa cho biết token nào làm nên kết quả.

## 2.3 | Tỉ số xác suất và phép cắt

Mảnh còn lại là $r_{i,t}$. Nhóm câu trả lời do policy cũ viết, còn ta đang cập nhật policy mới. Muốn dùng mẫu của người này để nói về người kia, ta nhân mỗi mẫu với tỉ số hai xác suất, đúng phép importance sampling ở R4.2.

[[14 formula]]
% công thức (giữ nguyên): r_{i,t}(\theta) = \frac{\pi_\theta(y_{i,t}\mid x, y_{i,<t})}{\pi_{\theta_{\text{old}}}(y_{i,t}\mid x, y_{i,<t})}
.cap Cùng một token, cùng phần đã viết trước đó, chia xác suất mới cho xác suất cũ. Nếu mẫu thật ra do một engine hay một cách lấy mẫu khác sinh ra, hãy ghi thêm log-xác suất của nơi đã sinh.
[[/]]

Giả sử một token được khen và $r$ đã vượt $1+\varepsilon$. Mẫu này đã đẩy đủ rồi, nên phép $\min$ làm phẳng loss và thôi khuyến khích tiếp. Tương tự với token bị chê khi $r<1-\varepsilon$. Ý đồ là không để một mẫu duy nhất kéo mô hình đi quá xa.

:::slow Token bị chê thì phẳng ở phía nào?
Lấy $\hat A=-1$ và khoảng cắt $[0{,}8;\,1{,}2]$. Khi $r=0{,}7$, tích chưa cắt là $-0{,}7$, tích đã cắt là $-0{,}8$, và $\min$ chọn $-0{,}8$. Số ấy không còn chứa $r$, nên gradient bằng 0: token đã bị kìm đủ. Khi $r=1{,}3$, hai số là $-1{,}3$ và $-1{,}2$. Lần này $\min$ chọn $-1{,}3$, và token vẫn bị kéo xuống.
:::

Nhiều người tưởng phép cắt nhốt $r$ trong khoảng $[1-\varepsilon,\,1+\varepsilon]$. Thật ra mẫu này chỉ ngừng đẩy; các mẫu khác vẫn đẩy trên cùng bộ tham số, nên $r$ của token này vẫn có thể trôi ra ngoài.

:::note Những biến thể bạn sẽ gặp
Bài này giữ nguyên công thức gốc để có một mốc đối chiếu. Ở nơi khác, người ta bỏ phép chia độ lệch chuẩn, đổi cách chia độ dài, dời KL hay lấy nhóm theo cách khác. Mỗi thay đổi đều có thể đổi gradient; PG3 tới PG5 tính tay từng trường hợp.
:::

[[17 viz]]
% id=grouprel
[[/]]

[[18 code]]
.title Tính advantage của một nhóm
.prompt Một nhóm bốn câu trả lời có điểm $0{,}9$; $0{,}2$; $0{,}5$; $0{,}7$. Viết hàm tính $\hat{A}_i=(R_i-\operatorname{mean})/\operatorname{std}$. Trước khi chạy, đoán câu nào dương, câu nào âm, và tổng cả nhóm bằng bao nhiêu.
.explain Kết quả là khoảng $1{,}257$; $-1{,}45$; $-0{,}29$ và $0{,}483$, tổng bằng 0. Tổng luôn bằng 0 vì ta đã trừ trung bình; đó là chuyện của phép trừ, chưa nói gì về việc gradient có lệch hay không (VR4 và PG3 bàn kỹ). Mã dùng độ lệch chuẩn tổng thể của NumPy và cộng một $\epsilon$ nhỏ vào mẫu số để tránh chia cho 0.
[[/]]

## 2.4 | Bỏ critic được gì, mất gì?

Trong bối cảnh của DeepSeekMath, critic là một mô hình cỡ ngang policy. Nó tốn thêm bộ nhớ và tính toán, lại phải học cách đoán giá trị ở giữa chừng lời giải trong khi phần thưởng thường chỉ đến ở cuối. Bỏ nó đi là một lựa chọn hợp lý. Dù vậy PPO không bắt buộc critic phải to như thế: critic có thể nhỏ hơn, hoặc dùng chung thân với policy.

Cái giá của GRPO nằm ở chỗ khác: mỗi prompt cần nhiều câu trả lời hơn và nhiều lần chấm hơn. Bạn cũng mất một thứ mà critic có thể giúp: chỉ ra lời giải bắt đầu hỏng từ đoạn nào. Muốn so công bằng, hãy cho hai bên cùng ngân sách và cùng cách đánh giá. Bài báo còn nêu một lý do nữa khiến việc so trong nhóm tự nhiên: reward model vốn thường được học từ các cặp so sánh cho cùng một prompt.

:::far Phần điểm mà phép trừ nhóm xóa đi
Ở HF2, cộng cùng một số vào điểm mọi câu của một prompt không làm loss của reward model đổi chút nào, nên điểm gốc của từng prompt là thứ dữ liệu không quyết định được. Nếu bạn trừ trung bình của cả batch, phần tùy ý ấy lọt vào advantage. Trừ trung bình nhóm thì nó tự triệt tiêu, vì câu nào trong nhóm cũng mang cùng một số cộng thêm. GRPO chỉ dùng đúng phần thông tin mà các cặp so sánh thật sự dạy cho reward model.
:::

## 2.5 | Những chi tiết trong bài báo gốc

Khi đọc DeepSeekMath hoặc cố chạy lại, có bốn chi tiết đáng ghi vào sổ:

- **KL nằm trong loss.** Phương trình 3 đặt khoản phạt so với mô hình tham chiếu thẳng vào mục tiêu, không trộn vào phần thưởng dùng để tính advantage. HF4 mô tả cách trộn vào phần thưởng. Hãy chọn một trong hai, đừng phạt cùng một KL hai lần.
- **KL được ước lượng bằng k3,** công thức bạn đã gặp ở F2.7. Phương trình 4 dùng $q/p-1+\log(p/q)$, với $q$ là mô hình tham chiếu và $p$ là actor. Giá trị này không bao giờ âm, và trung bình của nó bằng $\mathrm{KL}(p\,\|\,q)$ khi mẫu thật sự lấy từ $p$ và hai phân phối cùng phủ những token cần thiết. Giá trị đúng chưa kéo theo gradient đúng khi mẫu đã đóng băng; PG4 suy từng trường hợp.
- **Siêu tham số của DeepSeekMath-RL:** learning rate $10^{-6}$ (`1e-6`), hệ số KL $0{,}04$, 64 câu trả lời mỗi câu hỏi, dài tối đa 1.024 token, batch 1.024, khoảng 144.000 câu hỏi dạng GSM8K/MATH.
- **Mỗi lần khám phá chỉ cập nhật một lần.** Mục 4.2 viết như vậy về cấu hình thí nghiệm. Câu này chưa cho biết chính xác số bước optimizer hay cách chia minibatch, nên khi chạy lại bạn cần kiểm tra thêm.

:::key Lần backward đầu tiên, phép cắt có làm gì không?
Giả sử policy đang học còn giống hệt policy cũ, chưa bước optimizer nào, và hai bên chấm điểm theo cùng một cách. Khi đó mọi tỉ số bằng 1. Với $\varepsilon>0$, số 1 nằm giữa khoảng cắt, nên phép cắt chưa làm phẳng gì và gradient vẫn có thể khác 0. Sau bước ấy, tỉ số được phép vượt biên. Chia nhiều minibatch, sinh mẫu bất đồng bộ, hay hai engine lệch nhau đều có thể làm tỉ số khác 1 sớm hơn. Vậy đừng đọc "cập nhật một lần" thành "phép cắt không bao giờ hoạt động"; PG2 có ví dụ.
:::

## 2.6 | Chấm kết quả, chấm từng bước, và RL lặp

Mục 2.2 để lại một chỗ khó chịu: bước thừa trong câu đúng cũng được khen. DeepSeekMath có thử một cách chấm bớt được chuyện đó, và một cách chạy RL qua nhiều vòng lớn:

- **Chấm kết quả cuối:** mỗi câu có một phần thưởng, chuẩn hóa trong nhóm, rồi gán cho mọi token hợp lệ của câu. Nhóm có độ lệch chuẩn bằng 0 cần quy ước riêng.
- **Chấm từng bước:** theo mục 4.1.3, điểm của mọi bước trong cả $G$ lời giải được gom lại để chuẩn hóa chung. Advantage của một token là tổng điểm đã chuẩn hóa của các bước kết thúc từ token ấy trở về sau, trong chính lời giải đó. Đây là reward-to-go ở R3, tính trên điểm từng bước: một token chỉ chịu trách nhiệm cho phần đi sau nó.
- **RL lặp:** Thuật toán 1 đặt mô hình tham chiếu bằng actor ở đầu mỗi vòng lớn, làm mới policy cũ ở mỗi lần sinh mẫu, và cập nhật reward model sau vòng lớn bằng dữ liệu ôn lại. Dữ liệu ôn này gồm 10% dữ liệu lịch sử. Khi đọc công thức, hãy nhớ policy cũ và mô hình tham chiếu chạy theo hai chiếc đồng hồ khác nhau.

## 2.7 | RL làm mô hình giỏi hơn, hay chỉ ổn định hơn?

DeepSeekMath có một phép đo gợi mở cho câu hỏi này. Hình 7 so DeepSeekMath-Instruct và DeepSeekMath-RL cỡ 7B trên GSM8K và MATH, với temperature $0{,}7$. Có hai thước đo. Maj@K lấy $K$ lời giải, bỏ phiếu chọn đáp án phổ biến nhất rồi chấm đáp án đó. Pass@K chỉ hỏi trong $K$ lần thử có ít nhất một lần đúng không. Tác giả báo cáo Maj@K tăng, còn Pass@K không cải thiện rõ. Có thể hiểu là đáp án đúng xuất hiện thường xuyên hơn ở những bài mô hình vốn đã có lúc làm được. Đó là kết quả trong thí nghiệm này; muốn nói về bài toán mới thì phải đo thêm. [DeepSeekMath §5.2.2](https://arxiv.org/html/2402.03300v3#S5.SS2.SSS2)

## 2.8 | Khi cả nhóm cùng đúng hoặc cùng sai

Nếu bốn câu cùng được 1 điểm, tử số $R_i-\operatorname{mean}$ bằng 0 với mọi câu, và mẫu số cũng bằng 0. Phép chia $0/0$ không có nghĩa, nên mã phải cộng thêm $\epsilon$ hoặc có một nhánh riêng trả về tín hiệu 0. Nhóm như vậy không dạy được gì qua phần thưởng. Tuy thế KL, entropy và các loss phụ vẫn có thể làm mô hình thay đổi. Lấy mẫu động bỏ các nhóm này đi để đỡ phí, nhưng cách đó tốn thêm lượt sinh và làm lệch loại prompt còn lại trong dữ liệu; VR5 và PG3 bàn tiếp.

[[30 code]]
.title Bốn nhóm điểm và lần backward đầu tiên
.prompt Tính advantage cho bốn nhóm $[1,0,0,1]$, $[1,0,0,0]$, $[0,0,0,0]$, $[1,1,1,1]$. Đoán trước: trong nhóm chỉ có một câu đúng, câu ấy được khen mạnh gấp mấy lần mỗi câu sai bị chê? Phần sau của mã đặt policy mới bằng policy cũ để bạn xem tỉ số trước khi bước.
.explain Nhóm hai đúng hai sai cho $\pm1$. Nhóm một đúng ba sai cho khoảng $+1{,}73$ và $-0{,}58$, tức gấp ba lần. Hai nhóm đồng điểm cho toàn số 0. Tỉ số ở phần sau bằng 1 vì ta cố ý đặt hai policy bằng nhau. Mã không mô phỏng optimizer, nên nó chưa cho biết tỉ số sẽ đi đâu sau khi bước.
[[/]]

[[31 summary]]
.items
- GRPO lấy trung bình nhóm làm mốc thay cho critic. Bạn bớt được một mạng lớn, đổi lại phải sinh và chấm nhiều câu hơn, và khó biết đoạn nào trong câu làm nên kết quả.
- DeepSeekMath đặt KL vào loss dưới dạng k3, với $G=64$ và $\beta=0{,}04$. Trung bình của k3 đúng bằng KL chỉ khi mẫu lấy từ đúng phân phối, và giá trị đúng chưa đảm bảo gradient đúng.
- Ở lần backward đầu, khi policy mới còn bằng policy cũ, mọi tỉ số bằng 1 và phép cắt chưa làm phẳng gì. Sau bước đó tỉ số vẫn có thể vượt biên.
- Bản chấm từng bước cộng điểm của các bước phía sau. RL lặp cập nhật lại reward model và đặt lại mô hình tham chiếu.
- Trong thí nghiệm của DeepSeekMath, Maj@K tăng còn Pass@K gần như không. Nhóm đồng điểm không cho tín hiệu phần thưởng, nhưng KL vẫn tác động.
[[/]]

[[32 reflist]]
[[/]]

## 2.9 | Trả lời câu "vì sao dùng GRPO?" cho tử tế

Đây là câu phỏng vấn quen thuộc, và câu trả lời thuộc lòng là "vì bỏ critic nên tiết kiệm bộ nhớ". Câu đó mới đúng một nửa. DeepSeekMath bỏ critic để giảm tài nguyên dành cho critic, còn việc sinh mẫu thì không miễn phí: nhóm càng lớn, càng tốn lượt sinh, lượt chấm, có khi cả bộ nhớ ở chỗ khác. Câu trả lời tốt phải cân ba thứ trong tình huống cụ thể: chi phí của critic, số mẫu cần thêm, và chất lượng tín hiệu thu được.

Cách chắc nhất để hiểu là tự dựng lại từ bài tập của R3 và R4. Viết điểm số trước, chọn cách tính advantage, rồi lần lượt thêm tỉ số, phép cắt, mặt nạ, cách lấy trung bình và KL. Khi tới nhóm đồng điểm, advantage bằng 0 nhưng KL vẫn chạy. Khi tới $G=1$, trong nhóm chẳng còn ai để so: lab của bài khóa tín hiệu về 0, còn vài thư viện chọn cách khác. Cái tên GRPO không cho bạn biết họ chọn gì, phải mở mã và cấu hình ra đọc.

## 2.10 | Cùng tên GRPO, hai con số khác nhau

Lấy nhóm $[1,0]$. Bài tập của ta dùng độ lệch chuẩn tổng thể, bằng $0{,}5$, nên advantage là $[1,-1]$. Hàm `compute_grpo_outcome_advantage` của verl, ở phiên bản được ghim trong bài, lại dùng `torch.std` với hiệu chỉnh mặc định (chia cho $G-1$) rồi cộng $\epsilon$. Độ lệch chuẩn khi đó lớn hơn, và advantage chỉ còn khoảng $\pm1/\sqrt2$. Hàm này cũng có nhánh riêng cho nhóm một câu: đặt trung bình bằng 0 và độ lệch chuẩn bằng 1, nên câu ấy giữ nguyên điểm thay vì bị đưa về 0. Đây là hành vi của đúng hàm đã đọc; những đường cấu hình khác của verl có thể gọi nhánh khác.

Có hai việc nên tự làm. Thứ nhất, viết ra vì sao trung bình và độ lệch chuẩn của nhóm phụ thuộc vào chính các câu vừa lấy mẫu, và điều đó khác gì một baseline cố định. Thứ hai, đọc U1 rồi U8 tới U19, tìm những tình huống critic đáng tiền, chẳng hạn nhiệm vụ rất dài hay phần thưởng rất thưa. Bằng chứng thuyết phục là một thí nghiệm giữ nguyên ngân sách sinh mẫu, tập prompt, phần thưởng và cách đánh giá.

[[39 code]]
.title Bài tập: một batch PPO/GRPO có đáp án tính tay
.prompt Làm theo ba mức. Đầu tiên đọc đặc tả trong phần chú thích. Tiếp theo điền các chỗ trống của khung bên dưới; khung cố ý để thiếu nên chưa chạy được. Cuối cùng, đóng hết lại và viết từ file trống. Lời giải đầy đủ nằm sau nút mở.
.explain Hai câu trả lời có điểm $[1,0]$ và tỉ số mỗi hàng là $[1{,}3;\,0{,}7]$ phải cho loss bằng $0{,}05$. Cột thứ ba là token đệm với tỉ số 10 để thử mặt nạ: gradient ở đó phải đúng bằng 0. Bảng bốn trường hợp cho thấy hai chỗ gradient tắt là khen với $r=1{,}3$ và chê với $r=0{,}7$. Sau một bước SGD, token đầu của câu được khen vẫn ở tỉ số $1{,}3$: nó chỉ mất lực đẩy chứ không bị kéo về $1{,}2$.
[[/]]

## 2.11 | Xem cùng Nathan Lambert

Bài giảng này đáng xem nhất sau khi bạn đã tự điền khung ở trên, vì lúc ấy bạn sẽ nhận ra những chi tiết mà công thức trên slide không nói tới.

[[42 reflist]]
[[/]]

**Để ý khi xem:** cách gộp loss, mặt nạ, và mỗi con số thuộc phiên bản dữ liệu nào. **Tự hỏi:** nếu đổi từ trung bình theo token sang trung bình theo câu trả lời, câu nào sẽ nặng lên?

Muốn đi sâu hơn, hãy theo chuỗi [PG1](lesson:pg-surrogate) → [PG2](lesson:pg-clipping) → [PG3](lesson:pg-group-statistics) → [PG4](lesson:pg-kl-gradients) → [PG5](lesson:pg-weighting). PG3 liệt kê hết các nhóm nhỏ để thấy độ lệch chuẩn ngẫu nhiên làm gradient đổi thế nào. PG4 tách giá trị của k3 khỏi gradient của nó. PG5 trả lời câu hỏi về trọng số ngay phía trên.

## 2.12 | Tính tay một nhóm, từ điểm thưởng tới gradient

Giờ ta ghép tất cả vào một ví dụ. Cùng một prompt có hai câu. Câu A gồm 2 token, được 1 điểm. Câu B gồm 3 token, được 0 điểm. Trung bình là $0{,}5$, độ lệch chuẩn tổng thể cũng $0{,}5$, nên advantage của A là $+1$ và của B là $-1$. Ta bỏ KL để nhìn rõ phần còn lại. Khoảng cắt là $[0{,}8;\,1{,}2]$. Giả sử policy đã đi được một đoạn, nên tỉ số của A là $[1{,}3;\,0{,}9]$ và của B là $[0{,}7;\,1{,}1;\,1{,}0]$.

- **Câu A, advantage $+1$.** Tích chưa cắt là $[1{,}3;\,0{,}9]$, sau khi cắt là $[1{,}2;\,0{,}9]$. Lấy số nhỏ hơn ở từng vị trí: $[1{,}2;\,0{,}9]$. Token đầu đã chạm phần phẳng, token thứ hai còn gradient.
- **Câu B, advantage $-1$.** Tích chưa cắt là $[-0{,}7;\,-1{,}1;\,-1{,}0]$, sau khi cắt là $[-0{,}8;\,-1{,}1;\,-1{,}0]$. Lấy số nhỏ hơn: $[-0{,}8;\,-1{,}1;\,-1{,}0]$. Token đầu cũng nằm ở phần phẳng, vì tỉ số của nó đã tụt qua biên dưới.
- **Gộp lại.** Trung bình theo câu rồi theo nhóm: $\frac12\left(\frac{2{,}1}{2}+\frac{-2{,}9}{3}\right)=\frac1{24}$. Nếu gộp cả năm token rồi chia đều thì được $-0{,}8/5=-0{,}16$. Hai cách cho hai số trái dấu chỉ vì trọng số khác nhau; dấu ấy không nói mô hình đang tốt lên hay xấu đi. Khi dùng làm loss để cực tiểu hóa, nhớ đổi dấu.

Bước cuối là gradient, tính theo log-xác suất hiện tại của từng token và ở dạng cực đại hóa. Token thứ hai của A nhận $0{,}9/(2\times2)=0{,}225$: chia 2 vì câu có 2 token, chia 2 nữa vì nhóm có 2 câu. Hai token còn hoạt động của B nhận $-1{,}1/(2\times3)$ và $-1/(2\times3)$. Các hệ số này còn được nhân với gradient của log-xác suất theo tham số dùng chung, nên nhìn dấu của ba số chưa đủ để đoán xác suất từng token sẽ đi đâu.
## 2.13 | Chọn thuật toán nào cho bài toán của bạn?

Hãy bắt đầu từ thứ bạn có. Nếu sinh nhiều câu trả lời là chuyện dễ và bộ chấm đáng tin, một mục tiêu so trong nhóm là điểm xuất phát tốt, miễn là bạn khai báo đủ $G$, cách tính độ lệch chuẩn, $\epsilon$, mặt nạ, KL và cách lấy trung bình. Nếu mỗi lời giải rất dài, ít nhóm có cả đúng lẫn sai, hoặc bạn cần biết đoạn nào đáng khen, hãy thử thêm critic hoặc ước lượng giá trị ở giữa chừng với cùng ngân sách sinh mẫu. Còn nếu bạn có một teacher giỏi và muốn học từ phân phối của nó ngay trên những gì student viết, hãy sang [OPD](lesson:opd): lúc này nguồn tín hiệu đã đổi hẳn.

Dù chọn gì, hãy ghi riêng số token đã sinh, số lần chấm, số bước optimizer và thời gian chạy, để khi kết quả khác nhau bạn còn biết vì sao.

Ba bài tiếp theo gỡ ba thắc mắc hay gặp khi chạy GRPO thật. [GR1](lesson:gr-group-design) giải thích vì sao batch có rất nhiều nhóm mà gradient vẫn yếu, bằng cách tính cỡ nhóm và cách lấy mẫu. [GR2](lesson:gr-credit-design) nhìn vào bên trong một câu thắng để tìm những bước đi kém được khen lây. Còn khi có gì đó sai mà bạn chưa biết lỗi ở khâu sinh mẫu hay khâu gộp nhóm, [GR3](lesson:gr-update-audit) truy vết cả một lần cập nhật.

[[52 quiz]]
.qs
Q: Policy đang học còn giống hệt policy cũ, $\varepsilon>0$, và bạn sắp thực hiện đúng một bước optimizer trên cả batch. Ở lần backward này phép cắt làm gì?
A) Tắt gradient của các token có advantage dương
*B) Chưa làm gì, vì mọi tỉ số đều đang bằng 1
C) Tắt mọi gradient, vì hai policy đang trùng nhau
D) Giữ cho tỉ số sau bước này không vượt biên
>A) Gradient chỉ tắt khi tỉ số đã vượt $1+\varepsilon$. Ở đây mọi tỉ số còn bằng 1, nên token được khen vẫn được đẩy.
>C) Hai policy trùng nhau thì tỉ số bằng 1, không phải gradient bằng 0. Tăng xác suất của token được khen vẫn làm loss giảm.
>D) Phép cắt chỉ nhìn tỉ số lúc tính loss. Nó không giữ được tỉ số sau khi optimizer đã bước.
E: Số 1 nằm giữa khoảng cắt nên không token nào rơi vào phần phẳng, và gradient vẫn chảy bình thường. Kết luận này chỉ đúng trước khi bước: sau đó tỉ số vẫn có thể vượt biên. Chia nhiều minibatch thì từ minibatch thứ hai tỉ số đã khác 1.
S: 2.5

Q: Trong thí nghiệm của DeepSeekMath, Maj@K tăng còn Pass@K ít đổi. Cách đọc nào khớp với cả hai con số?
A) Mô hình giải được thêm nhiều bài trước đây bó tay
*B) Đáp án đúng ra đều hơn ở bài vốn đã có lúc đúng
C) Lời giải đa dạng hơn nên $K$ lần thử phủ được nhiều bài
D) Mô hình nhất quán hơn, nhưng số bài bỏ phiếu đúng như cũ
>A) Giải thêm được bài mới thì Pass@K phải tăng. Ở đây nó gần như đứng yên.
>C) Đa dạng hơn để phủ thêm bài cũng sẽ làm Pass@K tăng, trái với số đo.
>D) Bạn đúng ở vế đầu, nhưng số bài bỏ phiếu đúng chính là Maj@K, và Maj@K đã tăng.
E: Pass@K ít đổi nghĩa là số bài có ít nhất một lần đúng gần như cũ, nên khó nói mô hình mở thêm bài mới. Maj@K tăng nghĩa là ở nhiều bài, đáp án đúng đã thành đáp án phổ biến nhất. Đây là kết quả của một thí nghiệm, chưa phải giới hạn chung của RL.
S: 2.7

Q: Cùng được 6 điểm, một câu ở đề khó được khen, một câu ở đề dễ bị chê. Phép tính nào của GRPO tạo ra điều đó?
A) Trừ trung bình cả batch, rồi chia độ lệch chuẩn batch
*B) Trừ trung bình nhóm, rồi chia độ lệch chuẩn nhóm
C) Trừ mức điểm mà critic dự đoán cho từng đề bài
D) Trừ điểm cao nhất của nhóm, rồi chia cho cỡ nhóm $G$
>A) Bạn đã lấy trung bình trên cả batch. Khi đó hai câu cùng 6 điểm nhận cùng một hệ số, dù đề khó hay dễ.
>C) Đó là mốc của PPO. GRPO bỏ critic và lấy mốc từ chính nhóm câu trả lời.
>D) Trừ điểm cao nhất thì không câu nào được khen: câu giỏi nhất bằng 0, các câu khác đều âm.
E: $\hat{A}=(R_i-\text{mean})/\text{std}$, tính trong nhóm các câu cùng đề. Trừ trung bình cả batch thì hai câu 6 điểm nhận cùng một hệ số. Mốc do critic đoán cũng phân biệt được đề khó và đề dễ, nhưng đó là cách của PPO.
S: 2.2

Q: Một token có advantage dương và tỉ số của nó đã vượt $1+\varepsilon$. Phép $\min$ kết hợp với cắt làm gì với token này?
A) Kéo tỉ số của nó trở về đúng $1+\varepsilon$
*B) Thôi khuyến khích nó thêm qua số hạng này
C) Đổi dấu advantage để xác suất của nó giảm
D) Chặn các mẫu khác làm tỉ số của nó tăng tiếp
>A) Loss phẳng nghĩa là không còn lực đẩy, chứ không có lực kéo ngược về biên.
>C) Phép cắt không đụng tới advantage. Nó chỉ làm phẳng phần loss của token này.
>D) Các mẫu khác vẫn đẩy trên cùng bộ tham số, nên tỉ số của token này vẫn có thể tăng tiếp.
E: Loss ở đó phẳng, nên token này không còn lực đẩy nào từ số hạng bị cắt. Nó chỉ mất lực đẩy chứ không bị kéo về biên. Các mẫu khác vẫn đẩy trên cùng bộ tham số, vì thế tỉ số và KL vẫn có thể đi xa.
S: 2.3

Q: Một lời giải đúng đáp án, điểm trên trung bình nhóm, nhưng có vài bước thừa. GRPO chỉ chấm kết quả cuối sẽ đối xử với các bước thừa ra sao?
A) Chê riêng chúng, vì chúng không giúp ra đáp án
*B) Khen chúng cùng hệ số với mọi token khác trong câu
C) Bỏ qua chúng, vì phần thưởng chỉ gán cho token cuối
D) Khen chúng ít hơn, vì chúng nằm xa đáp án hơn
>A) Muốn chê riêng bước thừa thì phải có điểm cho từng bước. Ở đây chỉ có một điểm cho cả câu.
>C) Điểm chỉ đến ở cuối, nhưng hệ số tính từ điểm ấy được gán cho mọi token của câu.
>D) Không có phép giảm dần theo khoảng cách nào ở đây. Mọi token trong câu dùng chung một hệ số.
E: Khi chỉ chấm kết quả cuối, mọi token trong câu dùng chung một advantage, nên không phân biệt được bước hay với bước dở. Muốn khen chê từng đoạn thì cần chấm theo bước, như một phiên bản khác trong chính DeepSeekMath, hoặc phản hồi từng token của teacher.
S: 2.2
[[/]]
