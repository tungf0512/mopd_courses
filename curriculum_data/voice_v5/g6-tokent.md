@lesson g6-tokent | A3 | Token Entropy & High-Entropy Minority Tokens
@sig meaning.p.mathdeep.h3.p.ul.viz.code.key.anim.conceptlab.h3.p.code.h3.p.h3.p.h3.ul.summary.reflist.h3.p.p.p.quiz
@title
Những token ở ngã rẽ
@short
Entropy từng token và luật 80/20
@lede
Trong một lời giải dài nghìn token, có bao nhiêu chỗ mô hình thật sự phải chọn? Một nhóm nghiên cứu thử chỉ dạy ở khoảng 20% vị trí phân vân nhất, và mô hình học không kém, có khi còn tốt hơn.
@studio
- Giải thích cho một bạn mới: vì sao nói "token này có entropy cao" là nói tắt, và nói cho đủ thì entropy thuộc về cái gì? Cho một ví dụ về token hiếm được sinh ra ở một vị trí có entropy thấp.
- Tính entropy của $[0{,}5;\,0{,}5]$ và $[0{,}99;\,0{,}01]$. Rồi tính: nếu 100 vị trí có 20 vị trí loại đầu và 80 vị trí loại sau, nhóm 20 vị trí chiếm bao nhiêu phần tổng entropy? Con số ấy phụ thuộc vào những gì bạn tự đặt ra?
- Bạn dùng IcePop và nghi rằng nó đang lọc mất đúng những token cần học. Hãy thiết kế một phép đo để xác nhận hoặc bác bỏ nghi ngờ này, kèm ngưỡng mà tới đó bạn sẽ thay đổi hệ thống.
@body

[[0 meaning]]
.why Phần lớn token trong một chuỗi suy luận gần như được viết theo quán tính, chỉ một thiểu số ở những ngã rẽ mới quyết định lời giải đi về đâu. Hiểu điều này, bạn sẽ thấy vì sao entropy cứ xuất hiện mãi trong RL cho LLM (bài U4). Bạn cũng sẽ gặp một nghịch lý: những token đáng học nhất lại hay là những token bị lệch nhiều nhất giữa máy sinh và máy huấn luyện.
.learn
- Tính entropy ở từng vị trí và nhận ra nó phân bố rất lệch.
- Tự kiểm tra xem 20% vị trí có entropy cao nhất gom được bao nhiêu ngã rẽ.
- Hiểu phát hiện "80/20": chỉ học ở các token entropy cao có thể đủ, thậm chí tốt hơn.
- Thấy chỗ giằng co giữa việc giữ các token entropy cao và việc lọc nhiễu kiểu IcePop.
.pre F2 (entropy), U4 (sụp đổ entropy), Chương 5 (IcePop).
.next A4 (gán công), U2 (CISPO giữ gradient cho token hiếm), A1 (độ khó và vùng học được), D4 (bẫy linh hoạt).
[[/]]

Mô hình viết "Vậy diện tích hình tròn", và token kế tiếp gần như chắc chắn là "là" hoặc "bằng". Nhưng khi nó vừa viết xong đề bài và chuẩn bị chọn cách giải, có cả chục hướng để đi. Ta muốn một con số phân biệt hai tình huống ấy, và entropy làm đúng việc này: nó đo mức phân vân của mô hình **tại một vị trí**, trước khi token được chọn. Vì thế entropy thuộc về vị trí, không thuộc về token. Cùng một chữ đứng ở hai chỗ khác nhau có thể đi với hai entropy khác nhau.

[[2 mathdeep]]
% công thức (giữ nguyên): H_t=-\sum_{v\in V} p_t(v)\,\log p_t(v)
.name Entropy tại vị trí $t$
.read
- p_t(v) :: Xác suất mô hình gán cho token $v$ ở vị trí $t$, sau softmax.
- H_t :: Cao khi mô hình phân vân giữa nhiều lựa chọn, thấp khi nó gần như chắc chắn.
.whole Lấy trung bình độ bất ngờ $-\log p_t(v)$ của mọi token có thể xuất hiện, theo đúng xác suất của chúng. $H_t$ lớn là một ngã rẽ. $H_t$ nhỏ thường là từ nối, dấu câu, cú pháp.
.intuition Trong một chuỗi suy luận, phần lớn vị trí có entropy thấp và chỉ giữ cho mạch văn trôi đi. Một số ít vị trí entropy cao mới chọn **hướng** cho cả lời giải.
.origin Đây là thước đo độ bất định của lý thuyết thông tin, bạn đã gặp ở bài F2.
[[/]]

## A3.1 | Hai mươi phần trăm token cầm lái

Bài *Beyond the 80/20 Rule: High-Entropy Minority Tokens Drive Effective RL for LLM Reasoning* (Wang, ... Yang Yue, ... Gao Huang, Junyang Lin; NeurIPS 2025) lấy chính thước đo ấy soi vào quá trình RL với phần thưởng đúng/sai. Họ thấy ba điều:

- Chỉ **khoảng 20% token** có entropy cao. Họ gọi chúng là *forking tokens*, những ngã rẽ dẫn hướng suy luận.
- RL chủ yếu **giữ nguyên** bản đồ entropy của mô hình gốc: chỗ nào vốn chắc chắn thì vẫn chắc chắn. Phần được điều chỉnh là entropy ở các ngã rẽ.
- Nếu tăng nhẹ temperature riêng ở các ngã rẽ khi sinh, kết quả tốt lên. Điều này hợp với ý rằng đó là những điểm ra quyết định.

[[6 viz]]
% id=tokent
[[/]]

[[7 code]]
.title Một thiểu số nắm bao nhiêu entropy?
.prompt Tạo 1.000 giá trị entropy: 80% lấy từ một phân phối tập trung gần 0, 20% lấy trong khoảng từ $1{,}0$ tới $2{,}5$. Xếp từ cao xuống thấp rồi tính 20% đứng đầu chiếm bao nhiêu phần tổng. Đoán trước con số trước khi chạy.
.explain Nhóm 20% đứng đầu chiếm khoảng $74{,}5\%$ tổng entropy. Vì hồ sơ entropy này do ta tự đặt, con số chỉ minh họa ý "tập trung vào thiểu số". Câu hỏi thật là: nếu độ phân vân tập trung như vậy, có thể chỉ cập nhật ở thiểu số đó không?
[[/]]

:::key Họ đã thử thế nào, và được gì
Lấy **DAPO làm baseline**, rồi **chỉ giữ policy gradient ở 20% token có entropy cao nhất**, bỏ 80% còn lại. Trên Qwen3-8B, kết quả ngang với học trên mọi token. Trên Qwen3-32B thì vượt rõ ($+11{,}04$ trên AIME25, $+7{,}71$ trên AIME24), trên bản 14B là $+4{,}79$ và $+5{,}21$. Mô hình càng lớn, lợi thế càng rõ.

Làm ngược lại, chỉ học trên 80% token entropy thấp, thì kết quả **giảm**. Các tác giả còn dùng góc nhìn này để gợi ý vì sao RL và SFT khác nhau trong những thiết lập họ xét. Phần đó vẫn là giả thuyết: muốn chắc, phải so hai cách trên cùng dữ liệu và cùng compute.
:::

[[9 anim]]
% scene=entropyc id=anim-g6-tokent-1
.lens Bốn hướng đi ở một ngã rẽ, được thưởng ngang nhau. Theo dõi entropy tụt qua từng vòng khi không có gì khuyến khích đa dạng, rồi bật khuyến khích lên để so.
[[/]]

[[10 conceptlab]]
% model=softmax id=g6-tokent-lab-1
.lens Giữ nguyên các logit rồi đổi temperature. Token nào đứng đầu không thay đổi, vậy mà entropy đổi rất nhiều. Đây chính là cái núm mà bài báo vặn ở các ngã rẽ.
[[/]]

## A3.2 | Tự tay tìm ngã rẽ

Nếu có trong tay một lời giải thật, bạn sẽ tính $H_t=-\sum_v\pi(v\mid x,y_{\lt t})\log\pi(v\mid x,y_{\lt t})$ ở từng vị trí, với $x$ là đề bài và $y_{\lt t}$ là phần đã viết. Vẽ biểu đồ ra, bạn sẽ thấy một phân phối rất lệch. Đa số vị trí nằm sát 0: viết nốt một từ đã rõ, hoàn thành một công thức. Rải rác có vài đỉnh cao, ở những chỗ như "Tiếp theo, ta thử…", "Nhưng khoan…", "Cách khác là…". Đó là các ngã rẽ của Wang và cộng sự.

Với lời giải thật ta không biết chắc đâu là ngã rẽ. Nên trong lab ta tự gieo chúng vào rồi xem ngưỡng entropy có tìm lại được không.

[[13 code]]
.title Ngưỡng 20% có bắt được các ngã rẽ không?
.prompt Mô phỏng 5.000 vị trí, trong đó 15% là ngã rẽ với vài lựa chọn gần ngang nhau, còn lại gần như chắc chắn. Tính entropy từng vị trí, lấy ngưỡng 20% cao nhất, rồi đo hai thứ: bao nhiêu phần ngã rẽ lọt vào nhóm này, và nhóm này chiếm bao nhiêu phần tổng entropy.
.explain Entropy trung bình ở ngã rẽ khoảng $2{,}24$ nat, ở vị trí thường chỉ khoảng $0{,}06$, chênh nhau hơn 30 lần. Nhóm 20% entropy cao nhất bắt được toàn bộ ngã rẽ và chiếm gần 88% tổng entropy. Độ phân vân, cũng là nơi mô hình có thể khám phá, dồn vào một thiểu số vị trí. Tất nhiên ở đây hai loại vị trí được tạo ra tách bạch; trong văn bản thật ranh giới mờ hơn.
[[/]]

## A3.3 | Vì sao bỏ 80% gradient mà không sao?

Bỏ đi bốn phần năm gradient nghe thật liều lĩnh. Nhưng thử nghĩ xem 80% đó làm gì. Ở một vị trí mà mô hình đã chắc 99%, câu trả lời đúng hay sai thì token ấy hầu như vẫn được viết ra như vậy. Khen hay chê nó hầu như không thay đổi hướng suy luận, chỉ thêm nhiễu vào cập nhật. RL chủ yếu điều chỉnh những quyết định ở ngã rẽ, nên giữ gradient ở ngã rẽ là giữ phần đáng giá nhất. Đây là một cách hiểu, và nó hợp với kết quả của Wang và cộng sự (2025): bỏ 80% thì ngang bằng, mô hình lớn hơn còn tốt lên, còn chỉ giữ phần entropy thấp thì giảm rõ.

Bạn có thể nhận ra một câu hỏi lớn hơn ẩn bên dưới: khen chê nên rơi vào token nào? Đó là bài toán gán công, và bài A4 dành trọn cho nó.

## A3.4 | Token đáng học nhất lại dễ bị lọc nhất

Giờ ghép phát hiện này với một thứ bạn đã học ở Chương 5. Ở ngã rẽ, vài lựa chọn chia nhau xác suất, nên token được chọn thường có xác suất không lớn. Mà Chương 5.5 cho thấy chính các token xác suất thấp là nơi máy sinh và máy huấn luyện lệch nhau nhiều nhất tính theo tỉ lệ. IcePop thấy lệch nhiều thì che đi. Kết quả là bộ lọc nhiễu có thể **vô tình bỏ đúng những token mà RL cần học nhất**.

Có ba hướng gỡ. Hướng đầu là giảm độ lệch từ gốc, thay vì chỉ che nó đi: replay đường đi của MoE, dùng kernel cho kết quả không đổi theo batch (bài U3, F8.8). Hướng thứ hai là đặt giới hạn co giãn theo xác suất của token, như KPop (Chương 5.8). Hướng thứ ba là nới trần clip để token xác suất thấp còn chỗ lớn lên, như clip-higher của DAPO, hoặc giữ gradient của chúng như CISPO (bài U2).

## A3.5 | Bốn đường nên vẽ khi huấn luyện

Muốn biết hệ thống của mình có gặp nghịch lý ấy không, hãy đo:

- **Entropy trung bình theo thời gian.** Giảm quá nhanh là dấu hiệu sụp đổ entropy (bài U4).
- **Tỉ lệ token vượt một ngưỡng entropy cố định.** Nó cho biết mô hình còn phân vân ở bao nhiêu chỗ.
- **Entropy theo vị trí trong câu và theo loại token.** Ngã rẽ nằm ở đầu bước lập luận, trước phép tính, hay ở từ nối?
- **Phần giao giữa token entropy cao và token bị che,** nếu bạn dùng IcePop. Nếu phần lớn token bị che là token entropy cao, đã tới lúc xem lại cách giảm độ lệch.

[[20 summary]]
.items
- Entropy ở từng vị trí phân bố rất lệch: đa số gần 0, một thiểu số ngã rẽ có entropy cao.
- 20% vị trí có entropy cao nhất gom gần hết các ngã rẽ và phần lớn tổng entropy.
- Trong thí nghiệm của Wang và cộng sự, chỉ học ở khoảng 20% token entropy cao cho kết quả ngang hoặc tốt hơn học trên mọi token.
- Những token này cũng dễ lệch giữa hai máy. Nên giảm độ lệch từ gốc hoặc dùng giới hạn co giãn, thay vì chỉ che đi.
[[/]]

[[21 reflist]]
[[/]]

## A3.6 | Entropy cao chưa có nghĩa là quan trọng

Có hai cách hiểu nhầm rất tự nhiên. Cách thứ nhất là lẫn token hiếm với vị trí phân vân. Lấy phân phối $[0{,}999;\,0{,}001]$: entropy rất thấp, dù thỉnh thoảng token hiếm vẫn được chọn. Khi đó $-\log p$ của token vừa sinh rất lớn, mà vị trí thì chẳng có gì phân vân. Ngược lại, phân phối đều trên 100 token có entropy $\log100\approx4{,}605$ nat, và token nào được chọn cũng chỉ là một phần của sự phân vân ấy. Vậy nếu log của bạn chỉ lưu $-\log p$ của token đã sinh, bạn chưa có entropy.

Cách hiểu nhầm thứ hai là coi 80/20 như một hằng số của ngôn ngữ. Thử tự dựng một ví dụ. Phân phối $[0{,}5;\,0{,}5]$ có entropy $-2\times0{,}5\log0{,}5\approx0{,}6931$. Phân phối $[0{,}99;\,0{,}01]$ có entropy khoảng $0{,}0560$. Cho 100 vị trí, 20 vị trí loại đầu và 80 loại sau. Nhóm 20 vị trí chiếm $20\times0{,}6931/(20\times0{,}6931+80\times0{,}0560)\approx75{,}6\%$ tổng entropy. Con số đẹp đấy, nhưng nó đến từ hai phân phối do ta chọn. Dữ liệu khác, mô hình khác sẽ cho tỉ lệ khác. Khi báo cáo, hãy nói rõ ngưỡng được tính trên cả batch, trên từng câu hay từng prompt.

Về cách cài đặt: mặt nạ được chọn theo entropy, mà entropy lại phụ thuộc policy. Thông thường ta coi mặt nạ là cố định trong bước tính loss, không cho gradient chảy qua phép xếp hạng. Và đừng suy ra rằng mọi token entropy thấp đều vô nghĩa. Một chữ số trong đáp án có thể được viết ra rất tự tin mà vẫn sai, và chính nó làm hỏng cả bài. Vì vậy khi dùng mặt nạ theo token, hãy theo dõi độ chính xác, độ đa dạng, tỉ lệ token bị che và gradient theo từng nhóm, đừng thấy entropy tăng mà vội mừng.

[[26 quiz]]
.qs
Q: Trong mô phỏng 5.000 vị trí, nhóm 20% có entropy cao nhất chiếm bao nhiêu phần tổng entropy?
A) Khoảng 20%
*B) Gần 88%
C) Khoảng 50%
D) Dưới 5%
E: Các vị trí thường chỉ có khoảng $0{,}06$ nat, nên dù đông gấp bốn, chúng cộng lại vẫn chẳng được bao nhiêu.

Q: Vì sao lọc nhiễu kiểu IcePop có thể cản việc học ở các ngã rẽ?
A) Vì IcePop làm entropy tăng lên
*B) Vì token ở ngã rẽ thường có xác suất thấp, nơi hai máy lệch nhau nhiều nhất theo tỉ lệ, nên dễ bị che
C) Vì IcePop chỉ dùng được cho MoE
D) Không có gì cản trở cả
E: Bộ lọc chỉ nhìn độ lệch, nó không biết token nào quan trọng. Thế nên nó có thể bỏ đúng chỗ cần học.

Q: Entropy $H_t$ đo điều gì?
A) Độ dài của token
*B) Mức phân vân của mô hình tại vị trí $t$, tính trên cả phân phối
C) Tần suất token xuất hiện trong dữ liệu
D) Phần thưởng của token
E: Nó thuộc về phân phối dự đoán ở vị trí đó. Cùng một token đứng ở chỗ khác sẽ đi với một phân phối khác, nên entropy cũng khác.

Q: Kết quả chính của bài báo 80/20 là gì?
A) Mọi token quan trọng như nhau
*B) Chỉ học ở khoảng 20% token entropy cao mà vẫn ngang hoặc hơn học trên mọi token
C) Entropy không giúp ích gì cho RL
D) Phải học trên 100% token mới giữ được kết quả
E: Trên mô hình lớn hơn, lợi thế còn rõ hơn. Còn khi chỉ học trên 80% token entropy thấp thì kết quả giảm.

Q: Bài báo dùng góc nhìn entropy để gợi ý điều gì về việc RL tổng quát hóa khác SFT?
A) RL đơn giản là được xem nhiều dữ liệu hơn
*B) Giữ được entropy ở các ngã rẽ có thể góp phần giải thích sự khác biệt, trong những thiết lập họ đã thử
C) SFT không có loss
D) RL không cần phần thưởng
E: Còn phân vân ở ngã rẽ nghĩa là còn giữ nhiều đường suy luận. Đây là lời giải thích được gợi ý, chưa phải quan hệ nhân quả đã chứng minh.
[[/]]
