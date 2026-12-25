@lesson it-geometry | IT11 | Hình Học Thông Tin: Hai Loại Đường Thẳng Và Định Lý Pythagore Cho KL
@sig meaning.h3.p.p.p.anim.h3.p.ul.p.p.h3.p.formula.p.p.h3.p.p.anim.h3.p.p.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Hình học thông tin: hai loại đường thẳng và định lý Pythagore cho KL
@short
Hình học thông tin
@lede
Xác suất đi từ 0,50 lên 0,51, và một xác suất khác đi từ 0,01 lên 0,02. Trên thước kẻ, hai bước dài như nhau. Nhưng nếu chỉ được nhìn dữ liệu, bạn sẽ nhận ra bước thứ hai sớm hơn nhiều. Vậy ta cần một cái thước khác.
@studio
- Một bạn quen thống kê hỏi: "Xác suất nằm trên trục số từ 0 tới 1, sao không lấy hiệu cho xong?" Bạn sẽ dùng ví dụ nào để trả lời?
- Tính độ dài Fisher từ $0{,}2$ tới $0{,}21$ bằng công thức $2\,|\arcsin\sqrt p-\arcsin\sqrt q|$. Nó dài hơn hay ngắn hơn bước từ $0{,}5$ tới $0{,}51$, và vì sao?
- Student của bạn huấn luyện đã lâu mà KL vẫn còn $0{,}3$. Hãy thiết kế một phép thử để biết trong đó bao nhiêu là sàn do student quá nhỏ, bao nhiêu là do học chưa xong.
@body

[[0 meaning]]
.why KL đo hai phân phối khác nhau bao nhiêu, nhưng chưa cho ta hình dung về không gian mà chúng sống trong đó. Bài này vẽ ra không gian ấy: đâu là gần, đâu là đường thẳng, đâu là hình chiếu. Nhờ vậy, việc chọn chiều KL hay cách trộn teacher sẽ trở thành những chuyện nhìn thấy được.
.learn
- Dùng độ dài Fisher để so hai thay đổi xác suất.
- Nối hai cách trộn teacher với hai chiều của KL.
- Tách phần lỗi do họ mô hình khỏi phần lỗi do huấn luyện chưa xong.
.pre IT4 về KL và lý do nó chưa phải khoảng cách; IT5 về thông tin Fisher của đồng xu; IT2 về thông tin tương hỗ.
.next KD3 về trộn nhiều teacher, KD5 về sàn của một student nhỏ, KL2 về bước đi có ngân sách KL.
[[/]]

## IT11.1 | Dịch xác suất đi $0{,}01$ là xa hay gần?

Một đồng xu cân bằng bị ai đó làm lệch, xác suất ngửa từ $0{,}50$ thành $0{,}51$. Bạn phải tung hàng chục nghìn lần mới dám chắc có gì khác. Còn một sự cố hiếm tăng từ $0{,}01$ lên $0{,}02$ nghĩa là nó xảy ra gấp đôi, và vài nghìn lần quan sát là đủ thấy. Cùng một bước $0{,}01$ trên trục số, nhưng về mặt thống kê một bước ngắn, một bước dài.

**Hình học thông tin** lấy đúng ý đó làm thước đo: hai phân phối càng dễ phân biệt bằng dữ liệu thì càng xa nhau. IT5 đã cho nguyên liệu: thông tin Fisher của đồng xu là $\frac{1}{p(1-p)}$, lớn vọt lên khi $p$ gần $0$. Lấy căn của nó rồi cộng dồn từ $p$ tới $q$, ta được độ dài Fisher, với đáp số gọn là $2\,|\arcsin\sqrt p-\arcsin\sqrt q|$.

Áp vào ba bước $0{,}01$ bắt đầu từ $0{,}5$, $0{,}1$ và $0{,}01$, ta được $0{,}0200$, $0{,}0326$ và $0{,}0835$. Bước cuối dài gấp bốn lần bước đầu.

Thước này có họ hàng với KL. Khi hai phân phối gần nhau, KL xấp xỉ nửa bình phương độ dài Fisher, đúng số hạng bậc hai ở IT5. Ở bước đầu, lab cho KL $=0{,}000200$ và nửa bình phương cũng $0{,}000200$. Ở bước cuối, hai số là $0{,}003119$ và $0{,}003483$: vẫn cùng cỡ, nhưng bước này đã hơi dài cho một phép xấp xỉ tại chỗ.

Nếu thích nghe giảng, bạn có thể xem [video giới thiệu của Frank Nielsen](https://www.youtube.com/watch?v=w6r_jsEBlgU). Nội dung ở đây dựa trên [bài tổng quan cùng tác giả](https://arxiv.org/abs/1808.08271), không dựa trên video, và chỉ chọn những ý dùng được cho distillation.

[[5 anim]]
% scene=twolines id=anim-it-geometry-1
.lens Hai đường cùng nối teacher A với teacher B. Đổi kiểu đường rồi nhìn token 2: nó đứng yên trên một đường và phình ra giữa chừng trên đường kia.
[[/]]

## IT11.2 | Hai loại đường thẳng

Có thước rồi, giờ ta thử đi từ điểm này tới điểm kia. Lấy hai teacher trên ba token. Teacher A đặt $0{,}90$ vào token 1, teacher B đặt $0{,}90$ vào token 3, và cả hai cùng cho token 2 đúng $0{,}09$. Bạn muốn một student đứng giữa hai người. "Đi thẳng từ A tới B" nghe rất rõ ràng, cho tới khi bạn phải viết nó ra:

- **Cộng xác suất** (đường m, từ *mixture*). Điểm giữa là $(0{,}455;\,0{,}090;\,0{,}455)$. Ý kiến của cả hai teacher đều còn, mỗi bên một nửa.
- **Cộng log-xác suất rồi chuẩn hóa** (đường e, từ *exponential*). Điểm giữa là $(0{,}339;\,0{,}322;\,0{,}339)$. Token 2 vốn chẳng ai thích nhất, vậy mà tăng hơn ba lần, vì cũng chẳng ai ghét nó.

Cả hai đều thẳng, mỗi đường thẳng trong một hệ tọa độ. Đây chính là hai cách trộn teacher bạn sẽ gặp ở [KD3](lesson:kd-mixtures). Hình học thông tin giải thích vì sao lại là hai cách này: mỗi chiều của KL sinh ra một cách.

Lab kiểm tra bằng cách quét lưới, thử mọi student có thể rồi giữ lại người tốt nhất cho cả hai teacher. Nếu cộng hai forward KL, người thắng là $(0{,}455;\,0{,}090;\,0{,}455)$, đúng điểm giữa đường m. Nếu cộng hai reverse KL, người thắng là $(0{,}34;\,0{,}32;\,0{,}34)$, đúng điểm giữa đường e trong độ mịn của lưới. Forward KL lấy trung bình theo xác suất của teacher, nên hai bộ xác suất cộng vào nhau. Reverse KL chỉ chứa log-xác suất của teacher, nên thứ cộng vào nhau là hai log. Vậy khi chọn chiều KL, bạn đã chọn luôn cách lấy trung bình, dù có viết nó ra hay không.

## IT11.3 | Một định lý Pythagore cho KL

Ở mục trước, student được đứng ở bất cứ đâu. Student thật thì bị nhốt trong một họ mô hình; nó thiệt bao nhiêu vì chuyện đó? KL tuy không đối xứng nhưng vẫn có một định lý giống Pythagore để trả lời.

Lấy một phân phối chung $p$ của hai biến. Bên cạnh nó là họ gồm mọi phân phối trong đó hai biến **độc lập** với nhau. Họ này "phẳng" theo kiểu đường e: nối hai phân phối độc lập bằng đường e thì mọi điểm dọc đường vẫn độc lập. Gọi $p^*$ là điểm trong họ gần $p$ nhất theo forward KL, tức là chân đường vuông góc. Khi đó với mọi $q$ trong họ:

[[13 formula]]
% công thức (giữ nguyên): \mathrm{KL}(p\,\Vert\,q)=\mathrm{KL}(p\,\Vert\,p^*)+\mathrm{KL}(p^*\,\Vert\,q)
.cap Đường từ $p$ tới $q$ tách thành hai đoạn: hạ từ $p$ xuống họ mô hình, rồi đi trong họ từ $p^*$ tới $q$.
[[/]]

Ta thử với hai bit thường bằng nhau, bốn cặp 00, 01, 10, 11 có xác suất $0{,}4$, $0{,}1$, $0{,}1$, $0{,}4$. Điểm $p^*$ là tích của hai phân phối riêng, tức hai đồng xu cân bằng. Lab chọn hai điểm $q$ tùy ý rồi tính cả hai vế: lần đầu cùng ra $0{,}3003$, lần sau cùng ra $0{,}4159$.

:::slow Vì sao tách được thành hai khoản?
Với mỗi cặp bit, log-tỉ số tách làm hai: $\log\frac{p}{q}=\log\frac{p}{p^*}+\log\frac{p^*}{q}$. Trung bình theo $p$ của phần đầu là $\mathrm{KL}(p\,\|\,p^*)$. Phần sau phải lấy trung bình theo $p^*$ mới thành KL. May là $p^*$ và $q$ đều coi hai bit độc lập, nên log-tỉ số của chúng là một số chỉ nhìn bit đầu cộng một số chỉ nhìn bit sau. Đứng riêng, mỗi bit có cùng tỉ lệ dưới $p$ và $p^*$, nên hai cách lấy trung bình cho cùng kết quả.
:::

Công thức này đọc được như một bản phân tích lỗi. Số hạng đầu, $\mathrm{KL}(p\,\|\,p^*)=0{,}1927$ nat, là cái giá của việc nhất quyết dùng mô hình độc lập. Nó đúng bằng thông tin tương hỗ giữa hai bit, đại lượng mà IT2 cũng viết thành KL từ phân phối chung tới tích hai phân phối riêng. Số hạng sau là phần do huấn luyện chưa tới nơi. Với một student quá nhỏ cũng vậy: có một cái sàn, và huấn luyện thêm bao lâu cũng chỉ làm giảm được phần nằm trên sàn. [KD5](lesson:kd-capacity) tính cái sàn ấy cho một student chỉ có một núm vặn.

:::far Cùng một phép tách, ba bài
Ở [LA2](lesson:la-projection), sai số bình phương tách thành phần dư vuông góc và đoạn đi trong không gian cột. Ở [PB2](lesson:pb-moments), sai số của một lời đoán tách thành nhiễu trong nhóm và phần phạt vì đoán khác trung bình nhóm. Ở đây là KL. Lần nào cũng có một khoản không sửa được và một khoản học tiếp thì hết.
:::

## IT11.4 | Chiếu ngược chiều thì rơi xuống chỗ khác

Ở trên ta chiếu bằng forward KL. Nếu dùng reverse KL thì sao? Để thấy rõ khác biệt, cho hai bit gần như luôn bằng nhau: $0{,}49$, $0{,}01$, $0{,}01$, $0{,}49$.

Chiếu forward lên họ độc lập, ta được $(0{,}5;\,0{,}5)$, tức mỗi bit bằng 1 với xác suất một nửa. Student thành hai đồng xu cân bằng, và một nửa khối lượng rơi vào các cặp 01 và 10 vốn hầu như không xảy ra. Chiếu reverse lại cho $(0{,}02;\,0{,}02)$: student chọn hẳn kiểu "cùng bằng 0" và bỏ kiểu "cùng bằng 1". Vì hai kiểu ngang nhau, còn một nghiệm đối xứng ở phía bên kia. Vậy trên họ này, chỉ phép chiếu forward có nghiệm duy nhất. Đây là câu chuyện [forward và reverse](lesson:kl) quen thuộc, lần này được nhìn như hai hình chiếu của cùng một điểm.

[[19 anim]]
% scene=projection id=anim-it-geometry-2
.lens Đây là bản quen thuộc trong mặt phẳng: đoạn vuông góc là phần mà đường thẳng không thể diễn tả. Trong bài, họ mô hình thế chỗ đường thẳng và KL thế chỗ bình phương độ dài.
[[/]]

## IT11.5 | Hai người cùng leo một con dốc, sao tốc độ khác nhau?

Bây giờ cho phân phối chuyển động. Hai người cùng huấn luyện một đồng xu từ $p=0{,}02$ về đích $0{,}9$, cùng loss, cùng learning rate $0{,}1$. Người thứ nhất lưu thẳng $p$ làm tham số, người thứ hai lưu logit. Sau một bước gradient, người thứ nhất thấy $p$ tăng thêm $4{,}49$, văng khỏi khoảng hợp lệ. Người thứ hai chỉ thấy tăng $0{,}0017$. Cùng một bài toán mà một người bay mất, một người gần như đứng yên.

Thủ phạm là thừa số $p(1-p)$, ở đây chỉ bằng $0{,}0196$. Đạo hàm của loss theo $p$ là $\frac{p-0{,}9}{p(1-p)}$, chia cho số bé nên phình to. Theo logit nó chỉ còn $p-0{,}9$, nhưng đổi từ logit về $p$ lại phải nhân với chính số bé ấy, nên bước teo lại.

**Natural gradient** sửa điều này bằng cách chia gradient cho thông tin Fisher, tức đo độ dốc theo khoảng cách giữa các phân phối thay vì giữa các tham số. Fisher theo $p$ là $\frac{1}{p(1-p)}$, theo logit là $p(1-p)$, vừa khéo khử hai thừa số gây chuyện. Tính ở bậc nhất, cả hai người cùng dịch $p$ một bước $0{,}1\times0{,}88=0{,}0880$. Bước dài thì hai cách ghi tham số lại tách nhau dần. TRPO và các ràng buộc KL trong RL xuất phát từ đây, bạn sẽ gặp lại ở [KL2](lesson:kl-trust-geometry).

Với mạng hàng tỉ tham số, ma trận Fisher quá lớn để nghịch đảo. Người ta dùng một bản xấp xỉ, hoặc chỉ giữ lại ý tưởng: giới hạn mỗi bước bằng KL giữa policy cũ và policy mới, thay vì bằng khoảng cách giữa hai bộ trọng số.

## IT11.6 | Những điều cái thước này không đo được

Thước Fisher đo khả năng phân biệt hai phân phối, và nó không biết gì về ý nghĩa. Đổi "có" thành "không" ở một token then chốt, hay đổi "xe hơi" thành "ô tô", có thể cho cùng một KL. Nó cũng chỉ đo chuyện ở gần: hai policy sát nhau trên từng token vẫn có thể ra hai câu trả lời khác hẳn sau $2\,000$ token, vì lệch nhỏ cộng dồn. Vì vậy hãy dùng hình học để chọn loss và hiểu mục tiêu trung bình nằm ở đâu, còn muốn biết student có làm được việc không thì vẫn phải cho nó làm bài.

[[26 code]]
.title IT11 · Đo, trộn và chiếu các phân phối nhỏ
.prompt Trước khi mở mã, hãy tự tính điểm giữa của hai teacher theo cả hai cách trộn, rồi tính $\mathrm{KL}(p\,\|\,p^*)$ cho hai bit có bảng xác suất $0{,}4$; $0{,}1$; $0{,}1$; $0{,}4$. Sau đó thử cho hai teacher bất đồng ở cả token 2 và đoán đường e còn nâng nó lên không.
.explain Các phân phối đều là ví dụ tự đặt trên hai hoặc ba kết quả, nên quét lưới là đủ để tìm nghiệm. Với mô hình thật, bạn chỉ thấy được những tổng này qua lấy mẫu.
[[/]]

[[27 conceptlab]]
% model=teacher_mix id=clab-it-geometry
.lens Hai cách trộn teacher là hai loại đường thẳng. Kéo hai teacher ra thật xa nhau rồi so hai điểm giữa.
[[/]]

[[28 summary]]
.items
- Khi hai phân phối gần nhau, KL xấp xỉ nửa bình phương độ dài Fisher.
- Forward KL dẫn tới trung bình cộng của các teacher, reverse KL dẫn tới trung bình nhân.
- Định lý Pythagore tách KL thành phần không thể sửa khi còn ở trong họ mô hình và phần do chưa học xong.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Cùng là một bước $0{,}01$, bước nào dễ phát hiện nhất từ dữ liệu?
*A) Từ $0{,}01$ lên $0{,}02$
B) Từ $0{,}50$ lên $0{,}51$
C) Như nhau
D) Từ $0{,}40$ lên $0{,}41$
E: Độ dài Fisher của bước này là $0{,}0835$, còn bước quanh $0{,}5$ chỉ dài $0{,}0200$.

Q: Bạn chọn student có trung bình forward KL từ hai teacher nhỏ nhất. Student ấy là gì?
A) Teacher có entropy thấp hơn
B) Trung bình nhân đã chuẩn hóa
*C) Trung bình cộng của hai teacher
D) Phân phối đều
E: Forward KL phạt nặng khi student bỏ trống chỗ teacher có xác suất, nên student phải giữ cả hai bên. Đó là điểm giữa đường m.

Q: Hai teacher bất đồng. Khi lấy trung bình nhân, token mà cả hai đều không ghét sẽ ra sao?
A) Bị loại vì không ai thích nhất
*B) Xác suất tăng lên
C) Về đúng 0
D) Giữ nguyên
E: Hai token đầu bảng đều bị một teacher phủ quyết, nên phần của chúng co lại. Trong ví dụ, token 2 đi từ $0{,}09$ lên $0{,}322$.

Q: $\mathrm{KL}(p\,\|\,q)=0{,}4159$, trong đó $\mathrm{KL}(p\,\|\,p^*)=0{,}1927$. Huấn luyện thêm trong cùng họ mô hình giảm được nhiều nhất bao nhiêu?
A) $0$
B) $0{,}1927$
C) $0{,}4159$
*D) $0{,}2232$
E: Chỉ phần $\mathrm{KL}(p^*\,\|\,q)=0{,}4159-0{,}1927$ là do chưa học xong. Phần còn lại là sàn của họ.

Q: Hai bit gần như luôn bằng nhau, còn student buộc phải coi chúng độc lập. Reverse KL đưa student tới đâu?
A) Đúng phân phối gốc
B) Phân phối đều trên bốn cặp
*C) Chọn hẳn một trong hai kiểu
D) Hai đồng xu cân bằng
E: Có một nghiệm quanh $(0{,}02;\,0{,}02)$ và một nghiệm đối xứng. Hai đồng xu cân bằng là kết quả của chiều forward.

Q: Trong ví dụ đồng xu, natural gradient giải quyết vấn đề gì?
*A) Bước đi không còn phụ thuộc cách đặt tham số
B) Loss luôn về 0 sau một bước
C) Bỏ được dữ liệu
D) Không cần learning rate nữa
E: Tính ở bậc nhất, dùng $p$ hay dùng logit thì $p$ đều dịch $0{,}0880$. Learning rate vẫn phải chọn.
[[/]]
