@lesson mi-objectives | MI1 | Định nghĩa Capability Integration: Multi-Task Objectives, Pareto & Effective Domain Weights
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.p.code.h3.p.summary.reflist.h3.p.quiz
@title
Gộp nhiều năng lực vào một mô hình: mục tiêu nào, đánh đổi nào?
@short
Gộp năng lực: mục tiêu và Pareto
@lede
Một mô hình vừa giỏi toán, vừa giỏi code, vừa nghe lời. Loss chung đang giảm đều, nhưng có chắc cả ba thứ đều tốt lên không? Ta sẽ trả lời bằng một mô hình chỉ có đúng một tham số.
@studio
- Một bạn thấy gradient của loss trộn bằng $0$ và mừng rằng mọi nhiệm vụ đã học xong. Bạn sẽ giải thích cho bạn ấy thế nào, dùng ví dụ một tham số trong bài?
- Tự tìm lại $\theta^*=2w-1$, tính cặp loss ở vài giá trị $w$, rồi chứng minh vì sao điểm $(1{,}2;1{,}2)$ không trọng số nào chọn được.
- Bạn sắp gộp ba kỹ năng vào một mô hình. Viết bản quy ước trước khi chạy: dữ liệu từng miền, đơn vị của loss, hệ số, và những điểm số không được phép tụt.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Khi nhiều nhiệm vụ dùng chung một bộ tham số, cải thiện việc này có thể làm hỏng việc kia. Bài này cho bạn cách nhìn ra sự đánh đổi ấy, và cách biết trọng số thật sự của mỗi nhiệm vụ là bao nhiêu.
.learn
- Giải tay một bài toán hai nhiệm vụ, rồi phân biệt điểm Pareto, nghiệm tối ưu toàn cục và điểm dừng cục bộ.
- Dựng một phương án dung hòa hợp lý mà không bộ trọng số nào tìm ra được.
- Tính trọng số hiệu dụng của mỗi miền từ cách lấy mẫu, hệ số nhân và cách lấy trung bình.
.pre Chương 6, gradient và loss bình phương; RM5 và PG5 có thể đọc song song.
.next MI2 chọn teacher bổ sung cho nhau, MI3 bàn về thông tin đầu vào và kỹ năng kết hợp, MR5 xem hình học của bước cập nhật.
[[/]]

Ở chương 6 bạn đã thấy nhiều teacher cùng dạy một student. Trước khi hỏi dạy bằng cách nào, ta cần trả lời một câu tưởng như hiển nhiên: thế nào là student đã học được *tất cả*?

## MI1.1 | Bắt đầu từ một bảng điểm, không phải một con số

Cuối kỳ, một học sinh cầm bảng điểm ghi toán 9, văn 5, trung bình 7. Bạn khác cũng trung bình 7 nhưng hai môn đều 7. Nếu chỉ nhìn số 7, bạn không phân biệt được hai người.

Mô hình học nhiều miền cũng vậy. Giả sử có $D$ miền; miền thứ $d$ có phân phối prompt $\mu_d$, teacher $q_d$ và loss $L_d(\theta)$. Muốn nói student giữ được nhiều năng lực, ta phải nhìn cả dãy $L_1,\dots,L_D$, vì một con số gộp có thể che mất miền đang tụt.

Loss khớp teacher và chất lượng làm bài cũng là hai bảng điểm khác nhau. KL tới teacher giảm có khi chỉ vì student chép luôn cả lỗi của teacher. Vì vậy trước khi chọn optimizer, hãy viết rõ bạn muốn khớp teacher, tăng reward, hay giữ những ngưỡng chất lượng khi triển khai.

Cách gộp đơn giản nhất là lấy tổng có trọng số, với các $w_d$ không âm và cộng lại bằng $1$:

$$L(\theta)=\sum_d w_d\,L_d(\theta)$$

Công thức trông trung lập, nhưng mỗi bộ trọng số đã là một lựa chọn: chịu mất bao nhiêu ở miền này để được bao nhiêu ở miền kia. Nếu điều bạn muốn là "giữ A trên một ngưỡng rồi cải thiện B", đó là bài toán có ràng buộc, và đặt hai trọng số bằng nhau không giải bài toán ấy.

Cũng có khi không tồn tại $\theta$ nào làm hài lòng mọi teacher. Khi loss mãi không xuống, bạn cần phân biệt ba khả năng: mục tiêu bất khả thi với họ mô hình này, optimizer chưa hội tụ, hoặc dữ liệu chưa hỏi tới những chỗ cần hỏi.

[[5 anim]]
% scene=pareto id=anim-mi-objectives-1
.lens Hai trục ở đây là hai mục tiêu bất kỳ: hữu ích và ít vi phạm. Tăng hệ số phạt thì điểm được chọn trượt dọc đường biên. Mỗi bước trượt được gì, mất gì?
[[/]]

[[6 conceptlab]]
% model=teacher_mix id=mi-objectives-lab-1
.lens Giữ nguyên hai teacher rồi kéo trọng số trộn. So đích trung bình cộng với đích trung bình nhân (đã chuẩn hóa): cùng một trọng số, vì sao hai đích lại khác nhau?
[[/]]

## MI1.2 | Hai nhiệm vụ giằng co một tham số

Để thấy sự đánh đổi bằng mắt, ta thu nhỏ mô hình xuống còn một tham số $\theta$. Nhiệm vụ A có loss $L_A(\theta)=(\theta-1)^2$, nên A muốn $\theta=1$. Nhiệm vụ B có loss $L_B(\theta)=(\theta+1)^2$, nên B muốn $\theta=-1$. Một con số không thể ở hai nơi cùng lúc.

Gộp lại với trọng số $w$ cho A, ta có $wL_A+(1-w)L_B$. Lấy đạo hàm:

$$2w(\theta-1)+2(1-w)(\theta+1)=2\theta+2-4w$$

Cho nó bằng $0$ là tìm được điểm tối ưu.

[[9 formula]]
% công thức (giữ nguyên): \theta^*=2w-1,\qquad (L_A,L_B)=\big((\theta-1)^2,(\theta+1)^2\big).
.cap Trọng số $w$ quyết định chỗ đứng của $\theta^*$, rồi chỗ đứng ấy quyết định cả hai loss.
[[/]]

Thay số thử. Với $w=1/2$, ta được $\theta^*=0$ và hai loss là $(1;1)$. Tăng $w$ lên $3/4$, điểm tối ưu dời sang $\theta^*=1/2$ và hai loss thành $(1/4;9/4)$. Loss của A giảm được $0{,}75$, còn B phải trả bằng mức tăng $1{,}25$.

Trong ví dụ này, mọi $\theta$ thuộc $[-1;1]$ đều là điểm **Pareto-optimal**: bạn không tìm được $\theta$ nào khác làm một loss giảm mà loss kia không tăng. Ra ngoài đoạn ấy thì khác. Tại $\theta=2$ chẳng hạn, lùi về $\theta=1$ là cả hai loss cùng giảm.

Chữ "optimal" ở đây dễ làm ta tưởng rằng mọi nhiệm vụ đều tốt. Tại $\theta=0$ cả hai loss vẫn bằng $1$, chẳng bên nào hài lòng. Pareto chỉ nói rằng *trong những gì mô hình này làm được*, không có phương án nào hơn hẳn. Cho mô hình hai tham số riêng, mỗi nhiệm vụ một tham số, thì cả hai loss về $0$ được ngay. Đường biên đánh đổi phụ thuộc họ mô hình bạn chọn.

## MI1.3 | Quét hết trọng số có tìm được mọi phương án không?

Có một kết quả đẹp để dựa vào. Nếu $\theta$ là cực tiểu **toàn cục** của tổng có trọng số, với mọi $w_d$ dương, thì $\theta$ là điểm Pareto. Chứng minh chỉ một dòng: nếu có điểm khác hơn hẳn nó, tổng có trọng số ở điểm ấy phải nhỏ hơn, trái với giả thiết cực tiểu. Mạng nơ-ron thì thường chỉ dừng ở một điểm gradient nhỏ, hoặc đơn giản là hết số bước, nên không được hưởng kết quả này.

Chiều ngược lại còn đáng ngạc nhiên hơn. Quét mọi trọng số vẫn có thể bỏ sót phương án Pareto. Giả sử chỉ có ba phương án khả thi, với cặp loss $(0;2)$, $(1{,}2;1{,}2)$ và $(2;0)$. Không phương án nào thua hẳn phương án nào, nên cả ba đều là Pareto. Phương án giữa lại khá cân bằng, rất có thể là thứ bạn muốn.

Giờ tính tổng có trọng số. Phương án giữa luôn cho $1{,}2$, với mọi cặp trọng số cộng lại bằng $1$. Hai đầu cho $2(1-w)$ và $2w$; trung bình của hai số này là $1$, nên luôn có một số không vượt quá $1$. Vậy phương án giữa luôn thua một trong hai đầu. Quét trọng số bao nhiêu lần cũng không thấy nó. Chuyện này xảy ra khi tập các cặp loss khả thi không lồi.

Còn khi gradient của loss trộn bằng $0$ thì sao? Trở lại $\theta=0$ ở ví dụ trước: gradient của A là $-2$, của B là $+2$, trung bình bằng $0$. Mô hình đứng yên, nhưng không phải vì đã xong việc. Hai nhiệm vụ đang kéo về hai phía với lực bằng nhau.

Nói tổng quát, khi điểm $0$ nằm trong bao lồi của các gradient nhiệm vụ, không có hướng đi nào làm mọi loss cùng giảm ở bậc nhất. Người ta gọi đó là điểm dừng Pareto. Đây là tính chất cục bộ: với mạng nơ-ron không lồi, một điểm như thế chưa chắc là Pareto toàn cục. [MR5](lesson:mr5) sẽ đi thêm một bước, xem optimizer thật sự dịch chuyển tham số ra sao thay vì chỉ nhìn gradient thô.

## MI1.4 | Trọng số thật nằm ở cách lấy mẫu và cách chia

Bạn mở file cấu hình, thấy hai miền cùng hệ số $1$, và yên tâm rằng chúng ngang nhau. Chưa chắc.

Thứ nhất là tần suất lấy mẫu. Nếu mỗi batch chọn miền $d$ với xác suất $\rho_d$, rồi nhân loss trung bình của miền ấy với $\lambda_d$, thì mục tiêu kỳ vọng là $\sum_d\rho_d\lambda_d L_d$. Muốn trọng số mong muốn $w_d$, ta đặt $\lambda_d=w_d/\rho_d$. Cách này chỉ dùng được khi $\rho_d>0$ ở mọi miền bạn cần. Một miền chưa bao giờ được lấy mẫu thì nhân hệ số bao lớn cũng vẫn là không có thông tin. Còn miền có $\rho_d$ rất nhỏ thì hệ số bù sẽ lớn, kéo theo gradient nhiễu hơn.

Thứ hai là cách lấy trung bình. Lấy một batch cố định có một câu trả lời miền A dài 1000 token và một câu miền B dài 100 token. Nếu chia đều trên mọi token, A chiếm $10/11$ và B chỉ còn $1/11$. Nếu tính trung bình riêng từng miền rồi mới gộp, mỗi bên được $1/2$. Cùng một dữ liệu, hai cách chia, hai mục tiêu huấn luyện.

Các phần này mới chỉ là *hệ số*. Chúng chưa cho biết gradient bên nào lớn hơn hay miền nào tiến bộ nhanh hơn. Khi độ dài thay đổi ngẫu nhiên giữa các batch, mẫu số cũng ngẫu nhiên, và kỳ vọng của một tỉ số nói chung khác tỉ số của hai kỳ vọng. Lúc đó hãy tính trên đại lượng mà mã nguồn thật sự dùng. [PG5](lesson:pg-weighting) và [TM2](lesson:tm-selection-bias) nói kỹ về cách chia sau khi đã áp mặt nạ.

## MI1.5 | Đổi đơn vị là đổi luôn mục tiêu

Lấy lại hai loss bình phương, giữ hệ số ngang nhau, nhưng đo $L_A$ bằng một đơn vị nhỏ hơn 100 lần, tức là nhân $L_A$ với $100$. Điểm tối ưu nhảy từ $0$ lên $\theta=99/101$, gần như chiều hẳn theo A. Ta không đụng tới trọng số nào, vậy mà phương án dung hòa đã khác.

Vì thế nhiều người chuẩn hóa loss theo giá trị ban đầu hoặc theo độ lớn gradient. Làm vậy được, miễn bạn ghi lại, vì đó cũng là một quy tắc phân bổ mới. Với Adam hay momentum, bước cập nhật còn phụ thuộc lịch sử, nên nhân loss lên cũng không giống hệt việc tăng learning rate. Cách chắc chắn nhất là luôn xem điểm từng miền bên cạnh loss chung.

Chuyện tương tự xảy ra khi bạn dùng curriculum, tức thay đổi $\rho_d$ theo thời gian: mục tiêu cũng đang thay đổi theo thời gian. Nếu việc phân bổ tự điều chỉnh theo tiến bộ đo được, hãy coi nó như một bộ điều khiển và ghi lại độ trễ, nhiễu của phép đo, mức lấy mẫu tối thiểu cho mỗi miền, cùng lượng tính toán đã tiêu. Loss thấp ở một miền cũng chưa hẳn là học tốt, khi teacher miền đó sai hoặc thước đo không phản ánh kỹ năng bạn cần giữ. [MR3](lesson:mr3) tách riêng ba thứ hay bị gộp chung là "xung đột": tỉ lệ token, tốc độ học và phản hồi đến muộn.

## MI1.6 | Viết quy ước trước khi bấm chạy

Từ các mục trên, bạn có sẵn danh sách những thứ cần chốt trước khi huấn luyện: dữ liệu của từng miền, phiên bản teacher, định nghĩa và đơn vị của loss, xác suất lấy mẫu, hệ số nhân, cách lấy trung bình, và các ràng buộc. Lưu điểm chất lượng và mức khớp teacher thành hai bảng riêng.

Ngưỡng thì chọn trên tập validation, tập test cuối để dành cho lần xác nhận. Nếu một ràng buộc không đạt, hãy báo rõ là không đạt thay vì khoe điểm trung bình đẹp nhất. Khi quét trọng số, kể cả những lựa chọn đã bị loại và chi phí tìm kiếm.

Cuối cùng, khi một lần chạy cho kết quả đáng thất vọng, ba câu hỏi sau giúp bạn khoanh vùng lỗi:

1. Phương án dung hòa ta đang tối ưu có đúng là điều ta cần không? Đây là lỗi *đặt đề*.
2. Phương án ấy có làm được không, với họ mô hình này và thông tin đầu vào này? Đây là chuyện *khả thi*.
3. Các bước cập nhật có đang thật sự làm mục tiêu giảm không? Đây là chuyện *tối ưu*.

Thêm teacher chỉ đổi nguồn hướng dẫn. Cả ba câu hỏi vẫn còn nguyên.

[[24 code]]
.title MI1 · Hai nhiệm vụ, một tham số
.prompt Trước khi chạy, hãy tự tính $\theta^*$ và cặp loss cho $w$ bằng $0$; $0{,}25$; $0{,}5$; $0{,}75$; $1$. Sau đó đoán xem với ba phương án rời rạc, cột nào nhỏ nhất ở từng trọng số.

Chạy xong, đổi $(1{,}2;1{,}2)$ thành $(0{,}9;0{,}9)$ và xem lần này phương án giữa có được chọn không.
.explain Dòng "after scaling A by100" cho $\theta\approx0{,}980$, đúng bằng $99/101$. Ở phần ba phương án, cột giữa luôn là $1{,}2$ và không bao giờ nhỏ nhất. Hai dòng cuối là tỉ lệ $10/11$ và $1/11$ khi chia theo token, so với $1/2$ khi chia theo miền.
[[/]]

## MI1.7 | "Mọi miền đều giữ được" cần bằng chứng riêng

Có một bước nhảy rất hay gặp trong báo cáo: "ta đã đặt trọng số cho cả ba miền, trung bình tăng, vậy cả ba miền đều được giữ". Trọng số là thứ bạn *yêu cầu* lúc huấn luyện. Câu "mọi miền đều giữ được" là điều phải *đo*, trên từng miền, với một tập đánh giá, một mô hình để so và một mức sụt giảm chấp nhận được.

Trung bình tăng hoàn toàn có thể đi kèm một miền bị hại, hoặc một miền mà dữ liệu chưa đủ để kết luận. Trọng số nhỏ trong loss cũng không cho phép suy ra "sụt chừng này là chấp nhận được".

[SY1](lesson:sy-retention-evidence) làm một ví dụ ba miền có khoảng tin cậy, và phân biệt việc dựng khoảng tin cậy đồng thời cho cả ba với việc kiểm định rằng cả ba cùng đạt. Nếu bạn chấp nhận mất một chút, hãy ghi mức chấp nhận đó ra. Kết luận khi ấy là "không kém hơn quá mức đã định", chứ chưa phải "bằng nhau", và một điểm dừng Pareto trong huấn luyện không thay được phép đo này.

[[27 summary]]
.items
- Tổng có trọng số chọn ra một cách dung hòa. Nó không hứa giữ được mức tốt nhất của từng nhiệm vụ.
- Cực tiểu toàn cục với trọng số dương là điểm Pareto. Điểm gradient bằng $0$ của mạng nơ-ron thì chưa chắc, và có những điểm Pareto mà quét trọng số không bao giờ thấy.
- Trọng số hiệu dụng đến từ cách lấy mẫu, cách chia trung bình và đơn vị của loss. Tiến bộ thật của mỗi miền phải đo riêng.
[[/]]

[[28 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MI1.8 | Khi có thêm một chiều nữa: mức suy nghĩ

Nhiều mô hình hiện nay cho chọn mức suy nghĩ (effort): thấp, vừa, cao. Với $3$ miền và $3$ mức, bạn không còn ba ô phải theo dõi mà là chín, mỗi ô có chất lượng và chi phí riêng. Một loss chung càng dễ che mất ô đang hỏng.

Cách lấy mẫu lúc này là $\rho(d,e)$, xác suất gặp miền $d$ ở mức $e$. Đừng mặc nhiên tách nó thành $\rho(d)\rho(e)$: có thể bài khó luôn đi với mức cao. Độ dài câu trả lời lại thay đổi theo mức, nên chia theo token hay theo câu cũng đổi trọng số hiệu dụng, đúng như [PG5](lesson:pg-weighting) đã phân tích.

Ngân sách token cũng có nhiều cách đưa vào, và chúng cho lời giải tối ưu khác nhau: thay reward khi vượt ngưỡng, phạt tuyến tính theo số token, hoặc giới hạn cứng cho từng yêu cầu. [KC1](lesson:kc-effort-budgets) có ví dụ một policy được reward ưa chuộng dù $10\%$ yêu cầu của nó vượt ngân sách, vì giới hạn *chi phí kỳ vọng* khác hẳn giới hạn *từng yêu cầu*. Có đủ teacher cho chín ô vẫn chưa nói được rằng cả chín ô đều được giữ; bạn phải đo từng ô.

[[31 quiz]]
.qs
Q: $L_A=(\theta-1)^2$, $L_B=(\theta+1)^2$, trọng số của A là $0{,}75$. Điểm tối ưu $\theta^*$ bằng bao nhiêu?
A) $0$
B) $-0{,}5$
*C) $0{,}5$
D) $1$
E: Đạo hàm $2\theta+2-4w=0$ cho $\theta^*=2w-1=0{,}5$. A nặng hơn nên điểm tối ưu nghiêng về phía $1$, nhưng B vẫn giữ nó lại.

Q: Tại $\theta=0$, gradient của A là $-2$, của B là $+2$, gradient trộn bằng $0$. Điều gì đúng?
*A) Đây là một điểm giằng co, mỗi loss vẫn bằng $1$
B) Cả hai nhiệm vụ đã đạt loss thấp nhất là $0$
C) Từ đây chỉ cần theo dõi loss chung
D) Không mô hình nào giải được cả hai nhiệm vụ
E: Hai lực kéo bằng nhau và ngược chiều nên mô hình đứng yên. Một họ mô hình có hai tham số riêng vẫn giải được cả hai.

Q: Ta có cực tiểu toàn cục của tổng các loss, với mọi trọng số dương. Điểm đó chắc chắn có tính chất nào?
A) Mỗi nhiệm vụ đều đạt loss thấp nhất của riêng nó
B) Không cần dữ liệu ở mọi miền nữa
C) Mọi checkpoint của mạng nơ-ron cũng có tính chất ấy
*D) Là điểm Pareto trong tập phương án khả thi
E: Nếu có phương án hơn hẳn, tổng có trọng số dương của nó phải nhỏ hơn, trái với việc ta đang ở cực tiểu toàn cục. Checkpoint thật thường chưa phải cực tiểu toàn cục.

Q: Ba phương án có cặp loss $(0;2)$, $(1{,}2;1{,}2)$, $(2;0)$. Quét trọng số có bao giờ chọn phương án giữa không?
A) Có, với mọi trọng số
*B) Không, vì luôn có một đầu đạt tổng không quá $1$
C) Có, chỉ khi $w=0{,}5$
D) Có, chỉ khi $w=0{,}1$
E: Phương án giữa luôn cho $1{,}2$. Hai đầu cho $2w$ và $2(1-w)$, số nhỏ hơn không vượt quá $1$. Phương án giữa vẫn là Pareto, chỉ là tổng tuyến tính không với tới.

Q: Miền $d$ được lấy mẫu với xác suất $\rho_d$, loss trung bình của nó nhân với $\lambda_d$. Trọng số hiệu dụng là gì?
A) $\rho_d/\lambda_d$
B) $\lambda_d/\rho_d$
*C) $\rho_d\lambda_d$
D) $\lambda_d$, không phụ thuộc cách lấy mẫu
E: Miền xuất hiện với tần suất $\rho_d$ và mỗi lần đóng góp $\lambda_d L_d$. Muốn trọng số $w_d$ thì đặt $\lambda_d=w_d/\rho_d$, miễn $\rho_d>0$.

Q: Một batch có 1000 token miền A và 100 token miền B, chia trung bình trên mọi token. A chiếm phần bao nhiêu?
*A) $10/11$
B) $1/2$
C) $1/11$
D) Toàn bộ
E: $1000/1100=10/11$. Đây là hệ số trong loss; gradient của A lớn cỡ nào hay A tiến bộ nhanh ra sao là chuyện phải đo thêm.
[[/]]
