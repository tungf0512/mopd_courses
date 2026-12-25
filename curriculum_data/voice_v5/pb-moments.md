@lesson pb-moments | PB2 | Kỳ vọng và Ước lượng: Covariance, Tower Law, Total Variance, LLN/CLT & IS
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.formula.p.h3.p.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.quiz
@title
Kỳ vọng, phương sai và nghệ thuật ước lượng
@short
Kỳ vọng và ước lượng
@lede
Có một con số thật mà bạn không bao giờ thấy, và một con số bạn đo được. Chúng cách nhau bao xa, và vì sao đôi khi một cách đo hơi lệch lại đáng tin hơn một cách đo "chuẩn"?
@studio
- Kể lại ví dụ câu dễ và câu khó cho một người bạn: đâu là số thật, đâu là dữ liệu, đâu là con số ta tính ra? Phần nhiễu nào đến từ *trong* mỗi nhóm, phần nào từ chênh lệch *giữa* hai nhóm?
- Tự tính lại bốn kết quả trong bài: $0{,}16+0{,}09=0{,}25$; phương sai của trung bình hai biến khi $\rho=-1,0,1$; MSE của hằng số $0{,}4$; và kỳ vọng của importance sampling tự chuẩn hóa với một mẫu.
- Chọn một con số bạn định báo cáo và viết kế hoạch đo: đại lượng cần biết, đơn vị lấy mẫu, các mẫu có phụ thuộc nhau không, dùng công thức ước lượng nào và tính khoảng tin cậy ra sao.
@body

[[0 meaning]]
.why F1 cho bạn công thức $\sigma/\sqrt n$. Bài này hỏi tiếp: nếu các mẫu phụ thuộc nhau thì sao, nếu cách đo bị lệch thì sao, và một khoảng tin cậy thật ra nói điều gì? Đây là những chỗ mà các con số trong báo cáo hay bị đọc sai.
.learn
- Tính phương sai của một tổ hợp tuyến tính, và tách phương sai thành phần trong nhóm với phần giữa các nhóm.
- Thấy được sự phụ thuộc giữa các mẫu làm trung bình nhiễu hơn hoặc ít nhiễu hơn.
- Phân biệt độ lệch, phương sai và MSE, và biết LLN, CLT, sai số chuẩn cần điều kiện gì.
- Phân biệt importance sampling thường, bản tự chuẩn hóa và chỉ số ESS.
.pre F1 về $\sigma/\sqrt n$ và importance sampling, PB1 về xác suất có điều kiện và độc lập, B1 về ma trận. M1 và M2 mở rộng thêm về các phân phối và bất đẳng thức tập trung.
.next CA3 lấy đạo hàm của một kỳ vọng. PG3 dùng trung bình của nhóm làm baseline và hỏi nó bớt nhiễu tới đâu. MR9 dựng cả một kế hoạch đánh giá từ các thước đo ở đây.
[[/]]

## PB2.1 | Con số ta muốn biết: kỳ vọng

Trước khi đo, phải chắc thứ cần đo có tồn tại. Kỳ vọng $\mathbb{E}[g(X)]$ là trung bình của $g(X)$ theo phân phối của $X$. Một lỗi rất hay gặp là đem $g$ áp vào trung bình cho nhanh, tức tính $g(\mathbb{E}[X])$. Thử với $X=\pm1$, mỗi giá trị một nửa: $\mathbb{E}[X]=0$ nên bình phương của nó là 0, nhưng $X^2$ lúc nào cũng bằng 1 nên $\mathbb{E}[X^2]=1$. (M2 cho biết khi nào bên nào lớn hơn, với cái tên Jensen.)

Kỳ vọng còn có thể không tồn tại. Phân phối Cauchy có đuôi nặng tới mức không có trung bình hữu hạn. Lấy một triệu mẫu rồi tính trung bình, bạn vẫn được một con số, nhưng nó cứ nhảy mãi mà không tiến về đâu.

Sau trung bình là độ phân tán. Khi $\mathbb{E}[X^2]$ hữu hạn, $\operatorname{Var}(X)=\mathbb{E}[X^2]-\mathbb{E}[X]^2$. Với hai biến có trung bình $\mu_X,\mu_Y$, hiệp phương sai là $\operatorname{Cov}(X,Y)=\mathbb{E}[(X-\mu_X)(Y-\mu_Y)]$: dương khi hai biến hay cùng ở trên hoặc cùng ở dưới trung bình.

Phương sai mang đơn vị bình phương, còn độ lệch chuẩn cùng đơn vị với $X$. Chia hiệp phương sai cho tích hai độ lệch chuẩn, ta được **hệ số tương quan**, một số không có đơn vị. Phép chia này cần hai độ lệch chuẩn đều dương, và như PB1 đã cho thấy, nó chỉ thấy quan hệ theo đường thẳng.

[[4 anim]]
% scene=runmean id=anim-pb-moments-1
.lens Trung bình tích lũy lúc đầu dao động mạnh rồi lắng dần. Thử tưởng tượng một phân phối đuôi rất nặng: thỉnh thoảng một mẫu khổng lồ sẽ kéo cả đường này đi.
[[/]]

[[5 conceptlab]]
% model=mc id=pb-moments-lab-1
.lens Tăng số mẫu gấp bốn, sai số chuẩn đổi thế nào? Các mẫu ở đây độc lập. Đọc xong PB2.2, hãy quay lại và nghĩ xem kết quả sẽ ra sao nếu chúng phụ thuộc nhau.
[[/]]

## PB2.2 | Hai mẫu có luôn tốt hơn một mẫu?

Ta hay nghĩ cứ lấy trung bình nhiều số thì nhiễu sẽ giảm. Cho $X$ và $Y$ cùng có phương sai 1 và hiệp phương sai $\rho$. Theo F1, phương sai của tổng là $1+1+2\rho$. Chia đôi một số thì phương sai của nó chia bốn, nên

$$\operatorname{Var}\big(\tfrac{X+Y}{2}\big)=\tfrac14(1+1+2\rho)=\tfrac{1+\rho}{2}$$

Giờ xem ba trường hợp:

- $\rho=0$: phương sai còn $1/2$, đúng như công thức quen thuộc.
- $\rho=1$, tức $Y$ là bản sao của $X$ khi hai biến cùng trung bình: phương sai vẫn bằng 1. Chép một số ra hai dòng không cho bạn thêm thông tin.
- $\rho=-1$, chẳng hạn $Y=-X$ với trung bình 0: trung bình luôn bằng 0, nhiễu triệt tiêu hoàn toàn.

Vậy phụ thuộc có thể làm hại, cũng có thể có lợi. Tám câu trả lời cho cùng một đề ở F1 nằm giữa hai trường hợp đầu: chúng chung độ khó nên $\rho$ dương, và tám câu ấy đáng giá ít hơn tám mẫu độc lập.

Khi có cả một vector $X$ với trung bình $\mu$, ta gom mọi phương sai và hiệp phương sai vào ma trận $\Sigma=\mathbb{E}[(X-\mu)(X-\mu)^\top]$. Biến đổi $Y=AX+b$ cho trung bình $A\mu+b$ và hiệp phương sai $A\Sigma A^\top$. Phần cộng $b$ biến mất, vì dời cả đám đông sang bên không làm nó tản ra hơn.

Cho $A$ chỉ có một hàng $v^\top$, ta được $v^\top\Sigma v=\operatorname{Var}(v^\top X)\ge0$ với mọi vector $v$. Đó là lý do LA3 nói ma trận hiệp phương sai luôn nửa xác định dương (PSD). Từng phần tử của $\Sigma$ vẫn có thể âm. Còn nếu một đặc trưng là tổ hợp tuyến tính chính xác của các đặc trưng khác, $\Sigma$ sẽ suy biến.

## PB2.3 | Chia nhóm rồi gộp lại

Nghịch lý ở PB1.8 nảy ra vì hai mô hình gộp nhóm bằng hai bộ trọng số khác nhau. Giờ ta viết phép gộp ấy ra cho đàng hoàng. Gọi $Z$ là loại câu, $Y$ là kết quả 0/1. Trung bình của mỗi nhóm, $m(z)=\mathbb{E}[Y\mid Z=z]$, là một con số. Khi $Z$ còn ngẫu nhiên thì $m(Z)$ cũng ngẫu nhiên.

Lấy trung bình của các trung bình nhóm, *có trọng số theo tỉ lệ nhóm*, ta được lại trung bình chung: $\mathbb{E}[\mathbb{E}[Y\mid Z]]=\mathbb{E}[Y]$. Trong tài liệu nó tên là tower law. Nếu bạn cố ý lấy nhiều câu khó hơn rồi quên chỉnh trọng số, bạn đang tính trung bình của một bộ đề khác.

Phương sai cũng tách được, như bạn đã thử ở F1.10. Cho câu dễ và câu khó xuất hiện ngang nhau, xác suất đúng là $0{,}8$ và $0{,}2$, nên trung bình chung là $0{,}5$. Trong mỗi nhóm, phương sai là $0{,}8\times0{,}2=0{,}16$. Giữa hai nhóm, mỗi trung bình cách $0{,}5$ một khoảng $0{,}3$, cho phương sai $0{,}09$. Cộng lại được $0{,}25$.

[[12 formula]]
% công thức (giữ nguyên): \operatorname{Var}(Y)=\mathbb E[\operatorname{Var}(Y\mid Z)]+\operatorname{Var}(\mathbb E[Y\mid Z])
.cap Phương sai chung bằng phần nhiễu trung bình *trong* mỗi nhóm cộng với độ chênh *giữa* trung bình các nhóm.
[[/]]

Với benchmark, phần đầu là nhiễu trong mỗi loại câu, phần sau là do câu hỏi khó dễ khác nhau. Chọn $Z$ khác đi thì hai phần cũng khác.

Trung bình nhóm $m(Z)$ còn có một vai trò nữa: nếu chỉ được nhìn $Z$ mà phải đoán $Y$, nó là lời đoán tốt nhất theo sai số bình phương. Lấy bất kỳ lời đoán $h(Z)$ nào khác, viết $Y-h=(Y-m)+(m-h)$. Khi bình phương và lấy trung bình, số hạng chéo biến mất vì trong mỗi nhóm $Y-m$ có trung bình 0. Còn lại phần nhiễu không ai xóa được, cộng với $\mathbb{E}[(m-h)^2]$, phần phạt vì đoán khác $m$.

:::slow Thử đoán sai trong nhóm dễ
Nhóm dễ đúng với xác suất $0{,}8$. Đoán $h=0{,}8$: khi đúng lệch $0{,}2$, khi sai lệch $0{,}8$, nên sai số bình phương trung bình là $0{,}8\times0{,}04+0{,}2\times0{,}64=0{,}16$. Đoán $h=0{,}5$: lần nào cũng lệch $0{,}5$, sai số là $0{,}25$. Phần tăng thêm $0{,}09$ đúng bằng $(0{,}8-0{,}5)^2$.
:::

Bạn đã thấy cảnh này ở LA2. Phần dư $Y-m$ "vuông góc" với mọi thứ tính được từ $Z$, nên $m(Z)$ là hình chiếu của $Y$, và phép tách phương sai ở trên là định lý Pythagoras. Trong RL, critic được huấn luyện để tiến gần một trung bình có điều kiện như $m$, còn gần tới đâu thì phải đo.

## PB2.4 | Hơi lệch mà ổn định, hay đúng mà lung lay?

Công thức biến dữ liệu thành một con số gọi là **estimator**, ký hiệu $\hat\mu$. Dữ liệu ngẫu nhiên nên $\hat\mu$ cũng ngẫu nhiên. Hãy hình dung bạn làm lại cả cuộc đo rất nhiều lần. **Độ lệch** $\mathbb{E}[\hat\mu]-\mu$ cho biết trung bình các lần đo cách số thật bao nhiêu. Phương sai cho biết các lần đo tản ra bao nhiêu.

Tách sai số $\hat\mu-\mu$ thành phần dao động $\hat\mu-\mathbb{E}[\hat\mu]$ cộng với độ lệch, rồi bình phương và lấy trung bình. Số hạng chéo lại biến mất, vì phần dao động có trung bình 0. Còn lại sai số bình phương trung bình (MSE):

$$\mathrm{MSE}=\mathbb{E}[(\hat\mu-\mu)^2]=\operatorname{Var}(\hat\mu)+\text{độ lệch}^2$$

Ta thử một ví dụ hơi kỳ quặc. Có một đồng xu với $p=0{,}5$ và bạn chỉ được tung một lần. Cách một: trả lời bằng chính kết quả, 0 hoặc 1. Cách này không lệch, nhưng lần nào cũng sai đúng $0{,}5$, nên MSE là $0{,}25$. Cách hai: khỏi tung, luôn nói $0{,}4$. Độ lệch là $-0{,}1$, phương sai bằng 0, MSE chỉ $0{,}01$.

Cách hai thắng tại $p=0{,}5$, và sẽ thua nếu $p=0{,}9$. Vậy "không thiên lệch" chưa có nghĩa là "tốt hơn", và so hai cách đo thì phải nói rõ ở vùng tham số nào. Clipping và regularization cũng là những cuộc đổi chác như vậy: thêm chút độ lệch để bớt phương sai.

Một chuyện nhỏ khi viết mã. Với $n$ lần thử Bernoulli độc lập, trung bình mẫu không lệch và có phương sai $p(1-p)/n$. Còn khi ước lượng phương sai của dữ liệu, chia cho $n-1$ mới không lệch (cần $n>1$ và mẫu độc lập), chia cho $n$ là một cách ước lượng khác. Với mẫu phụ thuộc nhau, lập luận $n-1$ không còn đúng. Vậy trước khi gọi `.std()`, hãy tự hỏi: bạn cần độ phân tán của dữ liệu, hay độ bất định của trung bình?

[[18 anim]]
% scene=importance id=anim-pb-moments-2
.lens Mỗi mẫu được nhân một trọng số để bù cho việc lấy sai phân phối. Nhìn xem khi hai đường cong tách xa nhau, bao nhiêu mẫu còn thật sự góp tiếng nói.
[[/]]

## PB2.5 | "Khoảng tin cậy 95%" thật ra nói gì?

Ở F1 ta đã nhân sai số chuẩn với $1{,}96$ rồi gọi kết quả là khoảng tin cậy. Đằng sau phép nhân ấy có ba khái niệm hay bị dùng lẫn cho nhau:

- LLN, luật số lớn, nói trung bình của các mẫu độc lập, cùng phân phối tiến về kỳ vọng, chỉ cần $\mathbb{E}|X|<\infty$. Nó không nói với $n$ mẫu thì sai bao nhiêu.
- CLT, định lý giới hạn trung tâm, cần thêm phương sai hữu hạn và dương, đổi lại cho biết hình dạng: $\sqrt n(\bar X-\mu)/\sigma$ tiến về phân phối chuẩn. Nó không nói dữ liệu của bạn có phân phối chuẩn, cũng không hứa $n=30$ là đủ.
- Sai số chuẩn $\sigma/\sqrt n$ là độ lệch chuẩn của trung bình mẫu, một con số cụ thể.

Từ sai số chuẩn tới khoảng tin cậy còn một bước nữa: phải biết hoặc xấp xỉ được phân phối của sai số. Có khoảng 95% trong tay, ta rất dễ đọc nó thành "95% khả năng số thật nằm trong đây". Theo cách hiểu tần suất thì không phải. Con số 95% nói về **quy trình**: nếu lặp lại cả cuộc đo nhiều lần, khoảng 95% số khoảng dựng được sẽ chứa số thật. Khoảng bạn đang cầm hoặc chứa, hoặc không.

Muốn nói thẳng về xác suất của tham số, bạn cần đi đường Bayes, với prior và posterior như ví dụ Beta–Binomial ở F1 và M1.

## PB2.6 | Mượn mẫu của phân phối khác

Giờ ta dùng các thước đo vừa học để chấm điểm importance sampling. Ta muốn $\mu=\mathbb{E}_p[f(X)]$ nhưng chỉ có mẫu từ $q$. Bản thường lấy trung bình của $w(X)f(X)$, với $w=p/q$. Nó không lệch, miễn là $q$ sinh ra được mọi chỗ cần thiết. Còn phương sai?

Cho $X$ nhận 0 hoặc 1, $p(1)=0{,}9$, $q(1)=0{,}5$, và $f(x)=x$. Mỗi mẫu từ $q$ cho $0{,}9/0{,}5=1{,}8$ khi $X=1$, và 0 khi $X=0$. Mỗi trường hợp xảy ra một nửa số lần, nên trung bình là $0{,}9$, đúng. Phương sai là $0{,}9^2=0{,}81$, vì hai giá trị đều cách trung bình $0{,}9$. Nếu lấy mẫu thẳng từ $p$, phương sai chỉ $0{,}9\times0{,}1=0{,}09$. Cùng đúng về trung bình mà phương sai gấp chín lần.

Bản **tự chuẩn hóa** chia cho tổng trọng số: $\sum wf/\sum w$. Nó thường lệch khi ít mẫu. Lấy đúng một mẫu, trọng số ở tử và mẫu triệt tiêu, còn lại chính $X$. Kỳ vọng của nó là $0{,}5$, tức trung bình theo $q$, không phải $0{,}9$. Lấy nhiều mẫu thì độ lệch mới giảm dần.

Chỉ số hay đi kèm là $\mathrm{ESS}=(\sum w)^2/\sum w^2$. Nó báo cho bạn biết trọng số có dồn vào vài mẫu hay không. Với chuỗi mẫu phụ thuộc theo thời gian cũng có một "ESS", nhưng đó là khái niệm khác.

:::far Một phép chia, nhiều tên gọi
Tỉ số "đích trên nguồn" này sẽ theo bạn suốt khóa. [R4](lesson:rl-ppo) gọi nó là tỉ số xác suất giữa policy mới và cũ, rồi cắt ngưỡng. [TM1](lesson:tm-policy-laws) tách nó làm hai chặng khi máy sinh dữ liệu và mốc cũ không trùng nhau. [MC2](lesson:mc-hard-targets) dùng nó khi cả tử lẫn mẫu đều chưa chuẩn hóa. Ở mỗi nơi, hãy hỏi lại hai câu của mục này: $q$ có phủ hết chỗ cần không, và trọng số có dồn vào vài mẫu không?
:::

[[25 code]]
.title PB2 · Bốn phép tính trên một trang giấy
.prompt Tính tay phương sai trong nhóm và giữa nhóm của ví dụ dễ/khó, rồi phương sai của trung bình hai biến khi $\rho=-1,0,1$. Sau đó tính trung bình và phương sai của importance sampling.

Thử đổi $q(1)$ từ $0{,}5$ thành $0{,}1$: phương sai lớn lên bao nhiêu?
.explain Mã cộng qua mọi khả năng thay vì bốc mẫu, nên kết quả không có nhiễu. Hai dòng cuối đáng để ý nhất: cùng một bộ dữ liệu, bản thường cho trung bình $0{,}9$ với phương sai lớn, bản tự chuẩn hóa với một mẫu lại cho $0{,}5$.
[[/]]

[[26 summary]]
.items
- Các mẫu phụ thuộc nhau có thể làm trung bình nhiễu hơn hoặc ít nhiễu hơn so với khi độc lập. Dấu của hiệp phương sai quyết định.
- LLN, CLT và sai số chuẩn cần những điều kiện khác nhau. Con số 95% nói về quy trình đo, không phải xác suất của riêng khoảng bạn đang có.
- Không thiên lệch chưa có nghĩa là ít sai. Importance sampling thường đúng về trung bình mà có thể rất nhiễu, bản tự chuẩn hóa thì lệch khi ít mẫu.
[[/]]

[[27 reflist]]
[[/]]

## PB2.7 | Bớt nhiễu mà không đổi đáp án

Phép chia nhóm ở PB2.3 còn giúp bớt nhiễu. Cho $X$ là một đồng xu cân đối 0/1 và $Y=X+E$, trong đó $E$ là nhiễu độc lập, trung bình 0, phương sai 1. Ta muốn $\mathbb{E}[Y]=1/2$. Mỗi mẫu $Y$ có phương sai $\tfrac14+1=\tfrac54$. Nhưng ta biết $\mathbb{E}[Y\mid X]=X$. Dùng thẳng $X$ thay cho $Y$, trung bình vẫn là $1/2$ mà phương sai chỉ còn $\tfrac14$, giảm 5 lần. Theo cách tách ở PB2.3, ta giữ phần *giữa* các nhóm và bỏ phần *trong* nhóm: nhiễu $E$ biến mất vì ta đã tính trung bình của nó bằng tay.

Điều kiện là phải biết *chính xác* $\mathbb{E}[Y\mid X]$. Thay bằng một mô hình xấp xỉ, bạn có thể làm lệch đáp án.

Có một mẹo gần giống trong policy gradient, nhưng an toàn hơn: trừ đi một baseline chỉ phụ thuộc trạng thái. Dù baseline đoán sai giá trị, kỳ vọng của gradient vẫn giữ nguyên, vì phần trừ thêm có trung bình 0 theo đúng phân phối chọn hành động. Đoán hay hay dở chỉ ảnh hưởng tới phương sai. [MC1](lesson:mc-design) và [F3](lesson:g1-grad) dùng cả hai mẹo này.

[[31 quiz]]
.qs
Q: Một bộ đề có câu dễ và câu khó nhiều ngang nhau. Mô hình đúng câu dễ với xác suất $0{,}8$, câu khó với xác suất $0{,}2$. Phương sai của kết quả 0/1 trên một câu bốc ngẫu nhiên từ bộ đề là bao nhiêu?
A) $0{,}16$
*B) $0{,}25$
C) $0{,}09$
D) $0{,}5$
>A) $0{,}16$ mới là phần nhiễu trong mỗi nhóm. Bạn quên rằng câu dễ và câu khó có trung bình khác nhau, và độ chênh ấy cũng là phương sai.
>C) $0{,}09$ chỉ là phần giữa hai trung bình nhóm. Trong mỗi nhóm, kết quả 0/1 vẫn dao động với phương sai $0{,}16$.
>D) $0{,}5$ là trung bình chung, tức tỉ lệ đúng. Phương sai của một biến 0/1 có trung bình $0{,}5$ là $0{,}5\times0{,}5$.
E: Trong nhóm là $0{,}8\times0{,}2=0{,}16$, giữa hai trung bình nhóm là $0{,}3^2=0{,}09$, cộng lại $0{,}25$. Kiểm lại: kết quả chung là đồng xu có $p=0{,}5$, phương sai $0{,}25$. Chọn $0{,}16$ là quên mất câu dễ và câu khó khác nhau.
S: PB2.3

Q: $X$ có trung bình 0 và $\operatorname{Var}(X)=1$. Bạn ghép mỗi mẫu với $Y=-X$ rồi lấy trung bình $(X+Y)/2$. Phương sai của trung bình này bằng bao nhiêu?
A) $1$
B) $1/2$
*C) $0$
D) $2$
>A) Phương sai vẫn là 1 khi $Y$ là bản sao của $X$, tức $\rho=1$. Ở đây $Y=-X$ nên $\rho=-1$.
>B) $1/2$ là kết quả khi hai biến không tương quan. Bạn đã bỏ số hạng $2\rho$ trong phương sai của tổng.
>D) Bạn cộng hai phương sai mà quên chia cho $2^2$ và quên hiệp phương sai. Lấy trung bình thì phải nhân phương sai với $\tfrac14$.
E: $\tfrac14(1+1+2\rho)$ với $\rho=-1$ bằng 0: $X+Y$ luôn bằng 0 nên không còn gì dao động. Số $1/2$ chỉ đúng khi hai biến không tương quan.
S: PB2.2

Q: $p(1)=0{,}9$, $q(1)=0{,}5$, $f(x)=x$. Dùng importance sampling tự chuẩn hóa với đúng một mẫu từ $q$, kỳ vọng của kết quả là bao nhiêu?
A) $0{,}9$
B) $1{,}8$
C) $0{,}81$
*D) $0{,}5$
>A) $0{,}9$ là kỳ vọng của bản thường, bản không lệch. Bản tự chuẩn hóa chia cho tổng trọng số, và với một mẫu thì phép chia ấy xóa hết trọng số.
>B) $1{,}8$ là $w\cdot f$ khi mẫu rơi vào 1, chưa chia cho tổng trọng số. Hơn nữa đề hỏi kỳ vọng, nên còn phải tính cả trường hợp mẫu bằng 0.
>C) $0{,}81$ là phương sai của bản thường, không phải kỳ vọng của bản tự chuẩn hóa.
E: Với một mẫu, trọng số ở tử và mẫu triệt tiêu, còn lại chính $X$ lấy từ $q$, nên kỳ vọng là $q(1)=0{,}5$. Bản thường mới cho đúng $0{,}9$; bản tự chuẩn hóa chỉ bớt lệch khi có nhiều mẫu.
S: PB2.6

Q: Bạn chấm 400 câu độc lập, mỗi câu được 0 hoặc 1. Định lý giới hạn trung tâm (CLT) cho phép bạn nói điều gì?
*A) Trung bình 400 điểm có phân phối xấp xỉ chuẩn
B) Điểm 0/1 của từng câu có phân phối xấp xỉ chuẩn
C) Có 95% khả năng tỉ lệ thật nằm trong khoảng vừa tính
D) Sai số của trung bình giảm theo $1/n$ khi thêm câu
>B) CLT nói về trung bình, không nói về từng mẫu. Mỗi điểm vẫn chỉ là 0 hoặc 1, thêm bao nhiêu câu cũng thế.
>C) Con số 95% nói về quy trình: lặp lại nhiều lần thì 95% số khoảng chứa số thật. Khoảng bạn đang cầm hoặc chứa, hoặc không.
>D) Sai số chuẩn là $\sigma/\sqrt n$, nên giảm theo $1/\sqrt n$. Muốn sai số giảm một nửa, bạn cần gấp bốn số câu chứ không phải gấp đôi.
E: CLT nói sai số đã chuẩn hóa $\sqrt n(\bar X-\mu)/\sigma$ tiến về phân phối chuẩn khi $n$ lớn, với mẫu độc lập và phương sai hữu hạn, dương. Nó không biến dữ liệu thành chuẩn. Đọc khoảng tin cậy thành "95% khả năng số thật nằm trong đây" là lỗi hay gặp nhất, vì 95% nói về quy trình.
S: PB2.5
[[/]]
