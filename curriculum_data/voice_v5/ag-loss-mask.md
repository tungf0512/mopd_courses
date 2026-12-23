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
.pre B4 về SFT và mặt nạ, PG2 về ratio.
.next AG4 về khởi động nguội, U3 về lệch giữa huấn luyện và inference.
[[/]]

## AG3.1 | Mô hình có nên chịu trách nhiệm cho điều Google viết ra?

Một agent tìm kiếm viết câu truy vấn dài 25 token. Công cụ trả về 300 token văn bản. Agent đọc rồi viết tiếp. Trong bộ nhớ, tất cả nằm liền nhau thành một dãy số, không còn dấu hiệu nào cho biết ai viết đoạn nào. Nếu cứ thế tính loss trên cả dãy, ta đang bắt mô hình chịu trách nhiệm cho 300 token mà nó không viết.

Lỗi này rất dễ mắc, vì chương trình vẫn chạy, loss vẫn giảm và không có cảnh báo nào. Bạn đã gặp mặt nạ trong SFT ở [B4](lesson:b-sft). Sang RL nhiều lượt, chuyện này nặng hơn, vì phần chữ của công cụ thường dài hơn hẳn phần của mô hình.

[[4 anim]]
% scene=maskrow id=anim-ag-loss-mask-1
.lens Mọi token đều đi qua forward, nhưng chỉ token của mô hình được vào loss.
[[/]]

## AG3.2 | Công thức gradient tự bỏ các token đó

Mặt nạ trông giống một mẹo lập trình. Thật ra nó đi ra thẳng từ công thức, và ta có thể tự kiểm tra. Xác suất của cả quỹ đạo $\tau$ là tích của hai loại xác suất xen kẽ: policy chọn hành động $a_t$ khi đã thấy lịch sử $h_t$, rồi môi trường trả về quan sát $o_t$ tùy theo trạng thái thật $e_t$ của nó. Lấy log thì tích thành tổng:

[[7 formula]]
% công thức (giữ nguyên): \log p_\theta(\tau)=\sum_t \log\pi_\theta(a_t\mid h_t)+\sum_t\log P(o_t\mid e_t,a_t)
.cap Tổng thứ nhất là phần mô hình viết, có chứa $\theta$. Tổng thứ hai là phần công cụ trả về, không chứa $\theta$.
[[/]]

Bây giờ lấy đạo hàm theo $\theta$. Phần thứ hai cho 0, vì công cụ tìm kiếm không chứa tham số nào của mô hình. Vậy policy gradient đúng chỉ gồm các token hành động. Mặt nạ là cách viết đúng công thức này khi hai loại token nằm chung một mảng.

Đừng hiểu "che" thành "xóa". Token quan sát vẫn phải đi qua mô hình ở bước forward, vì các hành động sau cần đọc chúng. Ta chỉ bỏ chúng khỏi loss.

## AG3.3 | Quên mặt nạ thì sai tới mức nào?

Lấy quỹ đạo trong phần mã ở cuối bài: mô hình viết 60 token qua ba lượt, công cụ trả về 480 token. Quên mặt nạ thì $480/540$, tức 88,9% số hạng trong loss là của công cụ.

Hậu quả phụ thuộc vào dấu của advantage. Khi quỹ đạo tốt, ta tăng xác suất cho cả đoạn văn bản tìm được, tức là dạy mô hình tự bịa ra những kết quả tìm kiếm trông như thật. Khi quỹ đạo xấu, ta hạ xác suất của những câu văn hoàn toàn bình thường và làm hỏng khả năng ngôn ngữ. Bài báo [Search-R1](https://arxiv.org/abs/2503.09516) thử cả hai cách, và bản có che token truy xuất cho kết quả tốt hơn đều đặn.

Còn một chỗ hay bị sót: các con số trên bảng theo dõi. Trong ví dụ này, log-prob trung bình của phần mô hình viết là $-0{,}383$. Trộn cả token công cụ vào, nó thành $-2{,}098$. Entropy, KL và tỉ lệ bị clip cũng lệch theo. Vậy **mặt nạ phải áp cho cả loss lẫn các số đo**.

## AG3.4 | Che xong rồi thì chia cho cái gì?

Sau khi che, ta cộng loss trên các token của mô hình rồi chia để lấy trung bình. Có ba mẫu số hay gặp. Chia cho số token của mô hình trong cả batch thì mọi token nặng như nhau. Chia trong từng quỹ đạo trước rồi mới lấy trung bình các quỹ đạo thì token ở quỹ đạo ngắn nặng hơn. Cách thứ ba là chia cho tổng độ dài, kể cả token công cụ, và đây là lỗi kín đáo nhất: hai quỹ đạo có cùng số token hành động sẽ nhận bước học khác nhau, chỉ vì kết quả tìm kiếm dài ngắn khác nhau. [U1](lesson:u-drgrpo) phân tích kỹ hơn chuyện mẫu số.

## AG3.5 | Cùng một dòng chữ, hai dãy token

Giả sử bạn đã che đúng. Vẫn còn một lỗi thứ hai, tinh vi hơn. Nhiều hệ thống lưu hội thoại dưới dạng chữ, tới lúc huấn luyện mới mã hóa lại chữ thành token. Không có gì bảo đảm ta nhận lại đúng dãy token mà mô hình đã sinh.

Thử với một bộ từ vựng tí hon gồm `a`, `b`, `c`, `ab`, `bc`. Mô hình sinh `a` rồi `bc`. Giải mã ra chữ "abc". Tokenizer tham lam, luôn lấy mảnh dài nhất, đọc lại thành `ab` rồi `c`. Chữ giống hệt, token khác hẳn.

Trọng số chưa hề thay đổi, nên ratio của PPO đáng ra phải bằng 1. Nhưng mô hình gán xác suất $0{,}3\times0{,}5=0{,}15$ cho cách tách đầu và $0{,}1\times0{,}6=0{,}06$ cho cách tách sau. Ratio tính ra là $0{,}06/0{,}15=0{,}4$. Thuật toán tưởng policy đã đi rất xa: advantage dương thì gradient bị nhân với $0{,}4$, advantage âm thì PPO clip và cắt luôn gradient. Trong khi thật ra chẳng có thay đổi nào cả.

Lỗi thường nấp ở các chỗ nối: giữa cuối lượt của mô hình và đầu kết quả công cụ, ở dấu xuống dòng do chat template thêm vào, hay trong đoạn JSON được in lại với khoảng trắng khác.

## AG3.6 | Cách làm an toàn

- Lưu token ID và log-prob ngay lúc sinh. Đừng dựng lại chúng từ chữ.
- Ghép quỹ đạo bằng cách nối ID: ID của mô hình giữ nguyên, chỉ mã hóa phần quan sát mới.
- Lưu mặt nạ cùng lúc với token, vì chỉ lúc đó ta mới biết chắc ai viết token nào.
- Token kết thúc lượt do mô hình sinh thì phải được học. Che mất nó, mô hình không học được khi nào nên dừng.
- Khi môi trường cắt lượt vì hết ngân sách, token kết thúc do môi trường chèn vào không phải của mô hình, nên phải che.

## AG3.7 | Phép thử mười phút

Làm sao biết mã của mình đã đúng? Lấy một batch, giữ nguyên trọng số, tính lại log-prob rồi so với log-prob đã lưu. Trên token hành động, ratio phải gần 1, chỉ lệch chút ít do sai số số học ([U3](lesson:u-mismatch) giải thích các nguồn lệch còn lại). Tiếp theo, in một quỹ đạo ra màn hình và tô màu theo mặt nạ: mọi chữ do công cụ viết phải có màu xám. Cuối cùng, thay nội dung quan sát bằng chữ khác, giữ nguyên hành động, rồi kiểm tra rằng số token được huấn luyện không đổi.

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
Q: Vì sao token do công cụ trả về không có mặt trong policy gradient?
A) Chúng quá dài để lưu
*B) Xác suất của chúng không phụ thuộc $\theta$
C) Mô hình không đọc được chúng
D) Chúng luôn đúng nên không cần học
E: Đạo hàm của $\log P(o_t\mid e_t,a_t)$ theo $\theta$ bằng 0, vì công cụ không chứa tham số của mô hình.

Q: Mô hình viết 60 token, công cụ trả về 480. Quên mặt nạ thì bao nhiêu phần số hạng trong loss là của công cụ?
A) Khoảng 80%
B) Khoảng 12,5%
C) Khoảng 50%
*D) Khoảng 88,9%
E: $480/(480+60)\approx0{,}889$. Phần lớn gradient khi đó dạy mô hình bắt chước công cụ.

Q: Xử lý token quan sát thế nào cho đúng?
A) Bỏ khỏi cả forward lẫn loss
B) Đưa vào loss, bỏ khỏi forward
*C) Đưa vào forward, bỏ khỏi loss
D) Chỉ tính loss khi quỹ đạo thắng
E: Các hành động sau cần đọc kết quả công cụ, nên forward phải có chúng. Chỉ loss là không.

Q: Trọng số chưa đổi mà ratio bằng $0{,}4$. Bạn nghi ngờ điều gì đầu tiên?
A) Policy đã tiến bộ
B) Learning rate quá nhỏ
C) Phần thưởng bị âm
*D) Chữ đã bị mã hóa lại thành dãy token khác
E: Cùng một dòng chữ nhưng tách token khác thì xác suất khác: $0{,}06/0{,}15=0{,}4$.

Q: Token kết thúc lượt nào phải được học?
*A) Token do chính mô hình sinh ra
B) Mọi token kết thúc
C) Token môi trường chèn vào khi hết ngân sách
D) Không token kết thúc nào
E: Dừng lúc nào cũng là một quyết định của mô hình. Che mất nó thì mô hình không học được quyết định ấy.

Q: Chia tổng loss cho độ dài kể cả token công cụ thì gây ra điều gì?
A) Phần thưởng đổi dấu
B) Số token được học tăng lên
*C) Kết quả tìm kiếm càng dài, bước học càng nhỏ
D) Không ảnh hưởng gì
E: Mẫu số khi đó thay đổi theo độ dài mà công cụ trả về, một thứ mô hình không quyết định.

[[/]]
