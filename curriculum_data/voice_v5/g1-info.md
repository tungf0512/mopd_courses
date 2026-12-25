@lesson g1-info | F2 | MLE & Lý thuyết thông tin
@sig meaning.p.mathdeep.h3.p.mathdeep.anim.conceptlab.h3.p.viz.key.code.h3.p.p.h3.ul.h3.p.h3.mathdeep.p.h3.p.code.h3.p.reflist.h3.p.reflist.p.p.p.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.summary.quiz
@title
MLE và lý thuyết thông tin: loss của LLM từ đâu ra?
@short
MLE, entropy và KL
@lede
Tung một đồng xu mười lần, thấy bảy lần ngửa. Bạn đoán đồng xu ấy thiên lệch bao nhiêu? Câu trả lời đơn giản này, đi thêm vài bước, sẽ dẫn thẳng tới hàm loss dùng để huấn luyện mọi mô hình ngôn ngữ.
@studio
- Cùng một log-loss nhưng có thể hỏi ba câu khác nhau: khớp dữ liệu đang có, khớp nguồn sinh ra dữ liệu, và làm tốt nhất trong phạm vi mô hình biểu diễn được. Hãy giải thích ba câu ấy bằng một ví dụ của riêng bạn.
- Tự suy đạo hàm của NLL cho đồng xu có xác suất thật $0{,}7$ khi mô hình chỉ được chọn $q\le 0{,}6$. Vì sao nghiệm nằm ở biên, và điều gì phải đúng để phép tính này áp dụng được?
- Bạn có hai mô hình phân loại cùng độ chính xác. Hãy thiết kế một phép so bằng log-loss trên cùng nhãn và cùng mặt nạ, rồi ghi rõ phép so ấy chưa trả lời được điều gì.
@body

[[0 meaning]]
.why Cross-entropy là loss quen thuộc nhất khi huấn luyện mô hình ngôn ngữ, còn KL xuất hiện khắp nơi trong RLHF, distillation và khi so hai policy. Nếu chỉ thuộc công thức, bạn sẽ dễ đọc sai những con số ấy. Bài này xây chúng từ đầu: đo cái gì, đơn vị nào, và lấy trung bình theo phân phối nào.
.learn
- Giải thích được vì sao "lượng thông tin" là $-\log p$, và phân biệt đơn vị bit với nat.
- Tính tay entropy, cross-entropy, KL và kiểm tra đẳng thức $H(p,q)=H(p)+D_{KL}(p\Vert q)$.
- Suy ra MLE cho vài ví dụ đơn giản, từ đó thấy MSE và cross-entropy có chung một gốc.
- Chứng minh KL không âm, và biết code RL ước lượng KL từ mẫu ra sao.
- Phân biệt loss trên dữ liệu, loss trên nguồn sinh dữ liệu, và loss tốt nhất mà một họ mô hình đạt được.
.pre F1 về kỳ vọng và phân phối; đạo hàm cơ bản; hai tính chất của log là luôn tăng và biến tích thành tổng.
.next B4 dùng đúng loss này cho SFT, F8 đổi nó thành perplexity. Chương 3–4 và Chương 6 lấy KL làm loss khi học từ teacher. B6 cho thấy Bradley–Terry cũng là MLE, U7 dùng KL để dự đoán mức quên.
[[/]]

Quay lại đồng xu ở trên. Có vô số giá trị "xác suất ngửa" có thể sinh ra bảy lần ngửa trong mười lần tung, nhưng chúng không hợp lý ngang nhau. Một đồng xu với xác suất ngửa $0{,}01$ gần như không bao giờ cho kết quả ấy. Vậy ta chọn giá trị làm cho dữ liệu đã thấy **dễ xảy ra nhất**. Cách chọn này tên là *maximum likelihood estimation*, viết tắt MLE.

Xác suất của cả tập dữ liệu, coi như một hàm của tham số, gọi là *likelihood*. Nó là tích của rất nhiều số nhỏ, dễ bé tới mức máy làm tròn về $0$. Lấy log thì tích thành tổng, và vì $\log$ là hàm tăng nên tham số tốt nhất không thay đổi. Thêm một dấu trừ, bài toán "tìm lớn nhất" thành "tìm nhỏ nhất". Ta có *negative log-likelihood* (NLL), chính là loss mà mô hình ngôn ngữ được huấn luyện để giảm.

[[2 mathdeep]]
.name Từ likelihood tới cross-entropy
.read
- \log p_\theta(y_i\mid x_i) :: Log của xác suất mà mô hình gán cho nhãn đúng $y_i$ khi thấy đầu vào $x_i$.
- -\tfrac{1}{N}\sum_i \log p_\theta :: NLL trung bình trên $N$ mẫu, cũng là cross-entropy giữa nhãn quan sát được và phân phối mô hình dự đoán.
.whole Tìm tham số làm dữ liệu dễ xảy ra nhất cũng là tìm tham số có NLL trung bình nhỏ nhất. Hai việc cho cùng một nghiệm khi trọng số của các mẫu giữ nguyên.
.intuition Nhãn chỉ có hai giá trị thì NLL rút gọn thành **binary cross-entropy**. Nhãn có nhiều lớp và mô hình dùng softmax thì nó thành **softmax cross-entropy**.
.origin Nếu các mẫu độc lập, likelihood của tập dữ liệu là tích các likelihood. Với một chuỗi token, ta dùng quy tắc nhân xác suất có điều kiện nên không cần giả định các token độc lập. Trọng số, mặt nạ và cách lấy trung bình quyết định bạn đang tối ưu đúng mục tiêu nào; IT3 và IT8 tách từng trường hợp.
[[/]]

## F2.1 | Ba đại lượng: entropy, cross-entropy và KL

Cái tên "cross-entropy" vừa xuất hiện mà chưa được giải thích. Lấy một ví dụ có ba kết quả: phân phối thật là $p=(0{,}7;\,0{,}2;\,0{,}1)$, còn mô hình tin là $q=(0{,}5;\,0{,}3;\,0{,}2)$.

Ta sẽ gọi $-\log$ của xác suất là *độ bất ngờ*: chuyện càng hiếm thì khi xảy ra càng bất ngờ. Từ đó có ba câu hỏi, mỗi câu cho một đại lượng.

- Nếu tôi biết đúng $p$, trung bình tôi bất ngờ bao nhiêu? Đó là **entropy** $H(p)=-\sum_i p_i\log p_i$. Ở đây $H(p)\approx0{,}8018$ nat.
- Nếu tôi tin vào $q$ trong khi sự thật là $p$, trung bình tôi bất ngờ bao nhiêu? Đó là **cross-entropy** $H(p,q)=-\sum_i p_i\log q_i$. Ở đây nó bằng khoảng $0{,}8869$ nat.
- Phần bất ngờ thừa ra vì tin sai là bao nhiêu? Đó là **KL**, $D_{KL}(p\Vert q)=\sum_i p_i\log\frac{p_i}{q_i}$, bằng khoảng $0{,}0851$ nat.

Bạn thử trừ hai số đầu: $0{,}8869-0{,}8018=0{,}0851$, đúng bằng KL. Trùng khớp này luôn xảy ra, với mọi $p$ và $q$.

:::slow Sao lại trung bình theo $p$ mà bất ngờ theo $q$?
Bốn ngày thì ba nắng, một mưa, còn bạn đinh ninh là $50/50$. Sự thật quyết định mỗi loại ngày tới mấy lần. Niềm tin của bạn quyết định mỗi lần bất ngờ bao nhiêu: ngày nào cũng $-\log_2\tfrac12=1$ (log cơ số $2$, đơn vị là bit). Nếu biết đúng tỉ lệ, ngày nắng chỉ còn $0{,}415$ bit, ngày mưa lên $2$ bit, trung bình $(3\times0{,}415+2)/4\approx0{,}811$. Phần hơn, $1-0{,}811=0{,}189$ bit, là KL.
:::

[[5 mathdeep]]
.name Cross-entropy tách làm hai phần
.read
- H(p) :: Entropy của phân phối đích. Khi đích cố định, số này không đổi dù mô hình thay đổi thế nào.
- D_{KL}(p\Vert q)\ge 0 :: Phần thừa ra do $q$ lệch khỏi $p$. Nó không bao giờ âm và chỉ bằng $0$ khi $p=q$.
.whole Loss bằng phần bất định có sẵn của dữ liệu cộng với phần sai của mô hình. Nếu đích cố định, giảm cross-entropy và giảm KL kéo mô hình theo cùng một gradient, dù hai con số khác nhau.
.intuition Hai bài toán có $H(p)$ khác nhau thì cross-entropy của chúng cũng khác nhau, kể cả khi mô hình đều khớp hoàn hảo. Vì vậy cross-entropy cao hơn chưa chắc là khớp kém hơn.
.origin Viết $\log\tfrac{p}{q}=\log p-\log q$ trong công thức KL, nhân với $p$ rồi cộng lại, bạn sẽ thu được đẳng thức này.
[[/]]

Có vài điều kiện đi kèm. Hai phân phối phải nói về cùng một tập kết quả, mỗi phân phối có tổng bằng $1$, và dùng cùng một cơ số log. Kết quả nào có $p_i=0$ thì đóng góp $0$. Ngược lại, nếu $p_i>0$ mà $q_i=0$, tức mô hình khẳng định "không thể xảy ra" với một chuyện có xảy ra, thì cross-entropy và KL đều vô hạn.

Entropy còn có một cách đọc quen thuộc là độ dài mã trung bình tốt nhất. Hãy hiểu đó là chi phí lý tưởng, vì kích thước một file nén thật còn chịu làm tròn và phần đầu file.

[[6 anim]]
% scene=codelen id=anim-g1-info-1
.lens Dựng cây mã cho bốn từ và để ý từ hay gặp nhận mã ngắn. Độ dài trung bình không thể thấp hơn entropy.
[[/]]

[[7 conceptlab]]
% model=information id=g1-info-lab-1
.lens Giữ $p$ đứng yên rồi kéo $q$. Phần nào của loss không nhúc nhích, phần nào tăng khi $q$ rời xa $p$?
[[/]]

## F2.2 | Đổi chiều KL thì được một mô hình khác

Trong ví dụ trên, $p$ đứng trước và $q$ đứng sau. Đổi chỗ chúng thì con số nói chung cũng đổi, $D_{KL}(p\Vert q)\ne D_{KL}(q\Vert p)$, vì phân phối đứng trước là phân phối được dùng để lấy trung bình.

Khác biệt lộ rõ nhất khi mô hình quá đơn giản so với đích. Giả sử đích $p$ có hai quả đồi tách biệt, còn $q$ chỉ được phép là một quả đồi. Nó phải chọn: trải rộng ra để phủ cả hai, hay ôm gọn một quả? Bấm thử trong hình dưới để xem mỗi chiều KL chọn cách nào.

[[10 viz]]
% id=klmode
[[/]]

:::key Phủ hết các đỉnh hay chọn một đỉnh?
Gọi $p$ là đích và $q$ là student. **Forward KL** $D_{KL}(p\Vert q)$ phạt nặng khi student bỏ sót chỗ mà $p$ có xác suất. **Reverse KL** $D_{KL}(q\Vert p)$ phạt nặng khi student đặt xác suất vào chỗ mà $p$ gần như bằng $0$.

Từ đó có hai biệt danh *mode-covering* (phủ các đỉnh) và *mode-seeking* (tìm một đỉnh). Chúng mô tả đúng khi $q$ bị giới hạn khả năng biểu diễn. Nếu $q$ đủ linh hoạt để bằng đúng $p$ và được tối ưu tới nơi, cả hai chiều đều về $0$ và sự khác biệt ấy biến mất. IT4 và IT5 bàn kỹ hơn.
:::

[[12 code]]
.title Viết entropy, cross-entropy và KL từ định nghĩa
.prompt Viết ba hàm `H`, `CE`, `KL` dùng log tự nhiên cho các phân phối hữu hạn. Hàm phải từ chối đầu vào có số âm hoặc tổng khác $1$, bỏ qua kết quả có $p_i=0$, và trả về vô hạn khi $q_i=0$ ở nơi $p_i>0$. Thử với $p=(0{,}7;\,0{,}2;\,0{,}1)$ và $q=(0{,}5;\,0{,}3;\,0{,}2)$ rồi so với các số trong bài.
.explain Để ý hai lựa chọn trong lời giải. Nó báo lỗi thay vì lặng lẽ chuẩn hóa hộ bạn, và nó trả về vô hạn thay vì cộng một số $\varepsilon$ nhỏ vào mẫu số. Cộng $\varepsilon$ cho ra một con số hữu hạn, nhưng đó là KL của một phân phối khác. Dòng in cuối cho thấy đổi chiều có thể biến một số hữu hạn thành vô hạn.
[[/]]

## F2.3 | Vì sao thông tin lại là $-\log p$?

Nãy giờ ta dùng $-\log p$ làm độ bất ngờ mà chưa hỏi vì sao không phải $1-p$ hay $1/p$. Hãy nghĩ tới hai chuyện không liên quan gì tới nhau, chẳng hạn hôm nay trời mưa và đội bóng bạn thích thắng. Nếu cả hai cùng xảy ra, ta muốn tổng độ bất ngờ là hai độ bất ngờ cộng lại. Nhưng xác suất của hai sự kiện độc lập thì **nhân** với nhau. Hàm biến tích thành tổng, nếu ta đòi thêm nó thay đổi liên tục, chỉ có thể là logarit. Dấu trừ để chuyện hiếm có giá trị lớn.

Cơ số của log chỉ quyết định đơn vị. Dùng $\log_2$ ta có *bit*, dùng log tự nhiên ta có *nat*. Tung đồng xu cân đối cho đúng $1$ bit. Một kết quả có xác suất $1/8$ mang $3$ bit, như thể phải trả lời ba câu hỏi có/không để đoán ra nó. Hình ảnh ấy đúng về mặt trung bình lý tưởng; một bộ mã thật với độ dài nguyên có thể lệch đi, và [IT1](lesson:it-coding) dựng hẳn một bộ mã ba ký hiệu để bạn thấy.

## F2.4 | Tính tay vài entropy cho quen

Một công thức chỉ trở nên quen khi ta đã thay số vào nó vài lần. Bốn trường hợp sau đi từ bất định nhất tới chắc chắn hoàn toàn:

- **Đồng xu cân đối:** $H=1$ bit. Với một biến hai giá trị, không thể bất định hơn.
- **Đồng xu lệch $0{,}9$ và $0{,}1$:** $H=-0{,}9\log_2 0{,}9-0{,}1\log_2 0{,}1\approx0{,}137+0{,}332=0{,}469$ bit. Bạn cứ đoán mặt hay gặp là gần như đúng, nên mỗi lần tung cho ít thông tin.
- **Phân phối đều trên $V$ khả năng:** $H=\log_2 V$. Từ điển có 150.000 token thì entropy tối đa khoảng $17{,}2$ bit. Một LLM đã huấn luyện thường thấp hơn nhiều ở phần lớn vị trí, chỉ tăng lên ở những "ngã rẽ" của câu (Bài A3).
- **Phân phối one-hot,** tức một kết quả chiếm trọn xác suất: $H=0$. Đây là trạng thái mà hiện tượng "sụp đổ entropy" (Bài U4) đẩy policy tới.

## F2.5 | Từ đồng xu tới MSE: cùng một ý tưởng

Trở lại câu hỏi đầu bài. Đồng xu có xác suất ngửa $\theta$, các lần tung độc lập, bảy ngửa ba sấp. Mỗi lần ngửa góp một thừa số $\theta$, mỗi lần sấp góp $1-\theta$, nên likelihood là $\theta^7(1-\theta)^3$ và NLL là $-7\ln\theta-3\ln(1-\theta)$. Đạo hàm bằng $0$ khi $\frac{7}{\theta}=\frac{3}{1-\theta}$, tức $7-7\theta=3\theta$, suy ra $\theta=0{,}7$. MLE đúng bằng tần suất ta đã thấy.

Đổi sang bài toán hồi quy. Giả sử nhãn bằng giá trị dự đoán cộng nhiễu Gauss độc lập, có phương sai $\sigma^2$ cố định. Mật độ Gauss tỉ lệ với $e^{-(\text{sai số})^2/(2\sigma^2)}$. Lấy $-\log$ thì phép mũ biến mất, nên NLL bằng $\frac{1}{2\sigma^2}\sum_i(\text{sai số}_i)^2$ cộng một hằng số. Tối ưu nó cho cùng nghiệm với MSE. Như vậy khi dùng MSE, bạn đang ngầm giả định nhiễu Gauss với độ lớn như nhau ở mọi mẫu. Nếu phương sai cũng được học, hoặc thay đổi theo từng mẫu, loss sẽ có thêm số hạng $\log\sigma^2$ và trọng số riêng, và không còn là MSE đơn thuần.

Với nhãn nhiều lớp, cùng cách làm đó cho cross-entropy. Ba loss trông khác nhau hóa ra chỉ khác ở giả định về cách dữ liệu được sinh ra.

## F2.6 | Vì sao KL không bao giờ âm?

Trong bảng số ở mục F2.1, từng số hạng của KL có cả dương lẫn âm: kết quả đầu cho $0{,}7\ln\frac{0{,}7}{0{,}5}>0$, hai kết quả sau cho số âm vì $q$ lớn hơn $p$. Vậy điều gì bảo đảm tổng của chúng không bao giờ xuống dưới $0$? Câu trả lời nằm ở hình dạng cong của hàm log.

[[21 mathdeep]]
.name Bất đẳng thức Gibbs
.read
- S :: Tập các kết quả mà $p$ gán xác suất dương. Nếu $q_i=0$ ở đâu đó trong $S$ thì KL đã vô hạn, ta xét riêng.
- \leq\log\sum_{i\in S}q_i :: Bất đẳng thức Jensen: với hàm lõm như log, trung bình của log không vượt quá log của trung bình. Ở đây trung bình lấy theo $p$.
- \sum_{i\in S}q_i\leq1 :: $q$ có thể đặt một phần xác suất ra ngoài $S$, nên tổng này có thể nhỏ hơn $1$. Đừng vội viết dấu bằng.
.whole Trừ KL luôn nhỏ hơn hoặc bằng $0$, nên KL luôn lớn hơn hoặc bằng $0$. Dấu bằng cần tỉ số $q_i/p_i$ không đổi trên $S$ và $q$ không đặt gì ngoài $S$, nghĩa là $p=q$.
.intuition Điều được bảo đảm là **tổng**. Một token riêng lẻ vẫn có thể có log-tỉ số âm, nên thấy vài giá trị âm trong log huấn luyện chưa phải là lỗi. IT4 có ví dụ cụ thể.
.origin Dựa trên bất đẳng thức của Jensen (1906) và mang tên Gibbs. Cách trình bày trong lý thuyết thông tin có đầy đủ trong sách của Cover & Thomas, *Elements of Information Theory*.
[[/]]

Không âm, bằng $0$ khi hai phân phối trùng nhau: nghe rất giống một khoảng cách. Nhưng KL không đối xứng và cũng không thỏa bất đẳng thức tam giác, nên về mặt toán nó **không phải khoảng cách**. Khi ai đó nói "hai mô hình cách nhau KL $=0{,}1$", hãy hỏi lại ngay: chiều nào?

## F2.7 | Code RL ước lượng KL bằng cách nào?

Muốn tính KL đúng theo định nghĩa, bạn phải cộng qua toàn bộ từ điển ở mọi vị trí. Code RL thường chỉ giữ log-xác suất của token đã được lấy mẫu, nên phải ước lượng.

Cố định một phần tiền tố. Policy đang chạy là $p$, mô hình tham chiếu (bản gốc dùng làm mốc) là $q$, và token được lấy mẫu từ $p$. Đặt $\ell=\log p-\log q$ tại token đó. Có ba công thức hay gặp:

- $k_1=\ell$. Trung bình theo $p$ đúng bằng KL, vì đó chính là định nghĩa. Nhưng từng mẫu có thể âm.
- $k_2=\ell^2/2$. Đây là xấp xỉ, chỉ tốt khi hai phân phối ở gần nhau.
- $k_3=e^{-\ell}-1+\ell$. Để ý $e^{-\ell}=q/p$, và trung bình của $q/p$ theo $p$ bằng $1$ khi hai phân phối dương ở cùng các token. Vậy ta chỉ cộng thêm một lượng có trung bình bằng $0$, đổi lại từng mẫu không bao giờ âm, vì $e^x\ge1+x$ với mọi $x$ (ở đây $x=-\ell$).

Thêm một số hạng đã biết trung bình để sửa từng mẫu mà giữ nguyên kỳ vọng, đó vẫn là ý của control variate ở [MC1](lesson:mc-design), với $C=q/p$ và $\mu_C=1$.

Thay số để thấy: policy $\pi=(0{,}40;\,0{,}30;\,0{,}20;\,0{,}10)$ giữ vai $p$, còn tham chiếu $(0{,}35;\,0{,}30;\,0{,}25;\,0{,}10)$ giữ vai $q$. Gặp token thứ ba, $q/p=1{,}25$, nên $k_1=-\ln1{,}25\approx-0{,}223$, một số âm, còn $k_3\approx0{,}25-0{,}223=0{,}027$. Lấy trung bình theo $\pi$, cả hai đều cho đúng KL, khoảng $0{,}0088$.

Hai lưu ý trước khi mang về dùng. Nếu $q$ đặt xác suất vào token mà $p$ không bao giờ sinh ra, trung bình của $q/p$ nhỏ hơn $1$ và $k_3$ bị lệch. Và một công thức cho đúng **giá trị** KL chưa chắc cho đúng **gradient** khi bạn gọi backward thẳng qua nó. PG4 xử lý chuyện gradient, còn [IT9](lesson:it-measurement) bàn về sai số và cách gọi API.

[[25 code]]
.title Kiểm tra đẳng thức entropy và các cách ước lượng KL
.prompt (1) Lấy hai phân phối ngẫu nhiên, kiểm tra $H(p,q)=H(p)+D_{KL}(p\Vert q)$ rồi so $D_{KL}(p\Vert q)$ với chiều ngược lại.

(2) Lấy mẫu từ một policy $\pi$ và ước lượng $D_{KL}(\pi\Vert\pi_{\text{ref}})$ bằng $k_1$ và $k_3$. So trung bình, độ lệch chuẩn và dấu của từng mẫu. Trước khi chạy, hãy đoán xem công thức nào có mẫu âm.
.explain Trung bình của $k_1$ và $k_3$ đều phải tới gần KL thật, còn chênh lệch nhỏ là do số mẫu có hạn. Chỉ $k_1$ có giá trị âm. Ở cặp phân phối này bạn cũng thấy được độ lệch chuẩn của hai công thức, nhưng đừng rút ra rằng thứ tự ấy đúng cho mọi cặp phân phối.
[[/]]

## F2.8 | Đọc con số loss của một LLM

Mô hình gán xác suất $0{,}25$ cho token đúng. NLL ở vị trí đó là $-\ln 0{,}25\approx1{,}386$ nat. Nếu loss trung bình của cả đoạn cũng bằng $1{,}386$ thì *perplexity* là $e^{1{,}386}\approx4$: mô hình phân vân như thể mỗi bước có bốn lựa chọn ngang nhau.

Vậy loss bao nhiêu là tốt? Bạn có thể nghe nói khoảng $1{,}5$–$2{,}5$, nhưng không có khoảng nào đúng chung cho mọi tokenizer và mọi loại văn bản. Trên tập huấn luyện hữu hạn, mô hình có thể học thuộc và đưa loss về gần $0$. Trên dữ liệu mới thì có một mức sàn: bản thân ngôn ngữ có nhiều cách viết tiếp hợp lý, nên loss tốt nhất cũng không thấp hơn entropy có điều kiện của nguồn dữ liệu.

:::far Một loss, ba chương
Trong SFT, nhãn ở mỗi vị trí là đúng một token, entropy của nhãn bằng $0$, nên loss vừa là cross-entropy vừa là KL. Distillation thay nhãn ấy bằng cả phân phối của teacher ([KD1](lesson:kd-distributions)). Entropy của nhãn khi đó khác $0$, và hai con số tách nhau. Reward model ở [HF2](lesson:hf-reward) chỉ có hai kết quả, câu này thắng hay câu kia thắng, và vẫn học bằng cross-entropy. Thứ đổi từ chương này sang chương kia là nguồn của nhãn.
:::

[[28 reflist]]
[[/]]

## F2.9 | Xem thêm video của Nathan Lambert

Các video dưới đây hợp để ôn lại bằng một giọng giảng khác. Hãy thử tự trả lời câu hỏi đi kèm trước khi bấm xem, rồi đối chiếu với công thức trong bài.

[[31 reflist]]
[[/]]

**Xem để:** ôn cross-entropy và KL trước khi đọc các loss phức tạp hơn. **Tự hỏi:** KL có đối xứng không, và có thỏa bất đẳng thức tam giác không?

Khi nghe từ "distance" trong video, bạn nhớ rằng KL không phải khoảng cách theo nghĩa toán học. Chính tác giả đã đính chính điều này trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Mỗi ý trong bài này được đào sâu ở một bài khác, bạn ghé khi cần:

- Về thông tin và KL: [IT1](lesson:it-coding) về mã hóa, [IT2](lesson:it-dependence) về nhiều biến và thông tin tương hỗ, [IT3](lesson:it-logloss) về log-loss và nhãn, rồi [IT4](lesson:it-relative-entropy), [IT5](lesson:it-divergences), [IT6](lesson:it-variational) đi từ KL sang các divergence khác và cận biến phân. [IT7](lesson:it-continuous) mở rộng sang biến liên tục, [IT8](lesson:it-sequences) sang chuỗi token.
- Về gradient: [PG4](lesson:pg-kl-gradients) nêu điều kiện lấy mẫu của $k_1$, $k_2$, $k_3$ và chỉ ra vì sao ước lượng đúng giá trị KL chưa bảo đảm backward ra đúng gradient.
- Về xác suất: [PB1](lesson:pb-events) phân biệt likelihood với posterior, [PB3](lesson:pb-density) cho thấy entropy của biến liên tục đổi theo đơn vị đo còn KL thì không.
- Về token và embedding: [TK3](lesson:tk-unigram) phân biệt xác suất của một cách tách token với xác suất của cả đoạn văn; [EM2](lesson:em-objectives) giải thích vì sao điểm phân biệt dữ liệu với nhiễu khác xác suất softmax.

## F2.10 | Ba lần ngửa liên tiếp, và cái bẫy của MLE

Tung đồng xu ba lần, cả ba đều ngửa. MLE trả lời $\theta=1$: đồng xu này luôn ngửa. Bạn có dám cược như vậy không? Nếu dùng $\theta=1$ để dự đoán lần sau, mô hình gán xác suất $0$ cho mặt sấp. Chỉ một lần sấp xuất hiện là log-loss vô hạn.

Có một cách thận trọng hơn. Trước khi nhìn dữ liệu, coi mọi giá trị $\theta$ hợp lý như nhau, tức prior $\text{Beta}(1,1)$. Sau ba lần ngửa, niềm tin trở thành posterior $\text{Beta}(4,1)$. Lấy trung bình dự đoán theo cả posterior, xác suất sấp là $0{,}2$, và nếu sấp thật thì log-loss là $\ln5$, đau nhưng hữu hạn. Trong khi đó, chọn một điểm có mật độ posterior cao nhất (MAP) vẫn cho $\theta=1$. Vậy chọn **một** tham số tốt nhất và đưa ra một dự đoán tốt là hai việc khác nhau. [ST1](lesson:st-likelihood) suy từng bước và nối MAP với regularization.

Với mô hình ngôn ngữ cũng có một câu hỏi kiểu ấy: loss này được trung bình trên những phần tiền tố nào? NLL quen thuộc đo khả năng đoán token tiếp theo tại các tiền tố **có trong dữ liệu**. Nếu bạn chỉ đo trên một lát dữ liệu, hoặc đo trên tiền tố do chính mô hình sinh ra, con số vẫn tên là loss nhưng đang trả lời câu hỏi khác. Khi báo cáo, hãy ghi rõ cả hai: mô hình nào dự đoán, và trung bình trên cái gì. [LM2](lesson:lm-likelihood-eval) cho thấy chuyện này khi văn bản dài phải cắt thành cửa sổ.

## F2.11 | Loss thấp hơn có phải là khớp tốt hơn?

Ở F2.1 ta nói $H(p)$ là hằng số nên bỏ qua được. Điều đó đúng khi tính gradient. Hãy lấy một teacher $q$ cố định và student $p_\theta$: $H(q,p_\theta)=H(q)+D(q\Vert p_\theta)$. Vì $H(q)$ không phụ thuộc $\theta$, học bằng cross-entropy hay bằng KL cũng đẩy student theo cùng một hướng.

Nhưng khi **so hai con số** thì $H(q)$ lại hiện về. Cho teacher $q=(1/2;\,1/2)$ và student bắt chước hoàn hảo: cross-entropy bằng $\ln2$, KL bằng $0$. Đổi sang teacher $q=(1;\,0)$ và student cũng hoàn hảo: cả hai bằng $0$. Hai student đều khớp tuyệt đối, vậy mà loss một bên là $0{,}693$, một bên là $0$. Nếu chỉ nhìn cross-entropy, bạn sẽ khen nhầm.

Vậy trước khi bỏ một số hạng, hãy hỏi nó là hằng số *đối với cái gì*. Nếu teacher cũng đang được học (IT3 có ví dụ), hoặc tập tiền tố thay đổi theo $\theta$, phải kiểm tra lại đường đi của đạo hàm. [KL1](lesson:kl-partitions) và [KL3](lesson:kl-estimation-audit) nói tiếp về việc gộp các kết quả và điều kiện của phép đo.

## F2.12 | Khi mô hình không thể nói ra sự thật

Có khi dữ liệu nhiều vô tận mà vẫn không học đúng được. Giả sử đồng xu thật có xác suất ngửa $0{,}7$, nhưng họ mô hình của ta chỉ cho phép $q\in[0;\,0{,}6]$. NLL kỳ vọng là $-0{,}7\ln q-0{,}3\ln(1-q)$, và đạo hàm theo $q$ là

$$\frac{q-0{,}7}{q(1-q)}$$

Với mọi $q$ dưới $0{,}6$, tử số âm, nên tăng $q$ luôn làm loss giảm. Ta tăng cho tới khi đụng trần và dừng ở $q=0{,}6$. Thêm một triệu lần tung nữa cũng vẫn dừng ở đó, vì $0{,}7$ không nằm trong những gì mô hình diễn đạt được.

Từ ví dụ này bạn có ba câu hỏi nên tách riêng mỗi khi loss cao hơn mong đợi. Mô hình có đủ khả năng biểu diễn không? Optimizer đã tới nghiệm chưa? Dữ liệu có đủ và có đại diện không? Mỗi câu có một cách chữa khác nhau. Dữ liệu cũng chỉ cho biết về những nơi nó đã đi qua, chưa nói gì về vùng chưa có mẫu nào. [ST1](lesson:st-likelihood) đi tiếp phía thống kê, còn [KD5](lesson:kd-capacity) nói về giới hạn khả năng của student.

## F2.13 | Đúng đáp án chưa chắc đúng xác suất

Hai người dự báo thời tiết đều nói "ngày mai mưa" và đều đúng $90\%$ số ngày. Người thứ nhất lần nào cũng nói chắc $99{,}9\%$, người thứ hai nói $90\%$. Độ chính xác bằng nhau, nhưng bạn sẽ muốn nghe người thứ hai hơn, vì khi anh ta nói $90\%$ thì đúng là $90\%$.

Log-loss thấy được khác biệt ấy còn accuracy thì không. Nó chấm trên xác suất đã gán cho kết quả thật, nên một lần sai rất tự tin bị phạt nặng. Khi dùng nó để so hai mô hình, hãy chấm trên cùng tập kết quả và cùng đơn vị (theo token hay theo câu). Còn nếu nhãn là phân phối của một teacher, hãy ghi rõ teacher ấy đứng yên hay cũng nhận gradient; RF1 nói thêm về điểm này.

[[48 summary]]
.items
- Thông tin của một sự kiện là $-\log p$: càng hiếm càng bất ngờ, và độ bất ngờ của các sự kiện độc lập thì cộng lại.
- Cross-entropy bằng entropy của đích cộng KL. Khi đích cố định, tối ưu cross-entropy và KL cho cùng gradient, nhưng hai con số vẫn khác nhau.
- Đồng xu, phân loại nhiều lớp và hồi quy với nhiễu Gauss phương sai cố định đều là MLE. Đổi giả định về nhiễu, nhãn hay trọng số là đổi loss.
- KL không đối xứng và không phải khoảng cách. "Phủ các đỉnh" hay "chọn một đỉnh" là hành vi khi mô hình bị giới hạn; mô hình đủ linh hoạt thì cả hai chiều cùng về $0$.
- $k_3$ không âm ở từng mẫu, và đúng về trung bình khi lấy mẫu từ đúng phân phối và hai bên dương ở cùng các token. Gradient là câu chuyện riêng ở PG4.
- Nghiệm tốt nhất còn bị họ mô hình giới hạn, và hai mô hình cùng accuracy vẫn có thể khác xa nhau về chất lượng xác suất.
[[/]]

[[49 quiz]]
.qs
Q: Hai sự kiện độc lập có xác suất $\tfrac12$ và $\tfrac18$ cùng xảy ra. Tính bằng bit, độ bất ngờ tổng cộng là bao nhiêu?
A) $3$ bit
*B) $4$ bit
C) $16$ bit
D) $\tfrac58$ bit
>A) Có lẽ bạn nhân $1$ bit với $3$ bit, hoặc chỉ tính sự kiện hiếm hơn. Xác suất mới nhân với nhau, còn độ bất ngờ thì cộng.
>C) Số $16$ là nghịch đảo của xác suất chung $\tfrac1{16}$. Bạn còn thiếu bước lấy $\log_2$ để ra số bit.
>D) Bạn cộng hai xác suất với nhau. Phải đổi từng cái sang bit trước, được $1$ và $3$, rồi mới cộng.
E: Hai độ bất ngờ là $1$ và $3$ bit, cộng lại được $4$. Tính thẳng cũng ra vậy: xác suất chung là $\tfrac1{16}$ và $-\log_2\tfrac1{16}=4$. Đó là lý do chọn logarit: xác suất thì nhân, độ bất ngờ thì cộng. Ra $3$ là đã nhân hai độ bất ngờ với nhau.
S: F2.3

Q: Hai phân phối $p$, $q$ cùng dương ở mọi token, và bạn lấy mẫu từ $p$ để ước lượng $D_{KL}(p\Vert q)$. So với $k_1$, công thức $k_3$ có gì khác?
A) $k_3$ đúng về trung bình, còn $k_1$ thì bị lệch
*B) $k_3$ không âm ở từng mẫu, còn $k_1$ có thể âm
C) $k_3$ có trung bình lớn hơn, vì nó không bao giờ âm
D) $k_3$ cho đúng gradient của KL khi gọi backward thẳng
>A) Trung bình của $k_1$ theo $p$ chính là định nghĩa của KL, nên nó không lệch. Từng mẫu âm không có nghĩa là trung bình bị sai.
>C) Lượng cộng thêm $q/p-1$ có lúc dương có lúc âm, và trung bình theo $p$ đúng bằng $0$. Vì vậy hai trung bình bằng nhau.
>D) Đúng giá trị chưa kéo theo đúng gradient. Việc bốc token cũng phụ thuộc tham số, mà backward thẳng qua $k_3$ bỏ sót đường đó.
E: $k_3$ cộng vào $k_1$ một lượng có trung bình bằng $0$, nên cả hai đều đúng về trung bình. Không âm ở từng mẫu không làm trung bình lớn lên, vì lượng cộng thêm ấy có lúc dương, có lúc âm. Gradient là chuyện khác: PG4 có ví dụ mà backward thẳng qua $k_3$ cho gradient sai.
S: F2.7

Q: Teacher cố định $q=(\tfrac12,\tfrac12)$, student là $p_\theta$. Bạn đổi loss từ cross-entropy $H(q,p_\theta)$ sang $D_{KL}(q\Vert p_\theta)$. Điều gì thay đổi?
A) Con số loss giữ nguyên, gradient thay đổi
*B) Con số loss thay đổi, gradient giữ nguyên
C) Cả con số loss lẫn gradient đều thay đổi
D) Cả hai giữ nguyên, vì chúng là một đại lượng
>A) Bạn đổi chỗ hai vế. Hai loss lệch nhau một hằng số $\ln2$, nên con số khác đi, còn đạo hàm của hằng số thì bằng $0$.
>C) Con số đúng là đổi. Nhưng phần chênh $H(q)$ không chứa $\theta$ vì teacher cố định, nên nó không để lại gì trong gradient.
>D) Chúng chỉ là một khi $H(q)=0$, tức teacher luôn chắc chắn vào một token. Teacher ở đây phân vân đều nên $H(q)=\ln2$.
E: Hai loss hơn kém nhau đúng $H(q)=\ln2$. Số này không phụ thuộc $\theta$ nên biến mất khi lấy đạo hàm, nhưng vẫn nằm trong con số bạn đọc trên log. Nếu teacher cũng đang học, $H(q)$ thay đổi theo và phải xét lại.
S: F2.11

Q: Đích trên ba token là $p=(0{,}6;\,0{,}4;\,0)$. Student $q$ nào cho $D_{KL}(p\Vert q)$ hữu hạn?
A) $(1;\,0;\,0)$
*B) $(0{,}1;\,0{,}1;\,0{,}8)$
C) $(0{,}6;\,0;\,0{,}4)$
D) $(0;\,0{,}5;\,0{,}5)$
>A) Student này chọn đúng token hay gặp nhất, nhưng cho token thứ hai xác suất $0$. Đích sinh ra nó $40\%$ số lần, nên KL vô hạn.
>C) Khớp hoàn hảo ở token đầu không cứu được token thứ hai: đích cho $0{,}4$ mà student cho $0$. Một chỗ như vậy là đủ để KL vô hạn.
>D) Token đầu là token đích hay sinh ra nhất, vậy mà student bảo nó không thể xảy ra. Số hạng $0{,}6\log(0{,}6/0)$ là vô hạn.
E: Chỗ nào đích có xác suất dương thì student cũng phải có. ‹B› khớp rất tệ nhưng vẫn cho cả hai token đầu xác suất dương, nên KL hữu hạn, khoảng $1{,}63$ nat. Ba student kia đều cho $0$ ở một token mà đích có thể sinh ra. Đặt xác suất vào token thứ ba tuy phí nhưng không làm chiều KL này vô hạn.
S: F2.1

Q: Đích có hai quả đồi tách xa nhau, còn student chỉ được phép là một quả đồi. Huấn luyện student bằng $D_{KL}(\text{student}\Vert\text{đích})$ thường cho kết quả nào?
A) Nó trải rộng ra để phủ cả hai quả đồi
*B) Nó ôm gọn một quả đồi và bỏ quả còn lại
C) Nó thu hẹp lại ở thung lũng giữa hai quả đồi
D) Nó giống hệt kết quả khi đổi chiều KL
>A) Đó là hành vi khi đích đứng trước: bỏ sót quả nào là bị phạt quả đó. Ở đây student đứng trước, bỏ sót một quả không bị phạt nặng.
>C) Thung lũng là nơi tệ nhất với chiều KL này. Đích ở đó gần bằng $0$ mà student lại dồn xác suất vào, nên tỉ số rất lớn.
>D) Hai chiều chỉ gặp nhau khi student đủ linh hoạt để bằng đúng đích. Một quả đồi không thể thành hai, nên chiều KL quyết định nó hy sinh gì.
E: Student đứng trước nên trung bình lấy theo student, và nó bị phạt nặng khi đặt xác suất vào nơi đích gần như bằng $0$. Thung lũng chính là nơi như thế, nên nó né đi và ôm lấy một quả. Trải rộng để phủ cả hai là hành vi của chiều ngược lại, khi đích đứng trước.
S: F2.2

Q: Đồng xu thật có xác suất ngửa $0{,}7$, mô hình chỉ được chọn $q\in[0;\,0{,}6]$. Với dữ liệu vô hạn, $q$ tốt nhất theo NLL là bao nhiêu?
A) $0{,}7$
B) $0{,}42$
*C) $0{,}6$
D) $0{,}3$
>A) Đây là sự thật, nhưng mô hình không được phép chọn nó: trần là $0{,}6$. Dữ liệu vô hạn cũng không nới được trần.
>B) Bạn nhân $0{,}7$ với $0{,}6$. Hai số ấy không phải hai xác suất nối tiếp nhau: một là nguồn thật, một là giới hạn của mô hình.
>D) Số $0{,}3$ là xác suất sấp. Đặt $q=0{,}3$ thì mặt ngửa, vốn hay ra nhất, bị coi là hiếm và loss tăng lên.
E: Đạo hàm $(q-0{,}7)/(q(1-q))$ âm với mọi $q$ dưới $0{,}6$, nên tăng $q$ luôn làm loss giảm cho tới khi đụng trần. Giá trị $0{,}7$ là sự thật, nhưng nằm ngoài những gì mô hình diễn đạt được. Thêm dữ liệu không chữa được chuyện này.
S: F2.12

Q: Hai mô hình phân loại hai lớp cùng đúng $90\%$ trên một bộ câu hỏi. Câu nào mô hình thứ nhất cũng nói chắc $99{,}9\%$, còn mô hình thứ hai nói $90\%$. So log-loss của chúng thì sao?
A) Bằng nhau, vì accuracy của hai bên bằng nhau
B) Mô hình một thấp hơn, vì nó tự tin hơn khi đúng
C) Không so được, vì thiếu entropy của nhãn thật
*D) Mô hình một cao hơn, vì nó sai mà quá tự tin
>A) Accuracy chỉ đếm đúng hay sai. Log-loss còn nhìn xác suất đã đặt vào nhãn thật, và ở những câu sai hai mô hình đặt rất khác nhau.
>B) Ở câu đúng, tự tin hơn chỉ lợi khoảng $0{,}1$ nat. Ở câu sai, nó mất thêm khoảng $4{,}6$ nat, và cứ mười câu lại có một câu như vậy.
>C) Hai mô hình được chấm trên cùng bộ câu hỏi, nên phần entropy của nhãn giống nhau ở cả hai bên. So trực tiếp hai con số là được.
E: Mô hình một được khoảng $0{,}69$ nat, mô hình hai khoảng $0{,}33$. Ở những câu đúng, tự tin hơn chỉ lợi khoảng $0{,}1$ nat mỗi câu. Ở mỗi câu sai, nó trả $\ln1000\approx6{,}9$ nat so với $\ln10\approx2{,}3$, nên tính chung vẫn thua.
S: F2.13
[[/]]
