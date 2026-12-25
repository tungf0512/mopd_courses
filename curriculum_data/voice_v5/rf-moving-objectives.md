@lesson rf-moving-objectives | RF1 | Gradient của Moving Objectives: Teacher, Router, Occupancy & Stop-gradient
@sig meaning.h3.p.anim.conceptlab.h3.p.formula.p.h3.p.h3.p.h3.p.anim.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Khi mục tiêu chạy theo mô hình: gradient đi đường nào?
@short
Gradient khi mục tiêu di động
@lede
Hai đoạn mã in ra cùng một loss, đúng bằng 2. Một đoạn cập nhật mô hình, đoạn kia để nó đứng im. Loss giống nhau, vậy khác biệt giấu ở đâu?
@studio
- Dùng ví dụ router với hai loss 1 và 3 để giải thích cho một bạn: vì sao cùng loss bằng $2$ mà gradient có thể là $-0{,}5$ hoặc $0$.
- Tự suy lại quy tắc chuỗi cho ba đường gradient, rồi đạo hàm của loss theo cặp có trọng số tách được. Chỉ ra quy ước nào làm hệ số 2 xuất hiện trong gradient của phương sai.
- Chọn một phương pháp có teacher đặc quyền và router phụ thuộc student. Vẽ sơ đồ tính toán của nó, ghi chỗ nào là bản chụp, chỗ nào tách gradient, và mỗi phần được làm mới lúc nào.
@body

[[0 meaning]]
.why Trong nhiều phương pháp distillation, teacher, trọng số trộn và cả dữ liệu đều có thể thay đổi theo student. Khi đó "đạo hàm của loss" chưa phải một câu hỏi rõ ràng. Bài này cho bạn cách hỏi rõ: đang tối ưu hàm nào, và gradient được phép đi qua những đường nào.
.learn
- Tách đạo hàm thành bốn phần: qua student, qua trọng số router, qua teacher, và qua phân phối của các prefix.
- Phân biệt bản chụp đóng băng, mục tiêu cập nhật liên tục, gradient đầy đủ và gradient cố ý bỏ bớt.
- Suy gradient của loss theo cặp khi trọng số cố định, và đọc đúng một loss thay thế đã tách gradient.
.pre B7 về quy tắc chuỗi; F3 về ước lượng gradient; MR2 về phần gradient mất đi khi coi prefix là cố định; MR4 về trọng số theo độ tin cậy; KD2 và KD4 về gradient của OPD và chỗ tách teacher.
.next RF2 dùng cùng cách lần đường gradient cho một đội nhiều người. Bạn cũng nên mở lại MR12 và MR14 để đọc loss của chúng bằng con mắt mới.
[[/]]

## RF1.1 | Cùng một loss, hai cách học

Hãy bắt đầu với một router tí hon. Nó có đúng một tham số $\theta$ và chia trọng số cho hai loss, $\ell_1=1$ và $\ell_2=3$. Trọng số của loss thứ nhất là $w=\sigma(\theta)$, với $\sigma$ là hàm sigmoid đưa mọi số về khoảng từ 0 tới 1. Loss thứ hai nhận phần còn lại, nên loss chung là

$$L=w\ell_1+(1-w)\ell_2$$

Tại $\theta=0$ ta có $w=0{,}5$ và $L=2$. Đạo hàm của $w$ là $w(1-w)=0{,}25$. Khi $w$ nhích lên thì $1-w$ nhích xuống đúng bằng ấy, nên $L$ thay đổi theo $\ell_1-\ell_2$, và đạo hàm của $L$ là $0{,}25\times(1-3)=-0{,}5$. Mô hình sẽ tăng $\theta$ để dồn trọng số về phía loss nhỏ hơn.

Bây giờ thêm một chữ `detach` vào sau $w$, tức bảo autograd dùng giá trị của $w$ mà đừng lấy đạo hàm qua nó. Loss in ra vẫn là 2. Nhưng $w$ đã thành hằng số, hai loss cũng là hằng số, nên gradient bằng 0 và mô hình đứng yên.

Vậy đoạn mã nào đúng? Chưa biết được, vì còn tùy bạn định làm gì. Có khi trọng số được thiết kế để đứng ngoài gradient; có khi quên cho gradient chạy qua là lỗi. Với mỗi đại lượng phụ thuộc student, dù là điểm teacher, trọng số hay prefix, bạn phải quyết định: lấy đạo hàm qua nó, coi nó là hằng số, hay chỉ cập nhật nó giữa các vòng thu dữ liệu. Quyết định ấy là một phần của thuật toán. Ví dụ này chỉ có router, không có student nào đang học, và cũng không phải cấu hình của TrustMOPD.

[[3 anim]]
% scene=judgeloop id=anim-rf-moving-objectives-1
.lens Judge chấm, mô hình học theo, rồi vòng sau judge lại chấm mô hình mới. Mục tiêu dịch chuyển qua từng vòng. Hãy xem một judge kém kéo mọi thứ đi đâu.
[[/]]

[[4 conceptlab]]
% model=backprop id=rf-moving-objectives-lab-1
.lens So "đóng băng $w$" với "tách $z$": cái nào vẫn cho gradient về $x$? Đây là đồ thị cố định. Trong bài, mục tiêu và dữ liệu còn di chuyển nữa.
[[/]]

## RF1.2 | Ba đường gradient tại một prefix

Ví dụ vừa rồi có một đường. Một hệ distillation nhiều teacher thì có ba. Cố định một prefix $h$ và viết loss là tổng có trọng số qua các teacher:

$$L(\theta)=\sum_k w_k(\theta,h)\,\ell_k(\theta,\phi_k(\theta);h)$$

Ở đây $\phi_k$ là tham số dựng nên teacher thứ $k$. Student $\theta$ xuất hiện ở ba chỗ: trong chính loss, trong trọng số, và có thể cả trong teacher. Quy tắc chuỗi cho mỗi chỗ một số hạng:

[[7 formula]]
% công thức (giữ nguyên): \nabla L=\sum_k w_k\,\partial_\theta\ell_k+\sum_k\ell_k\nabla w_k+\sum_k w_k J_{\phi_k}^{\mathsf T}\nabla_{\phi_k}\ell_k.
.cap Ba tổng lần lượt là: student thay đổi, trọng số thay đổi, và teacher thay đổi theo student. Khi lấy $\partial_\theta\ell_k$, ta giữ teacher đứng yên.
[[/]]

Ký hiệu mới duy nhất là $J_{\phi_k}$: bảng đạo hàm cho biết tham số teacher nhúc nhích bao nhiêu khi $\theta$ nhúc nhích. Router tí hon ở RF1.1 chỉ có số hạng thứ hai, vì hai loss 1 và 3 đứng yên và không có teacher nào.

Đọc công thức như một danh sách công tắc. Teacher là bản chụp đóng băng thì $J_{\phi}=0$ và số hạng thứ ba biến mất. Trọng số được tách gradient thì số hạng thứ hai biến mất khỏi bước cập nhật, dù ở bước sau trọng số có thể được tính lại với giá trị khác. Còn nếu router có loss riêng để học, hãy ghi thành hai bản cập nhật với hai nhịp riêng. Cộng hai con số lại rồi gọi đó là "loss chung" khi chưa vẽ sơ đồ thì không ai kiểm tra được.

[KD4](lesson:kd-contracts) có ví dụ tách gradient ở khoảng cách tới teacher, còn [PG4](lesson:pg-kl-gradients) có ví dụ với importance ratio.

## RF1.3 | Đường thứ tư: chính student chọn prefix

Ta vừa cố định $h$. Nhưng trong OPD, prefix do student viết ra. Student thay đổi thì những chỗ nó đi tới cũng thay đổi, và đây là một đường khác nữa để $\theta$ ảnh hưởng tới loss trung bình. Gọi $d_\theta(h)$ là xác suất student đi tới prefix $h$, và $L_h$ là loss tại đó. Khi các điều kiện về tính trơn và miền xác suất được thỏa, đạo hàm đầy đủ có hai phần:

$$\mathbb E[\nabla L_h]+\mathbb E[L_h\nabla\log d_\theta(h)]$$

Phần đầu hỏi "tại những chỗ này, nên sửa thế nào?". Phần sau hỏi "có nên đi tới những chỗ khác không?". Nó là REINFORCE ở [R3](lesson:rl-pg) với loss đóng vai phần thưởng mang dấu âm.

:::slow Thử phần sau bằng những con số đã có
Student rẽ tới prefix thứ nhất với xác suất $\sigma(\theta)$, tới prefix thứ hai với xác suất còn lại. Loss ở hai nơi cố định là 1 và 3, nên phần đầu bằng 0. Tại $\theta=0$, mỗi nơi có xác suất $0{,}5$, còn $\nabla\log d$ là $+0{,}5$ ở nơi thứ nhất và $-0{,}5$ ở nơi thứ hai. Phần sau là $0{,}5\times1\times0{,}5-0{,}5\times3\times0{,}5=-0{,}5$. Vẫn là con số của router ở RF1.1: chọn đường đi hay chọn trọng số, đại số giống nhau. Coi prefix là dữ liệu cố định cũng giống như đặt `detach` lên $w$.
:::

Nhiều phương pháp OPD chỉ dùng phần đầu: lấy prefix mới từ student, coi chúng là dữ liệu cố định, rồi cập nhật tại chỗ. Đó là một lựa chọn thiết kế hợp lệ. Đừng thấy thiếu phần sau mà vội cộng vào để "sửa"; trước hết hãy hỏi bạn muốn tối ưu cả chuỗi, tối ưu từng vị trí, hay một mục tiêu thay thế được đặt ra có chủ đích.

Dữ liệu cũ lấy từ kho lưu lại là chuyện khác: phân phối prefix khi ấy thuộc về một student trong quá khứ. Tính lại trọng số teacher trên các prefix cũ không biến chúng thành prefix của student hiện tại. [MR2](lesson:mr2), [OD1](lesson:od-sequence-gradients) và [TM1](lesson:tm-policy-laws) bàn kỹ về phân phối prefix và các phiên bản policy.

## RF1.4 | Teacher đóng băng thật, hay chỉ đứng yên trong một bước?

Trong bốn đường, đường qua teacher là chỗ mã nguồn dễ nói một đằng làm một nẻo. Lấy trường hợp soft prompt ở MR12. Ta học $\phi^*$ từ dữ liệu có nhãn, với backbone $\theta_0$ đóng băng. Lưu lại. Sau đó student $\theta$ học từ teacher $(\theta_0,\phi^*)$. Việc dựng teacher đã xong từ trước, không dính tới student hiện tại, nên gradient của student không chạy ngược vào đó. (Nhân tiện, soft prompt ít tham số nhưng mỗi lần chấm vẫn phải chạy cả backbone với các token ảo.)

Bây giờ đổi một chi tiết: mỗi vòng ta học lại prompt từ student mới nhất, hoặc teacher trỏ thẳng vào chính module mà student đang cập nhật. Teacher trở thành một mục tiêu di động. Nếu muốn đạo hàm đầy đủ khi $\phi^*(\theta)$ phụ thuộc $\theta$, đây là bài toán tối ưu hai cấp, cần lấy đạo hàm ẩn hoặc trải quá trình học ra, và mỗi cách có giả định riêng.

Lỗi hay gặp là nghĩ rằng `detach` làm teacher đóng băng. `detach` chỉ cắt gradient *trong bước này*. Sang bước sau, trọng số chung đã đổi và teacher đổi theo. Một thí nghiệm dùng teacher là bản chụp ban đầu và một thí nghiệm dùng teacher sống chung backbone là hai thí nghiệm khác nhau, dù mã chỉ lệch một dòng. DQN ở [R9](lesson:rl-dqn) gặp đúng chuyện này: mục tiêu của nó đã được tách gradient, vậy mà người ta vẫn phải giữ thêm một target network, bản sao chỉ cập nhật chậm, để mục tiêu khỏi chạy theo từng bước học.

Và đóng băng trọng số cũng chưa đóng băng hidden state. Một lớp attention chia đều cho hai giá trị $0$ và $2$ cho ra $1$. Thêm một prefix mang giá trị $10$, chia đều cho ba, kết quả thành $4$. Không tham số nào thay đổi. [MR12](lesson:mr12) dùng đúng hiện tượng này để tạo teacher.

## RF1.5 | CSD: một ca để luyện mắt

Bạn đã gặp CSD, loss so chênh lệch logit giữa các cặp token, ở MR14. Giờ đọc lại nó và chỉ hỏi một câu: gradient đi đường nào? Với sai lệch logit $e_i=z_{S,i}-z_{T,i}$ và hai bộ trọng số cố định $a$, $b$, mỗi bộ cộng lại bằng 1, loss theo cặp là

$$L=\tfrac12\sum_{i,j}a_ib_j(e_i-e_j)^2=\tfrac12\big[E_ae^2+E_be^2-2\mu_a\mu_b\big]$$

Vế phải chỉ cần vài tổng một chiều, nên không phải dựng bảng $V\times V$. Đạo hàm theo $e_i$ là $(a_i+b_i)e_i-a_i\mu_b-b_i\mu_a$. Khi $a=b$, loss là phương sai $\mathrm{Var}_a(e)$ và đạo hàm là $2a_i(e_i-\mu_a)$.

Mọi thứ ở trên đứng trên hai chữ "cố định". Nếu $a$ hoặc $b$ lấy từ xác suất của student và gradient được chạy qua, đường trọng số ở RF1.2 xuất hiện trở lại.

Mở Algorithm 1 và Code 1 trong phụ lục bài báo CSD, bạn sẽ thấy các tác giả tính sẵn hệ số gradient, tách nó ra, rồi nhân với logit. Con số thu được chỉ để autograd sinh đúng gradient. Nó có thể khác loss theo cặp, có thể âm, và một số âm ở đây không có nghĩa là "phương sai âm". Hệ số ở biến thể SS là $p(e-\mu)$, trong khi quy ước phương sai của ta cho $2p(e-\mu)$. Vì vậy trước khi so độ lớn gradient giữa hai bản cài đặt, hãy so thang đo.

Hệ số 2 có đáng bận tâm không? Với SGD thuần, nó chỉ tương đương nhân đôi tốc độ học. Khi có chặn gradient, weight decay, Adam với epsilon và các moment, hoặc loss phụ, sự tương đương ấy không còn chắc nữa. [MR14](lesson:mr14) đi sâu vào CSD, còn [OP3](lesson:opt-training-step) theo dõi độ dịch chuyển thật sau một bước huấn luyện.

[[15 anim]]
% scene=goodhart id=anim-rf-moving-objectives-2
.lens Điểm thay thế cứ tăng trong khi chất lượng thật quay đầu. Hãy nhớ hình này khi đọc RF1.7, lúc router tìm được cách giảm loss mà student chẳng giỏi lên.
[[/]]

## RF1.6 | Kiểm một vector gradient bằng giấy bút

Đạo hàm $(a_i+b_i)e_i-a_i\mu_b-b_i\mu_a$ có hai trung bình đặt chéo nhau, rất dễ cài nhầm, nên ta làm sẵn một ví dụ để đối chiếu. Lấy $a=(0{,}5;\,0{,}3;\,0{,}2)$, $b=(0{,}2;\,0{,}4;\,0{,}4)$ và $e=(2;\,0;\,1)$.

- Trung bình: $\mu_a=1{,}2$ và $\mu_b=0{,}8$.
- Trung bình của bình phương: $2{,}2$ theo $a$ và $1{,}2$ theo $b$.
- Loss: $\tfrac12(2{,}2+1{,}2-2\times1{,}2\times0{,}8)=0{,}74$.
- Gradient: $(0{,}76;\,-0{,}72;\,-0{,}04)$. Thành phần đầu là $0{,}7\times2-0{,}5\times0{,}8-0{,}2\times1{,}2=0{,}76$; hai thành phần kia bạn tự thay số.

Cộng ba thành phần của gradient lại, ta được 0, và lần nào cũng vậy: cộng cùng một số vào mọi $e_i$ không đổi loss, nên đạo hàm theo hướng ấy phải bằng 0. Đây là một phép kiểm rất rẻ.

Nếu mã của bạn cho ra vector khác, hãy lần theo thứ tự: $a$ và $b$ đã cộng lại bằng 1 chưa, hệ số một nửa có mặt không, logit của teacher có được coi là hằng số không, và trọng số đã tách gradient chưa. Còn nếu tổng bằng 0 thì cũng đừng dừng ở đó, vì rất nhiều vector sai cũng có tổng bằng 0. Phải so từng thành phần.

## RF1.7 | Loss giảm vì router biết né bài khó

Quay lại router ở đầu bài. Gradient $-0{,}5$ bảo nó tăng trọng số cho loss nhỏ. Nó làm theo, và $L$ giảm. Nhưng hai loss vẫn là 1 và 3, chẳng ai giỏi lên. Router chỉ học cách nhìn sang chỗ dễ. Trong một hệ thật, chỗ bị né thường là domain khó hoặc hiếm, đúng những nơi ta cần dạy nhất.

Vì vậy, trọng số đặt theo kinh nghiệm và tách khỏi gradient có khi lại tốt hơn. Khi chọn cách ấy, chỉ cần nói rõ rằng ta không tối ưu đầy đủ $L(\theta)$.

:::far Có nơi đóng băng trọng số lại ra đúng gradient đầy đủ
Trong EM ở [CL2](lesson:cl-em), bước M coi các trách nhiệm $r_k$ là hằng số. Ở đó không mất gì. Mục tiêu là $\log\sum_k\pi_kp_k(x)$, và đạo hàm của nó bằng $\sum_kr_k\nabla\log(\pi_kp_k(x))$, với $r_k$ là phần của thành phần $k$ trong tổng. Trọng số tự sinh ra từ đạo hàm của log, nên giữ nó cố định là đúng. Router ở đây thì viết $w_k$ thẳng vào loss. Cùng một chữ `detach`, một bên giữ nguyên gradient, một bên cắt mất một phần.
:::

Muốn so hai thiết kế, giữ nguyên batch và prefix, rồi ghi lại: trọng số trước và sau, loss của từng teacher, gradient đi qua đường nào, student dịch chuyển bao xa, và điểm trên từng việc ở dữ liệu chưa thấy. Với TrustMOPD, trọng số được hiệu chỉnh từ độ dịch chuyển so với mô hình tham chiếu. Hãy đọc mã để biết tại một prefix cố định, công thức có thật sự chứa student không. Nếu nó chỉ dùng các teacher và mô hình tham chiếu đóng băng, thì không có đường gradient nào qua student để mà nói tới. Cũng nhớ rằng một điểm "độ tin cậy" như vậy chưa phải xác suất teacher đúng ở từng token.

## RF1.8 | Kiểm gradient, nhưng kiểm đúng câu hỏi

Cách kiểm gradient đáng tin nhất là dịch tham số một chút rồi xem loss đổi bao nhiêu (sai phân hữu hạn). Với mục tiêu di động, cách này có một cái bẫy: khi dịch $\theta$, những đại lượng phụ thuộc $\theta$ có được tính lại không?

Nếu bạn muốn kiểm gradient đầy đủ, hãy tính lại tất cả. Nếu bạn muốn kiểm một bản cập nhật cố ý tách trọng số, hãy giữ nguyên trọng số, teacher và dữ liệu đã chụp *trước* khi dịch. Hai phép kiểm cho hai con số khác nhau, và đó là điều đúng. Đem gradient đã tách so với sai phân của hàm tính lại toàn bộ, thấy lệch rồi đi tìm lỗi trong mã, là mất một buổi chiều cho một lỗi không tồn tại.

Vậy bên cạnh mỗi phép kiểm hãy ghi: input và sự kiện, tham số nào học và tham số nào đứng yên, chỗ tách gradient, nhịp làm mới của teacher và router, loss được định nghĩa ra sao, gradient lấy mốc từ đâu, và optimizer biến đổi nó thế nào.

Lab dưới đây tính các đạo hàm trong bài bằng công thức, trên những ví dụ vài con số. Nó không gọi teacher, không huấn luyện router. Gradient đúng cũng mới là điều kiện đầu tiên; student có tốt lên hay không thì phải đo riêng, theo cách của [MR9](lesson:mr9) và [SY1](lesson:sy-retention-evidence).

[[22 code]]
% code (giữ nguyên, rút gọn):
% theta = 0.0
% w = 1 / (1 + exp(-theta))
% loss1, loss2 = 1.0, 3.0
.title RF1 · Router tí hon và gradient của loss theo cặp
.prompt Tính tay hai kết quả của router (có và không tách trọng số), rồi loss và gradient của ví dụ $a$, $b$, $e$. Sau đó đổi $\theta$ thành $2$: gradient đầy đủ mạnh lên hay yếu đi, và vì sao?
.explain Router cho loss $2$, gradient đầy đủ $-0{,}5$, gradient khi tách trọng số là $0$. Loss theo cặp tính bằng hai cách đều ra $0{,}74$, với gradient $(0{,}76;\,-0{,}72;\,-0{,}04)$. Nếu $a$ hoặc $b$ lấy từ student mà không tách, gradient thật sẽ có thêm số hạng, và ba con số này không còn là đáp án.
[[/]]

[[23 summary]]
.items
- Giá trị loss không cho biết gradient. Còn phải biết sơ đồ tính toán, chỗ nào là bản chụp, chỗ nào tách gradient, và cách chuẩn hóa.
- Trọng số, teacher và student là ba đường tại một prefix cố định. Việc student chọn đi tới prefix nào là đường thứ tư.
- Trọng số đóng băng vẫn cho hidden state khác khi context khác. Và gradient khớp công thức chưa nói gì về chất lượng của student.
[[/]]

[[24 reflist]]
[[/]]

[[25 quiz]]
.qs
Q: Hai bản cài đặt cho cùng giá trị loss tại một điểm. Gradient của chúng có bắt buộc bằng nhau không?
*A) Không, vì chỗ tách gradient và cách phụ thuộc có thể khác
B) Có, loss bằng nhau thì gradient bằng nhau
C) Có, nếu dùng cùng optimizer
D) Có, nếu dùng cùng tập dữ liệu
E: Đạo hàm nói về cách hàm thay đổi quanh điểm ấy, không phải về giá trị tại điểm ấy. Router trong bài có cùng loss $2$ mà gradient là $-0{,}5$ hoặc $0$.

Q: Cho $L=\sum_k w_k\ell_k$ với $w_k$ phụ thuộc $\theta$. Ngoài $\sum_k w_k\nabla\ell_k$, đạo hàm đầy đủ còn có gì?
A) Không còn gì
*B) $\sum_k\ell_k\nabla w_k$
C) Chỉ có phần do phân phối prefix
D) Chỉ có weight decay
E: Đây là quy tắc đạo hàm của một tích, tại prefix cố định. Nếu prefix cũng do student sinh thì còn thêm một số hạng riêng.

Q: Một module của teacher được học từ $\theta_0$ rồi đóng băng. Khi cập nhật $\theta$ hiện tại, gradient có mặc nhiên chạy ngược qua quá trình học module ấy không?
A) Có, vì nó sinh ra từ student
B) Có, chỉ cần module là soft prompt
*C) Không, trừ khi ta viết hẳn bài toán hai cấp nối chúng lại
D) Có, nếu dữ liệu là on-policy
E: Việc học đã xong từ trước. Với $\theta$ hiện tại, module là hằng số, nên không có đường nào để gradient đi qua.

Q: Với $a$ cố định và $L=\tfrac12\sum_{i,j}a_ia_j(e_i-e_j)^2$, đạo hàm theo $e_i$ là gì?
A) $a_i(e_i-\mu)$
B) $e_i^2$
C) Luôn bằng $0$
*D) $2a_i(e_i-\mu)$
E: Loss này chính là $\mathrm{Var}_a(e)$. Đáp án ‹A› là hệ số trong mã CSD, ứng với một thang đo bằng một nửa. Vì vậy phải ghi rõ quy ước.

Q: Bạn dùng sai phân hữu hạn để kiểm một bản cập nhật cố ý tách trọng số. Khi dịch tham số thì làm gì với trọng số?
*A) Giữ nguyên giá trị đã chụp trước khi dịch
B) Luôn tính lại theo tham số mới
C) Bỏ logit của student ra khỏi loss
D) Chỉ cần giữ seed của optimizer
E: Tính lại trọng số nghĩa là đang kiểm đạo hàm của một hàm khác. Kết quả sẽ lệch dù mã không có lỗi.

Q: Backbone đóng băng nhưng teacher được thêm input đặc quyền. Hidden state có giữ nguyên không?
A) Có, vì trọng số không đổi
*B) Không, vì input và context đã khác
C) Có, miễn là số lớp như nhau
D) Có, nếu learning rate bằng 0
E: Hidden state là kết quả của trọng số *và* input. Trong ví dụ attention, thêm một giá trị $10$ làm đầu ra đổi từ $1$ thành $4$.
[[/]]
