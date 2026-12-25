@lesson cl-em | CL2 | Biến ẩn, Gaussian Mixtures & EM: từ Bayes đến Lower Bound
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.formula.p.h3.p.p.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.p.quiz
@title
Biến ẩn và thuật toán EM: đoán nhóm, chỉnh mô hình, rồi đoán lại
@short
Biến ẩn, GMM và EM
@lede
Bạn có chiều cao của một nghìn người nhưng quên ghi họ là trẻ em hay người lớn. Biết ai thuộc nhóm nào thì tính trung bình từng nhóm rất dễ. Biết trung bình từng nhóm thì đoán ai thuộc nhóm nào cũng dễ. Còn khi chưa biết cả hai?
@studio
- Giải thích cho bạn bè vì sao logarit của một tổng làm bài toán khó lên, và bước E đang suy ra điều gì từ những tham số còn chưa chính xác.
- Tính lại bước M với bảng trách nhiệm cho sẵn trong bài. Vì sao không được ghép nó với ví dụ của bước E để gọi là một vòng EM?
- Dựng một trường hợp hỏng: hai thành phần khởi đầu giống hệt nhau, hoặc một thành phần co lại quanh đúng một điểm. Đề xuất cách xử lý và nói rõ nó làm thay đổi hàm mục tiêu hay thêm ràng buộc nào.
@body

[[0 meaning]]
.why Rất nhiều mô hình kể một câu chuyện có phần ta không nhìn thấy: nhóm của một điểm, trạng thái đằng sau một chuỗi, vector ẩn sinh ra một bức ảnh. EM là cách kinh điển để học khi thiếu phần đó, bằng cách luân phiên *đoán phần ẩn* và *chỉnh tham số*. Bài này chỉ ra vì sao cách làm ấy không làm mô hình tệ đi, và những lúc nó vẫn dẫn ta tới chỗ dở.
.learn
- Viết hàm hợp lý (likelihood) của Gaussian mixture và tính trách nhiệm của từng thành phần với từng điểm.
- Tính tay một bước E và một bước M, biết rõ lúc nào thứ gì đang được giữ cố định.
- Giải thích bằng cận dưới ELBO vì sao hàm hợp lý không giảm, và khi nào lời hứa ấy hết hiệu lực.
- Nhận ra phương sai co về 0, khởi tạo xấu và lỗi số do xác suất quá nhỏ.
.pre CL1 cho nhịp hai bước gán rồi dời tâm. F1 cho công thức Bayes, M1 và PB3 cho phân phối và mật độ Gaussian, F2 cho log-likelihood và KL, B7 cho phép đạo hàm ở bước M. IT6.5 đã suy ra ELBO, bài này đem nó ra dùng.
.next CL3 dùng EM khi các biến ẩn nối nhau theo thời gian. TK3 và MX1 dùng lại EM cho cách cắt từ và cho các expert. MR4 nhắc bạn rằng có hai bước luân phiên chưa chắc đã là EM.
[[/]]

## CL2.1 | Thêm một biến mà bài toán lại dễ hơn

Quay lại chuyện chiều cao. Nếu cố dùng một đường Gaussian duy nhất cho cả trẻ em lẫn người lớn, đỉnh của nó rơi vào khoảng giữa, nơi gần như chẳng có ai. **Gaussian mixture** kể một câu chuyện khác về cách dữ liệu ra đời: đầu tiên chọn một thành phần $z$ theo các tỉ trọng $\pi$, sau đó rút $x$ từ Gaussian của thành phần ấy. Ta chỉ được thấy $x$. Còn $z$ là **biến ẩn**: một phần của câu chuyện, không phải nhãn mà ai đó đưa cho bạn.

Tham số của mô hình gồm các tỉ trọng không âm có tổng bằng 1, các tâm và các phương sai dương. Mô hình này mô tả mật độ của dữ liệu, nên các thành phần không nhất thiết trùng với những nhóm có tên gọi ngoài đời. Cũng như ở K-means, đổi tên hai thành phần cho nhau thì mật độ không đổi, vì vậy đừng chấm kết quả bằng số thứ tự. Ta sẽ làm với một chiều để thấy rõ từng phép tính, nhiều chiều thì ý tưởng vẫn vậy.

[[4 anim]]
% scene=kmeans id=anim-cl-em-1
.lens Đây là K-means, người anh em của EM. Hãy xem nó gán hẳn mỗi điểm cho một tâm, rồi hình dung EM: mỗi điểm chia phần cho mọi cụm theo tỉ lệ khác nhau.
[[/]]

[[5 conceptlab]]
% model=em id=cl-em-lab-1
.lens Đổi vị trí của điểm và tỉ trọng của cụm 1. Có khi nào điểm nằm gần cụm này hơn mà vẫn nghiêng về cụm kia không?
[[/]]

## CL2.2 | Logarit mắc kẹt bên ngoài một tổng

Muốn học tham số, ta viết ra xác suất mô hình gán cho dữ liệu rồi tìm cách làm nó lớn nhất. Vì không biết điểm $x_i$ đến từ thành phần nào, ta cộng qua mọi khả năng: $\sum_k\pi_k\,\mathcal N(x_i;\mu_k,\sigma_k^2)$. Ở đây $\mathcal N(x;\mu,\sigma^2)$ là chiều cao tại $x$ của đường Gaussian có tâm $\mu$ và phương sai $\sigma^2$. Lấy log rồi cộng trên các điểm, ta được **log-likelihood**, thứ mà EM tìm cách tăng lên:

[[8 formula]]
% công thức (giữ nguyên): \ell(\theta)=\sum_i\log\sum_k\pi_k\,\mathcal N(x_i;\mu_k,\sigma_k^2)
.cap Tổng bên trong cộng qua các thành phần có thể đã sinh ra $x_i$. Tổng bên ngoài cộng qua các điểm dữ liệu.
[[/]]

Chỗ khó là logarit đứng *ngoài* một tổng, nên không tách được từng thành phần ra để giải riêng. Đẩy log vào trong thì ra một hàm khác, không phải bài toán ban đầu nữa. Nếu biết $z_i$ thì sao? Khi ấy mỗi điểm chỉ còn một số hạng, log của tỉ trọng cộng log mật độ của đúng thành phần đó, và nghiệm viết ra được ngay. EM tận dụng sự dễ dàng này mà không giả vờ rằng ta đã thấy $z$.

Một lưu ý khi đọc con số $\ell$. Mật độ liên tục có thể lớn hơn 1 và mang đơn vị nghịch đảo của $x$, nên $\ell$ có thể dương, và đổi mét sang centimet là $\ell$ đổi theo. Chỉ so $\ell$ giữa hai mô hình trên cùng dữ liệu và cùng đơn vị đo.

## CL2.3 | Bước E: đoán mỗi điểm thuộc về ai, bao nhiêu phần

Giả sử ta đang có một bộ tham số, có thể còn dở. Với bộ ấy, điểm $x_i$ đến từ thành phần $k$ với xác suất bao nhiêu? Đây đúng là câu hỏi của Bayes. Lấy tỉ trọng nhân mật độ của từng thành phần, rồi chia cho tổng. Kết quả $r_{ik}=P(z_i=k\mid x_i)$ được gọi là **trách nhiệm** của thành phần $k$ với điểm $i$:

[[12 formula]]
% công thức (giữ nguyên): r_{ik}=\frac{\pi_k\mathcal N(x_i;\mu_k,\sigma_k^2)}{\sum_j\pi_j\mathcal N(x_i;\mu_j,\sigma_j^2)}
.cap Tử số là phần của riêng thành phần $k$, mẫu số là phần của tất cả cộng lại. Với mỗi điểm, các trách nhiệm cộng lại bằng 1.
[[/]]

Tính thử với hai tâm $-1$ và $1$, phương sai đều bằng 1, tỉ trọng mỗi bên $\tfrac12$. Điểm $x=0$ cách đều hai tâm nên trách nhiệm là $(\tfrac12,\tfrac12)$. Điểm $x=1$ nằm ngay trên tâm phải và cách tâm trái 2 đơn vị. Mật độ Gaussian phương sai 1 tỉ lệ với $e^{-(x-\mu)^2/2}$, tức $e^0$ ở bên phải và $e^{-4/2}$ ở bên trái, nên tỉ số hai mật độ là $e^{4/2}=e^2$. Trách nhiệm của thành phần phải là $e^2/(1+e^2)\approx0{,}8808$. Đứng đúng tại tâm mà vẫn chưa phải 1! Mô hình đang nói: khoảng 12% khả năng điểm này đến từ thành phần kia. Nếu bạn gán cứng luôn cho bên phải thì đã chuyển sang một thuật toán khác.

Bước E không sửa tham số nào. Nó chỉ suy luận dưới mô hình hiện tại, và mô hình dở thì suy luận cũng dở. Con số $0{,}8808$ vì thế là niềm tin của mô hình, chưa phải tỉ lệ đúng ngoài đời.

:::far Trách nhiệm là một softmax
Con số ấy bạn đã gặp ở N1.4 dưới tên $\sigma(2)$. Không tình cờ: trách nhiệm luôn là softmax của log tỉ trọng cộng log mật độ, và với hai nhóm thì softmax rút về sigmoid. Thu hẹp hai nhóm thì điểm số bị phóng to. Với phương sai $0{,}25$, số mũ từ $2$ thành $4/(2\cdot0{,}25)=8$, trách nhiệm lên khoảng $0{,}9997$. Cho phương sai co về 0, ta được cách gán cứng của K-means, giống như hạ temperature về 0 (SD3) thì softmax chỉ còn chọn một token.
:::

## CL2.4 | Bước M: tính lại trung bình, có trọng số

Đã có trách nhiệm, giờ ta coi chúng là cố định và chỉnh tham số. Mỗi điểm đóng góp cho từng thành phần đúng theo phần trách nhiệm của nó. Đặt $N_k=\sum_ir_{ik}$, có thể hiểu là "số điểm" mà thành phần $k$ nhận được, thường là số lẻ. Khi ấy $\pi_k=N_k/N$, tâm mới là $\mu_k=\sum_ir_{ik}x_i/N_k$, và phương sai mới là trung bình có trọng số của bình phương độ lệch so với tâm **mới**. Nếu mọi trách nhiệm chỉ là 0 hoặc 1, $\mu_k$ chính là trung bình của nhóm, đúng bước dời tâm ở CL1. Dùng nhầm tâm cũ khi tính phương sai là lỗi rất hay gặp và kết quả không còn là bước M nữa. Trong nhiều chiều, bình phương được thay bằng tích ngoài để ra ma trận hiệp phương sai.

Ví dụ: hai điểm $x=(-1,1)$. Thành phần trái nhận trách nhiệm $0{,}8$ với điểm đầu và $0{,}2$ với điểm sau, thành phần phải thì ngược lại. Mỗi bên có $N_k=1$, nên tỉ trọng đều là $\tfrac12$. Tâm trái là $0{,}8\cdot(-1)+0{,}2\cdot1=-0{,}6$, tâm phải là $0{,}6$. Phương sai của thành phần trái là $0{,}8\cdot(-1+0{,}6)^2+0{,}2\cdot(1+0{,}6)^2=0{,}128+0{,}512=0{,}64$, và bên phải cũng vậy. Bảng trách nhiệm này là do ta đặt ra để luyện bước M. Nó không sinh ra từ bộ tham số ở ví dụ bước E, nên đừng ghép hai ví dụ lại thành một vòng EM.

## CL2.5 | Vì sao làm như vậy không bao giờ thụt lùi?

Ta luân phiên đoán rồi chỉnh, mỗi bên dựa vào kết quả chưa chính xác của bên kia. Lẽ ra phải sợ chúng kéo nhau đi lung tung chứ? Câu trả lời nằm ở một đẳng thức bạn đã gặp ở IT6.5. Từ quy tắc nhân, $p_\theta(x)=p_\theta(x,z)/p_\theta(z\mid x)$ với mọi $z$. Lấy một phân phối $q(z)$ bất kỳ trên biến ẩn (miễn nó chỉ đặt xác suất ở những nơi hậu nghiệm $p_\theta(z\mid x)$ cũng dương). Lấy log hai vế, thêm rồi bớt $\log q(z)$, và tính trung bình theo $q$. Log-likelihood tách thành hai phần:

[[19 formula]]
% công thức (giữ nguyên): \log p_\theta(x)=\mathbb E_q[\log p_\theta(x,z)-\log q(z)]+D_{KL}(q\|p_\theta(z\mid x))
.cap Số hạng đầu gọi là ELBO. Số hạng sau là KL, không bao giờ âm, nên ELBO luôn nằm dưới hoặc bằng log-likelihood.
[[/]]

Hãy hình dung ELBO là một cái sàn nằm dưới log-likelihood. Bước E chọn $q$ đúng bằng hậu nghiệm của tham số hiện tại, KL thành 0, sàn được nâng lên chạm vào log-likelihood. Bước M giữ $q$ và chỉnh $\theta$ để sàn cao hơn nữa. Log-likelihood mới không thể thấp hơn sàn mới, mà sàn mới không thấp hơn sàn cũ, và sàn cũ thì bằng log-likelihood cũ. Vậy qua mỗi vòng, log-likelihood **không giảm**.

:::slow Vì sao đoán đúng hậu nghiệm thì sàn chạm tới nơi?
Cho một điểm $x$ và hai nhóm, với $p(x,z{=}1)=0{,}3$ và $p(x,z{=}2)=0{,}1$. Vậy $p(x)=0{,}4$, và $\log0{,}4\approx-0{,}916$. Đoán $q$ chia đều: ELBO là $\tfrac12\log\tfrac{0{,}3}{0{,}5}+\tfrac12\log\tfrac{0{,}1}{0{,}5}\approx-1{,}060$, còn hở một khoảng. Đoán đúng hậu nghiệm $(0{,}75;\,0{,}25)$ thì hai tỉ số thành $0{,}3/0{,}75$ và $0{,}1/0{,}25$, đều bằng $0{,}4$. Lấy log rồi trung bình kiểu gì cũng ra $\log0{,}4$, nên khoảng hở biến mất.
:::

Từng mắt xích trong lập luận ấy đều cần thiết. Nếu $q$ chỉ là một xấp xỉ, như trong suy luận biến phân, sàn không chạm được vào log-likelihood. Nếu bước M chỉ là một bước gradient trên minibatch, sàn chưa chắc được nâng lên. Nếu bạn thêm prior hay một khoản phạt, thứ được bảo đảm không giảm là hàm mục tiêu mới, không còn là log-likelihood ban đầu. Gặp một thuật toán "giống EM", hãy dò xem mắt xích nào còn, mắt xích nào đã mất.

## CL2.6 | Hai cách EM dẫn ta tới chỗ dở

Không thụt lùi chưa có nghĩa là tới được đỉnh cao nhất. Log-likelihood của mixture không phải hàm lõm, nên hai chỗ khởi đầu có thể dẫn tới hai kết quả khác nhau. Có một trường hợp dễ thấy: cho hai thành phần khởi đầu giống hệt nhau. Bước E chia đều mọi điểm, bước M cho ra hai thành phần lại giống hệt nhau, và cứ thế mãi. Chúng cần một chút khác biệt ban đầu mới tách ra được.

Trường hợp thứ hai còn khó chịu hơn. Cho một thành phần đặt tâm đúng vào một điểm dữ liệu, rồi thu phương sai của nó về 0. Mật độ tại điểm ấy cao vô hạn, log-likelihood tăng vô hạn, trong khi mô hình chẳng hiểu thêm gì. Đó là chỗ hỏng của chính bài toán hợp lý cực đại khi phương sai được thả tự do. Lab chọn cách dừng và báo lỗi nếu phương sai không dương, thay vì lặng lẽ sửa.

Trong thực tế người ta đặt ràng buộc, thêm prior hoặc regularization, và nên nói rõ mình đã làm gì. Đặt sàn cho phương sai có thể hiểu như một ràng buộc của mô hình, nhưng cứ cắt đại con số sau bước M thì chưa chắc còn giữ được bảo đảm ở CL2.5. Khi chạy, hãy theo dõi $N_k$, phương sai nhỏ nhất và kết quả từ vài chỗ khởi đầu.

## CL2.7 | Khi mọi mật độ đều làm tròn về 0

Công thức trách nhiệm trông vô hại, nhưng thử một điểm nằm rất xa mọi tâm. Mọi mật độ đều nhỏ tới mức máy làm tròn thành 0, và bạn được $0/0$. Cách chữa là ở lại trong thang log càng lâu càng tốt: tính log của tỉ trọng nhân mật độ, trừ đi log-sum-exp theo từng hàng (log của mẫu số, tính sao cho khỏi tràn số như ở IT9), rồi mới lấy mũ. Tỉ lệ giữa các thành phần được giữ nguyên dù từng con số bé tới đâu.

Nên ghi hình dạng ra bên cạnh: bảng log là $N\times K$, mẫu số có $N$ phần tử, trách nhiệm là $N\times K$, còn $N_k$ có $K$ phần tử. Nếu lỡ cộng theo cột thay vì theo hàng, bảng kết quả vẫn đúng hình dạng mà sai ý nghĩa. Một ví dụ đối xứng có đáp án tay, như $x=0$ ở trên, bắt lỗi này rất nhanh.

Lab chỉ dùng một chiều, ít thành phần và toàn bộ dữ liệu mỗi vòng để bạn đọc được từng bước. Nó chưa trả lời câu hỏi nên dùng bao nhiêu thành phần. Muốn chọn, hãy so log-likelihood trên phần dữ liệu để riêng, cùng đơn vị đo. Nếu dùng các cụm cho một việc phía sau thì đo thẳng việc ấy. Cũng nên để mắt tới những thành phần có $N_k$ rất nhỏ. Chúng chưa hẳn đã sai, nhưng tâm và phương sai ước lượng từ vài điểm thì rất chông chênh.

## CL2.8 | EM nằm ở đâu giữa các thuật toán khác?

K-means gán cứng theo khoảng cách. Gaussian mixture gán mềm, có tính tới tỉ trọng và độ rộng của từng thành phần. Ở CL3, các biến ẩn nối nhau thành chuỗi, nên bước E không thể xét từng điểm riêng lẻ mà cần thuật toán forward–backward. Còn khi bạn thấy một hệ thống định tuyến teacher cũng có trọng số và cũng luân phiên hai bước, đừng vội gọi nó là EM. Nếu trọng số được học từ reward hay loss của student thì đó là chuyện khác. Muốn gọi là EM, phải chỉ ra được mô hình xác suất chung, biến ẩn, và cái sàn ở CL2.5.

Một bài tự giải để khép lại: trong ví dụ bước M, nếu ta cố tình giữ phương sai bằng 1 thay vì cập nhật thành $0{,}64$ thì đang làm gì? Đáp án: ta đang học một mô hình khác, Gaussian mixture với phương sai cố định, và bước E kế tiếp cũng phải dùng phương sai 1. Thử viết lại hàm mục tiêu và khoanh những tham số còn được phép thay đổi. Sau đó hãy dựng một trường hợp hỏng của riêng bạn, khởi đầu đối xứng hoặc một thành phần gần như không có điểm nào, đoán trước nó hỏng ra sao, và đề xuất cách chữa. Đừng âm thầm cộng một số $\varepsilon$ vào mọi công thức.

[[30 code]]
.title CL2 · Chạy EM trên bốn điểm
.prompt Dữ liệu là bốn điểm $-2,-1,1,2$, khởi đầu với hai tâm $-1$ và $1$, phương sai 1. Trước khi chạy, hãy đoán hai tâm và phương sai cuối cùng. Sau đó cho hai tâm khởi đầu bằng nhau và xem chuyện gì xảy ra.
.explain Sau 15 vòng, hai tâm dừng ở khoảng $-1{,}5$ và $1{,}5$, phương sai khoảng $0{,}25$, mỗi bên nhận một nửa dữ liệu. Log-likelihood đi từ $-7{,}158$ lên $-5{,}676$, tăng nhanh trong ba vòng đầu rồi gần như đứng yên, và không vòng nào giảm.
[[/]]

[[31 summary]]
.items
- Bước E giữ tham số và suy ra trách nhiệm bằng Bayes. Bước M giữ trách nhiệm và chỉnh tham số bằng trung bình có trọng số.
- Bước E đúng và bước M đúng thì log-likelihood không giảm. Điều đó chưa hứa hẹn nghiệm tốt nhất, và không tự áp dụng cho các phiên bản xấp xỉ.
- Phương sai có thể co về 0 và đẩy log-likelihood lên vô hạn. Hãy chữa bằng một ràng buộc hay prior được nói rõ.
- Tính trong thang log để tránh $0/0$ khi mọi mật độ đều quá nhỏ.
[[/]]

[[32 reflist]]
[[/]]

Muốn xem lại đẳng thức ở CL2.5, [IT6](lesson:it-variational) suy nó từ đầu với một ví dụ hữu hạn, rồi cho bạn thấy điều gì thay đổi khi $q$ bị giới hạn trong một họ phân phối đơn giản và cái sàn không còn chạm tới nơi. Còn bảng trách nhiệm sẽ trở lại hai lần nữa: ở [TK3](lesson:tk-unigram) biến ẩn là cách một câu được cắt thành mảnh, ở [MX1](lesson:moe-origins) biến ẩn là expert nào đã tạo ra đáp án.

[[34 quiz]]
.qs
Q: Hai thành phần Gaussian có tỉ trọng $\tfrac12$, tâm $-1$ và $1$, phương sai 1. Với $x=0$, trách nhiệm của chúng là gì?
A) $(1,0)$
B) $(0,1)$
*C) $(\tfrac12,\tfrac12)$
D) Không tính được vì thiếu nhãn
E: Điểm 0 cách đều hai tâm, tỉ trọng và phương sai lại như nhau, nên hai bên bằng nhau. Bước E sinh ra chính là để làm việc khi không có nhãn.

Q: Trong bước M, phương sai được tính quanh tâm nào?
*A) Tâm mới, vừa tính từ trung bình có trọng số
B) Luôn là 0
C) Tâm lúc khởi tạo
D) Không cần tâm nào
E: Bước M tìm tâm và phương sai tốt nhất cùng lúc khi trách nhiệm cố định, và nghiệm ấy dùng tâm mới. Dùng tâm cũ thì ra một phương sai khác.

Q: "EM đúng nghĩa không làm log-likelihood giảm" cho ta biết điều gì?
A) Thuật toán chắc chắn tìm được nghiệm tốt nhất
B) Mọi cách huấn luyện luân phiên hai bước đều có bảo đảm này
*C) Bảo đảm chỉ có khi bước E và bước M cùng phục vụ một hàm mục tiêu
D) Không cần theo dõi phương sai nữa
E: Lập luận cần sàn ELBO chạm vào log-likelihood rồi được nâng lên. Thay một bước bằng xấp xỉ hay thêm khoản phạt thì phải xem lại điều gì còn được bảo đảm.

Q: Một thành phần co phương sai gần về 0 quanh đúng một điểm, và log-likelihood tăng vọt. Đây là dấu hiệu gì?
A) Mô hình đã tìm ra một nhóm có thật
*B) Bài toán hợp lý cực đại bị hỏng khi phương sai thả tự do
C) Mã bị lỗi, vì mật độ không thể lớn hơn 1
D) Mô hình sẽ dự đoán rất tốt trên dữ liệu mới
E: Mật độ Gaussian không bị chặn trên: càng hẹp càng cao. Log-likelihood vì thế có thể tăng vô hạn mà mô hình chẳng học được gì thêm.
[[/]]
