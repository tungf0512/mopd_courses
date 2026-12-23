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
.pre R3 về policy gradient, C1 và GR1.
.next A1 và A2 về curriculum, OD2 và chương 3 về chưng cất.
[[/]]

## C2.1 | Học từ thành công, khi chưa từng thành công

RLVR cho 1 điểm khi đáp án đúng, 0 điểm khi sai. Giả sử mô hình giải đúng một bài với xác suất $1\%$. Phần lớn các nhóm câu trả lời sẽ toàn điểm 0, và từ một nhóm toàn 0 thì chẳng có gì để bắt chước.

[C1](lesson:rlvr) đã nhìn hiện tượng này từ bên ngoài, qua đường pass@k. Bây giờ ta nhìn từ bên trong, với một câu hỏi: **xác suất thành công hiện tại quyết định nó sẽ tăng nhanh hay chậm ra sao?**

Để trả lời, ta dựng một mô hình nhỏ hết mức. Chỉ có một tham số $\theta$, và xác suất làm đúng là $p=\sigma(\theta)$. Mục tiêu của RL là $J=p$. Ta đi theo gradient chính xác, tạm thời không có nhiễu lấy mẫu.

Đạo hàm của $p$ theo $\theta$ là $p(1-p)$, nên $\theta$ tăng với tốc độ $p(1-p)$. Nhưng ta quan tâm tới $p$ chứ không phải $\theta$. Đổi từ $\theta$ sang $p$ lại nhân thêm một lần đạo hàm nữa:

[[4 formula]]
% công thức (giữ nguyên): \frac{d\theta}{dt}=p(1-p)\qquad\Rightarrow\qquad \frac{dp}{dt}=\big[p(1-p)\big]^2
.cap Bên trái là tốc độ của tham số, bên phải là tốc độ của xác suất thành công. Đi từ trái sang phải, $p(1-p)$ được nhân thêm một lần.
[[/]]

Dấu bình phương ấy là cả câu chuyện. Tại $p=0{,}5$, tốc độ là $0{,}25^2=0{,}0625$. Tại $p=0{,}01$, tốc độ chỉ còn khoảng $0{,}000098$, chậm hơn chừng $640$ lần, trong khi $p$ chỉ nhỏ hơn $50$ lần.

Hai thừa số đến từ hai nơi. Một thừa số vì gradient tỉ lệ với cơ hội gặp thành công: ít gặp thì ít học. Thừa số kia vì sigmoid gần như phẳng ở hai đầu: tham số có nhích, xác suất cũng khó nhúc nhích theo.

[[6 anim]]
% scene=escape id=anim-rlvr-escape-dynamics-1
.lens So hai đường: một đường tự mò, một đường có lời giải mẫu. Hai đường tách nhau rõ nhất ở đoạn nào?
[[/]]

## C2.2 | Phải chờ bao lâu?

Biết tốc độ rồi, ta tính được thời gian. Viết lại phương trình thành $dt=dp/[p(1-p)]^2$, rồi cộng dồn từ điểm xuất phát $p_0$ tới $1/2$. Tích phân này có đáp án gọn:

[[9 formula]]
% công thức (giữ nguyên): T(p_0\to\tfrac12)=\frac1{p_0}-\frac1{1-p_0}-2\ln\frac{p_0}{1-p_0}
.cap Thời gian để xác suất đúng đi từ $p_0$ lên một nửa. Khi $p_0$ nhỏ, chỉ số hạng đầu là đáng kể.
[[/]]

Thay số vào:

- $p_0=0{,}1$: $T\approx13{,}3$.
- $p_0=0{,}01$: $T\approx108$.
- $p_0=0{,}001$: $T\approx1013$.

Mỗi lần bài khó thêm mười lần, thời gian chờ cũng dài thêm khoảng mười lần, vì $1/p_0$ lấn át mọi số hạng khác. **Khó gấp mười thì chờ lâu gấp mười.**

Công thức này cũng giải thích hình dạng rất quen của đường học: nằm ngang thật lâu rồi vọt lên. Gần như toàn bộ thời gian bị tiêu ở vùng $p$ nhỏ, và khi đã ra khỏi đó thì mọi thứ diễn ra rất nhanh. Vì vậy, thấy đường nằm ngang bạn chưa thể kết luận mô hình không học được. Bạn cũng chưa thể yên tâm chờ, vì cú vọt có thể nằm ngoài ngân sách của bạn.

## C2.3 | Ngoài đời còn chậm hơn thế

Ở trên ta đã cho mình một đặc ân: gradient chính xác ở mọi thời điểm. Thực tế ta chỉ có vài câu trả lời lấy mẫu. Với nhóm $G$ câu, xác suất gặp ít nhất một câu đúng là $1-(1-p)^G$.

Lấy $G=8$. Với $p=0{,}01$, xác suất ấy là $7{,}7\%$, nên trung bình phải qua khoảng $13$ nhóm mới có một nhóm mang tín hiệu. Với $p=0{,}001$, còn $0{,}8\%$, và phải qua khoảng $125$ nhóm. Tất cả các nhóm còn lại vẫn tốn đủ tiền sinh và tiền chấm.

Trong lúc bài này chờ, các bài khác vẫn cập nhật bộ tham số chung. Đây là chỗ mô hình một tham số của ta hết tác dụng. Học những bài dễ có thể kéo bài khó lên theo, nhờ các kỹ năng dùng chung. Nó cũng có thể khiến mô hình bớt đa dạng và chôn luôn lời giải hiếm hoi kia. Phương trình không biết khả năng nào sẽ xảy ra; bạn phải đo.

## C2.4 | Đổi mục tiêu, thời gian chờ giảm hẳn

Nếu một thừa số $p$ là thủ phạm, ta bỏ bớt nó được không? Thử tối đa $\log p$ thay vì $p$. Đạo hàm của $\log p$ theo $\theta$ là $1-p$, nên $dp/dt=p(1-p)^2$. Chỉ còn **một** thừa số $p$.

Khác biệt rất lớn. Đi từ $0{,}01$ tới $1/2$ giờ chỉ mất khoảng $5{,}6$ thay vì $108$, vì thời gian tăng theo $\ln(1/p_0)$ chứ không theo $1/p_0$. Bài khó gấp mười chỉ phải chờ thêm khoảng $2{,}3$ đơn vị thời gian.

Vậy cứ thay $p$ bằng $\log p$ trong mã là xong? Hãy viết gradient ra xem nó đòi hỏi gì:

[[18 formula]]
% công thức (giữ nguyên): \nabla\log p=\mathbb E\big[\nabla\log\pi(y)\ \big|\ y\ \text{đúng}\big]
.cap Gradient này là trung bình chỉ tính trên những lời giải đúng. Câu sai không xuất hiện ở đâu cả.
[[/]]

Vế phải là trung bình trên những lời giải **đúng**. Muốn tính nó, bạn phải có lời giải đúng trong tay. Nếu để mô hình tự sinh, trung bình phải đợi $1/p$ lần mới có một câu, và bạn quay lại đúng bài toán cũ.

Lối ra là lấy lời giải từ nơi khác: từ teacher, hoặc từ con người. Khi đó đoạn chờ được bỏ qua. Đây là lý do rất cơ học khiến SFT và [chưng cất](lesson:opd) giúp nhiều nhất ở vùng $p$ rất nhỏ, còn RL phát huy khi mô hình đã thỉnh thoảng làm đúng.

## C2.5 | Không có teacher thì chia nhỏ quãng đường

Giả sử bài toán cần hai bước, mỗi bước mô hình làm đúng với xác suất $0{,}1$. Đúng cả hai thì chỉ còn $0{,}1\times0{,}1=0{,}01$. Nếu chỉ thưởng ở cuối, ta rơi vào vùng phải chờ $T\approx108$. Nếu luyện và kiểm tra được từng bước, mỗi bước chỉ mất $T\approx13$. Làm lần lượt cả hai vẫn nhanh hơn nhiều.

Curriculum và phản hồi theo từng bước đều sống nhờ chênh lệch này. Nhưng nó có hai điều kiện. Bài trung gian phải thật sự dùng chung kỹ năng với bài đích. Và điểm thưởng ở giữa không được mở ra một lối tắt. Thưởng cho việc viết đúng định dạng là ví dụ điển hình: mô hình học rất nhanh, đồ thị phần thưởng đi lên, còn khả năng giải bài thì đứng yên. [R13](lesson:rl-shaping) chỉ ra một cách thêm thưởng mà nghiệm tối ưu vẫn giữ nguyên, dưới những điều kiện nhất định.

## C2.6 | Đo trước, rồi mới chọn cách làm

Trước khi huấn luyện, hãy ước lượng $p$ cho từng bài bằng cách sinh nhiều câu. Có một điều cần nhớ khi đọc kết quả: 0 câu đúng trong 256 câu chưa có nghĩa là $p=0$. Ở mức tin cậy $95\%$, $p$ vẫn có thể lên tới khoảng $1{,}2\%$.

Có $p$ rồi, bạn có thể bắt đầu từ bảng gợi ý này:

- $p$ từ $0{,}1$ tới $0{,}9$: chạy RL trực tiếp là hợp lý.
- $p$ quanh $0{,}01$: tăng $G$, cho trước một phần lời giải rồi rút dần, hoặc đi qua bài trung gian.
- $p$ dưới $0{,}001$: tìm lời giải từ nguồn khác. Tăng số bước RL ở đây hiếm khi là cách rẻ.

Các mốc trên là ước chừng, rút ra từ mô hình một tham số với $G$ khoảng 8, nên hãy chỉnh lại theo ngân sách của bạn. Khi báo kết quả, chia bài theo $p$ ban đầu và vẽ đường học cho từng nhóm. Lấy trung bình tất cả sẽ che mất nhóm khó nhất, mà đó lại là nhóm trả lời câu hỏi mô hình có học được điều mới hay không.

Bạn cũng không cần tin công thức này ngay. Hãy thử: lấy 20 bài có $p$ ban đầu khác nhau, đo số bước để mỗi bài vượt $0{,}5$, rồi vẽ số bước theo $1/p_0$. Nếu các điểm nằm gần một đường thẳng, mô hình tí hon của ta mô tả khá đúng. Nếu những bài khó thoát ra **sớm hơn** dự đoán, có thể chúng đang được kéo lên nhờ kỹ năng chung với bài dễ. Đó là một manh mối đáng lần theo tiếp.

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
Q: Trong $dp/dt=[p(1-p)]^2$, vì sao $p(1-p)$ xuất hiện hai lần?
A) Vì loss là hàm bình phương
*B) Một lần từ gradient của $J$ theo $\theta$, một lần khi đổi từ $\theta$ sang $p$
C) Vì mỗi bước dùng hai câu trả lời
D) Vì optimizer Adam bình phương gradient
E: $d\theta/dt=p(1-p)$ và $dp/d\theta=p(1-p)$. Nhân hai thứ lại theo quy tắc chuỗi thì được bình phương.

Q: $p_0$ giảm từ $0{,}01$ xuống $0{,}001$. Thời gian thoát thay đổi ra sao?
*A) Dài gấp khoảng 9 đến 10 lần
B) Dài gấp đôi
C) Gần như không đổi
D) Dài gấp 100 lần
E: Từ khoảng $108$ lên $1013$, vì số hạng $1/p_0$ chi phối.

Q: Mỗi nhóm có $G=8$ câu và $p=0{,}01$. Xác suất nhóm có ít nhất một câu đúng là bao nhiêu?
A) Đúng bằng $8\%$
B) $1\%$
C) $0{,}8\%$
*D) Khoảng $7{,}7\%$
E: $1-0{,}99^8\approx0{,}0773$. Nhân $8\times1\%$ cho kết quả hơi cao, vì nó đếm trùng những nhóm có từ hai câu đúng.

Q: $\nabla\log p$ là trung bình của $\nabla\log\pi$ trên tập nào?
A) Trên mọi câu trả lời, trọng số như nhau
B) Trên những câu trả lời sai
*C) Trên những câu trả lời đúng
D) Trên phần thưởng đã trừ mốc
E: Chia $\nabla p$ cho $p$ chính là lấy trung bình với điều kiện câu trả lời đúng. Vì thế cách này cần có sẵn lời giải đúng.

Q: Sinh 256 câu mà không câu nào đúng. Ta biết gì về $p$?
A) $p=0$
*B) $p$ vẫn có thể lên tới khoảng $1{,}2\%$
C) $p$ dưới $0{,}01\%$
D) Mô hình không thể học được bài này
E: Ở mức tin cậy $95\%$, cận trên là $1-0{,}05^{1/256}\approx0{,}0116$.

Q: Một bài có $p$ khoảng $0{,}0005$. Nên thử hướng nào trước?
*A) Tìm lời giải từ teacher hoặc nguồn dữ liệu khác
B) Tăng gấp đôi số bước RL
C) Giảm $G$ để chạy nhanh hơn
D) Bỏ verifier cho mô hình dễ được thưởng
E: Với $1/p_0$ bằng $2000$, gấp đôi số bước chưa chắc đã đủ, trong khi vài lời giải đúng cho mô hình tín hiệu ngay từ đầu.
[[/]]
