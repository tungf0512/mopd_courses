@lesson df-sde-ode | DF4 | Hai Cách Đi Về: Probability Flow ODE Và SDE Đảo Ngược
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.ul.p.h3.p.p.p.h3.ul.h3.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Hai đường về từ nhiễu: ODE tất định và SDE có nhiễu
@short
ODE và SDE khi lấy mẫu
@lede
Hai người dùng chung một mạng score. Một người chạy bao nhiêu lần cũng ra đúng một ảnh, người kia chạy bốn lần ra bốn ảnh. Vậy mà cả hai đều đang lấy mẫu từ cùng một phân phối.
@studio
- Đồng nghiệp bảo: "ODE tất định thì ảnh sinh ra phải kém đa dạng." Bạn giải thích lại thế nào cho đúng?
- Tự viết một bước lấy mẫu với $\lambda=0{,}5$, $\Delta=0{,}2$, score bằng $-1$, $x=2$ và $z=0{,}3$. Điểm mới nằm ở đâu, phần nào do score, phần nào do nhiễu?
- Lập bảng thí nghiệm so ODE với SDE ở 8, 16 và 64 lần gọi mạng. Ghi rõ những thứ phải giữ cố định để phép so công bằng.
@body

[[0 meaning]]
.why Có mạng score rồi, bạn vẫn còn một lựa chọn: đi từ nhiễu về dữ liệu theo đường tất định, hay vừa đi vừa thêm nhiễu mới. Lựa chọn này quyết định ảnh có lặp lại được không, lỗi giữa đường có tự phai không, và sau này có làm RL được không.
.learn
- Viết một bước lấy mẫu có núm vặn $\lambda$ đi từ ODE sang SDE.
- Đọc sai số theo số bước mà không đổ lỗi nhầm chỗ.
- Chọn ODE hay SDE dựa trên việc bạn cần làm.
.pre DF3 về score.
.next DF5 học thẳng vận tốc, DF9 dùng SDE để làm RL.
[[/]]

Ở [DF3](lesson:df-score) ta đã có mạng score: đứng ở đâu, nó cũng chỉ được hướng về nơi dữ liệu dày hơn. Còn thiếu một việc là dùng những mũi tên ấy để đi từ nhiễu về dữ liệu.

## DF4.1 | Cùng một mạng, hai người ra hai kiểu kết quả

Hai người cầm cùng một mạng score đã huấn luyện. Người thứ nhất sinh ảnh bằng một phương trình tất định: cho cùng nhiễu ban đầu, lần nào cũng ra cùng một ảnh. Người thứ hai thêm chút nhiễu mới ở mỗi bước, nên chạy bốn lần từ cùng một điểm thì được bốn ảnh. Cả hai đều nói mình lấy mẫu từ phân phối mà mạng đã học. Ai đúng?

Cả hai cùng đúng. Trong lab một chiều ở cuối bài, ta cho cả hai xuất phát tại $1{,}0$. ODE trả về $-0{,}77$ cả bốn lần. SDE trả về $-0{,}91$, $1{,}06$, $-1{,}6$ và $-1{,}5$.

Nhìn từng đường đi thì hai cách khác hẳn nhau. Nhưng hãy gom hàng nghìn điểm lại rồi đếm xem bao nhiêu điểm rơi vào mỗi cụm: tỉ lệ ở hai bên giống nhau. "Cùng phân phối" là lời hứa về cả đám đông, còn từng điểm riêng lẻ thì được phép đi khác.

[[4 anim]]
% scene=odesde id=anim-df-sde-ode-1
.lens Giữ nguyên điểm đầu, đổi bộ lấy mẫu, rồi đếm xem có bao nhiêu kết quả khác nhau.
[[/]]

## DF4.2 | Một núm vặn nối hai cách

Hai cách ấy gần nhau tới mức viết chung được trong một công thức. Mỗi bước, ta đi từ mức nhiễu $\sigma_a$ xuống mức thấp hơn $\sigma_b$. Gọi $\Delta=\sigma_a^2-\sigma_b^2$ là lượng phương sai nhiễu được rút đi trong bước đó, và gọi $\lambda$ là núm vặn cho biết ta muốn thêm bao nhiêu nhiễu mới:

[[7 formula]]
% công thức (giữ nguyên): x\leftarrow x+\frac{1+\lambda^2}{2}\,\Delta\;s_\theta(x,\sigma_a)+\lambda\sqrt{\Delta}\;z,\qquad z\sim\mathcal N(0,1)
.cap Mỗi bước gồm hai phần: đi theo mũi tên score, rồi rung thêm một chút với độ lớn do $\lambda$ quyết định.
[[/]]

Vặn $\lambda=0$ thì số hạng nhiễu biến mất, ta có **probability flow ODE**. Vặn $\lambda=1$ thì ta có SDE đảo ngược. Vì sao thêm nhiễu mà phân phối không hỏng? Vì $\lambda$ xuất hiện ở cả hai chỗ. Nhiễu làm đám mây điểm nở ra, còn phần score tăng thêm kéo nó co lại, và ở mức cả phân phối thì hai tác dụng ấy bù nhau vừa khít. Đây là ý chính trong bài của [Song và cộng sự](https://arxiv.org/abs/2011.13456).

Chỗ hay sai khi viết mã là hệ số $\tfrac{1}{2}$. Với ODE, hệ số trước score là $\tfrac{1}{2}$; với SDE, nó là 1. Nếu bạn đi ODE mà dùng nhầm hệ số của SDE, lực kéo mạnh gấp đôi trong khi chẳng có nhiễu nào để bù, và các điểm bị ép quá mức về các đỉnh.

[DDIM](https://arxiv.org/abs/2010.02502) tới cùng chỗ này bằng một con đường khác. Các tác giả chỉ ra cả một họ quá trình không Markov có cùng phân phối ở từng mức nhiễu với DDPM. Nhờ vậy, mạng đã huấn luyện cho DDPM dùng lại được ngay, không cần học thêm, và có thể cho lượng nhiễu mới bằng 0.

## DF4.3 | Đi ít bước thì chuyện gì xảy ra?

Lời hứa "cùng phân phối" ở trên chỉ chính xác khi bước nhỏ vô cùng. Ngoài đời ta chỉ có vài chục bước. Vậy phải đo. Trong lab, dữ liệu thật có 30% số điểm ở bên phải và độ lệch chuẩn $0{,}94$. Ta xem mỗi cách lấy mẫu ra tỉ lệ bao nhiêu:

- 4 bước: ODE cho 39%, SDE cho 41%. Độ lệch chuẩn là $1{,}32$ và $1{,}11$.
- 10 bước: 34% và 35%.
- 40 bước: 30% và 31%.
- 120 bước: 30% và 32%.

Khi số bước đủ lớn, hai cách trùng nhau, phần chênh còn lại nằm trong mức dao động của 3.000 mẫu. Khi chỉ có 4 bước, cả hai cùng sai khá xa.

Trên các mô hình ảnh thật, người ta thường thấy ODE dễ chịu hơn khi có rất ít bước: đường tất định trơn, nên dùng được các solver bậc cao. SDE thì thường cho chất lượng cuối tốt hơn nếu được đi nhiều bước. Ví dụ một chiều của ta quá đơn giản để thấy rõ thứ tự ấy, vì vậy đừng lấy bảng số trên làm bằng chứng cho bên nào.

## DF4.4 | Nhiễu giúp quên lỗi

Nhưng thêm nhiễu thì có gì hay mà SDE lại thắng khi nhiều bước? Hãy thử làm hỏng quá trình một cách có chủ ý. Giả sử tới giữa đường, vì mạng sai, cả đám điểm bị lệch đi $+1{,}0$. Lab đẩy lệch đúng như vậy ở mức nhiễu 1 rồi cho đi tiếp. Tới đích, ODE còn giữ $0{,}76$ của độ lệch, SDE chỉ còn $0{,}55$.

ODE là một ánh xạ một-một: hai điểm khác nhau ở giữa đường thì tới đích vẫn khác nhau, nên lỗi được chở nguyên theo. SDE thì liên tục trộn nhiễu mới vào rồi dùng score kéo về, nên nó dần quên mình từng đứng ở đâu, quên cả lỗi.

Cái quên ấy có giá. So với ODE, SDE dùng score nhiều gấp đôi. Nếu chính score sai thì nó cũng rước thêm lỗi nhiều hơn. [EDM](https://arxiv.org/abs/2206.00364) khảo sát đánh đổi này rất cẩn thận và thấy lượng nhiễu tốt nhất phụ thuộc vào từng mô hình.

Từ đó có một phép thử nhanh cho mô hình của bạn. Giữ mạng cố định, giữ số lần gọi mạng cố định, rồi quét $\lambda$ qua $0$, $0{,}5$ và $1$. Kết quả tốt lên khi tăng $\lambda$ thì nhiều khả năng lỗi đang tích lại dọc đường. Kết quả xấu đi thì bước của bạn còn quá dài.

## DF4.5 | Việc nào hợp với cách nào?

Giờ bạn đủ cơ sở để chọn theo việc cần làm, thay vì theo thói quen:

- **Mã hóa ngược** một ảnh thật thành nhiễu rồi chỉnh sửa: chọn ODE, vì đường tất định đi ngược lại được.
- **Tính likelihood**: chọn ODE, dùng công thức phân kỳ ở [DF1](lesson:df-transport).
- **Cần xác suất của từng bước để làm RL**: chọn SDE. Một bước tất định không có mật độ, nên không có gì để lấy log. [DF9](lesson:df-rl) dựa hẳn vào điều này.
- **So hai prompt trên cùng một nhiễu**: chọn ODE, để mọi khác biệt trên ảnh đều đến từ prompt.
- **Muốn nhiều biến thể quanh một bố cục có sẵn**: chọn SDE, bắt đầu từ một mức nhiễu giữa đường.

## DF4.6 | Lịch bước quan trọng ngang với công thức

Giả sử bạn có đúng 20 bước. Rải chúng thế nào? Chia đều theo thời gian nghe tự nhiên nhưng thường phí. Phần lớn độ cong của đường đi nằm ở mức nhiễu thấp và trung bình, lúc điểm đang quyết định sẽ về cụm nào. Vì vậy lab chia đều theo $\sigma^{1/3}$, cách này dành nhiều bước hơn cho phía ít nhiễu.

Khi thử nghiệm, mỗi lần chỉ nên đổi một thứ. Nếu bạn đổi solver và đổi lịch cùng lúc, bạn sẽ không biết phần cải thiện đến từ đâu.

Một báo cáo tái lập được cần ghi bốn thứ: $\lambda$, lịch $\sigma$, giá trị $\sigma$ nhỏ nhất, và số lần **gọi mạng**. Chú ý thứ cuối: nó khác với số bước, vì solver bậc hai gọi mạng hai lần trong một bước. Thiếu một trong bốn thì người khác rất khó làm lại con số chất lượng của bạn.

## DF4.7 | "Tất định" không có nghĩa là "kém đa dạng"

Nghe chữ "tất định", nhiều người kết luận ngay rằng ODE sinh ra ảnh đơn điệu. Suy nghĩ ấy dễ hiểu, vì chạy lại thì ra đúng ảnh cũ. Nhưng toàn bộ sự ngẫu nhiên của ODE nằm ở điểm xuất phát: đổi nhiễu ban đầu là bạn có ảnh khác.

Chiều ngược lại cũng vậy. Nếu score chính xác, SDE không tìm ra mode nào mà ODE không có. Vì thế khi đo độ đa dạng, hãy đổi nhiễu ban đầu ở cả hai cách. Giữ nguyên một điểm đầu rồi đếm số ảnh khác nhau thì bạn chỉ đang đo xem bộ lấy mẫu có thêm nhiễu hay không.

[[25 code]]
.title DF4 · Hai cách lấy mẫu trên dữ liệu một chiều
.prompt Trước khi chạy, hãy đoán: với 4 bước, tỉ lệ điểm ở bên phải sẽ cao hơn hay thấp hơn 30%? Chạy xong, đổi hệ số của ODE từ $\tfrac{1}{2}$ thành 1 và xem độ lệch chuẩn thay đổi ra sao.
.explain Đoạn mã chạy trong vài giây trên CPU và in lại mọi con số ở DF4.1, DF4.3 và DF4.4. Score ở đây được tính chính xác từ hai cụm tự đặt, nên mọi sai lệch bạn thấy đều do cách lấy mẫu, không do mạng học kém.
[[/]]

[[26 conceptlab]]
% model=mc id=clab-df-sde-ode
.lens Tỉ lệ cụm phải đếm từ một số mẫu hữu hạn. Thử xem cần bao nhiêu mẫu mới phân biệt được 30% với 32%.
[[/]]

[[27 summary]]
.items
- Nhiễu thêm vào làm đám điểm nở ra, phần score thêm vào kéo nó co lại. Hai bên bù nhau nên phân phối ở mỗi mức nhiễu giữ nguyên, dù $\lambda$ bằng bao nhiêu.
- ODE chở lỗi giữa đường tới tận đích. SDE quên lỗi dần, nhưng phải dùng score nhiều hơn.
- Bước tất định không có mật độ, nên muốn làm RL thì mỗi bước phải có nhiễu.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: Trong công thức chung, vặn $\lambda=0$ thì ta được gì?
A) Langevin ở một mức nhiễu
*B) Probability flow ODE
C) SDE đảo ngược
D) DDPM gốc
E: Số hạng ngẫu nhiên biến mất và hệ số trước score còn $\tfrac{1}{2}$, nên đường đi hoàn toàn tất định.

Q: Bạn đi ODE nhưng lỡ dùng hệ số score của SDE. Mẫu sẽ ra sao?
A) Không thay đổi gì, vì phân phối vẫn được giữ
*B) Các điểm bị ép quá mức về các đỉnh
C) Các điểm đi ngược về phía nhiễu
D) Đám điểm nở rộng hơn dữ liệu thật
E: Lực kéo lớn gấp đôi, trong khi không có nhiễu mới để bù lại.

Q: Giữa đường cả đám bị lệch $+1{,}0$. Tới đích, ODE còn $0{,}76$ còn SDE chỉ còn $0{,}55$. Vì sao?
A) SDE dùng một score chính xác hơn
B) ODE không dùng tới score
C) ODE đi nhiều bước hơn
*D) SDE trộn nhiễu mới và kéo về mạnh hơn, nên quên dần
E: ODE là ánh xạ một-một, nên hai điểm khác nhau ở giữa đường vẫn khác nhau ở đích. SDE thì xóa dần dấu vết của chỗ đứng cũ.

Q: Bạn cần đưa một ảnh thật ngược về nhiễu rồi sinh lại chính nó. Chọn cách nào?
*A) ODE
B) SDE với $\lambda=1$
C) Cách nào cũng như nhau
D) Langevin ở một mức nhiễu
E: Đường tất định đi được cả hai chiều. Khi có nhiễu mới ở mỗi bước, bạn không lần lại đúng đường cũ được.

Q: Một báo cáo ghi "20 bước Heun". Để so công bằng, bạn cần hỏi thêm điều gì?
A) Ảnh có màu hay đen trắng
B) Batch size lúc huấn luyện
*C) Mạng được gọi bao nhiêu lần
D) Tên của optimizer
E: Heun gọi mạng hai lần mỗi bước, và nếu có guidance thì con số còn nhân thêm.

Q: Chạy ODE bốn lần từ cùng một nhiễu ban đầu thì được mấy ảnh khác nhau?
*A) 1
B) Tùy $\lambda$
C) 2
D) 4
E: Mọi ngẫu nhiên của ODE nằm ở điểm xuất phát. Giữ nguyên điểm ấy thì kết quả cũng giữ nguyên.
[[/]]
