@lesson ag-loss-mask | AG3 | Mặt Nạ Loss Và Token Nhiều Lượt: Ai Viết Token Nào?
@sig meaning.h3.p.p.anim.h3.p.formula.p.p.h3.p.p.p.h3.p.h3.p.p.p.p.h3.ul.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Mặt nạ loss qua nhiều lượt: token này do ai viết?
@short
Che token của công cụ
@lede
Một quỹ đạo có 540 token, trong đó 480 token do công cụ viết. Quên che chúng đi, ta sẽ dạy mô hình tự bịa ra kết quả tìm kiếm, mà không có dòng cảnh báo nào.
@studio
- Thầy đọc một đoạn văn cho học sinh chép. Vì sao không nên chấm điểm văn của học sinh dựa trên đoạn đó? Nối câu chuyện này với mặt nạ loss.
- Tự suy gradient của log xác suất cả quỹ đạo và chỉ ra số hạng nào biến mất, vì sao.
- Thiết kế ba phép thử tự động để bắt lỗi mặt nạ trước khi bạn bấm chạy một đợt huấn luyện dài.
@body

[[0 meaning]]
.why Trong quỹ đạo của agent, chữ của mô hình và chữ của công cụ nằm liền nhau thành một dãy. Tính loss nhầm chỗ thì chương trình vẫn chạy êm, chỉ có mô hình là học sai. Bài này giúp bạn biết chính xác token nào được học, và cách phát hiện khi có gì lẫn lộn.
.learn
- Suy ra mặt nạ loss từ xác suất của cả quỹ đạo.
- Tính xem công cụ chiếm bao nhiêu phần loss khi ta quên che.
- Phát hiện ratio giả sinh ra khi mã hóa lại chữ thành token.
.pre B4 về việc che câu hỏi khi làm SFT, R3 về lý do môi trường biến mất khỏi gradient, PG2 về ratio của PPO.
.next AG4 về lúc mô hình trượt sạch nên RL chưa có gì để học, U3 về các nguồn lệch khác giữa máy sinh và máy huấn luyện.
[[/]]

## AG3.1 | Mô hình có nên chịu trách nhiệm cho điều Google viết ra?

Một agent tìm kiếm viết câu truy vấn dài 25 token. Công cụ trả về 300 token văn bản. Agent đọc rồi viết tiếp. Trong bộ nhớ, tất cả nằm liền nhau thành một dãy số, không còn dấu hiệu nào cho biết ai viết đoạn nào. Nếu cứ thế tính loss trên cả dãy, ta đang bắt mô hình chịu trách nhiệm cho 300 token mà nó không viết.

Cách tránh thì bạn đã biết từ [B4](lesson:b-sft): câu hỏi của người dùng được che khỏi loss, vì viết câu hỏi không phải việc của trợ lý. Ở đây vẫn là phép che ấy, chỉ khác là phải che ở mọi lượt, và phần bị che thường dài hơn hẳn phần được học. Quên che thì chương trình vẫn chạy, loss vẫn giảm.

[[4 anim]]
% scene=maskrow id=anim-ag-loss-mask-1
.lens Mọi token đều đi qua forward, nhưng chỉ token của mô hình được vào loss.
[[/]]

## AG3.2 | Công thức gradient tự bỏ các token đó

Trong SFT, che chỗ nào là do ta chọn. Trong RL, mặt nạ đi ra thẳng từ công thức. Xác suất của cả quỹ đạo $\tau$ là tích của hai loại xác suất xen kẽ: policy chọn hành động $a_t$ khi đã thấy lịch sử $h_t$, rồi môi trường trả về quan sát $o_t$ tùy theo trạng thái thật $e_t$ của nó. Lấy log thì tích thành tổng:

[[7 formula]]
% công thức (giữ nguyên): \log p_\theta(\tau)=\sum_t \log\pi_\theta(a_t\mid h_t)+\sum_t\log P(o_t\mid e_t,a_t)
.cap Tổng thứ nhất là phần mô hình viết, có chứa $\theta$. Tổng thứ hai là phần công cụ trả về, không chứa $\theta$.
[[/]]

Bây giờ lấy đạo hàm theo tham số $\theta$ của mô hình. Phần thứ hai cho 0, vì công cụ tìm kiếm không chứa $\theta$. Đây vẫn là lập luận ở [R3](lesson:rl-pg), nơi môi trường biến mất khỏi gradient; môi trường hôm nay chỉ khác là nó trả lời bằng chữ. Vậy policy gradient đúng chỉ gồm các token hành động, và mặt nạ là cách viết công thức này khi hai loại token nằm chung một mảng.

:::slow Mô hình cũng cho token công cụ một xác suất kia mà?
Giả sử công cụ là bảng tra thủ đô, hỏi Pháp thì luôn trả "Paris". Mô hình đoán chữ ấy với xác suất $0{,}1$, và huấn luyện thêm thì có thể thành $0{,}3$. Nhưng bảng tra vẫn trả "Paris" với xác suất 1, trước cũng như sau. Xác suất của quỹ đạo lấy số 1 của bên đã viết ra chữ, không lấy $0{,}1$ của bên ngồi đoán.
:::

Đừng hiểu "che" thành "xóa". Token quan sát vẫn phải đi qua mô hình ở bước forward, tức lượt tính xuôi để có xác suất, vì các hành động sau cần đọc chúng. Ta chỉ bỏ chúng khỏi loss.

## AG3.3 | Quên mặt nạ thì sai tới mức nào?

Lấy quỹ đạo trong phần mã ở cuối bài: mô hình viết 60 token qua ba lượt, công cụ trả về 480 token. Quên mặt nạ thì $480/540$, tức 88,9% số hạng trong loss là của công cụ.

Phần thừa ấy dạy điều gì thì tùy dấu của advantage, con số cho biết quỹ đạo này tốt hơn hay kém hơn mức trung bình. Khi quỹ đạo tốt, ta tăng xác suất cho cả đoạn văn bản tìm được, tức là dạy mô hình tự bịa ra những kết quả tìm kiếm trông như thật. Khi quỹ đạo xấu, ta hạ xác suất của những câu văn hoàn toàn bình thường và làm hỏng khả năng ngôn ngữ. Bài báo [Search-R1](https://arxiv.org/abs/2503.09516) thử cả hai cách, và bản có che token truy xuất cho kết quả tốt hơn đều đặn.

Còn một chỗ hay bị sót: các con số trên bảng theo dõi. Trong ví dụ này, log-prob trung bình của phần mô hình viết là $-0{,}383$. Trộn cả token công cụ vào, nó thành $-2{,}098$. Entropy, KL và tỉ lệ bị clip cũng lệch theo. Vậy **mặt nạ phải áp cho cả loss lẫn các số đo**.

## AG3.4 | Che xong rồi thì chia cho cái gì?

Sau khi che, ta cộng loss trên các token của mô hình rồi chia để lấy trung bình. Có hai mẫu số hợp lý, cũng là hai kiểu trung bình ở [SF3](lesson:sft-packing). Chia cho số token của mô hình trong cả batch thì mọi token nặng như nhau. Chia trong từng quỹ đạo trước rồi mới lấy trung bình các quỹ đạo thì mỗi quỹ đạo nặng như nhau, nên token ở quỹ đạo ngắn nặng hơn. [U1](lesson:u-drgrpo) phân tích độ lệch mà kiểu thứ hai gây ra trong GRPO.

Còn một mẫu số sai mà rất kín: tổng độ dài, kể cả token công cụ. Hai quỹ đạo có cùng số token hành động sẽ nhận bước học khác nhau, chỉ vì kết quả tìm kiếm dài ngắn khác nhau.

## AG3.5 | Cùng một dòng chữ, hai dãy token

Giả sử bạn đã che đúng. Vẫn còn một lỗi tinh vi hơn. Nhiều hệ thống lưu hội thoại dưới dạng chữ, tới lúc huấn luyện mới mã hóa lại chữ thành token. Không có gì bảo đảm ta nhận lại đúng dãy token mà mô hình đã sinh.

Thử với một bộ từ vựng tí hon gồm `a`, `b`, `c`, `ab`, `bc`. Mô hình sinh `a` rồi `bc`. Giải mã ra chữ "abc". Tokenizer tham lam, luôn lấy mảnh dài nhất, đọc lại thành `ab` rồi `c`. Chữ giống hệt, token khác hẳn.

Chỗ hỏng là ratio của PPO: xác suất mà policy đang học gán cho đoạn đã sinh, chia cho xác suất lúc sinh ra nó. Trọng số chưa hề thay đổi, nên ratio đáng ra phải bằng 1. Nhưng mô hình gán xác suất $0{,}3\times0{,}5=0{,}15$ cho cách tách đầu và $0{,}1\times0{,}6=0{,}06$ cho cách tách sau. Ratio tính ra là $0{,}06/0{,}15=0{,}4$.

Thuật toán tưởng policy đã đi rất xa. Với advantage dương, gradient bị nhân với $0{,}4$. Với advantage âm, PPO thấy xác suất đã giảm quá mức cho phép nên cắt luôn gradient về 0. Cả hai phản ứng đều dành cho một thay đổi chưa từng xảy ra.

Lỗi thường nấp ở các chỗ nối: giữa cuối lượt của mô hình và đầu kết quả công cụ, ở dấu xuống dòng do chat template thêm vào, hay trong đoạn JSON được in lại với khoảng trắng khác.

:::far Tử số và mẫu số phải hỏi về cùng một sự kiện
Ratio ở đây là trọng số importance sampling của [F1](lesson:g1-prob): xác suất mới chia xác suất cũ của **cùng** một kết quả. Dãy (`ab`, `c`) và dãy (`a`, `bc`) là hai kết quả khác nhau, nên thương của chúng vô nghĩa dù chữ in ra giống hệt. Chưng cất gặp lại đúng cái bẫy này khi teacher và student dùng hai tokenizer khác nhau ([MR7](lesson:mr7)).
:::

## AG3.6 | Cách làm an toàn

- Lưu token ID và log-prob ngay lúc sinh. Đừng dựng lại chúng từ chữ.
- Ghép quỹ đạo bằng cách nối ID: ID của mô hình giữ nguyên, chỉ mã hóa phần quan sát mới.
- Lưu mặt nạ cùng lúc với token, vì chỉ lúc đó ta mới biết chắc ai viết token nào.
- Token kết thúc lượt do mô hình sinh thì phải được học. Che mất nó, mô hình không học được khi nào nên dừng.
- Khi môi trường cắt lượt vì hết ngân sách, token kết thúc do môi trường chèn vào không phải của mô hình, nên phải che.

## AG3.7 | Phép thử mười phút

Hai lỗi trên đều không báo gì khi chạy, nên phải chủ động đi tìm. Lấy một batch, giữ nguyên trọng số, tính lại log-prob rồi so với log-prob đã lưu. Trên token hành động, ratio phải gần 1, chỉ lệch chút ít do sai số số học ([U3](lesson:u-mismatch) giải thích các nguồn lệch còn lại). Tiếp theo, in một quỹ đạo ra màn hình và tô màu theo mặt nạ: mọi chữ do công cụ viết phải có màu xám. Cuối cùng, thay nội dung quan sát bằng chữ khác, giữ nguyên hành động, rồi kiểm tra rằng số token được huấn luyện không đổi.

Ba phép thử này rẻ hơn nhiều so với việc chạy ba ngày rồi mới thấy mô hình bắt đầu tự viết kết quả tìm kiếm.

[[26 code]]
.title Đếm token của công cụ và bắt một ratio giả
.prompt Tính tay ba con số: phần loss của công cụ khi quên mặt nạ, log-prob trung bình khi lẫn token công cụ, và ratio sau khi mã hóa lại "abc". Sau đó thử tăng một kết quả công cụ lên gấp đôi. Con số nào đổi, con số nào phải đứng yên?
.explain Kết quả khớp với bài: 88,9%, $-2{,}098$ và ratio $0{,}40$ dù trọng số chưa đổi. Log-prob trung bình đúng là $-0{,}383$, và nó đứng yên dù kết quả công cụ dài thế nào. Các xác suất ở đây do ta tự đặt cho dễ tính.
[[/]]

[[27 conceptlab]]
% model=masking id=clab-ag-loss-mask
.lens Bật rồi tắt mặt nạ và xem token nào còn góp vào loss.
[[/]]

[[28 summary]]
.items
- Token quan sát đi qua forward nhưng không nằm trong loss, vì môi trường không phụ thuộc $\theta$.
- Mặt nạ phải áp cho cả loss, mẫu số lẫn các số đo như log-prob trung bình và KL.
- Lưu token ID ngay lúc sinh. Mã hóa lại từ chữ có thể tạo ra ratio khác 1 dù trọng số chưa đổi.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Vì sao token do công cụ trả về không góp gì vào policy gradient?
A) Vì chúng không đi qua bước forward của mô hình
*B) Vì cơ chế sinh ra chúng không phụ thuộc $\theta$
C) Vì bộ chấm gán cho chúng advantage bằng 0
D) Vì mô hình gán cho chúng xác suất rất nhỏ
>A) Chúng có đi qua forward, vì hành động sau cần đọc chúng. Chỗ chúng không có mặt là loss.
>C) Bộ chấm cho điểm cả quỹ đạo, không ai đặt riêng số 0 cho token công cụ. Chúng rời khỏi gradient ngay từ bước lấy đạo hàm theo $\theta$.
>D) Xác suất nhỏ thì $-\log p$ lớn, nên nếu lọt vào loss chúng còn chiếm phần to hơn. Điều quyết định là ai sinh ra token, không phải xác suất của nó.
E: Trong $\log p_\theta(\tau)$, phần của công cụ là $\log P(o_t\mid e_t,a_t)$. Nó không chứa $\theta$ nên đạo hàm bằng 0. Các token ấy vẫn đi qua forward, vì hành động sau cần đọc chúng.
S: AG3.2

Q: Mô hình viết 60 token, công cụ trả về 480. Quên mặt nạ thì bao nhiêu phần số hạng trong loss là của công cụ?
A) Khoảng 11,1%
B) Khoảng 12,5%
C) Khoảng 87,5%
*D) Khoảng 88,9%
>A) $60/540$ là phần của mô hình. Đề hỏi phần của công cụ, tức phần còn lại.
>B) Bạn lấy $60/480$, tức đem mô hình so với công cụ. Đề hỏi công cụ chiếm bao nhiêu trong cả quỹ đạo 540 token.
>C) Bạn lấy 100% trừ $60/480$. Mẫu số phải là cả quỹ đạo, 540 token, không phải riêng 480 token của công cụ.
E: Mẫu số là cả quỹ đạo: $480/(480+60)\approx0{,}889$. Con số 11,1% là phần của mô hình. Còn 12,5% và 87,5% đến từ việc chia cho 480, quên cộng 60 token của mô hình vào tổng.
S: AG3.3

Q: Một kết quả tìm kiếm dài 300 token nằm giữa hai lượt của mô hình. Xử lý các token ấy thế nào cho đúng?
A) Bỏ khỏi cả forward lẫn loss
B) Bỏ khỏi forward, giữ trong loss
*C) Giữ trong forward, bỏ khỏi loss
D) Giữ trong cả forward lẫn loss
>A) Phần loss bạn xử lý đúng. Nhưng xóa khỏi forward thì lượt sau được tính log-prob như thể mô hình chưa từng đọc kết quả tìm kiếm.
>B) Hai bước bị đổi chỗ. Token không vào forward thì không có xác suất nào được tính cho nó, nên cũng chẳng có gì để đưa vào loss.
>D) Giữ trong loss nghĩa là dạy mô hình tự viết ra kết quả tìm kiếm. Đoạn này nó chỉ cần đọc, không cần học cách viết.
E: Lượt sau cần đọc kết quả tìm kiếm, nên forward phải có nó. Mô hình không viết ra nó, nên loss thì không. Bỏ khỏi cả hai là hiểu "che" thành "xóa": khi đó log-prob của lượt sau được tính trên một ngữ cảnh khác lúc sinh.
S: AG3.2

Q: Trọng số chưa đổi mà ratio trên token hành động lại bằng $0{,}4$. Bạn nghi điều gì đầu tiên?
A) Policy đã đi quá xa nên cần thu nhỏ bước cập nhật
B) Advantage âm nên phép cắt của PPO hạ ratio xuống
C) Kết quả công cụ quá dài kéo ratio trung bình xuống
*D) Chữ được mã hóa lại thành một dãy token khác
>A) Ratio so policy mới với policy lúc sinh. Trọng số chưa đổi thì hai policy là một, nên chưa có bước đi nào để thu nhỏ.
>B) Phép cắt chỉ xuất hiện sau khi ratio đã được tính xong. Advantage mang dấu gì cũng không đổi được bản thân ratio.
>C) Ratio này đo trên token hành động, token công cụ không có mặt trong phép tính. Kết quả dài hay ngắn thì cùng trọng số vẫn cho cùng log-prob.
E: Cùng trọng số, cùng token thì ratio phải gần 1. Nếu chữ được tách khác đi, hai xác suất thuộc về hai dãy token khác nhau: $0{,}06/0{,}15=0{,}4$. Policy chưa cập nhật lần nào nên không thể đã "đi xa".
S: AG3.5

Q: Quỹ đạo có hai token kết thúc lượt: một do mô hình sinh, một do môi trường chèn khi hết ngân sách. Token nào được tính vào loss?
*A) Chỉ token do mô hình sinh
B) Cả hai, vì chúng có cùng ID
C) Chỉ token do môi trường chèn
D) Không token nào trong hai token
>B) Cùng ID nhưng khác người viết. Học theo token do môi trường chèn là dạy mô hình dừng ngang chừng ở chỗ nó chưa muốn dừng.
>C) Bạn chọn ngược. Token môi trường chèn vào là token phải che, còn token mô hình sinh mới là quyết định dừng mà ta muốn dạy.
>D) Che cả hai thì mô hình không được học lúc nào nên dừng, và về sau dễ viết mãi không thôi.
E: Dừng lúc nào là một quyết định của mô hình, nên token nó sinh phải được học. Token kia có thể trùng ID, nhưng mô hình không chọn nó. Mặt nạ hỏi ai viết, không hỏi token đó là gì.
S: AG3.6

Q: Hai quỹ đạo cùng có 60 token hành động, nhưng kết quả công cụ dài 100 và $1\,000$ token. Loss đã che đúng, rồi chia cho tổng độ dài mỗi quỹ đạo. Điều gì xảy ra?
A) Quỹ đạo có kết quả dài nhận bước học lớn hơn
B) Hai quỹ đạo nhận bước học như nhau vì đã che
*C) Quỹ đạo có kết quả dài nhận bước học nhỏ hơn
D) Token công cụ lại được học vì nằm trong mẫu số
>A) Kết quả dài làm mẫu số lớn, mà mẫu số lớn thì thương nhỏ lại. Bạn đang đọc phép chia theo chiều ngược.
>B) Che xong thì hai tử số cùng có 60 số hạng, tới đó bạn đúng. Nhưng hai mẫu số vẫn khác nhau, vì chúng đếm cả token công cụ.
>D) Đứng ở mẫu số chỉ làm đổi cỡ của loss. Token công cụ không có số hạng nào ở tử số, nên không được học.
E: Tử số của hai bên cùng là tổng của 60 số hạng, nhưng một bên chia cho 160, bên kia chia cho $1\,060$. Che ở tử số chưa đủ. Mẫu số cũng phải là thứ mô hình quyết định, chẳng hạn số token hành động.
S: AG3.4

[[/]]
