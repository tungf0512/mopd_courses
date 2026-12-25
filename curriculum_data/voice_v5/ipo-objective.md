@lesson ipo-objective | IP1 | IPO từ Expected Wins tới Policy: Identity Mapping, Opponent Distribution & KL
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.p.h3.p.formula.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
IPO: tối đa tỉ lệ thắng, nhưng thắng ai?
@short
IPO: tỉ lệ thắng và đối thủ
@lede
Một kỳ thủ thắng tám trên mười ván. Giỏi không? Bạn sẽ hỏi ngay: thắng ai? IPO đặt đúng câu hỏi ấy vào giữa mục tiêu huấn luyện của mình.
@studio
- Một bạn thắc mắc: "$80\%$ người thích $A$ hơn $B$, vậy sao mô hình IPO tối ưu chỉ sinh ra $A$ khoảng $57\%$ số lần?" Bạn giải thích thế nào cho bạn ấy?
- Tự suy $g_\mu$, policy tối ưu và khoảng cách log-ratio cho trường hợp hai câu trả lời. Sau đó lấy vòng $A>B>C>A$, đổi phân phối đối thủ $\mu$ và xem policy tối ưu nghiêng về đâu.
- Bạn được giao một bộ dữ liệu cặp để chạy IPO. Hãy viết ra: câu trả lời đến từ mô hình nào, đối thủ được lấy ra sao, mô hình tham chiếu là gì, và những câu nào chưa từng được so.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why DPO cần giả định rằng mọi sở thích đều sinh ra từ một thang điểm ẩn. IPO bỏ giả định đó và nhắm thẳng vào một thứ dễ hiểu hơn: xác suất thắng một đối thủ. Bài này suy ra policy tối ưu của IPO và cho thấy vì sao đối thủ là một phần của mục tiêu.
.learn
- Phân biệt hai phân phối dễ lẫn: $\mu$ chọn đối thủ, $q$ làm điểm neo.
- Suy ra điểm $g_\mu$ và policy tối ưu khi có thêm khoản phạt KL.
- Tính tay trường hợp hai câu và trường hợp vòng tròn, rồi giải thích vì sao tỉ lệ được thích khác xác suất sinh ra.
- Nói rõ kết quả nào đúng trên phân phối nhỏ và điều gì còn phải kiểm tra khi dùng mạng nơ-ron.
.pre HF3 về nghiệm của bài toán phần thưởng trừ KL; DP1 về giả định Bradley–Terry; DP4 về nhãn một chiều kéo margin ra vô hạn; F2 về KL.
.next IP2 suy ra loss học được từ từng cặp; SP1 và KT1 đi theo những mục tiêu khác.
[[/]]

## IP1.1 | Chữ I trong IPO

IPO là viết tắt của Identity Preference Optimization. Nhiều người gặp nó lần đầu qua công thức loss và nhớ nó như "DPO nhưng thay sigmoid bằng bình phương". Cách nhớ đó bỏ mất phần hay nhất. Chữ *identity*, hàm giữ nguyên, nói rằng ta lấy thẳng **xác suất được thích** làm mục tiêu, không biến đổi gì thêm.

Để thấy khác biệt, nhớ lại rằng [DP1](lesson:dpo-objective) đi qua mô hình Bradley–Terry: mỗi câu có một điểm ẩn, và tỉ lệ thắng sinh ra từ hiệu hai điểm. [DP4](lesson:dpo-coverage) cho thấy khi nhãn luôn một chiều, điểm ẩn ấy bị kéo ra vô hạn. DP5 còn cho thấy khi sở thích đi thành vòng tròn thì chẳng có bộ điểm nào khớp. IPO không cần điểm ẩn, nên ta bắt đầu lại từ những thứ quan sát được.

Giữ một prompt và một tập hữu hạn các câu trả lời. Ta cần ba nhân vật:

- $p(A\succ B)$ là xác suất câu $A$ được thích hơn câu $B$. Hai chiều bù nhau: $p(A\succ B)+p(B\succ A)=1$. Một câu so với chính nó tính là hòa, $1/2$.
- $\mu$ là phân phối mà ta rút đối thủ từ đó.
- $q$ là mô hình tham chiếu, điểm neo mà ta không muốn đi quá xa.

Hai phân phối $\mu$ và $q$ có thể trùng nhau, nhưng chúng làm hai việc khác nhau: $\mu$ quyết định bạn được chấm bằng cách đấu với ai, $q$ quyết định bạn trả giá bao nhiêu khi đi xa.

[[5 anim]]
% scene=prefloss id=anim-ipo-objective-1
.lens Chọn IPO và xem quả bóng dừng ở đâu. Rồi đổi sang DPO để thấy nó có dừng như vậy không.
[[/]]

[[6 conceptlab]]
% model=ipo id=ipo-objective-lab-1
.lens Kéo khoảng cách qua hai phía của mức đích $1/(2\beta)$ và xem gradient đổi dấu. Ở bảng này, $\beta$ giữ đúng vai của $\tau$ trong bài.
[[/]]

## IP1.2 | Biến "thắng ai" thành công thức

Điểm của một câu trả lời, theo IPO, là tỉ lệ thắng trung bình của nó trước các đối thủ rút từ $\mu$. Ta gọi điểm ấy là $g_\mu(y)$. Nếu cứ thế tối đa hóa, mô hình sẽ dồn hết vào câu có điểm cao nhất. Vì vậy ta trừ đi một khoản phạt KL để giữ nó gần $q$, với hệ số $\tau>0$ quyết định giữ chặt tới mức nào.

[[9 formula]]
% công thức (giữ nguyên): g_\mu(y)=\sum_z\mu(z)p(y\succ z),\qquad J_{\rm IPO}(\pi)=\mathbb E_{y\sim\pi}[g_\mu(y)]-\tau D_{\mathrm{KL}}(\pi\Vert q)
.cap Vế trái: tỉ lệ thắng trung bình của một câu. Vế phải: tỉ lệ thắng trung bình của cả policy, trừ đi cái giá của việc rời xa điểm neo.
[[/]]

Bạn đã giải bài toán dạng này rồi. [HF3](lesson:hf-objective) cho biết: cứ có phần thưởng trừ KL thì policy tối ưu là điểm neo nhân với hàm mũ của phần thưởng. Ở đó $\beta$ là giá của KL, ở đây là $\tau$. Thay phần thưởng bằng $g_\mu$, ta được

$$\pi^*(y)\ \propto\ q(y)\,\exp\!\big(g_\mu(y)/\tau\big)$$

Vậy điều IPO đổi so với DPO nằm trọn ở phần thưởng. DPO coi $\operatorname{logit}(p)=\log\frac{p}{1-p}$ là hiệu điểm giữa hai câu, và con số này vọt lên rất lớn khi $p$ gần 1. IPO giữ nguyên $p$ rồi lấy trung bình, nên $g_\mu$ luôn nằm giữa 0 và 1. Dù một câu được *mọi người* thích, điểm của nó cũng chỉ tới 1, và hệ số nhân luôn hữu hạn. Câu nào có xác suất dương trong $q$ thì vẫn còn xác suất dương trong $\pi^*$.

Đó là kết quả trên giấy, khi ta được chọn mọi phân phối. Mạng nơ-ron với dữ liệu thiếu chỗ này chỗ kia thì không được hứa điều tương tự.

## IP1.3 | $80\%$ người thích, mà chỉ sinh ra $57\%$?

Ta thay số vào trường hợp nhỏ nhất. Hai câu $A,B$, cả $\mu$ lẫn $q$ đều chia đều, $p(A\succ B)=0{,}8$, $\tau=1$. Đối thủ của $A$ có một nửa khả năng là chính nó (hòa, $0{,}5$) và một nửa là $B$ (thắng $0{,}8$):

$$g_\mu(A)=\tfrac12(0{,}5)+\tfrac12(0{,}8)=0{,}65,\qquad g_\mu(B)=\tfrac12(0{,}2)+\tfrac12(0{,}5)=0{,}35$$

Vì $q$ chia đều, tỉ số $\pi^*(A)/\pi^*(B)$ bằng $\exp\!\big((g_\mu(A)-g_\mu(B))/\tau\big)=e^{0{,}3}$. Với hai câu, tỉ số $e^{h}$ ứng với xác suất $\sigma(h)$, nên $\pi^*(A)=\sigma(0{,}3)\approx0{,}5744$.

Con số này nhỏ hơn hẳn $0{,}8$, và điều đó không có gì sai. $0{,}8$ là tỉ lệ *người chấm* chọn $A$ khi đặt cạnh $B$. $0{,}5744$ là tỉ lệ *mô hình* nói ra $A$ sau khi đã cân giữa thắng nhiều hơn và giữ gần điểm neo. Giảm $\tau$ thì mô hình mạnh dạn nghiêng về $A$ hơn.

Với cùng dữ liệu, DPO ở $\beta=1$ cho tỉ số $\pi_A/\pi_B$ bằng 4, tức $\pi(A)=0{,}8$. Hai phương pháp trả lời khác nhau vì chúng hỏi khác nhau. Cũng vì thế, đừng chép giá trị $\tau$ của IPO sang $\beta$ của SimPO hay KTO; các con số ấy không cùng đơn vị.

Giờ đẩy tới cực đoan: mọi người đều thích $A$, $p(A\succ B)=1$. Điểm chênh nhau đúng $1/2$ và $\pi^*(A)=\sigma(1/(2\tau))$, vẫn nhỏ hơn 1.

:::slow Cả làng chọn $A$, sao mô hình vẫn nói $B$?
Tính từng chặng với $\tau=1/2$. Đấu với chính mình, $A$ hòa, được $1/2$. Đấu với $B$, $A$ thắng chắc, được 1. Trung bình là $3/4$. Tương tự, $B$ được $1/4$. Chênh $1/2$, chia cho $\tau$ ra 1, và $\sigma(1)\approx0{,}73$. Vậy $B$ còn $27\%$. Dồn thêm xác suất vào $A$ thì phần lợi lúc nào cũng như nhau, còn phí KL càng dồn càng đắt, và $73\%$ là chỗ hai bên cân nhau. Hạ $\tau$ xuống, phí rẻ đi, $B$ sẽ ít dần nhưng không về 0.
:::

Nhớ lại DP4, loss logistic trong tình huống này kéo margin ra vô hạn. Đây là chỗ IPO tỏ ra điềm tĩnh hơn, dù nó vẫn có thể quá khớp theo cách khác, hoặc học theo nhãn sai.

## IP1.4 | Đổi đối thủ là đổi câu hỏi

Khi có nhiều câu trả lời, $\mu$ bắt đầu lộ rõ quyền lực. Một câu có thể thắng đậm trước nhóm đối thủ này và thua nhóm kia, nên chỉ cần đổi tỉ lệ hai nhóm là thứ hạng đảo. Trong thực tế bạn ít khi viết ra $\mu$ một cách có chủ ý. Nó lặng lẽ hình thành từ việc câu trả lời lấy từ mô hình nào, cặp được chọn ra sao, và bạn đã lọc bỏ những gì.

Có những trường hợp chẳng câu nào thắng được tất cả. Lấy lại vòng tròn đã làm khó Bradley–Terry ở [DP5](lesson:dpo-noise-evaluation): $A$ thắng $B$, $B$ thắng $C$, $C$ thắng $A$, đều với xác suất $0{,}8$, và $\mu$ chia đều. Mỗi câu có một ván dễ $0{,}8$, một ván khó $0{,}2$ và một ván hòa $0{,}5$, trung bình đúng $0{,}5$. Ba điểm bằng nhau nên $\pi^*=q$: IPO giữ nguyên mô hình ban đầu, một câu trả lời hợp lý khi dữ liệu không ưu tiên ai.

Một điểm dễ nhầm: ở đây $\mu$ đứng yên. IPO tìm cách thắng những đối thủ **cho trước**, chưa phải tìm chiến lược cân bằng trước một đối thủ cũng biết thay đổi như trong lý thuyết trò chơi.

:::far Nếu đối thủ là chính mình thì sao?
Thử cho $\mu$ bằng luôn policy đang học. Khi đó tỉ lệ thắng trung bình của nó lúc nào cũng là $1/2$, vì mỗi trận thắng của câu này là một trận thua của câu kia. Con số đứng yên trong khi mô hình vẫn đổi. [R24](lesson:rl-multi-agent) gặp chuyện tương tự khi agent tự chơi oẳn tù tì: tỉ lệ thắng không cho biết nó đang giỏi lên hay chạy vòng. Cách chữa ở đó là giữ một nhóm đối thủ đóng băng để đo, và đó chính là vai của $\mu$ trong bài này.
:::

## IP1.5 | Nhìn policy tối ưu qua khoảng cách log-ratio

Công thức $\pi^*$ đẹp nhưng ta không dùng trực tiếp được, vì không thể liệt kê mọi câu trả lời để chuẩn hóa. Mẹo của DP1 lại dùng được: lấy hiệu cho hằng số chuẩn hóa biến mất. Lấy log công thức nghiệm, ta có $\log\frac{\pi^*(y)}{q(y)}=\frac{g_\mu(y)}{\tau}-\log Z$. Đặt $h_\pi(y,z)$ là log-ratio $\log(\pi/q)$ của $y$ trừ log-ratio của $z$. Tại nghiệm tối ưu, $\log Z$ bị trừ hết và $h$ phải bằng $(g_\mu(y)-g_\mu(z))/\tau$ với mọi cặp. Vậy ta có thể huấn luyện bằng cách phạt bình phương phần lệch:

[[20 formula]]
% công thức (giữ nguyên): h_\pi(y,z)=\log\frac{\pi(y)q(z)}{\pi(z)q(y)},\qquad L_{\rm root}(\pi)=\mathbb E_{y,z\sim\mu}\left[\left(h_\pi(y,z)-\frac{g_\mu(y)-g_\mu(z)}{\tau}\right)^2\right]
.cap Khoảng cách hiện tại trừ khoảng cách nên có, rồi bình phương. Bằng 0 ở mọi cặp nghĩa là đã tới policy tối ưu.
[[/]]

Nếu ta được chỉnh tự do điểm logit của từng câu và $\mu$ phủ đủ các câu, đây là hàm bậc hai với đúng một policy tối ưu. Kết luận ấy thuộc về logit tự do. Nó không nói rằng loss lồi theo trọng số của transformer, và cũng không còn đúng khi có câu chẳng bao giờ được rút ra để so. Bài học của [DP4](lesson:dpo-coverage) vẫn nguyên giá trị: đổi loss không tạo thêm nhãn cho câu chưa ai so.

## IP1.6 | Còn một khúc mắc: ta không biết $g_\mu$

Loss vừa viết đòi biết tỉ lệ thắng trung bình của từng câu, trong khi dữ liệu chỉ cho từng phiếu 0 hoặc 1. Một phiếu lẻ rõ ràng không bằng $g_\mu(y)-g_\mu(z)$, nên không thể cứ thế thay vào. Bài báo giải quyết bằng một lập luận đối xứng: khi lấy kỳ vọng trên các cặp rút độc lập, sự thay thế ấy chỉ làm loss lệch đi một hằng số. [IP2](lesson:ipo-estimation) sẽ đi hết lập luận đó và cho thấy mức đích $1/(2\tau)$ từ đâu ra.

Hai điều cần nhớ khi mang sang mô hình ngôn ngữ. Trong suy luận trên, $h$ dùng log-xác suất của *cả câu*; nếu mã nguồn lấy trung bình mỗi token thì đó là một quy ước khác, phải ghi riêng. Và IPO vẫn cần mô hình tham chiếu $q$, dù không huấn luyện mô hình phần thưởng nào.

Lab dưới đây tính $g_\mu$, $\pi^*$ và giá trị mục tiêu trên các bảng nhỏ. Hãy lấy một bảng ba câu, đổi $\mu$, rồi nói xem mục tiêu đang chiều theo nhóm đối thủ nào.

[[25 code]]
.title IP1 · Policy tối ưu khi biết tỉ lệ thắng
.prompt Tính tay $g_\mu$ và $\pi^*$ cho hai câu với $p(A\succ B)=0{,}8$, rồi với $p(A\succ B)=1$, đều lấy $\tau=1$. Tiếp theo là vòng ba câu: đoán xem nếu $\mu$ dồn nhiều vào $A$ thì câu nào được lợi, trước khi chạy thử.
.explain Vòng ba câu với đối thủ chia đều phải trả về đúng mô hình tham chiếu. Khi $\mu$ dồn vào $A$, câu hay thắng $A$ là $C$ sẽ tăng. Đây là phép tính chính xác trên bảng nhỏ, chưa có mô hình nào được huấn luyện.
[[/]]

## IP1.7 | Hai mô hình, hai tập đối thủ, hai kết luận

Quay lại chuyện kỳ thủ, lần này với hai mô hình. Mô hình $A$ thắng đối thủ yếu $90\%$ số lần và đối thủ mạnh $60\%$. Mô hình $B$ thắng đối thủ yếu $80\%$ và đối thủ mạnh $68\%$. Mô hình nào tốt hơn?

- Nếu $25\%$ đối thủ là yếu: $A$ đạt $0{,}25\times0{,}9+0{,}75\times0{,}6=0{,}675$, còn $B$ đạt $0{,}71$. $B$ thắng.
- Nếu $80\%$ đối thủ là yếu: $A$ đạt $0{,}84$, còn $B$ đạt $0{,}776$. $A$ thắng.

Không mô hình nào thay đổi, chỉ có bảng đấu thay đổi. Mỗi bên giỏi hơn ở một nhóm, nên trọng số của hai nhóm quyết định ai đứng trên, cùng cơ chế với cách chia trung bình ở [PG5](lesson:pg-weighting). Vì IPO tối ưu đúng loại con số này, phân phối đối thủ là **một phần của mục tiêu**, ngang hàng với $\tau$ và $q$.

Đối thủ trong thực tế thường là câu trả lời của một mô hình cũ. Khi mô hình của bạn vượt xa nó, hầu hết các cặp trở nên quá dễ và tỉ lệ thắng không còn phân biệt được gì. Vì vậy hãy ghi rõ đối thủ khi báo cáo, thêm đối thủ mạnh hơn khi tỉ lệ thắng vượt khoảng $90\%$, và đừng so hai con số lấy từ hai tập đối thủ khác nhau.

[[30 summary]]
.items
- IPO tối đa tỉ lệ thắng trung bình trước đối thủ rút từ $\mu$, trừ khoản phạt KL. Nó không cần giả định có một thang điểm ẩn khớp mọi cặp.
- $\mu$ chọn đối thủ, $q$ làm điểm neo. Đổi $\mu$ có thể đổi cả policy tối ưu.
- Nghiệm tối ưu hữu hạn ngay cả khi mọi người cùng chọn một câu. Mạng nơ-ron vẫn có thể quá khớp theo những cách khác.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Hai câu trả lời, $\mu$ và $q$ chia đều, $p(A\succ B)=0{,}8$, $\tau=1$. Policy tối ưu của IPO sinh ra $A$ với xác suất bao nhiêu?
A) $0{,}8$
*B) $\approx0{,}574$
C) $\approx0{,}646$
D) $0{,}65$
>A) $0{,}8$ là tỉ lệ người chấm chọn $A$, cũng là đáp số của DPO ở $\beta=1$. IPO còn cân thêm khoản phạt KL với điểm thắng trung bình.
>C) Bạn đã cho $A$ thắng $0{,}8$ và $B$ thắng $0{,}2$, quên rằng nửa số đối thủ là chính câu đó, hòa $0{,}5$. Hiệu đúng là $0{,}3$, không phải $0{,}6$.
>D) $0{,}65$ là điểm $g_\mu(A)$, tức tỉ lệ thắng trung bình. Muốn ra xác suất sinh thì phải đưa hiệu hai điểm qua hàm mũ rồi chuẩn hóa.
E: $g_\mu(A)=\tfrac12(0{,}5)+\tfrac12(0{,}8)=0{,}65$ và $g_\mu(B)=0{,}35$. Vì $q$ chia đều nên $\pi^*(A)=\sigma(0{,}3)\approx0{,}574$. Bẫy hay gặp là quên ván hòa với chính mình, khi đó hiệu thành $0{,}6$.
S: IP1.3

Q: Bạn đổi nguồn câu trả lời dùng làm đối thủ, từ một mô hình cũ sang một mô hình mạnh hơn, còn mô hình tham chiếu giữ nguyên. Trong mục tiêu IPO, thứ gì thay đổi?
A) $q$, vì điểm neo phải là mô hình sinh câu để so
B) $\tau$, vì đối thủ mạnh hơn cần phạt KL nặng hơn
*C) $\mu$, và qua nó là điểm $g_\mu$ của mọi câu
D) $p(y\succ z)$, vì người chấm thích những câu khác đi
>A) $q$ là điểm neo trong khoản phạt KL và đề nói nó giữ nguyên. Nguồn đối thủ là việc của một phân phối khác.
>B) $\tau$ là hệ số bạn tự chọn, không tự đổi theo dữ liệu. Đổi đối thủ không đụng tới nó.
>D) $p(y\succ z)$ là sở thích giữa hai câu cụ thể, không phụ thuộc ai được rút ra làm đối thủ. Cái đổi là trọng số đặt lên từng $z$.
E: $\mu$ là phân phối rút đối thủ, nên đổi nguồn đối thủ là đổi $\mu$, và mọi $g_\mu(y)=\sum_z\mu(z)p(y\succ z)$ đổi theo. $q$ chỉ quyết định cái giá của việc đi xa. Hai phân phối có thể trùng nhau, nhưng làm hai việc khác nhau.
S: IP1.4

Q: $A$ thắng $B$, $B$ thắng $C$, $C$ thắng $A$, đều với xác suất $0{,}8$, và $\mu$ chia đều. Policy tối ưu của IPO ra sao?
*A) Điểm đều bằng $0{,}5$, nên $\pi^*$ trùng với $q$
B) Điểm đều bằng $0{,}5$, nên $\pi^*$ chia đều ba câu
C) Điểm đều bằng $0{,}8$, nên không cần đến $q$
D) Không xác định, vì sở thích đi thành vòng tròn
>B) Điểm bằng nhau thì $\exp(g_\mu/\tau)$ như nhau, nên $\pi^*$ giữ đúng tỉ lệ của $q$. Chỉ khi $q$ chia đều thì $\pi^*$ mới chia đều.
>C) Bạn mới tính ván thắng. Mỗi câu còn một ván thua $0{,}2$ và một ván hòa với chính nó $0{,}5$.
>D) Vòng tròn làm khó Bradley–Terry vì nó cần một thang điểm. IPO chỉ lấy trung bình tỉ lệ thắng, nên vẫn tính được.
E: Mỗi câu có một ván $0{,}8$, một ván $0{,}2$ và một ván hòa $0{,}5$, trung bình $0{,}5$ cho cả ba. Điểm bằng nhau thì hệ số nhân như nhau, nên $\pi^*=q$, không nhất thiết chia đều.
S: IP1.4

Q: Loss $L_{\text{root}}$ của IPO là hàm bậc hai theo logit tự do. Từ đó ta được phép kết luận gì?
A) Loss cũng lồi theo trọng số của mọi transformer
B) Không cần lo dữ liệu có phủ đủ các câu hay không
C) Nghiệm ấy trùng với nghiệm của DPO trên cùng dữ liệu
*D) Có một nghiệm duy nhất, khi logit tự do và $\mu$ phủ đủ
>A) Trọng số transformer ánh xạ sang logit theo cách phi tuyến. Bậc hai theo logit không kéo theo lồi theo trọng số.
>B) Câu không bao giờ được rút ra để so thì loss không ràng buộc gì về nó. Kết luận duy nhất cần chính điều kiện phủ đủ.
>C) Hai mục tiêu hỏi khác nhau. Với hai câu, $p(A\succ B)=0{,}8$, IPO ở $\tau=1$ cho $\pi(A)\approx0{,}574$, còn DPO ở $\beta=1$ cho $0{,}8$.
E: Kết luận ấy thuộc về logit tự do và cần $\mu$ phủ đủ các câu. Trọng số transformer ánh xạ sang logit theo cách phi tuyến, và câu không bao giờ được so thì loss không ràng buộc. Đổi loss không tạo thêm nhãn.
S: IP1.5

Q: Đổi tỉ lệ đối thủ yếu và mạnh thì thứ hạng của hai mô hình $A$ và $B$ đảo ngược. Ta nên hiểu thế nào?
A) Judge đã chấm sai ở một trong hai tập đối thủ
*B) Tập đối thủ là một phần của điều đang được đo
C) Hai mô hình thật ra ngang nhau về chất lượng
D) $\tau$ đang quá nhỏ nên thứ hạng dao động mạnh
>A) Không cần judge sai. Với $25\%$ đối thủ yếu, $B$ đạt $0{,}71$ hơn $0{,}675$; với $80\%$ thì $A$ đạt $0{,}84$ hơn $0{,}776$, cùng một bảng thắng.
>C) Hai mô hình có hồ sơ khác hẳn: $A$ giỏi ăn đối thủ yếu, $B$ chịu được đối thủ mạnh. Không phải ngang nhau.
>D) Đây là phép đo tỉ lệ thắng, không có $\tau$ nào tham gia. Thứ hạng đảo chỉ vì trọng số của hai nhóm đối thủ đổi.
E: Hai mô hình không thay đổi, chỉ có bảng đấu thay đổi. Vì IPO tối ưu đúng loại con số này, phải báo rõ tập đối thủ đi kèm tỉ lệ thắng, và không so hai con số lấy từ hai tập đối thủ khác nhau.
S: IP1.7
[[/]]
