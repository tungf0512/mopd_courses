@lesson math-dist | M1 | Phân phối xác suất kinh điển: Catalog & Trực giác
@sig frameworkmap.meaning.p.fig.ul.viz.h3.mathdeep.anim.conceptlab.h3.p.h3.p.key.code.h3.code.h3.p.h3.p.summary.reflist.h3.p.p.p.p.p.h3.p.p.p.p.quiz
@title
Các phân phối xác suất quen mặt và câu chuyện phía sau
@short
Phân phối kinh điển
@lede
Có một nhóm nhỏ phân phối cứ gặp đi gặp lại, từ câu hỏi phỏng vấn cho tới lúc đọc điểm của mô hình. Bạn không cần học thuộc công thức của chúng. Nhớ đúng câu chuyện đằng sau mỗi phân phối là đủ để tự dựng lại công thức.
@studio
- Kể cho một bạn chưa học xác suất nghe vì sao Binomial với $n$ lớn và $p$ nhỏ lại trông giống Poisson. Dùng một ví dụ đời thường, rồi chỉ ra một tình huống mà cách kể ấy không còn đúng.
- Bắt đầu từ một phép thử Bernoulli, tự dựng lại kỳ vọng và phương sai của Binomial, rồi suy ra xấp xỉ $1-e^{-kp}$ cho pass@k. Ở bước nào bạn cần các phép thử độc lập?
- Bạn có 50 prompt, mỗi prompt mới thử 8 lần. Hãy dùng Beta–Binomial để xếp hạng độ khó của chúng, đoán trước prompt nào dễ bị xếp sai, và nghĩ ra một phép thử để kiểm tra dự đoán đó.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Mỗi phân phối là một câu chuyện về cách dữ liệu sinh ra: đếm số lần thành công, chờ tới lần thành công đầu tiên, đếm các sự kiện hiếm. Nhận ra đúng câu chuyện thì bạn có ngay công thức mà không phải mô phỏng. Bài này còn đưa bạn hai thứ dùng được ngay trong RL: xấp xỉ Poisson để nhẩm pass@k của bài khó, và cặp Beta–Binomial để ước lượng tỉ lệ đúng khi mới có vài mẫu.
.learn
- Kiểm chứng bằng số rằng Binomial với $n$ lớn, $p$ nhỏ xấp xỉ Poisson.
- Dùng $1-e^{-kp}$ để nhẩm nhanh pass@k cho bài khó.
- Hiểu cặp liên hợp Beta–Binomial và dùng nó để ước lượng tỉ lệ đúng từ ít mẫu.
- Nối Categorical, Multinomial và Dirichlet với việc mô hình chọn token.
.pre F1 (phân phối, kỳ vọng), ST1 (cập nhật một phân phối Beta) và ST2 (đếm 11 câu bất đồng).
.next M2 (nói gì được khi không biết phân phối), A1 (ước lượng tỉ lệ đúng), C1 (pass@k, và mục C1.5 về ước lượng không thiên lệch).
[[/]]

Khi gặp một bài toán xác suất mà chưa biết bắt đầu từ đâu, hãy tự hỏi hai câu. Đại lượng này nhận các giá trị **rời rạc hay liên tục**? Và ta đang **đếm hay chờ**? Chỉ hai câu đó đã khoanh được gần hết những phân phối hay gặp. Hình dưới là tấm bản đồ để bạn nhìn lại mỗi khi bí.

[[3 fig]]
% id=distmap
[[/]]

- **Đếm, rời rạc.** Binomial trả lời "trong $n$ lần thử có bao nhiêu lần thành công?". Poisson trả lời "có bao nhiêu sự kiện trong một khoảng cố định?".
- **Chờ, rời rạc.** Geometric trả lời "phải thử bao nhiêu lần mới có thành công đầu tiên?".
- **Chờ, liên tục.** Exponential trả lời "còn bao lâu nữa tới sự kiện kế tiếp?". Nó là bản liên tục của Geometric và đi đôi với Poisson.
- **Giới hạn.** Gaussian xuất hiện khi ta lấy trung bình của nhiều biến độc lập. Đó là định lý giới hạn trung tâm (CLT) ở bài M2.

[[5 viz]]
% id=distcat
[[/]]

## M1.1 | Bernoulli và Binomial: đếm bằng cách cộng số 0 và số 1

Ta bắt đầu từ thứ đơn giản nhất: một phép thử chỉ có hai kết cục, đúng hoặc sai. Đó là Bernoulli. Lặp lại $n$ lần rồi đếm số lần đúng thì được Binomial, chẳng hạn số câu mô hình trả lời đúng trong 10 lần hỏi. Bạn đã dùng nó ở ST2 rồi: nếu hai mô hình ngang tài, số câu B thắng trong 11 câu bất đồng là $\text{Binomial}(11;\,0{,}5)$. Công thức bên dưới cho thấy chỉ cần hiểu một phép thử là hiểu được cả $n$.

[[7 mathdeep]]
% công thức (giữ nguyên): X=\sum_{i=1}^{n}X_i,\;\;X_i\sim\text{Bernoulli}(p)\;\text{độc lập}\;\Rightarrow\; \mathbb{E}[X]=np,\;\;\operatorname{Var}(X)=np(1-p)
.name Binomial là tổng của các Bernoulli
.read
- X_i\sim\text{Bernoulli}(p) :: Một phép thử, bằng 1 nếu thành công và 0 nếu không. Nó có $\mathbb{E}[X_i]=p$ và $\operatorname{Var}(X_i)=p(1-p)$.
- \mathbb{E}[X]=np :: Kỳ vọng của tổng bằng tổng các kỳ vọng. Tính chất tuyến tính này luôn đúng, kể cả khi các $X_i$ phụ thuộc nhau.
- \operatorname{Var}(X)=np(1-p) :: Phương sai chỉ cộng được khi các hiệp phương sai chéo bằng 0. Độc lập là một điều kiện đủ, và mạnh hơn mức cần thiết (chỉ cần không tương quan).
.whole $\text{Binomial}(n,p)$ đếm số thành công trong $n$ phép thử độc lập, mỗi phép thử thành công với xác suất $p$. Tách nó thành tổng các biến 0/1 là mọi tính chất tự hiện ra.
.intuition Mẹo "chẻ thành các biến 0/1 rồi cộng kỳ vọng" đáng nhớ hơn cả công thức. Hễ câu hỏi có dạng "có bao nhiêu phần tử thỏa tính chất này?" thì thường mẹo ấy dùng được. Bạn sẽ gặp lại nó ở bài M4.
.origin Vì sao công thức xác suất là $\binom{n}{k}p^k(1-p)^{n-k}$? Có $\binom{n}{k}$ cách chọn vị trí cho $k$ lần thành công, và mỗi cách xảy ra với xác suất $p^k(1-p)^{n-k}$.
[[/]]

[[8 anim]]
% scene=cdfsample id=anim-math-dist-1
.lens Trải một phân phối rời rạc lên thanh dài 1 rồi ném một điểm ngẫu nhiên vào đó. Đoạn nào dài hơn thì trúng nhiều hơn, và thế là ta đã lấy mẫu được. Đổi temperature để thấy các đoạn co giãn.
[[/]]

[[9 conceptlab]]
% model=mc id=math-dist-lab-1
.lens Tăng số mẫu lên gấp bốn và xem sai số chuẩn giảm bao nhiêu lần. Mốc $95\%$ ở đây dựa trên giả định các mẫu độc lập cùng phân phối, dạng chuẩn và đã biết $\sigma$.
[[/]]

## M1.2 | Poisson: khi thành công rất hiếm nhưng số lần thử rất nhiều

Thử nghĩ về số lỗi in trên một trang sách. Trang có hàng nghìn ký tự, ký tự nào cũng có thể sai, nhưng xác suất sai của từng ký tự rất nhỏ. Dùng Binomial thì được, có điều bạn phải biết cả $n$ lẫn $p$, trong khi thứ ta thật sự quan tâm chỉ là trung bình mỗi trang có mấy lỗi.

Gọi số trung bình đó là $\lambda=np$. Cho $n\to\infty$ và $p\to0$ mà giữ nguyên $\lambda$, phân phối $\text{Binomial}(n,p)$ tiến về **$\text{Poisson}(\lambda)$**, với $P(X=k)=e^{-\lambda}\lambda^k/k!$. Nó hợp với các bài đếm sự kiện hiếm trong một khoảng cố định, chẳng hạn số email đến trong 1 giờ.

Thừa số $e^{-\lambda}$ từ đâu ra? Hãy nhìn trường hợp không có lỗi nào. Cả $n$ ký tự đều phải đúng, xác suất là $(1-p)^n$. Khi $p$ rất nhỏ, $\ln(1-p)\approx-p$, nên $(1-p)^n\approx e^{-np}=e^{-\lambda}$. Bạn sẽ dùng lại đúng dòng này ở mục M1.4.

Poisson có hai tính chất đáng nhớ. Kỳ vọng và phương sai của nó bằng nhau, $\mathbb{E}[X]=\operatorname{Var}(X)=\lambda$, nên một tham số quyết định cả hai. Và **tổng của các biến Poisson độc lập vẫn là Poisson**, với các $\lambda$ cộng lại: email công việc cộng email cá nhân vẫn là một dòng Poisson.

## M1.3 | Geometric và Exponential: chờ mà không nhớ mình đã chờ bao lâu

Từ đếm, ta chuyển sang chờ. **$\text{Geometric}(p)$** đếm số phép thử cho tới lần thành công *đầu tiên*, tính cả lần đó, và có $\mathbb{E}[X]=1/p$. Bài nào mô hình giải đúng với xác suất $1/4$ thì trung bình phải thử 4 lần. **$\text{Exponential}(\lambda)$** là phiên bản liên tục: thời gian chờ tới sự kiện kế tiếp khi các sự kiện đến theo quá trình Poisson với nhịp $\lambda$, và $\mathbb{E}[X]=1/\lambda$.

:::key Tính không nhớ (memoryless)
$P(X>m+n\mid X>m)=P(X>n)$. Bạn đã chờ $m$ đơn vị thời gian, nhưng phần chờ còn lại có phân phối y như lúc mới bắt đầu. Trong các phân phối rời rạc đếm số lần thử, chỉ **Geometric** có tính chất này; trong các phân phối liên tục, chỉ **Exponential** có.

Nhiều người thấy điều này khó chịu, vì trực giác bảo "chờ lâu rồi thì chắc sắp tới". Trực giác đó đúng khi có hao mòn hoặc học hỏi theo thời gian. Khi không có những thứ ấy, Geometric và Exponential là lựa chọn tự nhiên để mô tả thời gian chờ.
:::

[[15 code]]
.title Đo kỳ vọng và phương sai bằng mô phỏng
.prompt Lấy thật nhiều mẫu từ Binomial, Poisson, Geometric và Exponential, rồi so trung bình và phương sai của mẫu với công thức. Trước khi chạy, hãy tự tính tay các giá trị lý thuyết.
.explain Các con số mô phỏng khớp sát lý thuyết. Có một chỗ dễ vấp: numpy nhận tham số `scale` bằng $1/\lambda$ cho Exponential, không nhận $\lambda$. Mỗi thư viện có một quy ước riêng, nên hãy tra trước khi dùng.
[[/]]

## M1.4 | Nhẩm pass@k của một bài rất khó

Đây là lúc Poisson trở nên hữu ích. Một bài toán khó tới mức mỗi lần thử mô hình chỉ có $0{,}2\%$ cơ hội giải đúng. Cho nó thử vài trăm lần thì cơ hội có ít nhất một lần đúng là bao nhiêu? Thành công rất hiếm, số lần thử rất nhiều: đúng là câu chuyện ở mục M1.2. "Có ít nhất một lần đúng" là phần bù của "không lần nào đúng", nên cơ hội ấy xấp xỉ $1-e^{-kp}$, với $k$ là số lần thử.

[[17 code]]
.title Binomial gặp Poisson, và cách nhẩm pass@k
.prompt Phần một: so sánh $\text{Binomial}(1000;\,0{,}003)$ với $\text{Poisson}(3)$ cho $k=0,\dots,6$.

Phần hai: một bài khó có xác suất giải đúng mỗi lần là $0{,}002$. So pass@k chính xác, $1-(1-p)^k$, với xấp xỉ $1-e^{-kp}$. Theo bạn thì cần thử cỡ bao nhiêu lần để có nửa phần cơ hội giải được?
.explain Hai phân phối chỉ lệch nhau ở chữ số thập phân thứ ba hoặc thứ tư, vì $n$ lớn và $p$ nhỏ khiến số lần thành công gần như là Poisson với $\lambda=np$.

Pass@k là xác suất có ít nhất một lần đúng, tức 1 trừ đi xác suất không lần nào đúng, và Poisson cho xác suất đó là $e^{-kp}$. Với $p=0{,}002$, pass@256 khoảng $0{,}40$ và pass@1024 khoảng $0{,}87$. Công thức này đủ gọn để nhẩm xem cần bao nhiêu mẫu mới chạm được một bài hiếm khi giải đúng (xem thêm bài C1).
[[/]]

## M1.5 | Beta–Binomial: tám lần sai hết có nghĩa là không bao giờ đúng?

Một prompt được thử $G=8$ lần và sai cả 8. Tỉ lệ đúng thô là 0. Nhưng tám lần còn quá ít để khẳng định mô hình không bao giờ giải được bài này, và ta cần một cách ước lượng biết ghi nhận điều đó.

ST1 đã có sẵn cách ấy cho ba lần ngửa liên tiếp, chỉ cần thay "ngửa" bằng "đúng". Coi tỉ lệ đúng $p$ như một đại lượng chưa biết và đặt cho nó một phân phối tiên nghiệm (prior), tức niềm tin trước khi thấy dữ liệu: $p\sim\text{Beta}(a,b)$. Sau khi thấy $c$ câu đúng trong $n$ câu, niềm tin được cập nhật thành phân phối hậu nghiệm (posterior), và nó vẫn là Beta: $\text{Beta}(a+c,\,b+n-c)$. Số câu đúng cộng vào tham số đầu, số câu sai cộng vào tham số sau. Khi tiên nghiệm và hậu nghiệm cùng một họ như vậy, người ta nói Beta là phân phối **liên hợp** của Binomial.

Trung bình hậu nghiệm là $\frac{a+c}{a+b+n}$, tức tỉ lệ thô bị kéo nhẹ về phía niềm tin ban đầu. Quay lại prompt sai cả 8 lần, dùng tiên nghiệm đều $\text{Beta}(1,1)$ thì ước lượng là $1/10$. Chưa thấy đúng lần nào không có nghĩa là không thể đúng, và con số $1/10$ nói lên điều đó. Cách này tiện khi bạn xếp prompt theo mức độ học được (bài A1.4), vì ở đó mỗi prompt chỉ có vài mẫu.

:::far Khi hậu nghiệm được dùng để hành động
Ở đây ta rút hậu nghiệm thành một con số là trung bình. [R5](lesson:rl-bandits) dùng cả phân phối: mỗi máy đánh bạc có một Beta riêng, mỗi lượt rút từ mỗi Beta một giá trị rồi kéo máy có giá trị cao nhất. Máy ít thử có Beta rộng nên thỉnh thoảng rút được số cao và được thử thêm. Thay "máy" bằng "prompt", bạn có một cách chọn đề không bỏ rơi prompt sai cả 8 lần. Theo bạn, cách ấy còn hợp lý không khi tỉ lệ đúng đổi dần theo huấn luyện?
:::

## M1.6 | Categorical, Multinomial và Dirichlet: từ đồng xu sang cả từ điển

Đồng xu có hai mặt, còn mô hình ngôn ngữ chọn một trong hàng chục nghìn token. Mỗi lần chọn như vậy là một mẫu **Categorical** trên từ điển. Lấy mẫu nhiều lần từ cùng một phân phối rồi đếm xem mỗi token ra bao nhiêu lần, ta được **Multinomial**, giống như Binomial là phép đếm của Bernoulli.

Vai trò của Beta khi có nhiều lựa chọn được giao cho **Dirichlet**, phân phối liên hợp của Categorical và Multinomial. Mỗi mẫu Dirichlet là cả một bộ xác suất cộng lại bằng 1. Bạn sẽ gặp nó ở nhiễu Dirichlet mà MuZero cộng vào xác suất ban đầu để khuyến khích khám phá (bài W3.7), và ở các bài tập cần tạo ra phân phối ngẫu nhiên (bài F2.7).

[[22 summary]]
.items
- Với $n$ lớn và $p$ nhỏ, Binomial gần như $\text{Poisson}(np)$. Nhờ vậy pass@k của bài khó xấp xỉ $1-e^{-kp}$.
- Beta liên hợp với Binomial: thấy $c$ câu đúng trong $n$ câu thì $\text{Beta}(a,b)$ thành $\text{Beta}(a+c,\,b+n-c)$. Cách này cho ước lượng ổn định hơn khi có ít mẫu.
- Categorical và Multinomial mô tả việc chọn và đếm token. Dirichlet là phân phối liên hợp của chúng, và là nguồn nhiễu khám phá trong MuZero.
[[/]]

[[23 reflist]]
[[/]]

## M1.7 | Trước khi dùng Binomial, hỏi: một "phép thử" là gì?

Các công thức ở trên gọn tới mức dễ bị dùng sai chỗ. Muốn dùng $\text{Binomial}(n,p)$, bạn cần $n$ phép thử độc lập, cùng một xác suất $p$. Với rollout của LLM, điều này gần đúng khi bạn cố định prompt, policy, cách lấy mẫu, và mỗi lần sinh dùng số ngẫu nhiên riêng. Gộp nhiều prompt khó dễ khác nhau rồi gán cho chúng một $p$ chung thì phương sai có thể sai, và bạn sẽ đánh giá sai mức chắc chắn của kết quả. Đếm token trong cùng một câu cũng không phải là $n$ lần Categorical độc lập, vì phần chữ đứng trước làm phân phối thay đổi ở từng bước.

Ta tính thử một hậu nghiệm đầy đủ. Tiên nghiệm là $\text{Beta}(2,2)$, quan sát được 3 câu đúng trong 8 lần thử, tức 5 câu sai. Hậu nghiệm là $\text{Beta}(5,7)$ với trung bình $5/12\approx0{,}417$, trong khi tỉ lệ thô là $3/8=0{,}375$. Hai số lệch nhau vì tiên nghiệm đã góp vào như thể có sẵn bốn quan sát từ trước. Đừng coi $0{,}417$ là tỉ lệ đúng thật: hậu nghiệm vẫn còn trải khá rộng quanh số ấy, và một tiên nghiệm khác sẽ cho kết quả khác, nhất là khi $n$ nhỏ.

Giờ thử kiểm tra xấp xỉ Poisson. Một prompt có $p=0{,}01$, thử $k=100$ lần độc lập. Xác suất chưa đúng lần nào là $0{,}99^{100}\approx0{,}366$, nên pass@100 khoảng $0{,}634$. Xấp xỉ cho $1-e^{-1}\approx0{,}632$, rất sát. Lấy phần bù như vậy giúp ta khỏi phải đếm riêng trường hợp đúng một, hai hay nhiều câu. Nhưng nếu 100 mẫu thật ra là bản sao của cùng một câu trả lời thì công thức hỏng ngay: chép một trăm lần không cho thêm cơ hội nào tìm ra lời giải mới.

Bạn tự thử hai việc nhé. Thứ nhất, tạo hai bộ dữ liệu cùng có trung bình một nửa câu đúng: một bộ trộn prompt dễ với prompt khó, một bộ mà prompt nào cũng có $p$ gần một nửa. So phương sai của kết quả theo từng prompt, bạn sẽ thấy một Binomial chung che mất sự khác biệt ấy. Thứ hai, đổi quy ước Geometric từ "số lần thử tới khi thành công" sang "số thất bại trước khi thành công". Kỳ vọng phải đổi từ $1/p$ thành $(1-p)/p$. Vì sao lại kém nhau đúng 1?

Nếu muốn tra cứu thêm, bạn có thể đọc [mục về các phân phối trong sổ tay thống kê của NIST](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm).

## M1.8 | Hai loại không chắc chắn rất dễ lẫn

Lấy lại hậu nghiệm $\text{Beta}(6,3)$ mà F1 tính được sau 4 lần đúng và 1 lần sai. Trung bình của $p$ là $2/3$, phương sai là $\frac{6\cdot3}{9^2\cdot10}=\frac{1}{45}$, khá nhỏ. Rất dễ đọc con số nhỏ ấy thành "lần thử tiếp theo gần như đoán trước được". Thật ra $1/45$ chỉ nói ta chưa chắc về *tham số* $p$ tới mức nào. Còn lần thử tiếp theo vẫn là một cú tung đồng xu thành công với xác suất $2/3$, và phương sai của nó là $2/9$, lớn gấp mười lần.

Luật phương sai toàn phần ở PB2 nối hai con số này lại: phương sai của lần thử mới bằng $\mathbb{E}[p(1-p)]$ cộng $\operatorname{Var}(p)$. Bạn hãy tự kiểm. Vì $\mathbb{E}[p^2]=\left(\frac23\right)^2+\frac1{45}$, ta có $\mathbb{E}[p(1-p)]=\frac23-\frac49-\frac1{45}=\frac{2}{9}-\frac{1}{45}=\frac{1}{5}$. Cộng thêm $\frac{1}{45}$ thì về đúng $\frac{2}{9}$. Phần đầu là nhiễu của bản thân reward, thu thêm dữ liệu cũng không hết. Phần sau là chỗ ta chưa biết, và nó nhỏ dần khi có thêm mẫu.

Hai phần này có thể lệch nhau rất xa. Nếu hậu nghiệm tập trung quanh $p\approx0{,}5$, bạn biết $p$ gần như chính xác, mà từng reward vẫn nhiễu ở mức cao nhất. Vì vậy khi dùng thưởng khám phá theo độ tin cậy, Thompson sampling, hay khi chọn prompt cho RL, hãy nói rõ mình đang đo loại bất định nào. [Lab chung ở bài B1](lesson:b-linalg) in riêng độ lệch chuẩn của hậu nghiệm và sai số chuẩn Monte Carlo để bạn thấy hai số khác nhau ra sao. Hãy tính tay các giá trị kỳ vọng trước khi mở mã.

Muốn chắc hơn phần nền, [PB1](lesson:pb-events) và [PB3](lesson:pb-density) nói kỹ về hàm khối xác suất, mật độ, hàm phân phối tích lũy, miền giá trị, mật độ có điều kiện và Gaussian suy biến. [PB2](lesson:pb-moments) trình bày luật phương sai toàn phần.

[[35 quiz]]
.qs
Q: Một bài khó có xác suất giải đúng mỗi lần là $0{,}002$, và các lần thử độc lập. pass@256 vào khoảng bao nhiêu?
A) $0{,}002$
*B) $0{,}40$
C) $0{,}51$
D) $0{,}60$
>A) Đó là cơ hội của một lần thử. Pass@256 hỏi có ít nhất một lần đúng trong 256 lần, nên cơ hội cộng dồn lên.
>C) Bạn đã lấy $kp=0{,}512$ làm xác suất. Cộng thẳng xác suất từng lần chỉ ổn khi $kp$ rất nhỏ; ở đây cần $1-e^{-kp}$.
>D) Đó là $e^{-0{,}512}$, xác suất không lần nào đúng. Pass@k là phần bù của con số này.
E: Ta có $kp=256\times0{,}002=0{,}512$, nên pass@256 $\approx1-e^{-0{,}512}\approx0{,}40$; công thức chính xác $1-0{,}998^{256}$ cũng cho khoảng $0{,}40$. Từng lần thử vẫn khó, nhưng cơ hội cộng dồn qua 256 lần.
S: M1.4

Q: Tiên nghiệm $\text{Beta}(1,1)$, thử 8 lần và sai cả 8. Trung bình hậu nghiệm của tỉ lệ đúng là bao nhiêu?
A) $0$
*B) $1/10$
C) $1/9$
D) $1/2$
>A) Đó là tỉ lệ thô $0/8$. Tiên nghiệm $\text{Beta}(1,1)$ góp như thể đã có một lần đúng và một lần sai, nên ước lượng không rơi về 0.
>C) Bạn đã cộng $a=1$ vào tử nhưng mẫu số chỉ cộng thêm 1. Mẫu số phải là $a+b+n=1+1+8$.
>D) Đó là trung bình của tiên nghiệm, chưa dùng tới tám lần sai. Sau dữ liệu, hậu nghiệm là $\text{Beta}(1,9)$.
E: Hậu nghiệm là $\text{Beta}(1+0,\,1+8)$, trung bình $\frac{1}{1+1+8}=\frac{1}{10}$. Tiên nghiệm giữ cho ước lượng không rơi thẳng về 0 chỉ sau tám lần thử.
S: M1.5

Q: Khi nào $\text{Binomial}(n,p)$ tiến về $\text{Poisson}(\lambda)$?
A) Khi $n$ nhỏ và $p$ nhỏ, để thành công thật hiếm
*B) Khi $n\to\infty$ và $p\to0$, nhưng tích $np=\lambda$ không đổi
C) Khi $n\to\infty$ còn $p$ giữ nguyên, ví dụ $p=1/2$
D) Khi $n\to\infty$, $p\to0$, bất kể tích $np$ ra sao
>A) Với $n$ nhỏ, số thành công bị chặn ở $n$ nên khác hẳn Poisson. Cần rất nhiều phép thử, mỗi phép thử hiếm khi thành công.
>C) Giữ $p$ cố định thì trung bình $np$ tăng mãi, và hình dạng tiến về Gaussian theo CLT, không phải Poisson.
>D) Nếu $np$ trôi về 0 hoặc lớn mãi thì không có $\lambda$ nào để tiến tới. Điều kiện cốt lõi là trung bình đứng yên.
E: Cần rất nhiều phép thử, mỗi phép thử rất hiếm khi thành công, sao cho số thành công trung bình đứng yên ở $\lambda$. Với $p=1/2$ thì trung bình $np$ cứ lớn mãi, và hình dạng tiến về Gaussian.
S: M1.2

Q: Thời gian tới email kế tiếp theo phân phối Exponential, trung bình 10 phút. Bạn đã chờ 15 phút mà chưa có email nào. Kỳ vọng phải chờ thêm bao lâu?
A) Gần như 0, vì đã chờ quá mức trung bình rồi
*B) Vẫn 10 phút, y như lúc bạn mới bắt đầu chờ
C) 25 phút, vì phải cộng thêm 15 phút đã chờ
D) Ít hơn 10 phút, vì một phần đã trôi qua
>A) Đó là trực giác "chờ lâu rồi thì sắp tới", chỉ đúng khi có hao mòn. Exponential không nhớ mình đã chờ bao lâu.
>C) 25 phút là tổng thời gian kỳ vọng tính từ lúc bắt đầu. Đề hỏi phần còn phải chờ thêm.
>D) Phần đã chờ không được trừ vào phần còn lại. Với Exponential, phần chờ còn lại có phân phối y như lúc đầu.
E: Tính không nhớ: $P(X>m+n\mid X>m)=P(X>n)$. Đã chờ 15 phút thì phần còn lại vẫn là Exponential với trung bình 10 phút. Trực giác "sắp tới rồi" chỉ đúng khi có hao mòn hay học hỏi theo thời gian.
S: M1.3

Q: Mô hình làm 10 câu độc lập, câu thứ $i$ đúng với xác suất $p_i$, các $p_i$ khác nhau. Gọi $X$ là số câu đúng. Điều nào đúng?
A) $X$ là $\text{Binomial}(10,\bar p)$, với $\bar p$ là trung bình các $p_i$
*B) Kỳ vọng là $\sum_i p_i$, còn phương sai là $\sum_i p_i(1-p_i)$
C) $\mathbb{E}[X]=\sum_i p_i$, nhưng phương sai không cộng được như vậy
D) Chưa tính được $\mathbb{E}[X]$ khi các $p_i$ còn khác nhau
>A) Gộp về một $\bar p$ giữ đúng kỳ vọng nhưng làm sai phương sai: $10\bar p(1-\bar p)$ lớn hơn tổng các $p_i(1-p_i)$ khi các $p_i$ khác nhau.
>C) Phương sai cộng được nhờ các câu độc lập, không cần cùng xác suất. Mỗi câu góp phương sai Bernoulli của riêng nó.
>D) Kỳ vọng của tổng bằng tổng các kỳ vọng, kể cả khi các $p_i$ khác nhau hay các câu phụ thuộc nhau.
E: Chẻ $X$ thành tổng các biến 0/1. Kỳ vọng cộng được nhờ tính tuyến tính, phương sai cộng được vì các câu độc lập. $X$ không phải Binomial vì các $p_i$ khác nhau, và gán một $\bar p$ chung sẽ làm phương sai lớn hơn thật.
S: M1.1
[[/]]
