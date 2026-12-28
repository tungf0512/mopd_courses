@lesson kd-estimators | KD2 | Gradient OPD: Full-Vocab, Score Estimator, Stop-Gradient & Top-k MOPD
@sig meaning.h3.p.p.formula.anim.conceptlab.h3.p.formula.p.h3.p.p.p.p.h3.p.p.anim.h3.p.formula.p.p.h3.p.code.summary.reflist.h3.p.reflist.p.p.p.p.h3.p.p.h3.p.p.h3.p.h3.p.quiz
@title
Loss in ra đúng mà gradient vẫn sai: ước lượng gradient cho OPD
@short
Gradient của OPD và top-k
@lede
Có một đoạn mã OPD in ra ước lượng KL rất chuẩn, nhưng gradient của nó trung bình bằng 0. Mô hình chạy cả đêm mà không học được gì. Bài này giúp bạn nhận ra những lỗi như thế trước khi bấm chạy.
@studio
- Giải thích cho một bạn ba thứ khác nhau: giá trị KL, một ước lượng của nó từ mẫu, và loss thay thế dùng để lấy gradient. Vì sao đúng thứ nhất chưa kéo theo đúng thứ ba?
- Tự suy ra trung bình của $\nabla\log p(a)$ bằng 0. Rồi tính gradient cho $p=[0{,}5;\,0{,}5]$ và $p=[0{,}6;\,0{,}4]$, và ba loại loss thưa ở mục KD2.5. Vì sao ví dụ đều che mất một lỗi?
- Viết đặc tả gradient cho một batch OPD: mẫu từ đâu, chỗ nào chặn gradient, khi nào tính lại, giữ những token nào, cắt ở đâu và lấy trung bình trên gì.
@body

[[0 meaning]]
.why Trong OPD, student tự viết câu và teacher nhận xét từng token. Con số "log-xác suất student trừ log-xác suất teacher" xuất hiện khắp nơi, lúc là giá trị của KL, lúc là hệ số để lấy gradient. Nhầm hai vai này là lỗi phổ biến nhất khi tự cài OPD, và loss in ra không hề báo cho bạn.
.learn
- Suy ra gradient của reverse KL theo logit, và viết lại nó thành trung bình trên các token lấy mẫu.
- Nhận ra hai lỗi: lan truyền ngược thẳng qua log-tỉ số, và quên chặn gradient ở hệ số.
- Phân biệt gradient tại một chỗ với gradient của cả câu, và biết khi nào cross-entropy khác KL.
- Tính ba loại loss khi chỉ giữ một tập con token, và thấy chúng cho ba kết quả khác nhau.
.pre KD1 về loss tại một đoạn cố định; F3 và R3 về mẹo đạo hàm của log; B7 về quy tắc chuỗi; R4 về dùng lại mẫu cũ. MR2 sẽ theo student tới những đoạn nó thật sự đi qua.
.next MR2 về cả câu; MR13 về việc giữ lại token nào; KD4 về quy ước chấm điểm. OV3 tính phép sửa trên cả từ vựng rồi mới chọn vài token.
[[/]]

## KD2.1 | Trước hết, gradient đúng trông thế nào?

"OPD" gom nhiều cách học từ teacher trên những câu do student viết. Vì thế khi thấy một công thức có log-tỉ số, câu hỏi đầu tiên là: nó đang ước lượng *giá trị* nào, và *gradient* nào? [MR2](lesson:mr2) sẽ dùng một cây hai bước để nói về ảnh hưởng của việc student đi tới đâu. Ở đây ta lùi lại một chỗ duy nhất, tính tay gradient chính xác để có cái mà đối chiếu.

Cố định đoạn đang viết $h$. Teacher có phân phối $q$ đứng yên, student có $p=\operatorname{softmax}(z)$, và $q$ dương ở mọi token mà $p$ dương. Loss là $D=\sum_v p_v\log(p_v/q_v)$. Đạo hàm theo $p_j$ là $\log(p_j/q_j)+1$: phần log đến từ trọng số $p_j$ đứng ngoài, số 1 đến từ $p_j$ nằm trong log.

Từ xác suất lùi về logit, ta còn phải đi qua softmax. Nâng $z_j$ làm $p_j$ tăng và mọi token khác giảm bớt, nên kết quả là $p_j$ nhân với phần chênh giữa đại lượng trên tại $j$ và trung bình của nó theo $p$. Trung bình ấy là $D+1$. Trừ đi, số 1 triệt tiêu, còn lại đúng công thức bạn đã gặp ở [PG4](lesson:pg-kl-gradients), chỉ khác là $q$ giờ là teacher:

[[4 formula]]
% công thức (giữ nguyên): \frac{\partial D}{\partial z_j}=p_j\left(\log\frac{p_j}{q_j}-D\right)
.cap Token $j$ bị kéo xuống nếu nó lệch teacher nhiều hơn mức lệch trung bình $D$, và được đẩy lên nếu lệch ít hơn.
[[/]]

[[5 anim]]
% scene=pgstep id=anim-kd-estimators-1
.lens Chỉ B được lấy mẫu, nhưng xác suất của A và C cũng nhúc nhích. Khi học từ mẫu, mỗi lần ta chỉ nghe nhận xét về một token như vậy.
[[/]]

[[6 conceptlab]]
% model=kl_gradient id=kd-estimators-lab-1
.lens Giữ nguyên student và teacher, so gradient của hai chiều KL. Tìm một cặp số mà một chiều đẩy rất mạnh còn chiều kia gần như im lặng.
[[/]]

## KD2.2 | Cùng gradient ấy, nhưng chỉ từ token lấy mẫu

Công thức trên cần xác suất của mọi token. Nếu chỉ có một token $a$ mà student vừa viết thì sao? Ta dùng mẹo đạo hàm của log ở R3. Đạo hàm của $\log p(a)$ theo logit là $\operatorname{onehot}(a)-p$. Nhân nó với log-tỉ số $r(a)=\log p(a)-\log q(a)$ rồi lấy trung bình theo $a\sim p$, ta được đúng $\nabla D$. Muốn tăng $J=-D$ thì đổi dấu, và hệ số thành $A=\log q-\log p$: dương khi teacher thích token này hơn student. Nhìn như vậy, OPD tại một chỗ là policy gradient, với "phần thưởng" do teacher chấm cho từng token.

[[9 formula]]
% công thức (giữ nguyên): \nabla_zD=\mathbb E_{a\sim p}\left[\operatorname{sg}\!\left(\log\frac{p(a)}{q(a)}\right)\nabla_z\log p(a)\right]
.cap $\operatorname{sg}$ là "chặn gradient": log-tỉ số ở đây chỉ là một con số cân nặng, ta không lấy đạo hàm qua nó.
[[/]]

Thử với $p=[0{,}5;\,0{,}5]$ và $q=[0{,}8;\,0{,}2]$. Ta có $D\approx0{,}2231$ và gradient chính xác là $[-0{,}3466;\,+0{,}3466]$. Nếu rút được token đầu, $A\approx+0{,}4700$: teacher khen. Rút token sau, $A\approx-0{,}9163$: teacher chê. Mỗi lần rút cho một con số khác nhau, nhưng trung bình của cập nhật cho $J$ là $[+0{,}3466;\,-0{,}3466]$, vừa khớp.

Vậy một giá trị $A$ là một mẫu nhiễu, chỉ trung bình của nó theo đúng $p$ mới bằng $-D$. Nó nói teacher thích token này hơn hay kém student, chưa nói token ấy đúng hay sai. Và vì các token dùng chung tham số, $A$ dương chưa đảm bảo xác suất của token đó tăng sau mọi bước optimizer.

:::far Số $D$ bị trừ đi cũng là một baseline
Công thức ở KD2.1 so log-tỉ số của token $j$ với mức trung bình $D$. GRPO so điểm của một câu với trung bình nhóm. Đó là cùng một phép so, chỉ khác là "nhóm" ở đây gồm cả bộ từ vựng, mỗi token góp theo đúng xác suất của nó, nên mốc không bị nhiễu do lấy mẫu. Vì $\nabla\log p$ có trung bình bằng 0, bạn cộng hay trừ một hằng số vào $A$ cũng không làm gradient trung bình đổi, y như baseline ở R4.1.
:::

## KD2.3 | Hai cái bẫy khi viết mã

**Bẫy thứ nhất: lan truyền ngược thẳng qua log-tỉ số.** Rút token, tính `logp - logq`, lấy trung bình rồi gọi `backward()`. Giá trị in ra là ước lượng đúng của KL, nên ai cũng yên tâm. Nhưng token đã rút là số nguyên, gradient không đi qua việc rút được. Thứ duy nhất còn gradient là $\log p(a)$, và trung bình của $\nabla\log p(a)$ theo chính $p$ bằng 0. Mô hình chỉ nhận nhiễu.

:::slow Hai con số không được nhân vào đâu cả
Lấy $p=[0{,}5;\,0{,}5]$, $q=[0{,}8;\,0{,}2]$, và chỉ nhìn tọa độ đầu của $\nabla\log p(a)$. Rút token đầu thì nó là $+0{,}5$, rút token sau thì là $-0{,}5$. Trung bình bằng 0. Loss in ra $-0{,}47$ rồi $0{,}92$, nhưng hai số ấy không nhân vào gradient. Bản đúng thì nhân: $\frac12(-0{,}47)(0{,}5)+\frac12(0{,}92)(-0{,}5)\approx-0{,}35$, khớp với gradient ở KD2.2.
:::

Đây đúng là chuyện của $k_1$ ở PG4: khoản phạt có giá trị đúng mà chẳng đẩy mô hình đi đâu. Nếu bạn tính $D$ bằng cách cộng trên cả bộ từ vựng, với trọng số $p$ vẫn còn trong đồ thị tính toán, thì lại không sao, vì autograd lấy được cả phần đạo hàm qua trọng số.

**Bẫy thứ hai: dùng đúng dạng nhưng quên chặn gradient.** Ta viết loss $r(a)\log p(a)$, mà bên trong $r$ cũng có $\log p$. Không chặn thì autograd lấy đạo hàm cả hai chỗ và sinh ra một phần thừa. Với $p=[0{,}6;\,0{,}4]$, $q=[0{,}8;\,0{,}2]$, tọa độ đầu của gradient đúng là $0{,}24\ln(3/8)\approx-0{,}2354$. Phần thừa là $0{,}24\ln(3/2)\approx+0{,}0973$, nên bạn nhận được khoảng $-0{,}1381$. Hướng vẫn đúng, nhưng độ lớn hụt mất hơn bốn phần mười. Nguy hiểm ở chỗ khi $p$ đều, phần thừa tình cờ bằng 0. Ai chỉ thử với $[0{,}5;\,0{,}5]$ sẽ kết luận mã không có lỗi.

Các con số trên tính ngay tại phân phối đang lấy mẫu. Nếu batch đến từ một phiên bản cũ $p_{\text{old}}$, loss thay thế có tỉ số và hệ số đóng băng, thì phải nói rõ: hệ số được tính lúc nào, có tính lại không, có cắt không. Tính lại xác suất bằng mô hình mới cũng không biến những đoạn cũ thành đoạn do mô hình mới viết ra. [R4](lesson:rl-ppo), [MR3](lesson:mr3) và [IcePop](lesson:icepop) giúp bạn tách ba chuyện: ai sinh mẫu, mẫu cũ tới đâu, và hai engine lệch nhau thế nào.

Còn một bẫy nhỏ khi cộng thêm phần thưởng kết quả. Lấy $n$ hành động độc lập tại cùng một chỗ, dùng trung bình của chính nhóm làm mốc. Mốc này chứa phần thưởng của câu đang xét, nên trung bình của $(R_i-\bar R)\nabla\log p(a_i)$ chỉ bằng $(1-1/n)$ lần gradient thật, như PG3.3 đã tính. Đứng một mình thì chỉ là một hệ số, nhưng khi cộng với phần OPD không bị co như vậy, cán cân giữa hai bên đã lệch. Dùng phần thưởng kỳ vọng chính xác, hoặc trung bình của các câu *còn lại* khi $n>1$, thì tránh được. Hệ số $(1-1/n)$ chỉ đúng cho tình huống đơn giản này; có thêm phép cắt hay chia độ lệch chuẩn thì phải tính lại. Ví dụ ở [MOPD](lesson:mopd) dùng mốc chính xác để bạn thấy rõ.

## KD2.4 | Một token hay cả câu?

Student không viết một token rồi dừng. Token hôm nay quyết định những chỗ nó sẽ đi tới ngày mai. Log-tỉ số của cả câu là tổng log-tỉ số từng token, và gradient đầy đủ của reverse KL trên cả câu nhân mỗi $\nabla\log p$ với tổng tín hiệu *từ đó về sau*, sau khi bỏ phần quá khứ mà token không thể ảnh hưởng. Đây lại là reward-to-go của R3, với phần thưởng ở mỗi bước là nhận xét của teacher. Nếu chỉ dùng tín hiệu ngay tại chỗ, bạn có một phương pháp hợp lệ nhưng đã bỏ qua tác động lên tương lai. GKD và MiniLLM chọn những cách ước lượng khác nhau ở đúng điểm này, nên câu "chỉ cần thay một dòng advantage" không mô tả được cả hai. Hãy đọc phần lấy gradient của từng bài.

Có một hệ quả bất ngờ. Ở KD1, cross-entropy và forward KL cho cùng gradient khi đoạn $h$ cố định. Khi $h$ do student chọn thì sao? Cho student rẽ trái với xác suất $u$, rẽ phải với xác suất $1-u$, và chỉ tính loss ở bước sau. Bên trái, teacher và student cùng là $[0{,}5;\,0{,}5]$. Bên phải, cả hai cùng là $[0{,}9;\,0{,}1]$.

Student khớp teacher ở mọi nơi, nên KL trung bình bằng 0, không cần học gì. Nhưng cross-entropy trung bình là $u\ln2+(1-u)H(0{,}9;\,0{,}1)$, và đạo hàm theo $u$ khoảng $0{,}3681$. Loss này sẽ dạy student né bên trái, chỉ vì ở đó teacher phân vân hơn.

[[19 anim]]
% scene=opdloop id=anim-kd-estimators-2
.lens Đổi nguồn câu giữa student và teacher. Khi student tự viết, những đoạn được chấm thay đổi theo chính student, đúng tình huống vừa nói.
[[/]]

## KD2.5 | Chỉ giữ vài token mạnh nhất

Lưu xác suất của cả bộ từ vựng ở mỗi vị trí rất tốn chỗ, nên người ta thường chỉ giữ $k$ token hàng đầu, gọi tập này là $S$. Phần bị cắt phải xử lý thế nào? Bài báo MOPD của Ma và cộng sự dùng một loss có thêm hai số hạng tuyến tính, trong đó $p_v$ và $q_v$ vẫn là xác suất gốc, không chuẩn hóa lại:

[[22 formula]]
% công thức (giữ nguyên): I_S(p,q)=\sum_{v\in S}\left[p_v\log\frac{p_v}{q_v}-p_v+q_v\right]
.cap Mỗi số hạng trong ngoặc vuông luôn không âm. Khi $S$ là cả bộ từ vựng, phần $-p_v+q_v$ cộng lại bằng 0 và ta có lại reverse KL.
[[/]]

Khi $S$ chỉ là một phần, hai số hạng ấy không còn tự triệt tiêu, và bỏ chúng đi là đổi loss. Ta so bốn con số với $p=[0{,}5;\,0{,}5]$, $q=[0{,}8;\,0{,}2]$ và $S$ chỉ gồm token đầu. Reverse KL đầy đủ khoảng $0{,}2231$. Loss $I_S$ khoảng $0{,}0650$. Nếu chuẩn hóa lại trong $S$ thì cả hai phân phối đều thành $[1]$, và KL bằng 0, như thể không còn gì để học. Nếu chỉ giữ $p_0\log(p_0/q_0)$, ta được khoảng $-0{,}2350$, một "khoảng cách" âm.

Khác biệt không dừng ở giá trị. Gradient của $I_S$ theo logit đầu khoảng $-0{,}1175$, tức cập nhật sẽ nâng token đầu lên, đúng ý teacher. Bỏ hai số hạng tuyến tính, gradient thành khoảng $+0{,}1325$ và token đầu bị kéo xuống. Hai kỹ sư cùng nói "tôi dùng top-k KL" có thể đang đẩy mô hình về hai phía ngược nhau. Cũng để ý rằng nếu $p$ vẫn là softmax trên cả bộ từ vựng, token ngoài $S$ vẫn nhận gradient qua phép chuẩn hóa dù không có mặt trong tổng. [MR13](lesson:mr13) bàn tiếp nên giữ những token nào.

## KD2.6 | Sáu câu hỏi trước khi cài đặt

Trước khi viết mã, hãy trả lời ra giấy: mục tiêu ở cấp một token hay cả câu, mẫu lấy từ phân phối nào, teacher cho bạn xem những gì, chỗ nào chặn gradient, lấy trung bình trên cái gì, và chỗ nào bị cắt hay lược bớt. Rồi thử mã của bạn trên một ví dụ hai token *không đều*, vì ví dụ đều che mất lỗi như ta vừa thấy. Lab bên dưới tính bằng công thức cả gradient đúng, hai gradient sai và ba loại loss thưa; nó không gọi autograd, nên bạn có thể dùng nó làm đáp án để kiểm tra mã autograd của mình.

[[27 code]]
.title KD2 · Một gradient đúng, hai gradient sai
.prompt Với $q=[0{,}8;\,0{,}2]$, tính tay gradient đúng tại $p=[0{,}5;\,0{,}5]$ và $p=[0{,}6;\,0{,}4]$. Đoán xem mỗi cái bẫy sẽ cho con số nào ở từng trường hợp. Sau đó viết lại bằng PyTorch, cố tình bỏ `detach()`, và so với bảng này.
.explain Tại $p$ đều, bản quên chặn gradient vẫn cho $\mp0{,}3466$ y như bản đúng. Tại $p=[0{,}6;\,0{,}4]$ lỗi mới lộ: $\mp0{,}1381$ thay vì $\mp0{,}2354$. Bản lan truyền ngược thẳng qua log-tỉ số cho 0 ở cả hai. Phần sau in $I_S\approx0{,}0650$ cùng hai gradient trái dấu $-0{,}1175$ và $+0{,}1325$, rồi đạo hàm $0{,}3681$ của ví dụ rẽ nhánh.
[[/]]

[[28 summary]]
.items
- Log-tỉ số trên token lấy mẫu là ước lượng tốt cho giá trị của KL. Muốn có gradient đúng, hãy chặn gradient ở nó rồi nhân với $\nabla\log p$.
- Chặn gradient ở đâu, mẫu từ phiên bản nào, cắt ra sao và có tính ảnh hưởng tới các bước sau không: những điều này quyết định bạn thật sự đang tối ưu cái gì.
- Khi chỉ giữ top-k, ba cách viết loss trông giống nhau là ba mục tiêu khác nhau, có khi đẩy ngược chiều nhau.
[[/]]

[[29 reflist]]
[[/]]

## KD2.7 | Xem thêm cùng Nathan Lambert

Bài giảng này đặt on-policy distillation vào bức tranh chung của dữ liệu tổng hợp. Hãy xem với một câu hỏi trong đầu, vì chính tác giả đã phải đính chính một chỗ về KL lấy mẫu.

[[32 reflist]]
[[/]]

**Để ý khi xem:** lúc nào người nói đang nói về giá trị của KL, lúc nào về gradient. **Tự hỏi:** log-tỉ số có trung bình đúng bằng KL rồi, như thế đã đủ để tin mã có gradient đúng chưa?

**Đính chính của chính tác giả:** log-tỉ số tại một token do student rút ra là một ước lượng Monte Carlo của reverse KL. Nó chưa phải cả trung bình, và cũng không tự động là gradient của OPD. [Hỏi đáp 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Hai bài bên cạnh đáng xem: [SD8](lesson:sd-protocol) nói về việc ghi đúng xác suất của nơi đã sinh mẫu, [SD2](lesson:sd-categorical) phân biệt rút token rời rạc với bản làm mềm có thể lấy đạo hàm.

Đọc tiếp [KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd). Bài đó phân tích vài bài báo hỏi rằng: nếu chỉ dùng *dấu* của log-tỉ số thì sao, những token bất đồng mạnh có vai trò gì, khi nào các teacher nên có quyền phủ quyết, và thí nghiệm của họ còn hạn chế ở đâu.

## KD2.8 | Lấy thêm mẫu có bù được phần tương lai không?

Khi gradient nhiễu, phản xạ tự nhiên là lấy thêm mẫu. Hãy xem cây ở [OD1](lesson:od-sequence-gradients): tại gốc, teacher và student giống hệt nhau, chúng chỉ lệch nhau sau khi rẽ vào nhánh B. Tính chính xác trên cả bộ từ vựng, gradient tại gốc bằng 0. Rút vô hạn token tại gốc mà chỉ dùng log-tỉ số ở gốc thì kết quả cũng tiến về 0. Trong khi đó gradient của cả câu lại khác 0, vì ở gốc ta nên bớt rẽ vào nhánh sẽ lệch. Thêm mẫu làm con số ít nhiễu hơn, nhưng không thêm được số hạng mà công thức đã bỏ.

Một cách làm hợp lý là chia đôi: tính chính xác phần tại chỗ, còn phần tương lai thì ước lượng bằng cách cho student viết tiếp. Khi báo cáo, hãy gọi tên cho rõ: đạo hàm trực tiếp tại chỗ, ước lượng từ mẫu của phần tại chỗ, hay gradient đầy đủ có tín hiệu về sau. Nếu nhiều đoạn dùng chung tham số, hãy cộng hết các đường trực tiếp lại rồi mới kết luận đang thiếu phần nào.

## KD2.9 | Phần đuôi bị cắt giấu bao nhiêu thông tin?

Ngoài cách bỏ hẳn phần đuôi, ta có thể gom cả đuôi thành một ô: mỗi token được giữ là một ô, ô cuối cùng là tổng xác suất của phần còn lại. KL đầy đủ khi đó tách gọn thành hai phần: KL giữa các ô, cộng với khối lượng đuôi (theo phân phối đứng trước trong KL) nhân KL bên trong đuôi. Phần thứ hai không âm, nên KL giữa các ô là một **cận dưới** của KL thật. Cách chuẩn hóa lại riêng tập được giữ thì bỏ mất cả thông tin về khối lượng đuôi, nên không có tính chất này.

Biết khối lượng đuôi vẫn chưa đủ để biết gradient ở đuôi: hai cách chia xác suất bên trong đuôi cho cùng giá trị KL theo ô mà gradient theo logit lại khác. [KL1](lesson:kl-partitions) dựng hai ví dụ hữu hạn cho điều này. Bạn có thể dùng chúng làm đáp án kiểm tra, rồi ghi thêm cách chọn token, mặt nạ và các trọng số đã chặn gradient trước khi so bản lấy mẫu với bản đầy đủ.

## KD2.10 | Muốn tính đủ mọi token mà không hết bộ nhớ

Bạn không nhất thiết phải cắt top-k chỉ vì thiếu bộ nhớ. Tại một chỗ cố định, reverse KL có thể được tính theo từng mảnh của bộ từ vựng rồi gộp lại, và về toán học kết quả vẫn là tổng đầy đủ. [DS1](lesson:ds-full-vocab) chỉ cách gộp, đồng thời cảnh báo rằng đồ thị cho lan truyền ngược có thể lén giữ lại mọi mảnh. Lưu trạng thái ẩn của teacher rồi dựng lại logit cũng tiết kiệm chỗ, đổi lại phải khớp đúng phiên bản lớp đầu ra và tốn thêm tính toán. Dù vậy, cộng đủ token chỉ xóa phần nhiễu do rút token. Nhiễu do chọn đoạn nào để học, và phần đạo hàm qua việc student đi tới đâu, vẫn còn nguyên.

## KD2.11 | Cắt log-tỉ số thì còn là gradient của KL không?

Log-tỉ số đôi khi rất lớn, nên nhiều hệ thống cắt nó ở mức $c$. Tại một chỗ cố định với $a\sim p$ và $q$ đứng yên, $g=\mathbb E_p[\log(q/p)\,\nabla\log p]$ là chiều ngược của gradient reverse KL. Thay hệ số bằng bản đã cắt $a_c$, ta được $g_c$. Trung bình của $a_c$ không còn là $-\mathrm{KL}$, và $g_c$ thường lệch cả *hướng*, vì chỉ những token bất đồng mạnh bị giảm trọng số. [KC2](lesson:kc-clipped-signals) tính một ví dụ ba hành động và cho cận của sai lệch, $\mathbb E[(|a|-c)_+\|\nabla\log p\|]$, trong đó $a$ là log-tỉ số trước khi cắt. [Chương 10](lesson:kimi) còn có ví dụ hai đoạn dùng chung tham số mà dấu của cập nhật bị lật. Những đẳng thức này giả định mẫu lấy đúng từ $p$; nếu nơi sinh mẫu khác $p$, có thêm mặt nạ hay tỉ số, hoặc cần đạo hàm qua đường đi của student, bạn phải suy lại.

[[47 quiz]]
.qs
Q: Tại một đoạn cố định, student có $p=\operatorname{softmax}(z)$, teacher $q$ đứng yên. Gradient của $D=\mathrm{KL}(p\,\|\,q)$ theo logit $z_j$ là gì?
A) $\log(p_j/q_j)+1$
B) $p_j-q_j$
C) $p_j\left(\log(p_j/q_j)+1\right)$
*D) $p_j\left(\log(p_j/q_j)-D\right)$
>A) Đó là đạo hàm theo xác suất $p_j$. Bạn còn phải nhân với đạo hàm của softmax, bước làm số 1 biến mất và sinh ra $-D$.
>B) $p_j-q_j$ là gradient của chiều kia, $\mathrm{KL}(q\,\|\,p)$, hay của cross-entropy với teacher. Ở đây phân phối đứng trước là $p$.
>C) Bạn nhân với $p_j$ nhưng quên rằng softmax còn trừ đi trung bình theo $p$. Phép trừ ấy xóa số 1 và để lại $-D$; thiếu nó thì tổng gradient không bằng 0.
E: Đạo hàm theo $p_j$ là $\log(p_j/q_j)+1$. Đạo hàm của softmax trừ đi trung bình theo $p$ của đại lượng này, nên số 1 triệt tiêu và còn lại $p_j(\log(p_j/q_j)-D)$. Đáp án $p_j-q_j$ là gradient của chiều kia, $\mathrm{KL}(q\,\|\,p)$.
S: KD2.1

Q: Bạn rút token từ student, tính `logp - logq`, lấy trung bình rồi gọi `backward()` thẳng trên nó. Ngay tại lúc lấy mẫu, gradient trung bình mô hình nhận được là gì?
A) Đúng bằng gradient của reverse KL
*B) Bằng 0, mô hình chỉ nhận nhiễu
C) Bằng gradient của forward KL
D) Đúng hướng nhưng nhỏ hơn về độ lớn
>A) Giá trị in ra đúng là ước lượng của KL, nên dễ yên tâm. Nhưng gradient không đi qua việc rút token; chỉ còn $\nabla\log p(a)$, mà trung bình của nó bằng 0.
>C) Forward KL cần trọng số theo teacher. Ở đây phần của teacher không nhận gradient, còn phần của student có trung bình 0.
>D) Hụt độ lớn là triệu chứng của bẫy thứ hai: viết $r(a)\log p(a)$ mà quên chặn gradient ở $r$. Lan truyền thẳng qua log-tỉ số thì còn tệ hơn, trung bình bằng 0.
E: Mã token là số nguyên, nên đạo hàm qua việc rút token bị mất. Chỉ $\log p(a)$ còn gradient, và $\mathbb E_{a\sim p}[\nabla\log p(a)]=0$. Loss in ra vẫn là ước lượng đúng của KL, đó là lý do lỗi này khó thấy.
S: KD2.3

Q: Chỉ giữ token đầu, với $p=[0{,}5;\,0{,}5]$ và $q=[0{,}8;\,0{,}2]$. Loss $I_S$ và KL sau khi chuẩn hóa lại trong $S$ lần lượt là bao nhiêu?
*A) $0{,}0650$ và $0$
B) $0{,}2231$ và $0{,}2231$
C) $-0{,}2350$ và $0$
D) $0{,}0650$ và $-0{,}2350$
>B) $0{,}2231$ là reverse KL trên cả bộ từ vựng. Khi chỉ giữ một token, cả hai loss đều bỏ phần của token thứ hai nên không còn bằng KL đầy đủ.
>C) $-0{,}2350$ là $p_0\log(p_0/q_0)$ khi bỏ hai số hạng tuyến tính. $I_S$ còn cộng $-p_0+q_0=0{,}3$, nên ra $0{,}0650$.
>D) $-0{,}2350$ là kết quả khi giữ xác suất gốc. Chuẩn hóa lại thì cả $p$ lẫn $q$ trên $S$ đều thành $[1]$, nên KL bằng 0.
E: $I_S=0{,}5\ln(0{,}5/0{,}8)-0{,}5+0{,}8\approx0{,}0650$. Chuẩn hóa lại thì cả hai phân phối đều thành $[1]$ nên không còn khác nhau. Quên hai số hạng $-p+q$ là lỗi hay gặp nhất: nó cho $-0{,}2350$, một "khoảng cách" âm với gradient ngược chiều.
S: KD2.5

Q: Teacher đứng yên, nhưng student tự chọn đi tới đoạn nào. Tính cả đường đi ấy, cross-entropy với teacher và forward KL có cho cùng gradient không?
A) Có, vì teacher không đổi theo tham số student
B) Có, vì hai loss chỉ lệch nhau một hằng số
*C) Không, vì entropy teacher mỗi đoạn một khác
D) Có, nếu chỉ tính loss ở một bước sau cùng
>A) Teacher đứng yên ở mỗi đoạn, nhưng student chọn đoạn nào thì đổi theo tham số. Phần entropy của teacher vì thế không còn là hằng số.
>B) Chúng lệch nhau đúng bằng entropy của teacher. Ở một đoạn cố định thì đó là hằng số; khi đoạn do student chọn, nó thay đổi theo lựa chọn ấy.
>D) Ví dụ rẽ trái hay phải chỉ tính loss ở bước sau mà gradient vẫn khác: cross-entropy có đạo hàm khoảng $0{,}3681$ theo $u$, còn KL bằng 0.
E: Cross-entropy bằng forward KL cộng entropy của teacher. Student có thể giảm cross-entropy bằng cách rẽ về những chỗ teacher ít phân vân, dù đã khớp teacher ở mọi nơi. KL đã trừ phần entropy đó nên không thưởng cho việc né tránh.
S: KD2.4
[[/]]
