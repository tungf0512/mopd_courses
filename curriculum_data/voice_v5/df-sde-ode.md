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
.pre DF3 về score và Langevin, DF1 về hai trường vận tốc cho cùng một dãy phân phối.
.next DF5 học thẳng vận tốc, DF9 dùng SDE để làm RL.
[[/]]

Ở [DF3](lesson:df-score) ta đã có mạng score: đứng ở đâu, nó cũng chỉ được hướng về nơi dữ liệu dày hơn. Còn thiếu một việc là dùng những mũi tên ấy để đi từ nhiễu về dữ liệu.

## DF4.1 | Cùng một mạng, hai người ra hai kiểu kết quả

Hai người cầm cùng một mạng score đã huấn luyện. Người thứ nhất sinh ảnh bằng một phương trình tất định: cho cùng nhiễu ban đầu, lần nào cũng ra cùng một ảnh. Người thứ hai thêm chút nhiễu mới ở mỗi bước, nên chạy bốn lần từ cùng một điểm thì được bốn ảnh. Cả hai đều nói mình lấy mẫu từ phân phối mà mạng đã học. Ai đúng?

Cả hai cùng đúng. Trong lab một chiều ở cuối bài, ta cho cả hai xuất phát tại $1{,}0$. ODE trả về $-0{,}77$ cả bốn lần. SDE trả về $-0{,}91$, $1{,}06$, $-1{,}6$ và $-1{,}5$.

Nhìn từng đường đi thì hai cách khác hẳn nhau. Nhưng hãy gom hàng nghìn điểm lại rồi đếm xem bao nhiêu điểm rơi vào mỗi cụm: tỉ lệ ở hai bên giống nhau. "Cùng phân phối" là lời hứa về cả đám đông, còn từng điểm riêng lẻ thì được phép đi khác. Bạn đã thấy một cảnh như vậy ở DF1.4, khi đám mây tròn xoay tít mà đứng xa nhìn cứ như đứng yên.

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

Trong đó $s_\theta(x,\sigma_a)$ là score mà mạng đoán tại chỗ đang đứng, còn $z$ là nhiễu chuẩn vừa rút. Vặn $\lambda=0$ thì số hạng nhiễu biến mất, ta có **probability flow ODE**, phương trình vi phân thường, không có gì ngẫu nhiên. Vặn $\lambda=1$ thì ta có SDE đảo ngược, phương trình vi phân có nhiễu.

Thêm nhiễu mà phân phối không hỏng, vì $\lambda$ xuất hiện ở cả hai chỗ. Nhiễu làm đám mây điểm nở ra, còn phần score tăng thêm kéo nó co lại, và ở mức cả phân phối thì hai tác dụng ấy bù nhau vừa khít. Đây là ý chính trong bài của [Song và cộng sự](https://arxiv.org/abs/2011.13456).

:::slow Bù nhau vừa khít là bù thế nào?
Lấy đám mây Gaussian tâm 0, phương sai $4$. Score tại $x$ là $-x/4$. Cho $\Delta=0{,}2$, $\lambda=1$. So với ODE, phần score tăng thêm là $\tfrac12\times0{,}2\times(-x/4)=-0{,}025x$, tức mọi điểm bị nhân với $0{,}975$. Phương sai tụt còn $4\times0{,}975^2\approx3{,}80$. Nhiễu thêm vào có phương sai $\Delta=0{,}2$, và $3{,}80+0{,}2=4{,}00$. Đám mây về đúng cỡ cũ, dù điểm nào cũng đã nhúc nhích.
:::

Chỗ hay sai khi viết mã là hệ số $\tfrac{1}{2}$. Với ODE, hệ số trước score là $\tfrac{1}{2}$; với SDE, nó là 1. Nếu bạn đi ODE mà dùng nhầm hệ số của SDE, lực kéo mạnh gấp đôi trong khi chẳng có nhiễu nào để bù, và các điểm bị ép quá mức về các đỉnh.

[DDIM](https://arxiv.org/abs/2010.02502) tới cùng chỗ này bằng một con đường khác. Các tác giả chỉ ra cả một họ quá trình không Markov, tức là bước sau được phép nhìn cả ảnh gốc chứ không riêng bước ngay trước, có cùng phân phối ở từng mức nhiễu với DDPM. Loss ở DF2.2 chỉ cần biết $x_t$ trông ra sao ở từng mức, không hỏi các mức nối với nhau thế nào. Vì vậy mạng đã huấn luyện cho DDPM dùng lại được ngay, và có thể cho lượng nhiễu mới bằng 0.

## DF4.3 | Đi ít bước thì chuyện gì xảy ra?

Lời hứa "cùng phân phối" ở trên chỉ chính xác khi bước nhỏ vô cùng, mà ngoài đời ta chỉ có vài chục bước, nên phải đo. Trong lab, dữ liệu thật có 30% số điểm ở bên phải và độ lệch chuẩn $0{,}94$. Ta xem mỗi cách lấy mẫu ra tỉ lệ bao nhiêu:

- 4 bước: ODE cho 39%, SDE cho 41%. Độ lệch chuẩn là $1{,}32$ và $1{,}11$.
- 10 bước: 34% và 35%.
- 40 bước: 30% và 31%.
- 120 bước: 30% và 32%.

Khi số bước đủ lớn, hai cách trùng nhau, phần chênh còn lại nằm trong mức dao động của 3.000 mẫu. Khi chỉ có 4 bước, cả hai cùng sai khá xa.

Trên các mô hình ảnh thật, người ta thường thấy ODE dễ chịu hơn khi có rất ít bước: đường tất định trơn, nên dùng được các solver bậc cao. SDE thì thường cho chất lượng cuối tốt hơn nếu được đi nhiều bước. Ví dụ một chiều của ta quá đơn giản để thấy rõ thứ tự ấy, vì vậy đừng lấy bảng số trên làm bằng chứng cho bên nào.

## DF4.4 | Nhiễu giúp quên lỗi

Nếu hai cách cùng phân phối, vì sao trên mô hình thật SDE lại hay thắng khi được đi nhiều bước? Lời hứa ấy còn cần một điều kiện nữa: score phải đúng. Mạng thật thì có sai, nên hãy thử làm hỏng quá trình một cách có chủ ý. Giả sử tới giữa đường, vì mạng sai, cả đám điểm bị lệch đi $+1{,}0$. Lab đẩy lệch đúng như vậy ở mức nhiễu 1 rồi cho đi tiếp. Tới đích, ODE còn giữ $0{,}76$ của độ lệch, SDE chỉ còn $0{,}55$.

ODE là một ánh xạ một-một: hai điểm khác nhau ở giữa đường thì tới đích vẫn khác nhau, nên lỗi được chở theo tới cùng. (Nó co từ $1$ còn $0{,}76$ vì cả đám điểm co lại trên đường về, chứ ODE không quên gì cả.) SDE thì liên tục trộn nhiễu mới vào rồi dùng score kéo về, nên nó dần quên mình từng đứng ở đâu, quên cả lỗi.

Cái quên ấy có giá. So với ODE, SDE dùng score nhiều gấp đôi, nên nếu chính score sai thì nó cũng rước thêm lỗi nhiều hơn. [EDM](https://arxiv.org/abs/2206.00364) khảo sát đánh đổi này rất cẩn thận và thấy lượng nhiễu tốt nhất phụ thuộc vào từng mô hình.

Từ đó có một phép thử nhanh cho mô hình của bạn. Giữ mạng cố định, giữ số lần gọi mạng cố định, rồi quét $\lambda$ qua $0$, $0{,}5$ và $1$. Kết quả tốt lên khi tăng $\lambda$ thì nhiều khả năng lỗi đang tích lại dọc đường. Kết quả xấu đi thì nhiều khả năng bước của bạn còn quá dài, hoặc chính score đang sai.

:::far SDE bằng ODE cộng Langevin
Lấy bước có $\lambda$ trừ đi bước ODE, còn lại $\tfrac{\lambda^2}{2}\Delta\,s_\theta+\lambda\sqrt\Delta\,z$. Đó đúng là một bước Langevin ở DF3.4: nhích theo score, rồi rung. Langevin giữ nguyên phân phối của mức nhiễu đang đứng, nên chen thêm bao nhiêu cũng không hỏng đích. Nó cũng quên chỗ xuất phát, giống người đi dạo ở [M3](lesson:math-markov): vài bước đầu còn phụ thuộc nơi thả, đi lâu thì không.
:::

## DF4.5 | Việc nào hợp với cách nào?

Một bên nhớ đường, một bên quên lỗi. Nhìn việc cần làm xem nó cần nhớ hay cần quên, bạn sẽ chọn được:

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
Q: Bạn đặt $\lambda=0$ trong công thức chung của một bước lấy mẫu. Bước đi trở thành gì?
A) Langevin ở một mức nhiễu cố định
*B) Probability flow ODE, hệ số score $\tfrac{1}{2}$
C) SDE đảo ngược, hệ số score bằng 1
D) Đi theo score với hệ số 1, không có nhiễu
>A) Langevin đứng yên ở một mức nhiễu và luôn có nhiễu. Ở đây mỗi bước rút phương sai từ $\sigma_a$ xuống $\sigma_b$, còn $\lambda=0$ xóa hẳn số hạng nhiễu.
>C) SDE đảo ngược ứng với $\lambda=1$. Với $\lambda=0$, hệ số $(1+\lambda^2)/2$ chỉ còn $\tfrac{1}{2}$ và số hạng nhiễu biến mất.
>D) Bạn đã bỏ nhiễu nhưng quên rằng hệ số trước score cũng đổi theo $\lambda$. Ở $\lambda=0$ nó là $\tfrac{1}{2}$, không phải 1.
E: Thay $\lambda=0$: số hạng $\lambda\sqrt{\Delta}\,z$ biến mất và hệ số $(1+\lambda^2)/2$ còn $\tfrac{1}{2}$, nên đường đi hoàn toàn tất định. Bỏ nhiễu mà vẫn giữ hệ số 1 là một lỗi cài đặt, không phải ODE.
S: DF4.2

Q: Bạn viết bộ lấy mẫu ODE nhưng để hệ số trước score bằng 1, như của SDE, và không thêm nhiễu. Đám mẫu cuối cùng trông thế nào so với dữ liệu thật?
A) Không đổi gì, vì phân phối vẫn được giữ
*B) Các điểm bị ép quá mức về các đỉnh
C) Đám điểm nở rộng hơn dữ liệu thật
D) Mỗi lần chạy lại ra một ảnh khác nhau
>A) Phân phối chỉ được giữ khi cả hai chỗ chứa $\lambda$ cùng đổi. Ở đây lực kéo đã tăng mà không có nhiễu nào để bù.
>C) Nở ra là việc của nhiễu, mà bộ lấy mẫu này không thêm nhiễu. Hệ số score lớn hơn chỉ làm lực kéo về các đỉnh mạnh hơn.
>D) Bước đi không có $z$ nào, nên cùng điểm đầu vẫn ra cùng kết quả. Hệ số sai làm lệch phân phối chứ không thêm ngẫu nhiên.
E: Hệ số 1 là của SDE, nơi phần kéo thêm được nhiễu mới bù lại. Bỏ nhiễu mà giữ hệ số ấy thì lực kéo mạnh gấp đôi mà không có gì làm đám điểm nở ra, nên các điểm bị dồn về các đỉnh.
S: DF4.2

Q: Lab đẩy cả đám điểm lệch $+1{,}0$ ở giữa đường rồi cho đi tiếp. Tới đích, ODE còn giữ $0{,}76$ của độ lệch, SDE chỉ còn $0{,}55$. Điều gì giải thích chênh lệch này?
A) SDE được dùng một score chính xác hơn ODE
B) Nhiễu mới của SDE triệt tiêu đúng phần lệch
C) Nhiễu của SDE che bớt độ lệch khi đo
*D) SDE trộn nhiễu mới rồi kéo về nên quên dần
>A) Hai cách dùng cùng một mạng score. SDE dùng score nhiều gấp đôi, nên nếu score sai nó còn rước thêm lỗi chứ không bớt.
>B) Nhiễu có trung bình 0, tự nó không trừ được một độ lệch $+1{,}0$. Phải có phần score kéo về thì dấu vết cũ mới mờ dần.
>C) Độ lệch được đo trên cả đám điểm, nên nhiễu ngẫu nhiên tự triệt tiêu khi lấy trung bình. Con số $0{,}55$ là phần lệch thật còn lại.
E: ODE là ánh xạ một-một, nên hai điểm khác nhau ở giữa đường vẫn khác nhau ở đích và lỗi được chở theo tới cùng. SDE liên tục trộn nhiễu mới rồi dùng score kéo về, nên nó quên dần chỗ đứng cũ, quên cả lỗi.
S: DF4.4

Q: Bạn cần đưa một ảnh thật ngược về nhiễu, rồi từ nhiễu đó sinh lại đúng ảnh ấy để chỉnh sửa. Chọn cách nào?
*A) ODE, vì đi ngược được đúng đường tất định
B) SDE, vì nhiễu giúp quên lỗi trên đường về
C) Cách nào cũng được, vì cùng một phân phối
D) SDE với $\lambda$ nhỏ, giữ được phần lớn ảnh gốc
>B) Quên lỗi cũng là quên điểm xuất phát. Bài toán này cần nhớ đúng đường đi để quay về đúng ảnh cũ.
>C) "Cùng phân phối" là lời hứa về cả đám đông. Ở đây bạn cần một ảnh cụ thể quay về đúng chính nó.
>D) Chỉ cần $\lambda>0$ là mỗi bước có nhiễu mới, nên đường về không còn lần lại đường đi. Ảnh sinh lại sẽ lệch khỏi ảnh gốc.
E: Đường tất định là ánh xạ một-một, nên đi được cả hai chiều: ảnh thành nhiễu rồi nhiễu thành đúng ảnh ấy. Khi mỗi bước có nhiễu mới, dù ít, bạn không lần lại được đúng đường cũ.
S: DF4.5

Q: Báo cáo thứ nhất dùng 20 bước Heun, báo cáo thứ hai dùng 40 bước Euler, cả hai không có guidance. Chi phí tính toán của hai bên so với nhau ra sao?
A) Bên Heun rẻ gấp đôi, vì chỉ đi 20 bước
B) Bên Heun đắt gấp bốn, vì gọi mạng bốn lần
*C) Gần bằng nhau, cùng khoảng 40 lần gọi mạng
D) Chưa so được khi chưa biết lịch $\sigma$ của mỗi bên
>A) Bạn đã đếm bước. Chi phí nằm ở số lần gọi mạng, và Heun gọi mạng hai lần trong mỗi bước.
>B) Gọi mạng bốn lần mỗi bước là của solver bậc bốn. Heun là bậc hai, mỗi bước gọi hai lần.
>D) Lịch $\sigma$ ảnh hưởng tới chất lượng, không ảnh hưởng tới chi phí. Chi phí chỉ tùy số lần gọi mạng.
E: Heun gọi mạng hai lần mỗi bước, nên 20 bước Heun tốn khoảng 40 lần gọi, ngang 40 bước Euler. Vì thế báo cáo phải ghi số lần gọi mạng chứ không chỉ số bước; có guidance thì con số còn nhân thêm.
S: DF4.6

Q: Đồng nghiệp chạy mỗi cách bốn lần từ cùng một nhiễu ban đầu rồi đếm số ảnh khác nhau: ODE ra 1, SDE ra 4. Kết luận nào đứng vững?
*A) Phép đo chỉ cho biết cách nào có thêm nhiễu
B) ODE kém đa dạng hơn SDE ở mức phân phối
C) SDE tìm ra được những mode mà ODE đã bỏ sót
D) Muốn ODE đa dạng thì phải đi nhiều bước hơn
>B) Mọi ngẫu nhiên của ODE nằm ở điểm đầu, mà điểm đầu đã bị giữ nguyên. Đổi nhiễu ban đầu thì ODE cũng ra nhiều ảnh khác nhau.
>C) Nếu score chính xác, hai cách cho cùng một phân phối, nên SDE không có mode nào mà ODE thiếu.
>D) Số bước ảnh hưởng tới sai số, không thêm ngẫu nhiên. Cùng một điểm đầu thì ODE đi bao nhiêu bước cũng ra một ảnh.
E: Giữ nguyên điểm đầu thì ODE luôn ra một ảnh còn SDE ra nhiều ảnh, dù phân phối của hai cách như nhau. Muốn đo độ đa dạng, hãy đổi nhiễu ban đầu ở cả hai cách.
S: DF4.7
[[/]]
