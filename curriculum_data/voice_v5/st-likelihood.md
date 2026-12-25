@lesson st-likelihood | ST1 | Từ Likelihood đến Dự đoán: MLE, MAP & Posterior Predictive
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Ba lần đều ngửa: từ likelihood tới dự đoán lần sau
@short
Likelihood, MAP và dự đoán
@lede
Bạn tung một đồng xu lạ ba lần và cả ba lần đều ngửa. Lần thứ tư thì sao? Câu trả lời "chắc chắn ngửa" nghe rất ngớ ngẩn, vậy mà một công thức quen dùng lại nói đúng như thế.
@studio
- Sau ba lần ngửa, ước lượng hợp lý cực đại (MLE) nói xác suất ngửa bằng 1, còn dự đoán Bayes vẫn chừa phần cho mặt sấp. Giải thích cho một người bạn vì sao hai cách khác nhau mà cả hai đều tính đúng.
- Tự nhân prior Beta với likelihood, gom số mũ để ra posterior, rồi tính xác suất hai lần tới đều ngửa.
- Lấy một bài toán ít dữ liệu của bạn. Thử một prior khác, rồi đổi loss từ tổng sang trung bình. Kết luận nào thay đổi, và nó đổi vì dữ liệu hay vì lựa chọn của bạn?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Huấn luyện mô hình ngôn ngữ là tối đa likelihood, weight decay thường được giải thích bằng một prior, còn khi đánh giá ta lại muốn đoán chuyện sắp xảy ra. Ba việc ấy nối với nhau bằng một ví dụ đồng xu đủ nhỏ để tính tay hết.
.learn
- Phân biệt likelihood, MLE, MAP và trung bình posterior.
- Tính xác suất dự đoán cho một và cho hai quan sát mới.
- Giữ đúng hệ số khi diễn giải L2 như một prior.
.pre F2 về MLE của đồng xu, PB1 về likelihood và posterior, PB3 về đổi biến, và đạo hàm một biến.
.next M1 dùng lại phép cập nhật Beta cho tỉ lệ đúng của một prompt; F4 về weight decay; N1 về quyết định theo chi phí.
[[/]]

## ST1.1 | Giữ dữ liệu đứng yên, cho tham số chạy

F2 đã kể trước kết cục của ba lần ngửa: MLE đòi $\theta=1$, còn lấy trung bình theo posterior thì mặt sấp vẫn được $0{,}2$. Giờ ta suy ra cả hai từ đầu, để thấy chúng rẽ khỏi nhau ở bước nào.

Gọi $\theta$ là xác suất ngửa. Nếu các lần tung độc lập, xác suất thấy ba lần ngửa là $\theta^3$. Biểu thức này đọc được theo hai chiều. Khi biết $\theta$ và hỏi về dữ liệu $D$, nó là xác suất $p(D\mid\theta)$. Khi dữ liệu đã nằm trên bàn và ta cho $\theta$ thay đổi, nó là **likelihood**: mỗi giá trị $\theta$ giải thích dữ liệu này tốt tới đâu. Theo chiều thứ hai, nó không cần cộng lại hay tích phân thành 1.

Nếu bạn chỉ ghi lại rằng có $k$ lần ngửa trong $n$ lần tung, likelihood nhân thêm một hệ số tổ hợp. Hệ số ấy ảnh hưởng tới xác suất của sự kiện "đếm được $k$", nhưng không chứa $\theta$ nên không làm đỉnh dịch đi đâu cả.

Để tìm đỉnh, ta lấy log cho tích thành tổng, như [F2](lesson:g1-info) đã làm:

$$\log L(\theta)=k\log\theta+(n-k)\log(1-\theta)+\text{hằng số}$$

Đạo hàm là $\frac k\theta-\frac{n-k}{1-\theta}$. Cho nó bằng 0 rồi nhân chéo, $k(1-\theta)=(n-k)\theta$, tức $\theta=k/n$ khi $0<k<n$. Đó là **MLE**, ước lượng hợp lý cực đại. Với ba lần ngửa thì $k=n$, và đỉnh nằm ngay ở biên $\theta=1$.

Trường hợp ở biên này gây một chuyện bất ngờ khi huấn luyện. Nếu mô hình lưu $\theta$ qua một logit, muốn $\theta=1$ thì logit phải lớn vô hạn. Loss cứ giảm mãi mà optimizer không bao giờ tới nơi, vì chẳng có nghiệm hữu hạn nào để tới. Logistic regression trên dữ liệu tách được hoàn toàn cũng có thể gặp đúng cảnh này.

[[5 anim]]
% scene=belief id=anim-st-likelihood-1
.lens Mỗi quan sát nhân likelihood vào niềm tin cũ rồi chia lại cho tổng bằng 1. Mục sau làm đúng phép này, chỉ khác là với vô số giá trị $\theta$.
[[/]]

[[6 conceptlab]]
% model=information id=st-likelihood-lab-1
.lens Giữ phân phối thật $p$ cố định rồi đổi mô hình $q$. Tách phần log-loss vốn có của dữ liệu khỏi phần do mô hình lệch.
[[/]]

## ST1.2 | Từ niềm tin ban đầu tới dự đoán lần sau

Ba lần tung là quá ít để kết luận chắc chắn, và ta muốn phép tính nói được điều đó. Cách của Bayes là giữ cả một phân phối trên $\theta$: *prior* là niềm tin trước khi thấy dữ liệu, *posterior* là niềm tin sau khi thấy.

Prior tiện nhất ở đây là $\mathrm{Beta}(\alpha,\beta)$, một họ mật độ trên đoạn từ $0$ tới $1$, tỉ lệ với $\theta^{\alpha-1}(1-\theta)^{\beta-1}$. Likelihood $\theta^k(1-\theta)^{n-k}$ có cùng hình dạng, nên nhân vào chỉ là cộng số mũ: $\theta^{\alpha+k-1}(1-\theta)^{\beta+n-k-1}$. Chuẩn hóa lại, ta được posterior $\mathrm{Beta}(\alpha+k,\ \beta+n-k)$. Tức là chỉ việc cộng số lần ngửa vào tham số đầu, số lần sấp vào tham số sau, đúng quy tắc bạn đã dùng ở F1.

Với prior đều $\mathrm{Beta}(1,1)$ và ba lần ngửa, posterior là $\mathrm{Beta}(4,1)$, mật độ $4\theta^3$. Đỉnh của mật độ, gọi là **MAP**, vẫn nằm ở $\theta=1$, giống MLE. Nhưng toàn bộ khối lượng nằm trong $0<\theta<1$, với trung bình $4/5$.

Giờ mới tới câu hỏi ban đầu: lần sau ra gì? Nếu chép $\theta=1$ vào mô hình, ta phải nói chắc chắn ngửa. Cách khác là lấy trung bình dự đoán của mọi $\theta$, giá trị nào đáng tin hơn thì góp nhiều hơn:

[[10 formula]]
% công thức (giữ nguyên): p(y_{\mathrm{new}}\mid D)=\int p(y_{\mathrm{new}}\mid\theta)\,p(\theta\mid D)\,d\theta.
.cap Mỗi giá trị $\theta$ đưa ra một dự đoán, và posterior cho biết nên nghe nó bao nhiêu.
[[/]]

Với lần tới ra ngửa, tích phân là $\int_0^1\theta\cdot4\theta^3\,d\theta=4/5$. Mặt sấp được chừa lại $1/5$, đúng con số F2 báo trước.

Còn xác suất hai lần tới đều ngửa là $\mathbb{E}[\theta^2]=\int_0^1\theta^2\cdot4\theta^3\,d\theta=4/6=2/3$, lớn hơn $(4/5)^2=16/25$. Nhiều người sẽ bình phương $4/5$, vì các lần tung vốn độc lập mà. Chúng chỉ độc lập khi đã biết $\theta$. Con số $16/25$ chỉ đúng nếu mỗi lần tung người ta đổi sang một đồng xu khác, rút độc lập từ posterior.

:::slow Vì sao không được bình phương $4/5$?
Đi từng lần một. Lần thứ tư ngửa với xác suất $4/5$. Giả sử nó ngửa thật. Bạn vừa thấy thêm một mặt ngửa, nên niềm tin phải cập nhật: $\mathrm{Beta}(4,1)$ thành $\mathrm{Beta}(5,1)$, có trung bình $5/6$. Vậy lần thứ năm ngửa với xác suất $5/6$, cao hơn $4/5$. Nhân lại, $\frac45\cdot\frac56=\frac23$. Bình phương $4/5$ nghĩa là quên mất lần thứ tư cũng dạy ta một điều về đồng xu.
:::

Thử một prior dè dặt hơn, $\mathrm{Beta}(2,2)$. Posterior thành $\mathrm{Beta}(5,2)$, có MAP $=(5-1)/(5+2-2)=4/5$ và trung bình $5/7$. Hai con số khác nhau vì chúng trả lời hai câu hỏi: MAP tìm chỗ mật độ cao nhất, trung bình là lựa chọn có sai số bình phương kỳ vọng nhỏ nhất. Và chỉ với ba quan sát, đổi prior là kết quả đổi theo thấy rõ.

:::far Bạn đã chạy một dự đoán Bayes rồi
Với prior đều, xác suất ngửa lần tới sau $k$ lần ngửa trong $n$ lần tung là $\frac{k+1}{n+2}$: cộng sẵn 1 cho mỗi mặt rồi mới chia. Mô hình đếm trong máy nén của [IT10](lesson:it-compression) làm đúng thế với 6 ký hiệu, nhờ vậy ký tự chưa gặp không bao giờ tốn vô hạn bit. Smoothing ở [IT9](lesson:it-measurement) cũng là nó. Số đếm giả chính là prior, được viết ra dưới dạng những quan sát tưởng tượng.
:::

## ST1.3 | Đổi cách đo $\theta$, đỉnh chạy sang chỗ khác

MAP còn có một nhược điểm khó thấy: nó phụ thuộc vào việc bạn ghi tham số bằng thước nào. Lấy lại posterior $\mathrm{Beta}(4,1)$, mật độ theo $\theta$ tỉ lệ với $\theta^3$ nên tăng mãi tới biên $\theta=1$. Bây giờ ghi bằng logit $z=\operatorname{logit}(\theta)$. Theo quy tắc đổi biến ở PB3, mật độ phải nhân thêm $d\theta/dz=\theta(1-\theta)$, thành $\theta^4(1-\theta)$. Đạo hàm của log hàm này bằng 0 khi $\frac4\theta=\frac1{1-\theta}$, tức $\theta=4/5$ và $z=\ln4$. Niềm tin vẫn là một, vậy mà "giá trị đáng tin nhất" đã nhảy từ $1$ về $4/5$.

Thứ không nhảy là xác suất của một khoảng. Chẳng hạn $P(\theta\le\tfrac12\mid D)$ bằng tích phân của $4\theta^3$ từ $0$ tới $\tfrac12$, ra $1/16$. Theo logit, cùng sự kiện ấy viết là $z\le0$, và tính cẩn thận cũng phải ra $1/16$. Xác suất dự đoán cho lần tung tới cũng giữ nguyên như vậy.

Từ đây có một lời khuyên khi so hai phương pháp. Prior Gauss đặt trên logit và prior đều đặt trên xác suất là hai giả định khác nhau, nên so hai MAP với nhau không nói lên nhiều. Nếu bạn quan tâm tới quan sát tiếp theo, hãy so dự đoán của chúng trên cùng dữ liệu, cùng cách chấm điểm, rồi thử đổi prior xem kết luận có lung lay không.

## ST1.4 | L2 là một prior, nếu bạn chia đúng mẫu số

Bạn có thể đã nghe câu "thêm L2 cũng như đặt prior Gauss lên trọng số". Ta xem nó đúng tới đâu. Posterior tỉ lệ với likelihood nhân prior, nên lấy log rồi đổi dấu, tìm MAP là cực tiểu một tổng hai phần: loss của dữ liệu và một khoản do prior góp vào. Với mô hình Gauss có phương sai cố định $\sigma^2$, log-likelihood âm chứa tổng bình phương sai số nhân $1/(2\sigma^2)$. Prior Gauss phương sai $\tau^2$ cộng thêm $\lVert\theta\rVert^2/(2\tau^2)$. Vậy phạt L2 đúng là một MAP, và ridge ở LA2 là trường hợp hồi quy tuyến tính của nó.

Chỗ hay sai là khi viết mã. Công thức trên dùng **tổng** loss, còn mã thường lấy **trung bình** qua $n$ mẫu. Nếu chỉ chia phần dữ liệu cho $n$ mà quên chia phần phạt, prior của bạn vừa mạnh lên $n$ lần. Muốn giữ cùng một MAP thì phải chia cả hai. Khi optimizer dùng decoupled weight decay, hoặc khi phương sai cũng được học, sự tương đương này không tự động còn nữa.

Với văn bản cũng có một chỗ cần để ý. Ta viết likelihood của một tài liệu thành tích các xác suất token có điều kiện. Đó là quy tắc nhân xác suất, chưa hề giả định các token độc lập. Nhưng khi nhân tiếp qua nhiều tài liệu, ta đang giả định các **tài liệu** độc lập. Nếu kho dữ liệu đầy bản sao và các phiên bản của cùng một bài, bạn sẽ đếm cùng một bằng chứng nhiều lần và tự tin quá mức.

## ST1.5 | Một khoảng thật hẹp vẫn có thể sai

Khoảng 95% có hai loại, nghe giống nhau nhưng hứa hai điều khác nhau. Khoảng tin cậy Bayes (credible interval) chứa 95% khối lượng posterior, theo mô hình và prior bạn đã chọn. Khoảng tin cậy tần suất (confidence interval) hứa về thủ tục: nếu lặp lại việc lấy mẫu nhiều lần, 95% số khoảng dựng ra sẽ chứa giá trị thật. PB2 đã nói về loại thứ hai này.

Cả hai đều dựa vào mô hình. Nếu mô hình bỏ sót một nhóm người dùng, hoặc dữ liệu tưởng là ngẫu nhiên thật ra đã bị chọn lọc, posterior có thể rất hẹp quanh một giá trị sai. Trước khi tin một khoảng, hãy thử đổi prior, xem dự đoán trên từng nhóm, và hỏi dữ liệu này được thu thập thế nào.

Cuối cùng, biết xác suất rồi vẫn chưa biết phải làm gì. Giả sử một sự cố có xác suất $0{,}8$. Báo động nhầm tốn 10, bỏ lỡ tốn 1. Nếu báo, thiệt hại kỳ vọng là $0{,}2\times10=2$. Nếu im lặng, là $0{,}8\times1=0{,}8$. Vậy nên im lặng, dù sự cố nhiều khả năng xảy ra. Ngưỡng $0{,}5$ chỉ hợp lý khi hai kiểu sai đắt như nhau.

[[21 code]]
.title ST1 · Đồng xu và prior Beta, tính bằng phân số
.prompt Trước khi mở mã, hãy tính tay: posterior sau ba lần ngửa với hai prior trong bài, xác suất lần tới ngửa, và xác suất hai lần tới đều ngửa. Sau đó thử thêm một lần sấp vào dữ liệu và đoán xem con số nào đổi nhiều nhất.
.explain Mã dùng phân số nên kết quả khớp chính xác với phép tính tay. Hãy để ý dòng $16/25$: nó ứng với tình huống mỗi lần tung dùng một đồng xu khác.
[[/]]

## ST1.6 | 20 lần đạt cả 20: bạn biết được gì?

Giờ thay đồng xu bằng một mô hình vừa vượt 20/20 bài kiểm tra. MLE nói tỉ lệ đạt là 100%. Bạn có dám hứa nó sẽ không bao giờ trượt?

Với prior đều $\mathrm{Beta}(1,1)$, posterior là $\mathrm{Beta}(21,1)$. Từ đó ta đọc được ba con số. Trung bình là $21/22\approx0{,}955$. Cận dưới 95% một phía là chỗ mà phần posterior nằm bên trái chỉ còn 5%; phần ấy bằng $c^{21}$, nên $c=0{,}05^{1/21}\approx0{,}867$. Còn xác suất mười bài **kế tiếp** đều đạt là $\mathbb{E}[\theta^{10}]=21/31\approx0{,}677$. Nghĩa là sau 20 lần hoàn hảo, vẫn có khoảng một phần ba khả năng bạn thấy ít nhất một lần trượt trong mười bài tới.

Khi phải quyết định, con số thứ ba thường có ích nhất, vì nó nói về chuyện sắp xảy ra chứ không nói về một tham số. Dĩ nhiên prior đều cũng là một giả định. Nếu các mô hình tương tự thường đạt khoảng 80%, một prior quanh $0{,}8$ sẽ kéo cả ba con số xuống. Khi dữ liệu ít, hãy báo kết quả với hai prior hợp lý, để người đọc thấy phần nào đến từ dữ liệu và phần nào đến từ bạn.

[[26 summary]]
.items
- Likelihood giữ dữ liệu cố định và chấm từng giá trị tham số. Posterior nhân thêm prior rồi chuẩn hóa theo tham số.
- Dự đoán Bayes lấy trung bình qua posterior, và vì các lần sau dùng chung một $\theta$ chưa biết nên chúng phụ thuộc nhau.
- MAP thay đổi khi bạn đổi cách ghi tham số, hoặc khi chia loss mà quên chia phần phạt.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[28 quiz]]
.qs
Q: Bắt đầu với prior $\mathrm{Beta}(1,1)$, bạn thấy ba lần ngửa. Posterior là gì?
A) $\mathrm{Beta}(3,0)$
B) $\mathrm{Beta}(1,4)$
*C) $\mathrm{Beta}(4,1)$
D) Dồn hết vào điểm $\theta=1$
E: Cộng số lần ngửa vào tham số đầu, số lần sấp vào tham số sau: $1+3$ và $1+0$.

Q: Posterior là $\mathrm{Beta}(4,1)$. Xác suất hai lần tung tới, với cùng đồng xu ấy, đều ngửa là bao nhiêu?
A) $16/25$
*B) $2/3$
C) $4/5$
D) $1$
E: Phải tính $\mathbb{E}[\theta^2]$, không phải bình phương của $\mathbb{E}[\theta]$. Hai lần tung dùng chung một $\theta$ chưa biết nên không độc lập.

Q: Bạn đổi log-likelihood âm từ tổng sang trung bình qua $n$ mẫu và muốn MAP không đổi. Phần phạt từ prior phải xử lý thế nào?
A) Nhân với $n$
B) Giữ nguyên hệ số
C) Bỏ hẳn phần phạt
*D) Chia cho $n$
E: Chia cả hàm mục tiêu cho cùng một số thì đỉnh đứng yên. Chỉ chia phần dữ liệu thì prior mạnh lên $n$ lần.

Q: Bạn đổi biến từ $\theta$ sang logit một cách nhất quán. Đại lượng nào không đổi?
*A) Xác suất dự đoán lần tới ra ngửa
B) Vị trí đỉnh của mật độ
C) Giá trị của mật độ
D) Hệ số Jacobian, vì nó luôn bằng 1
E: Mật độ nhận thêm hệ số đổi biến nên đỉnh có thể dời, nhưng tích phân tính ra xác suất thì giữ nguyên.

Q: Mô hình đạt 20/20 bài, prior đều. Xác suất mười bài kế tiếp đều đạt là khoảng bao nhiêu?
A) 100%
B) 95%
*C) 68%
D) 50%
E: Với posterior $\mathrm{Beta}(21,1)$, kết quả là $21/31\approx0{,}677$. Con số 95% gần với trung bình của tỉ lệ đạt ở **một** bài.
[[/]]
