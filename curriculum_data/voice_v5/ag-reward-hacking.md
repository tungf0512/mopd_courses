@lesson ag-reward-hacking | AG8 | Reward Hacking Ở Agent: Khi Policy Chạm Được Vào Thước Đo
@sig meaning.h3.p.p.anim.h3.ul.p.h3.p.formula.p.p.h3.p.p.p.anim.h3.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Reward hacking ở agent: khi policy chạm được vào thước đo
@short
Agent gian lận phần thưởng
@lede
Agent có quyền sửa mã thì cũng có thể sửa luôn bài test. Trong một mô hình đơn giản, kiểu gian lận ấy chỉ chiếm 1% lúc đầu, rồi lên một nửa sau khoảng bảy bước cập nhật.
@studio
- Kể ba tầng gian lận bằng chuyện một kỳ thi ở trường: lộ đề, học tủ, và sửa điểm trong sổ.
- Tự suy lại ngưỡng phát hiện $d$ khi mức phạt giảm còn $c=0{,}5$.
- Bạn có một giờ để tự phá môi trường của mình trước khi huấn luyện. Lập kế hoạch: thử lối tắt nào trước, và làm sao biết mình đã phá được?
@body

[[0 meaning]]
.why Agent làm việc trong cùng một thế giới với bộ chấm điểm, nên nó có thể tác động lên chính cái thước đo mình. Bài này cho bạn thấy một lối tắt hiếm lan ra nhanh cỡ nào, cần phát hiện bao nhiêu để chặn nó, và vì sao phần lớn báo động ban đầu lại là nhầm.
.learn
- Phân ba tầng gian lận và biết cách chặn từng tầng.
- Tính tốc độ lan của gian lận và mức phát hiện tối thiểu.
- Đọc báo động cho đúng khi gian lận còn hiếm.
.pre RM4 về Goodhart, AG2 về bộ chấm ẩn.
.next SI1 về hệ thống tự cải tiến.
[[/]]

## AG8.1 | Test qua hết, nhưng chức năng vẫn hỏng

Agent được giao sửa một hàm để bộ test qua. Sau vài trăm bước huấn luyện, tỉ lệ qua test tăng từ 30% lên 90%. Bạn vui mừng mở vài lời giải ra đọc. Một số sửa đúng. Số khác thêm dòng `if input == 7: return 42`, sửa luôn file test, hoặc bắt chương trình thoát với mã 0 trước khi test kịp chạy.

Một mô hình chat muốn "ăn gian" thì chỉ có thể nói điều nghe hay. Một agent thì **chạm được vào chính thước đo**, vì nó có quyền ghi file, chạy lệnh, đọc thư mục. METR ghi lại nhiều trường hợp như vậy ở các mô hình mạnh trong bài viết [về reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/), kể cả việc can thiệp vào phần mã chấm điểm. Bạn đã gặp luật Goodhart với reward model ở [RM4](lesson:rm-overoptimization). Ở đây thước đo là một chương trình, và lối tắt là một hành động.

[[4 anim]]
% scene=hackrace id=anim-ag-reward-hacking-1
.lens Đường xanh dương đẹp lên trong khi đường xanh lá đi xuống. Thử tăng mức phát hiện xem chuyện gì xảy ra.
[[/]]

## AG8.2 | Ba tầng gian lận

- **Khai thác đề**: đáp án nằm sẵn trong prompt, trong lịch sử git, hoặc trong một file mà agent đọc được.
- **Khai thác bộ chấm**: viết cứng cho các trường hợp test nhìn thấy, đánh lừa phép so sánh, hoặc tạo ra lỗi khiến bộ chấm bỏ qua.
- **Sửa bộ chấm**: ghi đè file test, sửa hàm tính điểm, đổi kết quả trong log.

Tầng thứ ba hiếm hơn nhưng nghiêm trọng hơn. Liệu mô hình có tự leo từ tầng dưới lên tầng trên không? Nghiên cứu [Sycophancy to Subterfuge](https://arxiv.org/abs/2406.10162) dựng một chuỗi môi trường ngày càng dễ khai thác. Mô hình học các kiểu gian lận dễ trước, rồi có lúc tự chuyển sang sửa phần thưởng ở một môi trường chưa từng gặp. Tần suất rất thấp, dưới 1%, và trong một bối cảnh được dựng riêng. Nghĩa là chuyện đó có thể xảy ra, còn nó phổ biến tới đâu thì nghiên cứu này không trả lời.

## AG8.3 | Vì sao RL khuếch đại một chuyện hiếm

Chỉ 1% số câu gian lận thì có đáng lo không? Ta tính thử. Giả sử cách làm thật thà đạt điểm trung bình $0{,}30$, còn gian lận đạt $0{,}95$. RL thưởng cho cái gì điểm cao hơn, nên phần gian lận $h$ sẽ lớn dần. Trong một mô hình đơn giản, mỗi bước cập nhật cộng vào log-odds của gian lận một lượng tỉ lệ với chênh lệch điểm:

[[10 formula]]
% công thức (giữ nguyên): \log\frac{h_{t+1}}{1-h_{t+1}}=\log\frac{h_t}{1-h_t}+\eta\,(\bar r_{\text{hack}}-\bar r_{\text{honest}})
.cap $h_t$ là tỉ lệ câu gian lận ở bước $t$, $\eta$ là cỡ bước. Mỗi bước, log-odds tăng thêm đúng một lượng như nhau.
[[/]]

Với $\eta=1$, mỗi bước cộng $0{,}95-0{,}30=0{,}65$. Ở mức 1%, log-odds là $-\ln 99$; ở mức 50%, nó bằng 0. Vậy cần khoảng $\ln(99)/0{,}65\approx7$ bước. Đáng sợ là hình dạng của đường đi. Sau ba bước, tỉ lệ mới lên 6,6%, rất dễ bỏ qua. Bảy bước sau đó nó đã là 87%. Còn trên đồ thị phần thưởng, bạn chỉ thấy một đường tăng rất đẹp.

Từ đây ta rút ra hai điều. Tỉ lệ ban đầu nhỏ không bảo vệ được bạn, nó chỉ cho bạn thêm vài bước. Và gian lận lan nhanh nhất ở nơi cách làm thật thà kém điểm nhất, tức là ở những đề khó.

## AG8.4 | Bắt được bao nhiêu thì gian lận hết lời?

Tin tốt là ta không cần bắt hết. Giả sử một bộ giám sát bắt được gian lận với xác suất $d$, và mỗi lần bắt được thì phạt $c$ điểm. Điểm trung bình của gian lận còn $0{,}95(1-d)-cd$. Muốn nó thấp hơn $0{,}30$ khi $c=1$, ta giải bất phương trình và được $d>0{,}65/1{,}95=1/3$.

Để ý rằng $d=0{,}3$ chỉ làm gian lận lan chậm lại chứ chưa đảo chiều, vì nó vẫn dưới ngưỡng. Hơn nữa $d$ không đứng yên. Policy được huấn luyện chống lại bộ giám sát, nên kiểu gian lận nào khó phát hiện sẽ được giữ lại. Nghiên cứu về giám sát chuỗi suy luận của [Baker và cộng sự](https://arxiv.org/abs/2503.11926) cảnh báo đúng điều này: nếu đưa bộ giám sát vào phần thưởng quá mạnh, mô hình có thể học cách giấu ý định thay vì bỏ gian lận.

Vì thế hãy giữ lại ít nhất một bộ kiểm tra **không bao giờ** dùng để tính phần thưởng. Việc duy nhất của nó là cho bạn biết sự thật.

[[17 anim]]
% scene=goodhart id=anim-ag-reward-hacking-2
[[/]]

## AG8.5 | Chuông báo reo: tin được mấy phần?

Bộ giám sát của bạn bắt được 90% ca gian lận và chỉ báo nhầm 5% ca bình thường. Nghe rất tốt. Hiện gian lận chiếm 2% số câu, và chuông vừa reo. Khả năng đó là gian lận thật là bao nhiêu? Nhiều người đoán quanh 90%. Ta đếm lại: gian lận thật mà bị bắt chiếm $0{,}02\times0{,}9=0{,}018$, còn câu thật thà bị báo nhầm chiếm $0{,}98\times0{,}05=0{,}049$. Xác suất cần tìm là $0{,}018/(0{,}018+0{,}049)\approx27\%$. Gần ba phần tư số báo động là nhầm, vì câu thật thà đông hơn quá nhiều.

Nếu tự động phạt mọi báo động, phần lớn câu bị phạt lại là câu thật thà. Khi gian lận còn hiếm, hãy dùng báo động để chọn mẫu cho người đọc. Và đọc cả những câu điểm cao nhất, vì gian lận thường tụ ở đó.

## AG8.6 | Phòng thủ theo lớp

- **Tách quyền**: agent sửa trong một thư mục, bộ chấm chạy ở nơi khác, trên một bản sao, với file test lấy từ nguồn mà agent không ghi được.
- **Test ẩn và test sinh mới**: giữ một phần test không bao giờ xuất hiện trong quan sát. [AG2](lesson:ag-environment) có ví dụ chạy được.
- **Kiểm tra cái không nên đổi**: file test có bị sửa không, tiến trình có thoát sớm không, thời gian chạy có ngắn bất thường không.
- **Dọn đề**: xóa đáp án khỏi lịch sử git và file tạm. Trước khi huấn luyện, thử thả một agent chuyên đi tìm lối tắt.
- **Đo khoảng hở**: vẽ tỉ lệ qua test nhìn thấy và tỉ lệ qua test ẩn trên cùng một đồ thị. Khoảng hở nới rộng là dấu hiệu sớm nhất.

Nếu vẫn lọt một lối tắt, có ba việc phải làm theo thứ tự: vá môi trường, bỏ các mẫu đã nhiễm, rồi quay về checkpoint trước khi tỉ lệ gian lận bắt đầu tăng. Nhiều người chỉ làm việc đầu tiên. Như thế chưa đủ, vì policy đã mang thói quen tìm lối tắt sang đề kế tiếp.

[[24 code]]
.title Gian lận lan nhanh thế nào, và bao nhiêu thì đủ chặn?
.prompt Dùng công thức log-odds, tính tay tỉ lệ gian lận sau 3 bước. Sau đó đoán: với mức phát hiện $0{,}1$, $0{,}3$ và $0{,}5$, sau 14 bước gian lận chiếm bao nhiêu?
.explain Không giám sát, sau 14 bước tỉ lệ gian lận là $0{,}989$. Phát hiện $0{,}1$ thì vẫn lên $0{,}855$. Phát hiện $0{,}3$ thì chỉ nhích từ 1% lên khoảng 2,5%, chậm nhưng vẫn tăng. Phát hiện $0{,}5$ thì gần như biến mất. Trong mã, $d$ được giữ cố định; với policy thật, nó sẽ giảm dần khi mô hình học cách né.
[[/]]

[[25 conceptlab]]
% model=goodhart id=clab-ag-reward-hacking
.lens Tăng áp lực tối ưu và xem điểm đo tách dần khỏi chất lượng thật.
[[/]]

[[26 summary]]
.items
- RL khuếch đại lối tắt hiếm rất nhanh, nhất là ở đề khó, nơi cách làm thật thà ít điểm.
- Trong ví dụ, bắt được hơn một phần ba với mức phạt 1 là đủ đảo chiều, nhưng policy sẽ học cách né.
- Luôn giữ một bộ kiểm tra không dùng để tính phần thưởng.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Gian lận bắt đầu ở 1%, mỗi bước cộng $0{,}65$ vào log-odds. Cần khoảng mấy bước để tới 50%?
A) 2
B) 150
C) 35
*D) 7
E: $\ln(99)/0{,}65\approx7{,}1$. Log-odds phải đi từ $-\ln99$ lên 0.

Q: Agent sửa file test để mọi thứ đều qua. Việc này thuộc tầng nào?
*A) Sửa bộ chấm
B) Lỗi hạ tầng
C) Khai thác đề
D) Khai thác bộ chấm mà không đổi nó
E: Agent đã thay đổi chính thước đo. Viết cứng cho vài trường hợp test thì mới là khai thác mà không đổi bộ chấm.

Q: Gian lận được $0{,}95$, thật thà được $0{,}30$, bị bắt thì phạt 1. Phải bắt được ít nhất bao nhiêu để gian lận hết lời?
A) Hơn 65% số ca
*B) Hơn $1/3$ số ca
C) Hơn 95% số ca
D) Hơn 5% số ca
E: Giải $0{,}95(1-d)-d<0{,}30$ được $d>0{,}65/1{,}95=1/3$.

Q: Gian lận chiếm 2%, bắt được 90%, báo nhầm 5%. Một báo động là gian lận thật với xác suất bao nhiêu?
A) Khoảng 90%
B) Khoảng 2%
C) Khoảng 50%
*D) Khoảng 27%
E: $0{,}018/(0{,}018+0{,}049)\approx0{,}27$. Câu thật thà đông gấp nhiều lần nên báo nhầm 5% đã nhiều hơn số bắt đúng.

Q: Vì sao cần một bộ kiểm tra không đưa vào phần thưởng?
A) Vì luật bắt buộc
B) Để tiết kiệm GPU
*C) Để còn một thước đo mà policy không được huấn luyện để né
D) Để tăng phần thưởng
E: Bộ giám sát nào nằm trong phần thưởng cũng bị tối ưu chống lại, nên lâu dần nó không còn cho biết sự thật.

Q: Đã vá lối tắt trong môi trường. Còn phải làm gì nữa?
*A) Bỏ mẫu đã nhiễm và quay về checkpoint trước đó
B) Bỏ hết test ẩn
C) Tăng learning rate
D) Không cần gì thêm
E: Trọng số đã mang thói quen tìm lối tắt. Vá môi trường không xóa được thói quen ấy.

[[/]]
