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
.pre HF1, HF2 và HF7 về nhãn, mô hình Bradley–Terry và đánh giá; DP1, DP2, DP4; xác suất cơ bản và loss logistic.
.next S6 điểm qua các biến thể của DPO; HF7 có bài tổng kết về đánh giá; FW3 đọc mã nguồn để đối chiếu cấu hình.
[[/]]

## DP5.1 | Một nhãn là một lần quan sát

DP4 khép lại với một cặp mà mọi nhãn đều cùng chiều, và margin chạy ra vô hạn. Dữ liệu thật thường lộn xộn hơn: cùng một cặp, người chọn thế này, người chọn thế kia. Bạn đã gặp chuyện bất đồng ở [HF1](lesson:hf-data), nhãn mềm và mô hình Bradley–Terry ở [HF2](lesson:hf-reward), cách đánh giá bằng người ở [HF7](lesson:hf-evaluation). Giờ ta xem DPO làm gì với tất cả những thứ đó.

Để không rối, ta giữ cố định thứ tự hai câu $A$ và $B$. Đặt $z=1$ khi người chấm chọn $A$, $z=0$ khi chọn $B$. Gọi $m$ là margin của [DP1](lesson:dpo-objective), tính theo chiều $A$ trừ $B$. Khi đó một công thức dùng được cho cả hai loại nhãn:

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

Trở lại bốn người chấm ở đầu bài. Lấy trung bình loss của bốn nhãn, ta được $-0{,}75\log\sigma(m)-0{,}25\log\sigma(-m)$. Đạo hàm theo $m$ gọn bất ngờ: $\sigma(m)-0{,}75$. Nó bằng 0 khi $\sigma(m)=0{,}75$, tức $m^*=\ln3$. Một phiếu trái chiều là đủ để margin có điểm dừng.

Vậy mô hình sẽ sinh ra $A$ với xác suất $0{,}75$? Chưa chắc. Margin là $\beta$ nhân với log-ratio, nên muốn ra xác suất phải chia ngược cho $\beta$. Với $q$ đều trên hai câu, tỉ số $\pi_A/\pi_B$ bằng $3^{1/\beta}$:

- $\beta=1$: tỉ số là 3, nên $\pi_A=0{,}75$.
- $\beta=0{,}5$: tỉ số là $3^2=9$, nên $\pi_A=0{,}90$.
- $\beta=2$: tỉ số là $\sqrt3$, nên $\pi_A=\sqrt3/(1+\sqrt3)\approx0{,}634$.

Cả ba mô hình khớp dữ liệu như nhau, đều dự đoán $75\%$ người chọn $A$, mà sinh ra $A$ với tần suất khác nhau. Tổng quát hơn, gọi $t$ là tỉ lệ chọn $A$, và $q$ có thể không đều:

[[9 formula]]
% công thức (giữ nguyên): m^*=\log\frac{t}{1-t},\qquad\frac{\pi_A}{\pi_B}=\frac{q_A}{q_B}\left(\frac{t}{1-t}\right)^{1/\beta},\quad 0<t<1
.cap Vế trái: tỉ lệ phiếu quyết định margin. Vế phải: muốn ra xác suất sinh câu, còn phải tính cả $\beta$ và điểm xuất phát $q$.
[[/]]

Khi $t=1$ hoặc $t=0$, margin lại chạy ra vô hạn như ở DP4. Còn khi hai câu ngang nhau, $t=1/2$ cho $m=0$. Lúc đó $\pi_A/\pi_B=q_A/q_B$, tức mô hình giữ nguyên tỉ lệ ban đầu, chứ hai câu chưa chắc có xác suất bằng nhau.

Cũng nên hỏi con số $1/2$ ấy từ đâu ra. Mỗi người đều thấy hai câu ngang nhau, hay một nửa thích hẳn $A$ và nửa kia thích hẳn $B$? Hay người chấm bỏ qua vì thiếu thông tin? Ba tình huống khác nhau, và tương tự, $0{,}75$ chỉ là tỉ lệ của bốn phiếu này, chưa phải của mọi người dùng, càng không có nghĩa $A$ đúng $75\%$.

## DP5.3 | Làm mềm nhãn là tự chọn một mức đích

Nếu margin hữu hạn là điều tốt, sao ta không chủ động tạo ra nó? Đó là ý của label smoothing: thay nhãn cứng $1$ bằng nhãn mềm $t=1-\varepsilon$. Loss là $-t\log\sigma(m)-(1-t)\log\sigma(-m)$, đạo hàm vẫn là $\sigma(m)-t$, và margin dừng tại $\log[(1-\varepsilon)/\varepsilon]$ khi $0<\varepsilon<1/2$. Cách này giúp mô hình bớt tự tin. Nhưng $\varepsilon$ do bạn chọn, nên nó không cho biết có bao nhiêu nhãn bị sai.

Nhãn mềm còn xuất hiện khi gộp dữ liệu. Nếu một cặp có $n$ phiếu độc lập, bạn có thể lưu một dòng với tỉ lệ $t$ và trọng số $n$; kết quả giống hệt việc giữ $n$ dòng riêng. Quên trọng số $n$ thì cặp hai phiếu nặng ngang cặp hai trăm phiếu. Và nếu nhiều dòng thật ra được tách từ cùng một bảng xếp hạng hay cùng một người chấm, chúng không độc lập, như [HF1](lesson:hf-data) đã nói. Khi ấy bạn đang tưởng mình có nhiều bằng chứng hơn thực tế.

## DP5.4 | Nếu biết chắc nhãn bị nhiễu thì sửa được không?

Giờ ta kể một câu chuyện khác về phiếu trái chiều: người chấm có ý kiến đúng, nhưng tay bấm nhầm với xác suất $\varepsilon$, như nhau ở cả hai chiều. Nếu tỉ lệ thật là $p$ thì tỉ lệ ta quan sát được là $\varepsilon+(1-2\varepsilon)p$. Với $p=0{,}8$ và $\varepsilon=0{,}1$, ta thấy $0{,}1+0{,}8\times0{,}8=0{,}74$. DPO chuẩn sẽ khớp vào $0{,}74$, vì đó là thứ nó thấy.

Nếu biết đúng $\varepsilon$, ta giải ngược được: $p=(p_{\text{obs}}-\varepsilon)/(1-2\varepsilon)$. Nếu không biết, một con số $0{,}74$ không đủ để tìm ra cả $p$ lẫn $\varepsilon$. Ta cũng có thể sửa ngay trong loss. Gọi $L_+=\operatorname{softplus}(-m)$ là loss khi $A$ thắng, $L_-=\operatorname{softplus}(m)$ là loss khi $B$ thắng. Với một nhãn quan sát được là "$A$ thắng", dùng:

[[17 formula]]
% công thức (giữ nguyên): L_{\rm corr}^{(+)}(m)=\frac{(1-\varepsilon)\operatorname{softplus}(-m)-\varepsilon\operatorname{softplus}(m)}{1-2\varepsilon}
.cap Tử số trừ bớt phần do bấm nhầm gây ra. Mẫu số phóng to phần còn lại về đúng cỡ.
[[/]]

Nếu nhãn quan sát là "$B$ thắng" thì đổi vai $L_+$ và $L_-$. Thử với $m=2$, $\varepsilon=0{,}1$: $L_+\approx0{,}1269$, $L_-\approx2{,}1269$, và loss đã sửa khoảng $-0{,}1231$. Loss âm! Không có gì hỏng ở đây. Từng mẫu có thể âm, còn điều công thức hứa là **trung bình**: nếu ý thật là $A$ thắng, tính cả trường hợp bấm đúng ($0{,}9$) và bấm nhầm ($0{,}1$) thì kỳ vọng ra lại đúng $0{,}1269$. Vậy khi thấy loss âm trong log, đừng vội coi đó là thành tích.

Khác với làm mềm nhãn vốn cộng hai loss với trọng số dương, ở đây có một dấu trừ, và lời hứa chỉ đúng khi giả định đúng. $\varepsilon$ càng gần $1/2$ thì mẫu số càng nhỏ, phép sửa càng rung lắc. Quan trọng hơn, nếu người chấm bất đồng vì có tiêu chí khác nhau, hay lỗi xảy ra lệch về một chiều, thì "bấm nhầm như nhau" là câu chuyện sai, và áp $\varepsilon$ vào sẽ xóa mất ý kiến thật của một nhóm người. Bài báo Robust DPO cũng có thêm giả định riêng cho các chặn về chất lượng của họ.

## DP5.5 | Cùng một tên tham số, hai loss khác nhau

Hai mục vừa rồi có hai ý tưởng khác hẳn nhau. Trong mã nguồn, chúng có thể nấp sau cùng một cái tên. Ở phiên bản TRL được ghim, `eff0e0507d1a9b0030818e14152ab3dda17dc9cb`, nhánh `sigmoid` dùng loss log-sigmoid chuẩn, còn nhánh `robust` dùng công thức có dấu trừ và mẫu số $1-2\varepsilon$. Tham số lại tên là `label_smoothing`. Ai chỉ đọc cái tên sẽ nghĩ mình đang làm mềm nhãn, trong khi thật ra đang sửa nhiễu, hoặc chẳng có gì xảy ra ở nhánh chuẩn. Trước khi so hai lần chạy, hãy ghi rõ nhánh loss, mô hình tham chiếu, $\beta$, loại nhãn và cách gộp.

## DP5.6 | Khi sở thích đi thành vòng tròn

Có những bất đồng mà không $\varepsilon$ nào giải thích nổi. Giả sử người ta thích $A$ hơn $B$, $B$ hơn $C$, rồi lại thích $C$ hơn $A$, mỗi lần đều với tỉ lệ $0{,}8$. Mô hình Bradley–Terry gán cho mỗi câu một điểm, và tỉ lệ $0{,}8$ đòi hiệu điểm bằng $\ln4$. Đi hết một vòng, ba hiệu phải cộng thành $3\ln4$. Nhưng đi một vòng rồi về chỗ cũ thì tổng các hiệu luôn bằng 0. Không có bộ điểm nào làm được cả hai.

DPO vẫn chạy trên dữ liệu này và tìm một thỏa hiệp nào đó. Loss không xuống thấp như mong đợi, và bạn có thể mất cả tuần chỉnh optimizer cho một chuyện không thuộc về optimizer. Hãy nhìn lại dữ liệu: có phải mỗi cặp được chấm theo một tiêu chí khác nhau, hay bởi những nhóm người khác nhau? Nếu đúng vậy, có thể tách theo tiêu chí hoặc theo người dùng, hoặc định nghĩa lại cách gộp ý kiến. Còn cách đọc "DPO khôi phục một phần thưởng ẩn chung cho mọi người" thì ở đây không còn chỗ dựa.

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
Q: Một cặp được chấm bốn lần: $A$ thắng ba, thua một. Margin DPO tối ưu là bao nhiêu nếu không có ràng buộc nào khác?
A) $0{,}75$
B) $1$
*C) $\ln3$
D) Vô hạn
E: Đạo hàm bằng 0 khi $\sigma(m)=3/4$, tức $m=\ln3$. Muốn ra xác suất sinh $A$ thì còn cần $\beta$ và mô hình tham chiếu.

Q: Tỉ lệ thích $A$ thật là $p=0{,}8$, người chấm bấm nhầm hai chiều với $\varepsilon=0{,}1$. Ta quan sát được tỉ lệ nào?
*A) $0{,}74$
B) $0{,}8$
C) $0{,}9$
D) $0{,}5$
E: $\varepsilon+(1-2\varepsilon)p=0{,}1+0{,}8\times0{,}8=0{,}74$. Đi ngược lại từ $0{,}74$ về $0{,}8$ thì phải biết $\varepsilon$.

Q: Sửa loss theo mức nhiễu $\varepsilon$ đã biết khác làm mềm nhãn ở điểm nào?
A) Không khác, chỉ là hai tên gọi
B) Sửa loss không cần giả định gì về nhiễu
C) Làm mềm nhãn mới có thể cho loss âm
*D) Sửa loss có một số hạng mang dấu trừ và chia cho $1-2\varepsilon$, còn làm mềm nhãn chỉ cộng với trọng số dương
E: Dấu trừ giúp kỳ vọng trở về loss sạch khi $\varepsilon$ và giả định bấm nhầm đều đúng. Làm mềm nhãn chỉ đặt một mức đích, không khử nhiễu.

Q: $A$ thắng $B$, $B$ thắng $C$, $C$ thắng $A$, đều với tỉ lệ $0{,}8$. Có bộ điểm Bradley–Terry nào khớp cả ba không?
A) Có, nếu tăng learning rate
*B) Không, vì tổng các hiệu quanh vòng phải bằng 0 trong khi dữ liệu đòi $3\ln4$
C) Có, nếu bỏ mô hình tham chiếu
D) Có, nếu huấn luyện thêm một epoch
E: Đây là giới hạn của việc dùng một thang điểm duy nhất. Nên xem lại tiêu chí chấm và cách gộp ý kiến trước khi đổ lỗi cho optimizer.

[[/]]
