@lesson it-continuous | IT7 | Information Liên Tục: Differential Entropy, Quantization & Coordinate Invariance
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.formula.p.p.summary.reflist.quiz
@title
Entropy của số thực: vì sao có thể âm, và vì sao KL đáng tin hơn
@short
Entropy của biến liên tục
@lede
Bạn đo chiều cao cả lớp bằng mét rồi tính entropy. Bạn cùng bàn đo bằng xăng-ti-mét và ra một con số khác. Cùng những học sinh ấy, sao lượng thông tin lại khác nhau? Và nếu entropy ra số âm thì có phải tính sai không?
@studio
- Dùng phân phối đều trên đoạn dài $0{,}5$ để giải thích cho một bạn đang hoảng vì entropy ra số âm. Nhớ nói rõ đơn vị và độ mịn liên quan thế nào.
- Tự tính entropy của bốn ô ($\ln4$), KL giữa hai Gauss theo hai chiều ($0{,}443147$ và $1{,}306853$). Rồi nhân cả hai biến với $5$ và kiểm tra KL có đổi không.
- Hai nhóm báo cáo entropy của hành động robot và một nhóm nói mình "khám phá nhiều hơn". Bạn cần hỏi gì về đơn vị, phép biến đổi hành động, Jacobian và độ mịn trước khi tin?
@body

[[0 meaning]]
.why Từ đầu tới giờ ta đo thông tin của những thứ đếm được như token hay nhãn. Hành động của robot, embedding hay latent của mô hình khuếch tán lại là số thực, và công thức cũ mang sang có vài bất ngờ: mật độ lớn hơn $1$, entropy âm, kết quả đổi theo đơn vị đo. Hiểu vì sao, bạn sẽ biết con số nào tin được.
.learn
- Phân biệt mật độ, xác suất của một khoảng và một khối xác suất tại đúng một điểm.
- Tính entropy vi phân, và biết nó đổi thế nào khi đổi đơn vị hay khi chia ô.
- Tính KL giữa hai phân phối Gauss mà không cần lấy mẫu.
- Nhận ra những trường hợp công thức không áp dụng được, như khối điểm so với Gauss.
.pre PB3 về mật độ và phép đổi biến; IT1 về entropy như số bit của một bộ mã; IT4 về KL; LA3 về ma trận hiệp phương sai.
.next R11 về policy có hành động liên tục; IT9 về đo lường; SD1 về cách biểu diễn đầu ra.
[[/]]

## IT7.1 | Mật độ không phải là xác suất

Xác suất một người cao **đúng** $1{,}70000\ldots$ mét là bao nhiêu? Bằng $0$, vì có vô hạn giá trị sát bên cạnh. Với biến liên tục, chỉ câu hỏi về một **khoảng** mới có xác suất dương. Ta mô tả biến $X$ bằng *hàm mật độ* $f(x)$, và xác suất rơi vào một khoảng là diện tích dưới đường cong trên khoảng đó.

Vì xác suất là diện tích, bản thân chiều cao $f(x)$ có thể lớn hơn $1$. Phân phối đều trên đoạn từ $0$ tới $1/2$ có mật độ bằng $2$ ở mọi điểm trong đoạn, diện tích vẫn là $2\times\tfrac12=1$.

Giờ bắt chước công thức entropy cũ, thay tổng bằng tích phân, ta được *entropy vi phân* (differential entropy):

$$h(X)=-\int f(x)\log f(x)\,dx$$

Với phân phối đều vừa rồi, $\log f(x)=\ln2$ ở mọi điểm trong đoạn, nên $h=-\ln2$, một số **âm**. Entropy rời rạc thì không bao giờ âm, nên chuyện này trông như lỗi. Thật ra công thức không sai, chỉ là cách đọc cũ không còn dùng được. $h$ không phải số bit để ghi lại một số thực, vì muốn ghi chính xác một số thực thì cần vô hạn bit. Ta sẽ tìm lại cách đọc đúng ở mục IT7.3. Cũng lưu ý rằng với một số mật độ, tích phân này phân kỳ và $h$ không tồn tại.

[[4 anim]]
% scene=numerics id=anim-it-continuous-1
.lens Máy tính chỉ lưu được các nấc rời rạc, mỗi số thực bị kéo về nấc gần nhất. Entropy của một số thực chỉ có nghĩa khi đã nói nấc rộng bao nhiêu.
[[/]]

[[5 conceptlab]]
% model=density id=it-continuous-lab-1
.lens Kéo hệ số đổi đơn vị $c$. Hai cột entropy tách nhau ra, còn con số KL thì sao?
[[/]]

## IT7.2 | Đổi thước đo, entropy đổi theo

Quay lại hai bạn đo chiều cao. Đổi từ mét sang xăng-ti-mét là nhân với $100$. Cùng một lớp học, nhưng các con số giờ trải rộng gấp trăm lần nên mật độ tại mỗi điểm nhỏ đi trăm lần. Log của mật độ giảm $\ln100$, thành ra entropy tăng $\ln100$.

Viết tổng quát, với $Y=aX+b$ và $a\ne0$, mật độ mới là $f_Y(y)=f_X\!\big(\tfrac{y-b}{a}\big)/|a|$ và

$$h(Y)=h(X)+\log|a|$$

Dịch đi một lượng $b$ thì không ảnh hưởng, vì chỉ độ trải rộng mới quan trọng. Không ai trong lớp trở nên khó đoán hơn cả. Con số đổi chỉ vì ta đổi thước.

Với một phép biến đổi trơn và khả nghịch $Y=g(X)$ trong nhiều chiều, vai trò của $|a|$ do định thức Jacobian đảm nhận: $h(Y)=h(X)+\mathbb E\log|\det J_g(X)|$, khi các kỳ vọng tồn tại. Nếu $g$ gộp nhiều điểm vào một, như $g(x)=x^2$ đưa cả $2$ lẫn $-2$ về $4$, phải cộng mật độ từ mọi nhánh trước, và công thức một Jacobian này không dùng thẳng được. [PB3](lesson:pb-density) làm chi tiết phép đổi biến và các trường hợp đặc biệt.

## IT7.3 | Muốn hỏi bao nhiêu bit, hãy nói độ mịn

Làm sao nối lại entropy vi phân với chuyện mã hóa ở IT1? Hãy làm như cây thước thật: chia trục số thành các ô rộng $\Delta$ và chỉ ghi lại số thứ tự của ô, gọi là $K_\Delta$. Giờ ta lại có một biến rời rạc, và entropy của nó có nghĩa quen thuộc.

Khi ô đủ nhỏ và mật độ đủ trơn, mật độ gần như không đổi trong một ô, nên xác suất rơi vào ô chứa $x$ xấp xỉ $f(x)\,\Delta$, chiều cao nhân bề rộng. Độ bất ngờ của ô ấy là $-\log\big(f(x)\Delta\big)=-\log f(x)+\log\frac1\Delta$. Lấy trung bình, trong một chiều ta có

$$H(K_\Delta)\approx h(X)+\log\frac1\Delta$$

Số hạng $\log\frac1\Delta$ là giá phải trả cho độ mịn: thước càng nhỏ vạch, càng tốn chữ số. Phần $h(X)$ là đóng góp riêng của hình dạng phân phối. Đây là xấp xỉ khi $\Delta$ nhỏ, không phải đẳng thức cho mọi mật độ và mọi cách chia ô.

Thử với phân phối đều trên $(0;\,1/2)$ và ô rộng $1/8$. Có đúng bốn ô như nhau, nên $H(K)=\ln4$. Vế phải là $-\ln2+\ln8=\ln4$, khớp hoàn toàn. Entropy âm giờ có nghĩa rõ ràng: phân phối này hẹp hơn một đơn vị đo, nên cần ít bit hơn phần $\log\frac1\Delta$.

Bây giờ đổi đơn vị, nhân cả tọa độ lẫn bề rộng ô với $100$. Bốn ô vẫn là bốn ô, $H(K)$ không đổi. $h$ tăng $\ln100$ còn $\log\frac1\Delta$ giảm $\ln100$, bù trừ vừa khít. Hai bạn trong lớp đo cùng một sự vật; họ chỉ quên ghi độ mịn.

## IT7.4 | KL không quan tâm bạn dùng thước nào

Entropy vi phân lệ thuộc đơn vị, nên ta muốn một đại lượng ổn định hơn. May là KL có sẵn tính chất đó. Với hai mật độ $f$ và $g$ trên cùng trục số, và $g$ dương ở những nơi $f$ dương,

$$D(f\Vert g)=\int f(x)\log\frac{f(x)}{g(x)}\,dx$$

Khi đổi đơn vị, cả tử và mẫu trong log cùng bị chia cho $|a|$, và hai thừa số triệt tiêu. Lập luận tương tự với mọi phép biến đổi trơn khả nghịch. Vì thế KL giữ nguyên, dù từng entropy riêng lẻ thay đổi. So hai phân phối với nhau thì cái thước không còn quan trọng, miễn là **cả hai dùng chung một thước**.

Hai cách làm hỏng tính chất này. Một là chỉ đổi tọa độ cho một bên, hoặc nhân mẫu với một số mà quên cập nhật mật độ: lúc ấy bạn đang so hai thứ không cùng trục. Hai là dùng phép biến đổi làm mất thông tin. Chia ô hay cắt giá trị (clipping) gộp nhiều điểm thành một, nên KL có thể giảm, đúng như IT4 đã nói về việc xử lý dữ liệu. Đừng gọi chúng là đổi biến rồi kết luận KL không đổi.

## IT7.5 | Tính tay KL giữa hai phân phối Gauss

Đây là công thức liên tục bạn sẽ dùng nhiều nhất, trong VAE, mô hình khuếch tán, và policy có hành động liên tục. Cho $p=\mathcal N(\mu_p,\sigma_p^2)$ và $q=\mathcal N(\mu_q,\sigma_q^2)$, cả hai độ lệch chuẩn đều dương:

$$D(p\Vert q)=\log\frac{\sigma_q}{\sigma_p}+\frac{\sigma_p^2+(\mu_p-\mu_q)^2}{2\sigma_q^2}-\frac12$$

Không cần lấy mẫu để suy ra nó. Log của mật độ Gauss chỉ chứa bình phương khoảng cách tới trung bình, và dưới $p$, trung bình của $(X-\mu_q)^2$ là $\sigma_p^2+(\mu_p-\mu_q)^2$: độ trải của $p$ cộng với độ lệch tâm.

Thử $p=\mathcal N(0,1)$ và $q=\mathcal N(1,4)$. Số $4$ là **phương sai**, nên $\sigma_q=2$. Thay vào: $\ln2+\frac{1+1}{8}-\frac12=\ln2-\frac14\approx0{,}443147$ nat. Chiều ngược lại: $-\ln2+\frac{4+1}{2}-\frac12=2-\ln2\approx1{,}306853$ nat. Phân phối rộng thấy phân phối hẹp "lạ" hơn, vì nó hay sinh ra những điểm nằm xa mà phân phối hẹp coi là gần như không thể.

Nhân cả hai biến với $5$: hai giá trị KL không đổi, còn mỗi entropy tăng $\ln5$, đúng như hai mục trước nói. Lỗi thường gặp nhất khi viết code là truyền phương sai vào chỗ cần độ lệch chuẩn. Trong nhiều chiều, nếu ma trận hiệp phương sai suy biến, dữ liệu nằm gọn trên một mặt phẳng con và không có mật độ trên cả không gian, nên công thức này không dùng được.

:::far Khi hai Gauss rộng như nhau
Cho $\sigma_p=\sigma_q=\sigma$. Log bằng $0$, hai phần $\tfrac12$ trừ nhau, và KL chỉ còn $(\mu_p-\mu_q)^2/(2\sigma^2)$, giống nhau ở cả hai chiều. Đó là MSE ở F2.5, lần này đi ra từ việc khớp hai phân phối. Mô hình khuếch tán ghép ý này với ELBO ở IT6: theo [N4](lesson:n-diff), DDPM xuất phát từ một cận dưới của log-likelihood, viết ra thì được một tổng sai số bình phương. Vì vậy vòng lặp huấn luyện của nó trông như một bài hồi quy.
:::

## IT7.6 | Cross-entropy âm, và vì sao Gauss là "mơ hồ nhất"

Cross-entropy cho biến liên tục cũng viết theo cách cũ, $-\int f\log g$, và đẳng thức quen thuộc vẫn còn khi các số hạng hữu hạn: $\mathrm{CE}(f,g)=h(f)+D(f\Vert g)$. Vì $h(f)$ có thể âm nên cross-entropy cũng có thể âm. Nếu bạn huấn luyện một mô hình dự đoán số thực và thấy NLL xuống dưới $0$, đó có thể là kết quả đúng. Đừng so nó với loss của mô hình ngôn ngữ, vốn không bao giờ âm.

Đẳng thức này còn cho một định lý đẹp. Giữ cố định trung bình $\mu$ và phương sai $\sigma^2>0$, hỏi phân phối nào có entropy lớn nhất? Lấy $f$ bất kỳ thỏa điều kiện và $g$ là Gauss có cùng $\mu$, $\sigma^2$. $\log g$ chỉ chứa hằng số và $(x-\mu)^2$, mà $f$ và $g$ có cùng phương sai, nên trung bình của $\log g$ theo $f$ hay theo $g$ đều như nhau. Suy ra $\mathrm{CE}(f,g)=\mathrm{CE}(g,g)=h(g)$, và đẳng thức trên thành $D(f\Vert g)=h(g)-h(f)$. KL không âm, vậy $h(f)\le h(g)$: **Gauss là phân phối mơ hồ nhất** với trung bình và phương sai cho trước.

Bỏ điều kiện về phương sai thì định lý không còn. Cứ kéo Gauss rộng ra mãi, entropy tăng không có trần. Khi nói "entropy cực đại", luôn phải nói kèm "trong những phân phối nào".

## IT7.7 | Khi hai thứ không thể đem so

Một policy tất định luôn chọn đúng hành động $0$. Một policy Gauss rải quanh $0$. KL giữa chúng là bao nhiêu? Vô hạn, theo cả hai chiều. Gauss gán xác suất $0$ cho đúng điểm $0$, nơi policy tất định đặt toàn bộ xác suất; và ngược lại, policy tất định gán $0$ cho mọi điểm khác, nơi Gauss đặt toàn bộ xác suất của nó.

Có người "chữa" bằng cách thay policy tất định bằng một Gauss rất hẹp rồi báo con số thu được. Con số ấy phụ thuộc hoàn toàn vào việc bạn chọn hẹp cỡ nào: hẹp hơn mười lần thì ra số khác. Nó không phải KL của bài toán ban đầu.

Thông tin tương hỗ cũng có bất ngờ. Với biến rời rạc, $I(X;Y)\le H(X)$. Với biến liên tục, nếu $Y$ là một hàm tất định của $X$ thì $I(X;Y)$ có thể vô hạn dù $h(X)$ hữu hạn, vì chỉ một lần nhìn $Y$ đã tiết lộ $X$ tới vô số chữ số. Nên đừng chép cận cũ rồi thay $H$ bằng $h$, nhất là khi $h$ có thể âm. Định nghĩa MI là KL giữa phân phối chung và tích hai phân phối riêng thì vẫn dùng được. [IT2](lesson:it-dependence) chọn toàn ví dụ hữu hạn chính là để tránh những rắc rối này.

## IT7.8 | Đọc một báo cáo entropy của policy

Đem những điều trên vào một việc thật. Trong RL với hành động liên tục, chẳng hạn SAC, người ta thưởng thêm cho entropy của policy. Nhiều policy lấy mẫu từ Gauss rồi đưa qua hàm $\tanh$ để hành động nằm trong $(-1;\,1)$. Entropy của Gauss **trước** $\tanh$ và entropy của hành động **sau** $\tanh$ là hai con số khác nhau, lệch nhau đúng một số hạng Jacobian. Quên số hạng ấy là một lỗi kinh điển, và tăng $\sigma$ trước $\tanh$ có khi còn làm hành động dồn về hai đầu $\pm1$.

Vì vậy khi so entropy của hai policy, hãy hỏi: hành động tính theo đơn vị nào, có bị giới hạn không, đã hiệu chỉnh mật độ chưa. [R11](lesson:rl-continuous) đi vào bối cảnh SAC. Kể cả khi mọi thứ đã đúng, entropy cao hơn chỉ cho biết policy rải rộng hơn. Rải rộng có giúp tìm ra reward tốt hơn không là câu hỏi phải trả lời bằng thí nghiệm.

Lab bên dưới tính lại phân phối đều, bốn ô và hai chiều KL của Gauss bằng công thức. Bạn có thể đối chiếu từng số với phần tính tay ở trên.

[[27 code]]
.title IT7 · Entropy âm, độ mịn và KL của Gauss
.prompt Viết hai hàm: entropy vi phân của Gauss và KL giữa hai Gauss, cùng nhận **độ lệch chuẩn**. Kiểm tra ba điều: $h+\ln8=\ln4$ cho phân phối đều; KL giữa $\mathcal N(0,1)$ và $\mathcal N(1,4)$ theo hai chiều; và chuyện gì xảy ra với KL, với entropy khi nhân tọa độ với $5$. Sau đó thử cố tình truyền $4$ thay cho $2$ để thấy lỗi phương sai trông như thế nào.
.explain Bạn sẽ thấy KL khoảng $0{,}4431$ và $1{,}3069$, giữ nguyên sau khi nhân với $5$, trong khi entropy tăng đúng $\ln5\approx1{,}609$. Mọi số đều từ công thức, không có mẫu ngẫu nhiên, nên kết quả khớp tới sai số làm tròn.
[[/]]

## IT7.9 | Ghi một số ngẫu nhiên cần bao nhiêu bit?

Giờ bạn đủ đồ nghề để trả lời một câu hỏi rất cụ thể. Rút một số từ phân phối chuẩn tắc, ghi nó tới hai chữ số thập phân, tức ô rộng $0{,}01$. Cần khoảng bao nhiêu bit?

[[30 formula]]
% công thức (giữ nguyên): H_\Delta\approx h(X)+\log_2\frac1\Delta=2{,}047+6{,}644\approx 8{,}69\ \text{bit}
.cap Entropy vi phân của phân phối chuẩn tắc cộng với giá của độ mịn, cả hai tính bằng bit.
[[/]]

Trong tổng $8{,}69$ bit, chỉ $2{,}047$ bit là của phân phối chuẩn tắc. Phần $6{,}644$ còn lại hoàn toàn do ta chọn ô rộng $0{,}01$. Thêm một chữ số thập phân nữa, ô nhỏ đi mười lần, ta trả thêm $\log_2 10\approx3{,}32$ bit, và giá này như nhau với mọi phân phối đủ trơn.

Áp cách đọc ấy cho entropy âm: phân phối đều trên đoạn dài $0{,}5$ có $h=-1$ bit. Nghĩa là **ở cùng độ mịn**, nó cần ít hơn $1$ bit so với phân phối đều trên đoạn dài $1$. Đoạn ngắn một nửa thì số ô còn một nửa, bớt đúng một câu hỏi có/không. Khi lấy hiệu hai entropy vi phân, hoặc khi tính KL, phần độ mịn triệt tiêu. Đó là lý do hai đại lượng ấy đáng tin hơn khi làm việc với số thực.

[[33 summary]]
.items
- Entropy vi phân có thể âm và đổi theo đơn vị đo. Muốn đọc nó thành số bit, phải nói thêm độ mịn: $H(K_\Delta)\approx h(X)+\log\frac1\Delta$.
- KL giữ nguyên khi đổi tọa độ khả nghịch cho **cả hai** phân phối. Chia ô hay cắt giá trị thì có thể làm KL giảm.
- Hai mật độ phải cùng một trục tọa độ mới so được. Khối xác suất tại một điểm so với Gauss, hay hiệp phương sai suy biến, nằm ngoài các công thức trong bài.
[[/]]

[[34 reflist]]
[[/]]

[[35 quiz]]
.qs
Q: Phân phối đều trên đoạn từ $0$ tới $0{,}5$ có entropy vi phân bao nhiêu (log tự nhiên)?
A) $\ln2$
B) $0$
*C) $-\ln2$
D) $2$
E: Mật độ bằng $2$ ở mọi điểm trong đoạn, nên $-\int f\ln f=-\ln2$. Số âm ở đây là hợp lệ. Số $2$ là mật độ, không phải entropy.

Q: Chia đoạn đó thành các ô rộng $1/8$. Entropy của số thứ tự ô là bao nhiêu?
A) $-\ln2$
B) $\ln8$
C) $0$
*D) $\ln4$
E: Có bốn ô như nhau. Kiểm tra lại bằng công thức: $h+\ln8=-\ln2+\ln8=\ln4$.

Q: Nhân cả hai biến Gauss với $5$. KL giữa chúng thay đổi thế nào?
*A) Giữ nguyên
B) Tăng thêm $\ln5$
C) Nhân với $5$
D) Về $0$
E: Hai mật độ cùng bị chia cho $5$ nên tỉ số trong log không đổi. Từng entropy riêng lẻ thì có tăng $\ln5$.

Q: $P=\mathcal N(0,1)$ và $Q=\mathcal N(1,4)$. $D(P\Vert Q)$ bằng bao nhiêu nat?
A) $2-\ln2$
*B) $\ln2-0{,}25$
C) $\ln2+0{,}25$
D) $0$
E: Độ lệch chuẩn là $1$ và $2$, nên $\ln2+\frac{1+1}{8}-0{,}5=\ln2-0{,}25$. Đáp án ‹A› là chiều ngược lại.

Q: Bạn muốn ghi mịn hơn, mỗi ô nhỏ đi $10$ lần. Cần thêm khoảng bao nhiêu bit?
A) $10$
B) $1$
C) $0$
*D) $3{,}32$
E: Giá của độ mịn là $\log_2\frac1\Delta$, nên ô nhỏ đi $10$ lần tốn thêm $\log_2 10\approx3{,}32$ bit, với mọi phân phối đủ trơn.
[[/]]
