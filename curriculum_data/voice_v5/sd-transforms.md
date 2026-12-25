@lesson sd-transforms | SD3 | Tạo Phân Phối Giải Mã: Temperature, Top-k, Top-p, Min-p & Typical
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.ul.p.p.summary.reflist.quiz
@title
Nắn phân phối trước khi bốc token: temperature, top-k, top-p, min-p
@short
Temperature, top-k, top-p, min-p
@lede
Hai người cùng đặt top-k bằng 2 và top-p bằng 0,65, cùng một mô hình, mà nhận hai phân phối khác nhau. Không ai gõ sai cả. Họ chỉ áp hai quy tắc theo thứ tự ngược nhau.
@studio
- Một bạn nói: "Tôi dùng top-p $0{,}9$ và temperature $0{,}7$, vậy là đủ để bạn chạy lại y hệt." Hãy giải thích cho bạn ấy còn thiếu những thông tin gì.
- Với $p=(0{,}6;\,0{,}3;\,0{,}1)$, tự tính lại top-k, top-p, min-p và phản ví dụ về thứ tự. Sau đó làm ví dụ temperature đứng trước top-p với $(0{,}8;\,0{,}15;\,0{,}05)$.
- Mở một thư viện sinh văn bản và viết ra pipeline thật của nó: lịch sử nào được dùng, token nào bị cấm, các phép nắn theo thứ tự nào, xử lý đồng hạng ra sao, và làm gì khi không còn token nào.
@body

[[0 meaning]]
.why Các nút chỉnh như temperature hay top-p đều sửa phân phối trước khi token được bốc. Khi biết chính xác từng nút làm gì, bạn đoán được vì sao đầu ra thay đổi, và biết khi nào hai cấu hình trông giống nhau lại cho kết quả khác nhau.
.learn
- Giải thích vì sao tăng temperature làm entropy tăng, và chuyện gì xảy ra ở hai đầu $\tau\to0$ và $\tau\to\infty$.
- Tính tay top-k, top-p, min-p rồi chuẩn hóa lại, kể cả khi có token đồng hạng.
- Tự dựng một ví dụ trong đó đổi thứ tự hai phép cắt làm đổi kết quả.
- Nói được "typical" trong locally typical sampling đo điều gì, và không đo điều gì.
.pre F8 và SD2 về softmax và cách bốc token; F2 về entropy; PB1 về xác suất có điều kiện, vì cắt rồi chia lại chính là nó.
.next SD4 bỏ hẳn việc bốc để tìm chuỗi điểm cao nhất; SD5 thêm hình phạt và ràng buộc phải nhớ quá khứ; SD8 bàn về log-xác suất của phân phối đã thật sự sinh ra dữ liệu.
[[/]]

Ở bài trước ta đã học cách bốc một token từ một phân phối cho sẵn. Hôm nay ta lùi lại một bước và hỏi: phân phối ấy từ đâu ra? Mô hình đưa ra một bộ xác suất, nhưng thứ ta thật sự bốc thường đã qua vài lần nắn sửa.

## SD3.1 | Nắn phân phối là một việc, bốc token là việc khác

Sinh một token gồm hai chặng. Chặng đầu, softmax biến logit (điểm thô mô hình chấm cho từng token) thành xác suất, rồi temperature, top-k, top-p và các quy tắc khác nắn chúng thành phân phối cuối cùng, ta gọi là $q$. Chặng sau, một thuật toán như ném phi tiêu vào CDF hoặc Gumbel-max bốc đúng một token từ $q$. [SD2](lesson:sd-categorical) đã lo chặng sau. Biết tên thuật toán bốc mà không biết $q$ thì vẫn chưa biết câu trả lời được sinh ra thế nào.

Phép nắn đầu tiên là temperature. Nó làm các xác suất chênh nhau nhiều hơn hoặc ít hơn, bằng cách chia mọi logit cho một số $\tau>0$ trước khi lấy softmax. Với logit hữu hạn $z$:

$$q_i(\tau)=\frac{\exp(z_i/\tau)}{\sum_j\exp(z_j/\tau)}$$

Muốn thấy nó làm gì, hãy nhìn tỉ số giữa hai token. Chia $q_i$ cho $q_j$, mẫu số chung mất đi, còn lại $\exp\big((z_i-z_j)/\tau\big)$, tức tỉ số $p_i/p_j$ lúc chưa chỉnh ($\tau=1$) đem lũy thừa $1/\tau$. Lấy hai token có xác suất $0{,}8$ và $0{,}2$, tỉ số là $4$. Với $\tau=2$, tỉ số còn $\sqrt4=2$, nên ta được $2/3$ và $1/3$. Với $\tau=1/2$, tỉ số thành $4^2=16$, nên token đầu chiếm $16/17\approx0{,}94$.

Cộng hay trừ cùng một hằng số vào mọi logit thì phân phối không đổi, vì hằng số ấy triệt tiêu giữa tử và mẫu. Nhân mọi logit với một số dương thì có đổi, và đổi đúng như khi bạn chỉnh temperature.

Có một chi tiết hay gặp trong mã: token bị cấm thường được gán logit $-\infty$. Chia $-\infty$ cho $\tau$ vẫn là $-\infty$, nên token ấy vẫn bị cấm. Còn NaN hoặc $+\infty$ là dấu hiệu lỗi ở phía trước: hãy tìm nguyên nhân, đừng đưa tiếp vào softmax.

[[4 anim]]
% scene=truncate id=anim-sd-transforms-1
.lens Ba quy tắc cắt chạy trên cùng một phân phối. Đếm xem mỗi quy tắc giữ lại bao nhiêu token.
[[/]]

[[5 conceptlab]]
% model=softmax id=sd-transforms-lab-1
.lens Giữ nguyên các logit, chỉ kéo temperature. Thứ hạng các token không đổi, vậy cái gì đổi?
[[/]]

## SD3.2 | Temperature chỉnh độ phân tán, không chỉnh độ sáng tạo

Người ta hay gọi temperature là "nút sáng tạo". Thứ nó thật sự chỉnh là entropy, tức mức phân tán của phân phối tại bước đang xét. Vài dòng đạo hàm sẽ cho thấy điều đó.

Gọi $Z$ là mẫu số của softmax. Khi đó $\log q_i=z_i/\tau-\log Z$. Entropy là trung bình của $-\log q_i$, nên $H=\log Z-\mathbb{E}_q[z]/\tau$. Giờ lấy đạo hàm theo $\tau$. Số hạng đầu cho $-\mathbb{E}_q[z]/\tau^2$. Số hạng sau có $\tau$ ở hai chỗ, trong mẫu số và trong chính $q$, nên cho $+\mathbb{E}_q[z]/\tau^2$ và $-\frac1\tau\frac{d}{d\tau}\mathbb{E}_q[z]$. Hai phần đầu triệt tiêu. Phần còn lại dùng một tính chất của softmax: trung bình của logit đổi theo $\tau$ với tốc độ $-\operatorname{Var}_q(z)/\tau^2$. Ghép lại ta được

$$\frac{dH}{d\tau}=\frac{\operatorname{Var}_q(z)}{\tau^3}$$

Phương sai không bao giờ âm, nên khi logit và tập token giữ nguyên, tăng $\tau$ không bao giờ làm entropy giảm.

:::slow Phương sai của logit thì liên quan gì ở đây?
Temperature chỉ co hoặc giãn **khoảng cách** giữa các logit, còn phương sai đo các khoảng cách ấy lớn cỡ nào. Hai token có logit bằng nhau thì phương sai là 0: chia cho số nào chúng cũng vẫn là $0{,}5$ và $0{,}5$, entropy đứng yên. Hai token $0{,}8$ và $0{,}2$ thì có chênh để mà co. Ở $\tau=1$ entropy là $0{,}500$ nat, lên $\tau=2$ thành $0{,}637$, và dù tăng mãi cũng không vượt $\ln2\approx0{,}693$ của phân phối đều.
:::

Kết quả này chỉ nói về **một bước**, với phần văn bản phía trước cố định. Token vừa bốc mà khác đi thì các bước sau rơi vào những phân phối khác. Vì thế công thức trên chưa nói được cả câu trả lời có đa dạng hơn không, càng không cho biết nó có hay hơn không.

Còn hai đầu mút. Khi $\tau\to0$ từ phía dương và chỉ có một logit lớn nhất, toàn bộ xác suất dồn về token ấy. Nếu nhiều token cùng giữ vị trí cao nhất, giới hạn chia đều cho chúng, trong khi mã greedy thường có luật phụ để luôn chọn một token cố định. Bạn cũng không thể đặt thẳng $\tau=0$ vào công thức vì sẽ chia cho 0; các thư viện xử lý "temperature 0" bằng một nhánh riêng.

Ở đầu kia, $\tau\to\infty$ đưa phân phối về đều trên những token còn được phép. Token đã bị cấm thì không sống lại, dù temperature cao tới đâu.

:::far RLHF cũng có một nút temperature
[HF3](lesson:hf-objective) tìm policy tốt nhất khi được thưởng $r(y)$ nhưng phải trả phí $\beta$ lần KL để rời mô hình tham chiếu. Lời giải là $\pi^*(y)\propto\pi_{\text{ref}}(y)\,e^{r(y)/\beta}$. Đặt nó cạnh softmax ở SD3.1: reward đứng chỗ của logit, $\beta$ đứng chỗ của $\tau$. Cho $\beta\to0$, policy dồn về câu có reward cao nhất, giống greedy. Đầu kia thì khác: khi $\beta\to\infty$, nó trở về mô hình tham chiếu, trong khi softmax trở về phân phối đều.
:::

## SD3.3 | Top-k: chốt trước số lượng token được giữ

Temperature không loại token nào. Token vô lý vẫn còn một xác suất nhỏ, và sinh hàng nghìn token thì sớm muộn cũng bốc trúng. Top-k chữa chuyện này một cách thẳng tay: giữ $k$ token có điểm cao nhất, bỏ phần còn lại, rồi chia lại cho tổng bằng 1. Gọi $S$ là tập được giữ và $Z_S$ là tổng xác suất của nó, ta có $q_i=p_i/Z_S$ nếu $i\in S$, và $q_i=0$ nếu không.

Thử với $p=(0{,}6;\,0{,}3;\,0{,}1)$ và $k=2$. Hai token đầu được giữ, $Z_S=0{,}9$, nên $q=(2/3;\,1/3;\,0)$. Token đầu tăng từ $0{,}6$ lên $2/3$. Mô hình không hề tin token ấy hơn trước; đây chỉ là hệ quả của việc bỏ bớt đối thủ rồi chia lại.

Gạch bỏ rồi chia lại chính là xác suất có điều kiện ở [PB1](lesson:pb-events): $q_i$ là xác suất bốc trúng token $i$, khi đã biết token ấy nằm trong $S$. Vì vậy giữa các token được giữ, tỉ số không đổi: token đầu vẫn nặng gấp đôi token thứ hai, trước và sau khi cắt. Temperature thì ngược lại, nó đổi các tỉ số mà không bỏ ai.

Vì temperature dương không đổi thứ hạng, tập top-k cũng không đổi khi bạn chỉnh temperature, miễn là giữa hai bước không có phép nắn nào khác. Chỗ dễ lệch giữa các thư viện là khi có đồng hạng ngay tại biên. Có nơi dùng luật phụ để chọn đúng $k$ token, có nơi giữ mọi token đạt ngưỡng điểm nên số giữ lại có thể vượt $k$. Trường hợp $k=0$ hay $k$ lớn hơn cả từ vựng cũng do từng API tự quy định.

## SD3.4 | Top-p: chốt trước khối lượng xác suất

Con số $k$ cố định có vẻ cứng nhắc: chỗ mô hình rất chắc thì giữ 50 token là thừa, chỗ nó phân vân thì có khi lại thiếu. Top-p, còn gọi là nucleus sampling, đổi câu hỏi. Ta xếp token theo xác suất giảm dần rồi lấy nhóm đầu bảng nhỏ nhất có tổng **ít nhất** bằng $\rho$, với $0<\rho\le1$.

Vẫn với $p=(0{,}6;\,0{,}3;\,0{,}1)$ và $\rho=0{,}65$: token đầu có $0{,}6$, chưa đủ. Thêm token thứ hai được $0{,}9$, đã vượt ngưỡng, dừng. Ta giữ hai token và chia lại thành $(2/3;\,1/3;\,0)$.

Có hai lỗi hay mắc ở đây. Lỗi thứ nhất là bỏ mất token làm tổng vượt ngưỡng; nó phải được giữ, nếu không tổng sẽ thiếu. Lỗi thứ hai là hiểu thành "giữ những token có xác suất lớn hơn $0{,}65$"; hiểu như vậy thì ví dụ trên chẳng còn token nào.

Số token được giữ giờ co giãn theo hình dạng phân phối ở từng bước. Bài báo nucleus sampling cho thấy cách này có ích trong các thiết lập sinh văn bản mở mà họ thử; điều đó chưa có nghĩa nó luôn hơn top-k ở mọi tác vụ. Muốn tái tạo chính xác, bạn còn phải ghi luật đồng hạng và số token tối thiểu được giữ.

## SD3.5 | Đổi thứ tự, đổi luôn kết quả

Tới đây ta đủ đồ nghề để giải câu đố ở đầu bài. Vẫn $p=(0{,}6;\,0{,}3;\,0{,}1)$, $k=2$, $\rho=0{,}65$.

**Top-k trước.** Ta được $(2/3;\,1/3;\,0)$. Áp top-p lên phân phối mới này: token đầu có $2/3\approx0{,}667$, đã vượt $0{,}65$, nên dừng ngay. Kết quả là $(1;\,0;\,0)$.

**Top-p trước.** Trên $p$ gốc, token đầu chỉ có $0{,}6$, nên phải giữ hai token. Áp top-k với $k=2$ thì không bỏ thêm ai. Kết quả là $(2/3;\,1/3;\,0)$.

Cùng $k$, cùng $\rho$, mà một bên luôn ra token đầu, bên kia có một phần ba cơ hội ra token thứ hai. Thủ phạm là bước chuẩn hóa lại: phép cắt thứ nhất làm các xác suất còn lại phình to, và phép cắt thứ hai nhìn vào những con số đã phình ấy.

Temperature cũng xen vào theo cách tương tự. Lấy $p=(0{,}8;\,0{,}15;\,0{,}05)$ và $\rho=0{,}75$. Áp top-p ngay thì chỉ giữ token đầu. Nếu áp temperature $2$ trước, mọi tỉ số đều bị lấy căn như ở SD3.1, nên ta chỉ việc lấy căn bậc hai từng xác suất rồi chuẩn hóa. Token đầu còn khoảng $0{,}594$, và ta phải lấy thêm token thứ hai mới đủ ngưỡng. Làm ngược lại, cắt còn một token rồi mới chỉnh temperature, thì token đã bị xóa không quay lại được nữa.

## SD3.6 | Min-p và typical: hai cách khác để hỏi "giữ ai?"

Top-k nhìn số lượng, top-p nhìn khối lượng. Min-p nhìn tỉ lệ so với token mạnh nhất: giữ token nào có $p_i\ge a\,p_{\max}$, với $0\le a\le1$, rồi chuẩn hóa. Trong ví dụ quen thuộc, $a=0{,}3$ cho ngưỡng $0{,}3\times0{,}6=0{,}18$, nên giữ hai token đầu. Lần này trùng với top-p, nhưng SD3.8 sẽ cho thấy hai quy tắc có thể chọn rất khác nhau.

Locally typical sampling đặt một câu hỏi lạ hơn. Mỗi token có một độ bất ngờ $-\log p_i$, và entropy $H$ chính là độ bất ngờ trung bình, như [IT1](lesson:it-coding) đã định nghĩa. Phương pháp này ưu tiên các token có độ bất ngờ **gần mức trung bình**, tức xếp hạng theo $|-\log p_i-H|$ từ nhỏ đến lớn, rồi giữ cho đủ khối lượng.

Thử với $p=(0{,}6;\,0{,}3;\,0{,}1)$. Ba độ bất ngờ là $0{,}51$; $1{,}20$; $2{,}30$, còn $H\approx0{,}90$. Khoảng cách tới $H$ lần lượt là $0{,}39$; $0{,}31$; $1{,}40$. Token thứ hai đứng đầu bảng. Nếu chỉ cần giữ đủ $0{,}3$ khối lượng, token có xác suất cao nhất bị loại vì nó quá dễ đoán.

Chữ "typical" ở đây chỉ nói về lượng thông tin. Một token có độ bất ngờ vừa phải vẫn có thể sai sự thật hoặc sai ngữ pháp.

## SD3.7 | Viết pipeline ra giấy

Các ví dụ trên dẫn tới một thói quen đáng có: ghi cả chuỗi biến đổi theo đúng thứ tự chạy. Trong khóa này ta quy ước là: lịch sử được dùng, tập token được phép, hình phạt lên điểm, temperature, phép cắt, chuẩn hóa, rồi thuật toán bốc. Thư viện bạn dùng có thể xếp khác, nên mới phải ghi.

Cũng hãy quyết định trước xem làm gì khi không còn token nào hợp lệ. Báo lỗi cũng được, dùng phương án dự phòng đã nêu rõ cũng được. Tệ nhất là âm thầm mở lại các token đã cấm, vì khi đó bạn đang giải một bài toán khác mà không biết.

Trước khi sang bài sau, thử tự trả lời: vì sao log-xác suất của một token theo softmax gốc khác với log-xác suất của chính nó sau top-k? Bạn sẽ cần câu trả lời này khi học RL. Còn [SD5](lesson:sd-constraints) sẽ thêm các hình phạt và ràng buộc phải nhớ những gì đã sinh.

[[24 code]]
.title SD3 · Tính tay ba phép cắt và thứ tự của chúng
.prompt Với $p=(3/5;\,3/10;\,1/10)$ và ngưỡng $13/20$, hãy viết ra giấy kết quả của top-k rồi top-p, top-p rồi top-k, và min-p với $a=3/10$. Sau đó đổi ngưỡng thành $0{,}7$: hai thứ tự có còn khác nhau không?
.explain Mã dùng phân số nên không có sai số làm tròn, và khi đồng hạng thì ưu tiên chỉ số nhỏ hơn. Để ý hàm `keep` chuẩn hóa lại sau mỗi phép cắt: đó chính là chỗ làm hai thứ tự cho hai kết quả.
[[/]]

## SD3.8 | Một phân phối nhọn, một phân phối phẳng

SD3.6 còn nợ bạn một ví dụ trong đó các quy tắc chọn khác hẳn nhau. Hãy thử chúng trên hai tình huống trái ngược. Ở phân phối nhọn, token đầu chiếm $0{,}95$, phần còn lại chia nhỏ. Ở phân phối phẳng, có 100 token, mỗi token $0{,}01$. Ta dùng top-k với $k=5$ và top-p với $\rho=0{,}9$.

- Trên phân phối nhọn, top-p giữ 1 token. Top-k vẫn giữ 5, trong đó bốn token gần như vô nghĩa.
- Trên phân phối phẳng, top-p giữ 90 token. Top-k giữ 5 và vứt đi 95% khối lượng, chọn gần như tùy tiện giữa những token ngang nhau.

Vậy top-k cố định **số lượng** còn top-p cố định **khối lượng**. Min-p thì cố định tỉ lệ so với token mạnh nhất. Với $a=0{,}1$, ở phân phối nhọn nó đòi ít nhất $0{,}095$, nên chỉ token đầu qua được. Ở phân phối phẳng, mọi token đều ngang token mạnh nhất nên cả 100 đều được giữ.

Không quy tắc nào biết token nào đúng. Một phân phối phẳng có thể là chỗ có nhiều cách viết đều ổn, cũng có thể là chỗ mô hình không biết gì. Với câu hỏi chỉ có một đáp án, trường hợp sau phải được phát hiện bằng cách khác, chỉnh ngưỡng cắt không giúp được.

[[30 summary]]
.items
- "Temperature 0" là một nhánh xử lý riêng trong mã. Không ai chia logit cho 0 cả.
- Top-p luôn giữ token làm tổng vượt ngưỡng. Luật đồng hạng và số token tối thiểu thì tùy bản cài đặt, nên phải ghi lại.
- Đổi thứ tự các phép nắn có thể đổi cả tập token lẫn xác suất. Entropy cao hơn cũng chưa cho biết câu trả lời hay hơn.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: Cho $p=(0{,}6;\,0{,}3;\,0{,}1)$. Top-p với ngưỡng $0{,}65$ giữ những token nào?
A) Chỉ token 0
B) Cả ba token
*C) Token 0 và token 1
D) Token 1 và token 2
E: Token 0 mới có $0{,}6$, chưa đủ. Thêm token 1 thành $0{,}9$ thì vượt ngưỡng, và token làm vượt ngưỡng phải được giữ.

Q: Vẫn $p$ ấy, nhưng áp top-k với $k=2$ trước rồi mới áp top-p $0{,}65$. Kết quả là gì?
A) $(0{,}6;\,0{,}3;\,0{,}1)$
B) $(2/3;\,1/3;\,0)$
C) Phân phối đều
*D) $(1;\,0;\,0)$
E: Sau top-k và chuẩn hóa, token 0 lên $2/3$, lớn hơn $0{,}65$. Một mình nó đã đủ ngưỡng nên top-p dừng ngay.

Q: Min-p với $a=0{,}3$, token mạnh nhất có xác suất $0{,}6$. Token phải đạt ít nhất bao nhiêu để được giữ?
*A) $0{,}18$
B) $0{,}3$
C) $0{,}6$
D) $0{,}9$
E: Ngưỡng tính theo tỉ lệ với token mạnh nhất: $0{,}3\times0{,}6=0{,}18$. Nó không liên quan tới tổng cộng dồn như top-p.

Q: Nhiều token cùng có logit lớn nhất. Khi $\tau\to0$ từ phía dương, phân phối tiến tới đâu?
A) Luôn dồn hết về token có chỉ số 0
*B) Chia đều cho các token đồng hạng nhất
C) Đều trên toàn bộ từ vựng
D) Không có giới hạn
E: Các token đồng hạng luôn có xác suất bằng nhau ở mọi $\tau$, nên giới hạn cũng chia đều. Chọn một token cố định là luật phụ của mã greedy.

Q: Có 100 token ngang nhau. Top-k với $k=5$ giữ lại bao nhiêu khối lượng xác suất?
A) 90%
B) 50%
*C) 5%
D) 95%
E: Mỗi token có $0{,}01$, năm token được $5\times0{,}01=0{,}05$. Phần bị bỏ mới là 95%.

[[/]]
