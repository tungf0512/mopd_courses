@lesson cl-hmm | CL3 | Hidden Markov Models: Likelihood, Smoothing, Viterbi & Baum–Welch
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Hidden Markov Model: đoán điều bị giấu sau một chuỗi tín hiệu
@short
HMM: trạng thái ẩn và Viterbi
@lede
Bạn đứng ngoài phòng máy, chỉ nghe được tiếng động. Máy bên trong đang chạy tốt hay đã có lỗi? Cùng một chuỗi tiếng động có thể có nhiều cách giải thích, và mỗi câu hỏi bạn đặt ra về chúng cần một phép tính khác nhau.
@studio
- Hãy giải thích cho một bạn chưa học HMM: lúc nào ta cộng các đường đi, lúc nào ta lấy đường lớn nhất, và nhìn thêm tương lai thì đáp án đổi ở chỗ nào?
- Tự tính likelihood $0{,}069616$ và xác suất $0{,}03675$ của đường "tốt, tốt, tốt" trong bài. Sau đó liệt kê đủ 8 đường để kiểm tra lại.
- Giả sử giờ bạn được phép bấm nút sửa máy. HMM cần thêm những gì để thành một POMDP, và phần tính toán nào trong bài vẫn dùng lại được?
@body

[[0 meaning]]
.why Rất nhiều dữ liệu là dấu vết của một thứ ta không nhìn thấy: tiếng động của một cỗ máy, chữ viết ra từ một ý định. HMM là mô hình nhỏ nhất cho phép ta suy ngược từ dấu vết về nguyên nhân mà vẫn tính được chính xác. Học xong bài này, bạn sẽ biết hỏi cho đúng câu trước khi chọn thuật toán.
.learn
- Viết được xác suất chung của một HMM từ ba bảng số: ban đầu, chuyển trạng thái và phát tín hiệu.
- Tính tay forward, backward, likelihood, smoothing và Viterbi, rồi hiểu vì sao code làm mọi thứ trong không gian log.
- Đưa ra một phản ví dụ cho thấy ghép trạng thái hợp lý nhất ở từng thời điểm không cho ra đường đi hợp lý nhất.
- Hiểu Baum–Welch đếm cái gì, xử lý chỗ nối giữa hai chuỗi ra sao, và HMM khác POMDP ở đâu.
.pre CL2 cho EM và bảng trách nhiệm. M3 cho chuỗi Markov và mẹo chỉ nhìn một bước. F1 cho công thức Bayes và độc lập có điều kiện.
.next TK3 dùng lại đúng cặp "cộng" và "lấy lớn nhất" để cắt chữ thành token. R12 thêm hành động vào bài toán trạng thái ẩn. F8 và N5 cho thấy các mô hình chuỗi khác đặt giả định khác thế nào.
[[/]]

Ở bài CL2 bạn đã gặp biến ẩn, nhưng mỗi điểm dữ liệu khi ấy đứng riêng một mình. Hôm nay chúng nối với nhau theo thời gian: trạng thái lúc này ảnh hưởng tới trạng thái lúc sau.

## CL3.1 | Một chuỗi tiếng động, ba câu hỏi khác nhau

Ta theo cỗ máy trong phòng kín suốt cả bài. Nó có hai trạng thái, **tốt** hoặc **lỗi**, và bạn không nhìn thấy trạng thái nào cả. Thứ bạn nghe được là tín hiệu: 0 nghĩa là êm, 1 nghĩa là có tiếng lạ. Máy tốt thỉnh thoảng cũng kêu lạ, máy lỗi đôi khi cũng êm, nên nghe một tiếng động thì chưa kết luận được gì. Hidden Markov Model (HMM) mô tả đúng tình huống này: một chuỗi trạng thái ẩn chạy bên trong, mỗi trạng thái phát ra một tín hiệu.

Nghe xong một chuỗi, chẳng hạn 0, 1, 0, bạn có thể muốn biết ba điều:

1. Chuỗi tín hiệu này có dễ xảy ra không? Con số trả lời gọi là *likelihood*.
2. Tại mỗi thời điểm, khả năng máy đang tốt là bao nhiêu? Đây là xác suất hậu nghiệm của từng trạng thái.
3. Cả câu chuyện từ đầu tới cuối, chuỗi trạng thái nào hợp lý nhất?

Ba câu nghe na ná nhau, nhưng câu đầu cần phép cộng, câu hai cần cộng rồi chuẩn hóa, câu ba cần phép lấy lớn nhất. Thay phép cộng bằng $\max$ cho nhanh là đã chuyển sang trả lời một câu hỏi khác.

Đừng lẫn HMM với POMDP dù cả hai đều có trạng thái ẩn. POMDP có thêm hành động làm thay đổi trạng thái và mang về phần thưởng, nên phải đi tìm một policy. HMM chỉ quan sát, không điều khiển gì.

[[4 anim]]
% scene=hmm id=anim-cl-hmm-1
.lens Ở đây trạng thái ẩn là thời tiết, tín hiệu là chiếc ô hoặc cặp kính. Để ý rằng mỗi ô chỉ giữ lại một đường tới tốt nhất, rồi ở cuối ta lần ngược về.
[[/]]

[[5 conceptlab]]
% model=hmm id=cl-hmm-lab-1
.lens Thử đổi khả năng phát tín hiệu và mức độ "ở lì" của trạng thái. So sánh hai con số: tổng xác suất của mọi đường và xác suất của riêng đường tốt nhất.
[[/]]

## CL3.2 | Ba bảng số mô tả cả cỗ máy

Muốn tính được ba câu trên, trước hết phải viết ra máy vận hành thế nào. Gọi $z_t$ là trạng thái ở thời điểm $t$ và $o_t$ là tín hiệu nghe được. HMM chỉ cần ba bảng:

- $\pi$: xác suất của trạng thái đầu tiên.
- $A_{ij}=P(z_{t+1}=j\mid z_t=i)$: đang ở trạng thái $i$ thì lát nữa sang $j$ với xác suất bao nhiêu.
- $B_j(o)=P(o_t=o\mid z_t=j)$: ở trạng thái $j$ thì phát ra tín hiệu $o$ với xác suất bao nhiêu.

Tổng của $\pi$ và của mỗi hàng trong $A$, $B$ đều bằng 1. Xác suất của một câu chuyện cụ thể là tích của từng bước trong đó.

[[8 formula]]
% công thức (giữ nguyên): p(z_{1:T},o_{1:T})=\pi_{z_1}B_{z_1}(o_1)\prod_{t=2}^{T}A_{z_{t-1},z_t}B_{z_t}(o_t)
.cap Đọc từ trái sang phải như kể chuyện: bắt đầu ở đâu, phát ra gì, rồi mỗi bước sau là một lần chuyển và một lần phát.
[[/]]

Công thức gọn được như vậy nhờ hai giả định. Trạng thái kế tiếp chỉ phụ thuộc trạng thái hiện tại, và tín hiệu chỉ phụ thuộc trạng thái cùng lúc. Đây là lựa chọn của người dựng mô hình. Nếu tiếng động hôm nay còn chịu ảnh hưởng từ một chuyện rất lâu trước mà hai trạng thái "tốt, lỗi" không ghi lại được, mô hình sẽ sai.

Độ dài $T$ ở đây được cho trước, không có xác suất dừng. Nếu bài toán của bạn dừng ngẫu nhiên, hãy thêm xác suất kết thúc vào tích. Hai quy ước cho hai likelihood khác nhau, nên đừng đem so chéo.

Lab cho phép một vài xác suất bằng 0 và dùng $\log 0=-\infty$. Khi gặp một chuỗi không thể xảy ra, nó báo thẳng, vì chia cho likelihood bằng 0 chỉ cho ra `NaN`.

## CL3.3 | Forward: cộng mọi đường mà không phải liệt kê

Câu hỏi đầu tiên là likelihood. Theo định nghĩa, ta phải cộng xác suất của mọi chuỗi trạng thái có thể. Với $K$ trạng thái và $T$ bước thì có $K^T$ chuỗi, chỉ vài chục bước là không liệt kê nổi.

May là hai câu chuyện khác nhau về quá khứ nhưng cùng dừng ở "lỗi" thì từ đó tiếp diễn như nhau, vì tương lai chỉ nhìn vào trạng thái hiện tại. M3.2 đã dùng chính lý do này để khỏi phải cộng từng đường đi. Vậy ta gộp chúng thành một con số.

Đặt $\alpha_t(j)=P(o_{1:t},z_t=j)$, tức là tổng xác suất của mọi câu chuyện khớp với các tín hiệu tới lúc $t$ và đang đứng ở $j$. Bước đầu là $\alpha_1(j)=\pi_jB_j(o_1)$. Các bước sau: cộng qua mọi trạng thái trước đó, rồi nhân với khả năng phát ra tín hiệu mới.

[[12 formula]]
% công thức (giữ nguyên): \alpha_{t+1}(j)=B_j(o_{t+1})\sum_i\alpha_t(i)A_{ij},\qquad p(o_{1:T})=\sum_j\alpha_T(j)
.cap Muốn tới $j$ thì phải từ một $i$ nào đó đi sang, nên ta cộng theo $i$. Ở cuối, cộng hết các trạng thái là được likelihood.
[[/]]

Chi phí giảm từ $K^T$ xuống còn $O(TK^2)$. Ta làm thử trên cỗ máy của mình, viết trạng thái "tốt" trước, "lỗi" sau:

$$\pi=(0{,}6;\ 0{,}4),\quad A=\begin{pmatrix}0{,}7&0{,}3\\0{,}4&0{,}6\end{pmatrix},\quad B=\begin{pmatrix}0{,}5&0{,}5\\0{,}1&0{,}9\end{pmatrix},\quad o=(0,1,0)$$

Cột trái của $B$ là tín hiệu 0, cột phải là tín hiệu 1. Tín hiệu đầu là 0, nên $\alpha_1=(0{,}6\times0{,}5;\ 0{,}4\times0{,}1)=(0{,}3;\ 0{,}04)$.

Sang bước hai, tín hiệu là 1. Tới "tốt" thì hoặc từ "tốt" ở lại, hoặc từ "lỗi" sang, cộng hai phần ấy rồi nhân với khả năng máy tốt kêu lạ: $0{,}5\times(0{,}3\times0{,}7+0{,}04\times0{,}4)=0{,}113$. Với trạng thái "lỗi", tính tương tự: $0{,}9\times(0{,}3\times0{,}3+0{,}04\times0{,}6)=0{,}1026$. Bạn thử tự làm bước ba trước khi đọc tiếp. Kết quả là $\alpha_3=(0{,}06007;\ 0{,}009546)$, và likelihood bằng tổng của hai số này: $0{,}069616$.

:::slow Gộp sớm như vậy có làm sai tổng không?
Tới "tốt" ở bước hai có hai câu chuyện: tốt–tốt nặng $0{,}105$, lỗi–tốt nặng $0{,}008$. Muốn đi tiếp sang "lỗi" rồi phát ra tín hiệu 0, câu chuyện nào cũng nhân thêm đúng $0{,}3\times0{,}1=0{,}03$. Nhân từng cái rồi cộng, hay cộng thành $0{,}113$ rồi nhân một lần, đều ra $0{,}00339$. Forward chỉ là phép đặt thừa số chung, làm lại ở mỗi bước.
:::

Vì các $\alpha$ nhỏ dần, nhiều người chuẩn hóa mỗi hàng cho tổng bằng 1 rồi lấy tổng hàng cuối làm likelihood. Khi đó đáp án luôn bằng 1! Thông tin nằm chính trong những hệ số vừa bị chia đi, nên nếu chuẩn hóa thì phải giữ chúng lại.

## CL3.4 | Backward và smoothing: chuyện về sau giúp hiểu chuyện lúc trước

Lúc 9 giờ máy êm, tới 10 giờ nó kêu lạ liên tục. Nhìn lại, bạn sẽ nghi rằng lúc 9 giờ nó đã chớm hỏng. Tín hiệu về sau cũng kể chuyện về quá khứ, mà $\alpha_t$ thì chỉ biết tới thời điểm $t$.

Để đưa tương lai vào, ta đặt $\beta_t(i)=P(o_{t+1:T}\mid z_t=i)$: nếu lúc này đang ở $i$, phần tín hiệu còn lại dễ xảy ra tới đâu. Ở bước cuối $\beta_T(i)=1$, rồi ta tính lùi:

$$\beta_t(i)=\sum_jA_{ij}\,B_j(o_{t+1})\,\beta_{t+1}(j)$$

Nhân hai nửa rồi chia cho likelihood, ta được xác suất của $z_t$ khi đã biết toàn bộ chuỗi: $\alpha_t(i)\beta_t(i)/p(o_{1:T})$. Phép này gọi là **smoothing**. Nếu chỉ dùng quá khứ và hiện tại thì gọi là filtering.

Trong ví dụ, tín hiệu cuối là 0, nên đang "tốt" ở bước hai thì phần còn lại có xác suất $0{,}7\times0{,}5+0{,}3\times0{,}1=0{,}38$. Tính lùi cho đủ, ta có $\beta_2=(0{,}38;\ 0{,}26)$ và $\beta_1=(0{,}2032;\ 0{,}2164)$. Vậy khả năng máy tốt ở bước đầu, khi đã nghe cả chuỗi, là

$$\frac{0{,}3\times0{,}2032}{0{,}069616}=\frac{0{,}06096}{0{,}069616}\approx0{,}876$$

Nếu chỉ nghe tín hiệu đầu thì con số là $0{,}3/0{,}34\approx0{,}882$. Nghe thêm hai tín hiệu, ta bớt tin một chút rằng lúc đầu máy còn tốt.

Khi viết code, hãy giữ phân số tới cuối rồi hẵng làm tròn. Cộng xác suất của hai trạng thái phải ra đúng 1. Nếu không, bạn kiểm tra ba chỗ: đã chia cho likelihood chưa, bảng $A$ có bị dùng ngược chiều không, và tín hiệu lấy ở $t$ hay $t+1$. Ép tổng về 1 bằng một phép chuẩn hóa chỉ giấu lỗi đi.

## CL3.5 | Viterbi: câu chuyện hợp lý nhất từ đầu tới cuối

Còn câu hỏi thứ ba. Viterbi đi từng bước như forward, chỉ thay phép cộng bằng phép lấy lớn nhất: với mỗi trạng thái, giữ lại đường tới tốt nhất và một mũi tên (*backpointer*) chỉ về trạng thái trước đó. Tới cuối, chọn trạng thái có điểm cao nhất rồi lần theo mũi tên về đầu. Quên ghi mũi tên thì bạn có điểm của đường tốt nhất mà không biết nó đi qua đâu.

Trong không gian log, phép nhân thành phép cộng. Nhưng "lấy lớn nhất" của Viterbi và "cộng các xác suất" của forward vẫn là hai phép khác nhau; phép sau trong code là `logaddexp`.

Đã có smoothing, sao không chọn trạng thái khả dĩ nhất ở mỗi bước rồi ghép lại? Ta thử với một cỗ máy khác, luôn phát ra một âm duy nhất, có

$$\pi=(0{,}6;\ 0{,}4),\qquad A=\begin{pmatrix}0{,}4&0{,}6\\0{,}99&0{,}01\end{pmatrix}$$

Với chuỗi dài 2, có bốn câu chuyện: tốt–tốt $0{,}24$; tốt–lỗi $0{,}36$; lỗi–tốt $0{,}396$; lỗi–lỗi $0{,}004$.

Nhìn riêng bước đầu, "tốt" có $0{,}24+0{,}36=0{,}6$ nên thắng. Nhìn riêng bước cuối, "tốt" có $0{,}24+0{,}396=0{,}636$ nên cũng thắng. Ghép lại được tốt–tốt. Thế nhưng câu chuyện có xác suất lớn nhất lại là lỗi–tốt với $0{,}396$. Từng mảnh đều hợp lý, còn khi nối với nhau thì bước chuyển tốt sang tốt khá hiếm. Vì vậy hãy dùng Viterbi khi bạn cần cả một đường đi nhất quán, và dùng smoothing khi bạn quan tâm tới từng thời điểm riêng lẻ.

:::far Vì sao LLM không dùng Viterbi?
Ở SD4.2, một mô hình ngôn ngữ tí hon cũng có câu tốt nhất nặng $0{,}396$ mà cách chọn từng bước bỏ lỡ. HMM có lối thoát: hai đường cùng tới "lỗi" thì tương lai giống hệt nhau, nên giữ đường tốt hơn là đủ. Với LLM, token kế tiếp phụ thuộc cả câu đã viết. Hai câu khác nhau có hai tương lai khác nhau, không gộp được. Beam search đành giữ vài câu dẫn đầu và chấp nhận có lúc đánh rơi câu tốt nhất.
:::

## CL3.6 | Baum–Welch: học ba bảng số khi không ai cho đáp án

Tới giờ ta được cho sẵn $\pi$, $A$ và $B$. Ngoài đời bạn chỉ có tiếng động. Nếu có người ghi lại trạng thái thật, ta chỉ việc đếm số lần máy chuyển từ tốt sang lỗi rồi chia. Không có ghi chép ấy, ta đếm bằng xác suất: một lần chuyển có khả năng 30% xảy ra thì tính là $0{,}3$ lần. Đó là cách đếm bằng trách nhiệm trong EM ở CL2; với HMM nó mang tên Baum–Welch.

Bước E tính hai đại lượng từ $\alpha$ và $\beta$:

- $\gamma_t(i)=P(z_t=i\mid o)$: lúc $t$ máy ở trạng thái $i$ với xác suất bao nhiêu.
- $\xi_t(i,j)=P(z_t=i,\,z_{t+1}=j\mid o)$: giữa $t$ và $t+1$, bước chuyển từ $i$ sang $j$ xảy ra với xác suất bao nhiêu.

Bước M biến chúng thành bảng mới. $\pi$ lấy từ $\gamma_1$. Hàng $i$ của $A$ là tổng $\xi_t(i,j)$ theo thời gian, chia cho tổng số lần (kỳ vọng) máy ở $i$. Hàng $j$ của $B$ là số lần kỳ vọng mỗi tín hiệu xuất hiện khi máy ở $j$, cũng chia cho tổng.

Hai chi tiết hay làm hỏng code. Mẫu số của $A$ chỉ tính từ $t=1$ đến $T-1$, vì bước cuối không còn chuyển đi đâu; mẫu số của $B$ thì dùng đủ $T$ thời điểm. Và khi có nhiều chuỗi độc lập, hãy đếm riêng từng chuỗi rồi cộng lại, vì nối chúng với nhau sẽ tạo ra những bước chuyển chưa từng xảy ra.

Nếu một trạng thái không được đếm lần nào, bạn có thể giữ nguyên hàng cũ của nó, miễn ghi rõ. Khi hai bước E và M được tính chính xác, likelihood không giảm sau mỗi vòng. Nhưng nó có thể dừng ở một nghiệm chưa phải tốt nhất, và trạng thái học được chưa chắc trùng với "tốt" và "lỗi" ngoài đời.

## CL3.7 | Khi số quá nhỏ, và cách tự kiểm tra mình

Likelihood của ba tín hiệu đã là $0{,}07$. Với vài nghìn tín hiệu, tích đó nhỏ tới mức máy tính làm tròn thành 0, dù từng xác suất đều bình thường. Lab tránh bằng cách tính trong không gian log. Cách khác là chia $\alpha$ cho một hệ số ở mỗi bước, rồi cộng log của các hệ số ấy lại thành log-likelihood. Khi so hai cách, hãy so cả likelihood: quên cộng một hệ số thì đường tốt nhất vẫn đúng, còn likelihood báo cáo ra thì sai.

Làm sao biết code đúng? Với $K=2$ và $T=3$ chỉ có $2^3=8$ đường, nên ta liệt kê hết rồi đối chiếu với forward, smoothing và Viterbi. Cách liệt kê không dùng được cho chuỗi dài, nhưng nó đơn giản tới mức khó sai nên làm trọng tài rất tốt.

Sau đó hãy thử vài ca khó: thêm số 0 vào $A$ hoặc $B$, cho một tín hiệu không thể xảy ra, cho chuỗi chỉ dài 1. Một bảng có hàng cộng không ra 1 là đầu vào sai. Một chuỗi có likelihood bằng 0 thì đầu vào vẫn hợp lệ, chỉ là mô hình nói "chuyện này không xảy ra được", và lúc đó hỏi trạng thái nào khả dĩ nhất là vô nghĩa.

## CL3.8 | Gấp bài lại, tự làm, rồi nhìn sang agent

Hãy đóng lời giải và viết ra giấy ba thứ: xác suất chung của một đường, công thức forward, và lý do ghép trạng thái tốt nhất từng bước không thay được Viterbi. Rồi tính thử đường tốt–tốt–tốt trong ví dụ đầu:

$$0{,}6\times0{,}5\times0{,}7\times0{,}5\times0{,}7\times0{,}5=0{,}03675$$

Con số này nhỏ hơn likelihood $0{,}069616$, vì likelihood còn cộng thêm 7 đường khác. Lấy điểm của Viterbi làm likelihood là vứt đi gần một nửa tổng xác suất.

Ở R12 bạn sẽ gặp lại nhịp tính này. Agent trong POMDP cũng dự đoán trạng thái kế tiếp rồi sửa lại theo quan sát mới; khác là bước chuyển còn phụ thuộc hành động, và tính xong thì phải chọn làm gì.

Với LLM thì khác. Các vector ẩn trong mạng nơ-ron không phải một tập nhỏ các trạng thái rời rạc tuân theo giả định Markov, nên không đem forward–backward áp thẳng vào được. Thứ bạn mang theo là thói quen tách bạch: đâu là trạng thái ẩn, đâu là quan sát, đâu là lịch sử, và mình đang hỏi câu nào trong ba câu.

[[29 code]]
.title CL3 · Giải cỗ máy hai trạng thái bằng bốn cách
.prompt Trước khi mở lời giải, hãy tính tay hàng $\alpha$ cuối cùng và đoán đường Viterbi của chuỗi $0, 1, 0$. Rồi viết hàm forward–backward và Viterbi trong không gian log, đối chiếu với cách liệt kê 8 đường.
.explain Trong code, trạng thái 0 là "tốt" (chú thích ghi là A), trạng thái 1 là "lỗi" (ghi là B). Hãy nhìn ba chỗ: likelihood của forward phải trùng với cách liệt kê, một bước Baum–Welch không được làm likelihood giảm, và ví dụ cuối in ra hai đáp án khác nhau cho "tốt nhất từng bước" và "đường tốt nhất".
[[/]]

[[30 summary]]
.items
- Forward cộng mọi đường để ra likelihood. Viterbi giữ đường tốt nhất cùng mũi tên lần ngược để ra câu chuyện hợp lý nhất.
- Smoothing dùng cả tín hiệu về sau. Ghép trạng thái khả dĩ nhất ở từng bước có thể cho một đường khác với Viterbi.
- Baum–Welch đếm bằng xác suất. Mẫu số của bảng chuyển bỏ bước cuối, và không đếm qua chỗ nối giữa hai chuỗi độc lập.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Hàng forward cuối cùng là $(0{,}06007;\ 0{,}009546)$. Likelihood của chuỗi tín hiệu bằng bao nhiêu?
A) $0{,}06007$, vì đó là trạng thái cuối khả dĩ nhất
*B) $0{,}069616$
C) $0{,}009546$, vì phải lấy trạng thái khó nhất
D) $1$, sau khi chuẩn hóa hàng cuối
E: Chuỗi có thể kết thúc ở trạng thái nào cũng được, nên ta cộng cả hai. Lấy số lớn nhất là bỏ sót các đường kết thúc ở trạng thái kia, còn chuẩn hóa thì xóa mất chính con số cần tìm.

Q: Bốn đường có xác suất: tốt–tốt $0{,}24$; tốt–lỗi $0{,}36$; lỗi–tốt $0{,}396$; lỗi–lỗi $0{,}004$. Đường khả dĩ nhất là gì, và ghép trạng thái khả dĩ nhất ở từng bước thì được gì?
A) Cả hai đều là tốt–tốt
*B) Đường khả dĩ nhất là lỗi–tốt; ghép từng bước được tốt–tốt
C) Đường khả dĩ nhất là tốt–lỗi; ghép từng bước được lỗi–tốt
D) Đường khả dĩ nhất là lỗi–tốt; ghép từng bước được lỗi–lỗi
E: Từng bước thì "tốt" thắng với $0{,}6$ ở đầu và $0{,}636$ ở cuối. Còn xét cả đường, lỗi–tốt có xác suất lớn nhất là $0{,}396$.

Q: Khi cập nhật bảng chuyển $A$ trong Baum–Welch, mẫu số đếm số lần ở trạng thái $i$ tại những thời điểm nào?
A) Mọi thời điểm từ $1$ đến $T$
*B) Chỉ từ $1$ đến $T-1$, trong từng chuỗi
C) Chỉ những lúc tín hiệu khả dĩ nhất xuất hiện
D) Không cần mẫu số
E: Bước cuối của mỗi chuỗi không chuyển đi đâu, nên đưa nó vào mẫu số sẽ làm mọi xác suất chuyển bị nhỏ đi. Bảng phát tín hiệu thì khác, nó dùng đủ $T$ thời điểm.

Q: Một chuỗi có likelihood bằng 0. Nên tính xác suất hậu nghiệm của trạng thái thế nào?
A) Cộng một số nhỏ tùy ý vào mẫu số rồi chia như thường
B) Coi mọi trạng thái có khả năng như nhau
*C) Không tính được; hãy báo chuỗi bất khả thi hoặc xem lại mô hình
D) Bỏ qua phép chia và lấy trạng thái có điểm cao nhất
E: Ta không thể đặt điều kiện trên một sự kiện có xác suất 0, vì phép chia $0/0$ không có nghĩa. Ba cách kia đều cho ra một con số trông hợp lệ nhưng do người viết code bịa ra.
[[/]]
