@lesson u-bpco | U14 | BPCO: công thức huấn luyện critic cho LLM RL, từng bước một
@sig meaning.h3.p.anim.conceptlab.h3.p.h3.mathdeep.h3.p.h3.p.h3.p.h3.p.h3.ul.h3.ul.h3.code.summary.reflist.quiz
@title
BPCO: sửa từng lỗi một cho tới khi critic đáng tin
@short
BPCO: huấn luyện critic đúng cách
@lede
Nhiều người bỏ critic vì PPO cho LLM cứ chạy là sụp. Nhưng lỗi nằm ở bản thân critic, hay ở vài dòng cài đặt mà ai cũng chép theo? BPCO (NUS và Tencent Hunyuan, 8/2026) trả lời bằng cách sửa mỗi lần đúng một thứ trên một bài kiểm tra nhỏ. Ta sẽ đi lại cả sáu bước.
@studio
- Kể cho một người bạn vì sao critic có thể đạt explained variance gần 1 mà vẫn không biết gì về phần thưởng. Tìm một ví dụ đời thường có cùng cái bẫy "tự chấm điểm mình".
- Tự suy ra vì sao $\lambda=1-\frac{1}{\alpha L}$ giữ lại khoảng $e^{-1/\alpha}$ tín hiệu ở token đầu, với mọi độ dài $L$. Tính giá trị này cho $\alpha=0{,}4$ và $\alpha=1{,}5$, rồi nói xem bạn đang đánh đổi điều gì.
- Lấy một bản cài PPO có critic mà bạn tìm được. Kiểm tra bốn chỗ: đầu giá trị, mục tiêu critic, chuẩn hóa advantage, $\lambda$. Thiết kế một bài kiểm tra nhỏ "phải đạt gần $100\%$" để tìm lỗi, và nói trước kết quả nào sẽ bác bỏ nghi ngờ của bạn.
@body

[[0 meaning]]
.why Bài báo này cho thấy phần lớn chuyện PPO mất ổn định đến từ vài lựa chọn cài đặt cụ thể mà ai cũng kiểm tra được: đầu giá trị không bị chặn, mục tiêu critic dính bootstrapping, chuẩn hóa advantage theo batch, một $\lambda$ cho mọi độ dài. Học xong, bạn có một danh sách kiểm tra cho bất kỳ mã RL có critic nào. Bạn cũng học được một cách làm nghiên cứu đáng bắt chước: dựng một bài kiểm tra nhỏ mà công thức tốt phải đạt gần tuyệt đối, để khi trượt thì biết lỗi nằm ở tối ưu.
.learn
- Giải thích DPPO và vì sao đặt ngưỡng theo xác suất tuyệt đối khác với đặt theo tỉ lệ.
- Hiểu đầu giá trị chặn bằng arctan, và vì sao mục tiêu của critic nên là phần thưởng thật ($\lambda_V=1$).
- Nhận ra một explained variance cao giả tạo, và hiểu vì sao chuẩn hóa advantage theo batch lại khuếch đại nhiễu.
- Nối $\lambda$ theo độ dài ($1-1/(\alpha L)$) với $\lambda=0{,}4^{1/L}$ của Le Critique ở Bài U8.
.pre U8 (GAE, EV và $\lambda$ theo độ dài), U9 (critic được xem đáp án), R4 (clip của PPO), U13 (SAO, nơi critic hỏng kéo điểm xuống rõ rệt).
.next U15 (EasyPPO, khi critic hỏng vì dữ liệu bị lọc và nhiễu), U19 (tổng hợp và công cụ kiểm tra công thức huấn luyện).
[[/]]

## U14.1 | Một bài kiểm tra mà ai cũng phải đỗ

Khi một lần huấn luyện RL thất bại, bạn khó biết tại sao. Mô hình quá yếu? Phần thưởng quá thưa? Hay công thức huấn luyện hỏng? Ba nguyên nhân này trông giống hệt nhau trên đồ thị.

Nhóm tác giả gỡ rối bằng cách loại sẵn hai nguyên nhân đầu. Họ lấy DeepSeek-R1-Distill-Qwen-1.5B và chọn ra 1.460 bài toán mà mô hình này **vốn đã giải được**. Đủ năng lực, đủ tín hiệu. Vậy một công thức tốt phải đẩy phần thưởng trên tập nhỏ ấy lên gần $100\%$. Không lên được thì chỉ còn một nghi phạm là phần tối ưu.

Sau đó họ sửa mỗi lần một thành phần, giữ lại những gì đã sửa trước đó. Thí nghiệm bắt đầu từ một commit ngày 16/6/2026 của verl, một framework RL cho LLM mà nhiều người dùng làm bản gốc. Mỗi iteration có 1.024 quỹ đạo, minibatch 256, đi một epoch, tức bốn minibatch. Learning rate là `1e-6` cho policy và `1e-5` cho critic, chạy 1.500 iteration. Song song đó, AIME 2025 avg@32 được theo dõi như thước đo giữ riêng, để biết mô hình học thật hay chỉ thuộc bài.

[[3 anim]]
% scene=gae id=anim-u-bpco-1
.lens Critic đoán càng sát thì các cột bất ngờ càng thấp. Thử đổi $\lambda$ và xem những cột ở xa còn góp bao nhiêu vào tổng.
[[/]]

[[4 conceptlab]]
% model=return id=u-bpco-lab-1
.lens Đặt toàn bộ phần thưởng ở cuối, như khi chấm một bài toán. Hạ hệ số chiết khấu một chút rồi xem bước đầu tiên còn cảm nhận được phần thưởng ấy không.
[[/]]

## U14.2 | Bước 1: cho mọi token cùng một khoảng đi lại

PPO đặt một ngưỡng tỉ lệ $\varepsilon$ chung cho mọi token: đi quá $\pm20\%$ chẳng hạn thì surrogate, tức mục tiêu mà PPO thật sự tối ưu, phẳng ra và không còn khuyến khích đi tiếp. Nghe công bằng, cho tới khi bạn đổi sang xác suất tuyệt đối. Token có xác suất $0{,}7$ được đi thêm $0{,}14$. Token có xác suất $0{,}001$ chỉ được đi thêm $0{,}0002$. Với từ điển cỡ lớn, những token hiếm gần như không được khuyến khích nhích đi đâu cả.

**DPPO** (Divergence PPO, biến thể total variation nhị phân) sửa bằng cách thay $\varepsilon$ bằng $\varepsilon/\mu(y_t\mid s_t)$, trong đó $\mu$ là policy đã sinh ra dữ liệu. Tỉ lệ chạm ngưỡng khi $\pi_\theta/\mu=1\pm\varepsilon/\mu$. Nhân cả hai vế với $\mu$ được $\pi_\theta=\mu\pm\varepsilon$, nên ngưỡng nằm ở

$$|\pi_\theta(y_t\mid s_t)-\mu(y_t\mid s_t)|=\varepsilon$$

tức là mọi token được chọn có cùng một khoảng thay đổi xác suất tuyệt đối. Hãy nhớ rằng cả PPO lẫn DPPO chỉ làm phẳng surrogate từ ngưỡng trở đi. Chúng không phải hàng rào cứng, nên policy thật vẫn có thể vượt qua.

Trong bài kiểm tra, đổi PPO sang DPPO ở $\lambda=1$ khiến phần thưởng huấn luyện hết sụp. Nhưng hạ $\lambda$ xuống $0{,}99$ thì DPPO lại mất ổn định.

Nhiều người sẽ quay về $\lambda=1$ cho yên. Nhóm tác giả làm ngược lại: giữ $\lambda=0{,}99$ làm bài kiểm tra áp lực cho mọi bước sau. Lý do là $\lambda<1$ khiến advantage phải dựa vào lời đoán của critic. Công thức nào chịu được mức này thì nó thật sự kiểm soát được cách lỗi của critic lọt vào policy.

## U14.3 | Bước 2: đừng để critic đoán điều không thể xảy ra

Vậy critic sai kiểu gì mà gây hại đến thế? Nhìn vào các dự đoán của nó, bài báo thấy có những giá trị tới $\pm8$, trong khi phần thưởng chỉ là 0 hoặc 1. Trung bình của một đại lượng luôn nằm giữa 0 và 1 thì không thể bằng 8. Đầu tuyến tính không hề biết điều đó, nên ta phải nói cho nó biết.

[[8 mathdeep]]
% công thức (giữ nguyên): V_\phi(s_t)=R_{\min}+(R_{\max}-R_{\min})\Big(\dfrac12+\dfrac1\pi\arctan z_\phi(s_t)\Big)
.name Đầu giá trị bị chặn bằng arctan
.read
- z_\phi(s_t)\in\mathbb{R} :: Con số mà đầu tuyến tính đưa ra, chưa bị chặn.
- [R_{\min},R_{\max}] :: Khoảng phần thưởng đã biết. Nếu phần thưởng nhị phân thì là $[0,1]$.
- \tfrac12+\tfrac1\pi\arctan z :: Ép mọi số thực vào khoảng $(0,1)$. Số rất lớn tới sát 1, số rất âm tới sát 0, nhưng không bao giờ chạm.
.whole Giá trị là trung bình của phần thưởng, nên nó phải nằm trong khoảng $[R_{\min},R_{\max}]$. Công thức này bảo đảm điều đó ngay từ cấu trúc, không cần critic tự học ra.
.intuition Một dự đoán bằng 8 kéo theo advantage rất lớn và sai, đủ làm hỏng cả bước cập nhật. Cái giá phải trả là đạo hàm $\frac{1}{\pi(1+z^2)}$ rất nhỏ khi $|z|$ lớn. Khi critic đã quá chắc chắn, nó khó đổi ý. Bài báo chọn arctan và không nói đây là hàm duy nhất hợp lý.
.origin Phương trình (9) của bài báo. Ở Bài U8.7, Le Critique đạt cùng mục đích bằng sigmoid và binary cross-entropy. Loss khác nhau, ý tưởng chung là giá trị phải ở trong khoảng phần thưởng.
[[/]]

Thử vài số với phần thưởng nhị phân: $z=0$ cho $V=0{,}5$, $z=1$ cho $0{,}75$, $z=5$ cho $0{,}937$, và $z=50$ vẫn chỉ là $0{,}9936$. Đạo hàm thì tụt từ $0{,}318$ tại $z=0$ xuống $0{,}0122$ tại $z=5$.

:::far Kẹp bằng gì thì cũng phải xem loss đi cùng
Critic đang ở $z=5$, đoán $0{,}937$, mà câu trả lời hóa ra sai, $R=0$. Nếu học bằng nửa bình phương sai số, gradient theo $z$ là sai lệch nhân đạo hàm của hàm kẹp: $0{,}937\times0{,}0122\approx0{,}011$. Sai nặng mà gần như không bị kéo về. Với sigmoid và cross-entropy ở [U8](lesson:u-value), gradient theo logit là $p-R$, tức cả $0{,}937$, vì đạo hàm của sigmoid đã triệt tiêu với đạo hàm của log. [IT3](lesson:it-logloss) cho thấy softmax cũng có dạng gọn ấy. Vậy hàm kẹp và loss nên được chọn thành một cặp.
:::

## U14.4 | Bước 3: critic đang tự chấm bài của mình

Chặn khoảng giá trị xong, ta hỏi tiếp: critic học theo đáp án nào? Nhiều bản cài dựng đáp án như sau:

$$\hat V_t(\lambda)=\hat A^{\text{GAE}(\lambda)}_t+V_{\phi_{\text{old}}}(s_t)$$

Hãy để ý số hạng cuối. Đáp án có chứa chính dự đoán của critic cũ. Khi $\lambda<1$, critic mới chỉ cần đoán giống critic cũ là đã gần đúng đáp án, dù cả hai đều chẳng biết gì về phần thưởng. Như một học sinh tự ra đáp án rồi tự chấm, điểm lúc nào cũng cao.

Hậu quả là explained variance, con số ta vẫn dùng để xem critic giỏi tới đâu, có thể tiến gần 1 trong khi huấn luyện vẫn lảo đảo. Bạn sẽ tự tạo ra tình huống này ở cuối bài: EV bằng $0{,}989$ theo đáp án tự ra, và bằng $-0{,}195$ khi chấm theo phần thưởng thật.

:::slow Bốn câu trả lời, một critic đoán bừa
Phần thưởng thật là $1;0;1;0$. Critic cũ đoán bừa $0{,}2;0{,}8;0{,}3;0{,}7$, và ở token kế tiếp nó vẫn đoán y như vậy. Lấy $\lambda=0$ và xét một token giữa câu: chưa có thưởng, nên đáp án chỉ là lời đoán cũ ở token kế tiếp.

Critic mới chép lại bốn số ấy. Theo đáp án tự ra, sai số bằng 0, EV bằng 1. Theo phần thưởng thật, sai số là $0{,}8;-0{,}8;0{,}7;-0{,}7$, phương sai $0{,}565$, lớn hơn cả $0{,}25$ của phần thưởng. EV là $1-0{,}565/0{,}25=-1{,}26$.
:::

Cách sửa, theo một biến thể PPO đi trước tên là VC-PPO, là **tách hai $\lambda$**. Policy dùng $\lambda_\pi$, critic dùng $\lambda_V$ riêng, và đặt $\lambda_V=1$.

Số 1 ấy gỡ được vòng tự chấm nhờ các lời đoán triệt tiêu nhau. Với $\gamma=1$, mỗi bất ngờ $\delta_t$ là phần thưởng cộng lời đoán ở bước sau trừ lời đoán ở bước này. Cộng tất cả từ $t$ tới cuối, các lời đoán ở giữa gạch nhau, còn $R(x,y)-V_{\phi_{\text{old}}}(s_t)$. Đáp án cộng lại đúng $V_{\phi_{\text{old}}}(s_t)$, nên lời đoán cuối cùng cũng biến mất và $\hat V_t=R(x,y)$. Đó là một mẫu không lệch của $V^\mu(s_t)$. EV giờ cũng được đo theo phần thưởng thật.

## U14.5 | Bước 4: có những lúc advantage nên nhỏ

Lỗi thứ tư nằm trong một dòng mà gần như ai cũng chép: chuẩn hóa advantage theo batch, $\tilde A=(\hat A-\bar A)/\sigma_A$. Trông nó vô hại, thậm chí có vẻ là thói quen tốt.

Nghĩ xem chuyện gì xảy ra khi policy đã gần tối ưu. Mọi câu trả lời đều tốt gần như nhau, advantage thật tiến về 0, và bước cập nhật đáng ra phải nhỏ dần rồi tắt. Nhưng chia cho $\sigma_A$ thì độ lớn luôn được kéo về 1. Khi tín hiệu thật đã gần hết, thứ được phóng to chỉ còn là nhiễu ước lượng. [U1](lesson:u-drgrpo) có một chuyện họ hàng: GRPO chia cho độ lệch chuẩn của nhóm, nên nhóm nào điểm gần bằng nhau thì bị phóng to, và Dr. GRPO bỏ phép chia ấy.

Trừ $\bar A$ cũng có chuyện. Lấy ba advantage $0{,}9;\ 0{,}2;\ 0{,}1$, cả ba đều dương, trung bình là $0{,}4$. Trừ đi, hai số sau thành $-0{,}2$ và $-0{,}3$. Hai câu trả lời tốt hơn mong đợi bỗng bị dạy là nên tránh, và mô hình bớt dám khám phá.

BPCO dùng thẳng advantage GAE thô. Trong bài kiểm tra, bỏ chuẩn hóa giữ advantage ở một khoảng nhỏ và ổn định, điểm giữ riêng cũng tăng. Trên tập lớn hơn, phần lợi khiêm tốn hơn, nhưng bài báo vẫn khuyên bỏ chuẩn hóa làm mặc định.

## U14.6 | Bước 5: cho critic xem đáp án, và một kết quả lẫn lộn

Ý tưởng này bạn đã gặp ở U9. Critic chỉ có mặt lúc huấn luyện nên đầu vào của nó không cần giống policy. Trong RL đa tác tử, người ta gọi cách làm tương tự là "huấn luyện tập trung, thực thi phân tán".

Gọi $q(x)$ là thông tin chấm điểm của prompt $x$, như đáp án, lời giải chính thức hay rubric. Critic đặc quyền học đoán

$$V^\mu_\phi(s_t,q(x))\approx\mathbb{E}_\mu[R(x,y;q(x))\mid s_t,q(x)]$$

Vì $q(x)$ cố định theo $x$, nó không đổi giá trị đúng cần đoán, chỉ làm hàm ấy dễ xấp xỉ hơn. Đây chính là PVF ở U9: đáp án không đổi theo token policy chọn, nên khi chỉ làm mốc để trừ, lời đoán dựa trên nó không làm lệch gradient.

Kết quả thì tùy nơi. Trên tập nhỏ, huấn luyện nhanh hơn và EV cao hơn, nhưng điểm giữ riêng lên đỉnh sớm rồi giảm, một dấu hiệu của overfit. Khi dùng lời giải chính thức, vốn chỉ có cho 7,3 nghìn trong 40,3 nghìn bài, kết quả vẫn khá lên một chút. Với phần thưởng theo rubric, EV cao hơn mà phần thưởng không tốt hơn. Bài báo kết luận rằng lợi ích tùy nhiệm vụ, nên trong BPCO đây là phần tùy chọn.

## U14.7 | Bước 6: câu dài không được quên phần thưởng

Bước cuối quay về con số $0{,}99$ đã gây rắc rối từ đầu. Với $\lambda_\pi<1$ cố định, phần bất ngờ ở cuối câu truyền về token thứ $t$ bị nhân với một hệ số tỉ lệ với $\lambda_\pi^{T-t}$. Câu dài 1.000 token thì ở token đầu chỉ còn $0{,}99^{1000}\approx4{,}3\cdot10^{-5}$. Phần thưởng gần như biến mất, và token đầu chỉ còn nghe critic đoán.

Lời giải của VAPO và SAO, được BPCO dùng lại, là cho $\lambda$ lớn dần theo độ dài $L$ của câu trả lời:

$$\lambda_\pi(L)=1-\frac{1}{\alpha L}$$

Khi đó phần còn lại ở token đầu là $(1-\frac{1}{\alpha L})^L$. Vì $\log(1-u)\approx-u$ khi $u$ nhỏ, log của nó xấp xỉ $-L\cdot\frac{1}{\alpha L}=-\frac1\alpha$. Vậy còn lại khoảng $e^{-1/\alpha}$, và độ dài $L$ biến mất khỏi kết quả. Câu 1.000 token hay 32.000 token đều giữ được cùng một tỉ lệ, và $\alpha$ trở thành núm vặn duy nhất.

Bài kiểm tra cho thấy đánh đổi rất rõ. $\lambda_\pi=0{,}99$ cố định khớp tập huấn luyện nhanh nhất nhưng điểm giữ riêng tụt hẳn. $\lambda_\pi=1$ không bị tụt nhưng học chậm. Bản theo độ dài với $\alpha=0{,}4$ cân bằng tốt nhất.

Bạn có thể nhận ra đây là cùng một núm vặn ở ba bài báo, mỗi nhóm vặn tới một mức:

- **Le Critique** dùng $\lambda=0{,}4^{1/L}$, giữ đúng $40\%$ ở token đầu, tương ứng $\alpha=-1/\ln 0{,}4\approx1{,}09$.
- **SAO** dùng $\alpha=1{,}5$, giữ khoảng $51\%$.
- **BPCO** dùng $\alpha=0{,}4$, giữ khoảng $8\%$.

MIRA-AC ở U12 cũng dùng đúng dạng này, chỉ thay số token bằng số quyết định trong episode.

## U14.8 | Ra khỏi bài kiểm tra nhỏ thì sao?

Đỗ một bài kiểm tra tự ra chưa nói được nhiều. Bài báo đem công thức đi thử ở ba nơi khác nhau:

- **Tập lớn:** DeepScaleR, khoảng 40,3 nghìn bài (7,3 nghìn có lời giải chính thức), với DeepSeek-R1-Distill-Qwen-1.5B, tối đa 24.000 token.
- **Mô hình MoE lớn:** Qwen3-30B-A3B-Base và Qwen3-30B-A3B trên DAPO-Math-17K, tối đa 12.000 token.
- **Phần thưởng theo rubric:** OpenRubrics với Qwen3-4B-Base, giám khảo là Qwen3-4B-Instruct-2507.

Đối thủ đầu tiên là một baseline critic mạnh, đã có sẵn $\lambda$ tách đôi và $\lambda$ theo độ dài. BPCO chỉ khác nó ở hai điểm: chặn giá trị và dùng advantage thô. Hai điểm ấy đem lại cải thiện nhất quán. Trên Qwen3-30B-A3B, baseline critic ngừng tiến bộ ở AIME 2025 sau khoảng 100 bước đầu.

Đối thủ thứ hai là Dr. GRPO, không dùng critic mà sinh 16 câu trả lời cho mỗi prompt (số prompt được giảm để tổng số quỹ đạo mỗi iteration bằng nhau). BPCO ngang hoặc hơn, chỉ với **một** câu trả lời cho mỗi prompt.

Trước khi áp dụng, hãy nhớ các giới hạn mà bài báo nêu. Bằng chứng chỉ có ở toán và phần thưởng theo rubric. Công thức giả định bạn biết trước khoảng phần thưởng. Bản đặc quyền cần thông tin của người chấm. Và so sánh "cùng số quỹ đạo" chưa tính phần tính toán và bộ nhớ của critic.

## U14.9 | Tra nhanh các thuật ngữ

Những tên dưới đây sẽ xuất hiện lại ở U15 và U19.

- **DPPO:** PPO đặt ngưỡng theo thay đổi xác suất tuyệt đối của token được chọn (biến thể total variation).
- **Behavior policy $\mu$:** policy đã sinh ra rollout.
- **Bounded value head (đầu giá trị bị chặn):** đầu ra của critic được ép vào khoảng phần thưởng.
- **Monte Carlo value target:** critic học theo phần thưởng thật ở cuối ($\lambda_V=1$), không bootstrapping.
- **Decoupled GAE:** dùng hai $\lambda$ khác nhau, một cho advantage của policy, một cho mục tiêu của critic.
- **Self-referential target:** mục tiêu có chứa chính critic cũ, nên khớp được nó chưa có nghĩa là đoán đúng.
- **Advantage normalization:** trừ trung bình rồi chia cho độ lệch chuẩn của advantage trong batch.
- **LA-GAE (length-adaptive GAE):** GAE với $\lambda=1-1/(\alpha L)$.
- **Privileged critic:** critic được thấy thông tin chấm điểm mà policy không thấy.
- **avg@32:** độ chính xác trung bình trên 32 câu trả lời cho mỗi bài.

## U14.10 | Tự gây ra từng lỗi rồi đo nó

Cách nhớ lâu nhất về một lỗi là tự tay tạo ra nó. Đoạn mã dưới đây dựng lại các lỗi ở trên bằng dữ liệu giả, không cần mô hình nào.

[[22 code]]
.title Năm phép đo cho các lỗi thường gặp của critic
.prompt Phần 1: tính đầu arctan và đạo hàm của nó. Phần 2: tính $\lambda^L$ cho nhiều $\alpha$ và $L$, so với $e^{-1/\alpha}$, với $\lambda=0{,}99$ cố định và với $\lambda=0{,}4^{1/L}$. Phần 3: cho tín hiệu advantage nhỏ dần, đo độ lệch chuẩn trước và sau chuẩn hóa, rồi dùng một phân bố lệch phải để đếm số mẫu bị đảo dấu. Phần 4: dựng một critic không biết gì về phần thưởng, chỉ bám theo critic cũ, và đo EV theo hai loại đáp án. Phần 5: so khoảng xác suất được phép đi của PPO và DPPO. Trước khi chạy phần 4, thử đoán hai con số EV.
.explain Phần 1: đầu arctan cho $0{,}0064$ và $0{,}9936$ tại $z=-50$ và $z=50$, không bao giờ ra khỏi $(0,1)$. Đạo hàm là $0{,}318$ tại $z=0$ và chỉ còn $0{,}0122$ tại $z=5$. Phần 2: $\lambda^L$ gần như không đổi theo $L$ và khớp với $e^{-1/\alpha}$, lần lượt $0{,}0821$ ($\alpha=0{,}4$), $0{,}3679$ ($\alpha=1$), $0{,}5134$ ($\alpha=1{,}5$). Còn $\lambda=0{,}99$ cố định chỉ giữ $4{,}3\cdot10^{-5}$ ở $L=1000$ và $1{,}2\cdot10^{-35}$ ở $L=8000$. Cách chọn của Le Critique ứng với $\alpha=1{,}0914$. Phần 3: tín hiệu thật giảm từ $1{,}0$ xuống $0{,}02$ thì độ lệch chuẩn của advantage thô giảm từ $1{,}001$ xuống $0{,}054$, chạm mức nhiễu nền $0{,}05$. Sau chuẩn hóa nó luôn là $1{,}000$, như thể chẳng có gì thay đổi. Với phân bố lệch phải, $54{,}9\%$ số mẫu có advantage dương bị đảo thành âm. Phần 4: EV là $0{,}989$ theo đáp án tự ra và $-0{,}195$ theo phần thưởng thật. Số âm nghĩa là critic này còn tệ hơn việc đoán một hằng số. Phần 5: tại $\mu=0{,}05$, PPO cho đi $\pm0{,}01$ còn DPPO cho $\pm0{,}20$. Tại $\mu=0{,}001$ là $\pm0{,}0002$ so với $\pm0{,}20$.
[[/]]

[[23 summary]]
.items
- BPCO dùng một rollout mỗi prompt và gồm: DPPO, đầu giá trị bị chặn, mục tiêu Monte Carlo ($\lambda_V=1$), advantage không chuẩn hóa, $\lambda$ theo độ dài, cộng thêm critic đặc quyền nếu muốn.
- Cách làm đáng học: dựng một tập nhỏ mà mô hình vốn giải được, sửa mỗi lần một thứ, và dùng $\lambda=0{,}99$ làm bài kiểm tra áp lực.
- EV đo theo mục tiêu bootstrapped có thể cao giả tạo ($0{,}989$ so với $-0{,}195$ trong bài tập). Hãy đo theo phần thưởng thật.
- Chuẩn hóa advantage theo batch phóng to nhiễu khi policy gần tối ưu. $\lambda$ theo độ dài giữ khoảng $e^{-1/\alpha}$ tín hiệu cuối, dù câu dài hay ngắn.
- Critic đặc quyền có ích hay không là tùy nhiệm vụ, và có thể overfit sớm. Bằng chứng của bài báo mới chỉ ở toán và phần thưởng theo rubric.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[25 quiz]]
.qs
Q: Phần thưởng chỉ là 0 hoặc 1. Vì sao đầu giá trị tuyến tính có thể gây hại?
A) Vì nó học chậm hơn đầu arctan ở mọi điểm
*B) Vì nó có thể đoán ra ngoài $[0,1]$, tạo advantage rất lớn và sai
C) Vì nó có quá ít tham số để khớp phần thưởng nhị phân
D) Vì đạo hàm của nó bằng 0 khi dự đoán gần 0 hoặc 1
E: Trung bình của một đại lượng nằm trong $[0,1]$ không thể ra ngoài khoảng đó. Bài báo thấy đầu tuyến tính đoán tới $\pm8$. Phương án ‹D› mô tả nhược điểm của đầu bị chặn, không phải đầu tuyến tính.

Q: Critic có EV bằng $0{,}99$, đo theo mục tiêu bootstrapped với $\lambda<1$. Vì sao chưa nên vội mừng?
A) Vì EV của critic nào rồi cũng tiến tới 1
*B) Vì mục tiêu chứa dự đoán của critic cũ, chỉ cần bám theo là điểm cao
C) Vì EV chỉ có nghĩa với policy, không có nghĩa với critic
D) Vì EV cao luôn đi kèm phần thưởng thấp
E: Critic có thể khớp đáp án mà không biết gì về phần thưởng. Trong bài tập, cùng một critic đạt $0{,}989$ theo mục tiêu bootstrapped nhưng $-0{,}195$ theo phần thưởng thật.

Q: Với $\lambda=1-\frac{1}{\alpha L}$, token đầu còn giữ được bao nhiêu tín hiệu của phần thưởng cuối?
A) Gần như bằng 0 khi câu dài
*B) Khoảng $e^{-1/\alpha}$, dù câu dài hay ngắn
C) Đúng bằng $\alpha$
D) Khoảng $1/L$
E: $(1-\frac{1}{\alpha L})^L\approx e^{-1/\alpha}$, và $L$ triệt tiêu. Với $\alpha=0{,}4$ còn khoảng $8\%$, với $\alpha=1{,}5$ còn khoảng $51\%$. Phương án ‹A› là chuyện xảy ra khi $\lambda$ cố định.

Q: Vì sao BPCO bỏ chuẩn hóa advantage theo batch?
A) Để mỗi bước huấn luyện chạy nhanh hơn
*B) Vì khi policy gần tối ưu, nó phóng to nhiễu đúng lúc cập nhật nên tắt dần
C) Vì nó khiến mọi advantage trở thành số dương
D) Vì nó cần lưu thêm một bản sao của critic
E: Chia cho độ lệch chuẩn luôn kéo độ lớn về 1, kể cả khi tín hiệu thật gần như đã hết. Trừ trung bình batch còn có thể đảo dấu những advantage dương nhưng nhỏ.
[[/]]
