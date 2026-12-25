@lesson pg-clipping | PG2 | PPO Clipping từ Gradient tới Vòng cập nhật: Plateau, Baselines & Diagnostics
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.code.summary.reflist.h3.p.reflist.p.h3.p.p.h3.p.p.h3.p.p.quiz
@title
Phép cắt của PPO: nó chặn được gì và không chặn được gì?
@short
PPO clipping và vòng cập nhật
@lede
Nhiều người nghĩ clip với $\varepsilon=0{,}2$ giữ cho xác suất chỉ thay đổi tối đa 20%. Bài này cho bạn thấy một policy đi rất xa mà vẫn nằm yên trong vùng cắt, và giải thích vì sao chuyện đó xảy ra.
@studio
- Giải thích vì sao "mục tiêu đã phẳng" khác với "xác suất bị giữ lại". Dùng bandit hai hành động làm ví dụ.
- Tự suy đạo hàm theo tỉ số và theo log-tỉ số cho từng trường hợp dấu của advantage, rồi tính lại ví dụ đổi baseline tại xác suất $0{,}7$.
- Vẽ lịch của một vòng cập nhật có minibatch và gradient accumulation. Đánh dấu lúc nào trọng số đổi, và định nghĩa ba chỉ số bạn sẽ log: tỉ lệ ngoài dải, tỉ lệ đã phẳng, KL so với policy cũ.
@body

[[0 meaning]]
.why Phép cắt là dòng mã nổi tiếng nhất của PPO và cũng hay bị hiểu quá lên. Nó sửa gradient của từng mẫu; nó không xây hàng rào quanh policy. Muốn chỉnh $\varepsilon$ hay đọc chỉ số clip fraction cho đúng, bạn cần biết phép cắt tác động lên đạo hàm nào, vào lúc nào trong vòng cập nhật.
.learn
- Suy đạo hàm theo tỉ số và theo log-tỉ số ở từng vùng.
- Giải thích vì sao vùng phẳng không giới hạn được tỉ số hay KL.
- Thấy đổi baseline có thể đổi cả gradient, một khi đã có phép cắt và policy đã rời xa điểm cũ.
- Phân biệt vòng rollout, epoch, minibatch, accumulation và bước optimizer.
.pre R4 có công thức và bốn trường hợp của phép cắt; PG1 về surrogate và chỗ nó sai; F3 về baseline; HF4 là ví dụ trên token trong RLHF.
.next PG3 về hai phép tính của GRPO, trừ trung bình và chia độ lệch chuẩn; PG4 về giá trị và gradient của KL; PG5 về cách lấy trung bình và tích lũy gradient.
[[/]]

## PG2.1 | Cắt chỉ là một trong những cách ghìm bước

PG1 cho thấy surrogate chỉ đáng tin khi policy mới còn ở gần policy cũ. Để giữ nó ở gần, bài báo PPO đưa ra hai cách: cắt tỉ số, hoặc thêm một khoản phạt KL có hệ số tự điều chỉnh. Cách thứ nhất phổ biến tới mức nhiều người gọi nó luôn là PPO. Không cách nào giải chính xác một ràng buộc KL.

Cũng đừng nhầm khoản phạt KL ấy với KL trong RLHF, vốn giữ mô hình ở gần một mô hình tham chiếu qua suốt quá trình huấn luyện, chứ không phải gần policy của vòng trước. [R4](lesson:rl-ppo) đã giới thiệu công thức cắt; hôm nay ta xem nó tạo ra gradient nào.

Ta giữ một batch rollout từ policy cũ $\mu$, với advantage $A$ đã tính xong và không cho gradient chạy qua. Với mỗi hành động, $\rho=\pi_\theta/\mu$ là tỉ số xác suất mới trên cũ. PPO tối đa hóa $f(\rho,A)=\min\big[\rho A,\ \operatorname{clip}(\rho,1-\varepsilon,1+\varepsilon)A\big]$, còn trong mã thường là cực tiểu $-f$.

Ta sẽ xét từng mẫu riêng và bỏ qua đúng các điểm gãy của hàm. Nếu trainer còn có value loss, thưởng entropy hay KL tham chiếu thì gradient của chúng được cộng thêm vào.

[[4 anim]]
% scene=ppoclip id=anim-pg-clipping-1
.lens Đổi dấu advantage và nhìn xem phía nào của đường trở thành nằm ngang. Phía còn lại vẫn dốc, dù tỉ số đã ra ngoài vùng xanh.
[[/]]

[[5 conceptlab]]
% model=ppo id=pg-clipping-lab-1
.lens Trước khi kéo tỉ số $r$ qua mỗi biên, hãy đoán mục tiêu có đổi nữa không. Thử cả bốn tổ hợp: advantage dương hoặc âm, tỉ số quá lớn hoặc quá nhỏ.
[[/]]

## PG2.2 | Đạo hàm theo cái gì?

Phép cắt có bốn trường hợp như ở R4, nhưng tính gradient thì chỉ cần xét dấu của $A$. Lấy $A>0$: hành động này tốt, ta muốn nó hay xảy ra hơn. Khi đó phép $\min$ rút gọn thành $f=A\min(\rho,1+\varepsilon)$: biên dưới không còn tác dụng, vì ở đó $\rho A$ đã là số nhỏ hơn. Tỉ số còn dưới $1+\varepsilon$ thì đạo hàm theo $\rho$ bằng $A$; vượt qua thì bằng 0, vì "tăng thế đủ rồi".

Lấy $A<0$: hành động dở, ta muốn nó ít đi. Nhân với số âm làm đảo thứ tự lớn nhỏ, nên $\min$ trở thành $f=A\max(\rho,1-\varepsilon)$, và nó phẳng khi $\rho<1-\varepsilon$, vì "giảm thế đủ rồi".

Nhưng mô hình ngôn ngữ xuất ra log-xác suất, nên ta thường cần đạo hàm theo $\ell=\log\rho$. Vì $\rho=e^\ell$ nên $d\rho/d\ell=\rho$, và quy tắc chuỗi nhân thêm một thừa số $\rho$. Quên thừa số này là lỗi hay gặp nhất khi tính tay.

[[8 formula]]
% công thức (giữ nguyên): \frac{\partial f}{\partial\ell}=\begin{cases}0,&A>0,\ \rho>1+\varepsilon\ \text{hoặc}\ A<0,\ \rho<1-\varepsilon,\\ \rho A,&\text{các miền trơn còn lại.}\end{cases}
.cap Lực đẩy tắt khi mẫu đã đi đủ xa theo hướng mà advantage muốn. Mọi chỗ khác lực đẩy vẫn là $\rho A$.
[[/]]

Thử hai trường hợp với $\varepsilon=0{,}2$, dải cho phép là $[0{,}8;1{,}2]$. Với $A=+1$, $\rho=0{,}7$: hành động tốt mà xác suất lại tụt ra ngoài dải. Mẫu này không phẳng; $f=0{,}7$ và đạo hàm theo $\ell$ là $0{,}7$, kéo xác suất lên lại.

Với $A=-1$, $\rho=1{,}3$: hành động dở mà lại tăng, $f=-1{,}3$ và đạo hàm là $-1{,}3$, đẩy nó xuống.

Vậy phép cắt chỉ thôi thưởng cho việc đi tiếp theo hướng tốt, còn sai hướng thì vẫn sửa đủ lực. Và tại $\rho=1$, lúc vừa bắt đầu, đạo hàm là $A$, không phải 0.

## PG2.3 | Nằm yên trong vùng phẳng mà KL lớn tùy ý

Giờ tới ví dụ đã hứa ở đầu bài. Một bandit có hai hành động với reward $[2;0]$. Policy cũ chọn đều $[1/2;1/2]$, giá trị trung bình là 1, nên advantage là $[+1;-1]$.

Policy mới là $[1-\delta;\delta]$ với $0<\delta<0{,}4$. Hai tỉ số là $2(1-\delta)>1{,}2$ và $2\delta<0{,}8$: cả hai mẫu đều đã đi đủ xa theo đúng hướng, nên cả hai đều phẳng. Mục tiêu kỳ vọng bằng $(1{,}2-0{,}8)/2=0{,}2$ với mọi $\delta$ trong khoảng ấy. Với mục tiêu này, $\delta=0{,}3$ và $\delta=0{,}0001$ tốt ngang nhau.

KL thì thấy khác biệt rất rõ. KL từ policy cũ sang policy mới bằng $\tfrac12\ln\frac{0{,}5}{1-\delta}+\tfrac12\ln\frac{0{,}5}{\delta}$, và khi $\delta$ tiến về 0, nó tăng không có giới hạn. Vậy ai đẩy policy đi xa đến thế, khi gradient trong vùng phẳng bằng 0?

Có thể là một bước optimizer quá dài nhảy thẳng vào giữa vùng phẳng, momentum còn sót từ trước, những mẫu khác dùng chung tham số, hay các loss khác. Phép cắt không kéo policy trở về; nó chỉ thôi đẩy.

Còn một hiểu lầm gần đó. Đúng là $f\le\rho A$, nên mục tiêu đã cắt là cận dưới của surrogate chưa cắt *trên cùng batch*. Nó chưa phải cận dưới của return thật: chỗ hở giữa surrogate và return mà cây Go/Success ở PG1 đo được vẫn còn nguyên.

## PG2.4 | Đổi baseline, gradient đổi theo

F3 cho ta một điều rất tiện: trừ một baseline không phụ thuộc hành động thì gradient kỳ vọng không đổi, vì $\mathbb E_\pi[b\,\nabla\log\pi]=0$. Điều này cũng đúng với surrogate chưa cắt, vì ở đó mỗi mẫu được cân lại đúng theo policy mới.

Đặt phép cắt vào thì sao? Phép $\min$ và phép cắt nhìn vào *dấu* của $A$ để chọn nhánh. Trừ một baseline khác có thể làm $A$ đổi dấu, và mẫu ấy nhảy sang nhánh khác. Vì vậy trong PPO, chọn baseline hay chuẩn hóa advantage ảnh hưởng tới nhiều thứ hơn là độ nhiễu.

Tính thử trên bandit vừa rồi với policy mới $[0{,}7;0{,}3]$, hai tỉ số là $[1{,}4;0{,}6]$. Với baseline 1, $A=[1;-1]$, cả hai mẫu đều phẳng, đạo hàm theo xác suất của hành động đầu bằng 0.

Với baseline $2{,}5$, $A=[-0{,}5;-2{,}5]$. Mẫu đầu có $A<0$ và tỉ số lớn, nên không phẳng; mẫu sau có $A<0$ và tỉ số dưới $0{,}8$, nên phẳng. Gọi $p$ là xác suất policy mới chọn hành động đầu, ta có $\rho_1=2p$, nên đạo hàm theo $p$ là $\tfrac12\times2\times(-0{,}5)=-0{,}5$. PPO bây giờ muốn *giảm* hành động tốt hơn.

Cả hai baseline đều hợp lệ theo nghĩa cũ, và ngay tại policy cũ chúng vẫn cho cùng gradient kỳ vọng. Khác biệt chỉ hiện ra khi policy đã đi xa. Đây là một ví dụ dựng riêng, nên đừng suy ra rằng cứ baseline xấu là mạng của bạn học ngược.

:::slow Bình thường baseline triệt tiêu ở đâu?
Bỏ phép cắt đi. Hành động đầu góp $\tfrac12\times2\times A_1=A_1$. Khi $p$ tăng thì hành động sau giảm, nên nó góp $-A_2$. Cộng lại là $A_1-A_2$, và baseline nằm trong cả hai nên tự mất: $1-(-1)=2$, và $-0{,}5-(-2{,}5)=2$. Phép cắt xóa phần góp của mẫu nào đã phẳng. Với baseline $2{,}5$, phần $-A_2$ bị xóa, chỉ còn $A_1=-0{,}5$. Baseline trong $A_1$ không còn ai để trừ cùng, nên nó hiện ra trong gradient.
:::

## PG2.5 | Một epoch có bao nhiêu bước?

"Clip không có tác dụng gì ở lần cập nhật đầu tiên." Muốn biết câu này đúng tới đâu, hãy dựng lại một vòng: thu rollout, tính advantage, chia thành minibatch rồi microbatch, tích lũy gradient, gọi `optimizer.step`, lặp lại nhiều epoch.

Trước bước optimizer đầu tiên, actor vẫn trùng với policy đã sinh dữ liệu, nên mọi tỉ số bằng 1 và chưa mẫu nào phẳng. Nếu cả vòng chỉ có đúng một bước trên toàn batch, câu nói trên đúng, với điều kiện máy sinh và máy huấn luyện tính ra cùng xác suất.

Nhưng nó chỉ nói về gradient *trước* bước ấy. Sau bước ấy, tỉ số có thể ra khỏi dải bao xa cũng được.

Chia batch thành bốn minibatch và cập nhật sau mỗi phần thì một epoch đã có bốn lần đổi trọng số. Từ minibatch thứ hai, actor không còn là actor đã sinh dữ liệu, dù mỗi mẫu mới dùng một lần, nên phép cắt có thể bắt đầu tác động. Ngược lại, chia thành bốn microbatch rồi mới cập nhật một lần thì cả bốn lần tính đều dùng chung một actor. Vì thế khi một bài báo viết "một lần cập nhật sau mỗi lần sinh", hãy tìm xem họ đếm theo nghĩa nào trước khi kết luận clip có hoạt động hay không.

## PG2.6 | Chỉ số clip fraction đang đếm cái gì?

Biết lúc nào mẫu bắt đầu phẳng rồi, ta muốn đếm xem có bao nhiêu mẫu như thế. Trên bảng theo dõi có một đường tên `clip_fraction`. Nó có thể là một trong hai thứ khác nhau. Thứ nhất là tỉ lệ hành động có tỉ số nằm ngoài $[1-\varepsilon;1+\varepsilon]$. Thứ hai là tỉ lệ mẫu thật sự phẳng, tức đi ra ngoài đúng phía mà advantage muốn: phía trên khi $A>0$, phía dưới khi $A<0$.

Với tỉ số $[0{,}7;1{,}3]$ và $A=[+1;-1]$, thứ nhất là 1 còn thứ hai là 0. Hai mẫu đều ra ngoài, và đều đang bị kéo về đầy đủ. Gọi chung một tên thì người đọc sẽ chẩn đoán ngược. Mẫu có $A=0$ cũng có gradient bằng 0, nhưng vì lý do khác, đừng đếm nó vào phần bị cắt.

Vài chỉ số khác cũng hay bị gộp. KL so với policy cũ cho biết mô hình đã trôi bao xa trong lúc dùng lại batch; KL so với mô hình tham chiếu là khoản phạt của RLHF. Dừng sớm khi KL so với policy cũ vượt ngưỡng là một mẹo hữu ích, dù nó chỉ nhìn trung bình chứ không canh từng trạng thái.

Cắt reward sửa phản hồi, cắt value sửa loss của critic, còn cắt chuẩn gradient sửa thứ đưa vào optimizer. Khi báo cáo, hãy nói cắt biến nào, KL theo chiều nào, lấy trung bình ra sao và đo lúc nào. "Có clip cho ổn định" thì chưa nói được gì.

## PG2.7 | Ba lịch cập nhật để tự phân tích

Lab dưới đây tính lại mọi con số của PG2.2 đến PG2.4 bằng phép tính thường. Xong rồi, hãy tự phân tích ba lịch cập nhật: lịch thứ nhất có hai minibatch, mỗi phần một bước; lịch thứ hai có hai microbatch, chỉ bước một lần; lịch thứ ba có actor đã khác policy sinh dữ liệu ngay từ đầu.

Với mỗi lịch, ghi lúc nào mọi tỉ số bằng 1, lúc nào bắt đầu có thể có mẫu phẳng, và bạn còn thiếu chỉ số nào để biết chất lượng thật tăng hay giảm. [HF4](lesson:hf-ppo), [PG4](lesson:pg-kl-gradients) và [PG5](lesson:pg-weighting) sẽ nối phần này với cách ước lượng KL và cách lấy trung bình trên tensor.

[[24 code]]
.title PG2 · Vùng phẳng, KL và ví dụ đổi baseline
.prompt Trước khi chạy, lập bảng sáu dòng cho $A=\pm1$ và $\rho\in\{0{,}7;\,1;\,1{,}3\}$, ghi giá trị và đạo hàm theo log-tỉ số. Rồi đoán: khi xác suất hành động đầu đi từ $0{,}7$ lên $0{,}9999$, mục tiêu và KL đổi thế nào?
.explain Mục tiêu đứng yên ở $0{,}2$ trong khi KL leo từ khoảng $0{,}087$ lên $3{,}91$ nat. Ở phần cuối, đổi baseline từ 1 sang $2{,}5$ làm đạo hàm đi từ $0$ thành $-0{,}5$. Đây là hình học của từng mẫu; chương trình không mô phỏng optimizer, lịch cập nhật hay tham số dùng chung.
[[/]]

[[25 summary]]
.items
- Theo log-tỉ số, lực đẩy ở vùng chưa phẳng là $\rho A$. Nó tắt khi mẫu đã đi đủ xa theo hướng tốt, và vẫn đầy đủ khi mẫu đi sai hướng.
- Vùng phẳng không giới hạn được tỉ số hay KL. Mục tiêu đã cắt là cận dưới của surrogate trên cùng batch, chưa phải của return thật.
- Một epoch có thể gồm nhiều bước optimizer, và clip fraction có ít nhất hai định nghĩa. Hãy ghi rõ cả hai điều này.
[[/]]

[[26 reflist]]
[[/]]

## PG2.8 | Học cùng video của Nathan Lambert

Bài giảng này nói về cách cài đặt RL trong thực tế, nên xem sau khi đã tự vẽ ba lịch cập nhật ở PG2.7 sẽ thấy khớp ngay.

[[29 reflist]]
[[/]]

**Khi xem, hãy để ý** cách một vòng cập nhật PPO được mô tả từ đầu tới cuối. Rồi tự trả lời: một epoch khác một bước optimizer ở đâu, và phép cắt có đặt được giới hạn cứng cho KL không?

## PG2.9 | Ngoài dải 100%, phẳng 50%

Hai bảng theo dõi của cùng một lần chạy, một cái ghi 100%, cái kia ghi 50%, và cả hai đều đúng. Đây là bốn mẫu với dải $[0{,}8;1{,}2]$: tỉ số $[1{,}4;1{,}4;0{,}7;0{,}7]$, advantage $[+1;-1;+1;-1]$. Cả bốn đều ngoài dải. Mẫu thứ nhất phẳng, vì hành động tốt đã tăng đủ. Mẫu thứ hai tăng nhưng là hành động dở, vẫn bị kéo xuống. Mẫu thứ ba giảm nhưng là hành động tốt, vẫn được kéo lên. Mẫu thứ tư phẳng, vì hành động dở đã giảm đủ.

Khi báo hai tỉ lệ này, hãy ghi mẫu số là gì, và nhớ rằng một câu trả lời dài có thể góp rất nhiều mẫu ngoài dải.

Giờ thêm hai token có mask bằng 0. Chúng không được tính vào tỉ lệ, cũng không vào loss của actor. Nếu loss phụ hay KL dùng một mask khác thì ghi riêng tử số và mẫu số của nó.

Đổi biên cắt, cắt trọng số và bỏ hẳn token là ba cách can thiệp khác nhau, dù nhìn qua đều giống "bớt ảnh hưởng của mẫu lạ". [U2](lesson:u-gspo) so hai biến thể, còn [GR3](lesson:gr-update-audit) đưa ra một bảng kiểm.

## PG2.10 | Mọi tỉ số đều đẹp, KL vẫn lớn

Bạn nhìn batch và thấy hầu hết tỉ số quanh $1{,}01$. Policy gần như đứng yên? Xét một đoạn đầu cố định có hai hành động, policy cũ là $(0{,}01;\,0{,}99)$, policy mới là $(10^{-6};\,0{,}999999)$. Hành động thường gặp có tỉ số khoảng $1{,}0101$, nằm gọn trong $[0{,}8;1{,}2]$. Hành động hiếm có tỉ số $10^{-4}$, nhưng nó chỉ xuất hiện một lần trong khoảng trăm mẫu, nên batch nhỏ rất dễ không thấy. KL đầy đủ từ policy cũ sang policy mới khoảng $0{,}08215$ nat, gần như toàn bộ đến từ chính hành động hiếm ấy.

Đây là chuyện độ phủ của mẫu, và là ví dụ dựng ra, không lấy từ nhật ký huấn luyện. Phép cắt chỉ chạm được tới những hành động có trong batch; phần còn lại của phân phối thay đổi ra sao nó không thấy. Vì vậy nên tính KL đầy đủ khi có thể, giữ nguyên cách lấy mẫu giữa các lần đo, và soi cả những hành động hiếm. [KL3](lesson:kl-estimation-audit) có một trường hợp còn nghiêm trọng hơn.

## PG2.11 | Nhân trước rồi cắt, hay cắt trước rồi nhân?

Tới giờ ta luôn giả sử mẫu số của tỉ số chính là policy đã sinh dữ liệu. Khi hai bên lệch nhau, người ta thêm một hệ số hiệu chỉnh $k$ cố định bên cạnh tỉ số $r$ của PPO. Vậy nhân $k$ vào lúc nào? Lấy $k=1{,}2$, $r=1{,}1$, $A=1$, dải $[0{,}8;1{,}2]$. Cắt $r$ trước rồi nhân: $r=1{,}1$ còn trong dải, nên được $1{,}2\times1{,}1=1{,}32$.

Gộp trước rồi cắt: $kr=1{,}32$ vượt biên, bị cắt còn $1{,}2$. Cách thứ hai đã phẳng, cách thứ nhất thì chưa, nên hai cách khác nhau cả giá trị lẫn gradient. Đổi thứ tự trong mã trông như dọn dẹp, thật ra là đổi mục tiêu.

Có công thức huấn luyện lại dùng $k$ để quyết định bỏ hay giữ token. Vì $k$ cố định trong lúc cập nhật, danh sách token được giữ cũng cố định, và không cần cho gradient chạy qua nó. Nhưng việc bỏ token vẫn làm gradient kỳ vọng thay đổi, và baseline không còn triệt tiêu gọn như trước. [TM1](lesson:tm-policy-laws) tách từng phân phối liên quan, còn [TM2](lesson:tm-selection-bias) tính ảnh hưởng của tập được giữ và của mẫu số.

:::far Một đẳng thức, nhiều cách làm hỏng
Baseline vô hại nhờ $\mathbb E_\pi[\nabla\log\pi]=0$, và đẳng thức ấy cần mọi mẫu có mặt với đúng trọng số của nó. Phép cắt ở PG2.4 xóa phần góp của vài mẫu. Bỏ token là xóa hẳn mẫu, [PG4](lesson:pg-kl-gradients) sẽ tính ra phần dư. Chia mỗi câu cho độ dài của nó, như [PG5](lesson:pg-weighting) làm, là đổi trọng số theo từng câu. [FN4](lesson:fn-score-centering) gặp ca thứ tư: mẫu đến từ một policy hơi khác. Lần sau thấy một mẹo mới, hãy thử hỏi trung bình của score còn bằng 0 không.
:::

[[40 quiz]]
.qs
Q: $A=-1$, tỉ số $1{,}3$, $\varepsilon=0{,}2$. Đạo hàm của mục tiêu (đang tối đa hóa) theo log-tỉ số bằng bao nhiêu?
A) $0$
B) $-1$
*C) $-1{,}3$
D) $+1{,}3$
E: Hành động dở mà xác suất lại tăng, nên mẫu chưa phẳng và đạo hàm là $\rho A$. Còn $-1$ là đạo hàm theo chính tỉ số $\rho$.

Q: Cả vòng chỉ có một bước optimizer trên toàn batch, và trước bước đó actor trùng với policy cũ. Kết luận nào đúng?
*A) Lúc tính gradient chưa mẫu nào phẳng, nhưng sau bước đó tỉ số vẫn có thể vượt dải
B) Mọi gradient đều bằng 0, vì tỉ số bằng 1
C) Sau bước đó KL chắc chắn nhỏ hơn $\varepsilon$
D) Vì vậy mỗi epoch luôn có đúng một bước
E: Tại tỉ số 1, đạo hàm là $A$. Phép cắt chỉ nhìn tỉ số hiện tại, nó không biết bước sắp tới dài bao nhiêu.

Q: Tỉ số $[0{,}7;1{,}3]$, advantage $[+1;-1]$, $\varepsilon=0{,}2$. Tỉ lệ ngoài dải và tỉ lệ đã phẳng là bao nhiêu?
A) $0$ và $1$
B) $1$ và $1$
C) $0$ và $0$
*D) $1$ và $0$
E: Cả hai ra ngoài dải nhưng theo hướng ngược ý advantage, nên vẫn được kéo về với đủ lực. Chưa mẫu nào phẳng.

Q: Đổi sang một baseline khác, cũng không phụ thuộc hành động. Khi policy đã xa điểm cũ, gradient kỳ vọng của mục tiêu đã cắt có giữ nguyên không?
A) Có, baseline không bao giờ đổi gradient
*B) Không chắc, vì dấu của $A$ và nhánh cắt có thể đổi
C) Có, miễn là chọn $b=V$
D) Có, vì phép cắt không nhìn vào $A$
E: Đẳng thức quen thuộc về baseline chỉ đúng trước khi có phép $\min$. Bandit trong bài cho đạo hàm $0$ với baseline 1 và $-0{,}5$ với baseline $2{,}5$.
[[/]]
