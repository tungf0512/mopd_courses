@lesson df-distill | DF8 | Chưng Cất Diffusion: Gộp Bước, Consistency Và Hiệu Hai Score
@sig meaning.h3.p.p.anim.h3.p.h3.p.p.h3.p.formula.p.p.h3.p.p.ul.p.p.anim.h3.p.h3.ul.code.conceptlab.summary.reflist.quiz
@title
Chưng cất diffusion: gộp bước, consistency và hiệu hai score
@short
Chưng cất diffusion
@lede
Teacher vẽ một ảnh mất năm mươi bước, student chỉ được đi một bước. Cách dạy hiệu quả nhất hóa ra là một người quen của khóa học này: on-policy distillation với reverse KL, kèm đủ nhược điểm cũ.
@studio
- Đặt OPD cho LLM và DMD cho ảnh cạnh nhau. Chỉ ra bốn điểm giống và một điểm khác.
- Teacher có hai cụm 50/50 ở $\pm2$. Đoán ba điểm dừng có thể có của một student Gaussian, rồi kiểm tra bằng lab.
- Student một bước của bạn đạt FID tốt nhưng người dùng than ảnh nào cũng giống nhau. Bạn sẽ đo thêm hai thứ gì?
@body

[[0 meaning]]
.why Muốn sinh ảnh trong một hai bước, đổi solver là chưa đủ, phải dạy một mạng mới biết nhảy xa. Bài này đi qua ba cách dạy, và dùng những gì bạn đã biết về reverse KL để đoán trước student sẽ hỏng ở đâu.
.learn
- So ba họ phương pháp chưng cất diffusion.
- Suy ra gradient của reverse KL từ hiệu hai score.
- Đoán student sẽ bỏ mode nào khi biết nó xuất phát ở đâu.
.pre Bài 3 về OPD, bài 4 về forward và reverse KL, DF6 về đi ít bước.
.next DF9 dùng phần thưởng để đi xa hơn teacher.
[[/]]

## DF8.1 | Từ năm mươi bước xuống một bước

Teacher cần 50 lần gọi mạng cho một ảnh, còn bạn muốn student chỉ cần một lần. Cách nghĩ ra đầu tiên thường là: chạy teacher để có thật nhiều cặp (nhiễu, ảnh), rồi cho student hồi quy từ nhiễu ra ảnh. Nếu các cặp do ODE tạo ra thì về lý thuyết là ổn, vì mỗi nhiễu có đúng một ảnh.

Thực tế, ánh xạ ấy rất gập ghềnh: nhích nhiễu một chút, ảnh có thể đổi hẳn. Sai số bình phương lại không phân biệt được "đúng nội dung nhưng lệch vài điểm ảnh" với "sai nội dung". Mạng có hạn, không theo kịp từng khúc gập, nên nó chọn cách an toàn là trả lời lưng chừng. Kết quả vẫn là cái ảnh nhòe ở DF6.1. Có ba hướng tốt hơn. Ta sẽ dừng lâu nhất ở hướng thứ ba, vì nó chính là on-policy distillation dưới một cái tên khác.

[[4 anim]]
% scene=dmd id=anim-df-distill-1
.lens Đổi chỗ xuất phát của student rồi xem nó dừng ở cụm nào.
[[/]]

## DF8.2 | Hướng 1: mỗi lần chỉ gộp hai bước

Nếu nhảy một phát từ 50 bước xuống 1 là quá khó, hãy chia nhỏ cú nhảy. [Progressive Distillation](https://arxiv.org/abs/2202.00512) dạy student làm trong một bước điều mà teacher làm trong hai bước. Học xong, student trở thành teacher mới, và ta lặp lại. Đi từ 64 bước xuống 32, 16, 8 rồi 4 cần bốn vòng như vậy. Mỗi vòng là một bài hồi quy dễ, vì khoảng nhảy chỉ dài gấp đôi. Cái giá là phải huấn luyện nhiều lần, và sai số của mỗi vòng dồn sang vòng sau.

## DF8.3 | Hướng 2: mọi điểm trên một đường về cùng một chỗ

Hướng thứ hai bỏ hẳn chuyện đếm bước. [Consistency Models](https://arxiv.org/abs/2303.01469) dựa vào một tính chất đơn giản của ODE: đã ở trên cùng một quỹ đạo thì đi tiếp từ đâu cũng về một chỗ. Lab lấy một quỹ đạo, đứng ở các mức nhiễu $3$, $1{,}5$, $0{,}5$ và $0$, rồi từ mỗi chỗ đi tới cuối. Cả bốn lần đều ra $0{,}3288$.

Vậy ta huấn luyện một hàm $f(x,\sigma)$ đoán thẳng điểm cuối, với hai yêu cầu. Tại $\sigma=0$, nó phải trả lại chính $x$. Tại hai điểm kề nhau trên cùng quỹ đạo, nó phải cho cùng đáp án. Yêu cầu đầu neo giá trị ở đích, yêu cầu sau truyền giá trị ấy ngược lên dọc theo đường. Nếu bạn thấy quen thì đúng rồi, đây là khuôn mẫu của [học theo sai khác thời gian](lesson:rl-td): bước sau làm đáp án cho bước trước, còn đáp án thì lấy từ một bản sao chậm của chính mạng. Chỗ $\sigma=0$ giữ vai trạng thái kết thúc, nơi duy nhất giá trị được biết chắc. Nó cũng thừa hưởng luôn tính khí thất thường của phương pháp ấy.

## DF8.4 | Hướng 3: chỉ cần giống về phân phối

Hai hướng trên đều bắt student đi theo quỹ đạo của teacher. Nhưng người dùng đâu quan tâm nhiễu nào ra ảnh nào, họ chỉ cần ảnh trông như của teacher. [Distribution Matching Distillation](https://arxiv.org/abs/2311.18828) (DMD) nới yêu cầu đúng ở chỗ đó: toàn bộ ảnh của student phải phân bố giống ảnh của teacher, thế là đủ. Phương pháp này giảm reverse KL giữa hai phân phối, sau khi đã cộng nhiễu vào cả hai. Với generator $G$ có tham số $\theta$, gradient là:

[[12 formula]]
% công thức (giữ nguyên): \nabla_\theta\,\mathrm{KL}(p_\theta\,\Vert\,p_{T})=\mathbb E\Big[\big(s_{\theta}(x)-s_{T}(x)\big)\,\frac{\partial x}{\partial\theta}\Big],\qquad x=G_\theta(z)+\sigma\epsilon
.cap Lấy score của student trừ score của teacher ngay tại mẫu student vừa sinh, rồi truyền hiệu ấy ngược về tham số.
[[/]]

Công thức này suy ra được trong hai bước. Reverse KL là trung bình của $\log p_\theta(x)-\log p_T(x)$ trên mẫu của student. Nhích $\theta$ thì hai thứ thay đổi: mẫu $x$ dời chỗ, và chính hàm $\log p_\theta$ cũng đổi. Phần dời chỗ cho hiệu hai độ dốc nhân với $\partial x/\partial\theta$. Phần còn lại có trung bình bằng 0, đúng tính chất đã cho phép ta trừ baseline ở [R3](lesson:rl-pg), nên biến mất.

:::slow Thử với hai Gaussian
Student là $\mathcal N(0,1)$, teacher là $\mathcal N(2,1)$. Tại một mẫu $x$, score của student là $-x$, của teacher là $2-x$. Hiệu là $-x-(2-x)=-2$, ở mẫu nào cũng vậy. Tham số ở đây là trung bình của student, nhích nó $1$ thì mẫu dời $1$, nên gradient bằng $-2$. Đi ngược gradient, trung bình tăng lên, tức tiến về phía teacher. Kiểm lại: hai Gaussian này có $\mathrm{KL}=(\mu-2)^2/2$, đạo hàm tại $\mu=0$ đúng là $-2$.
:::

Còn hai score thì lấy ở đâu ra? Score của teacher chính là mạng teacher. Score của student thì chưa ai có, nên phải nuôi thêm một mạng phụ, liên tục huấn luyện trên những ảnh student vừa sinh. Hiệu của chúng chỉ hướng cho student: hãy đi về nơi teacher cho là dễ xảy ra, và tránh nơi mẫu của chính bạn đang chen chúc.

Lab kiểm tra công thức trên teacher hai cụm mà bạn sẽ gặp ngay ở mục sau. Đạo hàm của reverse KL theo trung bình ra $+0{,}0628$ khi tính từ hiệu score, và cũng ra $+0{,}0628$ khi tính bằng sai phân trực tiếp.

## DF8.5 | Nhận ra người quen

Hãy đặt cách làm vừa rồi cạnh [OPD](lesson:opd) cho LLM. Cả hai bên, student tự sinh mẫu, teacher chấm từng chỗ trên chính mẫu ấy, và gradient là của reverse KL. Điểm khác là LLM đọc được log-xác suất của mình, nên hiệu $\log\pi_S-\log\pi_T$ tính trực tiếp được, còn mô hình ảnh phải nuôi thêm một mạng mới biết score của chính student.

Giống nhau ở cách học thì cũng giống nhau ở nhược điểm. Teacher trong lab có hai cụm: 70% ở $-2$ và 30% ở $+2$. Student một bước là một Gaussian. Nó dừng ở đâu tùy vào chỗ xuất phát:

- Từ $-1{,}0$: về $-1{,}96$, độ lệch chuẩn $0{,}52$. Nó ôm trọn cụm lớn và bỏ cụm nhỏ.
- Từ $+3{,}0$: về $+1{,}88$, độ lệch chuẩn $0{,}56$. Nó kẹt ở cụm chỉ có 30%.
- Từ $0{,}3$: ở $-0{,}93$, độ lệch chuẩn $1{,}53$. Sau 500 bước nó phủ lên cả hai cụm.

Thế dùng forward KL thì sao? Như đã giải ở bài 4, nó bắt Gaussian khớp đúng trung bình và phương sai của teacher. Trung bình là $0{,}7\times(-2)+0{,}3\times2=-0{,}80$, độ lệch chuẩn $1{,}90$. Student này không bỏ cụm nào, nhưng tâm của nó rơi vào nơi mật độ teacher chỉ là $0{,}0314$, so với $0{,}559$ ở đỉnh. Ta gặp lại lựa chọn quen thuộc: chịu bỏ bớt mode, hoặc chịu sinh ra những mẫu không ai muốn.

Generator thật mạnh hơn một Gaussian nhiều, nên nó có thể phủ nhiều mode, nhưng áp lực bỏ mode vẫn còn đó. Vì vậy DMD gốc thêm một loss hồi quy trên các cặp có sẵn để giữ các mode, còn các bản sau đổi sang loss đối kháng với ảnh thật.

[[21 anim]]
% scene=klfit id=anim-df-distill-2
[[/]]

## DF8.6 | Vì sao phải cộng nhiễu trước khi so?

Trong công thức ở DF8.4 có một chi tiết nhỏ dễ lướt qua: $x$ là ảnh của student **cộng thêm nhiễu**. Bỏ nhiễu đi thì hỏng ngay từ đầu, vì lúc ấy ảnh của student và ảnh của teacher có thể nằm ở hai vùng không chạm nhau. Khi đó KL vô hạn, và score của teacher tại ảnh student là rác, vì teacher chưa bao giờ được huấn luyện ở nơi ấy. Cộng nhiễu làm hai phân phối loang ra và chồng lên nhau, nên mũi tên chỉ hướng mới có nghĩa. Lab dùng bốn mức nhiễu từ $2{,}0$ xuống $0{,}2$: mức lớn cho hướng tổng quát, mức nhỏ cho chi tiết, đúng như bài học ở [DF3](lesson:df-score).

## DF8.7 | Chấm một student ít bước

Bạn đã có một student chạy một bước và ảnh trông đẹp. Trước khi công bố, hãy nhìn bốn chỗ sau:

- **Đa dạng trong từng prompt.** Sinh 32 ảnh cho một prompt, đo khoảng cách trung bình giữa chúng rồi so với teacher. Bỏ mode lộ ra ở đây trước khi lộ ở FID.
- **Guidance đã nằm bên trong.** Teacher thường được chưng cất kèm một mức guidance cố định. Student thừa hưởng cả độ sắc lẫn sự thiếu đa dạng của mức ấy, và người dùng không vặn lại được.
- **Thời gian thật.** Giảm từ 50 xuống 1 lần gọi mạng không có nghĩa là nhanh gấp 50. Bộ mã hóa văn bản và bộ giải mã ảnh vẫn phải chạy mỗi bên một lần. Khi phần còn lại đã quá nhỏ, chúng chiếm gần hết thời gian.
- **Đối thủ thật.** Hãy so với teacher chạy 4 tới 8 bước bằng một solver tốt. Người dùng luôn có sẵn lựa chọn này, nên thắng teacher chạy 50 bước về tốc độ chưa nói lên nhiều.

[[26 code]]
.title DF8 · Student một bước học theo hiệu hai score
.prompt Trước khi chạy, viết ra dự đoán của bạn: student xuất phát ở $+3$ sẽ về cụm nào? Sau đó sửa teacher thành hai cụm 50/50 và tìm một điểm xuất phát khiến student phủ cả hai.
.explain Chương trình kiểm tra công thức gradient bằng sai phân, huấn luyện một student Gaussian từ ba chỗ xuất phát, rồi thử tính tự nhất quán trên một quỹ đạo. Ở đây score của student tính được chính xác, còn với ảnh thật nó phải học từ một mạng phụ và sẽ có thêm sai số.
[[/]]

[[27 conceptlab]]
% model=kl_gradient id=clab-df-distill
.lens Đổi chiều KL và xem lực kéo đổi theo. Hiệu hai score trong bài là bản liên tục của lực reverse KL ở đây.
[[/]]

[[28 summary]]
.items
- Gộp bước và consistency bắt chước quỹ đạo của teacher. Distribution matching chỉ đòi hai phân phối giống nhau.
- Hiệu score của student và teacher là gradient của reverse KL, nên student dễ bỏ các mode nhỏ, và bỏ mode nào thì tùy chỗ xuất phát.
- Phải cộng nhiễu trước khi so. Hai phân phối chưa chạm nhau thì score không chỉ được hướng.
[[/]]

[[29 reflist]]
[[/]]

[[30 quiz]]
.qs
Q: Progressive distillation đi từ 128 bước xuống 8 bước cần mấy vòng huấn luyện?
A) 120
B) 5
C) 16
*D) 4
>A) Bạn đã lấy hiệu $128-8$. Mỗi vòng không bớt đi một bước mà chia đôi số bước.
>B) Bạn đã đếm cả năm mốc 128, 64, 32, 16, 8. Số vòng là số lần chia đôi giữa các mốc, ít hơn số mốc một.
>C) 16 là tỉ số $128/8$. Mỗi vòng chỉ chia đôi, nên số vòng là số lần chia đôi để giảm 16 lần, tức $\log_2 16$.
E: Mỗi vòng dạy student làm trong một bước điều teacher làm trong hai, nên số bước giảm một nửa: 64, 32, 16, 8. Bốn vòng, tức $\log_2(128/8)$. Mỗi vòng là một lần huấn luyện, và sai số vòng trước dồn sang vòng sau.
S: DF8.2

Q: Tính tự nhất quán của consistency model đòi hỏi điều gì?
A) Cùng một $x$ cho cùng đáp án ở mọi mức $\sigma$
B) Mọi nhiễu ban đầu đều đi về cùng một ảnh
*C) Các điểm cùng quỹ đạo cho cùng điểm cuối
D) Mỗi bước student khớp hai bước teacher
>A) Cùng một $x$ ở hai mức nhiễu khác nhau nằm trên hai quỹ đạo khác nhau. Yêu cầu là cùng quỹ đạo, không phải cùng $x$.
>B) Nếu mọi nhiễu về một ảnh thì student chỉ sinh được đúng một ảnh. Mỗi quỹ đạo có điểm cuối riêng của nó.
>D) Đó là cách của progressive distillation. Consistency bỏ hẳn chuyện đếm bước, chỉ đòi các điểm trên một đường cho cùng đáp án.
E: Trên một quỹ đạo ODE, đi tiếp từ đâu cũng về một chỗ, nên $f(x,\sigma)$ phải cho cùng điểm cuối tại mọi điểm của đường ấy. Kèm theo là điều kiện biên: tại $\sigma=0$ hàm trả lại chính $x$. Thiếu điều kiện biên thì một hàm hằng cũng thỏa.
S: DF8.3

Q: Trong DMD, vì sao phải nuôi thêm một mạng phụ bên cạnh teacher và student?
*A) Để có score của phân phối student đang sinh
B) Để ước lượng score teacher tại ảnh của student
C) Để giữ các mode, thay cho loss hồi quy
D) Để dần thay thế teacher khi chạy đủ lâu
>B) Score của teacher chính là mạng teacher, gọi thẳng tại ảnh student là có. Thứ chưa ai có là score của student.
>C) Giữ mode là việc của loss hồi quy hay loss đối kháng thêm vào. Mạng phụ cung cấp một nửa của hiệu hai score.
>D) Teacher vẫn ở đó suốt quá trình. Mạng phụ chỉ bám theo phân phối student, được huấn luyện lại liên tục trên ảnh student vừa sinh.
E: Gradient cần hiệu $s_\theta-s_T$ tại mẫu student. Ta lấy mẫu từ student được, nhưng mật độ và score của nó không có sẵn, nên phải nuôi một mạng phụ học score trên chính ảnh student vừa sinh. Với LLM thì không cần, vì log-xác suất đọc được trực tiếp.
S: DF8.4

Q: Teacher có 70% ở $-2$ và 30% ở $+2$. Student Gaussian xuất phát ở $+3$, học theo reverse KL. Nó dừng gần đâu?
A) Gần $-2$, vì đó là cụm lớn hơn
B) Ở $-0{,}8$, trải rộng phủ cả hai cụm
*C) Gần $+2$, kẹt lại ở cụm nhỏ 30%
D) Ở $0$, giữa hai cụm, cân bằng hai bên
>A) Đó là chỗ dừng khi xuất phát ở $-1$. Reverse KL có nhiều điểm dừng, và từ $+3$ student rơi vào cụm gần nhất.
>B) Trung bình $-0{,}8$ với độ rộng lớn là lời giải của forward KL, thứ không bỏ cụm nào. Reverse KL thì chịu bỏ mode.
>D) Giữa hai cụm là nơi teacher gần như không có mẫu. Reverse KL phạt nặng việc sinh mẫu ở đó, nên student không dừng ở đây.
E: Reverse KL có nhiều điểm dừng, và student về điểm nào tùy chỗ xuất phát. Từ $+3$, lab cho student dừng ở $+1{,}88$ với độ lệch chuẩn $0{,}56$: nó kẹt ở cụm chỉ có 30%. Trung bình $-0{,}8$, độ lệch chuẩn $1{,}9$ là lời giải của forward KL.
S: DF8.5

Q: Trong DMD, vì sao phải cộng nhiễu vào ảnh student trước khi so hai score?
A) Để student khỏi học thuộc ảnh của teacher
*B) Để hai phân phối chồng nhau, score có nghĩa
C) Để mẫu student đa dạng hơn, đỡ bị bỏ mode
D) Để gradient nhỏ lại, huấn luyện ổn định hơn
>A) Student không hồi quy theo ảnh teacher, nên học thuộc không phải mối lo. Vấn đề là score của teacher ở nơi nó chưa từng thấy dữ liệu.
>C) Nhiễu không chữa được chuyện bỏ mode. Có nhiễu rồi, reverse KL vẫn để student kẹt ở một cụm tùy chỗ xuất phát.
>D) Mục đích không phải làm gradient nhỏ đi. Không có nhiễu, gradient lấy từ score rác của teacher nên sai cả hướng.
E: Lúc đầu ảnh student và ảnh teacher có thể nằm ở hai vùng không chạm nhau. Khi đó KL vô hạn, và score của teacher tại ảnh student là rác. Cộng nhiễu làm hai phân phối loang ra và chồng lên nhau, nên hiệu score mới chỉ được hướng.
S: DF8.6

Q: Bạn muốn cho thấy student một bước của mình đáng dùng. Nên so tốc độ và chất lượng với đối thủ nào?
*A) Teacher chạy 4 tới 8 bước với solver tốt
B) Teacher chạy 50 bước như lúc chưng cất
C) Student lúc chưa huấn luyện, làm mốc dưới
D) Teacher chạy 1.000 bước cho chất lượng tối đa
>B) Thắng teacher 50 bước về tốc độ là dễ. Người dùng không bị buộc chạy 50 bước, họ có thể chạy teacher vài bước bằng solver tốt.
>C) Student chưa huấn luyện chỉ cho biết bạn có học được gì không. Nó không phải lựa chọn mà người dùng sẽ cân nhắc.
>D) 1.000 bước là mốc chất lượng, không phải lựa chọn ai dùng thật. Thắng nó về tốc độ còn dễ hơn thắng 50 bước.
E: Nếu không chưng cất, người dùng vẫn có thể chạy teacher 4 tới 8 bước bằng một solver tốt, nên đó là đối thủ thật. Nhớ đo cả thời gian thật, vì bộ mã hóa văn bản và bộ giải mã ảnh vẫn chạy mỗi bên một lần.
S: DF8.7
[[/]]
