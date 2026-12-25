@lesson rlvr-escape-dynamics | C2 | Vì Sao RL Kẹt Khi Xác Suất Thành Công Gần 0: Động Lực 1/p, Lấy Mẫu & Teacher
@sig meaning.h3.p.p.formula.p.anim.h3.p.formula.ul.p.h3.p.p.h3.p.p.formula.p.h3.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Vì sao RL đứng im khi mô hình gần như chưa bao giờ làm đúng
@short
Vì sao RL kẹt khi p gần 0
@lede
Đường học nằm ngang suốt mấy nghìn bước. Mô hình không học nổi, hay chỉ là chưa tới lúc? Một phương trình một biến cho ta câu trả lời khá bất ngờ: khó gấp mười thì chờ lâu gấp mười.
@studio
- Bạn vào một phòng tối và mò tìm công tắc đèn. Dùng hình ảnh ấy giải thích đoạn nằm ngang trên đường học, và vai trò của một người chỉ cho bạn chỗ đặt công tắc.
- Từ $dp/dt=[p(1-p)]^2$, tự tách biến và tích phân để tìm lại thời gian thoát từ $p_0$ tới $1/2$. Kiểm tra bằng $p_0=0{,}01$.
- Bạn có 50 bài với xác suất đúng ban đầu trải từ $0{,}0005$ tới $0{,}5$. Hãy chia nhóm, chọn cách huấn luyện cho từng nhóm, và nói rõ khi nào một bài được chuyển sang nhóm khác.
@body

[[0 meaning]]
.why RLVR học từ những lần làm đúng, nên bài nào mô hình gần như không bao giờ làm đúng thì học rất chậm. Bài này tính xem chậm tới mức nào, để bạn biết khi nào nên kiên nhẫn và khi nào nên đi tìm lời giải mẫu.
.learn
- Suy ra tốc độ học $[p(1-p)]^2$ và thời gian thoát xấp xỉ $1/p_0$ khi $p_0$ nhỏ.
- Giải thích vì sao tối đa $\log p$ nhanh hơn hẳn, và cái giá là phải có sẵn lời giải đúng.
- Nhìn xác suất đúng ban đầu để chọn cách can thiệp.
.pre R3 về policy gradient, C1 về pass@k, GR1 về xác suất một nhóm có cả câu đúng lẫn câu sai, R28 về mục tiêu $\log p$.
.next A1 về cách nhận ra bài vừa sức, AG4 về ba cách mồi cho một agent chưa từng thành công, chương 3 về học từ teacher.
[[/]]

## C2.1 | Học từ thành công, khi chưa từng thành công

RLVR cho 1 điểm khi đáp án đúng, 0 điểm khi sai. Giả sử mô hình giải đúng một bài với xác suất $1\%$. Phần lớn các nhóm câu trả lời sẽ toàn điểm 0, và trong một nhóm như thế GRPO không biết nên khen câu nào.

[C1](lesson:rlvr) đã nhìn hiện tượng này từ bên ngoài, qua đường pass@k. Bây giờ ta nhìn từ bên trong, với một câu hỏi: **xác suất thành công hiện tại quyết định nó sẽ tăng nhanh hay chậm ra sao?**

Để trả lời, ta dựng một mô hình nhỏ hết mức. Nó chỉ có một tham số $\theta$, và hàm sigmoid $\sigma$ ép $\theta$ vào khoảng từ 0 tới 1 để làm xác suất giải đúng: $p=\sigma(\theta)$. Phần thưởng trung bình bằng đúng $p$, nên mục tiêu của RL là $J=p$. Ta đi theo gradient chính xác, tạm thời không có nhiễu lấy mẫu, từng bước nhỏ tới mức nói được về *tốc độ* theo thời gian $t$.

Đạo hàm của $p$ theo $\theta$ là $p(1-p)$, nên $\theta$ tăng với tốc độ $p(1-p)$. Nhưng ta quan tâm tới $p$ chứ không phải $\theta$. Khi $\theta$ nhích, $p$ nhích theo với hệ số $dp/d\theta$, lại đúng bằng $p(1-p)$. Quy tắc chuỗi nhân hai thứ với nhau:

[[4 formula]]
% công thức (giữ nguyên): \frac{d\theta}{dt}=p(1-p)\qquad\Rightarrow\qquad \frac{dp}{dt}=\big[p(1-p)\big]^2
.cap Bên trái là tốc độ của tham số, bên phải là tốc độ của xác suất thành công. Đi từ trái sang phải, $p(1-p)$ được nhân thêm một lần.
[[/]]

Mọi thứ trong bài này đều bắt nguồn từ dấu bình phương ấy. Tại $p=0{,}5$, tốc độ là $0{,}25^2=0{,}0625$. Tại $p=0{,}01$, tốc độ chỉ còn khoảng $0{,}000098$, chậm hơn chừng $640$ lần, trong khi $p$ chỉ nhỏ hơn $50$ lần.

Hai thừa số trông giống nhau nhưng đến từ hai nơi. Một thừa số có mặt vì gradient tỉ lệ với cơ hội gặp thành công: ít gặp thì ít học. Thừa số kia có mặt vì sigmoid gần như phẳng ở hai đầu, nên tham số có nhích thì xác suất cũng khó nhúc nhích theo.

[[6 anim]]
% scene=escape id=anim-rlvr-escape-dynamics-1
.lens So hai đường: một đường tự mò, một đường có lời giải mẫu. Hai đường tách nhau rõ nhất ở đoạn nào?
[[/]]

## C2.2 | Phải chờ bao lâu?

Biết tốc độ rồi, ta tính được thời gian. Viết lại phương trình thành $dt=dp/[p(1-p)]^2$, tức thời gian để đi hết một đoạn $dp$ rất ngắn, rồi cộng dồn từ điểm xuất phát $p_0$ tới $1/2$. Vì $\frac1{p(1-p)}=\frac1p+\frac1{1-p}$, bình phương lên ta được ba số hạng dễ lấy tích phân: $\frac1{p^2}$, $\frac1{(1-p)^2}$ và $\frac2{p(1-p)}$. Kết quả là:

[[9 formula]]
% công thức (giữ nguyên): T(p_0\to\tfrac12)=\frac1{p_0}-\frac1{1-p_0}-2\ln\frac{p_0}{1-p_0}
.cap Thời gian để xác suất đúng đi từ $p_0$ lên một nửa. Khi $p_0$ nhỏ, chỉ số hạng đầu là đáng kể.
[[/]]

Thay số vào:

- $p_0=0{,}1$: $T\approx13{,}3$.
- $p_0=0{,}01$: $T\approx108$.
- $p_0=0{,}001$: $T\approx1013$.

Mỗi lần $p_0$ nhỏ đi mười lần, **thời gian chờ dài ra khoảng mười lần**, vì $1/p_0$ lấn át mọi số hạng khác.

:::slow Tốc độ chậm đi một trăm lần, sao chỉ chờ lâu gấp mười?
Hỏi một câu dễ hơn: mất bao lâu để $p$ tăng gấp đôi? Từ $0{,}01$, cần đi thêm $0{,}01$ với tốc độ khoảng $0{,}0001$. Giữ nguyên tốc độ ấy thì mất $100$ đơn vị. Từ $0{,}001$, tốc độ chậm hơn một trăm lần, nhưng quãng cần đi cũng ngắn hơn mười lần. Vậy mất $1000$ đơn vị, lâu gấp mười.
:::

Công thức này cũng giải thích hình dạng rất quen của đường học: nằm ngang thật lâu rồi vọt lên. Gần như toàn bộ thời gian bị tiêu ở vùng $p$ nhỏ, và khi đã ra khỏi đó thì mọi thứ diễn ra rất nhanh. Vì vậy, thấy đường nằm ngang bạn chưa thể kết luận mô hình không học được. Bạn cũng chưa thể yên tâm chờ, vì cú vọt có thể nằm ngoài ngân sách của bạn.

## C2.3 | Ngoài đời còn chậm hơn thế

Ở trên ta đã cho mình một đặc ân: gradient chính xác ở mọi thời điểm. Thực tế ta chỉ có vài câu trả lời lấy mẫu. Một nhóm $G$ câu trượt sạch với xác suất $(1-p)^G$, nên xác suất gặp ít nhất một câu đúng là $1-(1-p)^G$. (Phép đếm ở [GR1](lesson:gr-group-design) trừ thêm trường hợp cả nhóm cùng đúng; khi $p$ nhỏ, nó gần như không xảy ra.)

Lấy $G=8$. Với $p=0{,}01$, xác suất ấy là $7{,}7\%$, nên trung bình phải qua khoảng $13$ nhóm mới có một nhóm mang tín hiệu. Với $p=0{,}001$, còn $0{,}8\%$, và phải qua khoảng $125$ nhóm. Tất cả các nhóm còn lại vẫn tốn đủ tiền sinh và tiền chấm.

Trong lúc bài này chờ, các bài khác vẫn cập nhật bộ tham số chung. Mô hình một tham số của ta không nói được gì về chuyện này. Học những bài dễ có thể kéo bài khó lên theo, nhờ các kỹ năng dùng chung. Nó cũng có thể khiến mô hình bớt đa dạng và chôn luôn lời giải hiếm hoi kia. Phương trình không biết khả năng nào sẽ xảy ra; bạn phải đo.

## C2.4 | Đổi mục tiêu, thời gian chờ giảm hẳn

Nếu một thừa số $p$ là thủ phạm, ta bỏ bớt nó được không? Thử tối đa $\log p$ thay vì $p$, như maximum likelihood ở [R28](lesson:rl-maxrl). Đạo hàm của $\log p$ theo $\theta$ là $\frac1p\cdot p(1-p)=1-p$. Đổi sang $p$ như lần trước, ta được $dp/dt=p(1-p)\cdot(1-p)=p(1-p)^2$. Chỉ còn **một** thừa số $p$.

Khác biệt rất lớn. Đi từ $0{,}01$ tới $1/2$ giờ chỉ mất khoảng $5{,}6$ thay vì $108$, vì thời gian tăng theo $\ln(1/p_0)$ chứ không theo $1/p_0$. Bài khó gấp mười chỉ phải chờ thêm khoảng $2{,}3$ đơn vị thời gian.

Vậy cứ thay $p$ bằng $\log p$ trong mã là xong? Hãy viết gradient ra xem nó đòi hỏi gì. Ta có $\nabla\log p=\nabla p/p$. Tử số là trung bình của $\nabla\log\pi(y)$ trên mọi câu, câu sai tính bằng 0. Chia cho $p$, tức tỉ lệ câu đúng, thì chỉ còn trung bình trên các câu đúng:

[[18 formula]]
% công thức (giữ nguyên): \nabla\log p=\mathbb E\big[\nabla\log\pi(y)\ \big|\ y\ \text{đúng}\big]
.cap Gradient này là trung bình chỉ tính trên những lời giải đúng. Câu sai không xuất hiện ở đâu cả.
[[/]]

Muốn tính vế phải, bạn phải có lời giải **đúng** trong tay. Nếu để mô hình tự sinh, trung bình phải đợi $1/p$ lần mới có một câu, và bạn quay lại đúng bài toán cũ.

Lối ra là lấy lời giải từ nơi khác: từ teacher, hoặc từ con người. Khi đó đoạn chờ được bỏ qua. Đây là lý do rất cơ học khiến SFT và [chưng cất](lesson:opd) giúp nhiều nhất ở vùng $p$ rất nhỏ, còn RL phát huy khi mô hình đã thỉnh thoảng làm đúng.

:::far Lọc câu đúng rồi học lại cũng là đi theo $\log p$
Vế phải cũng chính là hướng cập nhật của SFT, khi tập dạy chỉ gồm những câu đúng do mô hình tự viết. Vậy cách "tự làm bài, giữ bài đúng, học lại" mà bạn sẽ gặp ở [SI2](lesson:rsi-self-training) đang đi theo $\log p$. Nó mang theo đúng điểm yếu vừa thấy: đề nào mô hình luôn làm sai thì không góp được dòng dữ liệu nào.
:::

## C2.5 | Không có teacher thì chia nhỏ quãng đường

Không có lời giải mẫu thì còn cách làm cho $p_0$ lớn lên. Giả sử bài toán cần hai bước, mỗi bước mô hình làm đúng với xác suất $0{,}1$. Đúng cả hai thì chỉ còn $0{,}1\times0{,}1=0{,}01$. Nếu chỉ thưởng ở cuối, ta rơi vào vùng phải chờ $T\approx108$. Nếu luyện và kiểm tra được từng bước, mỗi bước chỉ mất $T\approx13$. Làm lần lượt cả hai vẫn nhanh hơn nhiều.

Curriculum và phản hồi theo từng bước đều sống nhờ chênh lệch này. Nhưng nó có hai điều kiện. Bài trung gian phải thật sự dùng chung kỹ năng với bài đích. Và điểm thưởng ở giữa không được mở ra một lối tắt. Thưởng cho việc viết đúng định dạng là ví dụ điển hình: mô hình học rất nhanh, đồ thị phần thưởng đi lên, còn khả năng giải bài thì đứng yên. [R13](lesson:rl-shaping) chỉ ra một cách thêm thưởng mà nghiệm tối ưu vẫn giữ nguyên, dưới những điều kiện nhất định.

## C2.6 | Đo trước, rồi mới chọn cách làm

Chờ, mượn lời giải hay chia nhỏ là tùy $p$, nên trước khi huấn luyện, hãy ước lượng $p$ cho từng bài bằng cách sinh nhiều câu. Có một điều cần nhớ khi đọc kết quả: 0 câu đúng trong 256 câu chưa có nghĩa là $p=0$. Ở mức tin cậy $95\%$, $p$ vẫn có thể lên tới khoảng $1{,}2\%$.

Có $p$ rồi, bạn có thể bắt đầu từ bảng gợi ý này:

- $p$ từ $0{,}1$ tới $0{,}9$: chạy RL trực tiếp là hợp lý.
- $p$ quanh $0{,}01$: tăng $G$, cho trước một phần lời giải rồi rút dần, hoặc đi qua bài trung gian.
- $p$ dưới $0{,}001$: tìm lời giải từ nguồn khác. Tăng số bước RL ở đây hiếm khi là cách rẻ.

Các mốc trên là ước chừng, rút ra từ mô hình một tham số với $G$ khoảng 8, nên hãy chỉnh lại theo ngân sách của bạn. Khi báo kết quả, chia bài theo $p$ ban đầu và vẽ đường học cho từng nhóm. Lấy trung bình tất cả sẽ che mất nhóm khó nhất, mà đó lại là nhóm trả lời câu hỏi mô hình có học được điều mới hay không.

Bạn có thể tự kiểm tra công thức này: lấy 20 bài có $p$ ban đầu khác nhau, đo số bước để mỗi bài vượt $0{,}5$, rồi vẽ số bước theo $1/p_0$. Nếu các điểm nằm gần một đường thẳng, mô hình tí hon của ta mô tả khá đúng. Nếu những bài khó thoát ra **sớm hơn** dự đoán, có thể chúng đang được kéo lên nhờ kỹ năng chung với bài dễ. Đó là một manh mối đáng lần theo tiếp.

[[27 code]]
.title C2 · Đo thời gian thoát khỏi vùng gần 0
.prompt Trước khi mở mã, tính tay $T$ cho $p_0=0{,}1$ và $0{,}01$, rồi xác suất một nhóm 8 câu có tín hiệu khi $p=0{,}01$. Chạy xong, đổi $G$ từ 8 thành 32 trong phần cuối: số nhóm phải chờ giảm bao nhiêu, còn tổng số câu phải sinh thì sao?
.explain Tối đa $p$ mất $13{,}3$, $108{,}2$ và $1012{,}8$ cho ba mức $p_0$; tối đa $\log p$ chỉ mất $3{,}1$, $5{,}6$ và $7{,}9$. Cột đầu tăng gần mười lần mỗi dòng, cột sau chỉ cộng thêm một lượng gần như cố định. Đây là nghiệm của mô hình một tham số, đơn vị thời gian chưa quy đổi ra số bước huấn luyện thật.
[[/]]

[[28 conceptlab]]
% model=policy_gradient id=clab-rlvr-escape-dynamics
.lens Tín hiệu học bằng xác suất thử đúng nhân với phần thưởng vượt mốc. Kéo $p$ về gần 0 và xem tín hiệu còn lại bao nhiêu, dù phần thưởng vẫn y nguyên.
[[/]]

[[29 summary]]
.items
- Khi $p$ gần 0, xác suất thành công tăng với tốc độ cỡ $p^2$, nên thời gian thoát tăng theo $1/p_0$.
- Gradient của $\log p$ là trung bình trên những lời giải đúng. Teacher cung cấp chính những lời giải ấy.
- Chia bài khó thành các bước dùng chung kỹ năng giúp rút ngắn thời gian chờ, miễn là điểm thưởng ở giữa không mở ra lối tắt.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Trong mô hình một tham số, $dp/dt=[p(1-p)]^2$. Vì sao $p(1-p)$ xuất hiện hai lần?
A) Vì loss là sai số bình phương
*B) Một lần từ $dJ/d\theta$, một lần từ $dp/d\theta$
C) Một lần từ tỉ lệ đúng, một lần từ nhiễu mẫu
D) Vì Adam bình phương gradient ở mỗi bước
>A) Mục tiêu ở đây là $J=p$, không có bình phương nào. Dấu bình phương đến từ việc nhân hai đạo hàm giống nhau.
>C) Vế đầu đúng, nhưng mô hình này đi theo gradient chính xác, không có nhiễu lấy mẫu. Thừa số thứ hai đến từ chỗ sigmoid phẳng ở hai đầu.
>D) Mô hình này đi theo gradient thuần, không có Adam. Hơn nữa Adam chia cho căn của bình phương gradient, không nhân thêm.
E: Gradient của $J=p$ theo $\theta$ là $p(1-p)$, nên $d\theta/dt=p(1-p)$. Đổi sang $p$ lại nhân thêm $dp/d\theta=p(1-p)$. Một thừa số đến từ việc hiếm gặp thành công, thừa số kia đến từ chỗ sigmoid phẳng; nhiễu lấy mẫu chưa có mặt ở đây.
S: C2.1

Q: Bài khó hơn, $p_0$ giảm từ $0{,}01$ xuống $0{,}001$. Thời gian để $p$ lên tới $1/2$ khi tối đa $p$ thay đổi ra sao?
*A) Dài gấp khoảng $9{,}4$ lần
B) Dài gấp khoảng $100$ lần
C) Dài thêm khoảng $2{,}3$ đơn vị
D) Gần như giữ nguyên như cũ
>B) Tốc độ tỉ lệ với $p^2$ thật, nhưng thời gian là tích phân của $1/p^2$, nên chỉ tăng theo $1/p_0$ chứ không theo $1/p_0^2$.
>C) $2{,}3$ đơn vị là mức tăng khi tối đa $\log p$, vì thời gian ở đó tăng theo $\ln(1/p_0)$. Tối đa $p$ thì chậm hơn nhiều.
>D) Đường học đều nằm ngang rồi vọt lên, nhưng đoạn nằm ngang dài ra theo $1/p_0$. Bài khó gấp mười chờ lâu gần gấp mười.
E: Từ khoảng $108$ lên $1013$, gấp khoảng $9{,}4$ lần, vì số hạng $1/p_0$ chi phối. Lỗi hay gặp là thấy tốc độ $p^2$ rồi suy ra thời gian theo $1/p_0^2$; tích phân của $1/p^2$ chỉ cho $1/p_0$.
S: C2.2

Q: Mỗi nhóm có $G=8$ câu sinh độc lập và $p=0{,}01$. Xác suất nhóm có ít nhất một câu đúng là bao nhiêu?
A) $8\%$
B) $1\%$
C) $92{,}3\%$
*D) $7{,}7\%$
>A) Bạn nhân $8\times1\%$. Phép nhân này đếm trùng những nhóm có từ hai câu đúng, nên hơi cao.
>B) $1\%$ là xác suất cho một câu. Nhóm có tám lần thử nên cơ hội gặp ít nhất một câu đúng lớn hơn.
>C) $92{,}3\%$ là $0{,}99^8$, xác suất cả nhóm đều sai. Đề hỏi phần còn lại.
E: $1-0{,}99^8\approx0{,}0773$, nên trung bình khoảng 13 nhóm mới có một nhóm mang tín hiệu. Nhân $8\times1\%$ cho kết quả hơi cao, vì nó đếm trùng những nhóm có từ hai câu đúng.
S: C2.3

Q: Bạn muốn tối đa $\log p$ thay vì $p$. Gradient $\nabla\log p$ là trung bình của $\nabla\log\pi(y)$ trên tập nào?
A) Trên mọi câu, trọng số như nhau
B) Trên những câu trả lời sai
*C) Trên những câu trả lời đúng
D) Trên mọi câu, nhân với phần thưởng
>A) Trung bình của $\nabla\log\pi$ trên mọi câu, theo đúng policy, bằng 0. Nó không đẩy mô hình đi đâu cả.
>B) Câu sai không xuất hiện trong gradient này. Đó là lý do nó cần lời giải đúng trong tay.
>D) Nhân phần thưởng rồi lấy trung bình trên mọi câu cho $\nabla p$. Chia tiếp cho $p$ mới ra $\nabla\log p$, tức trung bình trên câu đúng.
E: $\nabla\log p=\nabla p/p$, và chia cho $p$ chính là lấy trung bình với điều kiện câu trả lời đúng. Vì thế cách này cần có sẵn lời giải đúng; để mô hình tự sinh thì phải đợi khoảng $1/p$ lần mới có một câu.
S: C2.4

Q: Sinh 256 câu cho một bài mà không câu nào đúng. Ở mức tin cậy $95\%$, ta nói được gì về $p$?
A) $p=0$, bài này không giải được
*B) $p$ vẫn có thể lên tới khoảng $1{,}2\%$
C) $p$ chắc chắn dưới $1/256\approx0{,}4\%$
D) Chưa nói được gì vì chưa có câu đúng nào
>A) Không thấy câu đúng nào chỉ cho biết $p$ nhỏ. Với $p=0{,}5\%$, xác suất 256 câu đều sai vẫn khoảng 28%.
>C) $1/256$ là tần suất của một câu đúng, không phải cận trên. Muốn 256 câu đều sai chỉ còn 5% khả năng, $p$ phải lên tới khoảng $1{,}2\%$.
>D) Toàn câu sai vẫn là thông tin. Với $p$ cỡ $5\%$, gần như không thể sinh 256 câu mà không trúng câu nào, nên ta loại được vùng ấy.
E: Cận trên 95% là $p$ sao cho xác suất 256 câu đều sai bằng 5%: $1-0{,}05^{1/256}\approx0{,}0116$. Đọc 0 trên 256 thành $p=0$ là lỗi hay gặp; bài ấy vẫn có thể có $p$ quanh 1%.
S: C2.6

Q: Một bài có $p$ khoảng $0{,}0005$, bạn chạy RL với $G=8$. Nên thử hướng nào trước?
*A) Tìm vài lời giải đúng từ teacher
B) Chạy RL lâu gấp đôi, kiên nhẫn chờ
C) Tăng $G$ lên 16 rồi chạy RL tiếp
D) Thưởng cho định dạng đúng để có tín hiệu
>B) Với $1/p_0$ khoảng 2000, thời gian thoát của mô hình tí hon đã cỡ 2000 đơn vị. Gấp đôi số bước chưa chắc tới được cú vọt.
>C) Với $G=16$, mỗi nhóm có tín hiệu chỉ với xác suất khoảng $0{,}8\%$. Tăng $G$ giúp ở vùng $p\approx0{,}01$, còn ở đây vẫn quá đắt.
>D) Thưởng định dạng mở ra một lối tắt: phần thưởng đi lên còn khả năng giải bài đứng yên. Bài trung gian phải dùng chung kỹ năng với bài đích.
E: Với $p$ dưới $0{,}001$, vài lời giải đúng từ teacher hay con người cho mô hình tín hiệu ngay, bỏ qua đoạn chờ cỡ $1/p_0$. Chạy RL lâu hơn hiếm khi là cách rẻ ở vùng này.
S: C2.6
[[/]]
