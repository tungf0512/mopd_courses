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
.pre PB3 về mật độ, CA3 về kỳ vọng.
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

Lấy nguồn là $\mathcal N(0,1)$ và đích là $\mathcal N(2,\,0{,}5^2)$. Cách đơn giản nhất để đi từ nguồn tới đích là cho trung bình và độ lệch chuẩn đổi đều theo thời gian: trung bình $m(t)=2t$, độ lệch chuẩn $s(t)=1-0{,}5t$. Vận tốc làm được điều đó là

$$v(x,t)=2-0{,}5\cdot\frac{x-2t}{s(t)}$$

Đọc từng phần sẽ thấy nó rất hợp lý. Số 2 đẩy cả đám cát sang phải. Phân số đo xem hạt đang cách tâm bao xa, và dấu trừ kéo những hạt ở xa về gần tâm.

Lab cho ba hạt đi theo dòng. Hạt xuất phát ở $-1$ dừng ở 1,5. Hạt ở 0 dừng ở 2. Hạt ở 1,5 dừng ở 2,75. Cả ba khớp với công thức $x_1=2+0{,}5x_0$.

Bạn có để ý thứ tự các hạt vẫn y nguyên không? Đó là chuyện bắt buộc khi chỉ có một chiều. Muốn vượt nhau, hai hạt phải có lúc ở cùng một chỗ. Mà ở cùng chỗ, cùng lúc thì chúng nhận cùng vận tốc, nên từ đó sẽ đi chung mãi mãi.

## DF1.3 | Cát không tự sinh ra, cũng không mất đi

Theo từng hạt thì dễ, nhưng thứ ta quan tâm là hình dạng của cả đám, tức mật độ $p_t(x)$. Làm sao nối hai cách nhìn ấy? Hãy canh một khoảng rất nhỏ quanh $x$. Lượng cát trong đó chỉ thay đổi do cát chảy vào và chảy ra, không có cách nào khác. Viết câu ấy thành công thức, ta được **phương trình liên tục** (bên trái), và hệ quả của nó khi đi theo một hạt (bên phải):

[[10 formula]]
% công thức (giữ nguyên): \frac{\partial p_t(x)}{\partial t}+\nabla\cdot\big(p_t(x)\,v_t(x)\big)=0,\qquad \frac{d}{dt}\log p_t(x_t)=-\nabla\cdot v_t(x_t)
.cap Bên trái: đứng yên một chỗ và đếm cát chảy qua. Bên phải: ngồi trên một hạt và xem quanh mình đông lên hay thưa đi.
[[/]]

Ký hiệu $\nabla\cdot$ là độ phân kỳ. Nó cho biết dòng chảy tại một điểm đang tỏa ra (dương) hay dồn lại (âm). Lab kiểm tra phương trình bên trái bằng sai phân trên 61 điểm, và sai số lớn nhất chỉ $2{,}6\times10^{-8}$.

Phương trình bên phải thì dùng được ngay. Trong ví dụ của ta, vận tốc ép các hạt lại gần nhau, phân kỳ âm, nên mật độ quanh hạt tăng. Lab cộng dồn đại lượng này dọc đường đi và được $\log p_1$ khớp với mật độ của đích. Vậy là một mô hình dòng liên tục làm được hai việc: sinh ra mẫu, và cho biết mẫu ấy có likelihood bao nhiêu.

Lên nhiều chiều thì việc thứ hai trở nên đắt. Tính độ phân kỳ cần đường chéo của ma trận Jacobian, mà một bức ảnh có hàng trăm nghìn chiều. Người ta thường ước lượng nó bằng một vector ngẫu nhiên, tức là chấp nhận nhiễu để đỡ tốn. Vì vậy khi đọc likelihood của một mô hình dòng, bạn hãy hỏi con số ấy được tính chính xác hay ước lượng, và với bao nhiêu bước.

## DF1.4 | Nhiều bản chỉ dẫn cho cùng một bộ phim

Biết bản chỉ dẫn thì suy ra được cả bộ phim, tức dãy phân phối theo thời gian. Đi ngược lại có được không? Xem xong bộ phim, ta có đoán ra đúng bản chỉ dẫn không?

Thử với một đám mây tròn $\mathcal N(0,I)$ trong mặt phẳng. Trường vận tốc bằng 0 giữ nguyên đám mây, tất nhiên rồi. Nhưng trường $(-y,x)$, vốn làm mọi hạt xoay quanh tâm, cũng giữ nguyên nó. Trong lab, mỗi hạt đã đi trung bình 1,21 đơn vị mà phương sai theo trục $x$ vẫn là 1,03, gần như không đổi so với 1. Đứng xa nhìn, bạn không thể biết đám mây đang xoay hay đang đứng yên.

Vậy câu trả lời là không: dãy phân phối từ $p_0$ tới $p_1$ **không** xác định duy nhất vận tốc. Từ đó có mấy hệ quả sẽ theo ta suốt chương:

- Hai mô hình sinh ra cùng một phân phối ảnh vẫn có thể biến cùng một nhiễu thành hai bức ảnh khác hẳn nhau.
- Ta được tự do chọn trường nào dễ học hoặc dễ tính hơn. [DF6](lesson:df-solver-straight) dùng sự tự do đó để có đường đi thẳng hơn.
- Thêm nhiễu đúng cách cũng giữ nguyên dãy phân phối, và [DF4](lesson:df-sde-ode) dựa vào điều này để nối ODE với SDE.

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
A) 3,5
B) 1,75
*C) 2,75
D) 2,00
E: $x_1=2+0{,}5\times1{,}5=2{,}75$. Nếu quên co lại theo hệ số $0{,}5$, bạn sẽ ra 3,5.

Q: Tại chỗ hạt đang đi, vận tốc có phân kỳ âm. Mật độ quanh hạt thay đổi thế nào?
*A) Tăng
B) Giảm
C) Không đổi
D) Đổi dấu
E: Phân kỳ âm nghĩa là các hạt đang dồn lại. Theo công thức, $\log p$ thay đổi bằng âm của phân kỳ, nên nó tăng.

Q: Trong một chiều, vì sao hai hạt đi theo cùng một trường vận tốc không bao giờ vượt nhau?
A) Vì vận tốc luôn dương
B) Vì chúng có cùng điểm xuất phát
C) Vì mật độ ở hai hạt luôn bằng nhau
*D) Vì muốn vượt thì phải có lúc cùng chỗ, và khi đó vận tốc bằng nhau
E: Từ một vị trí và một thời điểm chỉ có đúng một đường đi tiếp, nên hai quỹ đạo khác nhau không cắt nhau được.

Q: Trường xoay $(-y,x)$ tác động lên đám mây $\mathcal N(0,I)$. Điều nào đúng?
A) Đám mây nở ra
*B) Từng hạt di chuyển, cả đám vẫn y nguyên
C) Không hạt nào di chuyển
D) Đám mây dời về một phía
E: Mật độ của $\mathcal N(0,I)$ chỉ phụ thuộc khoảng cách tới tâm, mà phép xoay giữ nguyên khoảng cách ấy.

Q: Hai mô hình sinh ra cùng một phân phối ảnh. Đưa cùng một nhiễu vào thì có ra cùng một ảnh không?
*A) Không nhất thiết
B) Luôn ra cùng một ảnh
C) Chỉ khi là ảnh đen trắng
D) Chỉ khi có dùng guidance
E: Nhiều trường vận tốc khác nhau dẫn tới cùng phân phối cuối, và mỗi trường nối nhiễu với ảnh theo cách riêng.

Q: Vì sao tính likelihood của mô hình dòng trong nhiều chiều lại đắt?
A) Vì phải huấn luyện thêm một GAN
*B) Vì cần độ phân kỳ, tức đường chéo của ma trận Jacobian
C) Vì phải lưu mọi ảnh huấn luyện
D) Vì phải đảo ma trận trọng số
E: Người ta thường ước lượng độ phân kỳ bằng một vector ngẫu nhiên cho rẻ, nên con số nhận được có nhiễu.
[[/]]
