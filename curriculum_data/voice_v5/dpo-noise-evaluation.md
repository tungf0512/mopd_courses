@lesson dpo-noise-evaluation | DP5 | DPO với Nhãn Bất đồng: Soft Targets, Noise Correction, Cycles & Evaluation
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.h3.p.p.h3.p.p.formula.p.p.h3.p.h3.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
DPO khi người chấm không đồng ý với nhau
@short
DPO: nhãn bất đồng và đánh giá
@lede
Bốn người chấm cùng một cặp câu trả lời: ba người chọn A, một người chọn B. Người thứ tư chấm nhầm, hay chỉ là có gu khác? Câu trả lời của bạn quyết định nên dùng loss nào.
@studio
- Hãy kể hai câu chuyện khác nhau cùng dẫn tới con số "$74\%$ chọn $A$": một chuyện có người bấm nhầm, một chuyện thì không. Cần thu thêm dữ liệu gì để phân biệt chúng?
- Tự suy từ đầu: margin tối ưu khi một cặp được chấm nhiều lần, vì sao loss đã sửa nhiễu lấy trung bình lại ra loss sạch, và vì sao vòng $A>B>C>A$ không khớp được với một thang điểm.
- Lập kế hoạch đánh giá cho một lần chạy DPO: đo gì trên cặp giữ riêng, đo gì trên câu do mô hình sinh ra, đo gì ở những kỹ năng khác, xử lý ca hòa và ca bỏ qua thế nào, chia nguồn dữ liệu ra sao?
@body

[[0 meaning]]
.why Nhãn sở thích là ý kiến của người, nên sẽ có lúc trái nhau. Bài này xem DPO phản ứng thế nào với sự trái nhau ấy, khi nào có thể gọi nó là nhiễu để sửa, và vì sao khớp tốt các cặp vẫn chưa cho biết mô hình trả lời hay hơn.
.learn
- Tính margin tối ưu khi một cặp được chấm nhiều lần, rồi đổi nó sang xác suất sinh ra câu trả lời.
- Phân biệt ba việc: làm mềm nhãn, mô tả nhiễu trong nhãn, và sửa loss theo nhiễu.
- Nhận ra khi sở thích đi thành vòng tròn, không thang điểm nào khớp được.
- Đọc đúng chỉ số độ chính xác khi có ca hòa, và dựng đánh giá ba tầng.
.pre HF1 về vì sao người chấm bất đồng; HF2 về Bradley–Terry và nhãn mềm; HF7 về đánh giá; DP1 về margin; DP4 về nhãn một chiều.
.next S6 điểm qua các biến thể của DPO; PO2 về judge bị lệch; FW3 đọc mã nguồn để đối chiếu cấu hình.
[[/]]

## DP5.1 | Một nhãn là một lần quan sát

DP4 khép lại với một cặp mà mọi nhãn đều cùng chiều, và margin chạy ra vô hạn. Dữ liệu thật thường lộn xộn hơn: cùng một cặp, người chọn thế này, người chọn thế kia. [HF1](lesson:hf-data) đã cho thấy bất đồng chưa chắc là có ai sai. [HF2](lesson:hf-reward) đã cho một reward model học từ tám phiếu thắng, hai phiếu thua. Bài này đặt cùng loại dữ liệu ấy trước DPO, rồi dùng cách đánh giá bằng người ở [HF7](lesson:hf-evaluation) để xem mô hình có tốt lên thật không.

Để không rối, ta giữ cố định thứ tự hai câu $A$ và $B$. Đặt $z=1$ khi người chấm chọn $A$, $z=0$ khi chọn $B$. Gọi $m$ là margin của [DP1](lesson:dpo-objective), tính theo chiều $A$ trừ $B$. Công thức gọn của HF2, với $m$ thay cho hiệu điểm, dùng được cho cả hai loại nhãn:

$$\ell(m,z)=\operatorname{softplus}(m)-z\,m$$

Với $z=1$ nó thành $\operatorname{softplus}(-m)$, với $z=0$ nó là $\operatorname{softplus}(m)$. Nhiều bộ dữ liệu lại lưu theo kiểu "câu thắng đứng trước", khi ấy mỗi dòng đơn giản dùng $\operatorname{softplus}(-m)$ với $m$ tính theo câu thắng của dòng đó. Hai cách đều đúng. Lỗi hay gặp là trộn chúng: đã đảo chỗ câu thắng rồi còn đảo cả $z$, thành ra nhãn quay về chiều sai.

[[4 anim]]
% scene=btpair id=anim-dpo-noise-evaluation-1
.lens Kết quả trái chiều làm điểm số đổi mạnh hay nhẹ? So một trận đúng dự đoán với một trận bất ngờ.
[[/]]

[[5 conceptlab]]
% model=evidence id=dpo-noise-evaluation-lab-1
.lens Dành cho phần đánh giá ở cuối bài. Đổi mức cải thiện đo được và sai số chuẩn, rồi xem khi nào đủ cơ sở để nói "không tệ hơn", khi nào mới chỉ là "chưa thấy khác biệt".
[[/]]

## DP5.2 | Ba người chọn A, một người chọn B

Trở lại bốn người chấm ở đầu bài. Lấy trung bình công thức trên cho bốn nhãn, $z$ có trung bình $0{,}75$, nên loss là $\operatorname{softplus}(m)-0{,}75\,m$. Viết theo kiểu quen mắt hơn thì đó là $-0{,}75\log\sigma(m)-0{,}25\log\sigma(-m)$. Đạo hàm theo $m$ là $\sigma(m)-0{,}75$, lại là "dự đoán trừ nhãn". Nó bằng 0 khi $\sigma(m)=0{,}75$, tức $m^*=\ln\frac{0{,}75}{0{,}25}=\ln3$. Một phiếu trái chiều là đủ để margin có điểm dừng.

Từ đây rất dễ kết luận mô hình sẽ sinh ra $A$ với xác suất $0{,}75$. Chưa chắc. Margin là $\beta$ nhân với log-ratio, nên muốn ra xác suất phải chia ngược cho $\beta$. Với $q$ đều trên hai câu, $\beta\log(\pi_A/\pi_B)=\ln3$, nên tỉ số $\pi_A/\pi_B$ bằng $3^{1/\beta}$:

- $\beta=1$: tỉ số là 3, nên $\pi_A=0{,}75$.
- $\beta=0{,}5$: tỉ số là $3^2=9$, nên $\pi_A=0{,}90$.
- $\beta=2$: tỉ số là $\sqrt3$, nên $\pi_A=\sqrt3/(1+\sqrt3)\approx0{,}634$.

Cả ba mô hình khớp dữ liệu như nhau, đều dự đoán $75\%$ người chọn $A$, mà sinh ra $A$ với tần suất khác nhau. Tổng quát hơn, gọi $t$ là tỉ lệ chọn $A$, và $q$ có thể không đều:

[[9 formula]]
% công thức (giữ nguyên): m^*=\log\frac{t}{1-t},\qquad\frac{\pi_A}{\pi_B}=\frac{q_A}{q_B}\left(\frac{t}{1-t}\right)^{1/\beta},\quad 0<t<1
.cap Vế trái: tỉ lệ phiếu quyết định margin. Vế phải: muốn ra xác suất sinh câu, còn phải tính cả $\beta$ và điểm xuất phát $q$.
[[/]]

Khi $t=1$ hoặc $t=0$, margin lại chạy ra vô hạn như ở DP4. Còn khi hai câu ngang nhau, $t=1/2$ cho $m=0$. Lúc đó $\pi_A/\pi_B=q_A/q_B$, tức mô hình giữ nguyên tỉ lệ ban đầu, chứ hai câu chưa chắc có xác suất bằng nhau.

Cũng nên hỏi con số $1/2$ ấy từ đâu ra. Mỗi người đều thấy hai câu ngang nhau, hay một nửa thích hẳn $A$ và nửa kia thích hẳn $B$? Hay người chấm bỏ qua vì thiếu thông tin? Loss không phân biệt được ba tình huống này. Tương tự, $0{,}75$ chỉ là tỉ lệ của bốn phiếu này, chưa phải của mọi người dùng, càng không có nghĩa $A$ đúng $75\%$.

## DP5.3 | Làm mềm nhãn là tự chọn một mức đích

Nếu margin hữu hạn là điều tốt, sao ta không chủ động tạo ra nó? Đó là ý của label smoothing: thay nhãn cứng $1$ bằng nhãn mềm $t=1-\varepsilon$. Loss là $-t\log\sigma(m)-(1-t)\log\sigma(-m)$, đạo hàm vẫn là $\sigma(m)-t$, và margin dừng tại $\log[(1-\varepsilon)/\varepsilon]$ khi $0<\varepsilon<1/2$. Cách này giúp mô hình bớt tự tin. Nhưng $\varepsilon$ do bạn chọn, nên nó không cho biết có bao nhiêu nhãn bị sai. ([IT3](lesson:it-logloss) làm mềm bằng cách trộn nhãn với phân phối đều. Với hai lựa chọn, $\varepsilon$ ở đó gấp đôi $\varepsilon$ ở đây cho cùng một nhãn mềm.)

Nhãn mềm còn xuất hiện khi gộp dữ liệu. Nếu một cặp có $n$ phiếu độc lập, bạn có thể lưu một dòng với tỉ lệ $t$ và trọng số $n$; kết quả giống hệt việc giữ $n$ dòng riêng. Quên trọng số $n$ thì cặp hai phiếu nặng ngang cặp hai trăm phiếu. Và nếu nhiều dòng thật ra được tách từ cùng một bảng xếp hạng hay cùng một người chấm, chúng không độc lập, như HF1 đã nói. Khi ấy bạn đang tưởng mình có nhiều bằng chứng hơn thực tế.

:::far Bốn người chấm gộp lại thành một teacher
Trong distillation, teacher đưa ra cả một phân phối và student khớp theo bằng cross-entropy, như ở [KD1](lesson:kd-distributions). Nhãn mềm $t=0{,}75$ cũng là một phân phối trên hai kết cục "$A$ thắng", "$B$ thắng", chỉ khác là do phiếu bầu tạo ra. Vì thế gradient có cùng dạng "của trò trừ của thầy" và dừng khi hai bên khớp nhau. Điểm yếu cũng giống nhau: thầy tự tin sai chỗ thì trò chép luôn cả sự tự tin ấy.
:::

## DP5.4 | Nếu biết chắc nhãn bị nhiễu thì sửa được không?

Giờ ta kể một câu chuyện khác về phiếu trái chiều: người chấm có ý kiến đúng, nhưng tay bấm nhầm với xác suất $\varepsilon$, như nhau ở cả hai chiều. Phiếu cho $A$ đến từ hai nguồn: người thích $A$ và bấm đúng, $(1-\varepsilon)p$, cùng người thích $B$ mà bấm nhầm, $\varepsilon(1-p)$, trong đó $p$ là tỉ lệ thật. Cộng lại, tỉ lệ ta quan sát được là $\varepsilon+(1-2\varepsilon)p$. Với $p=0{,}8$ và $\varepsilon=0{,}1$, ta thấy $0{,}1+0{,}8\times0{,}8=0{,}74$. DPO chuẩn sẽ khớp vào $0{,}74$, vì đó là thứ nó thấy.

Nếu biết đúng $\varepsilon$, ta giải ngược được: $p=(p_{\text{obs}}-\varepsilon)/(1-2\varepsilon)$. Nếu không biết, một con số $0{,}74$ không đủ để tìm ra cả $p$ lẫn $\varepsilon$.

Ta cũng có thể sửa ngay trong loss. Gọi $L_+=\operatorname{softplus}(-m)$ là loss khi $A$ thắng, $L_-=\operatorname{softplus}(m)$ là loss khi $B$ thắng. Với một nhãn quan sát được là "$A$ thắng", dùng:

[[17 formula]]
% công thức (giữ nguyên): L_{\rm corr}^{(+)}(m)=\frac{(1-\varepsilon)\operatorname{softplus}(-m)-\varepsilon\operatorname{softplus}(m)}{1-2\varepsilon}
.cap Tử số trừ bớt phần do bấm nhầm gây ra. Mẫu số phóng to phần còn lại về đúng cỡ.
[[/]]

Nếu nhãn quan sát là "$B$ thắng" thì đổi vai $L_+$ và $L_-$. Thử với $m=2$, $\varepsilon=0{,}1$: $L_+\approx0{,}1269$, $L_-\approx2{,}1269$, và loss đã sửa khoảng $-0{,}1231$. Loss âm, mà không có gì hỏng ở đây. Điều công thức hứa là **trung bình**: nếu ý thật là $A$ thắng, tính cả trường hợp bấm đúng ($0{,}9$) và bấm nhầm ($0{,}1$) thì kỳ vọng ra lại đúng $0{,}1269$. Bạn đã gặp chuyện này với $k_1$ ở [PG4](lesson:pg-kl-gradients): từng mẫu âm được mà trung bình vẫn đúng bằng KL. Vậy khi thấy loss âm trong log, đừng vội coi đó là thành tích.

:::slow Sao trừ đi một ít rồi phóng to lại ra đúng?
Thử với số tròn: $\varepsilon=1/4$, loss sạch khi $A$ thắng là 1, khi $B$ thắng là 5. Phiếu ghi $A$ thì dùng $(\frac34\cdot1-\frac14\cdot5)/\frac12=-1$. Phiếu ghi $B$ thì dùng $(\frac34\cdot5-\frac14\cdot1)/\frac12=7$. Giờ một người thật lòng thích $A$. Ba phần tư số lần họ bấm đúng, một phần tư bấm nhầm: $\frac34\cdot(-1)+\frac14\cdot7=1$, đúng loss sạch. Con số $-1$ thấp quá mức là để bù cho những lần bấm nhầm bị phạt tới 7.
:::

Khác với làm mềm nhãn vốn cộng hai loss với trọng số dương, ở đây có một dấu trừ, và lời hứa chỉ đúng khi giả định đúng. $\varepsilon$ càng gần $1/2$ thì mẫu số càng nhỏ, phép sửa càng rung lắc. Quan trọng hơn, nếu người chấm bất đồng vì có tiêu chí khác nhau, hay lỗi xảy ra lệch về một chiều, thì "bấm nhầm như nhau" là câu chuyện sai, và áp $\varepsilon$ vào sẽ xóa mất ý kiến thật của một nhóm người. Bài báo Robust DPO cũng có thêm giả định riêng cho các chặn về chất lượng của họ.

## DP5.5 | Cùng một tên tham số, hai loss khác nhau

Hai mục vừa rồi có hai ý tưởng khác hẳn nhau. Trong mã nguồn, chúng có thể nấp sau cùng một cái tên. Ở phiên bản TRL được ghim, `eff0e0507d1a9b0030818e14152ab3dda17dc9cb`, nhánh `sigmoid` dùng loss log-sigmoid chuẩn, còn nhánh `robust` dùng công thức có dấu trừ và mẫu số $1-2\varepsilon$. Tham số lại tên là `label_smoothing`. Ai chỉ đọc cái tên sẽ nghĩ mình đang làm mềm nhãn, trong khi thật ra đang sửa nhiễu, hoặc chẳng có gì xảy ra ở nhánh chuẩn. Trước khi so hai lần chạy, hãy ghi rõ nhánh loss, mô hình tham chiếu, $\beta$, loại nhãn và cách gộp.

## DP5.6 | Khi sở thích đi thành vòng tròn

Có những bất đồng mà không $\varepsilon$ nào giải thích nổi. Giả sử người ta thích $A$ hơn $B$, $B$ hơn $C$, rồi lại thích $C$ hơn $A$, mỗi lần đều với tỉ lệ $0{,}8$. Mô hình Bradley–Terry gán cho mỗi câu một điểm, và tỉ lệ $0{,}8$ đòi hiệu điểm bằng $\ln4$. Đi hết một vòng, ba hiệu phải cộng thành $3\ln4$. Nhưng đi một vòng rồi về chỗ cũ thì tổng các hiệu luôn bằng 0, cũng như độ cao: leo bao nhiêu thì phải xuống bấy nhiêu. Không có bộ điểm nào làm được cả hai.

DPO vẫn chạy trên dữ liệu này và tìm một thỏa hiệp nào đó. Loss không xuống thấp như mong đợi, và bạn có thể mất cả tuần chỉnh optimizer cho một chuyện không thuộc về optimizer. Hãy nhìn lại dữ liệu. HF1 có ví dụ ba người, ai cũng xếp hạng nhất quán, mà đếm phiếu chung thì ra đúng một vòng tròn. Ở bộ dữ liệu của bạn, có phải mỗi cặp được chấm theo một tiêu chí khác nhau, hay bởi những nhóm người khác nhau? Nếu đúng vậy, có thể tách theo tiêu chí hoặc theo người dùng, hoặc định nghĩa lại cách gộp ý kiến. Còn cách đọc "DPO khôi phục một phần thưởng ẩn chung cho mọi người" thì ở đây không còn chỗ dựa.

## DP5.7 | Đánh giá ba tầng

Sau tất cả những chuyện đó, làm sao biết mô hình thật sự tốt lên? Ta hỏi ba câu, mỗi câu cần một phép đo riêng.

1. Mô hình có xếp đúng các cặp **chưa thấy** không? Đo loss, margin và độ chính xác trên cặp giữ riêng.
2. Câu trả lời nó **tự sinh ra** có được thích hơn không? Cho nó sinh với một cách giải mã cố định rồi nhờ người hoặc judge chấm.
3. Nó có **mất gì** không? Kiểm tra những kỹ năng nằm ngoài dữ liệu sở thích.

Prompt dùng để đánh giá phải tách khỏi mọi thứ đã dùng để huấn luyện và chọn siêu tham số. Hãy báo số ca hòa, ca bỏ qua, ảnh hưởng của thứ tự hiển thị, và kết quả theo nhóm. Nếu judge duy nhất cũng chính là judge đã gán nhãn huấn luyện, mô hình chỉ đang được khen vì chiều ý đúng người đó.

Ngay cả một chỉ số đơn giản cũng có bẫy. Phiên bản TRL ở trên tính `rewards/accuracies` bằng tỉ lệ cặp có phần thưởng ngầm của câu được chọn **lớn hơn hẳn** câu bị loại. Lúc bắt đầu, nếu mô hình trùng với mô hình tham chiếu, mọi margin bằng 0. Kết quả: độ chính xác bằng $0$, xác suất dự đoán là $0{,}5$, loss là $\ln2$. Nhìn số 0 mà hốt hoảng thì oan, vì đó chỉ là cách tính ca hòa.

Lab bên dưới đi lại các phép tính của bài. Bài tập đáng làm nhất là viết ra hai câu chuyện khác nhau cùng cho tỉ lệ quan sát $0{,}74$ nhưng có tỉ lệ thật khác nhau, rồi nghĩ xem cần dữ liệu gì để phân biệt. Sau đó hãy phác một phép so sánh có đủ ba tầng, giữ nguyên mô hình tham chiếu và $\beta$, kèm phần đọc lại lỗi.

[[29 code]]
.title DP5 · Phiếu trái chiều, nhãn mềm và nhiễu
.prompt Tính tay: margin tối ưu khi có ba phiếu $A$, một phiếu $B$; xác suất sinh $A$ với $\beta=0{,}5;\ 1;\ 2$; và loss đã sửa tại $m=2$, $\varepsilon=0{,}1$. Đoán xem ở $m$ nào loss đã sửa bắt đầu âm.
.explain Hãy so hai cột "kỳ vọng của loss đã sửa" và "loss sạch": chúng phải trùng nhau ở mọi $m$, dù từng loss đã sửa có thể âm. Tỉ lệ nhiễu ở đây là cho trước, không ước lượng từ dữ liệu nào.
[[/]]

[[30 summary]]
.items
- Phiếu trái chiều cho DPO một điểm dừng hữu hạn. Từ margin ấy sang xác suất sinh câu còn phải tính cả $\beta$ và $q$.
- Làm mềm nhãn là chọn một mức đích. Sửa nhiễu dựa vào một giả định cụ thể về việc bấm nhầm, và từng mẫu có thể cho loss âm.
- Khớp cặp, chất lượng câu sinh ra và giữ kỹ năng cũ là ba câu hỏi, cần ba phép đo.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Một cặp được chấm bốn lần: $A$ thắng ba, thua một. Không có ràng buộc nào khác, margin DPO tối ưu theo chiều $A$ trừ $B$ là bao nhiêu?
A) $0{,}75$
B) $(\ln3)/\beta$
*C) $\ln3$
D) Vô hạn
>A) $0{,}75$ là xác suất dự đoán $\sigma(m^*)$, không phải margin. Margin là log của tỉ số $0{,}75/0{,}25$.
>B) Margin đã có $\beta$ bên trong, nên nó không phụ thuộc $\beta$. Chia cho $\beta$ là bước đổi sang log-ratio của policy.
>D) Margin chỉ chạy ra vô hạn khi mọi phiếu cùng chiều. Một phiếu trái chiều đã đủ tạo điểm dừng.
E: Đạo hàm của loss trung bình là $\sigma(m)-0{,}75$, bằng 0 khi $\sigma(m)=3/4$, tức $m=\ln3$. Đây là margin, đã gồm $\beta$; muốn ra xác suất sinh $A$ mới phải chia ngược cho $\beta$ và tính cả mô hình tham chiếu.
S: DP5.2

Q: Tỉ lệ thích $A$ thật là $p=0{,}8$. Người chấm bấm nhầm ở cả hai chiều với xác suất $\varepsilon=0{,}1$. Tỉ lệ chọn $A$ ta quan sát được là bao nhiêu?
*A) $0{,}74$
B) $0{,}8$
C) $0{,}72$
D) $0{,}70$
>B) Đó là tỉ lệ thật. Một phần phiếu đã bị bấm nhầm, nên thứ ta thấy kéo về phía $1/2$.
>C) Bạn mới tính phần chọn $A$ và bấm đúng, $0{,}9\times0{,}8$. Còn $0{,}1\times0{,}2=0{,}02$ là người thích $B$ nhưng bấm nhầm sang $A$.
>D) Bạn đã trừ thẳng $\varepsilon$ khỏi $p$. Bấm nhầm chỉ xảy ra trên một phần phiếu, và có cả chiều từ $B$ sang $A$.
E: $\varepsilon+(1-2\varepsilon)p=0{,}1+0{,}8\times0{,}8=0{,}74$, gồm $0{,}72$ bấm đúng và $0{,}02$ bấm nhầm từ phía $B$. Đi ngược lại từ $0{,}74$ về $0{,}8$ thì phải biết $\varepsilon$.
S: DP5.4

Q: Log huấn luyện cho thấy vài mẫu có loss âm. Điều này khớp với cách nào trong hai cách xử lý nhãn trái chiều?
A) Làm mềm nhãn, vì nhãn mềm hạ đích xuống dưới 1
B) Cả hai, vì đây là hai tên của cùng một phép tính
C) Không cách nào, loss âm nghĩa là mã đang có lỗi
*D) Sửa nhiễu, vì nó trừ một số hạng rồi chia $1-2\varepsilon$
>A) Làm mềm nhãn cộng hai loss dương với trọng số dương, nên từng mẫu không bao giờ âm.
>B) Chúng có thể nấp sau cùng tên tham số `label_smoothing`, nhưng là hai công thức khác nhau. Chỉ công thức sửa nhiễu có dấu trừ.
>C) Loss đã sửa nhiễu có thể âm ở từng mẫu mà vẫn đúng. Điều nó hứa là trung bình, không phải từng mẫu.
E: Loss sửa nhiễu trừ đi $\varepsilon\operatorname{softplus}(m)$ rồi phóng to, nên ở $m=2$, $\varepsilon=0{,}1$ nó ra khoảng $-0{,}1231$. Làm mềm nhãn chỉ cộng hai số hạng dương. Thấy loss âm thì đừng vội coi là thành tích, cũng đừng vội coi là lỗi.
S: DP5.4

Q: Người ta thích $A$ hơn $B$, $B$ hơn $C$, $C$ hơn $A$, mỗi lần đều với tỉ lệ $0{,}8$. Có bộ điểm Bradley–Terry nào khớp cả ba không?
A) Có, nếu huấn luyện đủ lâu với learning rate nhỏ
*B) Không, vì quanh một vòng tổng các hiệu điểm bằng 0
C) Có, nếu bỏ mô hình tham chiếu ra khỏi loss DPO
D) Có, nếu gán cho cả ba câu cùng một điểm số
>A) Đây không phải chuyện tối ưu. Không bộ điểm nào thỏa cả ba tỉ lệ, nên chạy lâu bao nhiêu cũng không tới.
>C) Mô hình tham chiếu không đổi được cấu trúc của thang điểm. Mỗi câu vẫn chỉ có một điểm, và vòng tròn vẫn mâu thuẫn.
>D) Ba điểm bằng nhau cho mỗi cặp tỉ lệ $0{,}5$, không phải $0{,}8$. Đó là một thỏa hiệp, không phải khớp.
E: Tỉ lệ $0{,}8$ đòi mỗi hiệu điểm bằng $\ln4$, nên quanh vòng ba hiệu cộng lại $3\ln4$. Nhưng đi một vòng về chỗ cũ thì tổng các hiệu luôn bằng 0. Nên xem lại tiêu chí chấm và cách gộp ý kiến trước khi đổ lỗi cho optimizer.
S: DP5.6
[[/]]
