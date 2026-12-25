@lesson it-dependence | IT2 | Nhiều Biến Ngẫu Nhiên: Joint Entropy, Conditional Entropy, MI & Data Processing
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.p.p.code.h3.p.p.formula.p.summary.reflist.quiz
@title
Biết biến này thì đoán được gì về biến kia?
@short
Entropy chung và thông tin tương hỗ
@lede
Trời âm u thì dễ mưa: biết một chuyện giúp bạn đoán chuyện khác. Bài này đo sự "giúp" ấy bằng bit, rồi cho bạn gặp một ví dụ lạ: hai biến chẳng cho biết gì về nhau, cho tới khi bạn nhìn thêm biến thứ ba.
@studio
- Dùng ví dụ sao chép một bit để giải thích entropy chung, entropy có điều kiện và thông tin tương hỗ. Rồi kể một tình huống mà hai biến có thông tin tương hỗ lớn nhưng không biến nào gây ra biến nào.
- Tự lập bảng xác suất cho XOR và tính $I(X;Z\mid Y)$. Sau đó tính lại ba con số $1$; $0{,}25$ và $0{,}544$ bit của ví dụ nhóm hiếm.
- Ai đó nói "embedding này có thông tin tương hỗ cao với nhãn nên mô hình hiểu bài". Bạn cần hỏi về những biến nào, phân phối nào, trung bình theo gì, sơ đồ phụ thuộc ra sao và có đầu vào phụ nào không?
@body

[[0 meaning]]
.why Token, nhãn, teacher, embedding không sống riêng lẻ mà phụ thuộc lẫn nhau. Muốn nói "biết cái này thì bớt mơ hồ về cái kia" một cách chính xác, ta cần entropy cho nhiều biến. Mọi công thức trong bài đều đi ra từ một bảng xác suất chung, nên bạn có thể kiểm tra từng cái bằng tay.
.learn
- Suy quy tắc chuỗi của entropy mà không cần giả định độc lập.
- Tính các ví dụ sao chép bit, hai bit độc lập và XOR.
- Phân biệt "trung bình thì bớt mơ hồ" với "lần nào cũng bớt mơ hồ".
- Hiểu vì sao xử lý dữ liệu không tạo thêm thông tin, và khi nào khẳng định ấy áp dụng được.
.pre IT1 về entropy của một biến, F2 về KL và lý do nó không âm; PB1 về xác suất có điều kiện.
.next IT4 cho thấy xử lý dữ liệu làm KL giảm; IT8 dùng quy tắc chuỗi cho câu; RM3 bàn về hỗn hợp nhiều mô hình.
[[/]]

## IT2.1 | Mọi thứ bắt đầu từ một bảng xác suất chung

IT1 đo độ mơ hồ của một biến. Giờ có hai biến $X$ và $Y$, ví dụ "trời có mây không" và "có mưa không". Thông tin đầy đủ về chúng nằm trong bảng xác suất chung $p(x,y)$. Cộng theo hàng hay theo cột, ta được phân phối riêng $p(x)$ và $p(y)$.

Coi cặp $(X,Y)$ như một biến duy nhất rồi tính entropy, ta có *entropy chung* $H(X,Y)$. Còn *entropy có điều kiện* trả lời câu hỏi: khi đã biết $X$, trung bình ta còn mơ hồ bao nhiêu về $Y$?

$$H(Y\mid X)=\sum_x p(x)\,H\big(p(Y\mid x)\big)$$

Đọc công thức từ trong ra ngoài: với mỗi giá trị $x$, tính độ mơ hồ còn lại về $Y$, rồi lấy trung bình theo mức hay gặp của $x$. Chữ "trung bình" này sẽ quan trọng ở mục IT2.4.

Hai đại lượng nối với nhau rất tự nhiên. Vì $p(x,y)=p(x)\,p(y\mid x)$, lấy $-\log$ hai vế thì độ bất ngờ của cả cặp bằng độ bất ngờ của $x$ cộng độ bất ngờ của $y$ khi đã biết $x$. Lấy trung bình, ta được $H(X,Y)=H(X)+H(Y\mid X)$. Muốn biết cả cặp, bạn tìm hiểu $X$ trước, rồi tìm nốt phần của $Y$ mà $X$ chưa cho biết.

Làm lại nhiều lần thì có *quy tắc chuỗi* $H(X_1,\dots,X_T)=\sum_t H(X_t\mid X_{<t})$, trong đó $X_{<t}$ là mọi biến đứng trước. Công thức này không cần các biến độc lập. Nếu chúng độc lập, phần điều kiện mới bỏ đi được. Trong bài ta chỉ dùng tập kết quả hữu hạn, để không phải lo những phép trừ có vô cực.

[[4 anim]]
% scene=mutual id=anim-it-dependence-1
.lens Kéo mức phụ thuộc giữa $X$ và $Y$. Phần mơ hồ còn lại về $Y$ co vào hay giãn ra?
[[/]]

[[5 conceptlab]]
% model=mutual_information id=it-dependence-lab-1
.lens Giữ nguyên phân phối riêng của từng biến, chỉ đổi mức phụ thuộc. Tìm trường hợp nhìn riêng từng biến thì y hệt nhau, KL giữa các phân phối riêng bằng $0$, mà thông tin tương hỗ lại lớn.
[[/]]

## IT2.2 | Ba thí nghiệm với đồng xu

Lấy vài đồng xu cân đối ra thử, vì ở đây mọi phép tính đều nhẩm được.

**Sao chép.** Tung một đồng xu được $X$, rồi chép lại: $Y=X$. Chỉ có hai khả năng, $00$ và $11$, mỗi khả năng $1/2$. Vậy $H(X)=H(Y)=1$ bit, nhưng $H(X,Y)$ cũng chỉ là $1$ bit, và $H(Y\mid X)=0$. Nếu cộng $1+1=2$, bạn đã đếm cùng một sự mơ hồ hai lần.

**Độc lập.** Tung hai đồng xu riêng. Có bốn khả năng ngang nhau, $H(X,Y)=2$ bit, và biết $X$ không giúp gì: $H(Y\mid X)=1$ bit.

**XOR.** Vẫn hai đồng xu độc lập $X$, $Y$, nhưng thêm $Z=X\oplus Y$, bằng $1$ khi hai đồng xu khác mặt. Nhìn riêng $Z$ và $X$: dù $X$ là gì, $Z$ vẫn là $0$ hoặc $1$ với xác suất như nhau. Biết $X$ không cho biết gì về $Z$. Nhưng nếu bạn đã biết $Y$, thì từ $X$ suy ra ngay $Z$. Một mối liên hệ vốn vô hình bỗng hiện ra trọn vẹn $1$ bit khi có thêm biến thứ ba.

:::slow XOR nhìn trên bốn dòng
Viết hết bốn khả năng theo thứ tự $X$, $Y$, $Z$: 000, 011, 101, 110. Che cột giữa đi. Với $X=0$ còn hai dòng, $Z$ là $0$ ở dòng này và $1$ ở dòng kia; với $X=1$ cũng vậy. Giờ mở cột giữa và chỉ giữ những dòng có $Y=1$: còn 011 và 110. Thấy $X=0$ là biết $Z=1$, thấy $X=1$ là biết $Z=0$. Không dòng nào thay đổi, ta chỉ gạch đi những dòng không hợp với $Y=1$.
:::

XOR phá vỡ hai trực giác hay gặp: "biết thêm thì liên hệ chỉ có thể yếu đi", và "từng cặp độc lập thì cả nhóm độc lập". IT2.7 sẽ quay lại viết nó thành công thức.

## IT2.3 | Thông tin tương hỗ: bớt mơ hồ được bao nhiêu

Phần "biết $X$ giúp bớt mơ hồ về $Y$" chính là hiệu $H(Y)-H(Y\mid X)$. Ta gọi nó là *thông tin tương hỗ* (mutual information, viết tắt MI) và ký hiệu $I(X;Y)$. Quy tắc chuỗi cho $H(Y\mid X)=H(X,Y)-H(X)$; thay vào, hiệu ấy thành $H(X)+H(Y)-H(X,Y)$, một biểu thức đối xứng. Vậy $X$ cho biết về $Y$ bao nhiêu thì $Y$ cho biết về $X$ bấy nhiêu.

Còn một cách nhìn thứ hai. Viết ba entropy ấy theo định nghĩa rồi gom log lại, mỗi cặp $(x,y)$ góp $p(x,y)\log\frac{p(x,y)}{p(x)\,p(y)}$, và tổng của chúng là một KL:

$$I(X;Y)=D\big(p_{XY}\,\Vert\,p_X\,p_Y\big)$$

Vế phải so phân phối chung thật với phân phối chung mà ta sẽ có **nếu** hai biến độc lập. KL không âm, và chỉ bằng $0$ khi hai phân phối trùng nhau (F2). Vậy $I\ge0$, và $I=0$ đúng khi hai biến độc lập.

Với từng cặp giá trị cụ thể, số hạng $\log\frac{p(x,y)}{p(x)\,p(y)}$ vẫn có thể âm. Nó âm khi cặp ấy xuất hiện ít hơn mức ta trông đợi nếu độc lập. Chỉ trung bình của các số hạng mới được bảo đảm không âm.

Cũng đừng đọc MI thành quan hệ nhân quả. Số người cầm ô và số vũng nước trên đường có MI lớn, nhưng cầm ô không tạo ra vũng nước. Cả hai cùng do trời mưa, còn MI chỉ báo rằng chúng có liên quan.

## IT2.4 | Biết thêm mà lại mơ hồ hơn?

Vì $I(X;Y)\ge0$, ta luôn có $H(Y\mid X)\le H(Y)$, và thêm biến nữa vào phần điều kiện cũng vậy: $H(Y\mid X,Z)\le H(Y\mid X)$. Biết thêm thì không bao giờ mơ hồ hơn. Nghe hiển nhiên, nhưng câu này chỉ đúng **về trung bình**.

Hãy nghĩ tới một bệnh hiếm. Trước khi xét nghiệm, bạn gần như chắc mình khỏe. Xét nghiệm báo dương tính, và giờ bạn thực sự phân vân. Bạn vừa biết thêm, và mơ hồ hơn trước.

Làm thành số: $X=1$ là thuộc nhóm hiếm, với xác suất $1/4$. Khi $X=0$ thì $Y=0$ chắc chắn. Khi $X=1$ thì $Y$ như tung đồng xu cân đối. Xác suất $Y=1$ nói chung là $\tfrac14\cdot\tfrac12=\tfrac18$, nên $H(Y)\approx0{,}544$ bit. Biết mình thuộc nhóm hiếm, độ mơ hồ nhảy lên $1$ bit, cao hơn $0{,}544$. Còn trung bình thì $H(Y\mid X)=\tfrac34\cdot0+\tfrac14\cdot1=0{,}25$ bit, vẫn thấp hơn $0{,}544$ như công thức hứa.

Vậy khi viết, hãy phân biệt $H(Y\mid X)$, một trung bình, với $H(Y\mid X=x)$, một tình huống cụ thể. Bất đẳng thức ở đầu mục chỉ nói về cái thứ nhất.

## IT2.5 | Xử lý dữ liệu không tạo thêm thông tin

Bạn chụp ảnh một trang sách ($X$ thành $Y$), rồi làm mờ bức ảnh ($Y$ thành $Z$). Bức ảnh mờ không thể cho biết về trang sách nhiều hơn ảnh gốc. Định lý tên *data processing inequality* (DPI) nói đúng điều đó: $I(X;Z)\le I(X;Y)$.

Điều kiện là ba biến tạo thành chuỗi Markov $X\to Y\to Z$, nghĩa là $Z$ chỉ biết về $X$ thông qua $Y$. Để chứng minh, ta hỏi cả hai bức ảnh $(Y,Z)$ gộp lại cho biết bao nhiêu về $X$, rồi đếm số ấy theo hai thứ tự. Viết $I(X;Z\mid Y)$ cho phần $Z$ còn cho biết thêm về $X$ khi đã có $Y$; IT2.7 định nghĩa nó đầy đủ.

Xem ảnh gốc trước: $I(X;Y,Z)=I(X;Y)+I(X;Z\mid Y)$. Có ảnh gốc rồi thì ảnh mờ không thêm được gì, nên số hạng cuối bằng $0$ do tính Markov. Xem ảnh mờ trước: $I(X;Y,Z)=I(X;Z)+I(X;Y\mid Z)\ge I(X;Z)$, vì số hạng cuối không âm. Hai dòng cùng đếm một lượng, nên $I(X;Y)\ge I(X;Z)$.

Thêm nhiễu ngẫu nhiên độc lập khi xử lý vẫn được. Thứ phá định lý là một đường tắt. Nếu bước tạo ra $Z$ còn lén nhìn $X$, hoặc nhận thêm thông tin phụ nào khác, bất đẳng thức không còn áp dụng. Khi vẽ sơ đồ một hệ thống, hãy vẽ đủ mọi đầu vào trước khi gọi tên DPI.

Có hai cách dùng sai hay gặp trong học máy. Thứ nhất, so biểu diễn ở hai thời điểm huấn luyện rồi nói tới DPI, trong khi tham số thay đổi nên đó không còn là cùng một chuỗi xử lý. Thứ hai, kết luận rằng nén thì luôn làm bài kém đi. DPI nói tổng thông tin về $X$ không tăng, nhưng phần bị bỏ có thể chính là phần chẳng liên quan tới câu hỏi bạn cần trả lời.

## IT2.6 | Bỏ bớt mà không mất gì

Câu cuối vừa rồi đáng được nói rõ hơn. Nếu chỉ đổi tên các kết quả, mỗi tên cũ ứng với đúng một tên mới, thì entropy và MI giữ nguyên. Nếu gộp các kết quả lại thì có thể mất. Ở ví dụ sao chép bit, $I(X;Y)=1$ bit; gộp mọi giá trị của $Y$ thành một hằng số $Z$ thì $I(X;Z)=0$, mất sạch.

Ở giữa có một trường hợp đẹp. Gọi $T(Y)$ là một bản tóm tắt của $Y$. Nếu đã biết $T$ mà $Y$ không cho biết thêm gì về $X$, tức $I(X;Y\mid T)=0$, thì $T$ giữ trọn thông tin về $X$. Người ta gọi $T$ là một *thống kê đủ*. Đủ ở đây là đủ cho $X$ này, theo phân phối này. Một embedding đủ để phân loại chủ đề chưa chắc đủ để trả lời câu hỏi về ngày tháng trong cùng đoạn văn.

:::far Trí nhớ của một agent cũng là $T(Y)$
Agent chỉ thấy từng mảnh của thế giới có thể giữ cả lịch sử, hoặc nén nó thành một phân phối trên các trạng thái, gọi là niềm tin. [R12](lesson:rl-pomdp) cho thấy niềm tin tính từ mô hình đúng là đủ để quyết định, giống $T$ ở đây. Bản tóm tắt hội thoại của một agent LLM cũng là một $T(Y)$, nhưng không có gì bảo đảm nó đủ. Muốn bắt lỗi, hãy tìm hai lịch sử cần hai quyết định khác nhau mà cho ra cùng một bản tóm tắt.
:::

## IT2.7 | Thông tin tương hỗ khi đã biết biến thứ ba

Mục IT2.5 đã mượn tạm ký hiệu $I(X;Z\mid Y)$, còn XOR thì vẫn chờ một công thức. *Thông tin tương hỗ có điều kiện* làm đúng như tên gọi: với mỗi giá trị $z$, đo mức phụ thuộc giữa $X$ và $Y$ trong thế giới ấy, rồi lấy trung bình theo $p(z)$:

$$I(X;Y\mid Z)=\sum_z p(z)\,D\big(p(X,Y\mid z)\,\Vert\,p(X\mid z)\,p(Y\mid z)\big)$$

Nó không âm, và bằng $0$ khi $X$, $Y$ độc lập trong **mọi** thế giới $z$ có thể xảy ra. Độc lập khi nhìn chung không kéo theo độc lập khi có điều kiện. Với XOR, $I(X;Z)=0$ mà $I(X;Z\mid Y)=1$ bit.

Lưu ý nhỏ khi tính: chỉ xét những $z$ có xác suất dương. Với $z$ không bao giờ xảy ra, tỉ số $0/0$ không cho bạn bảng xác suất nào cả. Khi biến liên tục, phân phối có điều kiện cần được định nghĩa cẩn thận hơn; bài này không đi vào đó.

Lab dưới đây lập bảng xác suất chung cho ba trường hợp: sao chép, XOR và nhóm hiếm, rồi tính mọi thứ từ định nghĩa. Việc ước lượng MI từ embedding của mạng nơ-ron khó hơn nhiều, vì ở đó bạn không có sẵn bảng này.

[[24 code]]
.title IT2 · Đọc mọi thứ từ một bảng xác suất chung
.prompt Viết một hàm nhận bảng xác suất chung và danh sách cột cần giữ, trả về entropy của các cột đó. Chỉ với hàm này, hãy tính $I(X;Z)$ và $I(X;Z\mid Y)$ cho XOR, $H(X,Y)$ cho sao chép bit, rồi $H(Y)$ và $H(Y\mid X)$ cho nhóm hiếm. Trước khi chạy, đoán xem con số nào sẽ bằng $0$.
.explain Mọi đại lượng trong bài đều là tổng hiệu của các entropy chung. Chẳng hạn $I(X;Z\mid Y)=H(X,Y)+H(Z,Y)-H(Y)-H(X,Z,Y)$. Kết quả cần thấy: XOR cho $0$ rồi $1$ bit, sao chép cho $1$ bit, nhóm hiếm cho khoảng $0{,}544$ và $0{,}25$ bit, trong khi riêng tại $X=1$ là $1$ bit.
[[/]]

## IT2.8 | Ba teacher bất đồng: đo phần nào là do teacher khác nhau?

Bây giờ dùng thông tin tương hỗ cho một câu hỏi thật trong distillation. Ba teacher dự đoán xác suất của token "có" lần lượt là $0{,}9$; $0{,}1$ và $0{,}1$. Chọn ngẫu nhiên một teacher rồi lấy mẫu token từ nó. Kết quả khá khó đoán. Nhưng khó đoán vì mỗi teacher tự phân vân, hay vì các teacher không đồng ý với nhau?

Xác suất "có" trung bình là $0{,}367$, và entropy của phân phối trung bình ấy là $0{,}657$ nat. Trong khi đó mỗi teacher đều khá chắc chắn, entropy riêng chỉ $0{,}325$ nat. Phần chênh $0{,}332$ nat không đến từ teacher nào cả. Nó đến từ sự bất đồng, và chính là thông tin tương hỗ $H(Y)-H(Y\mid T)$ giữa "token nào" ($Y$) và "teacher nào" ($T$).

[[28 formula]]
% công thức (giữ nguyên): I(T;Y)=H\!\left(\bar p\right)-\frac13\sum_{t}H(p_t)\approx 0{,}657-0{,}325=0{,}332
.cap Lấy độ mơ hồ của dự đoán trung bình, trừ đi độ mơ hồ trung bình của từng teacher. Phần còn lại là do các teacher bất đồng.
[[/]]

Để thấy con số này phân biệt được gì, hãy tưởng tượng cả ba teacher đều nói $0{,}367$. Dự đoán trung bình vẫn vậy, entropy vẫn $0{,}657$, nhưng thông tin tương hỗ bằng $0$ vì biết tên teacher chẳng giúp gì.

Hai tình huống trông giống nhau ở phân phối trung bình mà cần cách xử lý khác hẳn. Khi mỗi teacher tự phân vân, thêm teacher cùng loại không giúp nhiều. Khi các teacher bất đồng, câu hỏi nên là **ai đáng tin ở loại prompt này**. Lấy trung bình lúc ấy sẽ dạy student một thái độ nửa vời mà không teacher nào có.

Bạn sẽ còn gặp phép trừ này hai lần. [IT5](lesson:it-divergences) dùng nó cho hai nguồn và gọi là Jensen–Shannon, [RM3](lesson:rm-uncertainty) dùng nó để tách "nhãn vốn mơ hồ" khỏi "các reward model bất đồng".

[[30 summary]]
.items
- $H(Y\mid X)$ là trung bình theo $X$. Ở một giá trị $x$ cụ thể, độ mơ hồ về $Y$ vẫn có thể tăng.
- Thông tin tương hỗ là KL giữa phân phối chung thật và phân phối chung giả sử độc lập. Nó đo sự phụ thuộc, không cho biết cái nào gây ra cái nào.
- Biết thêm biến thứ ba có thể làm lộ ra một mối liên hệ, như XOR. Còn data processing inequality chỉ dùng được khi $Z$ thật sự chỉ biết về $X$ qua $Y$.
[[/]]

[[31 reflist]]
[[/]]

[[32 quiz]]
.qs
Q: $X$ là một đồng xu cân đối và $Y=X$. Entropy chung $H(X,Y)$ bằng bao nhiêu?
A) $2$ bit
*B) $1$ bit
C) $0$
D) Không xác định được
E: Chỉ có hai khả năng $00$ và $11$, mỗi khả năng $0{,}5$. Cộng $1+1$ là đếm hai lần cùng một sự mơ hồ.

Q: $X$, $Y$ là hai đồng xu độc lập cân đối, $Z=X\oplus Y$. Cặp $I(X;Z)$ và $I(X;Z\mid Y)$ là bao nhiêu bit?
A) $1$ và $0$
B) $1$ và $1$
*C) $0$ và $1$
D) $0$ và $0$
E: Nhìn riêng, $X$ không cho biết gì về $Z$. Khi đã biết $Y$ thì từ $X$ suy ra ngay $Z$.

Q: Ta có $H(Y\mid X)\le H(Y)$. Từ đó có suy ra $H(Y\mid X=x)\le H(Y)$ với mọi $x$ không?
A) Có, vì trung bình nhỏ hơn thì từng giá trị cũng nhỏ hơn
B) Có, nếu tập kết quả hữu hạn
C) Có, nếu $X$ và $Y$ phụ thuộc nhau
*D) Không, bất đẳng thức chỉ nói về trung bình theo $X$
E: Trong ví dụ nhóm hiếm, biết $X=1$ làm độ mơ hồ tăng từ khoảng $0{,}544$ lên $1$ bit, dù trung bình vẫn giảm còn $0{,}25$.

Q: Muốn dùng $I(X;Z)\le I(X;Y)$ thì cần điều gì?
*A) $Z$ chỉ biết về $X$ thông qua $Y$
B) $Y$ và $Z$ có cùng kích thước tensor
C) $Z$ có ít chiều hơn $Y$
D) Bước xử lý từ $Y$ sang $Z$ phải tất định
E: Đó là điều kiện chuỗi Markov $X\to Y\to Z$. Nhiễu độc lập vẫn được, nhưng một đầu vào phụ mang thông tin về $X$ thì phá điều kiện này.

Q: Cả ba teacher đều gán cho token "có" đúng xác suất $0{,}367$. Thông tin tương hỗ giữa "teacher nào" và "token nào" là bao nhiêu?
A) $0{,}657$
B) $0{,}332$
C) $0{,}325$
*D) $0$
E: Biết tên teacher không làm đổi phân phối của token, nên nó không giúp bớt mơ hồ chút nào.
[[/]]
