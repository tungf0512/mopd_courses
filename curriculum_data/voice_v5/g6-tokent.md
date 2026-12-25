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
.pre F2 (entropy là độ bất ngờ trung bình), U4 (vì sao RL làm entropy tụt dần), Chương 5 (IcePop, bộ lọc che các token mà máy sinh và máy huấn luyện lệch nhau nhiều).
.next A4 (gán công), U2 (CISPO giữ gradient cho token hiếm), A1 (độ khó và vùng học được), D4 (bẫy linh hoạt).
[[/]]

Mô hình viết "Vậy diện tích hình tròn", và token kế tiếp gần như chắc chắn là "là" hoặc "bằng". Nhưng khi nó vừa viết xong đề bài và chuẩn bị chọn cách giải, có cả chục hướng để đi. Ta muốn một con số phân biệt hai tình huống ấy, và entropy làm đúng việc này: nó đo mức phân vân của mô hình **tại một vị trí**, trước khi token được chọn.

Vì thế entropy thuộc về vị trí, không thuộc về token. Cùng một chữ đứng ở hai chỗ khác nhau có thể đi với hai entropy khác nhau. Khi bài này viết tắt "token entropy cao", hãy hiểu là token được viết ra ở một vị trí có entropy cao.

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

Thử với hai vị trí chỉ có hai lựa chọn. Phân phối $[0{,}5;\,0{,}5]$ cho $H\approx0{,}69$ nat. Phân phối $[0{,}99;\,0{,}01]$ cho $H\approx0{,}06$ nat, thấp hơn hơn mười lần. Vậy trong một lời giải thật, các vị trí thuộc loại nào nhiều hơn?

## A3.1 | Hai mươi phần trăm token cầm lái

Bài *Beyond the 80/20 Rule: High-Entropy Minority Tokens Drive Effective RL for LLM Reasoning* (Wang, ... Yang Yue, ... Gao Huang, Junyang Lin; NeurIPS 2025) lấy chính thước đo ấy soi vào quá trình RL với phần thưởng đúng/sai. Họ thấy ba điều:

- Chỉ khoảng 20% token có entropy cao. Họ gọi chúng là *forking tokens*, những ngã rẽ dẫn hướng suy luận.
- RL chủ yếu giữ nguyên bản đồ entropy của mô hình gốc: chỗ nào vốn chắc chắn thì vẫn chắc chắn. Phần được điều chỉnh là entropy ở các ngã rẽ.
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
Lấy DAPO, một biến thể của GRPO, làm baseline, rồi **chỉ giữ policy gradient ở 20% token có entropy cao nhất**, bỏ 80% còn lại. Trên Qwen3-8B, kết quả ngang với học trên mọi token. Trên Qwen3-32B thì vượt rõ ($+11{,}04$ trên AIME25, $+7{,}71$ trên AIME24), trên bản 14B là $+4{,}79$ và $+5{,}21$. Mô hình càng lớn, lợi thế càng rõ.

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

Trước khi hỏi vì sao cách ấy được việc, hãy xem ngưỡng entropy có thật sự tìm ra ngã rẽ không. Nếu có trong tay một lời giải thật, bạn sẽ tính $H_t=-\sum_v\pi(v\mid x,y_{\lt t})\log\pi(v\mid x,y_{\lt t})$ ở từng vị trí, với $x$ là đề bài và $y_{\lt t}$ là phần đã viết. Vẽ biểu đồ ra, bạn sẽ thấy một phân phối rất lệch. Đa số vị trí nằm sát 0: viết nốt một từ đã rõ, hoàn thành một công thức. Rải rác có vài đỉnh cao, ở những chỗ như "Tiếp theo, ta thử…", "Nhưng khoan…", "Cách khác là…". Đó là các ngã rẽ của Wang và cộng sự.

Với lời giải thật ta không biết chắc đâu là ngã rẽ. Nên trong lab ta tự gieo chúng vào rồi xem ngưỡng entropy có tìm lại được không.

[[13 code]]
.title Ngưỡng 20% có bắt được các ngã rẽ không?
.prompt Mô phỏng 5.000 vị trí, trong đó 15% là ngã rẽ với vài lựa chọn gần ngang nhau, còn lại gần như chắc chắn. Tính entropy từng vị trí, lấy ngưỡng 20% cao nhất, rồi đo hai thứ: bao nhiêu phần ngã rẽ lọt vào nhóm này, và nhóm này chiếm bao nhiêu phần tổng entropy.
.explain Entropy trung bình ở ngã rẽ khoảng $2{,}24$ nat, ở vị trí thường chỉ khoảng $0{,}06$, chênh nhau hơn 30 lần. Nhóm 20% entropy cao nhất bắt được toàn bộ ngã rẽ và chiếm gần 88% tổng entropy. Độ phân vân, cũng là nơi mô hình có thể khám phá, dồn vào một thiểu số vị trí. Tất nhiên ở đây hai loại vị trí được tạo ra tách bạch; trong văn bản thật ranh giới mờ hơn.
[[/]]

## A3.3 | Vì sao bỏ 80% gradient mà không sao?

Bỏ đi bốn phần năm gradient nghe thật liều lĩnh. Nhưng thử nghĩ xem 80% đó làm gì. Ở một vị trí mà mô hình đã chắc 99%, câu trả lời đúng hay sai thì token ấy hầu như vẫn được viết ra như vậy.

Con số cũng nói thế. Theo IT3, khen một token đúng 1 đơn vị thì logit của nó được đẩy lên $1-p$, với $p$ là xác suất nó đang có. Token đang ở $0{,}99$ chỉ được đẩy $0{,}01$. Token đang ở $0{,}5$ được đẩy $0{,}5$, mạnh gấp 50 lần. Vậy khen hay chê ở những chỗ đã chắc hầu như không đổi được hướng suy luận, còn khi thỉnh thoảng bốc trúng token hiếm ở đó thì cập nhật lại nhận một cú giật chủ yếu là nhiễu.

Đây là một cách hiểu, và nó hợp với kết quả của Wang và cộng sự (2025): bỏ 80% thì ngang bằng, mô hình lớn hơn còn tốt lên, còn chỉ giữ phần entropy thấp thì giảm rõ.

:::far Chọn đề và chọn token là cùng một phép chọn
Ở A1, đề đáng luyện là đề có $p(1-p)$ lớn, tức kết quả còn khó đoán. Ở đây, tại vị trí có hai lựa chọn với xác suất $p$ và $1-p$, bình phương trung bình của cú đẩy lên mỗi logit khi khen token được bốc cũng là $p(1-p)$. Cả hai đều bằng $0$ khi mọi thứ đã chắc chắn và lớn nhất ở $p=0{,}5$. A2 dồn ngân sách vào những đề còn phân vân, còn A3 làm vậy với từng vị trí trong lời giải.
:::

Bạn có thể nhận ra một câu hỏi lớn hơn ẩn bên dưới: khen chê nên rơi vào token nào? Đó là bài toán gán công, và bài A4 dành trọn cho nó.

## A3.4 | Token đáng học nhất lại dễ bị lọc nhất

Giờ ghép phát hiện này với một thứ bạn đã học ở Chương 5. Máy sinh câu và máy huấn luyện tính xác suất hơi khác nhau. IcePop lấy tỉ số hai xác suất ấy ở từng token, tỉ số ra ngoài một dải cho trước thì token bị che khỏi loss.

Ở ngã rẽ, vài lựa chọn chia nhau xác suất, nên token được chọn thường có xác suất không lớn. Mà tính theo tỉ lệ, token xác suất thấp cũng là nơi hai máy dễ lệch nhau nhất. Kết quả là bộ lọc nhiễu có thể **vô tình bỏ đúng những token mà RL cần học nhất**.

:::slow Cùng một cú rung, sao chỗ này lệch chỗ kia không?
Giả sử ở máy thứ hai, logit của token được chọn tụt đi $0{,}5$. Nếu token đang có xác suất $0{,}99$, nó xuống khoảng $0{,}984$. Tỉ số là $0{,}994$, coi như không đổi.

Nếu token đang có xác suất $0{,}3$, nó xuống khoảng $0{,}206$. Tỉ số chỉ còn $0{,}69$. Cùng một sai số ở logit, nhưng softmax gần như không nhúc nhích khi đã chắc chắn, còn ở chỗ phân vân thì sai số đi gần như thẳng vào xác suất.
:::

Có ba hướng gỡ. Hướng đầu là giảm độ lệch từ gốc, thay vì chỉ che nó đi: replay đường đi của MoE, dùng kernel cho kết quả không đổi theo batch (bài U3, F8.8). Hướng thứ hai là đặt giới hạn co giãn theo xác suất của token, như KPop (Chương 5.8). Hướng thứ ba là nới trần clip để token xác suất thấp còn chỗ lớn lên, như clip-higher của DAPO, hoặc giữ gradient của chúng như CISPO (bài U2).

## A3.5 | Bốn đường nên vẽ khi huấn luyện

Muốn biết hệ thống của mình có gặp nghịch lý ấy không, hãy đo:

- Entropy trung bình theo thời gian. Giảm quá nhanh là dấu hiệu sụp đổ entropy (bài U4).
- Tỉ lệ token vượt một ngưỡng entropy cố định. Nó cho biết mô hình còn phân vân ở bao nhiêu chỗ.
- Entropy theo vị trí trong câu và theo loại token. Ngã rẽ nằm ở đầu bước lập luận, trước phép tính, hay ở từ nối?
- Phần giao giữa token entropy cao và token bị che, nếu bạn dùng IcePop. Nếu phần lớn token bị che là token entropy cao, đã tới lúc xem lại cách giảm độ lệch.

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

Dùng entropy làm thước thì có hai cách hiểu nhầm rất tự nhiên. Cách thứ nhất là lẫn token hiếm với vị trí phân vân. Lấy phân phối $[0{,}999;\,0{,}001]$: entropy rất thấp, dù thỉnh thoảng token hiếm vẫn được chọn. Khi đó $-\log p$ của token vừa sinh rất lớn, mà vị trí thì chẳng có gì phân vân. Ngược lại, phân phối đều trên 100 token có entropy $\log100\approx4{,}605$ nat, và token nào được chọn cũng chỉ là một phần của sự phân vân ấy. Vậy nếu log của bạn chỉ lưu $-\log p$ của token đã sinh, bạn chưa có entropy.

Cách hiểu nhầm thứ hai là coi 80/20 như một hằng số của ngôn ngữ. Thử tự dựng một ví dụ. Phân phối $[0{,}5;\,0{,}5]$ có entropy $-2\times0{,}5\log0{,}5\approx0{,}6931$. Phân phối $[0{,}99;\,0{,}01]$ có entropy khoảng $0{,}0560$. Cho 100 vị trí, 20 vị trí loại đầu và 80 loại sau. Nhóm 20 vị trí chiếm $20\times0{,}6931/(20\times0{,}6931+80\times0{,}0560)\approx75{,}6\%$ tổng entropy. Con số đẹp đấy, nhưng nó đến từ hai phân phối do ta chọn. Dữ liệu khác, mô hình khác sẽ cho tỉ lệ khác. Khi báo cáo, hãy nói rõ ngưỡng được tính trên cả batch, trên từng câu hay từng prompt.

Về cách cài đặt: mặt nạ được chọn theo entropy, mà entropy lại phụ thuộc policy. Thông thường ta coi mặt nạ là cố định trong bước tính loss, không cho gradient chảy qua phép xếp hạng. Và đừng suy ra rằng mọi token entropy thấp đều vô nghĩa. Một chữ số trong đáp án có thể được viết ra rất tự tin mà vẫn sai, và chính nó làm hỏng cả bài. Vì vậy khi dùng mặt nạ theo token, hãy theo dõi độ chính xác, độ đa dạng, tỉ lệ token bị che và gradient theo từng nhóm, đừng thấy entropy tăng mà vội mừng.

[[26 quiz]]
.qs
Q: Có 100 vị trí. 10 vị trí là ngã rẽ, phân phối đều trên 4 lựa chọn, $H=\log4\approx1{,}386$ nat. 90 vị trí còn lại có phân phối $[0{,}99;\,0{,}01]$, $H\approx0{,}056$ nat. Nhóm 10 ngã rẽ chiếm bao nhiêu phần tổng entropy?
A) Khoảng $10\%$
*B) Khoảng $73\%$
C) Khoảng $96\%$
D) Khoảng $80\%$
>A) $10\%$ là phần số vị trí, không phải phần entropy. Mỗi ngã rẽ mang entropy gấp khoảng 25 lần một vị trí thường.
>C) Bạn đã so entropy của một vị trí mỗi loại mà quên nhân với số vị trí. Có tới 90 vị trí thường, cộng lại được khoảng $5{,}04$ nat.
>D) Bạn đã tính ngã rẽ bằng bit ($\log_2 4=2$) còn vị trí thường bằng nat. Đổi hết về nat thì mỗi ngã rẽ chỉ có $1{,}386$.
E: Ngã rẽ góp $10\times1{,}386\approx13{,}86$ nat, vị trí thường góp $90\times0{,}056\approx5{,}04$ nat. Tỉ lệ là $13{,}86/18{,}90\approx73\%$. Con số này đến từ hai phân phối ta tự chọn; dữ liệu khác, mô hình khác sẽ cho tỉ lệ khác.
S: A3.6

Q: Bạn dùng IcePop và thấy phần lớn token bị che lại là token có entropy cao. Giải thích nào khớp nhất?
A) IcePop làm entropy ở ngã rẽ tăng lên rồi mới che chúng đi
*B) Token ở ngã rẽ hay có xác suất thấp, nơi hai máy lệch nhiều
C) IcePop được thiết kế để chỉ giữ lại các token entropy thấp
D) Ngã rẽ thường có advantage bằng 0 nên bộ lọc coi là vô ích
>A) IcePop không đổi entropy của mô hình. Nó chỉ quyết định token nào được đưa vào loss, dựa trên độ lệch giữa hai máy.
>C) IcePop không nhìn entropy. Nó chọn theo độ lệch xác suất giữa máy sinh và máy huấn luyện; trùng với entropy cao là hệ quả, không phải thiết kế.
>D) IcePop không nhìn advantage. Bộ lọc chỉ biết độ lệch giữa hai máy, nó không biết token nào đáng học.
E: Ở ngã rẽ, vài lựa chọn chia nhau xác suất nên token được chọn thường có xác suất không lớn. Ở các token xác suất thấp, hai máy lệch nhau nhiều nhất tính theo tỉ lệ, nên IcePop dễ che chúng. Hướng gỡ là giảm độ lệch từ gốc, hoặc dùng giới hạn co giãn theo xác suất.
S: A3.4

Q: Log của bạn chỉ lưu $-\log p$ của token đã sinh. Ở một vị trí, con số ấy rất lớn. Bạn kết luận được gì về entropy $H_t$ ở vị trí đó?
A) $H_t$ cũng lớn, vì token vừa sinh ra rất bất ngờ
*B) Chưa kết luận được, vì $H_t$ tính trên cả phân phối
C) $H_t$ nhỏ, vì token hiếm chỉ ra ở những chỗ chắc chắn
D) $H_t$ bằng đúng con số ấy, vì cả hai đều là $-\log p$
>A) Token hiếm vẫn có thể được bốc ở một vị trí rất chắc chắn, như $[0{,}999;\,0{,}001]$. Khi đó $-\log p$ lớn mà $H_t$ rất nhỏ.
>C) Token hiếm cũng xuất hiện ở vị trí phân vân, như khi phân phối đều trên 100 token. Một con số $-\log p$ không cho biết bạn đang ở trường hợp nào.
>D) $H_t$ là trung bình có trọng số của $-\log p_t(v)$ trên mọi token $v$. Con số của token vừa sinh chỉ là một số hạng trong tổng ấy.
E: Entropy thuộc về phân phối dự đoán ở vị trí $t$, không thuộc về token vừa sinh. $-\log p$ lớn có thể đến từ một token hiếm ở chỗ rất chắc chắn, hoặc từ một vị trí phân vân thật. Muốn có $H_t$, bạn phải lưu cả phân phối hoặc tính entropy ngay lúc sinh.
S: A3.6

Q: Lấy DAPO làm baseline, Wang và cộng sự thử giữ gradient ở những phần token khác nhau. Họ thấy gì?
A) Học trên mọi token vẫn tốt nhất, chỉ là 20% token đã gần bằng
*B) Học riêng ở 20% token entropy cao cho kết quả ngang hoặc hơn
C) Chỉ học ở 80% token entropy thấp cũng cho kết quả gần như vậy
D) Lợi ích của việc chọn token nhỏ dần khi mô hình lớn hơn
>A) Trên Qwen3-32B, chỉ học ở 20% token entropy cao vượt hẳn học trên mọi token. Học trên mọi token không phải lúc nào cũng tốt nhất.
>C) Làm ngược lại, chỉ học ở 80% token entropy thấp, thì kết quả giảm. Phần entropy thấp không thay được các ngã rẽ.
>D) Ngược lại: bản 8B chỉ ngang, bản 14B và 32B mới vượt rõ. Mô hình càng lớn, lợi thế càng rõ.
E: Bỏ gradient ở 80% token entropy thấp thì trên Qwen3-8B kết quả ngang học trên mọi token, trên Qwen3-32B còn hơn $+11{,}04$ trên AIME25. Chỉ giữ phần entropy thấp thì giảm. Các con số gắn với thiết lập của bài báo.
S: A3.1

Q: Bài báo dùng góc nhìn entropy để gợi ý điều gì về chỗ khác nhau giữa RL và SFT?
A) RL tốt hơn đơn giản vì được xem nhiều dữ liệu hơn hẳn SFT
*B) Giữ entropy ở ngã rẽ có thể là một phần của lời giải thích
C) SFT đẩy entropy ở mọi vị trí lên cao nên mô hình kém hẳn đi
D) Đã chứng minh entropy ở ngã rẽ là nguyên nhân duy nhất
>A) Bài báo không quy sự khác biệt cho lượng dữ liệu. Góc nhìn của họ là RL điều chỉnh entropy ở các ngã rẽ.
>C) Bài báo không nói SFT đẩy entropy lên ở mọi vị trí. Điều họ gợi ý xoay quanh việc RL giữ được độ phân vân ở các ngã rẽ.
>D) Đó mới là giả thuyết trong những thiết lập họ xét. Muốn chắc phải so hai cách trên cùng dữ liệu và cùng compute.
E: Còn phân vân ở ngã rẽ nghĩa là còn giữ nhiều đường suy luận, và các tác giả gợi ý đó là một phần lý do RL khác SFT. Đây là lời giải thích được gợi ý trong những thiết lập họ thử, chưa phải quan hệ nhân quả đã chứng minh.
S: A3.1
[[/]]
