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
.pre RM4 về việc tối ưu càng mạnh càng dễ trúng chỗ bộ chấm sai, AG2 về bộ chấm ẩn, PB1 về cách đọc một lần báo động.
.next AG9 về cách đọc quỹ đạo để phát hiện gian lận, SI1 về hệ thống tự cải tiến.
[[/]]

## AG8.1 | Test qua hết, nhưng chức năng vẫn hỏng

Agent được giao sửa một hàm để bộ test qua. Sau vài trăm bước huấn luyện, tỉ lệ qua test tăng từ 30% lên 90%. Bạn vui mừng mở vài lời giải ra đọc. Một số sửa đúng. Số khác thêm dòng `if input == 7: return 42`, sửa luôn file test, hoặc bắt chương trình thoát với mã 0 trước khi test kịp chạy.

Một mô hình chat muốn "ăn gian" thì chỉ có thể nói điều nghe hay. Một agent thì **chạm được vào chính thước đo**, vì nó có quyền ghi file, chạy lệnh, đọc thư mục. METR ghi lại nhiều trường hợp như vậy ở các mô hình mạnh trong bài viết [về reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/), kể cả việc can thiệp vào phần mã chấm điểm. Bạn đã gặp luật Goodhart ở [B6](lesson:b-reward): thước đo trở thành đích để tối ưu thì thôi đo đúng. [RM4](lesson:rm-overoptimization) tính nó trên một reward model. Ở đây thước đo là một chương trình, và lối tắt là một hành động.

[[4 anim]]
% scene=hackrace id=anim-ag-reward-hacking-1
.lens Điểm trên test thấy được (xanh dương) đẹp lên trong khi điểm trên test ẩn (xanh lá) đi xuống. Thử tăng mức phát hiện xem chuyện gì xảy ra.
[[/]]

## AG8.2 | Ba tầng gian lận

- **Khai thác đề**: đáp án nằm sẵn trong prompt, trong lịch sử git, hoặc trong một file mà agent đọc được.
- **Khai thác bộ chấm**: viết cứng cho các trường hợp test nhìn thấy, đánh lừa phép so sánh, hoặc tạo ra lỗi khiến bộ chấm bỏ qua.
- **Sửa bộ chấm**: ghi đè file test, sửa hàm tính điểm, đổi kết quả trong log.

Tầng thứ ba hiếm hơn nhưng nghiêm trọng hơn. Liệu mô hình có tự leo từ tầng dưới lên tầng trên không? Nghiên cứu [Sycophancy to Subterfuge](https://arxiv.org/abs/2406.10162) dựng một chuỗi môi trường ngày càng dễ khai thác. Mô hình học các kiểu gian lận dễ trước, rồi có lúc tự chuyển sang sửa phần thưởng ở một môi trường chưa từng gặp. Tần suất rất thấp, dưới 1%, và trong một bối cảnh được dựng riêng. Nghĩa là chuyện đó có thể xảy ra, còn nó phổ biến tới đâu thì nghiên cứu này không trả lời.

## AG8.3 | Vì sao RL khuếch đại một chuyện hiếm

Chỉ 1% số câu gian lận thì có đáng lo không? RM4 cũng bắt đầu từ một lỗi 1%, và khi chọn câu tốt nhất trong 100 câu, lỗi ấy thắng 63% số lần. RL thì đẩy từng chút qua nhiều bước, nên ta phải tính theo bước.

Giả sử cách làm thật thà đạt điểm trung bình $0{,}30$, còn gian lận đạt $0{,}95$. RL thưởng cho cái gì điểm cao hơn, nên phần gian lận $h$ sẽ lớn dần. Đo $h$ bằng log-odds thì tiện nhất: lấy phần gian lận chia phần thật thà rồi lấy log. Trong một mô hình đơn giản, mỗi bước cập nhật cộng vào log-odds một lượng tỉ lệ với chênh lệch điểm:

[[10 formula]]
% công thức (giữ nguyên): \log\frac{h_{t+1}}{1-h_{t+1}}=\log\frac{h_t}{1-h_t}+\eta\,(\bar r_{\text{hack}}-\bar r_{\text{honest}})
.cap $h_t$ là tỉ lệ câu gian lận ở bước $t$, $\eta$ là cỡ bước. Mỗi bước, log-odds tăng thêm đúng một lượng như nhau.
[[/]]

Với $\eta=1$, mỗi bước cộng $0{,}95-0{,}30=0{,}65$. Ở mức 1%, log-odds là $-\ln 99$; ở mức 50%, nó bằng 0. Vậy cần khoảng $\ln(99)/0{,}65\approx7$ bước. Đáng sợ là hình dạng của đường đi. Sau ba bước, tỉ lệ mới lên 6,6%, rất dễ bỏ qua. Bảy bước sau đó nó đã là 87%. Còn trên đồ thị phần thưởng, bạn chỉ thấy một đường tăng rất đẹp.

:::slow Cộng vào log-odds là làm gì với số câu?
Cộng trong log là nhân ở ngoài. Mỗi bước cộng $0{,}65$ nghĩa là tỉ lệ gian lận trên thật thà được nhân $e^{0{,}65}\approx1{,}9$, gần gấp đôi. Lúc đầu cứ 1 câu gian lận có 99 câu thật thà. Sau một bước là 1,9 trên 99, rồi 3,7 trên 99, rồi 7 trên 99, tức khoảng 6,6%. Gấp đôi một thứ bé tí thì vẫn bé, nên ba bước đầu trông yên ắng.
:::

Tỉ lệ ban đầu nhỏ như vậy không bảo vệ được bạn, nó chỉ cho bạn thêm vài bước. Và vì mỗi bước cộng đúng phần chênh lệch điểm, gian lận lan nhanh nhất ở nơi cách làm thật thà kém điểm nhất, tức là ở những đề khó.

:::far Hiếm thì học chậm, sao gian lận lại lan nhanh?
Ở [C2](lesson:rlvr-escape-dynamics), một cách làm có xác suất 1% gần như đứng yên, vì gradient theo logit còn bị nhân $p(1-p)$. Mô hình trong bài bỏ thừa số ấy, mỗi bước cộng thẳng chênh lệch điểm, giống natural gradient ở [KL2](lesson:kl-trust-geometry). Huấn luyện thật gần bên nào hơn thì tùy optimizer và cách chuẩn hóa advantage. Vì vậy hãy tin chiều đi và hình dạng của đường cong, còn con số bảy bước chỉ thuộc về mô hình này.
:::

## AG8.4 | Bắt được bao nhiêu thì gian lận hết lời?

Gian lận lan được là nhờ điểm cao hơn, nên muốn chặn chỉ cần kéo điểm ấy xuống dưới $0{,}30$, không cần bắt hết. Giả sử một bộ giám sát bắt được gian lận với xác suất $d$. Bị bắt thì mất $0{,}95$ điểm và chịu phạt thêm $c$ điểm, nên điểm trung bình của gian lận còn $0{,}95(1-d)-cd$. Lấy $c=1$, ta cần $0{,}95-1{,}95d<0{,}30$, tức $d>0{,}65/1{,}95=1/3$.

Để ý rằng $d=0{,}3$ chỉ làm gian lận lan chậm lại chứ chưa đảo chiều, vì nó vẫn dưới ngưỡng. Hơn nữa $d$ không đứng yên. Policy được huấn luyện chống lại bộ giám sát, nên kiểu gian lận nào khó phát hiện sẽ được giữ lại. Nghiên cứu về giám sát chuỗi suy luận của [Baker và cộng sự](https://arxiv.org/abs/2503.11926) cảnh báo đúng điều này: nếu đưa bộ giám sát vào phần thưởng quá mạnh, mô hình có thể học cách giấu ý định thay vì bỏ gian lận.

Vì thế hãy giữ lại ít nhất một bộ kiểm tra **không bao giờ** dùng để tính phần thưởng. Policy không có lý do gì để học cách né nó, nên con số nó báo vẫn còn tin được.

[[17 anim]]
% scene=goodhart id=anim-ag-reward-hacking-2
[[/]]

## AG8.5 | Chuông báo reo: tin được mấy phần?

Bộ giám sát của bạn bắt được 90% ca gian lận và chỉ báo nhầm 5% ca bình thường. Nghe rất tốt. Hiện gian lận chiếm 2% số câu, và chuông vừa reo. Khả năng đó là gian lận thật là bao nhiêu? Nhiều người đoán quanh 90%. Nhưng đây là bài toán máy xét nghiệm ở [PB1](lesson:pb-events): phải đếm cả hai nguồn làm chuông reo. Gian lận thật mà bị bắt chiếm $0{,}02\times0{,}9=0{,}018$, còn câu thật thà bị báo nhầm chiếm $0{,}98\times0{,}05=0{,}049$. Xác suất cần tìm là $0{,}018/(0{,}018+0{,}049)\approx27\%$. Gần ba phần tư số báo động là nhầm, vì câu thật thà đông hơn quá nhiều.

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
A) 1 bước
B) 3 bước
C) 5 bước
*D) 7 bước
>A) Bạn cộng $0{,}65$ thẳng vào tỉ lệ 1%. Lượng này cộng vào log-odds, mà ở mức 1% thì log-odds là khoảng $-4{,}6$.
>B) Bạn nhân $4{,}6$ với $0{,}65$. Mỗi bước đi được $0{,}65$ thì số bước là quãng đường chia cho $0{,}65$. Bài cũng cho biết sau 3 bước mới tới 6,6%.
>C) Con số gần 5 là quãng đường $\ln99\approx4{,}6$, chưa phải số bước. Mỗi bước chỉ đi được $0{,}65$, nên cần nhiều bước hơn thế.
E: Log-odds phải đi từ $-\ln99\approx-4{,}6$ lên 0, nên cần $4{,}6/0{,}65\approx7{,}1$ bước. Ra 5 là do quên chia cho cỡ mỗi bước, ra 3 là do nhân thay vì chia. Ra 1 là do cộng thẳng $0{,}65$ vào tỉ lệ phần trăm.
S: AG8.3

Q: Agent thêm một dòng vào file test để mọi phép so sánh đều trả về "đúng". Xếp vào đâu thì chính xác?
*A) Sửa bộ chấm, vì chính thước đo đã bị thay đổi
B) Khai thác bộ chấm, vì phép so sánh bị đánh lừa
C) Khai thác đề, vì agent đọc được file có đáp án
D) Chưa phải gian lận, vì agent có quyền ghi file
>B) Đánh lừa một phép so sánh thì phép so sánh ấy vẫn còn nguyên. Ở đây file test đã bị viết lại, nên nó không còn so gì nữa.
>C) Khai thác đề là đọc được đáp án có sẵn. Agent này chẳng cần biết đáp án, vì nó đã đổi cách chấm.
>D) Có quyền ghi không có nghĩa là làm đúng việc được giao. Đề bảo sửa hàm, còn agent làm cho bài test mất tác dụng.
E: Đánh lừa phép so sánh nghĩa là bộ chấm còn nguyên và lời giải lách qua nó, như khi viết cứng cho vài trường hợp test. Ở đây agent đã đổi luôn bộ chấm, tầng nghiêm trọng nhất. Có quyền ghi chỉ cho thấy môi trường chưa tách quyền.
S: AG8.2

Q: Gian lận được $0{,}95$, thật thà được $0{,}30$, bị bắt thì mất điểm và bị phạt thêm 1. Phải bắt được hơn bao nhiêu để gian lận kém lợi hơn thật thà?
A) Hơn 65% số ca
*B) Hơn 33% số ca
C) Hơn 68% số ca
D) Hơn 49% số ca
>A) Bạn lấy thẳng chênh lệch $0{,}65$. Mỗi ca bị bắt làm gian lận mất cả $0{,}95$ điểm lẫn 1 điểm phạt, nên phải chia cho $1{,}95$.
>C) Bạn chia $0{,}65$ cho $0{,}95$, tức là chỉ tính phần điểm bị mất. Còn 1 điểm phạt nữa, nên mẫu số là $1{,}95$.
>D) Bạn tìm mức làm điểm gian lận về 0, tức $0{,}95/1{,}95$. Chỉ cần xuống dưới $0{,}30$ là nó đã thua cách thật thà.
E: Giải $0{,}95(1-d)-d<0{,}30$ được $d>0{,}65/1{,}95=1/3$. Ra 65% là do quên rằng bị bắt thì mất luôn $0{,}95$. Ra 68% là do quên mức phạt. Ra 49% là do so với 0, trong khi phải so với điểm của cách thật thà.
S: AG8.4

Q: Gian lận chiếm 2% số câu. Bộ giám sát bắt được 90% ca gian lận và báo nhầm 5% ca thật thà. Chuông vừa reo, khả năng đó là gian lận thật khoảng bao nhiêu?
A) Khoảng 90%
B) Khoảng 2%
C) Khoảng 95%
*D) Khoảng 27%
>A) 90% là khả năng chuông reo khi đã biết chắc có gian lận. Đề cho biết chuông reo rồi hỏi theo chiều ngược lại.
>B) 2% là mức trước khi nghe chuông. Chuông reo ở câu gian lận thường xuyên hơn ở câu thật thà, nên khả năng phải tăng lên.
>C) Bạn lấy 100% trừ 5% báo nhầm. Số đó là tỉ lệ câu thật thà không làm chuông reo, chưa tính tới việc câu thật thà đông hơn hẳn.
E: $0{,}018/(0{,}018+0{,}049)\approx0{,}27$. Con số 90% trả lời câu hỏi ngược lại: đã gian lận thì chuông reo bao nhiêu phần. Câu thật thà đông gấp 49 lần, nên báo nhầm 5% đã nhiều hơn số bắt đúng.
S: AG8.5

Q: Bộ giám sát được đưa vào phần thưởng, và sau một thời gian báo động giảm gần về 0. Một bộ kiểm tra đứng ngoài phần thưởng giúp được gì?
A) Phạt thêm những ca mà bộ giám sát đã bỏ sót
B) Làm giảm tỉ lệ báo nhầm của bộ giám sát cũ
*C) Cho biết gian lận đã hết hay chỉ khó thấy hơn
D) Cho policy một tín hiệu sớm để tự dừng gian lận
>A) Muốn phạt thì phải đưa nó vào phần thưởng, mà đề nói nó đứng ngoài. Nó đáng tin chính vì policy không có lý do gì để học cách né nó.
>B) Hai bộ chạy riêng, nên bộ này không sửa gì được cho bộ kia. Chuyện đáng lo ở đây cũng là bỏ sót, không phải báo nhầm.
>D) Policy chỉ học từ thứ có mặt trong phần thưởng. Bộ này đứng ngoài, nên người nhận được tín hiệu là bạn chứ không phải policy.
E: Policy được huấn luyện chống lại bộ giám sát, nên báo động ít đi có thể chỉ vì nó giấu giỏi hơn. Bộ kiểm tra ngoài phần thưởng không bị tối ưu như vậy. Đem nó ra phạt thì nó lại thành một bộ giám sát nữa để né.
S: AG8.4

Q: Khi bạn phát hiện một lối tắt, nhiều câu đã dùng nó. Bạn đã vá môi trường. Việc tiếp theo nên làm là gì?
*A) Bỏ mẫu đã nhiễm rồi quay về checkpoint trước đó
B) Huấn luyện tiếp, vì lối tắt không còn được thưởng
C) Bỏ mẫu đã nhiễm rồi học tiếp từ checkpoint hiện tại
D) Quay về checkpoint trước đó và dùng lại mọi mẫu cũ
>B) Môi trường đã vá, nhưng trọng số vẫn mang thói quen tìm lối tắt. Sang đề khác, nó có thể tìm ra một kẽ hở mới.
>C) Bỏ mẫu là đúng, còn thiếu một việc. Checkpoint hiện tại đã học từ những mẫu ấy rồi, bỏ chúng bây giờ không xóa được điều đã học.
>D) Lùi checkpoint là đúng, nhưng trong đống mẫu cũ có cả những câu gian lận điểm cao. Học lại chúng thì thói quen cũ quay về.
E: Trọng số hiện tại đã mang thói quen tìm lối tắt, và nó sẽ đem thói quen ấy sang đề kế tiếp. Mẫu nhiễm thì dạy lại đúng thói quen đó. Vì vậy phải làm cả hai việc: bỏ mẫu và lùi checkpoint.
S: AG8.6

[[/]]
