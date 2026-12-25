@lesson fn-switch-curves | FN2 | Đường Cong Mượt Ghép Từ Công Tắc: Đọc Và Dự Báo Reward
@sig meaning.h3.p.p.anim.h3.p.p.ul.p.h3.p.formula.p.p.p.ul.p.h3.p.p.h3.p.ul.p.h3.p.code.conceptlab.summary.reflist.quiz
@title
Đường cong mượt ghép từ những công tắc
@short
Công tắc và đường cong reward
@lede
Đường reward của bạn mượt mà đi lên, rồi chững lại. Hãy thử tách nó ra từng đề một: bạn sẽ thấy gần như chẳng có đề nào đi lên mượt mà cả.
@studio
- Người quản lý chỉ vào đường reward đang nằm ngang và nói: "Mô hình hết khả năng rồi, dừng thôi." Bạn trả lời thế nào, và bạn cần xem thêm dữ liệu gì trước khi đồng ý hay phản đối?
- Trong lab, ở mức compute $1{,}41$ có 34,5% đề đã bật và 16,5% đang chuyển. Gần một nửa còn lại gồm những loại đề nào? Loại nào sẽ bật nếu bạn chạy tiếp?
- Hãy phác một bảng theo dõi lưu kết quả của từng đề. Bạn vẽ những đường nào, và đường nào vượt ngưỡng bao nhiêu thì bạn cho nó báo động?
@body

[[0 meaning]]
.why Phần lớn người chạy RL chỉ nhìn một đường: reward trung bình. Bài này cho bạn cách nhìn xuyên qua đường ấy, để khi nó chững lại bạn biết nên thêm compute, thay dữ liệu hay sửa bộ chấm. Bạn cũng sẽ biết khi nào một dự báo "chạy tiếp sẽ tới đâu" đáng tin.
.learn
- Tách một đường trung bình thành các nhóm đề theo trạng thái.
- Giải thích ba tham số $A$, $B$ và $C_{\text{mid}}$ phụ thuộc vào bộ đề ra sao.
- Đánh giá xem một dự báo làm từ dữ liệu sớm đáng tin tới đâu.
.pre FN1 về nhóm đồng nhất, C2 về việc $p$ gần 0 thì tăng rất chậm, U6 về công thức đường cong của ScaleRL.
.next FN3 về một kiểu đứng yên mà thêm dữ liệu không chữa được, AG10 về cách tạo thêm đề ở mức vừa sức.
[[/]]

## FN2.1 | Đường mượt có thể ghép từ những cú nhảy

Bạn vẽ độ chính xác theo lượng compute và được một đường cong đẹp: tăng nhanh, rồi chậm dần. Nhìn nó, ta dễ hình dung mô hình đang giỏi lên từ từ ở mọi đề.

Bây giờ hãy vẽ riêng từng đề. Cảnh tượng khác hẳn. Phần lớn các đề nằm ở 0 rất lâu, rồi trong vài chục bước nhảy lên gần 1 và ở luôn đó. Đường mượt bạn thấy là trung bình của rất nhiều **công tắc** bật ở những lúc khác nhau, giống như nhìn một tòa nhà sáng dần lên vào buổi tối: từng cửa sổ thì tối rồi sáng, chỉ có tổng ánh sáng là tăng từ từ.

Cách nhìn này đến từ các thí nghiệm nhỏ trong bài viết của [iykshani](https://x.com/iykshani/status/2132494929977065958), và nó đổi câu hỏi ta đặt ra khi reward chững lại. Trước đây ta hỏi "sao mô hình học chậm thế". Giờ ta hỏi "những đề nào chưa bật, và chúng còn bật được không".

[[4 anim]]
% scene=switches id=anim-fn-switch-curves-1
.lens Nhìn các đường mảnh trước, mỗi đường là một đề. Sau đó mới nhìn đường đậm và thử tìm xem có đề nào thật sự đi theo nó không.
[[/]]

## FN2.2 | Vì sao một đề lại hành xử như công tắc?

Lấy một đề mà mô hình đang giải đúng với xác suất $p$. Với policy gradient, tốc độ tăng của $p$ tỉ lệ với $p(1-p)$, nhân thêm một yếu tố về độ lớn gradient. [C2](lesson:rlvr-escape-dynamics) đã suy ra điều này trên một mô hình có một tham số. Hãy xem $p(1-p)$ làm gì ở ba chặng.

Khi $p$ rất nhỏ, câu đúng hiếm khi xuất hiện, mô hình không có gì để bắt chước nên gần như đứng yên. Khi $p$ quanh một nửa, trong nhóm lúc nào cũng có cả câu đúng lẫn câu sai để so, nên nó đi nhanh nhất. Khi $p$ gần 1, chẳng còn lỗi nào để sửa. Đứng yên, vọt lên, rồi lại đứng yên: đó chính là một đường chữ S dốc.

:::slow Đếm xem bao nhiêu nhóm có gì để dạy
Dùng lại phép tính ở FN1: nhóm tám câu chỉ dạy được khi có cả câu đúng lẫn câu sai, và xác suất ấy là $1-p^8-(1-p)^8$.

Với $p=0{,}01$, con số là khoảng $8\%$. Cứ mười hai, mười ba nhóm mới có một nhóm lên tiếng. Với $p=0{,}5$, nó vọt lên hơn $99\%$. Với $p=0{,}99$, nó lại về $8\%$. Cùng một đề, cùng một thuật toán, mà lượng nhóm có ích chênh nhau hơn mười lần tùy đề đang ở chặng nào.
:::

Lab dựng một bộ đề như vậy. Mỗi đề có một mức compute riêng để bật, rút ngẫu nhiên từ phân phối log-chuẩn, và khoảng 30% số đề được đặt là bất khả, không bao giờ bật. Khi compute tăng dần, ta thấy:

- Ở compute $0{,}5$: trung bình $0{,}174$. Có 8,8% đề đã bật và 17,3% đang chuyển.
- Ở $1{,}41$: trung bình $0{,}428$, 34,5% đã bật, 16,5% đang chuyển.
- Ở $4{,}0$: trung bình $0{,}614$, 56,3% đã bật, 9,5% đang chuyển.
- Ở $32$: trung bình $0{,}692$, 69,2% đã bật, không còn đề nào đang chuyển.

Hãy nhìn riêng tỉ lệ "đang chuyển". Lúc đông nhất trong bốn mốc này cũng chỉ có chừng một phần sáu số đề đang thật sự học. Compute bạn đổ vào những đề còn lại hầu như không mua được gì.

## FN2.3 | Khớp một đường cong, và ba tham số của nó

Nếu đường trung bình có hình dạng đều đặn như thế, ta có thể tìm một công thức cho nó rồi kéo dài ra để dự báo. [ScaleRL](https://arxiv.org/abs/2510.13786) làm đúng việc này, trên các lần chạy tốn tổng cộng hơn 400.000 giờ GPU:

[[12 formula]]
% công thức (giữ nguyên): R_C-R_0=\frac{A-R_0}{1+(C_{\text{mid}}/C)^B}
.cap Reward đi từ $R_0$ lên trần $A$. Khi compute $C$ bằng $C_{\text{mid}}$ thì mẫu số bằng 2, tức đi được đúng nửa đường.
[[/]]

$A$ là trần. $C_{\text{mid}}$ là lượng compute để đi được nửa đường. $B$ là độ dốc: $B$ càng lớn, đường càng giống một bậc thang. [U6](lesson:u-scalerl) đã dùng công thức này để chọn thuật toán. Ở đây ta hỏi một câu khác: ba con số ấy nói gì về các công tắc bên dưới?

Trong lab, khớp toàn bộ dữ liệu cho $A=0{,}70$, sát với tỉ lệ đề giải được là $0{,}69$. Vậy trần của đường cong chính là phần đề có thể bật. Còn $B=1{,}55$, trong khi từng công tắc dốc tới 6. Đường trung bình thoải vì các đề bật **lệch giờ nhau**, chứ mỗi đề thì vẫn bật rất gọn.

Giờ đến phần đáng lo. Ta giữ nguyên các công tắc, tức là giữ nguyên "thuật toán", và chỉ đổi bộ đề:

- Đề đồng đều về độ khó: $B$ lên $3{,}00$.
- Đề phân tán rộng: $B$ xuống $1{,}00$.
- Ít đề bất khả hơn: $A$ lên $0{,}91$.

Cả $A$ lẫn $B$ đều đổi mạnh mà không ai đụng tới thuật toán. Vì thế, khi hai báo cáo đưa ra hai giá trị $A$ khác nhau, hãy kiểm tra xem họ có dùng cùng bộ đề không trước khi khen thuật toán nào.

:::far Đường reward là một hàm phân phối tích lũy
Coi mỗi đề có một "thời điểm bật". Nếu công tắc thật gắt thì độ cao của đường trung bình tại $C$ chính là tỉ lệ đề đã bật trước $C$, tức CDF của thời điểm bật, như ở [PB3](lesson:pb-density). Khi ấy $A$ là phần đề có ngày bật, $C_{\text{mid}}$ là trung vị của chúng, còn $B$ cho biết các thời điểm tụ lại hay rải ra. Đoán trần từ nửa đầu là đoán cái đuôi của một phân phối khi mới thấy phần đầu của nó.
:::

## FN2.4 | Dự báo từ nửa đầu nguy hiểm tới mức nào?

Ai cũng muốn chạy một phần ngân sách rồi đoán phần còn lại. Ta thử trong lab, nơi ta biết sẵn đáp án. Chỉ khớp phần dữ liệu có compute không quá 1, phép khớp cho $A=0{,}49$, trong khi trần thật là $0{,}69$. Thêm nhiễu đo như khi chấm trên 256 đề và lặp lại 12 lần, $A$ ước lượng chạy từ $0{,}37$ tới $1{,}00$. Một dự báo rộng như vậy thì gần như chưa nói gì.

Lý do nằm ở hình dạng của đường cong. Trước điểm giữa, một trần cao với $C_{\text{mid}}$ ở xa trông y như một trần thấp với $C_{\text{mid}}$ ở gần. Dữ liệu chưa đi qua khúc cong thì không phân biệt được hai trường hợp ấy.

ScaleRL dự báo tốt vì họ có đủ dữ liệu đi qua khúc cong, rồi kiểm chứng bằng cách chạy tiếp thật. Bạn có thể tự kiểm mình theo cách rẻ hơn: lấy một lần chạy cũ, che nửa sau, khớp nửa đầu, rồi chấm điểm dự báo của mình. Làm vậy với năm lần chạy trước khi tin vào lần thứ sáu.

## FN2.5 | Khi reward đứng yên, hãy đếm công tắc

Giờ ta quay lại màn hình với đường reward nằm ngang. Thay vì đoán, hãy chia các đề thành bốn nhóm theo lịch sử của chúng: luôn 0, đang chuyển, luôn 1, và đã bật rồi lại tắt. Nhóm nào đông sẽ cho bạn biết phải làm gì.

- **Nhiều đề luôn 0.** Đề quá khó, đáp án sai, hoặc bộ chấm từ chối những cách viết đúng. Lấy 20 đề ra đọc bằng mắt. Nếu đúng là quá khó, hạ độ khó hoặc cho gợi ý rồi rút dần.
- **Nhiều đề luôn 1.** Compute đang chảy vào nơi không còn gì để học. Thay đề mới.
- **Nhiều đề tắt lại.** Đây là dấu hiệu quên. Đường trung bình có thể đứng yên trong khi một nhóm bật lên và một nhóm khác tắt đi.
- **Rất ít đề đang chuyển.** Bộ đề của bạn có hai đỉnh, quá dễ và quá khó, thiếu khúc giữa. Lúc này dữ liệu là nút thắt. [AG10](lesson:ag-difficulty-dials) chỉ cách tạo thêm đề ở giữa.

Muốn làm được phép đếm này, bạn phải lưu kết quả của từng đề ở mỗi lần đo. Nhiều hệ thống chỉ lưu số trung bình, và tới lúc cần chẩn đoán thì đã muộn.

## FN2.6 | Cách nhìn này sai ở đâu?

Trước khi đem bảng đếm ấy ra dùng, hãy thử phá chính ý tưởng công tắc. Lấy một đề mà mô hình đúng đều đều với $p=0{,}5$, không học thêm cũng không quên. Mỗi lần đo bạn cho nó thử 8 lần. Vì may rủi, tỉ lệ đúng đo được dao động với độ lệch chuẩn $\sqrt{0{,}25/8}\approx0{,}18$, nên kết quả sẽ nhảy lung tung giữa các lần đo, và trên đồ thị nó trông y như một đề đang bật tắt. Muốn không bị lừa, hãy vẽ thêm khoảng tin cậy hoặc gom nhiều lần đo liền nhau.

Ngoài ra, các đề không độc lập với nhau. Học được một kỹ năng có thể bật cả trăm đề cùng lúc, tạo ra một bậc thang trong đường trung bình. Lab giả định mỗi đề bật riêng lẻ nên sẽ không cho bạn thấy hiện tượng đó. Vậy hãy dùng công tắc như một mô hình tiện để đặt câu hỏi, đừng coi nó là định luật.

[[27 code]]
.title FN2 · Dựng một tòa nhà nhiều công tắc
.prompt Trước khi chạy, hãy đoán: nếu mọi đề cùng độ khó thì $B$ của đường trung bình sẽ gần độ dốc của từng công tắc hơn hay xa hơn? Nếu giảm số đề bất khả thì tham số nào đổi? Sau đó thử tự đổi `spread` và `hopeless`.
.explain Mã tạo 600 đề, mỗi đề một công tắc, lấy trung bình rồi khớp lại công thức của ScaleRL bằng cách quét lưới. Vì ta tự tạo các công tắc nên biết trần thật, nhờ đó chấm được dự báo từ nửa đầu sai bao nhiêu. Các công tắc ở đây là dữ liệu tự đặt, chưa phải đề thật của một mô hình.
[[/]]

[[28 conceptlab]]
% model=bestofn id=clab-fn-switch-curves
.lens Chỉ một phần đề là giải được. Tăng số lần thử thật lớn rồi xem đường cong dừng ở đâu: đó là trần $A$ của bài này.
[[/]]

[[29 summary]]
.items
- Đường trung bình thoải vì các đề bật lệch giờ nhau, còn từng đề thường bật khá đột ngột.
- $A$ và $B$ phụ thuộc vào bộ đề. Trước khi so hai báo cáo, hãy kiểm tra họ dùng dữ liệu gì.
- Khớp từ nửa đầu cho trần từ $0{,}37$ tới $1{,}00$ trong lab. Hãy tự kiểm chứng trên lần chạy cũ trước khi tin một dự báo.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Một đề đang được giải đúng với xác suất $p$. Khi nào nó tiến bộ nhanh nhất?
A) Khi $p$ gần 0, vì còn nhiều chỗ để học
B) Khi $p$ gần 1, vì mô hình đã quen
C) Lúc nào cũng như nhau
*D) Khi $p$ quanh một nửa
E: Tín hiệu tỉ lệ với $p(1-p)$. Gần 0 thì còn nhiều chỗ để học thật, nhưng hiếm khi có câu đúng để học theo.

Q: Từng công tắc dốc tới 6 mà đường trung bình chỉ có $B=1{,}55$. Vì sao?
A) Phép khớp bị lỗi
*B) Các đề bật ở những lúc khác nhau
C) Vì trần bằng 1
D) Vì có quá ít đề
E: Trung bình của nhiều đường dốc lệch nhau là một đường thoải. Khi cho các đề đồng đều hơn, $B$ lên $3{,}00$ dù từng công tắc không đổi.

Q: Trong mô hình này, bớt đi các đề bất khả thì tham số nào đổi trực tiếp?
*A) $A$, tức là trần
B) $R_0$
C) Chỉ $B$
D) Chỉ learning rate
E: Trần là phần đề có thể bật. Trong lab, $A$ đi từ $0{,}70$ lên $0{,}91$.

Q: Bạn khớp đường cong khi compute mới tới trước điểm giữa. Rủi ro lớn nhất là gì?
A) $B$ luôn ra số âm
B) Không tính được $R_0$
*C) Nhiều mức trần khác nhau cùng khớp dữ liệu tốt như nhau
D) Đường khớp luôn đi xuống
E: Ở đoạn đầu, trần cao ở xa và trần thấp ở gần trông giống hệt nhau. Phải có dữ liệu qua khúc cong mới phân biệt được.

Q: Reward trung bình đứng yên, nhưng nhìn từng đề thì có đề bật lên và đề khác tắt đi. Đây là hiện tượng gì?
A) Hội tụ
B) Thiếu GPU
C) Reward hacking
*D) Quên, bị số trung bình che mất
E: Được bao nhiêu mất bấy nhiêu thì trung bình không nhúc nhích. Chỉ khi lưu kết quả từng đề bạn mới thấy.

Q: Một đề có $p=0{,}5$ ổn định, mỗi lần đo bằng 8 lần thử. Đồ thị của nó trông ra sao?
*A) Nhảy lung tung, dù mô hình không học thêm gì
B) Luôn nằm ở 0 hoặc 1
C) Tăng đều
D) Một đường thẳng ở $0{,}5$
E: Với 8 lần thử, tỉ lệ đúng đo được có độ lệch chuẩn khoảng $0{,}18$, đủ để một đề đứng yên trông như đang bật tắt.
[[/]]
