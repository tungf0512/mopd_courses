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
.pre Chương 6 về nhiều teacher dạy một student; đạo hàm của loss bình phương. Có thể đọc song song RM5 về đường biên Pareto và PG5 về cách chia trung bình.
.next MI2 chọn teacher bù cho nhau; MI3 hỏi student có đủ thông tin và có ghép được kỹ năng không; MR5 xem bước cập nhật thật sự làm miền nào thiệt.
[[/]]

Ở chương 6 bạn đã thấy nhiều teacher cùng dạy một student. Trước khi bàn dạy bằng cách nào, có một câu tưởng như hiển nhiên mà ta chưa trả lời: thế nào là student đã học được *tất cả*?

## MI1.1 | Bắt đầu từ một bảng điểm, không phải một con số

Cuối kỳ, một học sinh cầm bảng điểm ghi toán 9, văn 5, trung bình 7. Bạn khác cũng trung bình 7 nhưng hai môn đều 7. Nếu chỉ nhìn số 7, bạn không phân biệt được hai người.

Mô hình học nhiều miền cũng vậy. Giả sử có $D$ miền, chẳng hạn toán, code và hội thoại. Miền thứ $d$ có phân phối prompt $\mu_d$ (nguồn đề của nó), một teacher $q_d$, và loss $L_d(\theta)$ đo student còn cách teacher ấy bao xa. Muốn nói student giữ được nhiều năng lực, ta phải nhìn cả dãy $L_1,\dots,L_D$, vì một con số gộp có thể che mất miền đang tụt.

Loss khớp teacher và chất lượng làm bài cũng là hai bảng điểm khác nhau. KL tới teacher giảm có khi chỉ vì student chép luôn cả lỗi của teacher. Vì vậy trước khi chọn optimizer, hãy viết rõ bạn muốn khớp teacher, tăng reward, hay giữ những ngưỡng chất lượng khi triển khai.

Dù vậy, optimizer chỉ biết hạ một con số, nên cả dãy loss vẫn phải gộp lại thành một. Cách đơn giản nhất là lấy tổng có trọng số, với các $w_d$ không âm và cộng lại bằng $1$:

$$L(\theta)=\sum_d w_d\,L_d(\theta)$$

Công thức trông trung lập, nhưng mỗi bộ trọng số đã là một lựa chọn: chịu mất bao nhiêu ở miền này để được bao nhiêu ở miền kia. Nếu điều bạn muốn là "giữ A trên một ngưỡng rồi cải thiện B", đó là bài toán có ràng buộc, kiểu bài mà CA2 giải bằng nhân tử Lagrange. Đặt hai trọng số bằng nhau không giải bài toán ấy.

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

Gộp lại với trọng số $w$ cho A và $1-w$ cho B, ta có $wL_A+(1-w)L_B$. Muốn tìm chỗ thấp nhất thì lấy đạo hàm. Đạo hàm của $(\theta-1)^2$ là $2(\theta-1)$, của $(\theta+1)^2$ là $2(\theta+1)$, nên đạo hàm của tổng là

$$2w(\theta-1)+2(1-w)(\theta+1)=2\theta+2-4w$$

Khi khai triển, $2w\theta$ và $-2w\theta$ triệt tiêu nhau. Cho vế phải bằng $0$ là được điểm tối ưu.

[[9 formula]]
% công thức (giữ nguyên): \theta^*=2w-1,\qquad (L_A,L_B)=\big((\theta-1)^2,(\theta+1)^2\big).
.cap Trọng số $w$ quyết định chỗ đứng của $\theta^*$, rồi chỗ đứng ấy quyết định cả hai loss.
[[/]]

Thay số thử. Với $w=1/2$, ta được $\theta^*=0$ và hai loss là $(1;1)$. Tăng $w$ lên $3/4$, điểm tối ưu dời sang $\theta^*=1/2$ và hai loss thành $(1/4;9/4)$. Loss của A giảm được $0{,}75$, còn B phải trả bằng mức tăng $1{,}25$.

Viết $2w-1$ thành $w\cdot1+(1-w)\cdot(-1)$, bạn nhận ra $\theta^*$ là trung bình có trọng số của hai đích. Trộn teacher bằng forward KL ở [KD3](lesson:kd-mixtures) cũng vậy: student bị kéo về trung bình cộng, một chỗ có khi chẳng teacher nào đứng.

Trong ví dụ này, mọi $\theta$ thuộc $[-1;1]$ đều là điểm **Pareto-optimal**: bạn không tìm được $\theta$ nào khác làm một loss giảm mà loss kia không tăng. Ra ngoài đoạn ấy, chẳng hạn tại $\theta=2$, thì lùi về $\theta=1$ là cả hai loss cùng giảm.

Chữ "optimal" ở đây dễ làm ta tưởng rằng mọi nhiệm vụ đều tốt. Tại $\theta=0$ cả hai loss vẫn bằng $1$, chẳng bên nào hài lòng. Pareto chỉ nói rằng *trong những gì mô hình này làm được*, không có phương án nào hơn hẳn. Cho mô hình hai tham số riêng, mỗi nhiệm vụ một tham số, thì cả hai loss về $0$ được ngay. Đường biên đánh đổi phụ thuộc họ mô hình bạn chọn.

## MI1.3 | Quét hết trọng số có tìm được mọi phương án không?

Ở ví dụ vừa rồi, vặn $w$ từ $0$ tới $1$ là $\theta^*$ đi hết đoạn $[-1;1]$, không sót điểm Pareto nào. Nói chung thì chỉ một chiều là chắc. Nếu $\theta$ là cực tiểu **toàn cục** của tổng có trọng số, với mọi $w_d$ dương, thì $\theta$ là điểm Pareto. Chứng minh chỉ một dòng: nếu có điểm khác hơn hẳn nó, tổng có trọng số ở điểm ấy phải nhỏ hơn, trái với giả thiết cực tiểu. Mạng nơ-ron thì thường chỉ dừng ở một điểm gradient nhỏ, hoặc đơn giản là hết số bước, nên không được hưởng kết quả này.

Chiều ngược lại thì hỏng: quét mọi trọng số vẫn có thể bỏ sót phương án Pareto, như RM5 đã nhắc. Giả sử chỉ có ba phương án khả thi, với cặp loss $(0;2)$, $(1{,}2;1{,}2)$ và $(2;0)$. Không phương án nào thua hẳn phương án nào, nên cả ba đều là Pareto. Phương án giữa lại khá cân bằng, rất có thể là thứ bạn muốn.

Tính tổng có trọng số của từng phương án, với $w$ cho loss thứ nhất và $1-w$ cho loss thứ hai. Phương án $(0;2)$ cho $2(1-w)$. Phương án $(2;0)$ cho $2w$. Phương án giữa cho $1{,}2w+1{,}2(1-w)=1{,}2$, dù $w$ là bao nhiêu. Hai số của hai đầu có trung bình bằng $1$, nên luôn có một số không vượt quá $1$, và phương án giữa luôn thua số ấy.

:::slow Vẽ ba điểm ra giấy thì thấy gì?
Nối hai đầu $(0;2)$ và $(2;0)$ bằng một đoạn thẳng, trung điểm của nó là $(1;1)$. Phương án giữa $(1{,}2;1{,}2)$ nằm phía trên đoạn ấy. Với $w=1/2$, hai đầu đều có tổng $1$, nó có $1{,}2$. Nghiêng $w$ sang $3/4$ thì đầu $(0;2)$ chỉ còn $0{,}5$, càng dễ thắng. Muốn được chọn, một điểm phải nằm dưới đoạn thẳng nối hai đầu.
:::

Người ta gọi tập các cặp loss như thế là không lồi: đoạn thẳng nối hai phương án đi qua những chỗ không có phương án nào.

Còn khi gradient của loss trộn bằng $0$ thì sao? Trở lại $\theta=0$ ở ví dụ trước: gradient của A là $-2$, của B là $+2$, trung bình bằng $0$. Mô hình đứng yên vì hai nhiệm vụ kéo về hai phía với lực bằng nhau, trong khi việc của cả hai đều còn dở.

Nói tổng quát, nếu trộn được các gradient bằng những trọng số không âm, tổng bằng $1$, để ra đúng $0$ (điểm $0$ nằm trong *bao lồi* của chúng), thì không hướng đi nào làm mọi loss cùng giảm ở bậc nhất. Điểm như thế gọi là điểm dừng Pareto. Đây là tính chất cục bộ: với mạng nơ-ron không lồi, một điểm như thế chưa chắc là Pareto toàn cục. [MR5](lesson:mr5) xem tiếp optimizer thật sự dịch chuyển tham số ra sao.

:::far Hệ số phạt cũng vấp đúng chỗ này
Lấy chất lượng trừ đi $\lambda$ lần chi phí cũng là một tổng có trọng số. [KC1](lesson:kc-effort-budgets) vì thế gặp lại chuyện trên: có cách chia mức suy nghĩ nằm trên đường biên mà không giá $\lambda$ nào chọn tới. Ở [R17](lesson:rl-constraints-risk), không hệ số phạt nào tự chỉ ra tỉ lệ trộn hai policy tiêu vừa đúng ngân sách. Cả hai bài khuyên như nhau: đã có ngân sách thì viết thẳng nó vào bài toán.
:::

## MI1.4 | Trọng số thật nằm ở cách lấy mẫu và cách chia

Tới đây ta coi như đặt $w$ bao nhiêu thì được bấy nhiêu. Trong mã thì khác. Bạn mở file cấu hình, thấy hai miền cùng hệ số $1$ và yên tâm rằng chúng ngang nhau, trong khi còn hai thứ nữa đang lặng lẽ nhân vào trọng số.

Thứ nhất là tần suất lấy mẫu. Nếu mỗi batch chọn miền $d$ với xác suất $\rho_d$, rồi nhân loss trung bình của miền ấy với $\lambda_d$, thì mục tiêu kỳ vọng là $\sum_d\rho_d\lambda_d L_d$. Trọng số hiệu dụng của miền $d$ vì thế là $\rho_d\lambda_d$. Muốn nó bằng trọng số mong muốn $w_d$, ta đặt $\lambda_d=w_d/\rho_d$.

Phép chia ấy là importance weight ở F1.6: tỉ lệ ta muốn chia cho tỉ lệ ta thật sự lấy mẫu. Nó cũng mang theo hai lưu ý cũ. Miền nào bạn cần thì phải có $\rho_d>0$: chưa bao giờ lấy mẫu thì nhân hệ số bao lớn cũng vẫn là không có thông tin. Còn $\rho_d$ rất nhỏ thì hệ số bù sẽ lớn, kéo theo gradient nhiễu hơn.

Thứ hai là cách lấy trung bình. Lấy một batch cố định có một câu trả lời miền A dài 1000 token và một câu miền B dài 100 token. Nếu chia đều trên mọi token, A chiếm $1000/1100=10/11$ và B chỉ còn $1/11$. Nếu tính trung bình riêng từng miền rồi mới gộp, mỗi bên được $1/2$. Dữ liệu y nguyên, chỉ đổi cách chia mà mục tiêu đã khác.

Các phần này mới chỉ là *hệ số*. Chúng chưa cho biết gradient bên nào lớn hơn hay miền nào tiến bộ nhanh hơn. Khi độ dài thay đổi ngẫu nhiên giữa các batch, mẫu số cũng ngẫu nhiên, và kỳ vọng của một tỉ số nói chung khác tỉ số của hai kỳ vọng. Lúc đó hãy tính trên đại lượng mà mã nguồn thật sự dùng. [PG5](lesson:pg-weighting) và [TM2](lesson:tm-selection-bias) nói kỹ về cách chia sau khi đã áp mặt nạ.

## MI1.5 | Đổi đơn vị là đổi luôn mục tiêu

Còn một thứ nữa cũng nhân vào trọng số là đơn vị đo. RM5 đã gặp nó khi một tiêu chí đổi từ thang 1 sang thang 10 và người thắng đổi theo.

Với loss cũng vậy. Lấy lại hai loss bình phương, giữ hệ số ngang nhau, nhưng đo $L_A$ bằng một đơn vị nhỏ hơn 100 lần, tức là nhân $L_A$ với $100$. Loss trộn giờ tỉ lệ với $100L_A+L_B$, nên phần của A là $w=100/101$. Thay vào $\theta^*=2w-1$, điểm tối ưu nhảy từ $0$ lên $\theta=99/101$, gần như chiều hẳn theo A. Ta không đụng tới trọng số nào, vậy mà phương án dung hòa đã khác.

Vì thế nhiều người chuẩn hóa loss theo giá trị ban đầu hoặc theo độ lớn gradient. Làm vậy được, miễn bạn ghi lại, vì đó cũng là một quy tắc phân bổ mới. Với Adam hay momentum, bước cập nhật còn phụ thuộc lịch sử, nên nhân loss lên cũng không giống hệt việc tăng learning rate. Cách chắc chắn nhất là luôn xem điểm từng miền bên cạnh loss chung.

Dùng curriculum, tức thay đổi $\rho_d$ theo thời gian, cũng là thay đổi mục tiêu theo thời gian. Nếu việc phân bổ tự điều chỉnh theo tiến bộ đo được, hãy coi nó như một bộ điều khiển và ghi lại độ trễ, nhiễu của phép đo, mức lấy mẫu tối thiểu cho mỗi miền, cùng lượng tính toán đã tiêu.

Khi một miền vẫn tụt, đừng vội gọi đó là "xung đột". [MR3](lesson:mr3) tách riêng ba thứ hay bị gộp dưới cái tên ấy: tỉ lệ token, tốc độ học và phản hồi đến muộn. Ngược lại, loss thấp ở một miền cũng chưa hẳn là học tốt, khi teacher miền đó sai hoặc thước đo không phản ánh kỹ năng bạn cần giữ.

## MI1.6 | Viết quy ước trước khi bấm chạy

Từ các mục trên, bạn có sẵn danh sách những thứ cần chốt trước khi huấn luyện: dữ liệu của từng miền, phiên bản teacher, định nghĩa và đơn vị của loss, xác suất lấy mẫu, hệ số nhân, cách lấy trung bình, và các ràng buộc. Lưu điểm chất lượng và mức khớp teacher thành hai bảng riêng.

Ngưỡng thì chọn trên tập validation, tập test cuối để dành cho lần xác nhận. Nếu một ràng buộc không đạt, hãy báo rõ là không đạt thay vì khoe điểm trung bình đẹp nhất. Khi quét trọng số, kể cả những lựa chọn đã bị loại và chi phí tìm kiếm.

Cuối cùng, khi một lần chạy cho kết quả đáng thất vọng, ba câu hỏi sau giúp bạn khoanh vùng lỗi:

1. Phương án dung hòa ta đang tối ưu có đúng là điều ta cần không? Đây là lỗi *đặt đề*.
2. Phương án ấy có làm được không, với họ mô hình này và thông tin đầu vào này? Đây là chuyện *khả thi*.
3. Các bước cập nhật có đang thật sự làm mục tiêu giảm không? Đây là chuyện *tối ưu*.

Mời thêm teacher chỉ đổi nguồn hướng dẫn, nên bạn vẫn phải trả lời đủ ba câu này.

[[24 code]]
.title MI1 · Hai nhiệm vụ, một tham số
.prompt Trước khi chạy, hãy tự tính $\theta^*$ và cặp loss cho $w$ bằng $0$; $0{,}25$; $0{,}5$; $0{,}75$; $1$. Sau đó đoán xem với ba phương án rời rạc, cột nào nhỏ nhất ở từng trọng số.

Chạy xong, đổi $(1{,}2;1{,}2)$ thành $(0{,}9;0{,}9)$ và xem lần này phương án giữa có được chọn không.
.explain Dòng "after scaling A by 100" cho $\theta\approx0{,}980$, đúng bằng $99/101$. Ở phần ba phương án, cột giữa luôn là $1{,}2$ và không bao giờ nhỏ nhất. Hai dòng cuối là tỉ lệ $10/11$ và $1/11$ khi chia theo token, so với $1/2$ khi chia theo miền.
[[/]]

## MI1.7 | "Mọi miền đều giữ được" cần bằng chứng riêng

Có một bước nhảy rất hay gặp trong báo cáo: "ta đã đặt trọng số cho cả ba miền, trung bình tăng, vậy cả ba miền đều được giữ". Trọng số là thứ bạn *yêu cầu* lúc huấn luyện. Câu "mọi miền đều giữ được" là điều phải *đo*, trên từng miền, với một tập đánh giá, một mô hình để so và một mức sụt giảm chấp nhận được.

Trung bình tăng vẫn có thể đi kèm một miền bị hại, hoặc một miền chưa đủ dữ liệu để kết luận.

[SY1](lesson:sy-retention-evidence) làm một ví dụ ba miền có khoảng tin cậy, và phân biệt việc dựng khoảng tin cậy đồng thời cho cả ba với việc kiểm định rằng cả ba cùng đạt. Nếu bạn chấp nhận mất một chút, hãy ghi mức ấy ra, đừng để một trọng số nhỏ ngầm nói hộ. Kết luận khi ấy là "không kém hơn quá mức đã định", chưa phải "bằng nhau". Dừng ở một điểm Pareto lúc huấn luyện không thay được phép đo này.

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

Từ đầu bài, "nhiệm vụ" vẫn được hiểu là miền. Nhiều mô hình hiện nay còn cho chọn mức suy nghĩ (effort): thấp, vừa, cao. Với $3$ miền và $3$ mức, số ô phải theo dõi tăng từ ba lên chín, mỗi ô có chất lượng và chi phí riêng. Một loss chung càng dễ che mất ô đang hỏng.

Cách lấy mẫu lúc này là $\rho(d,e)$, xác suất gặp miền $d$ ở mức $e$. Đừng mặc nhiên tách nó thành $\rho(d)\rho(e)$: có thể bài khó luôn đi với mức cao. Độ dài câu trả lời lại thay đổi theo mức, nên chia theo token hay theo câu cũng đổi trọng số hiệu dụng, đúng như [PG5](lesson:pg-weighting) đã phân tích.

Ngân sách token cũng có nhiều cách đưa vào, và chúng cho lời giải tối ưu khác nhau: thay reward khi vượt ngưỡng, phạt tuyến tính theo số token, hoặc giới hạn cứng cho từng yêu cầu. [KC1](lesson:kc-effort-budgets) có ví dụ một policy được reward ưa chuộng dù $10\%$ yêu cầu của nó vượt ngân sách, vì giới hạn *chi phí kỳ vọng* khác hẳn giới hạn *từng yêu cầu*. Có đủ teacher cho chín ô vẫn chưa nói được rằng cả chín ô đều được giữ; bạn phải đo từng ô.

[[31 quiz]]
.qs
Q: $L_A=(\theta-1)^2$, $L_B=(\theta+1)^2$, trọng số của A là $w=0{,}8$, của B là $0{,}2$. Loss trộn nhỏ nhất tại $\theta^*$ bằng bao nhiêu?
A) $0$
B) $-0{,}6$
*C) $0{,}6$
D) $0{,}8$
>A) $0$ là điểm tối ưu khi hai trọng số bằng nhau. Ở đây A nặng hơn, nên điểm tối ưu phải lệch về phía đích $1$ của A.
>B) Bạn đã gán $0{,}8$ cho B. Với $w$ là trọng số của A, đặt $2\theta+2-4w=0$ thì $\theta^*$ ra số dương.
>D) Bạn đã lấy luôn $\theta^*=w$, quên rằng đích của B là $-1$: $0{,}8\cdot1+0{,}2\cdot(-1)=0{,}6$.
E: Đạo hàm $2\theta+2-4w=0$ cho $\theta^*=2w-1=0{,}6$, cũng là trung bình có trọng số của hai đích: $0{,}8\cdot1+0{,}2\cdot(-1)$. A nặng hơn nên điểm tối ưu nghiêng về $1$, nhưng B vẫn kéo nó lại.
S: MI1.2

Q: Ở ví dụ một tham số với hai trọng số bằng nhau, tại $\theta=0$ gradient của A là $-2$, của B là $+2$, nên gradient trộn bằng $0$. Kết luận nào đúng?
*A) Hai nhiệm vụ giằng co, mỗi loss vẫn bằng $1$
B) Cả hai nhiệm vụ đã đạt loss thấp nhất là $0$
C) Đã xong việc, chỉ cần theo dõi loss chung
D) Không họ mô hình nào giải được cả hai việc
>B) Gradient bằng 0 không có nghĩa loss bằng 0. Thay $\theta=0$ vào thì $L_A=L_B=1$, chẳng bên nào đạt đích.
>C) Loss chung đứng yên vì hai lực kéo bằng nhau, không phải vì từng việc đã tốt. Con số gộp đang che hai loss bằng 1.
>D) Chỉ họ một tham số này mới bế tắc. Cho mỗi nhiệm vụ một tham số riêng thì cả hai loss về 0 ngay.
E: Hai lực kéo bằng nhau và ngược chiều nên mô hình đứng yên, dù cả hai loss vẫn bằng 1. Đây là điểm dừng Pareto của họ mô hình này; một họ có hai tham số riêng vẫn giải được cả hai việc.
S: MI1.3

Q: Bạn tìm được cực tiểu toàn cục của $\sum_d w_dL_d$, với mọi $w_d>0$. Điều nào chắc chắn đúng về điểm này?
A) Mỗi nhiệm vụ đạt loss thấp nhất của riêng nó
B) Đổi trọng số sẽ tìm ra mọi điểm Pareto khác
C) Checkpoint mạng nơ-ron cũng có tính chất ấy
*D) Không phương án khả thi nào trội hơn hẳn nó
>A) Tổng có trọng số chỉ chọn một cách dung hòa. Ở ví dụ một tham số, cực tiểu tại $\theta=0$ vẫn để cả hai loss bằng 1.
>B) Đó là chiều ngược lại, và nó không đúng: ví dụ ba phương án có một điểm Pareto mà không trọng số nào chọn.
>C) Kết quả chỉ nói về cực tiểu toàn cục. Mạng nơ-ron thường dừng ở một điểm gradient nhỏ hoặc khi hết số bước.
E: Nếu có phương án hơn hẳn, tổng có trọng số dương của nó phải nhỏ hơn, trái với việc ta đang ở cực tiểu toàn cục. Chiều ngược lại thì sai: có điểm Pareto mà quét trọng số không bao giờ chọn.
S: MI1.3

Q: Ba phương án có cặp loss $(0;2)$, $(1{,}2;1{,}2)$ và $(2;0)$. Quét trọng số $w$ của tổng tuyến tính, có lúc nào phương án giữa được chọn không?
A) Có, vì nó là Pareto nên có trọng số chọn nó
*B) Không, ở mọi $w$ luôn có một đầu cho tổng $\le1$
C) Có, khi $w$ nằm trong khoảng $0{,}4$ tới $0{,}6$
D) Không, vì phương án giữa không là Pareto
>A) "Pareto thì có trọng số chọn" chỉ đúng khi tập phương án lồi. Ở đây phương án giữa luôn cho $1{,}2$ và luôn thua một trong hai đầu.
>C) Ngay tại $w=0{,}5$, hai đầu cho tổng 1, vẫn nhỏ hơn $1{,}2$. Lệch khỏi $0{,}5$ thì một đầu còn nhỏ hơn nữa.
>D) Không phương án nào hơn hẳn phương án giữa, nên nó vẫn là Pareto. Nó chỉ không được tổng tuyến tính chọn.
E: Phương án giữa luôn cho $1{,}2$. Hai đầu cho $2(1-w)$ và $2w$, trung bình bằng 1, nên số nhỏ hơn không vượt quá 1. Phương án giữa vẫn là Pareto; tập phương án không lồi nên tổng tuyến tính không với tới nó.
S: MI1.3

Q: Miền toán được lấy mẫu ở 20% số batch, miền code ở 80%, và loss của code nhân hệ số $\lambda=1$. Muốn hai miền có trọng số hiệu dụng bằng nhau, hệ số của toán phải là bao nhiêu?
A) $0{,}25$
B) $1$
*C) $4$
D) $5$
>A) Bạn đã đảo tỉ lệ. Toán xuất hiện ít hơn bốn lần, nên mỗi lần xuất hiện phải được nhân lớn hơn chứ không nhỏ hơn.
>B) Cùng hệ số chưa phải cùng trọng số. Trọng số hiệu dụng là $\rho_d\lambda_d$: toán mới có $0{,}2$, code có $0{,}8$.
>D) Bạn đã lấy $1/\rho$ của toán nhưng quên code cũng có $\rho=0{,}8$. Khi đó toán được 1, code chỉ được $0{,}8$.
E: Trọng số hiệu dụng là $\rho_d\lambda_d$. Code có $0{,}8\cdot1=0{,}8$, nên toán cần $0{,}2\cdot\lambda=0{,}8$, tức $\lambda=4$. Cách bù này chỉ dùng được khi $\rho_d>0$, và hệ số càng lớn thì gradient càng nhiễu.
S: MI1.4

Q: Một batch có một câu miền A dài 600 token và một câu miền B dài 200 token. Chia loss trung bình đều trên mọi token thì A chiếm bao nhiêu phần?
*A) $3/4$
B) $1/2$
C) $1/4$
D) $1/3$
>B) $1/2$ là khi tính trung bình riêng từng miền rồi mới gộp. Chia đều trên mọi token thì câu dài hơn chiếm nhiều hơn.
>C) $1/4$ là phần của B, $200/800$. A có 600 trong tổng 800 token.
>D) Bạn đã lấy $200/600$, tức tỉ số của B so với A. Phần của A là 600 chia cho tổng 800 token.
E: Chia trên mọi token thì token nào cũng nặng như nhau, nên A được $600/800=3/4$. Tính riêng từng miền rồi gộp thì mỗi bên $1/2$. Đây mới là hệ số trong loss; gradient của A lớn cỡ nào là chuyện phải đo thêm.
S: MI1.4
[[/]]
