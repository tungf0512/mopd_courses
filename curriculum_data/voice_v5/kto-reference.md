@lesson kto-reference | KT2 | KTO Reference Point trong Thực hành: Biased Proxy, Clamp, Batch & Class Weights
@sig meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
KTO trong thực tế: điểm mốc ước lượng và trọng số nhãn
@short
KTO: ước lượng mốc, trọng số
@lede
Bảng theo dõi báo KL bằng 0. Bạn thở phào: mô hình chưa đi đâu xa. Nhưng con số ấy có thể bằng 0 trong khi mô hình đã thay đổi thật.
@studio
- Kể lại bằng ví dụ hai câu trả lời: vì sao điểm mốc của KTO bằng 0 mà KL thật của mô hình vẫn dương?
- Tự tính KL đúng và ước lượng của nó trong ví dụ $[0{,}8;\ 0{,}2]$, rồi ba cách gộp cho hai máy nhận $[-2]$ và $[1;1;1]$. Cuối cùng tính lại trọng số hai loại nhãn khi tỉ lệ mẫu đổi.
- Viết phiếu khai báo cho một lần chạy KTO: nhãn nghĩa là gì, mô hình tham chiếu nào, mốc ước lượng từ đâu và gộp ra sao, $\lambda$ bao nhiêu, đánh giá câu sinh ra trên tập nào.
@body

[[0 meaning]]
.why KT1 dùng một điểm mốc lý tưởng mà ngoài đời không ai tính được. Bài này mở nắp bản cài đặt thật để xem mốc được thay bằng gì, lệch ra sao, và vì sao tỉ lệ nhãn trong batch quan trọng không kém công thức loss.
.learn
- Phân biệt KL đúng với con số mang tên "KL" mà KTO dùng làm mốc.
- Tính ví dụ cho thấy hai con số ấy khác nhau, và cho thấy thứ tự gộp cũng làm đổi kết quả.
- Đọc cách gộp trong mã nguồn và biết khi nào nó bằng trung bình toàn cục.
- Tính trọng số thật sự của mỗi loại nhãn khi vừa đổi tỉ lệ lấy mẫu vừa đổi $\lambda$.
.pre KT1 về điểm mốc và đường lực; PG4 về KL phải lấy mẫu từ đâu; PG5 về trung bình của các trung bình; DP3 về mô hình tham chiếu và cache; HF1 và HF7 về nhãn và đánh giá.
.next PO1 so các loss với nhau trên cùng một trục; FW3 về đọc mã nguồn theo phiên bản.
[[/]]

## KT2.1 | Mốc lý tưởng, và thứ ta thật sự dùng

Ở [KT1](lesson:kto-objective), mốc $\kappa(x)$ là log-ratio trung bình của những câu **do chính mô hình hiện tại viết ra** cho prompt $x$. Muốn ước lượng đúng, bạn phải cho mô hình sinh vài câu, tính $d=\log(\pi/q)$ cho từng câu rồi lấy trung bình. Từng $d$ có thể âm, nhưng trung bình sẽ tiến về KL.

Khổ nỗi sinh câu thì chậm, mà KTO học từ dữ liệu có sẵn. Cách dễ nghĩ tới nhất là lấy trung bình $d$ trên các câu đã gán nhãn trong batch. Nhưng các câu ấy được viết từ trước, có khi bởi mô hình khác, và được chọn vì chúng tốt hoặc xấu. Trung bình trên chúng không phải KL của mô hình hiện tại.

Bài báo dùng một mẹo rẻ: trong một batch nhỏ, xoay vòng các câu trả lời, để prompt $x_i$ được ghép với câu trả lời của một prompt khác. Batch có ba mẫu thì prompt 1 nhận câu của prompt 2, prompt 2 nhận câu của prompt 3, prompt 3 nhận câu của prompt 1. Tính log-ratio cho các cặp ghép lệch ấy, lấy trung bình, và nếu ra số âm thì thay bằng 0.

[[4 formula]]
% công thức (giữ nguyên): \widehat\kappa=\max\left(0,\frac1B\sum_{i=1}^B\log\frac{\pi_\theta(y_{j(i)}|x_i)}{q(y_{j(i)}|x_i)}\right),\qquad j(i)\ne i
.cap $j(i)\ne i$ nghĩa là prompt thứ $i$ không bao giờ được ghép với câu trả lời của chính nó.
[[/]]

Ghép lệch giúp mốc bớt phụ thuộc vào việc chính câu đang xét tốt hay xấu. Nhưng một câu trả lời của prompt khác cũng không phải thứ mô hình sẽ viết cho prompt này. Bài báo nói thẳng đây là một ước lượng *lệch* (biased). Trong mã, nó mang tên KL, và cái tên không làm nó hết lệch.

Cách ghép này cần batch có ít nhất hai mẫu, nếu không câu sẽ gặp lại chính prompt của mình. Và cả batch dùng chung **một** con số, trong khi mốc lý tưởng thì mỗi prompt một khác. Vì thế mốc còn thay đổi theo prompt nào rơi vào batch, câu dài hay ngắn, có mẫu trùng không, và dữ liệu được chia cho các máy ra sao.

[[6 anim]]
% scene=kto id=anim-kto-reference-1
.lens Mốc là chỗ đường cong dốc nhất. Nếu mốc bị ước lượng sai, chỗ dốc nhất sẽ rơi vào những câu nào?
[[/]]

[[7 conceptlab]]
% model=kto id=kto-reference-lab-1
.lens Đứng yên một câu, chỉ kéo điểm mốc. Loss và lực đẩy của câu ấy thay đổi, dù câu và mô hình không đổi gì.
[[/]]

## KT2.2 | Mốc bằng 0 mà mô hình đã đổi

Lệch là lệch cỡ nào? Hãy lấy một mô hình chỉ có hai câu trả lời, với xác suất $p=[0{,}8;\ 0{,}2]$, còn mô hình tham chiếu là $q=[0{,}5;\ 0{,}5]$. Log-ratio của hai câu là $\ln1{,}6\approx0{,}4700$ và $\ln0{,}4\approx-0{,}9163$.

KL đúng lấy trung bình theo $p$, tức theo những gì mô hình hay nói:

$$0{,}8\ln1{,}6+0{,}2\ln0{,}4\approx0{,}1927$$

Giờ giả sử câu trả lời dùng để ước lượng đến từ bên ngoài, hai câu xuất hiện ngang nhau. Trung bình thành $(0{,}4700-0{,}9163)/2\approx-0{,}2231$. Nó âm nên bị thay bằng 0. Mốc báo 0, trong khi mô hình đã rời mô hình tham chiếu một khoảng thật.

KL không bao giờ âm mà ước lượng này lại âm, vì ta lấy trung bình theo sai phân phối. Mô hình đã giảm xác suất câu thứ hai rất mạnh, và mẫu bên ngoài lại cho câu ấy tận một nửa số phiếu. Rút thêm bao nhiêu mẫu từ nguồn ấy cũng không hết lệch.

Bạn đã biết cách sửa đúng nguyên tắc: importance weight ở [F1](lesson:g1-prob), nhân mỗi mẫu với tỉ số giữa xác suất của mô hình và xác suất của nguồn. Hai câu nhận trọng số $0{,}8/0{,}5=1{,}6$ và $0{,}2/0{,}5=0{,}4$, và trung bình thành $(1{,}6\times0{,}4700-0{,}4\times0{,}9163)/2\approx0{,}1927$, đúng bằng KL. Với dữ liệu thật thì khó làm vậy, vì thường không ai biết nguồn bên ngoài đã sinh ra câu ấy với xác suất nào.

Đây là một ví dụ để thấy chuyện có thể xảy ra, chưa phải quy luật rằng mốc luôn thấp hơn KL thật. Cắt ở 0 chỉ bảo đảm một điều: trung bình sau khi cắt không nhỏ hơn trung bình trước khi cắt. Nó không cho biết mốc lớn hay nhỏ hơn KL thật. Nếu muốn báo cáo mô hình đã đi xa bao nhiêu, hãy đo KL riêng, bằng câu do chính mô hình sinh ra, như ở HF3 và PG4.

## KT2.3 | Trung bình trước hay cắt trước?

Phép cắt ở 0 trông nhỏ nhặt, nhưng nó không tuyến tính nên thứ tự bắt đầu có ý nghĩa. Với hai số $[-2;\ +1]$, lấy trung bình được $-0{,}5$ rồi cắt thành $0$. Nếu cắt trước, ta có $[0;\ 1]$ và trung bình là $0{,}5$. Hai mốc khác nhau từ cùng hai con số. Đây là bất đẳng thức Jensen ở [M2](lesson:math-ineq): hàm $\max(0,x)$ cong lên, nên cắt trước rồi mới trung bình không bao giờ cho số nhỏ hơn.

Khi huấn luyện trên nhiều máy, chuyện này nhân lên. Máy thứ nhất giữ một mẫu $[-2]$, máy thứ hai giữ ba mẫu $[1;1;1]$:

- Gộp mọi mẫu rồi lấy trung bình: $1/4=0{,}25$.
- Mỗi máy tự lấy trung bình, rồi trung bình hai kết quả: $(-2+1)/2=-0{,}5$, cắt thành $0$.
- Mỗi máy lấy trung bình và cắt, rồi mới gộp: $(0+1)/2=0{,}5$.

Cách một và cách hai khác nhau vì trung bình của các trung bình cho máy ít mẫu nặng ngang máy nhiều mẫu, đúng lỗi ở [LM2](lesson:lm-likelihood-eval) khi mỗi máy tự tính perplexity. Cách hai và cách ba khác nhau vì chỗ đặt phép cắt. Vậy mà cả ba đều có thể được gọi là "KL trung bình" trong một báo cáo.

TRL ở phiên bản đã ghim lấy trung bình ở từng máy, ngắt gradient, gom lại rồi mới trung bình và cắt, tức cách thứ hai. Nó trùng với trung bình toàn cục nếu các máy có số mẫu bằng nhau; ở batch cuối, khi số mẫu có thể lệch, bạn cần kiểm tra bộ chia dữ liệu.

HALOs ở phiên bản đã ghim có một chi tiết khác: mẫu số chỉ đếm những giá trị khác 0. Với $[0;0;1]$, trung bình thường là $1/3$, còn cách đếm này cho $1$. Đó là điều đọc được ở hai phiên bản cụ thể. Phiên bản bạn dùng có thể đã khác.

## KT2.4 | Cân bằng hai lần thành mất cân bằng

Rời điểm mốc, ta sang nơi hay sai thứ hai: tỉ lệ nhãn. Gọi $\rho_D,\rho_U$ là tỉ lệ câu "nên" và "không nên" trong các mẫu thật sự được đưa vào huấn luyện. Sức nặng của mỗi loại xấp xỉ $\rho_D\lambda_D$ và $\rho_U\lambda_U$.

Dữ liệu có $10\%$ câu "nên". Để cân lại, bạn đặt $\lambda_D/\lambda_U=9/1$, và hai bên cùng nặng $0{,}9$. Tuần sau, một đồng nghiệp bật chế độ lấy mẫu cân bằng $50/50$ mà không báo. Giờ hai sức nặng là $0{,}5\times9=4{,}5$ và $0{,}5\times1=0{,}5$. Hai người cùng sửa một chỗ, và mô hình gần như chỉ còn nghe câu "nên". Các con số này cũng chưa phải tỉ lệ gradient thật, vì lực đẩy của KTO còn tùy câu nằm gần hay xa mốc.

Cân bằng cũng không phải lúc nào cũng là đích. Có việc mà bỏ lọt một câu nguy hiểm đắt hơn nhiều so với từ chối nhầm, có việc thì ngược lại. Các tỉ lệ gợi ý trong bài báo là kinh nghiệm ở thiết lập của họ. Bạn nên quyết định theo cái giá của từng loại lỗi, rồi ghi lại số mẫu trước và sau khi lọc, xác suất lấy mẫu, $\lambda$ và cách gộp.

Trọng số cũng không chữa được dữ liệu thiếu. Người dùng hay bấm "không thích" khi gặp lỗi lộ liễu, và lặng lẽ bỏ qua những câu bình thường. Đừng coi im lặng là chê, cũng đừng suy ra tỉ lệ hài lòng của mọi người dùng từ những cú bấm ấy. Khi chia tập giữ riêng, hãy chia theo prompt, người dùng hoặc nguồn. Nếu nhãn được chuyển từ dữ liệu cặp, hãy nhắc lại giả định mà KT1 đã chỉ ra.

## KT2.5 | Danh sách kiểm tra trước khi chạy

Những điều DP3 dặn về mô hình tham chiếu vẫn đúng ở đây: đóng băng nó, dùng đúng adapter, cùng tokenizer, template, EOS, mặt nạ và cách cắt câu, và gắn cache với tất cả thông tin ấy. Câu trả lời rỗng cũng cần một quy định rõ.

Mã TRL đã đọc dùng tổng điểm qua các token và có thể bật hoặc tắt phần mốc KL. HALOs có thêm vài phép biến đổi điểm. Đặt mốc bằng 0 hay thay tổng bằng trung bình đều cho ra một phương pháp khác với KTO chuẩn. Bạn vẫn có thể thử, chỉ cần gọi đúng tên và so với bản chuẩn.

Lab tính lại mọi con số của bài: KL đúng và ước lượng, thứ tự cắt, ba cách gộp, sức nặng hai loại nhãn. Trước khi chạy thật, hãy ghi ra giấy nhãn nghĩa là gì, $q$, $\beta$, $\lambda$, câu nào dùng để ước lượng mốc, gradient ngắt ở đâu, và các máy gộp ra sao. Rồi đánh giá trên câu mô hình sinh ra, tách theo từng loại nhãn, kèm kiểm tra an toàn và kỹ năng cũ. Loss giảm hay mốc bằng 0 chưa trả lời được những câu hỏi đó.

[[21 code]]
.title KT2 · Mốc lệch, thứ tự gộp và trọng số
.prompt Trước khi viết mã, tính tay: KL đúng và ước lượng cho $p=[0{,}8;\ 0{,}2]$; ba cách gộp cho hai máy $[-2]$ và $[1;1;1]$; sức nặng hai loại nhãn khi tỉ lệ "nên" là $0{,}1$ rồi $0{,}5$ với $\lambda_D/\lambda_U=9/1$.
.explain Hãy tìm dòng mà KL đúng dương còn mốc bằng 0. Thử đổi tỉ lệ của hai câu bên ngoài để xem khi nào ước lượng thôi âm, và khi nào nó còn lớn hơn cả KL đúng. Mọi con số đều tính trực tiếp trên danh sách nhỏ; không có trainer hay nhiều máy nào được chạy.
[[/]]

## KT2.6 | Mốc đặt sai thì chuyện gì xảy ra?

Còn một câu hỏi từ nửa đầu bài: mốc lệch một chút có đáng lo không? Điều đó phụ thuộc vào hình dạng của sigmoid. Lấy $\beta=\lambda=1$ cho gọn. Như KT1 đã tính, lực đẩy là đạo hàm của sigmoid, và tại mốc nó bằng $0{,}25$. Cách mốc 4 đơn vị, đạo hàm chỉ còn $0{,}0177$, nhỏ hơn 14 lần. Một câu tốt đã vượt xa mốc hầu như không được đẩy thêm, một câu xấu đã nằm sâu dưới mốc cũng hầu như không bị đẩy xuống nữa. Vùng học thật sự là một dải hẹp quanh mốc.

Vậy dời mốc là dời dải hẹp ấy. Giả sử các câu tốt có log-ratio quanh 1. Với mốc 0, đạo hàm tại 1 là $0{,}197$. Nếu mốc nằm ở $-4$, chúng cách mốc 5 đơn vị và đạo hàm chỉ còn $0{,}0066$. Dữ liệu không đổi, vậy mà tín hiệu yếu đi 30 lần. (Công thức cắt ở 0 không cho mốc âm; ví dụ này chỉ để thấy độ nhạy.)

Còn một mặt trái đáng nhớ. Câu xấu mà mô hình lại rất thích, log-ratio cao hơn mốc nhiều, cũng nằm ở vùng phẳng. Đó là lỗi nghiêm trọng nhất, và nó nhận tín hiệu nhỏ. Vì vậy khi theo dõi huấn luyện, hãy vẽ phân bố khoảng cách tới mốc, riêng cho câu tốt và câu xấu. Loss trung bình sẽ giấu mất nhóm câu này.

:::far Mốc của KTO và baseline của policy gradient
KT1 ví $\kappa$ với $V$ ở [R2](lesson:rl-value), và tới đây thì phép ví ấy hết đúng. Trong policy gradient, baseline được *trừ* khỏi hệ số đẩy. Miễn nó không phụ thuộc hành động, chọn dở cũng chỉ làm gradient nhiễu hơn, còn trung bình không đổi. Mốc của KTO nằm *bên trong* sigmoid, nên dời nó là đổi luôn câu nào được đẩy và đẩy mạnh bao nhiêu. Thêm mẫu cũng không bù lại được.
:::

[[26 summary]]
.items
- Mốc trong mã là một ước lượng lệch, tính từ các câu trả lời ghép với prompt khác rồi cắt ở 0. Nó bằng 0 không có nghĩa là mô hình chưa thay đổi.
- Trung bình trước hay cắt trước, gộp theo máy hay theo mẫu, đều có thể cho mốc khác nhau. Tên "KL" không nói cho bạn biết điều đó.
- Sức nặng mỗi loại nhãn là tỉ lệ lấy mẫu nhân với $\lambda$. Trọng số không bù được những phản hồi chưa từng được thu.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Mô hình cho xác suất $[0{,}8;\ 0{,}2]$, mô hình tham chiếu chia đều, câu dùng để ước lượng mốc cũng chia đều. KL đúng và mốc sau khi cắt là bao nhiêu?
A) Cả hai bằng $0$
B) Cả hai bằng $0{,}1927$
C) $0$ và $0{,}1927$
*D) Khoảng $0{,}1927$ và $0$
E: Trung bình theo mô hình thì dương, còn trung bình theo câu bên ngoài là $-0{,}2231$ nên bị cắt về 0. Hai phép tính dùng hai phân phối khác nhau.

Q: Với hai số $[-2;\ +1]$, lấy trung bình rồi cắt ở 0, so với cắt từng số rồi lấy trung bình, cho kết quả gì?
*A) $0$ và $0{,}5$
B) Cả hai bằng $0$
C) Cả hai bằng $0{,}5$
D) $-0{,}5$ và $1$
E: Trung bình là $-0{,}5$, cắt thành 0. Cắt trước cho $[0;\ 1]$, trung bình $0{,}5$. Phép cắt không tuyến tính nên thứ tự có ý nghĩa.

Q: Bộ lấy mẫu nâng tỉ lệ câu "nên" từ $10\%$ lên $50\%$, còn $\lambda_D/\lambda_U$ vẫn là $9/1$. Sức nặng hai loại nhãn thành bao nhiêu?
A) $0{,}9$ và $0{,}9$ như cũ
*B) $4{,}5$ và $0{,}5$
C) $0{,}5$ và $4{,}5$
D) Luôn là $1$ và $1$
E: Nhân tỉ lệ sau khi lấy mẫu với trọng số. Đã cân bằng ở bộ lấy mẫu rồi mà còn giữ trọng số cũ là cân bằng hai lần.

Q: Mỗi máy lấy trung bình riêng, rồi trung bình các kết quả. Khi nào nó bằng trung bình trên mọi mẫu (chưa xét phép cắt)?
A) Luôn luôn, dù số mẫu mỗi máy ra sao
B) Khi có gọi hàm gom dữ liệu từ mọi máy
*C) Khi các máy có số mẫu bằng nhau, hoặc khi gộp có trọng số theo số mẫu
D) Khi cắt ở 0 trước lúc gộp
E: Nếu số mẫu lệch, mẫu ở máy ít dữ liệu được tính nặng hơn. Ví dụ $[-2]$ và $[1;1;1]$ cho $-0{,}5$ thay vì $0{,}25$.

Q: Một câu xấu có log-ratio cao hơn mốc rất nhiều. Nó nhận tín hiệu thế nào?
A) Mạnh nhất trong batch
B) Âm vô hạn
*C) Nhỏ, vì đường sigmoid phẳng ở xa mốc
D) Đúng bằng $0{,}25$
E: Với $\beta=\lambda=1$, lực mạnh nhất là $0{,}25$ và chỉ có ngay tại mốc. Vì vậy lỗi nghiêm trọng vẫn có thể bị sửa rất chậm.

[[/]]
