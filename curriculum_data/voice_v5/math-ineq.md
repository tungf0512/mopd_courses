@lesson math-ineq | M2 | Bất đẳng thức xác suất & Định lý giới hạn
@sig meaning.h3.mathdeep.viz.anim.conceptlab.h3.p.key.h3.p.code.h3.mathdeep.code.anim.h3.p.h3.p.p.p.summary.reflist.h3.p.p.p.p.p.p.quiz
@title
Bất đẳng thức xác suất và các định lý giới hạn
@short
Bất đẳng thức và giới hạn
@lede
Bạn đo mô hình trên 100 câu và nó đúng 50 câu. Con số thật có thể lệch khỏi 50% bao xa? Ngay cả khi không biết dữ liệu có phân phối hình gì, ta vẫn đưa ra được một lời cam đoan. Bài này dạy cách viết lời cam đoan đó, và cách đọc nó cho đúng.
@studio
- Một bạn nói: "Hoeffding mạnh hơn Chebyshev, nên cứ dùng Hoeffding là xong." Dùng ví dụ tung đồng xu 100 lần để giải thích cho bạn ấy khi nào câu này đúng và khi nào không.
- Bắt đầu từ bất đẳng thức Markov, tự suy ra Chebyshev. Ghi rõ ở mỗi bước bạn cần giả định gì, rồi cho biết vì sao Hoeffding giảm nhanh theo $n$ hơn hẳn.
- Bạn sắp so hai mô hình trên 20 benchmark. Hãy lên kế hoạch số câu hỏi cho mỗi benchmark và ngưỡng cho mỗi phép so, rồi nghĩ ra một tình huống khiến lời bảo đảm của bạn không còn giá trị.
@body

[[0 meaning]]
.why Mỗi bất đẳng thức là một cuộc trao đổi: bạn cho nó biết một ít về dữ liệu, nó trả lại một lời bảo đảm về sai số. Markov, Chebyshev và Hoeffding đòi những thông tin khác nhau, nên không cái nào luôn chặt nhất với mọi số mẫu, mọi ngưỡng và mọi phương sai. PB2 đã nói về đơn vị lấy mẫu và các moment; ở đây ta dùng chúng để biết cần bao nhiêu mẫu và phải cẩn thận thế nào khi so sánh nhiều lần.
.learn
- Tự so độ chặt của Chebyshev và Hoeffding với xác suất thật.
- Hiểu vì sao cận Hoeffding giảm theo hàm mũ, còn cận Chebyshev chỉ giảm theo $1/n$.
- Dùng union bound và nhận ra cái bẫy khi so sánh nhiều lần.
- Áp dụng vào việc đọc kết quả benchmark.
.pre M1 (Binomial và Exponential, hai phân phối dùng để thử các cận), F1.7 (sai số khi đo benchmark), PB2 (phương sai của trung bình mẫu).
.next A6.4 (nhiễu khi đánh giá agent), SY2 (thử nhiều rồi mới chọn), D5.5 (đọc paper), U5 (thận trọng với kết quả).
[[/]]

## M2.1 | Markov và Chebyshev: biết rất ít mà vẫn nói được điều chắc chắn

Giả sử bạn chỉ biết trung bình của một đại lượng, không biết gì thêm về hình dạng phân phối. Có nói được điều gì chắc chắn về những giá trị rất lớn không? Markov trả lời là có. Biết thêm phương sai thì Chebyshev nói được nhiều hơn: xác suất để giá trị nằm xa trung bình.

[[2 mathdeep]]
% công thức (giữ nguyên): P(X\ge a)\le\mathbb E[X]/a\quad(X\ge0,a>0),\qquad P(|X-\mu|\ge t)\le\sigma^2/t^2\quad(t>0)
.name Từ Markov tới Chebyshev
.read
- \mathbb E[X]/a :: Cận Markov. Chỉ cần biến không âm, ngưỡng $a>0$ và kỳ vọng hữu hạn. Ví dụ, nếu thu nhập trung bình là 10 thì không thể có quá một phần mười số người có thu nhập từ 100 trở lên.
- \sigma^2/t^2 :: Cận Chebyshev. Cần phương sai hữu hạn và ngưỡng $t>0$. Nếu $\sigma>0$, đặt $t=k\sigma$ với $k>0$ thì cận gọn lại thành $1/k^2$.
.whole Chebyshev chính là Markov áp cho bình phương độ lệch $(X-\mu)^2$. Trường hợp $\sigma=0$ thì $X$ gần như chắc chắn bằng $\mu$, và ta dùng dạng có $t>0$. Đừng dùng dạng $k\sigma$ lúc đó, vì ngưỡng đã bằng 0 nên cận $1/k^2$ không còn đúng.
.intuition Lấy $k=2$: với mọi phân phối có phương sai hữu hạn và $\sigma>0$, xác suất lệch từ $2\sigma$ trở lên không vượt quá $1/4$. Vì phải đúng cho mọi hình dạng nên cận này thường khá lỏng.
.origin Cả hai đến từ một nhận xét ngắn: chỉ tính riêng phần $X\ge a$ thì kỳ vọng đã ít nhất bằng $a$ nhân với xác suất của phần đó. Viết cho biến rời rạc, $\mathbb{E}[X]\ge \sum_{x\ge a}xP(X=x)\ge a\,P(X\ge a)$.
[[/]]

:::slow Vì sao Markov đúng, và Chebyshev ở đâu chui ra?
Mười em có trung bình 3 viên kẹo, tức tổng cộng 30 viên. Có thể có mấy em cầm từ 10 viên trở lên? Nhiều nhất 3, vì bốn em như thế đã cần 40 viên. Tỉ lệ $3/10$ chính là $\mathbb E[X]/a$.

Giờ thay "số kẹo" bằng "bình phương độ lệch khỏi trung bình". Đại lượng này không âm và trung bình của nó là $\sigma^2$. Lệch ít nhất $t$ cũng là bình phương độ lệch ít nhất $t^2$, nên Markov cho cận $\sigma^2/t^2$.
:::

[[3 viz]]
% id=chebyshev
[[/]]

[[4 anim]]
% scene=runmean id=anim-math-ineq-1
.lens Dải $\pm2$ sai số chuẩn hẹp dần khi có thêm mẫu. Muốn nó hẹp còn một nửa thì cần gấp mấy lần số mẫu? Các bất đẳng thức trong bài lo cho trường hợp ta không biết chính xác dải này.
[[/]]

[[5 conceptlab]]
% model=mc id=math-ineq-lab-1
.lens Tăng số mẫu lên gấp bốn và xem sai số chuẩn thay đổi ra sao. Mốc $95\%$ ở đây dựa trên giả định các mẫu độc lập cùng phân phối, dạng chuẩn và đã biết $\sigma$.
[[/]]

## M2.2 | Jensen: lấy trung bình trước hay áp hàm trước?

Markov và Chebyshev nói về chuyện một giá trị đi lạc quá xa. Bất đẳng thức tiếp theo nói về một chỗ sai khác, rất hay gặp khi viết mã: tráo thứ tự giữa lấy trung bình và áp một hàm.

Cho $X$ bằng $-1$ hoặc $+1$, mỗi giá trị một nửa cơ hội. Nếu lấy trung bình trước rồi mới bình phương, ta được $0^2=0$. Nếu bình phương trước rồi mới lấy trung bình, ta được 1. Hai thứ tự cho hai kết quả khác nhau, và Jensen cho biết bên nào lớn hơn.

Với hàm lồi $\varphi$, tức hàm cong lên như $x^2$ hay $e^x$, ta có $\varphi(\mathbb{E}[X])\le \mathbb{E}[\varphi(X)]$. Với hàm lõm, tức hàm cong xuống như $\log x$, dấu đảo lại. Khi quên chiều, bạn chỉ cần nhớ ví dụ vừa rồi: $x^2$ là hàm lồi, và $0\le1$.

:::key Hai hệ quả hay dùng
Áp Jensen cho $\log$, một hàm lõm, ta được $\log\mathbb{E}[X]\ge\mathbb{E}[\log X]$. Lấy $X$ là một trong các số dương $a_1,\dots,a_n$ với xác suất đều nhau, rồi lấy $\exp$ hai vế, ta có **bất đẳng thức trung bình cộng và trung bình nhân** (AM-GM): $\dfrac{a_1+\cdots+a_n}{n}\ge \sqrt[n]{a_1\cdots a_n}$.

Cũng nhờ dấu bất đẳng thức ấy mà trung bình của log cho ta một cận dưới của log trung bình. ELBO, mục tiêu huấn luyện của VAE, được dựng từ đúng ý này.
:::

:::far Hàm lõm gây ra ba chuyện quen
[IT4](lesson:it-relative-entropy) dùng Jensen với $\log$ để chứng minh KL không âm. [IT9](lesson:it-measurement) dùng nó với entropy, cũng là hàm lõm, để giải thích vì sao tung xu hai lần chỉ thấy trung bình một nửa entropy thật. [C1](lesson:rlvr) sẽ gặp nó lần thứ ba: cắm tỉ lệ đúng đo từ ít mẫu vào $1-(1-x)^k$ thì pass@k bị thấp một cách có hệ thống. Hễ bạn đưa một ước lượng nhiễu qua một đường cong, hãy hỏi nó cong lên hay cong xuống.
:::

## M2.3 | Vì sao trung bình lại đáng tin: LLN và CLT

Ta vẫn quen làm một việc mà ít khi hỏi lý do: đo nhiều lần rồi lấy trung bình. Chebyshev đã cho sẵn một nửa câu trả lời. Phương sai của trung bình $n$ mẫu độc lập là $\sigma^2/n$, nên xác suất trung bình lệch quá $t$ không vượt $\sigma^2/(nt^2)$, và số này về 0 khi $n$ tăng. Hai định lý sau nói đầy đủ hơn. Ở dạng cơ bản, cả hai giả sử các $X_i$ độc lập, cùng phân phối, có kỳ vọng $\mu$ và phương sai $\sigma^2$ hữu hạn, dương.

Luật số lớn (LLN) nói trung bình mẫu $\bar X_n$ tiến về $\mu$ khi $n$ tăng. Định lý giới hạn trung tâm (CLT) cho biết thêm nó dao động quanh $\mu$ theo hình gì: sai số đã chuẩn hóa $\sqrt n(\bar X_n-\mu)/\sigma$ hội tụ theo phân phối về $\mathcal N(0,1)$. Nhờ vậy, khi $n$ đủ lớn ta có thể coi $\bar X_n\approx \mathcal N(\mu,\sigma^2/n)$, dù dữ liệu ban đầu không hề có dạng chuẩn.

"Đủ lớn" là bao nhiêu? Bạn có thể từng nghe con số $n=30$, nhưng không có ngưỡng nào đúng cho mọi trường hợp. Dữ liệu lệch mạnh hoặc có đuôi nặng có thể cần nhiều mẫu hơn hẳn.

[[11 code]]
.title Cận Chebyshev có lỏng không, và CLT hiện ra lúc nào?
.prompt Lấy một phân phối rất lệch là Exponential. Trước hết, đo xác suất lệch quá $k\sigma$ rồi so với cận $1/k^2$. Sau đó lấy trung bình của $n$ bản sao độc lập và đo độ lệch (skewness) của trung bình ấy. Bạn đoán nó đổi thế nào khi $n$ tăng từ 1 lên 30?
.explain Xác suất đo được luôn nằm dưới cận Chebyshev, và thường cách khá xa. Skewness giảm từ khoảng 2, đúng bằng của Exponential gốc, xuống gần 0 khi $n=30$: trung bình mẫu trông ngày càng giống hình chuông, như CLT nói.
[[/]]

## M2.4 | Hoeffding: biết thêm một điều, cận giảm theo hàm mũ

Khi đo accuracy, mỗi câu chỉ cho điểm 0 hoặc 1. Chebyshev không biết tận dụng điều đó. Hoeffding thì có, và nhờ vậy lời bảo đảm của nó mạnh lên rất nhanh khi bạn thêm câu hỏi.

[[13 mathdeep]]
% công thức (giữ nguyên): P\big(|\bar{X}_n-\mu|\ge\varepsilon\big)\le2\exp\!\big(-2n\varepsilon^2\big)
.name Bất đẳng thức Hoeffding cho biến nằm trong $[0,1]$
.read
- \bar{X}_n :: Trung bình của $n$ biến độc lập, mỗi biến nằm trong $[0,1]$. Điểm đúng/sai của một câu hỏi là ví dụ quen nhất.
- \varepsilon :: Độ lệch mà ta quan tâm.
- \exp(-2n\varepsilon^2) :: Phần giảm theo hàm mũ khi $n$ tăng. Với $n$ lớn, nó xuống nhanh hơn hẳn $1/n$ của Chebyshev.
.whole Chỉ cần các biến độc lập và bị chặn, xác suất trung bình mẫu lệch từ $\varepsilon$ trở lên giảm theo hàm mũ khi ta lấy thêm mẫu.
.intuition Chebyshev chỉ được cho biết phương sai, nên phải phòng cho mọi phân phối có phương sai đó, kể cả những phân phối có đuôi rất dài. Hoeffding biết thêm rằng mỗi biến bị nhốt trong một khoảng, nên bỏ qua được các đuôi ấy.
.origin Hoeffding công bố năm 1963. Kết quả này là công cụ cơ bản của lý thuyết học máy (PAC learning) và của các bảo đảm trong bandit như UCB ở bài R1.6.
[[/]]

[[14 code]]
.title Đặt hai cận cạnh xác suất thật
.prompt Lấy $n=100$ phép thử Bernoulli với $p=0{,}5$. Mô phỏng xác suất trung bình lệch khỏi $0{,}5$ ít nhất $\varepsilon=0{,}1$; $0{,}15$; $0{,}2$. Trước khi chạy, tự tính hai cận cho từng $\varepsilon$ và đoán xem cận nào chặt hơn ở đầu nào.
.explain Ở $\varepsilon=0{,}1$ cả hai cận đều lỏng: $0{,}25$ và $0{,}27$, so với xác suất thật $0{,}057$. Chebyshev còn nhỉnh hơn một chút. Ở $\varepsilon=0{,}2$, Chebyshev cho $0{,}0625$ còn Hoeffding cho $0{,}00067$, chặt hơn gần 100 lần và chỉ còn cách giá trị thật $0{,}00008$ khoảng một bậc độ lớn.
[[/]]

[[15 anim]]
% scene=jensen id=anim-math-ineq-2
.lens Quay lại Jensen ở mục M2.2: đổi hai giá trị cho gần nhau hơn và xem khoảng cách giữa log của trung bình với trung bình của log thu lại ra sao.
[[/]]

## M2.5 | Thử hai mươi lần thì rất dễ có một lần "thắng" nhờ may

Tới đây mỗi lời cam đoan chỉ nói về một phép đo. Ngoài đời ta đo nhiều thứ cùng lúc. Bạn so mô hình mới với mô hình cũ trên 20 benchmark, mỗi lần dùng ngưỡng sai $5\%$ như ở ST2. Một benchmark báo mô hình mới tốt hơn. Đã nên mừng chưa? Ta tính thử trường hợp hai mô hình thật ra ngang nhau ở mọi benchmark. Nếu 20 phép kiểm độc lập, xác suất cả 20 lần đều im lặng là $0{,}95^{20}$, nên xác suất có ít nhất một lần báo nhầm là $1-0{,}95^{20}\approx64{,}2\%$. Nhiều khả năng bạn sẽ thấy một "chiến thắng" dù không có gì cả.

Khi các phép kiểm phụ thuộc nhau, ta không nhân xác suất được nữa, nhưng vẫn còn union bound: $P(\bigcup_i A_i)\le\sum_i P(A_i)$, đúng trong mọi trường hợp. Với 20 phép kiểm ở mức $5\%$, cận này bằng 1. Nó vẫn đúng, chỉ là vô dụng, và cũng không hề nói rằng gần như chắc chắn có lỗi.

Union bound có ích khi ta dùng nó theo chiều ngược lại. Muốn xác suất có **ít nhất một** lần báo nhầm trong cả $m$ phép kiểm không vượt quá $\alpha$, hãy kiểm mỗi phép ở mức $\alpha/m$. Đó là cách sửa Bonferroni, dùng được cả khi các phép kiểm phụ thuộc nhau. Vì vậy, khi đọc một bảng kết quả, đừng chỉ đếm xem có bao nhiêu benchmark tăng điểm. Hãy hỏi tác giả đã so sánh tổng cộng bao nhiêu lần. [SY2](lesson:sy-selection-validity) đi tiếp từ chính con số 64% này.

## M2.6 | Cận nào chặt hơn? Còn tùy bạn đứng ở đâu

Tung đồng xu cân bằng 100 lần. Xác suất tỉ lệ ngửa lệch khỏi $0{,}5$ ít nhất $0{,}1$ là bao nhiêu? Đáp án chính xác là $0{,}0569$. Phương sai của trung bình là $0{,}25/100=0{,}0025$, nên Chebyshev cho cận $0{,}0025/0{,}01=0{,}25$. Hoeffding cho $2e^{-2}\approx0{,}271$. Hoeffding vẫn nổi tiếng là mạnh, vậy mà ở đây Chebyshev **chặt hơn**.

Giờ hỏi độ lệch $0{,}2$. Chebyshev cho $0{,}0025/0{,}04=0{,}0625$, còn Hoeffding cho $2e^{-8}\approx0{,}00067$. Tình thế đảo hẳn. Cận dạng mũ có hằng số 2 đứng trước nên thua khi độ lệch còn nhỏ, rồi bỏ xa đối thủ khi độ lệch hoặc số mẫu tăng.

Cả hai cận đều đúng và đều lỏng so với đáp án chính xác. Chúng phải bảo đảm cho cả một họ phân phối, trong khi đáp án chính xác tận dụng việc ta biết đây là đồng xu. Nếu bạn có công thức nhị thức, hãy dùng luôn nó. Nếu chỉ biết điểm số nằm trong $[0,1]$ và các mẫu độc lập, Hoeffding là lựa chọn thực tế để lên kế hoạch số mẫu, và đó là việc ta làm ngay sau đây.

[[22 summary]]
.items
- Hoeffding cho cận $2\exp(-2n\varepsilon^2)$ khi các biến độc lập và nằm trong $[0,1]$, với độ lệch tính từ kỳ vọng của trung bình mẫu.
- Chebyshev chỉ cần phương sai hữu hạn. Cận nào chặt hơn còn tùy $n$, $\varepsilon$ và phương sai: độ lệch nhỏ thì Chebyshev có thể thắng, độ lệch lớn thì Hoeffding bỏ xa.
- Union bound không cần độc lập. Khi so sánh nhiều lần, hãy kiểm soát xác suất có ít nhất một lần báo nhầm, chẳng hạn bằng Bonferroni.
[[/]]

[[23 reflist]]
[[/]]

## M2.7 | Cần bao nhiêu câu hỏi thì đủ?

Trước khi viết ra một con số bảo đảm, hãy viết ra giả định của nó. Markov cần biến không âm và ngưỡng dương. Chebyshev cần phương sai hữu hạn. Hoeffding ở dạng ta dùng cần các mẫu độc lập, nằm trong $[0,1]$, và nếu mọi mẫu có cùng kỳ vọng $\mu$ thì trung bình mẫu được so với $\mu$. Các token trong cùng một rollout thường không độc lập. Nhiều seed chạy trên cùng một tập câu hỏi có liên quan với nhau cũng vậy. Một cận lỏng dựa trên giả định đúng đáng tin hơn một cận chặt dựa trên giả định sai.

Bây giờ ta lập kế hoạch. Ta muốn accuracy đo được lệch không quá $\varepsilon=0{,}05$, và chấp nhận xác suất thất bại tối đa $\delta=0{,}05$. Đặt cận Hoeffding $2\exp(-2n\varepsilon^2)\le\delta$. Chia hai vế cho 2 rồi lấy log, ta được $-2n\varepsilon^2\le\ln(\delta/2)$. Đổi dấu thì bất đẳng thức đảo chiều, $2n\varepsilon^2\ge\ln(2/\delta)$, và còn lại:

$$n\ge\frac{\ln(2/\delta)}{2\varepsilon^2}=\frac{\ln40}{0{,}005}\approx737{,}8$$

Vậy cần ít nhất 738 câu hỏi độc lập. Con số này đúng dù ta chưa biết $p$ là bao nhiêu, nên thường dư dả: xấp xỉ chuẩn ở F1.7 chỉ cần 500 câu đã báo sai số $4{,}4$ điểm. Phần câu hỏi thêm ra là giá phải trả để có lời bảo đảm thay cho một xấp xỉ. Nó không nói rằng 737 câu thì sẽ hỏng, và cũng không bảo đảm gì nếu bạn đem mô hình sang một tập câu hỏi khác kiểu.

Nếu muốn lời bảo đảm đó đúng *đồng thời* cho 20 đại lượng thì sao? Theo union bound, ta chia ngân sách sai sót và dùng $\delta/20$ cho mỗi cận. Khi đó $\frac{\ln(2\times20/0{,}05)}{2\times0{,}05^2}=\frac{\ln800}{0{,}005}\approx1336{,}9$, tức ít nhất 1337 mẫu. Số phép so tăng 20 lần mà số mẫu chưa tăng tới gấp đôi, vì nó chỉ tăng theo log. Bonferroni trong kiểm định giả thuyết cũng dựa trên ý này, nhưng bạn đừng lẫn p-value với khoảng sai số của một ước lượng: đó là hai thứ khác nhau.

CLT cũng cho khoảng sai số, nhưng chỉ là xấp xỉ, không phải lời bảo đảm cho $n$ hữu hạn như Hoeffding. Với dữ liệu đúng/sai, xấp xỉ Gaussian kém đi khi $p$ gần 0 hoặc 1 và số lần thành công còn ít, có khi cho ra khoảng vượt ngoài $[0,1]$. Bạn thử nghĩ câu này: một mô hình đúng 0 trên 10 câu, có chắc $p=0$ không? Hãy tính xác suất sai cả 10 câu khi $p$ dương nhưng nhỏ, bạn sẽ thấy vì sao kết luận "chắc chắn bằng 0" là quá mạnh. Và cũng đừng lấy mô phỏng thay cho chứng minh, vì số đo từ mô phỏng cũng có nhiễu.

Phần chứng minh đầy đủ hơn có trong [bài giảng CS229 của Stanford](https://cs229.stanford.edu/notes2022fall/main_notes.pdf).

Hai bài khác trong khóa bổ sung cho bài này. [PB2](lesson:pb-moments) tách riêng LLN, CLT, sai số chuẩn, độ chệch và phương sai của ước lượng. [CA2](lesson:ca-curvature) nói rõ cần giả định gì về tính lồi trước khi dùng Jensen hay độ cong cục bộ.

[[31 quiz]]
.qs
Q: So với Chebyshev, Hoeffding cần biết thêm điều gì về các mẫu để cho cận giảm theo hàm mũ?
A) Phải có số mẫu lớn hơn 30
*B) Các biến độc lập và mỗi biến bị chặn trong một khoảng
C) Phân phối của dữ liệu phải là Gaussian
D) Không cần thêm gì, vì Chebyshev vốn là kết quả sai
E: Biết mỗi biến bị nhốt trong một khoảng thì loại được các đuôi rất dài, nên cận giảm theo hàm mũ của $n$. Dù vậy nó không luôn nhỏ hơn Chebyshev: với độ lệch nhỏ, Chebyshev có thể chặt hơn.

Q: Hai mô hình thật ra ngang nhau. Bạn so chúng trên 20 benchmark độc lập, mỗi lần ở ngưỡng $5\%$. Điều gì dễ xảy ra?
A) Mọi phép so đều cho kết quả "không khác biệt"
*B) Khoảng $64{,}2\%$ khả năng có ít nhất một lần báo nhầm
C) Đúng một benchmark báo nhầm, vì $20\times5\%=1$
D) Mọi benchmark đều cho khác biệt có ý nghĩa
E: Xác suất ấy là $1-0{,}95^{20}\approx64{,}2\%$. Con số 1 ở lựa chọn ‹C› chỉ là số lần báo nhầm trung bình. Bonferroni, tức dùng $5\%/20$ cho mỗi phép, giữ xác suất báo nhầm của cả nhóm dưới $5\%$.

Q: Chebyshev được suy ra từ Markov bằng cách nào?
A) Hai kết quả này không liên quan
*B) Áp Markov cho $(X-\mu)^2$ với ngưỡng $t^2>0$
C) Áp Markov cho $\log X$ rồi lấy mũ
D) Đảo chiều bất đẳng thức Markov
E: Bình phương độ lệch là biến không âm và có kỳ vọng $\sigma^2$, nên Markov cho ngay $P(|X-\mu|\ge t)\le\sigma^2/t^2$. Dạng dùng $k\sigma$ cần thêm $\sigma>0$.

Q: Các $X_i$ độc lập, cùng phân phối, kỳ vọng $\mu$, phương sai hữu hạn và dương. CLT nói gì?
A) Trung bình mẫu bằng đúng $\mu$ khi $n>30$
*B) $\sqrt{n}(\bar X_n-\mu)/\sigma$ hội tụ theo phân phối về $\mathcal N(0,1)$
C) Trung bình mẫu có phân phối Gaussian chính xác với mọi $n$
D) Từng $X_i$ dần trở thành Gaussian khi $n$ tăng
E: CLT nói về hình dạng của sai số đã chuẩn hóa khi $n$ tiến ra vô cùng. Với $n$ hữu hạn, Gaussian chỉ là xấp xỉ, và bản thân từng $X_i$ không đổi gì.

Q: Bất đẳng thức trung bình cộng và trung bình nhân (AM-GM) là hệ quả của kết quả nào?
A) Markov
B) Chebyshev
*C) Jensen, áp cho hàm lõm $\log$
D) Union bound
E: Log của trung bình cộng lớn hơn hoặc bằng trung bình của các log. Lấy $\exp$ hai vế thì vế phải trở thành trung bình nhân.

Q: Tung đồng xu $n=100$ lần, xét độ lệch $0{,}1$. Cận nào chặt hơn?
A) Hoeffding, vì cận dạng mũ luôn nhỏ hơn
B) Hai cận bằng nhau
*C) Chebyshev, với giá trị $0{,}25$
D) Không cận nào đúng, vì xác suất thật chỉ là $0{,}0569$
E: Hoeffding cho $0{,}271$, lớn hơn $0{,}25$. Nó chỉ vượt lên khi độ lệch hoặc $n$ lớn hơn. Cả hai cận đều đúng, vì đều nằm trên xác suất thật.
[[/]]
