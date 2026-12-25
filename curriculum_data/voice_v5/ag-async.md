@lesson ag-async | AG7 | Rollout Bất Đồng Bộ: Đuôi Dài, Dữ Liệu Cũ Và Mẫu Bị Bỏ
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.p.ul.p.h3.p.p.p.h3.p.p.p.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Rollout bất đồng bộ: thôi chờ nhau, và cái giá phải trả
@short
Rollout bất đồng bộ
@lede
Bảy máy ngồi chơi chờ một máy. Bỏ việc chờ thì nhanh gần gấp ba, nhưng dữ liệu cũ đi, và những đề khó rất dễ lặng lẽ biến mất khỏi tập học.
@studio
- Cả nhóm đi ăn phải chờ người gọi món lâu nhất. Dùng chuyện này giải thích vì sao rollout đồng bộ lãng phí, và vì sao nhóm càng đông càng tệ.
- Trong ví dụ của bài, nếu chỉ bỏ một nửa số mẫu chậm thì tỉ lệ đúng nhìn thấy là bao nhiêu?
- Viết quy định xử lý hết giờ cho hệ thống của bạn: gồm ba trường hợp nào, và mỗi trường hợp nhận phần thưởng ra sao?
@body

[[0 meaning]]
.why Với agent, thời gian của mỗi rollout chênh nhau rất xa, nên chờ đủ nhóm là đốt tiền. Chạy không chờ thì nhanh hơn, nhưng mở ra hai rắc rối mới: dữ liệu do phiên bản cũ sinh ra, và các mẫu chậm dễ bị loại. Bài này giúp bạn tính được cả phần lợi lẫn phần hại.
.learn
- Tính tỉ lệ máy bận từ thời gian trung bình và thời gian dài nhất.
- Chọn cách xử lý dữ liệu cũ.
- Phân biệt hết giờ, bị cắt giữa chừng và lỗi hạ tầng.
.pre DS3 về đưa trọng số mới sang máy sinh câu, KC3 về cất một rollout dở dang rồi chạy tiếp, R7 về hết ván thật và hết giờ.
.next AG8 về chuyện agent sửa luôn thước đo, R22 về cách học từ dữ liệu do policy khác sinh ra.
[[/]]

## AG7.1 | Bảy máy ngồi chờ một máy

Bạn chạy tám rollout song song. Bảy cái xong trong 2 đến 7 phút. Cái thứ tám kẹt trong một bộ test chậm và mất 28 phút. Tổng thời gian làm việc của cả tám là 56 phút. Nhưng nếu phải đợi đủ tám, mỗi máy đều bị giữ 28 phút, tổng cộng 224 phút. Máy chỉ bận 25% thời gian, ba phần tư tiền thuê máy trả cho việc ngồi chờ.

Ở bài toán một lượt, câu trả lời cũng dài ngắn khác nhau nhưng không lệch xa đến thế. Với agent, thời gian còn tùy vào công cụ, mạng, bộ test và số lần thử lại, nên phân phối có đuôi rất dài. Chạy càng nhiều rollout cùng lúc thì càng chắc chắn có một cái rơi vào đuôi ấy: [NE2](lesson:ne-scheduling) đã tính rằng nếu mỗi việc chỉ có 1% khả năng chậm, một batch 64 việc vẫn dính ít nhất một cái chậm gần một nửa số lần.

[[4 anim]]
% scene=tail id=anim-ag-async-1
.lens Thời gian mỗi máy đứng chờ là tiền thuê máy trả mà không được việc gì. Đếm xem tám máy chờ tổng cộng bao nhiêu phút.
[[/]]

## AG7.2 | Ai xong thì làm việc tiếp

Cách sửa tự nhiên là đừng đợi nữa: máy nào xong thì nhận việc mới ngay. Kiểu này gọi là chạy cuốn chiếu. Thử với 48 việc có cùng kiểu thời gian như trên. Chạy đồng bộ phải đi qua 6 đợt, mỗi đợt 28 phút, mất $6\times28=168$ phút. Chạy cuốn chiếu mất 60 phút, nhanh gần gấp ba mà không đổi thuật toán hay phần cứng.

Trước khi bắt tay viết lại hệ thống, bạn nên ước lượng phần lợi. Ở mục trước, tỉ lệ bận là $56/(8\times28)$. Chia cả tử lẫn mẫu cho 8 máy, tử thành trung bình thời gian, mẫu còn đúng thời gian dài nhất:

[[7 formula]]
% công thức (giữ nguyên): \text{tỉ lệ bận}_{\text{đồng bộ}}=\frac{\text{trung bình thời gian}}{\text{thời gian dài nhất}}
.cap Trong ví dụ: trung bình 7 phút, dài nhất 28 phút, nên tỉ lệ bận là 25%.
[[/]]

Nếu mọi rollout mất gần như nhau, tử và mẫu xấp xỉ bằng nhau và chẳng cần đổi gì. Nếu cái dài nhất gấp bốn lần trung bình, bạn đang mất 75%.

## AG7.3 | Trong lúc rollout chậm còn chạy, policy đã đổi

Nhanh gấp ba thì phải trả giá ở đâu đó. Trong 28 phút rollout chậm đang chạy, bên huấn luyện (learner) đã kịp cập nhật trọng số vài lần. Trong mô phỏng của bài, cứ xong tám rollout là cập nhật một lần, và có rollout trở về khi policy đã đi thêm năm phiên bản. Độ cũ trung bình chỉ là $0{,}83$. Nhìn con số trung bình ấy, bạn sẽ không biết có những mẫu tệ tới vậy.

Dữ liệu cũ chính là dữ liệu off-policy: hành động do phiên bản 3 chọn, còn gradient lại tính cho phiên bản 8. Về bản chất, đây là bài toán ở [F1](lesson:g1-prob), lấy mẫu từ chỗ này mà muốn tính trung bình cho chỗ khác. Có ba cách ứng phó, dùng riêng hoặc kết hợp đều được:

- **Giới hạn độ cũ**: bỏ mẫu cũ hơn $k$ phiên bản, hoặc bắt bộ sinh đợi.
- **Hiệu chỉnh bằng ratio**: nhân mỗi mẫu với xác suất mới chia xác suất lúc sinh (nhờ log-prob đã lưu), rồi clip như PPO. [R22](lesson:rl-offpolicy) giải thích V-trace, cách hiệu chỉnh ra đời cho đúng kiểu kiến trúc này trong hệ [IMPALA](https://arxiv.org/abs/1802.01561).
- **Đo độ lệch thật**: theo dõi KL hoặc ESS (số mẫu hiệu dụng) theo từng nhóm độ cũ. Cũ năm phiên bản có thể vô hại nếu learning rate nhỏ.

Với một rollout dài, trọng số còn có thể đổi ngay giữa chừng, khiến mỗi lượt do một phiên bản khác nhau viết ra. Vì vậy hãy lưu phiên bản và log-prob theo từng lượt. [DS3](lesson:ds-weight-sync) bàn việc này ở mức từng token.

## AG7.4 | Cái bẫy: bỏ mẫu chậm cho nhanh

Có một cách "tối ưu" nghe rất hấp dẫn: rollout nào quá 10 phút thì hủy và bỏ khỏi batch. Tốc độ tăng ngay, điểm số cũng tăng luôn. Chính chỗ điểm số tăng mới đáng ngờ, vì ta có dạy mô hình thêm gì đâu.

Hãy xem ta đã bỏ những gì. Giả sử 75% số đề là loại nhanh, đúng 80%, còn 25% là loại chậm, đúng 30%. Tỉ lệ đúng thật là $0{,}75\times0{,}8+0{,}25\times0{,}3=0{,}675$. Đếm trên 200 đề cho dễ: 150 đề nhanh đúng 120, 50 đề chậm đúng 15, tổng là 135 trên 200. Bỏ hết mẫu chậm, ta chỉ còn nhìn thấy 120 trên 150, tức $0{,}80$. Đồ thị đẹp lên 12,5 điểm trong khi mô hình không đổi chút nào. Tệ hơn, mô hình không còn được học từ đề khó, và dần dần chỉ giỏi việc ngắn. Nhân bù trọng số như cách phân tầng ở [MC1](lesson:mc-design) cũng không cứu được, vì nhóm chậm đã bị bỏ sạch, không còn mẫu nào để nhân.

Ngay cả khi không bỏ mẫu nào, chạy cuốn chiếu vẫn làm **batch đầu tiên** đầy những mẫu xong sớm. Lần cập nhật đầu tiên vì thế nghiêng về việc ngắn. Mẫu dài tới sau, và lúc tới nơi thì đã cũ. [AG12](lesson:ag-decoupled-async) sẽ quay lại chỗ này.

## AG7.5 | "Hết giờ" có ba nghĩa

Không bỏ thì phải ghi điểm cho rollout quá giờ thế nào đó, và điểm ấy tùy vào lý do nó bị dừng. Hai trường hợp đầu chính là hết ván thật và bị cắt ở [R7](lesson:rl-td); trường hợp thứ ba chỉ gặp khi môi trường là máy móc thật.

Nếu công việc thật sự có hạn 10 phút, hết giờ là **thất bại thật**. Hãy giữ mẫu lại với phần thưởng 0, để policy học làm nhanh hơn.

Nếu hạn 10 phút chỉ vì ta muốn tiết kiệm máy, rollout đó **bị cắt giữa chừng**. Cho nó 0 điểm là dạy mô hình rằng con đường ấy xấu, trong khi ta chưa biết nó dẫn tới đâu. Tốt hơn là lưu trạng thái rồi chạy tiếp ở vòng sau như [KC3](lesson:kc-partial-rollouts), hoặc dùng value, lời đoán "từ đây thường còn được bao nhiêu điểm", để ước lượng phần còn lại.

Nếu công cụ hỏng, chẳng hạn máy chủ test sập, đó là **lỗi hạ tầng**. Mẫu này không nói gì về policy, nên hãy đếm riêng, chạy lại và không đưa vào gradient. Có một ngoại lệ cần để ý: nếu chính agent làm máy chủ sập, thì đó lại là hậu quả của hành động.

## AG7.6 | Bảng theo dõi tối thiểu

- Tỉ lệ máy bận, và thời gian rollout ở phân vị 50, 95 và 99.
- Độ cũ lớn nhất và cả phân bố độ cũ, bên cạnh trung bình.
- Tỉ lệ rollout bị bỏ, chia theo loại nhiệm vụ và lý do.
- Tỉ lệ đúng tính trên **mọi** đề đã giao, đặt cạnh tỉ lệ đúng trên các mẫu đã nhận.
- ESS hoặc KL theo từng nhóm độ cũ.

Nếu chỉ có thời gian nhìn một dòng, hãy nhìn dòng thứ tư. Khi hai tỉ lệ đúng tách xa nhau, hệ thống đang chọn mẫu thay bạn. Sửa chuyện đó trước, rồi hẵng chỉnh learning rate.

[[26 code]]
.title Chờ cả nhóm, chạy cuốn chiếu, rồi thử bỏ mẫu chậm
.prompt Tính tay tỉ lệ máy bận và thời gian chạy đồng bộ cho 48 việc. Sau đó thử đổi rollout 28 phút thành 8 phút. Cuốn chiếu còn lợi hơn bao nhiêu, và độ cũ lớn nhất thay đổi ra sao?
.explain Kết quả gốc: 168 phút so với 60 phút, độ cũ lớn nhất 5 và trung bình $0{,}83$, tỉ lệ đúng $0{,}675$ bị nhìn thành $0{,}800$. Khi bạn đổi thời gian, dòng `assert` ở cuối có thể báo lỗi vì nó chỉ kiểm tra cấu hình gốc. Danh sách thời gian là số tự đặt, không đo từ hệ thống thật.
[[/]]

[[27 conceptlab]]
% model=reduction id=clab-ag-async
.lens Bỏ đi một nhóm mẫu thì trung bình đổi, dù từng mẫu vẫn giữ nguyên. Thử đổi cách gom.
[[/]]

[[28 summary]]
.items
- Chạy đồng bộ phải chờ rollout chậm nhất. Đuôi thời gian càng dài thì cuốn chiếu càng lợi.
- Cuốn chiếu tạo ra dữ liệu cũ. Hãy nhìn độ cũ lớn nhất, đừng dừng ở trung bình.
- Bỏ mẫu chậm làm điểm nhìn đẹp lên trong khi mô hình không đổi, và lấy mất đề khó khỏi dữ liệu học.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Tám rollout tổng cộng 56 phút, cái dài nhất 28 phút, chạy đồng bộ trên tám máy. Tỉ lệ máy bận là bao nhiêu?
A) 75%
*B) 25%
C) 50%
D) 12,5%
E: $56/(8\times28)=0{,}25$. Con số 75% là phần thời gian ngồi chờ.

Q: 75% số đề là loại nhanh, đúng 80%. 25% là loại chậm, đúng 30%. Bỏ hết mẫu chậm thì ta nhìn thấy gì?
A) $0{,}675$ trong khi thật là $0{,}80$
B) $0{,}55$, đúng bằng thật
*C) $0{,}80$ trong khi thật là $0{,}675$
D) $0{,}30$ trong khi thật là $0{,}80$
E: Chỉ còn nhóm dễ ở lại nên con số đẹp lên, dù mô hình không đổi.

Q: Khi nào chạy cuốn chiếu gần như không giúp được gì?
A) Khi agent có dùng công cụ
B) Khi có nhiều máy
C) Khi nhóm lớn
*D) Khi mọi rollout mất thời gian gần bằng nhau
E: Trung bình xấp xỉ thời gian dài nhất thì không máy nào phải chờ lâu, nên chẳng có gì để tiết kiệm.

Q: Công việc thật có hạn 10 phút và agent làm quá giờ. Nên ghi thế nào?
*A) Giữ mẫu với phần thưởng 0
B) Cho phần thưởng trung bình
C) Xóa mẫu
D) Coi là lỗi hạ tầng
E: Hạn này là một phần của công việc, nên quá hạn là thất bại thật và policy cần học điều đó.

Q: Máy chủ chạy test bị sập, không do agent gây ra. Nên làm gì?
A) Cho 1 điểm
B) Hạ learning rate
*C) Đếm riêng và chạy lại
D) Cho 0 điểm
E: Mẫu này không nói gì về policy. Cho 0 điểm là phạt oan một chuỗi hành động có thể rất tốt.

Q: Vì sao không nên chỉ theo dõi độ cũ trung bình?
A) Vì độ cũ luôn bằng 0
*B) Vì trung bình che mất những mẫu cũ nhất
C) Vì trung bình luôn lớn hơn giá trị lớn nhất
D) Vì không tính được trung bình
E: Trong mô phỏng, trung bình chỉ $0{,}83$ mà có mẫu cũ tới 5 phiên bản.

[[/]]
