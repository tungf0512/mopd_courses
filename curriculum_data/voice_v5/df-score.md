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
.pre DF2 về việc đoán $\epsilon$, CA1 về đạo hàm.
.next DF4 biến score thành một bộ lấy mẫu.
[[/]]

## DF3.1 | Hai bài toán, cùng một đáp số

Bài toán thứ nhất. Dữ liệu chỉ có hai điểm, $-1$ và $+1$, khả năng ngang nhau. Ai đó chọn một điểm, cộng nhiễu có độ lệch chuẩn $\sigma$, rồi đưa bạn kết quả $x=0{,}5$. Điểm gốc là điểm nào?

Nếu $\sigma=0{,}5$, gần như chắc chắn là $+1$. Nếu $\sigma=2$, nhiễu lớn tới mức hai khả năng gần ngang nhau. Trung bình hậu nghiệm, tức lời đoán tốt nhất, bằng $\tanh(x/\sigma^2)$. Nó là 0,964 khi $\sigma=0{,}5$, là 0,462 khi $\sigma=1$, và 0,124 khi $\sigma=2$.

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

Đọc xuôi: muốn khử nhiễu tốt nhất theo nghĩa bình phương sai số, hãy leo dốc trên log mật độ một đoạn $\sigma^2$. Đọc ngược: có một mạng khử nhiễu tốt là có luôn score. Mô hình đoán $\epsilon$ của [DDPM](lesson:df-ddpm) vì thế vẫn đang học score, chỉ khác hệ số $-1/\sigma$.

Chứng minh ngắn hơn bạn nghĩ. Mật độ sau nhiễu là trung bình của các Gaussian đặt tại từng điểm $x_0$. Lấy đạo hàm theo $x$, mỗi Gaussian sinh ra thêm thừa số $(x_0-x)/\sigma^2$. Để có đạo hàm của log, ta chia cho chính mật độ ấy, và trung bình thường biến thành trung bình có điều kiện của $(x_0-x)/\sigma^2$ khi đã biết $x$. Nhân $\sigma^2$, chuyển $x$ sang vế kia là xong. Bạn nên tự viết ba dòng này một lần ra giấy.

## DF3.3 | Học được score mà chưa từng nhìn thấy nó

Có một vướng mắc. Muốn dạy mạng đoán score thì phải có đáp án, mà đáp án là đạo hàm của $\log p(x)$, thứ chẳng ai biết khi $x$ là ảnh.

**Denoising score matching** lách qua bằng một mục tiêu thay thế: $-\epsilon/\sigma$ của đúng cặp vừa tạo ra. Con số này ta biết, vì chính ta rút $\epsilon$. Nhìn từng mục tiêu riêng lẻ thì rất thất vọng, chúng nhảy lung tung. Lab gom những mẫu rơi quanh $x=0{,}5$ và được 9.619 mục tiêu với độ lệch chuẩn tới 0,896. Nhưng trung bình của chúng là $-0{,}055$, trong khi score thật là $-0{,}038$. Khoảng chênh ấy cỡ nhiễu thống kê: với từng ấy mẫu, sai số chuẩn của trung bình vào khoảng 0,009.

Đó là lý do mẹo này chạy được. Hồi quy theo bình phương sai số luôn hội tụ về trung bình có điều kiện của mục tiêu. Mà trung bình ấy, theo Tweedie, chính là score. Bạn sẽ gặp lại nguyên vẹn mẹo này ở [flow matching](lesson:df-flow-matching).

:::warn Loss nhỏ nhất có thể vẫn lớn hơn 0
Mục tiêu tự nó đã có nhiễu, nên dù mạng học được score hoàn hảo, loss vẫn còn lại phần nhiễu ấy. Loss dừng ở 0,8 có thể là của một mô hình hoàn hảo. Đừng vội tăng cỡ mạng chỉ vì nó không về 0.
:::

## DF3.4 | Leo dốc để lấy mẫu, và một điểm mù

Có score rồi thì sinh mẫu thế nào? Cách tự nhiên là leo dốc kèm rung lắc: mỗi bước dịch một chút theo score, rồi thêm một chút nhiễu để khỏi đứng im trên đỉnh. Đó là thuật toán Langevin. Chạy đủ lâu, phân phối của các điểm tiến tới $p$.

Khổ nỗi "đủ lâu" có thể lâu đến vô tận. Đặt hai cụm dữ liệu ở $-4$ và $+4$ với tỉ lệ 80/20. Score tại $x=3{,}5$ là 2,0. Đổi tỉ lệ thành 20/80, score ở đó vẫn là 2,0. Giống người bịt mắt leo đồi: dưới chân dốc bao nhiêu thì họ biết, còn ngọn đồi bên kia thung lũng to hay nhỏ thì không. Về mặt công thức, hằng số tỉ lệ biến mất khi ta lấy đạo hàm của log.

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

Nếu bạn đã quen với [reverse KL](lesson:kl) trong distillation cho LLM, ở đây có một sự tương đồng đáng để ý. Với LLM, ta đọc được log-xác suất của từng token nên so sánh trực tiếp. Với mô hình ảnh, ta chỉ đọc được độ dốc, nên phải đi đường vòng qua score.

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
Q: Dữ liệu là $-1$ và $+1$, $\sigma=1$, quan sát $x=0{,}5$. Trung bình hậu nghiệm của điểm gốc là bao nhiêu?
*A) $\tanh(0{,}5)\approx0{,}462$
B) 0
C) 1,0
D) 0,5
E: Công thức là $\tanh(x/\sigma^2)$ với $\sigma=1$. Tính bằng Tweedie, tức $x$ cộng $\sigma^2$ nhân score, cũng ra đúng số này.

Q: Mạng đoán $\epsilon$ liên hệ với score thế nào?
A) Không có liên hệ gì
B) Score bằng $\epsilon$ dự đoán cộng $x$
C) Score xấp xỉ $\epsilon$ dự đoán nhân $\sigma$
*D) Score xấp xỉ âm $\epsilon$ dự đoán chia $\sigma$
E: Trung bình của $x_0$ vừa bằng $x-\sigma\,\mathbb E[\epsilon\mid x]$, vừa bằng $x+\sigma^2$ nhân score. So hai vế là ra.

Q: Loss của denoising score matching dừng ở 0,8. Ta nói được gì?
*A) Chưa đủ để kết luận mô hình kém
B) Mô hình đã hỏng
C) Learning rate quá nhỏ
D) Score bằng 0,8
E: Mục tiêu $-\epsilon/\sigma$ có phương sai riêng, nên ngay cả mạng hoàn hảo cũng còn loss. Phải so với mức tối thiểu ấy, không so với 0.

Q: Hai cụm ở xa nhau có tỉ lệ 80/20. Đổi thành 20/80 thì score ở sát cụm bên phải thay đổi ra sao?
A) Về 0
B) Đổi dấu
C) Tăng gấp bốn
*D) Gần như không đổi
E: Ở sát một cụm, tỉ lệ chỉ là hằng số nhân vào mật độ. Lấy log thành phép cộng, lấy đạo hàm thì nó biến mất.

Q: Vì sao Langevin với nhiễu giảm dần cho tỉ lệ các cụm đúng hơn?
A) Vì nó dùng nhiều điểm xuất phát hơn
B) Vì nó bỏ bước cộng nhiễu
*C) Vì ở mức nhiễu lớn, các cụm nhòe vào nhau nên điểm qua lại được
D) Vì score lớn hơn ở mức nhiễu lớn
E: Tỉ lệ được sắp xếp xong từ lúc các điểm còn đi lại tự do. Trong lab, một mức nhiễu cho 47%, giảm dần cho 24%, còn đáp số đúng là 20%.

Q: Vì sao score học được có thể sai nặng trong thung lũng giữa hai cụm?
A) Vì mạng bỏ qua các $x$ âm
*B) Vì ít mẫu huấn luyện rơi vào đó nên loss hầu như không phạt
C) Vì $\sigma$ bằng 0 ở đó
D) Vì gradient luôn bằng 0
E: Mạng chỉ được sửa ở nơi có dữ liệu. Chỗ vắng mẫu, nó đoán gì loss cũng gần như không đổi.
[[/]]
