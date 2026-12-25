@lesson paper-kl-free-opd | KD6 | KL có cần thiết cho OPD? BinaryOPD, High-Disagreement Tokens & C-MOPD
@sig frameworkmap.meaning.h3.p.p.p.anim.conceptlab.h3.p.p.p.p.p.h3.p.p.p.h3.p.formula.p.p.p.p.h3.p.p.ul.p.p.p.h3.p.p.p.h3.p.formula.p.h3.p.p.p.p.h3.p.p.formula.p.p.h3.p.ul.p.p.p.p.h3.p.p.p.h3.p.ul.p.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.p.p.h3.p.p.p.h3.p.p.p.p.h3.p.p.p.p.p.h3.p.formula.p.p.h3.p.p.p.h3.p.ul.p.p.h3.p.p.p.p.p.h3.p.p.p.h3.p.p.p.code.summary.reflist.quiz
@title
Teacher chỉ nói "tăng" hay "giảm" thì student có học được không?
@short
BinaryOPD và C-MOPD
@lede
Teacher biết chính xác mình lệch với student bao nhiêu ở từng token. Nếu ta vứt con số ấy đi, chỉ giữ lại một dấu cộng hoặc trừ, việc chưng cất có hỏng không? Một bài báo đã thử, và kết quả khiến ta phải nghĩ lại xem KL đang làm việc gì.
@studio
- Kể lại cho một bạn vừa học OPD: vì sao chỉ giữ dấu mà bỏ độ lớn vẫn có thể dạy được student? Cách giải thích "được sửa nhiều lần" yếu ở chỗ nào?
- Gấp bài lại, tự suy gradient của reverse KL tại một tiền tố, nối BinaryOPD với total variation, rồi tính hai vector hướng cho $p=(0{,}6;0{,}3;0{,}1)$ và $q=(0{,}2;0{,}3;0{,}5)$.
- Bạn có ba teacher và muốn so C-MOPD với cách mỗi prompt một teacher, cùng chi phí teacher. Viết bản kế hoạch: định tuyến, $\epsilon$, tokenizer, mặt nạ, mẫu số, seed và các miền để riêng.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why On-policy distillation thường được giới thiệu cùng với reverse KL, tới mức ta tưởng hai thứ là một. Bài báo này tách chúng ra: thay reward KL bằng một dấu, rồi xem khi nhiều teacher cãi nhau thì nên nghe ai.
.learn
- Tự suy gradient của KL tại một tiền tố và hiểu BinaryOPD đã thay đổi đúng chỗ nào.
- Xếp token vào ba nhóm bất đồng và áp dụng quyền phủ quyết của C-MOPD, kể cả khi con số nằm đúng biên.
- Đọc bảng kết quả với những câu hỏi đúng: Avg@8 là gì, tiền tố do ai sinh, mẫu số đếm cái gì.
- Thiết kế một thí nghiệm công bằng về chi phí teacher và có đo độ dao động.
.pre Bài 3 và bài 6 về vòng lặp OPD, MOPD; KD2 về gradient của reverse KL qua softmax; KD3 về các cách gộp teacher; IT4 và IT8 về KL tại một token và trên cả chuỗi.
.next KD7 chữa cùng chứng tỉ số quá lớn mà vẫn giữ độ lớn; PG4 nói vì sao giá trị của KL và gradient của nó là hai chuyện. Trước khi huấn luyện, hãy tự viết quy trình tái lập.
[[/]]

## KD6.1 | Bài báo hỏi điều gì?

Ở bài [OPD](lesson:opd), student viết, teacher chấm từng token, và điểm chấm là một log tỉ số xác suất. Cộng lại theo kỳ vọng, ta được reverse KL. Mọi thứ khớp nhau đẹp tới mức ít ai hỏi: có thật sự cần con số chính xác ấy không?

Có hai câu hỏi khác nhau nấp trong đó. Một là câu hỏi toán: KL định nghĩa "khớp phân phối" như thế nào? Hai là câu hỏi thực nghiệm: một tín hiệu đơn giản hơn có cho kết quả làm bài tương đương không? Bài báo trả lời câu thứ hai. Tác giả thay độ lớn bằng dấu, bật tắt tín hiệu ở từng nhóm token để xem nhóm nào quan trọng, rồi đề xuất một cách gộp nhiều teacher tên là C-MOPD (Consensus Multi-Teacher On-Policy Distillation).

Bài học này đọc theo bản PDF 28 trang có tiêu đề "Do We Really Need KL Divergence for On-Policy Distillation of Large Language Models?". Đầu trang ghi bài đang được phản biện ẩn danh tại ICLR 2027, tức là chưa có quyết định nhận. Bạn có thể tra cứu [bản công khai cùng tiêu đề](https://arxiv.org/abs/2609.33791), nhưng bản arXiv v1 xếp phụ lục khác. Mọi số trang và số bảng ở đây, nhất là phần dẫn xuất ở trang 19–21 và thí nghiệm hai teacher, là theo bản PDF.

Trước khi đi tiếp, ta thống nhất ký hiệu. $p$ là student, $q$ là teacher đứng yên, $s$ là prompt cộng với phần đã viết, $a$ là token kế tiếp, log là log tự nhiên. Hai mô hình phải chấm cùng một token dưới cùng một ngữ cảnh. Nếu chúng khác tokenizer hoặc khác khuôn chat, phải giải quyết chuyện căn khớp trước đã. Nếu còn ngại phần nào, hãy xem lại [KD2](lesson:kd-estimators) về cách ước lượng gradient, [KD3](lesson:kd-mixtures) về gộp teacher và [IT4](lesson:it-relative-entropy) về vùng có xác suất dương.

[[6 anim]]
% scene=opdloop id=anim-paper-kl-free-opd-1
.lens Đổi giữa "student tự viết" và "câu mẫu của teacher". BinaryOPD giữ nguyên vòng lặp này, chỉ đơn giản hóa lời chấm thành tăng, giảm hoặc giữ.
[[/]]

[[7 conceptlab]]
% model=teacher_mix id=paper-kl-free-opd-lab-1
.lens Lab này ôn lại KD3: hai cách trung bình teacher cho hai đích khác nhau. Hãy nhớ con số bạn thấy khi hai teacher bất đồng, vì C-MOPD ở nửa sau bài sẽ xử lý bất đồng theo cách khác hẳn.
[[/]]

## KD6.2 | Vài từ cần nắm trước khi đọc công thức

Bài này dài, nên bạn hãy đi ba lượt. Lượt đầu chỉ cần hiểu vòng lặp: student viết, teacher chấm trên chính bài viết ấy, student sửa. Lượt hai, cầm bút làm các ví dụ ba token và ba teacher. Lượt ba mới để ý chuyện triển khai như dừng gradient, mẫu số và giao thức thí nghiệm.

Một **tiền tố** (hay trạng thái) $s_t$ gồm prompt và mọi token đã viết trước vị trí $t$. Student chọn token $a_t$, và cả chuỗi token tạo thành một rollout. Khi chấm, teacher đọc đúng những tiền tố student đã viết rồi cho biết xác suất của token kế tiếp. Nó không viết lời giải của riêng mình. Nhờ vậy teacher hướng dẫn được cả ở những nhánh mà nếu tự làm nó hiếm khi đi vào.

Ta lấy một tình huống cụ thể. Student đang giải toán và viết dấu "$-$". Tại đúng chỗ đó, teacher cho dấu "$-$" xác suất cao hơn student cho. BinaryOPD ghi $+1$. Cuối cùng cả bài vẫn sai đáp án, nhưng điểm $+1$ kia giữ nguyên, vì teacher chỉ nói "ở chỗ này tôi thích token ấy hơn cậu". Bài đúng hay sai là một tín hiệu khác, tính trên cả lời giải. Giữ được sự phân biệt này, bạn sẽ không nhầm OPD với RLVR, nơi reward đến từ việc kiểm tra đáp án.

Còn ba từ sẽ gặp nhiều. *Bất đồng* là độ chênh giữa hai xác suất cho cùng một token dưới cùng một tiền tố. *Teacher của miền* là teacher được chọn cho loại prompt đang xét, ví dụ teacher toán cho đề toán. *Dừng gradient* nghĩa là coi một con số như hằng số khi lan truyền ngược, không đạo hàm xuyên qua cách nó được tính ra.

Ở mỗi mục sau, thử tự hỏi ba câu: thứ gì đang đứng yên, kỳ vọng lấy theo phân phối nào, và điều này là phép suy hay là kết quả đo?

## KD6.3 | Chấm cả từ vựng hay chỉ chấm token vừa viết?

Tại một tiền tố, KL đầy đủ cộng đóng góp của *mọi* token trong từ vựng. OPD theo mẫu chỉ nhìn đúng token student vừa viết. Trong từng lần, một token không thay được cả từ vựng. Lấy trung bình qua nhiều lần thì được, miễn là token rút từ đúng phân phối của student. Đây chính là ước lượng Monte Carlo ở F1, áp vào tổng của KL.

Thử với ba token A, B, C, trong đó $p=(0{,}6;0{,}3;0{,}1)$ và $q=(0{,}2;0{,}3;0{,}5)$. Reverse KL là $0{,}6\ln3+0{,}1\ln0{,}2\approx0{,}498223$ nat. Giờ giả sử student viết C. Đóng góp của riêng token này là $\log[p(C)/q(C)]=-\ln5$, một số âm.

Số âm này hay làm người mới hoang mang, vì KL đâu có âm được. KL không âm là nói về *trung bình* theo $p$, còn từng token thì âm dương đều được. Đổi dấu lại để thành reward, ta có $E_p[\log(q/p)]\approx-0{,}498223$. Vậy reward trung bình âm cũng là chuyện bình thường, ngay cả khi các bước cập nhật đang kéo KL xuống.

Tới đây ta có thể đặt ba cách dùng teacher cạnh nhau. SFT cho student chép câu do teacher viết. Chưng cất trên cả từ vựng giữ lại mọi độ lớn xác suất tại các tiền tố của student. BinaryOPD chỉ giữ dấu của chênh lệch, tại token student đã viết. Vì vậy khi thấy cụm "không dùng KL", hãy hỏi: bỏ KL ở bước tính reward, hay bỏ hẳn phân phối của teacher? Ở bài báo này là vế đầu. Không có xác suất của teacher và student thì cũng không biết dấu là gì.

## KD6.4 | Từ KL tới một dấu cộng hoặc trừ

Muốn biết BinaryOPD bỏ đi cái gì, ta phải xem reverse KL đẩy student thế nào. Giữ tiền tố $s$ cố định, từ vựng hữu hạn, mọi xác suất dương:

$$D(p\,\|\,q)=\sum_a p(a)\log\frac{p(a)}{q(a)}$$

Lấy đạo hàm theo quy tắc tích, ta được $\sum_a\nabla p(a)\,[\log(p(a)/q(a))+1]$; số $1$ đến từ đạo hàm của log, vì $p\cdot\nabla p/p=\nabla p$. Tổng xác suất luôn bằng $1$ nên $\sum_a\nabla p(a)=0$, và số $1$ ấy biến mất. Cuối cùng dùng mẹo log của R3, $\nabla p=p\,\nabla\log p$, để tổng trở thành một kỳ vọng theo $p$, rồi đổi dấu:

[[20 formula]]
% công thức (giữ nguyên): -\nabla_\theta D_{\mathrm{KL}}(p_\theta\|q)=\mathbb E_{a\sim p_\theta}\left[\log\frac{q(a)}{p_\theta(a)}\,\nabla_\theta\log p_\theta(a)\right].
.cap Để giảm KL: viết thử một token, xem teacher thích nó hơn hay kém student, rồi tăng hoặc giảm xác suất của nó theo đúng mức chênh ấy.
[[/]]

Đại lượng trong ngoặc là reward, ta gọi nó là $\ell(a)=\log q(a)-\log p(a)$. Teacher thích token hơn student thì $\ell$ dương, ngược lại thì âm. Khi viết mã, $\ell$ được dừng gradient, còn $\log p$ trong loss thì vẫn nhận gradient. Nhầm một trong hai chỗ là bạn đang tính một thứ khác. Đẳng thức trên cũng giả định token rút từ chính $p$; sinh với nhiệt độ khác hoặc cắt đuôi thì phải xử lý phần lệch.

BinaryOPD làm một việc duy nhất: thay $\ell$ bằng $\operatorname{sign}(\ell)$. Reward là $+1$ khi $q>p$, $-1$ khi $q<p$, và $0$ khi bằng nhau. Loss là số đối của trung bình $r\log p$ trên các token hợp lệ, với $r$ đã đóng băng.

Nghe như chỉ đổi thang đo, nhưng hướng cũng đổi. Lấy lại ví dụ: log tỉ số là $(-\ln3;0;\ln5)$, reward nhị phân là $(-1;0;+1)$. Coi mỗi logit là một tham số riêng (ta gọi là logit tự do), hướng tăng kỳ vọng của logit thứ $j$ là $p_j(r_j-E_p r)$, mục sau sẽ suy ra từng bước. Trung bình reward nhị phân là $E_p r=-0{,}5$, nên ta được hai hướng:

- BinaryOPD: $(-0{,}30;+0{,}15;+0{,}15)$.
- Reverse KL: $(-0{,}360233;+0{,}149467;+0{,}210766)$.

Cả hai cùng bảo giảm A và tăng B, C, nhưng không song song. Reverse KL muốn tăng C nhiều hơn B, vì C mới là chỗ teacher chê student nặng nhất. BinaryOPD tăng hai token bằng nhau.

Hãy để ý token B. Teacher và student đồng ý hoàn toàn về nó, reward của nó bằng $0$, vậy mà logit của nó vẫn bị đẩy.

## KD6.5 | Cộng tay từng đóng góp

Ai đẩy token B? Muốn biết, ta tính từng lần viết một. Softmax cho $\log p_a=z_a-\log\sum_k e^{z_k}$. Đạo hàm theo logit $z_j$ là $1-p_j$ nếu $j$ chính là token vừa viết, và $-p_j$ nếu không phải. Tức là tăng một token đồng nghĩa với hạ tất cả token còn lại. Nhân với reward rồi lấy trung bình theo token được viết, ta có $g_j=p_j(r_j-E_p r)$. Phép trừ trung bình ở R3 là do ta chủ động thêm vào làm baseline; ở đây nó tự sinh ra từ softmax.

Công thức gọn quá thì khó thấy chuyện gì xảy ra, nên ta tách ba trường hợp:

- Student viết A, xác suất $0{,}6$. Hướng tăng A là $(0{,}4;-0{,}3;-0{,}1)$. Reward $-1$ lật dấu nó. Đóng góp: $(-0{,}24;+0{,}18;+0{,}06)$.
- Student viết B, xác suất $0{,}3$. Hướng tăng B là $(-0{,}6;0{,}7;-0{,}1)$, nhưng reward bằng $0$. Đóng góp: $(0;0;0)$.
- Student viết C, xác suất $0{,}1$. Hướng tăng C là $(-0{,}6;-0{,}3;0{,}9)$, reward $+1$. Đóng góp: $(-0{,}06;-0{,}03;+0{,}09)$.

Cộng dọc lại được $(-0{,}30;+0{,}15;+0{,}15)$. Khi chính B được viết thì chẳng có gì xảy ra. Logit của B nhúc nhích là do những lần viết A và C. Các token chia nhau một tổng xác suất, nên không token nào đứng ngoài cuộc. Ba tọa độ cộng lại bằng $0$, vì cộng cùng một số vào mọi logit thì softmax không đổi.

Logit đổi như vậy thì xác suất đổi ra sao? Đi qua đạo hàm của softmax thêm một lần, với bước nhỏ $\eta$, xác suất token $j$ đổi khoảng $\eta\,p_j(g_j-E_p g)$. Ở đây $E_p g=-0{,}12$, nên hướng đổi của xác suất là $(-0{,}108;+0{,}081;+0{,}027)$. So với hướng của logit, B giờ lại tăng nhiều hơn C, chỉ vì B vốn có xác suất lớn hơn. Xác suất B ban đầu đã đúng bằng teacher mà vẫn bị đẩy đi. Đừng hình dung bước cập nhật như ba cái núm vặn riêng, mỗi cái xoay về đúng đích của nó.

Lấy $\eta=0{,}1$, xác suất mới xấp xỉ $(0{,}5892;0{,}3081;0{,}1027)$. Đây là xấp xỉ bậc nhất trên logit tự do. Muốn số chính xác, tính lại softmax của $z+\eta g$. Trong mạng thật còn phải đi qua các tham số dùng chung cho mọi ngữ cảnh, rồi Adam, rồi cắt gradient, nên một token có reward $+1$ vẫn có thể giảm xác suất sau cả bước cập nhật.

## KD6.6 | Dừng gradient ở đâu, và khi nào reward đã cũ?

Phép suy ở trên coi reward là hằng số. Chuyện gì xảy ra nếu bạn quên làm vậy trong mã? Đặt $x=\log p_\theta$, $c=\log q$ và viết loss là $-(c-x)\,x=x^2-cx$ mà không dừng gradient. Đạo hàm ra $(2x-c)\nabla x$, trong khi ta cần $(x-c)\nabla x$. Thừa đúng một phần $x\nabla x$, đủ để kéo mô hình theo hướng khác mà không báo lỗi gì.

Với BinaryOPD, hàm dấu có đạo hàm bằng $0$ gần như ở mọi nơi, nên quên dừng gradient thường không gây hại. Vẫn nên viết rõ ra. Ngày mai bạn đổi sang một reward trơn, lỗi cũ sẽ sống dậy.

Cách viết đúng là thế này. Gọi $\theta_0$ là checkpoint đã sinh rollout. Tính $\ell_0=\log q(a\mid s)-\log p_{\theta_0}(a\mid s)$ và $r_0=\operatorname{sign}(\ell_0)$ một lần rồi giữ nguyên. Với mặt nạ $m$ bằng $1$ ở token hợp lệ, loss là

$$L(\theta)=-\frac{\sum m\,r_0\log p_\theta(a\mid s)}{\sum m}$$

Tại $\theta_0$, gradient đúng như mong muốn. Khi $\theta$ đã đi xa mà bạn vẫn dùng lại batch cũ, $r_0$ trở thành lời khuyên cũ: teacher bảo "tăng" từ lúc student còn thấp, có thể giờ student đã vượt qua rồi.

Còn một cái bẫy khi nhìn log huấn luyện. Nhiều bản cài đặt dùng tỉ số $\rho$ giữa xác suất hiện tại và xác suất tham chiếu; nếu tham chiếu lấy ngay từ lượt tính hiện tại thì $\rho=1$. Giá trị loss khi đó chỉ là trung bình các dấu $-1$, $0$, $+1$, không nói gì về khoảng cách tới teacher. Muốn biết student gần teacher tới đâu, hãy đo KL, độ chính xác và tỉ lệ reward thành những đường riêng.

## KD6.7 | BinaryOPD thật ra đang giảm một khoảng cách khác

Bỏ độ lớn đi, BinaryOPD còn là "khớp phân phối" không, hay chỉ là một mẹo? Ta có thể tự trả lời bằng vài dòng đạo hàm. Phần này là phép suy của bài học, không phải định lý của bài báo.

Xét total variation, tức một nửa tổng các chênh lệch tuyệt đối: $\mathrm{TV}(p,q)=\frac12\sum_a|p(a)-q(a)|$. Với teacher cố định và $p(a)\ne q(a)$ ở mọi token, đạo hàm của trị tuyệt đối là dấu của nó, nên $\nabla\mathrm{TV}=\frac12\sum_a\operatorname{sign}(p-q)\,\nabla p$.

Giờ viết bước cập nhật của BinaryOPD dưới cùng dạng. Kỳ vọng theo $p$ của $r\,\nabla\log p$ là $\sum_a p\,r\,\nabla\log p$, tức $\sum_a r\,\nabla p$, vì $p\,\nabla\log p=\nabla p$. Reward $r=\operatorname{sign}(\log(q/p))$ lại chính là $-\operatorname{sign}(p-q)$. Thay vào, tổng này bằng $-\sum_a\operatorname{sign}(p-q)\,\nabla p$, đúng $-2$ lần gradient ở trên:

[[38 formula]]
% công thức (giữ nguyên): \mathbb E_{a\sim p_\theta}[\operatorname{sign}(\log(q(a)/p_\theta(a)))\nabla_\theta\log p_\theta(a)]=-2\nabla_\theta\mathrm{TV}(p_\theta,q).
.cap Bước cập nhật kỳ vọng của BinaryOPD tại một tiền tố chính là bước đi giảm total variation, nhân với $2$.
[[/]]

Vậy bỏ KL đi, ta vẫn đang khớp phân phối, chỉ đổi thước đo khoảng cách. KL phạt theo tỉ số. TV, mà bạn gặp ở IT4 cùng bất đẳng thức Pinsker, phạt theo hiệu, và mỗi token dưới hay trên teacher đều bị kéo với cùng một mức.

:::slow Vì sao sát đích rồi mà vẫn bị đẩy mạnh như cũ?
Chỉ có hai token, student là $(0{,}5;0{,}5)$, và $z$ là logit của token đầu. Teacher cho token đầu $0{,}8$: reward là $(+1;-1)$, lực đẩy lên $z$ là $0{,}5\times1\times0{,}5+0{,}5\times(-1)\times(-0{,}5)=0{,}5$. Giờ teacher chỉ cho $0{,}51$. Reward vẫn là $(+1;-1)$, lực vẫn là $0{,}5$. Reverse KL thì đẩy khoảng $0{,}347$ ở ca đầu và chỉ $0{,}010$ ở ca sau, vì tỉ số đã gần $1$. Trị tuyệt đối dốc đều nhau cho tới tận góc nhọn, nên TV không biết mình sắp tới nơi.
:::

Đẳng thức này đúng tại một tiền tố cố định, với token lấy từ chính $p$. Tại chỗ $p=q$, trị tuyệt đối có góc nhọn, và quy ước $\operatorname{sign}(0)=0$ là một lựa chọn hợp lệ ở góc ấy. Khi thêm mặt nạ theo ngưỡng, nhiều teacher, reward cũ hay cắt gradient, hướng đi có thể khác. Nó cũng chưa cho biết mạng nơ-ron có hội tụ không.

:::far Từ giữ trọn độ lớn tới chỉ còn dấu
Giữa OPD và BinaryOPD là cả một dải. [KC2](lesson:kc-clipped-signals) chặn điểm của teacher trong $[-c,c]$. Với $c$ rất lớn, không token nào bị chặn, ta có OPD. Với $c$ rất nhỏ, gần như token nào cũng chạm ngưỡng; chia kết quả cho $c$ thì chỉ còn lại dấu, tức BinaryOPD. Skew KL ở [KD7](lesson:paper-skew-kl) đi đường khác, sửa mẫu số ngay bên trong log. Một câu để nghĩ thêm: với $c$ ở quãng giữa, bước cập nhật đang giảm khoảng cách nào?
:::

## KD6.8 | Sửa câu trả lời, hay tránh những câu khó?

Từ đầu bài ta luôn thêm cụm "tại tiền tố cố định". Cụm này che một chuyện đáng nói. Khi student thay đổi, không chỉ câu trả lời ở mỗi tiền tố thay đổi, mà *những tiền tố nó ghé qua* cũng thay đổi.

Nếu mục tiêu là tổng KL kỳ vọng dọc theo bài viết của student, đạo hàm đầy đủ có hai phần. Một phần sửa câu trả lời tại từng tiền tố. Phần kia thay đổi xác suất ghé tiền tố ấy, nhân với tổng KL. Phụ lục D của bài báo (trang 19–21) chủ động chỉ dùng phần đầu: mỗi vòng sinh rollout mới, rồi coi tiền tố là cố định khi lan truyền ngược. Đó là cách huấn luyện hợp lý, miễn ta không gọi nó là đạo hàm đầy đủ. Mục sau có một ví dụ mà hai thứ khác hẳn nhau. [IT8](lesson:it-sequences) giúp bạn kiểm lại trọng số tiền tố, token kết thúc và độ dài chuỗi.

Phụ lục D còn mô tả bản cài đặt thật, dùng tỉ số kiểu PPO. Mặc định có một minibatch và một epoch, tham chiếu là log-xác suất hiện tại đã dừng gradient. Khi ấy tỉ số bằng $1$ nhưng gradient của nó vẫn là $\nabla\log p$, và các phép cắt của PPO chưa kịp tác động gì. Vậy hai cách viết cho cùng một bước cập nhật, dù in ra hai giá trị loss khác nhau. Lưu log-xác suất cũ rồi chạy nhiều lượt thì tỉ số rời khỏi $1$ và sự tương đương này mất.

Còn một chi tiết nhỏ mà hay làm hỏng việc tái lập: token hợp lệ có reward $0$ **vẫn được đếm trong mẫu số**. Bài báo lấy trung bình trong từng microbatch, rồi gộp các microbatch theo số chuỗi. Nếu bạn chỉ chia cho số token có reward khác $0$, độ lớn của loss sẽ chạy theo tỉ lệ token được giữ. Nếu bạn chia cho tổng số token của cả batch, kết quả cũng khác khi các câu dài ngắn không đều. Mặt nạ và cách chia là một phần của phương pháp.

## KD6.9 | Ví dụ hai bước: đứng yên hay đi tiếp?

Ta dựng một mô hình tí hon để thấy tận mắt phần bị bỏ qua. Student viết đúng hai token. Bước đầu, nó chọn A với xác suất $\alpha=\sigma(\theta)$ và chọn B với xác suất $1-\alpha$; teacher cho mỗi bên $1/2$. Bước hai, student luôn chọn X hoặc Y đều nhau và không có tham số nào để sửa. Sau A, teacher cũng muốn đều nhau. Sau B, teacher muốn $(0{,}8;0{,}2)$.

Vậy nhánh A khớp hoàn hảo, KL bằng $0$. Nhánh B lệch một khoản cố định:

$$\tfrac12\ln\frac{0{,}5}{0{,}8}+\tfrac12\ln\frac{0{,}5}{0{,}2}=\ln1{,}25\approx0{,}223144$$

Tổng KL kỳ vọng là KL ở bước đầu, cộng với xác suất ghé B nhân $\ln1{,}25$.

[[48 formula]]
% công thức (giữ nguyên): J(\theta)=D_{\mathrm{KL}}(\mathrm{Bern}(\alpha)\|\mathrm{Bern}(1/2))+(1-\alpha)\log(1.25),\qquad J'(0)=-\tfrac14\log(1.25).
.cap Số hạng đầu đo độ lệch ở bước một. Số hạng sau là cái giá phải trả mỗi khi rẽ vào nhánh B.
[[/]]

Đứng tại $\theta=0$, tức $\alpha=1/2$. Bước đầu đã khớp teacher, nên đạo hàm trực tiếp bằng $0$. Bước hai không có tham số, đạo hàm trực tiếp cũng bằng $0$. Cập nhật kiểu cố định tiền tố nói: đứng yên, chẳng có gì để sửa.

Nhưng đạo hàm đầy đủ là $J'(0)\approx-0{,}055786$, khác $0$. Nó khuyên tăng $\theta$, tức là chọn A nhiều hơn. Vì sao? Vì rẽ vào A thì khỏi phải trả khoản $\ln1{,}25$. Mục tiêu đầy đủ sẵn sàng làm lệch bước đầu một chút để né một nhánh khó khớp, thay vì học cách xử lý nhánh ấy.

Hai hành vi này đều có lý do riêng: "né chỗ khó" và "sửa cách làm ở chỗ đã đến". Huấn luyện với tiền tố cố định chọn hành vi thứ hai. Biết rõ mình đang tối ưu mục tiêu nào thì mới tranh luận được bước cập nhật nào đúng.

## KD6.10 | Một vòng huấn luyện, từ rollout tới bước cập nhật

Ghép các mảnh lại, mỗi vòng gồm sáu bước:

1. Chọn prompt và xác định teacher của miền. Nếu muốn đúng như phép suy, hãy sinh câu bằng chính phân phối $p$ sẽ dùng để tính reward; có chỉnh nhiệt độ hay cắt đuôi thì ghi lại.
2. Student sinh rollout. Teacher chấm trên các câu ấy, không cần gradient. Student chấm lại các token của chính mình, lần này có gradient, để dùng trong loss.
3. Với mỗi token hợp lệ, tính $\ell_k$ là log-xác suất của teacher $k$ trừ log-xác suất đã dừng gradient của student. OPD dùng $\ell$ của teacher miền, BinaryOPD dùng dấu của nó, C-MOPD dùng quy tắc ở mục KD6.17.
4. Nhân reward với mặt nạ. Bài báo không chuẩn hóa theo nhóm, không dùng critic, không cộng dồn reward về sau. Thêm những thứ đó là đổi phương pháp.
5. Tính loss theo cách đã chọn, lan truyền ngược, chỉ cập nhật student.
6. Sinh lại bằng student mới. Theo dõi điểm làm bài, tỉ lệ các nhóm token, tỉ lệ reward cộng, trừ, không, và lượng tính toán.

[[57 p]]
.title Mã giả: tính gì trước, tính gì sau
% khối giữ nguyên, không sửa
[[/]]

Lỗi hay gặp nhất nằm ở bước 2: logit chấm token thứ $t$ phải lấy từ tiền tố *trước* token $t$. Lệch một vị trí là teacher và student đang nói về hai sự kiện khác nhau, còn mã thì vẫn chạy bình thường.

Nếu đã học GRPO, bạn có thể thắc mắc: sao không cần nhiều rollout cho mỗi prompt? GRPO so các câu trong nhóm với nhau mới có advantage. Ở đây teacher chấm trực tiếp từng token, nên một câu mỗi prompt cũng đã có tín hiệu, dù gradient vẫn còn nhiễu.

Thử một câu ngắn ba token, tỉ số teacher trên student lần lượt là $3$, $1$ và $0{,}25$. Log tỉ số là $(\ln3;0;-\ln4)$, reward nhị phân là $(+1;0;-1)$. Cả ba token đều hợp lệ thì mẫu số là $3$, dù chỉ hai token có reward khác $0$. Còn nếu token thứ ba chỉ là phần đệm, mặt nạ thành $(1;1;0)$: nó biến mất ở cả tử lẫn mẫu, và mẫu số còn $2$. Token kết thúc câu tính hay không là tùy bạn, miễn lúc chấm và lúc tính loss dùng cùng một quy ước.

Cách gộp microbatch cũng đáng tính một lần. Có hai microbatch, mỗi cái một câu, một câu 2 token, một câu 8 token. Nếu trung bình trong từng microbatch rồi gộp theo số câu, mỗi token ở câu ngắn nặng $1/4$, ở câu dài nặng $1/16$. Nếu lấy trung bình trên cả 10 token, mỗi token nặng $1/10$. Cùng dữ liệu, hai loss khác nhau, và ở cách thứ nhất mỗi token của câu ngắn nặng gấp bốn. Đây là "trung bình của các trung bình" ở [PG5](lesson:pg-weighting).

## KD6.11 | Token nào mang tín hiệu?

Đã bỏ được độ lớn, tác giả hỏi tiếp: có bỏ được luôn phần lớn token không? Họ chia các token đã viết thành ba nhóm theo mức bất đồng. Tên nhóm cũng là A, B, C, nhưng đừng lẫn với ba token trong ví dụ trước; từ đây tới hết mục KD6.13, A, B, C là tên *nhóm*.

- Nhóm A: $\ell>\epsilon$, teacher thích token này hơn student nhiều.
- Nhóm B: $-\epsilon\le\ell\le\epsilon$, hai bên gần như đồng ý.
- Nhóm C: $\ell<-\epsilon$, teacher chê token này rõ rệt.

Với $\epsilon=0{,}8$, nhóm A nghĩa là $q/p>e^{0{,}8}\approx2{,}23$, nhóm C nghĩa là $q/p<0{,}449$. Đây là tỉ số, nên một token xác suất rất nhỏ ở cả hai mô hình vẫn có thể rơi vào A hay C. Và "bất đồng" không có nghĩa là token đúng hay sai.

Thí nghiệm thứ nhất chỉ dùng reward dương. Giữ $+1$ cho nhóm A, hoặc cho A và B, thì student vẫn học tốt trong thiết lập của bài báo. Thêm $+1$ cho cả nhóm C thì hỏng. Thí nghiệm thứ hai đối xứng: chỉ dùng $-1$. Nhóm C, hoặc B và C, học được; thêm nhóm A vào thì hỏng. Giữ ngẫu nhiên 95% token với reward cùng dấu cũng không thay được cách chọn theo bất đồng.

Trong một thiết lập cụ thể, nhóm A chỉ chiếm dưới 1,5% số token mà đã đủ để student tiến bộ. Rất dễ kể lại thành "chỉ cần 1,5% token". Tỉ lệ đó thay đổi theo mô hình, theo $\epsilon$ và theo giai đoạn huấn luyện. Nhóm C cũng có tín hiệu của riêng nó khi dùng reward âm.

Tác giả thử cả hướng ngược lại, chỉ giữ reward trong nhóm B với $\epsilon$ nhỏ. Dù giữ phần lớn token, student vẫn học kém; nới $\epsilon$ ra thì khá hơn. "Kém" ở đây là thấp hơn mức OPD thường đạt, không phải lúc nào cũng là đứng yên. Các thí nghiệm này cho biết nên *đặt tín hiệu ở đâu*. Chúng chưa nói rằng token ít bất đồng thì vô dụng.

## KD6.12 | Đọc thí nghiệm bật tắt bằng sáu token

Ta tự đặt sáu vị trí với log tỉ số $(1{,}2;0{,}9;0{,}1;-0{,}1;-0{,}9;-1{,}2)$ và ngưỡng $0{,}8$. Hai vị trí đầu thuộc nhóm A, hai vị trí giữa thuộc B, hai vị trí cuối thuộc C. Chúng nằm ở những tiền tố khác nhau, nên không cần cộng lại thành một phân phối. Các thí nghiệm ở mục trước ứng với những dãy reward sau:

- BinaryOPD: $(+1;+1;+1;-1;-1;-1)$.
- Chỉ dương, nhóm A: $(+1;+1;0;0;0;0)$. Thêm nhóm B: $(+1;+1;+1;+1;0;0)$.
- Chỉ dương, cả ba nhóm: $(+1;+1;+1;+1;+1;+1)$. Hai vị trí cuối bị đẩy ngược ý teacher.
- Chỉ âm, nhóm C: $(0;0;0;0;-1;-1)$. Thêm nhóm B: $(0;0;-1;-1;-1;-1)$.
- Chỉ âm, cả ba nhóm: $(-1;-1;-1;-1;-1;-1)$. Lần này hai vị trí đầu bị đẩy ngược ý teacher.

Nhìn dãy "dương, A và B", vị trí thứ tư có $\ell=-0{,}1$: teacher muốn giảm nhẹ mà ta lại cho $+1$. Student vẫn học tốt, tức là sai dấu ở chỗ gần như đồng ý thì chịu được, ít nhất trong thiết lập ấy. Sai dấu ở nhóm C thì không. Cũng đừng vội cho rằng token ít bất đồng thì ít quan trọng về nghĩa: một dấu trừ mà cả hai mô hình đều chắc chắn vẫn có thể quyết định đáp án.

Khi so "chỉ A" với "A và B", ta tưởng mình chỉ đổi nhóm token. Thật ra ta còn đổi số reward khác $0$, và vì mẫu số giữ nguyên nên đổi luôn độ lớn gradient. Đây là chỗ một nghiên cứu tiếp theo có thể làm chặt hơn. Bạn có thể giữ đúng *tỉ lệ* token như nhóm A nhưng chọn ngẫu nhiên, rồi so với chọn theo $|\ell|$. Bạn cũng có thể giữ nguyên dấu nhưng chuẩn hóa độ lớn gradient. Đó là các đề xuất để luyện tập, bài báo không báo cáo chúng.

## KD6.13 | Vì sao toàn $+1$ mà vẫn dạy được điều gì đó?

Dãy "dương, A và B" ở mục trước có vẻ nghịch lý: gần như mọi token đều nhận $+1$. Khen gần hết thì student học được gì?

Thử khen hết trước đã. Nếu mọi token đều có reward $c$, hướng của logit là $p_j(r_j-E_p r)=p_j(c-c)=0$. Khen đều tất cả thì trung bình ra không gì cả, dù từng lần viết riêng lẻ có đẩy token vừa viết lên.

Giờ nhận ra rằng "$+1$ cho A và B, $0$ cho C" bằng "$+1$ cho tất cả" trừ đi "$1$ cho C". Phần khen đều triệt tiêu, còn lại đúng một thông điệp: *phạt nhóm C*. Tương tự, "$-1$ cho B và C" rút gọn thành "thưởng nhóm A". Thông tin nằm ở chỗ khác biệt giữa các nhóm.

Lý lẽ ở đây là lý lẽ của baseline: cộng một hằng số không phụ thuộc token vào reward thì hướng kỳ vọng tại tiền tố đó không đổi. [FN1](lesson:fn-binary-group) dùng đúng phép trừ này ở cấp cả câu, để so "chỉ khen" với "chỉ chê" trong một nhóm câu trả lời. Trừ đi một thứ *phụ thuộc* token vừa viết thì nói chung hướng sẽ đổi. Vì vậy bạn không thể tùy tiện chuẩn hóa reward theo nhóm rồi coi như vẫn phương pháp cũ. Tất cả lập luận này là về kỳ vọng tại một tiền tố; batch thật có nhiễu, có mặt nạ và có câu dài ngắn, nên đường học thực tế còn phải đo.

## KD6.14 | Reward gọn rồi thì gradient hết nhiễu chưa?

Reward giờ chỉ còn $-1$, $0$, $+1$, không có con số nào bùng nổ. Nghe như phương sai phải nhỏ đi. Một phần thôi.

Xét một token hiếm mà student cho xác suất $p(a)=0{,}001$. Trung bình phải viết $1\,000$ lần, độc lập, tại đúng tiền tố ấy, mới gặp nó một lần. Teacher có muốn sửa nó mạnh tới đâu, lời nhắn cũng chỉ tới khi token được viết ra. KL trên cả từ vựng thì sửa được ngay mọi token, kể cả token chưa từng viết. Cắt gọn reward không giải quyết chuyện hiếm gặp này. Bỏ bớt token ít bất đồng còn làm phản hồi thưa hơn nữa, nên lợi hại ra sao phải đo.

Có một trường hợp nặng hơn cả nhiễu. Khi sinh với top-p, vài token bị cắt hẳn, xác suất viết ra chúng bằng $0$. Lấy bao nhiêu mẫu cũng không thấy, và không hệ số bù nào cứu được, dù phân phối gốc vẫn cho chúng xác suất dương. Chỉnh nhiệt độ mà không cắt thì khác: mọi token vẫn có cơ hội, chỉ là tần suất lệch. Vì thế cách sinh câu phải được ghi ngay cạnh công thức, đừng để nó nằm lạc trong bảng siêu tham số.

## KD6.15 | Vì sao chỉ một dấu lại đủ? Lời giải thích và bằng chứng

Tác giả giải thích bằng hình ảnh phản hồi khép kín. Student quay lại những tình huống giống nhau nhiều lần, mỗi lần teacher chấm lại. Còn thấp thì được bảo tăng, lỡ vượt thì được bảo giảm. Nhiều lần chỉnh nhỏ có thể thay cho một lần chỉnh biết chính xác khoảng cách. Giống như dò nhiệt độ vòi nước: chỉ cần biết "nóng quá" hay "lạnh quá", miễn là bạn được thử lại.

Lời giải thích này dựa vào giả định "quay lại những tình huống giống nhau". Phụ lục A kiểm tra bằng 61.440 trạng thái từ 7.680 prompt qua 30 bước huấn luyện, so biểu diễn ở lớp cuối của teacher. Với hàng xóm gần nhất lấy từ prompt khác, độ tương đồng cosine trung bình khoảng $0{,}893$, và khoảng 18,5% số trạng thái có hàng xóm đạt từ $0{,}99$ trở lên. Điều này ủng hộ câu chuyện, nhưng biểu diễn gần nhau chưa có nghĩa là cùng gradient hay cùng tương lai. Phụ lục cũng không nói phân phối trạng thái đứng yên.

Còn điểm làm bài thì sao? Bảng 2 và 3 có năm cặp mô hình cho toán và hai cặp cho code. Ba dòng tiêu biểu, điểm trung bình của OPD rồi tới BinaryOPD:

- Qwen3-4B, toán: 64,1 và 65,1.
- Llama, toán: 18,2 và 17,9.
- Qwen3-4B, code: 55,4 và 55,2.

Gần nhau, lúc hơn lúc kém. Các bảng này không kèm khoảng tin cậy, nên chênh 1 điểm chưa đủ để nói bên nào thắng. Cũng nhớ rằng Avg@8 là *trung bình* của tám câu trả lời, khác với pass@8 (có ít nhất một câu đúng) và khác với tám lần huấn luyện độc lập.

Các phụ lục khác thử độ bền. Phụ lục E kéo dài một cặp Qwen3-4B toán lên 1.000 bước, và thử thay độ lớn bằng số ngẫu nhiên hoặc hình sin mà giữ nguyên dấu. Phụ lục C thử ba learning rate từ $10^{-6}$ tới $10^{-5}$ trên một cặp. Phụ lục B dùng bộ kiểm tra đáp án để chọn các token mà ý teacher trái với đúng sai của bài, nhưng vẫn giữ hướng của teacher ở đó. Từ kết quả ấy đừng suy rằng kiểm tra đáp án là vô ích, hay khen cả bài sai là có lợi.

## KD6.16 | Vòi nước với những con số

Ta cho hình ảnh vòi nước thành phép tính. Đích là $c=0{,}65$, bắt đầu ở $x=0{,}20$, mỗi lần chỉnh một bước $\eta=0{,}20$ theo dấu của $c-x$. Dãy giá trị là:

$$0{,}20\to0{,}40\to0{,}60\to0{,}80\to0{,}60\to0{,}80$$

Ở $0{,}60$ chỉ còn thiếu $0{,}05$, nhưng dấu chỉ biết nói "tăng", nên ta nhảy cả bước và vượt đích. Từ đó cứ dao động quanh $0{,}65$ mãi. Dấu cho biết đích ở phía nào, không cho biết còn bao xa. Giảm dần bước nhảy thì dao động nhỏ lại trong ví dụ này; với mạng nơ-ron, điều đó còn cần thêm điều kiện.

Giờ thử không hỏi lại teacher: lấy dấu một lần ở $x=0{,}20$ rồi dùng mãi. Giá trị sẽ tăng, vượt đích, và tăng tiếp. Toàn bộ sức mạnh của tín hiệu một dấu nằm ở việc nó được làm mới. Có hai thứ cần làm mới, và chúng khác nhau: sinh rollout mới để cập nhật *những chỗ student ghé qua*, chấm lại để cập nhật *lời khuyên ở mỗi chỗ*. Bạn có thể sinh rollout mới mà vẫn lỡ dùng log-xác suất student lưu từ checkpoint cũ.

Nếu muốn kiểm giả thuyết của tác giả chặt hơn, hãy lấy các cặp trạng thái hàng xóm và đo xem dấu của chúng có hay trùng nhau không, gradient có cùng hướng không, rồi so với những cặp ngẫu nhiên. Đó là câu hỏi cụ thể hơn nhiều so với "cosine cao nghĩa là giống nhau".

## KD6.17 | Nhiều teacher cãi nhau thì nghe ai?

Chuyển sang nửa sau của bài báo. Bạn có teacher toán, teacher code, teacher làm theo chỉ dẫn. Cách thường làm trong MOPD là mỗi prompt giao cho teacher của miền đó, hai người kia im lặng. Cách này gọn, nhưng student có thể giỏi toán lên mà hỏng code, vì không ai nhắc.

C-MOPD để mọi teacher cùng chấm mỗi token. Gọi $\ell_k$ là log-xác suất của teacher $k$ trừ của student. Luật như sau:

1. Tất cả cùng muốn tăng ($\ell_k>0$ với mọi $k$) thì $+1$. Tất cả cùng muốn giảm thì $-1$.
2. Nếu ý kiến trái nhau, theo teacher của miền, *trừ khi* có người phản đối quá mạnh. Teacher miền muốn tăng thì mọi người khác phải có $\ell_k>-\epsilon$. Teacher miền muốn giảm thì mọi người khác phải có $\ell_k<\epsilon$.
3. Còn lại thì cho $0$, tức không ai quyết.

Hình dung một cuộc họp: người phụ trách được quyết, nhưng ai phản đối gay gắt thì có quyền phủ quyết. Thử với $\epsilon=0{,}8$, số đầu tiên là $\ell$ của teacher miền:

- $(0{,}9;-0{,}2;0{,}1)$: người thứ hai chỉ càu nhàu, kết quả $+1$.
- $(0{,}9;-1{,}0;0{,}1)$: người thứ hai phủ quyết, kết quả $0$.
- $(-0{,}9;0{,}2;-0{,}1)$: kết quả $-1$.
- $(-0{,}9;1{,}0;-0{,}1)$: kết quả $0$.

Các bất đẳng thức là *nghiêm ngặt*: phản đối đúng bằng $-0{,}8$ cũng đã đủ phủ quyết. Khi $\epsilon=0$, chỉ còn token mà mọi teacher cùng ý mới có tín hiệu, nên student có thể thiếu bài học.

Bài báo so với hai cách trung bình đơn giản. AvgBinary lấy trung bình các dấu, nên dễ triệt tiêu và không biết ai là người phụ trách. AvgLogRatio lấy trung bình các $\ell_k$, nên một teacher nói thật to có thể át người khác. C-MOPD cũng khác việc trộn xác suất ở [KD3](lesson:kd-mixtures): nó không dựng ra một teacher chung, chỉ đưa ra một dấu cho mỗi token.

## KD6.18 | Một token, ba teacher, bốn cách quyết

Ta tính trọn một ca. Student đang cho một token xác suất $0{,}10$. Teacher toán cho $0{,}25$, teacher code cho $0{,}08$, teacher chỉ dẫn cho $0{,}12$. Ba số này đến từ ba phân phối khác nhau nên đừng cộng chúng lại. Log tỉ số lần lượt xấp xỉ $(0{,}9163;-0{,}2231;0{,}1823)$. Đây là đề toán, $\epsilon=0{,}8$.

- OPD định tuyến: nghe mỗi teacher toán, reward $0{,}9163$.
- C-MOPD: teacher code phản đối nhẹ, $-0{,}2231>-0{,}8$, reward $+1$.
- AvgBinary: $(1-1+1)/3=1/3$.
- AvgLogRatio: khoảng $0{,}2918$.

Bốn cách đều bảo tăng, chỉ khác độ lớn. Bây giờ cho teacher code phản đối gay gắt: xác suất từ $0{,}08$ xuống $0{,}03$. Log tỉ số của nó thành $\ln0{,}3\approx-1{,}2040$. OPD định tuyến không hay biết gì, vẫn dương. AvgBinary vẫn $1/3$, vì dấu của teacher code có đổi đâu. AvgLogRatio thành khoảng $-0{,}0351$, lật hẳn sang giảm. C-MOPD cho $0$. Một xác suất thay đổi, bốn phản ứng khác nhau, và con số không cho biết phản ứng nào đúng cho nhiệm vụ.

Thử thêm một phép kiểm. Trở lại xác suất ban đầu ($0{,}25$; $0{,}08$; $0{,}12$), nhưng giờ là đề code. Teacher code muốn giảm. Teacher toán có $0{,}9163$, không nhỏ hơn $0{,}8$, nên phủ quyết: reward $0$. Hai cách trung bình thì cho kết quả y như với đề toán, vì chúng không biết đề thuộc miền nào.

Thêm teacher là thêm một lá phiếu phủ quyết. Một teacher yếu, hoặc chấm bằng khuôn prompt khác, có thể chặn mất tín hiệu tốt. Tăng $\epsilon$ thì khó phủ quyết hơn. Tại một token với các log tỉ số cố định và teacher miền có ý kiến rõ, tăng $\epsilon$ chỉ làm luật dễ chấp nhận hơn. Nhưng đừng suy từ đó rằng tỉ lệ reward $0$ của mọi checkpoint cũng giảm đều theo $\epsilon$, vì sau khi huấn luyện, student và các log tỉ số đã khác.

## KD6.19 | Luật đầy đủ trong một công thức

Viết gọn, với $d$ là chỉ số của teacher miền và $\operatorname{sign}(0)=0$. Đọc từ trên xuống, dừng ở dòng đầu tiên thỏa:

[[98 formula]]
% công thức (giữ nguyên): r=\begin{cases}1&\min_k\ell_k>0,\\-1&\max_k\ell_k<0,\\1&\ell_d>0\ \text{and}\ \min_{k\ne d}\ell_k>-\epsilon,\\-1&\ell_d<0\ \text{and}\ \max_{k\ne d}\ell_k<\epsilon,\\0&\text{otherwise}.\end{cases}
.cap Hai dòng đầu là đồng thuận. Hai dòng giữa theo teacher miền nếu không ai phản đối quá mạnh. Dòng cuối là không quyết.
[[/]]

Vặn $\epsilon$ về hai đầu sẽ thấy rõ luật này là gì. Khi $\epsilon=0$ và không có $\ell_k$ nào bằng $0$, chỉ còn đồng thuận tuyệt đối. Khi $\epsilon$ rất lớn, không ai phủ quyết nổi, và ta trở về nghe mỗi teacher miền. Nhưng vẫn là nghe *dấu* của người ấy, tức BinaryOPD có định tuyến, chứ không quay lại OPD với log tỉ số. Công thức cần ít nhất hai teacher; nếu chỉ có một thì dùng luôn reward nhị phân, và mã trong lab xử lý sẵn trường hợp này.

Quyền phủ quyết này bảo vệ được tới đâu? Nó xét từng token: teacher có phản đối mạnh token này không. Nó không nhìn gradient. Một token được mọi teacher đồng ý, khi đi qua các tham số dùng chung, vẫn có thể làm hỏng một kỹ năng khác. Vì vậy, hãy gọi C-MOPD là cách bớt một dạng xung đột tín hiệu, rồi đo trên các miền để riêng xem kỹ năng cũ còn không.

## KD6.20 | C-MOPD được gì và tốn gì?

Bảng 4 dùng một student Qwen3-4B và ba teacher: toán, code, làm theo chỉ dẫn. So MOPD thường với C-MOPD ở $\epsilon=0{,}8$:

- AIME24: từ 57,4 lên 59,1.
- LiveCodeBench v6: từ 28,6 lên 30,5.
- IFBench: từ 40,6 lên 42,5.

Trong bảng ấy, cả ba ngưỡng $0{,}5$; $0{,}8$ và $1{,}1$ đều hơn MOPD trên mười benchmark. Riêng $\epsilon=0$ lại kém hơn, và hơn 90% token nhận reward $0$: đòi đồng thuận tuyệt đối thì gần như chẳng ai dạy được gì. Đây là kết quả của một bộ ba teacher cụ thể.

Cái giá là mọi teacher phải chấm mọi token, thêm lượt tính, thêm bộ nhớ, thêm truyền dữ liệu. Bỏ phép tính KL cũng không bỏ được teacher, rollout hay lan truyền ngược. Tương tự, chỉ giữ 1,5% token không có nghĩa là nhanh hơn, vì mô hình vẫn phải tính trên cả câu. Muốn nói về hiệu quả, hãy so chất lượng dưới cùng số token teacher chấm, cùng giờ GPU và cùng số token rollout.

Nếu bạn định tái lập, Bảng 11 ghi: learning rate $10^{-6}$, batch huấn luyện 256, câu trả lời tối đa 8.192 token khi huấn luyện và 16.384 khi đánh giá, prompt tối đa 1.024, nhiệt độ rollout là 1, nhiệt độ đánh giá $0{,}7$ với top-p $0{,}95$. Đó là cấu hình của tác giả cho máy của họ. Trước khi so kết quả, bạn còn phải khóa cả tokenizer, checkpoint, mặt nạ, định tuyến teacher và cách chia.

## KD6.21 | Mỗi câu hỏi có một bảng riêng để trả lời

Đọc một bài báo nhiều bảng, rất dễ lướt tìm con số in đậm. Hãy làm ngược lại: đặt câu hỏi trước, rồi tìm phép so sánh trả lời đúng câu ấy.

- *Có cần độ lớn của log tỉ số không?* Xem Bảng 2 và 3, từng cặp mô hình; Phụ lục E kéo dài thời gian và thay độ lớn.
- *Token nào mang tín hiệu?* Xem Hình 3 và 4, nhớ nhìn cả độ chính xác lẫn tỉ lệ token được giữ.
- *Câu chuyện phản hồi lặp lại có cơ sở không?* Phụ lục A đo sự gần nhau của biểu diễn, một bằng chứng gián tiếp.
- *Có cần ngưỡng mềm khi teacher bất đồng không?* Bảng 4 và Hình 5 so các mức $\epsilon$ với MOPD và hai cách trung bình.
- *Ít teacher hơn thì sao?* Phụ lục F và Bảng 10 làm với hai teacher.

Ở Bảng 10, LiveCodeBench v6 đi từ 27,9 (MOPD) lên 32,9 (C-MOPD, $\epsilon=0{,}8$), tăng 5,0 điểm phần trăm. AIME24 đi từ 60,0 lên 61,3, tăng 1,3 điểm. Có một lỗi ghép số rất dễ mắc: lấy 27,9 ở đây so với 30,5 của Bảng 4. Hai bảng là hai thí nghiệm, một bên hai teacher, một bên ba teacher, nên hiệu số ấy không có nghĩa.

Điểm trung bình qua nhiều benchmark cũng cần đọc chậm. Mỗi benchmark có số câu và độ khó riêng, và trung bình tăng vẫn có thể che một miền tụt mạnh. Muốn nói "giữ được kỹ năng cũ", phải đo cả trước lẫn sau trên một bộ đủ rộng với cùng cách sinh. Muốn nói "tốt hơn một cách chắc chắn", phải huấn luyện lại với nhiều seed; nhiều câu trả lời từ một mô hình không thay được nhiều lần huấn luyện.

## KD6.22 | Năm lỗi để bạn tự bắt

Che phần sau dấu hai chấm lại và thử tìm lỗi trước khi đọc tiếp.

**Lỗi 1, sai mẫu số.** Một câu có 100 token hợp lệ, chỉ 2 token nhận $+1$, mỗi token đẩy một lượng $c$ theo cùng hướng. Chia cho 100 được $2c/100$. Chia cho 2 được $c$, lớn gấp 50 lần. Nếu tỉ lệ token được giữ thay đổi theo bước huấn luyện, learning rate hiệu dụng của bạn cũng nhảy theo mà không ai báo.

**Lỗi 2, ngược dấu.** Bạn viết $L=+r\log p$ rồi đưa cho optimizer *giảm* loss. Với $r=+1$, nó sẽ hạ xác suất của token đáng lẽ phải tăng. Đúng phải là $L=-r\log p$. Kiểm lại bằng cách thay cả $r=+1$ lẫn $r=-1$, và giữ một quy ước dấu khi chuyển sang loss kiểu PPO.

**Lỗi 3, tưởng khen cả bài sai.** Một lời giải sai có ba token với reward $(+1;0;-1)$. Có phải ta đang thưởng cho bài sai không? Không, ta chỉ theo ý teacher ở từng token: một tăng, một giữ, một giảm. Phép chọn token ở Phụ lục B có nhìn đáp án, nhưng dấu ở những token được giữ vẫn là của teacher. Muốn nói về RLVR thì cần một thí nghiệm khác.

**Lỗi 4, đứng đúng trên biên.** Teacher miền dương, một teacher khác có $\ell=-0{,}8$, và $\epsilon=0{,}8$. Điều kiện là $\ell>-\epsilon$, mà $-0{,}8$ không lớn hơn $-0{,}8$, nên reward là $0$. Viết nhầm thành `>=` thì ra $+1$. Số thực trong máy có sai số gần biên, nên hãy ghi lại kiểu dữ liệu; nếu bạn thêm một khoảng dung sai thì đó đã là một biến thể.

**Lỗi 5, loss bằng 0 nên tưởng hết gradient.** Đặt $\rho=\exp(\log p-\operatorname{sg}(\log p))$, với $\operatorname{sg}$ là dừng gradient. Giá trị của $\rho$ luôn là $1$, nhưng $\nabla\rho=\nabla\log p$. Các advantage dương âm bù nhau có thể khiến loss in ra $0$, trong khi $\sum A\nabla\log p$ vẫn khác $0$. Hãy suy gradient từ biểu thức, đừng suy từ con số in ra màn hình.

## KD6.23 | Chạy ra kết quả lạ thì tìm ở đâu?

Reward gần như luôn bằng $0$: khoan tăng $\epsilon$. Xem trước định tuyến miền có đúng không, tokenizer và khuôn chat có khớp không, và có vô tình so một mô hình với chính nó không.

Mọi dấu đều ngược: kiểm thứ tự teacher trừ student, rồi kiểm dấu của loss. Loss phình ra khi số token được giữ giảm: gần như chắc chắn bạn đang chia cho số token được giữ thay vì số token hợp lệ. Reward khác $0$ mà gradient bằng $0$: có thể log-xác suất hiện tại của student đã bị dừng gradient nhầm.

Tỉ số $\rho$ luôn bằng $1$ sau nhiều epoch: tham chiếu đang được tính lại từ mô hình hiện tại ở mỗi minibatch, và bạn không chạy PPO với policy cũ như bạn nghĩ. Điểm trên rollout đẹp mà điểm trên dữ liệu để riêng giảm: xem ngân sách token, việc học vẹt, và teacher có quá chuyên một miền không.

C-MOPD tốt hơn nhưng rất đắt: có thể do *luật* gộp hay hơn, cũng có thể chỉ do được hỏi *nhiều teacher* hơn. Chỉ khi so dưới cùng chi phí teacher bạn mới tách được hai lý do.

Vậy nên thử cái gì trước? BinaryOPD là phép thử rẻ nhất để biết độ lớn có cần trong bài toán của bạn không. Chỉ giữ nhóm A hoặc C giúp hỏi về vị trí tín hiệu. C-MOPD để dành cho lúc bạn thật sự có nhiều teacher với vai trò rõ ràng. Thay từng thứ một, và luôn giữ OPD định tuyến cùng hai cách trung bình làm mốc.

## KD6.24 | Trở lại câu hỏi của bài báo

Có cần KL cho on-policy distillation không? Trong các thiết lập mà tác giả thử, không cần giữ nguyên *độ lớn* của reward kiểu reverse KL mà kết quả vẫn gần như OPD. Hướng của lời khuyên và chỗ đặt lời khuyên mới đáng để tâm. Nhưng KL chưa hết việc: ta vẫn dùng nó để định nghĩa mục tiêu, để suy ra cách ước lượng, và để đo xem mô hình đã trôi bao xa.

Nếu muốn làm tiếp, bạn có thể so OPD, BinaryOPD, bản chỉ giữ nhóm A hoặc C, và C-MOPD, với cùng student ban đầu, cùng prompt, cùng ngân sách rollout và cùng chi phí teacher. Báo cáo điểm số kèm độ dao động qua các seed, điểm ở miền để riêng, KL hai chiều, tỉ lệ reward $0$, độ lớn gradient và độ dài câu. Chọn $\epsilon$ trên một tập khác tập đánh giá cuối. Thử cả những ca xấu: teacher yếu, teacher cãi nhau kịch liệt, khuôn prompt lệch.

Lab dưới đây nhỏ hơn thế nhiều: chỉ dựng reward và các vector hướng trên phân phối ba token. Trước khi mở lời giải, tự tính bốn ca họp ở mục KD6.17, thử một giá trị nằm đúng biên, và nói cho mình nghe vì sao token B có reward $0$ mà logit vẫn đổi. Nếu câu cuối còn vướng, quay lại mục KD6.5 rồi hãy đụng tới một pipeline lớn.

[[124 code]]
.title KD6 · Dựng reward và tính hướng đẩy tại một tiền tố
.prompt Tính tay reward nhị phân và bốn ca đồng thuận, rồi chạy để đối chiếu.

Sau đó đổi ca thứ nhất thành $(0{,}9;-0{,}8;0{,}1)$ và đoán xem kết quả là $+1$ hay $0$. Cuối cùng bỏ một token khỏi mặt nạ và xem trung bình reward đổi thế nào.
.explain Bạn sẽ thấy hướng của BinaryOPD là $(-0{,}30;0{,}15;0{,}15)$, của reverse KL là $(-0{,}360;0{,}149;0{,}211)$, và bốn ca đồng thuận cho $1$, $0$, $-1$, $0$. Dòng "valid-token mean" ra $0{,}25$ vì ba token có reward $0$ vẫn nằm trong mẫu số. Lab chỉ làm số học trên vài phân phối nhỏ, không huấn luyện mô hình và không tái lập bảng nào của bài báo.
[[/]]

[[125 summary]]
.items
- BinaryOPD giữ dấu của log tỉ số và bỏ độ lớn. Hướng cập nhật vì thế khác reverse KL; tại một tiền tố, nó là bước giảm total variation.
- Token bất đồng nhiều mang phần lớn tín hiệu trong các thí nghiệm của tác giả. Tỉ lệ cụ thể thay đổi theo mô hình và ngưỡng, và giữ ít token chưa có nghĩa là chạy nhanh hơn.
- C-MOPD theo ý kiến chung, nếu không có thì theo teacher miền, trừ khi có người phản đối vượt ngưỡng. Kỹ năng cũ còn hay mất vẫn phải đo.
- Muốn tái lập đúng, hãy khóa bốn thứ: chỗ dừng gradient, cách sinh câu, mẫu số và cách đánh giá.
[[/]]

[[126 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[127 quiz]]
.qs
Q: $p=(0{,}6;0{,}3;0{,}1)$ là student, $q=(0{,}2;0{,}3;0{,}5)$ là teacher. Reward nhị phân cho ba token A, B, C là gì?
*A) $(-1;0;+1)$
B) $(+1;0;-1)$
C) $(-\ln3;0;\ln5)$
D) $(0;0;0)$
E: Teacher thấp hơn student ở A, bằng ở B, cao hơn ở C. Phương án ‹C› là log tỉ số còn nguyên độ lớn, tức reward của OPD thường.

Q: Vẫn tiền tố ấy, giữ reward $(-1;0;+1)$ cố định. Hướng đẩy kỳ vọng lên ba logit là gì?
A) $(-0{,}6;0;0{,}1)$
*B) $(-0{,}30;0{,}15;0{,}15)$
C) $(-1;0;1)$
D) $(0;0;0)$
E: $E_p r=-0{,}5$ và $g_j=p_j(r_j-E_p r)$. Token B có reward $0$ vẫn được đẩy lên, vì hạ A thì phần xác suất dôi ra phải chia cho các token còn lại.

Q: Teacher miền đứng đầu, $\ell=(0{,}9;-0{,}8;0{,}1)$, $\epsilon=0{,}8$. C-MOPD cho reward bao nhiêu?
A) $+1$
B) $-1$
*C) $0$
D) Trung bình của ba số
E: Muốn theo teacher miền thì mọi người khác phải có $\ell>-0{,}8$. Con số $-0{,}8$ nằm đúng trên biên nên vẫn tính là phủ quyết.

Q: Trong một thiết lập của bài báo, nhóm A chiếm dưới 1,5% token mà đủ để student học. Ta rút ra được gì?
A) Mọi mô hình chỉ cần 1,5% chi phí teacher
B) Token ít bất đồng luôn vô dụng
C) KL sai về mặt toán học
*D) Chọn đúng token rất đáng giá trong thiết lập đó, đổi mô hình thì phải đo lại
E: Giữ ít reward không có nghĩa là teacher chấm ít đi, vì nó vẫn phải đọc cả câu. Tỉ lệ này cũng đổi theo mô hình và $\epsilon$.

Q: Avg@8 ở Bảng 2 và 3 nghĩa là gì?
*A) Trung bình điểm của tám câu trả lời lấy mẫu
B) Xác suất có ít nhất một trong tám câu đúng
C) Trung bình qua tám lần huấn luyện khác seed
D) Điểm cao nhất trong tám câu
E: Có ít nhất một câu đúng là pass@8. Tám câu từ một mô hình cũng không cho biết huấn luyện lại thì kết quả dao động bao nhiêu.

Q: Một câu có 4 token hợp lệ, reward $(1;0;0;0)$. Theo cách chia của bài báo, mẫu số là mấy?
A) $1$
*B) $4$
C) $3$
D) $0$
E: Token hợp lệ có reward $0$ vẫn được đếm. Nếu chia cho $1$, loss sẽ phình ra mỗi khi giữ ít token hơn.

Q: Student viết token C và $\log(p/q)$ tại đó là số âm. Điều này có trái với việc KL không âm không?
A) Có, KL không thể chứa số hạng âm
*B) Không, KL không âm là nói về trung bình theo $p$
C) Có, nếu teacher tốt
D) Có, nếu mọi xác suất đều dương
E: Trong ví dụ, C cho $-\ln5$ nhưng trung bình trên cả ba token vẫn là $0{,}498$.

Q: Hướng logit là $g=(-0{,}30;0{,}15;0{,}15)$ và $p=(0{,}6;0{,}3;0{,}1)$. Ở bậc nhất, xác suất đổi theo hướng nào?
*A) $(-0{,}108;0{,}081;0{,}027)$
B) $(-0{,}30;0{,}15;0{,}15)$
C) $(-1;0;1)$
D) $(0;0;0)$
E: $E_p g=-0{,}12$ và tọa độ thứ $j$ là $p_j(g_j-E_p g)$. Đây là tốc độ đổi cho bước rất nhỏ, chưa phải kết quả của một bước cập nhật thật.

Q: Tại một tiền tố, teacher cố định, mọi xác suất dương, không token nào bằng nhau. Bước cập nhật kỳ vọng của BinaryOPD bằng gì?
A) Gradient của KL
B) Số đối của gradient entropy
*C) $-2$ lần gradient của total variation
D) Không viết được thành công thức
E: Đạo hàm của $|p-q|$ là dấu của $p-q$, đúng bằng số đối của dấu $\log(q/p)$. Mạng nơ-ron có hội tụ không lại là chuyện khác.

Q: Các log tỉ số cố định và teacher miền có $\ell\ne0$. Tăng $\epsilon$ từ $0$ tới rất lớn, C-MOPD tiến về luật nào?
A) Trung bình cộng các teacher
B) Reward reverse KL của teacher miền
C) Reward từ việc kiểm tra đáp án
*D) Reward nhị phân của teacher miền
E: Không ai phủ quyết nổi nữa nên ta luôn theo teacher miền. Reward vẫn chỉ là $+1$ hoặc $-1$, độ lớn không quay lại.

Q: Hai microbatch, mỗi cái một câu, dài 2 và 8 token hợp lệ. Trung bình trong từng microbatch rồi gộp theo số câu. Mỗi token nặng bao nhiêu?
A) Đều $1/10$
*B) $1/4$ ở câu ngắn, $1/16$ ở câu dài
C) Đều $1/2$
D) $1/2$ ở câu ngắn, $1/8$ ở câu dài
E: Mỗi câu được $1/2$, rồi chia tiếp cho 2 hoặc 8 token của nó. Con số $1/10$ chỉ có khi lấy trung bình trên cả mười token.

Q: Student cho token xác suất $0{,}1$. Teacher toán, code, chỉ dẫn cho $0{,}25$; $0{,}03$; $0{,}12$. Đề toán, $\epsilon=0{,}8$. C-MOPD và AvgBinary cho gì?
A) Cả hai cho $+1$
B) $-1$ và $0$
*C) $0$ và $+1/3$
D) Cả hai cho $0$
E: Teacher code có $\ell=\ln0{,}3\approx-1{,}204$, quá ngưỡng nên phủ quyết. AvgBinary chỉ nhìn ba dấu $(+,-,+)$ nên vẫn ra $1/3$.

Q: Một token có reward $+1$. Vì sao sau cả bước cập nhật, xác suất của nó vẫn có thể giảm?
A) Vì softmax không có đạo hàm
B) Vì teacher luôn sai
C) Vì log tỉ số luôn âm
*D) Vì tham số dùng chung, các token khác và optimizer cùng quyết định bước đi
E: Reward của một token chỉ là một đóng góp trong tổng. Các token khác trong batch có thể kéo cùng những tham số ấy theo hướng ngược lại.

Q: Chỉ giữ nhóm A cho kết quả tốt hơn giữ ngẫu nhiên 95% token. Như vậy đã đủ để nói lợi ích đến từ việc chọn đúng chỗ chưa?
*A) Chưa, cần thêm mốc có cùng số token, cùng độ lớn gradient và cùng chi phí
B) Đủ, vì cả hai đều bỏ bớt token
C) Đủ, vì các token độc lập với nhau
D) Đủ, vì số token được giữ không ảnh hưởng tới độ lớn bước đi
E: Hai cách khác nhau cả ở số reward khác $0$ lẫn độ lớn gradient. Mốc ngẫu nhiên có cùng số token sẽ tách riêng được phần "chọn đúng chỗ".
[[/]]
