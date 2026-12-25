@lesson df-transport | DF1 | Biến Nhiễu Thành Dữ Liệu: Vận Tốc, Mật Độ Và Phương Trình Liên Tục
@sig meaning.h3.p.p.anim.h3.p.p.h3.p.formula.p.p.p.h3.p.p.ul.h3.p.p.h3.ul.h3.p.code.conceptlab.summary.reflist.quiz
@title
Biến nhiễu thành dữ liệu: vận tốc, mật độ và phương trình liên tục
@short
Vận chuyển xác suất
@lede
Làm sao biến một đám cát hình quả chuông thành một hình khác, khi bạn chỉ được phát cho mỗi hạt cùng một bản chỉ dẫn? Mọi mô hình diffusion và flow matching đều đang học bản chỉ dẫn ấy.
@studio
- Giải thích phương trình liên tục cho một người bạn, dùng hình ảnh hành khách ra vào một nhà ga.
- Nguồn vẫn là $\mathcal N(0,1)$, nhưng đích là $\mathcal N(2,2^2)$. Viết vận tốc, tính vị trí cuối của hạt $x_0=-1$ và log mật độ của hạt đó thay đổi bao nhiêu.
- Tìm một trường vận tốc trong mặt phẳng giữ nguyên $\mathcal N(0,I)$ mà khác phép xoay trong bài. Vẽ vài mũi tên của nó ra giấy.
@body

[[0 meaning]]
.why Trước khi học cách huấn luyện một mô hình sinh ảnh, ta cần hiểu nó làm gì với xác suất. Bài này theo từng hạt cát chạy theo dòng, rồi lùi ra xa nhìn cả đám, trên một ví dụ mà bạn tính được hết bằng tay.
.learn
- Theo một hạt đi theo dòng và tính vị trí cuối của nó.
- Dùng phương trình liên tục để biết mật độ quanh hạt thay đổi ra sao.
- Chỉ ra hai trường vận tốc khác nhau cho cùng một dãy phân phối.
.pre PB3 về mật độ đổi thế nào khi kéo giãn trục, N4 về cách diffusion và flow matching chạy.
.next DF2 học đi ngược bằng khử nhiễu, DF5 học thẳng vận tốc.
[[/]]

## DF1.1 | Một nắm cát và một bản chỉ dẫn

Bạn có một triệu hạt cát rải theo hình quả chuông quanh số 0. Bạn muốn chúng xếp thành hình khác, ví dụ một quả chuông hẹp hơn quanh số 2.

Gọi tên từng hạt để ra lệnh thì không xuể. May là bạn chỉ cần một bản chỉ dẫn chung: "nếu đang ở vị trí $x$ vào lúc $t$, hãy đi với vận tốc $v(x,t)$". Hạt nào cũng làm theo cùng một bản chỉ dẫn, và sau một giây hình mới hiện ra.

Thay hạt cát bằng bức ảnh, ta có ngay ý tưởng của các mô hình trong chương này. Hình quả chuông là nhiễu, hình mới là dữ liệu thật, và mỗi phương pháp là một cách học bản chỉ dẫn. [Diffusion](lesson:df-ddpm) học nó qua việc khử nhiễu, còn [flow matching](lesson:df-flow-matching) học thẳng vận tốc. Hôm nay ta chưa học gì cả. Ta giả sử đã có bản chỉ dẫn trong tay, và hỏi nó làm gì với xác suất.

[[4 anim]]
% scene=flowmap id=anim-df-transport-1
.lens Theo riêng hạt cam, và nhìn chiều cao của đường xanh đổi khi các hạt bị ép lại gần nhau.
[[/]]

## DF1.2 | Một ví dụ tính được đến tận cùng

Ta viết hẳn một bản chỉ dẫn bằng công thức. Lấy nguồn là $\mathcal N(0,1)$ và đích là $\mathcal N(2,\,0{,}5^2)$. Cách đơn giản nhất để đi từ nguồn tới đích là cho trung bình và độ lệch chuẩn đổi đều theo thời gian: trung bình $m(t)=2t$, độ lệch chuẩn $s(t)=1-0{,}5t$.

Muốn đám cát lúc nào cũng là một quả chuông, chỉ cần mỗi hạt giữ nguyên chỗ đứng tương đối của nó: hạt nào xuất phát cách tâm $z$ độ lệch chuẩn thì lúc nào cũng cách tâm $z$ độ lệch chuẩn. Vị trí của nó vì thế là $x(t)=2t+s(t)\,z$. Đạo hàm theo thời gian cho vận tốc $2-0{,}5\,z$. Nhưng bản chỉ dẫn chỉ được nhìn vị trí, không được hỏi hạt tên gì, nên ta đổi $z$ về $x$ bằng $z=(x-2t)/s(t)$:

$$v(x,t)=2-0{,}5\cdot\frac{x-2t}{s(t)}$$

Số 2 đẩy cả đám cát sang phải. Phân số chính là $z$, cho biết hạt đang cách tâm bao xa, và dấu trừ kéo những hạt ở xa về gần tâm.

Lab cho ba hạt đi theo dòng. Hạt xuất phát ở $-1$ dừng ở 1,5. Hạt ở 0 dừng ở 2. Hạt ở 1,5 dừng ở 2,75. Cả ba khớp với công thức $x_1=2+0{,}5x_0$.

Bạn có để ý thứ tự các hạt vẫn y nguyên không? Đó là chuyện bắt buộc khi chỉ có một chiều. Muốn vượt nhau, hai hạt phải có lúc ở cùng một chỗ. Mà ở cùng chỗ, cùng lúc thì chúng nhận cùng vận tốc, nên từ đó sẽ đi chung mãi mãi.

## DF1.3 | Cát không tự sinh ra, cũng không mất đi

Theo từng hạt thì dễ, nhưng thứ ta quan tâm là hình dạng của cả đám, tức mật độ $p_t(x)$. Làm sao nối hai cách nhìn ấy? Hãy canh một khoảng rất nhỏ quanh $x$. Lượng cát trong đó chỉ thay đổi do cát chảy vào và chảy ra, không có cách nào khác. Viết câu ấy thành công thức, ta được **phương trình liên tục** (bên trái), và hệ quả của nó khi đi theo một hạt (bên phải):

[[10 formula]]
% công thức (giữ nguyên): \frac{\partial p_t(x)}{\partial t}+\nabla\cdot\big(p_t(x)\,v_t(x)\big)=0,\qquad \frac{d}{dt}\log p_t(x_t)=-\nabla\cdot v_t(x_t)
.cap Bên trái: đứng yên một chỗ và đếm cát chảy qua. Bên phải: ngồi trên một hạt và xem quanh mình đông lên hay thưa đi.
[[/]]

Ký hiệu $\nabla\cdot$ là độ phân kỳ. Nó cho biết dòng chảy tại một điểm đang tỏa ra (dương) hay dồn lại (âm). Trong một chiều, nó chỉ là đạo hàm của $v$ theo $x$: hạt đứng trước chạy nhanh hơn hạt đứng sau thì khoảng giữa chúng nở ra. Lab kiểm tra phương trình bên trái bằng sai phân trên 61 điểm, và sai số lớn nhất chỉ $2{,}6\times10^{-8}$.

Phương trình bên phải thì dùng được ngay. Trong ví dụ của ta, vận tốc ép các hạt lại gần nhau, phân kỳ âm, nên mật độ quanh hạt tăng. Lab cộng dồn đại lượng này dọc đường đi và được $\log p_1$ khớp với mật độ của đích.

:::slow Cộng dồn dọc đường thì được bao nhiêu?
Lấy đạo hàm của $v$ theo $x$, chỉ còn $-0{,}5/s(t)$. Lúc đầu $s=1$ nên phân kỳ là $-0{,}5$. Lúc cuối $s=0{,}5$ nên phân kỳ là $-1$. Log mật độ quanh hạt vì vậy tăng lúc đầu với tốc độ $0{,}5$, lúc cuối với tốc độ $1$.

Cộng cả đoạn đường được $\ln2\approx0{,}693$, tức mật độ tăng gấp đôi. Đám cát hẹp lại còn một nửa nên mỗi chỗ dày lên gấp đôi.
:::

Đây vẫn là công thức đổi biến ở [PB3](lesson:pb-density): kéo giãn trục thì mật độ mỏng đi, ép lại thì dày lên. PB3 tính cho một cú kéo duy nhất, còn ở đây ta chia nó thành vô số cú rất nhỏ rồi cộng log lại. Vậy là một mô hình dòng liên tục làm được hai việc: sinh ra mẫu, và cho biết mẫu ấy có likelihood bao nhiêu.

Lên nhiều chiều thì việc thứ hai trở nên đắt. Tính độ phân kỳ cần đường chéo của ma trận Jacobian, tức đạo hàm của từng tọa độ vận tốc theo chính tọa độ ấy, mà một bức ảnh có hàng trăm nghìn chiều. Người ta thường ước lượng nó bằng một vector ngẫu nhiên, tức là chấp nhận nhiễu để đỡ tốn. Vì vậy khi đọc likelihood của một mô hình dòng, bạn hãy hỏi con số ấy được tính chính xác hay ước lượng, và với bao nhiêu bước.

## DF1.4 | Nhiều bản chỉ dẫn cho cùng một bộ phim

Biết bản chỉ dẫn thì suy ra được cả bộ phim, tức dãy phân phối theo thời gian. Đi ngược lại có được không? Xem xong bộ phim, ta có đoán ra đúng bản chỉ dẫn không?

Thử với một đám mây tròn $\mathcal N(0,I)$ trong mặt phẳng. Trường vận tốc bằng 0 giữ nguyên đám mây, tất nhiên rồi. Nhưng trường $(-y,x)$, vốn làm mọi hạt xoay quanh tâm, cũng giữ nguyên nó. Trong lab, mỗi hạt đã đi trung bình 1,21 đơn vị mà phương sai theo trục $x$ vẫn là 1,03, gần như không đổi so với 1. Đứng xa nhìn, bạn không thể biết đám mây đang xoay hay đang đứng yên.

Vậy câu trả lời là không: dãy phân phối từ $p_0$ tới $p_1$ **không** xác định duy nhất vận tốc. Từ đó có mấy hệ quả sẽ theo ta suốt chương:

- Hai mô hình sinh ra cùng một phân phối ảnh vẫn có thể biến cùng một nhiễu thành hai bức ảnh khác hẳn nhau.
- Ta được tự do chọn trường nào dễ học hoặc dễ tính hơn. [DF6](lesson:df-solver-straight) dùng sự tự do đó để có đường đi thẳng hơn.
- Thêm nhiễu đúng cách cũng giữ nguyên dãy phân phối, và [DF4](lesson:df-sde-ode) dựa vào điều này để nối ODE với SDE.

:::far Chuỗi Markov cũng có sự mập mờ này
Lấy hai trạng thái như ở [M3](lesson:math-markov), nửa số người ở mỗi bên. Chuỗi thứ nhất cho mọi người đứng yên. Chuỗi thứ hai bắt mọi người đổi chỗ ở mỗi bước. Đếm người ở từng bên, lúc nào bạn cũng thấy nửa nọ nửa kia, và không biết mình đang nhìn chuỗi nào. MCMC sống nhờ sự tự do đó: có nhiều cách đi giữ nguyên cùng một phân phối đích, nên người ta chọn cách nào trộn nhanh.
:::

## DF1.5 | Sao không học thẳng một hàm biến nhiễu thành ảnh?

Đi từng chút theo vận tốc nghe vòng vèo. Sao không cho mạng nhận nhiễu và trả ra ảnh luôn trong một lần? GAN làm đúng việc đó. Cái khó của nó là không ai biết nhiễu nào phải thành ảnh nào, nên phải nuôi thêm một mạng đối thủ để chỉ đường, và huấn luyện hai mạng đấu nhau rất khó ổn định.

Mô hình dòng thì chia một biến đổi lớn thành nhiều bước nhỏ. Mỗi bước có một đáp án rõ ràng để hồi quy theo, nên loss chỉ là một phép bình phương hiền lành. Bù lại, lúc sinh ảnh phải gọi mạng nhiều lần. Phần cuối chương sẽ bàn cách lấy lại tốc độ.

Lối nghĩ này đến từ vật lý thống kê. Năm 2015, bài [Deep Unsupervised Learning using Nonequilibrium Thermodynamics](https://arxiv.org/abs/1503.03585) phá dần cấu trúc của dữ liệu bằng khuếch tán, rồi học đi ngược lại. Nếu muốn một tài liệu đọc song song, [giáo trình của MIT](https://arxiv.org/abs/2506.02070) cũng bắt đầu từ ODE và SDE, khá gần với trật tự của chương này.

## DF1.6 | Ba chỗ ký hiệu hay làm người đọc vấp

Khi bạn mở các bài báo khác ra đọc, ba chỗ sau rất dễ gây lẫn:

- **Chiều của thời gian.** Tài liệu flow matching thường để $t=0$ là nhiễu và $t=1$ là dữ liệu. Tài liệu diffusion thường làm ngược lại. Chương này dùng $t=0$ là nhiễu cho flow matching. Còn khi nói về mức nhiễu $\sigma$ thì $\sigma$ lớn nghĩa là nhiều nhiễu. Đọc bài nào cũng nên ghi hai đầu ra giấy trước.
- **$p_t(x)$ và $p_t(x\mid x_1)$.** Ký hiệu đầu là cả đám cát ở thời điểm $t$. Ký hiệu sau chỉ là phần cát sẽ tới một đích $x_1$ cụ thể. Phần lớn các mẹo trong chương là học cái đầu bằng cách nhìn cái sau.
- **Mẫu và mật độ.** Một hạt là một bức ảnh, còn mật độ thì không phải bức ảnh nào cả. Khi ai đó nói mô hình "đi về trung bình", hãy hỏi đó là trung bình của các ảnh hay là bức ảnh ở nơi mật độ cao nhất. Trung bình của hai khuôn mặt thường không phải là một khuôn mặt.

## DF1.7 | Tự kiểm tra trước khi đi tiếp

Đổi độ lệch chuẩn của đích thành 2. Lần này đám cát phải nở ra: vận tốc đẩy các hạt ra xa tâm, và phân kỳ dương. Theo bạn, log mật độ dọc đường đi tăng hay giảm?

Hãy tính tay cho hạt $x_0=0$ trước. Đáp số là $-\log2\approx-0{,}693$: hạt nằm ở đỉnh quả chuông, mà quả chuông rộng gấp đôi thì đỉnh thấp đi một nửa. Sau đó kiểm tra bằng lab. Hệ số 0,5 xuất hiện ở ba chỗ là `std`, `velocity` và dòng cộng dồn `logp`, nên bạn phải đổi cả ba. Nếu dấu và trị số đều đúng, bạn đã sẵn sàng cho phần còn lại của chương.

[[25 code]]
.title DF1 · Ba hạt cát đi theo dòng
.prompt Tính tay điểm đến của hạt $x_0=-1$ và mức tăng của log mật độ dọc đường ($\log2\approx0{,}693$) trước khi chạy. Sau đó giảm số bước Euler từ 1.000 xuống 10 và xem con số nào lệch trước.
.explain Lab làm ba việc: cho hạt đi theo dòng, kiểm tra phương trình liên tục bằng sai phân, và xoay một đám mây tròn. Mọi vận tốc đều viết sẵn bằng công thức nên chưa có mạng nào được huấn luyện. Khi đổi độ lệch chuẩn của đích, nhớ bỏ dòng `assert` so với 2,75, vì đó là đáp số cũ.
[[/]]

[[26 conceptlab]]
% model=density id=clab-df-transport
.lens Đổi đơn vị đo thì mật độ và entropy đổi theo. Đây là trường hợp đơn giản nhất của câu "co lại thì mật độ tăng".
[[/]]

[[27 summary]]
.items
- Vận tốc cho biết từng hạt đi đâu. Phương trình liên tục cho biết cả đám thay đổi ra sao.
- Đi theo một hạt, log mật độ thay đổi đúng bằng âm của độ phân kỳ. Nhờ đó tính được likelihood.
- Nhiều trường vận tốc cho cùng một dãy phân phối, nên ta được chọn trường dễ học hoặc dễ đi.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[29 quiz]]
.qs
Q: Nguồn là $\mathcal N(0,1)$, đích là $\mathcal N(2,\,0{,}5^2)$, hạt đi theo dòng trong bài. Hạt xuất phát ở $x_0=1{,}5$ tới đâu?
A) 3,500
B) 2,375
*C) 2,750
D) 1,250
>A) Bạn lấy $2+1{,}5$, tức là chỉ dời tâm. Đám cát còn hẹp lại một nửa, nên khoảng cách từ hạt tới tâm cũng phải nhân $0{,}5$.
>B) Bạn nhân $1{,}5$ với phương sai $0{,}25$. Khoảng cách tới tâm co theo độ lệch chuẩn, tức $0{,}5$.
>D) Bạn lấy $2-0{,}75$, đưa hạt sang bên trái tâm. Hạt xuất phát bên phải tâm phải ở lại bên phải, vì trong một chiều các hạt không vượt nhau.
E: $x_1=2+0{,}5\times1{,}5=2{,}75$. Ra 3,5 là do quên co lại theo độ lệch chuẩn. Ra 2,375 là do nhân với phương sai $0{,}25$ thay vì độ lệch chuẩn $0{,}5$. Ra 1,25 là do đảo dấu, đưa hạt sang phía bên kia tâm.
S: DF1.2

Q: Dọc đường đi của một hạt, độ phân kỳ của vận tốc bằng $-0{,}5$ suốt một đơn vị thời gian. Log mật độ quanh hạt thay đổi ra sao?
*A) Tăng thêm $0{,}5$
B) Giảm đi $0{,}5$
C) Không thay đổi
D) Còn một nửa
>B) Bạn bỏ sót dấu trừ đứng trước độ phân kỳ. Phân kỳ âm là các hạt dồn lại, mà chỗ đông lên thì mật độ phải tăng.
>C) Lượng cát thì không đổi, nhưng mật độ là lượng cát chia cho khoảng chứa nó. Khoảng ấy đang co lại.
>D) Hạt đang dồn lại nên mật độ không thể giảm. Ngoài ra $0{,}5$ là lượng cộng vào log, không phải số đem nhân với log.
E: Log mật độ thay đổi bằng âm của độ phân kỳ cộng dồn dọc đường, nên tăng $0{,}5$. Phân kỳ âm nghĩa là các hạt đang dồn lại, chung quanh đông lên. Lượng cát không đổi, nhưng mật độ thì đổi vì khoảng chứa nó co lại.
S: DF1.3

Q: Trong một chiều, hạt P xuất phát bên trái hạt Q và cả hai theo cùng một trường $v(x,t)$. Vì sao P không thể vượt Q?
A) Vì hạt ở bên trái được giao vận tốc nhỏ hơn
B) Vì trường vận tốc kéo cả hai về cùng một tâm
C) Vì khoảng cách giữa hai hạt được giữ nguyên
*D) Vì nếu gặp nhau, hai hạt sẽ nhận cùng vận tốc
>A) Hạt bên trái có khi còn nhanh hơn, như lúc đám cát co lại quanh tâm. Vậy mà nó vẫn không vượt, nên lý do phải nằm ở chỗ khác.
>B) Có những trường đẩy hạt ra xa tâm, và ở đó thứ tự vẫn giữ nguyên. Vì vậy chuyện kéo về tâm không phải là lý do.
>C) Khoảng cách có thể hẹp lại hay rộng ra. Trong ví dụ của bài, hai hạt lúc đầu cách nhau 1 thì lúc cuối chỉ còn cách nhau $0{,}5$.
E: Muốn vượt thì phải có lúc ở cùng chỗ. Từ lúc ấy hai hạt làm theo cùng một chỉ dẫn nên đi chung mãi. Hạt bên trái có thể nhanh hơn, như trong ví dụ của bài khi đám cát co lại, và khoảng cách khi đó hẹp dần, nhưng nó vẫn không vượt.
S: DF1.2

Q: Trường xoay $(-y,x)$ tác động lên đám mây $\mathcal N(0,I)$. Chuyện gì xảy ra?
A) Các hạt đứng yên, vì $p_t$ không đổi theo thời gian
*B) Các hạt di chuyển, còn $p_t$ vẫn giữ nguyên
C) Các hạt bị văng ra xa tâm, nên phương sai tăng
D) Các hạt dồn dần vào tâm, nên mật độ ở đó tăng
>A) $p_t$ đứng yên chỉ nói về cả đám. Trường $(-y,x)$ khác 0 ở mọi chỗ trừ tâm, nên từng hạt vẫn chạy vòng quanh.
>C) Mũi tên $(-y,x)$ vuông góc với hướng từ tâm ra, nên hạt đi vòng và giữ nguyên khoảng cách tới tâm. Không có gì đẩy nó ra xa.
>D) Muốn dồn vào tâm thì mũi tên phải chỉ về tâm, như $(-x,-y)$. Mũi tên ở đây chỉ sang ngang.
E: Mật độ của $\mathcal N(0,I)$ chỉ phụ thuộc khoảng cách tới tâm, mà phép xoay giữ nguyên khoảng cách ấy. Vì vậy thấy $p_t$ đứng yên thì chưa thể nói các hạt đứng yên.
S: DF1.4

Q: Hai mô hình dòng sinh ra đúng cùng một phân phối ảnh. Đưa cùng một nhiễu vào cả hai thì ta được gì?
*A) Hai ảnh có thể khác nhau, vì hai trường có thể khác
B) Hai ảnh giống nhau, vì phân phối đã xác định trường
C) Hai ảnh giống nhau, vì lúc sinh không thêm nhiễu mới
D) Hai ảnh khác nhau, và chắc có một mô hình học sai
>B) Trường xác định phân phối, nhưng chiều ngược lại thì không. Đám mây xoay và đám mây đứng yên có cùng phân phối mà khác trường.
>C) Không thêm nhiễu mới thì chạy lại cùng một mô hình sẽ ra cùng một ảnh. Ở đây có hai mô hình, mỗi bên có một trường riêng.
>D) Hai ảnh khác nhau chưa đủ để kết tội ai. Đề đã nói cả hai cùng sinh đúng phân phối, chúng chỉ nối nhiễu với ảnh theo hai cách.
E: Nhiều trường vận tốc cùng dẫn tới một phân phối cuối, và mỗi trường nối nhiễu với ảnh theo cách riêng. Không thêm nhiễu mới chỉ bảo đảm rằng cùng một mô hình thì ra cùng một ảnh. Khác nhau như vậy không có nghĩa là bên nào sai.
S: DF1.4

Q: Với ảnh nhiều chiều, tính likelihood chính xác bằng mô hình dòng đắt hơn hẳn việc chỉ sinh ra ảnh. Phần tốn thêm đến từ đâu?
A) Từ việc đi lại dòng cho mọi ảnh huấn luyện
*B) Từ độ phân kỳ phải tính dọc đường đi
C) Từ việc ước lượng trước mật độ của dữ liệu thật
D) Từ việc đảo ngược các ma trận trọng số
>A) Tính likelihood cho một ảnh chỉ cần đi theo dòng của chính ảnh đó. Các ảnh huấn luyện không tham gia.
>C) Phép tính xuất phát từ mật độ của nguồn Gaussian, vốn đã có công thức. Mật độ của ảnh là thứ ta tính ra, không phải thứ cần biết trước.
>D) Đi ngược dòng chỉ là theo cùng vận tốc ấy với thời gian lùi lại. Không có ma trận trọng số nào phải nghịch đảo.
E: Độ phân kỳ cần đường chéo của ma trận Jacobian, mà ảnh có hàng trăm nghìn chiều. Người ta thường ước lượng nó bằng một vector ngẫu nhiên, nên con số nhận được có nhiễu. Mật độ xuất phát là Gaussian, đã biết sẵn, nên không cần ước lượng dữ liệu thật.
S: DF1.3
[[/]]
