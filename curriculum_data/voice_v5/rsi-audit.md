@lesson rsi-audit | SI7 | Sản Phẩm Tốt Hơn Hay Người Cải Tiến Giỏi Hơn? Thước Đo & Cổng An Toàn
@sig meaning.h3.p.p.anim.h3.p.ul.formula.p.p.h3.p.ul.p.h3.p.p.h3.p.formula.p.p.anim.h3.p.ul.h3.p.code.conceptlab.summary.reflist.quiz
@title
Sản phẩm tốt hơn hay người cải tiến giỏi hơn?
@short
Kiểm tra tuyên bố RSI
@lede
Sản phẩm tăng 28 điểm. Nhưng nếu giữ nguyên điểm xuất phát và chỉ đổi người cải tiến, mức hơn chỉ còn 1 điểm. Cùng một thí nghiệm, sao lại ra hai con số khác nhau đến vậy?
@studio
- Hai huấn luyện viên dẫn hai đội bóng khác nhau, đội nào thắng thì khen huấn luyện viên ấy. Dùng câu chuyện này để giải thích vì sao phải so từ cùng điểm xuất phát.
- Từ năm lần chạy trong code, tính sai số chuẩn của hiệu hai trung bình. Cần bao nhiêu lần chạy thì mới thấy rõ được một chênh lệch 1 điểm?
- Bạn sắp chạy một vòng tự cải tiến. Hãy viết ra ba ngưỡng dừng ngay từ bây giờ, trước khi có kết quả nào.
@body

[[0 meaning]]
.why Cả chương này xoay quanh một tuyên bố: hệ thống ngày càng giỏi tự cải tiến. Bài cuối cho bạn cách kiểm tra câu ấy bằng thí nghiệm, và cách đặt cổng để vòng lặp không chạy trước cả khi ta kịp hiểu nó.
.learn
- Đọc bảng bốn ô: người cải tiến nào, bắt đầu từ bản nào.
- Giải thích vì sao phải chạy lại cả vòng nhiều lần.
- Đổi một time horizon ở mức 50% sang mức tin cậy cao hơn.
.pre SI1 về hai loại tuyên bố, SI5 về tiến bộ giả do chọn bản may nhất, ST2 về kiểm định, CS1 về ablation bốn ô.
.next N4 mở sang nhánh diffusion. SY2 trở lại chuyện đánh giá sau khi đã lựa chọn.
[[/]]

## SI7.1 | Tăng 28 điểm, nhưng ai giỏi lên?

Một hệ tự cải tiến bắt đầu ở 20 điểm. Sau vòng một nó được 35. Ở vòng hai, bản mới tự sửa mình và đạt 48. Báo cáo viết: "hệ thống ngày càng giỏi cải tiến chính nó".

Câu ấy chưa có cơ sở. Vòng hai **bắt đầu từ chỗ cao hơn**, nên một người cải tiến hết sức bình thường cũng có thể đưa nó lên 48. Muốn biết người cải tiến có giỏi lên không, ta phải đổi người cải tiến và giữ nguyên mọi thứ khác.

[[4 anim]]
% scene=samestart id=anim-rsi-audit-1
.lens Cùng một bảng số mà trả lời được hai câu hỏi. Thử chỉ ra bạn cần so hai ô nào cho mỗi câu.
[[/]]

## SI7.2 | Bốn ô, hai câu hỏi

Muốn đổi một thứ mà giữ nguyên thứ kia, ta cần đủ mọi cách ghép. Có hai người cải tiến (cũ, mới) và hai điểm xuất phát (bản 0 đạt 20 điểm, bản 1 đạt 35 điểm). Ghép lại được bốn ô. Ta chạy mỗi ô năm lần, cùng một ngân sách, và ghi điểm cuối:

- Người cải tiến cũ, bắt đầu từ bản 0: trung bình 35.
- Người cải tiến mới, bắt đầu từ bản 0: trung bình 36.
- Người cải tiến cũ, bắt đầu từ bản 1: trung bình 47.
- Người cải tiến mới, bắt đầu từ bản 1: trung bình 48.

[[8 formula]]
% công thức (giữ nguyên): \underbrace{48-20}_{\text{sản phẩm: }+28}\qquad\text{khác với}\qquad\underbrace{36-35}_{\text{người cải tiến: }+1}
.cap Bên trái so bản cuối với bản đầu. Bên phải so hai người cải tiến khi cùng bắt đầu từ bản 0.
[[/]]

Trong 28 điểm tăng, chỉ có 1 điểm quy được cho việc người cải tiến giỏi hơn. Mà 1 điểm ấy cũng chưa chắc có thật. Trong mỗi ô, điểm của năm lần chạy có phương sai $2{,}5$, nên trung bình của ô có phương sai $2{,}5/5=0{,}5$. Lấy hiệu hai ô độc lập thì phương sai cộng lại, $0{,}5+0{,}5=1$, và sai số chuẩn của hiệu cũng đúng bằng 1. Hệ thống có ích, điều đó rõ ràng. Còn "đệ quy" thì chưa có bằng chứng.

Phép so này gọi là **cùng điểm xuất phát, cùng ngân sách**. Khi ai đó tuyên bố quy trình cải tiến đã tốt lên, đây là phép thử trực tiếp nhất.

:::far Hai ô còn lại dùng để làm gì?
Bảng này là thiết kế $2\times2$ ở [CS1](lesson:cs-ablation-design), với hai công tắc là người cải tiến và điểm xuất phát. Xuất phát từ bản 1, người mới cũng hơn đúng $48-47=1$ điểm, nên phần tương tác là $48-47-36+35=0$: người mới hơn chừng ấy ở cả hai chỗ. Nếu họ chỉ giỏi khi được giao một bản đã tốt, tương tác sẽ khác 0, và so ở một điểm xuất phát thôi thì bạn không thấy được chuyện đó.
:::

## SI7.3 | Có mấy ai làm phép thử này?

Phép thử đơn giản như vậy, hẳn bài báo nào cũng làm? Một nghiên cứu cuối năm 2026, [Auditing the Product, Not the Recursion](https://arxiv.org/abs/2610.27610), đã đọc toàn văn 114 bài, trong đó 90 bài tự gọi hệ của mình là RSI. Họ thấy:

- 60% có đánh giá trên nhiệm vụ không dùng để chọn thay đổi.
- 22% chạy lại toàn bộ vòng lặp từ hai lần trở lên và có kiểm tra độc lập.
- Trong 26 bài tuyên bố quy trình cải tiến đã tốt lên, chỉ 4 bài so người cải tiến trước và sau từ cùng điểm xuất phát với cùng ngân sách.

Các bài còn lại không vì thế mà sai. Chỉ là bằng chứng của họ chưa khớp với loại tuyên bố họ đưa ra. Khi đọc một bài về RSI, bạn hãy đi tìm bốn ô ở trên trước khi đọc phần kết luận.

## SI7.4 | Vì sao phải chạy lại cả vòng?

Có người sẽ nói: tôi đã đo bản cuối trên một nghìn bài kiểm tra, sai số rất nhỏ, cần gì chạy lại nữa. Một nghìn bài ấy chỉ cho biết **bản cuối đó** tốt cỡ nào. Vòng tự cải tiến là một chuỗi quyết định ngẫu nhiên. Một thay đổi may mắn ở bước hai có thể kéo theo mọi thứ về sau, và nếu chạy lại từ đầu, may mắn ấy có thể không đến.

Nên đơn vị độc lập ở đây là **một lần chạy cả vòng**. [VR6](lesson:vr-evaluation) có câu tương tự cho benchmark: 100 câu trả lời cho một đề vẫn chỉ là một đề. Giả sử người cải tiến mới và cũ thật ra ngang nhau, mỗi lần chạy bên nào thắng cũng như tung đồng xu. Bản mới vẫn thắng cả ba lần với xác suất $0{,}5^3=12{,}5\%$. Thắng cả năm lần thì còn khoảng 3%.

Chạy đủ vòng như vậy rất tốn. Cách làm thực tế là thu nhỏ bài toán tới mức chạy được nhiều lần, chọn ra cấu hình tốt nhất, rồi mới mở rộng.

## SI7.5 | Đo năng lực bằng thời gian

So sánh đã công bằng, số lần chạy đã đủ, vẫn còn rắc rối với chính cái thước. Agent mạnh lên thì benchmark cũ bão hòa, và chênh nhau vài phần trăm không còn nói lên điều gì. METR đề xuất một thước khác, gọi là [time horizon](https://arxiv.org/abs/2503.14499): agent hoàn thành được công việc dài cỡ nào với xác suất 50%? Độ dài công việc tính bằng thời gian một chuyên gia cần để làm nó. Họ khớp dữ liệu bằng một đường logistic theo log của thời gian $t$:

[[20 formula]]
% công thức (giữ nguyên): P(\text{xong})=\sigma\big(\alpha-b\log_2 t\big)
.cap Việc càng dài thì xác suất làm xong càng thấp. $b$ cho biết nó giảm nhanh cỡ nào mỗi khi công việc dài gấp đôi.
[[/]]

Thử với số tự đặt: mốc 50% là 60 phút, độ dốc $b=0{,}6$. Ở mốc 50%, biểu thức trong ngoặc (log-odds, tức log của tỉ số giữa xong và không xong) bằng 0. Muốn làm xong với xác suất 80%, tức tỉ số $0{,}8/0{,}2=4$, log-odds phải lên $\ln4\approx1{,}386$. Mỗi lần chia đôi thời gian chỉ mua được $0{,}6$, nên phải chia đôi $1{,}386/0{,}6\approx2{,}31$ lần. Công việc chỉ còn được dài khoảng 12 phút. Muốn 95% thì còn 2 phút.

:::slow Chia đôi 2,31 lần là chia thế nào?
Đi từng nấc một. Việc 60 phút: xác suất xong 50%. Chia đôi còn 30 phút, log-odds là $0{,}6$, xác suất lên khoảng 65%. Chia đôi nữa còn 15 phút, log-odds $1{,}2$, xác suất khoảng 77%.

Còn thiếu một chút nữa mới tới 80%, nên phải rút ngắn thêm chừng một phần năm: từ 15 xuống 12 phút. Hai lần chia đôi cộng một lần rút nhẹ, đó là 2,31.
:::

Vậy "làm được việc một giờ" ở mốc 50% còn cách rất xa "giao được cho nó việc một giờ". Khi trích con số này, nhớ ghi kèm mức xác suất.

Báo cáo năm 2025 thấy mốc 50% nhân đôi khoảng mỗi bảy tháng. Nếu xu hướng ấy giữ nguyên, tăng gấp mười cần $\log_2 10\approx3{,}3$ lần nhân đôi, khoảng 23 tháng. Chữ "nếu" ở đây rất nặng, và chính các tác giả cũng bàn kỹ về giới hạn của phép ngoại suy.

[[23 anim]]
% scene=ci id=anim-rsi-audit-2
[[/]]

## SI7.6 | Cổng an toàn cho từng vòng

Đo xong chỉ biết chuyện gì **đã** xảy ra. Có cho vòng kế tiếp chạy hay không lại là việc của cổng. Một cổng tốt có sáu bộ phận:

- **Người chấm đứng riêng**: bộ đánh giá, dữ liệu giữ riêng và công tắc dừng nằm ngoài vùng hệ thống sửa được. [SI1](lesson:rsi-foundations) đã tính cái giá của một cổng bị rò.
- **Bước nhỏ**: mỗi vòng chỉ được đổi một phần, với diff đủ ngắn để người đọc hết.
- **Kiểm tra hồi quy**: hỏi xem kỹ năng cũ và hành vi an toàn có giữ nguyên không, thay vì chỉ hỏi điểm mới có tăng không.
- **Quay lui được**: phiên bản nào cũng nạp lại được, kèm dữ liệu và cấu hình đã tạo ra nó.
- **Ngưỡng dừng viết trước**: ghi ra điều gì sẽ khiến bạn dừng, trước khi chạy. Đặt ngưỡng sau khi thấy kết quả thì ngưỡng lúc nào cũng vừa đủ để qua.
- **Người có quyền nói không**, và có đủ thời gian để đọc trước khi vòng sau bắt đầu.

## SI7.7 | Viết một kết luận trung thực

Bây giờ bạn quay lại câu "hệ thống ngày càng giỏi cải tiến chính nó" và viết lại nó cho đúng. Nên tách thành bốn câu: sản phẩm có tốt hơn trên bài chưa dùng không, lợi ích có cộng dồn qua các vòng không, chạy lại có ra kết quả tương tự không, và người cải tiến có giỏi hơn không. Mỗi câu cần một loại bằng chứng riêng.

Trả lời được hai câu rồi ghi "chưa kiểm tra" cho hai câu còn lại vẫn đáng quý, vì người đọc biết chính xác mình có thể tin phần nào.

[[29 code]]
.title SI7 · Bảng bốn ô và time horizon
.prompt Từ bảng bốn ô, hãy tính tay mức tăng của sản phẩm, lợi ích của người cải tiến và sai số chuẩn của lợi ích ấy. Sau đó gọi `horizon(0.8, slope=1.2)`, tức độ dốc gấp đôi, và đoán trước mốc 80% dài ra hay ngắn lại.
.explain Điểm trong bảng, mốc 60 phút và độ dốc 0,6 đều là số tự đặt để bạn luyện cách so sánh. Chỉ nhịp nhân đôi bảy tháng lấy từ báo cáo của METR.
[[/]]

[[30 conceptlab]]
% model=evidence id=clab-rsi-audit
.lens Mỗi tuyên bố cần một phép so riêng. Đổi thiết kế thí nghiệm rồi xem kết luận nào còn đứng vững.
[[/]]

[[31 summary]]
.items
- Muốn nói người cải tiến giỏi hơn, phải so từ cùng điểm xuất phát với cùng ngân sách.
- Đơn vị độc lập là một lần chạy cả vòng. Thắng cả ba lần vẫn có thể chỉ là may, với xác suất 12,5%.
- Time horizon 60 phút ở mức 50% có thể chỉ còn 12 phút ở mức 80%, nên luôn ghi kèm mức xác suất.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[33 quiz]]
.qs
Q: Cùng bắt đầu từ bản 0, người cải tiến mới đạt 36, người cũ đạt 35. Lợi ích của người cải tiến mới là bao nhiêu?
*A) $+1$
B) $+15$
C) $+28$
D) $+13$
E: Ở phép so này chỉ người cải tiến thay đổi, mọi thứ khác giữ nguyên, nên hiệu $36-35$ quy được cho họ.

Q: Điểm tăng từ 20 lên 48 cho phép kết luận điều gì?
A) Hệ thống sắp bùng nổ
B) Kết quả lặp lại được
*C) Sản phẩm tốt hơn trên bài đo đó
D) Người cải tiến giỏi hơn 28 điểm
E: Vòng sau bắt đầu từ chỗ cao hơn, nên 28 điểm trộn lẫn điểm xuất phát với tài của người cải tiến.

Q: Nếu hai người cải tiến thật ra ngang nhau, xác suất bản mới thắng cả ba lần chạy là bao nhiêu?
A) 50%
*B) 12,5%
C) 0%
D) 3%
E: Mỗi lần như tung đồng xu: $0{,}5^3=0{,}125$. Phải thắng cả năm lần thì xác suất mới xuống khoảng 3%.

Q: Trong 26 bài tuyên bố quy trình cải tiến đã tốt lên, bao nhiêu bài so từ cùng điểm xuất phát với cùng ngân sách?
A) 13
B) 20
C) 26
*D) 4
E: Theo cuộc kiểm tra cuối năm 2026. Phần lớn chỉ đưa ra bằng chứng rằng sản phẩm tốt hơn.

Q: Mốc 50% là 60 phút, độ dốc 0,6 theo $\log_2$ của thời gian. Mốc 80% dài khoảng bao nhiêu?
A) 48 phút
B) 30 phút
*C) 12 phút
D) 60 phút
E: Log-odds của 0,8 là $1{,}386$, chia cho $0{,}6$ được $2{,}31$ lần chia đôi, nên còn $60/2^{2{,}31}\approx12$ phút.

Q: Vì sao nên viết ngưỡng dừng trước khi chạy?
A) Để khỏi cần dữ liệu giữ riêng
B) Để vòng lặp chạy nhanh hơn
C) Vì ngưỡng dừng nằm trong hàm loss
*D) Vì thấy kết quả rồi ta dễ nới ngưỡng cho vừa
E: Người đã bỏ nhiều công sức luôn tìm được lý do để đi tiếp. Viết trước là cách chống lại sự tự thuyết phục ấy.
[[/]]
