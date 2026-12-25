@lesson mr5 | MR5 | MR5 · Gradient Conflict và Optimizer Update Conflict
@sig meaning.h3.mathdeep.anim.conceptlab.h3.ul.code.anim.h3.p.warn.reflist.h3.p.p.p.p.p.p.h3.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Gradient hòa thuận mà bước cập nhật vẫn gây hại
@short
Xung đột gradient và cập nhật
@lede
Hai nhiệm vụ có gradient chẳng hề chống nhau, vậy mà sau một bước AdamW, một nhiệm vụ lại tệ đi. Thủ phạm nằm ở đâu? Câu trả lời ở giữa gradient và bước đi thật sự của tham số.
@studio
- Một bạn nói: "Tích vô hướng bằng 0 nên bước này vô hại với miền A." Dùng ví dụ đi theo phương tiếp tuyến trong bài để chỉ cho bạn ấy chỗ sai.
- Tự suy giới hạn độ dài bước từ tính trơn của loss, rồi tính lại mức tăng $0{,}5\alpha^2$ trong phản ví dụ bậc hai.
- Lập một bảng theo dõi cho lần huấn luyện của bạn: gradient, đề xuất của optimizer, bước sau khi chiếu, sau weight decay, sau làm tròn, và bằng chứng độc lập rằng kỹ năng cũ còn nguyên.
@body

[[0 meaning]]
.why Dạy một student từ nhiều teacher là tối ưu nhiều mục tiêu cùng lúc. Bài này nối ba ý: đánh đổi Pareto giữa các nhiệm vụ, sửa gradient kiểu PCGrad, và chiếu thẳng bước cập nhật. Mấu chốt là momentum và cách co giãn của Adam có thể làm bước đi khác hẳn gradient.
.learn
- Viết điều kiện để một bước cập nhật không làm tăng loss của từng miền, ở xấp xỉ bậc một.
- Phân biệt gradient $g$ với bước đi thật $\Delta\theta$, trong SGD và trong AdamW.
- Thiết kế thí nghiệm có kiểm soát trạng thái optimizer và độ chính xác số học.
.pre F4 về momentum và Adam, MR3 về trọng số loss của từng miền, chương 6 về học từ nhiều teacher, U19 về cách lần từ triệu chứng ra nguyên nhân.
.next MR6 xét chính cái đích mà teacher đưa ra, MR9 về đánh giá, MR10 về cách dựng một nghiên cứu.
[[/]]

## MR5.1 | Bước này có làm miền nào thiệt không?

Sau mỗi bước, tham số dịch đi một đoạn $\Delta\theta$. Với một bước rất ngắn, ta có thể coi mặt loss quanh chỗ đang đứng là phẳng, và khi ấy loss đổi một lượng bằng tích vô hướng của gradient với đoạn vừa dịch. [OP1](lesson:opt-dynamics) đã dùng phép tính này cho một loss duy nhất. Giờ có nhiều miền dùng chung một bước đi, nên ta làm lại nó cho từng miền:

[[2 mathdeep]]
% công thức (giữ nguyên): \mathcal L_d(\theta+\Delta\theta)\approx\mathcal L_d(\theta)+g_d^\top\Delta\theta,\qquad g_d^\top\Delta\theta\le0
.name Điều kiện bậc một để loss của miền $d$ không tăng
.read
- g_d :: Gradient của loss miền $d$, tính tại tham số hiện tại. Nó chỉ hướng làm loss ấy tăng nhanh nhất.
- \Delta\theta :: Bước đi thật mà optimizer sắp thực hiện, chứ không phải gradient.
.whole Nhân vô hướng gradient của miền với bước đi. Kết quả âm thì loss miền ấy giảm, dương thì tăng, ít nhất là khi bước đi rất nhỏ.
.intuition Với SGD thuần, bước đi luôn ngược chiều gradient. Qua momentum, qua co giãn từng tọa độ, rồi qua weight decay, hướng đi có thể lệch hẳn.
.origin UP-MOPD đề xuất chiếu ngay trên bước đi mà optimizer tạo ra. Đây là điều kiện cục bộ ở bậc một, nên nó chưa hứa gì về điểm số trên dữ liệu mới.
[[/]]

Chẳng hạn miền $d$ có gradient $(1,0)$. Bước $(-0{,}1;0{,}2)$ cho tích $-0{,}1$, nên loss miền ấy giảm khoảng $0{,}1$. Bước $(0{,}1;0{,}2)$ thì ngược lại, làm nó tăng khoảng ngần ấy.

[[3 anim]]
% scene=pareto id=anim-mr5-1
.lens Hai mục tiêu kéo tham số về hai phía. Đi dọc đường biên, bạn đổi bao nhiêu ở mục tiêu này để lấy bao nhiêu ở mục tiêu kia?
[[/]]

[[4 conceptlab]]
% model=adam id=mr5-lab-1
.lens Giữ gradient không đổi rồi tăng số bước. So hai trung bình động trước và sau khi sửa lệch: hướng đi của Adam dựa vào cái nào?
[[/]]

## MR5.2 | Bốn đối thủ cần có mặt trong cùng một bảng

Khi một bài báo nói "phương pháp của tôi giảm xung đột", hãy hỏi nó đã được so với ai. Mỗi đối thủ dưới đây loại đi một cách giải thích khác:

- **Trộn loss thông thường**, thử cả ba kiểu lấy trung bình: theo token, theo câu trả lời, theo miền.
- **Sửa gradient thô**, như PCGrad: khi hai gradient chống nhau, cắt khỏi gradient này phần đi ngược gradient kia, rồi mới đưa cho optimizer.
- **Chiếu bước cập nhật**, sau khi AdamW đã dựng xong bước đề xuất.
- **Đối chứng cùng chi phí**: cùng số token, số batch, số lần chạy xuôi ngược và thời gian thực.

Đoạn mã sau minh họa cách thứ ba với một miền duy nhất.

[[7 code]]
.title Kéo bước cập nhật về phía an toàn
.prompt Gradient của miền là $(1,0)$, optimizer đề xuất bước $(0{,}3;-1)$. Tính tích vô hướng, đoán xem bước này có hại cho miền không, rồi tự tìm bước gần nhất không còn gây hại.
.explain Tích vô hướng trước khi chiếu là $0{,}3$, sau khi chiếu là $0$: phần đi ngược lợi ích của miền đã bị cắt, phần còn lại giữ nguyên. Đoạn mã chỉ xử lý một ràng buộc. Có nhiều miền thì phải giải chung các ràng buộc, và lời hứa "không tăng loss" vẫn chỉ đúng ở bậc một.
[[/]]

[[8 anim]]
% scene=ravine id=anim-mr5-2
.lens Bật momentum rồi nhìn quả bóng: có lúc nó đi theo đà cũ, không theo độ dốc ngay dưới chân. Đó chính là chỗ bước đi và gradient tách nhau.
[[/]]

## MR5.3 | Cả cách làm tròn số cũng cần kiểm soát

Optimizer chưa phải chặng cuối. Tính xong bước đi rồi, nó còn phải được ghi vào trọng số, mà trọng số thường được lưu hai bản: bản chính FP32 để optimizer cập nhật, và bản làm tròn BF16 để chạy mô hình. *From Gradients to Capabilities* báo cáo rằng hai bản này cho hành vi khác nhau. Vì vậy khi đánh giá một bước cập nhật, hãy đo cả bản chính xác cao lẫn bản sẽ thật sự triển khai. Chỉ nhìn cosine giữa các gradient thô rồi suy ra hiệu quả là bỏ qua cả quãng đường ở giữa.

:::warn Hai bài báo, hai hoàn cảnh
Open-MOPD thấy mất cân bằng ngân sách token là vấn đề lớn trong benchmark của họ. UP-MOPD thấy chiếu bước cập nhật có lợi trong một benchmark khác. Cả hai có thể cùng đúng, nhưng chưa ai chỉ ra nút thắt chung cho mọi hệ thống.
:::

[[12 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## MR5.4 | Ví dụ tính tay: không ai chống ai, vẫn có người thiệt

Lấy hai nhiệm vụ có gradient $g_1=(1,0)$ và $g_2=(0,1)$. Chúng vuông góc, cosine bằng 0, chẳng có dấu hiệu xung đột nào. Gradient trộn đều là $(0{,}5;0{,}5)$, và SGD đi theo $(-0{,}5;-0{,}5)$ sẽ làm cả hai loss giảm. Nhưng giả sử optimizer còn giữ đà lớn từ các batch trước, khiến bước đề xuất thành $(0{,}3;-1)$. Khi đó $g_1\cdot\Delta\theta=0{,}3>0$: loss của nhiệm vụ 1 tăng. Gradient hôm nay vô tội, chính quá khứ nằm trong momentum gây ra chuyện này. Nó cũng là chiếc xe đang lăn ở [MT3](lesson:mt-continuation-retention), kéo ngược lại rồi mà vẫn trôi thêm một đoạn.

Để chữa, ta cắt khỏi bước đề xuất đúng phần nằm dọc theo $g_1$, vì chỉ phần ấy làm loss 1 tăng:

$$\Delta\theta'=\Delta\theta-\frac{g_1\cdot\Delta\theta}{\|g_1\|^2}\,g_1$$

Đây là phép chiếu ở [LA2](lesson:la-projection): phân số cho biết cái bóng của $\Delta\theta$ trên hướng $g_1$ dài gấp mấy lần $g_1$. Thay số, ta trừ đi $0{,}3\times(1,0)$ và được $(0;-1)$, đúng như đoạn mã.

:::slow Khi gradient không nằm gọn trên một trục
Lấy $g=(1,1)$ và bước đề xuất $(1;-0{,}5)$. Tích vô hướng là $1-0{,}5=0{,}5$, dương, nên bước này có hại. Bình phương độ dài của $g$ là $2$, vậy hệ số cần cắt là $0{,}5/2=0{,}25$. Trừ $0{,}25\times(1,1)$, ta còn $(0{,}75;-0{,}75)$. Nhân lại với $g$ được $0$. Cả hai tọa độ đều phải nhường một chút, và nhường bằng nhau, vì $g$ nghiêng đều về cả hai.
:::

Kiểm tra nhiệm vụ 2: $g_2\cdot\Delta\theta=-1\le0$, ổn. Ở đây một lần chiếu là đủ vì hai ràng buộc vuông góc. Thông thường, chiếu theo ràng buộc thứ hai có thể phá ràng buộc thứ nhất, và duyệt các miền theo thứ tự khác lại ra kết quả khác. Chiếu lần lượt như vậy là một mẹo gần đúng. Nghiệm cần tìm là bước **gần bước đề xuất nhất** mà thỏa mọi ràng buộc cùng lúc. Khi mô tả phương pháp, hãy ghi rõ dùng bộ giải nào, dung sai bao nhiêu, và mỗi miền tốn thêm mấy lần chạy ngược.

Giả sử mọi tích vô hướng đều không dương. Thế vẫn chưa đủ để yên tâm, vì ta mới chỉ nhìn bậc một. Số hạng kế tiếp trong khai triển là $\tfrac12\Delta\theta^\top H\Delta\theta$, với $H$ là ma trận độ cong. Loss cong mạnh thì số hạng này lấn át phần giảm. Có một cách kiểm tra đơn giản: thu nhỏ bước đi theo vài tỉ lệ rồi đo loss trước và sau, trên chính batch đã dùng để dựng ràng buộc. Nếu dự đoán sai ở bước lớn mà đúng ở bước nhỏ, lỗi thuộc về độ cong, chưa chắc phép chiếu sai. Còn điểm trên dữ liệu mới thì vẫn phải đo riêng.

Adam còn làm câu chuyện rắc rối thêm. Nó nhớ hai thứ, trung bình của gradient và trung bình của bình phương gradient, rồi co giãn từng tọa độ riêng. Vì thế khi bạn đổi trọng số loss của một miền giữa chừng, bộ nhớ vẫn còn giữ thang cũ và phải mất một lúc mới quên, như [OP2](lesson:opt-adaptive) đã chỉ ra. Nó không giống việc chỉ đổi tốc độ học ở bước này. AdamW còn cộng thêm phần weight decay. Nếu bạn chiếu xong rồi mới cộng decay, bước cuối cùng có thể lại vi phạm ràng buộc. Báo cáo nên nói rõ "bước đề xuất" gồm những phần nào, và trạng thái optimizer được cập nhật bằng gradient gốc hay gradient đã sửa.

Rồi đến làm tròn. Quanh giá trị 1, hai số BF16 liền nhau cách nhau tới $1/128$ ([S3](lesson:sys-precision)). Một thay đổi nhỏ hơn thế có thể nằm trong bản FP32 mà không đủ để bản BF16 nhảy sang số kế tiếp, nên bản dùng để chạy mô hình không hề nhúc nhích. Nhật ký thì báo tiến bộ, loss thực tế thì đứng im. Hãy so ba bản trên cùng một batch: bản chính, bản đã ép kiểu, và bản nạp lại từ checkpoint. Nếu một thí nghiệm đổi cả định dạng số lẫn cách lấy trung bình loss, đừng quy hết khác biệt cho optimizer.

Muốn biết phần nào thực sự có tác dụng, dựng một bảng nhỏ gồm ba trục: SGD hay AdamW, sửa gradient hay chiếu bước cập nhật, FP32 hay BF16 khi chạy xuôi. Giữ nguyên teacher, prompt và số token được tính loss. Đo tích vô hướng, mức đổi loss thật, độ lớn phần bị sửa, và tỉ lệ ràng buộc bị vi phạm sau khi lưu rồi nạp lại checkpoint. Thêm một đối chứng chỉ giảm tốc độ học, phòng khi phương pháp thắng đơn giản vì bước đi ngắn lại. Nếu trung bình tăng mà miền yếu nhất tụt, hãy nói ra. Giảm xung đột là một chẩn đoán về tối ưu; năng lực có được chuyển giao tốt hơn không thì phải đánh giá riêng.

## MR5.5 | Đo trên đúng bước đã đi

Các phép thử ở trên chỉ có giá trị khi bạn đo đúng thứ optimizer đã làm. Có một kiểu thành công giả rất dễ mắc: nhật ký ghi tích vô hướng của gradient đã chiếu, trông đẹp, trong khi optimizer áp dụng một hướng khác. Để tránh, hãy lưu bước đề xuất trước và sau **từng** phép biến đổi, kể cả weight decay và ép kiểu khi lưu, rồi tính lại mọi tích vô hướng trên đúng phần tham số đã thay đổi. Khi nhiều ràng buộc gần như trùng nhau, theo dõi thêm độ lớn gradient và dung sai số học, kẻo bạn chia cho một số gần 0. Những việc này chỉ cho biết cài đặt có đúng không, còn phương pháp có tăng điểm benchmark không thì phải đo riêng.

## MR5.6 | Khớp teacher hơn mà làm bài kém đi

Xung đột không chỉ xảy ra giữa hai miền. Nó có thể nằm ngay giữa hai mục tiêu của cùng một miền: làm bài đúng và khớp teacher. Mục 6.11 đã có một ca như vậy: teacher muốn tăng logit của lựa chọn A, trong khi reward lại thưởng cho B. Gọi logit ấy là $z$, với hai gradient của hai đại lượng ta đều muốn **tăng**: $g_{\text{task}}=-0{,}1875$ và $g_{\text{KD}}\approx0{,}41198$. Cộng theo công thức $g_{\text{task}}+0{,}5\,g_{\text{KD}}$ được $-0{,}1875+0{,}20599\approx+0{,}01849$. Tổng dương nên $z$ tăng một chút. Student khớp teacher hơn, nhưng reward của nhiệm vụ lại giảm, vì gradient của nó âm. Nhìn tổng thì không thấy chuyện này; phải ghi riêng $g_{\text{task}}\cdot\Delta z$ và $g_{\text{KD}}\cdot\Delta z$ trên bước đi thật.

Với AdamW hoặc momentum, hãy tính các tích ấy **sau** khi optimizer đã biến đổi xong. Khi so hai biến thể, chẳng hạn học theo đích cuối và học theo độ dịch chuyển ở MR6, nhớ giữ cùng trạng thái optimizer. Nếu một nhánh khởi động lại optimizer còn nhánh kia thì không, kết quả đã lẫn cả ảnh hưởng của việc khởi động lại. Và luôn báo riêng chất lượng làm bài với loss khớp teacher.

## MR5.7 | Gradient bằng 0 chưa có nghĩa là đã học xong

Bạn nhìn bảng theo dõi, thấy gradient tổng đúng bằng 0, và rất dễ nghĩ mọi nhiệm vụ đã xong. Thử với $L_A=(\theta-1)^2$ và $L_B=(\theta+1)^2$ tại $\theta=0$. Hai gradient là $-2$ và $+2$, cộng đều thì triệt tiêu, nhưng cả hai loss vẫn bằng $1$. Hai nhiệm vụ đang giằng co bằng sức nhau, chưa ai được thỏa mãn, giống hai đầu sợi dây ở MT3.4. Điểm này là một thỏa hiệp Pareto trong ví dụ nhỏ của ta. Với hàm không lồi thì tổ hợp gradient bằng 0 còn chưa đủ để kết luận là tối ưu Pareto toàn cục.

[MI1](lesson:mi-objectives) tách nghiệm tối ưu toàn cục khỏi điều kiện cục bộ, và đưa ra một ví dụ hữu hạn có điểm Pareto mà không bộ trọng số nào chọn được. Khi đánh giá phép chiếu, bạn vẫn cần hai phép đo quen thuộc: chất lượng trên dữ liệu mới và bước đi thật sau optimizer. Muốn ưu tiên miền nào hơn miền nào là một quyết định riêng, phép chiếu không quyết hộ bạn.

## MR5.8 | Bước dài bao nhiêu thì vẫn an toàn?

Điều kiện $g_d\cdot\Delta\le0$ chỉ nói về đường thẳng tiếp xúc với loss. Muốn nói về một bước dài hữu hạn, ta cần biết loss cong tới đâu. Giả sử gradient của $L_d$ không đổi quá nhanh: hệ số trơn là $L>0$ trên suốt đoạn đường đi. Khi đó bổ đề giảm (descent lemma) cho

$$L_d(\theta+\Delta)-L_d(\theta)\le g_d\cdot\Delta+\frac{L}{2}\|\Delta\|^2$$

Số hạng đầu là phần lợi bậc một, số hạng sau là cái giá xấu nhất do độ cong. Vế phải không dương là **điều kiện đủ** để loss này không tăng. Viết $\Delta=\alpha u$ với $\alpha\ge0$ là độ dài bước và $u$ là hướng thỏa $g_d\cdot u<0$. Vế phải thành $\alpha\,(g_d\cdot u)+\tfrac L2\alpha^2\|u\|^2$. Cho nó không dương, chia cả hai vế cho $\alpha>0$ rồi chuyển vế, ta được khoảng an toàn:

$$0\le\alpha\le\frac{-2\,(g_d\cdot u)}{L\,\|u\|^2}$$

Hướng càng có lợi thì được bước càng dài; loss càng cong thì phải bước càng ngắn. Thử đi thẳng theo $u=-g_d$: tử số là $2\|g_d\|^2$, mẫu số là $L\|g_d\|^2$, còn lại $2/L$, đúng ngưỡng learning rate mà [CA2](lesson:ca-curvature) đã tìm ra cho gradient descent. Có nhiều miền thì lấy giới hạn chặt nhất. Nhớ rằng đây là lời hứa về chính hàm loss ấy, trong vùng mà hệ số $L$ còn đúng. Nó không nói gì về độ chính xác, reward hay dữ liệu lạ.

Nếu $g_d\cdot u=0$, khoảng an toàn co lại còn đúng một điểm $\alpha=0$. Lấy $L(x,y)=x+0{,}5(x^2+y^2)$ tại gốc $(0,0)$, gradient là $(1,0)$. Đi theo hướng $(0,1)$, tích vô hướng bằng 0, ràng buộc bậc một thỏa mãn. Nhưng thay $x=0$, $y=\alpha$ vào thì loss tăng đúng $0{,}5\alpha^2$ với mọi $\alpha\ne0$. Đi sát mép của vùng cho phép vẫn có thể gây hại.

## MR5.9 | "Gần nhất" là gần theo thước nào?

UP-MOPD v1 dựng bước đề xuất từ trạng thái optimizer, rồi tìm bước gần nhất theo khoảng cách Euclid mà thỏa các ràng buộc bậc một. Chữ "gần nhất" phụ thuộc vào thước đo. Đổi thước, hoặc nhân một ràng buộc với hằng số trong bản xấp xỉ dùng số hạng phạt, thì nghiệm có thể đổi theo. Vậy thước đo và cách chuẩn hóa là một phần của phương pháp, cần ghi ra. Có khi bước chiếu ra bằng 0. Đó thường là dấu hiệu các gradient đang đối đầu như ở MR5.7, chưa phải mọi nhiệm vụ đã tối ưu.

Hãy lưu bốn thứ ở mỗi bước: gradient ước lượng, bước đề xuất, bước sau khi chiếu, và bước cuối cùng sau weight decay, cắt gradient và làm tròn. Ràng buộc tính từ minibatch mang theo nhiễu lấy mẫu, còn gradient cũ hay tham số bị làm tròn cũng có thể khiến ràng buộc không còn khớp với bước thật.

Rồi kiểm tra ở ba tầng, mỗi tầng trả lời một câu hỏi: mức đổi loss dự đoán, mức đổi loss đo trên cùng batch, và mức đổi trên dữ liệu độc lập. Một tích vô hướng đẹp chỉ nằm ở tầng đầu. Muốn nói kỹ năng cũ còn nguyên, bạn cần loại bằng chứng mà [SY1](lesson:sy-retention-evidence) mô tả.

:::far Bài toán soi gương với TRPO
Ở [KL2](lesson:kl-trust-geometry), TRPO cố định quãng đường được đi, đo bằng KL giữa policy cũ và mới, rồi hỏi đi hướng nào thì mục tiêu tăng nhiều nhất. Phép chiếu ở bài này đổi vai hai thứ: cố định điều kiện không miền nào thiệt, rồi hỏi bước nào lệch ít nhất so với đề xuất. Vậy thử nghĩ xem: nếu "lệch ít" cũng đo bằng KL thay vì Euclid, bước chiếu ra sẽ khác đi ở những token nào?
:::

[[32 quiz]]
.qs
Q: Ở xấp xỉ bậc một, khi nào một bước cập nhật không làm tăng loss của miền $d$?
*A) Khi $g_d\cdot\Delta\theta\le0$
B) Khi $g_d\cdot\Delta\theta>0$
C) Khi gradient có độ lớn trên 1
D) Khi tốc độ học đúng bằng 0,01
E: Loss đổi một lượng xấp xỉ $g_d^\top\Delta\theta$, nên dấu của tích vô hướng quyết định tăng hay giảm. Độ lớn gradient hay tốc độ học riêng lẻ không cho biết hướng đi.

Q: Câu nào đúng về AdamW?
A) Bước đi luôn song song và ngược chiều gradient
*B) Momentum và co giãn từng tọa độ có thể đổi hướng bước đi
C) Các bước đi không bao giờ gây xung đột giữa nhiệm vụ
D) Weight decay không góp gì vào bước đi
E: Bước đi phụ thuộc cả lịch sử gradient lẫn phần decay, nên có thể lệch xa gradient của batch hiện tại.

Q: Cho $L=x+0{,}5(x^2+y^2)$. Từ gốc, ta đi một bước $\Delta=(0,\alpha)$. Tích $g\cdot\Delta$ bằng 0, vậy loss thay đổi ra sao?
*A) Tăng $0{,}5\alpha^2$ với mọi $\alpha\ne0$
B) Giữ nguyên, vì tích vô hướng bằng 0
C) Giảm một lượng $\alpha$
D) Không đủ thông tin để tính
E: Thay $x=0$, $y=\alpha$ vào là thấy. Ràng buộc bậc một được thỏa, nhưng số hạng bậc hai dương nên bước hữu hạn vẫn làm loss tăng.

Q: Loss có hệ số trơn $L>0$, hướng $u$ thỏa $g\cdot u<0$ và $\Delta=\alpha u$. Bổ đề giảm cho điều kiện đủ nào để loss không tăng?
A) Mọi $\alpha>0$ đều được
*B) $0\le\alpha\le-2(g\cdot u)/(L\|u\|^2)$, trong vùng loss còn trơn
C) Chỉ cần $g\cdot u\le0$, bước dài bao nhiêu cũng được
D) $\alpha=L$
E: Phần lợi tăng theo $\alpha$, còn phần giá do độ cong tăng theo $\alpha^2$, nên bước quá dài sẽ mất lời hứa. Điều kiện này chỉ áp dụng cho hàm loss đang xét, không cho độ chính xác hay reward trên dữ liệu mới.

[[/]]

[[33 summary]]
.items
- Gradient có thể hòa thuận trong khi bước đi thật vẫn gây hại, vì momentum, co giãn, weight decay và làm tròn đều chen vào giữa.
- Tích vô hướng không dương chỉ là điều kiện bậc một. Bước hữu hạn còn phải tính tới độ cong.
- Khi so các optimizer, giữ cùng ngân sách huấn luyện, cùng cách đánh giá và cùng độ chính xác số học.
[[/]]
