@lesson df-score | DF3 | Score: Khử Nhiễu Là Leo Dốc Log Mật Độ
@sig meaning.h3.p.p.anim.h3.formula.p.p.h3.p.p.h3.p.p.p.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Score: khử nhiễu cũng là leo dốc trên log mật độ
@short
Score và công thức Tweedie
@lede
Giải một bài toán đoán điểm gốc, ta được ba con số. Đo độ dốc của một đường cong chẳng liên quan gì, ta lại được đúng ba con số ấy. Vì sao?
@studio
- Một người bịt mắt leo đồi, chỉ cảm được độ dốc dưới chân. Dùng hình ảnh này để giải thích score cho người chưa học giải tích.
- Dữ liệu chỉ gồm hai điểm $-1$ và $+1$. Tự chứng minh công thức Tweedie cho trường hợp này trong ba dòng.
- Bạn nghi score ở mức nhiễu trung bình được học kém. Thiết kế một biểu đồ và một phép thử để xác nhận.
@body

[[0 meaning]]
.why DDPM dạy mạng đoán nhiễu. Bài này cho thấy mạng ấy còn học luôn một thứ khác mà không ai bảo: hướng đi tới nơi có nhiều dữ liệu hơn. Hiểu được điều đó, bạn sẽ hiểu vì sao diffusion, Langevin và guidance là người một nhà.
.learn
- Dùng công thức Tweedie để đổi qua lại giữa khử nhiễu và score.
- Giải thích vì sao học theo những mục tiêu rất nhiễu mà vẫn ra score đúng.
- Chỉ ra vì sao Langevin ở một mức nhiễu lại sai tỉ lệ giữa các cụm.
.pre DF2 về việc đoán $\epsilon$, CA1 về đạo hàm, PB2 về trung bình có điều kiện.
.next DF4 đi theo score để về từ nhiễu tới dữ liệu, bằng hai cách.
[[/]]

## DF3.1 | Hai bài toán, cùng một đáp số

Bài toán thứ nhất. Dữ liệu chỉ có hai điểm, $-1$ và $+1$, khả năng ngang nhau. Ai đó chọn một điểm, cộng nhiễu có độ lệch chuẩn $\sigma$, rồi đưa bạn kết quả $x=0{,}5$. Điểm gốc là điểm nào?

Nếu $\sigma=0{,}5$, gần như chắc chắn là $+1$. Nếu $\sigma=2$, nhiễu lớn tới mức hai khả năng gần ngang nhau. Trung bình hậu nghiệm, tức lời đoán tốt nhất, bằng $\tanh(x/\sigma^2)$. Nó là 0,964 khi $\sigma=0{,}5$, là 0,462 khi $\sigma=1$, và 0,124 khi $\sigma=2$.

:::slow Số 0,462 ở đâu ra?
Lấy $\sigma=1$. Từ $+1$ tới $0{,}5$ nhiễu chỉ phải đi $0{,}5$; từ $-1$ thì phải đi $1{,}5$. Mật độ Gaussian tỉ lệ với $e^{-d^2/2}$, nên hai khả năng nặng $e^{-0{,}125}\approx0{,}882$ và $e^{-1{,}125}\approx0{,}325$. Chia cho tổng, $+1$ có xác suất $0{,}731$, $-1$ có $0{,}269$. Trung bình của điểm gốc là $0{,}731-0{,}269=0{,}462$. Làm lại với $x$ và $\sigma$ bất kỳ, bạn được $\tanh(x/\sigma^2)$.
:::

Bài toán thứ hai. Quên hẳn chuyện khử nhiễu. Vẽ mật độ của $x$ sau khi đã cộng nhiễu, lấy log, rồi đứng ở 0,5 mà hỏi: đi hướng nào thì đường cong lên nhanh nhất, và dốc bao nhiêu? Độ dốc ấy của log mật độ gọi là **score**. Lab đo nó bằng sai phân, nhân với $\sigma^2$, rồi cộng $x$. Kết quả là 0,9640, 0,4621 và 0,1244.

Đúng ba con số của bài toán thứ nhất. Trùng khít như vậy ở cả ba mức nhiễu thì khó mà là tình cờ.

[[4 anim]]
% scene=tweedie id=anim-df-score-1
.lens Mũi tên khử nhiễu dài hay ngắn là do độ dốc. Thử $\sigma=2$ để thấy nó co về giữa.
[[/]]

## DF3.2 | Công thức Tweedie

Điều ta vừa thấy đúng cho mọi dữ liệu, không riêng hai điểm. Công thức Tweedie viết nó ra, với $p_\sigma$ là mật độ sau khi cộng nhiễu mức $\sigma$ và $s_\theta$ là score mà mạng học được:

[[6 formula]]
% công thức (giữ nguyên): \mathbb E[x_0\mid x]=x+\sigma^2\,\nabla_x\log p_\sigma(x),\qquad s_\theta(x,\sigma)\approx-\frac{\mathbb E[\epsilon\mid x]}{\sigma}
.cap Bên trái: lời đoán tốt nhất cho điểm gốc là vị trí hiện tại cộng một đoạn leo dốc. Bên phải: score chỉ là nhiễu dự đoán, đổi dấu rồi chia cho $\sigma$.
[[/]]

Đọc xuôi: muốn khử nhiễu tốt nhất theo nghĩa bình phương sai số, hãy leo dốc trên log mật độ, bước dài bằng $\sigma^2$ nhân độ dốc. Đọc ngược: có một mạng khử nhiễu tốt là có luôn score. Công thức bên phải chính là câu ấy. Vì $x=x_0+\sigma\epsilon$, lời đoán điểm gốc bằng $x-\sigma\,\mathbb E[\epsilon\mid x]$; so với vế trái, phần $\sigma^2$ nhân score phải bằng $-\sigma\,\mathbb E[\epsilon\mid x]$.

Mô hình đoán $\epsilon$ của [DDPM](lesson:df-ddpm) vì thế cũng đang học score. Ở đó ảnh gốc còn bị nhân với $\sqrt{\bar\alpha}$, nhưng chia $x_t$ cho $\sqrt{\bar\alpha}$ là về đúng dạng ở đây, với $\sigma=\sqrt{1-\bar\alpha}/\sqrt{\bar\alpha}$. Bạn đã gặp con số này rồi: nó là hệ số phóng đại sai số ở DF2.4.

Chứng minh ngắn hơn bạn nghĩ. Mật độ sau nhiễu là trung bình của các Gaussian đặt tại từng điểm $x_0$. Lấy đạo hàm theo $x$, mỗi Gaussian sinh ra thêm thừa số $(x_0-x)/\sigma^2$. Để có đạo hàm của log, ta chia cho chính mật độ ấy. Mỗi $x_0$ khi đó được tính theo phần đóng góp của nó tại $x$, tức xác suất hậu nghiệm, nên ta có một trung bình có điều kiện:

$$\nabla_x\log p_\sigma(x)=\mathbb E\Big[\frac{x_0-x}{\sigma^2}\,\Big|\,x\Big]$$

Nhân $\sigma^2$, chuyển $x$ sang vế kia là xong. Bạn nên tự viết lại một lần ra giấy.

## DF3.3 | Học được score mà chưa từng nhìn thấy nó

Công thức thì đẹp, nhưng muốn dạy mạng đoán score thì phải có đáp án, mà đáp án là đạo hàm của $\log p(x)$, thứ chẳng ai biết khi $x$ là ảnh.

**Denoising score matching** lách qua bằng một mục tiêu thay thế: $-\epsilon/\sigma$ của đúng cặp vừa tạo ra. Con số này ta biết, vì chính ta rút $\epsilon$. Nhìn từng mục tiêu riêng lẻ thì rất thất vọng, chúng nhảy lung tung. Lab gom những mẫu rơi quanh $x=0{,}5$ và được 9.619 mục tiêu với độ lệch chuẩn tới 0,896. Nhưng trung bình của chúng là $-0{,}055$, trong khi score thật là $-0{,}038$. Khoảng chênh ấy cỡ nhiễu thống kê: với từng ấy mẫu, sai số chuẩn của trung bình vào khoảng 0,009.

Mẹo này chạy được nhờ một điều đã có ở [PB2](lesson:pb-moments): nếu chỉ được nhìn nhóm mà phải đoán từng kết quả, lời đoán tốt nhất theo sai số bình phương là trung bình của nhóm. Ở đây "nhóm" là mọi cặp cùng rơi vào một chỗ $x$. Mạng chỉ nhìn thấy $x$, nên nó học trung bình các mục tiêu tại $x$, và theo Tweedie, trung bình ấy chính là score. Bạn sẽ gặp lại nguyên vẹn mẹo này ở [flow matching](lesson:df-flow-matching).

:::warn Loss nhỏ nhất có thể vẫn lớn hơn 0
Mục tiêu tự nó đã có nhiễu, nên dù mạng học được score hoàn hảo, loss vẫn còn lại phần nhiễu ấy. Loss dừng ở 0,8 có thể là của một mô hình hoàn hảo. Đừng vội tăng cỡ mạng chỉ vì nó không về 0.
:::

## DF3.4 | Leo dốc để lấy mẫu, và một điểm mù

Có score rồi thì sinh mẫu thế nào? Cách tự nhiên là leo dốc kèm rung lắc: mỗi bước dịch một chút theo score, rồi thêm một chút nhiễu để khỏi đứng im trên đỉnh. Đó là thuật toán Langevin. Chạy đủ lâu, phân phối của các điểm tiến tới $p$.

Khổ nỗi "đủ lâu" có thể lâu đến vô tận. Đặt hai cụm dữ liệu ở $-4$ và $+4$ với tỉ lệ 80/20. Score tại $x=3{,}5$ là 2,0. Đổi tỉ lệ thành 20/80, score ở đó vẫn là 2,0. Giống người bịt mắt leo đồi: dưới chân dốc bao nhiêu thì họ biết, còn ngọn đồi bên kia thung lũng to hay nhỏ thì không. Về mặt công thức, ở sát một cụm, mật độ gần như là tỉ lệ của cụm nhân với một Gaussian. Lấy log thì tỉ lệ thành một hằng số cộng, và đạo hàm xóa mất nó.

Hậu quả thấy ngay trong lab. Langevin ở một mức nhiễu đưa 47% số điểm vào cụm bên phải, trong khi đúng ra chỉ 20%. Con số 47% ấy chỉ phản ánh chỗ xuất phát, vì ban đầu các điểm được rải đều hai bên.

[Song và Ermon](https://arxiv.org/abs/1907.05600) sửa bằng cách bắt đầu ở mức nhiễu rất lớn, nơi hai cụm nhòe vào nhau và các điểm qua lại tự do, rồi giảm dần. Lab đi qua tám chặng, từ $\sigma=8$ xuống 0,5, và được 24%, gần 20% hơn nhiều. Phần chênh còn lại là do số bước hữu hạn.

Vậy là có sự phân công. Mức nhiễu lớn quyết định **tỉ lệ** giữa các cụm, mức nhiễu nhỏ quyết định **chi tiết** trong từng cụm. Ở các mô hình ảnh, bạn sẽ thấy đúng điều này: bố cục định hình sớm, kết cấu bề mặt định hình muộn.

## DF3.5 | Score học được hay yếu ở đâu?

Từ nãy ta dùng score tính chính xác. Score do mạng học thì có vài chỗ không nên tin quá:

- **Vùng ít dữ liệu.** Mạng chỉ được sửa ở nơi có mẫu. Trong thung lũng giữa hai cụm, nó có thể sai nhiều mà loss không hề báo.
- **Mức nhiễu rất nhỏ.** Score có cỡ $1/\sigma$ nên phình to khi $\sigma$ nhỏ. Người ta huấn luyện trên $\sigma\cdot s$ để giữ thang ổn định, và dừng ở một $\sigma$ tối thiểu.
- **Một dải $\sigma$ bị bỏ quên.** Loss trung bình trên mọi mức nhiễu có thể nhỏ, trong khi một dải $\sigma$ nào đó học kém, và mẫu sinh ra sẽ hỏng ở đúng phần việc của dải ấy. Hãy vẽ loss theo $\sigma$.

## DF3.6 | Score còn dùng được vào việc gì?

Score cộng được với nhau, và điều này rất tiện. Muốn mẫu vừa giống dữ liệu vừa thỏa một điều kiện, công thức Bayes nói rằng score có điều kiện bằng score gốc cộng với độ dốc của log xác suất điều kiện. [Guidance](lesson:df-guidance) được xây trên ý này, và bài đó cũng chỉ ra chỗ ý này không còn đúng. Lấy hiệu của hai score, ta được độ dốc của log tỉ số mật độ, đúng thứ cần có để giảm KL. [DF8](lesson:df-distill) dùng nó để chưng cất.

Việc này giống [reverse KL](lesson:kl) trong distillation cho LLM: cũng là hỏi student và teacher lệch nhau ở đâu. Với LLM, ta đọc được log-xác suất của từng token nên so sánh trực tiếp. Với mô hình ảnh, ta chỉ đọc được độ dốc, nên phải đi đường vòng qua score.

:::far Chữ "score" này có phải score ở R3?
Cùng một họ, khác biến lấy đạo hàm. Ở [R3](lesson:rl-pg), score là $\nabla_\theta\log\pi_\theta$: giữ câu trả lời, nhích tham số. Ở đây là $\nabla_x\log p(x)$: giữ mô hình, nhích điểm dữ liệu. Hai bên chung hai tính chất. Hằng số nhân biến mất sau khi lấy log. Trung bình của score dưới chính phân phối ấy bằng 0, điều cho phép R3 trừ baseline thoải mái.
:::

[[21 code]]
.title DF3 · Tweedie và điểm mù của Langevin
.prompt Tính $\tanh(0{,}5/\sigma^2)$ cho ba mức nhiễu trước khi chạy, rồi so với $x+\sigma^2$ nhân score. Sau đó cho Langevin ở một mức nhiễu chạy gấp mười số bước và đoán: con số 47% có về 20% không?
.explain Score trong lab được tính chính xác từ công thức mật độ, chưa có mạng nào tham gia. Vì vậy sai lệch 47% so với 20% hoàn toàn do cách lấy mẫu, không phải do học kém.
[[/]]

[[22 conceptlab]]
% model=density id=clab-df-score
.lens Kéo độ rộng của phân phối. Phân phối càng hẹp thì log mật độ càng dốc, tức score càng lớn.
[[/]]

[[23 summary]]
.items
- Lời đoán tốt nhất cho điểm gốc bằng vị trí hiện tại cộng $\sigma^2$ nhân score.
- Từng mục tiêu rất nhiễu nhưng trung bình có điều kiện của chúng đúng bằng score, nên loss tối thiểu lớn hơn 0.
- Score chỉ biết chuyện quanh mình. Mức nhiễu lớn quyết định tỉ lệ các cụm, mức nhỏ quyết định chi tiết.
[[/]]

[[24 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[25 quiz]]
.qs
Q: Dữ liệu là $-1$ và $+1$, khả năng ngang nhau, $\sigma=1$, quan sát $x=0{,}5$. Trung bình hậu nghiệm của điểm gốc khoảng bao nhiêu?
*A) $0{,}462$
B) $-0{,}038$
C) $1{,}000$
D) $0{,}500$
>B) Đây là score tại $x=0{,}5$. Tweedie còn một bước nữa: lấy $x$ cộng với $\sigma^2$ nhân score.
>C) Bạn chọn điểm gần nhất. Với $\sigma=1$, điểm $-1$ vẫn còn khoảng 27% khả năng, nên trung bình phải thấp hơn 1.
>D) Bạn giữ nguyên giá trị quan sát, như thể nó không có nhiễu. Điểm gốc chỉ có thể là $-1$ hoặc $+1$, nên phải cân hai khả năng ấy.
E: $\tanh(x/\sigma^2)=\tanh(0{,}5)\approx0{,}462$. Con số $-0{,}038$ mới là score, còn phải cộng $x$ vào. Ra $1$ là chọn điểm gần nhất, tức đáp án có khả năng cao nhất, chưa phải trung bình.
S: DF3.1

Q: Tại một điểm $x$ với $\sigma=2$, mạng đoán nhiễu trung bình là $+0{,}6$. Score ở đó xấp xỉ bao nhiêu?
A) $+0{,}30$
B) $-1{,}20$
C) $-0{,}15$
*D) $-0{,}30$
>A) Độ lớn đúng, còn thiếu dấu trừ. Nhiễu đã đẩy điểm về phía dương, nên đường về nơi đông dữ liệu là phía âm.
>B) Bạn nhân với $\sigma$ thay vì chia. Nhiễu càng lớn thì mật độ càng thoải, nên score phải nhỏ lại.
>C) Bạn chia cho $\sigma^2$. Phép chia ấy dành cho khoảng dời $x_0-x$, còn $\epsilon$ vốn đã là khoảng dời chia cho một lần $\sigma$ rồi.
E: Score xấp xỉ âm của nhiễu dự đoán chia cho $\sigma$: $-0{,}6/2=-0{,}3$. Dấu âm là chỗ dễ quên: đi ngược hướng nhiễu mới về nơi có nhiều dữ liệu. Ra $-1{,}2$ là do nhân với $\sigma$, ra $-0{,}15$ là do chia cho $\sigma^2$.
S: DF3.2

Q: Loss của denoising score matching dừng ở 0,8 và không giảm nữa. Ta nói được gì?
*A) Chưa kết luận được, vì mức sàn vốn lớn hơn 0
B) Mạng còn quá nhỏ, vì loss tốt phải về gần 0
C) Score học được lệch 0,8 so với score thật
D) Mục tiêu bị rút sai, vì nó phải là một số cố định
>B) Mốc 0 không áp dụng cho loss này, vì từng mục tiêu đã có nhiễu sẵn. Hãy ước lượng mức sàn trước khi nghĩ tới chuyện tăng cỡ mạng.
>C) 0,8 là sai số bình phương so với từng mục tiêu nhiễu. Khoảng cách tới score thật chỉ là phần vượt lên trên mức sàn.
>D) Rút $\epsilon$ ngẫu nhiên là đúng cách làm. Tại cùng một $x$, các mục tiêu vốn phải nhảy lung tung, trung bình của chúng mới là score.
E: Mục tiêu $-\epsilon/\sigma$ tự nó đã nhiễu, nên cả mạng hoàn hảo cũng còn loss. Phải so 0,8 với mức sàn ấy chứ không so với 0. Con số 0,8 đo khoảng cách tới từng mục tiêu nhiễu, không đo khoảng cách tới score thật.
S: DF3.3

Q: Hai cụm ở xa nhau, bên trái chiếm 80%, bên phải 20%. Đổi thành 20/80 thì score ở sát cụm bên phải ra sao?
A) Tăng gấp bốn, vì cụm bên phải nặng gấp bốn lần
B) Đổi dấu, vì bên nặng hơn đã chuyển sang phải
C) Giảm bốn lần, vì cụm nặng hơn thì đỉnh thoải hơn
*D) Gần như giữ nguyên, vì tỉ lệ chỉ là hằng số nhân
>A) Mật độ ở đó đúng là cao gấp bốn. Nhưng trên thang log, nhân bốn chỉ nâng cả đường cong lên mà không đổi độ dốc.
>B) Ở sát cụm bên phải, score chỉ về tâm của cụm đó, dù cụm nặng hay nhẹ. Nó gần như không biết gì về cụm bên trái.
>C) Cụm nặng hơn thì đường log mật độ quanh nó cao hơn, còn hình dáng vẫn y nguyên. Trong bài, score tại 3,5 là 2,0 ở cả hai tỉ lệ.
E: Ở sát một cụm, mật độ gần như là tỉ lệ của cụm nhân với một Gaussian. Lấy log thì hằng số nhân thành hằng số cộng, lấy đạo hàm thì nó biến mất. Mật độ đúng là tăng gấp bốn, nhưng độ dốc của log mật độ thì không.
S: DF3.4

Q: Langevin với nhiễu giảm dần cho tỉ lệ giữa các cụm đúng hơn nhiều so với Langevin ở một mức nhiễu nhỏ. Vì sao?
A) Vì score có độ lớn cao hơn ở các mức nhiễu lớn
B) Vì score ở mức nhiễu nhỏ cho biết cụm nào nặng hơn
*C) Vì khi nhiễu lớn, điểm qua lại được giữa các cụm
D) Vì khi nhiễu nhỏ, điểm rời cụm nhẹ sang cụm nặng
>A) Score có cỡ $1/\sigma$, nên ở mức nhiễu lớn nó lại nhỏ đi. Cái lợi của nhiễu lớn nằm ở hình dạng của mật độ lúc ấy.
>B) Đổi 80/20 thành 20/80 mà score ở mức nhiễu nhỏ gần như không nhúc nhích. Nó không biết cụm nào nặng hơn.
>D) Khi nhiễu nhỏ, giữa hai cụm là một thung lũng rất sâu, gần như không điểm nào băng qua nổi. Tỉ lệ phải được xếp xong từ trước đó.
E: Ở mức nhiễu lớn hai cụm nhòe vào nhau, và tỉ lệ được sắp xếp xong từ lúc ấy. Khi nhiễu đã nhỏ, điểm bị giữ trong cụm của mình và score không nói gì về cụm kia. Trong lab, một mức nhiễu cho 47%, giảm dần cho 24%, còn đáp số đúng là 20%.
S: DF3.4

Q: Loss trung bình của mạng rất gần mức sàn, vậy mà score của nó sai nặng ở thung lũng giữa hai cụm. Vì sao loss không báo?
A) Vì score thật ở đó gần 0 nên loss tự về 0
*B) Vì rất ít mẫu huấn luyện rơi vào vùng đó
C) Vì công thức Tweedie chỉ đúng khi ở gần cụm
D) Vì loss chỉ được tính ở mức nhiễu nhỏ nhất
>A) Score thật gần 0 không có nghĩa là mạng đoán gần 0. Thiếu mẫu để sửa thì nó có thể đưa ra một số rất lớn ở đó.
>C) Tweedie đúng tại mọi $x$, kể cả giữa thung lũng. Thứ hỏng là lời đoán của mạng ở nơi nó ít được sửa.
>D) Loss được lấy trung bình trên nhiều mức nhiễu. Mà ngay ở một mức cố định, chỗ vắng mẫu vẫn góp rất ít vào trung bình.
E: Loss là trung bình trên các mẫu, nên chỗ vắng mẫu đóng góp rất ít, mạng đoán gì cũng khó bị sửa. Công thức Tweedie vẫn đúng ở mọi nơi. Thứ thiếu là dữ liệu để học ở vùng ấy.
S: DF3.5
[[/]]
