@lesson it-logloss | IT3 | Cross-Entropy Đúng Nghĩa: Proper Log-loss, Target Mass, BCE & Reduction
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Log-loss: chấm điểm một lời dự báo sao cho công bằng
@short
Log-loss, nhãn và gradient
@lede
Đài khí tượng nói "mai mưa 75%", rồi hôm sau trời nắng. Họ đoán sai chăng? Muốn chấm một lời dự báo bằng xác suất, ta cần một cách tính điểm khiến người dự báo không có lợi gì khi nói khác điều mình tin.
@studio
- Một bạn nói: "Log-loss là *proper* nên train xong là mô hình tự biết mình chắc tới đâu, accuracy cũng cao." Hãy chỉ ra log-loss thật sự hứa điều gì và không hứa điều gì.
- Với $p=(0{,}75;\,0{,}25)$ và $q=(0{,}5;\,0{,}5)$, tự tính cross-entropy, entropy và KL. Sau đó tính gradient theo logit cho nhãn có tổng bằng $1$, rồi cho trọng số $(2;\,0)$.
- Mở một đoạn mã huấn luyện có tính cross-entropy và trả lời: nhãn từ đâu ra, tổng có bằng $1$ không, có nhận gradient không, đầu vào là logit hay xác suất, vị trí nào bị che, và tổng được chia cho cái gì?
@body

[[0 meaning]]
.why Hầu hết các lỗi quanh cross-entropy không nằm ở công thức mà ở những thứ đi kèm: nhãn lấy từ đâu, tổng nhãn có bằng $1$ không, chia trung bình cho cái gì. Bài này giúp bạn hiểu vì sao log-loss là cách chấm hợp lý, rồi lần lượt kiểm tra từng chi tiết ấy.
.learn
- Tách loss thành phần không thể giảm và phần do mô hình sai.
- Giải thích vì sao log-loss khuyến khích nói đúng xác suất, còn một cách chấm khác thì không.
- Suy gradient theo logit khi tổng các nhãn không nhất thiết bằng $1$.
- Phân biệt "chọn một trong nhiều lớp" với "nhiều nhãn có/không", và đọc đúng quy ước của hàm loss trong thư viện.
.pre F2 và IT1 về entropy, cross-entropy và KL; IT2 về việc biết đầu vào giúp đoán nhãn. Sau này SF1 gặp lại gradient của loss này, KD1 gặp lại nhãn mềm.
.next IT4 bàn về những chỗ xác suất bằng $0$; IT9 về số học và API; SF3 về mẫu số khi gộp batch.
[[/]]

## IT3.1 | Thế nào là một cách chấm khiến người ta nói thật?

Trở lại đài khí tượng. Giả sử họ thật lòng tin xác suất mưa là $75\%$. Nếu cách chấm điểm thưởng cho ai nói "chắc chắn mưa", họ sẽ nói $100\%$ dù không tin vậy. Ta muốn điều ngược lại: điểm kỳ vọng tốt nhất đạt được khi báo đúng con số mình tin. Cách chấm có tính chất đó, và chỉ một đáp án duy nhất đạt điểm tốt nhất, gọi là *strictly proper*.

Log-loss là một cách chấm như vậy. Dự báo là phân phối $q$, kết quả thật là $y$, bạn nhận loss $-\log q_y$. Nếu kết quả đến từ phân phối $p$, loss trung bình về lâu dài là cross-entropy $H(p,q)=-\sum_i p_i\log q_i$. Báo đúng $p$ thì chỉ phải chịu $H(p,p)$, tức entropy của $p$. Phần chịu thêm vì báo $q$ là

$$H(p,q)-H(p,p)=D(p\Vert q)\ge0$$

và nó chỉ bằng $0$ khi $q=p$. Đây là đẳng thức ở F2, đọc lại từ phía người dự báo: nói lệch theo hướng nào cũng thiệt, và thiệt đúng bằng KL.

Để ý lời hứa này nói về **trung bình trên toàn bộ nguồn dữ liệu**. Trong tay ta chỉ có một tập hữu hạn, mô hình có thể không biểu diễn được $p$, và optimizer có thể dừng giữa chừng. Cho nên loss thấp trên tập huấn luyện chưa có nghĩa là mô hình báo đúng xác suất ở dữ liệu mới, hay ở từng nhóm người dùng nhỏ.

[[4 anim]]
% scene=codelen id=anim-it-logloss-1
.lens Hình dung cây mã được dựng theo một phân phối sai, rồi đem mã hóa dữ liệu thật: độ dài trung bình khi ấy chính là cross-entropy. Ở bản 3D, bạn kéo núm ở gốc cây để đổi dữ liệu thật trong khi cây đứng yên, và đọc phần bit trả thừa.
[[/]]

[[5 conceptlab]]
% model=information id=it-logloss-lab-1
.lens Giữ $p$ cố định rồi kéo $q$ tới sát $p$. Loss dừng lại ở con số nào, và vì sao không xuống tới $0$?
[[/]]

## IT3.2 | Loss bằng 0,56 là tốt hay tệ?

Câu trả lời tùy vào mức sàn. Lấy $p=(3/4;\,1/4)$ và mô hình $q=(1/2;\,1/2)$. Cross-entropy là $\ln2\approx0{,}693147$ nat. Entropy của $p$ là khoảng $0{,}562335$ nat. Hiệu của chúng, $0{,}130812$ nat, là KL, phần thua thiệt do mô hình đoán chưa đúng.

Nếu mô hình học hoàn hảo, $q=p$, loss vẫn là $0{,}562335$. Con số ấy là sự ngẫu nhiên có sẵn trong dữ liệu, không mô hình nào xóa được. Còn khi mỗi đầu vào chỉ đi với đúng một nhãn, viết dưới dạng one-hot, sàn mới là $0$, đạt tới khi mô hình cho nhãn đó xác suất $1$.

Vì mức sàn không phụ thuộc $q$, cross-entropy và KL cho cùng gradient theo mô hình. Nhưng câu này có một điều kiện dễ bị quên: nhãn $p$ phải **đứng yên**.

Thử một trường hợp cực đoan để thấy. Cho nhãn chính là đầu ra của mô hình, $p=q=p_\theta$, và quên `detach`, tức quên chặn không cho gradient chảy vào nhãn. KL giữa một phân phối và chính nó luôn bằng $0$, nên gradient bằng $0$. Còn cross-entropy bằng $H(p_\theta)$, thay đổi theo $\theta$, và giảm nó nghĩa là làm mô hình ngày càng chắc chắn, bất kể đúng sai. Hai loss tưởng là như nhau giờ dạy hai điều khác hẳn. Khi nhãn đến từ một mạng nào đó, hãy kiểm tra gradient có chạy ngược vào nhãn không.

## IT3.3 | Gradient của softmax, và cái bẫy "$q$ trừ nhãn"

Nhiều người thuộc lòng rằng gradient của cross-entropy theo logit là "dự đoán trừ nhãn". Công thức đầy đủ có thêm một chi tiết. Cho logit $z$, $q=\operatorname{softmax}(z)$, các trọng số nhãn $t_i$ cố định và $L=-\sum_i t_i\log q_i$.

Nâng $z_j$ lên một chút thì $\log q_j$ tăng với tốc độ $1-q_j$, còn log-xác suất của mỗi lớp khác giảm với tốc độ $q_j$, vì các lớp phải chia nhau một tổng bằng $1$. Nói gọn, mọi lớp đều bị trừ $q_j$, riêng lớp $j$ được cộng thêm $1$. Nhân với $-t_i$ rồi cộng qua mọi lớp:

$$\frac{\partial L}{\partial z_j}=\Big(\sum_i t_i\Big)q_j-t_j$$

Nếu tổng nhãn bằng $1$, ta được đúng $q_j-t_j$ quen thuộc. Với nhãn $(0{,}75;\,0{,}25)$ và $q=(0{,}5;\,0{,}5)$, gradient là $(-0{,}25;\,+0{,}25)$: logit đầu cần tăng, logit sau cần giảm.

Giờ cho $t=(2;\,0)$, chẳng hạn một mẫu được nhân trọng số $2$. Công thức cho $(2\cdot0{,}5-2;\;2\cdot0{,}5-0)=(-1;\,+1)$. Nếu dùng nhầm "dự đoán trừ nhãn", bạn được $(-1{,}5;\,+0{,}5)$. Tổng của nó khác $0$, và đó là dấu hiệu nhận ra lỗi: cộng cùng một số vào mọi logit không đổi softmax, nên gradient đúng luôn có tổng bằng $0$.

Loss với nhãn không chuẩn hóa vẫn dùng được, chỉ là nó không còn là cross-entropy giữa hai phân phối, và các đẳng thức với entropy không áp dụng nguyên xi. Hai tensor có cùng shape chưa nói gì về tổng nhãn hay cách chia trung bình. [BP2](lesson:bp-tensor) và [OP3](lesson:opt-training-step) lần theo những bước cộng và chia ấy.

:::far Khi trọng số của nhãn là reward
Cho mô hình tự bốc một token, chấm được reward $R$, rồi lấy $t$ bằng $R$ tại token ấy và $0$ ở mọi token khác. Công thức trên cho gradient $R\,q_j$, trừ thêm $R$ tại token đã bốc. Đó đúng là gradient REINFORCE của một mẫu, và [R3](lesson:rl-pg) vì thế nhìn policy gradient như SFT có trọng số. Hai bên chung phép tính, khác ở chỗ ai viết ra token và con số nhân đến từ đâu. Riêng $R$ thì được phép âm.
:::

## IT3.4 | Chọn một, hay chọn nhiều?

Một bức ảnh là mèo, chó *hoặc* chim: ba lớp loại trừ nhau. Một bài hát có thể vừa buồn, vừa chậm, vừa có piano: ba nhãn có thể cùng bật. Hai bài toán này cần hai loss khác nhau, dù cả hai đều mang chữ "cross-entropy".

Với bài toán chọn một, softmax cho các $q_i$ cộng lại bằng $1$, và loss là cross-entropy nhiều lớp. Với bài toán có/không, *binary cross-entropy* (BCE) chấm từng nhãn: $-p\log q-(1-p)\log(1-q)$. Khi chỉ có hai lớp, hai cách tương đương nếu ánh xạ xác suất cho đúng.

Khi có $K$ nhãn, dùng $K$ hàm sigmoid nghĩa là ta có $K$ câu hỏi có/không. Các xác suất không cần cộng lại bằng $1$, và nhiều nhãn có thể cùng bật. Cộng $K$ loss BCE còn ngầm giả định rằng, khi đã biết đầu vào, các nhãn độc lập với nhau. Nếu trong dữ liệu "buồn" và "chậm" hay đi đôi, giả định ấy bỏ qua mối liên hệ này.

Vì vậy đổi softmax sang sigmoid là đổi luôn câu hỏi mà mô hình phải trả lời.

## IT3.5 | Khi ta cố ý sửa nhãn

Đôi khi người ta không dùng nhãn nguyên gốc. *Label smoothing* trộn nhãn one-hot với một phân phối $u$, thường là phân phối đều: nhãn mới là $(1-\varepsilon)\,\text{onehot}+\varepsilon u$. Với $\varepsilon=0{,}1$ và năm lớp, lớp đúng nhận $0{,}92$, bốn lớp còn lại mỗi lớp $0{,}02$. Mô hình không còn được khuyến khích đẩy xác suất tới sát $1$.

Cách này có thể giúp huấn luyện, nhưng theo lập luận ở mục đầu, nghiệm tối ưu giờ là phân phối **đã trộn**. Mô hình học tốt sẽ báo $0{,}92$ cho một chuyện chắc chắn. Tăng trọng số cho lớp hiếm cũng vậy: mô hình học theo một phân phối đã bị bẻ đi, nên đừng đọc xác suất của nó như tần suất ngoài đời.

Nhân đây, ba phẩm chất sau hay bị gộp làm một. *Calibration*: trong những lần mô hình nói $80\%$, có đúng khoảng $80\%$ xảy ra không? *Khả năng phân biệt*: nó có cho trường hợp dương điểm cao hơn trường hợp âm không? *Accuracy*: lựa chọn cao nhất có đúng không? Một mô hình ngày nào cũng báo đúng tỉ lệ mưa trung bình cả năm thì khá calibrated theo nghĩa thô, mà chẳng giúp bạn quyết định mang ô. Log-loss trong điều kiện lý tưởng thúc đẩy cả bức tranh, nhưng dữ liệu đổi khác hay tối ưu dở dang vẫn làm hỏng từng phần. [RM3](lesson:rm-uncertainty) phân biệt calibration với xếp hạng trong mô hình reward.

## IT3.6 | Một cách chấm nghe hợp lý mà dạy nói dối

Log làm gì ở đây? Sao không thưởng thẳng $q_y$, tức xác suất đã gán cho kết quả thật, càng cao càng tốt? Nghe rất tự nhiên. Ta thử.

Sự thật là $p=(0{,}75;\,0{,}25)$. Người nói thật báo $q=p$ và nhận điểm kỳ vọng $0{,}75\cdot0{,}75+0{,}25\cdot0{,}25=0{,}625$. Người nói quá báo $q=(1;\,0)$ và nhận $0{,}75\cdot1+0{,}25\cdot0=0{,}75$. Nói quá được điểm cao hơn. Cách chấm này dạy mô hình dồn hết vào phương án hay gặp nhất, nên nó không proper. Với log-loss, người nói quá sẽ gặp mặt $-\log0$, vô hạn, ngay lần đầu kết quả hiếm xuất hiện.

Tiện thể ta xem dạng mà code hay dùng cho bài toán hai kết quả. Với logit $a$, $q=\sigma(a)$ và nhãn $y\in\{0,1\}$, BCE viết gọn được thành $\operatorname{softplus}(a)-ya$, trong đó $\operatorname{softplus}(a)=\log(1+e^a)$. Lý do là $-\log(1-q)=\operatorname{softplus}(a)$ và $-\log q=\operatorname{softplus}(a)-a$, nên nhãn $y$ chỉ quyết định có trừ $a$ hay không. Đạo hàm theo $a$ là $q-y$, còn với nhãn mềm $p$ cố định thì là $q-p$. Tính thẳng $\log(1+e^a)$ sẽ tràn số khi $a$ lớn, nên thư viện viết thành $\max(a,0)+\log(1+e^{-|a|})$. Đó vẫn là cùng một hàm, chỉ được tính theo cách an toàn hơn.

## IT3.7 | Những chi tiết nằm ngoài công thức

Bạn đã có công thức đúng, vậy mà loss vẫn có thể sai vì cách gọi hàm. `CrossEntropyLoss` của PyTorch 2.15 nhận **logit**, tự làm log-softmax bên trong một cách ổn định. Đưa vào xác suất đã qua softmax, bạn vô tình làm softmax hai lần, không có lỗi nào báo ra, và mô hình học theo một phân phối khác. Hàm cũng quy định trục nào là lớp, và nhãn là chỉ số lớp hay là xác suất. Nếu bạn đưa nhãn mềm có tổng khác $1$, nó không chuẩn hóa hộ.

Chi tiết thứ hai là phép chia trung bình. Một batch có câu $10$ token và câu $1.000$ token. Trung bình theo token để câu dài gần như quyết định tất cả. Trung bình theo câu cho hai câu tiếng nói ngang nhau. Trung bình có trọng số lớp lại là một lựa chọn thứ ba. Cả ba đều được gọi là "loss trung bình" trong log.

Chi tiết thứ ba là mặt nạ. Vị trí đệm phải bị loại ở phía nhãn. Điền nhãn toàn số $0$ rồi để nguyên thì chưa phải là loại bỏ, vì một dãy số $0$ không phải là phân phối nào cả. [SF3](lesson:sft-packing) và [IT9](lesson:it-measurement) nói tiếp về mẫu số và mặt nạ khi báo cáo số liệu.

Lab sau tính lại entropy, cross-entropy, KL và hai gradient bằng công thức, không cần thư viện học sâu nào.

[[24 code]]
.title IT3 · Cross-entropy và gradient, tính tay
.prompt Viết hàm tính cross-entropy và hàm tính gradient theo logit cho trọng số nhãn bất kỳ. Chạy với nhãn $(0{,}75;\,0{,}25)$ rồi với $(2;\,0)$, cùng dự đoán $(0{,}5;\,0{,}5)$. Trước khi chạy, ghi ra hai gradient bạn mong đợi và kiểm tra tổng của chúng.
.explain Cross-entropy, entropy và KL phải ra khoảng $0{,}6931$, $0{,}5623$ và $0{,}1308$ nat. Với trọng số $(2;\,0)$, lời giải in cả gradient đúng $(-1;\,1)$ lẫn kết quả sai $(-1{,}5;\,0{,}5)$ để bạn so. Gradient đúng luôn có tổng bằng $0$.
[[/]]

## IT3.8 | Một lần sai chắc nịch đắt hơn 99 lần đúng

Hai mô hình cùng trả lời $100$ câu và cùng đúng $99$ câu. Mô hình A tin $99\%$ ở các câu đúng, nhưng ở câu sai nó chỉ cho đáp án đúng xác suất $0{,}0001$. Mô hình B dè dặt hơn: $95\%$ ở các câu đúng và $5\%$ ở câu sai. Bạn đoán ai có log-loss thấp hơn?

Loss trung bình của A là $0{,}99\times0{,}01005+0{,}01\times9{,}210\approx0{,}102$. Của B là $0{,}99\times0{,}05129+0{,}01\times2{,}996\approx0{,}081$. A tự tin hơn ở cả $99$ câu mà vẫn thua. Riêng câu sai của A góp $0{,}092$, tức khoảng $90\%$ tổng loss.

Đừng rút ra rằng lúc nào cũng nên dè dặt. Log-loss chỉ đòi bạn nói đúng mức mình biết. Nếu A chỉ vấp một câu như thế trong một triệu câu, nó sẽ thắng B dễ dàng.

Khi so hai mô hình, hãy liệt kê mười câu góp nhiều loss nhất. Nếu mười câu ấy quyết định ai hơn ai, việc đầu tiên là kiểm tra nhãn của chúng, vì một nhãn gán sai cũng tạo ra đúng hiện tượng này.

[[29 summary]]
.items
- Log-loss khiến việc báo đúng xác suất mình tin là có lợi nhất về lâu dài. Nó không bảo đảm tập dữ liệu hữu hạn hay optimizer đưa bạn tới đó.
- Cross-entropy trừ KL bằng entropy của nhãn. Chỉ khi nhãn đứng yên, hai loss mới cho cùng gradient.
- Tổng của nhãn, kiểu bài toán chọn một hay chọn nhiều, trọng số lớp, mặt nạ và cách chia trung bình đều là một phần của loss.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Cho $p=(0{,}75;\,0{,}25)$ và $q=(0{,}5;\,0{,}5)$. Cross-entropy và entropy của $p$ lần lượt gần bằng bao nhiêu nat?
A) $0{,}5623$ và $0{,}6931$
B) $0{,}1308$ và $0$
*C) $0{,}6931$ và $0{,}5623$
D) $0$ và $0$
E: Cross-entropy là $\ln2$, entropy của $p$ khoảng $0{,}562335$. Chênh lệch $0{,}130812$ là KL, nên cross-entropy không thể nhỏ hơn entropy.

Q: Trọng số nhãn cố định $(2;\,0)$, softmax cho $q=(0{,}5;\,0{,}5)$. Gradient theo logit là gì?
A) $(-1{,}5;\,0{,}5)$
B) $(-0{,}5;\,0{,}5)$
C) $(0;\,0)$
*D) $(-1;\,1)$
E: Tổng nhãn là $2$ nên gradient là $2q-t$. Lấy $q-t$ cho $(-1{,}5;\,0{,}5)$, có tổng khác $0$, và softmax không bao giờ cho gradient như vậy.

Q: Bạn dùng chính đầu ra $p_\theta$ của mô hình làm nhãn mà quên `detach`. Cross-entropy và KL khi đó ra sao?
*A) Cross-entropy bằng $H(p_\theta)$ và đổi theo $\theta$, còn KL luôn bằng $0$
B) Cả hai luôn bằng $0$
C) Hai giá trị khác nhau nhưng gradient luôn giống nhau
D) Cả hai đều không tính được gradient
E: Hai loss chỉ cho cùng gradient khi nhãn đứng yên. Ở đây nhãn chạy theo mô hình, nên giảm cross-entropy là ép mô hình chắc chắn hơn.

Q: $K$ sigmoid với BCE có mô tả cùng bài toán với softmax $K$ lớp không?
A) Có, vì cả hai đều là cross-entropy
*B) Không, một bên là $K$ câu hỏi có/không, một bên là chọn đúng một lớp
C) Có, miễn là tensor nhãn cùng shape
D) Có, vì xác suất ở cả hai đều cộng lại bằng $1$
E: Với sigmoid, nhiều nhãn có thể cùng bằng $1$ và các xác suất không cần cộng lại bằng $1$. Với softmax thì có.

Q: Hai mô hình cùng đúng $99/100$ câu. Vì sao log-loss của A cao hơn?
A) Vì A tự tin hơn ở các câu đúng
B) Vì log-loss chỉ đếm số câu sai
*C) Vì một câu sai với xác suất $0{,}0001$ góp khoảng $90\%$ loss của A
D) Vì B có nhiều tham số hơn
E: Câu đó góp $0{,}01\times9{,}21\approx0{,}092$ trong tổng $0{,}102$. Tự tin ở câu đúng thật ra làm loss của A giảm.
[[/]]
