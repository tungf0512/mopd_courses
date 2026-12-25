@lesson math-puzzle | M4 | Puzzle Xác suất Kinh điển cho Phỏng vấn
@sig meaning.h3.p.viz.key.anim.conceptlab.h3.p.h3.p.h3.p.h3.p.code.h3.p.p.h3.cards2.summary.reflist.h3.p.p.p.p.h3.p.p.quiz
@title
Sáu câu đố xác suất kinh điển và cách nghĩ đằng sau
@short
Câu đố xác suất kinh điển
@lede
Vì sao chỉ 23 người trong phòng đã đủ để hai người trùng ngày sinh với hơn nửa cơ hội? Vì sao kém may một chút xíu mỗi ván lại khiến cơ hội của con bạc tụt từ một nửa xuống khoảng một phần tám? Sáu câu đố trong bài đều ngắn, và mỗi câu để lại cho bạn một cách nghĩ dùng được ở nơi khác.
@studio
- Kể lại bài toán Monty Hall cho một người vẫn tin rằng đổi hay giữ cửa cũng như nhau. Bạn cần nói rõ điều gì về người dẫn trò thì lập luận mới đứng vững?
- Tự suy ra xác suất con bạc đạt $N$ đồng khi $p\ne0{,}5$, bắt đầu từ một ván đầu tiên. Thay $k=50$, $N=100$, $p=0{,}49$ để kiểm tra.
- Chọn một câu hỏi trong công việc ML của bạn, ví dụ "cần sinh bao nhiêu câu để gặp đủ mọi kiểu lỗi?". Nó giống câu đố nào trong bài, giả định nào bị vi phạm, và bạn đoán đáp số thật sẽ lớn hơn hay nhỏ hơn?
@body

[[0 meaning]]
.why Các câu đố này hay xuất hiện khi phỏng vấn, nhưng lý do đáng học là mỗi câu rèn một **kỹ thuật** dùng lại được: cộng kỳ vọng của các biến 0/1, xét một bước đầu tiên, tận dụng đối xứng, đếm phần bù. Câu cuối, con bạc phá sản, dẫn thẳng tới phương trình Bellman trong RL.
.learn
- Giải bài con bạc phá sản bằng first-step analysis và thấy một lệch nhỏ mỗi ván gây hậu quả lớn thế nào.
- Nắm bốn kỹ thuật giải câu đố và biết khi nào nên dùng kỹ thuật nào.
- Nối các kỹ thuật ấy với việc thật trong ML.
.pre M1 (Geometric, Poisson, chẻ thành biến 0/1), M3 (xét một bước), F1 (kỳ vọng và tính tuyến tính).
.next R2 (Bellman chính là first-step analysis), C1 (pass@k), A6 ($\text{pass}^k$).
[[/]]

## M4.1 | Hai mươi ba người và một ngày sinh trùng

Cần bao nhiêu người trong phòng để xác suất có hai người trùng ngày sinh vượt $50\%$? Đếm trực tiếp thì rối, vì có thể một cặp trùng, hai cặp trùng, ba người cùng trùng...

Hỏi ngược lại dễ hơn nhiều: xác suất để *không ai* trùng ai là bao nhiêu? Cho từng người bước vào phòng. Người đầu tiên có ngày nào cũng được, người thứ hai phải tránh 1 ngày, người thứ ba phải tránh 2 ngày, cứ thế tới người thứ $n$. Nhân lại:

$$P(\text{không trùng})=\frac{365}{365}\cdot\frac{364}{365}\cdots\frac{365-n+1}{365}$$

Lấy 1 trừ đi là xong, và với $n=23$ kết quả đã vượt một nửa.

[[3 viz]]
% id=birthday
[[/]]

:::key Vì sao con số 23 làm ta bất ngờ
Ta hay vô thức nghĩ tới chuyện *mình* trùng với ai đó, tức so một người với 365 ngày. Đề bài thì cho phép bất kỳ hai người nào trùng nhau. Số **cặp** người là $\binom{n}{2}$, tăng cỡ $n^2/2$, và với $n=23$ đã có 253 cặp. Mỗi cặp rất khó trùng, nhưng 253 cơ hội thì không còn ít nữa.
:::

:::far Ngày sinh trùng cũng là một pass@k
Coi mỗi cặp là một lần thử, "thành công" khi trùng ngày, với $p=1/365$. Có $k=253$ lần thử. Công thức nhẩm $1-e^{-kp}$ ở [M1](lesson:math-dist) cho $1-e^{-253/365}\approx0{,}500$, trong khi đáp số chính xác là $0{,}507$. Các cặp không hẳn độc lập (A trùng B, B trùng C thì A trùng C), vậy mà xấp xỉ vẫn sát, vì mỗi cặp rất hiếm khi trùng. Cùng một phép nhẩm trả lời được cả câu "thử 253 lần có giải được bài khó này không?".
:::

[[5 anim]]
% scene=bayesgrid id=anim-math-puzzle-1
.lens Một câu đố họ hàng: trong những trường hợp báo dương tính, bao nhiêu là thật? Hãy đếm trước khi nghĩ tới công thức. Người ta hay trả lời sai vì quên mất tỉ lệ ban đầu.
[[/]]

[[6 conceptlab]]
% model=bayes id=math-puzzle-lab-1
.lens Giữ nguyên độ nhạy và tỉ lệ báo nhầm, chỉ đổi tỉ lệ ban đầu. Vì sao cùng một kết quả dương tính lúc thì đáng tin, lúc thì không?
[[/]]

## M4.2 | Sưu tập đủ bộ: món cuối cùng là món lâu nhất

Đếm phần bù hợp với câu hỏi "có hay không". Câu đố thứ hai hỏi "trung bình bao lâu", nên ta cần cách khác: chẻ nhỏ rồi cộng kỳ vọng. Có $n$ loại phiếu, mỗi lần mua bạn nhận ngẫu nhiên một loại. Trung bình phải mua bao nhiêu lần để đủ cả bộ? Lúc đầu mua cái nào cũng mới, về sau thì hầu như toàn trùng. Quan sát đó gợi ý ta chia quá trình thành $n$ chặng, tính xem mỗi chặng tốn bao lâu rồi cộng lại.

Khi đang có $k$ loại, một lần mua cho loại mới với xác suất $(n-k)/n$. Số lần mua của chặng này là một biến Geometric (bài M1), nên trung bình mất $n/(n-k)$ lần. Cộng mọi chặng, ta có $\mathbb{E}[T]=\sum_{k=0}^{n-1}\dfrac{n}{n-k}=n\,H_n\approx n\ln n$, với $H_n=1+\frac12+\cdots+\frac1n$ là số điều hòa thứ $n$. Hãy nhìn chặng cuối, khi chỉ còn thiếu một loại: xác suất trúng là $1/n$, nên **riêng món cuối đã tốn trung bình $n$ lần mua**. Ai từng sưu tập thẻ hẳn biết cảm giác này. Nếu bạn sinh câu trả lời để gom đủ mọi kiểu lỗi của mô hình, bạn cũng sẽ gặp nó.

## M4.3 | Chọn công bằng khi chưa biết có bao nhiêu món

Các món $x_1,x_2,\ldots$ chảy qua trước mặt bạn, mỗi lần một món, và bạn chỉ có chỗ giữ đúng một. Dòng chảy có thể dừng bất cứ lúc nào. Khi nó dừng, món bạn đang giữ phải được chọn đều nhau trong tất cả những món đã đi qua. Làm sao công bằng khi không biết trước tổng số?

Reservoir sampling làm như sau: giữ $s=x_1$, rồi tới món thứ $n$ thì thay $s$ bằng $x_n$ với xác suất $1/n$. Ta kiểm tra xem món thứ $k$ còn được giữ sau $n$ bước với xác suất bao nhiêu. Nó phải được chọn lúc xuất hiện, xác suất $1/k$. Rồi nó phải sống sót qua mọi bước sau, xác suất $\prod_{j=k+1}^n \tfrac{j-1}{j}$. Viết tích ấy ra, tử số này triệt tiêu với mẫu số kia và chỉ còn lại $\tfrac{k}{n}$. Nhân hai phần: $\tfrac1k\cdot\tfrac kn=\tfrac1n$, không phụ thuộc $k$. Món đến sớm dễ được chọn hơn nhưng cũng bị đe dọa nhiều lần hơn, và hai điều đó bù nhau vừa khít.

## M4.4 | Bài toán thư ký: xem bao nhiêu người rồi mới quyết định?

Bạn phỏng vấn $n$ ứng viên theo thứ tự ngẫu nhiên. Sau mỗi buổi phải quyết định ngay, đã từ chối thì không gọi lại được. Nhận sớm quá thì chưa biết mặt bằng chung, nhận muộn quá thì người giỏi nhất có thể đã đi qua. Một chiến thuật tự nhiên là xem $k$ người đầu chỉ để lấy chuẩn, rồi nhận người đầu tiên giỏi hơn tất cả $k$ người đó.

Ta tính cơ hội thành công của chiến thuật ấy. Người giỏi nhất đứng ở vị trí $i$ với xác suất $1/n$. Nếu $i>k$, ta đi được tới người đó khi chưa nhận ai trước, tức khi người giỏi nhất trong $i-1$ người đầu nằm trong nhóm lấy chuẩn. Chuyện này có xác suất $\frac{k}{i-1}$. Cộng qua mọi vị trí:

$$P(k)=\frac kn\sum_{i=k+1}^{n}\frac1{i-1}\approx\frac{k}{n}\ln\frac{n}{k}$$

Dấu xấp xỉ dùng cho $n$ lớn, khi tổng các nghịch đảo gần bằng một hiệu của hai log. Đặt $x=k/n$ thì ta cần tối đa hóa $-x\ln x$. Đạo hàm là $-\ln x-1$, bằng 0 tại $x=1/e$. Vậy ngưỡng tốt nhất là $k^{*}=n/e$, và xác suất thành công cũng xấp xỉ $1/e\approx37\%$. Con số này là giới hạn khi $n$ lớn. Với $n$ nhỏ, bạn phải dùng tổng điều hòa thay cho $\ln$ và chọn $k$ là số nguyên.

## M4.5 | Monty Hall: người dẫn trò vừa mách nước cho bạn

Có 3 cửa, sau một cửa là chiếc xe. Bạn chọn một cửa. Người dẫn trò, vốn *biết* xe ở đâu, mở một trong hai cửa còn lại và luôn mở cửa không có xe. Rồi họ hỏi: đổi không? Rất nhiều người đáp "còn hai cửa thì năm mươi năm mươi".

Lúc đầu bạn chọn đúng với xác suất $1/3$ và chọn sai với xác suất $2/3$. Nếu bạn đã chọn đúng, đổi là mất xe. Nếu bạn đã chọn sai, người dẫn trò buộc phải mở cửa trống duy nhất còn lại, nên cửa chưa mở chắc chắn có xe. Vậy đổi cửa thắng với xác suất $2/3$, **gấp đôi** so với giữ nguyên.

Bayes cho cùng kết quả: $P(A=j\mid B)\propto P(B\mid A=j)$, trong đó $A$ là vị trí xe và $B$ là cửa vừa được mở. Hành động của người dẫn trò có chủ đích, nên nó mang theo thông tin.

[[15 code]]
.title Kiểm tra ba câu đố bằng mô phỏng
.prompt Tính xác suất trùng ngày sinh với $n=23$; đo số lần mua trung bình để đủ bộ 20 loại rồi so với $n\,H_n$; và đo tỉ lệ chọn đúng người giỏi nhất với $n=100$ khi $k=1$, $k=n/e$ và $k=50$. Bạn đoán $k=50$ tệ hơn mức tốt nhất nhiều hay ít?
.explain Với 23 người, xác suất trùng khoảng $50{,}7\%$. Số lần mua đo được khớp với $n\,H_n$. Trong bài toán thư ký, $k=n/e\approx37$ cho tỉ lệ cao nhất, khoảng $0{,}37$, còn $k=1$ chỉ được khoảng $0{,}05$ và $k=50$ được khoảng $0{,}35$. Quyết định quá sớm bị phạt nặng, còn chờ hơi lâu thì chỉ thiệt một chút.
[[/]]

## M4.6 | Con bạc phá sản: kém một chút mỗi ván, thiệt rất nhiều về sau

Người chơi có $k$ đồng, mỗi ván thắng 1 đồng với xác suất $p$, ngược lại thua 1 đồng, và chơi tới khi có $N$ đồng hoặc hết tiền. Gọi $P_k$ là xác suất đạt $N$. Xét một ván đầu tiên như ở bài M3.2, ta có:

$$P_k=pP_{k+1}+(1-p)P_{k-1},\qquad P_0=0,\quad P_N=1$$

Khi $p=0{,}5$, nghiệm là đường thẳng $P_k=k/N$, nên có 3 đồng và nhắm tới 10 thì cơ hội là $30\%$. Khi $p\ne0{,}5$, viết vế trái thành $pP_k+(1-p)P_k$ rồi chuyển vế, ta được

$$P_{k+1}-P_k=r\,(P_k-P_{k-1}),\qquad r=\frac{1-p}{p}$$

Vậy mỗi bậc thang cao gấp $r$ lần bậc trước nó. Trò chơi công bằng có $r=1$, mọi bậc bằng nhau, nên ta có đường thẳng. Còn với $r\ne1$, cộng $k$ bậc đầu rồi chia cho tổng cả $N$ bậc, theo công thức tổng cấp số nhân, ta được $P_k=\frac{1-r^k}{1-r^N}$.

:::slow Leo bốn bậc thang không đều
Lấy $N=4$ và $p=1/3$, nên $r=2$. Bốn bậc cao theo tỉ lệ $1,2,4,8$, tổng là $15$. Có 1 đồng, bạn mới leo được bậc đầu: cơ hội $1/15$. Có 2 đồng là $3/15=1/5$, dù đang đứng giữa đường. Có 3 đồng, chỉ còn cách đích một ván, mà vẫn là $7/15$, chưa tới một nửa, vì riêng bậc cuối đã cao $8/15$. Thử lại phương trình với 1 đồng: $\frac13\cdot\frac3{15}+\frac23\cdot0=\frac1{15}$, khớp.
:::

Bây giờ cho $k=50$, $N=100$. Trò chơi công bằng cho $50\%$. Giảm xác suất thắng mỗi ván xuống $p=0{,}49$, tức trung bình mất $2\%$ tiền cược mỗi ván, thì cơ hội đạt đích tụt xuống khoảng **$11{,}9\%$**. Từng ván gần như không thấy khác biệt, nhưng trò chơi rất dài: ở trường hợp công bằng, số ván trung bình là $k(N-k)=2500$. Một độ lệch nhỏ lặp lại hàng nghìn lần thì thành lớn.

Phương trình ở đầu mục còn một tên khác. Sang phần RL, bạn sẽ gặp lại $P_k=pP_{k+1}+(1-p)P_{k-1}$ dưới tên **phương trình Bellman** (bài R2.4) cho giá trị của trạng thái "đang có $k$ đồng", với phần thưởng 1 khi đạt đích và 0 khi hết tiền. First-step analysis và quy hoạch động là cùng một ý tưởng, chỉ khác tên gọi ở hai ngành.

## M4.7 | Bốn món đồ nghề mang theo

Nhìn lại sáu câu đố, bạn sẽ thấy chúng chỉ dùng vài cách nghĩ lặp đi lặp lại. Khi gặp một câu mới, hãy thử lần lượt bốn cách dưới đây trước khi cố nhớ xem mình đã thấy đáp số ở đâu.

[[20 cards2]]
.cards
- Biến 0/1 và cộng kỳ vọng :: Viết đại lượng cần tính thành tổng các biến 0/1 rồi cộng kỳ vọng. Không cần độc lập. Hợp với câu hỏi "trung bình có bao nhiêu...", như số cặp trùng ngày sinh. Bài sưu tập đủ bộ cũng cộng kỳ vọng như vậy, theo từng chặng.
- Xét bước đầu tiên :: Đi thử một bước, viết giá trị hiện tại theo giá trị ở bước sau, rồi giải hệ. Hợp với con bạc phá sản, thời gian chạm đích và phương trình Bellman.
- Đối xứng :: Tìm những kết cục phải có cùng xác suất để khỏi tính từng cái. Trong reservoir sampling, mọi món đã đi qua đều có cơ hội như nhau.
- Đếm phần bù :: Gặp chữ "ít nhất một" thì thử tính "không có cái nào". Hợp với bài ngày sinh và pass@k, vốn bằng $1-P(\text{không lần nào đúng})$.
[[/]]

[[21 summary]]
.items
- Trong trò chơi công bằng, xác suất đạt đích là $k/N$. Chỉ cần xác suất thắng mỗi ván giảm từ $50\%$ xuống $49\%$, cơ hội tụt từ $50\%$ xuống khoảng $11{,}9\%$ (với $k=50$, $N=100$).
- Phương trình xét một bước của con bạc phá sản chính là phương trình Bellman.
- Bốn kỹ thuật mang theo: biến 0/1 và cộng kỳ vọng, xét bước đầu tiên, đối xứng, và đếm phần bù. Kỹ thuật cuối là nền của pass@k.
[[/]]

[[22 reflist]]
[[/]]

## M4.8 | Đáp số chỉ đúng khi câu chuyện đúng

Người phỏng vấn giỏi thường sửa đề đi một chút để xem bạn hiểu hay chỉ nhớ đáp số. Ta tập trước với bài ngày sinh. Bài này giả định các ngày sinh độc lập và rải đều trên 365 ngày, bỏ qua năm nhuận. Dưới giả định đó, với 23 người, tích 23 thừa số cho xác suất không trùng, và 1 trừ tích ấy khoảng $0{,}507$. Nếu trong thực tế có mùa sinh, hoặc trong phòng có cặp sinh đôi, đáp số sẽ đổi. Con số 23 thuộc về mô hình, không thuộc về mọi căn phòng.

Bài sưu tập cũng cần mỗi loại có xác suất như nhau và các lần mua độc lập. Với 4 loại, trung bình phải mua $4\left(1+\frac12+\frac13+\frac14\right)=\frac{25}{3}\approx8{,}33$ lần. Nếu có một loại cực hiếm, công thức $n\,H_n$ không dùng được nữa, và chặng cuối có thể kéo dài hơn rất nhiều. Reservoir sampling thì dễ tính hơn: nó không quan tâm giá trị các món phân bố ra sao, vì sự công bằng ở đây chỉ nói về vị trí trong dòng chảy.

Giờ bạn thử với Monty Hall. Hãy viết rõ ba điều: người dẫn trò luôn biết xe ở đâu, luôn mở cửa không có xe, và luôn cho đổi. Nếu họ chỉ cho đổi khi bạn đã chọn đúng từ đầu, thì đổi cửa lúc nào cũng thua. Bài toán thư ký cũng vậy: thứ tự ngẫu nhiên, không gọi lại, và mục tiêu là chọn đúng người giỏi nhất. Đổi mục tiêu sang "điểm trung bình của người được nhận càng cao càng tốt", hoặc cho phép gọi lại, thì chiến thuật tốt nhất cũng đổi theo.

Phân phối Geometric dùng trong bài sưu tập, cùng nhiều phân phối khác, có thể tra ở [sổ tay thống kê của NIST](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm).

## M4.9 | Từ câu đố sang câu hỏi trong công việc

Thử vài câu gần với công việc hơn. Một tokenizer tách tiếng Việt thành nhiều token hơn tokenizer khác: ngân sách token thay đổi ra sao, và có còn so được loss trung bình mỗi token giữa hai mô hình không? Một Transformer chạy không báo lỗi, nhưng khi bạn sửa một token ở phía sau thì dự đoán ở phía trước lại đổi: phải kiểm tra chỗ nào trước tiên? Câu trả lời tốt cho cả hai không bắt đầu từ tên thư viện. Nó bắt đầu từ chỗ hỏi xem ta đang đo bằng đơn vị gì (IT10 khuyên chia cho số byte của văn bản gốc cũng vì lẽ này), và cái gì được phép phụ thuộc vào cái gì.

Bạn vẫn nên giữ tay nghề lập trình cơ bản: lấy mẫu, bố cục tensor, xử lý dữ liệu, ước lượng độ phức tạp. Có bài đăng kể rằng phỏng vấn ít hỏi LeetCode, nhưng đó là trải nghiệm của một người và mỗi vị trí một khác. Khi muốn luyện tổng hợp, hãy dùng bộ đề ở phần TN để tập giải thích, viết mã và gỡ lỗi với đầu vào mới. Nhớ ghi lại mỗi bài bạn cần trợ giúp tới đâu. Một bài đã xem lời giải và một bài tự làm được là hai chuyện khác nhau.

[[31 quiz]]
.qs
Q: Bạn có 50 đồng và muốn đạt 100 đồng. Mỗi ván thắng với xác suất $0{,}49$. Cơ hội thành công khoảng bao nhiêu?
A) $49\%$, vì mỗi ván chỉ kém một chút
*B) Khoảng $12\%$
C) $50\%$, vì đang ở giữa đường
D) $1\%$
E: Dùng $\frac{1-r^k}{1-r^N}$ với $r=0{,}51/0{,}49$ ta được khoảng $11{,}9\%$. Mỗi ván chỉ lệch chút ít, nhưng ván đấu rất dài nên độ lệch tích lại.

Q: Công thức nào trong khóa học dùng kỹ thuật đếm phần bù?
A) Bước cập nhật của Adam
*B) pass@k $=1-P(\text{không lần nào đúng trong }k\text{ lần})$
C) LayerNorm
D) Softmax
E: "Ít nhất một lần đúng" có rất nhiều cách xảy ra, còn "không lần nào đúng" chỉ có một. Tính cái sau rồi lấy 1 trừ đi thì gọn hơn.

Q: Vì sao chỉ cần 23 người để xác suất trùng ngày sinh vượt $50\%$?
A) Vì ngày sinh thật không rải đều trong năm
*B) Vì 23 người tạo ra 253 cặp, và cặp nào cũng có thể trùng
C) Vì $23/365$ đã gần bằng một nửa
D) Vì mỗi người có $50\%$ khả năng trùng với người bên cạnh
E: Số cặp tăng cỡ $n^2/2$, nhanh hơn nhiều so với số người. Bài toán vẫn cho đáp số 23 khi ngày sinh rải đều hoàn toàn.

Q: Trong bài toán thư ký với $n$ lớn, nên xem bao nhiêu người đầu tiên chỉ để lấy chuẩn?
A) $n/2$
*B) Khoảng $n/e$
C) $n-1$
D) $\sqrt n$
E: Đạo hàm của $-x\ln x$ bằng 0 tại $x=1/e$. Khi đó xác suất chọn trúng người giỏi nhất cũng khoảng $1/e\approx37\%$, dù $n$ là một nghìn hay một triệu.

Q: Vì sao trong Monty Hall nên đổi cửa?
A) Không cần đổi, hai cửa còn lại có cơ hội ngang nhau
*B) Vì người dẫn trò biết xe ở đâu và buộc phải mở cửa trống, nên $2/3$ xác suất dồn vào cửa còn lại
C) Vì đổi cửa thì chắc chắn thắng
D) Vì việc mở cửa làm giảm xác suất của cửa bạn đã chọn
E: Cửa bạn chọn vẫn giữ xác suất $1/3$ như lúc đầu. Phần $2/3$ trước đây chia cho hai cửa kia, giờ chỉ còn một cửa chưa mở nhận hết.
[[/]]
