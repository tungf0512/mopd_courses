@lesson df-rl | DF9 | RL Cho Mô Hình Ảnh: DDPO Và Flow-GRPO
@sig meaning.h3.p.anim.h3.p.p.h3.p.formula.p.p.h3.p.p.p.h3.ul.anim.h3.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
RL cho mô hình ảnh: DDPO và Flow-GRPO
@short
RL cho diffusion và flow
@lede
Một bộ đếm vật thể biết ngay ảnh có đủ bốn quả táo hay không, còn loss khử nhiễu thì chịu. Muốn dạy mô hình bằng điểm của bộ đếm ấy, trước hết ta phải tìm ra log-xác suất của một bức ảnh.
@studio
- Bạn của bạn đã học GRPO trên LLM. Hãy giải thích: token, prompt và rollout tương ứng với gì ở mô hình ảnh?
- Hai Gaussian có cùng phương sai $0{,}04$, trung bình cách nhau $0{,}1$. Tính KL của bước đó.
- Phần thưởng của bạn là điểm thẩm mỹ. Kể ba dấu hiệu nhìn thấy được bằng mắt khi mô hình đang hack nó.
@body

[[0 meaning]]
.why Bạn đã biết dùng RL để dạy LLM theo một điểm số. Mô hình ảnh cũng cần điều đó, nhưng nó không có token và không có sẵn log-xác suất. Bài này lấp đúng chỗ trống ấy rồi dùng lại GRPO gần như nguyên vẹn.
.learn
- Viết chuỗi khử nhiễu thành một MDP.
- Thêm nhiễu vào flow model mà vẫn giữ nguyên phân phối.
- Nêu ba khó khăn riêng khi dùng RL cho ảnh.
.pre DF4 về ODE và SDE, R3 về policy gradient, bài 2 về GRPO.
.next D1 gom lại các góc nhìn về diffusion trước khi mang sang chữ. Muốn đào sâu phần RL: AG5 về chia công cho từng bước, AG8 về hack phần thưởng.
[[/]]

## DF9.1 | Ảnh đẹp, nhưng đếm sai số quả táo

Prompt viết "bốn quả táo". Mô hình vẽ năm quả, bóng loáng, ánh sáng tuyệt vời. Loss khử nhiễu không có chỗ nào phạt lỗi đếm, vì nó chỉ hỏi mạng đoán nhiễu có đúng không.

Trong khi đó ta có sẵn một bộ đếm vật thể, chấm được đúng hay sai. Có phần thưởng, có mô hình cần dạy: đây là đất của RL. Trở ngại nằm ở chỗ khác. Policy gradient dạy bằng cách tăng log-xác suất của hành động được điểm cao, mà mô hình dòng đi theo ODE thì mỗi bước là tất định. Trong lab, độ lệch chuẩn của một bước ODE bằng đúng $0$, nên không có mật độ nào để lấy log.

[[3 anim]]
% scene=flowrl id=anim-df-rl-1
.lens Tắt nhiễu và xem bốn đường chập làm một.
[[/]]

## DF9.2 | Khử nhiễu là một chuỗi quyết định

Tạm gác ODE lại, ta xét diffusion trước, vì nó có sẵn nhiễu ở mỗi bước. [DDPO](https://arxiv.org/abs/2305.13301) nhìn quá trình lấy mẫu của diffusion như một MDP, bài toán ra quyết định từng bước ở [R1](lesson:rl-basics). Trạng thái là $(x_t,t,\text{prompt})$. Hành động là mẫu ít nhiễu hơn $x_{t-1}$. Policy là một Gaussian có trung bình do mạng tính. Phần thưởng chỉ đến ở cuối, khi ảnh đã hoàn thành.

Khi viết như vậy, log-xác suất của cả ảnh là tổng log-xác suất Gaussian của từng bước, giống như log-xác suất của một câu là tổng theo token. Mọi thứ bạn biết về [policy gradient](lesson:rl-pg) dùng được ngay. DDPM có sẵn nhiễu để làm chuyện này. Flow matching thì chưa có, nên ta phải tự thêm vào.

## DF9.3 | Thêm nhiễu mà không đổi phân phối

Thêm nhiễu thì dễ. Khó ở chỗ thêm xong, mô hình vẫn phải sinh ra đúng phân phối cũ, nếu không ta đã làm hỏng nó trước cả khi dạy. May là [DF4](lesson:df-sde-ode) đã cho sẵn lời giải: nhiễu thêm vào đi kèm một lực kéo bù lại. [Flow-GRPO](https://arxiv.org/abs/2505.05470) dùng đúng mối quan hệ ấy. Chú ý quy ước của họ: $t=1$ là nhiễu và $t=0$ là ảnh, ngược với DF5.

[[9 formula]]
% công thức (giữ nguyên): dx=\Big[v+\frac{\sigma_t^2}{2t}\big(x+(1-t)v\big)\Big]dt+\sigma_t\,dw,\qquad \sigma_t=a\sqrt{\tfrac{t}{1-t}}
.cap $v$ là vận tốc đã học, $\sigma_t\,dw$ là nhiễu mới, và số hạng có $\sigma_t^2$ là lực kéo bù cho nhiễu ấy. Tham số $a$ chỉnh lượng nhiễu.
[[/]]

Cụm $x+(1-t)v$ trông lạ nhưng bạn đã quen nó. Theo quy ước này, $x=(1-t)\cdot\text{ảnh}+t\,\epsilon$ và $v=\epsilon-\text{ảnh}$. Cộng $(1-t)v$ vào $x$ thì phần ảnh triệt tiêu, chỉ còn lại $\epsilon$, tức nhiễu mà mô hình đang đoán. Chia cho $t$ rồi đổi dấu, ta được score, như ở DF3. Vậy số hạng bù chính là phần leo dốc thêm của DF4, viết bằng vận tốc. (Dấu cộng không nhầm: lúc sinh, $t$ chạy lùi nên $dt$ âm.)

Lab thử công thức trên dữ liệu $\mathcal{N}(1;\,0{,}4^2)$. Khi $a=0$, mẫu có trung bình $0{,}996$ và độ lệch chuẩn $0{,}388$. Khi $a=0{,}5$, hai số là $1{,}007$ và $0{,}397$. Khi $a=1$, là $1{,}013$ và $0{,}401$. Ba kết quả như nhau trong phạm vi sai số. Mô hình trước khi học RL không bị đổi, chỉ khác là giờ mỗi bước đã có một mật độ Gaussian.

Nếu bạn quên số hạng bù, mẫu sẽ nhòe vì thừa nhiễu. Khi đó RL phải tốn sức học cách sửa một lỗi do chính ta gây ra.

## DF9.4 | Phần còn lại là GRPO

Có log-xác suất rồi, vòng lặp trông rất quen vì nó chính là [GRPO](lesson:grpo). Với mỗi prompt, sinh một nhóm ảnh và chấm điểm. Lấy điểm trừ trung bình nhóm rồi chia độ lệch chuẩn. Nhân với tổng đạo hàm log-xác suất dọc chuỗi.

:::slow Đạo hàm log-xác suất của một bước nói gì?
Giả sử tại một bước, mạng đưa ra trung bình $1{,}0$, phương sai của nhiễu là $0{,}04$, và xúc xắc rơi vào $1{,}1$. Với Gaussian, đạo hàm của log-xác suất theo trung bình là khoảng lệch chia cho phương sai: $0{,}1/0{,}04=2{,}5$. Nếu ảnh cuối hơn điểm trung bình nhóm, hệ số dương, và trung bình bị kéo về phía $1{,}1$. Nếu kém, nó bị đẩy ra xa. Với LLM ta tăng xác suất của token đã rút; ở đây ta dời trung bình về phía nhiễu đã rút.
:::

Trong lab, policy chỉ có một tham số làm dịch vận tốc, và phần thưởng cao khi mẫu gần $1{,}8$. Phần thưởng đi từ $0{,}13$ lên $0{,}55$ sau 20 vòng, rồi đứng quanh $0{,}53$ tới $0{,}62$. Trung bình mẫu dịch từ $0{,}91$ tới khoảng $1{,}8$.

Vì sao phần thưởng dừng ở khoảng $0{,}6$ mà không tới 1? Mô hình chỉ biết dịch cả đám điểm sang phải trái, độ rộng $0{,}4$ thì giữ nguyên, nên luôn có những mẫu trượt khỏi đích. Trần này do loại policy ta chọn, như student Gaussian ở DF8 không vẽ nổi hai cụm; thuật toán không có lỗi. Khi phần thưởng của bạn chững lại, hãy hỏi câu tương tự trước khi đi chỉnh learning rate.

Ở quy mô thật, theo báo cáo của tác giả, Flow-GRPO đưa điểm GenEval của một mô hình ảnh từ 63% lên 95%, và độ chính xác khi vẽ chữ từ 59% lên 92%. Đó là những thước đo có luật chấm rõ ràng, và chúng cũng chính là thứ được dùng làm phần thưởng. Vì vậy nên đọc chúng cùng một thước đo khác về chất lượng ảnh.

## DF9.5 | Ba khó khăn riêng của ảnh

Vòng lặp giống LLM, nhưng ảnh có vài rắc rối riêng:

- **Chia công qua nhiều bước.** Một điểm duy nhất ở cuối phải chia cho 10 tới 50 bước khử nhiễu. Các bước đầu quyết định bố cục và số lượng, các bước cuối quyết định kết cấu bề mặt. Phần thưởng đếm vật thể gần như chỉ dạy được các bước đầu, còn các bước cuối nhận về toàn nhiễu. [AG5](lesson:ag-turn-credit) gặp đúng vấn đề này với các lượt của agent.
- **Hack phần thưởng nhìn thấy được.** Tối ưu một mô hình chấm thẩm mỹ đủ lâu, mọi ảnh trôi về cùng một phong cách. Khác với văn bản, bạn thấy ngay bằng mắt nếu chịu mở 64 ảnh cạnh nhau. Phạt KL tới mô hình gốc giúp làm chậm chuyện đó.
- **Mẫu rất đắt.** Mỗi rollout là hàng chục lần gọi một mạng lớn. Giảm số bước lúc huấn luyện tiết kiệm được nhiều, nhưng policy học ở 10 bước và phục vụ ở 40 bước là hai policy khác nhau.

[[18 anim]]
% scene=groupadv id=anim-df-rl-2
[[/]]

## DF9.6 | KL ở đây tính thế nào?

Phạt KL ở mục trước cần một con số, mà ở đây không có token để cộng theo từ điển. Phép tính lại dễ hơn bên LLM. Ở mỗi bước, policy mới và policy cũ là hai Gaussian cùng phương sai $s^2$, trung bình $\mu$ và $\mu'$, nên KL giữa chúng là $(\mu-\mu')^2/(2s^2)$: bình phương khoảng cách hai trung bình, chia cho hai lần phương sai. Cộng qua các bước là xong.

Hãy để ý phương sai nằm ở mẫu số. Khi $a$ nhỏ, phương sai bé, nên chỉ một thay đổi nhỏ của vận tốc cũng thành KL rất lớn và tỉ số xác suất bùng nổ. Khi $a$ lớn, tỉ số ngoan hơn, nhưng mẫu nhiễu hơn và sai số do rời rạc hóa cũng tăng. Vì vậy hãy chỉnh $a$ như một siêu tham số của RL, đừng để nó ở giá trị mặc định của bộ lấy mẫu.

:::far Ở đây forward hay reverse KL?
Đổi chỗ $\mu$ và $\mu'$ thì công thức không đổi, nên tại một bước, hai chiều KL ở bài 4 bằng nhau. Chỉ còn câu hỏi $x_t$ do policy nào sinh ra, điều mà [MR2](lesson:mr2) tách riêng khỏi chiều KL. Thêm nữa, trung bình của một bước là hàm bậc nhất của vận tốc, nên KL ấy chỉ là sai số bình phương giữa hai vận tốc nhân một hệ số, cùng dáng với loss của DF5.
:::

## DF9.7 | Khi nào không cần RL?

RL là công cụ đắt, nên hãy hỏi trước xem có cách rẻ hơn không. Nếu phần thưởng khả vi, bạn có thể truyền gradient thẳng qua quá trình lấy mẫu. Đó là cách reparameterization ở [F3](lesson:g1-grad), còn RL là cách score-function. Cách truyền thẳng ít nhiễu hơn hẳn, đổi lại tốn bộ nhớ và dễ khai thác lỗ hổng của mô hình chấm.

Nếu chỉ cần cải thiện lúc phục vụ, bạn có thể sinh 8 ảnh rồi chọn ảnh điểm cao nhất, tức best-of-$N$ ở [HF5](lesson:hf-selection). Đây là đối chứng đơn giản mà mọi báo cáo nên có. RL đáng làm khi phần thưởng không khả vi, như bộ đếm vật thể hay bộ đọc chữ, và khi lợi ích phải nằm sẵn trong mô hình vì bạn không đủ tiền chọn mẫu mỗi lần.

Trước khi tin một kết quả RL cho ảnh, hãy kiểm tra bốn điều. Phần thưởng có tăng trên những prompt chưa thấy không? Đa dạng trong một prompt có bị sụp không? Một thước đo nằm ngoài phần thưởng có giảm không? Và ở cùng chi phí, mô hình mới có thật sự thắng mô hình gốc cộng với cách chọn ảnh tốt nhất trong 8 ảnh không?

[[24 code]]
.title DF9 · Flow-GRPO với một tham số
.prompt Tự tính KL của một bước với phương sai $0{,}04$ và hai trung bình cách nhau $0{,}1$. Sau đó in thêm giá trị `dlogp` của vài mẫu, hạ `A` từ $0{,}7$ xuống $0{,}1$, và đoán xem đạo hàm log-xác suất sẽ lớn lên hay nhỏ đi.
.explain Phần đầu chương trình xác nhận rằng ba mức $a$ cho cùng phân phối. Phần sau chạy một vòng GRPO với 64 mẫu mỗi nhóm và một tham số dịch, nên bạn thấy được cả lúc phần thưởng tăng lẫn lúc nó chạm trần. Các con số thuộc về ví dụ một chiều này, chưa nói gì về mô hình ảnh thật.
[[/]]

[[25 conceptlab]]
% model=policy_gradient id=clab-df-rl
.lens Trừ một baseline không làm đổi gradient kỳ vọng nhưng làm đổi phương sai. Trung bình nhóm trong Flow-GRPO giữ đúng việc này.
[[/]]

[[26 summary]]
.items
- Bước ODE không có mật độ. Thêm nhiễu kèm số hạng bù của SDE thì mỗi bước có xác suất, còn mô hình gốc không đổi.
- Log-xác suất của ảnh là tổng log-xác suất Gaussian của từng bước, nên dùng lại được GRPO.
- Luôn so với cách sinh vài ảnh rồi chọn ảnh tốt nhất. Đo thêm độ đa dạng và một thước đo nằm ngoài phần thưởng.
[[/]]

[[27 reflist]]
[[/]]

[[28 quiz]]
.qs
Q: Vì sao không làm policy gradient trực tiếp trên bước ODE được?
A) Vì ODE không có tham số
B) Vì ODE cần quá nhiều bộ nhớ
C) Vì phần thưởng luôn bằng $0$
*D) Vì bước tất định không có log-xác suất để lấy đạo hàm
E: Độ lệch chuẩn của một bước ODE bằng $0$, nên không có mật độ nào để lấy log.

Q: Trong DDPO, hành động ở bước $t$ là gì?
A) Phần thưởng ở cuối
B) Learning rate
*C) Mẫu ít nhiễu hơn của bước tiếp theo
D) Prompt
E: Policy là một Gaussian có trung bình do mạng tính, và rút mẫu từ nó cho ra $x_{t-1}$.

Q: Trong Flow-GRPO, nếu thêm nhiễu mà quên số hạng bù thì sao?
A) Mô hình trở lại thành ODE
B) Ảnh nét hơn
*C) Mẫu bị nhòe vì phân phối đã đổi
D) Không có gì khác
E: Nhiễu làm đám điểm nở ra mà không có gì kéo lại. RL khi đó tốn sức sửa lỗi của bộ lấy mẫu.

Q: Phần thưởng trong lab dừng quanh $0{,}6$ dù trung bình mẫu đã tới khoảng $1{,}8$. Nguyên nhân chính là gì?
A) Learning rate bằng $0$
*B) Policy chỉ dịch được vị trí, không thu hẹp được độ rộng
C) Nhóm chỉ có một mẫu
D) Phần thưởng bị chặn trên ở $0{,}6$
E: Phần thưởng tối đa là 1, nhưng độ rộng $0{,}4$ khiến luôn có mẫu trượt khỏi đích. Trần do loại policy, không do thuật toán.

Q: Đặt tham số $a$ rất nhỏ thì gây khó gì cho RL?
A) Mẫu trở nên quá ngẫu nhiên
*B) Vận tốc đổi một chút là KL và tỉ số xác suất rất lớn
C) Không tính được phần thưởng
D) Nhóm có quá nhiều ảnh
E: Phương sai nằm ở mẫu số của KL giữa hai Gaussian, nên phương sai bé khuếch đại mọi thay đổi.

Q: Mọi báo cáo RL cho ảnh nên có đối chứng đơn giản nào?
*A) Sinh vài ảnh rồi chọn ảnh có điểm cao nhất
B) Thay ảnh sinh bằng ảnh thật
C) Tăng độ phân giải
D) Bỏ prompt đi
E: Nếu RL không hơn cách chọn lọc ở cùng chi phí thì bạn chưa cần tới RL.
[[/]]
