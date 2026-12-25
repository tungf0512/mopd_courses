@lesson mr2 | MR2 | MR2 · Phân phối trạng thái và hình học KL
@sig meaning.h3.p.mathdeep.anim.conceptlab.h3.ul.code.warn.anim.reflist.h3.p.p.p.p.p.p.code.h3.p.reflist.p.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Học ở đâu và phạt thế nào: hai câu hỏi của on-policy KL
@short
KL và trạng thái on-policy
@lede
"On-policy distillation tức là dùng reverse KL." Bạn sẽ gặp câu này ở rất nhiều nơi, và nó trộn hai quyết định chẳng liên quan gì tới nhau.
@studio
- Vẽ ba con đường mà tham số student có thể đi vào loss tại một prefix, rồi thêm con đường thứ tư qua việc sinh ra prefix. Giải thích vì sao một bản chụp đóng băng khác với một module đang chạy.
- Tự tính ví dụ router: loss bằng $2$, đạo hàm bằng $-0{,}5$ khi giữ đường qua trọng số và bằng $0$ khi ngắt nó. Với mỗi trường hợp, sai phân hữu hạn phải được tính như thế nào để kiểm tra đúng thứ cần kiểm tra?
- Vẽ đồ thị tính toán cho một công thức MOPD có router, có làm mới nhãn teacher và có dùng lại rollout cũ. Điều nào trên đồ thị suy được bằng toán, điều nào phải huấn luyện mới biết?
@body

[[0 meaning]]
.why Chiều của KL và nơi lấy prefix là hai quyết định riêng. Khi đọc hay viết về OPD, bạn cần nói rõ thêm: KL tính trên từng token hay trên cả chuỗi, có ngắt gradient ở bước sinh prefix không, và gradient được ước lượng ra sao. Lẫn các thứ này với nhau, hai người có thể cãi nhau cả buổi về hai thuật toán khác nhau.
.learn
- Viết ra bốn cách ghép nguồn prefix với chiều KL, và biết cả bốn đều dùng được.
- Phân biệt KL theo từng token với KL trên cả chuỗi.
- Tự kiểm tra gradient bằng sai phân hữu hạn khi việc lấy mẫu cũng phụ thuộc tham số.
.pre F2 (hai chiều KL), F3 (score function), bài 3 và bài 4 (OPD, forward và reverse KL), MR1 (vì sao nơi lấy prefix lại quan trọng).
.next MR3 (loss tại từng token được cộng thành loss của nhiều miền ra sao), MR5 (gradient đi thành bước cập nhật), RF1 (đủ bốn đường gradient khi mục tiêu cũng di động).
[[/]]

## MR2.1 | Hai công tắc độc lập, bốn cách bật

MR1 xếp các phương pháp theo hai câu hỏi: ai tạo prefix, và teacher nói bằng gì. Ở đây ta biến chúng thành hai công tắc. Công tắc thứ nhất: prefix do **teacher** hay **student** viết. Công tắc thứ hai: tại mỗi prefix, ta phạt chênh lệch bằng **forward** KL, $\mathrm{KL}(\pi_T\,\|\,\pi_S)$, hay **reverse** KL, $\mathrm{KL}(\pi_S\,\|\,\pi_T)$, giữa hai phân phối token tiếp theo. Hai công tắc bật tắt riêng, nên có bốn cách, và cả bốn đều chạy được. Chúng khác nhau ở dữ liệu huấn luyện, ở việc teacher phải cho xem những gì, và ở độ phức tạp của gradient.

Vậy vì sao nhiều người tin forward KL thì phải học trên dữ liệu của teacher? Vì điều đó đúng với forward KL trên *cả chuỗi*, nơi kỳ vọng lấy theo teacher: muốn ước lượng nó thì phải có câu do teacher viết. Còn forward KL tại từng token thì tính ở prefix nào cũng được, kể cả prefix do student viết:

[[3 mathdeep]]
% công thức (giữ nguyên): \mathcal L_{\mathrm{stud\,states}}^{F}=\mathbb E_{h\sim d_{\pi_S}}\left[D_{\mathrm{KL}}\left(\pi_T(\cdot\mid h)\Vert\pi_S(\cdot\mid h)\right)\right]
.name Forward KL trên prefix do student viết
.read
- d_{\pi_S} :: Phân phối các prefix do chính student sinh ra bằng policy hiện tại.
- \pi_T(\cdot\mid h) :: Phân phối token tiếp theo của teacher tại đúng prefix đó.
- \pi_S(\cdot\mid h) :: Phân phối token tiếp theo của student tại prefix đó.
.whole Để student viết, dừng ở từng prefix, rồi đo xem nó lệch teacher bao nhiêu theo chiều forward. Trạng thái on-policy và chiều forward đứng cạnh nhau rất bình thường.
.intuition Nguồn prefix trả lời "học ở đâu". Chiều KL trả lời "lệch kiểu nào thì bị phạt nặng".
.origin Công thức có được khi tách phân phối trạng thái ra khỏi KL từng token. Mục tiêu trên cả chuỗi, và phần gradient đi qua $d_{\pi_S}$, phải phân tích riêng; ta sẽ làm ở MR2.3.
[[/]]

[[4 anim]]
% scene=klfit id=anim-mr2-1
.lens Teacher có hai đỉnh mà student chỉ có một. Đổi chiều KL và xem student chịu bỏ phần nào.
[[/]]

[[5 conceptlab]]
% model=kl_gradient id=mr2-lab-1
.lens Giữ nguyên hai phân phối, chỉ đổi chiều KL. Giá trị loss khác nhau đã đành; hãy xem gradient lên từng logit của student có cùng hướng không.
[[/]]

## MR2.2 | Ba câu quen miệng, và điều kiện đi kèm

Tách được hai công tắc rồi, ta xem lại ba câu người ta hay nói về chúng. Câu nào cũng có phần đúng, và cũng cần một điều kiện đi kèm.

- **"Forward KL thì trải rộng, reverse KL thì bám một đỉnh."** Hình ảnh này có ích khi student không đủ khả năng khớp teacher. Nếu student đủ sức, có cùng vùng xác suất khác 0 và được tối ưu tới nơi, cả hai chiều đều về $0$ tại $\pi_S=\pi_T$. Vì vậy cũng đừng kết luận rằng forward KL luôn làm văn bản nhạt.
- **"Cứ ngắt gradient ở prefix là được."** Làm vậy, bạn có một bài học có giám sát trên những trạng thái vừa thu. Nhưng mục tiêu on-policy đầy đủ còn một phần gradient nữa, vì $d_{\pi_S}$ cũng phụ thuộc $\theta$. Cách cài đặt này dùng được, chỉ là đừng gọi nó là gradient chính xác của mục tiêu trên cả chuỗi.
- **"Lấy một token mẫu cũng như tính cả từ điển."** Đúng về trung bình khi ước lượng kỳ vọng, nhưng phương sai có thể lớn. Còn cắt lấy top-$k$ thì có thể đưa thêm thiên lệch.

[[8 code]]
.title Hai chiều KL chấm ba student như thế nào?
.prompt Teacher có hai đỉnh bằng nhau. Có ba student: một phủ rộng, một bám vào một đỉnh, một khớp đúng. Trước khi chạy, hãy đoán xem chiều nào phạt student bám đỉnh nặng hơn.
.explain Student khớp đúng được $0$ ở cả hai chiều. Student bám đỉnh bị forward KL phạt $0{,}9085$ nhưng reverse KL chỉ phạt $0{,}5122$; student phủ rộng thì ngược lại, $0{,}0891$ so với $0{,}1601$. Ở ví dụ này cả hai chiều vẫn cùng xếp student phủ rộng trên student bám đỉnh. Hãy chỉnh các con số để tìm một cặp mà hai chiều xếp hạng khác nhau.
[[/]]

:::warn Khi muốn nói "reverse KL tốt hơn"
Tốt hơn với student nào, dữ liệu nào, nhiệt độ bao nhiêu, phương sai ước lượng ra sao, ngân sách tính toán và chỉ số đánh giá là gì? Hình hai quả chuông Gauss rất đẹp để hiểu ý tưởng, nhưng nó không trả lời được câu hỏi này cho LLM của bạn.
:::

[[10 anim]]
% scene=rollouterr id=anim-mr2-2
.lens Lần này hãy để ý *xác suất rẽ nhánh*. Nếu student bớt rẽ vào nhánh xấu, tổng lỗi giảm dù cách xử lý trong mỗi nhánh không đổi.
[[/]]

[[11 reflist]]
[[/]]

## MR2.3 | Phần gradient bị bỏ quên: một cái cây hai bước

Câu thứ hai ở trên nói có một phần gradient bị mất khi ngắt đường qua prefix. Mất bao nhiêu? Ta dựng quá trình nhỏ nhất có thể, chỉ hai bước. Bước đầu, student rẽ trái với xác suất $p$, rẽ phải với xác suất $1-p$. Ở bước hai, KL tại nhánh trái là $2$, tại nhánh phải là $0$; ta giữ hai số này cố định để chỉ nhìn tác dụng của bước đầu. KL kỳ vọng ở bước hai là $p\times2+(1-p)\times0=2p$, nên đạo hàm theo $p$ phải bằng $2$: bớt rẽ trái thì bớt lỗi.

Bây giờ làm như nhiều bản cài đặt: để student sinh prefix, tính loss ở bước hai, và coi prefix là dữ liệu cố định. Từ loss không còn đường nào về xác suất rẽ trái, nên gradient theo $p$ bằng $0$. Lấy thêm mẫu cũng không cứu được: thu vô hạn prefix rồi ngắt gradient thì vẫn ra $0$. Ta đã bỏ mất đạo hàm của chính trọng số $p$. CA3 gọi đây là đường qua phân phối, nằm cạnh đường qua hàm mà autograd vẫn thấy. Vì vậy cần gọi tên cho rõ: thứ ta vừa tính là semi-gradient, tức gradient khi coi các trạng thái vừa thu là cố định, còn gradient đầy đủ là chuyện khác.

:::slow Loss không chứa $p$, sao đổi $p$ lại đổi loss?
Đếm 100 rollout. Khi $p=0{,}5$, có 50 lượt rẽ trái, mỗi lượt bị phạt 2, tổng là 100. Giảm $p$ còn $0{,}4$ thì chỉ 40 lượt rẽ trái, tổng là 80. Không lượt nào được chấm nhẹ hơn, chỉ là ít lượt đi vào chỗ bị phạt hơn. Trung bình mỗi rollout giảm từ 1 xuống $0{,}8$, tức $0{,}2$ khi $p$ giảm $0{,}1$: đạo hàm bằng 2. Autograd cầm 50 lượt rẽ trái đã ghi sẵn, nên không biết con số 50 ấy có thể đổi.
:::

Muốn lấy lại phần đã mất, ta dùng score function ở F3, công cụ mà policy gradient ở R3 dựa vào: nhân loss phía sau với đạo hàm của log xác suất nhánh đã chọn. Đạo hàm của $\log p$ theo $p$ là $1/p$. Nhánh trái có loss $2$ và score $1/p$, xảy ra với xác suất $p$, nên đóng góp $p\times2\times\frac1p=2$. Nhánh phải có loss $0$ nên không đóng góp gì. Tổng đúng bằng $2$ như tính tay. Nếu bạn tối đa hóa âm KL thì dấu đổi thành $-2$. Còn nếu tham số cũng làm thay đổi phân phối ở bước hai, phải cộng thêm gradient trực tiếp của phần đó.

Với reverse KL trên cả chuỗi, cách làm y hệt, chỉ dài hơn. Log xác suất của chuỗi là tổng log xác suất từng token, nên mỗi token có một score. Hệ số đi kèm là tổng log-ratio giữa teacher và student. Một token không thay đổi được những gì đã viết trước nó, nên các phần nằm trước hành động hiện tại có kỳ vọng bằng $0$ khi nhân với score và được bỏ đi. Còn lại tổng từ vị trí này về sau, tức reward-to-go, giống hệt policy gradient ở R3 với log-ratio đóng vai phần thưởng. Log-ratio ngay tại token chỉ là số hạng đầu tiên của tổng ấy. Nếu bạn chia cho độ dài hoặc dùng hệ số chiết khấu khác $1$, bạn đã chuyển sang một mục tiêu khác.

Giờ nhìn lại bốn cách bật công tắc:

- Prefix của teacher với forward KL là bài học có giám sát quen thuộc.
- Prefix của student với forward KL dùng được nếu teacher cho xem phân phối ở đó.
- Prefix của teacher với reverse KL cũng tính được, nhưng dữ liệu không vì thế mà thành on-policy.
- Prefix của student với reverse KL là cách OPD hay dùng.

Cả bốn cái tên đều chưa nói một điều: có cộng phần tương lai không, hay đã ngắt gradient ở prefix? Muốn biết thuật toán hoàn chỉnh, bạn phải hỏi thêm câu đó.

Đọc tới đây, cách chắc nhất để tin là tự kiểm tra. Liệt kê mọi nhánh của cây, tính mục tiêu chính xác, suy gradient theo logit ở gốc, rồi so ba con số: ước lượng đầy đủ, ước lượng chỉ dùng log-ratio tại chỗ, và sai phân hữu hạn. Code dưới đây làm đúng việc ấy cho bước rẽ đầu tiên. [OD1](lesson:od-sequence-gradients) có một cây đầy đủ hơn, với tham số ở cả gốc lẫn hai nhánh.

[[19 code]]
.title Chỉ nhìn token hiện tại, hay nhìn cả phần sau?
.prompt Tại $\theta=0$, student rẽ trái và phải với xác suất bằng nhau, giống hệt teacher. KL ở bước sau là $2$ bên trái và $0$ bên phải. Hãy đoán gradient của mục tiêu (âm KL cả chuỗi) theo hai cách: chỉ dùng log-ratio tại chỗ, và dùng cả phần tương lai.
.explain Cách chỉ nhìn tại chỗ cho $0$: ở gốc, student đã giống teacher nên có vẻ chẳng có gì để sửa. Cách nhìn cả phần sau cho $-0{,}5$, khớp với sai phân hữu hạn: nên bớt rẽ trái. Hai điểm thử còn lại, $\theta=-0{,}7$ và $\theta=0{,}9$, cho cùng kết luận. Phần chênh lệch chính là thứ bị bỏ khi ngắt gradient ở prefix.
[[/]]

## MR2.4 | Xem thêm: cùng bài giảng, một câu hỏi khác

Đây vẫn là bài giảng của Nathan Lambert đã giới thiệu ở MR1. Lần này hãy xem với cây hai bước ở trên trong đầu, và để ý chỗ nào nói về KL tại một trạng thái, chỗ nào nói về log-ratio của một token lấy mẫu.

[[22 reflist]]
[[/]]

**Câu tự kiểm tra:** ước lượng từ một token khác với kỳ vọng KL ở đâu, và khác với gradient đầy đủ ở đâu?

**Đính chính của tác giả, nên xem kèm:** log-ratio tại một token do student lấy mẫu là một mẫu Monte Carlo của reverse KL. Nó chưa phải cả kỳ vọng, và cũng chưa hẳn là toàn bộ gradient của OPD. Xem [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Để luyện thêm, [KD2](lesson:kd-estimators) có gradient tại prefix cố định, hai cái bẫy của autodiff và một lưu ý về trạng thái khi thay KL bằng cross-entropy. [KD4](lesson:kd-contracts) nối các đại lượng này với chuyện dịch token và mặt nạ trong code.

## MR2.5 | Student đủ sức, teacher chấm đầy đủ, mà gradient vẫn thiếu

Có người sẽ cãi: phần thiếu ấy chắc chỉ xuất hiện khi student yếu hoặc teacher chấm sơ sài. Ta thử một cây khác. Tham số $a$ chỉ điều khiển ngã rẽ ở gốc, với xác suất vào nhánh A là $\alpha=\sigma(a)$, còn $b$ và $c$ điều khiển hai nhánh sau. Cho KL ở nhánh A là $D_A=0$ và ở nhánh B là $D_B=\ln1{,}25$. Ngay tại gốc, student đang giống hệt teacher nên gốc không góp gì vào gradient. KL phía sau trung bình là $\alpha D_A+(1-\alpha)D_B$, và sigmoid có đạo hàm $\alpha(1-\alpha)$, nên đạo hàm theo $a$ là $\alpha(1-\alpha)(D_A-D_B)$. Tại $\alpha=1/2$, nó bằng $-\ln1{,}25/4$. Còn gradient tính trên prefix đóng băng thì bằng $0$. Student có mạnh tới đâu và teacher có chấm kỹ tới đâu, khoảng cách này vẫn còn chừng nào hai nhánh còn lệch nhau.

[OD1](lesson:od-sequence-gradients) liệt kê đủ các nhánh để bạn tính lại. Khi đọc một bản cài đặt dùng log-ratio làm reward, hãy tìm đúng một chi tiết: nó cộng các số hạng về sau theo vị trí token, hay chỉ lấy số hạng tại chỗ? Nếu reward được chia cho độ dài, hãy viết lại mục tiêu cho đúng trước khi đem so với sai phân hữu hạn, nếu không bạn đang so hai thứ khác nhau.

## MR2.6 | Ba con đường bên trong, một con đường bên ngoài

Tới giờ ta chỉ có một teacher. Với nhiều teacher, mọi thứ thêm một tầng, vì phải có router quyết định nghe ai. Tại prefix $h$, loss là tổng có trọng số $L_\theta(h)=\sum_k w_k(\theta,h)\,\ell(\theta,\phi_k(\theta);h)$, với $w_k$ là trọng số router dành cho teacher $k$ và $\phi_k$ là tham số của teacher ấy. Nhìn vào công thức, $\theta$ xuất hiện ở ba chỗ, nên có ba con đường: qua dự đoán của student, qua trọng số router, và qua cách dựng teacher. Con đường thứ tư nằm bên ngoài, ở việc prefix $h$ được sinh theo $d_\theta$. [RF1](lesson:rf-moving-objectives) khai triển từng con đường.

Muốn biết con đường nào đang mở, hãy nhìn đầu vào chứ đừng nhìn tên phương pháp. Teacher đã đóng băng mà router lại dùng entropy của student thì đường qua router vẫn mở. Ngược lại, router chỉ dùng teacher và mô hình tham chiếu đã đóng băng, tại một prefix cố định, thì không có đường nào từ router về student. Còn nếu teacher được tạo một lần từ bản chụp $\theta_0$ rồi khóa lại, đạo hàm theo $\theta$ hiện tại không đi ngược về lịch sử ấy. Muốn tính cả phần đó, bạn phải giải bài toán hai tầng với hypergradient (đạo hàm đi ngược qua cả quá trình đã tạo ra teacher), một bài toán khác hẳn.

## MR2.7 | Cùng một loss, hai bước cập nhật khác nhau

Giữ hay ngắt con đường qua router thì khác nhau ra sao? Hai teacher là đủ để thấy. Cho trọng số $w=\sigma(\theta)$, hai loss là hằng số $1$ và $3$. Tại $\theta=0$, $w=0{,}5$ và loss bằng $0{,}5\times1+0{,}5\times3=2$. Nếu giữ đường qua router, đạo hàm là $w(1-w)(1-3)=0{,}25\times(-2)=-0{,}5$. Nếu ngắt trọng số, đạo hàm bằng $0$. In loss ra thì hai bản cài đặt giống hệt nhau, tới lúc cập nhật thì một bên đi, một bên đứng yên. Cả hai đều có thể là chủ ý, miễn bạn biết mình đang chọn bên nào. Và cũng để ý: ở bên "đi", loss giảm chỉ vì router dồn sang teacher dễ hơn, student chưa học thêm được gì.

:::far Sửa chỗ yếu, hay né chỗ yếu?
Hai ví dụ trong bài có cùng một dáng. Ở cây hai bước, loss giảm nhờ student bớt rẽ vào nhánh khó. Ở router, loss giảm nhờ nghe teacher dễ hơn. OD1.3 kể nó như chuyện học sinh kém hình học chọn đề không có hình, còn D4 cho thấy diffusion LLM né token khó bằng cách đổi thứ tự viết. Ngắt gradient ở những đường ấy có mất mát, nhưng cũng buộc mô hình phải sửa. Với hệ của bạn, né có phải là điều bạn muốn?
:::

Khi kiểm tra bằng sai phân hữu hạn, hãy chụp lại batch prefix, bản teacher, giá trị router và xác suất lúc sinh trước khi nhích $\theta$. Muốn kiểm tra semi-gradient thì giữ nguyên các bản chụp đã ngắt. Muốn kiểm tra mục tiêu đầy đủ thì tính lại mọi thứ phụ thuộc $\theta$. Sinh rollout mới ở mỗi vòng làm dữ liệu đổi theo student, nhưng autograd trên một prefix đã lưu vẫn không tự tạo ra phần gradient còn thiếu. Cuối cùng, ghi lại cả optimizer: hai gradient giống nhau, qua hai trạng thái Adam khác nhau, vẫn cho hai bước đi khác nhau.

[[33 quiz]]
.qs
Q: Có thể tối ưu forward KL trên prefix do student sinh ra không?
A) Không, on-policy thì phải là reverse KL
*B) Có, miễn teacher cho xem phân phối token tại prefix ấy
C) Chỉ khi dùng DPO
D) Chỉ khi bỏ decoder
E: Nguồn prefix và chiều KL là hai công tắc riêng. Forward KL cần phân phối của teacher tại prefix đang xét, prefix ấy ai viết cũng được.

Q: Khi nào thì cả hai chiều KL cùng bằng $0$?
*A) Khi student khớp đúng teacher
B) Khi teacher nhỏ hơn student
C) Khi nhiệt độ bằng 0
D) Khi từ điển có ít nhất 2 token
E: KL bằng $0$ đúng khi hai phân phối trùng nhau. Sự khác biệt giữa hai chiều chỉ lộ ra khi student chưa, hoặc không thể, khớp teacher.

Q: Cho $w=\sigma(\theta)$ và $L=w\cdot1+(1-w)\cdot3$. Tại $\theta=0$, đạo hàm khi giữ đường qua $w$ và khi ngắt $w$ lần lượt là bao nhiêu?
A) $0$ và $0$
B) $2$ và $2$
*C) $-0{,}5$ và $0$
D) $0{,}5$ và $-0{,}5$
E: Giữ đường qua $w$: $w(1-w)(1-3)=0{,}25\times(-2)=-0{,}5$. Ngắt $w$ thì hai loss còn lại đều là hằng số nên đạo hàm bằng $0$. Giá trị loss trong cả hai trường hợp vẫn là $2$.

Q: Router chỉ dùng teacher và mô hình tham chiếu đã đóng băng, tại một prefix cố định. Có gradient nào đi về tham số student qua trọng số router không?
A) Có, vì prefix này từng do student sinh ra
B) Có, vì phương pháp thuộc họ MOPD
C) Có, luôn có hypergradient
*D) Không, vì trong đồ thị tính toán không có đường nào như vậy
E: Token đã lưu là số nguyên cố định, không mang gradient dù ai viết ra chúng. Ảnh hưởng của student lên việc *sinh* prefix là một phần khác, nằm ở ngoài và phải tính riêng.
[[/]]

[[34 summary]]
.items
- Hãy tách ba câu hỏi: học trên trạng thái của ai, đo chênh lệch bằng gì, và ước lượng gradient thế nào.
- Câu "trải rộng" hay "bám đỉnh" chỉ có nghĩa khi nói kèm student mạnh cỡ nào và được tối ưu tới đâu.
[[/]]
