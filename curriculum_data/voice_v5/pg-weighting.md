@lesson pg-weighting | PG5 | Loss PPO/GRPO từ Sequence tới Minibatch: Length Weighting, Groups & Distributed Reduction
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
Lấy trung bình kiểu nào: loss PPO/GRPO từ từng token tới nhiều GPU
@short
Trọng số theo token, câu và prompt
@lede
Hai câu trả lời, một câu 1 token, một câu 3 token. Loss trung bình của chúng là 1 hay 0,5? Cả hai đều tính đúng, nhưng mỗi cách lại dạy mô hình ưu tiên một thứ khác nhau.
@studio
- Một bạn nói: "Chia theo độ dài chỉ để số khỏi to quá thôi mà." Dùng ví dụ hai câu A và B trong bài, bạn sẽ chỉ cho bạn ấy thấy gradient đã đổi thế nào?
- Không nhìn bài, tính lại bốn cách lấy trung bình cho batch gồm $[2]$ và $[0;0;0]$, rồi tự suy ra con số $3/16$.
- Bạn sắp chạy GRPO trên hai GPU, câu trả lời dài ngắn rất khác nhau. Hãy viết một trang quy ước: nhóm gồm những câu nào, mặt nạ ra sao, chia cho mẫu số nào, log-xác suất cũ lấy từ phiên bản nào, và optimizer bước lúc nào.
@body

[[0 meaning]]
.why Mọi công thức PPO hay GRPO cuối cùng đều dồn hàng nghìn con số theo token thành một con số duy nhất để lan truyền ngược. Cách dồn ấy quyết định câu nào, prompt nào có tiếng nói lớn hơn. Bài này giúp bạn nhận ra lựa chọn đó và giữ nó không đổi khi chia batch ra nhiều phần.
.learn
- Tính bốn kiểu trung bình: theo câu trả lời, theo token toàn batch, theo tổng của câu, và theo một ngân sách cố định.
- Suy ra vì sao chia cho độ dài thật làm baseline hết vô hại.
- Thấy prompt nào nặng hơn khi số câu trả lời $G$ mỗi prompt khác nhau, và vì sao phải tính thống kê nhóm trước khi chia.
- Chọn đúng mẫu số chung khi gộp gradient qua nhiều GPU hoặc nhiều microbatch.
.pre R3 về policy gradient và baseline; PG2 về phép cắt; PG3 về trung bình và độ lệch chuẩn của nhóm; HF4 có một batch dạng tensor để đối chiếu.
.next VR5 và U1 bàn thêm các kiểu chuẩn hóa trong DAPO và Dr. GRPO; KD4 về chấm điểm và mặt nạ khi có teacher; FW3 đọc mã nguồn; MR3 về kế toán token và dữ liệu cũ.
[[/]]

Ở các bài trước, bạn đã có đủ mảnh ghép cho từng token: advantage (hành động này hơn mức trung bình bao nhiêu), tỉ số giữa policy đang học và policy đã sinh mẫu, rồi phép cắt của PPO. Bước cuối trông như thủ tục, `loss.mean()`. Hôm nay ta dừng lại đúng ở chữ `mean` ấy.

## PG5.1 | Một câu trả lời nặng bao nhiêu trong loss?

Biết tên thuật toán là PPO hay GRPO, bạn vẫn chưa trả lời được câu hỏi này. Có nơi lấy trung bình theo token, có nơi theo câu trả lời, có nơi theo prompt, và mỗi cách đều có thể là chủ ý. Chúng chỉ trùng nhau khi mọi câu dài bằng nhau và mọi prompt có cùng số câu trả lời, điều hiếm gặp trong thực tế. [HF4](lesson:hf-ppo) đã chỉ ra sự khác biệt, [VR5](lesson:vr-systems) và [U1](lesson:u-drgrpo) sẽ gặp lại nó; ở đây ta tìm xem nó chạm tới mục tiêu của policy gradient ra sao.

Trước hết là vài ký hiệu. Batch có $B$ câu trả lời, câu thứ $i$ có $T_i$ token hợp lệ. Gọi $f_{i,t}$ là phần loss của token thứ $t$ trong câu $i$; nó có thể đã gồm tỉ số, phép cắt, KL, tùy công thức huấn luyện. Cả bài này chỉ hỏi một việc: có sẵn các $f_{i,t}$ rồi thì gộp chúng ra sao. Khi so hai bản cài đặt, nếu advantage, mặt nạ hay hệ số KL đã khác từ đầu thì đừng đổ hết cho phép lấy trung bình ở cuối.

[[4 anim]]
% scene=mixture id=anim-pg-weighting-1
.lens Cùng một batch, tính trọng số theo câu rồi theo token. Để ý hai tỉ lệ lệch nhau xa tới mức nào.
[[/]]

[[5 conceptlab]]
% model=reduction id=pg-weighting-lab-1
.lens Giữ nguyên loss trung bình của từng câu, chỉ kéo số token. Đoán trước xem trung bình theo token và trung bình theo câu, số nào sẽ chạy.
[[/]]

## PG5.2 | Bốn cách gộp, gọi tên từng cách

Muốn tính điểm trung bình của một trường, bạn có thể lấy trung bình từng lớp rồi trung bình các lớp, hoặc gộp hết học sinh lại mà chia. Ở cách thứ hai, lớp đông nặng hơn. Với câu trả lời và token, ta có bốn cách:

- **Trung bình theo câu trả lời:** mỗi câu chia cho độ dài của nó, rồi chia đều cho $B$ câu. Câu nào cũng nặng như nhau.
- **Trung bình theo token toàn batch:** cộng tất cả rồi chia cho tổng số token. Câu dài nặng hơn.
- **Trung bình các tổng:** cộng các token trong mỗi câu, không chia độ dài, rồi chia cho $B$: $\frac1B\sum_{i,t}f_{i,t}$.
- **Chia cho ngân sách cố định:** như cách trên nhưng chia thêm cho một hằng số $K$, chẳng hạn độ dài tối đa được phép sinh.

[[8 formula]]
% công thức (giữ nguyên): L_{\rm response}=\frac1B\sum_i\frac{\sum_t f_{i,t}}{T_i},\qquad L_{\rm token}=\frac{\sum_{i,t}f_{i,t}}{\sum_iT_i},\qquad L_{\rm fixed}=\frac{\sum_{i,t}f_{i,t}}{BK}
.cap Ba công thức có cùng các $f_{i,t}$ ở tử số. Hãy nhìn vào mẫu số: chỉ có $BK$ là không phụ thuộc độ dài các câu vừa lấy mẫu.
[[/]]

Hai cách cuối chỉ hơn kém nhau hằng số $K$. Hai cách đầu lại phụ thuộc $T_i$, thứ mô hình vừa sinh ra và mỗi lần mỗi khác.

Giờ thay số, với đúng hai câu bạn từng chia loss ở [SF3](lesson:sft-packing). Câu A có 1 token với loss 2. Câu B có 3 token, loss đều bằng 0. Trung bình theo câu là $(2+0)/2=1$. Trung bình theo token là $2/4=0{,}5$. Với $K=4$, cách dùng ngân sách cố định cho $2/(2\times4)=0{,}25$.

Nhìn ba số này, bạn dễ nghĩ chỉ cần chỉnh learning rate là bù được. Với một hằng số chung thì gần đúng, dù ngay cả hằng số chung cũng có thể va vào Adam, vào ngưỡng cắt gradient, hay vào một số hạng phạt không được nhân cùng hệ số. Còn khi tương quan nặng nhẹ giữa các câu đã đổi thì không learning rate nào bù nổi.

Ở SFT, chọn cách nào là chọn xem câu mẫu nào dạy nhiều hơn. Với RL thì còn thêm một tầng: độ dài $T_i$ do chính policy quyết định, nên chia cho nó là chạm vào thứ đang được học.

## PG5.3 | Vì sao phần thưởng cuối câu đi với tổng, không đi với trung bình?

Để biết cách gộp nào bám đúng "phần thưởng kỳ vọng", ta quay về định nghĩa. Cố định một prompt. Câu trả lời $y$ được lấy từ $\pi_\theta$ và nhận phần thưởng $R(y)$. Theo [R3](lesson:rl-pg), gradient của phần thưởng kỳ vọng là $\mathbb E[R(y)\nabla\log\pi_\theta(y)]$: câu nào được thưởng thì được làm cho dễ xảy ra hơn. Xác suất cả câu là tích các xác suất token, nên log của nó là một **tổng**:

$$\nabla\log\pi_\theta(y)=\sum_t\nabla\log\pi_\theta(y_t\mid h_t)$$

Ở đây $h_t$ là phần đã viết trước token thứ $t$. Vậy ước lượng cơ bản nhân $R$ với tổng, không có phép chia nào cho $T$. Nếu bạn chia thêm cho $T(y)$, mỗi câu bị giảm trọng số theo độ dài của chính nó.

Khi chưa có baseline và chưa cắt, phép chia ấy vẫn tối ưu một thứ gọi tên được. Coi $R(y)/T(y)$ là một phần thưởng mới của câu $y$ rồi dùng lại đúng công thức trên: $\mathbb E[(R/T)\nabla\log\pi]$ là gradient của $\mathbb E[R/T]$, tức phần thưởng tính trên mỗi token. Mục tiêu ấy có nghĩa, chỉ là khác mục tiêu ban đầu.

Chuyện rắc rối hơn khi thêm baseline $b$, mốc so sánh trừ vào phần thưởng cho đỡ nhiễu, vốn chỉ phụ thuộc prompt. Bình thường $b$ biến mất khi lấy kỳ vọng, vì $\mathbb E[\nabla\log\pi]=0$. Nhưng giờ hệ số là $(R-b)/T$, và phần của $b$ là $-b\,\mathbb E[\tfrac1T\nabla\log\pi]$. Lại dùng công thức trên, lần này với "phần thưởng" $1/T$, ta thấy nó bằng $-b\,\nabla\mathbb E[1/T]$. Lượng này nói chung khác 0, vì policy có thể thay đổi độ dài của câu trả lời.

:::slow $b$ đâu có phụ thuộc câu trả lời, sao lại gây chuyện?
Lấy $b=6$. Khi chưa chia, câu nào cũng bị trừ 6, không câu nào được lợi hơn câu nào. Giờ chia cho độ dài: câu 1 token bị trừ 6, câu 2 token bị trừ 3, câu 3 token chỉ bị trừ 2. Mốc $b$ vẫn giống nhau cho mọi câu, nhưng $b/T$ thì không. Câu dài bị trừ ít hơn, nên tính ra nó được nâng so với câu ngắn, dù bộ chấm chưa hề nói gì về độ dài.
:::

## PG5.4 | Một phản ví dụ tính được trong đầu

Ta kiểm lại lập luận trên bằng một trường hợp nhỏ nhất có thể. Mô hình chỉ biết trả lời hai câu. Câu A dài 1 token, được thưởng 1. Câu B dài 2 token, được thưởng 0. Hiện mỗi câu có xác suất $1/2$. Đạo hàm của log-xác suất theo logit của A là $+1/2$ nếu ra A và $-1/2$ nếu ra B. Mỗi câu góp vào gradient một tích ba số: xác suất gặp nó, hệ số thưởng của nó, và đạo hàm vừa nói. Không có baseline thì chỉ A góp, vì B được thưởng 0. Gradient thật của phần thưởng kỳ vọng là $\frac12\cdot1\cdot\frac12=\frac14$.

Lấy baseline $b=1/2$ và không chia độ dài, hai hệ số thưởng thành $+\frac12$ và $-\frac12$. A góp $\frac12\cdot\frac12\cdot\frac12=\frac18$, B góp $\frac12\cdot(-\frac12)\cdot(-\frac12)=\frac18$. Tổng vẫn là $1/4$, đúng như lý thuyết về baseline.

Bây giờ chia hệ số cho độ dài. A dài 1 nên giữ nguyên. B dài 2 nên hệ số còn $-1/4$:

$$\tfrac12\cdot\tfrac12\cdot\tfrac12+\tfrac12\cdot\left(-\tfrac14\right)\cdot\left(-\tfrac12\right)=\tfrac18+\tfrac1{16}=\tfrac3{16}$$

Ta được $3/16$ thay vì $1/4$, dù baseline chẳng phụ thuộc gì vào việc chọn A hay B. Phần hụt $1/16$ nằm trọn ở B: câu dài này đáng lẽ góp $1/8$, giờ chỉ còn một nửa.

Có một chi tiết dễ đánh lừa. Nếu bỏ baseline mà vẫn chia độ dài, ví dụ này lại cho đúng $1/4$. Đó là may mắn: câu dài duy nhất có phần thưởng 0, nên chia cho mấy cũng vẫn là 0. Vì vậy trước khi nói chia độ dài "chỉ để ổn định số học", hãy nói rõ bạn đang tối ưu mục tiêu nào.

## PG5.5 | Khi mỗi prompt có số câu trả lời khác nhau

Độ dài là nguồn lệch thứ nhất. Nguồn thứ hai là số câu trả lời. Nếu mọi prompt đều có đúng $G$ câu và không câu nào bị bỏ, trung bình theo câu cũng chính là trung bình theo prompt. Nhưng nếu prompt $x$ có $G_x$ câu và các $G_x$ khác nhau, prompt nhiều câu sẽ kéo loss về phía mình.

Trong thực tế $G_x$ lệch nhau vì nhiều lý do: lấy mẫu động, bỏ các nhóm có phần thưởng giống hệt nhau, thử lại khi bộ tách đáp án lỗi, hay hết ngân sách giữa chừng. Mỗi lý do đều có thể đổi luôn loại prompt còn lại trong batch. Những câu bị loại vẫn tốn công sinh ra, nên hãy tính chúng vào chi phí.

Một lỗi hay gặp khác là tính thống kê nhóm quá muộn. Trung bình và độ lệch chuẩn của GRPO phải được tính trên **đủ mọi câu của prompt** trước khi chia minibatch. Nếu bạn xẻ đôi nhóm sang hai GPU rồi để mỗi GPU tự chuẩn hóa nửa của mình, advantage sẽ khác với khi tính cả nhóm, và đó đã là một mục tiêu khác.

Để sau này còn lần lại được, hãy lưu mã nhóm, mã câu trả lời, phiên bản policy đã sinh ra câu đó, các thành phần phần thưởng, và cách xử lý nhóm chỉ có một câu hay nhóm đồng điểm. [PG3](lesson:pg-group-statistics) giải thích nền toán của các lựa chọn này.

## PG5.6 | Trung bình của các trung bình

Nguồn lệch thứ ba nằm ngoài công thức, ở chỗ bạn xếp dữ liệu lên máy. Giả sử batch được chia cho hai GPU. GPU 0 giữ tổng loss $S_0=2$ trên $D_0=1$ token. GPU 1 giữ $S_1=0$ trên $D_1=3$ token. Trung bình theo token toàn batch là $(S_0+S_1)/(D_0+D_1)=0{,}5$. Nhưng nếu mỗi GPU tự tính trung bình của mình rồi ta lấy trung bình hai số, kết quả là $(2+0)/2=1$. Hai GPU chạy cùng một hàm `masked_mean`, không dòng nào báo lỗi, và loss sai gấp đôi.

Cách sửa phụ thuộc vào việc framework gộp gradient thế nào. Giả sử nó lấy trung bình gradient trên $W$ GPU và bạn muốn loss chung là $\sum_r S_r/D_{\text{global}}$. Khi đó mỗi GPU $r$ nên dùng loss $W\cdot S_r/D_{\text{global}}$, để phép chia cho $W$ về sau vừa khử hệ số $W$. Với ví dụ trên, hai GPU dùng $2\cdot2/4=1$ và 0, lấy trung bình được $0{,}5$. Nếu framework cộng thay vì lấy trung bình, hoặc đã tự nhân một hệ số tích lũy, thì hệ số $W$ này lại thành sai. Hãy tra cách nó gộp rồi mới nhân.

Tích lũy gradient qua nhiều microbatch, tức chia batch thành vài phần nhỏ chạy lần lượt cho vừa bộ nhớ, là cùng một câu chuyện. Cộng hết tử số rồi chia cho mẫu số chung thì đúng, miễn là trọng số mô hình không đổi giữa các lượt. Lấy trung bình của trung bình từng microbatch thì sai khi số token khác nhau.

Còn nếu optimizer bước ngay sau mỗi minibatch, minibatch thứ hai đã gặp một mô hình khác. Bạn đang theo một lịch tối ưu khác, chứ không còn là chia nhỏ cho vừa bộ nhớ. [PG2](lesson:pg-clipping) cho thấy điều này còn ảnh hưởng tới cả tỉ số và phép cắt.

## PG5.7 | Token nào được đếm, và các loss đi kèm

Nãy giờ ta nói "token hợp lệ" như thể ai cũng hiểu giống nhau. Token kết thúc câu (EOS) do mô hình tự sinh ra là một hành động, nên được tính. Token đệm (PAD) chỉ để lấp chỗ trống, nên không. Câu bị cắt vì quá dài cần có quy ước riêng.

Khi ghép nhiều câu vào một hàng cho đỡ phí chỗ, che loss ở bước cuối là chưa đủ. Attention phải dừng đúng ranh giới giữa hai câu, và GAE cũng vậy: nó tính advantage bằng cách cộng dồn ngược từ cuối câu về đầu, nên nếu không dừng, phần thưởng của câu sau sẽ chảy sang câu trước. [KD4](lesson:kd-contracts) mô tả kỹ cách đánh chỉ số và chấm điểm, còn [R10](lesson:rl-actor-critic) và HF4 tách mặt nạ cho critic khỏi mặt nạ cho phép cộng dồn. Trong PPO, advantage và đích của critic thường được giữ cố định; mọi bước chuẩn hóa hay cắt thêm nên ghi riêng.

Các loss đi kèm, như khoản phạt KL với hệ số $\beta$, cũng cần cùng kiểu trung bình. Nếu loss chính lấy trung bình theo câu còn KL lấy trung bình theo token, hệ số $\beta$ của bạn không còn cùng nghĩa với $\beta$ trong một công thức huấn luyện dùng chung một kiểu cho cả hai.

Khi so PPO với GRPO, hãy báo đủ: mục tiêu và cách gộp, số token hợp lệ thực tế, số prompt và số nhóm, số bước optimizer, chi phí sinh và chấm, cùng các thước đo chất lượng độc lập. Riêng đường loss đi xuống thì chưa cho biết phần thưởng kỳ vọng có tăng hay không.

## PG5.8 | Kẻ một tấm bảng trước khi viết mã

Trước khi nối vào một trainer thật, bạn nên kẻ bảng cho một batch nhỏ có độ dài khác nhau. Với từng token, ghi mặt nạ, log-xác suất, advantage, tỉ số và phần loss của nó. Rồi trả lời bốn câu: mẫu số chung nằm ở đâu, thống kê nhóm tính trước hay sau khi chia, trọng số mô hình đổi lúc nào, và cách chia batch nào sẽ làm gradient đổi. Lab bên dưới tính sẵn các con số của bài để bạn đối chiếu; nó không chạy huấn luyện phân tán hay LLM.

[[28 code]]
.title PG5 · Bốn mẫu số và phản ví dụ về độ dài
.prompt Tính tay trước: bốn cách gộp cho batch $[2]$ và $[0;0;0]$ với $K=4$, loss mà mỗi trong hai GPU nên dùng, và gradient của ví dụ A/B khi có và không chia độ dài. Sau đó đổi phần thưởng của câu B từ 0 sang một số khác. Trường hợp "không baseline nhưng chia độ dài" còn cho đúng gradient thật không?
.explain Bạn sẽ thấy bốn cách gộp cho $1$; $0{,}5$; $1$ và $0{,}25$. Trung bình sai qua hai GPU là 1, đúng phải là $0{,}5$. Ở ví dụ A/B, chỉ trường hợp vừa có baseline $0{,}5$ vừa chia độ dài cho $0{,}1875=3/16$, ba trường hợp còn lại đều cho $0{,}25$.
[[/]]

[[29 summary]]
.items
- Độ dài câu trả lời là thứ mô hình vừa sinh ra. Chia loss cho nó sẽ đổi trọng số giữa các câu, và làm baseline không còn tự triệt tiêu.
- Trung bình của các trung bình chỉ bằng trung bình chung khi mọi phần có cùng số token. Nếu không, hãy cộng tử số và mẫu số riêng rồi mới chia.
- Muốn lặp lại một lần cập nhật, bạn cần biết nhóm gồm những câu nào, mẫu số là gì, phiên bản policy đã sinh mẫu và lúc nào optimizer bước.
[[/]]

[[30 reflist]]
[[/]]

## PG5.9 | Tính thử với hai prompt lệch số câu

Mục PG5.5 nói prompt nhiều câu sẽ kéo loss về phía mình. Kéo bao nhiêu? Prompt A còn 2 câu, loss là $[1;1]$. Prompt B còn 4 câu, loss là $[3;3;3;3]$. Trung bình theo prompt là $(1+3)/2=2$. Trung bình theo câu là $(2+12)/6=7/3$. Không câu nào thay đổi, chỉ vì B được cấp nhiều chỗ hơn mà loss chung nghiêng về B. Nghịch lý Simpson ở [PB1](lesson:pb-events) có cùng gốc: số liệu từng nhóm giữ nguyên, trọng số khi gộp thì khác. Ở đó trọng số lệch làm bạn kết luận nhầm, còn ở đây nó đi thẳng vào gradient.

Còn một cái bẫy tinh vi hơn. Giả sử bạn tính advantage cho cả nhóm xong mới phát hiện một câu bị bộ chấm báo ERROR và bỏ nó đi. Các câu còn lại vẫn mang trung bình và độ lệch chuẩn có phần đóng góp của câu đã biến mất. Hãy quyết định từ đầu: câu lỗi xử lý thế nào, và thống kê nhóm tính trước hay sau khi loại.

Khi viết ra giấy, nên tách phép gộp thành ba tầng: tử số của từng token, mẫu số của từng câu (nếu có dùng), rồi mẫu số theo prompt hoặc toàn batch. Đối chiếu cả ba tầng trước và sau khi chia ra các GPU. [GR1](lesson:gr-group-design) bàn tiếp chuyện cấp chỗ cho từng prompt khác gì với loại prompt được giữ lại.
## PG5.10 | Che bớt token rồi thì chia cho cái gì?

Tới giờ mọi token hợp lệ đều được tính như nhau. Khi mẫu đến từ một phân phối khác, mỗi token còn mang một trọng số hiệu chỉnh, và người ta hay che luôn những token có trọng số quá lệch. Lúc đó câu hỏi "chia cho cái gì" có thêm vài đáp án.

Ta lấy một ví dụ hai hành động. Phân phối sinh mẫu là $b=(0{,}5;0{,}5)$, phân phối đích là $o=(0{,}8;0{,}2)$, nên trọng số importance sampling là $k=o/b=(1{,}6;0{,}4)$. Gọi $M$ là mặt nạ, bằng 1 nếu giữ và 0 nếu bỏ. Che hành động thứ hai thì $M=(1;0)$, trọng số còn lại là $kM=(1{,}6;0)$. Phần loss là $f=(1;3)$.

Tử số trung bình là $0{,}5\times1{,}6\times1=0{,}8$. Từ đó có ba cách chia, đều nghe hợp lý:

- Chia cho số mẫu ban đầu: giữ nguyên $0{,}8$.
- Chia cho tỉ lệ được giữ, $0{,}5$: ra $1{,}6$.
- Chia cho tổng trọng số được giữ, $0{,}8$: ra $1$.

Trung bình thật theo $o$ là $0{,}8\times1+0{,}2\times3=1{,}4$, và không cách nào trong ba cách cho ra nó, vì phần của hành động bị che đã mất. Ba con số trả lời ba câu hỏi khác nhau. Con số cuối chẳng hạn là trung bình của đích, chỉ tính trên phần được giữ.

Với batch hữu hạn, mẫu số cũng ngẫu nhiên nên tỉ số nói chung là một ước lượng có lệch. Khi gộp nhiều máy, vẫn theo quy tắc ở PG5.6: cộng tử số và mẫu số riêng rồi mới chia. Mặt nạ của loss chính cũng có thể khác mặt nạ của KL phụ hay của router.

Nếu mặt nạ xóa sạch batch thì sao? Cộng một $\epsilon$ nhỏ vào mẫu số sẽ tránh được phép chia cho 0, nhưng con số thu được không còn là trung bình của thứ gì, vì chẳng còn mẫu nào để lấy trung bình. [TM2](lesson:tm-selection-bias) dùng lại đúng ví dụ này, đưa ra một cận sai số và cách xử lý riêng cho trường hợp rỗng.

## PG5.11 | Hệ số của một lĩnh vực chưa phải là tiến bộ của lĩnh vực đó

Trộn hai lĩnh vực vào một batch, ta gặp lại vấn đề cũ ở quy mô lớn hơn. Lĩnh vực A góp một câu 1000 token, lĩnh vực B góp một câu 100 token. Trung bình theo token cho A chiếm $10/11$, B chỉ còn $1/11$. Trung bình đều theo lĩnh vực cho mỗi bên $1/2$. Đây là trọng số trong phép gộp. Mô hình thật sự học được bao nhiêu ở mỗi bên còn tùy gradient trên từng token, entropy của teacher và trạng thái của optimizer.

Với MOPD, nơi mỗi lĩnh vực có một teacher riêng dạy chung một student, bạn nên ghi xác suất lấy mẫu từng lĩnh vực, hệ số nhân loss, số token hợp lệ thực tế và mặt nạ, rồi từ đó tính hệ số hiệu dụng. [MI1](lesson:mi-objectives) nối các hệ số này với mục tiêu có trọng số. Muốn biết từng lĩnh vực tiến bộ ra sao thì phải đo, như [MR3](lesson:mr3) hướng dẫn, chứ đếm token không trả lời được.

## PG5.12 | Cắt một câu thành nhiều khúc

Câu trả lời quá dài đôi khi được cắt thành nhiều khúc để xử lý. Lấy bốn token có phần loss $(2;0;0;0)$: trung bình theo token là $0{,}5$. Cắt thành một khúc 1 token và một khúc 3 token, trung bình mỗi khúc là 2 và 0, lấy trung bình hai khúc lại ra 1. Vẫn là lỗi "trung bình của các trung bình" ở PG5.6.

Cắt ra cũng không làm ta có thêm mẫu độc lập nào. Nếu mục tiêu là trung bình theo token, hãy giữ tổng tử số và tổng số token. Nếu mục tiêu là trung bình theo câu hay theo prompt, hãy ghép các khúc về đúng câu trước, đừng cho mỗi khúc một phiếu ngang với cả câu. [KC3](lesson:kc-partial-rollouts) nối quy tắc này với việc nhóm nào đã sinh xong và mặt nạ cho token do công cụ trả về.

Tương tự, dù bạn rút prompt đều giữa các lĩnh vực và các mức nỗ lực suy nghĩ, độ dài khác nhau vẫn làm tỉ lệ token lệch đi. Bộ lập lịch gom nhóm hay tạm dừng một khúc cũng có thể lặng lẽ đổi trọng số trộn, nên hãy kiểm tra cả chỗ đó.

[[42 quiz]]
.qs
Q: Batch có hai câu với loss theo token là $[2]$ và $[0;0;0]$. Trung bình theo câu và trung bình theo token lần lượt là bao nhiêu?
A) Cả hai bằng 1
B) $0{,}5$ và 1
*C) 1 và $0{,}5$
D) Cả hai bằng $0{,}5$
E: Theo câu: $(2+0)/2=1$, mỗi câu một phiếu. Theo token: $2/4=0{,}5$, câu dài có nhiều phiếu hơn.

Q: Hai câu trả lời dài 1 và 2 token, thưởng 1 và 0, xác suất mỗi câu $1/2$, baseline $1/2$. Chia hệ số cho độ dài thật thì cập nhật kỳ vọng bằng bao nhiêu?
A) $1/4$, vì baseline không phụ thuộc hành động nên không ảnh hưởng gì
*B) $3/16$, khác với gradient thật là $1/4$
C) 0
D) 1
E: Baseline không phụ thuộc hành động, nhưng baseline chia cho độ dài thì có, vì độ dài tùy câu nào được chọn. Phần dư ấy không triệt tiêu và làm $1/4$ tụt còn $3/16$.

Q: Hai GPU giữ tổng loss $[2;0]$ và số token hợp lệ $[1;3]$. Trung bình theo token của toàn batch là bao nhiêu?
A) 1
B) 2
C) 0
*D) $0{,}5$
E: Cộng tử số, cộng mẫu số, rồi mới chia: $2/4$. Đáp án 1 là trung bình của hai trung bình, nó cho token duy nhất ở GPU 0 nặng bằng cả ba token ở GPU 1.

Q: Muốn advantage của một nhóm GRPO không đổi khi chia nhóm ra nhiều minibatch, bạn làm gì?
*A) Tính trung bình và độ lệch chuẩn trên đủ nhóm, rồi mới chia
B) Để mỗi minibatch tự chuẩn hóa phần của mình cho gọn
C) Bỏ mã nhóm vì sau khi chia không cần nữa
D) Không cần làm gì, vì vẫn là GRPO
E: Mỗi mảnh của nhóm có trung bình và độ lệch chuẩn riêng. Chuẩn hóa sau khi chia sẽ so mỗi câu với một mốc khác, nên cập nhật cũng khác.
[[/]]
