@lesson sys-precision | S3 | Precision & Ổn định số học
@sig meaning.p.viz.h3.cards2.p.key.anim.conceptlab.h3.p.code.h3.code.h3.ul.h3.p.summary.reflist.h3.p.p.p.p.p.p.h3.p.p.h3.p.quiz
@title
Máy tính làm tròn số, và mô hình phải chịu
@short
Kiểu số và ổn định số học
@lede
Cộng một phần mười nghìn vào số 1, lặp lại mười nghìn lần, bạn mong được 2. Với một kiểu số rất phổ biến khi huấn luyện, máy trả lời: vẫn là 1. Chuyện gì đã xảy ra?
@studio
- Giải thích cho một bạn mới vào nhóm: fp16 và bf16 cùng dùng 16 bit, vậy khác nhau ở đâu? Cho một ví dụ mà fp16 hỏng còn bf16 ổn, rồi một ví dụ ngược lại.
- Từ khoảng cách giữa hai số bf16 liền nhau quanh 1, hãy tự suy ra vì sao cộng $10^{-4}$ mãi mà tổng không đổi, và vì sao giữ một bản trọng số fp32 lại chữa được chuyện này.
- Bạn định chuyển một lần huấn luyện từ bf16 sang FP8 để chạy nhanh hơn. Hãy dự đoán bằng số điều gì sẽ đổi về bộ nhớ, tốc độ và chất lượng, rồi thiết kế một phép thử có thể cho thấy dự đoán ấy sai.
@body

[[0 meaning]]
.why Mỗi số thực trong máy chỉ có vài bit để ghi. Chia số bit ấy thế nào quyết định phép tính nào an toàn. Chọn sai thì lỗi thường đến rất lặng lẽ: gradient nhỏ biến thành 0, loss thành NaN, hay trọng số đứng yên vì bước cập nhật quá bé. Hiểu tận gốc, bạn sẽ tự tin hơn khi dùng bf16, FP8 hay FP4 trên B300.
.learn
- Tự tái hiện lỗi tràn trên, tràn dưới của fp16 và lỗi mất chữ số của bf16.
- Giải thích vì sao cập nhật nhỏ bị nuốt mất ở độ chính xác thấp, và vai trò của bản trọng số gốc hoặc phép cộng dồn ở độ chính xác cao.
- Nắm cách phối hợp nhiều kiểu số khi huấn luyện (mixed precision) và việc của loss scaling.
- Biết các hệ thống hiện nay dùng FP8 và FP4 ra sao.
.pre P1 về dtype của tensor, P3 về autocast, F4.4 vì ta cần biết một bước của Adam dài cỡ nào.
.next S4 chia 16 byte mỗi tham số ra nhiều GPU. U3 xem sai số làm tròn khiến hai engine lệch nhau ra sao, Chương 9.5 xem DeepSeek-V4 dùng FP4 ở đâu.
[[/]]

Bạn viết số rất lớn hay rất nhỏ bằng ký hiệu khoa học, chẳng hạn $6{,}02\times10^{23}$. Máy tính cũng làm gần như vậy, chỉ khác là dùng cơ số 2. Mỗi số có ba phần: **dấu**, **phần mũ** (exponent) và **phần định trị** (mantissa). Phần mũ nhiều bit thì viết được số rất to và rất nhỏ. Phần định trị nhiều bit thì ghi được nhiều chữ số có nghĩa. Tổng số bit có hạn, cho bên này thì phải bớt bên kia.

[[2 viz]]
% id=precision
[[/]]

## S3.1 | fp16 và bf16: cùng 16 bit, hai cách tiêu

Bớt một bit dấu, người thiết kế còn 15 bit để chia. Hai kiểu số thông dụng chia khác nhau, và gần như mọi rắc rối trong bài đều bắt đầu từ cách chia ấy.

[[4 cards2]]
.cards
- FP16: 5 bit mũ, 10 bit định trị :: Ghi được nhiều chữ số hơn, nhưng khoảng giá trị hẹp. Số lớn nhất là 65.504. Số dương "bình thường" (normal) nhỏ nhất khoảng $6{,}10\times10^{-5}$. Bên dưới ngưỡng ấy vẫn còn các số subnormal, xuống tới khoảng $5{,}96\times10^{-8}$, nhưng càng nhỏ thì càng kém chính xác.
- BF16: 8 bit mũ, 7 bit định trị :: Phần mũ dài bằng của FP32, nên khoảng giá trị gần như tương đương. Đổi lại, nó ghi được ít chữ số hơn. Nó vẫn có thể tràn hoặc làm tròn mất một cập nhật nhỏ, nhưng khi huấn luyện thông thường thì hiếm khi cần loss scaling.
[[/]]

Hãy hình dung mọi số viết được là các vạch trên một cây thước. Phần định trị có 7 bit thì giữa $1$ và $2$ có $2^7=128$ khoảng đều nhau, mỗi khoảng $1/128=0{,}0078125$. Đó là bf16. fp16 có 10 bit nên cùng đoạn ấy chia được $2^{10}=1024$ khoảng, mịn gấp tám.

:::slow Vì sao vạch thưa dần khi số lớn lên?
Lấy một kiểu số tí hon chỉ có 2 bit định trị. Giữa $1$ và $2$ nó có bốn khoảng: $1$; $1{,}25$; $1{,}5$; $1{,}75$; rồi $2$. Từ $2$ tới $4$, phần mũ tăng một nấc và vẫn chỉ có bốn khoảng, nên vạch là $2$; $2{,}5$; $3$; $3{,}5$; $4$. Khoảng cách đã gấp đôi. Vậy câu "bước cập nhật này có quá nhỏ không" phải hỏi kèm "nhỏ so với số nào": cộng $0{,}2$ vào $1$ thì nhích được một vạch, cộng $0{,}2$ vào $3$ thì đứng yên.
:::

Khi huấn luyện LLM, gradient trải rất rộng, từ cỡ $10^{-7}$ tới hàng chục. Một con số hơi thô thì mô hình thường chịu được, còn một con số rơi hẳn ra ngoài khoảng thì mất luôn. Vì vậy ở giai đoạn huấn luyện, khoảng giá trị đáng quý hơn chữ số. Đó là lý do bf16, có trên GPU từ thời Ampere (2020), đã thay fp16 làm lựa chọn mặc định; fp16 phổ biến hơn ở giai đoạn trước đó (2017, thời GPU Pascal).

:::key Loss scaling: phóng to để khỏi mất
Với fp16, gradient cỡ $10^{-7}$ còn ghi được dưới dạng subnormal nhưng rất thô, nhỏ hơn nữa thì thành 0. Một số kernel còn đưa thẳng mọi số subnormal về 0. Loss scaling xử lý bằng cách nhân loss với một số lớn trước khi backward, để mọi gradient được phóng to theo, rồi chia trả lại trước `optimizer.step`. Làm được vậy vì đạo hàm là phép tuyến tính: loss gấp $S$ lần thì mọi gradient gấp đúng $S$ lần.

Hệ số phóng phải được điều chỉnh liên tục, vì phóng quá tay thì lại tràn trên. Nó cũng chỉ chữa đúng bệnh gradient quá nhỏ, không chữa mọi nguyên nhân gây NaN. Bf16 có phần mũ rộng nên thường không cần tới.
:::

[[7 anim]]
% scene=numerics id=anim-sys-precision-1
.lens Theo dõi một cập nhật nhỏ rơi vào giữa hai nấc số rồi bị làm tròn về nấc cũ.
[[/]]

[[8 conceptlab]]
% model=numerics id=sys-precision-lab-1
.lens Cộng cùng một số lớn vào mọi logit. Về toán học, softmax không đổi. Hãy xem cách tính trực tiếp hỏng ở đâu, còn cách trừ giá trị lớn nhất trước thì sao.
[[/]]

## S3.2 | Còn 8 bit thì sao?

Bf16 đã sống được với 7 bit định trị, vậy bớt nữa có được không? FP8 ghi mỗi số bằng đúng 1 byte. Người ta dùng hai kiểu, và tên gọi cho biết luôn cách chia: E4M3 có 4 bit mũ và 3 bit định trị, E5M2 có 5 bit mũ và 2 bit định trị, thô đúng như cây thước tí hon ở trên. Ít bit như vậy thì phải kèm một *thang đo*: chia cả nhóm số cho một hệ số chung để chúng rơi vào khoảng ghi được, rồi nhớ hệ số ấy để nhân trả lại. Những phép tính nhạy vẫn nên giữ ở độ chính xác cao.

Phần cứng hỗ trợ FP8 có thể đạt tốc độ đỉnh cao hơn. Nhưng đừng vội nhân đôi tốc độ của cả ứng dụng: băng thông vật lý của HBM vẫn thế, và không phải bước nào cũng chạy FP8.

Trước khi xuống tới 8 bit, hãy nhìn kỹ hai đầu của fp16 đã.

[[11 code]]
.title Khoảng giá trị của fp16 và fp32
.prompt Dùng `numpy.finfo` in ra số lớn nhất, số normal nhỏ nhất và số subnormal nhỏ nhất của fp16 và fp32. Ở đây fp32 đóng thay cho bf16, vì hai kiểu có phần mũ dài như nhau.

Sau đó đoán xem $5\times10^{-6}$, $10^{-6}$, $10^{-7}$ và $10^{-8}$ khi đổi sang fp16 thì số nào còn khác 0.
.explain Ba số đầu vẫn khác 0, vì chúng rơi vào vùng subnormal; chỉ $10^{-8}$ bị làm tròn về 0. Vậy `smallest_normal` (hay `tiny`) chưa phải số dương nhỏ nhất. Đây là hành vi của NumPy trên CPU, còn một số kernel GPU đưa subnormal về 0 nên bạn phải kiểm tra trên máy thật.
[[/]]

## S3.3 | Tự tay làm hỏng vài phép tính

Giờ quay lại câu đố đầu bài. Lab này gây ra từng lỗi một, để sau này gặp ngoài đời bạn nhận ra ngay.

[[13 code]]
.title Tràn số ở fp16, mất chữ số ở bf16, và tổng đứng yên
.prompt NumPy không có sẵn bf16, nên ta giả lập bằng cách chỉ giữ 16 bit cao của fp32. Hãy đoán kết quả của bốn phép thử, ở fp16 và bf16: ghi 70.000, ghi $10^{-8}$, ghi $1+0{,}001$, và cộng 10.000 lần $10^{-4}$ vào $1{,}0$ (phép cuối so bf16 với fp32).
.explain Fp16 cho `inf` với 70.000 vì vượt quá 65.504, và cho 0 với $10^{-8}$. Bf16 ghi được cả hai vì có khoảng giá trị của fp32. Đổi lại, nó chỉ giữ được khoảng 3 chữ số thập phân: $1{,}001$ thành $1{,}0$.

Phép cuối đáng nhớ nhất. Quanh số 1, hai số bf16 liền nhau cách nhau khoảng $0{,}0078$, còn mỗi lần ta chỉ cộng $0{,}0001$. Kết quả luôn bị kéo về 1, nên 10.000 lần cộng cho tổng vẫn là $1{,}0$. Fp32 cho khoảng $2{,}0002$, rất sát đáp số 2; phần lẻ là sai số làm tròn của chính fp32, tích lại qua 10.000 lần cộng.
[[/]]

## S3.4 | Phối hợp nhiều kiểu số khi huấn luyện

Bài học từ lab là không kiểu số nào hợp cho mọi việc. Vậy ta giao mỗi việc cho một kiểu, và cách làm ấy gọi là mixed precision:

- **Bản trọng số gốc ở fp32.** Mỗi bước, Adam dịch một trọng số đi cỡ learning rate. Lấy learning rate $10^{-4}$ và một trọng số bằng $0{,}1$: quanh đó hai vạch bf16 cách nhau $2^{-11}\approx0{,}0005$, bước đi chưa tới nửa khoảng nên tổng đứng yên như vừa thấy. Bản fp32 này chiếm 4 trong 16 byte cho mỗi tham số ở bài S1.
- **Nhân ma trận ở bf16.** Đây là phần nặng nhất, chạy trên Tensor Core (bài P3), vừa nhanh vừa đỡ bộ nhớ cho activation.
- **Cộng dồn ở fp32.** Nhiều công thức huấn luyện giữ các phép cộng nhạy ở fp32. Nhìn đầu vào là bf16 thì chưa biết bên trong cộng bằng gì, nên hãy kiểm tra cả bộ cộng dồn, lúc truyền giữa các GPU và đầu ra.
- **Loss scaling khi dùng fp16.** Bf16 thường không cần, dù nó vẫn có thể tràn trong trường hợp cực đoan.

## S3.5 | FP8 và FP4 ngoài đời

DeepSeek-V3 mô tả việc huấn luyện với FP8: họ lượng tử hóa theo từng nhóm nhỏ, mỗi nhóm có thang đo riêng, và giữ những thành phần nhạy ở độ chính xác cao hơn. Vậy "huấn luyện FP8" là cả một thiết kế, đổi một dòng dtype thì chưa đủ.

FP4 còn cần cẩn thận hơn. GPU tính được FP4 không có nghĩa mọi phép tính khi huấn luyện đều chạy FP4. Hãy đọc tài liệu của thư viện để biết phần nào thật sự dùng, rồi so loss, gradient và kết quả đánh giá với một lần chạy chuẩn.

[[18 summary]]
.items
- Fp16 ghi nhiều chữ số hơn nhưng khoảng giá trị hẹp. Bf16 có khoảng giá trị của fp32 nhưng chỉ khoảng 3 chữ số chính xác.
- Cập nhật nhỏ cộng vào trọng số thô có thể bị làm tròn mất. Giữ trọng số gốc hoặc trạng thái optimizer ở độ chính xác cao là một cách phổ biến để tránh điều đó.
- Khi nói về mixed precision, hãy ghi kiểu số của từng việc: phép tính, cộng dồn, truyền dữ liệu, optimizer. Fp16 thường cần loss scaling, bf16 thường không.
- FP8 và FP4 cần định dạng, thang đo và kiểm tra sai số phù hợp. DeepSeek-V3 là một ví dụ được mô tả rõ về huấn luyện FP8.
[[/]]

[[19 reflist]]
[[/]]

## S3.6 | Con số nhỏ của tôi biến đi đâu?

Trong log huấn luyện, bạn không thấy chữ "tràn dưới" hay "bị nuốt". Bạn chỉ thấy một con số đáng lẽ khác 0 lại bằng 0. Đó có thể là ba bệnh khác nhau, chữa ba cách khác nhau. Khi thấy một con số nhỏ, hãy lần lượt hỏi: nó có nằm trong khoảng ghi được không? Nếu ghi được, nó còn chính xác tới đâu? Và khi cộng nó vào một số lớn hơn nhiều, tổng có đổi không?

Hai câu đầu, ta xem với fp16. Số normal nhỏ nhất là $2^{-14}\approx6{,}10\times10^{-5}$, số subnormal nhỏ nhất là $2^{-24}\approx5{,}96\times10^{-8}$. Vì vậy $10^{-6}$ vẫn khác 0, còn $10^{-8}$ thành 0. Trong vùng subnormal, các nấc số cách đều nhau, nên số càng gần 0 thì sai số *so với chính nó* càng lớn. Nhiều người đọc thuộc tính `tiny` rồi kết luận mọi số nhỏ hơn đều bằng 0; kết luận ấy sai vì `tiny` chỉ là mốc normal.

Câu thứ ba, ta xem với bf16. Từ 1 đi lên, nấc kế tiếp cách $2^{-7}=0{,}0078125$, nên cộng $0{,}0001$ rồi làm tròn thì lại về 1. Bản thân số $0{,}0001$ thì bf16 ghi được bình thường, nó chỉ bị nuốt khi đứng cạnh số 1. Giữ tổng ở fp32 thì các lần cộng nhỏ tích lại được. Loss scaling không giúp gì ở đây: nó cứu gradient quá nhỏ, chứ không cứu một phép cộng trên trọng số quá thô, và càng không cứu dữ liệu sai hay phép chia cho 0.

Khi gặp NaN, bạn có thể làm theo thứ tự này. Chạy một batch cố định hoàn toàn ở fp32. Sau đó bật từng tối ưu một, mỗi lần so loss, độ lớn gradient và tỉ lệ phần tử không hữu hạn. Tìm phép tính *đầu tiên* sinh ra NaN hay inf, vì đến lúc loss hỏng thì dấu vết đã xa. Để tập, hãy tự xếp loại hai ca sau: 70.000 ở fp16 và $1+0{,}001$ ở bf16. Ca đầu là lỗi khoảng giá trị, ca sau là lỗi độ phân giải.

Bạn có thể xem thêm [tài liệu `numpy.finfo`](https://numpy.org/doc/stable/reference/generated/numpy.finfo.html) để biết từng thuộc tính nghĩa là gì.

Hai bài liên quan: [OP3](lesson:opt-training-step) có ví dụ với hệ số phóng 8, cho thấy cắt gradient trước hay sau khi chia trả lại cho kết quả khác nhau; [BP3](lesson:bp-autograd) nói về các phép tính không hợp lệ và cách che chúng, để bạn không đổ mọi NaN cho kiểu số.

## S3.7 | Logit lệch một chút thì xác suất lệch bao nhiêu?

Từ đầu bài tới giờ ta lo cho việc học. Sai số làm tròn còn gây chuyện ở một chỗ khác, bạn đã gặp ở MX5: hai máy chạy cùng mô hình nhưng làm tròn khác nhau, nên logit cuối lệch chút ít. Giả sử không logit nào lệch quá $\delta$. Log-xác suất của một token bằng logit của nó trừ $\log$ tổng các $\exp$. Phần thứ nhất lệch tối đa $\delta$. Ở phần thứ hai, mỗi số hạng $\exp$ bị nhân với một số nằm giữa $e^{-\delta}$ và $e^{\delta}$, tổng của chúng cũng vậy, nên $\log$ tổng lệch tối đa $\delta$. Cộng lại, log-xác suất lệch **tối đa $2\delta$**. Chặn này đúng cho mọi token, dù xác suất của nó lớn hay nhỏ.

Điều cần nhớ là $\delta$ phải chặn được mọi logit *cuối cùng*. Biết một lớp ở giữa làm tròn rất ít thì chưa đủ để suy ra điều đó. Mô hình MoE là ví dụ rõ nhất: khi hai expert có điểm gần bằng nhau, một sai lệch tí xíu có thể khiến token đi sang expert khác, và từ đó kết quả khác hẳn. Cache, phép cộng song song và kernel cũng góp phần. [TM3](lesson:tm-system-audit) suy lại chặn này và có ví dụ về chọn expert. Trong thực tế, hãy đo thẳng độ lệch log-xác suất trên cùng dãy token; hai bên cùng ghi "bf16" chưa bảo đảm chúng khớp nhau.

## S3.8 | Đổi ngược lên nhiều bit không lấy lại được phần đã mất

Làm tròn $x=1{,}1$ thành $q=1{,}0$. Giờ chép $q$ sang một kiểu số nhiều bit hơn, bạn được đúng $1{,}0$, không sai chút nào. Nhưng $x-q=0{,}1$ thì mất rồi. Vì thế câu "đổi FP4 sang FP8 không mất gì" chỉ nói rằng giá trị *đã làm tròn* được chép lại nguyên vẹn, khi thang đo và khoảng giá trị phù hợp. Nó không nói gì về cú làm tròn từ FP32 xuống FP4 trước đó.

Vậy nếu biết trước mô hình sẽ bị làm tròn, sao không cho nó tập quen? Đó là ý của QAT (huấn luyện có tính tới lượng tử hóa): đưa phép làm tròn vào ngay lúc huấn luyện để trọng số tự thích nghi.

Cái khó là đạo hàm. Hàm làm tròn có dạng bậc thang: trên mỗi bậc đạo hàm bằng 0, ngay mép bậc thì không xác định, nên gradient thật chẳng dạy được gì. STE lách qua bằng một phép thay thế: lượt đi vẫn làm tròn, lượt về thì cho gradient đi qua như thể không có phép làm tròn, thường chỉ trong một vùng đã chọn. Mỗi bản cài đặt có quy tắc cắt và chia thang riêng. Đây là gradient mượn tạm, không phải đạo hàm đúng, nên vẫn phải kiểm tra chất lượng. Bản trọng số fp32 giúp các cập nhật nhỏ tích lại cho tới khi đủ để nhảy sang bậc kế tiếp.

:::far Ba cái bậc thang trong một khóa học
Làm tròn, chọn top-$k$ của router ở [MX2](lesson:moe-router-gradient), gieo một token ở [F3](lesson:g1-grad): cả ba đều cho đạo hàm bằng 0 gần như mọi nơi, và mỗi nơi lách một kiểu. Router chỉ nhận gradient qua trọng số trộn. Gieo token thì dùng score function để khỏi đi qua bậc. Làm tròn thì mượn đạo hàm bằng STE. F3.10 có một ví dụ mà STE cho $2p$ trong khi đáp số đúng là $1$. Vậy theo bạn, vì sao mượn gradient cho phép làm tròn lại đỡ nguy hiểm hơn cho phép tung đồng xu?
:::

DeepSeek (§5.2.1) mô tả QAT cho trọng số expert và cho đường query, key của bộ chỉ mục CSA, có dùng STE; họ không nói mọi phép tính đều chạy FP4. [Chương 9](lesson:deepseek) kể rõ phạm vi ấy, còn [TM3](lesson:tm-system-audit) giúp bạn tách sai lệch số học ra trước khi đọc tỉ số giữa teacher và student.

[[32 quiz]]
.qs
Q: Vì sao cộng 10.000 lần $10^{-4}$ vào $1{,}0$ bằng bf16 vẫn cho $1{,}0$?
A) Vì bf16 không ghi được số $10^{-4}$
*B) Vì mỗi lần cộng quá nhỏ so với khoảng cách giữa hai số bf16 liền nhau quanh 1, nên bị làm tròn về 1
C) Vì phép cộng của bf16 bị tràn trên
D) Vì vòng lặp chạy chưa đủ số lần
E: Nấc kế tiếp của 1 cách khoảng $0{,}0078$. Bf16 vẫn ghi được $10^{-4}$ khi đứng riêng; nó chỉ bị nuốt khi cộng vào một số lớn hơn nhiều. Vì vậy trọng số gốc và phép cộng dồn thường được giữ ở fp32.

Q: Vì sao bf16 thường không cần loss scaling, còn fp16 thì hay cần?
A) Vì bf16 ghi được nhiều chữ số hơn fp16
*B) Vì phần mũ của bf16 dài như fp32, nên gradient nhỏ ít khi rơi ra ngoài khoảng ghi được
C) Vì khi dùng bf16, gradient được tính trước loss
D) Vì bf16 thật ra lưu bằng 32 bit
E: Loss scaling chữa bệnh gradient quá nhỏ do khoảng giá trị hẹp. Bf16 có khoảng rộng nên ít gặp bệnh này, dù nó ghi ít chữ số hơn fp16.

Q: Số bit của phần mũ (exponent) quyết định điều gì?
A) Số chữ số có nghĩa ghi được
*B) Khoảng giá trị: số nhỏ nhất và lớn nhất ghi được
C) Số phép tính GPU làm trong một giây
D) Số tham số của mô hình
E: Phần mũ lo khoảng giá trị, phần định trị lo số chữ số. Fp16 và bf16 khác nhau ở chính cách chia này.

Q: Một bạn chuyển từ fp16 sang bf16, bỏ loss scaling, rồi nói: "Từ nay khỏi lo tràn số." Nhận xét nào đúng?
A) Sai cả hai ý: bf16 luôn cần loss scaling
*B) Bỏ loss scaling thường ổn nhờ phần mũ rộng như fp32, nhưng bf16 vẫn có giới hạn và vẫn có thể tràn
C) Đúng hoàn toàn: bf16 không thể tràn
D) Đúng, vì bf16 làm tròn chính xác hơn fp16
E: Phần mũ rộng làm chuyện tràn số hiếm đi, chứ không xóa hẳn. Bf16 còn một điểm yếu khác là ít chữ số, nên cập nhật nhỏ có thể bị nuốt.

Q: FP8 đánh đổi điều gì để mỗi số chỉ còn 1 byte?
A) Không mất gì, chỉ cần phần cứng mới
*B) Ít bit cho cả phần mũ lẫn phần định trị, nên nhiễu số học lớn hơn và cần thang đo theo nhóm
C) Chỉ bớt phần định trị, khoảng giá trị vẫn như bf16
D) Chỉ bớt phần mũ, số chữ số vẫn như bf16
E: Cả hai phần đều bị cắt so với bf16, nên phải có thang đo đưa dữ liệu về khoảng ghi được. Ứng dụng nhanh lên bao nhiêu còn tùy kernel và những phép tính phải giữ ở độ chính xác cao.
[[/]]
