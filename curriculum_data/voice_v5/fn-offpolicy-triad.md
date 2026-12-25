@lesson fn-offpolicy-triad | FN3 | Vì Sao Policy Gradient Off-Policy Khó: Phản Ví Dụ Hai Trạng Thái
@sig meaning.h3.p.p.anim.h3.p.formula.p.h3.p.p.h3.p.ul.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Đủ dữ liệu mà policy vẫn đứng yên
@short
Vì sao học off-policy khó
@lede
Dữ liệu có đủ mọi tình huống, giá trị của mọi hành động đều biết chính xác, đáp án thì hiển nhiên. Vậy mà policy cứ đứng ở 50%. Ai là thủ phạm?
@studio
- Hãy kể lại phản ví dụ này bằng chuyện một người chỉ được chọn một thói quen dùng chung cho cả ở nhà lẫn ở công ty. Tham số $\theta$ là gì, dữ liệu 50/50 là gì, còn "triển khai" là gì trong câu chuyện của bạn?
- Phân phối thật là $(0{,}7;\,0{,}3)$, còn dữ liệu là 50/50. Giá trị tốt nhất đạt được là bao nhiêu, và policy đứng yên thì hối tiếc bao nhiêu?
- Lập kế hoạch đo cosin giữa gradient của hai loại đề trong một hệ thống bạn biết. Nếu kết quả là $-0{,}6$, bạn sẽ thay đổi điều gì trước tiên?
@body

[[0 meaning]]
.why Khi học off-policy thất bại, ta thường đổ cho thiếu dữ liệu, critic sai hay phương sai lớn. Ví dụ trong bài này không có thứ nào trong ba thứ đó mà vẫn thất bại. Hiểu nó, bạn sẽ biết phải nhìn vào đâu khi dùng lại rollout cũ hoặc khi trộn nhiều loại đề.
.learn
- Tự dựng lại phản ví dụ hai trạng thái và tính gradient của nó.
- Nêu ba điều kiện phải cùng có mặt, và cách gỡ từng điều kiện.
- Phân biệt sửa tỉ trọng của hành động với sửa tỉ trọng của trạng thái.
.pre R3 về policy gradient, R22 về tỉ số xác suất và bộ ba nguy hiểm của hàm giá trị, U17 về trọng số cho tiền tố cũ.
.next FN4 về một dạng off-policy khác: máy sinh lệch nhẹ so với trainer.
[[/]]

## FN3.1 | Một bài toán dễ đến mức không thể sai

Có hai trạng thái. Ở cả hai, bấm trái được 1 điểm, bấm phải được 0. Đáp án là luôn bấm trái, khỏi cần suy nghĩ. Bộ dữ liệu có đủ cả hai trạng thái, mỗi bên một nửa. Ta còn biết chính xác giá trị của mọi hành động, không phải ước lượng gì. Vậy mà khi chạy policy gradient trên dữ liệu ấy, policy không nhúc nhích.

Đây là phản ví dụ của Nan Jiang, trong bài [What makes off-policy policy gradient hard](https://nanjiang.cs.illinois.edu/2026/11/17/off-pg.html). Nó đáng để làm từng bước vì đã loại sẵn mọi nghi phạm quen thuộc: không có sai số khi xấp xỉ hàm giá trị, không có bootstrap, không thiếu dữ liệu. Ở [R22](lesson:rl-offpolicy) bạn đã gặp bộ ba nguy hiểm: xấp xỉ hàm, bootstrap và dữ liệu off-policy cộng lại làm hàm giá trị tăng mãi. Hôm nay ta gặp một bộ ba khác, lần này là của policy.

[[4 anim]]
% scene=twostate id=anim-fn-offpolicy-triad-1
.lens Mỗi trạng thái kéo $\theta$ về một phía. Khi hai mũi tên dài bằng nhau, $\theta$ đi đâu được?
[[/]]

## FN3.2 | Một tham số, hai nơi kéo về hai hướng

Thủ phạm nằm trong cách ta viết policy. Nó chỉ có một tham số $\theta$ dùng chung, đi qua hàm sigmoid $\sigma$ để thành xác suất. Ở trạng thái 1, xác suất bấm trái là $\sigma(\theta)$. Ở trạng thái 2, xác suất ấy là $\sigma(-\theta)$. Tăng $\theta$ thì trạng thái 1 khá lên, còn trạng thái 2 tệ đi đúng bằng chừng ấy. Bấm trái được 1 điểm nên điểm kỳ vọng ở mỗi trạng thái chính là xác suất bấm trái. Lấy trung bình theo dữ liệu 50/50:

[[7 formula]]
% công thức (giữ nguyên): J_{\text{data}}(\theta)=\tfrac12\sigma(\theta)+\tfrac12\sigma(-\theta)=\tfrac12\quad\text{với mọi }\theta,\qquad \nabla_\theta J_{\text{data}}=0
.cap Vì $\sigma(\theta)+\sigma(-\theta)=1$, mục tiêu trên dữ liệu là một đường nằm ngang. Đường nằm ngang thì không có dốc để leo.
[[/]]

Giờ giả sử lúc triển khai, hệ thống luôn ở trạng thái 1. Cách làm đúng quá rõ: cho $\theta$ thật lớn và ăn trọn 1 điểm. Nhưng dữ liệu thì không biết điều đó. Từng trạng thái đều có gradient rõ ràng, nhưng hai bên luôn đổi với cùng tốc độ và ngược chiều nhau, nên tổng bằng đúng 0 ở mọi $\theta$, kể cả khi bạn bắt đầu ở chỗ khác. Lab chạy 2.000 bước: $\theta$ vẫn là 0, giá trị vẫn $0{,}5$. Chỉ cần sửa tỉ trọng trạng thái về đúng phân phối thật, $\theta$ lên $6{,}90$ và giá trị lên $0{,}999$.

## FN3.3 | "Ví dụ này cực đoan quá"

Bạn có thể phản đối: ngoài đời đâu ai triển khai chỉ một trạng thái mà huấn luyện 50/50. Vậy ta cho lệch ít thôi. Phân phối thật là $(0{,}5+\varepsilon;\,0{,}5-\varepsilon)$, dữ liệu vẫn 50/50. Policy vẫn đứng yên ở giá trị $0{,}5$, trong khi mức tốt nhất là $0{,}5+\varepsilon$. Khoảng thua ấy, gọi là hối tiếc, bằng đúng $\varepsilon$. Lab đo được $0{,}010$, $0{,}050$, $0{,}200$ và $0{,}500$ khi $\varepsilon$ lần lượt nhận các giá trị đó. Vậy lệch nhỏ thì thiệt hại nhỏ. Nhưng **thiệt hại ấy không biến mất dù bạn có vô hạn dữ liệu**, vì thêm mẫu 50/50 chỉ làm ta chắc chắn hơn về một mục tiêu sai.

Tệ hơn nữa là lệch nhầm phía. Cho dữ liệu là $(0{,}45;\,0{,}55)$ trong khi phân phối thật là $(0{,}55;\,0{,}45)$. Lần này gradient khác 0 và policy học rất tự tin, chỉ có điều về phía sai. Kết thúc, nó được $0{,}451$. Đứng yên không học gì đã được $0{,}500$, còn tốt nhất là $0{,}550$. Trên màn hình, mục tiêu tính theo dữ liệu tăng đều suốt quá trình ấy.

## FN3.4 | Ba điều kiện phải cùng có mặt

Ta đã thấy căn bệnh, giờ hỏi nó cần những gì để phát tác. Nan Jiang nêu bộ ba: lệch off-policy ở mức đáng kể, actor được cập nhật theo phân phối trạng thái của dữ liệu, và actor không tương thích với critic. Gỡ một trong ba là ổn:

- **Gỡ phần off-policy.** Lấy trạng thái từ chính policy đang học. Đây là lý do học on-policy đáng tiền.
- **Gỡ việc cập nhật theo dữ liệu.** Sửa lại tỉ trọng của các trạng thái. Việc này khó, vì phải ước lượng tỉ số mật độ trạng thái, mà tỉ số ấy phụ thuộc vào cả quỹ đạo.
- **Gỡ sự không tương thích.** Cho mỗi trạng thái một tham số riêng, hoặc làm cho hai trạng thái cùng muốn một hướng. Lab đổi xác suất ở trạng thái 2 thành $\sigma(\theta)$: vẫn dữ liệu 50/50 ấy, giá trị lên $0{,}999$.

Chữ "tương thích" ở đây có định nghĩa hẳn hoi: advantage thật viết được thành tổ hợp tuyến tính của $\nabla\log\pi$. Nói nôm na, điều critic muốn nằm gọn trong những hướng mà policy có thể đi. Lab tìm hệ số khớp tốt nhất cho cả hai trường hợp. Khi hai trạng thái chống nhau, hệ số bằng 0 và sai số còn $0{,}244$: không có cách nào diễn đạt advantage bằng một tham số ấy. Khi tương thích, hệ số bằng 1 và sai số bằng 0, nên đi theo dữ liệu nào cũng đúng hướng.

:::far Tương thích là một câu hỏi về hình chiếu
"Tìm hệ số khớp tốt nhất" là least squares ở [LA2](lesson:la-projection): chiếu advantage lên không gian mà $\nabla\log\pi$ sinh ra, phần dư là điều policy không diễn đạt nổi. Đổi tỉ trọng dữ liệu là đổi trọng số của phép khớp. Nếu phần dư bằng 0 thì cân kiểu nào cũng ra cùng hệ số, và đó là lý do tương thích cứu được ta. Hệ số ấy cũng chính là hướng đi của natural policy gradient, bước chia cho ma trận Fisher ở [KL2](lesson:kl-trust-geometry).
:::

## FN3.5 | "Nhưng PPO có importance sampling mà?"

Cách gỡ thứ hai, sửa tỉ trọng trạng thái, nghe như việc PPO vẫn làm. Đây là chỗ nhiều người nhầm nhất. Ta hay nói PPO chịu được off-policy chút ít vì nó có tỉ số $\pi(a\mid s)/\beta(a\mid s)$, với $\beta$ là policy đã sinh dữ liệu. Hãy đọc kỹ tỉ số ấy: nó so xác suất của **hành động** khi đã ở trạng thái $s$. Còn việc có hay ở trạng thái $s$ không thì nó không nói gì. Trạng thái vẫn đến từ dữ liệu với tỉ trọng cũ. Lab tính gradient có nhân tỉ số này và được $0{,}0000$, y như gradient trên trạng thái 50/50. Gradient thật là $0{,}2403$.

Với mô hình ngôn ngữ, "trạng thái" là phần đã viết ra tới lúc này. Dùng lại rollout cũ nghĩa là học trên những phần mở đầu mà policy hiện tại có thể không bao giờ viết nữa. Tỉ số tính cho token hiện tại không sửa được chuyện đó. Tỉ số của cả tiền tố thì sửa được, và [U17](lesson:u-tempo) đã đặt đúng trọng số ấy vào gradient của từng chặng. Cái giá thì R22 đã tính: nó là tích của hàng nghìn thừa số nên phương sai nổ tung.

## FN3.6 | Chuyện này có xảy ra ở LLM không?

Ví dụ của ta chỉ có một tham số, còn LLM thì không, nên có lý do để bớt lo. Mạng lớn có rất nhiều tham số, gần với cảnh "mỗi trạng thái một tham số", nên hiếm khi hai tình huống chống nhau trực diện như trong ví dụ.

Cũng có lý do để vẫn lo. Khi bạn chỉ huấn luyện LoRA hạng thấp, số hướng mà policy đi được ít hẳn. Khi hai kỹ năng tranh nhau một thói quen chung, chẳng hạn trả lời dài hay ngắn, bạn đang tiến gần tới ví dụ hai trạng thái. Tỉ lệ các loại đề cũng vậy: trộn 50/50 lúc huấn luyện mà lúc phục vụ là 90/10 chính là lệch tỉ trọng trạng thái.

Có một phép thử rẻ. Tính gradient riêng cho từng nhóm đề rồi đo cosin giữa chúng. Cosin âm lớn nghĩa là hai nhóm đang kéo tham số về hai phía. Khi đó tỉ lệ trộn đề đã trở thành một phần của mục tiêu, và bạn phải chọn nó theo nơi mô hình sẽ được dùng. Nếu cosin gần 0 hoặc dương, bạn có thể dùng lại dữ liệu cũ yên tâm hơn. [OD2](lesson:od-state-coverage) nhìn cùng vấn đề này từ phía distillation.

[[22 code]]
.title FN3 · Hai trạng thái, một tham số
.prompt Tính tay $J_{\text{data}}$ tại $\theta=0$ và $\theta=2$ rồi so hai kết quả. Sau đó đoán: nếu dữ liệu là $(0{,}6;\,0{,}4)$ thay vì 50/50 và lúc triển khai luôn ở trạng thái 1, policy có học được không?
.explain Mã chạy gradient ascent trên một tham số duy nhất, với giá trị và gradient tính gần như chính xác bằng sai phân. Không có nhiễu lấy mẫu nào để đổ lỗi, nên mọi thất bại bạn thấy đều do tỉ trọng trạng thái. Dòng cuối là phép kiểm quan trọng: nhân tỉ số theo hành động xong, gradient vẫn bằng 0.
[[/]]

[[23 conceptlab]]
% model=importance id=clab-fn-offpolicy-triad
.lens Nhân tỉ số làm kỳ vọng đổi theo. Vừa kéo vừa tự hỏi: ở đây ta đang sửa tỉ trọng của hành động hay của trạng thái?
[[/]]

[[24 summary]]
.items
- Thiệt hại do lệch phân phối trạng thái không biến mất khi có thêm dữ liệu cùng loại.
- Ba điều kiện phải cùng có mặt: off-policy đáng kể, cập nhật actor theo dữ liệu, và actor không tương thích với critic. Gỡ một là đủ.
- Tỉ số của PPO sửa tỉ trọng hành động, còn tỉ trọng trạng thái vẫn như trong dữ liệu.
[[/]]

[[25 reflist]]
[[/]]

[[26 quiz]]
.qs
Q: Trong phản ví dụ, gradient tính theo dữ liệu 50/50 bằng bao nhiêu?
A) Vô hạn
B) Chỉ bằng 0 khi $\theta=0$
C) $0{,}24$ ở mọi $\theta$
*D) Bằng 0 ở mọi $\theta$
E: Vì $\sigma(\theta)+\sigma(-\theta)=1$, mục tiêu là một hằng số. Khởi đầu ở chỗ khác cũng không giúp được.

Q: Phân phối thật là $(0{,}5+\varepsilon;\,0{,}5-\varepsilon)$ và bạn có vô hạn dữ liệu 50/50. Policy còn thua mức tốt nhất bao nhiêu?
*A) $\varepsilon$
B) 0
C) $\varepsilon^2$
D) 1
E: Policy đứng ở $0{,}5$, mức tốt nhất là $0{,}5+\varepsilon$. Thêm dữ liệu không đổi được tỉ trọng nên không rút ngắn được khoảng này.

Q: Điều nào **không** thuộc bộ ba điều kiện của bài?
A) Lệch off-policy đáng kể
B) Actor và critic không tương thích
*C) Hàm giá trị bị ước lượng sai
D) Cập nhật actor theo phân phối của dữ liệu
E: Phản ví dụ dùng giá trị chính xác mà vẫn thất bại. Chính vì thế nó khác bộ ba nguy hiểm ở R22.

Q: Vì sao tỉ số $\pi(a\mid s)/\beta(a\mid s)$ không cứu được phản ví dụ này?
A) Nó chỉ dùng được cho LLM
*B) Nó không đổi tỉ trọng của các trạng thái
C) Nó luôn bằng 0
D) Nó làm phương sai bằng 0
E: Tỉ số ấy sửa hành động khi đã biết trạng thái. Lab cho thấy nhân xong gradient vẫn là 0, trong khi gradient thật là $0{,}2403$.

Q: Nếu mỗi trạng thái có một tham số riêng thì sao?
A) Không có gì khác
B) Hai gradient trái dấu nhau
*C) Mỗi nơi tự cải thiện, tỉ trọng lệch không còn làm sai đích
D) Cần gấp đôi dữ liệu để giữ được $0{,}5$
E: Hết xung đột thì đi theo dữ liệu nào cũng đúng hướng, miễn là cả hai trạng thái đều có mặt trong dữ liệu.

Q: Bạn đo được cosin giữa gradient của hai loại đề là $-0{,}8$. Nên hiểu thế nào?
A) Có thể bỏ qua tỉ lệ trộn
*B) Tỉ lệ trộn đang quyết định kết quả, nên phải chọn theo nơi triển khai
C) Learning rate đang quá nhỏ
D) Hai loại đề gần như giống nhau
E: Hai nhóm kéo tham số về hai phía gần ngược nhau. Bên nào đông hơn trong batch thì bên đó thắng.
[[/]]
