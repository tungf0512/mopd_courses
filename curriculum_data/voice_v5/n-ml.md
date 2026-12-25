@lesson n-ml | N1 | Machine Learning cơ bản: dữ liệu, mô hình, loss và tối ưu
@sig frameworkmap.meaning.p.cards2.h3.ol.anim.conceptlab.h3.mathdeep.h3.p.viz.h3.mathdeep.h3.ul.key.gpulab.summary.reflist.h3.p.p.h3.p.p.quiz
@title
Machine Learning cơ bản: dữ liệu, mô hình, loss và tối ưu
@short
Machine Learning cơ bản
@lede
Bộ lọc thư rác và một LLM nghìn tỉ tham số có gì chung? Tháo ra, cả hai đều gồm bốn bộ phận giống nhau. Ta sẽ lắp bốn bộ phận ấy từ đầu, qua hai mô hình nhỏ tới mức có thể tính bằng tay.
@studio
- Một bạn chưa học lập trình hỏi: "Máy học được nghĩa là sao, ai dạy nó?" Bạn hãy trả lời bằng bốn thành phần của học máy và một ví dụ có con số. Ở chỗ nào trong ví dụ ấy máy có thể học sai mà vẫn được điểm cao?
- Cất bài đi và tự suy gradient của hồi quy tuyến tính, rồi của hồi quy logistic. Vì sao cả hai đều có dạng "dữ liệu nhân phần sai"? Nghiệm đóng cần thêm điều kiện gì về $X$?
- Một phòng khám muốn sàng lọc một bệnh hiếm. Bỏ sót một ca nặng hơn báo nhầm nhiều lần. Bạn sẽ báo cáo những chỉ số nào, đặt ngưỡng ra sao, và kết quả nào sẽ khiến bạn thừa nhận mô hình chưa dùng được?
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Dữ liệu, mô hình, loss, tối ưu: mọi hệ thống học máy đều ghép từ bốn thứ này, LLM cũng vậy. Hồi quy tuyến tính và hồi quy logistic đủ nhỏ để bạn thấy rõ cả bốn cùng lúc. Gradient dạng "dữ liệu nhân phần sai" mà bạn gặp ở đây sẽ còn trở lại suốt khóa học.
.learn
- Chỉ ra bốn thành phần trong bất kỳ bài toán học máy nào bạn gặp.
- Tự cài hồi quy tuyến tính và hồi quy logistic bằng tensor trên GPU.
- Đánh giá mô hình bằng accuracy, precision, recall và F1, và biết khi nào accuracy đánh lừa mình.
.pre P1 cho tensor, P2 cho vòng lặp huấn luyện năm dòng. B1.7 đã chiếu một vector lên một đường thẳng, và hồi quy tuyến tính ở đây là phép chiếu ấy với nhiều cột hơn. F2.5 giải thích vì sao MSE và cross-entropy đều là ước lượng hợp lý cực đại (MLE).
.next N2 bẻ cong đường thẳng của bài này bằng mạng nơ-ron, B3 hỏi mô hình có làm tốt trên dữ liệu nó chưa thấy không, CL1 học khi không còn nhãn.
[[/]]

Thử viết một chương trình lọc thư rác theo cách thông thường. Bạn sẽ gõ: nếu thư có chữ "trúng thưởng" thì chặn, nếu có quá nhiều dấu chấm than thì chặn, và cứ thế thêm hàng trăm điều kiện. Kẻ gửi rác đổi vài chữ là bạn phải viết lại.

**Học máy** đi theo chiều ngược lại. Ta đưa cho máy hàng nghìn thư đã gắn nhãn "rác" hoặc "không rác", rồi để nó tự tìm ra luật phân biệt. Tùy loại tín hiệu ta đưa cho máy, học máy chia thành ba nhánh lớn.

[[3 cards2]]
.cards
- Học có giám sát :: Mỗi ví dụ có sẵn đáp án, chẳng hạn một bức ảnh kèm nhãn "mèo". Mô hình học cách đi từ đầu vào tới nhãn. Nếu nhãn là một con số, ta gọi là hồi quy; nếu nhãn là một lớp, ta gọi là phân loại.
- Học không giám sát và tự giám sát :: Không ai gắn nhãn. Mô hình tự tìm cấu trúc trong dữ liệu, như gom cụm hoặc nén. Pretraining LLM thuộc nhóm tự giám sát: nhãn là token kế tiếp, có sẵn ngay trong văn bản.
- Học tăng cường :: Không có đáp án đúng, chỉ có phần thưởng đến sau khi hành động (bài R1). RLHF và RLVR được xây trên nhánh này.
[[/]]

## N1.1 | Bốn thành phần của mọi bài toán học máy

Dù thuộc nhánh nào, hệ thống học máy cũng có bốn bộ phận. Gặp một phương pháp lạ, bạn cứ hỏi lần lượt bốn câu: nó học từ gì, nó là hàm gì, nó bị chấm điểm thế nào, và nó sửa mình ra sao.

1. **Dữ liệu:** các cặp đầu vào $x$ và nhãn $y$, chia thành ba tập train, validation và test (B3 nói vì sao phải chia).
2. **Mô hình:** một hàm có tham số $f_\theta(x)$. Nó có thể là một đường thẳng, cũng có thể là một mạng nơ-ron khổng lồ.
3. **Hàm mất mát (loss):** một con số cho biết dự đoán sai bao nhiêu. Chọn loss chính là quyết định thế nào thì được coi là tốt.
4. **Thuật toán tối ưu:** cách chỉnh $\theta$ để loss giảm, gần như luôn là một biến thể của gradient descent (bài F4).

[[6 anim]]
% scene=descent id=anim-n-ml-1
.lens Mọi mô hình trong bài đều học bằng cách đi xuống dốc của loss. Thử đổi độ dài bước và xem khi nào quả bóng bật ra xa đáy.
[[/]]

[[7 conceptlab]]
% model=kmeans id=n-ml-lab-1
.lens Bốn điểm, chưa có nhãn. Đổi vị trí tâm ban đầu, gán mỗi điểm về tâm gần nhất, rồi dời tâm về giữa cụm. Tổng bình phương khoảng cách trước và sau mỗi bước thay đổi thế nào?
[[/]]

## N1.2 | Hồi quy tuyến tính: đường thẳng khớp nhất

Ta bắt đầu với mô hình đơn giản nhất: dự đoán bằng một tổng có trọng số của các đặc trưng, tức những con số mô tả một mẫu. Hãy xem nó chạy trên hai điểm dữ liệu: $x=1$ có nhãn $y=2$, và $x=2$ có nhãn $y=4$. Mô hình chỉ có một tham số, $\hat y=wx$.

Nếu đoán $w=1$, hai dự đoán là $1$ và $2$, lệch so với nhãn là $-1$ và $-2$. Loss là trung bình của bình phương độ lệch: $(1+4)/2=2{,}5$. Bình phương phạt nặng những lỗi lớn, và không để lệch âm với lệch dương triệt tiêu nhau. Với nhiều đặc trưng và nhiều mẫu, ta xếp dữ liệu vào ma trận $X$ và viết gọn lại. Khối dưới đây ghi ba thứ: loss, gradient của nó, và nghiệm đóng, tức công thức cho thẳng bộ trọng số tốt nhất.

[[9 mathdeep]]
% công thức (giữ nguyên): \hat{y}=Xw,\qquad \mathcal{L}(w)=\dfrac{1}{N}\lVert Xw-y\rVert^2,\qquad \nabla_w\mathcal{L}=\dfrac{2}{N}X^{\top}(Xw-y),\qquad w^{*}=(X^{\top}X)^{-1}X^{\top}y
.name Hồi quy tuyến tính, loss MSE và nghiệm đóng
.read
- X\in\mathbb{R}^{N\times D} :: Ma trận dữ liệu: $N$ hàng là $N$ mẫu, mỗi mẫu có $D$ đặc trưng. Thêm một cột toàn số 1 thì mô hình học được cả hệ số chặn $b$.
- \mathcal{L}(w) :: Sai số bình phương trung bình (MSE) giữa dự đoán và nhãn thật.
- \nabla_w\mathcal{L} :: Gradient, tức hướng làm loss **tăng** nhanh nhất. Muốn loss giảm, ta đi ngược hướng này.
- w^{*} :: Nghiệm đóng, còn gọi là normal equation: cho gradient bằng 0 rồi giải ra $w$.
.whole Ta tìm bộ trọng số làm cho trung bình bình phương sai số nhỏ nhất. Bài toán này có đáp án chính xác, nên rất hợp để kiểm tra xem gradient descent có tìm về đúng chỗ không.
.intuition Hãy đọc $X^{\top}(Xw-y)$ như sau: với mỗi đặc trưng, lấy phần sai của từng mẫu nhân với giá trị đặc trưng ở mẫu đó rồi cộng lại. Đặc trưng nào dính nhiều vào lỗi thì trọng số của nó bị chỉnh nhiều. Trong ví dụ hai điểm, gradient là $\frac{2}{2}(1\cdot(-1)+2\cdot(-2))=-5$. Gradient âm nghĩa là nên tăng $w$; nghiệm đóng đúng là lớn hơn, $w^{*}=10/5=2$.
.origin MSE không phải một lựa chọn tùy hứng. Nếu giả định nhiễu trong nhãn tuân theo phân phối Gaussian, thì cực đại likelihood (MLE, bài F2) tương đương với cực tiểu tổng bình phương sai số.
[[/]]

:::slow Gradient bằng $-5$ nghĩa là gì?
Nhích $w$ từ $1$ lên $1{,}1$ rồi tính lại loss. Hai dự đoán thành $1{,}1$ và $2{,}2$, lệch $-0{,}9$ và $-1{,}8$, nên loss mới là $(0{,}81+3{,}24)/2=2{,}025$. Loss giảm $0{,}475$ khi $w$ tăng $0{,}1$, tức khoảng $-4{,}75$ cho mỗi đơn vị của $w$. Nhích càng nhỏ thì tỉ số ấy càng sát $-5$. Gradient là tỉ số đó: dấu âm báo rằng tăng $w$ thì loss giảm, độ lớn báo nó giảm nhanh cỡ nào.
:::

## N1.3 | Gradient descent: đi xuống dốc từng bước

Đã có công thức ra thẳng đáp án, sao còn phải mò từng bước? Vì công thức ấy có điều kiện. Ma trận $X^{\top}X$ chỉ có nghịch đảo khi $X$ có hạng cột đầy đủ, tức là không cột nào suy ra được từ các cột khác. Thiếu hạng thì nghiệm bình phương tối thiểu vẫn tồn tại, nhưng có thể có nhiều nghiệm. Phần mềm thực tế cũng tránh tính nghịch đảo mà dùng QR, SVD hoặc `lstsq` cho ổn định.

Gradient descent thì chỉ đòi hỏi tính được đạo hàm, nên dùng được cho cả những mô hình không có nghiệm đóng. Trở lại ví dụ hai điểm: đang ở $w=1$ với gradient $-5$, chọn learning rate $0{,}1$, ta bước tới $w=1-0{,}1\times(-5)=1{,}5$. Hai dự đoán giờ là $1{,}5$ và $3$, chỉ còn lệch $-0{,}5$ và $-1$, nên loss giảm từ $2{,}5$ xuống $0{,}625$. Lặp thêm vài bước, $w$ tiến dần về $2$.

Khi dữ liệu lớn, ta tính gradient trên một nhóm mẫu nhỏ gọi là mini-batch. Gradient khi đó hơi nhiễu nhưng rẻ hơn nhiều. Learning rate thì vẫn phải tự chọn. Trong hình dưới, hãy tìm giá trị làm đường đi bắt đầu lắc qua lắc lại.

[[12 viz]]
% id=optim
[[/]]

:::far Nghiệm đóng là một phép chiếu
B1.7 hỏi: trong các vector dạng $wa$, vector nào gần $b$ nhất? Coi $a$ là cột dữ liệu $(1,2)$ và $b$ là cột nhãn $(2,4)$ thì đó chính là bài hồi quy hai điểm của ta, và công thức $w=a^{\top}b/a^{\top}a$ ở B1.7 cho đúng $10/5=2$. Điều kiện gradient bằng 0, tức $X^{\top}(Xw-y)=0$, nói lại hình vẽ ở bài ấy bằng ký hiệu: phần còn sai vuông góc với mọi cột của $X$.
:::

## N1.4 | Hồi quy logistic: từ đường thẳng tới xác suất

Quay lại chuyện thư rác. Nhãn bây giờ chỉ là 0 hoặc 1, còn $Xw$ có thể ra $-7$ hay $35$. Ta cần một cách ép con số bất kỳ ấy thành xác suất nằm giữa 0 và 1. Hàm sigmoid làm đúng việc đó: $\sigma(0)=0{,}5$, còn $\sigma(2)\approx0{,}881$.

Loss cũng đổi theo: ta lấy trừ log của xác suất mà mô hình dành cho đáp án đúng. Nếu mô hình nói "$88{,}1\%$ là rác" và thư đúng là rác, loss là $-\log 0{,}881\approx0{,}127$. Nếu thư ấy thật ra không phải rác, mô hình chỉ dành $1-0{,}881=0{,}1192$ cho đáp án đúng, và loss nhảy lên $-\log 0{,}1192\approx2{,}127$. Càng tự tin mà sai thì càng bị phạt nặng.

Đây là độ bất ngờ $-\log p$ của F2.3. LLM cũng chấm token kế tiếp bằng đúng cách ấy, chỉ với số lớp bằng cỡ từ điển thay vì hai.

[[14 mathdeep]]
% công thức (giữ nguyên): p=\sigma(Xw)=\dfrac{1}{1+e^{-Xw}},\qquad \mathcal{L}=-\dfrac{1}{N}\sum_i\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big],\qquad \nabla_w\mathcal{L}=\dfrac{1}{N}X^{\top}(p-y)
.name Hồi quy logistic và gradient của binary cross-entropy
.read
- \sigma(\cdot) :: Hàm sigmoid, ép mọi số thực vào khoảng $(0,1)$. Ta đọc kết quả là xác suất thuộc lớp 1.
- \mathcal{L} :: Binary cross-entropy, cũng chính là negative log-likelihood của phân phối Bernoulli (bài F2). Mỗi mẫu chỉ dùng một trong hai số hạng, tùy nhãn là 1 hay 0.
- p-y :: Phần sai: xác suất dự đoán trừ nhãn 0 hoặc 1.
.whole Tính một tổ hợp tuyến tính, cho qua sigmoid để thành xác suất, rồi huấn luyện bằng cross-entropy.
.intuition Hãy so với gradient ở mục trước: vẫn là $X^{\top}(\text{dự đoán}-\text{nhãn})$, chỉ khác hệ số đứng ngoài. Có được sự gọn gàng ấy là vì đạo hàm của sigmoid triệt tiêu vừa khít với đạo hàm của log. Softmax đi cùng cross-entropy trong LLM cũng vậy: gradient theo logit là xác suất trừ đi vector one-hot của nhãn.
.origin Ranh giới quyết định là nơi $Xw=0$, tức một đường thẳng (hay siêu phẳng) trong không gian đặc trưng bạn đưa vào. Muốn ranh giới cong, bạn có thể tự tạo đặc trưng phi tuyến như $x^2$, hoặc để mạng nơ-ron tự học đặc trưng (bài N2).
[[/]]

## N1.5 | Đánh giá: accuracy chưa đủ

Một mô hình lọc thư đạt accuracy 99% nghe rất ổn, cho tới khi bạn biết 99% số thư vốn không phải rác. Một chương trình luôn trả lời "không rác" cũng được đúng 99%, mà chẳng chặn được lá nào. Vì vậy ta cần nhìn thêm vào từng loại lỗi:

- **Accuracy:** tỉ lệ dự đoán đúng trên tất cả các mẫu. Con số này dễ đánh lừa khi một lớp chiếm áp đảo.
- **Precision:** trong những thư bị mô hình gọi là rác, bao nhiêu phần trăm đúng là rác.
- **Recall:** trong những thư thật sự là rác, mô hình tìm ra được bao nhiêu phần trăm.
- **F1:** trung bình điều hòa của precision $P$ và recall $R$, tức $2PR/(P+R)$. Một trong hai thấp là F1 bị kéo xuống theo.

Ví dụ có 1.000 thư, trong đó 10 thư rác. Mô hình gọi 8 thư là rác và đúng 6. Precision là $6/8=0{,}75$, recall là $6/10=0{,}6$, và F1 là $2\times0{,}75\times0{,}6/(0{,}75+0{,}6)\approx0{,}667$. Trong khi đó mô hình chỉ sai 6 thư, gồm 2 thư chặn nhầm và 4 thư rác để lọt, nên accuracy là $99{,}4\%$, trông gần như hoàn hảo.

Còn một việc với dữ liệu đầu vào trước khi vào lab, vì nó quyết định gradient descent chạy nhanh hay chậm.

:::key Chuẩn hóa đặc trưng trước khi đi xuống dốc
Giả sử một đặc trưng tính bằng mét, từ 0 tới 2, còn một đặc trưng tính bằng đồng, từ 0 tới 100.000.000. Mặt loss khi ấy là một thung lũng rất hẹp và dài, và gradient descent phải đi zig-zag như trong hình ở N1.3. Đưa mỗi đặc trưng về trung bình 0, độ lệch chuẩn 1 làm thung lũng tròn lại, nên thuật toán hội tụ nhanh hơn nhiều. LayerNorm và RMSNorm trong mạng sâu (bài F5) có cùng tinh thần.
:::

[[18 gpulab]]
.goal Viết lại các công thức trong bài bằng tensor và chạy trên hàng triệu mẫu. Bạn sẽ so nghiệm đóng với gradient descent, dùng autograd để kiểm tra gradient logistic, rồi tự đếm precision và recall.
.expect Trọng số từ nghiệm đóng lệch so với trọng số thật cỡ $10^{-4}$. MSE của gradient descent giảm về khoảng $0{,}0100$. Màn hình in "autograd khop cong thuc: True". Trọng số logistic xấp xỉ $[3{,}01;\,-2{,}01;\,0{,}50]$, accuracy khoảng $0{,}86$, precision và recall khoảng $0{,}87$ tới $0{,}88$. Các con số này đã được kiểm tra bằng NumPy khi soạn bài.
.map
- N1.2 · Nghiệm đóng :: `torch.linalg.lstsq` giải thẳng bài toán bình phương tối thiểu với 2 triệu mẫu. Cột toàn số 1 trong `Xb` là mẹo để học luôn hệ số chặn $b$.
- N1.3 · Gradient descent :: Mỗi bước dùng đúng gradient $2X^{\top}(Xw-y)/N$. Nhãn được sinh với nhiễu có phương sai $0{,}01$, nên MSE tốt nhất tính trên toàn phân phối cũng là $0{,}01$. MSE trên một tập train hữu hạn có thể nhỉnh hơn hoặc thấp hơn mức này một chút.
- N1.4 · Logistic :: Trước tiên so gradient của autograd với công thức $X^{\top}(p-y)/N$. Khớp rồi thì vòng lặp dùng chính công thức đó để tìm lại trọng số thật $[3;\,-2;\,0{,}5]$.
- N1.5 · Đánh giá :: Đếm số ca bắt đúng, bắt nhầm và bỏ sót, rồi tính precision, recall, F1. Accuracy dừng quanh $0{,}86$ vì nhãn được bốc ngẫu nhiên theo xác suất: ngay cả mô hình hoàn hảo cũng không đoán trúng hết.
[[/]]

[[19 summary]]
.items
- Gặp hệ thống học máy nào, hãy tìm bốn thứ: dữ liệu, mô hình, loss và thuật toán tối ưu.
- Hồi quy tuyến tính có nghiệm đóng, và gradient descent đi từng bước cũng về đúng nghiệm ấy. MSE chính là MLE khi nhiễu là Gaussian.
- Gradient của hồi quy logistic là $X^{\top}(p-y)/N$, cùng dạng với softmax và cross-entropy trong LLM.
- Khi một lớp chiếm áp đảo, accuracy dễ đánh lừa, nên hãy xem thêm precision, recall và F1. Chuẩn hóa đặc trưng giúp gradient descent hội tụ nhanh hơn.
[[/]]

[[20 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N1.6 | Khi dữ liệu không có nhãn, hoặc có thứ tự thời gian

Hai mô hình vừa rồi đều cần nhãn. Khi bạn chỉ có một đống dữ liệu và câu hỏi "trong này có gì?", hãy mở ba bài sau: [CL1 K-means](lesson:cl-kmeans) chia dữ liệu thành cụm, [CL2 EM/GMM](lesson:cl-em) mô tả dữ liệu bằng một hỗn hợp phân phối, và [CL3 HMM](lesson:cl-hmm) suy ra những trạng thái ẩn nằm sau một chuỗi quan sát.

Mỗi phương pháp trả lời một câu hỏi khác nhau, nên cũng được chấm theo cách khác nhau. K-means cho bạn các cụm, nhưng nó không hề biết tên lớp thật. EM cho mỗi điểm một mức độ thuộc về từng thành phần, và mức độ ấy cũng chưa phải nhãn. HMM chỉ có ý nghĩa khi các bước thời gian thật sự phụ thuộc nhau, điều bạn phải kiểm tra trước.

Một bài tập đáng làm là lấy cùng một bộ dữ liệu rồi mô tả nó bằng hồi quy, bằng phân cụm và bằng hỗn hợp phân phối. Mỗi lần, hãy viết ra hàm mục tiêu trước rồi mới chọn thước đo. Bạn sẽ quen chọn mô hình theo giả định và việc cần làm, thay vì theo cái tên nghe quen.

## N1.7 | Từ xác suất dự đoán đến quyết định có chi phí

Mô hình bảo một lá thư có xác suất $0{,}7$ là rác. Chặn hay cho qua? Phản xạ thông thường là chặn, vì $0{,}7$ lớn hơn $0{,}5$. Khoan đã, mỗi kiểu sai đắt cỡ nào?

Giả sử chặn nhầm một thư thường gây thiệt hại 10 đơn vị, còn để lọt một thư rác chỉ thiệt 1 đơn vị. Nếu chặn, ta sai khi thư là thư thường, với xác suất $0{,}3$, nên chi phí kỳ vọng là $0{,}3\times10=3$. Nếu cho qua, chi phí kỳ vọng là $0{,}7\times1=0{,}7$. Cho qua rẻ hơn hẳn.

Ngưỡng nên dùng nằm ở chỗ hai chi phí bằng nhau. Gọi xác suất là rác là $p$: chặn tốn $(1-p)\times10$, cho qua tốn $p\times1$. Hai vế bằng nhau khi $10=11p$, tức $p=10/(10+1)\approx0{,}909$. Thư nào dưới mức ấy thì cho qua vẫn rẻ hơn.

Đổi ngưỡng không cần huấn luyện lại mô hình, nhưng precision và recall đổi theo. Hạ ngưỡng để bắt nhiều rác hơn thì recall tăng, còn accuracy có thể giảm vì nhiều thư thường bị chặn oan. Cách tính trên cũng chỉ đúng khi xác suất đáng tin, tính chất mà IT3 gọi là calibration: trong những thư mô hình nói $0{,}7$, phải có khoảng 70% là rác thật.

Có hai lỗi hay gặp ở bước này. Một là chọn ngưỡng bằng tập test; việc ấy phải làm trên validation, với chi phí lấy từ bài toán thật. Hai là quên rằng tỉ lệ rác ngoài đời có thể khác lúc huấn luyện, khiến một ngưỡng cố định cho kết quả khác hẳn dù thứ tự xếp hạng các thư vẫn tốt. Vì vậy hãy báo cáo cả ma trận nhầm lẫn và tỉ lệ lớp dương. [B3](lesson:b-general) hướng dẫn cách chia dữ liệu và báo cáo theo từng nhóm, còn [IT3](lesson:it-logloss) giải thích vì sao log-loss của mô hình xác suất và chất lượng của quyết định là hai chuyện khác nhau.

[[27 quiz]]
.qs
Q: Bạn mở mã nguồn một hệ thống học máy lạ. Bốn thành phần nào chắc chắn phải tìm thấy?
A) Tokenizer, embedding, attention và softmax
*B) Dữ liệu, mô hình, hàm mất mát và thuật toán tối ưu
C) Tập train, tập validation, tập test và bản triển khai
D) Đặc trưng, nhãn, ngưỡng và ma trận nhầm lẫn
>A) Đây là bên trong một mô hình ngôn ngữ. Bộ lọc thư rác bằng hồi quy logistic không có attention mà vẫn là học máy.
>C) Ba tập này là cách chia một thành phần, dữ liệu. Vẫn còn thiếu hàm có tham số, cách chấm điểm và cách sửa tham số.
>D) Mô hình học không nhãn thì không có nhãn, mô hình hồi quy thì không có ma trận nhầm lẫn. Danh sách này chỉ hợp với bài phân loại.
E: Từ hồi quy tuyến tính tới LLM đều cần nguồn để học, một hàm có tham số, một cách chấm điểm và một cách tự sửa. Cách chia ba tập chỉ là một phần của dữ liệu. Nhãn và ngưỡng thì có hệ thống dùng, có hệ thống không.
S: N1.1

Q: Hộp thư có 1.000 thư, trong đó 10 thư rác. Một chương trình trả lời "không rác" cho mọi thư. Accuracy, và recall tính cho lớp rác, là bao nhiêu?
A) Accuracy 99%, recall 99%
*B) Accuracy 99%, recall 0%
C) Accuracy 1%, recall 0%
D) Accuracy 99%, recall 100%
>A) Hai con số này chia cho hai mẫu số khác nhau. Recall chỉ nhìn 10 thư rác, và chương trình không bắt được lá nào trong số đó.
>C) 1% là tỉ lệ thư rác trong hộp. Chương trình trả lời đúng ở 990 thư thường, nên phần đúng của nó là 99%.
>D) Bạn đang tính recall cho lớp thư thường: 990 trên 990. Đề hỏi lớp rác, tức là bắt được mấy trong 10 lá.
E: Nó đúng ở 990 thư thường nên accuracy là 99%. Nó không bắt được thư nào trong 10 thư rác nên recall là $0/10$. Con số 100% là recall của lớp thư thường, không phải lớp bạn cần bắt.
S: N1.5

Q: Gradient của loss hồi quy logistic theo $w$ có dạng nào, với $p=\sigma(Xw)$?
*A) $X^{\top}(p-y)/N$
B) $2X^{\top}(Xw-y)/N$
C) $\sigma(Xw)-y$
D) $X^{\top}(y-p)/N$
>B) Công thức này của hồi quy tuyến tính với MSE. Nó so nhãn 0 hoặc 1 với điểm thô $Xw$, còn ở đây dự đoán đã qua sigmoid.
>C) Biểu thức này cho mỗi mẫu một con số, trong khi $w$ cần mỗi đặc trưng một con số. Còn thiếu bước nhân với $X^{\top}$ rồi chia cho $N$.
>D) Dấu bị ngược. Đây là hướng làm loss giảm, tức là bước đi của $w$. Gradient chỉ hướng làm loss tăng.
E: Lấy phần sai $p-y$ của từng mẫu, nhân với đặc trưng của mẫu đó rồi lấy trung bình. ‹B› là gradient của MSE trong hồi quy tuyến tính, còn ‹D› bị đảo dấu nên chỉ hướng làm loss giảm. ‹C› mới chỉ là phần sai, chưa cho biết phải chỉnh trọng số nào.
S: N1.4
[[/]]
