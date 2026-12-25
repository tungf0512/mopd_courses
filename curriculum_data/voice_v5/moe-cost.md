@lesson moe-cost | MX4 | Chi Phí Của MoE: Phép Tính, Bộ Nhớ Và Đường Truyền
@sig meaning.h3.p.p.anim.h3.p.p.p.h3.p.p.formula.p.p.h3.p.p.h3.p.ul.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
MoE rẻ ở đâu, đắt ở đâu: phép tính, bộ nhớ và đường truyền
@short
Chi phí thật của MoE
@lede
Một mô hình có 671 tỉ tham số nhưng mỗi token chỉ dùng 37 tỉ. Nghe như được mua hàng xịn với giá rẻ. Vậy vì sao cùng mô hình ấy rẻ trên cloud mà lại không rẻ trên máy của bạn?
@studio
- Người quản lý hỏi: "MoE rẻ thế sao ta không chạy nó trên laptop?" Bạn sẽ giải thích thế nào mà không cần tới công thức?
- Tính số expert bị đánh thức khi $E=64$, $k=4$, $B=16$, rồi sửa lab để kiểm tra lại.
- Bạn phải chọn giữa một MoE có 100 tỉ tham số tổng, 10 tỉ hoạt động, và một mô hình dày 30 tỉ. Viết ra ba con số bạn cần đo trước khi quyết định.
@body

[[0 meaning]]
.why Khi nói một mô hình "rẻ", người ta hay gộp ba thứ vào một: số phép tính, lượng bộ nhớ và lượng dữ liệu phải chuyển qua lại. Với mô hình dày, gộp như vậy ít khi gây hại vì chúng tăng giảm cùng nhau. Với MoE thì ba thứ ấy tách hẳn ra, và bài này tính riêng từng thứ.
.learn
- Đếm số cách phối hợp khi dùng ít expert to và khi dùng nhiều expert nhỏ.
- Tính số expert bị đánh thức theo kích thước batch.
- Chọn cách so sánh công bằng giữa MoE và mô hình dày.
.pre MX3 về tải của từng expert, S1 về cách đếm FLOP và byte, S2 về lý do sinh từng token hay nghẽn ở bộ nhớ.
.next MX5 về chuyện cỡ batch làm token đổi expert trong RL, S4 về cách rải mô hình ra nhiều GPU, KD2 nếu dùng MoE làm teacher.
[[/]]

## MX4.1 | 671 tỉ tham số, mỗi token chỉ dùng 37 tỉ

[DeepSeek-V3](https://arxiv.org/abs/2412.19437) có 671 tỉ tham số, nhưng mỗi token chỉ đi qua khoảng 37 tỉ, tức $5{,}5\%$. Người bán hàng sẽ nói: bạn được chất lượng của mô hình 671 tỉ với giá của mô hình 37 tỉ. Người trả tiền điện sẽ hỏi lại: thế 671 tỉ tham số ấy nằm ở đâu, và ai chuyển token qua lại giữa chúng?

Cả hai đều đúng một nửa, vì họ đang nói về hai loại chi phí khác nhau. Bài này tách ra ba loại: phép tính, bộ nhớ và đường truyền. Nhưng trước khi tính tiền phải biết mình đang mua gì, nên có một câu hỏi thiết kế cần giải quyết xong: đã chia một lớp thành nhiều expert, nên chia to hay chia nhỏ?

[[4 anim]]
% scene=wakeup id=anim-moe-cost-1
.lens Theo dõi hai con số bên phải khi batch lớn dần: chúng đi ngược chiều nhau. Số nào là tổng, số nào là phần của mỗi token?
[[/]]

## MX4.2 | Vì sao người ta chẻ nhỏ expert?

Lấy một lớp feed-forward dày có 134 triệu tham số. Cách làm thô là nhân bản nó thành 16 expert cùng cỡ, mỗi token dùng 2 expert. Tổng cộng có 2.147 triệu tham số, phần hoạt động là 268 triệu. Cách làm mịn là chẻ mỗi expert làm bốn, được 64 expert nhỏ, và cho mỗi token dùng 8. Số expert gấp bốn, mỗi expert nhỏ đi bốn lần, nên tổng vẫn là 2.147 triệu và phần hoạt động vẫn là 268 triệu.

Cái được là số cách phối hợp. Chọn 2 trong 16 expert có 120 cách. Chọn 8 trong 64 có 4.426.165.368 cách. Với cùng số phép tính, router được pha trộn tinh hơn rất nhiều. Đó là lập luận của [DeepSeekMoE](https://arxiv.org/abs/2401.06066). Bài báo ấy còn giữ vài expert dùng chung cho mọi token, để kiến thức phổ thông không phải chép lại vào từng expert.

Nhiều cách phối hợp mới là tiềm năng, còn mô hình có tận dụng được không thì phải đo. [Một nghiên cứu về scaling law của MoE mịn](https://arxiv.org/abs/2402.07871) đã đo và thấy độ mịn là một siêu tham số có điểm tối ưu. Để expert to bằng lớp feed-forward gốc hầu như không bao giờ là lựa chọn tốt nhất, nhưng chẻ quá mịn thì chi phí của router và truyền thông lại tăng lên.

## MX4.3 | Phép tính thì rẻ, bộ nhớ thì không

Số phép tính tỉ lệ với phần hoạt động, và đây là chỗ MoE rẻ thật. Bộ nhớ lại tỉ lệ với **tổng** số tham số, vì ta không biết trước token tiếp theo sẽ cần expert nào nên phải để sẵn tất cả. 671 tỉ tham số ở 8 bit, mỗi tham số một byte, là khoảng 671 GB trọng số. Không GPU đơn lẻ nào chứa nổi, dù mỗi token chỉ chạm tới $5{,}5\%$ của chỗ đó.

Còn một chi phí nữa ít được nhắc tới: thời gian *đọc* trọng số từ bộ nhớ vào chip. [S2](lesson:sys-inference) đã cho thấy khi sinh token với batch nhỏ, thời gian đọc này lớn hơn cả thời gian nhân ma trận, và nhiều người đi chung một lượt đọc thì chia được tiền. Với mô hình dày, lượt nào cũng đọc toàn bộ trọng số. Với MoE, lượt đọc chỉ gồm những expert có việc, nên ta phải đếm xem đó là bao nhiêu.

Một expert chỉ cần có một token ghé qua là phải được đọc trọn vẹn, ta gọi là nó bị "đánh thức". Đếm trực tiếp số expert thức thì rắc rối, vì nhiều token có thể trúng cùng một expert. Đếm số expert còn *ngủ* dễ hơn. Một token bỏ qua một expert cho trước với xác suất $1-k/E$. Cả $B$ token cùng bỏ qua nó với xác suất $(1-k/E)^B$. Phần còn lại là xác suất nó bị gọi dậy, nhân với $E$ expert ta có:

[[12 formula]]
% công thức (giữ nguyên): \mathbb E[\text{expert thức}]=E\left(1-\left(1-\frac kE\right)^{B}\right)
.cap Số expert trung bình bị đánh thức trong một lớp có $E$ expert, khi mỗi token trong batch $B$ token chọn $k$ expert.
[[/]]

:::slow Kiểm tra công thức với bốn expert và hai token
Mỗi token chọn một trong bốn expert. Token đầu chắc chắn đánh thức một expert. Token thứ hai trúng lại đúng expert ấy với xác suất $1/4$, còn $3/4$ số lần nó đánh thức thêm một expert nữa. Trung bình là $1+3/4=1{,}75$. Công thức cho $4\times\big(1-(3/4)^2\big)=4\times7/16=1{,}75$, khớp. Hai token mà chưa tới hai expert thức: phần hụt $0{,}25$ là do trùng nhau, và batch càng lớn thì càng trùng nhiều.
:::

Thử với một lớp 256 expert, mỗi token chọn 8. Batch 1 đánh thức 8 expert. Batch 8 đánh thức $57{,}4$. Batch 32 là $163{,}3$. Batch 128 là $251{,}6$, gần như tất cả. Từ đó trở đi, thêm token hầu như không tốn thêm lần đọc nào, nên chi phí đọc được chia cho ngày càng nhiều người. Với các hằng số giả định trong lab, khi batch tăng dần từ 1 lên 512, chi phí mỗi token giảm từ $286{,}57$ xuống $118{,}8$, rồi $74{,}15$, $27{,}8$ và cuối cùng $7{,}07$ micro giây.

Bây giờ bạn trả lời được câu hỏi ở đầu bài. MoE rẻ **khi gom được nhiều người dùng vào một batch**. Chạy một mình trên máy cá nhân, bạn vẫn phải có đủ bộ nhớ cho toàn bộ mô hình mà không có ai để chia tiền.

Cũng nên nhớ công thức trên giả định mọi expert được chọn đều nhau và độc lập. Tải thật thường lệch hơn, nên số expert thức ít hơn con số tính ra, và vài expert thì bận hơn nhiều.

## MX4.4 | Đường truyền: 0,27 GB cho một lớp

Bộ nhớ không đủ trên một GPU thì ta rải expert ra nhiều GPU. Rải ra rồi, mỗi token lại phải được gửi tới nơi có expert của nó, và kết quả phải được gửi về. Thử tính cho 4.096 token với $k=8$, mỗi vector có 4.096 chiều, mỗi số 2 byte. Riêng một chiều gửi đã là $4096\times8\times4096\times2$ byte, khoảng $0{,}27$ GB, và đó mới là **một lớp**. Hãy nhân với 60 lớp, nhân hai chiều đi về, rồi thêm lượt backward nếu đang huấn luyện.

Đây là kiểu trao đổi mọi nơi tới mọi nơi, và tốc độ của nó do đường truyền chậm nhất quyết định. Bởi vậy các báo cáo về MoE dành nhiều trang cho những chuyện tưởng như phụ: đặt expert nào ở đâu, giới hạn số node mà một token được chạm tới, và chồng truyền thông lên lúc máy đang tính. [S4](lesson:sys-parallel) đặt expert parallelism vào bản đồ chung của các kiểu song song hóa. Còn chuyện tham số nên to bao nhiêu so với lượng dữ liệu được đọc là câu hỏi của [S5](lesson:sys-scaling).

## MX4.5 | Muốn so với mô hình dày, hãy nói rõ giữ gì cố định

Ba loại chi phí đi ba đường khác nhau, nên so MoE với mô hình dày mà không nói đang giữ loại nào cố định thì ai cũng thắng được. "MoE tốt hơn mô hình dày" là một câu chưa đủ nghĩa, giống như nói "xe này tiết kiệm hơn" mà không nói tính trên mỗi kilômét hay mỗi hành khách. Có ba cách đặt điều kiện, và chúng dẫn tới ba kết luận khác nhau:

- **Cùng số phép tính mỗi token.** MoE thường thắng, vì nó có thêm tham số mà không tốn thêm phép nhân.
- **Cùng tổng số tham số.** Mô hình dày thường thắng, vì mọi tham số của nó đều được dùng cho mọi token.
- **Cùng chi phí phục vụ thật**, tính bằng tiền trên một triệu token ở đúng lượng người dùng của bạn. Đây là câu đáng hỏi nhất, và đáp án tùy vào tải.

Lần tới khi gặp một biểu đồ so sánh, hãy nhìn trục hoành trước tiên. Nếu trục ghi "tham số hoạt động", tác giả đang chọn cách thứ nhất.

## MX4.6 | Dùng một MoE lớn làm teacher

Giờ đem ba loại chi phí vào việc chính của khóa học là chưng cất. Giả sử teacher của bạn là một MoE lớn. Hãy chạy nó theo batch lớn, vì khi sinh cho một prompt lẻ loi, mỗi token phải gánh trọn tiền đọc những expert nó gọi dậy.

Nếu student sẽ học nhiều vòng trên cùng dữ liệu, hãy lưu lại xác suất của teacher để khỏi tính hai lần. Còn nếu làm on-policy thì câu trả lời của student thay đổi liên tục, bạn phải chấp nhận gọi lại teacher, và [KD2](lesson:kd-estimators) so sánh các cách ước lượng cho trường hợp đó. Bản thân student có thể là mô hình dày: thứ nó học là xác suất đầu ra, mà xác suất thì không mang theo dấu vết nào của các expert bên trong.

Các hằng số về bộ nhớ và tốc độ trong lab là do ta đặt ra, đủ để thấy hình dạng đường cong. Trước khi mua máy, hãy thay chúng bằng số đo trên phần cứng của bạn.

[[25 code]]
.title MX4 · Tính ba loại chi phí của MoE
.prompt Trước khi mở mã, hãy tự tính số expert thức ở batch 1 và batch 8, rồi lượng dữ liệu phải gửi cho 4.096 token. Sau đó tăng `shared_gb` hoặc giảm `bandwidth` và đoán xem chi phí mỗi token ở batch 1 hay batch 512 thay đổi nhiều hơn.
.explain Chương trình in lần lượt số cách phối hợp, tham số tổng và tham số hoạt động, số expert thức theo batch, thời gian đọc trọng số chia cho mỗi token, và lượng dữ liệu truyền đi. Số tham số của DeepSeek-V3 lấy từ báo cáo kỹ thuật. Kích thước expert và băng thông là số tự đặt, nên cột micro giây chỉ để nhìn xu hướng.
[[/]]

[[26 conceptlab]]
% model=cost id=clab-moe-cost
.lens Thêm máy thì chia được việc, nhưng cũng thêm công phối hợp. Kéo số máy và chi phí phối hợp để tìm chỗ mở rộng không còn có lợi.
[[/]]

[[27 summary]]
.items
- Số phép tính đi theo tham số hoạt động, bộ nhớ đi theo tổng số tham số. Đó là lý do MoE vừa rẻ vừa đắt.
- Batch lớn chia tiền đọc trọng số cho nhiều token. Chạy một mình thì không có ai để chia.
- Expert nằm trên nhiều GPU thì mỗi lớp thêm một lượt gửi đi và một lượt gửi về, đường chậm nhất quyết định tốc độ.
- "MoE tốt hơn mô hình dày" chỉ có nghĩa khi nói rõ đang giữ cố định đại lượng nào.
[[/]]

[[28 reflist]]
[[/]]

[[29 quiz]]
.qs
Q: DeepSeek-V3 có 671 tỉ tham số, mỗi token dùng 37 tỉ. Bộ nhớ dành cho trọng số tỉ lệ với số nào?
A) $671\times37$ tỉ
B) 37 tỉ
*C) 671 tỉ
D) Số token trong batch
E: Ta không biết trước token tiếp theo cần expert nào, nên phải để sẵn tất cả trong bộ nhớ.

Q: Chẻ 16 expert chọn 2 thành 64 expert nhỏ chọn 8. Thứ gì tăng vọt?
A) Tham số hoạt động mỗi token
B) Tổng số tham số
C) Số lớp của mạng
*D) Số cách phối hợp expert
E: Số cách tăng từ 120 lên hơn $4{,}4$ tỉ, trong khi tổng tham số và phần hoạt động giữ nguyên.

Q: Một lớp có 256 expert, $k=8$. Batch 128 token đánh thức khoảng bao nhiêu expert?
A) Đúng 128
B) Khoảng 57
C) Đúng 8
*D) Khoảng 252, gần như tất cả
E: $256\times\left(1-(1-8/256)^{128}\right)\approx251{,}6$. Con số 57 là của batch 8.

Q: Vì sao batch lớn làm chi phí mỗi token của MoE giảm mạnh?
A) Mô hình được bỏ bớt lớp
*B) Tiền đọc trọng số được chia cho nhiều token
C) Router bỏ qua những token trùng nhau
D) Mỗi token dùng ít expert hơn
E: Khi hầu hết expert đã thức, thêm token gần như không thêm lần đọc nào, nên phần chia cho mỗi token nhỏ dần.

Q: So sánh ở "cùng số phép tính mỗi token" thường có lợi cho bên nào?
*A) MoE, vì nó có thêm tham số mà không thêm phép nhân
B) Mô hình dày, vì nó không tốn công cho router
C) Bên nào có ngữ cảnh dài hơn
D) Hai bên luôn bằng nhau
E: Đổi sang giữ cố định tổng số tham số thì kết luận thường đảo ngược, nên phải hỏi rõ người ta đang so theo cách nào.

Q: Công thức tính số expert thức dựa trên giả định nào?
A) Mạng không có đường nối tắt
*B) Mọi expert được chọn đều nhau và độc lập
C) Batch luôn là lũy thừa của 2
D) Mọi token giống hệt nhau
E: Tải thật bị lệch, nên thường có ít expert thức hơn công thức và vài expert bận hơn nhiều.
[[/]]
